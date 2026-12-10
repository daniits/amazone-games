import React from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../constants/theme';
import { lighten } from '../utils/colors';

// Decorations for the Shop's bus skins, drawn with plain Views so they stay crisp at every size.
// A skin never changes the body color: that is the passenger color the puzzle depends on.
// Bus.js draws them in three layers:
//   SkinBehind  before the body (upper deck, rocket flame, spare tire, party glow)
//   SkinPaint   inside the body, clipped to it (stripes, spots, sprinkles)
//   SkinTop     after the body (roof items, badges)

const GOLD = '#FFD23F';
const GOLD_DARK = '#E0A800';
const CLEAR = 'transparent';

/** Triangle with an ink outline. dir 'up' points up, 'down' points down, 'left' points left. */
function Triangle({ left, top, base, height, color, outline, dir = 'up' }) {
  const shape = (b, ht, c) => {
    if (dir === 'left') {
      return { width: 0, height: 0, borderTopWidth: b / 2, borderBottomWidth: b / 2, borderRightWidth: ht, borderTopColor: CLEAR, borderBottomColor: CLEAR, borderRightColor: c };
    }
    const tip = dir === 'up' ? { borderBottomWidth: ht, borderBottomColor: c } : { borderTopWidth: ht, borderTopColor: c };
    return { width: 0, height: 0, borderLeftWidth: b / 2, borderRightWidth: b / 2, borderLeftColor: CLEAR, borderRightColor: CLEAR, ...tip };
  };
  const o = outline;
  const inner =
    dir === 'left'
      ? { left: left + o * 1.4, top: top + o }
      : dir === 'up'
        ? { left: left + o * 1.2, top: top + o * 1.6 }
        : { left: left + o * 1.2, top: top + o * 0.6 };
  const innerBase = base - o * (dir === 'left' ? 2 : 2.4);
  const innerHeight = height - o * 2.2;
  return (
    <>
      <View style={[{ position: 'absolute', left, top }, shape(base, height, THEME.ink)]} />
      {innerBase > 0 && innerHeight > 0 ? <View style={[{ position: 'absolute', ...inner }, shape(innerBase, innerHeight, color)]} /> : null}
    </>
  );
}

function Ball({ x, y, d, color, outline, shine = true }) {
  return (
    <View
      style={{
        position: 'absolute',
        left: x - d / 2,
        top: y - d / 2,
        width: d,
        height: d,
        borderRadius: d / 2,
        backgroundColor: color,
        borderWidth: outline,
        borderColor: THEME.ink,
      }}
    >
      {shine ? <View style={{ position: 'absolute', left: d * 0.18, top: d * 0.14, width: d * 0.3, height: d * 0.22, borderRadius: d, backgroundColor: 'rgba(255,255,255,0.7)' }} /> : null}
    </View>
  );
}

function Box({ left, top, width, height, color, outline, radius = 0, children, style }) {
  return (
    <View style={[{ position: 'absolute', left, top, width, height, backgroundColor: color, borderWidth: outline, borderColor: THEME.ink, borderRadius: radius }, style]}>
      {children}
    </View>
  );
}

/* ----------------------------------------------------------------------------------------------
 * Roof pieces
 * -------------------------------------------------------------------------------------------- */

/** Upper deck of the Double-Decker: sits on the roof, a little above the bus box. */
function UpperDeck({ w, h, pal, outline }) {
  const deckH = h * 0.22;
  const winW = w * 0.08;
  return (
    <View
      style={{
        position: 'absolute',
        left: w * 0.03,
        top: -deckH * 0.72,
        width: w * 0.66,
        height: deckH + h * 0.06,
        borderTopLeftRadius: h * 0.14,
        borderTopRightRadius: h * 0.14,
        backgroundColor: lighten(pal.main, 0.15),
        borderWidth: outline,
        borderColor: THEME.ink,
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        paddingTop: deckH * 0.18,
      }}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <View key={i} style={{ width: winW, height: deckH * 0.42, borderRadius: winW * 0.3, backgroundColor: '#E8F7FF', borderWidth: Math.max(1, outline * 0.6), borderColor: THEME.ink }} />
      ))}
    </View>
  );
}

