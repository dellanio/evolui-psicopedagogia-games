// Deterministic frame sampling of the actual renderer. The product clock is unchanged.
import { prepare, out, browser, errors, external } from './test-lab.mjs';
import { STATIONS, START_POSE, roomFov, stationScale } from '../src/room/layout.mjs';
import { PerspectiveCamera, Vector3 } from 'three';
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
const views = { desktop: [1200, 720], tablet: [900, 690], celular: [390, 844] };
const results = [];
try {
  for (const [device, [width, height]] of Object.entries(views)) {
    const { page, ctx } = await prepare({ width, height }, true);
    page.setDefaultTimeout(30000);
    const canvas = page.locator('#world canvas');
    await canvas.waitFor();
    const capture = async (name) =>
      page.screenshot({ path: out + '/' + device + '-' + name + '.jpg', quality: 94 });
    await page.evaluate(() => {
      // Manually advance only application frames, never change Three.js state.
      const raf = window.requestAnimationFrame.bind(window);
      const pending = new Map();
      let clock = 1000,
        serial = 0;
      window.requestAnimationFrame = (fn) => {
        pending.set(++serial, fn);
        return serial;
      };
      window.cancelAnimationFrame = (id) => pending.delete(id);
      window.advance = async (ms) => {
        clock += ms;
        const todo = [...pending.values()];
        pending.clear();
        todo.forEach((fn) => fn(clock));
        await new Promise((done) => raf(() => raf(() => done())));
      };
    });
    const step = async (dt = 200) => page.evaluate((t) => window.advance(t), dt);
    const fire = async (sel) => {
      const rect = await page.locator(sel).boundingBox();
      assert(rect, sel);
      await page.touchscreen.tap(rect.x + rect.width / 2, rect.y + rect.height / 2);
    };
    const lens = new PerspectiveCamera(roomFov(width / height), width / height, 0.042, 34);
    lens.position.set(START_POSE.x, 1.77, START_POSE.z);
    lens.rotation.set(START_POSE.pitch, START_POSE.yaw, 0, 'YXZ');
    lens.updateMatrixWorld();
    const train = STATIONS.find((s) => s.id === 'estacao');
    // Aim at the actual engine instead of the empty gap between cars.
    const pt = new Vector3(-0.69, 1.49, 0.013)
      .multiplyScalar(stationScale(train))
      .applyAxisAngle(new Vector3(0, 1, 0), train.yaw * 0.52)
      .add(new Vector3(train.x, 0, train.z))
      .project(lens);
    const start = async () => page.touchscreen.tap(((1 + pt.x) * width) / 2, ((1 - pt.y) * height) / 2);
    const original = await capture('sala');
    await start();
    await step(0);
    assert.equal(await page.locator('.toy-controls').getAttribute('data-station'), 'estacao');
    for (let j = 1; j <= 6; j++) {
      await step();
      if (j === 4) await capture('magia');
    }
    await step(134);
    await capture('ajuda');
    assert.equal(await page.locator('[data-ready=true]').count(), 1);
    await fire('[data-key="piece:piece-0"]');
    await step();
    assert.equal(await page.locator('[data-key="piece:piece-0"]').getAttribute('aria-pressed'), 'true');
    await fire('[data-key="slot:slot-0"]');
    await step();
    await step();
    assert.equal(await page.locator('[data-key="slot:slot-0"]').count(), 0);
    await capture('jogo');
    await fire('[data-tool=back]');
    await step(0);
    for (let i = 0; i < 5; i++) await step(i === 4 ? 160 : 200);
    await page.mouse.move(0, 0);
    const after = await capture('volta');
    assert.equal(await page.locator('.toy-controls').count(), 0);
    results.push({ device, width, height, identical: original.equals(after) });
    console.log(results.at(-1));
    // Cancel a second flight midway; the pending guide must not open later.
    await start();
    await step(0);
    await step(180);
    await step(180);
    await fire('[data-tool=back]');
    await step(0);
    await step();
    await step();
    assert.equal(await page.locator('.toy-controls').count(), 0);
    assert.equal(await page.locator('canvas').count(), 1);
    await ctx.close();
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await writeFile(out + '/cameras.json', JSON.stringify(results, null, 2));
  assert(
    results.every((x) => x.identical),
    'A vista anterior deve ser recuperada',
  );
} finally {
  await browser.close();
}
