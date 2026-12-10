import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FONT, getColor, THEME } from '../constants/theme';
import { busGeometry, uiScale } from '../utils/layout';
import Bus from './Bus';
import { Cloud } from './Background';

const TITLE = [
  ['C', 'red'],
  ['O', 'blue'],
  ['L', 'green'],
  ['O', 'yellow'],
  ['R', 'purple'],
];
const INTRO_BUS = {
  id: 'intro',
  color: 'yellow',
  passengers: [
    { id: 'i1', color: 'red' },
    { id: 'i2', color: 'blue' },
    { id: 'i3', color: 'green' },
  ],
};
const EMPTY = new Set();
const SHOW_MS = 2000; // how long the intro stays before fading into the Home screen

/**
 * Animated intro shown over the Home screen right after the native splash screen hides.
 * It starts with the same sky blue as the native splash, so the hand-over is seamless.
 * Tap anywhere to skip. Calls onDone once it has faded out.
 */
export default function SplashIntro({ skin = 'classic', onDone }) {
  const { width, height } = useWindowDimensions();
  const s = Math.min(uiScale(width, height), height / 760);
  const busW = Math.round(Math.min(width * 0.62, 260 * s));
  const geo = useMemo(() => busGeometry(busW, Math.round(busW * 0.44)), [busW]);

  const enter = useState(() => new Animated.Value(0))[0]; // bus drives in, title pops
  const bounce = useState(() => new Animated.Value(0))[0]; // looping letter bounce
  const load = useState(() => new Animated.Value(0))[0]; // loading bar
  const fade = useState(() => new Animated.Value(1))[0];
  const finished = useRef(false);

  useEffect(() => {
    const finish = () => {
      if (finished.current) return;
      finished.current = true;
      Animated.timing(fade, { toValue: 0, duration: 350, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => onDone());
    };
    const loop = Animated.loop(Animated.timing(bounce, { toValue: 1, duration: 1200, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    Animated.spring(enter, { toValue: 1, friction: 6, tension: 40, useNativeDriver: true }).start();
    Animated.timing(load, { toValue: 1, duration: SHOW_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: false }).start(finish);
    return () => loop.stop();
  }, [enter, bounce, load, fade, onDone]);

  const skip = () => {
    load.stopAnimation();
    if (finished.current) return;
    finished.current = true;
    Animated.timing(fade, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => onDone());
  };

  const letter = 54 * s;
  const outline = Math.max(2, 3 * s);
  const barW = Math.min(width * 0.6, 280 * s);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={skip} accessibilityRole="button" accessibilityLabel="Skip intro">
        <LinearGradient colors={['#3DB8FF', '#B8EEFF']} style={StyleSheet.absoluteFill} />
        <View style={{ position: 'absolute', left: width * 0.06, top: height * 0.1 }}>
          <Cloud size={90 * s} />
        </View>
        <View style={{ position: 'absolute', right: width * 0.04, top: height * 0.2 }}>
          <Cloud size={70 * s} opacity={0.8} />
        </View>

        <View style={styles.center}>
          <Animated.View style={{ alignItems: 'center', transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }], opacity: enter }}>
            <View style={styles.row}>
              {TITLE.map(([ch, color], i) => (
                <Animated.Text
                  key={i}
                  allowFontScaling={false}
                  style={[
                    styles.letter,
                    {
                      fontSize: letter,
                      lineHeight: letter * 1.15,
                      color: getColor(color).main,
                      textShadowOffset: { width: 0, height: letter * 0.09 },
                      transform: [
                        {
                          translateY: bounce.interpolate({
                            inputRange: [0, 0.25, 0.5, 0.75, 1],
                            outputRange: [0, i % 2 ? -letter * 0.1 : letter * 0.05, 0, i % 2 ? letter * 0.05 : -letter * 0.1, 0],
                          }),
                        },
                        { rotate: i % 2 ? '5deg' : '-5deg' },
                      ],
                    },
                  ]}
                >
                  {ch}
                </Animated.Text>
              ))}
            </View>
            <View style={[styles.row, { marginTop: -8 * s }]}>
              <Text allowFontScaling={false} style={[styles.white, { fontSize: 56 * s, lineHeight: 64 * s, textShadowOffset: { width: 0, height: 5 * s } }]}>
                BUS{' '}
              </Text>
              <Text allowFontScaling={false} style={[styles.jam, { fontSize: 72 * s, lineHeight: 80 * s, textShadowOffset: { width: 0, height: 6 * s } }]}>
                JAM
              </Text>
            </View>
          </Animated.View>

          {/* road with the bus driving in */}
          <View style={{ width: '100%', marginTop: 28 * s, height: geo.h + 30 * s }}>
            <View style={[styles.road, { top: geo.h * 0.45, height: geo.h * 0.55 + 30 * s, borderTopWidth: outline, borderBottomWidth: outline }]}>
              <View style={[styles.dashes, { top: (geo.h * 0.55 + 30 * s) * 0.55 }]}>
                {Array.from({ length: Math.ceil(width / (44 * s)) + 1 }, (_, i) => (
                  <View key={i} style={{ width: 22 * s, height: 4 * s, marginRight: 22 * s, borderRadius: 2 * s, backgroundColor: '#FFFFFF' }} />
                ))}
              </View>
            </View>
            <Animated.View
              style={{
                position: 'absolute',
                top: 8 * s,
                left: (width - busW) / 2,
                transform: [{ translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] }) }],
              }}
            >
              <Bus bus={INTRO_BUS} geo={geo} hiddenIds={EMPTY} skin={skin} />
            </Animated.View>
          </View>

          <View style={[styles.barTrack, { width: barW, height: 18 * s, borderRadius: 9 * s, borderWidth: outline, marginTop: 30 * s }]}>
            <Animated.View style={{ height: '100%', borderRadius: 9 * s, backgroundColor: THEME.accent, width: load.interpolate({ inputRange: [0, 1], outputRange: ['4%', '100%'] }) }} />
          </View>
          <Text allowFontScaling={false} style={[styles.loading, { fontSize: 15 * s, marginTop: 8 * s }]}>
            Getting the buses ready...
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  letter: { fontFamily: FONT.bold, textShadowColor: THEME.ink, textShadowRadius: 0, marginHorizontal: 1 },
  white: { color: '#FFFFFF', fontFamily: FONT.bold, textShadowColor: THEME.ink, textShadowRadius: 0 },
  jam: { color: THEME.accent, fontFamily: FONT.bold, textShadowColor: THEME.ink, textShadowRadius: 0 },
  road: { position: 'absolute', left: 0, right: 0, backgroundColor: THEME.road, borderColor: THEME.ink, overflow: 'hidden' },
  dashes: { position: 'absolute', left: 0, flexDirection: 'row' },
  barTrack: { backgroundColor: '#FFFFFF', borderColor: THEME.ink, overflow: 'hidden' },
  loading: { color: THEME.textInk, fontFamily: FONT.bold },
});
