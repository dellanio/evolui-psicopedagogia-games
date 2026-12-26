import { MeshBasicMaterial } from 'three';
import { C, group, TAU, spread, jade, milk, ink, honey } from '../play/wood.mjs';
import { polygon } from '../room/craft.mjs';
import { picture } from '../play/voice-pictures.mjs';
import { text3D } from './labels.mjs';
import { headline, learningChoices, objects } from './learn-rules.mjs';
import { puzzleBoard, puzzleDemo } from './learn-puzzle.mjs';
export { createLearning, playLearning, learningChoices, learningIds } from './learn-rules.mjs';

const paints = {
  estrela: 0xf2ad25, coracao: 0xd9574c, circulo: 0x3886b7, triangulo: 0x87569f,
};
const matColors = { bolinha: 0x94c0ab, sombra: 0x75aaaa, logica: 0x7fa3ba, sequencia: 0xa8c98e, montagem: 0x7caca0 };

function sign(k, g, x, y, w, h, color = C.ivory, edge = C.oak) {
  const p = group(g, x, y, 0.24);
  k.contact(p, 0, -0.08, -0.195, w * 1.52, h * 1.54);
  k.slab(p, w, h, 0.16, edge, 0, -0.03, -0.123);
  k.slab(p, w - 0.04, h - 0.044, 0.175, color, 0, 0, -0.076);
  return p;
}

function token(k, p, key, x, y, z, size, col = paints[key]) {
  const piece = group(p, x, y, z);
  piece.scale.setScalar(size);
  if (key === 'estrela') k.star(piece, 0, -0.018, 0.091, 0.454, col);
  if (key === 'coracao') k.heart(piece, 0, 0.005, 0.102, 1.07, col);
  if (key === 'circulo') {
    k.disk(piece, 0, 0, 0.089, 0.396, k.wood(col), 0.129);
    k.ring(piece, 0, 0, 0.147, 0.361, 0.031, k.wood(col));
  }
  if (key === 'triangulo') k.solid(piece, polygon([[-0.405,-0.312],[0.405,-0.312],[0,0.402]]),
    0.115, k.wood(col), 0, 0, 0.083, 0.042);
  return piece;
}

function ball(k, g, x, y, size) {
  const p = group(g, x, y, 0.2);
  p.scale.setScalar(size);
  k.contact(p, 0, -0.29, -0.104, 1.36, 0.48);
  k.ball(p, 0, 0, 0.126, 0.341, 0.341, 0.30, 0xe33e33);
  k.ball(p, -0.135, 0.161, 0.36, 0.081, 0.049, 0.027, 0xffb08a).rotation.z = 0.62;
}

function cup(k, parent, key, x, y, size) {
  const p = group(parent, x, y, 0.145);
  p.scale.setScalar(size);
  k.contact(p, 0, -0.48, -0.095, 1.615, 0.403);
  const pot = polygon([[-0.47,-0.407], [0.47,-0.407], [0.333,0.396],[-0.333,0.396]]);
  const color = paints[key];
  k.solid(p, pot, 0.203, k.wood(color), 0, 0, 0.123, 0.046);
  k.slab(p, 1.106, 0.145, 0.381, color, 0, -0.411, 0.141, 0.067);
  k.slab(p, 0.714, 0.084, 0.24, milk, 0, 0.374, 0.145, 0.032);
  k.disk(p, 0, -0.008, 0.28, 0.284, k.wood(milk), 0.065);
  token(k, p, key, 0, -0.007, 0.312, 0.518);
  return p;
}

