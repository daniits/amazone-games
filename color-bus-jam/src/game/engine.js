import { ACTIVE_BUS_SLOTS, BASE_DOCK_SIZE, MAX_DOCK_SIZE } from '../constants/gameConfig';
import { generateLevel } from './generator';
import { computeAccessible, findExitPath } from './pathfinding';
import { capacityOf, findBusSlotFor, settleBuses } from './busLogic';
import { shuffleInPlace } from './rng';

/**
 * Game state (treated as immutable by the UI; every action returns a new object):
 * {
 *   level, rows, cols,
 *   grid:   cells -> null | { type: 'wall' } |
 *           { type: 'p', id, color, hidden, ice?: hits left, key?: true, locked?: true }
 *   queue:  buses still to arrive, [{ color, capacity }]
 *   buses:  [bus | null] x ACTIVE_BUS_SLOTS, bus = { id, color, capacity, passengers: [{ id, color }] }
 *   dock:   [passenger | null] x dockSize (the open slots; MAX_DOCK_SIZE - dockSize are locked)
 *   dockSize, status: 'playing' | 'won' | 'lost', moves, busesTotal, busesDone, nextBusId
 * }
 */

export function cloneState(s) {
  return {
    ...s,
    grid: s.grid.map((row) => row.map((cell) => (cell && cell.type === 'p' ? { ...cell } : cell))),
    queue: s.queue.map((q) => ({ ...q })),
    buses: s.buses.map((b) => (b ? { ...b, passengers: b.passengers.slice() } : null)),
    dock: s.dock.slice(),
  };
}

function revealHidden(grid) {
  const acc = computeAccessible(grid);
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      const cell = grid[r][c];
      if (cell && cell.type === 'p' && cell.hidden && acc[r][c]) {
        grid[r][c] = { ...cell, hidden: false };
      }
    }
  }
}

function hasPlayableGridPassenger(s) {
  const acc = computeAccessible(s.grid);
  for (let r = 0; r < s.rows; r += 1) {
    for (let c = 0; c < s.cols; c += 1) {
      const cell = s.grid[r][c];
      if (acc[r][c] && cell && cell.type === 'p' && !cell.locked && findBusSlotFor(s.buses, cell.color) !== -1) return true;
    }
  }
  return false;
}

/**
 * Win: every bus has left. Lose: the holding dock is full, nobody in it can board, and no
 * reachable passenger in the lot matches an active bus.
 */
export function evaluateStatus(s) {
  if (s.busesDone >= s.busesTotal) {
    s.status = 'won';
    return s;
  }
  const dockFull = s.dock.every((p) => p !== null);
  if (!dockFull) {
    s.status = 'playing';
    return s;
  }
  s.status = hasPlayableGridPassenger(s) ? 'playing' : 'lost';
  return s;
}

export function createGameState(levelNumber) {
  const level = generateLevel(levelNumber);
  const s = {
    level: levelNumber,
    rows: level.rows,
    cols: level.cols,
    grid: level.grid,
    queue: level.busColors.map((color, i) => ({ color, capacity: level.busCaps[i] })),
    buses: new Array(ACTIVE_BUS_SLOTS).fill(null),
    dock: new Array(BASE_DOCK_SIZE).fill(null),
    dockSize: BASE_DOCK_SIZE,
    status: 'playing',
    moves: 0,
    busesTotal: level.busColors.length,
    busesDone: 0,
    nextBusId: 1,
  };
  settleBuses(s, null, null);
  return s;
}

/**
 * Player taps grid cell (r, c).
 * Returns { ok: false, reason } or { ok: true, state, steps } where steps are animation steps:
 *   { type: 'crack',  r, c, left, state }       a frozen passenger's ice cracked (left = hits to go)
 *   { type: 'moves',  moves: [{ passenger, from, to }], unlocked, state }
 *   { type: 'depart', slots: [slot], state }
 *   { type: 'arrive', slots: [slot], state }
 * Each step's `state` is the snapshot to display once that step is shown.
 * Reasons: 'inactive' | 'empty' | 'locked' | 'blocked' | 'dockFull'.
 */
