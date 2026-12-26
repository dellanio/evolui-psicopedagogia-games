import * as T from 'three';
import { group, C, TAU, polygon, makeKit } from '../room/craft.mjs';
export { group, C, TAU };
export const ink = 0x253f43,
  jade = 0x157a72,
  mint = 0x91c3a5,
  red = 0xdf5738,
  honey = 0xf2a72d,
  milk = 0xfff4d5,
  sea = 0x4288a1,
  plum = 0x975982;
export const spread = (n, gap) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * gap);
export function workshop() {
  const k = makeKit();
  const { box, ball, wood, ring, bar, cylinder, curve, solid } = k;
  const contact = (g, x, y, z, w, h, opacity = 0.7) => {
    const o = k.shadow(g, x, y, z, w, h, opacity);
    o.rotation.x = 0;
    return o;
  };
  function disk(g, x, y, z, r, c, d = 0.08, sides = 48) {
    const o = cylinder(g, x, y, z, r, r, d, c, sides);
    o.rotation.x = Math.PI / 2;
    return o;
  }
  function pin(g, x, y, z, r = 0.06) {
    disk(g, x, y, z, r, 0xaf643d, 0.04);
    ball(g, x, y, z + 0.023, r * 0.78, r * 0.78, 0.025, 0xf5bc62);
  }
  function slab(g, w, h, d, col, x = 0, y = 0, z = 0, r = 0.13) {
    return box(g, w, h, d, wood(col), x, y, z, r);
  }
  function mat(g, w, h, col, border = C.oak) {
    slab(g, w, h, 0.36, C.walnut, 0, -0.035, -0.3, 0.17);
    slab(g, w, h, 0.35, border, 0, 0, -0.2, 0.17);
    slab(g, w - 0.09, h - 0.09, 0.28, C.birch, 0, 0, -0.117);
    box(g, w - 0.36, h - 0.36, 0.14, k.felt(col), 0, 0, -0.032, 0.07);
    for (const x of [-1, 1])
      for (const y of [-1, 1]) pin(g, x * (w / 2 - 0.14), y * (h / 2 - 0.14), 0.027, 0.046);
  }
  function coin(g, x, y, z, r, c, edge = 0xad643b) {
    const p = group(g, x, y, z);
    contact(p, 0, -0.09, -0.004, r * 3.3, r * 3.15, 0.85);
    disk(p, 0, 0, 0.065, r, wood(edge), 0.13);
    ring(p, 0, 0, 0.123, r * 0.92, r * 0.08, wood(c));
    disk(p, 0, 0, 0.13, r * 0.925, wood(c), 0.075);
    return group(p, 0, 0, 0.17);
  }
  function line(g, points, c = ink, r = 0.038, z = 0.12) {
    return curve(
      g,
      points.map(([x, y]) => [x, y, z]),
      r,
      c,
      12,
    );
  }
  function check(g, x = 0, y = 0, z = 0.22, size = 1, color = milk) {
    const p = group(g, x, y, z);
    p.scale.setScalar(size);
    for (const [a, b] of [
      [
        [-0.25, 0.01, 0],
        [-0.07, -0.17, 0],
      ],
      [
        [-0.07, -0.17, 0],
        [0.27, 0.19, 0],
      ],
    ]) {
      bar(p, a, b, 0.068, color);
      for (const pt of [a, b]) ball(p, ...pt, 0.068, 0.068, 0.068, color);
    }
  }
  function arrow(g, x, y, z = 0.1, scale = 1, clr = jade) {
    const p = group(g, x, y, z);
    p.scale.setScalar(scale);
    solid(
      p,
      polygon([
        [-0.36, -0.06],
        [0.02, -0.06],
        [0.02, -0.23],
        [0.32, 0],
        [0.02, 0.23],
        [0.02, 0.06],
        [-0.36, 0.06],
      ]),
      0.06,
      clr,
      0,
      0,
      0,
      0.018,
    );
    return p;
  }
  function eyes(g, y, z, gap = 0.14, sz = 0.047) {
    for (const i of [-1, 1]) {
      ball(g, i * gap, y, z, sz, sz * 1.21, sz, ink);
      ball(g, i * gap - 0.013, y + 0.014, z + sz, sz * 0.3, sz * 0.3, 0.007, 0xffffff);
    }
  }
  function leaf(g, x, y, z, sign = 1, col = 0x4f945c, size = 1) {
    const p = group(g, x, y, z);
    p.rotation.z = -sign * 0.99;
    p.scale.setScalar(size);
    ball(p, 0, 0.15, 0, 0.098, 0.224, 0.046, k.felt(col));
    bar(p, [0, 0.02, 0.047], [0, 0.29, 0.047], 0.01, 0xaccc72);
  }
  function star(g, x, y, z, size, c = honey) {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = (i * TAU) / 10,
        r = i % 2 ? 0.52 : 1;
      return [r * Math.sin(a), r * Math.cos(a)];
    });
    const o = solid(g, polygon(pts), 0.12, wood(c), x, y, z, 0.055);
    o.scale.setScalar(size);
    return o;
  }
  function face(g, id, x, y, z, size = 1) {
    const p = group(g, x, y, z);
    p.scale.setScalar(size);
    const fur =
      {
        fox: 0xe77a39,
        owl: 0xb07c57,
        bee: 0xf6b633,
        rabbit: milk,
        bear: 0xc38856,
        child: 0xf3b981,
        friend: 0xb97755,
      }[id] || 0xf9bb43;
    const human = ['child', 'friend'].includes(id);
    if (human) {
      for (let i = -3; i <= 3; i++)
        ball(p, i * 0.105, 0.25 - i * i * 0.017, 0.1, 0.122, 0.147, 0.104, k.felt(0x704532));
    } else if (id === 'bee') {
      for (const i of [-1, 1]) {
        bar(p, [i * 0.08, 0.27, 0], [i * 0.21, 0.47, 0], 0.023, ink);
        ball(p, i * 0.21, 0.47, 0, 0.05, 0.05, 0.05, ink);
        ball(p, i * 0.31, -0.1, -0.01, 0.16, 0.17, 0.09, 0xe3f6ec);
      }
    } else if (['owl', 'fox', 'bear', 'rabbit'].includes(id)) {
      for (const i of [-1, 1]) {
        if (id === 'fox' || id === 'owl') {
          const ear = solid(
            p,
            polygon([
              [-0.14, 0],
              [0.14, 0],
              [0, 0.275],
            ]),
            0.105,
            k.felt(fur),
            i * 0.257,
            0.149,
            0.04,
            0.028,
          );
          ear.rotation.z = -i * 0.39;
          ball(p, i * 0.295, 0.29, 0.125, 0.049, 0.076, 0.02, 0xffc899).rotation.z = -i * 0.44;
        } else {
          const h = id === 'rabbit' ? 0.268 : 0.135;
          ball(p, i * 0.229, 0.318, 0, 0.128, h, 0.076, k.felt(fur)).rotation.z = -i * 0.28;
          ball(p, i * 0.229, 0.318, 0.057, 0.074, h * 0.74, 0.032, 0xec9b83).rotation.z = -i * 0.28;
        }
      }
    }
    ball(p, 0, 0, 0, 0.402, 0.36, 0.206, k.felt(fur));
    if (id === 'owl') for (const i of [-1, 1]) ball(p, i * 0.151, 0.042, 0.166, 0.16, 0.165, 0.04, milk);
    if (['fox', 'bear', 'rabbit'].includes(id)) {
      for (const i of [-1, 1]) ball(p, i * 0.112, -0.11, 0.158, 0.184, 0.134, 0.053, milk);
      ball(p, 0, -0.07, 0.217, 0.059, 0.043, 0.039, ink);
    }
    for (const i of [-1, 1]) ball(p, i * 0.235, -0.063, 0.173, 0.058, 0.027, 0.016, 0xf29078);
    eyes(p, 0.045, 0.203, 0.147, 0.041);
    if (id === 'owl') ball(p, 0, -0.054, 0.212, 0.05, 0.076, 0.053, honey);
    else if (id === 'nao-sei') {
      line(
        p,
        [
          [-0.06, 0.19],
          [0.0, 0.26],
          [0.083, 0.22],
          [0, 0.106],
        ],
        ink,
        0.022,
        0.223,
      );
      disk(p, 0, 0.065, 0.222, 0.02, ink, 0.02);
      line(
        p,
        [
          [-0.081, -0.129],
          [0.0, -0.11],
          [0.083, -0.129],
        ],
        ink,
        0.014,
        0.22,
      );
    } else {
      const neutral = id === 'child' || id === 'friend';
      const sad = ['triste', 'bravo', 'preocupado'].includes(id);
      line(
        p,
        [
          [-0.089, -0.128],
          [0, neutral ? -0.126 : sad ? -0.082 : -0.171],
          [0.089, -0.128],
        ],
        ink,
        0.015,
        0.223,
      );
      if (sad)
        for (const i of [-1, 1])
          bar(
            p,
            [i * 0.075, id === 'bravo' ? 0.104 : 0.181, 0.199],
            [i * 0.207, id === 'bravo' ? 0.175 : 0.105, 0.193],
            0.023,
            ink,
          );
      if (id === 'triste') ball(p, 0.188, -0.048, 0.204, 0.034, 0.066, 0.024, 0x449bcb);
      if (id === 'preocupado')
        for (const i of [-1, 1]) ball(p, i * 0.295, -0.156, 0.17, 0.081, 0.129, 0.069, 0xffcf6a);
    }
    return p;
  }
  function heart(g, x, y, z, s = 1, c = red) {
    const a = new T.Shape();
    a.moveTo(0, -0.31);
    a.bezierCurveTo(-0.67, 0.03, -0.21, 0.52, 0, 0.21);
    a.bezierCurveTo(0.21, 0.52, 0.67, 0.03, 0, -0.31);
    const o = solid(g, a, 0.09, wood(c), x, y, z, 0.027);
    o.scale.setScalar(s);
    return o;
  }
  function hand(g, x, y, z, size = 1, stop = false) {
    const o = group(g, x, y, z);
    o.scale.setScalar(size);
    o.rotation.z = stop ? 0 : 0.28;
    const cream = 0xffd39d;
    ball(o, 0, -0.04, 0.07, 0.242, 0.252, 0.108, cream);
    for (let j = 0; j < 4; j++) {
      const length = stop ? [0.18, 0.229, 0.198, 0.149][j] : j === 0 ? 0.232 : 0.093 - j * 0.005;
      box(o, j ? 0.11 : 0.125, length * 2, 0.15, cream, -0.143 + j * 0.105, length + 0.068, 0.072, 0.055);
    }
    ball(o, -0.24, 0.0, 0.071, 0.092, 0.185, 0.078, cream).rotation.z = 0.65;
    slab(o, 0.394, 0.124, 0.19, stop ? red : jade, 0, -0.263, 0.076, 0.048);
    return o;
  }
  return {
    ...k,
    contact,
    disk,
    pin,
    slab,
    mat,
    coin,
    line,
    check,
    arrow,
    eyes,
    leaf,
    star,
    face,
    heart,
    hand,
  };
}
