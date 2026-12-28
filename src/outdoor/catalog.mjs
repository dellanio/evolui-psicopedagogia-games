import { atlas } from '../atlas/catalog.mjs';
import { games } from '../catalog.mjs';
const extras = [
  ['bolinha','Onde está a bolinha?','Lembrar em que copo está a bolinha','🔴','#ffe0cf'],
  ['sombra','Adivinhe a Sombra','Encontrar a figura pelo contorno','🦋','#dce7f6'],
  ['sequencia','Sequência Musical','Tocar nas flores na ordem indicada','🌷','#f9e4b3'],
  ['montagem','Quebra-cabeça','Montar a figura peça por peça','🧩','#cfebdf'],
  ['logica','Lógica','Descobrir o que vem a seguir','🔷','#ecd9ee'],
  ['dia','Meu Dia','Ver o que vem agora e depois em um dia de exemplo','☀️','#fae6af'],
  ['sentir','Como Estou','Contar como estou me sentindo','🙂','#f9d7ce'],
  ['calma','Respira Comigo','Descansar ou acompanhar a bolha, a flor ou a estrela','🌸','#cbeadf'],
  ['frases','Minhas Frases','Juntar figuras e escolher quando falar','💬','#d6e3f8'],
  ['construcao','Construção em Dupla','Montar a ponte com o coelho ou com outra pessoa','🧱','#ffe6c7'],
].map(([id,title,goal,icon,color]) => ({id,title,goal,icon,color}));

export const learningIds = new Set(['bolinha','sombra','sequencia','montagem','logica']);
export const careIds = new Set(['dia','sentir','calma','frases']);
// The memory game is a shortcut to the hidden-card mode of Oficina dos Pares.
const memory = { ...games.find(g => g.id === 'pares'), id: 'memoria', title: 'Jogo da Memória',
  launch: 'pares', level: 2, goal: 'Virar as cartas e encontrar os pares' };
export const activities = [...games, ...extras, memory, ...atlas];
export const findActivity = id => activities.find(g => g.id === id);
export const order = ['bolinha','memoria','sombra','sequencia','montagem','logica',
  'dia','sentir','calma','frases','construcao'];
