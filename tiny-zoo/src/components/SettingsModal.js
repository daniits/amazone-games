import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { FONT, THEME } from '../constants/theme';
import { useApp } from '../context/AppContext';
import GameButton from './GameButton';
import Overlay from './Overlay';

function Row({ label, value, onChange, s }) {
  return (
    <Pressable onPress={() => onChange(!value)} style={[styles.row, { paddingVertical: 6 * s }]} accessibilityRole="switch" accessibilityState={{ checked: value }}>
      <Text allowFontScaling={false} style={[styles.label, { fontSize: 18 * s }]}>
        {label}
      </Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: THEME.green, false: THEME.creamDark }} thumbColor="#FFFFFF" />
    </Pressable>
  );
}

/** Settings for grown-ups (opened through the Parent Gate). */
export default function SettingsModal({ onClose, s }) {
  const { settings, updateSetting, resetProgress } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  return (
    <Overlay width={460 * s} s={s} ribbon={{ text: 'Settings', color: THEME.blue }}>
      <ScrollView style={{ maxHeight: 250 * s }} contentContainerStyle={{ paddingBottom: 4 * s }}>
        <Row label="Sound effects" value={settings.sound} onChange={(v) => updateSetting('sound', v)} s={s} />
        <Row label="Voice" value={settings.voice} onChange={(v) => updateSetting('voice', v)} s={s} />
        <View style={[styles.divider, { marginVertical: 8 * s }]} />
        {confirmReset ? (
          <View style={{ gap: 8 * s }}>
            <Text allowFontScaling={false} style={[styles.small, { fontSize: 15 * s }]}>
              Start over? All stars and zoo animals will be removed.
            </Text>
            <View style={[styles.buttons, { gap: 10 * s }]}>
              <GameButton
                title="Yes, start over"
                color={THEME.red}
                shade={THEME.redDark}
                s={s}
                fontSize={16}
                style={styles.flex}
                onPress={() => {
                  resetProgress();
                  setConfirmReset(false);
                  setResetDone(true);
                }}
              />
              <GameButton title="Cancel" color={THEME.blue} shade={THEME.blueDark} s={s} fontSize={16} style={styles.flex} onPress={() => setConfirmReset(false)} />
            </View>
          </View>
        ) : (
          <GameButton
            title={resetDone ? 'Progress reset' : 'Reset progress'}
            color={THEME.orange}
            shade={THEME.orangeDark}
            s={s}
            fontSize={16}
            disabled={resetDone}
            onPress={() => setConfirmReset(true)}
          />
        )}
        <View style={[styles.divider, { marginVertical: 8 * s }]} />
        <Text allowFontScaling={false} style={[styles.small, { fontSize: 13 * s }]}>
          Tiny Zoo has no ads, no in-app purchases and no links out of the app. It collects no personal data and works without the internet. The voice uses your device&apos;s own text-to-speech.
        </Text>
        <Text allowFontScaling={false} style={[styles.credits, { fontSize: 12 * s, marginTop: 6 * s }]}>
          Pictures: Noto Emoji, Copyright 2013 Google LLC. Font: Fredoka. Both under the SIL Open Font License 1.1.
        </Text>
      </ScrollView>
      <GameButton title="Done" color={THEME.green} shade={THEME.greenDark} s={s} fontSize={18} onPress={onClose} style={{ marginTop: 10 * s }} />
    </Overlay>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: THEME.textInk,
    fontFamily: FONT.bold,
  },
  small: {
    color: THEME.textInk,
    fontFamily: FONT.semi,
  },
  credits: {
    color: THEME.textDim,
    fontFamily: FONT.semi,
  },
  divider: {
    height: 2,
    backgroundColor: THEME.creamDark,
  },
  buttons: {
    flexDirection: 'row',
  },
  flex: {
    flex: 1,
  },
});
