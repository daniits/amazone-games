import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import MockAdOverlay from './src/components/MockAdOverlay';
import SplashIntro from './src/components/SplashIntro';
import { MONETIZATION_ENABLED } from './src/constants/gameConfig';
import { getTheme } from './src/constants/shop';
import { FONT, THEME } from './src/constants/theme';
import { AppProvider, useApp } from './src/context/AppContext';
import { dailyLevelNumber } from './src/game/levels';
import GameScreen from './src/screens/GameScreen';
import HomeScreen from './src/screens/HomeScreen';
import LevelSelectScreen from './src/screens/LevelSelectScreen';
import ShopScreen from './src/screens/ShopScreen';
import AdManager from './src/services/AdManager';
import PurchaseManager from './src/services/PurchaseManager';
import SoundManager from './src/services/SoundManager';
import { dateKey } from './src/utils/dates';

// Keep the native splash screen up until saved progress and fonts are loaded. Called at module
// scope (not in a component) so it runs before the splash could hide by itself.
SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 300, fade: true });

function Root() {
  const { ready: dataReady, setCurrentLevel, progress } = useApp();
  const [fontsLoaded, fontError] = useFonts({
    [FONT.bold]: require('./assets/fonts/Fredoka_700Bold.ttf'),
    [FONT.semi]: require('./assets/fonts/Fredoka_600SemiBold.ttf'),
  });
  // If the font ever fails to load, continue with the system font rather than blocking the game.
  const ready = dataReady && (fontsLoaded || !!fontError);
  const [screen, setScreen] = useState('home'); // 'home' | 'levels' | 'shop' | 'game'
  const [level, setLevel] = useState(1);
  const [mode, setMode] = useState('level'); // 'level' | 'daily'
  const [day, setDay] = useState(null); // date key of the Daily Challenge being played
  const [attempt, setAttempt] = useState(0);
  const screenRef = useRef(screen);
  const [introDone, setIntroDone] = useState(false);
  const finishIntro = useCallback(() => setIntroDone(true), []);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  const introDoneRef = useRef(false);
  useEffect(() => {
    screenRef.current = screen;
    introDoneRef.current = introDone;
  }, [screen, introDone]);

  useEffect(() => {
    SoundManager.init();
    if (MONETIZATION_ENABLED) {
      // Mock ads by default. For AppLovin MAX, see the instructions at the top of AdManager.js.
      AdManager.init();
      // Mock store by default. For Amazon In-App Purchasing, see the instructions at the top of PurchaseManager.js.
      PurchaseManager.init();
    }
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (AdManager.isShowingAd) return true; // never let Back skip an ad
      if (!introDoneRef.current) return true; // the intro finishes by itself in about 2 seconds
      if (screenRef.current !== 'home') {
        setScreen('home');
        return true;
      }
      return false; // on the home screen, Back exits the app
    });
    return () => sub.remove();
  }, []);

  const startLevel = useCallback(
    (n) => {
      setMode('level');
      setLevel(n);
      setAttempt((a) => a + 1);
      setCurrentLevel(n);
      setScreen('game');
    },
    [setCurrentLevel]
  );

  // Today's Daily Challenge: the same puzzle for every player, picked from the date.
  const startDaily = useCallback(() => {
    const key = dateKey();
    setMode('daily');
    setDay(key);
    setLevel(dailyLevelNumber(key));
    setAttempt((a) => a + 1);
    setScreen('game');
  }, []);

  const retry = useCallback(() => {
    if (mode === 'daily') startDaily();
    else startLevel(level);
  }, [mode, level, startDaily, startLevel]);

  const handleLeaveAfterWin = useCallback(
    async (destination) => {
      if (mode === 'daily') {
        // The Daily Challenge is a bonus: no interstitial after it.
        setScreen('home');
        return;
      }
      // No interstitials in the first levels, then one every few completed levels (see AdManager).
      if (MONETIZATION_ENABLED) await AdManager.onLevelComplete(level);
      if (destination === 'next') startLevel(level + 1);
      else setScreen('home');
    },
    [mode, level, startLevel]
  );

  if (!ready) {
    // Hidden behind the native splash screen; same color so nothing flashes.
    return <View style={[styles.root, styles.loading]} />;
  }

  return (
    <View style={styles.root}>
      <StatusBar style={getTheme(progress.shop.theme).statusBar} />
      {screen === 'home' ? (
        <HomeScreen onPlay={startLevel} onLevels={() => setScreen('levels')} onShop={() => setScreen('shop')} onDaily={startDaily} />
      ) : null}
      {screen === 'levels' ? <LevelSelectScreen onBack={() => setScreen('home')} onSelect={startLevel} /> : null}
      {screen === 'shop' ? <ShopScreen onBack={() => setScreen('home')} /> : null}
      {screen === 'game' ? (
        <GameScreen
          key={`${mode}-${level}-${attempt}`}
          level={level}
          mode={mode}
          dateKey={day}
          onHome={() => setScreen('home')}
          onRetry={retry}
          onLeaveAfterWin={handleLeaveAfterWin}
        />
      ) : null}
      {!introDone ? <SplashIntro skin={progress.shop.skin} onDone={finishIntro} /> : null}
      {MONETIZATION_ENABLED ? <MockAdOverlay /> : null}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Root />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: THEME.skyTop },
  loading: { backgroundColor: '#3DB8FF' },
});
