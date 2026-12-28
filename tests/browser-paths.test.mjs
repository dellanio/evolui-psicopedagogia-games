import assert from 'node:assert/strict';
import test from 'node:test';
import { posix, win32 } from 'node:path';
import { assetFile } from '../scripts/browser-paths.mjs';

for (const [name, paths, root] of [
  ['Windows', win32, 'C:/Projetos/Evolui Jogos/dist'],
  ['POSIX', posix, '/projetos/Evolui Jogos/dist'],
]) {
  test('o navegador de teste encontra o índice e os módulos em ' + name, () => {
    const base = paths.resolve(root);
    assert.equal(assetFile(base, '/', paths), paths.join(base, 'index.html'));
    assert.equal(assetFile(base, '/assets/contar.js', paths), paths.join(base, 'assets', 'contar.js'));
    assert.equal(assetFile(base, '/../dist-antigo/index.html', paths), null);
    assert.equal(assetFile(base, '/..', paths), null);
  });
}
