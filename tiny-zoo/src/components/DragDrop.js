import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Animated } from 'react-native';
import SoundManager from '../services/SoundManager';

// Drag and drop for little fingers.
//
// useDropZones() keeps the on-screen rectangle of every drop target (an animal's bowl, a hole in
// the shape board). <DragItem> follows the finger and, when released, asks the game where it
// landed: the game answers with a point to snap to (accepted) or null (it springs back home).
// All coordinates are page coordinates, from measure() and the touch event's pageX/pageY.

export function useDropZones() {
  const zones = useRef(new Map()); // id -> { node, rect }
  const refCallbacks = useRef(new Map());

  /** Ref callback for the view of drop target `id`. The same function is returned every time. */
  const register = useCallback((id) => {
    if (!refCallbacks.current.has(id)) {
      refCallbacks.current.set(id, (node) => {
        if (node) zones.current.set(id, { node, rect: zones.current.get(id)?.rect || null });
        else zones.current.delete(id);
      });
    }
    return refCallbacks.current.get(id);
  }, []);

  /** Re-reads every target's position (they can move when the screen size changes). */
  const measureAll = useCallback(() => {
    zones.current.forEach((zone) => {
      if (!zone.node || typeof zone.node.measure !== 'function') return;
      zone.node.measure((x, y, width, height, pageX, pageY) => {
        if (width > 0 && height > 0) zone.rect = { x: pageX, y: pageY, width, height };
      });
    });
  }, []);

  /**
   * The id of the target under page point (px, py), or null. Targets count as a little bigger
   * than they look (`slack`, a share of their size) so a near miss still lands; when the point is
   * inside several, the one whose center is closest wins.
   */
  const hitTest = useCallback((px, py, slack = 0.2) => {
    let best = null;
    let bestDist = Infinity;
    zones.current.forEach((zone, id) => {
      const r = zone.rect;
      if (!r) return;
      const padX = r.width * slack;
      const padY = r.height * slack;
      if (px < r.x - padX || px > r.x + r.width + padX || py < r.y - padY || py > r.y + r.height + padY) return;
      const dist = Math.hypot(px - (r.x + r.width / 2), py - (r.y + r.height / 2));
      if (dist < bestDist) {
        bestDist = dist;
        best = id;
      }
    });
    return best;
  }, []);

  /** Page coordinates of the center of target `id`, or null if it has not been measured yet. */
  const centerOf = useCallback((id) => {
    const r = zones.current.get(id)?.rect;
    return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null;
  }, []);

  return { register, measureAll, hitTest, centerOf };
}

/** How far the finger moved from `start` (a page point), for a responder event. */
function moveFrom(start, evt) {
  return start ? { dx: evt.nativeEvent.pageX - start.x, dy: evt.nativeEvent.pageY - start.y } : { dx: 0, dy: 0 };
}

/**
 * A draggable piece.
 * - onPickUp(): the finger grabbed it (refresh the drop zones here).
 * - onDrop({ x, y }): released with its center at page point (x, y); return a page point to
 *   snap to, or null to send it back.
 * - onLanded(): the snap animation finished.
 * - onTap(): touched and let go without moving (e.g. say the piece's name).
 * The ref offers flyTo({ x, y }, done) so a tap on a target can move the piece there too.
 */
const DragItem = forwardRef(function DragItem({ children, disabled = false, onPickUp, onDrop, onLanded, onTap, style, testID }, ref) {
  const pan = useState(() => new Animated.ValueXY({ x: 0, y: 0 }))[0];
  const lift = useState(() => new Animated.Value(1))[0];
  const viewRef = useRef(null);
  const home = useRef(null); // page center of the piece at rest
  const touchStart = useRef(null); // page point where the finger went down
  const busy = useRef(false);
  const callbacks = useRef({});

  useEffect(() => {
    callbacks.current = { onPickUp, onDrop, onLanded, onTap, disabled };
  });

  const measureHome = useCallback(() => {
    if (!viewRef.current || typeof viewRef.current.measure !== 'function') return;
    viewRef.current.measure((x, y, width, height, pageX, pageY) => {
      if (width > 0 && height > 0) home.current = { x: pageX + width / 2, y: pageY + height / 2 };
    });
  }, []);

  const springHome = useCallback(() => {
    busy.current = true;
    Animated.parallel([
      Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: true, speed: 14, bounciness: 8 }),
      Animated.spring(lift, { toValue: 1, useNativeDriver: true, speed: 20 }),
    ]).start(() => {
      busy.current = false;
    });
  }, [pan, lift]);

  const flyTo = useCallback(
    (target, done) => {
      if (!home.current || !target) {
        if (done) done();
        return;
      }
      busy.current = true;
      Animated.parallel([
        Animated.timing(pan, {
          toValue: { x: target.x - home.current.x, y: target.y - home.current.y },
          duration: 260,
          useNativeDriver: true,
        }),
        Animated.timing(lift, { toValue: 0.85, duration: 260, useNativeDriver: true }),
      ]).start(() => {
        if (done) done();
        if (callbacks.current.onLanded) callbacks.current.onLanded();
      });
    },
    [pan, lift]
  );

  useImperativeHandle(ref, () => ({ flyTo, measureHome }), [flyTo, measureHome]);

  const canStart = useCallback(() => !callbacks.current.disabled && !busy.current, []);

  const onGrant = useCallback(
    (evt) => {
      touchStart.current = { x: evt.nativeEvent.pageX, y: evt.nativeEvent.pageY };
      measureHome();
      if (callbacks.current.onPickUp) callbacks.current.onPickUp();
      SoundManager.play('tap');
      Animated.spring(lift, { toValue: 1.18, useNativeDriver: true, speed: 30 }).start();
    },
    [measureHome, lift]
  );

  const onMove = useCallback(
    (evt) => {
      const { dx, dy } = moveFrom(touchStart.current, evt);
      pan.setValue({ x: dx, y: dy });
    },
    [pan]
  );

  const onRelease = useCallback(
    (evt) => {
      const { dx, dy } = moveFrom(touchStart.current, evt);
      const start = home.current;
      const moved = Math.hypot(dx, dy) > 12;
      if (!moved && callbacks.current.onTap) callbacks.current.onTap();
      const target = start && moved && callbacks.current.onDrop ? callbacks.current.onDrop({ x: start.x + dx, y: start.y + dy }) : null;
      if (!target) {
        springHome();
        return;
      }
      busy.current = true;
      Animated.parallel([
        Animated.spring(pan, {
          toValue: { x: target.x - start.x, y: target.y - start.y },
          useNativeDriver: true,
          speed: 24,
          bounciness: 4,
        }),
        Animated.timing(lift, { toValue: 0.85, duration: 180, useNativeDriver: true }),
      ]).start(() => {
        if (callbacks.current.onLanded) callbacks.current.onLanded();
      });
    },
    [pan, lift, springHome]
  );

  return (
    <Animated.View
      ref={viewRef}
      testID={testID}
      onLayout={measureHome}
      onStartShouldSetResponder={canStart}
      onMoveShouldSetResponder={canStart}
      onResponderTerminationRequest={() => false}
      onResponderGrant={onGrant}
      onResponderMove={onMove}
      onResponderRelease={onRelease}
      onResponderTerminate={springHome}
      style={[style, { zIndex: 20, elevation: 20, transform: [...pan.getTranslateTransform(), { scale: lift }] }]}
    >
      {children}
    </Animated.View>
  );
});

export default DragItem;
