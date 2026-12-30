import assert from 'node:assert/strict';
import {prepareAtlas,browser,errors,external,out} from './test-lab.mjs';
import { change, isChanged, soundRound } from '../src/atlas/quintal/rules.mjs';
try {
  const { page, catalog } = await prepareAtlas({width:390,height:844});
  page.setDefaultTimeout(20000);
  page.on('pageerror',e=>console.error(e));
  await page.locator(catalog).tap();
  const dialog=page.locator('.atlas-shell'), control=k=>dialog.locator('[data-act="'+k+'"]');
  const key=k=>dialog.locator('[data-q="'+k+'"]'), hit=k=>key(k).tap();
  const shots=process.env.SHOTS==='1';
  async function check(id,level) {
    await dialog.locator('.quintal button').first().waitFor();
    const overflow=await dialog.evaluate(d=>d.scrollWidth>d.clientWidth+1);
    assert(!overflow,id+' nível '+level+' com excesso de largura');
    if(shots)await page.screenshot({timeout:35000,path:out+'/'+id+'-'+level+'.png'});
    await control('hint').tap();
    await control('pause').tap();
    assert(await control('resume').isVisible());
    await control('resume').tap();
  }
  for(const id of ['horta','mudou','batuque','sons','finais']){
    await page.locator('[data-game="'+id+'"]').tap();
    for(let level=1;level<=3;level++){
      await page.setViewportSize([{width:320,height:740},{width:960,height:700},{width:390,height:844}][level-1]);
      await dialog.locator('[data-level="'+level+'"]').tap();
      await check(id,level);
      if(id==='horta'){
        if(level===2) assert.equal(await dialog.locator('.q-photo').count(),3);
        if(level<3){
          const from=level===1?key('basket'):key('crop:0'), to=level===1?key('crop:0'):key('basket');
          await from.dragTo(to);
          await hit('undo');
        }
        await hit('basket');
        await hit('crop:3');assert(await key('undo').count()===0);
        for(let i=0;i<8;i++){await hit('crop:'+i);await hit('next');}
      }
      if(id==='mudou'){
        for(let i=0;i<6;i++){
          const pair=change(level,i);
          await hit('go');
          await hit('slot:'+pair.before.findIndex((_,j)=>!isChanged(pair,j)));
          assert.equal(await key('compare').getAttribute('aria-pressed'),'true');
          await hit('compare');
          await hit('slot:'+pair.before.findIndex((_,j)=>isChanged(pair,j)));
          await hit('next');
        }
      }
      if(id==='sons'){
        if(level===2)await control('sound').tap();
        for(let i=0;i<9;i++){
          const {sequence,choices}=soundRound(level,i);
          for(const s of sequence) {
            await hit('listen');
            await hit('pick:'+choices.find(c=>c!==s).id);
            await hit('peek');
            await hit('pick:'+s.id);
          }
          await hit('next');
        }
        if(level===2)await control('sound').tap();
      }
      if(id==='batuque'){
        if(level===1){
          for(const n of [0,1,2,3])await hit('hit:'+n);
          await hit('listen'); await control('pause').tap(); await control('resume').tap();await hit('stop');await hit('next');
        }
        if(level===2) {
          for(const notes of [[0,1],[2,2,3],[3,0,1],[1,3,0],[2,1,3]]) {
            await hit('hit:'+((notes[0]+1)%4));
            for(const n of notes)await hit('hit:'+n);
            await hit('next');
          }
        }
        if(level===3) {
          const melody=[0,2,0,1,3];
          for(const n of melody)await hit('hit:'+n);
          await hit('answer');
          for(const n of melody)await hit('hit:'+n);
          await hit('next');
        }
      }
      if(id==='finais'){
        for(let book=0;book<4;book++) {
          await hit('book:'+book);await hit('next');await hit('next');await hit('end:0');
          await hit('feel:0');await hit('feel:1');
          assert.equal(await dialog.locator('[data-q^="feel:"][aria-pressed=true]').count(),2);
          await hit('back');await hit('end:1');
          assert.equal(await dialog.locator('[data-q^="feel:"][aria-pressed=true]').count(),0);
          await hit('finish');
          assert.equal(await dialog.locator('[data-q^="feel:"]').count(),0);
          if(book<3)await control('replay').tap();
        }
      }
      await control('replay').waitFor();
      await control('replay').tap();
      await control('replay').waitFor({state:'hidden'});
      console.log(id,level,'OK');
    }
    if(id==='finais'){
      await hit('next');await hit('next');await hit('mail');
      await dialog.locator('.ct-correio').waitFor();
    }
    await control('back').tap();
  }
  for(const [parent,variant] of [['mercado','horta'],['emocoes','finais'],['pares','mudou'],['trilhas','atelie']]){
    await page.locator('[data-game="'+parent+'"]').tap();
    await page.locator('#pause-game').tap();
    await page.locator('#open-variant').tap();
    assert.equal(await dialog.getAttribute('data-atlas'),variant);
    await control('back').tap();
    await page.locator('#back').tap();
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await browser.close();}
