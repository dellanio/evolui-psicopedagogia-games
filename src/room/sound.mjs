import { stopSpeech } from '../voice.mjs';
// Short non-musical wood taps. Only create an audio context after a user gesture.
let context;
const playing = new Set();
export function silence() {
  stopSpeech();
  for (const source of playing) {
    source.stop();
    source.disconnect();
  }
  playing.clear();
}
export function tap(enabled, deep = false, volume = 0.5) {
  if (!enabled || !volume || !window.AudioContext) return;
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    silence();
    const length = Math.ceil(context.sampleRate * 0.105);
    const buf = context.createBuffer(1, length, context.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const t = i / context.sampleRate;
      data[i] =
        volume *
        (0.068 * Math.sin(t * (deep ? 1260 : 2160)) +
          0.034 * Math.sin(4133 * t) +
          0.028 * (Math.random() - 0.5)) *
        Math.exp(-55 * t);
    }
    const source = context.createBufferSource();
    source.buffer = buf;
    source.connect(context.destination);
    playing.add(source);
    source.onended = () => {
      source.disconnect();
      playing.delete(source);
    };
    source.start();
  } catch {
    /* Sound is optional on browsers that restrict Web Audio. */
  }
}

// One soft note per successful touch. There is no automatic soundtrack.
export function chime(enabled, hz, volume = 0.5) {
  if (!enabled || !volume || !Number.isFinite(hz) || !window.AudioContext) return;
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    silence();
    const tone = context.createOscillator(), gain = context.createGain(), now = context.currentTime;
    tone.frequency.value = hz;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.13 * volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
    tone.connect(gain).connect(context.destination);
    playing.add(tone);
    tone.onended = () => { playing.delete(tone); tone.disconnect(); gain.disconnect(); };
    tone.start(now);
    tone.stop(now + 0.47);
  } catch {}
}
