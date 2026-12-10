import React, { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MONETIZATION_ENABLED } from '../constants/gameConfig';
import { FONT, THEME } from '../constants/theme';
import SoundManager from '../services/SoundManager';
import { lighten } from '../utils/colors';

function PowerUpButton({ icon, title, subtitle, color, shade, showAd, free, disabled, onPress, width, height, s, label }) {
  const scale = useState(() => new Animated.Value(1))[0];
  const spring = (toValue) => Animated.spring(scale, { toValue, useNativeDriver: true, speed: 40, bounciness: 10 }).start();
  const radius = 20 * s;
  const outline = Math.max(2, 3 * s);
  const iconD = height * 0.6;
  const titleSize = Math.min(17 * s, height * 0.25);
  const subSize = Math.min(11 * s, height * 0.16);

  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => spring(0.94)}
      onPressOut={() => spring(1)}
      onPress={() => {
        SoundManager.play('click');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
    >
      <Animated.View
        style={{
          width,
          height,
          borderRadius: radius,
          backgroundColor: shade,
          borderWidth: outline,
          borderColor: THEME.ink,
          opacity: disabled ? 0.5 : 1,
          transform: [{ scale }],
        }}
      >
        <LinearGradient colors={[lighten(color, 0.3), color]} style={[styles.body, { borderRadius: radius - outline, marginBottom: 5 * s, paddingHorizontal: 8 * s }]}>
          <View style={[styles.gloss, { borderRadius: radius, top: 3 * s, left: 10 * s, right: 10 * s }]} />
          <View style={[styles.iconCircle, { width: iconD, height: iconD, borderRadius: iconD / 2, marginRight: 8 * s, borderWidth: outline * 0.8 }]}>
            <Text allowFontScaling={false} style={{ fontSize: iconD * 0.5 }}>{icon}</Text>
          </View>
          <View style={styles.texts}>
            <Text allowFontScaling={false} style={[styles.title, { fontSize: titleSize, lineHeight: titleSize * 1.2 }]} numberOfLines={1}>
              {title}
            </Text>
            <Text allowFontScaling={false} style={[styles.subtitle, { fontSize: subSize, lineHeight: subSize * 1.2 }]} numberOfLines={1}>
              {subtitle}
            </Text>
          </View>
        </LinearGradient>
        {free > 0 ? (
          <View style={[styles.adPill, styles.freePill, { top: -10 * s, right: 8 * s, paddingHorizontal: 6 * s, borderRadius: 9 * s, borderWidth: outline * 0.8 }]}>
            <Text allowFontScaling={false} style={[styles.adText, { fontSize: 10 * s }]}>FREE x{free}</Text>
          </View>
        ) : showAd && MONETIZATION_ENABLED ? (
          <View style={[styles.adPill, { top: -10 * s, right: 8 * s, paddingHorizontal: 6 * s, borderRadius: 9 * s, borderWidth: outline * 0.8 }]}>
            <Text allowFontScaling={false} style={[styles.adText, { fontSize: 10 * s }]}>▶ AD</Text>
          </View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

export default function PowerUpBar({ L, disabled, slotsFull, freeShuffle, freeSlot, onShuffle, onSlot }) {
  const { s } = L;
  const btnW = (L.contentW - L.pad * 3) / 2;
  const btnH = Math.min(L.power.h - 16 * s, 64 * s);

  return (
    <View style={[styles.wrap, { top: L.power.y, height: L.power.h, width: L.contentW, paddingHorizontal: L.pad }]}>
      <PowerUpButton
        icon="🔀"
        title="Shuffle"
        subtitle="Mix colors"
        color={THEME.purple}
        shade={THEME.purpleDark}
        showAd
        free={freeShuffle}
        disabled={disabled}
        onPress={onShuffle}
        width={btnW}
        height={btnH}
        s={s}
        label="Shuffle colors power-up"
      />
      <PowerUpButton
        icon="🔓"
        title="Open Slot"
        subtitle={slotsFull ? 'All slots open' : '+1 dock slot'}
        color={THEME.orange}
        shade={THEME.orangeDark}
        showAd={!slotsFull}
        free={slotsFull ? 0 : freeSlot}
        disabled={disabled || slotsFull}
        onPress={onSlot}
        width={btnW}
        height={btnH}
        s={s}
        label="Open a locked dock slot"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  gloss: {
    position: 'absolute',
    height: '30%',
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  iconCircle: {
    backgroundColor: '#FFFFFF',
    borderColor: THEME.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
    textShadowColor: THEME.ink,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
  subtitle: {
    color: '#FFFFFF',
    fontFamily: FONT.semi,
  },
  adPill: {
    position: 'absolute',
    backgroundColor: THEME.danger,
    borderColor: THEME.ink,
    paddingVertical: 1,
  },
  freePill: {
    backgroundColor: THEME.success,
  },
  adText: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
  },
});
