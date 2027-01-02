import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { commands } from '../src/imitar/session.mjs';

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', deviceScaleFactor: 2, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(server.resolvedUrls.local[0] + '#painel');
  const link = page.getByRole('link', { name: 'Mestre Mandou' });
  assert.equal(await link.getAttribute('href'), '?jogo=mestre-mandou');
  await link.click();
  await page.waitForURL('**/?jogo=mestre-mandou');
  await page.waitForSelector('.stage canvas');
  await page.reload();
  await page.waitForSelector('.stage canvas');
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [1300, 600],
    [1280, 800],
    [820, 600],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(() => {
      const c = document.querySelector('.stage canvas');
      return Math.abs(c.height - c.parentElement.clientHeight * 2) <= 1;
    });
    const dimensions = await page.evaluate(() => {
      const rect = (selector) => document.querySelector(selector).getBoundingClientRect();
      return [
        rect('h1').left - rect('.brand').right,
        rect('.progress').left - rect('h1').right,
        rect('.stage').top - rect('h1').bottom,
        rect('footer').top - rect('.listen').bottom,
        ...Array.from(document.querySelectorAll('.imitar button:not(dialog button)'), (b) => b.offsetHeight),
      ];
    });
    console.log(width, height, dimensions);
    const [left, right, head, margin, ...sizes] = dimensions;
    assert.ok(left > 0 && right > 0 && head >= 0 && margin >= 16);
    assert.ok(sizes.every((size) => size >= 48));
  }
  if (process.env.IMITAR_CAPTURE) {
    await page.waitForTimeout(1200);
    await page.screenshot({ path: process.env.IMITAR_CAPTURE });
  }
  const listen = page.locator('.listen');
  const stop = page.getByRole('button', { name: 'Parar' });
  await listen.tap();
  await page.waitForSelector('.speaking');
  await page.waitForSelector('.speaking', { state: 'detached', timeout: 10000 });
  await stop.tap();
  const dialog = page.getByRole('dialog');
  const bounds = await dialog.boundingBox();
  const viewport = page.viewportSize();
  assert.ok(Math.abs(bounds.x + bounds.width / 2 - viewport.width / 2) < 2);
  assert.ok(Math.abs(bounds.y + bounds.height / 2 - viewport.height / 2) < 2);
  const heights = await dialog.locator('button').evaluateAll(buttons => buttons.map(b => b.offsetHeight));
  assert.ok(heights.length === 2 && heights.every(height => height >= 48));
  await page.getByRole('button', { name: 'Continuar' }).tap();
  for (const [i, command] of commands.entries()) {
    assert.equal(await page.locator('h1 span').textContent(), command + '!');
    assert.equal(await page.locator('.filled').count(), i + 1);
    await page
      .locator('footer button svg')
      .nth(i % 3)
      .tap();
  }
  assert.match(await page.locator('h1').textContent(), /Muito bem/);
  await listen.tap();
  await stop.tap();
  await page.locator('.confirm-stop').tap();
  assert.match(await page.locator('h1').textContent(), /incompleta/);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await listen.tap();
  const canvas = page.locator('.stage canvas');
  const first = await canvas.screenshot();
  await page.waitForTimeout(550);
  assert.ok(!first.equals(await canvas.screenshot()), 'O gesto deve se mover');
  assert.deepEqual(errors, []);
  console.log('Mestre Mandou OK');
} finally {
  await browser.close();
  await server.close();
}
