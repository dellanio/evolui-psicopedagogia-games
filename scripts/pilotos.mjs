import assert from 'node:assert/strict';
import { browser, errors } from './test-lab.mjs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { locations, prices, payments } from '../src/atlas/contar/rules.mjs';
try {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 1024, height: 820 },
    reducedMotion: 'reduce',
  });
  page.on('pageerror', (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.log(msg.text());
      errors.push(msg.text());
    }
  });
  page.setDefaultTimeout(16000);
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(resolve('dist/Evolui-Atlas.html')).href);
  const q = (s) => page.locator(s),
    tap = (s) => q(s).tap();
  await tap('[data-topic="6"]');
  assert.equal(await q('.ad-grid button:visible').count(), 3);
  for (const id of ['ninhos', 'tatu', 'quitanda']) {
    await tap('[data-game=' + id + ']');
    for (let level = 1; level <= 3; level++) {
      await page.setViewportSize({ width: [390, 1024, 320][level - 1], height: 830 });
      await tap('[data-level="' + level + '"]');
      let n =
        id === 'tatu'
          ? locations[level - 1].order.length
          : id === 'quitanda'
            ? prices[level - 1].length
            : 3;
      for (let i = 0; i < n; i++) {
        await q('.ct-3d canvas').waitFor();
        assert(await q('dialog').evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
        if (id === 'ninhos') {
          const birds = q('.ct-bird');
          await birds.first().tap();
          const pos = await birds.first().boundingBox();
          await page.touchscreen.tap(pos.x + pos.width / 2, pos.y + pos.height / 2);
          assert.equal(await q('.ct-mark:visible').count(), 1);
          await tap('.ct-answer[aria-label^="' + (await birds.count()) + ' "]');
        } else if (id === 'tatu') {
          const k = locations[level - 1].order[i];
          await q('.ct-spot')
            .nth((k + 1) % 3)
            .tap();
          assert(await q('.ct-pet').evaluate((el) => el.hidden));
          await q('.ct-spot').nth(k).tap();
          assert(await q('.ct-pet').evaluate((el) => !el.hidden));
        } else {
          const { price, stock } = prices[level - 1][i];
          await tap('.ct-turn');
          await tap('[data-token="0"]');
          await tap('.ct-refund');
          assert.equal(await q('.ct-total').textContent(), 'Total 0');
          const solution = payments(price, stock)[0];
          for (const [j, count] of solution.entries())
            for (let m = 0; m < count; m++) await tap('[data-token="' + j + '"]');
          await tap('.ct-game .ct-primary');
        }
        if (process.env.SHOTS && (i === 0 || i === n - 1))
          await q('.ct-3d').screenshot({ path: '/tmp/' + id + level + i + '.png' });
        if (i < n - 1 || (id === 'quitanda' && level === 3)) await tap('.ct-after .ct-primary');
      }
      await q('[data-act=replay]').waitFor();
      console.log(id, level, n);
    }
    await tap('[data-act=back]');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
