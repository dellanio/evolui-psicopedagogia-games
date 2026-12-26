import { learningIds, careIds } from '../outdoor/catalog.mjs';
import { learningDemo } from '../outdoor/learn.mjs';
import { careIcon } from '../outdoor/care-icons.mjs';
import { picture } from './voice-pictures.mjs';
import { Group } from 'three';
import { C, group, jade, red, honey, sea, milk, TAU, ink } from './wood.mjs';
import { shape } from './train.mjs';
// This is a physical mini-teaching aid on a different scale from the live pieces.
export function guide(k, s) {
  const root = new Group();
  const { slab, disk, ball, line, ring, hand, face, arrow } = k;
  slab(root, 4.1, 1.48, 0.22, 0xa35c2c, 0, -0.06, -0.15);
  slab(root, 4.12, 1.5, 0.26, C.birch, 0, 0, -0.09);
  slab(root, 3.94, 1.32, 0.17, milk, 0, 0, 0.022);
  arrow(root, 0, 0, 0.18, 0.76, 0xa35c2c);
  const a = group(root, -1.07, 0.04, 0.139),
    b = group(root, 1.07, 0.04, 0.139);
  const L = s.level;
  if (learningIds.has(s.id)) learningDemo(k, s, a, b);
  else for (const [n, p] of [a, b].entries()) {
    const x = n ? 0.0 : -0.41;
    if (s.id === 'estacao') {
      if (!n) shape(k, group(p, 0.4, 0, 0), 'triangle', red, 0.66, true);
      shape(k, group(p, x, 0, 0.06), 'triangle', red, 0.67);
      if (n) k.check(p, 0.36, -0.23, 0.25, 0.78, jade);
    } else if (s.id === 'pares') {
      for (const d of [-1, 1]) {
        const t = group(p, d * (n ? 0.296 : 0.413), 0, 0.05);
        slab(t, 0.585, 0.796, 0.093, n ? 0x97c895 : C.wood);
        if (L === 3) {
          if (d === -1) {
            slab(t, 0.34, 0.21, 0.08, red, 0, -0.04, 0.08);
            ring(t, 0.173, 0.012, 0.073, 0.084, 0.03, red);
          } else {
            ball(t, 0, 0.085, 0.09, 0.08, 0.124, 0.036, sea);
            slab(t, 0.046, 0.217, 0.055, sea, 0, -0.11, 0.092);
          }
        } else if (!n && L === 2) k.star(t, 0, 0, 0.09, 0.145);
        else face(t, 'bear', 0, 0, 0.083, 0.58);
      }
      if (n) k.check(p, 0, -0.241, 0.3, 0.66, jade);
    } else if (s.id === 'jardim') {
      slab(p, 0.063, 0.439, 0.08, jade, 0, -0.165, 0);
      for (let i = 0; i < 6; i++) {
        const t = group(p, 0, 0.113, 0.072);
        t.rotation.z = (i * TAU) / 6;
        ball(t, 0, n ? 0.204 : 0.075, 0, 0.118, n ? 0.183 : 0.144, 0.058, red);
      }
      if (n) disk(p, 0, 0.113, 0.155, 0.124, honey);
    } else if (s.id === 'rotina') {
      disk(p, -0.299, 0.11, 0.1, 0.187, honey);
      if (n) {
        arrow(p, 0, -0.11, 0.12, 0.416);
        disk(p, 0.336, 0.081, 0.1, 0.18, sea);
        k.star(p, 0.385, 0.105, 0.161, 0.097, milk);
      } else ring(p, 0.332, 0, 0.1, 0.2, 0.04, C.oak);
    } else if (s.id === 'mercado') {
      slab(p, 0.796, 0.333, 0.157, C.oak, 0.142, -0.226, 0.1);
      ring(p, 0.142, -0.114, 0, 0.267, 0.041, C.walnut);
      ball(p, n ? 0.133 : -0.376, n ? -0.046 : 0.212, 0.15, 0.199, 0.188, 0.148, red);
      k.leaf(p, n ? 0.133 : -0.376, n ? 0.137 : 0.372, 0.15, 1, jade, 0.42);
    } else if (s.id === 'emocoes') {
      if (s.phase === 'care') {
        face(p, 'child', -0.25, 0, 0.011, 0.748);
        k.heart(p, 0.302, 0, 0.16, n ? 0.99 : 0.62);
      } else {
        face(p, 'feliz', -0.271, 0, 0.052, 0.739);
        face(p, 'triste', 0.311, 0, 0.052, 0.69);
      }
      if (n) k.check(p, 0, -0.217, 0.306, 0.68, jade);
    } else if (s.id === 'construcao') {
      slab(p, 1.33, 0.28, 0.1, sea, 0, -0.171, 0.0);
      for (const q of [-0.453, 0.453]) slab(p, 0.38, 0.317, 0.115, C.oak, q, 0.032, 0.07);
      slab(p, 0.435, 0.31, 0.14, red, 0, n ? 0.032 : 0.34, 0.078);
    } else if (careIds.has(s.id)) {
      const motif = { calma: 'flower', sentir: 'feliz', frases: 'play', dia: 'sun' }[s.id];
      careIcon(k, p, motif, n ? -0.2 : 0, 0, 0.04, n && s.id === 'calma' ? 1.08 : 0.8);
      if (n && s.id !== 'calma') k.check(p, 0.34, -0.138, 0.18, 0.78, jade);
    } else if (s.id === 'voz') {
      if (!n) picture(k, p, 'agua').scale.setScalar(1.04);
      else {
        slab(p, 1.25, 0.78, 0.19, jade);
        slab(p, 0.23, 0.22, 0.14, jade, -0.28, -0.357).rotation.z = Math.PI / 4;
        for (const x of [-0.32, 0, 0.32]) disk(p, x, 0, 0.101, 0.083, milk);
      }
    } else {
      for (const x of [-0.439, 0, 0.439]) disk(p, x, x * 0.42, 0.08, 0.156, n ? jade : honey);
      ball(p, n ? 0.433 : -0.439, n ? 0.18 : -0.175, 0.214, 0.188, 0.158, 0.101, 0x609544);
    }
  }
  const finger = hand(root, -1.16, -0.41, 0.441, 0.864);
  function show(t) {
    const along = Math.max(0, Math.min(1, (t - 0.21) * 2.7));
    const tap =
      Math.sin(Math.PI * Math.min(1, t * 4)) + Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 0.61) * 4)));
    finger.position.y = -0.446 + 0.106 * tap;
    finger.position.x = -1.327 + along * 0.665;
    finger.rotation.z = 0.264 - 0.17 * along;
    b.scale.setScalar(0.936 + 0.064 * Math.max(0, (t - 0.68) / 0.32));
    a.scale.setScalar(1 - 0.049 * tap);
  }
  return { root, show };
}
export function flowerGate(k, parent) {
  const g = group(parent),
    petals = [],
    dust = [];
  const colors = [0xeba947, 0xe38f69, 0x7aaf9b, 0xe38b4d, 0xffdf89, 0x71aca5, 0xeaa37f, 0x9eae62];
  for (let i = 0; i < 8; i++) {
    const stem = group(g);
    stem.rotation.z = (i * TAU) / 8;
    const p = group(stem);
    k.ball(p, 0, 0, 0, 0.21, 0.52, 0.028, colors[i]);
    k.ball(p, 0, -0.036, 0.028, 0.067, 0.29, 0.013, 0xffdf94);
    petals.push(p);
    for (let j = 0; j < 3; j++) {
      const z = group(g);
      z.rotation.z = ((i + j / 3) * TAU) / 8;
      const dot = k.star(z, 0, 0, 0, 0.028 + j * 0.008, 0xffed9c);
      dot.material.emissive.setHex(0x774206);
      dust.push(dot);
    }
  }
  return (t) => {
    const alpha = Math.sin(Math.PI * t);
    g.visible = alpha > 0.015;
    if (!g.visible) return;
    g.rotation.z = -0.22 + t * 0.48;
    for (const p of petals) {
      p.position.y = 1.64 - 0.89 * alpha;
      p.scale.setScalar(alpha * 0.735);
    }
    dust.forEach((p, i) => {
      p.position.y = 0.39 + (i % 4) * 0.131 + 0.31 * t;
      p.scale.setScalar((0.019 + (i % 3) * 0.011) * alpha);
    });
  };
}
