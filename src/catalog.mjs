export const games = Object.freeze([
  {
    id: 'jardim',
    title: 'Jardim Sensorial',
    object: 'Vaso de flores',
    goal: 'Explorar cores, formas e reações',
    icon: '🌻',
    color: '#cff0d1',
  },
  {
    id: 'pares',
    title: 'Oficina dos Pares',
    object: 'Cartas de animais',
    goal: 'Descobrir quais figuras combinam',
    icon: '🦊',
    color: '#f9d0a6',
  },
  {
    id: 'estacao',
    title: 'Estação das Formas',
    object: 'Trem de madeira',
    goal: 'Encaixar formas e completar padrões',
    icon: '🚂',
    color: '#d3e6fa',
  },
  {
    id: 'rotina',
    title: 'Minha Rotina',
    object: 'Quadro da rotina',
    goal: 'Organizar os passos do dia',
    icon: '🪥',
    color: '#f1e5b0',
  },
  {
    id: 'mercado',
    title: 'Mercado das Escolhas',
    object: 'Banca de frutas',
    goal: 'Escolher, pedir, recusar e comunicar',
    icon: '🍎',
    color: '#f8d5b5',
  },
  {
    id: 'emocoes',
    title: 'Histórias e Emoções',
    object: 'Livro de histórias',
    goal: 'Explorar sentimentos e cuidado',
    icon: '📖',
    color: '#e5d8f4',
  },
  {
    id: 'voz',
    title: 'Minha Voz',
    object: 'Passarinho com balão de fala',
    goal: 'Tocar em uma figura para dizer o que quero',
    icon: '💬',
    color: '#ccece2',
  },
  {
    id: 'trilhas',
    title: 'Trilhas e Desenhos',
    object: 'Tartaruga e trilha',
    goal: 'Encontrar caminhos e desenhar',
    icon: '🐢',
    color: '#fce5b6',
  },
]);
export function normalizeSettings(value) {
  return { level: [1, 2, 3].includes(value?.level) ? value.level : 1, motion: value?.motion === true };
}
export function routeGame(id) {
  return games.find((g) => g.id === id) ?? null;
}

export function roomSettings(value) {
  return {
    ...normalizeSettings(value),
    music: value?.music === true,
    musicVolume: Number.isFinite(value?.musicVolume) ? Math.max(0, Math.min(1, value.musicVolume)) : 0.2,
    sound: value?.sound === true,
    volume: Number.isFinite(value?.volume) ? Math.max(0, Math.min(1, value.volume)) : 0.5,
    animate: value?.animate === true,
    mode: value?.mode === 'livre' ? 'livre' : 'assistido',
  };
}
