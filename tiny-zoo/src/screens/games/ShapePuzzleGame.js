import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import DragItem, { useDropZones } from '../../components/DragDrop';
import ShapeIcon from '../../components/ShapeIcon';
import { PRAISE, SHAPES } from '../../constants/content';
import { THEME } from '../../constants/theme';
import SoundManager from '../../services/SoundManager';
import Voice from '../../services/Voice';
import { useBounceList, useShakeList, useTimeouts } from '../../utils/hooks';
import { pick, sample, shuffle } from '../../utils/random';

const HOLES_BY_LEVEL = [2, 3, 4, 5];
const MAX_HOLES = 5;

const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export default function ShapePuzzleGame({ level, intro, area, s, onRoundDone }) {
  const [round] = useState(() => {
    const holes = sample(SHAPES, HOLES_BY_LEVEL[level - 1] || MAX_HOLES);
    return { holes, pieces: shuffle(holes) };
  });
  const [filled, setFilled] = useState([]); // shape ids placed in their hole
  const zones = useDropZones();
  const later = useTimeouts();
  const filledRef = useRef([]);
  const shakes = useShakeList(MAX_HOLES);
  const bounces = useBounceList(MAX_HOLES);

  useEffect(() => {
    const line = 'Where do the shapes go?';
    Voice.say(intro ? `${intro} ${line}` : line);
  }, [intro]);

  const place = useCallback(
    (shapeId) => {
      if (filledRef.current.includes(shapeId)) return;
      const next = [...filledRef.current, shapeId];
      filledRef.current = next;
      setFilled(next);
      const holeIndex = round.holes.findIndex((h) => h.id === shapeId);
      SoundManager.play('correct');
      SoundManager.buzz();
      if (holeIndex >= 0) bounces[holeIndex].run();
      if (next.length === round.holes.length) {
        Voice.say(`${cap(shapeId)}! ${pick(PRAISE)}`);
        later(onRoundDone, 1700);
      } else {
        Voice.say(`${cap(shapeId)}!`);
      }
    },
    [round, later, onRoundDone, bounces]
  );

  const dropFor = useCallback(
    (shapeId) => (point) => {
      const index = zones.hitTest(point.x, point.y);
      if (index === null) return null;
      const hole = round.holes[index];
      if (!hole || filled.includes(hole.id)) return null;
      if (hole.id === shapeId) return zones.centerOf(index);
      SoundManager.play('wrong');
      shakes[index].run();
      Voice.say(`That is the ${hole.name} spot. Try again!`);
      return null;
    },
    [zones, round, filled, shakes]
  );

  const n = round.holes.length;
  const cell = Math.min(118 * s, (area.width - 60 * s) / n - 18 * s, area.height * 0.34);

  return (
    <View style={styles.root} onLayout={() => later(zones.measureAll, 50)}>
      <View style={[styles.boardWrap, { height: area.height * 0.5 }]}>
        <View
          style={[
            styles.board,
            {
              gap: 18 * s,
              padding: 16 * s,
              borderRadius: 26 * s,
              borderWidth: Math.max(2, 3 * s),
              borderBottomWidth: Math.max(5, 8 * s),
            },
          ]}
        >
          {round.holes.map((shape, i) => (
            <Animated.View key={shape.id} style={shakes[i].style}>
              <View ref={zones.register(i)} collapsable={false} testID={`hole-${shape.id}`}>
                <Animated.View style={{ transform: [{ scale: bounces[i].scale }] }}>
                  <ShapeIcon shape={shape.id} size={cell} color={shape.color} hole={!filled.includes(shape.id)} />
                </Animated.View>
              </View>
            </Animated.View>
          ))}
        </View>
      </View>
      <View style={[styles.tray, { gap: 22 * s }]}>
        {round.pieces.map((shape) =>
          filled.includes(shape.id) ? (
            <View key={shape.id} style={{ width: cell, height: cell }} />
          ) : (
            <DragItem
              key={shape.id}
              testID={`piece-${shape.id}`}
              onPickUp={zones.measureAll}
              onDrop={dropFor(shape.id)}
              onLanded={() => place(shape.id)}
              onTap={() => Voice.say(`${cap(shape.name)}!`)}
            >
              <ShapeIcon shape={shape.id} size={cell} color={shape.color} />
            </DragItem>
          )
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  boardWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  board: {
    flexDirection: 'row',
    backgroundColor: THEME.cream,
    borderColor: THEME.ink,
  },
  tray: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 10,
  },
});
