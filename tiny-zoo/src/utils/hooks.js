import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated } from 'react-native';

/** setTimeout that is cleared automatically when the component unmounts. */
export function useTimeouts() {
  const ids = useRef([]);
  useEffect(() => {
    const list = ids.current;
    return () => list.forEach(clearTimeout);
  }, []);
  return useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    ids.current.push(id);
    return id;
  }, []);
}

function makeShake(value, distance) {
  return {
    style: { transform: [{ translateX: value }] },
    run: () => {
      value.setValue(0);
      Animated.sequence(
        [1, -1, 0.7, -0.7, 0.3, 0].map((k) => Animated.timing(value, { toValue: k * distance, duration: 60, useNativeDriver: true }))
      ).start();
    },
  };
}

function makeBounce(value) {
  return {
    scale: value,
    run: () => {
      value.setValue(1);
      Animated.sequence([
        Animated.timing(value, { toValue: 1.25, duration: 140, useNativeDriver: true }),
        Animated.spring(value, { toValue: 1, useNativeDriver: true, speed: 12, bounciness: 14 }),
      ]).start();
    },
  };
}

/** A side-to-side wobble ("no, try again"). Use `style` on an Animated.View and call `run()`. */
export function useShake(distance = 10) {
  const value = useState(() => new Animated.Value(0))[0];
  return useMemo(() => makeShake(value, distance), [value, distance]);
}

/** A happy bounce ("yes!"). Use `scale` in a transform and call `run()`. */
export function useBounce() {
  const value = useState(() => new Animated.Value(1))[0];
  return useMemo(() => makeBounce(value), [value]);
}

/** `count` independent wobbles (one per card or button), as one stable list. */
export function useShakeList(count, distance = 10) {
  const values = useState(() => Array.from({ length: count }, () => new Animated.Value(0)))[0];
  return useMemo(() => values.map((v) => makeShake(v, distance)), [values, distance]);
}

/** `count` independent bounces, as one stable list. */
export function useBounceList(count) {
  const values = useState(() => Array.from({ length: count }, () => new Animated.Value(1)))[0];
  return useMemo(() => values.map((v) => makeBounce(v)), [values]);
}

/** Grows in from nothing when the component mounts (staggered by `delay`). */
export function useAppear(delay = 0) {
  const value = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.spring(value, { toValue: 1, useNativeDriver: true, speed: 10, bounciness: 12 }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [value, delay]);
  return value;
}
