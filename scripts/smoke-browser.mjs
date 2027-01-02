import { prepare, out, browser, errors, external, ids } from './test-lab.mjs';
import assert from 'node:assert/strict';
import { createRoutine } from '../src/games/rotina.mjs';
import { createVoice } from '../src/games/voz.mjs';
import { createTrail } from '../src/games/trilhas.mjs';
import { collection, shelfPage } from '../src/outdoor/shelves.mjs';
const { garden } = collection();
const allIds = [...ids, ...garden.map((g) => g.id)];
const photos = process.env.SHOTS === '1';
const logs = [];
// Toy and plaque hit points in the entrance view at 1440 × 810.
const targets = {
  pares: [579, 337, 580, 410],
  estacao: [829, 357, 860, 411],
  rotina: [103, 376, 117, 486],
  emocoes: [285, 396, 298, 444],
  jardim: [425, 352, 441, 422],
  mercado: [992, 329, 999, 422],
  voz: [1140, 380, 1143, 445],
  trilhas: [1329, 433, 1323, 486],
};
const screens = [
  { width: 960, height: 540 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
];
try {
  const { page } = await prepare({ width: 1440, height: 810 }, true);
  page.setDefaultTimeout(35000);
  page.on('pageerror', (e) => console.error(e));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#world canvas').waitFor();
  await page.addStyleTag({
    content: 'body.immersive .touch-spots,body.immersive .accessible-only{color:transparent!important}',
  });
  const canvas = await page.locator('#world canvas').elementHandle();
  const ready = page.locator('.toy-controls[data-ready=true]');
  const key = (k) => page.locator('[data-key="' + k + '"]');
  const tool = (k) => page.locator('[data-tool="' + k + '"]');
  const report = async (id) => {
    const issues = await page.evaluate(() => {
      const problems = [];
      const spots = [...document.querySelectorAll('.toy-controls button, .garden-ui button')]
        .filter((b) => b.getClientRects().length)
        .map((b) => [
          b.dataset.key || b.dataset.tool || b.dataset.activity || b.getAttribute('aria-label') || b.textContent,
          b.getBoundingClientRect(),
        ]);
      for (const [i, [name, r]] of spots.entries()) {
        if (
          r.width < 47.99 ||
          r.height < 47.99 ||
          r.x < -0.01 ||
          r.y < -0.01 ||
          r.right > innerWidth + 0.01 ||
          r.bottom > innerHeight + 0.01
        )
          problems.push('bounds ' + name);
        for (const [other, b] of spots.slice(i + 1)) {
          const w = Math.min(r.right, b.right) - Math.max(r.x, b.x),
            h = Math.min(r.bottom, b.bottom) - Math.max(r.y, b.y);
          if (w > 1 && h > 1)
            problems.push(name + ' / ' + other + ' overlap ' + Math.round(w) + 'x' + Math.round(h));
        }
      }
      return problems;
    });
    if (issues.length) {
      console.log(id, issues);
      logs.push([id, issues]);
    }
  };
  const tap = async (k) => {
    // A speech error can replace the controls between locating and measuring a button.
    // Reacquire the same target once, before sending any touch.
    const target = key(k);
    let box = await target.boundingBox();
    if (!box) {
      await target.waitFor({ state: 'visible' });
      box = await target.boundingBox();
    }
    assert(box, k);
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  };
  const shot = async (name) => {
    if (photos) await page.screenshot({ path: out + '/' + name + '.jpg', quality: 93 });
  };
  const sync = async () => {
    await page.waitForFunction(
      () => document.querySelector('canvas').width === Math.floor(innerWidth * devicePixelRatio),
    );
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    );
  };
  const back = async () => {
    await tool('back').tap();
    await page.locator('.toy-controls').waitFor({ state: 'detached' });
    assert(await canvas.evaluate((c) => c.isConnected));
  };
  const checkOpened = async (id) => {
    await ready.waitFor();
    assert.equal(await ready.getAttribute('data-station'), id);
    if (id === 'pares') {
      const cards = ready.locator('button[data-key^="card:"]');
      assert.equal(await cards.count(), 4);
      assert.equal(await cards.and(page.locator('[aria-pressed=true]')).count(), 0,
        'O toque de entrada não pode selecionar uma carta');
    }
  };
  assert.equal(await page.locator('.accessible-controls [data-game]').count(), 8);
  assert.equal(garden.length, 35);
  for (const id of (process.env.GAMES || ids.join(',')).split(',')) {
    console.log('Entrando', id);
    const [x, y, px, py] = targets[id];
    await page.setViewportSize({ width: 1440, height: 810 });
    await sync();
    await page.touchscreen.tap(x, y);
    await checkOpened(id);
    await back();
    await page.touchscreen.tap(px, py);
    await checkOpened(id);
    for (let L = 1; L <= 3; L++) {
      const code = id + '-' + L;
      await page.setViewportSize(screens[L - 1]);
      await sync();
      if (L > 1) await tool('level').tap();
      await tool('help').tap();
      await ready.waitFor();
      await report(code);
      await shot(code);
      await tool('pause').tap();
      await page.locator('#resume-game').tap();
      if (id === 'jardim') {
        await tap('flower:0');
        await tap('water');
        await tap('flower:1');
        await tap('wind');
        assert.equal(await key('flower:1').getAttribute('aria-pressed'), 'true');
      } else if (id === 'estacao') {
        const offset = L === 3 ? 3 : 0;
        await tap('slot:slot-' + offset);
        for (let i = offset; i < [0, 3, 4, 6][L]; i++) {
          await tap('piece:piece-' + i);
          if (i === offset) await tap('slot:slot-' + (i + 1));
          await tap('slot:slot-' + i);
        }
      } else if (id === 'pares') {
        const groups =
          L === 3 ? ['clothes', 'teeth', 'door'] : L === 2 ? ['fox', 'owl', 'bee'] : ['fox', 'owl'];
        await tap('card:' + groups[0] + '-0');
        await tap('card:' + groups[1] + '-0');
        for (const a of groups) {
          await tap('card:' + a + '-0');
          await tap('card:' + a + '-1');
        }
      } else if (id === 'rotina') {
        const steps = createRoutine(L).steps.map((x) => 'step:' + x.id);
        await tap(steps[1]);
        await tap(steps[0]);
        await tap('undo');
        if (L === 3) steps.splice(1, 2, steps[2], steps[1]);
        for (const a of steps) await tap(a);
      } else if (id === 'mercado') {
        await tap('refuse');
        assert.equal(await ready.getAttribute('data-complete'), 'true');
        await tool('again').tap();
        await tap('choose:maca');
        await tap('choose:maca');
        await tap('choose:banana');
        await tap('confirm');
      } else if (id === 'emocoes') {
        for (let i = 0; i < L; i++) {
          await tap(i ? 'emotion:nao-sei' : 'emotion:triste');
          await tap('continue');
          if (!i) await shot(code + '-care');
          await tap('care:espaco');
          await tap('next');
        }
      } else if (id === 'voz') {
        const { keys } = createVoice(L);
        for (const k of keys) {
          await tap(k);
          assert.equal(await key(k).getAttribute('aria-pressed'), 'true');
        }
        const last = keys.at(-1);
        await report(code + '-pedido');
        assert.equal(await key(keys[0]).getAttribute('aria-pressed'), 'false');
        await tap('repeat');
        assert.equal(await key(last).getAttribute('aria-pressed'), 'true');
        await shot(code + '-pedido');
        if (L === 2) {
          await page.setViewportSize({ width: 1024, height: 768 });
          await sync();
          await report(code + '-paisagem');
          await tool('pause').tap();
          await page.locator('#resume-game').tap();
          assert.equal(await key(last).getAttribute('aria-pressed'), 'true');
        }
        await tap('mute');
        assert.equal(await key('mute').getAttribute('aria-pressed'), 'false');
        await tap(keys[0]);
        assert.equal(await key(last).getAttribute('aria-pressed'), 'false');
        assert.equal(await key(keys[0]).getAttribute('aria-pressed'), 'true');
        await tap('mute');
        assert.equal(await key('mute').getAttribute('aria-pressed'), 'true');
        await tap('clear');
        assert.equal(await key(keys[0]).getAttribute('aria-pressed'), 'false');
      } else if (id === 'trilhas') {
        await tap('point:1');
        for (const [i] of createTrail(L).points.entries()) await tap('point:' + i);
      }
      const openEnded = id === 'jardim' || id === 'voz';
      assert.equal(await ready.getAttribute('data-complete'), String(!openEnded), code);
      if (L === 1) await shot(code + '-fim');
      await tool('again').tap();
      assert.equal(await ready.getAttribute('data-complete'), 'false');
      assert.equal(await page.locator('canvas').count(), 1);
      assert.equal(await page.locator('.game-page').count(), 0);
      assert.equal(await page.evaluate(() => JSON.parse(localStorage['evolui-settings']).sound), false);
      console.log('OK', code);
    }
    await tool('level').tap();
    await back();
  }
  // Reduced motion must lead directly through the door to both bookcases.
  await page.setViewportSize({ width: 1440, height: 810 });
  await sync();
  await page.touchscreen.tap(720, 319);
  await page.locator('#evolui-loading').waitFor({ state: 'hidden' });
  // At the end of loading, an animated crossing would expose a skip button.
  assert.equal(await page.locator('.garden-skip').count(), 0);
  const yard = page.locator('.garden-ui');
  const rack = yard.locator('.garden-cards [data-activity]');
  const action = (name) => yard.getByRole('button', { name, exact: true });
  const cards = () => rack.evaluateAll((els) => els.map((el) => el.dataset.activity));
  const cardIds = (items) => items.map((item) => item.id);
  const checkYard = async (expected) => {
    await yard.waitFor();
    await page.locator('#evolui-loading').waitFor({ state: 'hidden' });
    assert.deepEqual(await cards(), cardIds(expected));
  };
  const openCard = async (item, expected) => {
    await yard.locator('[data-activity="' + item.id + '"]').tap();
    if (item.family) {
      await page.locator('.atlas-shell[data-atlas="'+item.id+'"] .atlas-board button').first().waitFor();
      await page.locator('.atlas-top [data-act=back]').tap();
      await checkYard(expected);
      return;
    }
    await ready.waitFor();
    assert.equal(await ready.getAttribute('data-station'), item.launch || item.id);
    assert(await yard.isHidden());
    await report(item.id);
    if (item.id === 'bolinha') {
      await tap('esconder');
      await tap('rever');
      assert(await key('esconder').isVisible());
    }
    await back();
    await checkYard(expected);
    console.log('OK jardim', item.id);
  };
  const titles = ['Descobertas', 'Dia a dia'];
  for (const [n, title] of titles.entries()) {
    if (n) {
      await page.setViewportSize(screens[1]);
      await sync();
    }
    await checkYard(garden.slice(0,12));
    assert.equal(await yard.locator('.garden-signs button').count(), 2);
    await report('jardim-' + (n ? 'retrato' : 'paisagem'));
    await shot('jardim-' + (n ? 'retrato' : 'paisagem'));
    const items = shelfPage(garden, n);
    // A card works directly from the overview. Magnifying is optional.
    await openCard(items[0], garden.slice(0,12));
    await action('Ampliar ' + title).tap();
    await checkYard(items);
    await report('estante-' + (n + 1));
    for (const item of items.slice(1)) await openCard(item, items);
    await action('Próxima estante').tap();
    await checkYard(shelfPage(garden, n + 1));
    await action('Estante anterior').tap();
    await checkYard(items);
    await action('Ver estantes').tap();
    await checkYard(garden.slice(0,12));
  }
  await page.setViewportSize({ width: 1440, height: 810 });
  await sync();
  for (let i=1;i<=2;i++) {
    await action('Próxima estante').tap();
    const pair = garden.slice(12*i,12*i+12);
    await checkYard(pair);
    for (const item of pair) await openCard(item,pair);
  }
  await action('Próxima estante').tap();
  await checkYard(garden.slice(0,12));
  await yard.locator('.garden-school').tap();
  await yard.waitFor({ state: 'hidden' });
  await page.locator('#evolui-loading').waitFor({ state: 'hidden' });
  assert(await canvas.evaluate((c) => c.isConnected));
  await page.keyboard.press('Escape');
  await page.locator('#direct').tap();
  assert.equal(await page.locator('.game-card').count(), 43);
  assert.deepEqual(
    await page.locator('.game-card').evaluateAll((els) => els.map((el) => el.dataset.game)),
    allIds,
  );
  await page.context().close();
  const alt = await prepare({ width: 390, height: 844 }, true, true);
  await alt.page.locator('#fallback-list').tap();
  for (const id of allIds) {
    await alt.page.locator('[data-game="' + id + '"]').tap();
    if (garden.find(g=>g.id===id)?.family) {
      await alt.page.locator('.atlas-board button:visible').first().waitFor();
      if (id === 'quitanda') {
        const coin = alt.page.locator('.atlas-board [data-token="0"]');
        assert(await coin.isVisible());
        assert(await coin.isEnabled());
        await coin.tap();
        assert.equal(await alt.page.locator('.ct-total').textContent(), 'Total 1');
      }
      await alt.page.locator('.atlas-top [data-act=back]').tap();
      continue;
    }
    await alt.page.locator('#game-board button').first().waitFor();
    if (id === 'voz') {
      const card = (k) => alt.page.locator('#game-board [data-key="' + k + '"]');
      const output = alt.page.locator('#game-board output');
      await card('agua').tap();
      assert.equal(await output.textContent(), 'Quero água.');
      await card('mute').tap();
      await card('ajuda').tap();
      assert.equal(await output.textContent(), 'Preciso de ajuda.');
      assert(await card('repeat').isDisabled());
      await card('clear').tap();
      assert(await card('clear').isDisabled());
      assert(await card('repeat').isDisabled());
    }
    await alt.page.locator('#back').tap();
  }
  console.log('Alternativa sem WebGL:', allIds.length, 'atividades');
  console.log('Alvos', JSON.stringify(logs));
  assert.deepEqual(logs, []);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
} finally {
  await browser.close();
}
