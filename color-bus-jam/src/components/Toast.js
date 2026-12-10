import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { FONT, THEME } from '../constants/theme';

/** Short bouncy message. Pass a new `toast` object ({ key, text }) to show a message. */
export default function Toast({ toast, top, s = 1 }) {
  const anim = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (!toast) return undefined;
    anim.stopAnimation();
    anim.setValue(0);
    const seq = Animated.sequence([
      Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 12 }),
      Animated.delay(1200),
      Animated.timing(anim, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]);
    seq.start();
    return () => seq.stop();
  }, [toast, anim]);

  if (!toast) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.wrap,
        { top, opacity: anim, transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] },
      ]}
    >
      <Text allowFontScaling={false}
        style={[
          styles.text,
          {
            fontSize: 15 * s,
            paddingHorizontal: 16 * s,
            paddingVertical: 7 * s,
            borderRadius: 18 * s,
            borderWidth: Math.max(2, 3 * s),
          },
        ]}
      >
        {toast.text}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 40,
    elevation: 40,
  },
  text: {
    color: THEME.textInk,
    backgroundColor: '#FFFFFF',
    fontFamily: FONT.bold,
    overflow: 'hidden',
    borderColor: THEME.ink,
  },
});
