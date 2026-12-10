import React, { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Background from '../components/Background';
import Bus from '../components/Bus';
import GameButton from '../components/GameButton';
import { RoundButton } from '../components/GameHeader';
import PassengerFigure from '../components/PassengerFigure';
import DailyRewardModal from '../components/DailyRewardModal';
import SettingsModal from '../components/SettingsModal';
import { cityForLevel } from '../constants/cities';
import { DAILY_CHALLENGE_REWARD, LEVELS_PER_CITY, MONETIZATION_ENABLED } from '../constants/gameConfig';
import { COLOR_ORDER, FONT, getColor, THEME } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { isHardLevel } from '../game/levels';
import AdManager from '../services/AdManager';
import SoundManager from '../services/SoundManager';
import { dailyRewardStatus, dateKey } from '../utils/dates';
import { busGeometry, uiScale } from '../utils/layout';

const DEMO_BUS = {
  id: 'demo',
  color: 'yellow',
  passengers: [
    { id: 'd1', color: 'yellow' },
    { id: 'd2', color: 'yellow' },
    { id: 'd3', color: 'yellow' },
  ],
};
const EMPTY_SET = new Set();
const TITLE_COLORS = ['red', 'blue', 'green', 'yellow', 'purple'];
// The daily reward pops up by itself once per calendar day (not every time Home is shown).
let autoDailyShownOn = null;

function TopIconButton({ label, onPress, size, color, shade, accessibilityLabel, dot }) {
  return (
    <View>
      <RoundButton label={label} onPress={onPress} size={size} color={color} shade={shade} accessibilityLabel={accessibilityLabel} />
      {dot ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: -2,
            right: -2,
            width: size * 0.32,
            height: size * 0.32,
            borderRadius: size * 0.16,
            backgroundColor: THEME.danger,
            borderWidth: 2,
            borderColor: '#FFFFFF',
          }}
        />
      ) : null}
    </View>
  );
}

function Tree({ size }) {
  const out = Math.max(2, size * 0.05);
  return (
    <View style={{ width: size, height: size * 1.25, alignItems: 'center' }} pointerEvents="none">
      <View style={{ position: 'absolute', bottom: 0, width: size * 0.2, height: size * 0.45, backgroundColor: '#A0642D', borderWidth: out, borderColor: THEME.ink, borderRadius: size * 0.05 }} />
      <View style={{ position: 'absolute', top: 0, width: size, height: size, borderRadius: size / 2, backgroundColor: THEME.grassDark, borderWidth: out, borderColor: THEME.ink }}>
        <View style={{ position: 'absolute', left: size * 0.18, top: size * 0.14, width: size * 0.3, height: size * 0.2, borderRadius: size * 0.1, backgroundColor: 'rgba(255,255,255,0.3)' }} />
      </View>
    </View>
  );
}

function BouncyLetter({ ch, color, size, index, wave }) {
  const pal = getColor(color);
  const translateY = wave.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, index % 2 ? -size * 0.08 : size * 0.04, 0, index % 2 ? size * 0.04 : -size * 0.08, 0],
  });
  return (
    <Animated.Text allowFontScaling={false}
      style={{
        fontSize: size,
        lineHeight: size * 1.15,
        fontFamily: FONT.bold,
        color: pal.main,
        textShadowColor: THEME.ink,
        textShadowOffset: { width: 0, height: size * 0.09 },
        textShadowRadius: 0,
        marginHorizontal: size * 0.01,
        transform: [{ translateY }, { rotate: index % 2 ? '4deg' : '-4deg' }],
      }}
    >
      {ch}
    </Animated.Text>
  );
}

