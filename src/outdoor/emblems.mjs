import { atlas } from '../atlas/catalog.mjs';
import { text3D } from './labels.mjs';
import { MeshBasicMaterial, SphereGeometry } from 'three';
import { C, TAU, group, ink, jade, milk, honey, red } from '../play/wood.mjs';
import { polygon } from '../room/craft.mjs';
import { picture } from '../play/voice-pictures.mjs';

// Miniature reliefs share a small sphere mesh, wood and felt with the shelf.
// All offsets refer to the face of a card, regardless of where it is placed.
const beads = new WeakMap();
const sky = 0x328ab4, coral = 0xd84b3e, plum = 0x865591, meadow = 0x559452;
function bead(k, p, x, y, z, rx, ry, rz, color) {
  if (!beads.has(k)) beads.set(k, new SphereGeometry(1, 14, 9));
  const o = k.mesh(p, beads.get(k), color, x, y, z);
  o.scale.set(rx, ry, rz);
  return o;
}
function disc(k, p, x, y, z, r, color, depth = 0.054) {
  return k.disk(p, x, y, z, r, color, depth, 24);
}
function block(k, p, x, y, z, w, h, color, d = 0.123) {
  return k.slab(p, w, h, d, color, x, y, z, 0.052);
}
function cut(k, p, path, x, y, z, color, depth = 0.094, bevel = 0.018) {
  return k.solid(p, polygon(path), depth, k.wood(color), x, y, z, bevel);
}
function inset(k, p, key, x, y, size, z = 0.016) {
  const fig = picture(k, p, key);
  fig.position.set(x, y, z);
  fig.scale.setScalar(size);
  return fig;
}
function petalWheel(k, parent, x, y, r, color, center = honey) {
  const p = group(parent, x, y, 0.085);
  for (let i = 0; i < 7; i++) {
    const angle = TAU * i / 7;
    bead(k, p, -r * 0.58 * Math.sin(angle), r * 0.58 * Math.cos(angle),
      0, r * 0.31, r * 0.425, 0.077, k.felt(color)).rotation.z = angle;
  }
  bead(k, p, 0, 0, 0.065, r * 0.42, r * 0.42, 0.083, k.felt(center));
  return p;
}
function eyes(k, p, x, y, z, d = 0.141) {
  for (const side of [-1, 1]) {
    bead(k, p, x + d * side, y, z, 0.04, 0.049, 0.029, ink);
    disc(k, p, x + d * side - 0.008, y + 0.015, z + 0.024, 0.013, milk, 0.016);
  }
}

function cups(k, g) {
  for (const side of [-1, 1]) {
    const p = group(g, side * 0.599, side < 0 ? -0.082 : 0.194, 0.085);
    if (side > 0) p.rotation.z = -0.185;
    const paint = side < 0 ? sky : jade;
    const size = side < 0 ? 1 : 0.77;
    p.scale.setScalar(size);
    cut(k, p, [[-0.45,-0.33],[0.45,-0.33],[0.325,0.343],[-0.325,0.343]], 0, 0, 0.029, paint, 0.158, 0.026);
    block(k, p, 0, -0.319, 0.068, 1.037, 0.157, paint, 0.202);
    block(k, p, 0, 0.296, 0.084, 0.691, 0.092, milk);
    if (side < 0) k.star(p, 0, 0, 0.162, 0.203, milk);
    else disc(k, p, 0, 0, 0.177, 0.168, milk);
  }
  bead(k, g, 0.432, -0.255, 0.203, 0.264, 0.264, 0.181, coral);
  bead(k, g, 0.357, -0.136, 0.347, 0.072, 0.042, 0.021, 0xffc89c).rotation.z = 0.39;
}

