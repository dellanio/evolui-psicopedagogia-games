// Reproducible offline copy for evaluation without installing a web server.
import { bundle } from './bundle.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const { code, css } = await bundle();
const license = await readFile('node_modules/three/LICENSE', 'utf8');
const fontLicense = await readFile('public/Baloo2-OFL.txt', 'utf8');
const html = (await readFile('index.html', 'utf8'))
  .replace('</head>', () => '<style>' + css + '</style>\n<!-- Three.js\n' + license + '\nBaloo 2\n' + fontLicense + '-->\n</head>')
  .replace(
    /<script[^>]+src="[^"]*main.mjs"[^>]*><\/script>/,
    () => '<script>' + code.replace(/<\/script/gi, '<\\/script') + '</script>',
  );
if (!html.includes('toy-controls') || html.includes('src="/src/main.mjs"'))
  throw Error('Recurso externo no HTML.');
await mkdir('dist', { recursive: true });
await writeFile('dist/Evolui-3D.html', html);
console.log('dist/Evolui-3D.html', Buffer.byteLength(html));

// The same offline bundle can start at the illustrated index on phones.
if (!html.includes('<body>')) throw Error('Início do documento ausente.');
await writeFile('dist/Evolui-Atlas.html',html.replace('<body>', '<body data-start="atlas">'));
console.log('dist/Evolui-Atlas.html');
