import React, { useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { THEME } from '../constants/theme';
import SoundManager from '../services/SoundManager';
import Pic from './Pic';

/** A round cream button with a picture in it (Home, speaker, settings). */
export default function IconButton({ image, size = 52, onPress, label, color = THEME.cream, style, children }) {
  const scale = useState(() => new Animated.Value(1))[0];
  const animateTo = (toValue) => Animated.spring(scale, { toValue, useNativeDriver: true, speed: 40, bounciness: 10 }).start();
  const outline = Math.max(2, size * 0.055);

  return (
    <Pressable
      onPressIn={() => animateTo(0.9)}
      onPressOut={() => animateTo(1)}
      onPress={() => {
        SoundManager.play('click');
        if (onPress) onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={style}
    >
      <Animated.View
        style={[
          styles.button,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: outline,
            borderBottomWidth: outline * 2,
            backgroundColor: color,
            transform: [{ scale }],
          },
        ]}
      >
        <View style={styles.center}>{children || <Pic name={image} size={size * 0.56} />}</View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderColor: THEME.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
