import { rememberVoice, speak, stopSpeech, voiceEnabled } from '../voice.mjs';

export const messages = {
  agua:   ['Água',  'Quero água.',       '💧'],
  ajuda:  ['Ajuda', 'Preciso de ajuda.', '🫴❤️'],
  pausa:  ['Pausa', 'Quero uma pausa.',  '⏸️'],
  sim:    ['Sim',   'Sim.',              '✅'],
  nao:    ['Não',   'Não quero.',        '✋'],
  mais:   ['Mais',  'Quero mais.',       '➕'],
  suco:   ['Suco',  'Quero suco.',       '🧃'],
  leite:  ['Leite', 'Quero leite.',      '🥛'],
  pao:    ['Pão',   'Quero pão.',        '🍞'],
  maca:   ['Maçã',  'Quero uma maçã.',   '🍎'],
  banana: ['Banana','Quero uma banana.', '🍌'],
};
const requests = ['agua', 'ajuda', 'pausa'];
const choices = [requests, [...requests, 'sim', 'nao', 'mais'], ['agua', 'suco', 'leite', 'pao', 'maca', 'banana']];
export const voiceError = 'Voz indisponível neste aparelho.';
export const prompt = 'Toque em uma figura';
export const actions = ['mute', 'repeat', 'clear'];
export function word(s, key) {
  if (key === 'mute') return s.voice ? 'Voz ligada' : 'Voz desligada';
  if (key === 'repeat') return 'Repetir';
  if (key === 'clear') return 'Limpar';
  return messages[key][0];
}
export function createVoice(level = 1) {
  return { level, keys: choices[level - 1], selected: '', phrase: '', voice: true };
}
export function playVoice(s, key) {
  let next = s, utterance = '', hint = '';
  if (s.keys.includes(key)) {
    next = { ...s, selected: key, phrase: messages[key][1] };
    hint = next.phrase;
    if (s.voice) utterance = next.phrase;
  } else if (key === 'mute') {
    next = { ...s, voice: !s.voice };
    hint = word(next, 'mute');
  } else if (key === 'clear') {
    next = { ...s, selected: '', phrase: '' };
    hint = prompt;
  } else if (key === 'repeat') {
    hint = !s.phrase ? prompt : s.voice ? s.phrase : 'Ligue a voz para repetir.';
    if (s.voice) utterance = s.phrase;
  }
  return { next, hint, miss: false, utterance };
}

// Both the Three.js station and the lightweight view use these same effects.
export function voiceEffect(key, result, notify) {
  if (key === 'mute') rememberVoice(result.next.voice);
  if (result.utterance) speak(result.utterance, () => notify(voiceError));
  else stopSpeech();
}

export function mount(root, ctx) {
  const wrap = document.createElement('section');
  wrap.className = 'voice-board';
  let state = { ...createVoice(ctx.level), voice: voiceEnabled() };
  const output = document.createElement('output');
  output.textContent = prompt;
  const cards = document.createElement('div');
  cards.className = 'voice-cards';
  const bar = document.createElement('div');
  bar.className = 'voice-bar';
  wrap.append(output, cards, bar);
  root.replaceChildren(wrap);
  function update() {
    output.textContent = state.phrase || prompt;
    for (const b of cards.children) b.setAttribute('aria-pressed', String(state.selected === b.dataset.key));
    for (const b of bar.children) {
      const key = b.dataset.key;
      b.textContent = word(state, key);
      if (key === 'mute') b.setAttribute('aria-pressed', String(state.voice));
      else b.disabled = !state.phrase || (key === 'repeat' && !state.voice);
    }
  }
  for (const key of [...state.keys, ...actions]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.key = key;
    if (state.keys.includes(key)) {
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = messages[key][2];
      b.append(icon, word(state, key));
      cards.append(b);
    } else bar.append(b);
    b.onclick = () => {
      const result = playVoice(state, key);
      state = result.next;
      ctx.feedback(key === 'mute' ? result.hint : '');
      update();
      voiceEffect(key, result, ctx.feedback);
    };
  }
  update();
  return () => {
    stopSpeech();
    wrap.remove();
  };
}
