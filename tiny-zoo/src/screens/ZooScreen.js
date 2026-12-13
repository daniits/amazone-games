import React, { useEffect } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Background from '../components/Background';
import IconButton from '../components/IconButton';
import Pic from '../components/Pic';
import { ANIMALS } from '../constants/content';
import { FONT, THEME, inkShadow } from '../constants/theme';
import { useApp } from '../context/AppContext';
import SoundManager from '../services/SoundManager';
import Voice from '../services/Voice';
import { useBounce } from '../utils/hooks';
import { useLayout } from '../utils/layout';

function AnimalCard({ animal, unlocked, size, s }) {
  const bounce = useBounce();
  return (
    <Pressable
      onPress={() => {
        if (unlocked) {
          SoundManager.play('tap');
          bounce.run();
          Voice.say(animal.says);
        } else {
          SoundManager.play('wrong');
          Voice.say('Play the games to bring more animals to your zoo!');
        }
      }}
      accessibilityRole="button"
      accessibilityLabel={unlocked ? animal.name : 'Locked animal'}
    >
      <View
        style={[
          styles.card,
          {
            width: size,
            height: size * 1.18,
            borderRadius: size * 0.18,
            borderWidth: Math.max(2, 3 * s),
            borderBottomWidth: Math.max(4, 6 * s),
            backgroundColor: unlocked ? '#FFFFFF' : 'rgba(255,255,255,0.55)',
          },
        ]}
      >
        <Animated.View style={{ transform: [{ scale: bounce.scale }] }}>
          <Pic name={animal.id} size={size * 0.7} silhouette={!unlocked} />
        </Animated.View>
        <Text allowFontScaling={false} style={[styles.name, { fontSize: 15 * s, color: unlocked ? THEME.textInk : THEME.textDim }]} numberOfLines={1} adjustsFontSizeToFit>
          {unlocked ? animal.name : '?'}
        </Text>
      </View>
    </Pressable>
  );
}

export default function ZooScreen({ onHome }) {
  const { progress } = useApp();
  const { s, w, insets } = useLayout();

  useEffect(() => {
    Voice.say(`Welcome to your zoo! You have ${progress.zoo} animals. Tap an animal!`);
    return () => Voice.stop();
    // Say it once when the zoo opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cols = Math.max(5, Math.floor((w - 40 * s) / (118 * s)));
  const gap = 12 * s;
  const size = (w - 40 * s - gap * (cols - 1)) / cols;

  return (
    <View style={styles.root}>
      <Background hill="#9BE07A" />
      <View style={[styles.safe, { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right }]}>
        <View style={[styles.top, { height: 64 * s, paddingHorizontal: 12 * s }]}>
          <IconButton image="house" size={50 * s} onPress={onHome} label="Home" />
          <View style={[styles.titleWrap, { marginLeft: 12 * s }]}>
            <Text allowFontScaling={false} style={[styles.title, { fontSize: 30 * s }, inkShadow(30 * s)]}>
              My Zoo
            </Text>
            <View style={[styles.count, { borderRadius: 16 * s, paddingHorizontal: 12 * s, paddingVertical: 2 * s, marginLeft: 10 * s, borderWidth: Math.max(2, 2.5 * s) }]}>
              <Text allowFontScaling={false} style={[styles.countText, { fontSize: 17 * s }]}>
                {progress.zoo} / {ANIMALS.length}
              </Text>
            </View>
          </View>
        </View>
        <ScrollView contentContainerStyle={[styles.grid, { gap, paddingHorizontal: 20 * s, paddingBottom: 24 * s + insets.bottom, paddingTop: 6 * s }]}>
          {ANIMALS.map((animal, i) => (
            <AnimalCard key={animal.id} animal={animal} unlocked={i < progress.zoo} size={size} s={s} />
          ))}
        </ScrollView>
      </View>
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
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontFamily: FONT.bold,
  },
  count: {
    backgroundColor: THEME.cream,
    borderColor: THEME.ink,
  },
  countText: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  card: {
    borderColor: THEME.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontFamily: FONT.bold,
    marginTop: 2,
  },
});
