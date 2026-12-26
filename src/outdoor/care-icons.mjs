import { C, TAU, group, ink, jade, milk, honey, sea, red } from '../play/wood.mjs';
import { picture } from '../play/voice-pictures.mjs';
import { polygon } from '../room/craft.mjs';
import { feelings } from './care-state.mjs';

function motif(k, g, key) {
  if (key === 'flower') {
    for (let i = 0; i < 8; i++) {
      const stem = group(g);
      stem.rotation.z = TAU * i / 8;
      k.ball(stem, 0, 0.26, 0.091, 0.124, 0.211, 0.085, k.felt(i % 2 ? 0xf7a585 : 0xe97567));
      k.bar(stem, [0, 0.221, 0.177], [0, 0.321, 0.175], 0.009, 0xffcc95);
    }
    k.ball(g, 0, 0, 0.166, 0.214, 0.214, 0.078, k.felt(0xffc653));
    for (let i = 0; i < 10; i++) {
      const a = TAU * i / 10;
      k.ball(g, 0.15 * Math.cos(a), 0.15 * Math.sin(a), 0.217, 0.012, 0.022, 0.01, 0xc26f37).rotation.z = a;
    }
  } else if (key === 'star') {
    k.star(g, 0, -0.025, 0.08, 0.445, 0xf6ab29);
    k.star(g, 0, -0.025, 0.13, 0.37, 0xffd869);
    k.eyes(g, 0, 0.18, 0.1, 0.033);
    k.line(g, [[-0.06, -0.057], [0, -0.098], [0.06, -0.057]], ink, 0.013, 0.194);
  } else if (key === 'bubble') {
    k.ball(g, 0, 0, 0.122, 0.427, 0.427, 0.114, 0x7ad6ed);
    k.ring(g, 0, 0, 0.112, 0.43, 0.029, 0x358998);
    k.ring(g, 0, 0, 0.148, 0.395, 0.022, 0xb9f6fa);
    k.line(g, [[-0.319, 0.075], [-0.24, 0.219], [-0.109, 0.301]], milk, 0.031, 0.226);
    k.ball(g, -0.285, -0.033, 0.229, 0.036, 0.036, 0.024, 0xffffff);
    k.line(g, [[0.11, -0.312], [0.209, -0.249], [0.302, -0.115]], 0xefbdcc, 0.023, 0.227);
  } else {
    k.disk(g, 0, 0, 0.065, 0.448, k.felt(0x435375), 0.117);
    k.disk(g, -0.073, 0.059, 0.138, 0.267, milk, 0.042);
    k.disk(g, 0.04, 0.143, 0.163, 0.241, k.felt(0x435375), 0.029);
    k.star(g, 0.12, 0.13, 0.219, 0.105, honey);
    k.star(g, 0.26, -0.026, 0.2, 0.069, 0xffdc7a);
    for (const [x, y, r] of [[-0.186,-0.199,0.129],[-0.033,-0.171,0.153],[0.107,-0.21,0.099]]) {
      k.ball(g, x, y, 0.219, r, r * 0.82, 0.066, k.felt(0xcde7dd));
    }
  }
}

function emotion(k, g, key) {
  if (!['calmo','cansado'].includes(key)) return k.face(g, key, 0, 0, 0.179, 1.02);
  k.ball(g, 0, 0, 0.126, 0.41, 0.364, 0.151, k.felt(0xf9bb43));
  for (const i of [-1, 1]) {
    k.ball(g, i * 0.235, -0.061, 0.255, 0.055, 0.028, 0.019, 0xf29078);
    const x = i * 0.151;
    k.line(g, [[x - 0.076, 0.064], [x, 0.015], [x + 0.076, 0.064]], ink, 0.02, 0.273);
  }
  if (key === 'calmo') {
    k.line(g, [[-0.086, -0.081], [0, -0.118], [0.086, -0.081]], ink, 0.017, 0.285);
  } else {
    k.ball(g, 0, -0.13, 0.267, 0.063, 0.085, 0.025, ink);
    for (const [x, y, size] of [[0.203,0.222,0.047],[0.337,0.341,0.072]]) {
      const z = group(g, x, y, 0.298);
      for (const sign of [-1,1]) k.bar(z, [-size,sign*size,0], [size,sign*size,0], 0.017, sea);
      k.bar(z, [-size,-size,0], [size,size,0], 0.017, sea);
    }
  }
}

