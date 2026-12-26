import { C, group, TAU, canvasMap, grain } from '../room/craft.mjs';
import { workshop } from '../play/wood.mjs';
import { emblem } from './emblems.mjs';
import { text3D } from './labels.mjs';

const paper = [0xffe3b9, 0xe5efcc, 0xddebf5, 0xe8e0f0, 0xffe2c6, 0xd6efea];
const angle = Math.atan2(7.2, 16);

// Keep short articles together with the noun. User-supplied titles split
// at the space closest to the middle, and fit inside the same wood panel.
function lines(title) {
  if (title === 'Jogo da Memória') return ['Jogo da', 'Memória'];
  if (title.length < 12 || !title.includes(' ')) return [title];
  const points = [...title.matchAll(/ /g)].map(m => m.index);
  const cost = i => Math.abs(i - title.length / 2) +
    (/\s(a|o|e|em|de|da|das|dos)$/iu.test(title.slice(0, i)) ? 3 : 0);
  const split = points.sort((a, b) => cost(a) - cost(b))[0];
  return [title.slice(0, split), title.slice(split + 1)];
}

function flower(k, p, x, y, r, color) {
  const bloom = group(p, x, y, 0.35);
  for (let i = 0; i < 6; i++) {
    const a = TAU * i / 6;
    k.ball(bloom, Math.sin(a) * r * 0.56, Math.cos(a) * r * 0.56, 0,
      r * 0.29, r * 0.44, r * 0.25, k.felt(color)).rotation.z = -a;
  }
  k.ball(bloom, 0, 0, r * 0.19, r * 0.39, r * 0.39, r * 0.26, k.felt(C.gold));
}

function nameplate(k, root, title, width, y, u) {
  const warm = title === 'Dia a dia';
  const w = Math.min(width * 0.71, u * (title.length > 12 ? 4.5 : 3.98));
  const h = 0.685 * u;
  const plate = group(root, 0, y, 0.29);
  plate.name = 'letreiro-' + title;
  k.slab(plate, w, h, 0.23, C.walnut, 0, -0.025, -0.05);
  k.slab(plate, w, h, 0.2, C.birch);
  k.slab(plate, w - 0.10, h - 0.095, 0.146, warm ? 0x9b4733 : 0x21635d, 0, 0, 0.046);
  text3D(k, plate, title, 0, 0, 0.124, w - 0.51, h * 0.74, '#fff6df');
  for (const d of [-1, 1]) k.pin(plate, d * (w / 2 - 0.174), 0, 0.124, 0.047);
  return { node: plate, w, h };
}

function card(k, parent, item, i, x, y, w, h, u) {
  const p = group(parent, x, y, 0.038);
  p.name = 'cartao-' + item.id;
  const lip = 0.05 * u;
  const strip = h * 0.345;
  const base = -h / 2 + strip / 2 + lip;
  k.contact(p, 0, -0.06, -0.308, w * 1.22, h * 1.19, 0.96);
  k.slab(p, w, h, 0.217, 0xab643b, 0, -0.02, -0.083);
  k.slab(p, w - 0.012, h - 0.012, 0.21, C.birch);
  k.box(p, w - lip * 2, h - lip * 2, 0.129, k.felt(paper[i]), 0, 0, 0.073, 0.059);
  const relief = group(p, 0, strip / 2, 0.146);
  const badge = emblem(k, relief, item.id);
  badge.scale.multiplyScalar(Math.min((w - 0.19 * u) / 2.41, (h - strip - 0.18 * u) / (item.id.startsWith('link-') ? 1.37 : 1.103)));
  k.slab(p, w - 2 * lip, strip, 0.124, 0xffedcc, 0, base, 0.132, 0.058);
  const rows = lines(item.title);
  const line = rows.length === 2 ? strip * 0.49 : Math.min(0.395 * u, strip * 0.74);
  rows.forEach((label, j) => text3D(k, p, label,
    0, base + ((rows.length - 1) / 2 - j) * line * 0.91, 0.201, w - 0.22 * u, line));
  return { item, node: p, w, h };
}

// Recesses share a shaded wood backing. Both vertical reveals and the lip
// of each shelf stay visible head-on without a live shadow map on tablets.
function lining() {
  return canvasMap(320, 284, (ctx, w, h) => {
    grain(ctx, w, h, '#bc794b');
    const shade = ctx.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, '#482715cc');
    shade.addColorStop(0.29, '#622f163a');
    shade.addColorStop(0.93, '#ad5c2600');
    shade.addColorStop(1, '#36190f88');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
    const edges = ctx.createLinearGradient(0, 0, w, 0);
    edges.addColorStop(0, '#46210ea8');
    edges.addColorStop(0.13, '#7b391500');
    edges.addColorStop(0.87, '#7b391500');
    edges.addColorStop(1, '#46210e8c');
    ctx.fillStyle = edges;
    ctx.fillRect(0, 0, w, h);
  });
}

