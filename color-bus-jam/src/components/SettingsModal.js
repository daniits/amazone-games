import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MONETIZATION_ENABLED } from '../constants/gameConfig';
import { FONT, THEME } from '../constants/theme';
import { useApp } from '../context/AppContext';
import PurchaseManager from '../services/PurchaseManager';
import SoundManager from '../services/SoundManager';
import GameButton from './GameButton';
import Overlay from './Overlay';

function ToggleRow({ label, value, onChange, s }) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      style={[styles.row, { paddingVertical: 10 * s }]}
    >
      <Text allowFontScaling={false} style={[styles.rowLabel, { fontSize: 18 * s }]}>{label}</Text>
      <View
        style={[
          styles.track,
          { width: 60 * s, height: 34 * s, borderRadius: 17 * s, borderWidth: Math.max(2, 3 * s), backgroundColor: value ? THEME.success : '#C9C1E0' },
        ]}
      >
        <View
          style={{
            width: 24 * s,
            height: 24 * s,
            borderRadius: 12 * s,
            backgroundColor: '#FFFFFF',
            borderWidth: Math.max(1.5, 2 * s),
            borderColor: THEME.ink,
            marginLeft: value ? 28 * s : 2 * s,
          }}
        />
      </View>
    </Pressable>
  );
}

export default function SettingsModal({ settings, onChange, onReset, onClose, s, width }) {
  const { progress, setAdsRemoved } = useApp();
  const [confirmReset, setConfirmReset] = useState(false);
  const [restoreNote, setRestoreNote] = useState(null);
  const [restoring, setRestoring] = useState(false);

  const restore = async () => {
    if (restoring) return;
    setRestoring(true);
    setRestoreNote('Checking the store...');
    const owned = await PurchaseManager.restoreRemoveAds();
    if (owned) {
      setAdsRemoved(true);
      setRestoreNote('Restored: no more ads!');
    } else {
      setRestoreNote(progress.adsRemoved ? 'Ads are already removed' : 'No purchase found');
    }
    setRestoring(false);
  };

  return (
    <Overlay width={width} s={s} ribbon={{ text: 'SETTINGS', color: THEME.purple }}>
      <ToggleRow
        label="🔊 Sound effects"
        value={settings.sound}
        s={s}
        onChange={(v) => {
          onChange({ sound: v });
          if (v) SoundManager.play('click');
        }}
      />
      <ToggleRow
        label="📳 Vibration"
        value={settings.vibration}
        s={s}
        onChange={(v) => {
          onChange({ vibration: v });
          if (v) SoundManager.vibrate('medium');
        }}
      />
      <View style={{ gap: 12 * s, marginTop: 16 * s }}>
        {MONETIZATION_ENABLED ? (
        <GameButton
          title={progress.adsRemoved ? 'Ads removed ✓' : 'Restore purchase'}
          icon="🛍️"
          onPress={restore}
          disabled={restoring}
          color={THEME.info}
          shade={THEME.infoDark}
          s={s}
          fontSize={15}
        />
        ) : null}
        {restoreNote ? (
          <Text allowFontScaling={false} style={[styles.note, { fontSize: 13 * s }]}>
            {restoreNote}
          </Text>
        ) : null}
        <GameButton
          title={confirmReset ? 'Tap again to confirm' : 'Reset progress'}
          onPress={() => {
            if (confirmReset) {
              onReset();
              setConfirmReset(false);
            } else {
              setConfirmReset(true);
            }
          }}
          color={THEME.danger}
          shade={THEME.dangerDark}
          s={s}
          fontSize={15}
        />
        <GameButton title="Done" onPress={onClose} color={THEME.success} shade={THEME.successDark} s={s} />
      </View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowLabel: { color: THEME.textInk, fontFamily: FONT.bold },
  track: { justifyContent: 'center', borderColor: THEME.ink },
  note: { color: THEME.textInk, fontFamily: FONT.semi, textAlign: 'center' },
});
