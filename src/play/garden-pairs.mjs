import { C, group, ink, jade, sea, red, milk, honey, mint, spread, TAU } from './wood.mjs';

export function garden({ k, g, s, w, h, small, hit, fold, actor }) {
  const { felt, bar, slab, ball, ring, coin, leaf, line, contact, pin } = k;
  k.mat(g, w, h, 0x98bd86, 0x427b68);
  for (const sign of [-1, 1]) {
    const pane = group(g, sign * (w / 2 - 0.22), 0.33, 0.14);
    for (const i of [-1, 1])
      slab(pane, w / 2 - 0.25, 0.125, 0.12, 0x43705a, -sign * w * 0.226, i * (h * 0.5 - 0.69), 0);
    slab(pane, 0.16, h - 1.28, 0.13, 0x43705a, -sign * (w / 2 - 0.38), 0, 0);
    fold((t) => {
      pane.rotation.y = sign * t * 1.83;
      pane.scale.z = 1;
      pane.scale.x = 1 - t * 0.814;
    });
  }
  const gap = Math.min(2.05, (w - 0.58) / s.flowers.length),
    r = Math.min(0.81, gap * 0.44);
  const y0 = small ? -0.65 : -0.52;
  slab(g, w - 0.81, 0.385, 0.2, 0x744432, 0, y0, 0.13);
  slab(g, w - 0.62, 0.17, 0.28, 0xb46c41, 0, y0 - 0.212, 0.189);
  const colors = [0xf5758f, 0xe45139, 0xf0ab24, 0xa383c8, 0x439acc];
  for (const [i, f] of s.flowers.entries()) {
    const x = (i - (s.flowers.length - 1) / 2) * gap,
      y = h * 0.199 + 0.17 * (i % 2);
    const p = group(g, x, y, 0.2);
    const stick = group(g, x, y0, 0.17);
    bar(stick, [0, 0, 0], [0, y - y0, 0.015], 0.049, 0x478456);
    for (const d of [-1, 1])
      leaf(stick, 0, 0.21 + (d > 0 ? 0.32 : 0), 0.056, d, d > 0 ? 0x36784e : 0x589b4c, 1.29);
    slab(stick, Math.min(gap - 0.12, 1.26), 0.55, 0.235, 0xc46b43, 0, -0.168, 0.041);
    slab(stick, Math.min(gap - 0.061, 1.37), 0.155, 0.28, 0xf5a359, 0, 0.11, 0.086);
    k.heart(stick, 0, -0.17, 0.213, 0.42, milk);
    contact(p, 0, -0.02, -0.101, r * 3.31, r * 3.31);
    const bloom = group(p);
    bloom.scale.setScalar(r);
    const c = felt(colors[i]);
    if (f.open) {
      for (let j = 0; j < 8; j++) {
        const q = group(bloom);
        q.rotation.z = (j * TAU) / 8;
        ball(q, 0, 0.555, 0.117, 0.313, 0.499, 0.198, c);
        ball(q, 0, 0.52, 0.291, 0.051, 0.19, 0.014, 0xffcf88);
      }
      ball(bloom, 0, 0, 0.286, 0.425, 0.425, 0.184, felt(0xffcc53));
      k.eyes(bloom, 0.05, 0.458, 0.14, 0.039);
      line(
        bloom,
        [
          [-0.11, -0.1],
          [0, -0.15],
          [0.11, -0.1],
        ],
        ink,
        0.019,
        0.457,
      );
    } else {
      ball(bloom, 0, 0.086, 0.1, 0.424, 0.676, 0.33, c);
      for (const sign of [-1, 1]) {
        ball(bloom, sign * 0.274, -0.091, 0.197, 0.326, 0.663, 0.274, c).rotation.z = -sign * 0.46;
        ball(bloom, sign * 0.33, -0.069, 0.411, 0.029, 0.272, 0.039, 0xffbd91).rotation.z = -sign * 0.45;
      }
      k.leaf(bloom, 0, -0.68, 0.242, -1, 0x4d8048, 1.21);
      k.leaf(bloom, 0, -0.68, 0.242, 1, 0x44764e, 1.21);
    }
    if (f.watered)
      for (const d of [-1, 0, 1])
        ball(p, d * 0.183, -r - 0.14 + Math.abs(d) * 0.106, 0.245, 0.061, 0.109, 0.075, 0x59c4e7);
    if (s.tool === 'water') ring(p, 0, 0, 0.111, r * 1.01, 0.031, milk);
    hit(
      p,
      'flower:' + i,
      (s.tool === 'water' ? 'Regar ' : 'Tocar ') + f.name + (f.open ? ', aberta' : ', fechada'),
      Math.min(gap * 0.92, r * 2.18),
      f.open,
    );
    fold((t) => {
      p.position.y = y0 + (y - y0) * t;
      p.scale.setScalar(0.04 + 0.96 * t);
      stick.scale.y = t;
    });
  }
  const y = -h * 0.336;
  for (const [i, id] of ['water', 'wind'].entries()) {
    const x = (i ? 1 : -1) * 1.07,
      active = i ? s.wind : s.tool === 'water';
    const p = coin(g, x, y, 0.066, small ? 0.803 : 0.71, active ? 0xffcd54 : milk);
    if (!i) {
      ring(p, 0.298, 0.018, 0.118, 0.187, 0.053, sea);
      bar(p, [-0.068, -0.166, 0.096], [-0.449, 0.179, 0.096], 0.069, sea);
      slab(p, 0.511, 0.426, 0.234, sea, 0.042, -0.054, 0.137);
      slab(p, 0.52, 0.067, 0.218, jade, 0.042, 0.169, 0.148);
      k.heart(p, 0.02, -0.046, 0.295, 0.38, milk);
      ball(p, -0.462, 0.022, 0.158, 0.058, 0.083, 0.048, 0x5cbae0);
    } else {
      bar(p, [0, -0.45, 0.11], [0, 0.11, 0.11], 0.039, C.walnut);
      const fan = group(p, 0, 0.06, 0.126);
      actor('wind', fan);
      for (let j = 0; j < 4; j++) {
        const petal = group(fan);
        petal.rotation.z = (j * TAU) / 4 + (s.wind ? 0.572 : 0);
        ball(petal, 0.059, 0.206, 0, 0.135, 0.222, 0.088, [red, sea, jade, honey][j]).rotation.z = -0.426;
      }
      pin(p, 0, 0.06, 0.246, 0.096);
    }
    hit(p, id, i ? 'Vento' : 'Regador', 1.42, active);
  }
  if (s.wind) {
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const p = group(g, d * (w * 0.339), y + 0.223 * (i - 1), 0.15);
        line(
          p,
          [
            [-0.323, 0],
            [0.31, 0],
            [0.412, 0.137],
            [0.281, 0.196],
          ],
          milk,
          0.029,
        );
      }
  }
}

