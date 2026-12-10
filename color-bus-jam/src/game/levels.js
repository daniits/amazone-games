/**
 * 15 hand-tuned levels. Each one is generated deterministically from its seed, so the layout
 * is identical on every device and every replay.
 *
 * rows/cols   grid size
 * colors      how many passenger colors are in play (taken from COLOR_ORDER)
 * walls       wall pattern (see WALL_PATTERNS)
 * holes       empty parking spots at the start
 * hidden      chance that a buried passenger is a "?" mystery passenger until it is uncovered
 * mix         how aggressively colors are scrambled (swap attempts per passenger)
 * window      how far apart two scrambled passengers may be in the reference solution
 * dockLimit   the reference solution never needs more than this many holding-dock slots; it is
 *             never above BASE_DOCK_SIZE, so every level is solvable without opening a locked slot
 * seed        chosen offline by simulation against a "smart" player model (always boards when it
 *             can, and docks the color whose bus comes soonest), so its win rate follows a curve:
 *             100% on levels 1-3, then down to ~35% on level 15, with tougher spikes on 5, 10 and 15.
 *             Every level stays solvable: a known winning order is built into the generator.
 */
import { HARD_LEVEL_EVERY, MECHANIC_LEVELS } from '../constants/gameConfig';

export const LEVELS = [
  { rows: 4, cols: 4, colors: 2, walls: 'none', holes: 1, hidden: 0, mix: 0.5, window: 3, dockLimit: 1, seed: 8919 },
  { rows: 5, cols: 4, colors: 3, walls: 'none', holes: 2, hidden: 0, mix: 0.8, window: 4, dockLimit: 2, seed: 16838 },
  { rows: 5, cols: 5, colors: 3, walls: 'center', holes: 1, hidden: 0, mix: 8, window: 24, dockLimit: 4, seed: 25177 },
  { rows: 6, cols: 5, colors: 4, walls: 'none', holes: 0, hidden: 0, mix: 12, window: 80, dockLimit: 4, seed: 11867989 },
  { rows: 6, cols: 6, colors: 5, walls: 'pillars', holes: 0, hidden: 0.1, mix: 8, window: 80, dockLimit: 4, seed: 4649483 },
  { rows: 7, cols: 6, colors: 5, walls: 'corners', holes: 1, hidden: 0.15, mix: 12, window: 24, dockLimit: 4, seed: 1305806 },
  { rows: 7, cols: 6, colors: 5, walls: 'zigzag', holes: 0, hidden: 0.15, mix: 12, window: 24, dockLimit: 4, seed: 6131259 },
  { rows: 8, cols: 6, colors: 5, walls: 'center', holes: 1, hidden: 0.2, mix: 8, window: 80, dockLimit: 4, seed: 12423186 },
  { rows: 8, cols: 7, colors: 5, walls: 'columns', holes: 0, hidden: 0.2, mix: 8, window: 80, dockLimit: 4, seed: 2900766 },
  { rows: 8, cols: 7, colors: 6, walls: 'pillars', holes: 1, hidden: 0.25, mix: 12, window: 80, dockLimit: 3, seed: 1756789 },
  { rows: 9, cols: 7, colors: 6, walls: 'corners', holes: 0, hidden: 0.25, mix: 12, window: 80, dockLimit: 4, seed: 3440373 },
  { rows: 9, cols: 8, colors: 6, walls: 'zigzag', holes: 1, hidden: 0.3, mix: 8, window: 24, dockLimit: 3, seed: 6380187 },
  { rows: 10, cols: 8, colors: 7, walls: 'columns', holes: 0, hidden: 0.3, mix: 8, window: 80, dockLimit: 4, seed: 104759 },
  { rows: 10, cols: 8, colors: 7, walls: 'center', holes: 1, hidden: 0.35, mix: 8, window: 80, dockLimit: 4, seed: 112678 },
  { rows: 10, cols: 9, colors: 8, walls: 'pillars', holes: 0, hidden: 0.4, mix: 12, window: 24, dockLimit: 4, seed: 120329 },
];

export const TOTAL_DESIGNED_LEVELS = LEVELS.length;

const ENDLESS_PATTERNS = ['pillars', 'zigzag', 'columns', 'corners', 'center', 'none'];

/**
 * Endless mode cycles through these puzzles, each chosen offline by simulation (see ENDLESS_TABLE).
 * Every later pass through the cycle recolors the passengers and buses and mirrors the lot, so the
 * puzzles look new while keeping exactly the same, tested difficulty.
 */
