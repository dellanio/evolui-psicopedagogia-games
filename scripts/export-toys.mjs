// Export each station independently, then reimport and measure the resulting GLB.
import { build } from 'vite';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { games } from '../src/catalog.mjs';
const entry = resolve('scripts/models-entry.mjs');
const result = await build({
  configFile: false,
  publicDir: false,
  build: { lib: { entry, formats: ['iife'], name: 'ExportToys' }, write: false },
});
const js = [result]
  .flat()
  .flatMap((output) => output.output)
  .find((f) => f.type === 'chunk').code;
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: js });
  const folder = resolve('dist', 'modelos');
  await mkdir(folder, { recursive: true });
  for (const { id } of games) {
    const bytes = Buffer.from(await page.evaluate((id) => window.stationGLB(id), id), 'base64');
    if (bytes.toString('ascii', 0, 4) !== 'glTF' || bytes.readUInt32LE(8) !== bytes.length)
      throw Error('GLB inválido');
    await writeFile(resolve(folder, id + '.glb'), bytes);
    console.log(id, bytes.length, 'bytes');
  }
} finally {
  await browser.close();
}
