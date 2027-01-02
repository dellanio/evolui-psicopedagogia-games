import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { commands } from '../src/imitar/session.mjs';
import { clipFor } from '../src/imitar/clips.mjs';

test('a pelúcia inclui os gestos na ordem dos comandos, bola, expressão e encerramentos', () => {
  const data = readFileSync(new URL('../public/imitar/pelucia.glb', import.meta.url));
  assert.equal(data.toString('ascii', 0, 4), 'glTF');
  assert.equal(data.readUInt32LE(8), data.length);
  const gltf = JSON.parse(data.toString('utf8', 20, 20 + data.readUInt32LE(12)));
  assert.equal(gltf.skins[0].joints.length, 39);
  assert.deepEqual(
    commands.map((_, i) => clipFor(i)),
    ['ClapSlow', 'TouchNose', 'RaiseArms', 'StompFoot', 'PickUpToy'],
  );
  for (const id of [...commands.keys(), 'incomplete', 'complete']) {
    const clip = gltf.animations.find((a) => a.name === clipFor(id));
    assert.ok(clip);
    const targets = clip.channels.map((c) => c.target);
    assert.ok(targets.some((t) => t.path === 'rotation'));
    assert.ok(targets.some((t) => t.path === 'weights'));
    assert.equal(
      targets.some((t) => gltf.nodes[t.node].name === 'Bola'),
      id === 4,
    );
  }
});
