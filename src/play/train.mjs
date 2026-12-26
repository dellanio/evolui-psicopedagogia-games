import { C, group, ink, jade, sea, red, milk, honey, spread } from './wood.mjs';
import { polygon } from '../room/craft.mjs';
const paints = { blue: 0x3177ae, orange: 0xef702d, green: 0x479259, purple: 0x8859a6 };
const names = { circle: 'círculo', square: 'quadrado', triangle: 'triângulo' };
export function shape(k, p, type, col, size, socket = false) {
  const { solid, disk, slab, wood, ring, bar } = k;
  const a = group(p);
  a.scale.setScalar(size);
  function layer(r, z, d, c) {
    if (type === 'circle') {
      disk(a, 0, 0, z, r, wood(c), d);
      ring(a, 0, 0, z + d / 2 - 0.02, r - 0.035, 0.034, wood(c));
    } else if (type === 'square') slab(a, r * 1.86, r * 1.86, d, c, 0, 0, z, 0.065);
    else
      solid(
        a,
        polygon([
          [0, r * 1.09],
          [-r, -r * 0.76],
          [r, -r * 0.76],
        ]),
        d - 0.049,
        wood(c),
        0,
        -0.048,
        z,
        0.03,
      );
  }
  const tone = paints[col] || col;
  if (socket) {
    layer(0.53, 0.027, 0.067, tone);
    layer(0.43, 0.067, 0.04, 0x623f33);
  } else {
    layer(0.47, 0.122, 0.218, tone);
    layer(0.409, 0.23, 0.058, tone);
  }
  const z = socket ? 0.102 : 0.269;
  if (col === 'blue') ring(a, 0, 0, z, 0.155, 0.029, milk);
  if (col === 'orange') for (const y of [-0.067, 0.067]) bar(a, [-0.17, y, z], [0.17, y, z], 0.029, milk);
  if (col === 'green') for (const x of [-0.105, 0.105]) disk(a, x, -0.113, z, 0.044, milk, 0.02);
  if (col === 'purple') k.star(a, 0, 0, z, 0.184, milk);
  return a;
}
export function train(b) {
  const { k, g, s, w, h, hit, fold, actor } = b;
  const { wood, box, slab, disk, ring, pin, contact } = k;
  const n = s.slots.length,
    top = h * 0.205;
  const gap = Math.min((w - (n === 6 ? 0.14 : 0.62)) / n, 1.82),
    pieceSize = Math.min(gap * 0.77, 1.25);
  const car = group(g, 0, top, 0.05);
  const width = Math.min(w - 0.16, n * gap + 0.36);
  slab(car, width, 2.0, 0.33, 0x185555, 0, 0, 0.0);
  slab(car, width - 0.12, 1.82, 0.31, 0x398f85, 0, 0.055, 0.067);
  slab(car, width - 0.3, 1.61, 0.19, C.birch, 0, 0.08, 0.157);
  for (const x of [-1, 1]) {
    for (const y of [-0.619, 0.78]) pin(car, x * (width / 2 - 0.26), y, 0.256, 0.048);
    const a = x * (width * 0.5 - 0.59);
    disk(car, a, -1, 0.092, 0.358, wood(ink), 0.2);
    disk(car, a, -1, 0.21, 0.277, wood(0x965339), 0.082);
    disk(car, a, -1, 0.272, 0.185, wood(0xe6ad6a));
    pin(car, a, -1, 0.325, 0.092);
  }
  slab(car, width + 0.08, 0.14, 0.24, red, 0, -0.825, 0.207);
  const lid = group(car, 0, 0.948, 0.28);
  slab(lid, width, 1.87, 0.14, 0x287d77, 0, -0.92, 0);
  slab(lid, width + 0.06, 0.116, 0.28, C.birch, 0, -1.792, 0);
  fold((t) => {
    lid.rotation.x = -t * 2.59;
    lid.scale.y = 1 - 0.78 * t;
    car.position.x = (1 - t) * 1.65;
  });
  const track = top - 1.36;
  for (const x of spread(14, (w - 0.36) / 14)) slab(g, 0.17, 0.49, 0.09, C.walnut, x, track, 0.03);
  for (const y of [-0.13, 0.13]) slab(g, w - 0.09, 0.066, 0.096, 0xe3a750, 0, track + y, 0.073);
  const gleam = group(g, 0, track, 0.16);
  for (let i = 0; i < 14; i++)
    k.ball(gleam, i * -0.097, 0, 0, 0.095 - i * 0.005, 0.085 - i * 0.005, 0.058, 0xffeb91);
  fold((t) => {
    gleam.position.x = (w + 1) * (t - 0.5);
    gleam.visible = t > 0 && t < 0.999;
  });
  const used = Object.values(s.placements);

  const spots = spread(n, gap);
  s.slots.forEach((a, i) => {
    const occupied = s.placements[a.id],
      x = spots[i];
    const p = group(car, x, 0.085, 0.251);
    const color = s.level === 1 ? null : a.color;
    if (occupied) {
      actor('slot:' + a.id, shape(k, p, a.shape, a.color, pieceSize));
      k.check(p, 0.35, -0.316, 0.405, 0.49, ink);
    } else {
      const mask = s.level === 3;
      if (mask) {
        k.ring(p, 0, 0, 0.057, 0.383, 0.048, C.walnut);
        for (const u of [-1, 0, 1]) disk(p, u * 0.124, 0, 0.07, 0.033, ink, 0.02);
      } else shape(k, p, a.shape, color || 0x99603e, pieceSize, true);
      if (s.choice) k.ring(p, 0, 0, 0.098, Math.max(0.41, pieceSize * 0.568), 0.033, milk);
      hit(
        p,
        'slot:' + a.id,
        mask
          ? 'Lacuna ' + (i + 1)
          : 'Encaixe ' +
              names[a.shape] +
              (color === 'blue' ? ' com anel' : color === 'orange' ? ' com listras' : ''),
        gap * 0.81,
      );
    }
  });
  const free = s.pieces.filter((a) => s.level !== 3 || Number(a.id.slice(-1)) >= 3);
  const bottom = -h * 0.298;
  const tray = group(g, 0, bottom, 0.03);
  slab(tray, w - 0.08, 1.89, 0.25, C.oak, 0, 0, -0.03);
  slab(tray, w - 0.19, 1.74, 0.216, 0xffdb9e, 0, 0, 0.041);
  box(tray, w - 0.44, 1.5, 0.119, k.felt(0xf6e6c3), 0, 0, 0.105, 0.055);
  const d = Math.min(1.91, (w - 0.52) / free.length);
  free.forEach((p, i) => {
    const x = (i - (free.length - 1) * 0.5) * d;
    const selected = p.id === s.choice;
    contact(tray, x, -0.054, 0.178, 1.95, 1.72, used.includes(p.id) ? 0.125 : 0.81);
    if (used.includes(p.id)) {
      k.check(tray, x, 0, 0.2, 0.81, 0x517457);
      return;
    }
    const o = group(tray, x, 0, 0.211);
    if (selected) {
      disk(o, 0, 0, 0.03, d * 0.427, jade);
      ring(o, 0, 0, 0.103, d * 0.428, 0.046, milk);
    }
    const item = shape(k, o, p.shape, p.color, Math.min(d * 0.77, 1.25));
    item.position.z = selected ? 0.29 : 0.04;
    hit(
      o,
      'piece:' + p.id,
      names[p.shape] +
        { blue: ' com anel', orange: ' com listras', green: ' com pontos', purple: ' com estrela' }[p.color],
      d * 0.8,
      selected,
    );
    fold((t) => {
      o.position.y = (1 - t) * 0.91;
      o.position.x = x * (0.5 + 0.5 * t);
    });
  });
}
