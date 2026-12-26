import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStation, placePiece } from '../src/games/estacao.mjs';
import { createRoutine, placeStep } from '../src/games/rotina.mjs';

test('estação: nível inicial apresenta três formas e aceita a forma correta', () => {
  const state = createStation(1);
  assert.equal(state.slots.length, 3);
  const slot = state.slots[0];
  const piece = state.pieces.find(p => p.shape === slot.shape);
  const result = placePiece(state, piece.id, slot.id);
  assert.equal(result.status, 'placed');
  assert.equal(result.state.placements[slot.id], piece.id);
  assert.deepEqual(state.placements, {});
});

test('estação: nível dois exige cor e forma, sem punir erro', () => {
  const state = createStation(2);
  const slot = state.slots[0];
  const wrong = state.pieces.find(p => p.shape === slot.shape && p.color !== slot.color);
  assert.ok(wrong);
  assert.equal(placePiece(state, wrong.id, slot.id).status, 'mismatch');
  assert.equal(placePiece(state, wrong.id, slot.id).state, state);
});

test('estação: nível três completa padrão e impede reaproveitar uma peça', () => {
  let state = createStation(3);
  assert.ok(state.slots.length >= 5);
  const firstSlot = state.slots[0];
  const firstPiece = state.pieces.find(p => p.shape === firstSlot.shape && p.color === firstSlot.color);
  state = placePiece(state, firstPiece.id, firstSlot.id).state;
  assert.equal(placePiece(state, firstPiece.id, state.slots[1].id).status, 'occupied');
  for (const slot of state.slots.slice(1)) {
    const piece = state.pieces.find(p => p.shape === slot.shape && p.color === slot.color && !Object.values(state.placements).includes(p.id));
    const result = placePiece(state, piece.id, slot.id);
    state = result.state;
    if (slot.id === state.slots.at(-1).id) assert.equal(result.status, 'complete');
  }
  assert.equal(Object.keys(state.placements).length, state.slots.length);
});

test('rotina: cartões vêm fora de ordem; erro preserva estado e pode ser corrigido', () => {
  const state = createRoutine(1);
  assert.equal(state.steps.length, 3);
  assert.notEqual(state.cards[0].id, state.steps[0].id);
  const incorrect = placeStep(state, state.steps[1].id, 0);
  assert.equal(incorrect.status, 'mismatch');
  assert.equal(incorrect.state, state);
  const correct = placeStep(state, state.steps[0].id, 0);
  assert.equal(correct.status, 'placed');
  assert.deepEqual(correct.state.placements, {0: state.steps[0].id});
});

test('rotina: níveis variam contexto e completam a sequência sem reutilizar cartão', () => {
  for (const level of [1, 2, 3]) {
    let state = createRoutine(level);
    assert.ok(state.steps.length === level + 2);
    const first = state.steps[0];
    state = placeStep(state, first.id, 0).state;
    assert.equal(placeStep(state, first.id, 1).status, 'occupied');
    for (const [index, step] of state.steps.entries()) {
      if (!index) continue;
      const result = placeStep(state, step.id, index);
      state = result.state;
      if (index === state.steps.length - 1) assert.equal(result.status, 'complete');
    }
    assert.equal(Object.keys(state.placements).length, state.steps.length);
  }
});

test('rotina e estação: identificadores inválidos não corrompem estado', () => {
  const routine = createRoutine(1);
  assert.equal(placeStep(routine, 'inexistente', 0).state, routine);
  assert.equal(placeStep(routine, routine.steps[0].id, 99).state, routine);
  const station = createStation(1);
  assert.equal(placePiece(station, 'inexistente', station.slots[0].id).state, station);
  assert.equal(placePiece(station, station.pieces[0].id, 'inexistente').state, station);
});
