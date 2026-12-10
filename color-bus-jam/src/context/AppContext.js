import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DAILY_REWARDS } from '../constants/gameConfig';
import { FREE_COINS_AD_REWARD, FREE_COINS_ADS_PER_DAY, SKINS, THEMES } from '../constants/shop';
import {
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
} from '../storage/storage';
import AdManager from '../services/AdManager';
import PurchaseManager from '../services/PurchaseManager';
import SoundManager from '../services/SoundManager';
import { dailyRewardStatus, dateKey } from '../utils/dates';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(DEFAULT_PROGRESS);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  // Refs hold the latest values so actions (e.g. spendCoins) can answer synchronously.
  const progressRef = useRef(DEFAULT_PROGRESS);
  const settingsRef = useRef(DEFAULT_SETTINGS);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [p, s] = await Promise.all([loadProgress(), loadSettings()]);
      if (cancelled) return;
      progressRef.current = p;
      settingsRef.current = s;
      setProgress(p);
      setSettings(s);
      SoundManager.setSoundEnabled(s.sound);
      SoundManager.setVibrationEnabled(s.vibration);
      AdManager.setAdsRemoved(p.adsRemoved);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const commitProgress = useCallback((next) => {
    progressRef.current = next;
    setProgress(next);
    saveProgress(next);
  }, []);

  const updateSettings = useCallback((patch) => {
    const next = { ...settingsRef.current, ...patch };
    settingsRef.current = next;
    setSettings(next);
    SoundManager.setSoundEnabled(next.sound);
    SoundManager.setVibrationEnabled(next.vibration);
    saveSettings(next);
  }, []);

  const setCurrentLevel = useCallback(
    (level) => {
      const p = progressRef.current;
      const clamped = Math.max(1, Math.min(level, p.highestUnlocked));
      if (clamped !== p.currentLevel) commitProgress({ ...p, currentLevel: clamped });
    },
    [commitProgress]
  );

  const completeLevel = useCallback(
    (level, stars, coinsEarned) => {
      const p = progressRef.current;
      const key = String(level);
      const nextLevel = level + 1;
      commitProgress({
        ...p,
        coins: p.coins + coinsEarned,
        highestUnlocked: Math.max(p.highestUnlocked, nextLevel),
        currentLevel: nextLevel,
        stars: { ...p.stars, [key]: Math.max(p.stars[key] || 0, stars) },
      });
    },
    [commitProgress]
  );

  const addCoins = useCallback(
    (amount) => {
      const p = progressRef.current;
      commitProgress({ ...p, coins: p.coins + Math.max(0, Math.floor(amount)) });
    },
    [commitProgress]
  );

  // Coins bought in the store arrive here, even when the store delivers a purchase late. Only after
  // the saved progress has loaded, so a purchase can never be overwritten by the load.
  useEffect(() => {
    if (!ready) return undefined;
    return PurchaseManager.setCoinsHandler(addCoins);
  }, [ready, addCoins]);

  /** Gives the reward for one watched "free coins" ad. Returns the coins given (0 if none left today). */
  const claimFreeCoins = useCallback(() => {
    const p = progressRef.current;
    const today = dateKey();
    const used = p.freeCoins.day === today ? p.freeCoins.count : 0;
    if (used >= FREE_COINS_ADS_PER_DAY) return 0;
    commitProgress({ ...p, coins: p.coins + FREE_COINS_AD_REWARD, freeCoins: { day: today, count: used + 1 } });
    return FREE_COINS_AD_REWARD;
  }, [commitProgress]);

  const spendCoins = useCallback(
    (amount) => {
      const p = progressRef.current;
      if (p.coins < amount) return false;
      commitProgress({ ...p, coins: p.coins - amount });
      return true;
    },
    [commitProgress]
  );

  /** Claims today's login reward. Returns { day, coins, bonus } or null if already claimed today. */
  const claimDailyReward = useCallback(
    (multiplier = 1) => {
      const p = progressRef.current;
      const today = dateKey();
      const status = dailyRewardStatus(p.daily, today);
      if (!status.canClaim) return null;
      const coins = DAILY_REWARDS[status.day - 1] * multiplier;
      const bonus = status.day === DAILY_REWARDS.length;
      commitProgress({
        ...p,
        coins: p.coins + coins,
        daily: { lastClaim: today, streak: status.day },
        inventory: bonus ? { shuffle: p.inventory.shuffle + 1, slot: p.inventory.slot + 1 } : p.inventory,
      });
      return { day: status.day, coins, bonus };
    },
    [commitProgress]
  );

  /** Uses one free power-up ('shuffle' | 'slot') from the inventory. Returns false if none left. */
  const consumeFreePowerUp = useCallback(
    (kind) => {
      const p = progressRef.current;
      if (!p.inventory[kind]) return false;
      commitProgress({ ...p, inventory: { ...p.inventory, [kind]: p.inventory[kind] - 1 } });
      return true;
    },
    [commitProgress]
  );

  /** kind: 'skin' | 'theme'. Returns 'bought' | 'owned' | 'poor' | 'unknown'. Buying also equips. */
  const buyShopItem = useCallback(
    (kind, id) => {
      const p = progressRef.current;
      const list = kind === 'skin' ? SKINS : THEMES;
      const item = list.find((x) => x.id === id);
      if (!item) return 'unknown';
      const ownedKey = kind === 'skin' ? 'skins' : 'themes';
      if (p.shop[ownedKey].includes(id)) return 'owned';
      if (p.coins < item.price) return 'poor';
      commitProgress({
        ...p,
        coins: p.coins - item.price,
        shop: { ...p.shop, [ownedKey]: [...p.shop[ownedKey], id], [kind]: id },
      });
      return 'bought';
    },
    [commitProgress]
  );

  const equipShopItem = useCallback(
    (kind, id) => {
      const p = progressRef.current;
      const ownedKey = kind === 'skin' ? 'skins' : 'themes';
      if (!p.shop[ownedKey].includes(id) || p.shop[kind] === id) return;
      commitProgress({ ...p, shop: { ...p.shop, [kind]: id } });
    },
    [commitProgress]
  );

  /** Records today's Daily Challenge win. Returns the coins granted (0 if it was already done today). */
  const completeDailyChallenge = useCallback(
    (day, coins) => {
      const p = progressRef.current;
      if (p.challenge.lastDone === day) return 0;
      commitProgress({ ...p, coins: p.coins + coins, challenge: { lastDone: day } });
      return coins;
    },
    [commitProgress]
  );

  const setAdsRemoved = useCallback(
    (removed) => {
      const p = progressRef.current;
      AdManager.setAdsRemoved(removed);
      if (p.adsRemoved !== removed) commitProgress({ ...p, adsRemoved: removed });
    },
    [commitProgress]
  );

  const markTipSeen = useCallback(
    (id) => {
      const p = progressRef.current;
      if (!p.tipsSeen.includes(id)) commitProgress({ ...p, tipsSeen: [...p.tipsSeen, id] });
    },
    [commitProgress]
  );

  // A paid "Remove Ads" purchase survives a progress reset.
  const resetProgress = useCallback(() => {
    const p = progressRef.current;
    commitProgress({ ...DEFAULT_PROGRESS, stars: {}, adsRemoved: p.adsRemoved });
  }, [commitProgress]);

  const value = useMemo(
    () => ({
      ready,
      progress,
      settings,
      updateSettings,
      setCurrentLevel,
      completeLevel,
      addCoins,
      spendCoins,
      claimDailyReward,
      consumeFreePowerUp,
      buyShopItem,
      equipShopItem,
      completeDailyChallenge,
      setAdsRemoved,
      markTipSeen,
      claimFreeCoins,
      resetProgress,
    }),
    [
      ready,
      progress,
      settings,
      updateSettings,
      setCurrentLevel,
      completeLevel,
      addCoins,
      spendCoins,
      claimDailyReward,
      consumeFreePowerUp,
      buyShopItem,
      equipShopItem,
      completeDailyChallenge,
      setAdsRemoved,
      markTipSeen,
      claimFreeCoins,
      resetProgress,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
