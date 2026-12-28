import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3 } from 'three';
import { plans, yard } from '../src/outdoor/yard.mjs';
import { collection, pageCount, shelfPage } from '../src/outdoor/shelves.mjs';

// Keep the actual camera, materials, geometry and layout. Only the DOM,
// texture painting and final GPU draw need stand-ins for this Node test.
const ctx = new Proxy({
  getImageData: () => ({ data: [] }),
  createLinearGradient: () => ctx,
  createRadialGradient: () => ctx,
}, { get: (obj, key) => obj[key] ?? (() => {}) });

function element() {
  const slots = {};
  return {
    children: [], style: {}, dataset: {}, firstChild: {}, lastChild: {},
    getContext: () => ctx, setAttribute(key, value) { this[key] = value; }, remove() {}, focus() {},
    append(child) { this.children.push(child); },
    replaceChildren() { this.children = []; },
    querySelector(key) { return slots[key] ??= element(); },
  };
}

function setup(t, garden) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: element } });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'document', original);
    else delete globalThis.document;
  });
  const container = element(), frames = [], selected = [];
  const renderer = { render(scene, camera) {
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    const building = scene.getObjectByName('escola-do-jardim');
    assert.ok(building && camera.isOrthographicCamera);
    const school = new Box3().setFromObject(building).applyMatrix4(camera.matrixWorldInverse);
    assert.ok(!school.isEmpty());
    const schoolBottom = (1 - school.min.y / camera.top) * container.clientHeight / 2;
    const racks = scene.children.filter(o => o.name.startsWith('estante-'));
    frames.push({ schoolBottom, count: racks.length, zoom: camera.zoom });
  } };
  const view = yard({ container, renderer, garden, enter: id => selected.push(id) });
  t.after(() => view.dispose());
  const panel = container.children[0];
  const cards = panel.querySelector('.garden-cards');
  const signs = panel.querySelector('.garden-signs');
  const nav = panel.querySelector('nav');
  const school = panel.querySelector('.garden-school');
  const zoom = panel.querySelector('.garden-zoom');
  const ids = () => cards.children.map(o => o.dataset.activity);
  function resize(w, h) {
    container.clientWidth = w;
    container.clientHeight = h;
  }
  function bounds(el) {
    const [x, y, w, h] = [...el.style.cssText.matchAll(/([\d.-]+)px/g)].map(m => Number(m[1]));
    return { name: el['aria-label'] || 'Escola', x, y, w, h };
  }
  function check(items, racks, rows) {
    const {clientWidth: W, clientHeight: H} = container;
    assert.deepEqual(ids(), items.map(item => item.id));
    assert.equal(signs.children.length, racks);
    assert.equal(frames.at(-1).count, racks);
    assert.equal(frames.at(-1).zoom, 1);
    const tiles = cards.children.map(bounds);
    assert.equal(new Set(tiles.map(({y}) => Math.round(y))).size, rows);
    for (const { y, h } of tiles)
      assert.ok(frames.at(-1).schoolBottom <= y - h / 2, 'a escola deve ficar acima das fichas');
    const targets = [bounds(school), ...tiles, ...signs.children.map(bounds)];
    for (const [i, a] of targets.entries()) {
      const desc = W + '×' + H + ' ' + a.name;
      assert.ok(a.w >= 47.99 && a.h >= 47.99, desc + ' tem área suficiente para toque');
      assert.ok(a.x - a.w/2 >= 0 && a.x + a.w/2 <= W && a.y - a.h/2 >= 0 && a.y + a.h/2 <= H, desc);
      for (const b of targets.slice(i + 1)) {
        assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w)/2 || Math.abs(a.y - b.y) >= (a.h + b.h)/2,
          desc + ' sobrepõe ' + b.name);
      }
    }
    return tiles[0].w * tiles[0].h;
  }
  return { view, panel, nav, zoom, signs, cards, selected, ids, resize, check, frames };
}

test('a aproximação termina nas duas primeiras estantes com doze cartões em ambas as orientações', t => {
  const { garden } = collection();
  const { view, resize, panel, frames, nav, check } = setup(t, garden);
  resize(1024, 768);
  view.prepare();
  assert.equal(panel.hidden, true);
  for (const progress of [0, 0.5, 1]) view.travel(progress);
  assert.ok(frames[0].zoom < frames[1].zoom && frames[1].zoom < frames[2].zoom);
  assert.equal(panel.hidden, true);
  view.show();
  assert.equal(panel.hidden, false);
  assert.equal(nav.firstChild.hidden, false);
  assert.equal(nav.lastChild.hidden, false);
  assert.equal(garden.length, 35);
  for (const [w,h,rows] of [[1024,768,2], [768,1024,4], [390,844,4], [960,540,2]]) {
    resize(w,h);
    view.draw();
    check(garden.slice(0,12), 2, rows);
  }
});

