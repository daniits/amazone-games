import React, { memo, useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getTheme } from '../constants/shop';
import { THEME } from '../constants/theme';
import { useApp } from '../context/AppContext';

export function Cloud({ size, opacity = 1 }) {
  const puff = (left, top, d) => (
    <View
      style={{
        position: 'absolute',
        left: left * size,
        top: top * size,
        width: d * size,
        height: d * size,
        borderRadius: (d * size) / 2,
        backgroundColor: '#FFFFFF',
      }}
    />
  );
  return (
    <View style={{ width: size * 1.6, height: size * 0.75, opacity }} pointerEvents="none">
      <View style={{ position: 'absolute', left: size * 0.1, top: size * 0.35, width: size * 1.4, height: size * 0.4, borderRadius: size * 0.2, backgroundColor: '#FFFFFF' }} />
      {puff(0.2, 0.15, 0.5)}
      {puff(0.55, 0, 0.62)}
      {puff(0.95, 0.18, 0.45)}
    </View>
  );
}

export function Sun({ size }) {
  const spin = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 24000, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [spin]);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} pointerEvents="none">
      <Animated.View style={{ position: 'absolute', width: size, height: size, transform: [{ rotate }] }}>
        {Array.from({ length: 10 }, (_, i) => (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: size / 2 - size * 0.06,
              top: 0,
              width: size * 0.12,
              height: size,
              alignItems: 'center',
              transform: [{ rotate: `${i * 36}deg` }],
            }}
          >
            <View style={{ width: size * 0.12, height: size * 0.16, borderRadius: size * 0.06, backgroundColor: 'rgba(255, 236, 120, 0.9)' }} />
          </View>
        ))}
      </Animated.View>
      <View
        style={{
          width: size * 0.58,
          height: size * 0.58,
          borderRadius: size * 0.29,
          backgroundColor: THEME.sun,
          borderWidth: Math.max(2, size * 0.035),
          borderColor: '#F2B705',
        }}
      />
    </View>
  );
}

const CLOUDS = [
  { y: 0.06, size: 0.2, duration: 52000, offset: 0.1, opacity: 0.95 },
  { y: 0.2, size: 0.14, duration: 70000, offset: 0.6, opacity: 0.8 },
  { y: 0.36, size: 0.17, duration: 60000, offset: 0.35, opacity: 0.7 },
];

function DriftingCloud({ cfg, width, height }) {
  const x = useState(() => new Animated.Value(cfg.offset))[0];
  const size = cfg.size * Math.min(width, height * 0.75);
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(x, { toValue: 1, duration: cfg.duration * (1 - cfg.offset), easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(x, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.timing(x, { toValue: cfg.offset, duration: cfg.duration * cfg.offset, easing: Easing.linear, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [x, cfg]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: cfg.y * height,
        left: 0,
        transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [-size * 1.8, width + size * 0.2] }) }],
      }}
    >
      <Cloud size={size} opacity={cfg.opacity} />
    </Animated.View>
  );
}

function Moon({ size }) {
  const crater = (left, top, d) => (
    <View style={{ position: 'absolute', left: left * size, top: top * size, width: d * size, height: d * size, borderRadius: (d * size) / 2, backgroundColor: '#E9DFAE' }} />
  );
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} pointerEvents="none">
      <View style={{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: 'rgba(255, 246, 200, 0.18)' }} />
      <View style={{ width: size * 0.6, height: size * 0.6, borderRadius: size * 0.3, backgroundColor: '#FFF6C8', borderWidth: Math.max(2, size * 0.03), borderColor: '#E9DFAE' }}>
        {crater(0.12, 0.14, 0.12)}
        {crater(0.32, 0.34, 0.08)}
        {crater(0.16, 0.4, 0.06)}
      </View>
    </View>
  );
}

const STAR_SPOTS = Array.from({ length: 16 }, (_, i) => ({ x: ((i * 37) % 97) / 97, y: ((i * 53) % 89) / 89 * 0.55, size: 2 + (i % 3), phase: (i % 4) / 4 }));

