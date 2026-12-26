import { bridge, trail } from './river.mjs';
import { routine, market } from './routine-market.mjs';
import { train } from './train.mjs';
import { garden, pairs } from './garden-pairs.mjs';
import { book } from './book.mjs';
export const builders = {
  trilhas: trail,
  construcao: bridge,
  emocoes: book,
  rotina: routine,
  mercado: market,
  estacao: train,
  jardim: garden,
  pares: pairs,
};