test('o letreiro amplia a estante, preserva a seleção na volta e permite ver as duas de novo', t => {
  const { garden } = collection();
  const { view, resize, nav, signs, cards, selected, zoom, check } = setup(t, garden);
  resize(1024, 768);
  view.show();
  const normal = check(garden.slice(0,12), 2, 2);
  assert.deepEqual(signs.children.map(s => s['aria-label']), ['Ampliar Descobertas', 'Ampliar Dia a dia']);
  signs.children[1].onclick();
  assert.ok(check(shelfPage(garden, 1), 1, 2) > normal);
  assert.equal(nav.firstChild.hidden, false);
  assert.equal(nav.lastChild.hidden, false);
  const first = garden[6];
  cards.children[0].onclick({ detail: 1 });
  assert.deepEqual(selected, [first.id]);
  view.open(first);
  resize(768, 1024);
  view.finish();
  check(shelfPage(garden, 1), 1, 2);
  nav.firstChild.onclick();
  check(shelfPage(garden, 0), 1, 2);
  resize(960, 540);
  view.draw();
  check(shelfPage(garden, 0), 1, 2);
  zoom.onclick();
  check(garden.slice(0,12), 2, 2);
});

test('cada vista cobre até duas estantes e cada ampliação mostra apenas a escolhida', () => {
  for (const count of [1, 2, 3, 4, 15, 167]) {
    for (const vertical of [true, false]) {
      const covered = [];
      for (let n = 0; n < count; n++) {
        const layout = plans(count, n, vertical, false);
        assert.ok(layout.length >= 1 && layout.length <= 2);
        assert.ok(layout.some(p => p.index === n));
        assert.deepEqual(plans(count, n, vertical, true).map(p => p.index), [n]);
        if (n % 2 === 0) covered.push(...layout.map(p => p.index));
        if (layout.length === 1) continue;
        const [a, b] = layout;
        assert.ok(vertical ? a.y - a.height / 2 > b.y + b.height / 2
          : a.x + a.width / 2 < b.x - b.width / 2);
      }
      assert.deepEqual(covered, Array.from({length: count}, (_, i) => i));
    }
  }
});

test('a terceira estante é criada sob demanda e a navegação volta ao primeiro par', t => {
  const garden = collection().garden.slice(0,11);
  for (let i = 0; i < 2; i++)
    garden.push({id:'link-' + i, title:'Jogo ' + i, url:'https://example.org/' + i});
  assert.equal(pageCount(garden), 3);
  const { view, resize, nav, check, ids } = setup(t, garden);
  resize(1024, 768);
  view.show();
  check(garden.slice(0,12), 2, 2);
  assert.equal(nav.lastChild.hidden, false);
  nav.lastChild.onclick();
  check(garden.slice(12), 1, 1);
  nav.lastChild.onclick();
  assert.deepEqual(ids(), garden.slice(0,12).map(item => item.id));
  nav.firstChild.onclick();
  assert.deepEqual(ids(), [garden[12].id]);
});

test('o acervo de onze cartões continua visível sem setas extras', t => {
  const garden = collection().garden.slice(0,11);
  const { view, resize, nav, check } = setup(t, garden);
  resize(1024,768);
  view.show();
  assert.equal(nav.firstChild.hidden,true);
  assert.equal(nav.lastChild.hidden,true);
  check(garden,2,2);
});

test('os três pares de estantes mostram as 35 atividades uma vez em cada volta', t => {
  const {garden}=collection();
  const {view,resize,nav,ids,check}=setup(t,garden);
  resize(1024,768);
  view.show();
  const visited=[];
  for(let i=0;i<3;i++) {
    check(garden.slice(i*12, i*12+12),2,2);
    visited.push(...ids());
    nav.lastChild.onclick();
  }
  assert.deepEqual(visited,garden.map(g=>g.id));
  assert.deepEqual(ids(),garden.slice(0,12).map(g=>g.id));
});
