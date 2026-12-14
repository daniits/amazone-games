import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, G, Line, Path } from 'react-native-svg';
import { THEME } from '../constants/theme';

const RAYS = 12;

/** A small flower: green stem and leaf, five round petals and a yellow middle. */
function Flower({ x, y, r, color }) {
  const petals = [0, 1, 2, 3, 4].map((i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return <Circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r} r={r * 0.78} fill={color} />;
  });
  return (
    <G>
      <Line x1={x} y1={y} x2={x} y2={y + r * 4.2} stroke="#3E9E37" strokeWidth={Math.max(1.5, r * 0.4)} strokeLinecap="round" />
      <Path
        d={`M${x} ${y + r * 3} q ${r * 1.6} ${-r * 0.6} ${r * 1.9} ${-r * 1.7} q ${-r * 1.3} ${-r * 0.1} ${-r * 1.9} ${r * 1.7} Z`}
        fill="#3E9E37"
      />
      {petals}
      <Circle cx={x} cy={y} r={r * 0.62} fill="#FFD23F" stroke="#F3A712" strokeWidth={Math.max(1, r * 0.15)} />
    </G>
  );
}

/** A tuft of grass: three rounded blades. */
function Tuft({ x, y, r }) {
  return (
    <Path
      d={`M${x - r} ${y} Q ${x - r * 0.9} ${y - r * 1.3} ${x - r * 0.4} ${y - r * 1.8} Q ${x - r * 0.4} ${y - r * 0.8} ${x - r * 0.1} ${y}
         M${x - r * 0.3} ${y} Q ${x} ${y - r * 1.8} ${x + r * 0.3} ${y - r * 2.4} Q ${x + r * 0.4} ${y - r} ${x + r * 0.4} ${y}
         M${x + r * 0.2} ${y} Q ${x + r * 0.8} ${y - r * 1.2} ${x + r * 1.3} ${y - r * 1.5} Q ${x + r} ${y - r * 0.6} ${x + r} ${y} Z`}
      fill="#4DB33D"
    />
  );
}

/** Sunny sky with a smiling sun, drifting clouds, rolling hills, flowers and grass. */
export default function Background({ hill = THEME.hill, hillDark = THEME.hillDark, sun = true }) {
  const { width, height } = useWindowDimensions();
  const drift = useState(() => new Animated.Value(0))[0];
  const spin = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    const loops = [
      Animated.loop(
        Animated.timing(drift, {
          toValue: 1,
          duration: 40000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ),
      Animated.loop(
        Animated.timing(spin, {
          toValue: 1,
          duration: 30000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ),
    ];
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [drift, spin]);

  const hillH = height * 0.32;
  const unit = Math.min(width, height);
  const sunR = unit * 0.075;
  const rayBox = sunR * 3.4;

  const cloud = (top, left, size, dir) => (
    <Animated.View
      key={`${top}-${left}`}
      style={[
        styles.cloud,
        {
          top,
          left,
          width: size,
          height: size * 0.62,
          transform: [
            {
              translateX: drift.interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: [0, dir * width * 0.06, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View
        style={[
          styles.puff,
          {
            width: size,
            height: size * 0.36,
            borderRadius: size * 0.18,
            top: size * 0.26,
          },
        ]}
      />
      <View
        style={[
          styles.puff,
          {
            width: size * 0.46,
            height: size * 0.46,
            borderRadius: size * 0.23,
            left: size * 0.12,
            top: size * 0.06,
          },
        ]}
      />
      <View
        style={[
          styles.puff,
          {
            width: size * 0.5,
            height: size * 0.5,
            borderRadius: size * 0.25,
            left: size * 0.4,
            top: 0,
          },
        ]}
      />
    </Animated.View>
  );

  // Flowers and tufts sit on the front hill near the bottom edge, mostly at the sides, so they
  // never hide what the child is playing with in the middle of the screen.
  const fr = Math.max(4, unit * 0.014);
  const flowers = [
    { x: 0.04, y: 0.62, color: '#FF6FB5' },
    { x: 0.11, y: 0.74, color: '#FFFFFF' },
    { x: 0.19, y: 0.66, color: '#A66CFF' },
    { x: 0.81, y: 0.7, color: '#FF5A5F' },
    { x: 0.89, y: 0.6, color: '#FFFFFF' },
    { x: 0.96, y: 0.72, color: '#FF6FB5' },
  ];
  const tufts = [0.08, 0.15, 0.27, 0.42, 0.58, 0.73, 0.85, 0.93];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={[THEME.skyTop, THEME.skyBottom]} style={StyleSheet.absoluteFill} />

      {sun ? (
        <View
          style={[
            styles.sunWrap,
            {
              width: rayBox,
              height: rayBox,
              top: height * 0.13 - rayBox / 2,
              left: width * 0.85 - rayBox / 2,
            },
          ]}
        >
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              {
                transform: [
                  {
                    rotate: spin.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', '360deg'],
                    }),
                  },
                ],
              },
            ]}
          >
            <Svg width={rayBox} height={rayBox} viewBox="-50 -50 100 100">
              {Array.from({ length: RAYS }, (_, i) => (
                <Path key={i} d="M-6 -33 L0 -48 L6 -33 Z" fill="#FFE27A" transform={`rotate(${(i * 360) / RAYS})`} />
              ))}
            </Svg>
          </Animated.View>
          <Svg width={sunR * 2.3} height={sunR * 2.3} viewBox="-50 -50 100 100">
            <Circle r={48} fill="#FFE98A" opacity={0.6} />
            <Circle r={42} fill={THEME.sun} />
            <Circle cx={-14} cy={-6} r={5} fill={THEME.ink} />
            <Circle cx={14} cy={-6} r={5} fill={THEME.ink} />
            <Circle cx={-24} cy={8} r={6} fill="#FF9F80" opacity={0.7} />
            <Circle cx={24} cy={8} r={6} fill="#FF9F80" opacity={0.7} />
            <Path d="M-12 10 Q0 22 12 10" stroke={THEME.ink} strokeWidth={5} strokeLinecap="round" fill="none" />
          </Svg>
        </View>
      ) : null}

      {cloud(height * 0.1, width * 0.12, unit * 0.22, 1)}
      {cloud(height * 0.26, width * 0.5, unit * 0.16, -1)}
      {cloud(height * 0.06, width * 0.62, unit * 0.12, 1)}

      <Svg width={width} height={hillH} style={[styles.hills, { height: hillH }]} viewBox="0 0 100 32" preserveAspectRatio="none">
        <Path d="M0 14 C 18 2, 34 4, 52 13 C 70 22, 86 6, 100 10 L100 32 L0 32 Z" fill={hillDark} opacity={0.45} />
        <Path d="M0 22 C 22 10, 40 14, 58 20 C 76 26, 88 14, 100 18 L100 32 L0 32 Z" fill={hill} />
        <Path d="M0 28 C 30 24, 60 30, 100 26 L100 32 L0 32 Z" fill={hillDark} opacity={0.45} />
      </Svg>
      <Svg width={width} height={hillH} style={[styles.hills, { height: hillH }]}>
        {tufts.map((t) => (
          <Tuft key={t} x={t * width} y={hillH * 0.97} r={fr * 1.3} />
        ))}
        {flowers.map((f) => (
          <Flower key={f.x} x={f.x * width} y={hillH * f.y} r={fr} color={f.color} />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  sunWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cloud: {
    position: 'absolute',
  },
  puff: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  hills: {
    position: 'absolute',
    left: 0,
    bottom: 0,
  },
});
