import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir } from 'node:fs/promises';
import { atlas } from '../src/atlas/catalog.mjs';
import { out } from './browser-paths.mjs';

const shots=process.env.SHOTS==='1';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--disable-gpu']});
try {
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>{console.error(e);errors.push(e.message);});
  page.on('request',req=>{if(req.url().startsWith('http'))errors.push(req.url());});
  page.setDefaultTimeout(12000);
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(resolve('dist/Evolui-Atlas.html')).href);
  await page.locator('.ad-grid').waitFor();
  if(shots) await mkdir(out,{recursive:true});
  const cards=page.locator('.ad-grid button:visible');
  assert.equal(await cards.count(),3);
  const next=page.locator('#ad-next');
  const ids=()=>cards.evaluateAll(buttons=>buttons.map(b=>b.dataset.game));
  const list=async()=>{
    const result=await ids();
    while(await next.isEnabled()){
      assert(result.length<atlas.length);
      await next.tap();
      result.push(...await ids());
    }
    return result;
  };
  for(const size of [12,6,3]){
    await page.locator('[data-size="'+size+'"]').tap();
    assert.equal(await cards.count(),size);
    assert.deepEqual(await list(),atlas.map(g=>g.id));
    await page.locator('#ad-prev').tap();
    assert.equal((await ids())[0],atlas[24-size*2].id);
  }
  await page.locator('[data-topic="0"]').tap();
  for (const width of [320,390,1100]) {
    await page.setViewportSize({width,height:844});
    if(shots)await page.screenshot({path:out+'/atlas-'+width+'.png'});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Largura '+width);
  }
  const themed=[];
  for (let i=1;i<=5;i++) {
    await page.locator('[data-topic="'+i+'"]').tap();
    themed.push(...await list());
  }
  assert.deepEqual(themed.sort(),atlas.map(g=>g.id).sort());
  await page.locator('[data-topic="0"]').tap();
  await page.setViewportSize({width:360,height:740});
  const shell=page.locator('dialog.atlas-shell');
  for (const [index,{id}] of atlas.entries()){
    if(index && index%3===0) await next.tap();
    await page.locator('[data-game="'+id+'"]').tap();
    for (const n of [1,2,3]){
      await shell.locator('[data-level="'+n+'"]').tap();
      await shell.locator('.atlas-board[aria-busy=false] button').first().waitFor({state:'attached'});
      assert.equal(await shell.getAttribute('data-atlas'),id);
      const over=await shell.evaluate(d=>d.scrollWidth-d.clientWidth);
      assert(over<=1,id+' '+n+' excede a tela em '+over+'px');
      if(shots && n===1)await page.screenshot({path:out+'/offline-'+id+'.png'});
    }
    await shell.locator('[data-act=reset]').focus();
    await page.keyboard.press('Escape');
    await shell.locator('[data-act=resume]').waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'reset');
    await shell.locator('[data-act=reset]').tap();
    await shell.locator('[data-act=back]').tap();
    await shell.waitFor({state:'detached'});
    console.log('Offline',id);
  }
  await page.locator('#ad-all').tap();
  assert.equal(await page.locator('.game-card').count(),43);
  await page.locator('#atlas-tab').tap();
  await page.locator('.ad-grid').waitFor();
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