function cards(k, g, matching) {
  for (const side of [-1, 1]) {
    const p = group(g, side * 0.478, 0, 0.088);
    p.rotation.z = -side * 0.118;
    block(k, p, 0, 0, 0, 0.862, 0.948, side < 0 ? jade : sky, 0.154);
    block(k, p, 0, 0, 0.068, 0.766, 0.828, milk, 0.092);
    const rabbit = !matching && side > 0;
    const fur = rabbit ? 0xc58878 : 0xda682e;
    const face = group(p, 0, -0.056, 0.193);
    for (const d of [-1, 1]) {
      if (rabbit) {
        bead(k, face, 0.139*d, 0.215, -0.023, 0.087, 0.214, 0.048, fur).rotation.z = -0.24*d;
        bead(k, face, 0.139*d, 0.215, 0.014, 0.042, 0.146, 0.038, 0xffc5ab).rotation.z = -0.24*d;
      } else {
        cut(k, face, [[-0.12,0],[0.12,0],[0,0.221]], 0.175*d, 0.105, 0, fur, 0.079).rotation.z = -0.28*d;
      }
    }
    bead(k, face, 0, 0, 0.024, 0.306, 0.251, 0.1, k.felt(fur));
    for (const d of [-1, 1])
      bead(k, face, 0.108*d, -0.101, 0.105, 0.144, 0.101, 0.052, milk);
    eyes(k, face, 0, 0.035, 0.133, 0.115);
    bead(k, face, 0, -0.083, 0.167, 0.051, 0.036, 0.032, ink);
  }
}

function music(k, g) {
  petalWheel(k, g, -0.677, 0.067, 0.416, coral);
  petalWheel(k, g, -0.116, -0.217, 0.294, plum, milk);
  const p = group(g, 0.654, 0.005, 0.094);
  p.rotation.z = -0.09;
  for (const d of [-1,1]) {
    const q = group(p, d * 0.275, d * 0.095, 0.008);
    block(k, q, 0, 0.026, 0, 0.097, 0.608, jade);
    bead(k, q, -0.116, -0.265, 0, 0.172, 0.127, 0.09, jade).rotation.z = 0.395;
  }
  block(k, p, 0, 0.276, 0.014, 0.667, 0.149, jade).rotation.z = 0.327;
}

function puzzle(k, g) {
  // Complementary profiles, with the left tile almost snapped into position.
  const edge = [[0.384,0.418],[0.384,0.086],[0.472,0.116],[0.538,0.098],[0.584,0.047],
    [0.584,-0.047],[0.538,-0.098],[0.472,-0.116],[0.384,-0.086],[0.384,-0.418]];
  const left = group(g, -0.492, 0.016, 0.125);
  left.rotation.z = 0.128;
  const right = group(g, 0.514, -0.024, 0.125);
  right.rotation.z = -0.064;
  cut(k, left, [[-0.384,0.418], ...edge, [-0.384,-0.418]],0,0,0,sky,0.151,0.034);
  cut(k, right, [[0.384,0.418], ...edge.map(([x,y]) => [x-0.768,y]),[0.384,-0.418]],0,0,0,jade,0.151,0.034);
  disc(k, left, -0.121, 0.125, 0.134, 0.151, honey);
  for (const x of [-0.167,0.102])
    bead(k, left, x, -0.231, 0.13, 0.203, 0.153, 0.061, x < 0 ? meadow : 0x92bd55);
  block(k, right, 0.068, -0.116, 0.136, 0.419, 0.382, milk, 0.09);
  cut(k, right, [[-0.26,0],[0,0.247],[0.26,0]], 0.068,0.068,0.18,red);
  block(k, right, 0.068,-0.19,0.197,0.139,0.232, C.walnut, 0.066);
}
function logic(k, g) {
  for (const x of [-0.821,0.222]) k.star(g, x, -0.018, 0.131, 0.274, honey);
  block(k, g, -0.294, -0.009, 0.11, 0.393, 0.385, coral, 0.179);
  const p = group(g, 0.843, 0, 0.079);
  block(k, p, 0, 0, 0, 0.644, 0.851, jade);
  k.line(p, [[-0.147,0.146],[-0.101,0.246],[0.027,0.268],[0.146,0.167],[0.131,0.063],
    [0.021,-0.028],[0,-0.114]], milk, 0.049, 0.087);
  disc(k, p, 0,-0.248,0.09,0.061,milk);
}

