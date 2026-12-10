import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { FONT, THEME } from '../constants/theme';
import AdManager from '../services/AdManager';
import PurchaseManager from '../services/PurchaseManager';
import { uiScale } from '../utils/layout';
import GameButton from './GameButton';

/**
 * Full-screen stand-in for AppLovin MAX ads while AdManager runs in mock mode, and for the
 * store's purchase sheet while PurchaseManager runs in mock mode.
 * Lets you test both outcomes: watch to the end (reward granted) or skip (no reward); buy or cancel.
 */
export default function MockAdOverlay() {
  const { width, height } = useWindowDimensions();
  const s = uiScale(width, height);
  const [ad, setAd] = useState(null);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    const present = (request) => {
      setRemaining(request.durationMs ? Math.ceil(request.durationMs / 1000) : 0);
      setAd(request);
    };
    const offAds = AdManager.setMockPresenter(present);
    const offStore = PurchaseManager.setMockPresenter(present);
    return () => {
      offAds();
      offStore();
    };
  }, []);

  useEffect(() => {
    if (!ad || remaining <= 0) return undefined;
    const timer = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(timer);
  }, [ad, remaining]);

  if (!ad) return null;

  const close = (rewarded) => {
    const { onClose } = ad;
    setAd(null);
    onClose(rewarded);
  };
  if (ad.type === 'purchase') {
    return (
      <View style={[StyleSheet.absoluteFill, styles.storeWrap]}>
        <View style={[styles.sheet, { width: Math.min(width * 0.86, 420 * s), padding: 20 * s, borderRadius: 18 * s, gap: 12 * s }]}>
          <Text allowFontScaling={false} style={[styles.sheetTag, { fontSize: 12 * s }]}>STORE · MOCK</Text>
          <Text allowFontScaling={false} style={[styles.sheetTitle, { fontSize: 22 * s }]}>{ad.title}</Text>
          <Text allowFontScaling={false} style={[styles.sheetPrice, { fontSize: 30 * s }]}>{ad.price}</Text>
          <Text allowFontScaling={false} style={[styles.sheetNote, { fontSize: 13 * s }]}>
            Test purchase only. No money is charged. The real Amazon purchase sheet appears here in a release build.
          </Text>
          <GameButton title="Buy (mock)" icon="✓" onPress={() => close(true)} color={THEME.success} shade={THEME.successDark} s={s} />
          <GameButton title="Cancel" onPress={() => close(false)} color="#8E82B8" shade="#6F6894" s={s} fontSize={15} />
        </View>
      </View>
    );
  }

  const rewarded = ad.type === 'rewarded';
  const done = remaining <= 0;

  return (
    <View style={[StyleSheet.absoluteFill, styles.wrap]}>
      <View style={[styles.adTag, { paddingHorizontal: 10 * s, paddingVertical: 3 * s, borderRadius: 6 * s }]}>
        <Text allowFontScaling={false} style={[styles.adTagText, { fontSize: 12 * s }]}>AD · MOCK</Text>
      </View>
      <Text allowFontScaling={false} style={[styles.title, { fontSize: 26 * s }]}>{rewarded ? 'Rewarded Video' : 'Interstitial Ad'}</Text>
      <Text allowFontScaling={false} style={[styles.sub, { fontSize: 14 * s, marginTop: 6 * s }]}>AppLovin MAX placeholder</Text>
      <View style={[styles.timer, { width: 110 * s, height: 110 * s, borderRadius: 55 * s, marginVertical: 28 * s }]}>
        <Text allowFontScaling={false} style={[styles.timerText, { fontSize: 44 * s }]}>{done ? '✓' : remaining}</Text>
      </View>
      <View style={{ width: Math.min(width * 0.8, 420 * s), gap: 12 * s }}>
        {rewarded ? (
          done ? (
            <GameButton title="Claim Reward" icon="🎁" onPress={() => close(true)} color={THEME.success} shade={THEME.successDark} s={s} />
          ) : (
            <GameButton title="Skip (no reward)" onPress={() => close(false)} color="#8E82B8" shade="#6F6894" s={s} fontSize={15} />
          )
        ) : (
          <GameButton
            title={done ? 'Close Ad' : `Close in ${remaining}s`}
            icon={done ? '✕' : undefined}
            onPress={() => close(false)}
            disabled={!done}
            color="#8E82B8"
            shade="#6F6894"
            s={s}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  storeWrap: { backgroundColor: 'rgba(5,7,15,0.75)', alignItems: 'center', justifyContent: 'center' },
  sheet: { backgroundColor: '#FFFFFF', alignItems: 'stretch' },
  sheetTag: { color: '#6F6894', fontFamily: FONT.bold, textAlign: 'center' },
  sheetTitle: { color: THEME.textInk, fontFamily: FONT.bold, textAlign: 'center' },
  sheetPrice: { color: THEME.successDark, fontFamily: FONT.bold, textAlign: 'center' },
  sheetNote: { color: THEME.textInk, fontFamily: FONT.semi, textAlign: 'center', opacity: 0.75 },
  wrap: {
    backgroundColor: '#05070F',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    elevation: 100,
  },
  adTag: { backgroundColor: THEME.accent, marginBottom: 16 },
  adTagText: { color: THEME.ink, fontFamily: FONT.bold },
  title: { color: '#FFFFFF', fontFamily: FONT.bold },
  sub: { color: '#B9B3D6', fontFamily: FONT.semi },
  timer: { borderWidth: 6, borderColor: THEME.accent, alignItems: 'center', justifyContent: 'center' },
  timerText: { color: '#FFFFFF', fontFamily: FONT.bold },
});
