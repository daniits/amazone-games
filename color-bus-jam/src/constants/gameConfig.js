// Master switch for ads and in-app purchases.
// false (v1.0, first Amazon release): no ads of any kind, no purchases, no "watch an ad" buttons,
//   no coin packs / Remove Ads / Restore purchase, and the mock ad/store screens are never shown.
//   Everything paid with coins (power-ups, skins, themes) and all free rewards keep working.
// true: ads (AppLovin MAX) and purchases (expo-iap) as described in README.md.
export const MONETIZATION_ENABLED = false;

export const BUS_CAPACITY = 3; // seats on a normal bus
export const BIG_BUS_CAPACITY = 5; // seats on a "Big Bus"
export const ACTIVE_BUS_SLOTS = 2;

// Holding dock: MAX_DOCK_SIZE slots are drawn, BASE_DOCK_SIZE start open, the rest are locked.
// A locked slot opens for the rest of the level with a rewarded ad or SLOT_UNLOCK_COIN_COST coins.
export const BASE_DOCK_SIZE = 4;
export const MAX_DOCK_SIZE = 7;
export const SLOT_UNLOCK_COIN_COST = 100;

export const STARTING_COINS = 100;
export const POWERUP_COIN_COST = 60; // Shuffle
export const COINS_BASE_REWARD = 15;
export const COINS_PER_STAR = 5;

// Every HARD_LEVEL_EVERY-th level is a "HARD" level that pays HARD_REWARD_MULTIPLIER x coins.
export const HARD_LEVEL_EVERY = 5;
export const HARD_REWARD_MULTIPLIER = 2;

// Interstitials: none during the first INTERSTITIAL_FREE_LEVELS levels, then one every N completed levels.
export const INTERSTITIAL_FREE_LEVELS = 5;
export const INTERSTITIAL_EVERY_N_LEVELS = 3;

// Level at which each puzzle mechanic first appears (a "NEW!" popup explains it once).
export const MECHANIC_LEVELS = {
  mystery: 5,
  ice: 12,
  bigBus: 18,
  lock: 26,
};
export const ICE_HITS = 2; // taps needed to break a frozen passenger free

// Daily login reward: coins for day 1..7 of a streak. Day 7 also gives a free power-up of each kind.
export const DAILY_REWARDS = [20, 30, 40, 60, 80, 100, 200];
export const DAILY_CHALLENGE_REWARD = 50;

// A new city (chapter) every LEVELS_PER_CITY levels.
export const LEVELS_PER_CITY = 20;

// Animation timings (ms)
export const ANIM = {
  pathTotalMax: 300,
  pathStepMax: 70,
  flyToTarget: 260,
  busDepart: 420,
  busArrive: 420,
  shake: 260,
};
