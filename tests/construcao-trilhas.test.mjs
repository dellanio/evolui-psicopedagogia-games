import test from 'node:test';
import assert from 'node:assert/strict';
import {createBridge, placeBlock, companionStep} from '../src/games/construcao.mjs';
import {createTrail, visitPoint, resetTrail} from '../src/games/trilhas.mjs';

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
test('Trail levels have valid, increasing ordered points', () => {
  assert.deepEqual([1,2,3].map(level => createTrail(level).points.length), [4,6,9]);
  assert.equal(createTrail(1).visited, 0);
  for (let level of [1,2,3]) {
    const points = createTrail(level).points;
    assert.equal(new Set(points.map(p => p.join(','))).size, points.length);
    assert.ok(points.every(([x,y]) => x > 0 && x < 100 && y > 0 && y < 100));
  }
});
test('Trail ignores skipped points and never removes successful points', () => {
  const initial = createTrail(1);
  assert.equal(visitPoint(initial, 2).state, initial);
  const one = visitPoint(initial, 0).state;
  assert.equal(one.visited, 1);
  const wrong = visitPoint(one, 3);
  assert.equal(wrong.status,'try');
  assert.equal(wrong.state,one);
  assert.equal(visitPoint(one,0).status,'already');
});
test('Trail reaches destination exactly once; reset preserves level', () => {
  let state = createTrail(2);
  for (let i=0;i<6;i++) {
    const result=visitPoint(state,i);
    assert.equal(result.status,i===5?'complete':'visited');
    state=result.state;
  }
  assert.equal(state.complete,true);
  assert.equal(visitPoint(state,5).status,'done');
  const reset=resetTrail(state);
  assert.equal(reset.level,2);
  assert.equal(reset.visited,0);
  assert.deepEqual(reset.points,state.points);
});
