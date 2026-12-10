import React from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { BASE_DOCK_SIZE, MONETIZATION_ENABLED } from '../constants/gameConfig';
import { FONT, THEME } from '../constants/theme';
import { DOCK_FIGURE_RATIO } from '../utils/layout';
import PassengerFigure from './PassengerFigure';

function EmptySeat({ size }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', opacity: 0.18 }} pointerEvents="none">
      <View style={{ position: 'absolute', top: size * 0.04, width: size * 0.46, height: size * 0.46, borderRadius: size * 0.23, backgroundColor: THEME.ink }} />
      <View
        style={{
          position: 'absolute',
          bottom: size * 0.02,
          width: size * 0.7,
          height: size * 0.38,
          borderTopLeftRadius: size * 0.3,
          borderTopRightRadius: size * 0.3,
          borderBottomLeftRadius: size * 0.12,
          borderBottomRightRadius: size * 0.12,
          backgroundColor: THEME.ink,
        }}
      />
    </View>
  );
}

/** A locked dock slot: tap it to open it with an ad or coins. Pulses gently when the dock is nearly full. */
function LockedSlot({ x, y, size, s, outline, pulse, onPress, first }) {
  const scale = pulse && first ? pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) : 1;
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={MONETIZATION_ENABLED ? 'Locked dock slot. Open it with an ad or coins' : 'Locked dock slot. Open it with coins'}
      style={{ position: 'absolute', left: x, top: y, width: size, height: size }}
    >
      <Animated.View
        style={[
          styles.slot,
          styles.locked,
          { left: 0, top: 0, width: size, height: size, borderRadius: size * 0.28, borderWidth: outline * 0.8, transform: [{ scale }] },
        ]}
      >
        <Text allowFontScaling={false} style={{ fontSize: size * 0.4 }}>🔒</Text>
        {first ? (
          <View style={[styles.lockTag, { bottom: -size * 0.12, paddingHorizontal: 4 * s, borderRadius: 6 * s, borderWidth: Math.max(1, outline * 0.5) }]}>
            <Text allowFontScaling={false} style={[styles.lockTagText, { fontSize: Math.max(7, 8 * s) }]}>OPEN</Text>
          </View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

export default function HoldingDock({ L, dock, hiddenIds, onLockedPress, pulse }) {
  const { s } = L;
  const used = dock.reduce((n, p) => (p ? n + 1 : n), 0);
  const danger = used >= dock.length - 1;
  const fig = L.dock.slot * DOCK_FIGURE_RATIO;
  const first = L.dock.xs[0];
  const last = L.dock.xs[L.dock.xs.length - 1] + L.dock.slot;
  const platPad = 10 * s;
  const outline = Math.max(2, 3 * s);

  return (
    <>
      <View
        style={[
          styles.platform,
          {
            left: first - platPad,
            top: L.dock.y - 2 * s,
            width: last - first + platPad * 2,
            height: L.dock.h,
            borderRadius: 18 * s,
            borderWidth: outline,
            borderBottomWidth: outline * 2.2,
            backgroundColor: danger ? '#FFD6DA' : THEME.cream,
          },
        ]}
      />
      <View style={[styles.labelRow, { top: L.dock.y, height: L.dock.labelH, left: first, width: last - first }]}>
        <Text allowFontScaling={false} style={[styles.label, { fontSize: 12 * s }]}>🪑 HOLDING DOCK</Text>
        <View
          style={[
            styles.countPill,
            { paddingHorizontal: 8 * s, borderRadius: 9 * s, borderWidth: outline * 0.7, backgroundColor: danger ? THEME.danger : THEME.accent },
          ]}
        >
          <Text allowFontScaling={false} style={[styles.count, { fontSize: 11 * s, color: danger ? '#FFFFFF' : THEME.textInk }]}>
            {used}/{dock.length}
          </Text>
        </View>
      </View>
      {L.dock.xs.map((x, i) => {
        if (i >= dock.length) {
          return (
            <LockedSlot
              key={i}
              x={x}
              y={L.dock.y + L.dock.labelH}
              size={L.dock.slot}
              s={s}
              outline={outline}
              pulse={danger ? pulse : null}
              first={i === dock.length}
              onPress={onLockedPress}
            />
          );
        }
        const p = dock[i];
        const vip = i >= BASE_DOCK_SIZE;
        const showPassenger = p && !hiddenIds.has(p.id);
        return (
          <View
            key={i}
            style={[
              styles.slot,
              {
                left: x,
                top: L.dock.y + L.dock.labelH,
                width: L.dock.slot,
                height: L.dock.slot,
                borderRadius: L.dock.slot * 0.28,
                borderWidth: outline * 0.8,
                borderStyle: showPassenger ? 'solid' : 'dashed',
                backgroundColor: vip ? '#FFF0B3' : THEME.slot,
                borderColor: vip ? THEME.vip : THEME.ink,
              },
            ]}
          >
            {vip ? <Text allowFontScaling={false} style={[styles.vip, { fontSize: 8 * s }]}>NEW</Text> : null}
            {showPassenger ? <PassengerFigure color={p.color} size={fig} /> : <EmptySeat size={fig} />}
          </View>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  platform: {
    position: 'absolute',
    borderColor: THEME.ink,
  },
  labelRow: {
    position: 'absolute',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
  },
  countPill: {
    borderColor: THEME.ink,
  },
  count: {
    fontFamily: FONT.bold,
  },
  slot: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vip: {
    position: 'absolute',
    top: 0,
    color: THEME.accentDark,
    fontFamily: FONT.bold,
  },
  locked: {
    backgroundColor: '#D9D2EE',
    borderColor: THEME.ink,
    borderStyle: 'solid',
  },
  lockTag: {
    position: 'absolute',
    backgroundColor: THEME.success,
    borderColor: THEME.ink,
  },
  lockTagText: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
  },
});