function TaxiSign({ w, h, outline }) {
  return (
    <View
      style={{
        position: 'absolute',
        left: w * 0.38,
        top: -h * 0.14,
        width: w * 0.2,
        height: h * 0.18,
        borderTopLeftRadius: h * 0.06,
        borderTopRightRadius: h * 0.06,
        backgroundColor: '#FFE45C',
        borderWidth: Math.max(1.5, outline * 0.8),
        borderColor: THEME.ink,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
      }}
    >
      {[0, 1, 2].map((i) => (
        <View key={i} style={{ width: w * 0.03, height: h * 0.05, marginHorizontal: w * 0.005, backgroundColor: i % 2 ? '#FFFFFF' : THEME.ink }} />
      ))}
    </View>
  );
}

function StopSign({ w, bodyH, outline }) {
  return (
    <View
      style={{
        position: 'absolute',
        left: -w * 0.035,
        top: bodyH * 0.3,
        width: bodyH * 0.3,
        height: bodyH * 0.3,
        borderRadius: bodyH * 0.09,
        backgroundColor: '#E8323C',
        borderWidth: Math.max(1.5, outline * 0.7),
        borderColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ rotate: '22.5deg' }],
      }}
    >
      <View style={{ width: bodyH * 0.16, height: bodyH * 0.04, backgroundColor: '#FFFFFF' }} />
    </View>
  );
}

/** Police light bar: red and blue domes on a dark base. */
function LightBar({ w, h, outline }) {
  const o = Math.max(1.5, outline * 0.8);
  const baseW = w * 0.26;
  const left = w * 0.34;
  const domeW = baseW * 0.42;
  const domeH = h * 0.11;
  return (
    <>
      <Box left={left - baseW * 0.04} top={-h * 0.05} width={baseW * 1.08} height={h * 0.07} color="#3A3550" outline={o} radius={h * 0.02} />
      {['#FF3B4E', '#3D7BFF'].map((c, i) => (
        <View
          key={c}
          style={{
            position: 'absolute',
            left: left + (i ? baseW - domeW : 0),
            top: -h * 0.05 - domeH + o,
            width: domeW,
            height: domeH,
            borderTopLeftRadius: domeW / 2,
            borderTopRightRadius: domeW / 2,
            borderRadius: h * 0.02,
            backgroundColor: c,
            borderWidth: o,
            borderColor: THEME.ink,
          }}
        >
          <View style={{ position: 'absolute', left: domeW * 0.2, top: domeH * 0.18, width: domeW * 0.22, height: domeH * 0.35, borderRadius: domeW, backgroundColor: 'rgba(255,255,255,0.75)' }} />
        </View>
      ))}
      <View style={{ position: 'absolute', left: left + domeW, top: -h * 0.05 - domeH * 0.45, width: baseW - domeW * 2, height: domeH * 0.45, backgroundColor: '#FFFFFF', borderWidth: o, borderColor: THEME.ink, borderRadius: h * 0.015 }} />
    </>
  );
}

/** Gold sheriff star badge on the side. */
function StarBadge({ x, y, d, outline }) {
  return (
    <View style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d / 2, backgroundColor: GOLD, borderWidth: outline, borderColor: THEME.ink, alignItems: 'center', justifyContent: 'center' }}>
      <Text allowFontScaling={false} style={{ fontSize: d * 0.62, lineHeight: d * 0.8, color: THEME.ink, textAlign: 'center' }}>
        ★
      </Text>
    </View>
  );
}

/** Fire truck ladder lying on the roof, plus a beacon at the front. */
function Ladder({ w, h, outline }) {
  const o = Math.max(1.5, outline * 0.8);
  const left = w * 0.06;
  const width = w * 0.58;
  const height = h * 0.09;
  const rungs = 9;
  return (
    <>
      {[0.12, 0.85].map((f) => (
        <View key={f} style={{ position: 'absolute', left: left + width * f, top: -h * 0.04, width: w * 0.025, height: h * 0.06, backgroundColor: '#8A8FA8', borderWidth: o * 0.8, borderColor: THEME.ink }} />
      ))}
      <View style={{ position: 'absolute', left, top: -h * 0.04 - height, width, height, borderWidth: o, borderColor: THEME.ink, backgroundColor: '#D9DEEA', borderRadius: h * 0.015, flexDirection: 'row', justifyContent: 'space-evenly', overflow: 'hidden' }}>
        {Array.from({ length: rungs }, (_, i) => (
          <View key={i} style={{ width: Math.max(1.5, o * 0.9), height: '100%', backgroundColor: '#8A8FA8' }} />
        ))}
      </View>
      <View
        style={{
          position: 'absolute',
          left: w * 0.74,
          top: -h * 0.1,
          width: w * 0.08,
          height: h * 0.11,
          borderTopLeftRadius: w * 0.04,
          borderTopRightRadius: w * 0.04,
          borderRadius: h * 0.02,
          backgroundColor: '#FF3B4E',
          borderWidth: o,
          borderColor: THEME.ink,
        }}
      >
        <View style={{ position: 'absolute', left: '20%', top: '18%', width: '25%', height: '35%', borderRadius: w, backgroundColor: '#FFE27A' }} />
      </View>
    </>
  );
}

