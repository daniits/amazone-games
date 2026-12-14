import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FONT, THEME } from './src/constants/theme';
import { AppProvider, useApp } from './src/context/AppContext';
import SplashIntro from './src/components/SplashIntro';
import GameShell from './src/screens/GameShell';
import HomeScreen from './src/screens/HomeScreen';
import ZooScreen from './src/screens/ZooScreen';
import SoundManager from './src/services/SoundManager';
import Voice from './src/services/Voice';

// Keep the native splash screen up until saved progress and fonts are loaded. Called at module
// scope (not in a component) so it runs before the splash could hide by itself.
SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 300, fade: true });

function Root() {
  const { ready: dataReady } = useApp();
  const [fontsLoaded, fontError] = useFonts({
    [FONT.bold]: require('./assets/fonts/Fredoka_700Bold.ttf'),
    [FONT.semi]: require('./assets/fonts/Fredoka_600SemiBold.ttf'),
  });
  // If the font ever fails to load, continue with the system font rather than blocking the game.
  const ready = dataReady && (fontsLoaded || !!fontError);
  const [screen, setScreen] = useState('home'); // 'home' | 'zoo' | 'game'
  const [gameId, setGameId] = useState(null);
  // The animated title card: 'show' -> 'leaving' (Home mounts under it while it fades) -> 'gone'.
  const [intro, setIntro] = useState('show');
  const screenRef = useRef(screen);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  useEffect(() => {
    SoundManager.init();
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screenRef.current !== 'home') {
        Voice.stop();
        setScreen('home');
        return true;
      }
      return false; // on the Home screen, Back leaves the app
    });
    return () => sub.remove();
  }, []);

  if (!ready) {
    // Hidden behind the native splash screen; same color so nothing flashes.
    return <View style={styles.root} />;
  }

  const goHome = () => {
    Voice.stop();
    setScreen('home');
  };

  return (
    <View style={styles.root}>
      <StatusBar hidden />
      {intro !== 'show' && screen === 'home' ? (
        <HomeScreen
          onPlay={(id) => {
            setGameId(id);
            setScreen('game');
          }}
          onZoo={() => setScreen('zoo')}
        />
      ) : null}
      {screen === 'zoo' ? <ZooScreen onHome={goHome} /> : null}
      {screen === 'game' && gameId ? <GameShell gameId={gameId} onHome={goHome} onZoo={() => setScreen('zoo')} /> : null}
      {intro !== 'gone' ? <SplashIntro onFinish={() => setIntro('leaving')} onHidden={() => setIntro('gone')} /> : null}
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
  // On the web, dragging with a mouse would select text, and a selection change ends the drag.
  root: { flex: 1, backgroundColor: THEME.skyTop, ...(Platform.OS === 'web' ? { userSelect: 'none' } : null) },
});
