// Soften the seam in the decoded copy only. The original MP3 stays intact.
function softenEdges(buffer) {
  const size = Math.min(Math.floor(buffer.length / 2), Math.round(buffer.sampleRate * 0.035));
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const samples = buffer.getChannelData(channel);
    for (let i = 0; i < size; i++) {
      const gain = i / size;
      samples[i] *= gain;
      samples[samples.length - 1 - i] *= gain;
    }
  }
}

export function createMusic(tracks) {
  let context, output, source, loading, track, volume = 0, speaking = false;
  let visible = true, generation = 0, earliestStart = 0;

  function level() {
    return volume * 0.35 * (speaking ? 0.16 : 1);
  }
  function adjust() {
    if (!source) return;
    output.gain.setTargetAtTime(level(), context.currentTime, speaking ? 0.025 : 0.09);
  }
  function stop(immediate = false) {
    generation++;
    loading?.abort();
    loading = null;
    if (!source) return;
    const now = context.currentTime;
    earliestStart = now + (immediate ? 0 : 0.18);
    output.gain.setTargetAtTime(0, now, 0.025);
    source.stop(earliestStart);
    source = output = null;
  }
  async function start() {
    if (!context || context.state !== 'running' || !visible || !volume || source || loading) return;
    const token = ++generation;
    loading = new AbortController();
    try {
      const response = await fetch(tracks[track], { signal: loading.signal });
      if (!response.ok) return;
      const buffer = await context.decodeAudioData(await response.arrayBuffer());
      if (token !== generation) return;
      softenEdges(buffer);
      const node = context.createBufferSource();
      const gain = context.createGain();
      node.buffer = buffer;
      node.loop = true;
      node.connect(gain).connect(context.destination);
      node.onended = () => {
        node.disconnect();
        gain.disconnect();
      };
      const when = Math.max(earliestStart, context.currentTime);
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(level(), when, 0.09);
      node.start(when);
      source = node;
      output = gain;
    } catch {
      // Navigation may cancel a fetch. A later gesture can retry failed playback.
    } finally {
      if (token === generation) loading = null;
    }
  }
  return {
    configure(view, settings) {
      const next = view === 'room' ? 'room' : 'panel';
      volume = settings.music ? settings.musicVolume : 0;
      if (track !== next || !volume) stop();
      track = next;
      adjust();
      start();
    },
    async unlock() {
      if (!visible || !volume || !window.AudioContext) return;
      try {
        context ??= new AudioContext();
        if (context.state !== 'running') await context.resume();
        start();
      } catch {
        // Autoplay restrictions can be lifted by the next user gesture.
      }
    },
    narrating(value) {
      speaking = value;
      adjust();
    },
    show(value) {
      visible = value;
      if (visible) start();
      else stop(true);
    },
  };
}
