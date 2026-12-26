import { group, C, ink, mint, sea, milk, red, honey, spread, jade, TAU } from '../play/wood.mjs';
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