function calendar(k, g, clock) {
  const sun = group(g, -0.576, 0.015, 0.048);
  for (let i = 0; i < 8; i++) {
    const p = group(sun);
    p.rotation.z = TAU * i / 8;
    block(k, p, 0, 0.406, 0.048, 0.061, 0.124, honey, 0.061);
  }
  disc(k, sun, 0, 0, 0.116, 0.307, honey, 0.14);
  eyes(k, sun, 0, 0.044, 0.19, 0.11);
  k.line(sun, [[-0.092,-0.065],[0,-0.124],[0.092,-0.065]], ink, 0.016, 0.187);
  const p = group(g, 0.513, -0.024, 0.046);
  if (clock) {
    disc(k, p, 0, 0, 0.078, 0.459, sky, 0.13);
    disc(k, p, 0, 0, 0.16, 0.385, milk);
    for (const [x,y] of [[-0.162,0.072],[0.174,0.234]]) k.bar(p,[0,0,0.206],[x,y,0.206],0.037,jade);
    disc(k, p, 0,0,0.239,0.057,honey);
    return;
  }
  block(k,p,0,0,0.069,1.046,0.857,jade);
  block(k,p,0,-0.086,0.122,0.925,0.572,milk,0.087);
  block(k,p,0,0.302,0.128,1.044,0.232,coral);
  for (const x of [-0.32,0.32]) block(k,p,x,0.398,0.185,0.102,0.245,C.walnut,0.106);
  for (const x of [-0.284,0,0.284]) {
    for (const y of [0.045, -0.206]) {
      if (x === 0 && y < 0) k.check(p,0,y,0.202,0.417,jade);
      else block(k,p,x,y,0.18,0.166,0.151,0x84b6bd,0.072);
    }
  }
}

function moods(k, g) {
  for (const side of [-1,1]) {
    const p = group(g, 0.489*side, 0.044 * -side, 0.156);
    bead(k, p, 0,0,0,0.452,0.434,0.155,k.felt(side < 0 ? 0xffbb31 : 0x75b4cc));
    eyes(k, p, 0, 0.081, 0.154, 0.159);
    for (const d of [-1,1])
      bead(k, p, d * 0.263,-0.025,0.136,0.072,0.038,0.021,C.rose);
    k.line(p, [[-0.129,-0.127-0.042*side],[0,-0.123+0.056*side],[0.129,-0.127-0.042*side]],ink,0.023,0.153);
    if (side > 0) bead(k, p, 0.166,-0.036,0.194,0.037,0.072,0.023,0x246e9d);
  }
}

function balloon(k, parent, x, y, size, col, tail) {
  const p = group(parent, x, y, 0.097);
  p.scale.setScalar(size);
  block(k, p, 0,0,0,0.978,0.699,col,0.168);
  cut(k, p, [[-0.134,-0.26],[0.134,-0.26],[0.119 * tail,-0.479]],0.183*tail,0,0,col,0.075);
  return p;
}
function voice(k, g) {
  const p = balloon(k,g,0.532,0.094,1.06,jade,-1);
  for (const x of [-0.249,0,0.249]) disc(k,p,x,0,0.109,0.079,milk);
  const head = group(g,-0.523,-0.008,0.169);
  bead(k,head,0,-0.058,0,0.445,0.401,0.16,k.felt(0x2e9ba6));
  for (const side of [-1,1]) {
    bead(k,head,0.068*side,0.331,0,0.062,0.15,0.054,jade).rotation.z = -side*0.49;
    bead(k,head,0.156*side,-0.069,0.128,0.196,0.189,0.093,milk);
  }
  eyes(k,head,0,-0.027,0.231,0.166);
  bead(k,head,0,-0.147,0.213,0.106,0.077,0.068,honey);
}