function Stars({ width, height }) {
  const twinkle = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(twinkle, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [twinkle]);
  return STAR_SPOTS.map((st, i) => {
    const d = st.size * Math.max(1, width / 390);
    const opacity = twinkle.interpolate({
      inputRange: [0, 0.25, 0.5, 0.75, 1],
      outputRange: st.phase < 0.5 ? [0.3, 1, 0.3, 1, 0.3] : [1, 0.3, 1, 0.3, 1],
    });
    return (
      <Animated.View
        key={i}
        style={{ position: 'absolute', left: st.x * width, top: st.y * height, width: d, height: d, borderRadius: d / 2, backgroundColor: '#FFF6C8', opacity }}
      />
    );
  });
}

const FLAKES = Array.from({ length: 14 }, (_, i) => ({ x: ((i * 41) % 100) / 100, size: 5 + (i % 4) * 2, duration: 7000 + (i % 5) * 1500, offset: ((i * 29) % 100) / 100 }));

function Snowflake({ cfg, width, height }) {
  const y = useState(() => new Animated.Value(cfg.offset))[0];
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: 1, duration: cfg.duration * (1 - cfg.offset), easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.timing(y, { toValue: cfg.offset, duration: cfg.duration * cfg.offset, easing: Easing.linear, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [y, cfg]);
  const d = cfg.size * Math.max(1, width / 390);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: cfg.x * width,
        top: 0,
        width: d,
        height: d,
        borderRadius: d / 2,
        backgroundColor: '#FFFFFF',
        opacity: 0.9,
        transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [-d * 2, height] }) }],
      }}
    />
  );
}

/**
 * Cartoon sky, decorated by the theme bought in the shop (sun or moon, clouds, twinkling stars,
 * snow or cacti) with rolling hills. `city` (from cityForLevel) adds that city's skyline on the
 * hills. Purely decorative.
 */
function Background({ sun = true, hills = true, city = null }) {
  const { width, height } = useWindowDimensions();
  const { progress } = useApp();
  const theme = getTheme(progress.shop.theme);
  const hillD = width * 0.9;
  const sunSize = Math.min(width, height) * 0.3;
  const skylineSize = Math.min(width / 9, 64);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={theme.sky} style={StyleSheet.absoluteFill} />
      {theme.weather === 'stars' ? <Stars width={width} height={height} /> : null}
      {sun ? (
        <View style={{ position: 'absolute', right: -sunSize * 0.22, top: height * 0.1 }}>
          {theme.celestial === 'moon' ? <Moon size={sunSize} /> : <Sun size={sunSize} />}
        </View>
      ) : null}
      {theme.weather === 'clouds' || theme.weather === 'cactus'
        ? CLOUDS.slice(0, theme.weather === 'cactus' ? 1 : CLOUDS.length).map((cfg, i) => <DriftingCloud key={i} cfg={cfg} width={width} height={height} />)
        : null}
      {theme.weather === 'snow' ? FLAKES.map((cfg, i) => <Snowflake key={i} cfg={cfg} width={width} height={height} />) : null}
      {hills && city ? (
        <View style={[styles.skyline, { bottom: hillD * 0.15, height: skylineSize * 1.3 }]}>
          {city.skyline.map((emoji, i) => (
            <Text allowFontScaling={false} key={i} style={{ fontSize: skylineSize * (i % 2 ? 0.8 : 1), opacity: 0.9 }}>
              {emoji}
            </Text>
          ))}
        </View>
      ) : null}
      {hills ? (
        <>
          <View
            style={[styles.hill, { width: hillD, height: hillD, borderRadius: hillD / 2, left: -hillD * 0.3, top: height - hillD * 0.22, backgroundColor: theme.hills[0] }]}
          />
          <View
            style={[styles.hill, { width: hillD * 1.1, height: hillD * 1.1, borderRadius: hillD * 0.55, left: width - hillD * 0.75, top: height - hillD * 0.18, backgroundColor: theme.hills[1] }]}
          />
          {theme.weather === 'cactus' ? (
            <>
              <Text allowFontScaling={false} style={{ position: 'absolute', left: width * 0.08, top: height - hillD * 0.32, fontSize: skylineSize }}>
                🌵
              </Text>
              <Text allowFontScaling={false} style={{ position: 'absolute', right: width * 0.1, top: height - hillD * 0.27, fontSize: skylineSize * 0.8 }}>
                🌵
              </Text>
            </>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  skyline: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
  },
  hill: {
    position: 'absolute',
    borderWidth: 3,
    borderColor: THEME.ink,
  },
});

export default memo(Background);
