import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  weather, missing, repack, jobs, canUse, toolTray, lineRound, matches, uniqueChoice, stamps, printWord,
  explore, putAway, films, endFrame, targets, objects, words
} from '../src/atlas/vila/rules.mjs';

test('mala aceita duas coberturas e mantém só a roupa ainda útil quando muda o clima', () => {
  assert.deepEqual(missing(['chuva'], ['capa']), []);
  assert.deepEqual(missing(['chuva'], ['guarda']), []);
  assert.deepEqual(missing(['chuva','frio'], ['guarda','bone']), ['frio']);
  assert.deepEqual(repack(['capa','casaco'], ['frio','sol']), ['casaco']);
  for (const level of [1,2,3]) {
    for(let i=0;i<6;i++) {
      const {needs,options} = weather(level,i);
      assert.equal(options.length,level===1?2:4);
      assert.deepEqual(missing(needs,options),[]);
      if(level===3) assert.equal(needs.filter(k=>weather(3,i+1).needs.includes(k)).length,1);
    }
  }
});

test('ofícios julga a ação, não o personagem, e aceita regador ou mangueira', () => {
  for (const person of [0,1,2]) {
    assert.ok(canUse('regar','regador',person));
    assert.ok(canUse('regar','mangueira',person));
    assert.equal(canUse('regar','pa',person),false);
  }
  assert.ok(canUse('cavar','pa'));
  for(const job of jobs) assert.ok(job.choices.some(id=>canUse(job.id,id)));
});

test('varal evita soluções ambíguas e cruza objeto, tamanho e estampa', () => {
  const round=lineRound(3,0);
  const boats=round.cards.filter(c=>c.tipo==='barco'&&c.tamanho==='pequeno');
  assert.equal(boats.length,2);
  assert.equal(uniqueChoice(round.cards,round.clues).estampa,'listras');
  assert.equal(uniqueChoice(boats,{tipo:'barco',tamanho:'pequeno'}),null);
  for(let l=1;l<=3;l++) for(let i=0;i<18;i++){
    const {cards,clues}=lineRound(l,i);
    assert.equal(Object.keys(clues).length,l);
    assert.equal(cards.filter(card=>matches(card,clues)).length,1);
  }
});

test('carimbos repetidos são peças independentes, inclusive com grafema normalizado',()=>{
  const set=stamps('ARARA');
  assert.equal(new Set(set.filter(s=>s.char==='A').map(s=>s.id)).size,3);
  assert.equal(printWord('ARARA',set),true);
  assert.equal(printWord('ARARA',[set[0],...set.slice(1,4),set[0]]),false);
  assert.equal(printWord('PÃO',stamps('PAO')),false);
  assert.equal(printWord('PÃO',stamps('PA\u0303O')),true);
  for(const [,word] of words)assert.ok(printWord(word,stamps(word)));
});

test('lupa conserva visitas mesmo ao pular uma percepção ou trocar de fruta',()=>{
  const first=explore([],['laranja'],'tato');
  const both=explore(first,['laranja'],'visao');
  assert.deepEqual(explore(both,['laranja'],null),['laranja-tato','laranja-visao']);
  assert.deepEqual(explore(both,['laranja','maca'],'tato'),['laranja-tato','laranja-visao','maca-tato']);
});

test('casa preserva a sala ao errar e guarda um livro em apenas um lugar',()=>{
  const shelf=putAway({},'livro','estante');
  assert.deepEqual(shelf,{livro:'estante'});
  assert.equal(putAway(shelf,'livro','pia'),shelf);
  assert.deepEqual(putAway(shelf,'livro','prateleira'),{livro:'prateleira'});
  for(const [id] of objects)assert.ok(targets.some(([key])=>putAway({},id,key)[id]===key));
});

test('cena aceita apenas o efeito causal e permite finais sociais diferentes ou "não sei"',()=>{
  assert.equal(endFrame(films[0],0).art,'rega');
  assert.equal(endFrame(films[0],1),null);
  for (const strip of films.filter(f=>f.open)) {
    assert.notEqual(endFrame(strip,0).art,endFrame(strip,1).art);
    assert.ok(endFrame(strip,2).text);
  }
});

test('ofícios tem uma única bancada por dupla e retira a ferramenta já entregue',()=>{
  const first=toolTray(3,0);
  const second=toolTray(3,1,'mangueira');
  assert.deepEqual(second,first.filter(k=>k!=='mangueira'));
  assert.equal(second.length,3);
  assert.ok(second.includes('pa')&&second.includes('enxada'));
  assert.ok(first.includes('regador')&&first.includes('mangueira'));
});
