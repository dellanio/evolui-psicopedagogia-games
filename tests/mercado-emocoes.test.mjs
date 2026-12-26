import test from "node:test";
import assert from "node:assert/strict";
import { createMercado, mercadoAction } from "../src/games/mercado.mjs";
import { createHistoria, historiaAction } from "../src/games/emocoes.mjs";

test("mercado aceita escolha simples, inclusive recusa, sem exigir item", () => {
  const state = createMercado(1);
  const requested = mercadoAction(state, {type:"choose", id:"maca"});
  assert.deepEqual(requested.selection, ["maca"]);
  assert.equal(mercadoAction(requested, {type:"confirm"}).done, true);
  const refused = mercadoAction(state, {type:"refuse"});
  assert.equal(refused.done, true);
  assert.deepEqual(refused.selection, []);
});

test("mercado aceita escolhas combinadas nos níveis superiores", () => {
  const state = createMercado(3);
  const first = mercadoAction(state, {type:"choose", id:"maca"});
  const second = mercadoAction(first, {type:"choose", id:"banana"});
  const third = mercadoAction(second, {type:"choose", id:"agua"});
  assert.deepEqual(third.selection, ["maca","banana","agua"]);
  assert.deepEqual(mercadoAction(third, {type:"choose", id:"pao"}).selection, third.selection);
  assert.deepEqual(mercadoAction(third, {type:"choose", id:"banana"}).selection, ["maca","agua"]);
  assert.equal(mercadoAction(second, {type:"confirm"}).done, true);
});

test("mercado respeita pausa e pedido de ajuda; permite continuar", () => {
  const state = createMercado(2);
  const helped = mercadoAction(state, {type:"help"});
  assert.equal(helped.help, true);
  const paused = mercadoAction(helped, {type:"pause"});
  assert.equal(paused.paused, true);
  assert.deepEqual(mercadoAction(paused, {type:"choose", id:"agua"}).selection, []);
  const resumed = mercadoAction(paused, {type:"pause"});
  assert.equal(resumed.paused, false);
  assert.deepEqual(mercadoAction(resumed, {type:"choose", id:"agua"}).selection, ["agua"]);
});

test("histórias aceitam múltiplas emoções ou não sei numa situação", () => {
  const state = createHistoria(1);
  const sadness = historiaAction(state, {type:"emotion", id:"triste"});
  const anger = historiaAction(sadness, {type:"emotion", id:"bravo"});
  assert.deepEqual(anger.emotions, ["triste","bravo"]);
  assert.deepEqual(historiaAction(anger, {type:"emotion", id:"nao-sei"}).emotions, ["nao-sei"]);
  assert.deepEqual(historiaAction(historiaAction(state,{type:"emotion",id:"nao-sei"}),{type:"emotion",id:"feliz"}).emotions, ["feliz"]);
});

test("histórias deixam escolher ações de cuidado sem declarar resposta errada", () => {
  const state = createHistoria(1);
  const unknown = historiaAction(state,{type:"emotion",id:"nao-sei"});
  const action = historiaAction(unknown,{type:"care",id:"espaco"});
  assert.equal(action.care, "espaco");
  assert.equal(historiaAction(action,{type:"next"}).done,true);
});

test("histórias mantêm pausa e ajuda sem perder escolhas, avançam por cenas", () => {
  let state = createHistoria(3);
  state = historiaAction(state,{type:"emotion", id:"triste"});
  state = historiaAction(state,{type:"help"});
  assert.equal(state.help,true);
  state = historiaAction(state,{type:"pause"});
  assert.equal(state.paused,true);
  assert.deepEqual(historiaAction(state,{type:"emotion",id:"bravo"}).emotions,["triste"]);
  state = historiaAction(state,{type:"pause"});
  state = historiaAction(state,{type:"care",id:"perguntar"});
  state = historiaAction(state,{type:"next"});
  assert.equal(state.index,1);
  assert.equal(state.done,false);
  assert.deepEqual(state.emotions,[]);
  assert.equal(state.care,null);
});