function cups({ k, g, s, w, h, small, hit }) {
  const gap = Math.min(small ? 2.67 : 3.32, (w - 0.76) / s.items.length);
  const size = Math.min(gap * 0.77, small ? 1.85 : 1.456);
  const floor = small ? -1.63 : -1.05;
  k.slab(g, w - 0.82, 0.22, 0.15, C.wood, 0, floor - 0.07, 0.13);
  k.slab(g, w - 0.74, 0.099, 0.191, C.birch, 0, floor + 0.024, 0.162);
  for (const [i, x] of spread(s.items.length, gap).entries()) {
    const key = s.items[i];
    const raised = !s.hidden || key === s.open;
    const base = floor + size * 0.5 + 0.081;
    const y = base + (raised ? (small ? 1.78 : 0.988) : 0);
    cup(k, g, key, x, y, size);
    if (raised && s.target === key) ball(k, g, x, floor + size * 0.288 + 0.09, size * 0.821);
    if (s.hidden && !s.done) {
      const choice = learningChoices(s).choices[i];
      const extent = raised ? y - base : 0;
      const p = group(g, x, (base + y) / 2, 0.46);
      hit(p, key, choice.label, [gap * 0.91, Math.max(1.18, size + extent)]);
    }
  }
  if (s.done) return;
  const action = learningChoices(s).choices.at(-1);
  const p = sign(k, g, 0, -h * 0.345, 3.77, small ? 1.14 : 0.879, 0x246b64, 0x19554e);
  if (s.hidden) {
    k.ball(p, -1.34, 0, 0.07, 0.305, 0.189, 0.044, milk);
    k.disk(p, -1.34, 0, 0.135, 0.139, ink, 0.071);
    k.disk(p, -1.375, 0.068, 0.179, 0.039, milk, 0.021);
  } else k.arrow(p, -1.32, 0, 0.094, 0.727, milk).rotation.z = -Math.PI / 2;
  text3D(k, p, action.label, 0.306, 0, 0.04, 2.53, 0.481, '#fff8df');
  hit(p, action.key, action.label, [3.77, small ? 1.14 : 0.879]);
}

function silhouette(k, parent, key) {
  const p = picture(k, parent, key);
  const shadow = new MeshBasicMaterial({ color: ink });
  p.traverse((obj) => {
    if (obj.isMesh) obj.material = shadow;
  });
  return p;
}

function shadows({ k, g, s, w, small, hit }) {
  const count = s.items.length;
  const rows = small && count === 4 ? 2 : 1;
  const cols = count / rows;
  const gap = Math.min((w - 0.642) / cols, 2.614);
  const height = small ? rows === 2 ? 1.53 : 2.312 : 1.763;
  const y = small ? rows === 2 ? 1.135 : 0.802 : 0.502;
  const radius = small ? rows === 2 ? 1.118 : 1.378 : 0.921;
  const plate = k.coin(g, 0, y, 0.054, radius, C.ivory);
  for (const d of [-1,1]) {
    const sprig = group(g, d * (radius + 0.309), y - 0.352, 0.092);
    sprig.rotation.z = -d * 0.47;
    k.line(sprig, [[0, -0.11],[0,0.276],[0.154*d,0.56]], 0x305d45, 0.024, 0);
    k.leaf(sprig, 0, 0.09, 0.037, d, 0x407b51, 1.22);
    k.leaf(sprig, d * 0.07, 0.431, 0.081, -d, 0x77a049, 1.041);
    k.ball(sprig, d * 0.145, 0.565, 0.082, 0.117, 0.117, 0.097, honey);
  }
  const model = s.done ? picture(k, plate, s.target) : silhouette(k, plate, s.target);
  model.scale.setScalar(radius * 1.478);
  const choices = learningChoices(s).choices;
  s.items.forEach((key, i) => {
    const x = (i % cols - (cols - 1) / 2) * gap;
    const row = Math.floor(i / cols);
    const cy = small ? rows === 2 ? -0.866 - row * 1.705 : -1.925 : -1.378;
    const complete = s.done && key === s.target;
    const p = sign(k, g, x, cy, gap - 0.186, height, complete ? 0xffe393 : C.ivory, complete ? jade : C.oak);
    const figure = picture(k, p, key);
    figure.scale.setScalar(Math.min(height - 0.401, gap - 0.44));
    figure.position.set(0, 0.151, 0.012);
    text3D(k, p, objects[key][0], 0, -height * 0.5 + 0.247, 0.044, gap - 0.467, 0.385);
    if (!s.done) hit(p, key, choices[i].label, [gap - 0.186, height]);
  });
}

function flower(k, parent, key, x, y, size, lit) {
  const p = group(parent, x, y, 0.148);
  p.scale.setScalar(size);
  k.contact(p, 0, -0.043, -0.073, 1.394, 1.338);
  if (lit) {
    k.disk(p, 0, 0, 0, 0.509, 0xffeb82, 0.06);
    k.ring(p, 0, 0, 0.047, 0.536, 0.029, milk);
  }
  for (let j = 0; j < 7; j++) {
    const petal = group(p);
    petal.rotation.z = j * TAU / 7;
    k.ball(petal, 0, 0.296, 0.072, 0.146, 0.201, 0.08, k.felt(paints[key]));
  }
  k.disk(p, 0, 0, 0.15, 0.251, milk, 0.079);
  token(k, p, key, 0, 0, 0.192, 0.433, ink);
  return p;
}

