import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
