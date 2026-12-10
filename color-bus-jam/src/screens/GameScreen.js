import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Background from '../components/Background';
import BusStation from '../components/BusStation';
import GameHeader from '../components/GameHeader';
import Grid from '../components/Grid';
import HoldingDock from '../components/HoldingDock';
import PassengerFigure from '../components/PassengerFigure';
import PowerUpBar from '../components/PowerUpBar';
import PowerUpModal, { POWER_COST } from '../components/PowerUpModal';
import { LoseModal, WinModal } from '../components/ResultModal';
import TipModal, { tipForLevel } from '../components/TipModal';
import Toast from '../components/Toast';
import { cityForLevel } from '../constants/cities';
import {
  ACTIVE_BUS_SLOTS,
  ANIM,
  COINS_BASE_REWARD,
  COINS_PER_STAR,
  DAILY_CHALLENGE_REWARD,
  HARD_REWARD_MULTIPLIER,
  LEVELS_PER_CITY,
  MAX_DOCK_SIZE,
  MONETIZATION_ENABLED,
} from '../constants/gameConfig';
import { THEME } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { addDockSlot, countDockUsed, createGameState, revive, shuffleGridColors, tapCell } from '../game/engine';
import { isHardLevel } from '../game/levels';
import { computeAccessible } from '../game/pathfinding';
import AdManager from '../services/AdManager';
import SoundManager from '../services/SoundManager';
import {
  cellCenter,
  computeGameLayout,
  dockCenter,
  DOCK_FIGURE_RATIO,
  exitPoint,
  geoFor,
  GRID_FIGURE_RATIO,
  seatCenter,
} from '../utils/layout';

const starsForHelpUsed = (used) => (used === 0 ? 3 : used === 1 ? 2 : 1);

const runAnimation = (animation) => new Promise((resolve) => animation.start(() => resolve()));

/** Passengers still waiting (in the lot or the dock): shown on the "so close" screen. */
function passengersLeft(state) {
  let n = countDockUsed(state);
  state.grid.forEach((row) =>
    row.forEach((cell) => {
      if (cell && cell.type === 'p') n += 1;
    })
  );
  return n;
}

/**
 * mode 'level': a normal level. mode 'daily': today's Daily Challenge (`dateKey`), which does not
 * change level progress and pays its reward once per day.
 */
