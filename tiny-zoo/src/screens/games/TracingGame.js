import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import Pic from '../../components/Pic';
import { PRAISE } from '../../constants/content';
import { FONT, THEME } from '../../constants/theme';
import { ALPHABET, LETTER_WORDS, advanceTrace, buildLetter, pointsToPath } from '../../game/letters';
import SoundManager from '../../services/SoundManager';
import Voice from '../../services/Voice';
import { useBounce, useTimeouts } from '../../utils/hooks';
import { pick } from '../../utils/random';

const STROKE_COLORS = [THEME.purple, THEME.pink, THEME.blue, THEME.orange];

/** X has no picture in the emoji set, so the xylophone is drawn here. */
function Xylophone({ size }) {
  const bars = ['#FF5A5F', '#FF9F1C', '#FFD23F', '#4CD964', '#3D9BFF', '#A66CFF'];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Rect x={8} y={30} width={84} height={8} rx={4} fill="#A0703C" stroke={THEME.ink} strokeWidth={2.5} />
      <Rect x={8} y={72} width={84} height={8} rx={4} fill="#A0703C" stroke={THEME.ink} strokeWidth={2.5} />
      {bars.map((c, i) => {
        const h = 54 - i * 5;
        return <Rect key={c} x={12 + i * 13.5} y={55 - h / 2} width={11} height={h} rx={3} fill={c} stroke={THEME.ink} strokeWidth={2.5} />;
      })}
      <Line x1={70} y1={8} x2={52} y2={36} stroke="#A0703C" strokeWidth={4} strokeLinecap="round" />
      <Circle cx={72} cy={6} r={5} fill="#FF5A5F" stroke={THEME.ink} strokeWidth={2} />
    </Svg>
  );
}

