export const pages = ['Pedidos', 'Respostas', 'Lanche'];
// Only this preference is remembered. No microphone or message history.
let voiceOn = true;
try { voiceOn = globalThis.localStorage?.getItem('evolui-voice') !== 'off'; } catch {}
export function voiceEnabled() {
  return voiceOn;
}
export function rememberVoice(value) {
  voiceOn = value;
  try { globalThis.localStorage?.setItem('evolui-voice', value ? 'on' : 'off'); } catch {}
}

let current, narration;
export function onNarration(listener) {
  narration = listener;
}
export function stopSpeech() {
  const pending = current;
  current = null;
  if (pending) {
    narration?.(false);
    clearTimeout(pending.timer);
    try { pending.synth.cancel(); } catch {}
  }
}

// Call synchronously in the tap handler to keep user activation on mobile.
// Ignore late events from a previous card, including its cancellation event.
export function speak(phrase, unavailable, host = globalThis) {
  stopSpeech();
  if (!phrase) return;
  const request = {};
  current = request;
  function end(failed = false) {
    if (current !== request) return;
    stopSpeech();
    if (failed) unavailable();
  }
  try {
    const synth = host.speechSynthesis;
    if (!synth || !host.SpeechSynthesisUtterance) return end(true);
    const line = new host.SpeechSynthesisUtterance(phrase);
    request.synth = synth;
    request.line = line;
    const voices = synth.getVoices();
    const brazil = voices.filter((v) => /^pt[-_]br$/i.test(v.lang));
    const local = brazil.find((v) => v.localService) ||
      voices.find((v) => v.localService && /^pt(?:[-_]|$)/i.test(v.lang));
    if (local || brazil.length) line.voice = local || brazil[0];
    line.lang = line.voice?.lang || 'pt-BR';
    line.rate = 0.93;
    line.onerror = () => end(true);
    line.onend = () => end();
    line.onstart = () => clearTimeout(request.timer);
    // Some browsers report no voices and never fire either event.
    request.timer = setTimeout(() => end(true), 4000);
    narration?.(true);
    synth.speak(line);
  } catch {
    end(true);
  }
}
