import assert from 'node:assert/strict';
import test from 'node:test';
import { atlas, modeFor } from '../src/atlas/catalog.mjs';
import { collection } from '../src/outdoor/shelves.mjs';
import { change, isChanged, advance, soundRound, crops, stories, measure } from '../src/atlas/quintal/rules.mjs';

test('24 fichas únicas no jardim, incluindo quatro variações com atalhos', () => {
  const ids = atlas.map(g => g.id);
  assert.equal(new Set(ids).size, 24);
  assert.deepEqual(atlas.filter(g => g.parent).map(g=>modeFor(g.parent).id), ['horta','finais','atelie','mudou']);
  const shelves = collection({garden:['dia','calma']});
  assert.deepEqual(shelves.garden.slice(-24).map(g=>g.id),ids);
  assert.equal(shelves.room.length,8);
  assert.equal(shelves.garden.length,35);
});
test('a troca conserva os objetos e aceita origem e destino, em seis cenas', () => {
  for (const level of [1,2,3]) for (let i=0; i<6; i++) {
    const pair = change(level,i);
    const {before,after} = pair;
    assert.equal(before.filter(Boolean).length,[0,3,4,6][level]);
    assert.equal(after.filter(Boolean).length,[0,2,4,6][level]);
    assert.equal(before.filter((_,j)=>isChanged(pair,j)).length,level===1 ? 1 : 2);
    if(level>1) assert.deepEqual([...before].sort(),[...after].sort());
    assert.deepEqual(change(level,i),pair);
  }
});
test('o eco mantém o prefixo e o modo inventar guarda até cinco batidas',()=>{
  assert.deepEqual(advance([2,1],[2],0),[2]);
  assert.deepEqual(advance([2,1],[2],1),[2,1]);
  assert.deepEqual(measure([0,1,2,1,0],3),[0,1,2,1,0]);
});
test('as nove fontes têm alternativas visuais e a terceira etapa pede duas pistas',()=>{
  for(const level of [1,2,3]) {
    const sources = new Set();
    for(let i=0;i<9;i++) {
      const {sequence,choices} = soundRound(level,i);
      assert.equal(sequence.length,level===3?2:1);
      assert.equal(new Set(choices).size,level===1?2:3);
      for(const s of sequence) {
        assert(choices.includes(s)); assert(s.hint && s.detail); sources.add(s.name);
      }
    }
    assert.equal(sources.size,9);
  }
});
test('o pedido e os livros têm conteúdo independente da interface',()=>{
  assert.equal(new Set(crops.map(c=>c.name)).size,8);
  assert.equal(stories.length,4);
  for (const s of stories) {
    assert.equal(s.pages.length,3);
    assert.equal(new Set(s.ends.map(e=>e[1])).size,2);
  }
});

import { sample } from '../src/atlas/quintal/sounds.mjs';
test('dez efeitos breves, audíveis, finitos e distintos, inclusive em 44,1 kHz',()=>{
  for (const rate of [44100,48000]) {
    const duration=new Set();
    for(let i=0;i<10;i++) {
      const wave=sample(i,rate);
      assert(wave.every(x=>Number.isFinite(x)&&Math.abs(x)<3));
      assert(wave.some(x=>Math.abs(x)>.1));
      duration.add(wave.length);
    }
    assert.equal(duration.size,10);
  }
});
