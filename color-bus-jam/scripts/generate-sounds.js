/**
 * Generates the game's sound effects as small 16-bit mono WAV files.
 * Run with:  node scripts/generate-sounds.js
 * Output:    assets/sounds/*.wav
 *
 * Everything is synthesized from simple waveforms, so the project has no
 * third-party audio assets and no licensing concerns.
 */
/* global __dirname */
const { Buffer } = require('buffer');
const fs = require('fs');
const path = require('path');

const SAMPLE_RATE = 22050;
const OUT_DIR = path.join(__dirname, '..', 'assets', 'sounds');

function wave(type, phase) {
  const p = phase - Math.floor(phase);
  switch (type) {
    case 'square':
      return p < 0.5 ? 1 : -1;
    case 'triangle':
      return 1 - 4 * Math.abs(p - 0.5);
    case 'saw':
      return 2 * p - 1;
    default:
      return Math.sin(2 * Math.PI * p);
  }
}

function tone({ freq, freqEnd = freq, dur, type = 'sine', vol = 0.5, attack = 0.005, release = 0.06 }) {
  const length = Math.max(1, Math.floor(dur * SAMPLE_RATE));
  const out = new Float32Array(length);
  let phase = 0;
  for (let i = 0; i < length; i += 1) {
    const t = i / SAMPLE_RATE;
    const progress = i / length;
    const f = freq + (freqEnd - freq) * progress;
    phase += f / SAMPLE_RATE;
    let env = 1;
    if (t < attack) env = t / attack;
    const remaining = dur - t;
    if (remaining < release) env *= Math.max(0, remaining / release);
    out[i] = wave(type, phase) * env * vol;
  }
  return out;
}

function silence(dur) {
  return new Float32Array(Math.floor(dur * SAMPLE_RATE));
}

function concat(...parts) {
  const total = parts.reduce((sum, p) => sum + p.length, 0);
  const out = new Float32Array(total);
  let offset = 0;
  parts.forEach((p) => {
    out.set(p, offset);
    offset += p.length;
  });
  return out;
}

function mix(...parts) {
  const total = Math.max(...parts.map((p) => p.length));
  const out = new Float32Array(total);
  parts.forEach((p) => {
    for (let i = 0; i < p.length; i += 1) out[i] += p[i];
  });
  return out;
}

function writeWav(fileName, samples) {
  const dataSize = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // fmt chunk size
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits per sample
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(OUT_DIR, fileName), buffer);
}

const SOUNDS = {
  'click.wav': () => tone({ freq: 1200, freqEnd: 900, dur: 0.04, type: 'triangle', vol: 0.35, release: 0.03 }),
  'tap.wav': () => tone({ freq: 700, freqEnd: 1100, dur: 0.07, type: 'triangle', vol: 0.4, release: 0.04 }),
  'board.wav': () =>
    concat(
      tone({ freq: 660, dur: 0.06, type: 'sine', vol: 0.45, release: 0.03 }),
      tone({ freq: 990, dur: 0.09, type: 'sine', vol: 0.45, release: 0.06 })
    ),
  'dock.wav': () => tone({ freq: 360, freqEnd: 300, dur: 0.11, type: 'triangle', vol: 0.45, release: 0.07 }),
  'blocked.wav': () => tone({ freq: 140, freqEnd: 110, dur: 0.16, type: 'square', vol: 0.22, release: 0.06 }),
  'depart.wav': () =>
    concat(
      mix(
        tone({ freq: 440, dur: 0.13, type: 'square', vol: 0.18 }),
        tone({ freq: 554, dur: 0.13, type: 'square', vol: 0.18 })
      ),
      silence(0.05),
      mix(
        tone({ freq: 440, dur: 0.2, type: 'square', vol: 0.18, release: 0.1 }),
        tone({ freq: 554, dur: 0.2, type: 'square', vol: 0.18, release: 0.1 })
      )
    ),
  'powerup.wav': () =>
    concat(
      tone({ freq: 500, freqEnd: 900, dur: 0.12, type: 'triangle', vol: 0.4, release: 0.03 }),
      tone({ freq: 900, freqEnd: 1500, dur: 0.16, type: 'triangle', vol: 0.4, release: 0.1 })
    ),
  'win.wav': () =>
    concat(
      tone({ freq: 523.25, dur: 0.11, type: 'triangle', vol: 0.45 }),
      tone({ freq: 659.25, dur: 0.11, type: 'triangle', vol: 0.45 }),
      tone({ freq: 783.99, dur: 0.11, type: 'triangle', vol: 0.45 }),
      tone({ freq: 1046.5, dur: 0.32, type: 'triangle', vol: 0.45, release: 0.2 })
    ),
  // Ice cracking: a quick bright crunch made of short descending clicks.
  'crack.wav': () =>
    concat(
      tone({ freq: 2400, freqEnd: 1500, dur: 0.035, type: 'square', vol: 0.18, release: 0.02 }),
      tone({ freq: 1800, freqEnd: 900, dur: 0.05, type: 'saw', vol: 0.2, release: 0.03 }),
      tone({ freq: 1200, freqEnd: 500, dur: 0.07, type: 'triangle', vol: 0.25, release: 0.05 })
    ),
  // Key opens the lock: a little rising "ta-da".
  'unlock.wav': () =>
    concat(
      tone({ freq: 880, dur: 0.07, type: 'triangle', vol: 0.4 }),
      tone({ freq: 1175, dur: 0.07, type: 'triangle', vol: 0.4 }),
      tone({ freq: 1568, dur: 0.18, type: 'sine', vol: 0.4, release: 0.12 })
    ),
  // Coins: two quick high pings.
  'coin.wav': () =>
    concat(
      tone({ freq: 1319, dur: 0.06, type: 'square', vol: 0.18, release: 0.02 }),
      tone({ freq: 1976, dur: 0.16, type: 'square', vol: 0.18, release: 0.12 })
    ),
  'lose.wav': () =>
    concat(
      tone({ freq: 392, dur: 0.16, type: 'triangle', vol: 0.45 }),
      tone({ freq: 330, dur: 0.16, type: 'triangle', vol: 0.45 }),
      tone({ freq: 262, freqEnd: 200, dur: 0.42, type: 'triangle', vol: 0.45, release: 0.25 })
    ),
};

fs.mkdirSync(OUT_DIR, { recursive: true });
Object.entries(SOUNDS).forEach(([name, build]) => {
  writeWav(name, build());
  console.log(`generated assets/sounds/${name}`);
});
