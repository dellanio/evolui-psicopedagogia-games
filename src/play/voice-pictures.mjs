import { Shape } from 'three';
import { polygon } from '../room/craft.mjs';
import { group, C, milk } from './wood.mjs';

// Shallow wooden reliefs. Keep the stroke widths legible on the smaller boards.
function carving(k, g, path, color, z, depth, bevel) {
  // Sample curves before beveling so a small token needs only a few dozen edges.
  const outline = new Shape(path.getPoints(7));
  return k.solid(g, outline, depth, k.wood(color), 0, 0, z, bevel);
}

function cup(k, g, juice) {
  const rim = juice ? 0xb15b27 : 0x27618c;
  const y = juice ? -0.08 : 0;
  const glass = group(g, 0, y, 0);
  glass.scale.y = juice ? 0.86 : 1;
  const shape = polygon([[-0.33, 0.37], [0.33, 0.37], [0.23, -0.40], [-0.23, -0.40]]);
  k.solid(glass, shape, 0.10, k.wood(rim), 0, 0, 0.085, 0.03);
  k.solid(glass, shape, 0.035, juice ? 0xffebc0 : 0xcceffa, 0, 0, 0.168, 0.008)
    .scale.set(0.96, 0.95, 1);
  const liquid = new Shape();
  liquid.moveTo(-0.27, 0.11);
  liquid.bezierCurveTo(-0.07, 0.22, 0.06, 0.012, 0.27, 0.119);
  liquid.lineTo(0.204, -0.336);
  liquid.lineTo(-0.204, -0.336);
  liquid.closePath();
  carving(k, glass, liquid, juice ? 0xf99516 : 0x259fdd, 0.198, 0.027, 0.011);
  k.box(glass, 0.745, 0.071, 0.104, rim, 0, 0.382, 0.146, 0.035);
  k.box(glass, 0.037, 0.234, 0.024, 0xffffef, -0.183, -0.052, 0.224, 0.012).rotation.z = 0.13;
  if (juice) {
    k.line(g, [[0.085, 0.026], [0.156, 0.366], [0.32, 0.425]], 0x317854, 0.034, 0.222);
    k.disk(g, -0.216, 0.276, 0.174, 0.176, 0xe3781d, 0.053, 28);
    k.disk(g, -0.216, 0.276, 0.205, 0.146, 0xffbf34, 0.03, 28);
    for (const angle of [0, 1.047, -1.047])
      k.box(g, 0.29, 0.022, 0.018, milk, -0.216, 0.276, 0.222).rotation.z = angle;
  } else {
    for (const [x, y, r] of [[0.115, -0.027, 0.039], [0.026, -0.126, 0.025], [0.094, -0.215, 0.019]])
      k.ball(g, x, y, 0.224, r, r, 0.014, 0xc7f3fc);
  }
}

function help(k, g) {
  const hand = new Shape();
  hand.moveTo(-0.319, -0.193);
  hand.quadraticCurveTo(-0.216, -0.079, -0.108, -0.129);
  hand.lineTo(0.111, -0.18);
  hand.quadraticCurveTo(0.179, -0.197, 0.12, -0.249);
  hand.lineTo(0.33, -0.138);
  hand.bezierCurveTo(0.424, -0.087, 0.499, -0.149, 0.416, -0.213);
  hand.lineTo(0.16, -0.389);
  hand.bezierCurveTo(0.047, -0.479, -0.169, -0.327, -0.319, -0.392);
  hand.closePath();
  carving(k, g, hand, 0xe49a5b, 0.099, 0.119, 0.022);
  k.line(g, [[-0.062, -0.244], [0.052, -0.264], [0.137, -0.249]], 0x9d5434, 0.011, 0.183);
  k.slab(g, 0.181, 0.297, 0.197, 0x187a7e, -0.369, -0.289, 0.111, 0.045);
  k.disk(g, -0.365, -0.368, 0.215, 0.027, 0xffd386, 0.022, 14);
  k.heart(g, 0.024, 0.181, 0.121, 0.79, 0xe24543);
  k.line(g, [[-0.175, 0.259], [-0.147, 0.319], [-0.089, 0.338]], 0xffaea1, 0.017, 0.181);
}

function token(k, g, key) {
  const color = { pausa: 0x64529d, sim: 0x207654, nao: 0xc04738, mais: 0x206a94 }[key];
  k.disk(g, 0, 0, 0.072, 0.455, k.wood(color), 0.12);
  k.disk(g, 0, 0, 0.131, 0.423, k.felt(color), 0.06);
  k.ring(g, 0, 0, 0.133, 0.427, 0.024, k.felt(color));
  if (key === 'pausa') {
    for (const x of [-0.134, 0.134]) k.slab(g, 0.147, 0.495, 0.114, milk, x, 0, 0.202, 0.048);
  } else if (key === 'sim') {
    k.check(g, 0, 0, 0.195, 1.07, milk);
  } else {
    const cross = group(g);
    if (key === 'nao') cross.rotation.z = Math.PI / 4;
    for (const angle of [0, Math.PI / 2])
      k.slab(cross, 0.15, 0.595, 0.112, milk, 0, 0, 0.201 + angle * 0.002, 0.046).rotation.z = angle;
  }
}

