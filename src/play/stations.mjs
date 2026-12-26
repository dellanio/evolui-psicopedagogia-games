import { bridge } from '../outdoor/bridge.mjs';
import { careIds, learningIds } from '../outdoor/catalog.mjs';
import { learningBoard } from '../outdoor/learn.mjs';
import { careBoard } from '../outdoor/care.mjs';
import { voiceBoard } from './voice-board.mjs';
import { trail } from './river.mjs';
import { routine, market } from './routine-market.mjs';
import { train } from './train.mjs';
import { garden, pairs } from './garden-pairs.mjs';
import { book } from './book.mjs';
export const builders = {
  ...Object.fromEntries([...learningIds].map(id => [id, learningBoard])),
  ...Object.fromEntries([...careIds].map(id => [id, careBoard])),
  construcao: bridge,
  trilhas: trail,
  voz: voiceBoard,
  emocoes: book,
  rotina: routine,
  mercado: market,
  estacao: train,
  jardim: garden,
  pares: pairs,
};
