import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Pic from '../../components/Pic';
import { ANIMALS, PRAISE } from '../../constants/content';
import { FONT, THEME } from '../../constants/theme';
import SoundManager from '../../services/SoundManager';
import Voice from '../../services/Voice';
import { useAppear, useBounceList, useShakeList, useTimeouts } from '../../utils/hooks';
import { pick, sample } from '../../utils/random';

// How many animals to choose from, and in how many columns.
const LEVELS = [
  { choices: 3, cols: 3 },
  { choices: 4, cols: 4 },
  { choices: 6, cols: 3 },
  { choices: 8, cols: 4 },
];
const MAX_CHOICES = 8;

function makeRound(level) {
  const { choices, cols } = LEVELS[level - 1] || LEVELS[LEVELS.length - 1];
  const animals = sample(ANIMALS, choices);
  return { animals, target: pick(animals), cols };
}

function Choice({ animal, size, onPress, shake, bounce, delay, faded }) {
  const appear = useAppear(delay);
  return (
    <Animated.View style={[shake.style, { opacity: faded ? 0.35 : 1 }]}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={animal.name}>
        <Animated.View
          style={[
            styles.card,
            {
              width: size,
              height: size,
              borderRadius: size * 0.18,
              borderWidth: Math.max(2, size * 0.03),
              borderBottomWidth: Math.max(5, size * 0.07),
              transform: [{ scale: Animated.multiply(appear, bounce.scale) }],
            },
          ]}
        >
          <Pic name={animal.id} size={size * 0.74} />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

export default function FindAnimalGame({ level, intro, area, s, onRoundDone }) {
  const [round] = useState(() => makeRound(level));
  const [faded, setFaded] = useState([]); // wrong picks
  const done = useRef(false);
  const later = useTimeouts();
  const shakes = useShakeList(MAX_CHOICES);
  const bounces = useBounceList(MAX_CHOICES);
  const { target } = round;

  useEffect(() => {
    const line = `Find the ${target.name.toLowerCase()}!`;
    Voice.say(intro ? `${intro} ${line}` : line);
  }, [target, intro]);

  const choose = useCallback(
    (animal, index) => {
      if (done.current) return;
      if (animal.id === target.id) {
        done.current = true;
        bounces[index].run();
        SoundManager.play('correct');
        SoundManager.buzz('success');
        Voice.say(`${pick(PRAISE)} That's the ${target.name.toLowerCase()}!`);
        later(onRoundDone, 2000);
      } else {
        shakes[index].run();
        SoundManager.play('wrong');
        setFaded((list) => (list.includes(animal.id) ? list : [...list, animal.id]));
        Voice.say(`That's the ${animal.name.toLowerCase()}. Find the ${target.name.toLowerCase()}!`);
      }
    },
    [target, later, onRoundDone, shakes, bounces]
  );

  const rows = Math.ceil(round.animals.length / round.cols);
  const promptH = 58 * s;
  const gap = 16 * s;
  const size = Math.min(
    150 * s,
    (area.width - 80 * s - gap * (round.cols - 1)) / round.cols,
    (area.height - promptH - 30 * s - gap * (rows - 1)) / rows
  );

  return (
    <View style={styles.root}>
      <Pressable onPress={() => Voice.repeat()} accessibilityRole="button" accessibilityLabel={`Find the ${target.name}`}>
        <View style={[styles.prompt, { height: promptH - 10 * s, borderRadius: 22 * s, paddingHorizontal: 22 * s, borderWidth: Math.max(2, 3 * s), borderBottomWidth: Math.max(4, 6 * s), marginBottom: 10 * s }]}>
          <Text allowFontScaling={false} style={[styles.promptText, { fontSize: 24 * s }]}>
            Find the <Text style={styles.promptName}>{target.name}</Text>
          </Text>
        </View>
      </Pressable>
      <View style={[styles.grid, { width: size * round.cols + gap * (round.cols - 1), gap }]}>
        {round.animals.map((animal, i) => (
          <Choice
            key={animal.id}
            animal={animal}
            size={size}
            delay={i * 80}
            shake={shakes[i]}
            bounce={bounces[i]}
            faded={faded.includes(animal.id)}
            onPress={() => choose(animal, i)}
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
  prompt: {
    backgroundColor: THEME.cream,
    borderColor: THEME.ink,
    justifyContent: 'center',
  },
  promptText: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
  },
  promptName: {
    color: THEME.tealDark,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: THEME.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