function bridge(k, g) {
  for (let i = 0; i < 7; i++) {
    const corner = (radius, j) => [radius * Math.cos(j * Math.PI / 7),radius * Math.sin(j * Math.PI / 7)];
    cut(k, g, [corner(0.785,i),corner(0.785,i+0.895),corner(0.456,i+0.895),corner(0.456,i)],
      0,-0.366,0.151,[sky,jade,honey,coral,honey,jade,sky][i],0.195,0.015);
  }
  for (const x of [-0.974,0.974]) {
    block(k,g,x,-0.153,0.101,0.374,0.584,0xe8aa44,0.195);
    cut(k,g,[[-0.207,0],[0.207,0],[0,0.297]],x,0.161,0.146,coral,0.184);
  }
  k.line(g,[[-0.752,-0.426],[-0.403,-0.401],[0,-0.456],[0.403,-0.409],[0.752,-0.44]],sky,0.028,0.188);
}

function train(k, g) {
  block(k,g,-0.548,-0.051,0.107,0.914,0.451,jade,0.199);
  block(k,g,-0.283,0.108,0.124,0.473,0.649,0x20616a,0.189);
  block(k,g,-0.283,0.216,0.211,0.262,0.209,0xc9eded,0.092);
  block(k,g,-0.283,0.435,0.193,0.572,0.119,red);
  block(k,g,-0.832,0.236,0.115,0.167,0.237,jade);
  block(k,g,-0.832,0.355,0.147,0.268,0.101,honey);
  block(k,g,0.007,-0.219,0.216,2.195,0.151,C.walnut,0.152);
  for (const x of [-0.81,-0.306,0.303,0.824]) {
    disc(k,g,x,-0.334,0.256,0.177,C.oak,0.098);
    disc(k,g,x,-0.334,0.302,0.073,C.birch);
  }
  cut(k,g,[[-0.241,0],[0.241,0],[0,0.459]],0.29,-0.12,0.164,honey,0.163);
  block(k,g,0.823,0.094,0.17,0.463,0.452,coral,0.208);
}
function turtle(k,g) {
  const p = group(g,-0.372,-0.042,0.138);
  for(const side of [-1,1]) {
    bead(k,p,side*0.31,-0.245,0,0.142,0.129,0.101,meadow);
    bead(k,p,side*0.318,0.019,0.022,0.218,0.287,0.12,jade);
  }
  bead(k,p,0,0.064,0.106,0.414,0.363,0.167,0x297457);
  block(k,p,0,-0.151,0.236,1.128,0.134,0x7caa5a);
  k.star(p,0,0.101,0.269,0.152,0xf8d45d);
  bead(k,p,-0.565,0.012,0.122,0.264,0.245,0.126,0xa4be53);
  disc(k,p,-0.661,0.077,0.242,0.043,ink);
  k.line(p,[[-0.787,-0.074],[-0.719,-0.096],[-0.656,-0.074]],ink,0.017,0.22);
  for (const [x,y] of [[0.342,-0.278],[0.585,-0.176],[0.614,0.08],[0.771,0.277],[1.015,0.349]])
    disc(k,g,x,y,0.093,0.074,x>1?coral:jade);
}
function globe(k, g) {
  const p = group(g, -0.194, -0.003, 0.146);
  bead(k,p,0,0,0,0.487,0.487,0.142,sky);
  for (const s of [-1,1]) {
    k.line(p, [[0,0.454],[s*0.17,0.302],[s*0.224,0],[s*0.17,-0.302],[0,-0.454]],milk,0.021,0.162);
    k.line(p, [[-0.394,s*0.246],[0,s*0.187],[0.394,s*0.246]],milk,0.017,0.16);
  }
  k.bar(p,[-0.462,0,0.164],[0.462,0,0.164],0.019,milk);
  k.arrow(g,0.512,0.104,0.364,1.418,honey).rotation.z=0.732;
}