function milkBottle(k, g) {
  const body = new Shape();
  body.moveTo(-0.147, 0.337);
  body.lineTo(0.147, 0.337);
  body.bezierCurveTo(0.148, 0.106, 0.267, 0.201, 0.267, 0.02);
  body.lineTo(0.267, -0.388);
  body.lineTo(-0.267, -0.388);
  body.lineTo(-0.267, 0.02);
  body.bezierCurveTo(-0.267, 0.201, -0.148, 0.106, -0.147, 0.337);
  carving(k, g, body, 0x326e9c, 0.081, 0.08, 0.035);
  carving(k, g, body, 0xfffaea, 0.16, 0.035, 0.012).scale.set(0.955, 0.96, 1);
  k.slab(g, 0.408, 0.124, 0.174, 0x387fb9, 0, 0.377, 0.121, 0.03);
  k.box(g, 0.56, 0.27, 0.05, 0x327cba, 0, -0.132, 0.192);
  k.heart(g, 0, -0.132, 0.225, 0.30, milk);
}

function bread(k, g) {
  const loaf = group(g);
  loaf.rotation.z = 0.46;
  const crust = new Shape();
  crust.moveTo(-0.439, -0.04);
  crust.bezierCurveTo(-0.438, 0.37, 0.438, 0.37, 0.439, -0.04);
  crust.bezierCurveTo(0.439, -0.302, -0.439, -0.302, -0.439, -0.04);
  carving(k, loaf, crust, 0xbf6226, 0.089, 0.063, 0.042);
  carving(k, loaf, crust, 0xe69339, 0.155, 0.039, 0.031).scale.set(0.956, 0.853, 1);
  for (const x of [-0.215, 0, 0.215]) {
    k.ball(loaf, x, x ? 0.043 : 0.085, 0.212, 0.043, 0.123, 0.022, 0xffdb89).rotation.z = 0.42;
  }
}

function apple(k, g) {
  const fruit = new Shape();
  fruit.moveTo(0, 0.195);
  fruit.bezierCurveTo(-0.36, 0.381, -0.493, 0.018, -0.265, -0.338);
  fruit.bezierCurveTo(-0.153, -0.503, -0.086, -0.376, 0, -0.376);
  fruit.bezierCurveTo(0.086, -0.376, 0.153, -0.503, 0.265, -0.338);
  fruit.bezierCurveTo(0.493, 0.018, 0.36, 0.381, 0, 0.195);
  k.bar(g, [0, 0.125, 0.084], [-0.069, 0.421, 0.084], 0.036, C.walnut);
  k.leaf(g, 0, 0.293, 0.125, 1, 0x4a8739, 0.79);
  carving(k, g, fruit, 0xd93c31, 0.132, 0.133, 0.045);
  k.line(g, [[-0.271, -0.011], [-0.249, 0.091], [-0.161, 0.139]], 0xffaa8e, 0.023, 0.243);
}

function banana(k, g) {
  const peel = new Shape();
  peel.moveTo(-0.406, -0.113);
  peel.bezierCurveTo(-0.208, -0.208, 0.109, -0.087, 0.227, 0.258);
  peel.lineTo(0.32, 0.307);
  peel.bezierCurveTo(0.541, -0.129, -0.007, -0.598, -0.424, -0.165);
  peel.closePath();
  k.box(g, 0.103, 0.182, 0.101, 0x857331, 0.245, 0.34, 0.097).rotation.z = 0.27;
  carving(k, g, peel, 0xe69b18, 0.088, 0.084, 0.032);
  carving(k, g, peel, 0xffcd26, 0.151, 0.035, 0.019).scale.set(0.96, 0.95, 1);
  k.line(g, [[-0.32, -0.168], [-0.067, -0.204], [0.185, -0.05], [0.289, 0.192]], 0xffed8d, 0.025, 0.188);
  k.ball(g, -0.418, -0.139, 0.133, 0.041, 0.053, 0.055, C.walnut).rotation.z = -0.48;
}

// The origin is the centre of a 1 × 1 tile, looking down the positive Z face.
export function picture(k, parent, key) {
  const g = group(parent);
  switch (key) {
    case 'agua':
    case 'suco': cup(k, g, key === 'suco'); break;
    case 'ajuda': help(k, g); break;
    case 'pausa':
    case 'sim':
    case 'nao':
    case 'mais': token(k, g, key); break;
    case 'leite': milkBottle(k, g); break;
    case 'pao': bread(k, g); break;
    case 'maca': apple(k, g); break;
    case 'banana': banana(k, g); break;
  }
  return g;
}
