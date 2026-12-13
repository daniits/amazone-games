import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';

const SOURCES = {
  click: require('../../assets/sounds/click.wav'),
  tap: require('../../assets/sounds/tap.wav'),
  flip: require('../../assets/sounds/flip.wav'),
  pop: require('../../assets/sounds/pop.wav'),
  correct: require('../../assets/sounds/correct.wav'),
  wrong: require('../../assets/sounds/wrong.wav'),
  munch: require('../../assets/sounds/munch.wav'),
  star: require('../../assets/sounds/star.wav'),
  win: require('../../assets/sounds/win.wav'),
  unlock: require('../../assets/sounds/unlock.wav'),
};

// Sound effects stay quieter than the voice, so the voice is always easy to hear.
const VOLUMES = { click: 0.4, tap: 0.45, flip: 0.45, pop: 0.5, wrong: 0.45 };

class SoundManagerClass {
  constructor() {
    this.players = {};
    this.enabled = true;
    this.initialized = false;
  }

  async init() {
    if (this.initialized) return;
    this.initialized = true;
    try {
      await setAudioModeAsync({ interruptionMode: 'mixWithOthers', shouldPlayInBackground: false });
    } catch {
      // Audio mode is optional; defaults are fine.
    }
    Object.keys(SOURCES).forEach((name) => {
      try {
        const player = createAudioPlayer(SOURCES[name]);
        player.volume = VOLUMES[name] || 0.6;
        this.players[name] = player;
      } catch {
        // A device without audio output must not crash the game.
      }
    });
  }

  setEnabled(enabled) {
    this.enabled = !!enabled;
  }

  play(name) {
    if (!this.enabled) return;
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

  /** A light tap of the vibration motor, if the device has one. kind: 'light' | 'success' */
  buzz(kind = 'light') {
    if (!this.enabled) return;
    let promise;
    try {
      promise =
        kind === 'success'
          ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
          : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      return;
    }
    // Most Fire tablets have no vibration motor: swallow the rejection.
    if (promise && typeof promise.catch === 'function') promise.catch(() => {});
  }
}

const SoundManager = new SoundManagerClass();
export default SoundManager;
