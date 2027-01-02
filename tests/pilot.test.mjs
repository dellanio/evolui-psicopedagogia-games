import { test } from 'node:test';
import assert from 'node:assert/strict';
import { roomSettings, routeGame } from '../src/catalog.mjs';
import {
  CLOCKWISE,
  START_POSE,
  focusPose,
  closestYaw,
  releasedTarget,
  DEG,
  roomFov,
} from '../src/room/layout.mjs';

test('a sala começa silenciosa e guarda cada preferência separadamente', () => {
  assert.deepEqual(roomSettings(null), {
    mode: 'assistido',
    level: 1,
    animate: false,
    motion: false,
    volume: 0.5,
    music: false,
    musicVolume: 0.2,
    sound: false,
  });
  assert.deepEqual(roomSettings({ sound: true, animate: true, motion: 'yes', mode: 'livre' }), {
    mode: 'livre',
    level: 1,
    animate: true,
    motion: false,
    volume: 0.5,
    music: false,
    musicVolume: 0.2,
    sound: true,
  });
});
test('a ordem física preserva as oito rotas, raposa e trem na frente', () => {
  assert.deepEqual(
    CLOCKWISE.map((s) => s.id),
    ['rotina', 'emocoes', 'jardim', 'pares', 'estacao', 'mercado', 'voz', 'trilhas'],
  );
  for (const s of CLOCKWISE) assert.equal(routeGame(s.id).title, s.title);
  assert.equal(CLOCKWISE[3].degrees, -CLOCKWISE[4].degrees);
});
test('troca de orientação usa o caminho mais curto e aponta para a estação', () => {
  assert.ok(Math.abs(closestYaw(Math.PI, -Math.PI + DEG) - Math.PI - DEG) < 1e-6);
  for (const aspect of [0.46, 1.77])
    for (const station of CLOCKWISE) {
      const p = focusPose(START_POSE, station, aspect);
      assert.ok(
        Math.abs(Math.cos(p.yaw) * (station.x - p.x) - Math.sin(p.yaw) * (station.z - p.z)) < 1e-6,
      );
      assert.ok(Math.hypot(station.x - p.x, station.z - p.z) > 2);
    }
});
test('soltar fora ou voltar após arrastar não seleciona outro brinquedo', () => {
  const d = { x: 100, y: 96, idAtDown: 'jardim' };
  assert.equal(releasedTarget(d, 'jardim', 103, 99), 'jardim');
  assert.equal(releasedTarget(d, 'pares', 103, 99), null);
  assert.equal(releasedTarget({ ...d, moved: true }, 'jardim', 100, 96), null);
  assert.equal(releasedTarget(d, 'jardim', 122, 96), null);
});

test('o volume se limita ao intervalo permitido e não ativa sons por conta própria', () => {
  assert.equal(roomSettings({ volume: -3 }).volume, 0);
  assert.equal(roomSettings({ volume: Infinity }).volume, 0.5);
  assert.equal(roomSettings({ volume: 4 }).volume, 1);
  assert.equal(roomSettings({ volume: 1 }).sound, false);
});

test('as placas ficam acima dos controles nas vistas assistidas', () => {
  for (const aspect of [0.46, 0.75, 1.33, 1.78, 2.16, 2.4])
    for (const s of CLOCKWISE) {
      const p = focusPose(START_POSE, s, aspect);
      const distance = Math.hypot(p.x - s.x, p.z - s.z);
      const f = Math.tan((roomFov(aspect) * DEG) / 2);
      const delta = Math.abs(s.yaw) * 0.27;
      const depth = distance - 0.707 * Math.cos(delta) - 0.928 * Math.sin(delta);
      const bottom = 0.5 + (0.5 * Math.tan(Math.atan2(1.688, depth) + p.pitch)) / f;
      assert.ok(bottom <= 0.825, s.id + ' – ' + aspect + ' – ' + bottom);
    }
});

test('música e efeitos têm volumes e preferências independentes', () => {
  const saved = roomSettings({ music: true, musicVolume: 0, sound: false, volume: 0.8 });
  assert.equal(saved.music, true);
  assert.equal(saved.musicVolume, 0);
  assert.equal(saved.sound, false);
  assert.equal(saved.volume, 0.8);
  assert.equal(roomSettings({ musicVolume: 4 }).musicVolume, 1);
  assert.equal(roomSettings({ musicVolume: -1 }).musicVolume, 0);
  assert.equal(roomSettings({ musicVolume: NaN }).musicVolume, 0.2);
});
