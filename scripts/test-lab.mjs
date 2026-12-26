import { chromium } from 'playwright';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, extname } from 'node:path';

const base = resolve(process.env.TEST_DIST || 'dist'),
  out = process.env.SMOKE_OUT || '/tmp/evolui-smoke';
await mkdir(out, { recursive: true });
const mime = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};
let launch = { headless: true };
if (process.env.CHROMIUM_PATH)
  launch = {
    ...launch,
    executablePath: process.env.CHROMIUM_PATH,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
    ],
  };
const browser = await chromium.launch(launch);
const ids = ['jardim', 'pares', 'estacao', 'rotina', 'mercado', 'emocoes', 'voz', 'trilhas'];
const errors = [],
  external = [];
async function prepare(viewport, hasTouch = false, noWebGL = false) {
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: Number(process.env.RENDER_SCALE || 1),
    hasTouch,
  });
  if (noWebGL)
    await ctx.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        if (String(type).startsWith('webgl')) return null;
        return original.call(this, type, ...rest);
      };
    });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/*', async (route) => {
    const u = new URL(route.request().url());
    if (u.origin !== 'http://evolui.test') {
      external.push(u.origin);
      return route.abort();
    }
    const p = resolve(base, '.' + (u.pathname === '/' ? '/index.html' : u.pathname));
    if (!p.startsWith(base + '/')) return route.abort();
    try {
      await route.fulfill({
        body: await readFile(p),
        contentType: mime[extname(p)] || 'application/octet-stream',
      });
    } catch {
      await route.fulfill({ status: 404, body: 'not found' });
    }
  });
  await page.goto('http://evolui.test/');
  // Let the real animation frames finish boot before any test takes over the clock.
  await page.locator('#evolui-loading').waitFor({ state: 'hidden', timeout: 35000 });
  await page.locator('#app[aria-busy="false"]').waitFor({ state: 'attached' });
  return { page, ctx };
}
export { prepare, out, browser, errors, external, ids };