function place(k, g, key) {
  if (key === 'garden') {
    k.slab(g, 0.129, 0.579, 0.115, C.walnut, 0, -0.111, 0.089);
    for (const [x,y,r] of [[-0.19,0.135,0.222],[0.162,0.117,0.245],[0,0.257,0.204]]) {
      k.ball(g, x, y, 0.144, r, r, 0.112, k.felt(y > 0.2 ? 0x79ae65 : 0x548a56));
    }
    k.leaf(g, 0, -0.395, 0.128, 1, jade, 0.953);
    k.leaf(g, 0, -0.395, 0.137, -1, jade, 0.81);
    for (const [x,y] of [[-0.244,0.127],[0.215,0.097],[-0.022,0.32]]) k.disk(g, x, y, 0.254, 0.05, red);
  } else if (key === 'toilet') {
    k.slab(g, 0.28, 0.37, 0.14, 0x4d7e95, -0.25, 0.219, 0.084);
    k.slab(g, 0.225, 0.297, 0.08, 0xf2f6e6, -0.25, 0.221, 0.146);
    k.disk(g, -0.229, 0.281, 0.182, 0.033, C.blue);
    k.slab(g, 0.33, 0.334, 0.156, 0x6998af, -0.128, -0.229, 0.083);
    k.ball(g, 0.022, -0.124, 0.136, 0.383, 0.166, 0.124, 0xd6eef1);
    k.slab(g, 0.825, 0.098, 0.164, 0x297387, 0, 0, 0.18);
  } else {
    const school = key === 'school';
    k.slab(g, 0.709, 0.509, 0.143, school ? 0xffc969 : 0xf3ac73, 0, -0.13, 0.093);
    k.solid(g, polygon([[-0.393,0.094],[0,0.408],[0.393,0.094]]), 0.091,
      k.wood(red), 0, 0, 0.153, 0.027);
    k.slab(g, 0.202, 0.34, 0.127, 0x317876, 0, -0.193, 0.163);
    k.disk(g, 0.047, -0.219, 0.239, 0.021, honey);
    for (const x of [-0.23,0.23]) k.slab(g, 0.14, 0.155, 0.062, 0xd9efff, x, -0.077, 0.18);
    if (school) {
      k.disk(g, 0, 0.195, 0.225, 0.108, milk);
      k.line(g, [[0,0.266],[0,0.195],[0.039,0.17]], ink, 0.015, 0.28);
    } else k.heart(g, 0, 0.212, 0.246, 0.296, milk);
  }
}

function person(k, g, key) {
  const hair = key === 'grandma' ? 0xc5beb2 : 0x583829;
  if (key === 'mother') k.ball(g, 0, 0.122, 0.046, 0.422, 0.347, 0.093, k.felt(hair));
  if (key === 'grandma') k.ball(g, 0, 0.344, 0.118, 0.142, 0.135, 0.089, k.felt(hair));
  k.face(g, key === 'mother' || key === 'friend' ? 'friend' : 'child', 0, -0.05, 0.154, 0.924);
  if (key === 'grandma') {
    for (const d of [-1,1]) {
      k.ball(g, d * 0.132, 0.211, 0.296, 0.207, 0.101, 0.07, k.felt(hair)).rotation.z = -d * 0.398;
      k.ring(g, d * 0.135, -0.01, 0.396, 0.093, 0.016, ink);
    }
    k.bar(g, [-0.044,-0.01,0.396], [0.044,-0.01,0.396], 0.013, ink);
  }
  if (key === 'father') for (const d of [-1,1])
    k.ball(g, d * 0.058, -0.11, 0.354, 0.075, 0.023, 0.016, hair).rotation.z = -d * 0.234;
  if (key === 'mother') k.heart(g, 0.253, 0.215, 0.341, 0.294);
  if (key === 'friend') {
    k.ball(g, 0, 0.225, 0.299, 0.348, 0.161, 0.08, k.felt(sea));
    k.slab(g, 0.639, 0.069, 0.112, 0x216181, 0.077, 0.156, 0.346);
  }
}

