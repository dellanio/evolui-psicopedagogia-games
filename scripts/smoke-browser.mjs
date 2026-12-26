import { prepare, out, browser, errors, external, ids } from './test-lab.mjs';
import assert from 'node:assert/strict';
import { createRoutine } from '../src/games/rotina.mjs';
import { createBridge } from '../src/games/construcao.mjs';
import { createTrail } from '../src/games/trilhas.mjs';
const photos = process.env.SHOTS === '1';
const logs = [];
const targets = {
  pares: [651, 315, 650, 408],
  estacao: [773, 344, 792, 410],
  rotina: [84, 309, 119, 489],
  emocoes: [292, 357, 311, 440],
  jardim: [486, 320, 506, 416],
  mercado: [937, 352, 946, 415],
  construcao: [1067, 358, 1100, 429],
  trilhas: [1354, 361, 1332, 478],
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
      const spots = [...document.querySelectorAll('.touch-zone,.wood-key')].map((b) => [
        b.dataset.key || b.dataset.tool,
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
    const box = await key(k).boundingBox();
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
  for (const id of (process.env.GAMES || ids.join(',')).split(',')) {
    console.log('Entrando', id);
    const [x, y, px, py] = targets[id];
    await page.setViewportSize({ width: 1440, height: 810 });
    await sync();
    await page.mouse.click(x, y);
    await ready.waitFor();
    assert.equal(await ready.getAttribute('data-station'), id);
    await back();
    await page.touchscreen.tap(px, py);
    await ready.waitFor();
    assert.equal(await ready.getAttribute('data-station'), id);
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
      } else if (id === 'construcao') {
        if (L === 3) assert.equal(await key('mode').getAttribute('aria-pressed'), 'true');
        if (L >= 2) await tap('mode');
        await tap('block:stone');
        for (const [i, t] of createBridge(L).target.entries())
          await tap(i % 2 && L !== 2 ? 'partner' : 'block:' + t);
      } else if (id === 'trilhas') {
        await tap('point:1');
        for (const [i] of createTrail(L).points.entries()) await tap('point:' + i);
      }
      if (id !== 'jardim') assert.equal(await ready.getAttribute('data-complete'), 'true', code);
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
  await page.keyboard.press('Escape');
  await page.locator('#direct').click();
  assert.equal(await page.locator('.game-card').count(), 8);
  await page.context().close();
  const alt = await prepare({ width: 390, height: 844 }, true, true);
  await alt.page.locator('#fallback-list').tap();
  for (const id of ids) {
    await alt.page.locator('[data-game="' + id + '"]').tap();
    await alt.page.locator('#game-board button').first().waitFor();
    await alt.page.locator('#back').tap();
  }
  console.log('Alternativa sem WebGL: 8/8');
  console.log('Alvos', JSON.stringify(logs));
  assert.deepEqual(logs, []);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
} finally {
  await browser.close();
}