export function tapCell(state, r, c) {
  if (state.status !== 'playing') return { ok: false, reason: 'inactive' };
  const cell = state.grid[r] && state.grid[r][c];
  if (!cell || cell.type !== 'p') return { ok: false, reason: 'empty' };
  if (cell.locked) return { ok: false, reason: 'locked' };

  const path = findExitPath(state.grid, r, c);
  if (!path) return { ok: false, reason: 'blocked' };

  if (cell.ice > 0) {
    const cracked = cloneState(state);
    const left = cell.ice - 1;
    cracked.grid[r][c] = { ...cell, ice: left };
    cracked.moves += 1;
    return { ok: true, state: cracked, steps: [{ type: 'crack', r, c, left, state: cloneState(cracked) }] };
  }

  const s = cloneState(state);
  const passenger = { id: cell.id, color: cell.color };
  let to;
  const slot = findBusSlotFor(s.buses, passenger.color);
  if (slot !== -1) {
    to = { kind: 'bus', slot, seat: s.buses[slot].passengers.length, capacity: capacityOf(s.buses[slot]) };
    s.buses[slot].passengers.push(passenger);
  } else {
    const index = s.dock.indexOf(null);
    if (index === -1) return { ok: false, reason: 'dockFull' };
    to = { kind: 'dock', index };
    s.dock[index] = passenger;
  }

  s.grid[r][c] = null;
  // The key passenger leaving opens every locked passenger.
  let unlocked = false;
  if (cell.key) {
    for (let i = 0; i < s.rows; i += 1) {
      for (let j = 0; j < s.cols; j += 1) {
        const other = s.grid[i][j];
        if (other && other.locked) {
          s.grid[i][j] = { ...other, locked: false };
          unlocked = true;
        }
      }
    }
  }
  revealHidden(s.grid);
  s.moves += 1;

  const steps = [
    {
      type: 'moves',
      moves: [{ passenger, from: { kind: 'grid', r, c, path }, to }],
      unlocked,
      state: cloneState(s),
    },
  ];
  settleBuses(s, steps, cloneState);
  evaluateStatus(s);
  return { ok: true, state: s, steps };
}

/** "Open Slot": unlocks one of the locked holding-dock slots for this level (ad or 100 coins). */
export function addDockSlot(state) {
  if (state.dockSize >= MAX_DOCK_SIZE) return state;
  const s = cloneState(state);
  s.dockSize += 1;
  s.dock.push(null);
  return evaluateStatus(s);
}

/**
 * "Shuffle Colors" power-up. Re-deals the colors of every passenger still in the lot.
 * It is a smart shuffle: reachable passengers are dealt the colors the active buses still need
 * first, so the player always gets real help. Color totals never change, so the level stays winnable.
 */
export function shuffleGridColors(state, rng = Math.random) {
  const s = cloneState(state);
  const acc = computeAccessible(s.grid);
  const reachable = [];
  const buried = [];
  const pool = {};

  for (let r = 0; r < s.rows; r += 1) {
    for (let c = 0; c < s.cols; c += 1) {
      const cell = s.grid[r][c];
      if (!cell || cell.type !== 'p') continue;
      pool[cell.color] = (pool[cell.color] || 0) + 1;
      if (acc[r][c] && !cell.locked) reachable.push([r, c]);
      else buried.push([r, c]);
    }
  }

  const needs = [];
  s.buses.forEach((bus) => {
    if (!bus) return;
    for (let k = bus.passengers.length; k < capacityOf(bus); k += 1) needs.push(bus.color);
  });

  shuffleInPlace(reachable, rng);
  const assigned = [];
  let next = 0;
  needs.forEach((color) => {
    if (next < reachable.length && pool[color] > 0) {
      pool[color] -= 1;
      assigned.push({ pos: reachable[next], color });
      next += 1;
    }
  });

  const rest = [];
  Object.keys(pool).forEach((color) => {
    for (let k = 0; k < pool[color]; k += 1) rest.push(color);
  });
  shuffleInPlace(rest, rng);
  reachable
    .slice(next)
    .concat(buried)
    .forEach((pos, i) => {
      assigned.push({ pos, color: rest[i] });
    });

  assigned.forEach(({ pos: [r, c], color }) => {
    s.grid[r][c] = { ...s.grid[r][c], color };
  });
  return evaluateStatus(s);
}

/** Revive after a lost game: one more dock slot plus a free smart shuffle. */
export function revive(state, rng = Math.random) {
  const withSlot = state.dockSize < MAX_DOCK_SIZE ? addDockSlot(state) : state;
  const s = shuffleGridColors(withSlot, rng);
  if (s.status === 'lost' && s.dockSize < MAX_DOCK_SIZE) return addDockSlot(s);
  return s;
}

export function countDockUsed(state) {
  return state.dock.reduce((n, p) => (p ? n + 1 : n), 0);
}
