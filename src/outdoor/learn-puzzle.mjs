import { MeshBasicMaterial, Shape, ShapeGeometry } from 'three';
import { canvasMap, random } from '../room/craft.mjs';
import { C, group, jade, milk, TAU } from '../play/wood.mjs';
import { puzzleNames } from './learn-rules.mjs';

// The same painted wooden scene spans all six relief pieces. The original
// surface is generated once per workshop, including the faint guide layer.
const paintings = new WeakMap();
function painting(k) {
  if (paintings.has(k)) return paintings.get(k);
  const map = canvasMap(768, 512, (c) => {
    const dot = (x, y, r, color) => {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    };
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    };
    const line = (list, color, width) => {
      c.beginPath();
      for (const [x, y] of list) c.lineTo(x, y);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.stroke();
    };
    const cream = '#fff5d4', wood = '#78462d', gold = '#ffbd39', red = '#d05340';
    rect(0, 0, 768, 512, '#99d9e0');
    for (let i = 0; i < 10; i++) {
      const t = TAU * i / 10;
      const ray = (r) => [119 + r * Math.cos(t), 114 + r * Math.sin(t)];
      line([ray(72), ray(91)], gold, 13);
    }
    dot(119, 114, 59, gold);
    dot(99, 103, 5, wood);
    dot(139, 103, 5, wood);
    line([[102,128], [115,136], [124,136], [137,128]], wood, 5);
    dot(336, 102, 29, cream);
    dot(388, 86, 49, cream);
    dot(438, 98, 33, cream);
    rect(336, 99, 102, 32, cream);
    dot(34, 583, 367, '#7aaa76');
    dot(690, 615, 447, '#709966');
    dot(364, 1344, 1014, '#a6bc5d');
    for (const x of [55, 110, 165, 220, 275, 510, 565, 620, 675, 730]) {
      rect(x - 16, 303, 32, 67, '#f2c583');
      dot(x, 302, 16, '#f2c583');
    }
    rect(0, 316, 768, 16, '#d8a167');
    line([[619,413], [621,176]], wood, 40);
    line([[618,333], [677,259]], wood, 24);
    line([[618,300], [558,229]], wood, 24);
    for (const [x,y,r] of [[558,183,73],[675,181,74],[618,117,93]]) {
      dot(x, y + 9, r, '#326856');
      dot(x, y, r, '#418967');
      dot(x - 23, y - 28, 14, '#70aa67');
    }
    for (const [x, y] of [[564,185], [700,163], [618,97], [646,199]]) {
      line([[x,y], [x+8,y-25]], wood, 6);
      dot(x,y,17,red);
      dot(x-4,y-6,4,'#ffc489');
    }
    rect(269, 247, 230, 159, '#ffc568');
    rect(269, 384, 230, 22, '#c26846');
    line([[269,246],[384,171],[499,246]], red, 53);
    line([[294,239],[476,239]], red, 46);
    line([[342,211],[426,211]], red, 46);
    line([[250,257],[384,167],[518,257]], '#a7432e', 20);
    dot(384, 225, 20, cream);
    dot(384, 225, 12, '#336767');
    dot(384, 334, 39, '#256c6e');
    rect(345, 334, 78, 72, '#256c6e');
    dot(408, 354, 7, gold);
    for (const x of [306, 462]) {
      rect(x - 20, 289, 40, 66, cream);
      rect(x - 14, 296, 28, 50, '#477f8d');
      rect(x - 2, 296, 4, 50, cream);
      rect(x - 14, 319, 28, 4, cream);
    }
    line([[386,437], [408,458], [387,541]], '#ffdda2', 76);
    for (const [x, y, size, color] of [[90,404,35,red],[174,432,27,cream],[563,464,22,cream],[699,411,27,'#ffe090']]) {
      line([[x,y], [x,517]], '#44784a', 12);
      line([[x,y+size*1.9], [x+size*.85,y+size*1.25]], '#5c8941', 14);
      for (let i = 0; i < 6; i++) dot(x + size * Math.cos(i * TAU / 6), y + size * Math.sin(i * TAU / 6), size * 0.6, color);
      dot(x,y,size * 0.702,gold);
    }
    const rng = random(124);
    for (let i = 0; i < 2500; i++) {
      const x = rng() * 768;
      rect(x, rng() * 512, rng()*26, 1, i%2 ? '#6c451510' : '#ffefcb1a');
    }
  });
  paintings.set(k, map);
  return map;
}

