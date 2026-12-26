import { group, ink, milk, honey, jade, TAU } from './wood.mjs';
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
