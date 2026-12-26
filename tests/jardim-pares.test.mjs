import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGarden, gardenAction } from '../src/games/jardim.mjs';
import { createCards, createPairState, chooseCard, retryPair } from '../src/games/pares.mjs';

test('jardim começa com três flores fechadas e sem vento', () => {
  const garden = createGarden(1);
  assert.equal(garden.flowers.length, 3);
  assert(garden.flowers.every(f => !f.open && !f.watered));
  assert.equal(garden.wind, false);
});
test('toque desabrocha e permite repetir sem encerrar o jardim', () => {
  const garden = createGarden(1);
  const first = gardenAction(garden, {type:'flower', index:0});
  assert.equal(first.flowers[0].open, true);
  assert.equal(garden.flowers[0].open, false);
  const second = gardenAction(first, {type:'flower', index:0});
  assert.equal(second.flowers[0].open, false);
});
test('regar uma flor a abre e vento pode ser ligado e desligado', () => {
  const garden = gardenAction(createGarden(2), {type:'water'});
  const wet = gardenAction(garden, {type:'flower', index:1});
  assert.equal(wet.flowers[1].open, true);
  assert.equal(wet.flowers[1].watered, true);
  assert.equal(wet.tool, 'water');
  assert.equal(gardenAction(wet, {type:'wind'}).wind, true);
  assert.equal(gardenAction(gardenAction(wet, {type:'wind'}), {type:'wind'}).wind, false);
});
test('jardim rejeita índice inválido e nível desconhecido com segurança', () => {
  const garden = createGarden(99);
  assert.equal(garden.flowers.length, 3);
  assert.equal(gardenAction(garden, {type:'flower',index:-1}), garden);
});
test('pares têm dois cartões por grupo em todos os níveis', () => {
  for (const level of [1,2,3]) {
    const cards = createCards(level, () => 0.5);
    const pairs = new Map();
    assert.equal(cards.length, level===1?4:6);
    cards.forEach(c => pairs.set(c.pairId, (pairs.get(c.pairId) || 0) + 1));
    assert([...pairs.values()].every(count => count === 2));
    assert.equal(new Set(cards.map(c => c.id)).size, cards.length);
  }
});
test('nível 1 usa cartões visíveis e nível 2 memória de seis cartas', () => {
  assert.equal(createPairState(1).cards.length,4);
  const state = createPairState(2);
  assert.equal(state.cards.length,6);
  assert.equal(state.visible,false);
  assert.equal(createPairState(1).visible,true);
});
test('nível 3 usa associações entre imagens diferentes, sem adivinhação por cor', () => {
  const cards = createCards(3, () => .5);
  assert.equal(cards.length,6);
  for (const c of cards) {
    const partner = cards.find(o => o.id !== c.id && o.pairId === c.pairId);
    assert.notEqual(c.label, partner.label);
  }
});
test('par incorreto mantém ambas as imagens visíveis até nova escolha, sem perda', () => {
  const state = createPairState(2, () => .5);
  const first = state.cards[0], wrong = state.cards.find(c => c.pairId !== first.pairId);
  let next = chooseCard(state, first.id);
  next = chooseCard(next, wrong.id);
  assert.deepEqual(next.selected,[first.id, wrong.id]);
  assert.equal(next.result,'retry');
  assert.deepEqual(next.matched,[]);
  assert.deepEqual(retryPair(next).selected,[]);
  const partner = state.cards.find(c => c.pairId===first.pairId && c.id!==first.id);
  assert.deepEqual(chooseCard(next, partner.id).selected,[partner.id]);
});
test('par correto fica encontrado e completar exige encontrar todos', () => {
  let state = createPairState(1,()=>.5);
  const id = state.cards[0].pairId;
  const [a,b] = state.cards.filter(c=>c.pairId===id);
  state = chooseCard(chooseCard(state,a.id),b.id);
  assert.deepEqual(state.matched,[a.id,b.id]);
  assert.equal(state.result,'match');
  assert.equal(chooseCard(state,a.id),state);
  const [c,d] = state.cards.filter(card=>card.pairId!==id);
  state = chooseCard(chooseCard(state,c.id),d.id);
  assert.equal(state.result,'complete');
  assert.equal(state.matched.length,state.cards.length);
});
test('selecionar o mesmo cartão não cria um par', () => {
  const state = createPairState(1,()=>.5);
  const id = state.cards[0].id;
  const next = chooseCard(chooseCard(state,id),id);
  assert.deepEqual(next.selected,[]);
  assert.equal(next.matched.length,0);
});
