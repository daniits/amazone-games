import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { FONT, THEME, inkShadow } from '../constants/theme';
import Voice from '../services/Voice';
import IconButton from './IconButton';
import Pic from './Pic';

function Dot({ done, current, size }) {
  const pop = useState(() => new Animated.Value(done ? 1 : 0))[0];
  useEffect(() => {
    if (done) Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 10, bounciness: 16 }).start();
  }, [done, pop]);

  return (
    <View
      style={[
        styles.dot,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: Math.max(2, size * 0.09),
          backgroundColor: current ? '#FFFFFF' : 'rgba(255,255,255,0.55)',
          borderColor: current ? THEME.ink : THEME.inkSoft,
        },
      ]}
    >
      {done ? (
        <Animated.View style={{ transform: [{ scale: pop }] }}>
          <Pic name="star" size={size * 0.78} />
        </Animated.View>
      ) : null}
    </View>
  );
}

/** Top bar of every game: Home, the game's title, one dot per round, and "say it again". */
export default function GameHeader({ title, color, rounds, done, onHome, s }) {
  const btn = 50 * s;
  return (
    <View style={[styles.row, { paddingHorizontal: 12 * s, height: 64 * s }]}>
      <IconButton image="house" size={btn} onPress={onHome} label="Home" />
      <View
        style={[
          styles.title,
          {
            backgroundColor: color,
            borderRadius: 18 * s,
            borderWidth: Math.max(2, 3 * s),
            borderBottomWidth: Math.max(4, 6 * s),
            paddingHorizontal: 16 * s,
            height: 44 * s,
            marginLeft: 10 * s,
          },
        ]}
      >
        <Text allowFontScaling={false} style={[styles.titleText, { fontSize: 20 * s }, inkShadow(20 * s)]} numberOfLines={1}>
          {title}
        </Text>
      </View>
      <View style={[styles.dots, { gap: 6 * s }]}>
        {Array.from({ length: rounds }, (_, i) => (
          <Dot key={i} done={i < done} current={i === done} size={30 * s} />
        ))}
      </View>
      <IconButton image="speaker" size={btn} onPress={() => Voice.repeat()} label="Say it again" />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    borderColor: THEME.ink,
    justifyContent: 'center',
  },
  titleText: {
    color: THEME.text,
    fontFamily: FONT.bold,
  },
  dots: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