// Opposing sides run in reverse, so the same tab fits the adjacent recess.
function outline(index) {
  const col = index % 3, row = Math.floor(index / 3);
  const shape = new Shape();
  const sides = [row ? -1 : 0, col < 2 ? 1 : 0, row ? 0 : 1, col ? -1 : 0];
  const corners = [[-0.5,0.5],[0.5,0.5],[0.5,-0.5],[-0.5,-0.5]];
  shape.moveTo(...corners[0]);
  sides.forEach((edge, i) => {
    const [x,y] = corners[i], [u,v] = corners[(i+1)%4];
    const at = (along, out) => [x+(u-x)*along-(v-y)*out*edge, y+(v-y)*along+(u-x)*out*edge];
    if (edge) {
      shape.lineTo(...at(0.418,0));
      shape.bezierCurveTo(...at(0.424,0.044), ...at(0.367,0.13), ...at(0.424,0.192));
      shape.bezierCurveTo(...at(0.451,0.226), ...at(0.549,0.226), ...at(0.576,0.192));
      shape.bezierCurveTo(...at(0.633,0.13), ...at(0.576,0.044), ...at(0.582,0));
    }
    shape.lineTo(u,v);
  });
  return new Shape(shape.getPoints(6));
}

function piece(k, g, index, map, state) {
  const shape = outline(index);
  const ghost = state !== 'full', target = state === 'target';
  const edge = target ? 0xffbd23 : ghost ? 0x805a3a : 0xbe723b;
  k.solid(g, shape, 0.108, k.wood(edge), 0,0,0.068,0.012);
  const geo = new ShapeGeometry(shape);
  const { position, uv } = geo.attributes;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (index % 3 + 0.5 + position.getX(i)) / 3, (1.5 - Math.floor(index / 3) + position.getY(i)) / 2);
  }
  const mat = new MeshBasicMaterial({ map, transparent: ghost, opacity: target ? 0.52 : ghost ? 0.13 : 1 });
  k.mesh(g, geo, mat, 0,0,0.136).scale.setScalar(target ? 0.869 : 0.99);
}

export function puzzleBoard({ k,g,s,small,hit,actor }) {
  const map = painting(k);
  const scale = small ? 1.284 : 1.537;
  const center = group(g, small ? 0 : -1.795, small ? 0.956 : -0.371, 0.064);
  k.slab(center, scale*3+0.32, scale*2+0.32, 0.194, C.birch, 0,0,0.094);
  k.slab(center, scale*3+0.109, scale*2+0.109, 0.153, C.walnut, 0,0,0.156);
  for (let i = 0; i < 6; i++) {
    const missing = s.missing.includes(i);
    const p = group(center, scale*(i%3 - 1), scale*(0.5 - Math.floor(i/3)), missing ? 0.184 : 0.232);
    p.scale.setScalar(scale * 0.969);
    piece(k, p, i, map, !missing ? 'full' : s.missing[0] === i ? 'target' : 'empty');
    if (i === s.missing[0]) {
      // The marker also identifies the next slot if the colours are hard to tell apart.
      k.disk(p, -0.302, 0.308, 0.166, 0.129, jade, 0.048);
      k.arrow(p, -0.302, 0.308, 0.207, 0.273, milk).rotation.z = -Math.PI / 4;
    }
    if (!missing && s.items.includes(i)) actor?.('peca-' + i, p);
  }
  const cols = small && s.items.length === 6 ? 3 : 2;
  const rows = s.items.length / cols;
  const xgap = small ? 1.821 : 1.622;
  const ygap = small ? 1.319 : rows === 3 ? 1.214 : 1.571;
  const pieceSize = small ? 0.891 : rows === 3 ? 0.82 : 1.055;
  s.items.forEach((index, i) => {
    const x = (small ? 0 : 2.623) + xgap * (i % cols - (cols - 1) / 2);
    const y = (small ? -1.957 : -0.388) - ygap * (Math.floor(i / cols) - (rows - 1) / 2);
    const p = group(g, x, y, 0.179);
    if (!s.missing.includes(index)) {
      k.disk(p, 0,0,0.02, 0.296, jade);
      k.check(p,0,0,0.093,0.641);
      return;
    }
    k.contact(p, 0,-0.134,-0.133, 1.654,1.532);
    const tile = group(p);
    tile.scale.setScalar(pieceSize);
    piece(k, tile, index, map, 'full');
    hit(p, 'peca-' + index, puzzleNames[index], [xgap * 0.883, Math.min(1.349,ygap * 0.888)]);
  });
}

export function puzzleDemo(k, a, b) {
  for (const [i, p] of [a,b].entries()) {
    k.solid(p, outline(0), 0.14, k.wood(i ? jade : 0xe49b37), 0,0,0.075,0.024).scale.setScalar(0.798);
    k.star(p,0,0,0.171,0.235,milk);
  }
}
