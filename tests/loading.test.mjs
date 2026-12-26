import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { beginLoading } from '../src/loading.mjs';

function screen(t) {
  const nodes = {
    'evolui-loading': { hidden: true },
    'loading-message': { textContent: '' },
    app: { setAttribute(name, value) { this[name] = value; } },
  };
  const frames = [];
  const globals = {
    document: { getElementById: (id) => nodes[id] },
    requestAnimationFrame: fn => frames.push(fn),
  };
  for (const [name, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original);
      else delete globalThis[name];
    });
  }
  return {
    panel: nodes['evolui-loading'], message: nodes['loading-message'], app: nodes.app,
    frame: () => frames.splice(0).forEach(fn => fn()),
  };
}

test('a espera e a recuperação já estão disponíveis antes de carregar o jogo', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('id="evolui-loading"'));
  assert.ok(html.indexOf('id="evolui-loading"') < html.indexOf('/src/main.mjs'));
  assert.match(html, /role="status" aria-live="polite"/);
  assert.match(html, /prefers-reduced-motion: no-preference/);
  assert.match(html, /Recarregar a escola/);
});

test('o carregamento aninhado só revela a escola depois de uma pintura completa', async t => {
  const { panel, message, app, frame } = screen(t);
  const first = beginLoading('Sala', { immediate: true });
  const second = beginLoading('Jardim');
  first.set('Brinquedos');
  assert.equal(message.textContent, 'Jardim');
  await second.done();
  assert.equal(message.textContent, 'Brinquedos');
  const finished = first.done();
  frame();
  assert.equal(panel.hidden, false);
  assert.equal(app['aria-busy'], 'true');
  frame();
  await finished;
  assert.equal(panel.hidden, true);
  assert.equal(app['aria-busy'], 'false');
});

test('uma nova atividade pode começar durante a liberação anterior sem piscar', async t => {
  const { panel, message, frame } = screen(t);
  await beginLoading('Rápido').done();
  assert.equal(panel.hidden, true);
  const first = beginLoading('Sala', { immediate: true });
  const done = first.done();
  frame();
  const second = beginLoading('Jardim');
  frame();
  await done;
  assert.equal(panel.hidden, false);
  assert.equal(message.textContent, 'Jardim');
  await first.done();
  const end = second.done();
  frame();
  frame();
  await end;
  assert.equal(panel.hidden, true);
});