function seedling(k, parent, x, y, u) {
  const pot = group(parent, x, y, 0.02);
  pot.scale.setScalar(u);
  k.contact(pot, 0, 0.036, -0.19, 1.25, 0.18, 0.91);
  for (let i = -2; i <= 2; i++) {
    const leaf = group(pot, 0, 0.39, -0.054 + 0.016 * i);
    leaf.rotation.z = i * 0.528;
    k.ball(leaf, 0, 0.34, 0, 0.138, 0.341, 0.09, k.felt(i % 2 ? 0x5f9048 : 0x7ca14f));
  }
  k.cylinder(pot, 0, 0.22, 0, 0.359, 0.248, 0.436, k.wood(0xcc633f));
  k.cylinder(pot, 0, 0.418, 0, 0.409, 0.397, 0.123, k.wood(0xf49657));
}

// x and y are measured in the orthographic camera plane. Translating along
// its normal places the foot of the bookcase on the lawn at any row height.
export function makeRack(scene, items, { x = 0, y = 0, width, height, title }) {
  const k = workshop();
  const u = Math.min(width / 6.38, height / 4.95);
  const cs = Math.cos(angle), sn = Math.sin(angle);
  const depth = Math.max(0.7, ((height / 2 - y) * cs - 0.785) / sn);
  const root = group(scene, x, 1 + y * cs + depth * sn, -y * sn + depth * cs);
  root.rotation.x = -angle;
  root.name = 'estante-' + title;

  const top = height / 2 - 0.629 * u;
  const bottom = -height / 2 + 0.272 * u;
  const mid = (top + bottom) / 2;
  const post = 0.152 * u, beam = 0.18 * u;
  const dx = (width - 0.37 * u) / 3, dy = (top - bottom) / 2;
  const cellW = dx - post, cellH = dy - beam;
  const sign = nameplate(k, root, title, width, height / 2 - 0.356 * u, u);
  const backing = lining();
  const cards = [];

  for (const d of [-1, 1]) {
    const edge = (width / 2 - 0.354 * u) * d;
    k.contact(root, edge, bottom - 0.216 * u, -0.34, 0.688 * u, 0.11 * u, 0.8);
    k.slab(root, 0.55 * u, 0.226 * u, 0.55, C.walnut, edge, bottom - 0.15 * u, 0, 0.06);
    k.slab(root, 0.5 * u, 0.098 * u, 0.583, C.oak, edge, bottom - 0.13 * u);
    const vine = group(root, edge, top + 0.02 * u);
    vine.scale.setScalar(u);
    k.leaf(vine, 0, 0, 0.24, d, 0x46734c, 0.87);
    k.leaf(vine, -d * 0.1, 0.054, 0.2, -d, 0x528852, 1.22);
    k.leaf(vine, -d * 0.34, 0.014, 0.23, -d, 0x8aa549, 0.9);
    flower(k, vine, -d * 0.071, 0.161, 0.206, 0xfff8d9);
    flower(k, vine, -d * 0.54, 0.124, 0.124, title === 'Dia a dia' ? 0xfab24d : 0xec7b60);
  }
  for (let j = 0; j < 4; j++) {
    const upright = dx * (j - 1.5);
    k.slab(root, post, top - bottom, 0.59, 0xb3673a, upright, mid, -0.01, 0.034);
    k.slab(root, post * 0.86, top - bottom, 0.108, C.wood, upright, mid, 0.269, 0.038);
  }
  for (const level of [bottom, mid, top]) {
    k.slab(root, width - 0.063, beam, 0.65, 0x914d2a, 0, level, -0.014, 0.041);
    k.slab(root, width, beam * 0.87, 0.229, C.wood, 0, level + 0.012, 0.297, 0.051);
    k.slab(root, width - 0.086, beam * 0.25, 0.062, C.birch, 0, level + beam * 0.27, 0.389, 0.015);
    for (const d of [-1, 1]) k.pin(root, d * 1.5 * dx, level, 0.42, 0.044 * u);
  }
  for (let i = 0; i < 6; i++) {
    const px = (i % 3 - 1) * dx, py = mid + (i < 3 ? 0.5 : -0.5) * dy;
    k.print(root, px, py, -0.278, cellW + 0.05, cellH + 0.05, backing, false);
    k.slab(root, cellW + 0.02, 0.069 * u, 0.55, C.oak, px, py - cellH / 2 + 0.016, -0.035, 0.017);
    if (items[i]) {
      cards.push(card(k, root, items[i], i, px, py, cellW - 0.132 * u, cellH - 0.183 * u, u));
    } else if (i === items.length) {
      seedling(k, root, px, py - cellH / 2 + 0.052, u);
    }
  }
  return { root, cards, sign };
}

export function extraFigure(parent, k, item) {
  const p=group(parent,0,0.713,0);
  p.rotation.x=-0.19;
  k.slab(p,2.085,1.39,0.246,C.oak);
  k.slab(p,1.99,1.32,0.166,0xffedc7,0,0,0.086);
  const badge=emblem(k,group(p,0,0,0.177),item.id);
  badge.scale.multiplyScalar(0.745);
  for (const side of [-1,1]) k.slab(parent,0.242,0.155,0.696,C.walnut,side*0.68,0.079,0.096);
}