export default function TracingGame({ letterIndex, area, s, onRoundDone }) {
  const letter = ALPHABET[letterIndex % ALPHABET.length];
  const info = LETTER_WORDS[letter];
  // Checkpoints per stroke; a stroke may be flipped if the child starts at its other end.
  const [paths, setPaths] = useState(() => buildLetter(letter).strokes);
  const [stroke, setStroke] = useState(0); // index of the stroke being traced
  const [next, setNext] = useState(0); // first checkpoint of that stroke not reached yet
  const [finished, setFinished] = useState(false);
  // The same tracing state for the touch handlers, which run many times between renders.
  const state = useRef({ paths, stroke: 0, next: 0, done: false });
  const boardRef = useRef(null);
  const boardPage = useRef(null);
  const later = useTimeouts();
  const bounce = useBounce();

  useEffect(() => {
    const line = `${letter}! ${letter} is for ${info.word.toLowerCase()}. Trace the letter ${letter} with your finger.`;
    // The game's general intro is skipped here: this line already says what to do.
    Voice.say(line);
  }, [letter, info]);

  const measureBoard = useCallback(() => {
    if (!boardRef.current) return;
    boardRef.current.measure((x, y, width, height, pageX, pageY) => {
      if (width > 0) boardPage.current = { x: pageX, y: pageY, size: width };
    });
  }, []);

  const toBox = (evt) => {
    const b = boardPage.current;
    if (!b) return null;
    return {
      x: ((evt.nativeEvent.pageX - b.x) / b.size) * 100,
      y: ((evt.nativeEvent.pageY - b.y) / b.size) * 100,
    };
  };

  const finishLetter = useCallback(() => {
    state.current.done = true;
    setFinished(true);
    SoundManager.play('correct');
    SoundManager.buzz('success');
    bounce.run();
    Voice.say(`${pick(PRAISE)} ${letter} is for ${info.word.toLowerCase()}!`);
    later(onRoundDone, 2600);
  }, [bounce, letter, info, later, onRoundDone]);

  const track = useCallback(
    (point, isStart) => {
      const st = state.current;
      if (st.done || !point) return;
      let pts = st.paths[st.stroke];
      if (isStart && st.next === 0) {
        // Starting at the far end of a fresh stroke is fine: flip it.
        const first = pts[0];
        const last = pts[pts.length - 1];
        const dFirst = Math.hypot(first.x - point.x, first.y - point.y);
        const dLast = Math.hypot(last.x - point.x, last.y - point.y);
        if (dLast < dFirst && dLast < 15) {
          pts = pts.slice().reverse();
          st.paths = st.paths.map((p, i) => (i === st.stroke ? pts : p));
          setPaths(st.paths);
        }
      }
      const reached = advanceTrace(pts, st.next, point.x, point.y);
      if (reached === st.next) return;
      if (reached >= pts.length) {
        SoundManager.play('pop');
        if (st.stroke + 1 >= st.paths.length) {
          st.next = pts.length;
          setNext(pts.length);
          finishLetter();
        } else {
          st.stroke += 1;
          st.next = 0;
          setStroke(st.stroke);
          setNext(0);
        }
      } else {
        st.next = reached;
        setNext(reached);
      }
    },
    [finishLetter]
  );

  const board = Math.min(area.height - 24 * s, area.width * 0.52);
  const bw = Math.max(2, 3 * s);
  const bbw = Math.max(5, 8 * s);
  // The traced square inside the board's border; touches and drawing both use it.
  const inner = Math.min(board - 2 * bw, board - bw - bbw);
  const cardW = Math.min(area.width - board - 60 * s, 300 * s);

  const currentPts = paths[stroke] || [];
  const startPoint = !finished && currentPts.length ? currentPts[Math.min(next, currentPts.length - 1)] : null;

  return (
    <View style={[styles.root, { gap: 24 * s }]}>
      <View style={[styles.board, { width: board, height: board, borderRadius: 28 * s, borderWidth: bw, borderBottomWidth: bbw }]}>
        <View
          ref={boardRef}
          testID="trace-board"
          collapsable={false}
          onLayout={measureBoard}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderTerminationRequest={() => false}
          onResponderGrant={(evt) => {
            measureBoard();
            track(toBox(evt), true);
          }}
          onResponderMove={(evt) => track(toBox(evt), false)}
          style={{ width: inner, height: inner }}
        >
          <Svg width={inner} height={inner} viewBox="0 0 100 100" pointerEvents="none">
            {paths.map((pts, i) => (
              <G key={`guide-${i}`}>
                <Path d={pointsToPath(pts)} stroke="#E6DDF7" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <Path d={pointsToPath(pts)} stroke="#FFFFFF" strokeWidth={1.6} strokeDasharray="2.5 3.5" strokeLinecap="round" fill="none" />
              </G>
            ))}
            {paths.map((pts, i) => {
              const upto = i < stroke ? pts.length : i === stroke ? next : 0;
              if (upto < 2) return null;
              return (
                <Path
                  key={`ink-${i}`}
                  d={pointsToPath(pts.slice(0, upto))}
                  stroke={STROKE_COLORS[i % STROKE_COLORS.length]}
                  strokeWidth={12}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              );
            })}
            {startPoint ? (
              <G>
                <Circle cx={startPoint.x} cy={startPoint.y} r={7.5} fill={THEME.green} stroke="#FFFFFF" strokeWidth={2} />
                {next === 0 ? (
                  <SvgText x={startPoint.x} y={startPoint.y + 3.2} fontSize={9} fontWeight="bold" fill="#FFFFFF" textAnchor="middle">
                    {String(stroke + 1)}
                  </SvgText>
                ) : null}
              </G>
            ) : null}
          </Svg>
        </View>
      </View>
      <View style={[styles.card, { width: cardW, borderRadius: 26 * s, borderWidth: Math.max(2, 3 * s), borderBottomWidth: Math.max(5, 8 * s), padding: 12 * s }]}>
        <Text allowFontScaling={false} style={[styles.big, { fontSize: 64 * s, lineHeight: 72 * s }]}>
          {letter}
          <Text style={{ fontSize: 40 * s }}>{letter.toLowerCase()}</Text>
        </Text>
        <Animated.View style={{ transform: [{ scale: bounce.scale }] }}>
          {info.image ? <Pic name={info.image} size={Math.min(110 * s, cardW * 0.5)} /> : <Xylophone size={Math.min(110 * s, cardW * 0.5)} />}
        </Animated.View>
        <Text allowFontScaling={false} style={[styles.word, { fontSize: 22 * s, marginTop: 6 * s }]} numberOfLines={1} adjustsFontSizeToFit>
          <Text style={{ color: THEME.pink }}>{info.word.charAt(0)}</Text>
          {info.word.slice(1)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  board: {
    backgroundColor: '#FFFFFF',
    borderColor: THEME.ink,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: THEME.cream,
    borderColor: THEME.ink,
    alignItems: 'center',
  },
  big: {
    color: THEME.purple,
    fontFamily: FONT.bold,
    textShadowColor: THEME.ink,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 0,
  },
  word: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
  },
});
