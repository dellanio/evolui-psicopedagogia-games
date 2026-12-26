import test from 'node:test';
import assert from 'node:assert/strict';
import { createLearning, playLearning, learningChoices, learningIds } from '../src/outdoor/learn.mjs';
import { random } from '../src/room/craft.mjs';

function solve(s) {
  if (s.id === 'bolinha' && !s.hidden) return 'esconder';
  if (s.id === 'sequencia') return s.pattern[s.step];
  if (s.id === 'montagem') return 'peca-' + s.missing[0];
  return s.target;
}

for (const id of learningIds) {
  test('Jardim • ' + id + ' tem três níveis concluíveis apenas com toques', () => {
    for (const level of [1,2,3]) {
      for (const seed of [11, 27, 113, 410, 2201]) {
        let s = createLearning(id,level,random(seed));
        assert.equal(new Set(s.items).size, id === 'montagem' ? level * 2 : level + 1);
        let steps = 0;
        while (!s.done && steps < 12) {
          const snapshot = structuredClone(s);
          const expected = solve(s);
          const options = learningChoices(s);
          assert.ok(options.prompt);
          assert.ok(options.choices.every(({label}) => label.length));
          const keys = options.choices.map(({key}) => key);
          assert.equal(new Set(keys).size, keys.length);
          assert.ok(keys.includes(expected));
          assert.equal(playLearning(s, 'inexistente').next, s);
          const other = keys.find((key) => key !== expected && key !== 'rever');
          if (other) {
            const miss = playLearning(s, other);
            assert.ok(miss.miss && miss.hint);
            assert.equal(miss.next.done, false);
            assert.equal(solve(miss.next), expected);
            assert.deepEqual(miss.next.missing, s.missing);
            assert.equal(miss.next.step, s.step);
          }
          const answer = playLearning(s, expected);
          assert.equal(answer.miss, false);
          assert.deepEqual(s, snapshot);
          if (id === 'sequencia') assert.ok(Number.isFinite(answer.tone));
          else assert.equal(answer.tone, undefined);
          s = answer.next;
          steps++;
        }
        assert.equal(s.done, true);
        assert.deepEqual(learningChoices(s).choices, []);
        assert.equal(playLearning(s, s.items[0]).next, s);
      }
    }
  });
}

test('Bolinha pode ser observada de novo sem sortear outro esconderijo', () => {
  const s = createLearning('bolinha',3);
  const hidden = playLearning(s, 'esconder').next;
  assert.equal(hidden.hidden,true);
  const other = s.items.find((key) => key !== s.target);
  const wrong = playLearning(hidden,other).next;
  assert.equal(wrong.open,other);
  assert.deepEqual(playLearning(wrong,'rever').next,s);
});

test('Lógica sempre oferece um período completo antes da lacuna', () => {
  for (const level of [1,2,3]) {
    const { pattern, target } = createLearning('logica', level);
    const half = pattern.length / 2;
    assert.deepEqual(pattern.slice(0,half), pattern.slice(half));
    assert.equal(pattern.at(-1), target);
  }
});
