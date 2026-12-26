import test from 'node:test';
import assert from 'node:assert/strict';
import { createVoice, playVoice } from '../src/games/voz.mjs';
import {createTrail, visitPoint, resetTrail} from '../src/games/trilhas.mjs';

test('Minha Voz começa sem seleção e amplia o vocabulário de forma previsível', () => {
  const first = createVoice();
  assert.equal(first.level, 1);
  assert.equal(first.selected, '');
  assert.equal(first.phrase, '');
  assert.equal(first.voice, true);
  assert.deepEqual(first.keys, ['agua', 'ajuda', 'pausa']);
  assert.deepEqual(createVoice(2).keys, [...first.keys, 'sim', 'nao', 'mais']);
  assert.deepEqual(createVoice(3).keys, ['agua', 'suco', 'leite', 'pao', 'maca', 'banana']);
});

test('cada pedido substitui o anterior e pode ser feito de novo, sem erro ou fim', () => {
  let state = createVoice(1);
  for (const [key, phrase] of [
    ['agua', 'Quero água.'],
    ['ajuda', 'Preciso de ajuda.'],
    ['pausa', 'Quero uma pausa.'],
    ['agua', 'Quero água.'],
  ]) {
    const result = playVoice(state, key);
    assert.equal(result.next.selected, key);
    assert.equal(result.next.phrase, phrase);
    assert.equal(result.utterance, phrase);
    assert.equal(result.miss, false);
    assert.ok(!result.next.done);
    state = result.next;
  }
});

test('silenciar mantém a comunicação visual e repetir respeita o silêncio', () => {
  const water = playVoice(createVoice(), 'agua').next;
  const muted = playVoice(water, 'mute');
  assert.equal(muted.next.voice, false);
  assert.equal(muted.next.phrase, water.phrase);
  assert.equal(muted.utterance, '');
  const help = playVoice(muted.next, 'ajuda');
  assert.equal(help.next.phrase, 'Preciso de ajuda.');
  assert.equal(help.utterance, '');
  assert.equal(playVoice(help.next, 'repeat').utterance, '');
  const audible = playVoice(help.next, 'mute').next;
  assert.equal(audible.voice, true);
  assert.equal(playVoice(audible, 'repeat').utterance, 'Preciso de ajuda.');
});

test('limpar remove o pedido e impede reproduzir a frase anterior', () => {
  const initial = createVoice(3);
  assert.equal(playVoice(initial, 'repeat').utterance, '');
  const choice = playVoice(initial, 'maca').next;
  const cleared = playVoice(choice, 'clear');
  assert.equal(cleared.next.selected, '');
  assert.equal(cleared.next.phrase, '');
  assert.equal(cleared.utterance, '');
  assert.equal(playVoice(cleared.next, 'repeat').utterance, '');
  assert.equal(playVoice(cleared.next, 'banana').next.selected, 'banana');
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
