import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DAILY_REWARDS, MONETIZATION_ENABLED } from '../constants/gameConfig';
import { FONT, THEME } from '../constants/theme';
import GameButton from './GameButton';
import Overlay from './Overlay';

function DayTile({ day, coins, state, big, s, width }) {
  // state: 'claimed' | 'today' | 'later'
  const outline = Math.max(2, 2.5 * s);
  const today = state === 'today';
  return (
    <View
      style={[
        styles.day,
        {
          width,
          paddingVertical: 6 * s,
          borderRadius: 14 * s,
          borderWidth: today ? outline * 1.4 : outline,
          backgroundColor: state === 'claimed' ? '#C8F2D0' : today ? THEME.accent : '#FFFFFF',
          transform: [{ scale: today ? 1.06 : 1 }],
        },
      ]}
    >
      <Text allowFontScaling={false} style={[styles.dayLabel, { fontSize: 11 * s }]}>
        Day {day}
      </Text>
      <Text allowFontScaling={false} style={{ fontSize: (big ? 26 : 20) * s, lineHeight: (big ? 32 : 26) * s }}>
        {state === 'claimed' ? '✅' : big ? '🎁' : '🪙'}
      </Text>
      <Text allowFontScaling={false} style={[styles.dayCoins, { fontSize: 12 * s }]}>
        {coins}
      </Text>
      {big ? (
        <Text allowFontScaling={false} style={[styles.dayBonus, { fontSize: 9 * s }]}>
          + free power-ups
        </Text>
      ) : null}
    </View>
  );
}

/**
 * 7-day login calendar. `day` is today's day (1..7); `canClaim` false shows it as already collected.
 * Claim gives the coins; "x2" doubles them with a rewarded ad.
 */
export default function DailyRewardModal({ day, canClaim, s, width, onClaim, onClaimDouble, onClose }) {
  const inner = width - 40 * s;
  const gap = 8 * s;
  const tileW = (inner - gap * 3) / 4;
  const stateOf = (d) => (d < day || (d === day && !canClaim) ? 'claimed' : d === day ? 'today' : 'later');
  const amount = DAILY_REWARDS[day - 1];

  return (
    <Overlay width={width} s={s} ribbon={{ text: 'DAILY REWARD', color: THEME.orange }}>
      <Text allowFontScaling={false} style={[styles.text, { fontSize: 14 * s, marginBottom: 10 * s }]}>
        Come back every day! Miss a day and the calendar starts again.
      </Text>
      <View style={[styles.grid, { gap }]}>
        {DAILY_REWARDS.map((coins, i) => (
          <DayTile key={i} day={i + 1} coins={coins} state={stateOf(i + 1)} big={i === DAILY_REWARDS.length - 1} s={s} width={i === DAILY_REWARDS.length - 1 ? tileW * 2 + gap : tileW} />
        ))}
      </View>
      <View style={{ gap: 12 * s, marginTop: 16 * s }}>
        {canClaim ? (
          <>
            <GameButton title={`Claim ${amount}`} icon="🪙" onPress={onClaim} color={THEME.success} shade={THEME.successDark} s={s} fontSize={20} />
            {MONETIZATION_ENABLED ? (
              <GameButton title={`Claim ${amount * 2}`} subtitle="Watch an ad: x2" icon="▶" onPress={onClaimDouble} color={THEME.pink} shade={THEME.pinkDark} s={s} />
            ) : null}
          </>
        ) : (
          <>
            <Text allowFontScaling={false} style={[styles.text, { fontSize: 15 * s }]}>
              Collected today! Come back tomorrow for Day {(day % DAILY_REWARDS.length) + 1}.
            </Text>
            <GameButton title="OK" onPress={onClose} color={THEME.info} shade={THEME.infoDark} s={s} />
          </>
        )}
      </View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  text: { color: THEME.textInk, textAlign: 'center', fontFamily: FONT.semi },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  day: { alignItems: 'center', borderColor: THEME.ink },
  dayLabel: { color: THEME.textInk, fontFamily: FONT.bold },
  dayCoins: { color: THEME.textInk, fontFamily: FONT.bold },
  dayBonus: { color: THEME.dangerDark, fontFamily: FONT.bold },
});
