import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Box3 } from 'three';
import { workshop } from '../src/play/wood.mjs';
import { careBoard, careChoices, createCare, playCare } from '../src/outdoor/care.mjs';
import { day, nowNext } from '../src/outdoor/care-state.mjs';

const move = (s, ...keys) => keys.reduce((state, key) => {
  const result = playCare(state, key);
  assert.equal(result.miss, false);
  assert.equal(result.next.done, false);
  if (key !== 'speak') assert.equal(result.utterance, '');
  return result.next;
}, s);

test('silêncio sem exercício e movimento apenas após uma escolha', () => {
  const start = createCare('calma');
  assert.equal(start.moving, false);
  const rest = move(start, 'quiet');
  assert.equal(rest.moving, false);
  assert.deepEqual(careChoices(rest).choices.map(c => c.key), ['change']);
  for (const key of ['flower', 'bubble', 'star']) {
    const active = move(rest, 'change', key);
    assert.equal(active.moving, true);
    const stopped = move(active, 'toggle');
    assert.equal(stopped.motif, key);
    assert.equal(stopped.moving, false);
    assert.deepEqual(move(stopped, 'toggle'), active);
    assert.deepEqual(move(active, 'change'), start);
  }
});

test('escolher vários sentimentos, expressar dúvida, pular ou trocar', () => {
  const start = createCare('sentir');
  const mixed = move(start, 'feliz', 'triste');
  assert.deepEqual(start.feelings, []);
  assert.deepEqual(mixed.feelings, ['feliz','triste']);
  assert.deepEqual(move(mixed, 'triste').feelings, ['feliz']);
  const doubt = move(mixed, 'nao-sei');
  assert.deepEqual(doubt.feelings, ['nao-sei']);
  assert.deepEqual(move(doubt, 'calmo').feelings, ['calmo']);
  const skipped = move(doubt, 'skip');
  assert.equal(skipped.skipped, true);
  assert.deepEqual(skipped.feelings, []);
  assert.equal(move(skipped, 'cansado').skipped, false);
});

test('exemplo de dia com agora, depois e marcações reversíveis em qualquer ordem', () => {
  const start = createCare('dia');
  const mark = move(start, 'school', 'sun');
  assert.deepEqual(nowNext(mark).map(step => step[0]), ['teeth', 'play']);
  assert.deepEqual(move(mark, 'school', 'sun'), start);
  const all = move(start, ...day.map(step => step[0]));
  assert.deepEqual(nowNext(all), []);
  assert.equal(nowNext(move(all, 'play'))[0][0], 'play');
  assert.deepEqual(createCare('dia').marked, []);
});

test('a frase pode ser revisada entre grupos e só é falada em Falar', () => {
  const start = createCare('frases');
  assert.equal(playCare(start, 'speak').utterance, '');
  const snack = move(start, 'food', 'agua', 'pao');
  assert.equal(playCare(snack, 'speak').utterance, 'Quero água e pão.');
  assert.equal(move(snack, 'undo').phrase, 'Quero água.');
  assert.equal(move(snack, 'clear').phrase, '');
  const muted = move(snack, 'mute');
  assert.equal(playCare(muted, 'speak').utterance, '');
  assert.equal(muted.phrase, snack.phrase);
  const sentence = move(start, 'actions', 'play', 'groups', 'places', 'garden', 'groups', 'people', 'mother');
  assert.equal(sentence.phrase, 'Quero brincar no jardim com a mamãe.');
  assert.deepEqual(move(sentence, 'father'), sentence);
  assert.equal(playCare(sentence, 'speak').utterance, sentence.phrase);
  assert.equal(move(start, 'needs', 'ajuda').phrase, 'Preciso de ajuda.');
  assert.equal(move(start, 'moods', 'feliz', 'calmo').phrase, 'Estou feliz e calmo.');
  assert.equal(move(start, 'needs', 'ajuda', 'toilet').phrase, 'Preciso de ajuda no banheiro.');
  assert.equal(move(start, 'actions', 'eat', 'groups', 'food', 'maca').phrase, 'Quero comer uma maçã.');
  assert.equal(move(start, 'needs', 'mais', 'agua').phrase, 'Quero mais água.');
  assert.deepEqual(createCare('frases').tokens, []);
});

test('as malhas 3D e a lista têm os mesmos alvos nas duas orientações', t => {
  // Exercise geometry and hit boxes without requiring an actual WebGL context.
  const old = globalThis.document;
  t.after(() => { if (old === undefined) delete globalThis.document; else globalThis.document = old; });
  const ctx = new Proxy({
    getImageData: () => ({ data: new Uint8Array(4) }),
    createRadialGradient: () => ({ addColorStop() {} }),
  }, { get: (target, key) => target[key] ?? (() => {}) });
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  const k = workshop();
  const start = createCare('frases');
  const states = [
    ...['dia','sentir','frases','calma'].map(id => createCare(id)),
    move(createCare('dia'), ...day.map(step => step[0])),
    move(createCare('sentir'), 'feliz', 'triste', 'calmo', 'bravo', 'preocupado', 'cansado'),
    ...['quiet','flower','bubble','star'].map(key => move(createCare('calma'), key)),
    move(createCare('calma'), 'flower', 'toggle'),
    ...['actions','needs','places','people','food','moods'].map(key => move(start, key)),
    move(start, 'food', 'maca', 'banana', 'pao'),
  ];
  for (const small of [true, false]) for (const s of states) {
    const g = new Group(), hits = [], tiles = [], loops = [];
    const [w, h] = small ? [6.4, 7.22] : [9.5, 5.35];
    const hit = (node, key, label, [width,height], selected, disabled) => {
      const { x, y } = node.position;
      assert(Math.abs(x) + width / 2 <= w / 2 && Math.abs(y) + height / 2 <= h / 2);
      for (const b of hits) {
        assert(Math.abs(x - b.x) >= (width + b.width) / 2 || Math.abs(y - b.y) >= (height + b.height) / 2);
      }
      hits.push({ x, y, width, height, key, label, selected, disabled });
      tiles.push({ node, width, height, key });
    };
    careBoard({ s, k, g, w, h, small, hit, loop: fn => loops.push(fn) });
    assert.deepEqual(hits.map(({key,label,selected,disabled}) => ({key,label,selected,disabled})), careChoices(s).choices);
    assert.equal(loops.length, s.moving ? 1 : 0);
    for (const tick of loops) for (const time of [0,2,4,6]) tick(time);
    g.updateMatrixWorld(true);
    for (const { node, width, height, key } of tiles) {
      // Skip the contact shadow and the two pieces of structural wood.
      const bounds = new Box3();
      for (const child of node.children.slice(3)) bounds.expandByObject(child, true);
      bounds.translate(node.position.clone().multiplyScalar(-1));
      const { min, max } = bounds;
      assert(Math.max(-min.x, max.x) < width / 2 && Math.max(-min.y, max.y) < height / 2, key);
    }
    g.traverse(node => assert.ok(node.matrixWorld.elements.every(Number.isFinite)));
  }
});
