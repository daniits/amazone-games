import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MECHANIC_LEVELS, MONETIZATION_ENABLED, SLOT_UNLOCK_COIN_COST } from '../constants/gameConfig';
import { FONT, THEME } from '../constants/theme';
import GameButton from './GameButton';
import Overlay from './Overlay';

// "NEW!" popups, shown once, on the level where each idea first appears.
export const TIPS = {
  slots: {
    level: 2,
    icon: '🔒',
    title: 'Dock Slots',
    color: THEME.orange,
    text: `Your Holding Dock has 4 open slots. Stuck? Tap a 🔒 slot to open more with ${MONETIZATION_ENABLED ? 'an ad or ' : ''}${SLOT_UNLOCK_COIN_COST} coins!`,
  },
  mystery: {
    level: MECHANIC_LEVELS.mystery,
    icon: '❓',
    title: 'Mystery Passengers',
    color: THEME.purple,
    text: 'Their color is a secret! It shows as soon as they have a clear path to the exit.',
  },
  ice: {
    level: MECHANIC_LEVELS.ice,
    icon: '🧊',
    title: 'Frozen Passengers',
    color: THEME.info,
    text: 'Brrr! Tap a frozen passenger 2 times to break the ice. Then tap again to send them to the bus.',
  },
  bigBus: {
    level: MECHANIC_LEVELS.bigBus,
    icon: '🚌',
    title: 'Big Buses',
    color: THEME.success,
    text: 'Some buses have 5 seats! Look for the long buses in the NEXT line and plan ahead.',
  },
  lock: {
    level: MECHANIC_LEVELS.lock,
    icon: '🔑',
    title: 'Locked Passengers',
    color: THEME.pink,
    text: 'Passengers with a 🔒 cannot move. Send out the passenger with the 🔑 key to unlock them all!',
  },
};

/** The tip to show when starting `level`, or null. */
export function tipForLevel(level, seen) {
  const id = Object.keys(TIPS).find((key) => TIPS[key].level === level);
  return id && !seen.includes(id) ? id : null;
}

export default function TipModal({ id, s, width, onClose }) {
  const tip = TIPS[id];
  const iconD = 76 * s;
  return (
    <Overlay width={width} s={s} ribbon={{ text: 'NEW!', color: tip.color }}>
      <View style={[styles.iconCircle, { width: iconD, height: iconD, borderRadius: iconD / 2, borderWidth: Math.max(2, 3 * s), marginTop: 4 * s }]}>
        <Text allowFontScaling={false} style={{ fontSize: iconD * 0.5 }}>
          {tip.icon}
        </Text>
      </View>
      <Text allowFontScaling={false} style={[styles.title, { fontSize: 21 * s, marginTop: 8 * s }]}>
        {tip.title}
      </Text>
      <Text allowFontScaling={false} style={[styles.text, { fontSize: 15 * s, lineHeight: 21 * s, marginVertical: 10 * s }]}>
        {tip.text}
      </Text>
      <GameButton title="Got it!" icon="👍" onPress={onClose} color={THEME.success} shade={THEME.successDark} s={s} />
    </Overlay>
  );
}

const styles = StyleSheet.create({
  iconCircle: { alignSelf: 'center', backgroundColor: '#FFFFFF', borderColor: THEME.ink, alignItems: 'center', justifyContent: 'center' },
  title: { color: THEME.textInk, textAlign: 'center', fontFamily: FONT.bold },
  text: { color: THEME.textInk, textAlign: 'center', fontFamily: FONT.semi },
});
