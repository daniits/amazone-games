import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { FONT, THEME, inkShadow } from '../constants/theme';
import SoundManager from '../services/SoundManager';
import { useLayout } from '../utils/layout';
import Background from './Background';
import Pic from './Pic';

const TITLE = 'Tiny Zoo';
const LETTER_COLORS = [THEME.red, THEME.orange, THEME.yellow, THEME.green, null, THEME.teal, THEME.blue, THEME.purple];
const PARADE = ['elephant', 'giraffe', 'panda', 'monkey', 'penguin'];
const SHOW_MS = 2600;
const FADE_MS = 380;

/**
 * The animated title card shown once when the app opens, right after the native splash screen
 * (same sky color, so the hand-over is seamless). The lion pops in, the title letters bounce in
 * one by one, a parade of animals hops below, and a bar fills. A tap skips it.
 * onFinish fires when the fade-out starts (Home can mount underneath), onHidden when it is gone.
 */
export default function SplashIntro({ onFinish, onHidden }) {
  const { s } = useLayout();
  const [lion] = useState(() => new Animated.Value(0));
  const [bob] = useState(() => new Animated.Value(0));
  const [letters] = useState(() => TITLE.split('').map(() => new Animated.Value(0)));
  const [sub] = useState(() => new Animated.Value(0));
  const [hops] = useState(() => PARADE.map(() => new Animated.Value(0)));
  const [bar] = useState(() => new Animated.Value(0));
  const [fade] = useState(() => new Animated.Value(1));
  const leaving = useRef(false);
  const callbacks = useRef({ onFinish, onHidden });

  useEffect(() => {
    callbacks.current = { onFinish, onHidden };
  }, [onFinish, onHidden]);

  const leave = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    if (callbacks.current.onFinish) callbacks.current.onFinish();
    Animated.timing(fade, { toValue: 0, duration: FADE_MS, useNativeDriver: true }).start(() => {
      if (callbacks.current.onHidden) callbacks.current.onHidden();
    });
  }, [fade]);

  useEffect(() => {
    SoundManager.play('pop');
    const spring = (v, delay) =>
      Animated.sequence([Animated.delay(delay), Animated.spring(v, { toValue: 1, useNativeDriver: true, speed: 9, bounciness: 14 })]);

    const intro = Animated.parallel([
      spring(lion, 0),
      ...letters.map((v, i) => spring(v, 300 + i * 70)),
      spring(sub, 300 + letters.length * 70 + 80),
      ...hops.map((v, i) => spring(v, 900 + i * 110)),
      Animated.timing(bar, { toValue: 1, duration: SHOW_MS - 200, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
    ]);
    const bobbing = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    intro.start();
    bobbing.start();
    const done = setTimeout(leave, SHOW_MS);
    return () => {
      clearTimeout(done);
      intro.stop();
      bobbing.stop();
    };
  }, [lion, bob, letters, sub, hops, bar, leave]);

  const lionSize = 150 * s;
  const letterSize = 64 * s;
  const animal = 52 * s;
  const barW = 260 * s;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={leave} accessibilityLabel="Tiny Zoo. Tap to start." accessibilityRole="button">
        <Background />
        <View style={styles.center}>
          <Animated.View
            style={{
              transform: [
                { scale: lion },
                { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -8 * s] }) },
              ],
            }}
          >
            <View
              style={[
                styles.badge,
                {
                  width: lionSize,
                  height: lionSize,
                  borderRadius: lionSize / 2,
                  borderWidth: Math.max(3, 5 * s),
                  borderBottomWidth: Math.max(6, 10 * s),
                },
              ]}
            >
              <Pic name="lion" size={lionSize * 0.72} />
            </View>
          </Animated.View>

          <View style={[styles.titleRow, { marginTop: 10 * s }]}>
            {TITLE.split('').map((ch, i) => (
              <Animated.Text
                key={i}
                allowFontScaling={false}
                style={[
                  styles.letter,
                  { fontSize: letterSize, lineHeight: letterSize * 1.15, color: LETTER_COLORS[i] || '#FFFFFF', width: ch === ' ' ? letterSize * 0.3 : undefined },
                  inkShadow(letterSize * 0.9),
                  {
                    transform: [
                      { scale: letters[i] },
                      { translateY: letters[i].interpolate({ inputRange: [0, 1], outputRange: [-30 * s, 0] }) },
                    ],
                  },
                ]}
              >
                {ch}
              </Animated.Text>
            ))}
          </View>

          <Animated.View style={[styles.subPill, { opacity: sub, transform: [{ scale: sub }], paddingHorizontal: 18 * s, paddingVertical: 4 * s, borderRadius: 20 * s, borderWidth: Math.max(2, 3 * s) }]}>
            <Text allowFontScaling={false} style={[styles.sub, { fontSize: 20 * s }]}>
              Learn & Play
            </Text>
          </Animated.View>

          <View style={[styles.parade, { marginTop: 14 * s, gap: 10 * s }]}>
            {PARADE.map((name, i) => (
              <Animated.View
                key={name}
                style={{
                  opacity: hops[i],
                  transform: [{ translateY: hops[i].interpolate({ inputRange: [0, 1], outputRange: [40 * s, 0] }) }],
                }}
              >
                <Pic name={name} size={animal} />
              </Animated.View>
            ))}
          </View>

          <View style={[styles.barTrack, { width: barW, height: 16 * s, borderRadius: 8 * s, marginTop: 16 * s, borderWidth: Math.max(2, 2.5 * s) }]}>
            <Animated.View
              style={[
                styles.barFill,
                { borderRadius: 8 * s, width: bar.interpolate({ inputRange: [0, 1], outputRange: [0, barW - 2 * Math.max(2, 2.5 * s)] }) },
              ]}
            />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    backgroundColor: THEME.cream,
    borderColor: THEME.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  letter: {
    fontFamily: FONT.bold,
  },
  subPill: {
    backgroundColor: THEME.cream,
    borderColor: THEME.ink,
    marginTop: 2,
  },
  sub: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
  },
  parade: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  barTrack: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderColor: THEME.ink,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: THEME.green,
  },
});
