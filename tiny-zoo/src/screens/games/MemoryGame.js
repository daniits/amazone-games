import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import Pic from '../../components/Pic';
import { ANIMALS, PRAISE } from '../../constants/content';
import { THEME } from '../../constants/theme';
import SoundManager from '../../services/SoundManager';
import Voice from '../../services/Voice';
import { useTimeouts } from '../../utils/hooks';
import { pick, sample, shuffle } from '../../utils/random';

// Pairs and grid columns per level (cards are laid out in 2 or 3 rows).
const LEVELS = [
  { pairs: 2, cols: 2 },
  { pairs: 3, cols: 3 },
  { pairs: 4, cols: 4 },
  { pairs: 6, cols: 4 },
];

function makeRound(level, zoo) {
  const { pairs, cols } = LEVELS[level - 1] || LEVELS[LEVELS.length - 1];
  // Animals the child already has in the zoo come first, so the game feels familiar.
  const pool = ANIMALS.slice(0, Math.max(zoo, pairs + 4));
  const animals = sample(pool, pairs);
  const cards = shuffle(animals.flatMap((a) => [{ key: `${a.id}-1`, animal: a }, { key: `${a.id}-2`, animal: a }]));
  return { cards, cols };
}

function Card({ card, size, open, matched, onPress }) {
  const flip = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    Animated.timing(flip, { toValue: open || matched ? 1 : 0, duration: 220, useNativeDriver: true }).start();
  }, [open, matched, flip]);

  const scaleX = flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.02, 1] });
  const backOpacity = flip.interpolate({ inputRange: [0, 0.49, 0.5, 1], outputRange: [1, 1, 0, 0] });
  const faceOpacity = flip.interpolate({ inputRange: [0, 0.5, 0.51, 1], outputRange: [0, 0, 1, 1] });
  const radius = size * 0.16;
  const border = Math.max(2, size * 0.035);

  return (
    <Pressable onPress={onPress} testID="memory-card" accessibilityRole="button" accessibilityLabel={open || matched ? card.animal.name : 'Hidden card'}>
      <Animated.View style={{ width: size, height: size * 1.12, transform: [{ scaleX }] }}>
        <Animated.View
          style={[
            styles.face,
            styles.back,
            { borderRadius: radius, borderWidth: border, borderBottomWidth: border * 2.2, opacity: backOpacity },
          ]}
        >
          <Pic name="star" size={size * 0.42} style={styles.backStar} />
        </Animated.View>
        <Animated.View
          style={[
            styles.face,
            styles.front,
            {
              borderRadius: radius,
              borderWidth: border,
              borderBottomWidth: border * 2.2,
              opacity: faceOpacity,
              borderColor: matched ? THEME.greenDark : THEME.ink,
              backgroundColor: matched ? '#E7FBEA' : '#FFFFFF',
            },
          ]}
        >
          <Pic name={card.animal.id} size={size * 0.72} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

export default function MemoryGame({ level, zoo, intro, area, s, onRoundDone }) {
  const [round] = useState(() => makeRound(level, zoo));
  const [open, setOpen] = useState([]); // keys of face-up cards that are not matched yet (0 to 2)
  const [matched, setMatched] = useState([]); // keys of matched cards
  const openRef = useRef([]);
  const matchedRef = useRef([]);
  const later = useTimeouts();

  useEffect(() => {
    Voice.say(intro || 'Find the pairs!');
  }, [intro]);

  const tap = useCallback(
    (card) => {
      const o = openRef.current;
      if (o.length >= 2 || o.includes(card.key) || matchedRef.current.includes(card.key)) return;
      SoundManager.play('flip');
      Voice.say(card.animal.name);
      const nextOpen = [...o, card.key];
      openRef.current = nextOpen;
      setOpen(nextOpen);
      if (nextOpen.length < 2) return;

      const [a, b] = nextOpen.map((k) => round.cards.find((c) => c.key === k));
      if (a.animal.id === b.animal.id) {
        const nextMatched = [...matchedRef.current, a.key, b.key];
        matchedRef.current = nextMatched;
        later(() => {
          SoundManager.play('correct');
          SoundManager.buzz();
          openRef.current = [];
          setOpen([]);
          setMatched(nextMatched);
          if (nextMatched.length === round.cards.length) {
            Voice.say(`${pick(PRAISE)} You found all the pairs!`);
            later(onRoundDone, 2000);
          } else {
            Voice.say(`A match! ${a.animal.name}!`);
          }
        }, 450);
      } else {
        later(() => {
          openRef.current = [];
          setOpen([]);
        }, 1100);
      }
    },
    [round, later, onRoundDone]
  );

  const rows = Math.ceil(round.cards.length / round.cols);
  const gap = 14 * s;
  const size = Math.min(
    130 * s,
    (area.width - 80 * s - gap * (round.cols - 1)) / round.cols,
    (area.height - 30 * s - gap * (rows - 1)) / rows / 1.12
  );

  return (
    <View style={styles.root}>
      <View style={[styles.grid, { width: size * round.cols + gap * (round.cols - 1), gap }]}>
        {round.cards.map((card) => (
          <Card
            key={card.key}
            card={card}
            size={size}
            open={open.includes(card.key)}
            matched={matched.includes(card.key)}
            onPress={() => tap(card)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  face: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  back: {
    backgroundColor: THEME.orange,
    borderColor: THEME.ink,
  },
  backStar: {
    opacity: 0.9,
  },
  front: {
    borderColor: THEME.ink,
  },
});