/** Ice cream cone stuck in the roof, with two scoops and a cherry. */
function IceCream({ w, h, outline }) {
  const o = Math.max(1.5, outline * 0.8);
  const cx = w * 0.36;
  const coneW = h * 0.15;
  const coneH = h * 0.1;
  const scoop = h * 0.12;
  return (
    <>
      <Triangle left={cx - coneW / 2} top={-coneH + o} base={coneW} height={coneH} color="#E9A55B" outline={o} dir="down" />
      <Ball x={cx - scoop * 0.32} y={-coneH - scoop * 0.1} d={scoop} color="#FF9CCB" outline={o} />
      <Ball x={cx + scoop * 0.36} y={-coneH - scoop * 0.12} d={scoop * 0.92} color="#FFF4D6" outline={o} />
      <Ball x={cx + scoop * 0.02} y={-coneH - scoop * 0.55} d={scoop * 0.85} color="#8CE0FF" outline={o} />
      <Ball x={cx + scoop * 0.12} y={-coneH - scoop * 1.0} d={scoop * 0.4} color="#FF3B4E" outline={o} />
    </>
  );
}

/** Roof rack with luggage. */
function RoofRack({ w, h, outline }) {
  const o = Math.max(1.5, outline * 0.8);
  return (
    <>
      <View style={{ position: 'absolute', left: w * 0.08, top: -h * 0.035, width: w * 0.56, height: h * 0.035, backgroundColor: '#5A4632', borderWidth: o * 0.8, borderColor: THEME.ink }} />
      <Box left={w * 0.12} top={-h * 0.13} width={w * 0.18} height={h * 0.1} color="#A0642D" outline={o} radius={h * 0.02}>
        <View style={{ position: 'absolute', left: '42%', top: 0, bottom: 0, width: '16%', backgroundColor: '#6E4320' }} />
      </Box>
      <Box left={w * 0.32} top={-h * 0.11} width={w * 0.14} height={h * 0.08} color="#7CB342" outline={o} radius={h * 0.035} />
      <Box left={w * 0.48} top={-h * 0.15} width={w * 0.11} height={h * 0.12} color="#F2C879" outline={o} radius={h * 0.02}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: '35%', height: '18%', backgroundColor: '#C98A3A' }} />
      </Box>
    </>
  );
}

/** Spare tire hanging on the back. */
function SpareTire({ w, bodyH, wheel, outline }) {
  const d = wheel * 0.85;
  return (
    <View style={{ position: 'absolute', left: -d * 0.42, top: bodyH * 0.28, width: d, height: d, borderRadius: d / 2, backgroundColor: '#3A3550', borderWidth: outline, borderColor: THEME.ink, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: d * 0.4, height: d * 0.4, borderRadius: d, backgroundColor: '#F2C879', borderWidth: Math.max(1, outline * 0.5), borderColor: THEME.ink }} />
    </View>
  );
}

/** Small cloud with a rainbow arc. */
function RainbowArc({ w, h, outline }) {
  const o = Math.max(1.5, outline * 0.7);
  const A = h * 0.34; // arc diameter
  const band = A * 0.075;
  const colors = ['#FF4D5E', '#FF9F1C', '#FFD23F', '#4CD964', '#3D8BFF', '#A66CFF'];
  const left = w * 0.22;
  const top = -A * 0.5;
  return (
    <>
      <View style={{ position: 'absolute', left, top, width: A, height: A * 0.5, overflow: 'hidden' }}>
        {colors.map((c, i) => {
          const d = A - band * 2 * i;
          return <View key={c} style={{ position: 'absolute', left: band * i, top: band * i, width: d, height: d, borderRadius: d / 2, borderWidth: band, borderColor: c }} />;
        })}
      </View>
      {[
        [left + A * 0.82, -h * 0.07, h * 0.12],
        [left + A * 0.98, -h * 0.1, h * 0.15],
        [left + A * 1.16, -h * 0.07, h * 0.12],
      ].map(([x, y, d], i) => (
        <View key={i} style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d / 2, backgroundColor: '#FFFFFF', borderWidth: o, borderColor: THEME.ink }} />
      ))}
      <View style={{ position: 'absolute', left: left + A * 0.78, top: -h * 0.06, width: h * 0.24, height: h * 0.06, backgroundColor: '#FFFFFF' }} />
    </>
  );
}

