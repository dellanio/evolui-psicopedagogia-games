import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as game from '../src/atlas/oficina/rules.mjs';

test('sombras aceita perfis equivalentes e só diferencia objetos quando há duas vistas', () => {
  assert.equal(Object.keys(game.solids).length, 6);
  assert.ok(game.matches('bola', 'cilindro', false, true, false));
  assert.ok(game.matches('cone', 'piramide', false, false, false));
  assert.equal(game.matches('cone', 'piramide', false, false, true), false);
  assert.equal(game.matches('cilindro', 'cilindro', false, true, false), false);
  for (const level of [1, 2, 3]) {
    for (const task of game.shadowTasks[level]) {
      assert.ok(task.options.some(s => [false,true].some(t => game.matches(task.shape,s,task.top,t,level===3))));
    }
  }
});

test('rampa permite rever a previsão e comparar apoios sem perder a descoberta anterior', () => {
  assert.deepEqual(game.rolls, {bola:true, cubo:false, deitado:true, base:false});
  const a = game.experiment([], 'deitado', false);
  assert.deepEqual(a, [{id:'deitado', expected:false, outcome:true}]);
  const b = game.experiment(a, 'base', false);
  assert.deepEqual(b.map(t => t.outcome), [true,false]);
  const c = game.experiment(b, 'base', true);
  assert.equal(c.length, 2);
  assert.equal(c[0].id, 'deitado');
  assert.equal(c[1].expected, true);
  assert.equal(b[1].expected, false);
});

test('metades aceita qualquer ordem, preserva encaixes e isola a oficina livre', () => {
  const fish = game.figureSlots('peixe',2);
  assert.equal(fish.length,3);
  assert.equal(game.figureSlots('peixe',1).length,2);
  assert.equal(game.figureSlots('peixe',3).length,4);
  const tail = game.place({},fish,'peixe-2',2);
  assert.deepEqual(tail, {2:'peixe-2'});
  assert.equal(game.place(tail,fish,'carro-1',1),tail);
  assert.equal(game.place(tail,fish,'peixe-2',1),tail);
  const fin = game.place(tail,fish,'peixe-1',1);
  assert.equal(fin[1],'peixe-1');
  const free = game.place(fin,fish,'carro-1',1,true);
  assert.equal(free[1], 'carro-1');
  assert.deepEqual(fin,{1:'peixe-1',2:'peixe-2'});
});

test('bichos encaixa três animais nos próprios contornos, sem aceitar duplicatas', () => {
  const slots = game.animals;
  assert.equal(new Set(slots).size, 3);
  const start = game.place({},slots,slots[0],0);
  assert.equal(game.place(start,slots,slots[1],0), start);
  assert.equal(game.place(start,slots,slots[0],1), start);
  const end = game.place(game.place(start,slots,slots[2],2),slots,slots[1],1);
  assert.deepEqual(Object.values(end),slots);
});

test('retalhos recorta uma área inteira em 2, 4 e 6 partes distintas e preserva as cinco primeiras', () => {
  for (const level of [1,2,3]) {
    const tiles = game.quilt(level);
    assert.equal(tiles.length,level*2);
    assert.equal(new Set(tiles.map(p=>p.viewBox)).size,tiles.length);
    assert.equal(tiles.reduce((sum,p)=>sum+p.width*p.height,0),600*360);
  }
  const slots=game.quilt(3).map(p=>p.id);
  let state={};
  for(let i=4;i>=0;i--) state=game.place(state,slots,slots[i],i);
  assert.equal(game.place(state,slots,slots[5],4),state);
  assert.equal(Object.keys(state).length,5);
  assert.equal(Object.keys(game.place(state,slots,slots[5],5)).length,6);
});

test('ateliê mantém áreas em branco e desfaz somente a operação mais recente', () => {
  const book=[{region:0, fabric:2},{region:0, fabric:1},{points:[[4,5],[12,15]],fabric:3}];
  assert.deepEqual(game.picture(book),{colors:{0:1}, lines:[book[2]]});
  assert.deepEqual(game.picture(game.undo(book)),{colors:{0:1}, lines:[]});
  assert.deepEqual(game.picture(game.undo(game.undo(book))),{colors:{0:2},lines:[]});
  assert.deepEqual(game.picture([]),{colors:{},lines:[]});
  assert.equal(book.length,3);
});

test('a transferência local do Ateliê só admite dados de desenho, nunca HTML', () => {
  const input={molde:0,operacoes:[{region:0,fabric:2},{points:[[20,32]],fabric:0}]};
  assert.deepEqual(game.readDesign(input),input);
  assert.equal(game.readDesign({molde:0,operacoes:[{points:[['<svg>',2]],fabric:0}]}),null);
  assert.equal(game.readDesign({molde:10,operacoes:[]}),null);
  assert.equal(game.readDesign(),null);
});

import * as fabric from '../src/atlas/oficina/tecidos.mjs';
test('retalhos oferece quatro paisagens diferentes e seis moldes com cinco tecidos', () => {
  assert.equal(fabric.scenes.length,4);
  assert.equal(fabric.templates.length,6);
  assert.equal(fabric.fabrics.length,5);
  for (const {areas} of fabric.templates) assert.ok(areas.length>=3);
  assert.equal(new Set(fabric.scenes.map(x=>x.art)).size,4);
});

test('um desenho incompleto mantém a mesma geometria no ateliê e no recorte',()=>{
  const lines=[{region:1,fabric:2},{points:[[66,90],[67,90]],fabric:3}];
  const data={molde:0,operacoes:lines};
  assert.equal(fabric.artwork(data,'custom'),fabric.artwork(game.readDesign(data),'custom'));
  assert.match(fabric.artwork(data,'custom'),/66,90 67,90/);
  assert.ok(!fabric.artwork(data,'custom').includes('undefined'));
});
