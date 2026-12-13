import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Pic from '../../components/Pic';
import { COUNTABLES, NUMBER_WORDS, PRAISE } from '../../constants/content';
import { FONT, THEME } from '../../constants/theme';
import SoundManager from '../../services/SoundManager';
import Voice from '../../services/Voice';
import { useAppear, useBounce, useBounceList, useShakeList, useTimeouts } from '../../utils/hooks';
import { pick, randInt, shuffle } from '../../utils/random';

const MAX_BY_LEVEL = [3, 5, 7, 10];
const BUTTON_COLORS = [
  [THEME.blue, THEME.blueDark],
  [THEME.pink, THEME.pinkDark],
  [THEME.orange, THEME.orangeDark],
];

function makeRound(level) {
  const max = MAX_BY_LEVEL[level - 1] || 10;
  const answer = randInt(level === 1 ? 1 : 2, max);
  const thing = pick(COUNTABLES);
  // Three choices close to the answer, all between 1 and 10.
  const near = shuffle([answer - 2, answer - 1, answer + 1, answer + 2].filter((n) => n >= 1 && n <= 10));
  const choices = shuffle([answer, near[0], near[1]]);
  // Neat rows make counting easier: up to 5 per row.
  const cols = answer <= 3 ? answer : answer <= 6 ? 3 : answer <= 8 ? 4 : 5;
  const items = Array.from({ length: answer }, (_, i) => ({
    key: i,
    col: i % cols,
    row: Math.floor(i / cols),
    tilt: randInt(-12, 12),
  }));
  return { answer, thing, choices, items, cols, rows: Math.ceil(answer / cols) };
}

function Item({ item, thing, size, count, onPress, delay }) {
  const appear = useAppear(delay);
  const bounce = useBounce();
  return (
    <Pressable
      onPress={() => {
        bounce.run();
        onPress(item.key);
      }}
      accessibilityRole="button"
      accessibilityLabel={thing.name}
      testID="count-item"
    >
      <Animated.View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', transform: [{ scale: Animated.multiply(appear, bounce.scale) }, { rotate: `${item.tilt}deg` }] }}>
        <Pic name={thing.id} size={size * 0.86} style={count ? styles.counted : null} />
        {count ? (
          <View style={[styles.badge, { width: size * 0.42, height: size * 0.42, borderRadius: size * 0.21, borderWidth: Math.max(2, size * 0.03) }]}>
            <Text allowFontScaling={false} style={[styles.badgeText, { fontSize: size * 0.26 }]}>
              {count}
            </Text>
          </View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

function NumberButton({ n, size, color, shade, onPress, disabled, shake, bounce }) {
  return (
    <Animated.View style={[shake.style, { opacity: disabled ? 0.35 : 1 }]}>
      <Pressable disabled={disabled} onPress={onPress} accessibilityRole="button" accessibilityLabel={String(n)}>
        <Animated.View
          style={[
            styles.number,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: color,
              borderColor: THEME.ink,
              borderWidth: Math.max(2, size * 0.04),
              borderBottomColor: shade,
              borderBottomWidth: Math.max(5, size * 0.09),
              transform: [{ scale: bounce.scale }],
            },
          ]}
        >
          <Text allowFontScaling={false} style={[styles.numberText, { fontSize: size * 0.5, textShadowOffset: { width: 0, height: size * 0.04 } }]}>
            {n}
          </Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

export default function CountGame({ level, intro, area, s, onRoundDone }) {
  const [round] = useState(() => makeRound(level));
  const [counted, setCounted] = useState({}); // item key -> its number in the count
  const [wrong, setWrong] = useState([]); // numbers already tried
  const countedRef = useRef({});
  const done = useRef(false);
  const later = useTimeouts();
  const shakes = useShakeList(3);
  const bounces = useBounceList(3);
  const { thing, answer } = round;

  useEffect(() => {
    const line = `How many ${thing.plural}? Tap them to count!`;
    Voice.say(intro ? `${intro} ${line}` : line);
  }, [thing, intro]);

  const countItem = useCallback((key) => {
    if (done.current) return;
    if (countedRef.current[key]) {
      Voice.say(NUMBER_WORDS[countedRef.current[key]]);
      return;
    }
    const next = Object.keys(countedRef.current).length + 1;
    countedRef.current = { ...countedRef.current, [key]: next };
    setCounted(countedRef.current);
    SoundManager.play('pop');
    Voice.say(NUMBER_WORDS[next]);
  }, []);

  const choose = useCallback(
    (n, index) => {
      if (done.current) return;
      if (n === answer) {
        done.current = true;
        bounces[index].run();
        SoundManager.play('correct');
        SoundManager.buzz('success');
        Voice.say(`Yes! ${NUMBER_WORDS[n]} ${n === 1 ? thing.name : thing.plural}! ${pick(PRAISE)}`);
        later(onRoundDone, 2300);
      } else {
        shakes[index].run();
        SoundManager.play('wrong');
        setWrong((list) => [...list, n]);
        countedRef.current = {};
        setCounted({});
        Voice.say(`Not ${NUMBER_WORDS[n]}. Let's count them again!`);
      }
    },
    [answer, thing, later, onRoundDone, shakes, bounces]
  );

  const fieldW = area.width * 0.7;
  const fieldH = area.height - 20 * s;
  const size = Math.min(110 * s, (fieldW - 40 * s) / round.cols, (fieldH - 30 * s) / round.rows);
  const btn = Math.min(92 * s, (area.height - 40 * s) / 3 - 12 * s);

  return (
    <View style={styles.root}>
      <View style={[styles.field, { width: fieldW }]}>
        <View
          style={[
            styles.mat,
            {
              padding: 14 * s,
              borderRadius: 26 * s,
              borderWidth: Math.max(2, 3 * s),
              borderBottomWidth: Math.max(5, 8 * s),
            },
          ]}
        >
          {Array.from({ length: round.rows }, (_, r) => (
            <View key={r} style={styles.itemRow}>
              {round.items
                .filter((it) => it.row === r)
                .map((it) => (
                  <Item key={it.key} item={it} thing={thing} size={size} count={counted[it.key]} onPress={countItem} delay={it.key * 70} />
                ))}
            </View>
          ))}
        </View>
      </View>
      <View style={[styles.buttons, { gap: 12 * s }]}>
        {round.choices.map((n, i) => (
          <NumberButton
            key={n}
            n={n}
            size={btn}
            color={BUTTON_COLORS[i][0]}
            shade={BUTTON_COLORS[i][1]}
            disabled={wrong.includes(n)}
            shake={shakes[i]}
            bounce={bounces[i]}
            onPress={() => choose(n, i)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
  },
  field: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mat: {
    backgroundColor: 'rgba(255, 248, 231, 0.92)',
    borderColor: THEME.ink,
    alignItems: 'center',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  counted: {
    opacity: 0.55,
  },
  badge: {
    position: 'absolute',
    right: 0,
    top: 0,
    backgroundColor: THEME.green,
    borderColor: THEME.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
  },
  buttons: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
    textShadowColor: THEME.ink,
    textShadowRadius: 0,
  },
});
