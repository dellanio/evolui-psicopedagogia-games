import test from 'node:test';
import assert from 'node:assert/strict';
import { start, mark, commands } from '../src/imitar/session.mjs';

test('Imitar só avança com as marcas e celebra inclusive após cinco tentativas sem execução', () => {
  assert.equal(commands.length, 5);
  for (const choice of ['Sozinho', 'Com ajuda', 'Não desta vez']) {
    let state = start();
    for (let i = 0; i < 5; i++) {
      assert.equal(state.status, 'playing');
      assert.equal(state.marks.length, i);
      assert.equal(mark(state, 'Ouvir de novo'), state);
      state = mark(state, choice);
      assert.equal(state.marks[i], choice);
    }
    assert.equal(state.status, 'complete');
    assert.equal(mark(state, 'Parar'), state);
  }
});

test('parar antes da quinta marca mantém sessão incompleta e não registra resposta', () => {
  let state = start();
  for (let i = 0; i < 5; i++) {
    const stopped = mark(state, 'Parar');
    assert.equal(stopped.status, 'incomplete');
    assert.equal(stopped.marks.length, i);
    assert.equal(mark(stopped, 'Sozinho'), stopped);
    state = mark(state, 'Com ajuda');
  }
});
