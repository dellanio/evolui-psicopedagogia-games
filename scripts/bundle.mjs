// The whole game in one classic script and one style sheet, assets included.
import { build } from 'vite';
import { resolve } from 'node:path';
export async function bundle() {
  const result = await build({
    configFile: false,
    publicDir: false,
    base: './',
    build: {
      lib: { entry: resolve('src/main.mjs'), formats: ['iife'], name: 'Evolui' },
      write: false,
      cssCodeSplit: false,
      assetsInlineLimit: 8000000,
      rolldownOptions: { output: { codeSplitting: false } },
    },
  });
  const files = [result].flat().flatMap((item) => item.output);
  const scripts = files.filter((f) => f.type === 'chunk');
  const css = files
    .filter((f) => f.fileName.endsWith('.css'))
    .map((f) => f.source)
    .join('\n');
  if (scripts.length !== 1 || !css || files.length !== 2)
    throw Error('Não foi possível incorporar todos os recursos.');
  return { code: scripts[0].code, css };
}