export const ENDLESS_TABLE = [
  { mix: 8, window: 80, dockLimit: 4, seed: 1280535 }, // 0: ~56%
  { mix: 12, window: 80, dockLimit: 4, seed: 136559 }, // 1: ~57%
  { mix: 8, window: 80, dockLimit: 4, seed: 249083 }, // 2: ~45%
  { mix: 8, window: 24, dockLimit: 3, seed: 1618086 }, // 3: ~60%
  { mix: 8, window: 24, dockLimit: 4, seed: 2882754 }, // 4: ~37%
  { mix: 12, window: 80, dockLimit: 4, seed: 1529712 }, // 5: ~62%
  { mix: 8, window: 24, dockLimit: 4, seed: 908741 }, // 6: ~53%
  { mix: 12, window: 24, dockLimit: 4, seed: 497868 }, // 7: ~50%
  { mix: 8, window: 24, dockLimit: 4, seed: 296205 }, // 8: ~59%
  { mix: 8, window: 24, dockLimit: 4, seed: 2503433 }, // 9: ~23%
  { mix: 12, window: 24, dockLimit: 4, seed: 207438 }, // 10: ~53%
  { mix: 12, window: 24, dockLimit: 4, seed: 320086 }, // 11: ~57%
  { mix: 12, window: 24, dockLimit: 4, seed: 328005 }, // 12: ~43%
  { mix: 8, window: 24, dockLimit: 3, seed: 1487818 }, // 13: ~62%
  { mix: 8, window: 24, dockLimit: 3, seed: 553176 }, // 14: ~31%
  { mix: 12, window: 80, dockLimit: 3, seed: 352153 }, // 15: ~50%
  { mix: 12, window: 24, dockLimit: 4, seed: 254952 }, // 16: ~56%
  { mix: 12, window: 24, dockLimit: 4, seed: 1729077 }, // 17: ~47%
  { mix: 12, window: 80, dockLimit: 4, seed: 480640 }, // 18: ~62%
  { mix: 12, window: 80, dockLimit: 3, seed: 698016 }, // 19: ~38%
  { mix: 12, window: 24, dockLimit: 4, seed: 496086 }, // 20: ~51%
  { mix: 8, window: 80, dockLimit: 4, seed: 609002 }, // 21: ~54%
  { mix: 12, window: 80, dockLimit: 3, seed: 1559605 }, // 22: ~42%
  { mix: 12, window: 24, dockLimit: 4, seed: 310385 }, // 23: ~60%
  { mix: 12, window: 80, dockLimit: 4, seed: 632883 }, // 24: ~29%
  { mix: 8, window: 80, dockLimit: 4, seed: 1583239 }, // 25: ~50%
  { mix: 8, window: 24, dockLimit: 3, seed: 334017 }, // 26: ~49%
  { mix: 8, window: 80, dockLimit: 4, seed: 1180161 }, // 27: ~50%
  { mix: 8, window: 80, dockLimit: 4, seed: 454977 }, // 28: ~54%
  { mix: 8, window: 80, dockLimit: 4, seed: 567625 }, // 29: ~28%
  { mix: 12, window: 80, dockLimit: 4, seed: 366210 }, // 30: ~49%
  { mix: 8, window: 80, dockLimit: 4, seed: 374005 }, // 31: ~47%
  { mix: 12, window: 24, dockLimit: 4, seed: 695843 }, // 32: ~44%
  { mix: 8, window: 24, dockLimit: 3, seed: 1227282 }, // 33: ~58%
  { mix: 8, window: 24, dockLimit: 3, seed: 502098 }, // 34: ~33%
  { mix: 12, window: 80, dockLimit: 4, seed: 719992 }, // 35: ~55%
  { mix: 12, window: 80, dockLimit: 4, seed: 1251556 }, // 36: ~51%
  { mix: 12, window: 80, dockLimit: 4, seed: 421643 }, // 37: ~51%
  { mix: 8, window: 80, dockLimit: 4, seed: 953083 }, // 38: ~61%
  { mix: 8, window: 24, dockLimit: 3, seed: 960609 }, // 39: ~40%
  { mix: 12, window: 80, dockLimit: 3, seed: 1073773 }, // 40: ~58%
  { mix: 8, window: 80, dockLimit: 4, seed: 557924 }, // 41: ~56%
  { mix: 8, window: 24, dockLimit: 4, seed: 1193825 }, // 42: ~50%
  { mix: 8, window: 24, dockLimit: 4, seed: 573370 }, // 43: ~51%
  { mix: 12, window: 80, dockLimit: 4, seed: 1210179 }, // 44: ~33%
  { mix: 12, window: 80, dockLimit: 4, seed: 694453 }, // 45: ~53%
  { mix: 8, window: 24, dockLimit: 4, seed: 1016043 }, // 46: ~49%
  { mix: 12, window: 80, dockLimit: 4, seed: 500833 }, // 47: ~46%
  { mix: 8, window: 24, dockLimit: 3, seed: 717693 }, // 48: ~56%
  { mix: 8, window: 24, dockLimit: 3, seed: 1353986 }, // 49: ~34%
  { mix: 8, window: 24, dockLimit: 3, seed: 733531 }, // 50: ~49%
  { mix: 12, window: 24, dockLimit: 4, seed: 1998323 }, // 51: ~48%
  { mix: 12, window: 80, dockLimit: 4, seed: 540428 }, // 52: ~48%
  { mix: 12, window: 24, dockLimit: 4, seed: 966871 }, // 53: ~61%
  { mix: 12, window: 24, dockLimit: 4, seed: 1079519 }, // 54: ~28%
  { mix: 8, window: 80, dockLimit: 4, seed: 668790 }, // 55: ~54%
  { mix: 8, window: 24, dockLimit: 4, seed: 571588 }, // 56: ~50%
  { mix: 12, window: 24, dockLimit: 4, seed: 998547 }, // 57: ~43%
  { mix: 12, window: 24, dockLimit: 4, seed: 587550 }, // 58: ~62%
  { mix: 12, window: 80, dockLimit: 4, seed: 595861 }, // 59: ~37%
];