/** Lollipop on a stick. */
function Lollipop({ x, h, d, colors, outline }) {
  const o = Math.max(1.5, outline * 0.7);
  return (
    <>
      <View style={{ position: 'absolute', left: x - h * 0.012, top: -h * 0.1, width: h * 0.024 + o, height: h * 0.1, backgroundColor: '#FFFFFF', borderWidth: o * 0.7, borderColor: THEME.ink }} />
      <View style={{ position: 'absolute', left: x - d / 2, top: -h * 0.1 - d * 0.85, width: d, height: d, borderRadius: d / 2, backgroundColor: colors[0], borderWidth: o, borderColor: THEME.ink, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: d * 0.66, height: d * 0.66, borderRadius: d, backgroundColor: colors[1], alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: d * 0.36, height: d * 0.36, borderRadius: d, backgroundColor: colors[0] }} />
        </View>
      </View>
    </>
  );
}

/** Rocket: fin on the back, a flame out of the tail, and an antenna. */
function RocketBack({ w, h, bodyH, outline }) {
  const o = Math.max(1.5, outline * 0.8);
  const fy = bodyH * 0.56;
  const flameL = w * 0.13;
  return (
    <>
      <View style={{ position: 'absolute', left: -flameL, top: fy - bodyH * 0.17, width: flameL * 1.3, height: bodyH * 0.34, borderRadius: bodyH, backgroundColor: '#FF6B3D', borderWidth: o, borderColor: THEME.ink }} />
      <View style={{ position: 'absolute', left: -flameL * 0.6, top: fy - bodyH * 0.1, width: flameL * 0.95, height: bodyH * 0.2, borderRadius: bodyH, backgroundColor: '#FFD23F' }} />
      <View style={{ position: 'absolute', left: -flameL * 0.25, top: fy - bodyH * 0.05, width: flameL * 0.5, height: bodyH * 0.1, borderRadius: bodyH, backgroundColor: '#FFFFFF' }} />
      <Triangle left={-w * 0.01} top={-h * 0.2} base={w * 0.16} height={h * 0.26} color="#D9DEEA" outline={o} />
    </>
  );
}

function Antenna({ w, h, outline }) {
  const o = Math.max(1.5, outline * 0.7);
  const x = w * 0.62;
  return (
    <>
      <View style={{ position: 'absolute', left: x, top: -h * 0.13, width: Math.max(2, h * 0.02), height: h * 0.14, backgroundColor: THEME.ink }} />
      <Ball x={x + h * 0.01} y={-h * 0.15} d={h * 0.08} color="#5CF2FF" outline={o} shine={false} />
      <View style={{ position: 'absolute', left: w * 0.3, top: -h * 0.09, width: w * 0.22, height: h * 0.1, borderTopLeftRadius: w * 0.11, borderTopRightRadius: w * 0.11, backgroundColor: 'rgba(190,240,255,0.9)', borderWidth: o, borderColor: THEME.ink }}>
        <View style={{ position: 'absolute', left: '22%', top: '20%', width: '16%', height: '40%', borderRadius: w, backgroundColor: '#FFFFFF' }} />
      </View>
    </>
  );
}

