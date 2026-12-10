import { COLOR_ORDER } from '../constants/theme';
import { ACTIVE_BUS_SLOTS, BASE_DOCK_SIZE, BIG_BUS_CAPACITY, BUS_CAPACITY, ICE_HITS } from '../constants/gameConfig';
import { getLevelConfig, WALL_PATTERNS } from './levels';
import { computeAccessible } from './pathfinding';
import { createRng, randInt, shuffleInPlace } from './rng';
import { findBusSlotFor, settleBuses } from './busLogic';

const WALL = Object.freeze({ type: 'wall' });
const MIN_PASSENGERS = 6;

/**
 * Builds a random but always-valid removal order: each passenger in the list is reachable once
 * every passenger before it has left. Cells that can never be reached are returned as `sealed`.
 */
function buildRemovalOrder(occupied, walls, rows, cols, rng) {
  const work = [];
  for (let r = 0; r < rows; r += 1) {
    const row = [];
    for (let c = 0; c < cols; c += 1) {
      if (walls[r][c]) row.push(WALL);
      else if (occupied[r][c]) row.push({ type: 'p' });
      else row.push(null);
    }
    work.push(row);
  }

  const order = [];
  for (;;) {
    const acc = computeAccessible(work);
    const candidates = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (acc[r][c]) candidates.push([r, c]);
      }
    }
    if (!candidates.length) break;
    const [r, c] = candidates[Math.floor(rng() * candidates.length)];
    work[r][c] = null;
    order.push({ r, c });
  }

  const sealed = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (work[r][c] && work[r][c].type === 'p') sealed.push({ r, c });
    }
  }
  return { order, sealed };
}

/** Bus color sequence: every color used, spread evenly, avoiding the same color twice in a row. */
function buildBusSequence(busCount, palette, rng) {
  const counts = {};
  palette.forEach((color) => {
    counts[color] = Math.floor(busCount / palette.length);
  });
  const extras = shuffleInPlace(palette.slice(), rng).slice(0, busCount % palette.length);
  extras.forEach((color) => {
    counts[color] += 1;
  });

  const sequence = [];
  let previous = null;
  for (let i = 0; i < busCount; i += 1) {
    const available = palette.filter((color) => counts[color] > 0);
    const preferred = available.filter((color) => color !== previous);
    const pool = preferred.length ? preferred : available;
    // Weighted towards colors with more buses left, so we don't end on a long single-color run.
    const total = pool.reduce((sum, color) => sum + counts[color], 0);
    let roll = rng() * total;
    let pick = pool[pool.length - 1];
    for (let j = 0; j < pool.length; j += 1) {
      roll -= counts[pool[j]];
      if (roll < 0) {
        pick = pool[j];
        break;
      }
    }
    counts[pick] -= 1;
    sequence.push(pick);
    previous = pick;
  }
  return sequence;
}

/**
 * Plays the reference solution (passengers leave in `colorSeq` order) with the real bus rules
 * and returns the most holding-dock slots it ever needed.
 * With `limit`, it stops as soon as the count goes over it (the caller only needs "too many"),
 * which also lets the simulated dock stay small. Results up to `limit` are identical either way.
 */
export function simulateMaxDock(colorSeq, busQueue, limit = Infinity) {
  const s = {
    buses: new Array(ACTIVE_BUS_SLOTS).fill(null),
    queue: busQueue.slice(),
    dock: new Array(Math.min(colorSeq.length, limit + 1)).fill(null),
    busesDone: 0,
    nextBusId: 0,
  };
  settleBuses(s, null, null);
  let maxDock = 0;
  for (let i = 0; i < colorSeq.length; i += 1) {
    const color = colorSeq[i];
    const slot = findBusSlotFor(s.buses, color);
    if (slot !== -1) {
      s.buses[slot].passengers.push({ id: i, color });
    } else {
      const free = s.dock.indexOf(null);
      s.dock[free] = { id: i, color };
    }
    settleBuses(s, null, null);
    let used = 0;
    for (let d = 0; d < s.dock.length; d += 1) if (s.dock[d]) used += 1;
    if (used > maxDock) maxDock = used;
    if (maxDock > limit) return maxDock;
  }
  return maxDock;
}

/**
 * Bus seat counts for `passengers` passengers (a multiple of BUS_CAPACITY) with `bigWanted` Big
 * Buses. Big Buses come in threes: three 5-seat buses carry exactly as many passengers as five
 * normal ones, so the seats still add up. Big Buses never come first, so the level opens normally.
 */
