import React, { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FONT, THEME } from '../constants/theme';
import SoundManager from '../services/SoundManager';
import { lighten } from '../utils/colors';

/** Chunky cartoon button: ink outline, glossy gradient, 3D bottom edge, bouncy press. */
export default function GameButton({
  title,
  subtitle,
  icon,
  badge,
  onPress,
  color = THEME.accent,
  shade = THEME.accentDark,
  textColor = '#FFFFFF',
  disabled = false,
  s = 1,
  style,
  fontSize = 18,
  accessibilityLabel,
}) {
  const scale = useState(() => new Animated.Value(1))[0];
  const radius = Math.round(18 * s);
  const outline = Math.max(2, Math.round(3 * s));
  const lightText = textColor === '#FFFFFF';
  const textShadow = lightText
    ? { textShadowColor: THEME.ink, textShadowOffset: { width: 0, height: Math.max(1.5, fontSize * s * 0.08) }, textShadowRadius: 0 }
    : null;

  const animateTo = (toValue) => Animated.spring(scale, { toValue, useNativeDriver: true, speed: 40, bounciness: 10 }).start();

  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => animateTo(0.93)}
      onPressOut={() => animateTo(1)}
      onPress={() => {
        SoundManager.play('click');
        if (onPress) onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled }}
      style={style}
    >
      <Animated.View
        style={{
          borderRadius: radius,
          backgroundColor: shade,
          borderWidth: outline,
          borderColor: THEME.ink,
          opacity: disabled ? 0.5 : 1,
          transform: [{ scale }],
        }}
      >
        <LinearGradient
          colors={[lighten(color, 0.3), color]}
          style={[
            styles.button,
            {
              borderRadius: radius - outline,
              marginBottom: Math.round(5 * s),
              paddingVertical: Math.round(9 * s),
              paddingHorizontal: Math.round(16 * s),
            },
          ]}
        >
          <View style={[styles.gloss, { borderRadius: radius, top: 3 * s, left: 8 * s, right: 8 * s, height: '32%' }]} />
          <View style={styles.row}>
            {icon ? <Text allowFontScaling={false} style={[{ fontSize: fontSize * s, marginRight: 6 * s, color: textColor }, textShadow]}>{icon}</Text> : null}
            <Text allowFontScaling={false} style={[styles.title, { color: textColor, fontSize: fontSize * s }, textShadow]} numberOfLines={1} adjustsFontSizeToFit>
              {title}
            </Text>
          </View>
          {subtitle ? (
            <Text allowFontScaling={false} style={[styles.subtitle, { color: textColor, fontSize: fontSize * 0.6 * s }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </LinearGradient>
        {badge ? (
          <View style={[styles.badge, { top: -10 * s, right: -8 * s, paddingHorizontal: 6 * s, borderRadius: 9 * s, borderWidth: outline * 0.8 }]}>
            <Text allowFontScaling={false} style={[styles.badgeText, { fontSize: 10 * s }]}>{badge}</Text>
          </View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  gloss: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontFamily: FONT.bold,
  },
  subtitle: {
    fontFamily: FONT.semi,
    opacity: 0.95,
  },
  badge: {
    position: 'absolute',
    backgroundColor: THEME.danger,
    paddingVertical: 1,
    borderColor: THEME.ink,
  },
  badgeText: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
  },
});
