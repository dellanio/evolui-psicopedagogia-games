import { gardenDoor } from './door.mjs';
import * as T from 'three';
import { C, TAU, group, arch, canvasMap, random } from './craft.mjs';
import { parquet, canopy, rug } from './art.mjs';
import { CLOCKWISE, DEG, ROOM_RADIUS } from './layout.mjs';

export function classroom(root, k, positions = CLOCKWISE) {
  const { mesh, box, wood, ball, cylinder, ring, curve, shadow, bar, mat, felt } = k;
  const floor = mesh(
    root,
    new T.CircleGeometry(7.55, 128),
    new T.MeshStandardMaterial({ map: parquet() }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  const edge = cylinder(root, 0, 0.031, 0, 4.16, 4.16, 0.061, felt(0xcd9464), 100);
  edge.castShadow = false;
  const carpet = mesh(
    root,
    new T.CircleGeometry(4.14, 120),
    new T.MeshStandardMaterial({ map: rug(positions), roughness: 1 }),
    0,
    0.065,
    0,
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.castShadow = false;
  ring(root, 0, 0.038, 0, 4.14, 0.038, felt(0xf7deb6)).rotation.x = Math.PI / 2;
  const panes = Array.from(
    { length: 5 },
    (_, i) => new T.MeshBasicMaterial({ map: canopy(333 + 123 * i) }),
  );
  const wall = group(root),
    N = 14,
    span = 2 * ROOM_RADIUS * Math.sin(Math.PI / N),
    distance = ROOM_RADIUS * Math.cos(Math.PI / N);
  const birch = wood(0xf0b578),
    light = wood(0xffdaa0);
  // The arches are extruded, with local UVs on the glass behind their muntins.
  const win = arch(1.94, 3.13),
    glass = new T.ShapeGeometry(win);
  const pos = glass.attributes.position,
    uv = glass.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.5 + pos.getX(i) / 1.94, pos.getY(i) / 3.13);
  for (let i = 0; i < N; i++) {
    const a = (i * TAU) / N,
      l = group(wall, Math.sin(a) * distance, 0, -Math.cos(a) * distance, -a);
    if (i !== 0) box(l, span + 0.06, 4.44, 0.12, 0xffe7c7, 0, 2.22, 0, 0);
    const runs = i === 0 ? [-1, 1] : [0];
    for (const side of runs) {
      const w = side ? (span - 2.38) / 2 : span;
      const x = side * (span - w) / 2;
      box(l, w + 0.02, 0.59, 0.13, birch, x, 0.305, 0.083, 0.02);
      for (const y of [0.085, 0.64]) box(l, w + 0.075, 0.095, 0.19, light, x, y, 0.148, 0.019);
    }
    box(l, span + 0.075, 0.095, 0.19, light, 0, 4.16, 0.148, 0.019);
    box(l, 0.188, 4.17, 0.17, birch, -span / 2, 2.085, 0.16, 0.032);
    box(l, 0.225, 0.24, 0.225, light, -span / 2, 4.075, 0.15, 0.038);
    if (i === 0) {
      gardenDoor(l, k, panes[2], span);
      continue;
    }
    if (i === N / 2) {
      k.solid(l, arch(1.92, 3.58), 0.08, birch, 0, 0, 0.128, 0.05);
      k.solid(l, arch(1.71, 3.46), 0.07, wood(0x7eac9f), 0, 0, 0.25);
      ring(l, 0, 2.63, 0.33, 0.45, 0.055, light);
      cylinder(l, 0, 2.63, 0.325, 0.44, 0.44, 0.042, panes[2]).rotation.x = Math.PI / 2;
      ball(l, 0.57, 1.32, 0.42, 0.09, 0.09, 0.09, C.gold);
      continue;
    }
    k.solid(l, arch(2.12, 3.22), 0.1, birch, 0, 0.74, 0.09, 0.038);
    mesh(l, glass, panes[i % 5], 0, 0.74, 0.198);
    box(l, 0.055, 3.12, 0.066, light, 0, 2.298, 0.215, 0.015);
    box(l, 1.94, 0.058, 0.07, light, 0, 2.88, 0.214, 0.012);
    box(l, 2.36, 0.116, 0.36, light, 0, 0.745, 0.24, 0.026);
    bar(l, [-1.46, 3.96, 0.36], [1.46, 3.96, 0.36], 0.047, birch);
    for (const s of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const f = 0.952 + Math.sin(j * 2 + i) * 0.017;
        const x = s * (0.91 + 0.114 * j);
        const drape = cylinder(
          l,
          x,
          2.28,
          0.32 + 0.046 * (j % 2),
          0.082,
          0.108,
          3.36 * f,
          felt(j % 2 ? 0xf0dcc0 : 0xfff0d7),
          12,
        );
        drape.rotation.z = s * 0.045;
      }
      cylinder(l, 1.085 * s, 1.76, 0.34, 0.11, 0.1, 0.085, birch).scale.set(2.56, 1, 1.54);
    }
  }
  // Warm exposed radial rafters framing an oculus.
  cylinder(wall, 0, 4.42, 0, 7.5, 7.5, 0.19, wood(0xdda369), 112);
  cylinder(wall, 0, 4.3, 0, 2.88, 2.88, 0.03, panes[0], 96);
  for (const [r, y, t, col] of [
    [2.86, 4.2, 0.17, light],
    [3.07, 4.22, 0.088, birch],
    [7.05, 4.17, 0.17, birch],
  ]) {
    ring(wall, 0, y, 0, r, t, col).rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) * TAU) / N,
      h = group(wall, 0, 0, 0, -a);
    curve(
      h,
      [
        [0, 2.83, -7.12],
        [0, 3.57, -6.92],
        [0, 4.03, -6.4],
        [0, 4.12, -5.4],
        [0, 4.15, -2.93],
      ],
      0.12,
      birch,
    );
    if (i % 2 === 0) bar(h, [0, 4.22, 0], [0, 4.22, -2.89], 0.048, light);
  }
  // Keep the roof and walls from shadowing the entire interior.
  wall.traverse((o) => {
    o.castShadow = false;
  });
  const restAngle = -123 * DEG;
  const seat = group(
    root,
    5.89 * Math.sin(restAngle),
    0,
    -5.89 * Math.cos(restAngle),
    -restAngle - 0.15,
  );
  seat.scale.setScalar(0.84);
  seat.userData.action = 'rest';
  shadow(seat, 0, 0.01, 0, 2.19, 1.86, 0.92);
  for (const x of [-0.49, 0.49])
    for (const z of [-0.37, 0.36]) cylinder(seat, x, 0.18, z, 0.066, 0.052, 0.36, wood(C.oak));
  box(seat, 1.36, 0.27, 1.15, felt(0xc69877), 0, 0.43, 0, 0.11);
  box(seat, 1.11, 0.22, 0.88, felt(0xf9d8b1), 0, 0.63, 0.11, 0.1);
  box(seat, 1.34, 1.4, 0.39, felt(0xf0c7a5), 0, 1.054, -0.48, 0.19).rotation.x = -0.1;
  for (const s of [-1, 1]) box(seat, 0.27, 0.59, 1.18, felt(0xe5bb9d), s * 0.59, 0.74, 0, 0.13);
  for (const s of [-1, 1]) {
    const q = box(
      seat,
      0.54,
      0.56,
      0.27,
      felt(s < 0 ? C.gold : C.blue),
      s * 0.212,
      1,
      -0.089 + s * 0.064,
      0.13,
    );
    q.rotation.z = -s * 0.22;
    q.rotation.x = -0.2;
  }
  // A small plant behind the chair. It is decoration, outside its hit area.
  const plant = group(root, 6.57 * Math.sin(-131 * DEG), 0, -6.57 * Math.cos(-131 * DEG), 2.29);
  shadow(plant, 0, 0.01, 0, 0.86, 0.78, 0.8);
  cylinder(plant, 0, 0.27, 0, 0.29, 0.206, 0.53, wood(0xc17656));
  cylinder(plant, 0, 0.52, 0, 0.317, 0.31, 0.092, wood(0xe59972));
  cylinder(plant, 0, 0.564, 0, 0.275, 0.275, 0.023, C.walnut);
  for (let i = 0; i < 9; i++) {
    const stem = group(plant, 0, 0.535, 0, i * 2.4),
      h = 0.59 + (i % 4) * 0.205;
    const offset = 0.07 + 0.15 * (i % 3);
    curve(
      stem,
      [
        [0, 0, 0],
        [0, 0.58 * h, 0.015],
        [0, h, offset],
      ],
      0.014,
      C.green,
      10,
    );
    ball(stem, 0, h, offset, 0.108, 0.254, 0.053, felt(i % 2 ? 0x65985d : 0x90a450)).rotation.x = 0.67;
  }
  // Soft hanging leaves frame the side bays.
  const rand = random(586);
  for (const side of [-1, 1]) {
    const shrub = group(root, 5.1 * side, 3.66, 1.1, -side * 1.24);
    for (let i = 0; i < 3; i++) {
      const l = 0.36 + rand() * 0.78,
        ox = i * 0.24 - 0.2;
      curve(
        shrub,
        [
          [ox, 0, -0.6],
          [ox, 0.08, 0.14],
          [ox, -l, 0.32],
        ],
        0.014,
        C.leaf,
      );
      for (let j = 0; j < 5; j++) {
        const o = ball(
          shrub,
          ox + (j % 2 ? 0.08 : -0.08),
          (-l * j) / 5,
          0.275,
          0.085,
          0.196,
          0.051,
          felt(j % 2 ? 0x89a446 : 0x497a40),
        );
        o.rotation.z = j % 2 ? 0.71 : -0.71;
      }
    }
  }
  return seat;
}
