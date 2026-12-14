import React, { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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

function GameTile({ game, width, height, s, onPress, delay, stars }) {
  const appear = useAppear(delay);
  const press = useState(() => new Animated.Value(1))[0];
  const springTo = (toValue) => Animated.spring(press, { toValue, useNativeDriver: true, speed: 40, bounciness: 10 }).start();
  const art = Math.min(height * 0.5, width * 0.55);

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
          <Text allowFontScaling={false} style={[styles.tileTitle, { fontSize: 21 * s }, inkShadow(21 * s)]} numberOfLines={1} adjustsFontSizeToFit>
            {game.title}
          </Text>
          <View style={[styles.skill, { borderRadius: 12 * s, paddingHorizontal: 10 * s, paddingVertical: 1 * s, marginTop: 3 * s }]}>
            <Text allowFontScaling={false} style={[styles.skillText, { fontSize: 13 * s }]} numberOfLines={1}>
              {game.skill}
            </Text>
          </View>
        </LinearGradient>
        {stars > 0 ? (
          <View style={[styles.starBadge, { top: -10 * s, right: -8 * s, height: 32 * s, borderRadius: 16 * s, paddingHorizontal: 8 * s, borderWidth: Math.max(2, 2.5 * s) }]}>
            <Pic name="star" size={20 * s} />
            <Text allowFontScaling={false} style={[styles.starBadgeText, { fontSize: 15 * s, marginLeft: 3 * s }]}>
              {stars}
            </Text>
          </View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

/** A peek at the zoo under the games: the animals collected so far, and how many are left. */
function ZooStrip({ count, width, s, onPress }) {
  const pic = 46 * s;
  // Room left for pictures after the label, the arrow and the padding; one slot stays free for
  // the silhouette of the next animal to win.
  const room = width - 2 * 12 * s - 2 * Math.max(2, 3 * s) - 150 * s - 44 * s - 12 * s;
  const fit = Math.max(1, Math.floor((room + 6 * s) / (pic + 6 * s)) - 1);
  const shown = ANIMALS.slice(0, Math.min(count, fit));
  const locked = ANIMALS.length - count;
  return (
    <Pressable
      onPress={() => {
        SoundManager.play('click');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel="Open my zoo"
    >
      <View style={[styles.strip, { width, borderRadius: 24 * s, borderWidth: Math.max(2, 3 * s), borderBottomWidth: Math.max(4, 7 * s), padding: 12 * s }]}>
        <View style={{ width: 150 * s }}>
          <Text allowFontScaling={false} style={[styles.stripTitle, { fontSize: 22 * s }]}>
            My Zoo
          </Text>
          <Text allowFontScaling={false} style={[styles.stripSub, { fontSize: 13 * s }]}>
            {locked > 0 ? `${locked} animals to find!` : 'You found them all!'}
          </Text>
        </View>
        <View style={[styles.stripPics, { gap: 6 * s }]}>
          {shown.map((a) => (
            <Pic key={a.id} name={a.id} size={pic} />
          ))}
          {locked > 0 ? <Pic name={ANIMALS[count].id} size={pic} silhouette /> : null}
        </View>
        <View style={[styles.stripGo, { width: 44 * s, height: 44 * s, borderRadius: 22 * s, borderWidth: Math.max(2, 2.5 * s) }]}>
          <Text allowFontScaling={false} style={[styles.stripGoText, { fontSize: 24 * s, lineHeight: 28 * s }]}>
            ›
          </Text>
        </View>
      </View>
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
  const gap = 18 * s;
  // Three columns on a landscape screen; two on a tall one (a phone held upright, a narrow window).
  const cols = w / h < 1.25 ? 2 : 3;
  const side = 24 * s;
  const tileW = Math.min(280 * s, (w - side * 2 - gap * (cols - 1)) / cols);
  // Tiles keep a comfortable size: when they do not fit the screen, the page scrolls.
  const tileH = tileW * 0.8;
  const gridW = tileW * cols + gap * (cols - 1);

  return (
    <View style={styles.root}>
      {/* On a wide screen the top bar would cover the sun, so Home shows the sky without it. */}
      <Background sun={w / h < 1.25} />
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
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingTop: 12 * s, paddingBottom: 28 * s, gap }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.grid, { width: gridW, gap }]}>
            {GAMES.map((game, i) => (
              <GameTile
                key={game.id}
                game={game}
                width={tileW}
                height={tileH}
                s={s}
                delay={80 + i * 70}
                stars={progress.sets[game.id] || 0}
                onPress={onPlay}
              />
            ))}
          </View>
          <ZooStrip count={progress.zoo} width={gridW} s={s} onPress={onZoo} />
        </ScrollView>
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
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
  skill: {
    backgroundColor: 'rgba(46, 36, 89, 0.28)',
  },
  skillText: {
    color: '#FFFFFF',
    fontFamily: FONT.semi,
  },
  starBadge: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.cream,
    borderColor: THEME.ink,
  },
  starBadgeText: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
  },
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.cream,
    borderColor: THEME.ink,
  },
  stripTitle: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
  },
  stripSub: {
    color: THEME.textDim,
    fontFamily: FONT.semi,
  },
  stripPics: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  stripGo: {
    backgroundColor: THEME.orange,
    borderColor: THEME.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stripGoText: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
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
