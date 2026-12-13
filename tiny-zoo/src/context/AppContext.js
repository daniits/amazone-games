import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ANIMALS } from '../constants/content';
import { GAME_BY_ID } from '../constants/games';
import { ALPHABET } from '../game/letters';
import SoundManager from '../services/SoundManager';
import Voice from '../services/Voice';
import {
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
} from '../storage/storage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(DEFAULT_PROGRESS);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  // The latest progress, so completeSet() can return its result synchronously.
  const progressRef = useRef(DEFAULT_PROGRESS);

  useEffect(() => {
    let alive = true;
    Promise.all([loadProgress(), loadSettings()]).then(([p, s]) => {
      if (!alive) return;
      progressRef.current = p;
      setProgress(p);
      setSettings(s);
      SoundManager.setEnabled(s.sound);
      Voice.setEnabled(s.voice);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const commit = useCallback((next) => {
    progressRef.current = next;
    setProgress(next);
    saveProgress(next);
  }, []);

  /**
   * Called when the child finishes a set of rounds in a game: one star, the game's level goes
   * up (to its maximum), and the next animal joins the zoo while any are left.
   * Returns { newAnimal } with the animal that joined, or null when the zoo is full.
   */
  const completeSet = useCallback(
    (gameId) => {
      const p = progressRef.current;
      const game = GAME_BY_ID[gameId];
      const newAnimal = p.zoo < ANIMALS.length ? ANIMALS[p.zoo] : null;
      commit({
        ...p,
        stars: p.stars + 1,
        zoo: newAnimal ? p.zoo + 1 : p.zoo,
        levels: { ...p.levels, [gameId]: Math.min(game.maxLevel, p.levels[gameId] + 1) },
        sets: { ...p.sets, [gameId]: p.sets[gameId] + 1 },
      });
      return { newAnimal };
    },
    [commit]
  );

  /** ABC Tracing: move on to the next letter (Z wraps back to A). */
  const advanceLetter = useCallback(() => {
    const p = progressRef.current;
    commit({ ...p, nextLetter: (p.nextLetter + 1) % ALPHABET.length });
  }, [commit]);

  const resetProgress = useCallback(() => commit(DEFAULT_PROGRESS), [commit]);

  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      saveSettings(next);
      return next;
    });
    if (key === 'sound') SoundManager.setEnabled(value);
    if (key === 'voice') Voice.setEnabled(value);
  }, []);

  const value = useMemo(
    () => ({ ready, progress, settings, completeSet, advanceLetter, resetProgress, updateSetting }),
    [ready, progress, settings, completeSet, advanceLetter, resetProgress, updateSetting]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
