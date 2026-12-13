import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FONT, THEME } from '../constants/theme';
import { randInt, shuffle } from '../utils/random';
import GameButton from './GameButton';
import Overlay from './Overlay';

function makeQuestion() {
  const a = randInt(3, 9);
  const b = randInt(3, 9);
  const answer = a * b;
  const wrong = new Set();
  while (wrong.size < 3) {
    const n = answer + randInt(-12, 12);
    if (n !== answer && n > 0) wrong.add(n);
  }
  return { a, b, answer, choices: shuffle([answer, ...wrong]) };
}

/**
 * "Grown-ups only" check before Settings: a multiplication a young child cannot answer.
 * A wrong answer brings a new question.
 */
export default function ParentGate({ onPass, onClose, s }) {
  const [q, setQ] = useState(makeQuestion);
  const [wrong, setWrong] = useState(false);

  return (
    <Overlay width={420 * s} s={s} ribbon={{ text: 'Grown-ups only', color: THEME.purple }}>
      <Text allowFontScaling={false} style={[styles.text, { fontSize: 17 * s }]}>
        Please ask a grown-up to answer:
      </Text>
      <Text allowFontScaling={false} style={[styles.question, { fontSize: 34 * s, marginVertical: 8 * s }]}>
        {q.a} × {q.b} = ?
      </Text>
      <View style={[styles.row, { gap: 10 * s }]}>
        {q.choices.map((n) => (
          <GameButton
            key={n}
            title={String(n)}
            color={THEME.blue}
            shade={THEME.blueDark}
            s={s}
            fontSize={22}
            style={styles.flex}
            onPress={() => {
              if (n === q.answer) onPass();
              else {
                setWrong(true);
                setQ(makeQuestion());
              }
            }}
          />
        ))}
      </View>
      <Text allowFontScaling={false} style={[styles.hint, { fontSize: 14 * s, marginVertical: 8 * s }]}>
        {wrong ? 'Not quite. Here is a new question.' : ' '}
      </Text>
      <GameButton title="Close" color={THEME.red} shade={THEME.redDark} s={s} fontSize={18} onPress={onClose} />
    </Overlay>
  );
}

const styles = StyleSheet.create({
  text: {
    color: THEME.textInk,
    fontFamily: FONT.semi,
    textAlign: 'center',
  },
  question: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
    textAlign: 'center',
  },
  hint: {
    color: THEME.textDim,
    fontFamily: FONT.semi,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
  },
  flex: {
    flex: 1,
  },
});