/** Disco ball hanging over the roof. */
function DiscoBall({ w, h, outline }) {
  const o = Math.max(1.5, outline * 0.7);
  const d = h * 0.21;
  const x = w * 0.36;
  const y = -h * 0.12;
  return (
    <>
      <View style={{ position: 'absolute', left: x - h * 0.01, top: y, width: Math.max(2, h * 0.02), height: h * 0.13, backgroundColor: THEME.ink }} />
      <View style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: d / 2, backgroundColor: '#C9CEDF', borderWidth: o, borderColor: THEME.ink, overflow: 'hidden', flexDirection: 'row', flexWrap: 'wrap' }}>
        {Array.from({ length: 16 }, (_, i) => (
          <View key={i} style={{ width: '25%', height: '25%', backgroundColor: ['#FFFFFF', '#A8B0C8', '#FF9CCB', '#8CE0FF'][(i + Math.floor(i / 4)) % 4], opacity: 0.9 }} />
        ))}
      </View>
      <Text allowFontScaling={false} style={{ position: 'absolute', left: x + d * 0.45, top: y - d * 1.05, fontSize: d * 0.55, color: '#FFFFFF', textShadowColor: THEME.ink, textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 }}>
        ✦
      </Text>
      <Text allowFontScaling={false} style={{ position: 'absolute', left: x - d * 1.25, top: y - d * 0.9, fontSize: d * 0.6, color: '#FFE45C', textShadowColor: THEME.ink, textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 }}>
        ♪
      </Text>
    </>
  );
}

/** Gold crown with jewels. */
function Crown({ w, h, outline }) {
  const o = Math.max(1.5, outline * 0.8);
  const cw = w * 0.3;
  const left = w * 0.24;
  const baseH = h * 0.09;
  const pointH = h * 0.12;
  const top = -baseH - h * 0.01;
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Triangle key={i} left={left + (cw / 3) * i - o * 0.4} top={top - pointH + o * 1.2} base={cw / 3 + o * 0.8} height={pointH} color={GOLD} outline={o} />
      ))}
      <Box left={left} top={top} width={cw} height={baseH + o} color={GOLD} outline={o} radius={h * 0.012}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' }}>
          {['#FF3B4E', '#3D7BFF', '#4CD964'].map((c) => (
            <View key={c} style={{ width: baseH * 0.45, height: baseH * 0.45, borderRadius: baseH, backgroundColor: c, borderWidth: Math.max(1, o * 0.5), borderColor: THEME.ink }} />
          ))}
        </View>
      </Box>
      {[0, 1, 2].map((i) => (
        <Ball key={i} x={left + (cw / 3) * (i + 0.5)} y={top - pointH + o * 0.6} d={h * 0.055} color="#FFFFFF" outline={Math.max(1, o * 0.6)} shine={false} />
      ))}
    </>
  );
}

/* ----------------------------------------------------------------------------------------------
 * Layers used by Bus.js
 * -------------------------------------------------------------------------------------------- */

