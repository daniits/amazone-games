import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { COLORS as FOOD_COLORS } from '../constants/content';

const COLORS = [...Object.values(FOOD_COLORS).map((c) => c.main), '#FF6FB5'];
const PIECES = 36;

/** Falling confetti for the level-complete screen (one shared driver, native animations). */
export default function Confetti() {
  const { width, height } = useWindowDimensions();
  const [pieces] = useState(() =>
    Array.from({ length: PIECES }, (_, i) => ({
      x: Math.random(),
      delay: Math.random() * 900,
      duration: 2200 + Math.random() * 1600,
      size: 7 + Math.random() * 7,
      spin: (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 540),
      sway: (Math.random() - 0.5) * 80,
      color: COLORS[i % COLORS.length],
      round: i % 3 === 0,
      value: new Animated.Value(0),
    }))
  );

  useEffect(() => {
    const anims = pieces.map((p) =>
      Animated.sequence([
        Animated.delay(p.delay),
        Animated.timing(p.value, { toValue: 1, duration: p.duration, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ])
    );
    Animated.parallel(anims).start();
    return () => anims.forEach((a) => a.stop());
  }, [pieces]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: p.x * width,
            top: -20,
            width: p.size,
            height: p.round ? p.size : p.size * 1.6,
            borderRadius: p.round ? p.size / 2 : 2,
            backgroundColor: p.color,
            transform: [
              { translateY: p.value.interpolate({ inputRange: [0, 1], outputRange: [0, height + 40] }) },
              { translateX: p.value.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, p.sway, -p.sway / 2] }) },
              { rotate: p.value.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin}deg`] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}
