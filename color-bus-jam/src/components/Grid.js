import React, { memo } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { FONT, getColor, THEME } from '../constants/theme';
import { GRID_FIGURE_RATIO } from '../utils/layout';
import PassengerFigure from './PassengerFigure';

function Triangle({ halfWidth, height, color, style }) {
  return (
    <View
      style={[
        {
          width: 0,
          height: 0,
          borderLeftWidth: halfWidth,
          borderRightWidth: halfWidth,
          borderBottomWidth: height,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderBottomColor: color,
        },
        style,
      ]}
    />
  );
}

/** Cartoon traffic cone (used for wall cells). */
function TrafficCone({ size }) {
  const out = Math.max(2, size * 0.05);
  const half = size * 0.26;
  const coneH = size * 0.6;
  const baseW = size * 0.78;
  const baseH = size * 0.14;
  const coneTop = size * 0.12;
  const bandY = coneTop + coneH * 0.42;
  const bandH = coneH * 0.16;
  const bandW = 2 * half * ((bandY + bandH / 2 - coneTop) / coneH);
  return (
    <View style={{ width: size, height: size, alignItems: 'center' }} pointerEvents="none">
      <View style={{ position: 'absolute', bottom: size * 0.04, width: baseW * 0.95, height: size * 0.08, borderRadius: size, backgroundColor: 'rgba(46,36,89,0.2)' }} />
      <Triangle halfWidth={half + out * 1.6} height={coneH + out * 2.4} color={THEME.ink} style={{ position: 'absolute', top: coneTop - out * 1.6 }} />
      <Triangle halfWidth={half} height={coneH} color={THEME.orange} style={{ position: 'absolute', top: coneTop }} />
      <View style={{ position: 'absolute', top: bandY, width: bandW, height: bandH, backgroundColor: '#FFFFFF' }} />
      <View
        style={{
          position: 'absolute',
          top: coneTop + coneH - out * 0.5,
          width: baseW,
          height: baseH,
          borderRadius: baseH * 0.4,
          backgroundColor: THEME.orangeDark,
          borderWidth: out,
          borderColor: THEME.ink,
        }}
      />
    </View>
  );
}

/** Ice block over a frozen passenger; shows cracks once it has been hit (`left` = hits to go). */
function IceBlock({ size, left }) {
  const crack = Math.max(1.5, size * 0.035);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.ice, { borderRadius: size * 0.2, borderWidth: Math.max(1.5, size * 0.04) }]}>
      <View style={{ position: 'absolute', left: size * 0.12, top: size * 0.1, width: size * 0.1, height: size * 0.34, borderRadius: size, backgroundColor: 'rgba(255,255,255,0.85)', transform: [{ rotate: '20deg' }] }} />
      <View style={{ position: 'absolute', left: size * 0.26, top: size * 0.12, width: size * 0.05, height: size * 0.18, borderRadius: size, backgroundColor: 'rgba(255,255,255,0.7)', transform: [{ rotate: '20deg' }] }} />
      {left <= 1 ? (
        <>
          <View style={{ position: 'absolute', left: size * 0.42, top: size * 0.08, width: crack, height: size * 0.42, backgroundColor: '#FFFFFF', transform: [{ rotate: '24deg' }] }} />
          <View style={{ position: 'absolute', left: size * 0.5, top: size * 0.42, width: crack, height: size * 0.36, backgroundColor: '#FFFFFF', transform: [{ rotate: '-30deg' }] }} />
          <View style={{ position: 'absolute', left: size * 0.62, top: size * 0.3, width: crack, height: size * 0.24, backgroundColor: '#FFFFFF', transform: [{ rotate: '60deg' }] }} />
        </>
      ) : null}
    </View>
  );
}

function Badge({ size, emoji, color }) {
  const d = size * 0.4;
  return (
    <View
      pointerEvents="none"
      style={[styles.badge, { top: -size * 0.04, right: -size * 0.04, width: d, height: d, borderRadius: d / 2, borderWidth: Math.max(1.5, size * 0.035), backgroundColor: color }]}
    >
      <Text allowFontScaling={false} style={{ fontSize: d * 0.6, lineHeight: d * 0.78 }}>
        {emoji}
      </Text>
    </View>
  );
}

function describe(cell, accessible) {
  const who = cell.hidden ? 'Mystery passenger' : `${cell.color} passenger`;
  const extras = [];
  if (cell.key) extras.push('has the key');
  if (cell.locked) extras.push('locked');
  if (cell.ice > 0) extras.push(`frozen, ${cell.ice} taps to break the ice`);
  if (!accessible) extras.push('blocked');
  return extras.length ? `${who}, ${extras.join(', ')}` : who;
}

