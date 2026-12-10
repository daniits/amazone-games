import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { FONT, THEME } from '../constants/theme';
import Confetti from './Confetti';
import GameButton from './GameButton';
import Overlay from './Overlay';
import PassengerFigure from './PassengerFigure';

function Stars({ count, s }) {
  const anims = useState(() => [0, 1, 2].map(() => new Animated.Value(0)))[0];
  useEffect(() => {
    Animated.stagger(
      220,
      anims.map((a) => Animated.spring(a, { toValue: 1, useNativeDriver: true, speed: 10, bounciness: 16 }))
    ).start();
  }, [anims]);

  return (
    <View style={styles.stars}>
      {anims.map((a, i) => {
        const size = (i === 1 ? 62 : 48) * s;
        return (
          <Animated.Text allowFontScaling={false}
            key={i}
            style={{
              fontSize: size,
              lineHeight: size * 1.15,
              marginHorizontal: 2 * s,
              marginTop: i === 1 ? 0 : 16 * s,
              color: i < count ? THEME.accent : '#D9CDB0',
              textShadowColor: THEME.ink,
              textShadowOffset: { width: 0, height: 3 * s },
              textShadowRadius: 0,
              transform: [{ scale: a }, { rotate: i === 0 ? '-12deg' : i === 2 ? '12deg' : '0deg' }],
            }}
          >
            ★
          </Animated.Text>
        );
      })}
    </View>
  );
}

/**
 * message      line under the stars
 * coins        coins earned (already added to the wallet)
 * hardBonus    true when a HARD level doubled the reward
 * newCity      city object when this win unlocked a new city, else null
 * canDouble    offer "watch an ad, double the coins" (doubled = already done)
 * onNext       null hides the Next button (Daily Challenge)
 */
export function WinModal({ message, stars, coins, hardBonus, newCity, canDouble, doubled, s, width, onDouble, onNext, onHome }) {
  const outline = Math.max(2, 3 * s);
  return (
    <Overlay width={width} s={s} ribbon={{ text: 'YAY! LEVEL CLEAR!', color: THEME.success }} behind={<Confetti />}>
      <Stars count={stars} s={s} />
      <Text allowFontScaling={false} style={[styles.text, { fontSize: 15 * s }]}>
        {message}
      </Text>
      <View style={[styles.reward, { paddingVertical: 6 * s, borderRadius: 16 * s, marginTop: 10 * s, borderWidth: outline }]}>
        <Text allowFontScaling={false} style={[styles.rewardText, { fontSize: 22 * s }]}>
          🪙 +{coins}
        </Text>
      </View>
      {hardBonus || doubled ? (
        <Text allowFontScaling={false} style={[styles.bonus, { fontSize: 13 * s, marginTop: 4 * s }]}>
          {[hardBonus ? '🔥 HARD level: coins x2' : null, doubled ? '✨ Coins doubled!' : null].filter(Boolean).join('   ')}
        </Text>
      ) : null}
      {newCity ? (
        <View style={[styles.cityBanner, { borderRadius: 14 * s, borderWidth: outline, padding: 8 * s, marginTop: 10 * s, backgroundColor: newCity.color }]}>
          <Text allowFontScaling={false} style={[styles.cityText, { fontSize: 15 * s }]}>
            🎉 New city unlocked!
          </Text>
          <Text allowFontScaling={false} style={[styles.cityText, { fontSize: 18 * s }]} numberOfLines={1} adjustsFontSizeToFit>
            {newCity.icon} City {newCity.number}: {newCity.name}
          </Text>
        </View>
      ) : null}
      <View style={{ gap: 12 * s, marginTop: 12 * s }}>
        {canDouble && !doubled ? (
          <GameButton title={`Get ${coins * 2} Coins`} subtitle="Watch an ad: coins x2" icon="▶" onPress={onDouble} color={THEME.pink} shade={THEME.pinkDark} s={s} fontSize={20} />
        ) : null}
        {onNext ? <GameButton title="Next Level" icon="▶" onPress={onNext} color={THEME.success} shade={THEME.successDark} s={s} fontSize={22} /> : null}
        <GameButton title="Home" icon="🏠" onPress={onHome} color={THEME.info} shade={THEME.infoDark} s={s} fontSize={16} />
      </View>
    </Overlay>
  );
}

