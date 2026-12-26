// Short non-musical wood taps. Only create an audio context after a user gesture.
let context;
const playing = new Set();
export function silence() {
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