export default function HomeScreen({ onPlay, onLevels, onShop, onDaily }) {
  const { progress, settings, updateSettings, resetProgress, claimDailyReward } = useApp();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Home stacks a tall column (title, street, buttons, city card): about 745 units at scale 1.
  // Shrink on screens that are short for their width (tablets) so nothing overlaps or gets cut off.
  const s = Math.min(uiScale(width, height), (height - insets.top - insets.bottom) / 745);
  const [showSettings, setShowSettings] = useState(false);
  const today = dateKey();
  const daily = dailyRewardStatus(progress.daily, today);
  const [showDaily, setShowDaily] = useState(() => {
    if (!daily.canClaim || autoDailyShownOn === today) return false;
    autoDailyShownOn = today;
    return true;
  });
  const [claimBusy, setClaimBusy] = useState(false);
  const challengeDone = progress.challenge.lastDone === today;

  const busW = Math.round(180 * s);
  const busH = Math.round(busW * 0.44);
  const geo = useMemo(() => busGeometry(busW, busH), [busW, busH]);
  const drive = useState(() => new Animated.Value(0))[0];
  const wave = useState(() => new Animated.Value(0))[0];
  const pulse = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    const loops = [
      Animated.loop(Animated.timing(drive, { toValue: 1, duration: 6000, easing: Easing.linear, useNativeDriver: true })),
      Animated.loop(Animated.timing(wave, { toValue: 1, duration: 2200, easing: Easing.linear, useNativeDriver: true })),
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ])
      ),
    ];
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [drive, wave, pulse]);

  const claim = async (double) => {
    if (claimBusy) return;
    setClaimBusy(true);
    let multiplier = 1;
    if (double) {
      const earned = await AdManager.showRewarded('daily_double');
      if (!earned) {
        setClaimBusy(false);
        return;
      }
      multiplier = 2;
    }
    if (claimDailyReward(multiplier)) {
      SoundManager.play('coin');
      SoundManager.vibrate('success');
    }
    setClaimBusy(false);
  };

  const level = progress.currentLevel;
  const hard = isHardLevel(level);
  const levelLabel = hard ? `Level ${level} · 🔥 HARD` : `Level ${level}`;
  const contentW = Math.min(width, height * 0.72, 860);
  const buttonW = Math.min(contentW * 0.8, 380 * s);
  // Levels never end: they are grouped into cities (chapters) of LEVELS_PER_CITY levels.
  const cleared = progress.highestUnlocked - 1;
  const city = cityForLevel(progress.highestUnlocked);
  const cityDone = Math.min(LEVELS_PER_CITY, Math.max(0, cleared - (city.firstLevel - 1)));
  const cityFill = cityDone / LEVELS_PER_CITY;
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  const crowdFig = Math.round(34 * s);
  const outline = Math.max(2, 3 * s);
  const roadH = busH + 20 * s;
  const bob = wave.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -6 * s, 0] });

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Background hills={false} />

      <View style={[styles.topBar, { paddingHorizontal: 16 * s, height: 64 * s }]}>
        {MONETIZATION_ENABLED ? (
        <Pressable
          onPress={() => {
            SoundManager.play('click');
            onShop();
          }}
          accessibilityRole="button"
          accessibilityLabel={`${progress.coins} coins. Get more coins`}
          style={({ pressed }) => [styles.coins, { paddingLeft: 12 * s, paddingRight: 4 * s, height: 40 * s, borderRadius: 20 * s, borderWidth: outline, transform: [{ scale: pressed ? 0.95 : 1 }] }]}
        >
          <Text allowFontScaling={false} style={{ fontSize: 18 * s }}>🪙</Text>
          <Text allowFontScaling={false} style={[styles.coinText, { fontSize: 19 * s, marginLeft: 6 * s, marginRight: 8 * s }]}>{progress.coins}</Text>
          <View style={[styles.plus, { width: 30 * s, height: 30 * s, borderRadius: 15 * s, borderWidth: Math.max(1.5, 2 * s) }]}>
            <Text allowFontScaling={false} style={[styles.plusText, { fontSize: 20 * s, lineHeight: 24 * s }]}>+</Text>
          </View>
        </Pressable>
        ) : (
          // No coin packs in this version: the wallet only shows the balance.
          <View
            accessibilityLabel={`${progress.coins} coins`}
            style={[styles.coins, { paddingHorizontal: 12 * s, height: 40 * s, borderRadius: 20 * s, borderWidth: outline }]}
          >
            <Text allowFontScaling={false} style={{ fontSize: 18 * s }}>🪙</Text>
            <Text allowFontScaling={false} style={[styles.coinText, { fontSize: 19 * s, marginLeft: 6 * s }]}>{progress.coins}</Text>
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 10 * s }}>
          <TopIconButton label="🎁" onPress={() => setShowDaily(true)} size={46 * s} color={THEME.orange} shade={THEME.orangeDark} accessibilityLabel="Daily reward" dot={daily.canClaim} />
          <TopIconButton label="🛒" onPress={onShop} size={46 * s} color={THEME.pink} shade={THEME.pinkDark} accessibilityLabel="Shop" />
          <TopIconButton label="⚙️" onPress={() => setShowSettings(true)} size={46 * s} color={THEME.purple} shade={THEME.purpleDark} accessibilityLabel="Settings" />
        </View>
      </View>

      <View style={styles.center}>
        <View style={{ alignItems: 'center' }}>
          <View style={styles.titleRow}>
            {'COLOR'.split('').map((ch, i) => (
              <BouncyLetter key={i} ch={ch} color={TITLE_COLORS[i]} size={46 * s} index={i} wave={wave} />
            ))}
          </View>
          <View style={[styles.titleRow, { marginTop: -6 * s }]}>
            <Text allowFontScaling={false} style={[styles.titleWhite, { fontSize: 50 * s, lineHeight: 58 * s, textShadowOffset: { width: 0, height: 4.5 * s } }]}>BUS </Text>
            <Text allowFontScaling={false} style={[styles.titleJam, { fontSize: 64 * s, lineHeight: 72 * s, textShadowOffset: { width: 0, height: 6 * s } }]}>JAM</Text>
          </View>
          <View style={[styles.subtitleWrap, { borderRadius: 14 * s, borderWidth: outline, marginTop: 4 * s, transform: [{ rotate: '-3deg' }] }]}>
            <LinearGradient colors={['#FF8FC7', THEME.pink]} style={{ paddingHorizontal: 16 * s, paddingVertical: 4 * s, borderRadius: 11 * s }}>
              <Text allowFontScaling={false} style={[styles.subtitle, { fontSize: 16 * s }]} numberOfLines={1}>
                TRAFFIC ESCAPE!
              </Text>
            </LinearGradient>
          </View>
        </View>

        {/* street scene */}
        <View style={{ width: '100%', marginTop: 18 * s }}>
          <View style={[styles.grassTop, { height: crowdFig + 34 * s, borderTopWidth: outline }]}>
            <View style={[styles.skyline, { top: 2 * s }]} pointerEvents="none">
              {city.skyline.map((e, i) => (
                <Text key={i} allowFontScaling={false} style={{ fontSize: 15 * s, lineHeight: 19 * s, opacity: 0.85, marginHorizontal: 2 * s }}>
                  {e}
                </Text>
              ))}
            </View>
            <View style={[styles.treeLeft, { left: 8 * s, bottom: 4 * s }]}>
              <Tree size={44 * s} />
            </View>
            <View style={[styles.treeLeft, { right: 10 * s, bottom: 4 * s }]}>
              <Tree size={52 * s} />
            </View>
            <View style={[styles.crowd, { bottom: 4 * s }]}>
              <View style={{ alignItems: 'center', marginRight: 6 * s }}>
                <View style={[styles.stopBoard, { width: 28 * s, height: 28 * s, borderRadius: 14 * s, borderWidth: outline * 0.8 }]}>
                  <Text allowFontScaling={false} style={{ fontSize: 14 * s }}>🚌</Text>
                </View>
                <View style={{ width: 4 * s, height: crowdFig * 0.75, backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: THEME.ink }} />
              </View>
              {COLOR_ORDER.slice(0, 5).map((color, i) => (
                <Animated.View key={color} style={{ marginHorizontal: 1 * s, transform: [{ translateY: i % 2 ? bob : 0 }] }}>
                  <PassengerFigure color={color} size={crowdFig} />
                </Animated.View>
              ))}
            </View>
          </View>
          <View style={[styles.road, { height: roadH, borderTopWidth: outline, borderBottomWidth: outline }]}>
            <View style={[styles.dashRow, { top: roadH * 0.58 }]}>
              {Array.from({ length: Math.ceil(width / (40 * s)) + 1 }, (_, i) => (
                <View key={i} style={{ width: 20 * s, height: 4 * s, marginRight: 20 * s, borderRadius: 2 * s, backgroundColor: '#FFFFFF' }} />
              ))}
            </View>
            <Animated.View
              style={{
                position: 'absolute',
                top: 6 * s,
                transform: [{ translateX: drive.interpolate({ inputRange: [0, 1], outputRange: [-busW - 20, width + 20] }) }],
              }}
            >
              <Bus bus={DEMO_BUS} geo={geo} hiddenIds={EMPTY_SET} skin={progress.shop.skin} />
            </Animated.View>
          </View>
          <View style={[styles.grassBottom, { height: 14 * s }]} />
        </View>

        <View style={{ width: buttonW, marginTop: 20 * s, gap: 14 * s }}>
          <Animated.View style={{ transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] }) }] }}>
            <GameButton
              title="PLAY"
              subtitle={levelLabel}
              icon="▶"
              onPress={() => onPlay(level)}
              color={hard ? THEME.danger : THEME.success}
              shade={hard ? THEME.dangerDark : THEME.successDark}
              s={s}
              fontSize={32}
            />
          </Animated.View>
          <View style={{ flexDirection: 'row', gap: 12 * s }}>
            <GameButton title="Levels" icon="🗺️" onPress={onLevels} color={THEME.info} shade={THEME.infoDark} s={s} fontSize={18} style={{ flex: 1 }} />
            <GameButton
              title="Daily"
              subtitle={challengeDone ? 'Done today ✓' : 'Challenge'}
              icon="📅"
              onPress={onDaily}
              color={THEME.orange}
              shade={THEME.orangeDark}
              s={s}
              fontSize={18}
              badge={challengeDone ? '✓' : `+${DAILY_CHALLENGE_REWARD}`}
              style={{ flex: 1 }}
            />
          </View>

          <View style={[styles.progressCard, { borderRadius: 18 * s, padding: 12 * s, borderWidth: outline, borderBottomWidth: outline * 2 }]}>
            <View style={styles.progressRow}>
              <Text allowFontScaling={false} style={[styles.progressLabel, { fontSize: 14 * s, flexShrink: 1 }]} numberOfLines={1}>
                {city.icon} City {city.number} · {city.name}
              </Text>
              <Text allowFontScaling={false} style={[styles.progressValue, { fontSize: 14 * s, marginLeft: 8 * s }]}>⭐ {totalStars}</Text>
            </View>
            <View style={[styles.track, { height: 14 * s, borderRadius: 7 * s, marginTop: 8 * s, borderWidth: Math.max(1.5, 2 * s) }]}>
              {cityFill > 0 ? (
                <LinearGradient colors={['#FFE98A', city.color]} style={{ width: `${cityFill * 100}%`, height: '100%', borderRadius: 7 * s }} />
              ) : null}
            </View>
            <Text allowFontScaling={false} style={[styles.progressHint, { fontSize: 12 * s, marginTop: 6 * s }]}>
              {cityDone}/{LEVELS_PER_CITY} levels · next city at level {city.lastLevel + 1} · ∞
            </Text>
          </View>
        </View>
      </View>

      {showDaily ? (
        <DailyRewardModal
          day={daily.day}
          canClaim={daily.canClaim}
          s={s}
          width={Math.min(width * 0.9, 440 * s)}
          onClaim={() => claim(false)}
          onClaimDouble={() => claim(true)}
          onClose={() => setShowDaily(false)}
        />
      ) : null}

      {showSettings ? (
        <SettingsModal
          settings={settings}
          onChange={updateSettings}
          onReset={resetProgress}
          onClose={() => setShowSettings(false)}
          s={s}
          width={Math.min(width * 0.86, 420 * s)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: THEME.skyTop },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  coins: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: THEME.ink },
  coinText: { color: THEME.textInk, fontFamily: FONT.bold },
  plus: { backgroundColor: THEME.success, borderColor: THEME.ink, alignItems: 'center', justifyContent: 'center' },
  plusText: { color: '#FFFFFF', fontFamily: FONT.bold },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-end' },
  titleWhite: { color: '#FFFFFF', fontFamily: FONT.bold, textShadowColor: THEME.ink, textShadowRadius: 0 },
  titleJam: { color: THEME.accent, fontFamily: FONT.bold, textShadowColor: THEME.ink, textShadowRadius: 0 },
  subtitleWrap: { borderColor: THEME.ink, overflow: 'hidden' },
  subtitle: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
    textShadowColor: THEME.ink,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
  grassTop: { width: '100%', backgroundColor: THEME.grass, borderColor: THEME.ink },
  treeLeft: { position: 'absolute' },
  skyline: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center' },
  crowd: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end' },
  stopBoard: { backgroundColor: THEME.accent, borderColor: THEME.ink, alignItems: 'center', justifyContent: 'center' },
  road: { width: '100%', backgroundColor: THEME.road, borderColor: THEME.ink, overflow: 'hidden' },
  dashRow: { position: 'absolute', left: 0, flexDirection: 'row' },
  grassBottom: { width: '100%', backgroundColor: THEME.grass },
  progressCard: { backgroundColor: THEME.cream, borderColor: THEME.ink },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { color: THEME.textInk, fontFamily: FONT.bold },
  progressValue: { color: THEME.textInk, fontFamily: FONT.bold },
  progressHint: { color: THEME.textInk, fontFamily: FONT.semi, textAlign: 'center', opacity: 0.75 },
  track: { backgroundColor: '#FFFFFF', borderColor: THEME.ink, overflow: 'hidden' },
});