export function SkinBehind({ skin, w, h, bodyH, wheel, pal, outline }) {
  switch (skin) {
    case 'double':
      return <UpperDeck w={w} h={h} pal={pal} outline={outline} />;
    case 'safari':
      return <SpareTire w={w} bodyH={bodyH} wheel={wheel} outline={outline} />;
    case 'rocket':
      return <RocketBack w={w} h={h} bodyH={bodyH} outline={outline} />;
    case 'party':
      return (
        <LinearGradient
          colors={['rgba(255,111,181,0.85)', 'rgba(92,242,255,0.85)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ position: 'absolute', left: w * 0.02, right: w * 0.0, top: h - wheel * 0.42, height: wheel * 0.5, borderRadius: wheel }}
        />
      );
    default:
      return null;
  }
}

/** Repeated small views across the body width (for stripes, checks and dots). */
const across = (w, step) => Array.from({ length: Math.ceil(w / step) + 2 }, (_, i) => i);

export function SkinPaint({ skin, w, bodyH, winY, winH }) {
  const lowTop = winY + winH; // top of the body below the windows
  const band = (bottom, height, color, extra) => <View style={[{ position: 'absolute', left: 0, right: 0, bottom: bodyH * bottom, height: bodyH * height, backgroundColor: color }, extra]} />;
  const whiteBand = band(0.12, 0.12, 'rgba(255,255,255,0.85)');

  switch (skin) {
    case 'taxi': {
      const sq = bodyH * 0.07;
      return (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: bodyH * 0.1, height: sq * 2, overflow: 'hidden' }}>
          {[0, 1].map((row) => (
            <View key={row} style={{ flexDirection: 'row' }}>
              {across(w, sq).map((i) => (
                <View key={i} style={{ width: sq, height: sq, backgroundColor: (i + row) % 2 ? '#FFFFFF' : THEME.ink }} />
              ))}
            </View>
          ))}
        </View>
      );
    }
    case 'school':
      return (
        <>
          {whiteBand}
          <View style={{ position: 'absolute', left: 0, right: 0, top: lowTop + bodyH * 0.03, height: bodyH * 0.035, backgroundColor: THEME.ink }} />
          <View style={{ position: 'absolute', left: 0, right: 0, top: lowTop + bodyH * 0.1, height: bodyH * 0.035, backgroundColor: THEME.ink }} />
        </>
      );
    case 'police':
      return (
        <>
          {band(0.1, 0.17, '#24305E')}
          {band(0.27, 0.045, '#FFFFFF')}
        </>
      );
    case 'fire':
      return (
        <>
          {band(0.1, 0.13, '#FFFFFF')}
          {band(0.14, 0.05, GOLD, { borderTopWidth: 1, borderBottomWidth: 1, borderColor: GOLD_DARK })}
        </>
      );
    case 'icecream': {
      const drip = bodyH * 0.1;
      const sprinkles = ['#FF4D5E', '#3D8BFF', '#4CD964', '#FFD23F', '#A66CFF', '#FFFFFF'];
      return (
        <>
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: bodyH * 0.07, backgroundColor: '#FFF4D6' }} />
          <View style={{ position: 'absolute', left: 0, right: 0, top: bodyH * 0.04, flexDirection: 'row' }}>
            {across(w, drip * 1.6).map((i) => (
              <View key={i} style={{ width: drip, height: drip * (i % 2 ? 0.9 : 1.4), marginRight: drip * 0.6, borderBottomLeftRadius: drip, borderBottomRightRadius: drip, backgroundColor: '#FFF4D6' }} />
            ))}
          </View>
          {band(0.1, 0.13, '#FFF4D6')}
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: bodyH * 0.13, height: bodyH * 0.07, flexDirection: 'row', alignItems: 'center' }}>
            {across(w, bodyH * 0.13).map((i) => (
              <View
                key={i}
                style={{
                  width: bodyH * 0.07,
                  height: bodyH * 0.025,
                  marginRight: bodyH * 0.06,
                  borderRadius: bodyH,
                  backgroundColor: sprinkles[i % sprinkles.length],
                  transform: [{ rotate: `${(i * 47) % 180}deg` }],
                }}
              />
            ))}
          </View>
        </>
      );
    }
    case 'safari': {
      const spots = [
        [0.06, 0.62, 0.09],
        [0.2, 0.7, 0.07],
        [0.33, 0.6, 0.1],
        [0.47, 0.72, 0.065],
        [0.58, 0.62, 0.085],
        [0.12, 0.08, 0.06],
        [0.4, 0.06, 0.055],
        [0.7, 0.75, 0.06],
      ];
      return (
        <>
          {band(0.1, 0.1, '#7A5A2E')}
          {spots.map(([x, y, d], i) => (
            <View
              key={i}
              style={{
                position: 'absolute',
                left: w * x,
                top: bodyH * y,
                width: bodyH * d * 1.6,
                height: bodyH * d,
                borderRadius: bodyH,
                backgroundColor: 'rgba(110,60,15,0.35)',
                transform: [{ rotate: `${(i * 37) % 60 - 30}deg` }],
              }}
            />
          ))}
        </>
      );
    }
    case 'rainbow': {
      const colors = ['#FF4D5E', '#FF9F1C', '#FFD23F', '#4CD964', '#3D8BFF', '#A66CFF'];
      const stripe = bodyH * 0.033;
      return (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: bodyH * 0.09 }}>
          {colors.map((c) => (
            <View key={c} style={{ height: stripe, backgroundColor: c }} />
          ))}
        </View>
      );
    }
    case 'candy': {
      const step = bodyH * 0.12;
      return (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: bodyH * 0.1, height: bodyH * 0.15, backgroundColor: '#FFFFFF', overflow: 'hidden', flexDirection: 'row' }}>
          {across(w, step).map((i) => (
            <View key={i} style={{ width: step * 0.5, height: bodyH * 0.4, marginRight: step * 0.5, marginTop: -bodyH * 0.12, backgroundColor: '#FF3B4E', transform: [{ rotate: '35deg' }] }} />
          ))}
        </View>
      );
    }
    case 'rocket':
      return (
        <>
          {band(0.1, 0.12, '#D9DEEA')}
          {band(0.22, 0.03, '#5CF2FF')}
          {[
            [0.08, 0.1],
            [0.3, 0.06],
            [0.52, 0.12],
            [0.18, 0.67],
            [0.44, 0.7],
            [0.66, 0.68],
          ].map(([x, y], i) => (
            <View key={i} style={{ position: 'absolute', left: w * x, top: bodyH * y, width: bodyH * 0.035, height: bodyH * 0.035, borderRadius: bodyH, backgroundColor: '#FFFFFF', opacity: 0.9 }} />
          ))}
        </>
      );
    case 'party':
      return (
        <>
          {band(0.1, 0.05, '#FF6FB5')}
          {band(0.17, 0.05, '#5CF2FF')}
          {band(0.24, 0.03, '#FFE45C')}
          {[0.12, 0.4, 0.62].map((x, i) => (
            <Text
              key={x}
              allowFontScaling={false}
              style={{ position: 'absolute', left: w * x, top: lowTop - bodyH * 0.04, fontSize: bodyH * 0.16, lineHeight: bodyH * 0.2, color: '#FFFFFF', opacity: 0.95, textShadowColor: THEME.ink, textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 }}
            >
              {i % 2 ? '♫' : '♪'}
            </Text>
          ))}
        </>
      );
    case 'royal':
      return (
        <>
          <LinearGradient colors={['#FFF1A8', GOLD, GOLD_DARK]} style={{ position: 'absolute', left: 0, right: 0, bottom: bodyH * 0.1, height: bodyH * 0.14 }} />
          {band(0.27, 0.03, GOLD)}
          <View style={{ position: 'absolute', left: 0, right: 0, top: bodyH * 0.035, height: bodyH * 0.03, backgroundColor: GOLD }} />
          {[0.1, 0.36, 0.58].map((x) => (
            <Text
              key={x}
              allowFontScaling={false}
              style={{ position: 'absolute', left: w * x, top: lowTop - bodyH * 0.05, fontSize: bodyH * 0.14, lineHeight: bodyH * 0.18, color: '#FFFFFF', textShadowColor: GOLD_DARK, textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 }}
            >
              ✦
            </Text>
          ))}
        </>
      );
    default:
      return whiteBand;
  }
}

