import test from 'node:test';
import assert from 'node:assert/strict';
import {createBridge, placeBlock, companionStep} from '../src/games/construcao.mjs';

test('Construction starts a predictable turn sequence with increasing bridge sizes', () => {
  assert.deepEqual([1,2,3].map(level => createBridge(level).target.length), [4,6,8]);
  const state = createBridge(1);
  assert.equal(state.turn, 0);
  assert.equal(state.placed.length, 0);
  assert.equal(state.mode, 'solo');
});
test('Wrong piece does not change board or turn', () => {
  const state = createBridge(1);
  const wrong = state.target[0] === 'wood' ? 'stone' : 'wood';
  const result = placeBlock(state, wrong);
  assert.equal(result.status, 'try');
  assert.equal(result.state, state);
});
test('Solo play alternates a child and explicitly triggered companion', () => {
  let state = createBridge(1);
  state = placeBlock(state, state.target[0]).state;
  assert.equal(state.turn, 1);
  assert.equal(placeBlock(state, state.target[1]).status, 'wait');
  const result = companionStep(state);
  assert.equal(result.status, 'placed');
  assert.equal(result.state.turn, 0);
  assert.equal(result.state.placed.length, 2);
});
test('Local duo alternates both players and finishes together without points', () => {
  let state = createBridge(1,'duo');
  assert.equal(companionStep(state).status, 'wait');
  for (let i = 0; i < 4; i++) {
    assert.equal(state.turn, i % 2);
    const result = placeBlock(state,state.target[i]);
    assert.equal(result.status,i === 3 ? 'complete' : 'placed');
    state = result.state;
  }
  assert.equal(state.placed.length, 4);
  assert.equal(state.complete, true);
  assert.equal(placeBlock(state,'wood').status,'done');
});
