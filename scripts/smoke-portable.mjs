import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const out = process.env.SMOKE_OUT || '/tmp/evolui-smoke';
await mkdir(out, { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--disable-dev-shm-usage',
  ],
});
try {
  const page = await b.newPage({ viewport: { width: 1440, height: 810 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (r.url().startsWith('http')) errors.push(r.url().slice(0, 60));
  });
  page.on('console', (m) => console.log(m.type(), m.text().slice(0, 140)));
  const start = Date.now();
  await page.context().setOffline(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(pathToFileURL(resolve('dist/Evolui-3D.html')).href);
  await page.locator('#evolui-loading').waitFor({ state: 'hidden', timeout: 30000 });
  await page.locator('#world canvas').waitFor({ timeout: 30000 });
  console.log('Visible canvas', Date.now() - start);
  await page.screenshot({ path: out + '/offline.png' });
  await page.mouse.click(862, 641);
  await page.waitForTimeout(400);
  const train = await page.screenshot({ path: out + '/trem.png' });
  console.log('Arrow focus', Date.now() - start);
  await page.mouse.click(720, 407);
  await page.locator('[data-station=estacao][data-ready=true]').waitFor({ timeout: 25000 });
  await page.locator('[data-key="piece:piece-0"]').click();
  await page.keyboard.press('Escape');
  await page.locator('#opt-sound').check();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('[data-key="piece:piece-0"]').getAttribute('aria-pressed'), 'true');
  await page.locator('[data-tool=back]').click();
  await page.locator('.toy-controls').waitFor({ state: 'detached' });
  await page.waitForTimeout(300);
  const after = await page.screenshot({ path: out + '/retorno.png' });
  assert.ok(train.equals(after), 'A vista do trem mudou ao voltar da atividade');
  await page.keyboard.press('Escape');
  await page.locator('#entry').click({ timeout: 8000 });
  await page.waitForTimeout(400);
  await page.keyboard.press('Escape');
  await page.locator('#direct').click();
  await page.locator('[data-game="pares"]').click();
  await page.locator('.pair-card').first().click();
  await page.locator('#pause-game').click();
  await page.locator('#resume-game').click();
  assert.equal(await page.locator('.pair-card[aria-pressed=true]').count(), 1);
  await page.locator('#back').click();
  assert.equal(await page.locator('.game-card').count(), 43);
  assert.deepEqual(
    await page.locator('.catalog-grid').evaluateAll((grids) => grids.map((g) => g.children.length)),
    [8, 35],
  );
  await page.locator('[data-game=ninhos]').click();
  await page.locator('.atlas-board .ct-game button').first().click();
  await page.locator('.atlas-top [data-act=back]').click();
  assert.deepEqual(errors, []);
  console.log('OK — HTML local sem rede, foco no trem, retorno à mesma vista e pausa com carta preservada.');
} finally {
  await b.close();
}
