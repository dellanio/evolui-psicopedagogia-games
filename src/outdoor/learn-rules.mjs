// All randomness happens at the start of a round. Repaints and orientation
// changes preserve the same problem, and a miss never removes earlier work.
export const learningIds = ['bolinha', 'sombra', 'sequencia', 'montagem', 'logica'];
export const symbols = {
  estrela: 'estrela', coracao: 'coração', circulo: 'círculo', triangulo: 'triângulo',
};
export const objects = {
  maca: ['Maçã', 'fruta redonda com uma folha'],
  banana: ['Banana', 'fruta comprida e curvada'],
  pao: ['Pão', 'pãozinho oval e inclinado'],
  leite: ['Leite', 'garrafa com gargalo e tampa'],
  suco: ['Suco', 'copo com canudo e uma rodela de laranja'],
};
export const puzzleNames = ['Sol', 'Nuvem', 'Copa da árvore', 'Flores', 'Porta da escola', 'Tronco da árvore'];
const tones = { estrela: 330, coracao: 392, circulo: 440, triangulo: 523.25 };
const keys = Object.keys(symbols);

function shuffle(values, rng) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createLearning(id, level = 1, rng = Math.random) {
  const base = { id, level, done: false };
  const count = level + 1;
  switch (id) {
    case 'bolinha':
      return { ...base, items: keys.slice(0, count), target: keys[Math.floor(rng() * count)], hidden: false, open: null };
    case 'sombra': {
      const items = shuffle(Object.keys(objects), rng).slice(0, count);
      return { ...base, items, target: items[Math.floor(rng() * count)] };
    }
    case 'logica': {
      const items = shuffle(keys, rng).slice(0, count);
      const [a, b, c] = shuffle(items, rng);
      const motif = level === 1 ? [a, b] : level === 2 ? [a, a, b] : [a, b, c];
      const pattern = motif.concat(motif);
      return { ...base, items, pattern, target: pattern.at(-1) };
    }
    case 'sequencia': {
      const items = keys.slice(0, count);
      const pattern = shuffle(items, rng);
      if (level === 3) pattern.push(pattern[1]);
      return { ...base, items, pattern, step: 0 };
    }
    case 'montagem': {
      const parts = shuffle([0, 1, 2, 3, 4, 5], rng).slice(0, level * 2);
      return { ...base, items: shuffle(parts, rng), missing: parts };
    }
    default:
      throw Error('Atividade desconhecida');
  }
}

const completed = {
  bolinha: 'Você achou a bolinha!',
  sombra: 'É a mesma figura!',
  sequencia: 'Todas as flores acesas!',
  montagem: 'A escola ficou pronta!',
  logica: 'A fileira está completa!',
};

export function headline(s) {
  if (s.done) return completed[s.id];
  switch (s.id) {
    case 'bolinha': return s.hidden ? 'Onde está a bolinha?' : 'Olhe onde está a bolinha';
    case 'sombra': return 'De quem é a sombra?';
    case 'sequencia': return 'Toque nas flores em ordem';
    case 'montagem': return 'Ache a peça indicada pela seta';
    case 'logica': return 'Qual figura vem depois?';
  }
}

export function learningChoices(s) {
  const prompt = headline(s);
  if (s.done) return { prompt, choices: [] };
  switch (s.id) {
    case 'bolinha':
      return s.hidden ? {
        prompt, choices: [
          ...s.items.map((key) => ({ key, label: 'Copo com ' + symbols[key] + (s.open === key ? ', vazio' : '') })),
          { key: 'rever', label: 'Ver de novo' },
        ],
      } : {
        prompt: 'A bolinha está no copo com ' + symbols[s.target] + '.',
        choices: [{ key: 'esconder', label: 'Esconder' }],
      };
    case 'sombra':
      return {
        prompt: 'Procure o contorno de ' + objects[s.target][1] + '.',
        choices: s.items.map((key) => ({ key, label: objects[key][0] })),
      };
    case 'sequencia':
      return {
        prompt: 'Toque na flor com ' + symbols[s.pattern[s.step]] + '. ' +
          (s.step + 1 < s.pattern.length ? 'Depois, ' + s.pattern.slice(s.step + 1).map((key) => symbols[key]).join(', ') + '.' : ''),
        choices: s.items.map((key) => ({ key, label: 'Flor com ' + symbols[key] })),
      };
    case 'montagem':
      return {
        prompt: 'Encaixe a peça “' + puzzleNames[s.missing[0]] + '”.',
        choices: s.items.filter((i) => s.missing.includes(i)).map((i) => ({ key: 'peca-' + i, label: puzzleNames[i] })),
      };
    case 'logica':
      return {
        prompt: 'A fileira mostra ' + s.pattern.slice(0, -1).map((key) => symbols[key]).join(', ') + '. Qual figura vem depois?',
        choices: s.items.map((key) => ({ key, label: symbols[key][0].toUpperCase() + symbols[key].slice(1) })),
      };
  }
}

export function playLearning(s, key) {
  const result = (patch, miss = false, hint = '', tone) => {
    const next = patch ? { ...s, ...patch } : s;
    return { next, miss, hint: hint || learningChoices(next).prompt, ...(tone ? { tone } : {}) };
  };
  if (!learningChoices(s).choices.some((v) => v.key === key)) return result();
  switch (s.id) {
    case 'bolinha':
      if (key === 'esconder' || key === 'rever') return result({ hidden: !s.hidden, open: null });
      if (key !== s.target) return result({ open: key }, true, 'Esse copo está vazio. Escolha outro ou veja de novo.');
      return result({ done: true, open: key });
    case 'sombra':
      return key === s.target ? result({ done: true }) : result(null, true, 'Observe o contorno da sombra.');
    case 'sequencia':
      if (key !== s.pattern[s.step]) return result(null, true, 'Veja a flor marcada com a seta.');
      return result({ step: s.step + 1, done: s.step + 1 === s.pattern.length }, false, '', tones[key]);
    case 'montagem': {
      if (key !== 'peca-' + s.missing[0]) return result(null, true, 'Procure a imagem no espaço com a seta.');
      const missing = s.missing.slice(1);
      return result({ missing, done: missing.length === 0 });
    }
    case 'logica':
      return key === s.target ? result({ done: true }) : result(null, true, 'Olhe como as figuras se repetem.');
  }
}
