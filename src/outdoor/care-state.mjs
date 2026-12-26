// These activities are open-ended. The current choice lives only in this state.
export const feelings = {
  feliz: 'Feliz', calmo: 'Calmo', triste: 'Triste',
  bravo: 'Bravo', preocupado: 'Preocupado', cansado: 'Cansado',
};
const rest = { quiet: 'Silêncio', bubble: 'Bolha', flower: 'Flor', star: 'Estrela' };
export const day = [
  ['sun', 'Acordar', '07:00'], ['teeth', 'Escovar', '07:15'],
  ['school', 'Escola', '08:00'], ['play', 'Brincar', '15:00'],
  ['bath', 'Banho', '18:00'], ['sleep', 'Dormir', '20:30'],
];

const groups = {
  needs: ['Preciso', 'ajuda', 'pausa', 'agua', 'toilet', 'hug', 'mais'],
  food: ['Lanche', 'agua', 'suco', 'leite', 'pao', 'maca', 'banana'],
  actions: ['Ações', 'play', 'read', 'draw', 'eat', 'bath', 'sleep'],
  people: ['Pessoas', 'mother', 'father', 'grandma', 'friend'],
  places: ['Lugares', 'home', 'school', 'garden', 'toilet'],
  moods: ['Como estou', ...Object.keys(feelings)],
};
const words = {
  ...feelings, agua: 'Água', suco: 'Suco', leite: 'Leite', pao: 'Pão', maca: 'Maçã', banana: 'Banana',
  ajuda: 'Ajuda', pausa: 'Pausa', mais: 'Mais', toilet: 'Banheiro', hug: 'Abraço',
  play: 'Brincar', read: 'Ler', draw: 'Desenhar', eat: 'Comer', bath: 'Banho', sleep: 'Dormir',
  mother: 'Mamãe', father: 'Papai', grandma: 'Vovó', friend: 'Amigo',
  home: 'Casa', school: 'Escola', garden: 'Jardim',
};
const requests = {
  pausa: 'uma pausa', hug: 'um abraço', banana: 'uma banana', maca: 'uma maçã', bath: 'tomar banho',
};
const withPeople = { mother: 'a mamãe', father: 'o papai', grandma: 'a vovó', friend: 'meu amigo' };
const places = {
  garden: ['ao jardim', 'no jardim'], school: ['à escola', 'na escola'],
  toilet: ['ao banheiro', 'no banheiro'], home: ['para casa', 'em casa'],
};

function list(items) {
  return items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' e ' + items.at(-1);
}

// Keep up to three pictograms in order. Attach a person or place to an action
// where that reads naturally, preserving separate requests in other cases.
export function phraseOf(tokens) {
  const clauses = [];
  for (const key of tokens) {
    const last = clauses.at(-1);
    const kind = key in feelings ? 'feel' : key === 'ajuda' ? 'need'
      : key in withPeople ? 'person' : key in places ? 'place'
        : groups.actions.includes(key) ? 'action' : 'want';
    const part = key in withPeople ? withPeople[key]
      : key in places ? places[key][0] : requests[key] ?? words[key].toLowerCase();
    if (kind === 'person' && ['action', 'place', 'want'].includes(last?.kind) && !last.with) {
      last.with = ' com ' + part;
    } else if (kind === 'place' && ['action', 'need', 'person', 'want'].includes(last?.kind) && !last.where) {
      last.where = ' ' + places[key][1];
    } else if (['pao','banana','maca'].includes(key) && last?.parts.at(-1) === 'comer') {
      last.parts[last.parts.length - 1] += ' ' + part;
    } else if (kind === 'want' && last?.parts.at(-1) === 'mais') {
      last.parts[last.parts.length - 1] += ' ' + words[key].toLowerCase();
    } else if (last?.kind === kind && !last.where && !last.with && kind !== 'need') {
      last.parts.push(part);
    } else clauses.push({ kind, parts: [part] });
  }
  const start = {
    feel: 'Estou ', want: 'Quero ', action: 'Quero ', need: 'Preciso de ', place: 'Quero ir ', person: 'Quero ver ',
  };
  return clauses.map(c => start[c.kind] + list(c.parts) + (c.where || '') + (c.with || '') + '.').join(' ');
}