function buildBusCapacities(passengers, bigWanted, rng) {
  const normalOnly = passengers / BUS_CAPACITY;
  const extra = BIG_BUS_CAPACITY - BUS_CAPACITY;
  const group = BUS_CAPACITY; // big buses per swap: group * extra seats == extra * BUS_CAPACITY
  let big = Math.floor(bigWanted / group) * group;
  while (big > 0 && normalOnly - (big * extra) / BUS_CAPACITY < big + 2) big -= group;
  const busCount = normalOnly - (big * extra) / BUS_CAPACITY;
  const caps = new Array(busCount).fill(BUS_CAPACITY);
  if (big === 0) return caps; // no random draws: levels without Big Buses are unaffected
  const slots = shuffleInPlace(
    Array.from({ length: busCount - 1 }, (_, i) => i + 1),
    rng
  ).slice(0, big);
  slots.forEach((i) => {
    caps[i] = BIG_BUS_CAPACITY;
  });
  return caps;
}

/**
 * Locks a group of passengers that all leave after a "key" passenger in the reference solution,
 * so the level stays solvable: the key can always leave first. Returns the updated grid.
 */
function addLock(grid, order, rng) {
  const rows = grid.length;
  const cols = grid[0].length;
  const indexAt = {};
  order.forEach(({ r, c }, i) => {
    indexAt[`${r},${c}`] = i;
  });
  const isPassenger = (r, c) => r >= 0 && c >= 0 && r < rows && c < cols && grid[r][c] && grid[r][c].type === 'p';
  const starts = shuffleInPlace(
    order.filter(({ r }, i) => r >= 2 && i >= 8),
    rng
  );
  for (const start of starts) {
    const want = 3 + Math.floor(rng() * 3);
    const group = [start];
    const seen = new Set([`${start.r},${start.c}`]);
    for (let g = 0; g < group.length && group.length < want; g += 1) {
      const { r, c } = group[g];
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
        const nr = r + dr;
        const nc = c + dc;
        const key = `${nr},${nc}`;
        if (group.length < want && !seen.has(key) && isPassenger(nr, nc) && nr >= 1) {
          seen.add(key);
          group.push({ r: nr, c: nc });
        }
      });
    }
    if (group.length < 3) continue;
    const first = Math.min(...group.map(({ r, c }) => indexAt[`${r},${c}`]));
    if (first < 4) continue;
    const keyChoices = order.filter(({ r, c }, i) => i < first && i >= Math.floor(first * 0.3) && !seen.has(`${r},${c}`));
    if (!keyChoices.length) continue;
    const keyCell = keyChoices[Math.floor(rng() * keyChoices.length)];
    const next = grid.map((row) => row.slice());
    next[keyCell.r][keyCell.c] = { ...next[keyCell.r][keyCell.c], key: true };
    group.forEach(({ r, c }) => {
      next[r][c] = { ...next[r][c], locked: true };
    });
    return next;
  }
  return grid;
}

/** Freezes `count` passengers (not the key or locked ones): each needs ICE_HITS taps to break free. */
function addIce(grid, count, rng) {
  const cells = [];
  grid.forEach((row, r) =>
    row.forEach((cell, c) => {
      if (cell && cell.type === 'p' && !cell.key && !cell.locked) cells.push({ r, c });
    })
  );
  const next = grid.map((row) => row.slice());
  shuffleInPlace(cells, rng)
    .slice(0, count)
    .forEach(({ r, c }) => {
      next[r][c] = { ...next[r][c], ice: ICE_HITS };
    });
  return next;
}

/**
 * Generates a level that is guaranteed to be solvable:
 *   1. lay out walls and passengers,
 *   2. find a valid order in which every passenger can walk out,
 *   3. color passengers so that order fills the buses (3 or 5 seats) exactly,
 *   4. scramble colors with random swaps, keeping only swaps where the reference solution still
 *      needs no more than `dockLimit` holding-dock slots (never more than the open slots),
 *   5. add the level's mechanics (frozen passengers, a locked group with its key) in ways the
 *      reference solution already respects.
 */