/** Fixed shape of endless puzzle `idx`; the tuned seed and scramble settings come from ENDLESS_TABLE. */
export function endlessShape(idx) {
  return {
    rows: 9 + (idx % 2),
    cols: 8 + (idx % 2),
    colors: 6 + (idx % 3),
    walls: ENDLESS_PATTERNS[idx % ENDLESS_PATTERNS.length],
    holes: idx % 2,
    hidden: 0.35 + (idx % 4) * 0.05,
  };
}

/**
 * Puzzle mechanics switched on for a level, by its "mechanics level" (the level number for
 * designed levels; for endless puzzles, the level where that puzzle first appears, so every pass
 * through the endless cycle keeps the mechanics it was tuned with).
 *   ice     number of frozen passengers (tap ICE_HITS times to break the ice)
 *   bigBus  number of 5-seat Big Buses
 *   lock    one locked group of passengers that opens when the key passenger leaves
 */
export function mechanicsFor(m) {
  return {
    ice: m >= MECHANIC_LEVELS.ice ? 2 + (m % 3) : 0,
    bigBus: m >= MECHANIC_LEVELS.bigBus ? 3 : 0,
    lock: m >= MECHANIC_LEVELS.lock,
  };
}

/** Every HARD_LEVEL_EVERY-th level is tuned tougher and pays double coins. */
export function isHardLevel(levelNumber) {
  return levelNumber >= HARD_LEVEL_EVERY && levelNumber % HARD_LEVEL_EVERY === 0;
}

function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

/**
 * Daily Challenge: the same puzzle for every player on a given day. It is one of the tuned endless
 * puzzles, recolored and mirrored by a date-based pass number, so it is fair and always solvable.
 */
export function dailyLevelNumber(dateKey) {
  const h = hashString(`daily:${dateKey}`);
  const cycle = Math.max(1, ENDLESS_TABLE.length);
  const idx = h % cycle;
  const pass = 1 + (Math.floor(h / cycle) % 997);
  return LEVELS.length + 1 + idx + cycle * pass;
}

export function getLevelConfig(levelNumber) {
  const n = Math.max(1, Math.floor(levelNumber));
  const defaultSeed = 1000 + n * 7919;
  if (n <= LEVELS.length) {
    const designed = LEVELS[n - 1];
    return {
      ...designed,
      seed: designed.seed || defaultSeed,
      levelNumber: n,
      endless: false,
      variant: 0,
      mechanics: mechanicsFor(n),
    };
  }
  const k = n - LEVELS.length - 1;
  const cycle = Math.max(1, ENDLESS_TABLE.length);
  const idx = k % cycle;
  const tuned = ENDLESS_TABLE[idx] || { mix: 8, window: 24, dockLimit: 4, seed: defaultSeed };
  return {
    ...endlessShape(idx),
    mix: tuned.mix,
    window: tuned.window,
    dockLimit: tuned.dockLimit,
    seed: tuned.seed,
    levelNumber: n,
    endless: true,
    variant: Math.floor(k / cycle),
    mechanics: mechanicsFor(LEVELS.length + 1 + idx),
  };
}

/**
 * Wall patterns never touch rows 0 and 1, so the top of the lot is always open.
 * Any passenger cell a pattern accidentally seals off is converted into a wall by the generator.
 */
export const WALL_PATTERNS = {
  none: () => false,
  center: (r, c, rows, cols) => {
    const midR = Math.floor(rows / 2);
    const midC = Math.floor(cols / 2);
    if (rows * cols <= 30) return r === midR && c === midC;
    const colOk = cols % 2 === 0 ? c === midC - 1 || c === midC : c === midC;
    return colOk && (r === midR || r === midR - 1);
  },
  pillars: (r, c) => r >= 2 && r % 3 === 2 && c % 3 === 1,
  corners: (r, c, rows, cols) => {
    if (r < 2) return false;
    if (r >= rows - 2 && (c === 0 || c === cols - 1)) return true;
    return r === rows - 1 && (c === 1 || c === cols - 2);
  },
  zigzag: (r, c, rows, cols) => {
    if (r < 2 || r % 2 !== 0) return false;
    const target = (r / 2) % 2 === 1 ? 1 : cols - 2;
    return c === target;
  },
  columns: (r, c, rows, cols) => {
    const left = Math.max(1, Math.floor(cols / 3));
    const right = cols - 1 - left;
    if (c !== left && c !== right) return false;
    return r >= 2 && r <= rows - 2 && r !== Math.floor(rows / 2);
  },
};
