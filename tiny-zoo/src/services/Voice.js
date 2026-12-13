import * as Speech from 'expo-speech';

// The friendly voice that reads instructions, names and praise out loud, using the device's own
// text-to-speech engine (works offline; Fire tablets ship with one). If the device has no
// engine or no English voice, speak() fails quietly and the game still works with the words
// shown on screen.

const OPTIONS = { language: 'en-US', rate: 0.85, pitch: 1.15 };

class VoiceClass {
  constructor() {
    this.enabled = true;
    this.lastText = '';
  }

  setEnabled(enabled) {
    this.enabled = !!enabled;
    if (!this.enabled) this.stop();
  }

  /** Says `text`, cutting off whatever was being said. `onDone` runs when it finishes (or at once if muted). */
  say(text, onDone) {
    this.lastText = text;
    if (!this.enabled || !text) {
      if (onDone) onDone();
      return;
    }
    try {
      Speech.stop().catch(() => {});
      Speech.speak(text, {
        ...OPTIONS,
        onDone,
        onError: () => {
          if (onDone) onDone();
        },
      });
    } catch {
      if (onDone) onDone();
    }
  }

  /** Says the last instruction again (the speaker button). */
  repeat() {
    if (this.lastText) this.say(this.lastText);
  }

  stop() {
    try {
      Speech.stop().catch(() => {});
    } catch {
      // nothing to stop
    }
  }
}

const Voice = new VoiceClass();
export default Voice;
