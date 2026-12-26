import { group, C, TAU, jade, milk, red, honey, sea, ink, spread } from './wood.mjs';
import { polygon } from '../room/craft.mjs';

function actionModel(k, g, id) {
  const { slab, ball, ring, line, bar, disk } = k;
  function drops(x, y, num) {
    for (let i = 0; i < num; i++)
      ball(g, x + (i - (num - 1) / 2) * 0.115, y - 0.061 * (i % 2), 0.202, 0.045, 0.081, 0.035, 0x289bcf);
  }
  switch (id) {
    case 'pasta':
    case 'escovar':
      if (id === 'escovar') {
        ball(g, 0, 0.082, 0.064, 0.382, 0.209, 0.082, red);
        for (let i = 0; i < 4; i++)
          slab(g, 0.135, 0.153, 0.057, 0xfffef4, i * 0.137 - 0.2, 0.09, 0.141, 0.027);
      } else {
        const tube = group(g, 0.118, 0.192, 0.062);
        tube.rotation.z = -0.98;
        slab(tube, 0.215, 0.468, 0.123, sea);
        slab(tube, 0.13, 0.097, 0.092, milk, 0, -0.246, 0.046);
        slab(tube, 0.228, 0.097, 0.137, red, 0, 0.083, 0);
      }
      slab(g, 0.817, 0.088, 0.108, jade, 0, -0.202, 0.145, 0.041);
      for (let j = 0; j < 5; j++)
        slab(g, 0.044, 0.121, 0.08, 0x67bcde, -0.34 + 0.055 * j, -0.113, 0.15, 0.016);
      if (id === 'pasta') ball(g, -0.23, -0.05, 0.169, 0.147, 0.034, 0.043, 0xfffdf3);
      else
        for (const [x, y, r] of [
          [-0.25, 0.021, 0.092],
          [-0.38, 0.094, 0.054],
          [-0.14, -0.02, 0.077],
        ])
          ball(g, x, y, 0.24, r, r, r, milk);
      break;
    case 'enxaguar':
      ball(g, 0.156, 0.131, 0.03, 0.194, 0.084, 0.036, red);
      line(
        g,
        [
          [0.046, 0.139],
          [0.167, 0.088],
          [0.271, 0.136],
        ],
        milk,
        0.023,
        0.091,
      );
      slab(g, 0.33, 0.399, 0.143, sea, -0.174, -0.087, 0.081);
      slab(g, 0.35, 0.068, 0.157, 0x86d6e2, -0.174, 0.09, 0.088);
      drops(0.166, -0.095, 2);
      break;
    case 'molhar':
    case 'enxaguar-maos':
    case 'sabao':
    case 'secar': {
      const p = k.hand(g, -0.114, -0.126, 0.022, 0.66, true);
      p.rotation.z = -1.28;
      if (id === 'secar') {
        slab(g, 0.409, 0.62, 0.125, 0xea9660, 0.153, 0.032, 0.196);
        for (const y of [-0.21, -0.157]) slab(g, 0.41, 0.025, 0.05, milk, 0.153, y, 0.255);
      } else if (id === 'sabao') {
        slab(g, 0.455, 0.245, 0.148, 0xfa898e, 0.078, 0.156, 0.189, 0.071);
        for (const [x, y] of [
          [0.195, -0.01],
          [-0.164, 0.207],
          [0.313, 0.224],
        ])
          ring(g, x, y, 0.241, 0.051, 0.018, 0x67b8ce);
      } else {
        slab(g, 0.468, 0.105, 0.12, 0x769997, -0.187, 0.309, 0.06);
        slab(g, 0.116, 0.153, 0.136, 0x769997, -0.009, 0.265, 0.071);
        drops(0.0, 0.078, 2);
        if (id === 'enxaguar-maos') {
          for (const x of [-0.216, -0.061, 0.124]) ring(g, x, -0.084, 0.19, 0.059, 0.023, milk);
          drops(0.154, -0.26, 2);
        }
      }
      break;
    }
    case 'fechar':
    case 'abrir':
      ring(g, 0, 0.256, 0.07, 0.132, 0.041, C.walnut);
      slab(g, 0.608, 0.637, 0.194, sea, 0, -0.038, 0.096, 0.088);
      slab(g, 0.468, 0.219, 0.134, 0x2c7065, 0, -0.165, 0.173, 0.06);
      if (id === 'abrir') {
        ball(g, 0, 0.185, 0.197, 0.254, 0.098, 0.063, ink);
        k.arrow(g, 0, 0.166, 0.283, 0.593, milk).rotation.z = Math.PI / 2;
      } else {
        slab(g, 0.57, 0.192, 0.1, jade, 0, 0.156, 0.189);
        k.check(g, 0, 0.106, 0.303, 0.687, milk);
      }
      break;
    case 'livros':
      for (const [i, c] of [red, jade, honey].entries()) {
        const t = group(g, 0.063 * (i % 2) - 0.031, i * 0.191 - 0.191, 0.066);
        slab(t, 0.642, 0.175, 0.112, c);
        slab(t, 0.536, 0.076, 0.035, milk, 0.037, 0, 0.065);
      }
      break;
    case 'estojo':
      slab(g, 0.77, 0.358, 0.183, 0xeb8750, 0, -0.103, 0.112);
      slab(g, 0.711, 0.046, 0.022, C.walnut, 0, -0.033, 0.218);
      bar(g, [-0.274, 0.139, 0.118], [0.316, 0.326, 0.118], 0.051, honey);
      ball(g, -0.325, 0.122, 0.118, 0.053, 0.048, 0.044, ink);
      break;
    case 'agua':
      slab(g, 0.365, 0.61, 0.19, 0x6cb5ce, 0, -0.038, 0.102, 0.09);
      slab(g, 0.203, 0.111, 0.124, 0x1e6e7d, 0, 0.319, 0.113);
      slab(g, 0.374, 0.212, 0.056, milk, 0, -0.045, 0.191);
      k.heart(g, 0, -0.045, 0.233, 0.271, sea);
      break;
  }
}
export function routine({ k, g, s, w, h, small, hit, fold, actor }) {
  const { slab, ring, coin, arrow } = k;
  k.mat(g, w, h, 0x77b5b6, 0x376f79);
  for (const sign of [-1, 1]) {
    const side = group(g, sign * (w * 0.5 - 0.145), 0, 0.12);
    slab(side, w * 0.47, h - 0.27, 0.16, 0x508a9b, -sign * w * 0.235, 0, 0.03);
    k.pin(side, -sign * w * 0.429, 0, 0.138, 0.137);
    fold((t) => {
      side.rotation.y = t * sign * 1.752;
      side.scale.x = 1 - 0.885 * t;
      side.visible = t < 0.977;
    });
  }
  const total = s.steps.length,
    count = Object.keys(s.placements).length;
  const gap = Math.min(1.73, (w - 0.56) / total);
  const size = gap * 0.911;
  const top = h * 0.227,
    bottom = -h * 0.236;
  for (const [i, x] of spread(total, gap).entries()) {
    const key = s.placements[i];
    const cell = group(g, x, top, 0.106);
    slab(
      cell,
      size * 0.965,
      size * 0.965,
      0.156,
      i === count ? 0xffbe41 : key ? 0x176c62 : 0x538c91,
      0,
      0,
      0.071,
    );
    if (key) {
      slab(cell, size * 0.877, size * 0.877, 0.119, milk, 0, 0, 0.143);
      const p = group(cell, 0, 0, 0.211);
      p.scale.setScalar(size * 0.871);
      actionModel(k, p, key);
      actor('step:' + key, p);
    } else if (i === count) {
      slab(cell, size * 0.793, size * 0.793, 0.076, 0x366d76, 0, 0, 0.132);
      k.star(cell, 0, 0, 0.199, 0.223 * size, milk);
    } else k.disk(cell, 0, 0, 0.153, 0.069, 0xcbe4d2, 0.03);
    if (i < total - 1) arrow(g, x + 0.5 * gap, top - size * 0.58, 0.178, 0.429, milk);
  }
  for (const [i, x] of spread(total, gap).entries()) {
    const a = s.cards[i],
      used = Object.values(s.placements).includes(a.id);
    if (used) {
      k.check(g, x, bottom, 0.191, 0.682, milk);
      continue;
    }
    const p = group(g, x, bottom, 0.106);
    const q = group(p);
    q.scale.setScalar(size);
    k.contact(q, 0, -0.08, -0.029, 1.62, 1.68, 0.75);
    slab(q, 0.984, 1.03, 0.18, 0xb47444, 0, 0, 0.083, 0.089);
    slab(q, 0.96, 0.995, 0.141, 0xffe5ad, 0, 0.024, 0.149, 0.069);
    actionModel(k, group(q, 0, 0.02, 0.22), a.id);
    hit(p, 'step:' + a.id, a.label, size);
  }
  if (count) {
    const q = coin(g, 0, 0, 0.101, 0.474, milk);
    arrow(q, 0, 0, 0.064, -0.79);
    hit(q, 'undo', 'Desfazer último passo', 0.987);
  } else {
    for (const x of [-0.42, 0.42]) k.arrow(g, x, 0, 0.125, 0.51, milk).rotation.z = Math.PI / 2;
  }
}

