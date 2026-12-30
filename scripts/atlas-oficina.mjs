// Run after npm run build. TEST_DIST can point to a separate production build.
import assert from 'node:assert/strict';
import { prepareAtlas, browser, errors, external } from './test-lab.mjs';

const screens = [{width: 1040,height:800}, {width:320,height:810}, {width:390,height:844}];
const shadows = [
  [['bola'], ['cone'], ['cilindro']],
  [['cilindro',true], ['prisma'], ['piramide',true]],
  [['piramide'], ['cilindro',true], ['prisma',true]],
];

try {
  const { page, catalog } = await prepareAtlas(screens[0]);
  page.setDefaultTimeout(6500);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator(catalog).tap();
  const dialog = page.locator('.atlas-shell');
  const host = name => dialog.locator('[data-act="'+name+'"]');
  const control = name => dialog.locator('[data-action="'+name+'"]');
  const act = name => control(name).tap();
  const done = async () => {
    await host('replay').waitFor({state:'visible'});
    await host('back').tap();
    await dialog.waitFor({state:'detached'});
  };
  const open = async (id,level) => {
    await page.locator('.game-card[data-game="'+id+'"]').tap();
    await dialog.locator('.of-table').waitFor();
    await dialog.locator('[data-level="'+level+'"]').tap();
    await dialog.locator('.atlas-board[aria-busy="false"] .of-table').waitFor();
    assert.equal(await dialog.getAttribute('data-atlas'),id);
    assert.equal(await dialog.locator('[data-level][aria-pressed=true]').getAttribute('data-level'),String(level));
    assert.equal(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth+1), true, id+' extrapolou a janela');
    const small = await dialog.locator('.of-table button:enabled').evaluateAll(buttons =>
      buttons.filter(b => b.offsetWidth<48 || b.offsetHeight<48).map(b=>b.dataset.action));
    assert.deepEqual(small,[],id+' tem alvos pequenos');
  };

  for(const [index,screen] of screens.entries()){
    const level=index+1;
    await page.setViewportSize(screen);
    await open('sombras',level);
    if(level===3){
      // A cone fits only the front mask of the pyramid.
      await act('toy:cone');
      await act('test');
      assert.equal(await control('next').count(),0);
      assert.equal(await dialog.getByText('Encaixou!',{exact:true}).count(),1);
    }
    for(const [id,turn] of shadows[index]){
      await act('toy:'+id);
      if(turn) await act('turn');
      await act('test');
      await act('next');
    }
    await done();

    await open('rampa',level);
    for(const id of level===1?['bola','cubo']:['deitado','base']){
      await act('piece:'+id);
      await act('guess:roll');
      await act('release');
    }
    const comparison=dialog.locator('.of-compare>div');
    assert.equal(await comparison.count(),2);
    assert.match(await comparison.nth(0).innerText(),/Rolou/);
    assert.match(await comparison.nth(1).innerText(),/Parou/);
    await act('guess:stay');
    await act('release');
    assert.equal(await comparison.count(),2);
    await act('finish');
    await done();

    await open('metades',level);
    await act('pick:peixe-0');
    await act('put:1');
    assert.equal(await dialog.locator('.of-fitted').count(),0);
    await host('hint').tap();
    for(let i=level;i>=0;i--){
      await act('pick:peixe-'+i);
      await act('put:'+i);
    }
    await act('mode:Inventar');
    await act('pick:carro-1');
    await act('put:1');
    await act('mode:Montar');
    assert.ok(await control('finish').isVisible());
    await act('mode:Bichos no Lugar');
    for(const [i,name] of ['peixe','raposa','coruja'].entries()){
      await act('pick:'+name);
      if(i===0){
        await host('pause').tap();
        await host('resume').tap();
        assert.equal(await control('pick:'+name).getAttribute('aria-pressed'),'true');
      }
      await act('put:'+i);
    }
    await act('finish');
    await done();

    await open('retalhos',level);
    await act('ref');
    const last=level*2-1;
    for(let i=0;i<last;i++){
      await act('pick:'+i);
      await act('put:'+i);
    }
    await act('pick:'+last);
    await act('put:0');
    assert.equal(await dialog.locator('.of-fitted').count(),last);
    assert.equal(await dialog.locator('.of-patch[aria-pressed=true]').count(),0);
    await act('pick:'+last);
    await act('put:'+last);
    await act('done');
    await done();

    await open('atelie',level);
    await act('color:2');
    await control('fill:0').press('Enter');
    await act('fill:2');
    await act('undo');
    assert.equal(await dialog.locator('[data-region="0"]').getAttribute('fill'),'url(#ofdrawtex2)');
    assert.equal(await dialog.locator('[data-region="2"]').getAttribute('fill'),'#fffef7');
    if(level===3){
      await act('tool');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Space');
      await dialog.locator('.of-paper').tap();
      assert.equal(await dialog.locator('.of-paper polyline').count(),2);
      await act('quilt');
      await dialog.locator('.of-quilt').waitFor();
      assert.equal(await dialog.locator('#ofquilt-scene polyline').count(),2);
      await act('ref');
      for(let i=5;i>=0;i--){
        await act('pick:'+i);
        await act('put:'+i);
      }
    }
    await act('done');
    await done();
    console.log('Oficina · 5 atividades concluídas no nível '+level+' · '+screen.width+' px');
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
} finally {
  await browser.close();
}
