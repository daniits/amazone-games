import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FONT, inkShadow, THEME } from '../constants/theme';
import SoundManager from '../services/SoundManager';
import { lighten } from '../utils/colors';

export function RoundButton({ label, onPress, size, color, shade, accessibilityLabel }) {
  const outline = Math.max(2, size * 0.07);
  return (
    <Pressable
      onPress={() => {
        SoundManager.play('click');
        onPress();
      }}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => ({ transform: [{ translateY: pressed ? size * 0.05 : 0 }, { scale: pressed ? 0.95 : 1 }] })}
    >
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: shade, borderWidth: outline, borderColor: THEME.ink, overflow: 'hidden' }}>
        <LinearGradient
          colors={[lighten(color, 0.3), color]}
          style={{ flex: 1, marginBottom: size * 0.08, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text allowFontScaling={false} style={{ fontSize: size * 0.42 }}>{label}</Text>
        </LinearGradient>
      </View>
    </Pressable>
  );
}

export default function GameHeader({ L, title, hard, busesDone, busesTotal, coins, soundOn, onHome, onToggleSound }) {
  const { s } = L;
  const btn = Math.round(Math.min(42 * s, L.header.h * 0.82));
  const progress = busesTotal ? busesDone / busesTotal : 0;
  const barW = Math.round(124 * s);
  const barH = Math.round(14 * s);
  const outline = Math.max(2, 2.5 * s);

  return (
    <View style={[styles.wrap, { height: L.header.h, width: L.contentW, paddingHorizontal: L.pad }]}>
      <RoundButton label="🏠" onPress={onHome} size={btn} color={THEME.orange} shade={THEME.orangeDark} accessibilityLabel="Home" />
      <View style={styles.center}>
        <View style={styles.titleRow}>
          <Text allowFontScaling={false} style={[styles.level, { fontSize: 22 * s }, inkShadow(22 * s)]}>
            {title}
          </Text>
          {hard ? (
            <View style={[styles.hard, { marginLeft: 5 * s, paddingHorizontal: 5 * s, borderRadius: 8 * s, borderWidth: Math.max(1.5, 2 * s) }]}>
              <Text allowFontScaling={false} style={[styles.hardText, { fontSize: 10 * s }]}>
                🔥 HARD
              </Text>
            </View>
          ) : null}
        </View>
        <View style={[styles.bar, { width: barW, height: barH, borderRadius: barH / 2, borderWidth: outline }]}>
          {progress > 0 ? (
            <LinearGradient
              colors={['#9BF5A9', THEME.success]}
              style={{ width: Math.max(barH, (barW - outline * 2) * progress), height: '100%', borderRadius: barH / 2 }}
            />
          ) : null}
          <Text allowFontScaling={false} style={[styles.barText, { fontSize: 9 * s }]}>
            🚌 {busesDone}/{busesTotal}
          </Text>
        </View>
      </View>
      <View style={styles.right}>
        <View style={[styles.coins, { paddingHorizontal: 9 * s, height: btn * 0.78, borderRadius: btn * 0.39, marginRight: 6 * s, borderWidth: outline }]}>
          <Text allowFontScaling={false} style={{ fontSize: 13 * s }}>🪙</Text>
          <Text allowFontScaling={false} style={[styles.coinText, { fontSize: 15 * s, marginLeft: 3 * s }]}>{coins}</Text>
        </View>
        <RoundButton
          label={soundOn ? '🔊' : '🔇'}
          onPress={onToggleSound}
          size={btn}
          color={THEME.pink}
          shade={THEME.pinkDark}
          accessibilityLabel={soundOn ? 'Mute sound' : 'Unmute sound'}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  center: {
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  level: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
  },
  hard: {
    backgroundColor: THEME.danger,
    borderColor: THEME.ink,
  },
  hardText: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
  },
  bar: {
    backgroundColor: '#FFFFFF',
    borderColor: THEME.ink,
    overflow: 'hidden',
    justifyContent: 'center',
    marginTop: 2,
  },
  barText: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    color: THEME.textInk,
    fontFamily: FONT.bold,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coins: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: THEME.ink,
  },
  coinText: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
  },
});
