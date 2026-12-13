import AsyncStorage from '@react-native-async-storage/async-storage';
import { ANIMALS, STARTER_ANIMALS } from '../constants/content';
import { GAMES } from '../constants/games';
import { ALPHABET } from '../game/letters';

const KEYS = {
  PROGRESS: '@tinyzoo/progress/v1',
  SETTINGS: '@tinyzoo/settings/v1',
};

const GAME_IDS = GAMES.map((g) => g.id);

function emptyPerGame(value) {
  return Object.fromEntries(GAME_IDS.map((id) => [id, value]));
}

export const DEFAULT_PROGRESS = {
  stars: 0, // total stars: one per completed set, in any game
  zoo: STARTER_ANIMALS, // how many animals (from the start of ANIMALS) have joined the zoo
  levels: emptyPerGame(1), // difficulty level per game
  sets: emptyPerGame(0), // completed sets per game
  nextLetter: 0, // ABC Tracing: index in ALPHABET of the next letter to trace
};

export const DEFAULT_SETTINGS = {
  sound: true,
  voice: true,
};

const toCount = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
};

function sanitizePerGame(raw, fallback, min, max) {
  const source = raw && typeof raw === 'object' ? raw : {};
  return Object.fromEntries(
    GAME_IDS.map((id) => {
      const n = toCount(source[id], fallback);
      return [id, Math.min(max(id), Math.max(min, n))];
    })
  );
}

export function sanitizeProgress(raw) {
  const p = raw && typeof raw === 'object' ? raw : {};
  const maxLevel = (id) => GAMES.find((g) => g.id === id).maxLevel;
  return {
    stars: toCount(p.stars),
    zoo: Math.min(ANIMALS.length, Math.max(STARTER_ANIMALS, toCount(p.zoo, STARTER_ANIMALS))),
    levels: sanitizePerGame(p.levels, 1, 1, maxLevel),
    sets: sanitizePerGame(p.sets, 0, 0, () => Number.MAX_SAFE_INTEGER),
    nextLetter: toCount(p.nextLetter) % ALPHABET.length,
  };
}

function sanitizeSettings(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  return {
    sound: typeof s.sound === 'boolean' ? s.sound : DEFAULT_SETTINGS.sound,
    voice: typeof s.voice === 'boolean' ? s.voice : DEFAULT_SETTINGS.voice,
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
