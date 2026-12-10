import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';

const SOURCES = {
  click: require('../../assets/sounds/click.wav'),
  tap: require('../../assets/sounds/tap.wav'),
  board: require('../../assets/sounds/board.wav'),
  dock: require('../../assets/sounds/dock.wav'),
  blocked: require('../../assets/sounds/blocked.wav'),
  depart: require('../../assets/sounds/depart.wav'),
  powerup: require('../../assets/sounds/powerup.wav'),
  win: require('../../assets/sounds/win.wav'),
  lose: require('../../assets/sounds/lose.wav'),
  crack: require('../../assets/sounds/crack.wav'),
  unlock: require('../../assets/sounds/unlock.wav'),
  coin: require('../../assets/sounds/coin.wav'),
};

const VOLUMES = { click: 0.5, blocked: 0.6, depart: 0.55, crack: 0.6, coin: 0.6 };

class SoundManagerClass {
  constructor() {
    this.players = {};
    this.soundEnabled = true;
    this.vibrationEnabled = true;
    this.initialized = false;
  }

  async init() {
    if (this.initialized) return;
    this.initialized = true;
    try {
      // Short UI sounds: never interrupt the player's own music.
      await setAudioModeAsync({ interruptionMode: 'mixWithOthers', shouldPlayInBackground: false });
    } catch {
      // Audio mode is optional; defaults are fine.
    }
    Object.keys(SOURCES).forEach((name) => {
      try {
        const player = createAudioPlayer(SOURCES[name]);
        player.volume = VOLUMES[name] || 0.7;
        this.players[name] = player;
      } catch {
        // A device without audio output must not crash the game.
      }
    });
  }

  setSoundEnabled(enabled) {
    this.soundEnabled = !!enabled;
  }

  setVibrationEnabled(enabled) {
    this.vibrationEnabled = !!enabled;
  }

  play(name) {
    if (!this.soundEnabled) return;
    const player = this.players[name];
    if (!player) return;
    try {
      const seek = player.seekTo(0);
      if (seek && typeof seek.catch === 'function') seek.catch(() => {});
      player.play();
    } catch {
      // Ignore playback errors (e.g. audio focus lost).
    }
  }

  /** kind: 'light' | 'medium' | 'heavy' | 'success' | 'error' */
  vibrate(kind = 'light') {
    if (!this.vibrationEnabled) return;
    let promise;
    try {
      if (kind === 'success') promise = Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      else if (kind === 'error') promise = Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      else {
        const style =
          kind === 'heavy'
            ? Haptics.ImpactFeedbackStyle.Heavy
            : kind === 'medium'
              ? Haptics.ImpactFeedbackStyle.Medium
              : Haptics.ImpactFeedbackStyle.Light;
        promise = Haptics.impactAsync(style);
      }
    } catch {
      return;
    }
    // Many Fire tablets have no vibration motor: swallow the rejection.
    if (promise && typeof promise.catch === 'function') promise.catch(() => {});
  }
}

const SoundManager = new SoundManagerClass();
export default SoundManager;