export function createCare(id, level = 1) {
  const base = { id, level, done: false };
  if (id === 'calma') return { ...base, motif: '', moving: false };
  if (id === 'sentir') return { ...base, feelings: [], skipped: false };
  if (id === 'dia') return { ...base, marked: [] };
  if (id === 'frases') return { ...base, voice: true, category: '', tokens: [], phrase: '', notice: '' };
  throw new RangeError('Atividade desconhecida');
}

export function nowNext(s) {
  return day.filter(([key]) => !s.marked.includes(key)).slice(0, 2);
}
const choice = (key, label, selected, disabled = false) => ({ key, label, selected, disabled });

export function careChoices(s) {
  if (s.id === 'calma') {
    if (!s.motif) return {
      prompt: 'Como quer descansar?',
      choices: Object.entries(rest).map(([key, name]) => choice(key, name)),
    };
    const choices = [choice('change', 'Trocar')];
    if (s.motif !== 'quiet') choices.push(choice('toggle', s.moving ? 'Parar' : 'Continuar'));
    return { prompt: s.motif === 'quiet' ? 'No seu tempo' : s.moving ? 'Respire no seu ritmo' : 'Em pausa', choices };
  }
  if (s.id === 'sentir') {
    const names = { ...feelings, 'nao-sei': 'Não sei' };
    return {
      prompt: s.skipped ? 'Tudo bem. Você pode voltar quando quiser.'
        : s.feelings.length ? list(s.feelings.map((key,i) => i ? names[key].toLowerCase() : names[key])) : 'Como estou agora?',
      choices: [...Object.entries(names).map(([key, name]) => choice(key, name, s.feelings.includes(key))),
        choice('skip', 'Pular')],
    };
  }
  if (s.id === 'dia') {
    const [now, next] = nowNext(s);
    return {
      prompt: (now ? 'Agora, ' + now[1] + '.' : 'Fim do dia.') + (next ? ' Depois, ' + next[1] + '.' : ''),
      choices: day.map(([key, name, time]) => choice(key, time + ' · ' + name, s.marked.includes(key))),
    };
  }
  const ready = !!s.tokens.length;
  const menu = s.category
    ? groups[s.category].slice(1).map(key => choice(key, words[key], undefined, s.tokens.length >= 3))
    : Object.entries(groups).map(([key, group]) => choice(key, group[0]));
  const tools = [
    choice('groups', 'Grupos', undefined, !s.category),
    choice('undo', 'Desfazer', undefined, !ready),
    choice('clear', 'Limpar', undefined, !ready),
    choice('mute', s.voice ? 'Voz ligada' : 'Voz desligada', s.voice),
    choice('speak', 'Falar', undefined, !ready || !s.voice),
  ];
  return {
    prompt: s.phrase || (s.category ? groups[s.category][0] + ' · Escolha uma figura' : 'Escolha um grupo'),
    choices: [...menu, ...tools],
  };
}

function flip(keys, key) {
  return keys.includes(key) ? keys.filter(x => x !== key) : [...keys, key];
}
export function playCare(s, key) {
  const available = careChoices(s).choices.find(c => c.key === key && !c.disabled);
  if (!available) return { next: s, miss: false, hint: '', utterance: '' };
  let next = { ...s }, utterance = '';
  if (s.id === 'calma') {
    if (key === 'toggle') next.moving = !s.moving;
    else {
      next.motif = key === 'change' ? '' : key;
      next.moving = !!next.motif && key !== 'quiet';
    }
  } else if (s.id === 'sentir') {
    next.skipped = key === 'skip';
    if (next.skipped) next.feelings = [];
    else if (key === 'nao-sei') next.feelings = s.feelings.includes(key) ? [] : [key];
    else next.feelings = flip(s.feelings.filter(x => x !== 'nao-sei'), key);
  } else if (s.id === 'dia') {
    next.marked = flip(s.marked, key);
  } else {
    next.notice = '';
    if (key === 'groups') next.category = '';
    else if (key === 'undo') next.tokens = s.tokens.slice(0, -1);
    else if (key === 'clear') next.tokens = [];
    else if (key === 'mute') next.voice = !s.voice;
    else if (key === 'speak') utterance = s.phrase;
    else if (key in groups) next.category = key;
    else next.tokens = [...s.tokens, key];
    next.phrase = phraseOf(next.tokens);
  }
  const hint = key === 'mute' ? (next.voice ? 'Voz ligada' : 'Voz desligada') : careChoices(next).prompt;
  return { next, miss: false, hint, utterance };
}
