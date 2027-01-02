export const commands = [
  'bater palmas devagar',
  'tocar no seu nariz',
  'levantar os braços',
  'bater um pé',
  'pegar um brinquedo',
];

export const choices = ['Sozinho', 'Com ajuda', 'Não desta vez'];
export const start = () => ({ status: 'playing', marks: [] });

export function mark(state, choice) {
  if (state.status !== 'playing') return state;
  if (choice === 'Parar') return { ...state, status: 'incomplete' };
  if (!choices.includes(choice)) return state;
  const marks = [...state.marks, choice];
  return { marks, status: marks.length === commands.length ? 'complete' : 'playing' };
}
