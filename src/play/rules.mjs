import { learningIds, careIds } from '../outdoor/catalog.mjs';
import { createLearning, playLearning } from '../outdoor/learn-rules.mjs';
import { createCare, playCare } from '../outdoor/care-state.mjs';
import { createBridge, placeBlock, companionStep } from '../games/construcao.mjs';
// The WebGL toys and the accessible list share the original, pure game rules.
import { createGarden, gardenAction } from '../games/jardim.mjs';
import { createPairState, chooseCard, retryPair } from '../games/pares.mjs';
import { createStation, placePiece } from '../games/estacao.mjs';
import { createRoutine, placeStep } from '../games/rotina.mjs';
import { createMercado, mercadoAction } from '../games/mercado.mjs';
import { createHistoria, historiaAction } from '../games/emocoes.mjs';
import { createVoice, playVoice } from '../games/voz.mjs';
import { createTrail, visitPoint } from '../games/trilhas.mjs';

const builders = {
  jardim: createGarden,
  pares: createPairState,
  estacao: createStation,
  rotina: createRoutine,
  mercado: createMercado,
  emocoes: createHistoria,
  voz: createVoice,
  construcao: createBridge,
  trilhas: createTrail,
};
export function start(id, level, mode) {
  if (learningIds.has(id)) return createLearning(id, level);
  if (careIds.has(id)) return createCare(id, level);
  const initial = builders[id](level);
  if (id === 'construcao' && mode === 'duo') initial.mode = mode;
  if (id === 'estacao' && level === 3) {
    // Leave a visible prefix to infer the alternating pattern.
    initial.placements = { 'slot-0': 'piece-0', 'slot-1': 'piece-1', 'slot-2': 'piece-2' };
  }
  return { ...initial, level, id, done: false, phase: 'feeling' };
}
export function play(s, key) {
  let next = s,
    hint = '',
    miss = false;
  const update = (data) => {
    next = { ...s, ...data };
  };
  function apply(result) {
    if (['try', 'mismatch'].includes(result.status)) {
      miss = true;
      return;
    }
    update({ ...result.state, done: result.status === 'complete' });
  }
  if (s.done && !(s.id === 'rotina' && key === 'undo')) return { next, hint, miss };
  if (learningIds.has(s.id)) return playLearning(s, key);
  if (careIds.has(s.id)) return playCare(s, key);
  const [action, value] = key.split(':');
  switch (s.id) {
    case 'estacao':
      if (action === 'piece') {
        if (!s.pieces.some((p) => p.id === value) || Object.values(s.placements).includes(value)) break;
        update({ choice: s.choice === value ? null : value });
        hint = next.choice ? 'Toque em um encaixe.' : 'Escolha uma peça.';
      } else if (action === 'slot') {
        if (!s.choice) {
          miss = true;
          hint = 'Escolha uma peça primeiro.';
          break;
        }
        apply(placePiece(s, s.choice, value));
        if (!miss) update({ ...next, choice: null });
        hint = miss ? 'Tente outro encaixe.' : 'Peça encaixada.';
      }
      break;
    case 'jardim':
      update(gardenAction(s, { type: action, index: Number(value) }));
      hint =
        action === 'flower'
          ? next.flowers[value]?.open
            ? 'A flor se abriu.'
            : 'A flor se fechou.'
          : next.tool === 'water'
            ? 'Toque na flor para regar.'
            : 'Explore as flores.';
      break;
    case 'pares':
      if (action === 'retry') update(retryPair(s));
      else if (action === 'card') {
        const a = chooseCard(s, value);
        update({ ...a, done: a.result === 'complete' });
        miss = a.result === 'retry';
        hint = miss ? 'Tente outro par.' : a.result === 'match' ? 'Par encontrado.' : 'Escolha outra carta.';
      }
      break;
    case 'rotina': {
      const n = Object.keys(s.placements).length;
      if (action === 'undo' && n > 0) {
        const placements = { ...s.placements };
        delete placements[n - 1];
        update({ placements, done: false });
      } else if (action === 'step') {
        apply(placeStep(s, value, n));
        hint = miss ? 'O que acontece antes?' : 'Passo guardado.';
      }
      break;
    }
    case 'mercado':
      update(mercadoAction(s, { type: action, id: value }));
      if (action === 'choose') {
        miss = next.selection === s.selection;
        hint = miss
          ? 'A cesta está cheia. Toque em um item para retirá-lo.'
          : next.selection.includes(value)
            ? 'Na cesta.'
            : 'Fora da cesta.';
      }
      if (action === 'refuse') hint = 'Tudo bem não comprar.';
      break;
    case 'emocoes':
      if (action === 'review') update({ phase: 'feeling' });
      if (action === 'emotion') update(historiaAction(s, { type: action, id: value }));
      if (action === 'continue' && s.emotions.length) update({ phase: 'care' });
      if (action === 'care' && s.phase === 'care') {
        const chosen = historiaAction(s, { type: 'care', id: value });
        update({ ...chosen, phase: 'result' });
      }
      if (action === 'next' && s.phase === 'result') {
        update({ ...historiaAction(s, { type: 'next' }), phase: 'feeling' });
      }
      break;
    case 'construcao':
      if (action === 'mode') update({ mode: s.mode === 'solo' ? 'duo' : 'solo' });
      if (action === 'block') apply(placeBlock(s, value));
      if (action === 'partner') apply(companionStep(s));
      hint = miss ? 'Procure a forma que falta.' : next.turn ? 'Vez do parceiro.' : 'Sua vez.';
      break;
    case 'voz':
      return playVoice(s, key);
    case 'trilhas':
      if (action === 'point') apply(visitPoint(s, Number(value)));
      hint = miss ? 'Toque na próxima pegada.' : 'A tartaruga avançou.';
  }
  return {
    next,
    miss,
    hint: next.done
      ? next.refused
        ? 'Tudo bem não comprar.'
        : 'Pronto! Você pode brincar de novo ou voltar.'
      : hint,
  };
}
