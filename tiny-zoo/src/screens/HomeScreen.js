import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Background from '../components/Background';
import IconButton from '../components/IconButton';
import ParentGate from '../components/ParentGate';
import Pic from '../components/Pic';
import SettingsModal from '../components/SettingsModal';
import ShapeIcon from '../components/ShapeIcon';
import { ANIMALS } from '../constants/content';
import { GAMES } from '../constants/games';
import { FONT, THEME, inkShadow } from '../constants/theme';
import { useApp } from '../context/AppContext';
import SoundManager from '../services/SoundManager';
import Voice from '../services/Voice';
import { lighten } from '../utils/colors';
import { useAppear } from '../utils/hooks';
import { useLayout } from '../utils/layout';

let greeted = false; // say hello once per app launch, not every time Home opens

function TileArt({ game, size }) {
  if (game.id === 'shapes') {
    return (
      <View style={{ width: size, height: size }}>
        <View style={{ position: 'absolute', left: 0, top: size * 0.05 }}>
          <ShapeIcon shape="star" size={size * 0.62} color={THEME.yellow} />
        </View>
        <View style={{ position: 'absolute', right: 0, bottom: 0 }}>
          <ShapeIcon shape="heart" size={size * 0.56} color={THEME.pink} />
        </View>
      </View>
    );
  }
  if (game.id === 'abc') {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Text allowFontScaling={false} style={[styles.abc, { fontSize: size * 0.48 }, inkShadow(size * 0.48)]}>
          ABC
        </Text>
      </View>
    );
  }
  if (game.id === 'count') {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Pic name="strawberry" size={size * 0.7} />
        <View style={[styles.countBadge, { width: size * 0.42, height: size * 0.42, borderRadius: size * 0.21, borderWidth: Math.max(2, size * 0.035) }]}>
          <Text allowFontScaling={false} style={[styles.countText, { fontSize: size * 0.26 }]}>
            3
          </Text>
        </View>
      </View>
    );
  }
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Pic name={game.image} size={size * 0.84} />
    </View>
  );
}

function GameTile({ game, width, height, s, onPress, delay }) {
  const appear = useAppear(delay);
  const press = useState(() => new Animated.Value(1))[0];
  const springTo = (toValue) => Animated.spring(press, { toValue, useNativeDriver: true, speed: 40, bounciness: 10 }).start();
  const art = Math.min(height * 0.56, width * 0.6);

  return (
    <Pressable
      onPressIn={() => springTo(0.94)}
      onPressOut={() => springTo(1)}
      onPress={() => {
        SoundManager.play('click');
        onPress(game.id);
      }}
      accessibilityRole="button"
      accessibilityLabel={game.title}
    >
      <Animated.View
        style={[
          styles.tile,
          {
            width,
            height,
            borderRadius: 26 * s,
            borderWidth: Math.max(2, 3 * s),
            backgroundColor: game.shade,
            transform: [{ scale: Animated.multiply(appear, press) }],
          },
        ]}
      >
        <LinearGradient colors={[lighten(game.color, 0.35), game.color]} style={[styles.tileInner, { borderRadius: 22 * s, marginBottom: 6 * s }]}>
          <View style={[styles.gloss, { borderRadius: 22 * s }]} />
          <TileArt game={game} size={art} />
          <Text allowFontScaling={false} style={[styles.tileTitle, { fontSize: 20 * s }, inkShadow(20 * s)]} numberOfLines={1} adjustsFontSizeToFit>
            {game.title}
          </Text>
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

export default function HomeScreen({ onPlay, onZoo }) {
  const { progress } = useApp();
  const { s, w, h, insets } = useLayout();
  const [gate, setGate] = useState(null); // null | 'gate' | 'settings'
  const titleIn = useAppear(0);

  useEffect(() => {
    if (!greeted) {
      greeted = true;
      Voice.say('Welcome to Tiny Zoo! Pick a game to play!');
    }
  }, []);

  const topH = 78 * s;
  const gap = 16 * s;
  const cols = 3;
  const tileW = Math.min(230 * s, (w - 48 * s - gap * (cols - 1)) / cols);
  const tileH = Math.min(tileW * 0.82, (h - topH - 30 * s - gap) / 2);

  return (
    <View style={styles.root}>
      <Background />
      <View style={[styles.safe, { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right, paddingBottom: insets.bottom }]}>
        <View style={[styles.top, { height: topH, paddingHorizontal: 16 * s }]}>
          <Animated.View style={[styles.logo, { transform: [{ scale: titleIn }] }]}>
            <Pic name="lion" size={56 * s} />
            <View style={{ marginLeft: 8 * s }}>
              <Text allowFontScaling={false} style={[styles.title, { fontSize: 36 * s, lineHeight: 40 * s }, inkShadow(36 * s)]}>
                Tiny Zoo
              </Text>
              <Text allowFontScaling={false} style={[styles.subtitle, { fontSize: 15 * s }]}>
                Learn & Play
              </Text>
            </View>
          </Animated.View>
          <View style={[styles.topRight, { gap: 10 * s }]}>
            <View style={[styles.pill, { height: 44 * s, borderRadius: 22 * s, paddingHorizontal: 12 * s, borderWidth: Math.max(2, 3 * s) }]}>
              <Pic name="star" size={28 * s} />
              <Text allowFontScaling={false} style={[styles.pillText, { fontSize: 20 * s, marginLeft: 6 * s }]}>
                {progress.stars}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                SoundManager.play('click');
                onZoo();
              }}
              accessibilityRole="button"
              accessibilityLabel="My Zoo"
            >
              <View style={[styles.pill, styles.zooPill, { height: 50 * s, borderRadius: 25 * s, paddingHorizontal: 14 * s, borderWidth: Math.max(2, 3 * s), borderBottomWidth: Math.max(4, 6 * s) }]}>
                <Pic name="elephant" size={34 * s} />
                <Text allowFontScaling={false} style={[styles.zooText, { fontSize: 19 * s, marginLeft: 6 * s }, inkShadow(19 * s)]}>
                  My Zoo {progress.zoo}/{ANIMALS.length}
                </Text>
              </View>
            </Pressable>
            <IconButton image="gear" size={46 * s} label="Settings for grown-ups" onPress={() => setGate('gate')} />
          </View>
        </View>
        <View style={styles.center}>
          <View style={[styles.grid, { width: tileW * cols + gap * (cols - 1), gap }]}>
            {GAMES.map((game, i) => (
              <GameTile key={game.id} game={game} width={tileW} height={tileH} s={s} delay={80 + i * 70} onPress={onPlay} />
            ))}
          </View>
        </View>
      </View>
      {gate === 'gate' ? <ParentGate s={s} onPass={() => setGate('settings')} onClose={() => setGate(null)} /> : null}
      {gate === 'settings' ? <SettingsModal s={s} onClose={() => setGate(null)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
  },
  subtitle: {
    color: THEME.textInk,
    fontFamily: FONT.semi,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.cream,
    borderColor: THEME.ink,
  },
  pillText: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
  },
  zooPill: {
    backgroundColor: THEME.orange,
  },
  zooText: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  tile: {
    borderColor: THEME.ink,
  },
  tileInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 8,
  },
  gloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  tileTitle: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
    marginTop: 4,
  },
  abc: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
  },
  countBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: THEME.yellow,
    borderColor: THEME.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
  },
});
