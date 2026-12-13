import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import DragItem, { useDropZones } from '../../components/DragDrop';
import Pic from '../../components/Pic';
import { ANIMALS, COLORS, COLOR_ORDER, FOODS, PRAISE } from '../../constants/content';
import { FONT, THEME } from '../../constants/theme';
import SoundManager from '../../services/SoundManager';
import Voice from '../../services/Voice';
import { useBounceList, useShakeList, useTimeouts } from '../../utils/hooks';
import { pick, sample, shuffle } from '../../utils/random';

const ANIMALS_BY_LEVEL = [2, 3, 3, 4, 4];
const FEEDS_BY_LEVEL = [3, 3, 4, 4, 5];

const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** "Red apple", but just "Orange" or "Blueberries" when the name already says the color. */
const foodLabel = (food) => (food.name.includes(food.color) ? cap(food.name) : `${cap(food.color)} ${food.name}`);

/** Builds one round: animals with colored bowls and the foods to hand out, in order. */
function makeRound(level) {
  const n = ANIMALS_BY_LEVEL[level - 1] || 4;
  const pool = COLOR_ORDER.slice(0, Math.min(COLOR_ORDER.length, 2 + level));
  const colors = sample(pool, n);
  const animals = sample(ANIMALS.slice(0, 16), n).map((a, i) => ({ ...a, color: colors[i] }));
  const feeds = FEEDS_BY_LEVEL[level - 1] || 4;
  // Every bowl gets food at least once (when there are enough feeds), the rest are random.
  const order = shuffle(colors).slice(0, Math.min(feeds, n));
  while (order.length < feeds) order.push(pick(colors));
  const foods = shuffle(order).map((color) => pick(FOODS.filter((f) => f.color === color)));
  return { animals, foods };
}

function Station({ animal, size, onPress, zoneRef, bounce, shake }) {
  const c = COLORS[animal.color];
  return (
    <Animated.View style={shake.style}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${animal.name}, ${c.name} bowl`}>
        <View ref={zoneRef} collapsable={false} style={[styles.station, { width: size, paddingBottom: size * 0.04 }]}>
          <Animated.View style={{ transform: [{ scale: bounce.scale }] }}>
            <Pic name={animal.id} size={size * 0.72} />
          </Animated.View>
          <View
            style={[
              styles.bowl,
              {
                width: size * 0.86,
                height: size * 0.3,
                borderBottomLeftRadius: size * 0.43,
                borderBottomRightRadius: size * 0.43,
                borderTopLeftRadius: size * 0.08,
                borderTopRightRadius: size * 0.08,
                borderWidth: Math.max(2, size * 0.025),
                backgroundColor: c.main,
                marginTop: -size * 0.06,
              },
            ]}
          >
            <View style={[styles.bowlShine, { width: size * 0.5, height: size * 0.05, borderRadius: size * 0.03, top: size * 0.04 }]} />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function ColorFeedGame({ level, intro, area, s, onRoundDone }) {
  const [round] = useState(() => makeRound(level));
  const [step, setStep] = useState(0);
  const [eating, setEating] = useState(false);
  const zones = useDropZones();
  const dragRef = useRef(null);
  const landedIndex = useRef(null); // the animal the food is flying to
  const busy = useRef(false);
  const later = useTimeouts();
  // One bounce and one shake per animal (at most 4 animals per round).
  const bounces = useBounceList(4);
  const shakes = useShakeList(4);

  const food = round.foods[step];
  const color = food ? COLORS[food.color] : null;

  useEffect(() => {
    if (!food) return;
    const line = `${foodLabel(food)}! Who wants ${food.color}?`;
    Voice.say(step === 0 && intro ? `${intro} ${line}` : line);
  }, [food, step, intro]);

  const feed = useCallback(
    (index) => {
      SoundManager.play('munch');
      SoundManager.buzz();
      bounces[index].run();
      setEating(true);
      const last = step + 1 >= round.foods.length;
      if (last) {
        later(() => {
          SoundManager.play('correct');
          Voice.say(`Yum! ${pick(PRAISE)}`);
        }, 300);
        later(onRoundDone, 1700);
      } else {
        Voice.say('Yum!');
        later(() => {
          setStep((n) => n + 1);
          setEating(false);
          busy.current = false;
        }, 900);
      }
    },
    [step, round, later, onRoundDone, bounces]
  );

  /** Tries to feed animal `index`. Returns the point to snap the food to, or null. */
  const attempt = useCallback(
    (index) => {
      const animal = round.animals[index];
      if (!food || !animal) return null;
      if (animal.color === food.color) {
        busy.current = true;
        return zones.centerOf(index);
      }
      SoundManager.play('wrong');
      shakes[index].run();
      Voice.say(`That bowl is ${animal.color}. Find ${food.color}!`);
      return null;
    },
    [food, round, zones, shakes]
  );

  const onDrop = useCallback(
    (point) => {
      const index = zones.hitTest(point.x, point.y);
      if (index === null) return null;
      const target = attempt(index);
      if (target) landedIndex.current = index;
      return target;
    },
    [zones, attempt]
  );

  const onTapAnimal = useCallback(
    (index) => {
      if (busy.current || eating) return;
      zones.measureAll();
      const target = attempt(index);
      if (target && dragRef.current) {
        landedIndex.current = index;
        dragRef.current.flyTo(target);
      }
    },
    [zones, attempt, eating]
  );

  const onLanded = useCallback(() => {
    if (landedIndex.current !== null) feed(landedIndex.current);
  }, [feed]);

  const n = round.animals.length;
  const stationSize = Math.min(170 * s, (area.width - 40 * s) / n - 16 * s, area.height * 0.5);
  const plate = Math.min(130 * s, area.height * 0.36);

  return (
    <View style={styles.root} onLayout={() => later(zones.measureAll, 50)}>
      <View style={[styles.top, { height: area.height * 0.44 }]}>
        <View style={[styles.plate, { width: plate, height: plate, borderRadius: plate / 2, borderWidth: Math.max(2, 3 * s) }]}>
          {food && !eating ? (
            <DragItem
              key={step}
              ref={dragRef}
              testID="food"
              onPickUp={zones.measureAll}
              onDrop={onDrop}
              onLanded={onLanded}
              onTap={() => Voice.say(`${foodLabel(food)}!`)}
            >
              <Pic name={food.id} size={plate * 0.72} />
            </DragItem>
          ) : null}
        </View>
        {food ? (
          <View style={[styles.label, { backgroundColor: color.main, borderRadius: 14 * s, paddingHorizontal: 14 * s, paddingVertical: 2 * s, marginTop: 6 * s, borderWidth: Math.max(2, 2.5 * s) }]}>
            <Text allowFontScaling={false} style={[styles.labelText, { fontSize: 18 * s }]}>
              {foodLabel(food)}
            </Text>
          </View>
        ) : null}
      </View>
      <View style={[styles.bottom, { gap: 16 * s }]}>
        {round.animals.map((animal, i) => (
          <Station
            key={animal.id}
            animal={animal}
            size={stationSize}
            zoneRef={zones.register(i)}
            bounce={bounces[i]}
            shake={shakes[i]}
            onPress={() => onTapAnimal(i)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  top: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 10,
  },
  plate: {
    backgroundColor: THEME.cream,
    borderColor: THEME.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    borderColor: THEME.ink,
  },
  labelText: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
    textShadowColor: THEME.ink,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
  bottom: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  station: {
    alignItems: 'center',
  },
  bowl: {
    borderColor: THEME.ink,
    alignItems: 'center',
  },
  bowlShine: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
});
