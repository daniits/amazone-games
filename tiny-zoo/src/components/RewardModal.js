import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { FONT, THEME } from '../constants/theme';
import Confetti from './Confetti';
import GameButton from './GameButton';
import Overlay from './Overlay';
import Pic from './Pic';

/**
 * Shown after a set of rounds: a spinning star and, while the zoo is not full, the animal that
 * just joined it. The voice line is spoken by the caller.
 */
export default function RewardModal({ newAnimal, stars, onAgain, onZoo, onHome, s }) {
  const spin = useState(() => new Animated.Value(0))[0];
  const pop = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(spin, { toValue: 1, duration: 900, easing: Easing.out(Easing.back(1.5)), useNativeDriver: true }).start();
    Animated.sequence([
      Animated.delay(500),
      Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 8, bounciness: 18 }),
    ]).start();
  }, [spin, pop]);

  return (
    <Overlay width={430 * s} s={s} ribbon={{ text: 'Great job!', color: THEME.orange }} behind={<Confetti />}>
      <View style={[styles.row, { gap: 18 * s }]}>
        <Animated.View
          style={{
            alignItems: 'center',
            transform: [
              { rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['-180deg', '0deg'] }) },
              { scale: spin.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) },
            ],
          }}
        >
          <Pic name="star" size={84 * s} />
          <Text allowFontScaling={false} style={[styles.small, { fontSize: 16 * s }]}>
            {stars} {stars === 1 ? 'star' : 'stars'}
          </Text>
        </Animated.View>
        {newAnimal ? (
          <Animated.View style={{ alignItems: 'center', transform: [{ scale: pop }] }}>
            <View style={[styles.frame, { width: 110 * s, height: 110 * s, borderRadius: 24 * s, borderWidth: Math.max(2, 3 * s) }]}>
              <Pic name={newAnimal.id} size={84 * s} />
            </View>
            <Text allowFontScaling={false} style={[styles.small, { fontSize: 16 * s, marginTop: 4 * s }]}>
              New friend!
            </Text>
          </Animated.View>
        ) : null}
      </View>
      <Text allowFontScaling={false} style={[styles.line, { fontSize: 20 * s, marginVertical: 10 * s }]}>
        {newAnimal ? `The ${newAnimal.name.toLowerCase()} joined your zoo!` : 'Your zoo is full of friends!'}
      </Text>
      <View style={[styles.buttons, { gap: 10 * s }]}>
        <GameButton title="Play more" icon="▶" color={THEME.green} shade={THEME.greenDark} s={s} fontSize={20} onPress={onAgain} style={styles.flex} />
        <GameButton title="My Zoo" color={THEME.orange} shade={THEME.orangeDark} s={s} fontSize={18} onPress={onZoo} />
        <GameButton title="Home" color={THEME.blue} shade={THEME.blueDark} s={s} fontSize={18} onPress={onHome} />
      </View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  frame: {
    backgroundColor: '#FFFFFF',
    borderColor: THEME.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: {
    color: THEME.textInk,
    fontFamily: FONT.semi,
  },
  line: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
    textAlign: 'center',
  },
  buttons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flex: {
    flex: 1,
  },
});
