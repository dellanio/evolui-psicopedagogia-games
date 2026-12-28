import test from 'node:test';
import assert from 'node:assert/strict';
import {
  capacity, collection, externalURL, loadShelves, pageCount, saveShelves, shelfPage, visitLink,
} from '../src/outdoor/shelves.mjs';

const favorites = ['jardim', 'pares', 'estacao', 'rotina', 'mercado', 'emocoes', 'voz', 'trilhas'];
const extras = [
  'bolinha', 'memoria', 'sombra', 'sequencia', 'montagem', 'logica',
  'dia', 'sentir', 'calma', 'frases', 'construcao',
  'ninhos', 'tatu', 'correio', 'pomares', 'ponte-numeros', 'quitanda', 'relogio', 'mala',
  'oficios', 'varal', 'palavras', 'sentidos', 'sons', 'batuque', 'sombras', 'rampa',
  'casa', 'cena', 'metades', 'retalhos', 'horta', 'finais', 'atelie', 'mudou',
];
const ids = (items) => items.map(({ id }) => id);
const link = (n) => ({ id: 'link-' + n, title: 'Jogo ' + n, url: 'https://jogos.example/' + n });

function checkContents({ room, garden }, more = []) {
  assert.equal(room.length, 8);
  assert.deepEqual([...ids(room), ...ids(garden)].sort(), [...favorites, ...extras, ...more].sort());
}

function stub(t, key, value) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, key);
  Object.defineProperty(globalThis, key, { value, configurable: true });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else delete globalThis[key];
  });
}

function device(t, initial = null) {
  const data = new Map([['evolui-acervo-v1', initial]]);
  stub(t, 'localStorage', {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  });
  return data;
}

test('a sala mantém os oito favoritos e o jardim começa com os seis jogos educativos', () => {
  const shelves = collection();
  checkContents(shelves);
  assert.deepEqual(ids(shelves.room), favorites);
  assert.deepEqual(ids(shelves.garden), extras);
  assert.equal(capacity, 6);
  assert.equal(pageCount(shelves.garden), 6);
  assert.deepEqual(ids(shelfPage(shelves.garden, 0)), extras.slice(0, 6));
  assert.deepEqual(ids(shelfPage(shelves.garden, 1)), extras.slice(6,12));
  const memory = shelves.garden.find((game) => game.id === 'memoria');
  assert.equal(memory.launch, 'pares');
  assert.equal(memory.level, 2);
});

test('a paginação preserva todos os jogos de um acervo grande em ordem', () => {
  const links = Array.from({ length: 1000 }, (_, n) => link(n));
  const shelves = collection({ garden: links });
  checkContents(shelves, ids(links));
  const pages = Array.from({ length: pageCount(shelves.garden) }, (_, page) => shelfPage(shelves.garden, page));
  assert.equal(pages.length, Math.ceil((extras.length + links.length) / 6));
  assert.ok(pages.slice(0, -1).every((page) => page.length === 6));
  assert.deepEqual(ids(pages.flat()), [...ids(links), ...extras]);
  assert.equal(pageCount(links.slice(0, 12)), 2);
  assert.deepEqual(shelfPage(shelves.garden, pages.length), []);
  assert.equal(pageCount([]), 1);
  assert.deepEqual(shelfPage([], 0), []);
});

test('a troca de posição persiste, inclusive quando as oito escolhas vêm do jardim', (t) => {
  device(t);
  const { room, garden } = loadShelves();
  for (let i = 0; i < 8; i++) {
    [room[i], garden[i]] = [garden[i], room[i]];
    const result = saveShelves(room, garden);
    checkContents(result);
    assert.deepEqual(loadShelves(), { room, garden });
  }
  assert.deepEqual(ids(loadShelves().room), extras.slice(0, 8));
  assert.deepEqual(ids(collection().room), favorites);
});

test('um link pode ir para a sala, voltar ao jardim e ser removido', (t) => {
  device(t);
  const { room, garden } = collection();
  const item = { ...link(14), title: '  Jogo de cores  ', url: ' HTTPS://JOGOS.EXAMPLE/cores ' };
  garden.push(item);
  [room[6], garden[garden.length - 1]] = [item, room[6]];
  saveShelves(room, garden);
  const loaded = loadShelves();
  checkContents(loaded, [item.id]);
  assert.equal(loaded.room[6].title, 'Jogo de cores');
  assert.equal(loaded.room[6].url, 'https://jogos.example/cores');
  assert.equal(loaded.garden.at(-1).id, 'voz');
  [loaded.room[6], loaded.garden[garden.length - 1]] = [loaded.garden.at(-1), loaded.room[6]];
  saveShelves(loaded.room, loaded.garden);
  assert.equal(loadShelves().garden.at(-1).id, item.id);
  saveShelves(loaded.room, loaded.garden.slice(0, -1));
  assert.deepEqual(loadShelves(), collection());
});

