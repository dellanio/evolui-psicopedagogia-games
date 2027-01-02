import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clipFor } from '../src/imitar/clips.mjs';
import { eyelid } from '../src/imitar/eyes.mjs';

const glb = readFileSync(new URL('../public/imitar/pelucia.glb', import.meta.url));
const model = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)));
const eyes = model.meshes.find((m) => m.extras?.targetNames?.includes('EyesOpen'));

test('A pelúcia usa uma única superfície de acrílico escuro e dois reflexos independentes', () => {
  const materials = eyes.primitives.map((p) => model.materials[p.material]);
  const lenses = materials.filter((m) => m.extensions?.KHR_materials_clearcoat);
  assert.equal(lenses.length, 1);
  const lens = lenses[0].pbrMetallicRoughness;
  const coat = lenses[0].extensions.KHR_materials_clearcoat;
  assert.equal(lens.metallicFactor, 0);
  assert.ok(lens.roughnessFactor >= 0.04 && lens.roughnessFactor <= 0.08);
  assert.equal(coat.clearcoatFactor, 1);
  assert.ok(coat.clearcoatRoughnessFactor >= 0.03 && coat.clearcoatRoughnessFactor <= 0.05);
  const [red, green, blue] = lens.baseColorFactor;
  assert.ok(red < 0.014 && red > green && green > blue);
  assert.equal(lens.baseColorTexture, undefined);
  const highlights = materials.filter((m) => m.emissiveFactor);
  assert.equal(highlights.length, 2);
  assert.ok(highlights.some((m) => m.emissiveFactor.every((v) => v === 1)));
  assert.ok(highlights.some((m) => m.emissiveFactor.every((v) => v > 0 && v < 0.5)));
});

test('O olho e os dois reflexos acompanham a cabeça e a abertura dos olhos nas dez animações', () => {
  const index = model.nodes.findIndex((n) => n.mesh === model.meshes.indexOf(eyes));
  const skin = model.skins[model.nodes[index].skin];
  assert.ok(skin.joints.some((i) => model.nodes[i].name === 'Cabeca'));
  for (const p of eyes.primitives) {
    assert.ok(Number.isInteger(p.attributes.JOINTS_0));
    assert.ok(Number.isInteger(p.attributes.WEIGHTS_0));
    assert.ok(Number.isInteger(p.targets[0].POSITION));
  }
  assert.equal(model.animations.length, 10);
  for (const clip of model.animations) {
    assert.ok(
      clip.channels.some(({ target }) => target.node === index && target.path === 'weights'),
      clip.name,
    );
  }
});

function weights(accessor) {
  const { bufferView, byteOffset = 0, componentType, normalized, count } = model.accessors[accessor];
  const view = model.bufferViews[bufferView];
  const start = 28 + glb.readUInt32LE(12) + (view.byteOffset ?? 0) + byteOffset;
  const [size, read] = {
    5121: [1, (at) => glb.readUInt8(at) / (normalized ? 255 : 1)],
    5123: [2, (at) => glb.readUInt16LE(at) / (normalized ? 65535 : 1)],
    5126: [4, (at) => glb.readFloatLE(at)],
  }[componentType];
  return Array.from({ length: count }, (_, i) => read(start + i * (view.byteStride ?? size)));
}

test('Em cada gesto os olhos começam e terminam abertos, e fecham por completo só para piscar', () => {
  const face = model.meshes.findIndex((m) => m.extras?.targetNames?.includes('Blink'));
  const names = model.meshes[face].extras.targetNames;
  for (const id of [0, 1, 2, 3, 4, 'complete', 'incomplete']) {
    const clip = model.animations.find((a) => a.name === clipFor(id));
    const channel = clip.channels.find(
      ({ target }) => target.path === 'weights' && model.nodes[target.node].mesh === face,
    );
    const values = weights(clip.samplers[channel.sampler].output);
    const lids = values.filter((_, i) => i % names.length === names.indexOf('Blink')).map(eyelid);
    assert.equal(lids[0].openness, 1, clip.name);
    assert.equal(lids.at(-1).openness, 1, clip.name);
    assert.ok(Math.min(...lids.map((l) => l.openness)) < 0.01, clip.name);
    const shut = lids.filter((l) => l.openness < 0.5).length / lids.length;
    assert.ok(shut < 0.2, `${clip.name}: ${shut}`);
  }
  // While the eye is visibly open the bead must never sink into the face.
  assert.equal(eyelid(0.5).raised, 1);
  assert.equal(eyelid(1).raised, 0);
});

test('O modelo usa caminho relativo, pois o site publica o jogo em uma subpasta', () => {
  const source = readFileSync(new URL('../src/imitar/dinosaur.mjs', import.meta.url), 'utf8');
  assert.match(source, /loadAsync\('\.\/imitar\/pelucia\.glb'\)/);
});
