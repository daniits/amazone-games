import AsyncStorage from '@react-native-async-storage/async-storage';
import { DAILY_REWARDS, STARTING_COINS } from '../constants/gameConfig';
import { SKIN_IDS, THEME_IDS } from '../constants/shop';

const KEYS = {
  PROGRESS: '@colorbusjam/progress/v1',
  SETTINGS: '@colorbusjam/settings/v1',
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const DEFAULT_PROGRESS = {
  currentLevel: 1, // level the PLAY button starts
  highestUnlocked: 1,
  coins: STARTING_COINS,
  stars: {}, // { [levelNumber]: 1..3 }
  inventory: { shuffle: 0, slot: 0 }, // free power-ups (from the day-7 daily reward)
  daily: { lastClaim: null, streak: 0 }, // daily login reward calendar
  challenge: { lastDone: null }, // date of the last completed Daily Challenge
  shop: { skins: ['classic'], themes: ['day'], skin: 'classic', theme: 'day' },
  adsRemoved: false, // "Remove Ads" purchase: no interstitials
  tipsSeen: [], // mechanics whose "NEW!" popup was shown
  freeCoins: { day: null, count: 0 }, // "watch an ad for coins" uses today (Shop)
};

export const DEFAULT_SETTINGS = {
  sound: true,
  vibration: true,
};

const toPositiveInt = (value, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : fallback;
};

const toCount = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

const toDate = (value) => (typeof value === 'string' && DATE_RE.test(value) ? value : null);

function sanitizeShop(raw) {
  const shop = raw && typeof raw === 'object' ? raw : {};
  const skins = Array.isArray(shop.skins) ? shop.skins.filter((id) => SKIN_IDS.includes(id)) : [];
  const themes = Array.isArray(shop.themes) ? shop.themes.filter((id) => THEME_IDS.includes(id)) : [];
  if (!skins.includes(SKIN_IDS[0])) skins.unshift(SKIN_IDS[0]);
  if (!themes.includes(THEME_IDS[0])) themes.unshift(THEME_IDS[0]);
  return {
    skins: [...new Set(skins)],
    themes: [...new Set(themes)],
    skin: skins.includes(shop.skin) ? shop.skin : SKIN_IDS[0],
    theme: themes.includes(shop.theme) ? shop.theme : THEME_IDS[0],
  };
}

export function sanitizeProgress(raw) {
  const p = raw && typeof raw === 'object' ? raw : {};
  const highestUnlocked = toPositiveInt(p.highestUnlocked, 1);
  const currentLevel = Math.min(toPositiveInt(p.currentLevel, 1), highestUnlocked);
  const coins = Number.isFinite(Number(p.coins)) && Number(p.coins) >= 0 ? Math.floor(Number(p.coins)) : STARTING_COINS;
  const stars = {};
  if (p.stars && typeof p.stars === 'object') {
    Object.keys(p.stars).forEach((key) => {
      const value = Number(p.stars[key]);
      if (Number.isFinite(value) && value >= 1 && value <= 3) stars[key] = Math.floor(value);
    });
  }
  const inv = p.inventory && typeof p.inventory === 'object' ? p.inventory : {};
  const daily = p.daily && typeof p.daily === 'object' ? p.daily : {};
  const streak = toCount(daily.streak);
  const challenge = p.challenge && typeof p.challenge === 'object' ? p.challenge : {};
  const freeCoins = p.freeCoins && typeof p.freeCoins === 'object' ? p.freeCoins : {};
  return {
    currentLevel,
    highestUnlocked,
    coins,
    stars,
    inventory: { shuffle: toCount(inv.shuffle), slot: toCount(inv.slot) },
    daily: { lastClaim: toDate(daily.lastClaim), streak: Math.min(streak, DAILY_REWARDS.length) },
    challenge: { lastDone: toDate(challenge.lastDone) },
    shop: sanitizeShop(p.shop),
    adsRemoved: p.adsRemoved === true,
    tipsSeen: Array.isArray(p.tipsSeen) ? p.tipsSeen.filter((t) => typeof t === 'string') : [],
    freeCoins: { day: toDate(freeCoins.day), count: toCount(freeCoins.count) },
  };
}

function sanitizeSettings(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  return {
    sound: typeof s.sound === 'boolean' ? s.sound : DEFAULT_SETTINGS.sound,
    vibration: typeof s.vibration === 'boolean' ? s.vibration : DEFAULT_SETTINGS.vibration,
  };
}

async function readJSON(key) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function writeJSON(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable: the game keeps running with in-memory state.
  }
}

export async function loadProgress() {
  return sanitizeProgress(await readJSON(KEYS.PROGRESS));
}

export function saveProgress(progress) {
  return writeJSON(KEYS.PROGRESS, progress);
}

export async function loadSettings() {
  return sanitizeSettings(await readJSON(KEYS.SETTINGS));
}

export function saveSettings(settings) {
  return writeJSON(KEYS.SETTINGS, settings);
}
