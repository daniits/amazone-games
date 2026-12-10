import React from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { BUS_CAPACITY } from '../constants/gameConfig';
import { FONT, getColor, THEME } from '../constants/theme';
import { geoFor } from '../utils/layout';
import Bus from './Bus';

const MAX_PREVIEW = 5;
const FLOWER_COLORS = ['#FF6FB5', '#FFD23F', '#FFFFFF', '#FF9F1C'];

function MiniBus({ color, big, w, h, s, opacity }) {
  const pal = getColor(color);
  return (
    <View
      style={{
        width: w,
        height: h,
        marginLeft: 4 * s,
        borderRadius: h * 0.3,
        borderTopRightRadius: h * 0.65,
        backgroundColor: pal.main,
        borderWidth: Math.max(1.5, 1.8 * s),
        borderColor: THEME.ink,
        flexDirection: 'row',
        paddingTop: h * 0.14,
        paddingLeft: w * 0.1,
        opacity,
      }}
    >
      {(big ? [0, 1, 2] : [0, 1]).map((i) => (
        <View key={i} style={{ width: (big ? 26 / 38 : 1) * w * 0.2, height: h * 0.36, marginRight: (big ? 26 / 38 : 1) * w * 0.07, borderRadius: 2, backgroundColor: '#FFFFFF' }} />
      ))}
    </View>
  );
}

export default function BusStation({ L, buses, queue, busX, hiddenIds, skin }) {
  const { s, contentW } = L;
  const preview = queue.slice(0, MAX_PREVIEW);
  const extra = queue.length - preview.length;
  const dashW = Math.round(20 * s);
  const dashCount = Math.ceil(contentW / (dashW * 2)) + 1;
  const grassTop = L.queue.y + L.queue.h + 2 * s;
  const grassH = L.bus.roadY - grassTop;
  const outline = Math.max(2, 3 * s);
  const flowers = Math.floor(contentW / (34 * s));

  return (
    <>
      {/* grass verge with flowers */}
      <View style={[styles.grass, { top: grassTop, height: grassH + outline, width: contentW, borderTopWidth: outline }]}>
        {Array.from({ length: flowers }, (_, i) => (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: (i + 0.5) * (contentW / flowers),
              top: grassH * (i % 2 ? 0.25 : 0.05),
              width: 6 * s,
              height: 6 * s,
              borderRadius: 3 * s,
              backgroundColor: FLOWER_COLORS[i % FLOWER_COLORS.length],
            }}
          />
        ))}
      </View>

      {/* road */}
      <View style={[styles.road, { top: L.bus.roadY, height: L.bus.roadH, width: contentW, borderTopWidth: outline, borderBottomWidth: outline }]}>
        <View style={[styles.dashRow, { top: L.bus.roadH * 0.58 }]}>
          {Array.from({ length: dashCount }, (_, i) => (
            <View key={i} style={{ width: dashW, height: Math.max(3, 4 * s), marginRight: dashW, borderRadius: 2 * s, backgroundColor: THEME.roadLine }} />
          ))}
        </View>
      </View>

      {/* next-bus preview */}
      <View style={[styles.queueRow, { top: L.queue.y, height: L.queue.h, width: contentW, paddingHorizontal: L.pad }]}>
        <View style={[styles.queuePill, { height: L.queue.h, borderRadius: L.queue.h, paddingHorizontal: 10 * s, borderWidth: outline * 0.8 }]}>
          <Text allowFontScaling={false} style={[styles.queueLabel, { fontSize: 12 * s }]}>NEXT</Text>
          {preview.length === 0 ? <Text allowFontScaling={false} style={[styles.queueLabel, { fontSize: 12 * s, marginLeft: 6 * s }]}>last buses!</Text> : null}
          {preview.map((q, i) => {
            const big = q.capacity > BUS_CAPACITY;
            return (
              <MiniBus key={`${i}-${q.color}`} color={q.color} big={big} w={Math.round((big ? 38 : 26) * s)} h={Math.round(15 * s)} s={s} opacity={1 - i * 0.08} />
            );
          })}
          {extra > 0 ? <Text allowFontScaling={false} style={[styles.queueLabel, { fontSize: 12 * s, marginLeft: 6 * s }]}>+{extra}</Text> : null}
        </View>
      </View>

      {/* buses */}
      {L.bus.xs.map((x, slot) => (
        <Animated.View key={`bus${slot}`} style={{ position: 'absolute', left: x, top: L.bus.y, transform: [{ translateX: busX[slot] }] }}>
          <Bus bus={buses[slot]} geo={geoFor(L, buses[slot] ? buses[slot].capacity : BUS_CAPACITY)} hiddenIds={hiddenIds} skin={skin} />
        </Animated.View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  grass: {
    position: 'absolute',
    left: 0,
    backgroundColor: THEME.grass,
    borderColor: THEME.ink,
  },
  road: {
    position: 'absolute',
    left: 0,
    backgroundColor: THEME.road,
    borderColor: THEME.ink,
    overflow: 'hidden',
  },
  dashRow: {
    position: 'absolute',
    left: 0,
    flexDirection: 'row',
  },
  queueRow: {
    position: 'absolute',
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  queuePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: THEME.ink,
  },
  queueLabel: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
  },
});
