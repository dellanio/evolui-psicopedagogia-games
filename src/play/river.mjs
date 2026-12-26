import { group, C, ink, mint, sea, milk, red, honey, spread, jade, TAU } from './wood.mjs';
import { polygon } from '../room/craft.mjs';
function river(k, g, w, h) {
  k.mat(g, w, h, 0x65b4c4);
  const r = (w - 0.32) * 0.5;
  for (const d of [-1, 1]) {
    k.slab(g, 0.546, h - 0.346, 0.124, 0x82a353, d * (r - 0.277), 0, 0.092);
    for (let i = -2; i <= 2; i++) {
      const x = d * (r - 0.473 + (i % 2) * 0.133),
        y = i * 0.172 * h;
      k.ball(g, x, y, 0.116, 0.26, 0.418, 0.082, k.felt(0x85a455));
      if (i % 2 === 0) k.leaf(g, x + 0.076 * d, y, 0.171, -d, 0x397651, 0.711);
    }
  }
  for (const [x, y] of [
    [-0.26, 0.31],
    [0.219, 0.27],
    [-0.241, -0.236],
    [0.23, -0.277],
    [-0.311, 0.108],
    [0.279, 0.081],
  ]) {
    k.line(
      g,
      [
        [x * w - 0.24, y * h],
        [x * w, y * h + 0.045],
        [x * w + 0.19, y * h],
      ],
      0xabe5df,
      0.024,
      0.091,
    );
  }
}
const labels = { wood: 'Madeira', stone: 'Pedra', arch: 'Arco' };
function brick(k, g, type, x, y, size, missing = false) {
  const p = group(g, x, y, 0.119);
  p.scale.setScalar(size);
  const color = missing ? 0x395155 : type === 'wood' ? 0xe1933d : type === 'arch' ? 0xbf573c : 0x74809f;
  if (type === 'wood') {
    k.slab(p, 0.844, 0.699, 0.18, color, 0, 0, 0.11, 0.08);
    if (!missing) {
      for (const n of [-1, 1])
        k.line(
          p,
          [
            [-0.323, n * 0.176],
            [0.068, n * 0.101],
            [0.322, n * 0.133],
          ],
          0xa6602d,
          0.03,
          0.215,
        );
      k.ring(p, 0.091, 0.037, 0.211, 0.067, 0.018, 0xa6602d).scale.y = 0.586;
    }
  } else if (type === 'stone') {
    k.ball(p, 0, 0, 0.14, 0.419, 0.388, 0.159, k.felt(color));
    if (!missing)
      for (const [x, y] of [
        [0.16, -0.088],
        [0.039, 0.14],
        [-0.149, 0.012],
      ])
        k.disk(p, x, y, 0.281, 0.048, 0xc7d6e2, 0.021);
  } else {
    const pts = [
      [-0.411, -0.33],
      [-0.411, 0.296],
      [0.411, 0.296],
      [0.411, -0.33],
      [0.221, -0.33],
    ];
    for (let i = 0; i < 13; i++)
      pts.push([Math.cos((i * Math.PI) / 12) * 0.22, Math.sin((i * Math.PI) / 12) * 0.248 - 0.196]);
    pts.push([-0.22, -0.33]);
    k.solid(p, polygon(pts), 0.141, k.wood(color), 0, 0, 0.1, 0.021);
  }
  return p;
}
export function bridge({ k, g, s, w, h, hit, fold, actor }) {
  const { slab, ball, coin, face, ring } = k;
  river(k, g, w, h);
  const n = s.target.length,
    gap = Math.min((w - 0.71) / n, 1.38);
  const at = s.placed.length;
  const y = -0.047 * h;
  for (const d of [-1, 1]) slab(g, w - 0.36, 0.086, 0.131, C.walnut, 0, y + d * 0.591, 0.139);
  for (const [i, x] of spread(n, gap).entries()) {
    const p = group(g, x, y, 0.121);
    const ready = i < at,
      now = i === at;
    slab(p, gap * 0.949, 1.145, 0.187, ready ? 0xecc18b : now ? 0xffdb76 : 0xa7815c, 0, 0, 0.04);
    if (ready || now) {
      const shape = brick(k, p, s.target[i], 0, 0, Math.min(gap * 0.89, 1.063), !ready);
      if (i === at - 1) {
        actor('block:' + s.target[i], shape);
        actor('partner', shape);
      }
    }
    if (now) k.arrow(p, 0, 0.803, 0.167, 0.639, milk).rotation.z = -Math.PI / 2;
    fold((t) => {
      p.position.x = x * t;
      p.rotation.y = (1 - t) * 1.487;
    });
  }
  for (const [i, role] of ['bear', 'rabbit'].entries()) {
    const x = (i ? 1 : -1) * w * 0.242,
      y = h * 0.27,
      active = s.turn === i && !s.complete;
    const p = group(g, x, y, 0.153);
    if (active) ring(p, 0, 0.038, 0.13, 0.781, 0.059, 0xffdb6e);
    face(p, role, 0, 0.148, 0.147, 1.35);
    if (active) {
      brick(k, p, s.target[at], 0, -0.39, 0.732);
      for (const j of [-1, 1])
        ball(p, j * 0.334, -0.347, 0.427, 0.135, 0.136, 0.134, role === 'bear' ? 0xc18758 : milk);
    }
  }
  if (s.done) return;
  const control = coin(g, 0, h * 0.29, 0.122, 0.61, milk);
  face(control, 'child', -0.228, 0, 0.069, 0.562);
  face(control, s.mode === 'duo' ? 'friend' : 'rabbit', 0.224, 0, 0.069, 0.562);
  hit(
    control,
    'mode',
    s.mode === 'solo' ? 'Ativar dois jogadores' : 'Brincar com o coelho',
    1.219,
    s.mode === 'duo',
  );
  if (s.turn === 1 && s.mode === 'solo') {
    const p = coin(g, 0, -h * 0.326, 0.122, 0.735, 0xffd771);
    face(p, 'rabbit', 0, -0.055, 0.091, 1.062);
    hit(p, 'partner', 'Vez do coelho. Toque para ele jogar.', 1.562);
  } else {
    const names = s.level === 1 ? ['stone', 'wood'] : ['arch', 'stone', 'wood'];
    for (const [i, x] of spread(names.length, 1.842).entries()) {
      const p = coin(g, x, -h * 0.322, 0.11, 0.754, milk);
      brick(k, p, names[i], 0, 0, 1.23);
      hit(p, 'block:' + names[i], (s.turn ? 'Pessoa dois. ' : 'Pessoa um. ') + labels[names[i]], 1.51);
    }
  }
}
function turtle(k, g, x, y, angle) {
  const p = group(g, x, y, 0.304);
  p.rotation.z = angle;
  for (const d of [-1, 1])
    for (const t of [-1, 1]) {
      k.ball(p, d * 0.224, t * 0.228, 0.113, 0.174, 0.083, 0.069, 0x809d47).rotation.z = d * t * 0.613;
    }
  k.ball(p, 0.338, 0, 0.172, 0.201, 0.184, 0.14, 0xa3c451);
  for (const d of [-1, 1]) k.ball(p, 0.393, d * 0.094, 0.277, 0.029, 0.029, 0.029, ink);
  k.ball(p, -0.047, 0, 0.137, 0.338, 0.304, 0.193, k.felt(0x32765a));
  k.disk(p, -0.041, 0, 0.321, 0.141, 0xabc858, 0.047, 6);
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    k.ball(
      p,
      -0.047 + Math.cos(a) * 0.217,
      Math.sin(a) * 0.204,
      0.267,
      0.052,
      0.082,
      0.042,
      0x82aa4a,
    ).rotation.z = a;
  }
  return p;
}
export function trail({ k, g, s, w, h, small, hit, fold, actor }) {
  const { ball, bar, ring, disk } = k;
  k.mat(g, w, h, 0x94bc76);
  const layouts = [
    [
      [0.17, 0.68],
      [0.386, 0.377],
      [0.607, 0.62],
      [0.82, 0.306],
    ],
    [
      [0.169, 0.737],
      [0.318, 0.432],
      [0.498, 0.232],
      [0.656, 0.447],
      [0.826, 0.744],
      [0.841, 0.235],
    ],
    [
      [0.156, 0.796],
      [0.361, 0.773],
      [0.455, 0.514],
      [0.194, 0.465],
      [0.287, 0.195],
      [0.531, 0.208],
      [0.814, 0.228],
      [0.711, 0.519],
      [0.841, 0.785],
    ],
  ];
  const points = layouts[s.level - 1].map(([x, y]) => [(x - 0.5) * w, (0.5 - y) * h]);
  const [ex, ey] = points.at(-1);
  const pond = group(g, ex, ey, 0.082);
  ball(pond, 0, 0, 0.026, 0.975, 0.856, 0.059, 0x488776);
  ball(pond, 0, 0, 0.054, 0.921, 0.796, 0.069, 0x54b9cb);
  for (const [x, y] of [
    [-0.326, 0.431],
    [0.561, -0.104],
  ]) {
    disk(pond, x, y, 0.134, 0.172, 0x679338, 0.059);
    k.star(pond, x, y, 0.175, 0.088, milk);
  }
  fold((t) => {
    pond.scale.setScalar(0.01 + t * 0.99);
  });
  for (const [x, y] of [
    [-0.408, 0.029],
    [0.081, -0.35],
    [0.414, 0.032],
    [-0.124, 0.357],
  ]) {
    const p = group(g, x * w, y * h, 0.121);
    for (let i = 0; i < 5; i++)
      ball(p, Math.sin((i * TAU) / 5) * 0.12, Math.cos((i * TAU) / 5) * 0.12, 0, 0.085, 0.085, 0.052, milk);
    disk(p, 0, 0, 0.056, 0.084, honey);
  }
  for (const [i, [x, y]] of points.entries()) {
    const [nx, ny] = points[i + 1] || [x + 0.81, y];
    const angle = Math.atan2(ny - y, nx - x);
    if (i < points.length - 1) {
      bar(g, [x, y, 0.126], [nx, ny, 0.126], 0.173, 0xffdea1);
      bar(g, [x, y, 0.23], [nx, ny, 0.23], 0.06, i + 1 < s.visited ? jade : 0xd19253);
    }
    const visited = i < s.visited,
      now = i === s.visited;
    const q = group(g, x, y, 0.241);
    const r = small ? 0.433 : 0.46;
    disk(q, 0, 0, 0.042, r, visited ? jade : now ? honey : milk, 0.089);
    if (now) {
      ring(q, 0, 0, 0.11, r, 0.061, milk);
      const paw = group(q);
      paw.rotation.z = angle - Math.PI / 2;
      ball(paw, 0, -0.068, 0.127, 0.166, 0.126, 0.041, ink);
      for (const x of [-0.167, 0, 0.167]) disk(paw, x, 0.139 - Math.abs(x) * 0.3, 0.127, 0.069, ink, 0.052);
    } else if (visited) k.check(q, 0, 0, 0.115, 0.823);
    else disk(q, 0, 0, 0.115, 0.087, 0xc59957);
    if (!visited) hit(q, 'point:' + i, now ? 'Próxima pegada' : 'Pedra ' + (i + 1), 0.964);
    if (i === s.visited - 1) {
      const model = turtle(k, g, x, y, angle);
      actor('point:' + i, model);
      actor('turtle', model);
    }
  }
  if (!s.visited) {
    const [x, y] = points[0];
    actor('turtle', turtle(k, g, x - 0.057 * w, y + 0.181 * h, -0.78));
  }
}
