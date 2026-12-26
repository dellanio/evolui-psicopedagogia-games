import { createCare, careChoices, playCare } from './care-state.mjs';
import { createLearning, learningIds, learningChoices, playLearning } from './learn-rules.mjs';
import { voiceEffect } from '../games/voz.mjs';
import { stopSpeech, voiceEnabled } from '../voice.mjs';
import { chime } from '../room/sound.mjs';

const icons = {
  quiet: '🌙', bubble: '🫧', flower: '🌸', star: '⭐', toggle: '⏯', change: '↩',
  sun: '☀️', teeth: '🪥', school: '🏫', play: '🧱', bath: '🚿', sleep: '🛏️',
  feliz: '🙂', triste: '😢', bravo: '😠', preocupado: '😟', calmo: '😌', cansado: '🥱',
  'nao-sei': '🤷', skip: '↪', needs: '🫴', food: '🍎', actions: '🧱', people: '🫂',
  places: '🏠', moods: '🙂', ajuda: '🫴', pausa: '⏸', agua: '💧', toilet: '🚽',
  hug: '🫂', mais: '➕', suco: '🧃', leite: '🥛', pao: '🍞', maca: '🍎', banana: '🍌',
  read: '📖', draw: '✏️', eat: '🍽️', mother: '👩', father: '👨', grandma: '👵',
  friend: '🧒', home: '🏡', garden: '🌳', groups: '▦', undo: '↶', clear: '×', speak: '💬',
  estrela: '⭐', coracao: '❤️', circulo: '🔵', triangulo: '🔺', rever: '↩', esconder: '🙈',
};
const puzzle = ['☀️', '☁️', '🌳', '🌷', '🚪', '🪵'];
const commands = new Set(['groups', 'undo', 'clear', 'speak', 'mute']);

function el(tag, className, text) {
  const o = document.createElement(tag);
  o.className = className;
  if (text) o.textContent = text;
  return o;
}

function example(s, row) {
  row.replaceChildren();
  const add = (name, style = '') => row.append(el('span', style, name));
  if (s.id === 'calma' && s.motif) add(icons[s.motif], 'rest-picture' + (s.moving ? ' breathe' : ''));
  if (s.id === 'frases') for (const key of s.tokens) add(icons[key]);
  if (s.id === 'bolinha') {
    for (const key of s.items) {
      const open = !s.hidden || s.open === key;
      add(icons[key] + (open ? key === s.target ? '🔴' : '–' : '?'), 'cup');
    }
  }
  if (s.id === 'sombra') add(icons[s.target], s.done ? 'shape' : 'shape silhouette');
  if (s.id === 'montagem') {
    puzzle.forEach((item, i) => add(item, s.missing[0] === i ? 'socket' : s.missing.includes(i) ? 'missing' : ''));
  }
  if (s.id === 'logica') {
    s.pattern.forEach((key, i) => add(!s.done && i === s.pattern.length - 1 ? '?' : icons[key]));
  }
  if (s.id === 'sequencia') {
    s.pattern.forEach((key, i) => add((i < s.step ? '✓' : i === s.step ? '→' : '') + icons[key],
      i === s.step ? 'socket' : ''));
  }
}

// DOM controls use the same decisions as the physical pieces. Icons duplicate
// a text clue, so an unsupported glyph or spoken prompt cannot block play.
export function mountAlternative(id, root, ctx) {
  const [create, describe, play] = learningIds.includes(id)
    ? [createLearning, learningChoices, playLearning] : [createCare, careChoices, playCare];
  let s = create(id, ctx.level);
  if (id === 'frases') s.voice = voiceEnabled();
  const board = el('section', 'garden-alternative');
  board.dataset.activity = id;
  const output = el('output', 'garden-prompt');
  output.setAttribute('aria-live', 'polite');
  const row = el('div', 'garden-example');
  row.setAttribute('aria-hidden', 'true');
  const buttons = el('div', 'garden-options');
  const tools = el('div', 'garden-actions');
  board.append(output, row, buttons, tools);
  root.replaceChildren(board);

  function draw(focusKey) {
    const { prompt, choices } = describe(s);
    output.textContent = prompt;
    example(s, row);
    buttons.replaceChildren();
    tools.replaceChildren();
    let keep;
    for (const opt of choices) {
      const button = el('button', 'garden-pick');
      button.type = 'button';
      button.dataset.key = opt.key;
      button.disabled = !!opt.disabled;
      if (opt.selected != null) button.setAttribute('aria-pressed', String(opt.selected));
      const pic = opt.key === 'mute' ? (s.voice ? '🔊' : '🔇')
        : opt.key.startsWith('peca-') ? puzzle[Number(opt.key.slice(5))] : icons[opt.key];
      const icon = el('span', 'garden-icon', pic);
      icon.setAttribute('aria-hidden', 'true');
      button.append(icon, opt.label);
      const command = id === 'frases' && commands.has(opt.key);
      (command ? tools : buttons).append(button);
      if (!button.disabled && opt.key === focusKey) keep = button;
      button.onclick = e => {
        if (['frases', 'calma', 'sequencia'].includes(id)) e.stopPropagation();
        const result = play(s, opt.key);
        s = result.next;
        ctx.feedback(result.miss ? result.hint : '');
        if (id === 'frases') voiceEffect(opt.key, result, ctx.feedback);
        if (result.tone) chime(ctx.settings.sound, result.tone, ctx.settings.volume);
        draw(e.detail === 0 ? opt.key : '');
        if (s.done) ctx.complete(describe(s).prompt);
      };
    }
    if (focusKey && !s.done) (keep || board.querySelector('button:enabled'))?.focus();
  }
  draw();
  return () => {
    if (id === 'frases') stopSpeech();
    board.remove();
  };
}
