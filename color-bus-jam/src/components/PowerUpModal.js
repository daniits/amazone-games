import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MONETIZATION_ENABLED, POWERUP_COIN_COST, SLOT_UNLOCK_COIN_COST } from '../constants/gameConfig';
import { FONT, THEME } from '../constants/theme';
import GameButton from './GameButton';
import Overlay from './Overlay';

const INFO = {
  shuffle: {
    icon: '🔀',
    title: 'Shuffle Colors',
    color: THEME.purple,
    cost: POWERUP_COIN_COST,
    text: 'Mix up the colors in the parking lot. Passengers who can leave get the colors your buses need!',
  },
  slot: {
    icon: '🔓',
    title: 'Open a Slot',
    color: THEME.orange,
    cost: SLOT_UNLOCK_COIN_COST,
    text: 'Unlock one more Holding Dock slot for the rest of this level.',
  },
};

export const POWER_COST = { shuffle: POWERUP_COIN_COST, slot: SLOT_UNLOCK_COIN_COST };

export default function PowerUpModal({ power, coins, free = 0, s, width, onWatchAd, onUseCoins, onUseFree, onCancel }) {
  const info = INFO[power];
  const canAfford = coins >= info.cost;
  const iconD = 70 * s;
  return (
    <Overlay width={width} s={s} ribbon={{ text: info.title.toUpperCase(), color: info.color }}>
      <View style={[styles.iconCircle, { width: iconD, height: iconD, borderRadius: iconD / 2, borderWidth: Math.max(2, 3 * s), marginTop: 4 * s }]}>
        <Text allowFontScaling={false} style={{ fontSize: iconD * 0.5 }}>{info.icon}</Text>
      </View>
      <Text allowFontScaling={false} style={[styles.text, { fontSize: 15 * s, marginVertical: 10 * s }]}>{info.text}</Text>
      <View style={{ gap: 12 * s, marginTop: 4 * s }}>
        {free > 0 ? (
          <GameButton title="Use Free" subtitle={`You have ${free} free`} icon="🎁" onPress={onUseFree} color={THEME.pink} shade={THEME.pinkDark} s={s} />
        ) : null}
        {MONETIZATION_ENABLED ? (
          <GameButton title="Watch Ad" subtitle="It's free!" icon="▶" onPress={onWatchAd} color={THEME.success} shade={THEME.successDark} s={s} />
        ) : null}
        <GameButton
          title={`Use ${info.cost} Coins`}
          subtitle={canAfford ? `You have ${coins}` : `Not enough coins (${coins})`}
          icon="🪙"
          onPress={onUseCoins}
          disabled={!canAfford}
          color={THEME.accent}
          shade={THEME.accentDark}
          s={s}
        />
        <GameButton title="Cancel" onPress={onCancel} color="#B3A9D6" shade="#8E82B8" s={s} fontSize={15} />
      </View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  iconCircle: { alignSelf: 'center', backgroundColor: '#FFFFFF', borderColor: THEME.ink, alignItems: 'center', justifyContent: 'center' },
  text: { color: THEME.textInk, textAlign: 'center', fontFamily: FONT.semi },
});