const names = { maca: 'Maçã', banana: 'Banana', pao: 'Pão', agua: 'Água', pera: 'Pera' };
function product(k, p, id) {
  const { ball, bar, wood, slab } = k;
  if (id === 'banana') {
    k.line(
      p,
      [
        [-0.35, 0.235],
        [-0.228, -0.077],
        [0.061, -0.217],
        [0.338, -0.116],
      ],
      honey,
      0.138,
      0.166,
    );
    k.line(
      p,
      [
        [-0.302, 0.206],
        [-0.19, 0.017],
        [0.061, -0.113],
        [0.306, -0.072],
      ],
      0xffdf60,
      0.074,
      0.249,
    );
    bar(p, [-0.35, 0.223, 0.162], [-0.37, 0.321, 0.174], 0.067, C.walnut);
  } else if (id === 'pao') {
    ball(p, 0, 0, 0.145, 0.449, 0.281, 0.213, wood(0xda8742));
    for (const x of [-0.22, 0, 0.22])
      ball(p, x, 0.03, 0.345, 0.041, 0.142, 0.026, 0xffd58c).rotation.z = -0.361;
  } else if (id === 'agua') actionModel(k, p, 'agua');
  else {
    const pear = id === 'pera';
    if (pear) {
      ball(p, 0, -0.117, 0.17, 0.329, 0.291, 0.247, 0x90b84a);
      ball(p, 0, 0.099, 0.164, 0.222, 0.279, 0.188, 0x90b84a);
    } else
      for (const d of [-1, 1])
        ball(p, d * 0.118, -0.068, 0.133, 0.268, 0.316, 0.249, wood(0xe2402b)).rotation.z = -d * 0.234;
    bar(p, [0, 0.19, 0.165], [0.042, 0.396, 0.159], 0.037, C.walnut);
    k.leaf(p, 0.032, 0.304, 0.213, 1, jade, 0.674);
    ball(p, -0.163, 0.039, 0.381, 0.038, 0.069, 0.021, milk).rotation.z = -0.261;
  }
}