test('um acervo anterior mantém a ordem escolhida e ganha as atividades que faltavam', (t) => {
  device(t, JSON.stringify({
    room: [...favorites.slice(0, 6), 'construcao', 'trilhas'],
    garden: ['frases', 'dia', 'bolinha'],
  }));
  const restored = loadShelves();
  checkContents(restored);
  assert.equal(restored.room[6].id, 'construcao');
  assert.deepEqual(ids(restored.garden).slice(0, 3), ['frases', 'dia', 'bolinha']);
  assert.ok(ids(restored.garden).includes('voz'));
});

test('configuração incompleta recupera oito favoritos sem duplicar jogos ou links', () => {
  const restored = collection({
    room: ['dia', 'dia', null, 'removido', link(1), { ...link(2), url: 'http://jogos.example/' }],
    garden: ['dia', 'removido', link(1), link(3), link(3), { ...link(4), id: 'sem-prefixo' },
      { ...link(5), title: '  ' }, { ...link(6), title: 'A'.repeat(60) }],
  });
  checkContents(restored, ['link-1', 'link-3', 'link-6']);
  assert.deepEqual(ids(restored.room).slice(0, 2), ['dia', 'link-1']);
  assert.deepEqual(ids(restored.garden).slice(0, 2), ['link-3', 'link-6']);
  assert.equal(restored.garden[1].title.length, 36);
  assert.deepEqual(collection({ room: true, garden: 'sombra' }), collection());
});

test('a configuração padrão abre com JSON inválido ou armazenamento indisponível', (t) => {
  device(t, '{');
  assert.deepEqual(loadShelves(), collection());
  globalThis.localStorage.getItem = () => { throw new Error('Leitura indisponível'); };
  globalThis.localStorage.setItem = () => { throw new Error('Escrita indisponível'); };
  const shelves = loadShelves();
  assert.deepEqual(shelves, collection());
  assert.throws(() => saveShelves(shelves.room, shelves.garden), /salvar/i);
});

test('uma gravação inválida não substitui o acervo anterior', (t) => {
  const data = device(t);
  const { room, garden } = collection();
  saveShelves(room, garden);
  const previous = data.get('evolui-acervo-v1');
  assert.throws(() => saveShelves(room, [...garden, room[0]]), /jogos/i);
  assert.throws(() => saveShelves(room, [...garden, { ...link(1), url: 'javascript:void(0)' }]), /links/i);
  assert.equal(data.get('evolui-acervo-v1'), previous);
});

test('aceita HTTPS completo e recusa caminhos relativos e URLs inseguras ou com credenciais', () => {
  assert.equal(externalURL(' HTTPS://JOGOS.EXAMPLE '), 'https://jogos.example/');
  assert.equal(externalURL('https://jogos.example/a?b=2#c'), 'https://jogos.example/a?b=2#c');
  for (const input of [null, 13, {}, '', '/jogo', '//jogos.example', 'https://',
    'http://jogos.example', 'javascript:void(0)', 'data:text/plain,jogo', 'file:///jogo',
    'https://conta@jogos.example', 'https://conta:senha@jogos.example']) {
    assert.equal(externalURL(input), null);
  }
});

test('a saída para outro site pede confirmação, mostra o domínio e permite ficar na escola', (t) => {
  let open = false;
  const elements = { strong: {}, '.destination': {}, button: {}, a: { addEventListener() {} } };
  const dialog = {
    setAttribute() {},
    querySelector: (sel) => elements[sel],
    showModal() { open = true; },
    close() { open = false; },
  };
  stub(t, 'document', {
    body: { append() {} },
    querySelector: () => open ? dialog : null,
    createElement: () => dialog,
  });
  visitLink({ ...link(1), url: 'http://jogos.example' });
  assert.equal(open, false);
  visitLink({ ...link(2), title: '<b>Brincar</b>' });
  assert.equal(open, true);
  assert.equal(elements.strong.textContent, '<b>Brincar</b>');
  assert.equal(elements['.destination'].textContent, 'jogos.example');
  assert.equal(elements.a.href, link(2).url);
  visitLink(link(3));
  assert.equal(elements.a.href, link(2).url);
  elements.button.onclick();
  assert.equal(open, false);
});