export function generateLevel(levelNumber) {
  const cfg = getLevelConfig(levelNumber);
  const rng = createRng(cfg.seed);
  const mech = cfg.mechanics || { ice: 0, bigBus: 0, lock: false };
  const dockLimit = Math.min(cfg.dockLimit, BASE_DOCK_SIZE);
  const { rows, cols } = cfg;
  const pattern = WALL_PATTERNS[cfg.walls] || WALL_PATTERNS.none;

  const walls = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (__, c) => pattern(r, c, rows, cols))
  );
  const occupied = walls.map((row) => row.map((isWall) => !isWall));

  // Starting holes (never in the top row, so the first move is always a real choice).
  const holeCandidates = [];
  for (let r = 1; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) if (occupied[r][c]) holeCandidates.push([r, c]);
  }
  shuffleInPlace(holeCandidates, rng)
    .slice(0, cfg.holes)
    .forEach(([r, c]) => {
      occupied[r][c] = false;
    });

  const { order, sealed } = buildRemovalOrder(occupied, walls, rows, cols, rng);
  sealed.forEach(({ r, c }) => {
    walls[r][c] = true;
    occupied[r][c] = false;
  });

  // Passenger count must be a multiple of the bus capacity. Dropping the deepest passengers keeps
  // the removal order valid (more empty space can only open more paths).
  while (order.length % BUS_CAPACITY !== 0) {
    const last = order.pop();
    occupied[last.r][last.c] = false;
  }
  if (order.length < MIN_PASSENGERS) {
    throw new Error(`Level ${levelNumber} is too small to generate`);
  }

  const busCaps = buildBusCapacities(order.length, mech.bigBus, rng);
  const busCount = busCaps.length;
  const palette = COLOR_ORDER.slice(0, Math.max(2, Math.min(cfg.colors, busCount, COLOR_ORDER.length)));
  const busColors = buildBusSequence(busCount, palette, rng);
  const busQueue = busColors.map((color, i) => ({ color, capacity: busCaps[i] }));
  const colorsByOrder = [];
  busQueue.forEach(({ color, capacity }) => {
    for (let k = 0; k < capacity; k += 1) colorsByOrder.push(color);
  });

  const attempts = Math.round(order.length * cfg.mix);
  for (let a = 0; a < attempts; a += 1) {
    const i = randInt(rng, 0, order.length - 2);
    const j = Math.min(order.length - 1, i + randInt(rng, 1, cfg.window));
    if (colorsByOrder[i] === colorsByOrder[j]) continue;
    const tmp = colorsByOrder[i];
    colorsByOrder[i] = colorsByOrder[j];
    colorsByOrder[j] = tmp;
    if (simulateMaxDock(colorsByOrder, busQueue, dockLimit) > dockLimit) {
      colorsByOrder[j] = colorsByOrder[i];
      colorsByOrder[i] = tmp;
    }
  }

  let grid = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (__, c) => (walls[r][c] ? WALL : null))
  );
  order.forEach(({ r, c }, i) => {
    grid[r][c] = { type: 'p', id: `p${r}_${c}`, color: colorsByOrder[i], hidden: false };
  });

  if (cfg.hidden > 0) {
    const acc = computeAccessible(grid);
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const cell = grid[r][c];
        if (cell && cell.type === 'p' && !acc[r][c] && rng() < cfg.hidden) {
          grid[r][c] = { ...cell, hidden: true };
        }
      }
    }
  }

  // Mechanics use their own random stream, so adding them never changes the base puzzle.
  const mechRng = createRng((cfg.seed ^ 0x5bd1e995) >>> 0);
  if (mech.lock) grid = addLock(grid, order, mechRng);
  if (mech.ice > 0) grid = addIce(grid, mech.ice, mechRng);

  return applyVariant(
    {
      config: cfg,
      rows,
      cols,
      grid,
      busColors,
      busCaps,
      solution: order.map(({ r, c }) => ({ r, c })),
      referenceMaxDock: simulateMaxDock(colorsByOrder, busQueue),
    },
    cfg.variant
  );
}

/**
 * Re-skins a level for a later pass through the endless cycle: every color is swapped for another
 * (buses and passengers alike) and on odd passes the lot is mirrored left to right. Neither change
 * affects which moves are possible, so the level stays exactly as solvable and as hard as tested.
 */
function applyVariant(level, variant) {
  if (!variant) return level;
  const rng = createRng(variant * 7919 + 104729);
  const shuffled = shuffleInPlace(COLOR_ORDER.slice(), rng);
  const recolor = {};
  COLOR_ORDER.forEach((color, i) => {
    recolor[color] = shuffled[i];
  });
  const mirror = variant % 2 === 1;
  const { rows, cols } = level;
  const flipC = (c) => (mirror ? cols - 1 - c : c);
  const grid = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (__, c) => {
      const cell = level.grid[r][flipC(c)];
      if (!cell || cell.type !== 'p') return cell;
      return { ...cell, id: `p${r}_${c}`, color: recolor[cell.color] };
    })
  );
  return {
    ...level,
    grid,
    busColors: level.busColors.map((color) => recolor[color]),
    solution: level.solution.map(({ r, c }) => ({ r, c: flipC(c) })),
  };
}
