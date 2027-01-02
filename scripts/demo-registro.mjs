// Serves the parent demo and the sandboxed package from one address.
// Usage: node scripts/pacote.mjs && node scripts/demo-registro.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { assetFile } from './browser-paths.mjs';
import { versaoDoJogo } from '../src/registro/versao.mjs';

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain' };
// The package needs nothing beyond its own files and inlined data.
export const politica =
  "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data:; connect-src data:";

export async function servir(porta = 0) {
  const server = createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://local');
    const jogo = pathname.startsWith('/jogos/');
    const file = jogo ? assetFile(resolve('dist'), pathname) : assetFile(resolve('scripts/demo-registro'), pathname);
    try {
      let body = await readFile(file);
      if (!jogo && file.endsWith('.html'))
        body = String(body).replace('<html ', `<html data-versao="${versaoDoJogo}" `);
      const headers = { 'content-type': (mime[extname(file)] || 'application/octet-stream') + '; charset=utf-8' };
      if (jogo) headers['content-security-policy'] = politica;
      res.writeHead(200, headers).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((pronto) => server.listen(porta, '127.0.0.1', pronto));
  return { url: 'http://127.0.0.1:' + server.address().port + '/', fechar: () => server.close() };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log('Demonstração em ' + (await servir(4180)).url);
