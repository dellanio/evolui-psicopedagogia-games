import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try {
  for (const hash of ['#painel', '#atlas']) {
    const direct = await browser.newPage();
    await direct.goto(pathToFileURL('dist/Evolui-3D.html').href + hash);
    await direct.locator('.ad-grid').waitFor();
    assert.match(await direct.title(), /Painel/);
    assert.equal(await direct.locator('#world canvas').count(), 0);
    await direct.close();
  }
  for(const [width,height] of [[1360,850],[390,844],[844,390]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL('dist/Evolui-3D.html').href);
    const button=p.locator('#room-atlas');
    await p.locator('#world canvas').waitFor();
    await p.locator('#evolui-loading').waitFor({state:'hidden'});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert.equal((await button.innerText()).trim(), 'Painel');
    const box=await button.boundingBox();
    assert(box && box.height>=48 && box.x+box.width<=width);
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/sala-'+width+'.png'});
    if(width===1360){await button.focus();await p.keyboard.press('Enter')}else await button.tap();
    await p.locator('.ad-grid').waitFor();
    assert.equal(await p.locator('.ad-grid button').count(),width<=660?3:6);
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/atlas-'+width+'.png',fullPage:true});
    await p.locator('#home').tap();
    await button.waitFor();
    await p.locator('#evolui-loading').waitFor({state:'hidden'});
    assert.equal(await p.locator('#world canvas').count(),1);
    await p.locator('.accessible-controls [data-game="pares"]').focus();
    await p.keyboard.press('Enter');
    await p.locator('.toy-controls[data-ready=true]').waitFor();
    assert(await button.isHidden());
    await p.locator('[data-tool=back]').tap();
    await button.waitFor();
    assert.deepEqual(errors,[]);
    console.log(width,'OK');
    await p.close();
  }
} finally {await browser.close()}
