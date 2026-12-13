import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { THEME } from '../constants/theme';

/** Sunny sky, drifting clouds and two rolling hills. `hill` tints the front hill per game. */
export default function Background({ hill = THEME.hill, hillDark = THEME.hillDark }) {
  const { width, height } = useWindowDimensions();
  const drift = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(drift, { toValue: 1, duration: 40000, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [drift]);

  const hillH = height * 0.32;
  const cloud = (top, left, size, delay) => (
    <Animated.View
      style={[
        styles.cloud,
        {
          top,
          left,
          transform: [
            {
              translateX: drift.interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: [0, (delay % 2 ? 1 : -1) * width * 0.06, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={[styles.puff, { width: size, height: size * 0.5, borderRadius: size * 0.25, top: size * 0.22 }]} />
      <View style={[styles.puff, { width: size * 0.5, height: size * 0.5, borderRadius: size * 0.25, left: size * 0.18 }]} />
      <View style={[styles.puff, { width: size * 0.42, height: size * 0.42, borderRadius: size * 0.21, left: size * 0.48, top: size * 0.08 }]} />
    </Animated.View>
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={[THEME.skyTop, THEME.skyBottom]} style={StyleSheet.absoluteFill} />
      <View
        style={[
          styles.sun,
          { width: height * 0.22, height: height * 0.22, borderRadius: height * 0.11, top: height * 0.06, right: width * 0.06 },
        ]}
      />
      {cloud(height * 0.08, width * 0.08, height * 0.2, 1)}
      {cloud(height * 0.2, width * 0.55, height * 0.16, 2)}
      <Svg width={width} height={hillH} style={[styles.hills, { height: hillH }]} viewBox="0 0 100 32" preserveAspectRatio="none">
        <Path d="M0 14 C 18 2, 34 4, 52 13 C 70 22, 86 6, 100 10 L100 32 L0 32 Z" fill={THEME.hillDark} opacity={0.55} />
        <Path d="M0 22 C 22 10, 40 14, 58 20 C 76 26, 88 14, 100 18 L100 32 L0 32 Z" fill={hill} />
        <Path d="M0 28 C 30 24, 60 30, 100 26 L100 32 L0 32 Z" fill={hillDark} opacity={0.5} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  sun: {
    position: 'absolute',
    backgroundColor: THEME.sun,
    opacity: 0.9,
  },
  cloud: {
    position: 'absolute',
  },
  puff: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  hills: {
    position: 'absolute',
    left: 0,
    bottom: 0,
  },
});