const GridCell = memo(
  function GridCell({ r, c, cell, size, accessible, onPress, shakeX, shaking, bob }) {
    const base = { position: 'absolute', left: c * size, top: r * size, width: size, height: size };

    if (!cell) {
      return (
        <View pointerEvents="none" style={base}>
          <View style={[styles.emptySpot, { margin: size * 0.08, borderRadius: size * 0.2 }]} />
        </View>
      );
    }
    if (cell.type === 'wall') {
      return (
        <View pointerEvents="none" style={base}>
          <TrafficCone size={size} />
        </View>
      );
    }

    const fig = size * GRID_FIGURE_RATIO;
    const pal = getColor(cell.hidden ? null : cell.color);
    const outline = Math.max(1.5, size * 0.04);
    const movable = accessible && !cell.locked;
    const transform = [
      { translateX: shaking ? shakeX : 0 },
      { translateY: movable && !(cell.ice > 0) ? bob.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.06] }) : 0 },
    ];
    return (
      <Pressable onPressIn={() => onPress(r, c)} style={base} accessibilityRole="button" accessibilityLabel={describe(cell, accessible)}>
        <Animated.View
          style={[
            styles.tile,
            {
              margin: size * 0.035,
              borderRadius: size * 0.24,
              backgroundColor: cell.locked ? '#CFC8E4' : accessible ? pal.light : THEME.tileBlocked,
              borderWidth: accessible ? outline : 0,
              borderBottomWidth: accessible ? outline * 2.4 : 0,
              borderColor: THEME.ink,
              transform,
            },
          ]}
        >
          <PassengerFigure color={cell.color} size={fig} hidden={cell.hidden} dimmed={!movable} shadow={accessible} />
          {cell.ice > 0 ? <IceBlock size={size * 0.93} left={cell.ice} /> : null}
          {cell.locked ? <Badge size={size} emoji="🔒" color="#E0DAF2" /> : null}
          {cell.key ? <Badge size={size} emoji="🔑" color={THEME.accent} /> : null}
        </Animated.View>
      </Pressable>
    );
  },
  (a, b) =>
    a.size === b.size &&
    a.accessible === b.accessible &&
    a.shaking === b.shaking &&
    a.onPress === b.onPress &&
    a.bob === b.bob &&
    a.r === b.r &&
    a.c === b.c &&
    (a.cell === b.cell ||
      (a.cell !== null &&
        b.cell !== null &&
        a.cell.type === b.cell.type &&
        a.cell.id === b.cell.id &&
        a.cell.color === b.cell.color &&
        a.cell.hidden === b.cell.hidden &&
        a.cell.ice === b.cell.ice &&
        a.cell.locked === b.cell.locked &&
        a.cell.key === b.cell.key))
);

export default function Grid({ L, grid, accessible, onCellPress, shakeX, shakeCell, flash, bob }) {
  const { cell: size, x, y, w, h, exitH } = L.grid;
  const s = L.s;
  const frame = 9 * s;
  const outline = Math.max(2, 3 * s);
  const signW = Math.min(w * 0.6, 200 * s);

  return (
    <>
      {/* exit sign */}
      <View
        pointerEvents="none"
        style={[
          styles.exit,
          {
            left: x + (w - signW) / 2,
            width: signW,
            top: y - frame - exitH - 2 * s,
            height: exitH + 2 * s,
            borderRadius: exitH,
            borderWidth: outline * 0.8,
          },
        ]}
      >
        <Text allowFontScaling={false} style={[styles.exitText, { fontSize: 11 * s }]}>▲ EXIT ▲</Text>
      </View>

      <Animated.View
        style={[
          styles.lotWrap,
          {
            left: x - frame,
            top: y - frame,
            width: w + frame * 2,
            height: h + frame * 2,
            borderRadius: 20 * s,
            borderWidth: outline,
            opacity: flash,
          },
        ]}
      >
        <View
          style={[
            styles.board,
            {
              left: frame - outline - 3 * s,
              top: frame - outline - 3 * s,
              width: w + 6 * s,
              height: h + 6 * s,
              borderRadius: 13 * s,
              borderWidth: Math.max(1.5, 2 * s),
            },
          ]}
        />
        <View style={{ position: 'absolute', left: frame - outline, top: frame - outline, width: w, height: h }}>
          {grid.map((row, r) =>
            row.map((cell, c) => (
              <GridCell
                key={`${r}-${c}`}
                r={r}
                c={c}
                cell={cell}
                size={size}
                accessible={!!accessible[r][c]}
                onPress={onCellPress}
                shakeX={shakeX}
                shaking={!!shakeCell && shakeCell.r === r && shakeCell.c === c}
                bob={bob}
              />
            ))
          )}
        </View>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  exit: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.success,
    borderColor: THEME.ink,
  },
  exitText: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
    textShadowColor: THEME.ink,
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 0,
  },
  lotWrap: {
    position: 'absolute',
    backgroundColor: THEME.grass,
    borderColor: THEME.ink,
    overflow: 'hidden',
  },
  board: {
    position: 'absolute',
    backgroundColor: THEME.board,
    borderColor: THEME.ink,
  },
  emptySpot: {
    flex: 1,
    borderWidth: 2,
    borderColor: 'rgba(46,36,89,0.15)',
    borderStyle: 'dashed',
  },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  ice: {
    backgroundColor: 'rgba(160, 222, 255, 0.6)',
    borderColor: 'rgba(255, 255, 255, 0.95)',
    overflow: 'hidden',
  },
  badge: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: THEME.ink,
  },
});