function item(k, p, id) {
  const { slab, ball, disk, ring, bar, line } = k;
  switch (id) {
    case 'key':
      ring(p, -0.195, 0.19, 0.143, 0.173, 0.065, 0xe89917);
      bar(p, [-0.076, 0.074, 0.153], [0.304, -0.306, 0.153], 0.061, 0xd98519);
      for (let j = 0; j < 2; j++)
        bar(
          p,
          [0.27 - j * 0.112, -0.264 + j * 0.112, 0.151],
          [0.389 - j * 0.112, -0.145 + j * 0.112, 0.151],
          0.055,
          0xd98519,
        );
      break;
    case 'lock':
      ring(p, 0, 0.147, 0.08, 0.212, 0.071, 0x596978);
      slab(p, 0.69, 0.49, 0.22, honey, 0, -0.125, 0.129);
      disk(p, 0, -0.086, 0.252, 0.069, ink);
      slab(p, 0.069, 0.124, 0.05, ink, 0, -0.185, 0.26);
      break;
    case 'sock':
      slab(p, 0.328, 0.63, 0.163, red, 0.067, 0.073, 0.146);
      slab(p, 0.345, 0.123, 0.18, sea, 0.067, 0.31, 0.15);
      ball(p, -0.075, -0.233, 0.133, 0.312, 0.155, 0.137, red);
      ball(p, -0.288, -0.224, 0.144, 0.128, 0.15, 0.129, sea);
      for (const y of [0.08, 0.19]) slab(p, 0.32, 0.05, 0.176, milk, 0.067, y, 0.15);
      break;
    case 'shoe':
      slab(p, 0.881, 0.146, 0.224, milk, 0, -0.252, 0.154);
      ball(p, -0.089, -0.09, 0.146, 0.346, 0.184, 0.138, sea);
      slab(p, 0.375, 0.412, 0.241, sea, 0.196, 0.009, 0.135);
      for (let i = 0; i < 3; i++)
        bar(
          p,
          [-0.172 + 0.091 * i, 0.052 + 0.051 * i, 0.233],
          [-0.106 + 0.091 * i, -0.041 + 0.051 * i, 0.261],
          0.023,
          milk,
        );
      break;
    case 'brush':
      bar(p, [-0.291, -0.314, 0.14], [0.31, 0.312, 0.14], 0.063, jade);
      for (let i = 0; i < 5; i++)
        bar(
          p,
          [0.142 + 0.043 * i, 0.144 + 0.043 * i, 0.14],
          [0.026 + 0.043 * i, 0.261 + 0.043 * i, 0.14],
          0.026,
          sea,
        );
      break;
    case 'paste':
      p.rotation.z = -0.423;
      slab(p, 0.442, 0.652, 0.195, 0x7cb4b0, 0, 0.054, 0.145);
      slab(p, 0.431, 0.274, 0.214, milk, 0, 0.032, 0.16);
      slab(p, 0.249, 0.153, 0.182, red, 0, -0.328, 0.14);
      k.leaf(p, -0.083, -0.041, 0.271, 1, jade, 0.54);
      break;
    default:
      k.face(p, id, 0, 0, 0.114, 1);
  }
}
export function pairs({ k, g, s, w, h, small, hit, fold, actor }) {
  const { slab, ring, disk, pin } = k;
  const cols = s.cards.length / 2;
  const wide = small ? 2 : cols,
    high = s.cards.length / wide;
  const gap = Math.min((h - 0.45) / high, (w - 0.67) / wide),
    size = gap * 0.876;
  const width = wide * gap + 0.41;
  k.mat(g, width, high * gap + 0.4, 0x568879);
  const lid = group(g, 0, h / 2, 0.124);
  slab(lid, width, h - 0.22, 0.13, C.oak, 0, -h * 0.481, 0);
  fold((t) => {
    lid.visible = t < 0.997;
    lid.rotation.x = -t * 2.74;
    lid.scale.y = 1 - t * 0.91;
  });
  for (const [i, c] of s.cards.entries()) {
    const x = ((i % wide) - (wide - 1) / 2) * gap,
      y = ((high - 1) / 2 - Math.floor(i / wide)) * gap;
    const p = group(g, x, y, 0.081);
    const matched = s.matched.includes(c.id),
      selected = s.selected.includes(c.id);
    const visible = matched || selected || s.visible;
    fold((t) => {
      p.position.x = x * t;
      p.position.y = y * t;
      p.rotation.z = (1 - t) * (i - 2) * 0.386;
    });
    const q = group(p);
    q.scale.setScalar(size);
    actor('card:' + c.id, q);
    k.contact(q, 0, -0.047, -0.018, 1.6, 1.54, 0.88);
    slab(q, 1, 1, 0.135, matched ? 0x7fbc75 : selected ? honey : C.oak, 0, 0, 0.062, 0.064);
    slab(
      q,
      0.953,
      0.953,
      0.092,
      matched ? 0xd3edac : selected ? 0xffdf81 : visible ? milk : 0x265566,
      0,
      0,
      0.141,
      0.046,
    );
    const a = group(q, 0, 0, 0.193);
    a.scale.setScalar(0.93);
    if (visible) item(k, a, c.image);
    else {
      for (let j = 0; j < 8; j++) {
        const o = group(a);
        o.rotation.z = (TAU * j) / 8;
        k.ball(o, 0, 0.21, 0.061, 0.082, 0.164, 0.039, j % 2 ? 0x84c3b9 : 0xffcb73);
      }
      disk(a, 0, 0, 0.09, 0.081, milk);
    }
    if (matched) {
      disk(q, 0.339, -0.332, 0.39, 0.128, jade);
      k.check(q, 0.338, -0.332, 0.453, 0.268);
    } else {
      if (selected) {
        const z = s.result === 'retry' ? red : jade;
        disk(q, 0.356, 0.355, 0.382, 0.094, z);
        if (s.result === 'retry') k.arrow(q, 0.356, 0.355, 0.45, -0.166, milk);
        else k.star(q, 0.356, 0.355, 0.452, 0.072, milk);
      }
      hit(p, 'card:' + c.id, visible ? c.label : 'Virar carta ' + (i + 1), size, selected);
    }
  }
}