export function emblem(k, parent, id) {
  const g = group(parent);
  switch (id) {
    case 'bolinha': cups(k,g); break;
    case 'memoria': cards(k,g,true); break;
    case 'pares': cards(k,g,false); break;
    case 'sombra': {
      inset(k,g,'maca',-0.523,0,1.081);
      const silhouette = inset(k,g,'maca',0.523,0,1.081);
      const shade = new MeshBasicMaterial({ color: 0x203e4c });
      silhouette.traverse(o => { if (o.isMesh) o.material = shade; });
      break;
    }
    case 'sequencia': music(k,g); break;
    case 'montagem': puzzle(k,g); break;
    case 'logica': logic(k,g); break;
    case 'dia': calendar(k,g,false); break;
    case 'rotina': calendar(k,g,true); break;
    case 'sentir': moods(k,g); break;
    case 'calma': {
      petalWheel(k,g,-0.364,0,0.509,0xe8696a);
      for (const [x,y,r] of [[0.462,-0.143,0.306],[0.312,0.295,0.162],[0.816,0.205,0.107]]) {
        disc(k,g,x,y,0.075,r,sky,0.108);
        bead(k,g,x,y,0.117,r*0.867,r*0.867,0.065,0x88ddeb);
        bead(k,g,x-r*0.291,y+r*0.413,0.171,r*0.241,r*0.123,0.026,0xfff9ea).rotation.z=0.61;
      }
      break;
    }
    case 'frases':
      inset(k,balloon(k,g,-0.527,0.077,1.022,C.birch,-1),'agua',0,0,0.664,0.103);
      inset(k,balloon(k,g,0.527,0.077,1.022,milk,1),'maca',0,0,0.677,0.103);
      break;
    case 'construcao': bridge(k,g); break;
    case 'jardim':
      for(const [x,y,col] of [[-0.653,-0.054,coral],[0,0.189,honey],[0.653,-0.054,plum]]) {
        block(k,g,x,(y-0.424)/2,0.051,0.067,y+0.424,meadow,0.074);
        bead(k,g,x+0.133,-0.357,0.107,0.149,0.06,0.047,meadow).rotation.z=0.437;
        petalWheel(k,g,x,y,0.331,col,milk);
      }
      break;
    case 'estacao': train(k,g); break;
    case 'mercado':
      inset(k,g,'maca',-0.327,0.154,0.708);
      inset(k,g,'banana',0.331,0.167,0.718);
      cut(k,g,[[-0.846,0.092],[-0.683,-0.396],[0.683,-0.396],[0.846,0.092]],0,-0.052,0.288,C.oak);
      block(k,g,0,0.059,0.32,1.881,0.156,0xda8e47);
      block(k,g,0,-0.22,0.325,1.518,0.081,C.birch,0.066);
      break;
    case 'trilhas': turtle(k,g); break;
    case 'voz': voice(k,g); break;
    case 'emocoes':
      for (const d of [-1,1]) {
        const page=group(g,d*0.442,0,0.112);
        page.rotation.z=d*0.108;
        block(k,page,0,0,0,0.879,0.948,red,0.157);
        block(k,page,0,0.008,0.101,0.791,0.841,milk,0.098);
        if (d<0) k.heart(page,0,0,0.209,0.637,coral);
        else k.star(page,0,0,0.209,0.284,honey);
      }
      break;
    default: {
      const item=atlas.find(game=>game.id===id);
      if (!item) { globe(k,g); break; }
      const tint={contar:sky,vila:meadow,oficina:plum,quintal:coral}[item.family];
      disc(k,g,0,0,0.071,0.566,tint,0.14);
      disc(k,g,0,0,0.15,0.492,milk);
      text3D(k,g,item.icon,0,0.02,0.19,1.04,0.92);
      for (const side of [-1,1]) {
        k.star(g,side*0.818,side*0.144,0.093,0.174,honey);
        disc(k,g,side*0.726,-side*0.199,0.094,0.073,tint);
      }
    }
  }
  return g;
}