function row({ k, g, s, w, small, hit, actor }) {
  const music = s.id === 'sequencia';
  const count = s.pattern.length;
  const gap = Math.min((w - 1.01) / count, small ? 1.74 : 1.526);
  const y = small ? 1.075 : 0.679;
  const size = Math.min(gap * 0.781, small ? 1.31 : 1.04);
  const rack = sign(k, g, 0, y, gap * count + 0.365, small ? 2.13 : 1.551, music ? 0x3d7160 : C.cream);
  for (const [i, x] of spread(count, gap).entries()) {
    const key = s.pattern[i];
    const p = group(rack, x, 0, 0.026);
    if (music) {
      flower(k, p, key, 0, 0, size, i < s.step);
      if (i < s.step) {
        k.disk(p, size * 0.373, -size * 0.378, 0.442, 0.173, jade);
        k.check(p, size * 0.373, -size * 0.378, 0.491, 0.376);
      }
      if (i === s.step) {
        const a = k.arrow(p, 0, small ? -1.134 : -0.864, 0.117, small ? 0.88 : 0.713, 0xffd34d);
        a.rotation.z = Math.PI / 2;
      }
    } else {
      k.disk(p, 0, 0, 0.043, size * 0.567, k.wood(i === count - 1 ? 0xf8c268 : C.ivory), 0.073);
      if (i === count - 1 && !s.done) text3D(k, p, '?', 0, 0, 0.128, size * 0.76, size * 0.964);
      else token(k, p, key, 0, 0, 0.091, size);
    }
  }
  const spreadX = Math.min((w - 0.68) / s.items.length, small ? 2.635 : 2.49);
  const radius = Math.min(spreadX * 0.417, small ? 1.102 : 0.847);
  const cy = small ? -1.578 : -1.258;
  const choices = learningChoices(s).choices;
  for (const [i, x] of spread(s.items.length, spreadX).entries()) {
    const key = s.items[i];
    if (music) {
      const y0 = small ? -3.242 : -2.314;
      k.bar(g, [x, y0, 0.096], [x, cy, 0.096], 0.055, 0x437851);
      for (const d of [-1,1]) k.leaf(g, x, y0 + (d > 0 ? 0.081 : 0.207), 0.122, d, 0x39855a, 1.092);
      const bud = flower(k, g, key, x, cy, radius * 1.9, s.pattern[s.step - 1] === key);
      actor?.(key, bud);
    } else {
      const base = k.coin(g, x, cy, 0.046, radius, s.done && key === s.target ? 0xffdf93 : C.ivory);
      token(k, base, key, 0, 0, 0.018, radius * 1.498);
    }
    if (!s.done) hit(group(g, x, cy, 0.335), key, choices[i].label, [radius * 2.15, radius * 2.15]);
  }
}

export function learningBoard(b) {
  const { k, g, s, w, h } = b;
  k.mat(g, w, h, matColors[s.id]);
  const width = w - (s.done ? 2.351 : 1.173);
  const title = sign(k, g, 0, h / 2 - 0.713, width, 0.724);
  for (const sign of [-1, 1]) k.pin(title, sign * (width / 2 - 0.176), 0, 0.03, 0.048);
  text3D(k, title, headline(s), 0, 0, 0.033, width - 0.653, 0.472);
  if (s.id === 'bolinha') cups(b);
  else if (s.id === 'sombra') shadows(b);
  else if (s.id === 'montagem') puzzleBoard(b);
  else row(b);
}

export function learningDemo(k, s, a, b) {
  if (s.id === 'bolinha') {
    cup(k, a, 'estrela', 0, 0, 0.887);
    cup(k, b, 'estrela', 0, 0.316, 0.5);
    ball(k, b, 0, -0.234, 0.632);
  } else if (s.id === 'sombra') {
    silhouette(k, a, 'maca').scale.setScalar(0.92);
    picture(k, b, 'maca').scale.setScalar(0.92);
  } else if (s.id === 'sequencia') {
    flower(k, a, 'coracao', 0, 0, 0.879, false);
    flower(k, b, 'coracao', 0, 0, 0.879, true);
  } else if (s.id === 'logica') {
    ['estrela', 'circulo', 'estrela'].forEach((key, index) => token(k, a, key, (index - 1) * 0.436, 0, 0, 0.456));
    token(k, b, 'circulo', 0, 0, 0, 0.822);
  } else if (s.id === 'montagem') puzzleDemo(k, a, b);
  k.check(b, 0.392, -0.224, 0.36, 0.627, jade);
}
