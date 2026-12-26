import test from 'node:test';
import assert from 'node:assert/strict';
import { games, normalizeSettings, routeGame } from '../src/catalog.mjs';
test('eight approved objects map to eight distinct games in order',()=> {
  assert.deepEqual(games.map(g=>g.id),['jardim','pares','estacao','rotina','mercado','emocoes','voz','trilhas']);
  assert.equal(new Set(games.map(g=>g.object)).size,8);
});
test('settings default to calm and never accept arbitrary level',()=> {
  assert.deepEqual(normalizeSettings({level:99,motion:'true'}),{level:1,motion:false});
  assert.deepEqual(normalizeSettings({level:3,motion:true}),{level:3,motion:true});
});
test('unknown routes do not select an arbitrary game',()=> {
  assert.equal(routeGame('unknown'),null);
  assert.equal(routeGame('estacao')?.title,'Estação das Formas');
  assert.equal(routeGame('voz')?.title,'Minha Voz');
});
