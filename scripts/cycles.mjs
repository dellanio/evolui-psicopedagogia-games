// Observe the browser's resource lifecycle without adding diagnostics to the game.
import { prepare, browser, errors, external } from './test-lab.mjs';
import assert from 'node:assert/strict';
try {
  const { page } = await prepare({ width: 844, height: 390 }, true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const canvas = await page.locator('#world canvas').elementHandle();
  await page.evaluate(() => {
    const stats = (window.audit = { buffers: 0, textures: 0, listeners: 0, audio: 0, connected: 0 });
    function wrap(proto, key, report) {
      const fn = proto[key];
      proto[key] = function (...args) {
        const v = fn.apply(this, args);
        report(v, ...args);
        return v;
      };
    }
    for (const [type, field] of [
      ['Buffer', 'buffers'],
      ['Texture', 'textures'],
    ]) {
      const p = WebGL2RenderingContext.prototype;
      const live = new Set();
      wrap(p, 'create' + type, (v) => {
        if (v) live.add(v);
        stats[field] = live.size;
      });
      wrap(p, 'delete' + type, (_, v) => {
        live.delete(v);
        stats[field] = live.size;
      });
    }
    for (const [name, n] of [
      ['addEventListener', 1],
      ['removeEventListener', -1],
    ])
      wrap(window, name, (_, k) => {
        if (['pointerup', 'pointercancel', 'pointermove'].includes(k)) stats.listeners += n;
      });
    const active = new Set();
    const Ctx = window.AudioContext;
    window.AudioContext = class extends Ctx {
      constructor(...args) {
        super(...args);
        stats.audio++;
      }
    };
    const proto = AudioBufferSourceNode.prototype;
    for (const name of ['connect', 'disconnect']) {
      const fn = proto[name];
      proto[name] = function (...args) {
        const v = fn.apply(this, args);
        if (name === 'connect') active.add(this);
        else active.delete(this);
        stats.connected = active.size;
        return v;
      };
    }
  });
  const open = page.locator('.accessible-controls [data-game="estacao"]');
  const piece = page.locator('[data-key="piece:piece-0"]');
  const after = () => page.evaluate(() => window.audit);
  const stats = [];
  for (let i = 0; i < 6; i++) {
    await open.focus();
    await page.keyboard.press('Enter');
    await page.locator('.toy-controls[data-ready=true]').waitFor();
    assert.equal(await page.locator('.toy-controls').count(), 1);
    assert.equal(
      await page.locator('button[data-tool]:not([aria-label]),button[data-key]:not([aria-label])').count(),
      0,
    );
    await piece.focus();
    await page.keyboard.press('Space');
    assert.equal(await piece.getAttribute('aria-pressed'), 'true');
    if (!i) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForFunction(
        () => document.querySelector('canvas').height > document.querySelector('canvas').width,
      );
      assert.equal(await piece.getAttribute('aria-pressed'), 'true');
      assert.equal((await after()).audio, 0);
      await page.keyboard.press('Escape');
      await page.locator('#opt-sound').check();
      await page.locator('#resume-game').click();
      assert.equal(await piece.getAttribute('aria-pressed'), 'true');
    }
    await page.locator('[data-tool=help]').press('Enter');
    for (let n = 0; n < 3; n++) await piece.tap();
    if (i % 2 === 0) {
      await page.keyboard.press('Escape');
      await page.locator('#back-to-room').click();
    } else await page.locator('[data-tool=back]').press('Enter');
    await page.locator('.toy-controls').waitFor({ state: 'detached' });
    assert.equal(await page.locator('canvas').count(), 1);
    assert(await canvas.evaluate((c) => c.isConnected));
    assert(await open.evaluate((el) => el === document.activeElement));
    const state = await after();
    console.log(i + 1, state);
    assert.equal(state.audio, 1);
    assert.equal(state.connected, 0);
    assert.equal(state.listeners, 0);
    stats.push(state);
  }
  for (const state of stats.slice(2)) assert.deepEqual(state, stats[1]);
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
} finally {
  await browser.close();
}