export default function GameScreen({ level, mode = 'level', dateKey, onHome, onRetry, onLeaveAfterWin }) {
  const {
    progress,
    settings,
    updateSettings,
    completeLevel,
    completeDailyChallenge,
    addCoins,
    spendCoins,
    consumeFreePowerUp,
    markTipSeen,
  } = useApp();
  const insets = useSafeAreaInsets();
  const daily = mode === 'daily';
  const hard = !daily && isHardLevel(level);

  const initialState = useMemo(() => createGameState(level), [level]);
  const gameRef = useRef(initialState); // authoritative game state
  const [view, setView] = useState(initialState); // what is currently drawn (lags behind during animations)
  const [hiddenIds, setHiddenIds] = useState(() => new Set()); // passengers still flying to their spot
  const [sprites, setSprites] = useState([]); // flying passengers
  const [box, setBox] = useState(null);
  const [busy, setBusy] = useState(true);
  const busyRef = useRef(true);
  const [modal, setModal] = useState(() => {
    const tip = daily ? null : tipForLevel(level, progress.tipsSeen);
    return tip ? { type: 'tip', id: tip } : null;
  });
  const modalRef = useRef(modal);
  const [toast, setToast] = useState(null);
  const [shakeCell, setShakeCell] = useState(null);
  const [reviveUsed, setReviveUsed] = useState(false);
  const helpRef = useRef({ used: 0, reviveUsed: false });
  const leavingRef = useRef(false);
  const mountedRef = useRef(true);
  const timersRef = useRef([]);
  const spriteKeyRef = useRef(0);
  const introDoneRef = useRef(false);

  const shakeX = useState(() => new Animated.Value(0))[0];
  const flash = useState(() => new Animated.Value(1))[0];
  const bob = useState(() => new Animated.Value(0))[0]; // shared idle bounce for passengers who can move
  const pulse = useState(() => new Animated.Value(0))[0]; // locked dock slot "open me" pulse
  const busX = useState(() => Array.from({ length: ACTIVE_BUS_SLOTS }, () => new Animated.Value(-4000)))[0];

  const L = useMemo(() => (box ? computeGameLayout(box.w, box.h, view.rows, view.cols) : null), [box, view.rows, view.cols]);
  const layoutRef = useRef(L);
  useLayoutEffect(() => {
    layoutRef.current = L;
  }, [L]);

  const accessible = useMemo(() => computeAccessible(view.grid), [view.grid]);

  useEffect(() => {
    mountedRef.current = true;
    const timers = timersRef.current;
    return () => {
      mountedRef.current = false;
      timers.forEach(clearTimeout);
    };
  }, []);

  // ------------------------------------------------------------ helpers

  const setBusyState = (value) => {
    busyRef.current = value;
    setBusy(value);
  };

  const openModal = (value) => {
    modalRef.current = value;
    setModal(value);
  };

  const later = (fn, ms) => {
    const id = setTimeout(() => {
      if (mountedRef.current) fn();
    }, ms);
    timersRef.current.push(id);
  };

  const wait = (ms) => new Promise((resolve) => later(resolve, ms));

  const showToast = (text) => setToast({ key: Date.now(), text });

  const shake = (r, c) => {
    const amp = 6 * (layoutRef.current ? layoutRef.current.s : 1);
    setShakeCell({ r, c });
    shakeX.stopAnimation();
    shakeX.setValue(0);
    const step = ANIM.shake / 4;
    Animated.sequence([
      Animated.timing(shakeX, { toValue: amp, duration: step, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: -amp, duration: step, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: amp / 2, duration: step, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 0, duration: step, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished && mountedRef.current) setShakeCell(null);
    });
  };

  const flashGrid = () => {
    flash.setValue(1);
    Animated.sequence([
      Animated.timing(flash, { toValue: 0.25, duration: 140, useNativeDriver: true }),
      Animated.timing(flash, { toValue: 1, duration: 260, useNativeDriver: true }),
    ]).start();
  };

  useEffect(() => {
    const loops = [
      Animated.loop(
        Animated.sequence([
          Animated.timing(bob, { toValue: 1, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(bob, { toValue: 0, duration: 420, easing: Easing.in(Easing.quad), useNativeDriver: true }),
          Animated.delay(500),
        ])
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0, duration: 500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ])
      ),
    ];
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [bob, pulse]);

  // ------------------------------------------------------------ intro: first buses drive in

  useEffect(() => {
    if (!L || introDoneRef.current) return;
    introDoneRef.current = true;
    const off = L.contentW + 20;
    busX.forEach((v) => v.setValue(-off));
    Animated.stagger(
      140,
      busX.map((v) =>
        Animated.timing(v, {
          toValue: 0,
          duration: ANIM.busArrive + 120,
          easing: Easing.out(Easing.back(1.1)),
          useNativeDriver: true,
        })
      )
    ).start(() => {
      if (mountedRef.current) setBusyState(false);
    });
  }, [L, busX]);

  // ------------------------------------------------------------ animations

  /** Flies one passenger along its path; resolves with the sprite key (removed by the caller). */
  const fly = (move) => {
    const layout = layoutRef.current;
    const { passenger, from, to } = move;
    let points;
    let size;
    if (from.kind === 'grid') {
      points = from.path.map((p) => cellCenter(layout, p.r, p.c));
      points.push(exitPoint(layout, from.path[from.path.length - 1].c));
      size = layout.grid.cell * GRID_FIGURE_RATIO;
    } else {
      points = [dockCenter(layout, from.index)];
      size = layout.dock.slot * DOCK_FIGURE_RATIO;
    }
    const target = to.kind === 'bus' ? seatCenter(layout, to.slot, to.seat, to.capacity) : dockCenter(layout, to.index);
    const targetSize = to.kind === 'bus' ? geoFor(layout, to.capacity).seatFig : layout.dock.slot * DOCK_FIGURE_RATIO;

    const half = size / 2;
    const pos = new Animated.ValueXY({ x: points[0].x - half, y: points[0].y - half });
    const scale = new Animated.Value(1);
    spriteKeyRef.current += 1;
    const key = spriteKeyRef.current;
    setSprites((prev) => [...prev, { key, color: passenger.color, size, pos, scale }]);

    const legs = points.length - 1;
    const stepMs = legs > 0 ? Math.min(ANIM.pathStepMax, ANIM.pathTotalMax / legs) : 0;
    const sequence = [];
    for (let i = 1; i < points.length; i += 1) {
      sequence.push(
        Animated.timing(pos, {
          toValue: { x: points[i].x - half, y: points[i].y - half },
          duration: stepMs,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
    }
    sequence.push(
      Animated.parallel([
        Animated.timing(pos, {
          toValue: { x: target.x - half, y: target.y - half },
          duration: ANIM.flyToTarget,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: targetSize / size,
          duration: ANIM.flyToTarget,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ])
    );
    return runAnimation(Animated.sequence(sequence)).then(() => key);
  };

  const runSteps = async (steps) => {
    for (let i = 0; i < steps.length; i += 1) {
      const step = steps[i];
      if (!mountedRef.current) return;
      const off = layoutRef.current.contentW + 20;

      if (step.type === 'crack') {
        setView(step.state);
        shake(step.r, step.c);
        SoundManager.play('crack');
        SoundManager.vibrate(step.left === 0 ? 'medium' : 'light');
        if (step.left === 0) showToast('Ice broken! Tap again to go');
        await wait(140);
      } else if (step.type === 'moves') {
        const ids = step.moves.map((m) => m.passenger.id);
        setHiddenIds((prev) => {
          const next = new Set(prev);
          ids.forEach((id) => next.add(id));
          return next;
        });
        setView(step.state);
        const keys = await Promise.all(step.moves.map(fly));
        if (!mountedRef.current) return;
        // Remove sprites and reveal the landed passengers in the same render: no flicker.
        setSprites((prev) => prev.filter((sp) => !keys.includes(sp.key)));
        setHiddenIds((prev) => {
          const next = new Set(prev);
          ids.forEach((id) => next.delete(id));
          return next;
        });
        SoundManager.play(step.moves.some((m) => m.to.kind === 'bus') ? 'board' : 'dock');
        if (step.unlocked) {
          SoundManager.play('unlock');
          SoundManager.vibrate('success');
          showToast('🔓 Unlocked! Everyone can move now');
          flashGrid();
        }
      } else if (step.type === 'depart') {
        SoundManager.play('depart');
        SoundManager.vibrate('medium');
        await Promise.all(
          step.slots.map((slot) =>
            runAnimation(
              Animated.timing(busX[slot], {
                toValue: off,
                duration: ANIM.busDepart,
                easing: Easing.in(Easing.cubic),
                useNativeDriver: true,
              })
            )
          )
        );
        if (!mountedRef.current) return;
        setView(step.state);
      } else if (step.type === 'arrive') {
        step.slots.forEach((slot) => busX[slot].setValue(-off));
        setView(step.state);
        await Promise.all(
          step.slots.map((slot) =>
            runAnimation(
              Animated.timing(busX[slot], {
                toValue: 0,
                duration: ANIM.busArrive,
                easing: Easing.out(Easing.back(1.1)),
                useNativeDriver: true,
              })
            )
          )
        );
      }
    }
  };

  // ------------------------------------------------------------ outcome

  const handleOutcome = (state) => {
    if (state.status === 'won') {
      const stars = starsForHelpUsed(helpRef.current.used);
      let coins;
      let message;
      let newCity = null;
      if (daily) {
        coins = completeDailyChallenge(dateKey, DAILY_CHALLENGE_REWARD + stars * COINS_PER_STAR);
        message = coins > 0 ? 'Daily Challenge complete! Come back tomorrow for a new one.' : 'You already won today. New challenge tomorrow!';
      } else {
        coins = (COINS_BASE_REWARD + stars * COINS_PER_STAR) * (hard ? HARD_REWARD_MULTIPLIER : 1);
        const firstClear = level >= progress.highestUnlocked;
        completeLevel(level, stars, coins);
        message = `Level ${level} complete. Great job!`;
        if (firstClear && level % LEVELS_PER_CITY === 0) newCity = cityForLevel(level + 1);
      }
      SoundManager.play('win');
      SoundManager.vibrate('success');
      later(() => openModal({ type: 'won', stars, coins, message, newCity, hardBonus: hard, doubled: false }), 350);
    } else if (state.status === 'lost') {
      SoundManager.play('lose');
      SoundManager.vibrate('error');
      later(() => openModal({ type: 'lost' }), 300);
    }
  };

  // ------------------------------------------------------------ input

  const onCellPress = (r, c) => {
    if (busyRef.current || modalRef.current || !layoutRef.current) return;
    const result = tapCell(gameRef.current, r, c);
    if (!result.ok) {
      if (result.reason === 'blocked' || result.reason === 'dockFull' || result.reason === 'locked') {
        shake(r, c);
        SoundManager.play('blocked');
        SoundManager.vibrate('light');
        if (result.reason === 'dockFull') showToast('Holding Dock is full! Tap 🔒 to open a slot');
        if (result.reason === 'locked') showToast('🔒 Locked! Send out the 🔑 passenger first');
      }
      return;
    }
    SoundManager.play('tap');
    SoundManager.vibrate('light');
    gameRef.current = result.state;
    setBusyState(true);
    runSteps(result.steps)
      .catch(() => {})
      .then(() => {
        if (!mountedRef.current) return;
        setSprites([]);
        setHiddenIds(new Set());
        setView(result.state);
        setBusyState(false);
        handleOutcome(result.state);
      });
  };
  // Stable callback for the memoized grid cells that always runs the latest handler.
  const onCellPressLatest = useRef(onCellPress);
  useLayoutEffect(() => {
    onCellPressLatest.current = onCellPress;
  });
  const handleCellPress = useCallback((r, c) => onCellPressLatest.current(r, c), []);

  // ------------------------------------------------------------ power-ups ('shuffle' | 'slot')

  const requestPowerUp = (power) => {
    if (busyRef.current || modalRef.current || gameRef.current.status !== 'playing') return;
    if (power === 'slot' && gameRef.current.dockSize >= MAX_DOCK_SIZE) {
      showToast('All dock slots are already open');
      return;
    }
    openModal({ type: 'powerup', power });
  };

  const applyPowerUp = (power) => {
    helpRef.current.used += 1;
    let next;
    if (power === 'shuffle') {
      next = shuffleGridColors(gameRef.current);
      flashGrid();
      showToast('Colors shuffled!');
    } else {
      next = addDockSlot(gameRef.current);
      showToast('🔓 New dock slot opened!');
    }
    SoundManager.play('powerup');
    SoundManager.vibrate('medium');
    gameRef.current = next;
    setView(next);
    handleOutcome(next);
  };

  const buyPowerUpWithCoins = (power) => {
    if (!spendCoins(POWER_COST[power])) {
      showToast('Not enough coins');
      return;
    }
    openModal(null);
    applyPowerUp(power);
  };

  const applyFreePowerUp = (power) => {
    if (!consumeFreePowerUp(power)) return;
    openModal(null);
    applyPowerUp(power);
  };

  const earnPowerUpWithAd = async (power) => {
    openModal(null);
    setBusyState(true);
    const rewarded = await AdManager.showRewarded(power === 'shuffle' ? 'powerup_shuffle' : 'powerup_slot');
    if (!mountedRef.current) return;
    setBusyState(false);
    if (rewarded) applyPowerUp(power);
    else showToast('Ad not finished: no reward');
  };

  const handleRevive = async () => {
    if (helpRef.current.reviveUsed) return;
    openModal(null);
    setBusyState(true);
    const rewarded = await AdManager.showRewarded('revive');
    if (!mountedRef.current) return;
    setBusyState(false);
    if (!rewarded) {
      openModal({ type: 'lost' });
      showToast('Ad not finished: no revive');
      return;
    }
    helpRef.current.reviveUsed = true;
    setReviveUsed(true);
    helpRef.current.used += 1;
    const next = revive(gameRef.current);
    gameRef.current = next;
    setView(next);
    flashGrid();
    SoundManager.play('powerup');
    showToast('Revived! New slot & shuffle');
    handleOutcome(next);
  };

  // Win screen: watch a rewarded ad to double the coins just earned.
  const doubleCoins = async () => {
    const current = modalRef.current;
    if (!current || current.type !== 'won' || current.doubled || current.coins <= 0) return;
    setBusyState(true);
    const rewarded = await AdManager.showRewarded('double_coins');
    if (!mountedRef.current) return;
    setBusyState(false);
    if (!rewarded) {
      showToast('Ad not finished: no bonus');
      return;
    }
    addCoins(current.coins);
    SoundManager.play('coin');
    SoundManager.vibrate('success');
    openModal({ ...current, coins: current.coins * 2, doubled: true });
  };

  const closeTip = () => {
    const current = modalRef.current;
    if (current && current.type === 'tip') markTipSeen(current.id);
    openModal(null);
  };

  const leaveAfterWin = (destination) => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    openModal(null);
    onLeaveAfterWin(destination);
  };

  // ------------------------------------------------------------ render

  const onLayout = (e) => {
    const { width, height } = e.nativeEvent.layout;
    setBox((prev) => (prev && prev.w === width && prev.h === height ? prev : { w: width, h: height }));
  };

  const modalWidth = L ? Math.min(L.contentW * 0.88, 460 * L.s) : 300;
  const slotsFull = view.dockSize >= MAX_DOCK_SIZE;

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top, paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      <Background sun={false} />
      <View style={styles.fill} onLayout={onLayout}>
        {L ? (
          <View style={{ position: 'absolute', left: L.offsetX, top: 0, width: L.contentW, height: L.h, overflow: 'hidden' }}>
            <GameHeader
              L={L}
              title={daily ? 'DAILY ⭐' : `LEVEL ${level}`}
              hard={hard}
              busesDone={view.busesDone}
              busesTotal={view.busesTotal}
              coins={progress.coins}
              soundOn={settings.sound}
              onHome={onHome}
              onToggleSound={() => updateSettings({ sound: !settings.sound })}
            />
            <BusStation L={L} buses={view.buses} queue={view.queue} busX={busX} hiddenIds={hiddenIds} skin={progress.shop.skin} />
            <HoldingDock L={L} dock={view.dock} hiddenIds={hiddenIds} pulse={pulse} onLockedPress={() => requestPowerUp('slot')} />
            <Grid
              L={L}
              grid={view.grid}
              accessible={accessible}
              onCellPress={handleCellPress}
              shakeX={shakeX}
              shakeCell={shakeCell}
              flash={flash}
              bob={bob}
            />
            <PowerUpBar
              L={L}
              disabled={busy || !!modal || view.status !== 'playing'}
              slotsFull={slotsFull}
              freeShuffle={progress.inventory.shuffle}
              freeSlot={progress.inventory.slot}
              onShuffle={() => requestPowerUp('shuffle')}
              onSlot={() => requestPowerUp('slot')}
            />
            {sprites.map((sp) => (
              <Animated.View
                key={sp.key}
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: sp.size,
                  height: sp.size,
                  transform: [...sp.pos.getTranslateTransform(), { scale: sp.scale }],
                }}
              >
                <PassengerFigure color={sp.color} size={sp.size} />
              </Animated.View>
            ))}
            <Toast toast={toast} top={L.grid.y + 8 * L.s} s={L.s} />
          </View>
        ) : null}

        {L && modal && modal.type === 'tip' ? <TipModal id={modal.id} s={L.s} width={modalWidth} onClose={closeTip} /> : null}
        {L && modal && modal.type === 'powerup' ? (
          <PowerUpModal
            power={modal.power}
            coins={progress.coins}
            free={progress.inventory[modal.power]}
            s={L.s}
            width={modalWidth}
            onWatchAd={() => earnPowerUpWithAd(modal.power)}
            onUseCoins={() => buyPowerUpWithCoins(modal.power)}
            onUseFree={() => applyFreePowerUp(modal.power)}
            onCancel={() => openModal(null)}
          />
        ) : null}
        {L && modal && modal.type === 'won' ? (
          <WinModal
            message={modal.message}
            stars={modal.stars}
            coins={modal.coins}
            hardBonus={modal.hardBonus}
            newCity={modal.newCity}
            canDouble={MONETIZATION_ENABLED && modal.coins > 0}
            doubled={modal.doubled}
            s={L.s}
            width={modalWidth}
            onDouble={doubleCoins}
            onNext={daily ? null : () => leaveAfterWin('next')}
            onHome={() => leaveAfterWin('home')}
          />
        ) : null}
        {L && modal && modal.type === 'lost' ? (
          <LoseModal
            remaining={passengersLeft(view)}
            progress={view.busesTotal ? view.busesDone / view.busesTotal : 0}
            canRevive={MONETIZATION_ENABLED && !reviveUsed}
            s={L.s}
            width={modalWidth}
            onRevive={handleRevive}
            onRetry={onRetry}
            onHome={onHome}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: THEME.skyTop,
  },
  fill: {
    flex: 1,
  },
});
