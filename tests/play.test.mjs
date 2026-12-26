import test from 'node:test';
import assert from 'node:assert/strict';
import { games } from '../src/catalog.mjs';
import { start, play } from '../src/play/rules.mjs';

for (const { id } of games)
  for (const level of [1, 2, 3]) {
    test('Sala 3D • ' + id + ' • nível ' + level, () => {
      let s = start(id, level);
      function move(key) {
        const r = play(s, key);
        s = r.next;
        return r;
      }
      if (id === 'jardim') {
        assert.equal(s.flowers.length, level + 2);
        move('flower:0');
        assert(s.flowers[0].open);
        move('flower:0');
        assert(!s.flowers[0].open);
        move('water');
        move('flower:1');
        move('wind');
        assert(s.wind && s.flowers[1].watered && !s.done);
        return;
      }
      if (id === 'estacao') {
        const fill = Object.keys(s.placements).length;
        assert.equal(fill, level === 3 ? 3 : 0);
        assert(move('slot:slot-2').miss);
        for (let i = fill; i < s.slots.length; i++) {
          move('piece:piece-' + i);
          if (i === fill) assert(move('slot:slot-' + (i + 1)).miss);
          move('slot:slot-' + i);
        }
      }
      if (id === 'rotina') {
        const steps = s.steps.map((a) => 'step:' + a.id);
        assert(move(steps[1]).miss);
        move(steps[0]);
        move('undo');
        assert.deepEqual(s.placements, {});
        if (level === 3) [steps[1], steps[2]] = [steps[2], steps[1]];
        steps.forEach(move);
        assert(s.done);
        move('undo');
        assert(!s.done);
        move(steps.at(-1));
      }
      if (id === 'pares') {
        const groups = Object.groupBy(s.cards, (a) => a.pairId);
        const [a, b] = Object.values(groups);
        move('card:' + a[0].id);
        assert(move('card:' + b[0].id).miss);
        for (const pair of Object.values(groups)) for (const card of pair) move('card:' + card.id);
      }
      if (id === 'mercado') {
        move('refuse');
        assert(s.done && s.refused);
        s = start(id, level);
        move('choose:maca');
        move('choose:maca');
        assert.deepEqual(s.selection, []);
        for (const item of s.choices.slice(0, level)) move('choose:' + item);
        assert.equal(s.selection.length, level);
        move('confirm');
      }
      if (id === 'emocoes') {
        for (let i = 0; i < level; i++) {
          move('continue');
          assert.equal(s.phase, 'feeling');
          move('emotion:triste');
          move('emotion:feliz');
          assert.equal(s.emotions.length, 2);
          move('emotion:nao-sei');
          assert.deepEqual(s.emotions, ['nao-sei']);
          move('continue');
          move('review');
          move('continue');
          move('care:espaco');
          assert.equal(s.phase, 'result');
          move('next');
        }
      }
      if (id === 'voz') {
        for (const key of [...s.keys, s.keys[0]]) {
          const response = move(key);
          assert.equal(response.miss, false);
          assert.equal(s.selected, key);
          assert.ok(s.phrase);
          assert.equal(response.utterance, s.phrase);
          assert.equal(s.done, false);
        }
        assert.equal(move('repeat').utterance, s.phrase);
        move('mute');
        assert.equal(move(s.keys[1]).utterance, '');
        assert.equal(s.selected, s.keys[1]);
        move('clear');
        assert.equal(s.selected, '');
        assert.equal(s.done, false);
        return;
      }
      if (id === 'trilhas') {
        assert(move('point:1').miss);
        for (let i = 0; i < s.points.length; i++) {
          move('point:' + i);
          move('point:' + i);
          assert.equal(s.visited, i + 1);
        }
      }
      assert(s.done);
      assert.deepEqual(start(id, level).done, false);
    });
  }