/** remaining = passengers still to board; progress = share of buses that already left (0..1). */
export function LoseModal({ remaining, progress, canRevive, s, width, onRevive, onRetry, onHome }) {
  const close = remaining <= 9;
  const outline = Math.max(2, 3 * s);
  const barH = 22 * s;
  const pct = Math.round(progress * 100);
  return (
    <Overlay width={width} s={s} ribbon={{ text: close ? 'SO CLOSE!' : 'OH NO! DOCK FULL', color: THEME.danger }}>
      <View style={[styles.sadRow, { marginTop: 2 * s }]}>
        {['red', 'blue', 'yellow'].map((c) => (
          <View key={c} style={{ marginHorizontal: 2 * s }}>
            <PassengerFigure color={c} size={36 * s} />
          </View>
        ))}
      </View>
      <Text allowFontScaling={false} style={[styles.headline, { fontSize: (close ? 22 : 18) * s, marginTop: 6 * s }]}>
        {remaining === 1 ? 'Only 1 passenger left!' : close ? `Only ${remaining} passengers left!` : `${remaining} passengers left to go`}
      </Text>
      <View style={[styles.track, { height: barH, borderRadius: barH / 2, borderWidth: outline, marginTop: 10 * s }]}>
        <View style={{ width: `${Math.max(6, pct)}%`, height: '100%', borderRadius: barH / 2, backgroundColor: THEME.success }} />
        <Text allowFontScaling={false} style={[styles.trackText, { fontSize: 12 * s }]}>
          🚌 {pct}% done
        </Text>
      </View>
      <Text allowFontScaling={false} style={[styles.text, { fontSize: 14 * s, marginVertical: 10 * s }]}>
        The Holding Dock is full and nobody can get on the buses!
      </Text>
      <View style={{ gap: 12 * s, marginTop: 2 * s }}>
        {canRevive ? (
          <GameButton
            title="Revive"
            subtitle="Watch ad: open a slot & smart shuffle"
            icon="▶"
            onPress={onRevive}
            color={THEME.success}
            shade={THEME.successDark}
            s={s}
            fontSize={22}
          />
        ) : null}
        <GameButton title="Try Again" icon="↻" onPress={onRetry} color={THEME.orange} shade={THEME.orangeDark} s={s} />
        <GameButton title="Home" icon="🏠" onPress={onHome} color={THEME.info} shade={THEME.infoDark} s={s} fontSize={16} />
      </View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  text: { color: THEME.textInk, textAlign: 'center', fontFamily: FONT.semi },
  stars: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start' },
  sadRow: { flexDirection: 'row', justifyContent: 'center' },
  reward: { backgroundColor: '#FFFFFF', borderColor: THEME.ink, alignItems: 'center', alignSelf: 'center', paddingHorizontal: 26 },
  rewardText: { color: THEME.textInk, fontFamily: FONT.bold },
  bonus: { color: THEME.dangerDark, textAlign: 'center', fontFamily: FONT.bold },
  cityBanner: { borderColor: THEME.ink, alignItems: 'center' },
  cityText: { color: '#FFFFFF', fontFamily: FONT.bold, textAlign: 'center', textShadowColor: THEME.ink, textShadowOffset: { width: 0, height: 1.5 }, textShadowRadius: 0 },
  headline: { color: THEME.textInk, textAlign: 'center', fontFamily: FONT.bold },
  track: { backgroundColor: '#FFFFFF', borderColor: THEME.ink, overflow: 'hidden', justifyContent: 'center' },
  trackText: { position: 'absolute', left: 0, right: 0, textAlign: 'center', color: THEME.textInk, fontFamily: FONT.bold },
});
