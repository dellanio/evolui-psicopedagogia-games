// Export the live WebGL scene as a PNG at a fixed aspect ratio for art review.
import { build } from 'vite';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const result = await build({
  configFile: false,
  publicDir: false,
  build: {
    lib: { entry: resolve('src/school-scene.mjs'), formats: ['iife'], name: 'Room' },
    write: false,
  },
});
const js = [result]
  .flat()
  .flatMap((output) => output.output)
  .find((f) => f.type === 'chunk').code;
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--disable-dev-shm-usage',
  ],
});
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.addScriptTag({ content: js });
  const png = await page.evaluate(() => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;inset:0;';
    document.body.append(el);
    const scene = window.Room.mountSchool(el);
    const data = el.querySelector('canvas').toDataURL('image/png');
    scene.destroy();
    return data.slice(data.indexOf(',') + 1);
  });
  const bytes = Buffer.from(png, 'base64');
  if (bytes.length < 100000 || bytes.readUInt32BE(16) !== 1920 || bytes.readUInt32BE(20) !== 1080)
    throw Error('Falha na renderização');
  await mkdir('dist', { recursive: true });
  await writeFile('dist/Evolui-Sala-Piloto-01.png', bytes);
  console.log('PNG', bytes.length);
} finally {
  await browser.close();
}