export function SkinTop({ skin, w, h, bodyH, outline }) {
  switch (skin) {
    case 'taxi':
      return <TaxiSign w={w} h={h} outline={outline} />;
    case 'school':
      return <StopSign w={w} bodyH={bodyH} outline={outline} />;
    case 'police':
      return (
        <>
          <LightBar w={w} h={h} outline={outline} />
          <StarBadge x={w * 0.07} y={bodyH * 0.5} d={bodyH * 0.24} outline={Math.max(1.5, outline * 0.7)} />
        </>
      );
    case 'fire':
      return <Ladder w={w} h={h} outline={outline} />;
    case 'icecream':
      return <IceCream w={w} h={h} outline={outline} />;
    case 'safari':
      return <RoofRack w={w} h={h} outline={outline} />;
    case 'rainbow':
      return <RainbowArc w={w} h={h} outline={outline} />;
    case 'candy':
      return (
        <>
          <Lollipop x={w * 0.22} h={h} d={h * 0.15} colors={['#FF6FB5', '#FFFFFF']} outline={outline} />
          <Lollipop x={w * 0.42} h={h} d={h * 0.12} colors={['#5CF2FF', '#FFFFFF']} outline={outline} />
          <Lollipop x={w * 0.58} h={h} d={h * 0.14} colors={['#FFD23F', '#FF4D5E']} outline={outline} />
        </>
      );
    case 'rocket':
      return <Antenna w={w} h={h} outline={outline} />;
    case 'party':
      return <DiscoBall w={w} h={h} outline={outline} />;
    case 'royal':
      return <Crown w={w} h={h} outline={outline} />;
    default:
      return null;
  }
}

/** Wheel hub color for a skin. */
export function skinHub(skin) {
  switch (skin) {
    case 'royal':
      return { color: GOLD, border: '#FFFFFF', size: 0.5 };
    case 'candy':
      return { color: '#FF3B4E', border: '#FFFFFF', size: 0.5 };
    case 'rocket':
      return { color: '#5CF2FF', border: THEME.ink, size: 0.42 };
    case 'party':
      return { color: '#FF6FB5', border: THEME.ink, size: 0.42 };
    case 'police':
    case 'fire':
      return { color: '#D9DEEA', border: THEME.ink, size: 0.42 };
    default:
      return { color: THEME.accent, border: THEME.ink, size: 0.42 };
  }
}