export function market({ k, g, s, w, h, small, hit, fold, actor }) {
  const { slab, ball, ring, coin, bar } = k;
  k.mat(g, w, h, 0xe6be81);
  const y = h * 0.289;
  const basket = group(g, 0.7, y - 0.184, 0.144);
  const seller = group(g, -1.305, y, 0.146);
  k.face(seller, 'child', 0, 0.022, 0.17, 1.22);
  slab(seller, 1.031, 0.153, 0.249, jade, 0, 0.333, 0.224);
  ball(seller, 0, 0.359, 0.166, 0.433, 0.217, 0.21, jade);
  ball(seller, 0.452, -0.214, 0.13, 0.349, 0.115, 0.135, jade).rotation.z = 0.306;
  ball(seller, 0.684, -0.126, 0.199, 0.153, 0.126, 0.13, 0xf5bab0);
  const width = 1.035 + s.level * 0.543;
  ring(basket, 0, -0.027, 0, 0.631, 0.053, C.walnut).scale.x = width * 0.618;
  slab(basket, width, 0.673, 0.25, C.oak, 0, -0.049, 0.096);
  for (let i = 0; i < 3; i++)
    slab(basket, width + 0.056, 0.137, 0.132, i === 1 ? 0xbd783e : 0xe4a85f, 0, 0.032 - i * 0.174, 0.248);
  for (const x of [-1, 1])
    slab(basket, 0.117, 0.594, 0.093, C.walnut, x * (width * 0.5 - 0.153), -0.114, 0.327);
  if (!s.selection.length && !s.refused)
    k.arrow(basket, 0, 0.308, 0.334, 0.747, jade).rotation.z = -Math.PI / 2;
  s.selection.forEach((id, i) => {
    const p = group(basket, (i - (s.selection.length - 1) / 2) * 0.737, 0.344, 0.147);
    p.scale.setScalar(0.769);
    product(k, p, id);
    actor('choose:' + id, p);
  });
  fold((t) => {
    basket.position.x = 0.7 + (1 - t) * 2.49;
    seller.position.x = -1.305 - (1 - t) * 1.87;
  });
  const d = Math.min(1.726, (w - 0.5) / s.choices.length);
  const middle = small ? -0.119 : -0.046;
  for (const [i, x] of spread(s.choices.length, d).entries()) {
    const id = s.choices[i],
      on = s.selection.includes(id);
    const p = coin(g, x, middle, 0.069, d * 0.439, on ? 0x89caa2 : milk);
    const q = group(p);
    q.scale.setScalar(d * 0.753);
    product(k, q, id);
    if (on) {
      k.disk(q, 0.327, -0.274, 0.428, 0.159, jade);
      k.check(q, 0.327, -0.274, 0.484, 0.336);
    }
    if (!s.done) hit(p, 'choose:' + id, (on ? 'Retirar ' : 'Escolher ') + names[id], d * 0.899, on);
  }
  if (!s.done) {
    for (const d of [-1, 1]) {
      const on = d === 1 && s.selection.length;
      const p = coin(g, d * 1.079, -h * 0.332, 0.148, 0.676, d < 0 ? 0xc66144 : on ? jade : 0xb8a991);
      if (d < 0) {
        k.hand(p, 0, -0.071, 0.031, 1.125, true);
        hit(p, 'refuse', 'Não quero', 1.426);
      } else {
        k.check(p, 0, 0, 0.068, 1.236);
        if (on) hit(p, 'confirm', 'Confirmar pedido', 1.426);
      }
    }
  } else if (s.refused) {
    k.hand(g, 0, -h * 0.295, 0.313, 1.565, true);
  }
}
