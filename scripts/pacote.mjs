// Versioned package for a sandboxed frame: dist/jogos/<version>/.
// Classic script and plain style sheet, because a frame without
// allow-same-origin cannot load modules, fonts or fetches without CORS.
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { bundle } from './bundle.mjs';
import { versaoDoJogo, versoesDoConteudo } from '../src/registro/versao.mjs';

const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const { code, css: original } = await bundle();
// One font lives in the public folder and comes along. The rooms of Mestre
// Mandou do not: that game is outside the package and its link is hidden.
const fonte = await readFile('public/imitar/fredoka-latin-600-normal.woff2', 'base64');
const css = original
  .replaceAll('/imitar/fredoka-latin-600-normal.woff2', 'data:font/woff2;base64,' + fonte)
  .replace(/url\(\/imitar\/[^)]*\)/g, 'url(data:,)');
if (/url\(["']?(?!["']?data:)/.test(css)) throw Error('O estilo ainda aponta para fora do pacote.');
const html = (await readFile('index.html', 'utf8'))
  .replace('<body>', '<body data-pacote>')
  // The first paint comes before the script knows who opened the page.
  .replace('>Preparando a escola…<', '>Carregando…<')
  .replace('</head>', '  <link rel="stylesheet" href="jogo.css" />\n  </head>')
  .replace(/<script[^>]+src="[^"]*main.mjs"[^>]*><\/script>/, '<script src="jogo.js"></script>');
if (!html.includes('data-pacote') || html.includes('Preparando a escola') || !html.includes('jogo.css') || !html.includes('"jogo.js"'))
  throw Error('Página do pacote incompleta.');
const arquivos = {
  'index.html': html,
  'jogo.css': css,
  'jogo.js': code,
  'licencas.txt':
    'Three.js\n' + (await readFile('node_modules/three/LICENSE', 'utf8')) +
    '\nBaloo 2\n' + (await readFile('public/Baloo2-OFL.txt', 'utf8')) +
    '\nFredoka\n' + (await readFile('public/imitar/Fredoka-OFL.txt', 'utf8')),
};
const pasta = 'dist/jogos/' + versaoDoJogo;
await rm(pasta, { recursive: true, force: true });
await mkdir(pasta, { recursive: true });
const lista = [];
for (const nome of Object.keys(arquivos).sort()) {
  const dados = Buffer.from(arquivos[nome]);
  await writeFile(pasta + '/' + nome, dados);
  lista.push({ nome, bytes: dados.length, sha256: sha256(dados) });
}
// Same result as: sha256sum index.html jogo.css jogo.js licencas.txt | sha256sum
const verificacao = sha256(lista.map((f) => f.sha256 + '  ' + f.nome + '\n').join(''));
const manifesto = { formato: 1, versaoDoJogo, versoesDoConteudo, arquivos: lista, verificacao };
await writeFile(pasta + '/manifesto.json', JSON.stringify(manifesto, null, 2) + '\n');
console.log(pasta, JSON.stringify(manifesto));