function action(k, g, key) {
  switch (key) {
    case 'sun':
      for (let i = 0; i < 8; i++) {
        const p = group(g);
        p.rotation.z = TAU * i / 8;
        k.slab(p, 0.068, 0.124, 0.071, honey, 0, 0.379, 0.051);
      }
      k.disk(g, 0, 0, 0.099, 0.27, honey, 0.142);
      k.eyes(g, 0.062, 0.171, 0.1, 0.031);
      k.line(g, [[-0.085,-0.072],[0,-0.119],[0.085,-0.072]], ink, 0.016, 0.188);
      break;
    case 'teeth': {
      const brush = group(g);
      brush.rotation.z = 0.76;
      k.slab(brush, 0.974, 0.119, 0.125, jade, 0, -0.043, 0.081);
      for (let i = 0; i < 5; i++) k.slab(brush, 0.063, 0.18, 0.065, 0x62b6d4, 0.141 + i * 0.071, 0.103, 0.101);
      k.ball(brush, 0.288, 0.208, 0.09, 0.187, 0.047, 0.042, C.ivory);
      break;
    }
    case 'bath':
      k.line(g, [[-0.378,-0.363],[-0.378,0.246],[-0.3,0.362],[0.083,0.362],[0.143,0.244]], sea, 0.043, 0.096);
      k.ball(g, 0.136, 0.223, 0.121, 0.251, 0.106, 0.076, sea);
      k.slab(g, 0.532, 0.069, 0.122, jade, 0.136, 0.151, 0.15);
      for (let i = 0; i < 6; i++) k.ball(g, -0.038 + (i % 3) * 0.171,
        0.009 - Math.floor(i / 3) * 0.211 - (i % 2) * 0.059, 0.144, 0.049, 0.09, 0.049, 0x339cce);
      break;
    case 'play':
      for (const [x,y,c] of [[-0.21,-0.201,sea],[0.206,-0.201,red],[0,0.214,honey]]) {
        k.slab(g, 0.404, 0.395, 0.204, c, x, y, 0.115);
        k.pin(g, x, y, 0.223, 0.066);
      }
      break;
    case 'read':
      for (const d of [-1,1]) {
        const page = group(g, d * 0.209, 0, 0.087);
        page.rotation.z = d * 0.144;
        k.slab(page, 0.412, 0.618, 0.126, jade);
        k.slab(page, 0.359, 0.534, 0.086, milk, 0, 0.029, 0.082);
        for (const y of [0.113,0,-0.113]) k.slab(page, 0.228, 0.024, 0.042, sea, 0, y, 0.134);
      }
      break;
    case 'draw':
      for (const [i,col] of [red, honey, jade].entries()) {
        const p = group(g, (i - 1) * 0.201, 0, 0.107);
        p.rotation.z = -0.368;
        k.slab(p, 0.152, 0.626, 0.136, col, 0, -0.068);
        k.cylinder(p, 0, 0.313, 0, 0.022, 0.083, 0.143, C.birch, 8);
        k.cylinder(p, 0, 0.408, 0, 0.005, 0.029, 0.065, ink, 8);
      }
      break;
    case 'eat':
      k.disk(g, 0, 0, 0.071, 0.415, sea);
      k.disk(g, 0, 0, 0.119, 0.354, milk);
      picture(k, group(g, 0, 0, 0.165), 'pao').scale.setScalar(0.594);
      break;
    case 'hug':
      for (const d of [-1,1]) k.face(g, d < 0 ? 'child' : 'friend', d * 0.184, 0.094, 0.108, 0.62);
      k.heart(g, 0, -0.172, 0.217, 0.701);
      break;
    default:
      picture(k, g, key);
  }
}

const symbols = { needs: 'ajuda', food: 'maca', actions: 'play', places: 'home', people: 'hug', moods: 'feliz', sleep: 'quiet' };
export function careIcon(k, parent, key, x, y, z, scale) {
  const g = group(parent, x, y, z);
  g.scale.setScalar(scale);
  const symbol = symbols[key] ?? key;
  if (['quiet', 'star', 'bubble', 'flower'].includes(symbol)) motif(k, g, symbol);
  else if (symbol in feelings || symbol === 'nao-sei') emotion(k, g, symbol);
  else if (['home','school','garden','toilet'].includes(symbol)) place(k, g, symbol);
  else if (['mother','father','grandma','friend'].includes(symbol)) person(k, g, symbol);
  else action(k, g, symbol);
  return g;
}
