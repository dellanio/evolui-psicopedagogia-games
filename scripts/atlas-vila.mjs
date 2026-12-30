// Run after npm run build. This exercises the production catalog, keyboard,
// touch, the host and all 21 paths in a browser with WebGL disabled by default.
import assert from 'node:assert/strict';
import { prepareAtlas, browser, errors, external } from './test-lab.mjs';

try {
  const { page, catalog, volume } = await prepareAtlas({ width: 390, height: 844 });
  page.setDefaultTimeout(6000);
  await page.locator(catalog).tap();
  const board = page.locator('.v-vila');
  const key = id => board.locator('[data-do="' + id + '"]');
  // Real taps cover the catalog and the house, keys cover the press. For the
  // many repeated rounds, use native button activation after checking the target.
  const use = id => key(id).evaluate(b => {
    if (b.disabled || !b.checkVisibility() || b.offsetWidth < 48 || b.offsetHeight < 48)
      throw new Error('Controle indisponível ou pequeno · '+b.dataset.do);
    b.click();
  });
  const control = id => page.locator('.atlas-shell [data-act="' + id + '"]');
  const host = id => control(id).click();
  const pressed = id => key(id).getAttribute('aria-pressed');
  async function pauseCheck() {
    if (volume) await page.locator('canvas[data-ready=true]').waitFor();
    const before = await board.innerHTML();
    await host('pause');
    assert(await control('resume').isVisible());
    await host('resume');
    assert.equal(await board.innerHTML(), before);
  }

  const paths = {
    async mala(level) {
      const packs = [
        ['capa', 'cachecol', 'bone', 'galocha', 'capa', 'bolso'],
        ['guarda cachecol', 'cachecol bone', 'bone galocha', 'galocha capa', 'capa bolso', 'bolso casaco'],
        ['capa cachecol', 'bone', 'galocha', 'capa', 'bolso', 'casaco']
      ][level-1];
      await use('pick:bone');
      await use('check');
      assert.equal(await key('next').count(), 0);
      await use('pick:bone');
      for (const [i, pack] of packs.entries()) {
        if (level === 3 && i === 1) assert.equal(await pressed('pick:cachecol'), 'true');
        for (const item of pack.split(' ')) await use('pick:' + item);
        await use('check');
        if (!i) {
          await use('back');
          await use('check');
        }
        await use('next');
      }
    },
    async oficios(level) {
      await use('swap');
      await use('use:pa');
      assert.equal(await key('next').count(), 0);
      const tools = level === 1
        ? ['regador','pa','rolo','foue','vassoura','fita']
        : ['mangueira','pa','pincel','colher','ancinho','regua'];
      for (const tool of tools) {
        await use('use:' + tool);
        await use('next');
      }
    },
    async varal(level) {
      for (let i = 0; i < 6; i++) {
        const clues = await board.locator('.v-clue').allTextContents();
        assert.equal(clues.length, level);
        const cards = await board.locator('.v-cloth').evaluateAll(nodes => nodes.map(n => n.ariaLabel));
        const valid = cards.filter(label => clues.every(clue => label.includes(clue)));
        assert.equal(valid.length, 1);
        await use('hang:' + cards.findIndex(label => label !== valid[0]));
        assert.equal(await key('next').count(), 0);
        await use('hang:' + cards.indexOf(valid[0]));
        await use('next');
      }
    },
    async palavras(level) {
      const vocabulary = ['BOLA','ARARA','PÃO','SOL','MALA','CASA','LUA','LIVRO','PEIXE','GATO','BARCO','MAÇÃ'];
      for (const [index,word] of vocabulary.entries()) {
        if (!index) {
          await use('trace');
          await key('dot').press('Enter');
          assert.equal(await board.locator('.v-trace g circle').count(), 1);
          await use('trace');
          if (level === 3) await use('model');
        }
        const spaces = await board.locator('.v-slot').evaluateAll(nodes => nodes.map(n => n.dataset.do.slice(6)));
        for (const n of spaces) {
          const stamp = key('select:' + n);
          assert.equal(await stamp.innerText(), word[n]);
          if (index<3) {
            await stamp.press('Enter');
            await key('place:' + n).press('Space');
          } else {
            await use('select:' + n);
            await use('place:' + n);
          }
        }
        await use('print');
        assert.equal((await board.locator('.v-slots').textContent()).trim(), word);
        await use('next');
      }
    },
    async sentidos(level) {
      await use('look:visao');
      await use('look:tato');
      assert.equal(await board.locator('.v-detail').count(), level === 1 ? 1 : 2);
      await use('skip');
      assert.equal(await board.locator('.v-detail').count(), 0);
      for (let i=0; i<6; i++) {
        await use('another');
        await use('look:olfato');
        await use('look:audicao');
        await use('look:paladar');
      }
      await use('end');
    },
    async casa(level) {
      const destinations = {
        livro: level === 1 ? 'estante' : 'prateleira', bola:'caixa', gato:'caixa',
        barco:'caixa', almofada:'cama', vaso:'estante', maca:'fruteira', banana:'fruteira',
        escova:'pia', sabonete:'pia', panela:'armario', toalha:'toalheiro'
      };
      const rooms = [['estante','caixa'],['prateleira','cama'],['fruteira','armario'],['pia','toalheiro']];
      for (let i=0; i<[5,6,12][level-1]; i++) {
        const item = (await board.locator('.v-request').getAttribute('data-do')).split(':')[1];
        const destination = destinations[item];
        if (!i) await key('select:' + item).tap();
        else await use('select:' + item);
        if (!i) await use('target:caixa');
        if (level>1) await use('room:' + rooms.findIndex(room => room.includes(destination)));
        assert.equal(await pressed('select:' + item), 'true');
        await use('target:' + destination);
        if (!i) {
          await use('undo');
          await use('target:' + destination);
        }
      }
      assert.equal(await board.locator('.v-address').count(), [5,6,12][level-1]);
      await use('end');
    },
    async cena(level) {
      for(let i=0; i<3; i++){
        await use('forward');
        if (!i) await pauseCheck();
        await use('choose:1');
        assert.equal(await key('next').count(), level === 3 ? 1 : 0);
        await use('rewind');
        await use('forward');
        if(level===3) {
          await use('choose:2');
          await use('prev');
        }
        await use('choose:0');
        await use('prev');
        await use('choose:0');
        await use('next');
      }
    }
  };

  for (const level of [1,2,3]) {
    await page.setViewportSize({width:[320,1024,390][level-1],height:844});
    for (const [id,solve] of Object.entries(paths)) {
      await page.locator('[data-game="'+id+'"]').tap();
      await board.waitFor();
      await page.locator('.atlas-shell [data-level="'+level+'"]').tap();
      await board.waitFor();
      assert(await board.evaluate(el=>el.scrollWidth<=el.clientWidth+1), id+' ultrapassa a tela');
      await host('hint');
      await pauseCheck();
      await host('reset');
      await board.waitFor();
      await solve(level);
      assert(await control('replay').isVisible(), id + ' · nível ' + level);
      await host('back');
      await board.waitFor({state:'detached'});
      console.log('OK vila',id,level);
    }
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
} finally {
  await browser.close();
}
