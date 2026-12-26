import { C, group, jade, milk } from './wood.mjs';
import { picture } from './voice-pictures.mjs';
import { text3D as lettering } from '../outdoor/labels.mjs';
import { polygon } from '../room/craft.mjs';
import { actions, prompt, word } from '../games/voz.mjs';

// Origin lies on the face of the piece, so projected targets stay aligned.
function tile(k, g, x, y, w, h, color, edge = C.oak, active = false) {
  const p = group(g, x, y, 0.31);
  k.contact(p, 0, -0.08, -0.266, w * 1.46, h * 1.54, 0.82);
  k.slab(p, w, h, 0.225, edge, 0, -0.021, -0.16, 0.108);
  const rim = active ? 0.148 : 0.055;
  k.slab(p, w - rim, h - rim, 0.189, color, 0, 0, -0.095, 0.093);
  return p;
}

function speechBubble(k, plaque, x, y, size) {
  const p = group(plaque, x, y, 0.048);
  p.scale.setScalar(size);
  k.slab(p, 0.73, 0.51, 0.16, jade, 0, 0, 0, 0.078);
  k.solid(p, polygon([[-0.223,-0.15], [-0.237,-0.35], [0.037,-0.15]]), 0.067, jade, 0, 0, 0, 0.01);
  for (const x of [-0.18, 0, 0.18]) k.disk(p, x, 0, 0.085, 0.047, milk, 0.036);
}

function toolIcon(k, p, key, muted, color) {
  if (key === 'mute') {
    k.solid(p, polygon([
      [-0.22, -0.075], [-0.13, -0.075], [-0.01, -0.18], [-0.01, 0.18], [-0.13, 0.075], [-0.22, 0.075],
    ]), 0.046, color, 0, 0, 0, 0.012);
    if (muted) {
      for (const d of [-1,1]) k.bar(p, [0.067, d * 0.083, 0], [0.22, -d * 0.083, 0], 0.025, color);
    } else {
      k.line(p, [[0.065,-0.09],[0.106,0],[0.065,0.09]], color, 0.023, 0);
      k.line(p, [[0.144,-0.165],[0.215,0],[0.144,0.165]], color, 0.023, 0);
    }
  } else if (key === 'repeat') {
    k.line(p, [[-0.172,0.043],[-0.065,0.16],[0.092,0.153],[0.18,0],[0.085,-0.157],[-0.07,-0.16],[-0.15,-0.096]], color, 0.029, 0);
    k.solid(p, polygon([[-0.22,0.148],[-0.22,0.01],[-0.074,0.033]]), 0.055, color, 0, 0, 0, 0.015);
  } else {
    for (const d of [-1, 1]) k.bar(p, [-0.14, d * 0.14, 0], [0.14, -d * 0.14, 0], 0.036, color);
  }
}

export function voiceBoard({ k, g, s, hit, w, h, small }) {
  k.mat(g, w, h, 0x78a99c);
  const width = w - 0.73;
  const top = h / 2 - 0.36;
  const header = small ? 1.04 : 0.91;
  const footer = small ? 1.02 : 0.84;
  const banner = tile(k, g, 0, top - header / 2, width, header, C.ivory);
  speechBubble(k, banner, -width / 2 + (small ? 0.51 : 0.62), 0.02, small ? 0.87 : 0.99);
  const title = s.phrase || prompt;
  lettering(k, banner, title, 0.39, s.notice ? 0.126 : 0, 0.016, width - 1.36,
    s.notice ? 0.47 : small ? 0.51 : 0.625);
  if (s.notice) lettering(k, banner, s.notice, 0.39, -0.205, 0.016, width - 1.35, 0.256, '#733719');

  const single = s.level === 1;
  const cols = small ? (single ? 1 : 2) : 3;
  const rows = s.keys.length / cols;
  const gap = small ? 0.145 : 0.192;
  const cw = (width - (cols - 1) * gap) / cols;
  const ch = (2 * top - header - footer - (rows + 1) * gap) / rows;
  const tones = {
    agua: 0xd8f2fb, ajuda: 0xffe5bc, pausa: 0xede0f8,
    sim: 0xe1f1cb, nao: 0xffddca, mais: 0xd9ebf7,
  };
  s.keys.forEach((key, i) => {
    const active = s.selected === key;
    const x = (i % cols - (cols - 1) / 2) * (cw + gap);
    const y = top - header - gap - ch / 2 - Math.floor(i / cols) * (ch + gap);
    const card = tile(k, g, x, y, cw, ch, active ? 0xffed9c : (tones[key] || C.ivory),
      active ? 0x105f54 : C.wood, active);
    const large = single && !small;
    const size = large ? 1.72 : small ? 1.025 : 0.922;
    const iconX = large ? 0 : -cw / 2 + (small && single ? 1.04 : 0.671);
    const iconY = large ? 0.28 : 0;
    k.contact(card, iconX, iconY - size * 0.076, 0.006, size * 1.1, size * 1.12, 0.39);
    const pic = picture(k, card, key);
    pic.position.set(iconX, iconY, 0.014);
    pic.scale.setScalar(size);
    const textX = large ? 0 : single ? 0.59 : 0.5;
    lettering(k, card, word(s, key), textX, large ? -0.864 : 0, 0.012,
      large ? cw - 0.32 : cw - (single ? 2.38 : 1.386), single ? 0.596 : 0.41);
    if (active) {
      const d = large || (small && single) ? 0.211 : 0.16;
      const badge = group(card, cw / 2 - d - 0.099, ch / 2 - d - 0.092, 0.064);
      k.disk(badge, 0, 0, 0, d, 0x136659, 0.111);
      k.check(badge, 0, 0, 0.065, d * 2.22);
    }
    hit(card, key, word(s, key), [cw, ch], active);
  });

  const tw = (width - 2 * gap) / 3;
  actions.forEach((key, i) => {
    const enabled = key === 'mute' || (!!s.phrase && (key !== 'repeat' || s.voice));
    const dark = key === 'mute' && s.voice;
    const p = tile(k, g, (i - 1) * (tw + gap), -top + footer / 2, tw, footer,
      dark ? 0x216e62 : enabled ? C.ivory : 0xe1d7bd, dark ? 0x164e48 : C.oak);
    const icon = group(p, small ? 0 : -tw / 2 + 0.424, small ? 0.182 : 0, 0.06);
    icon.scale.setScalar(small ? 0.865 : 1.12);
    toolIcon(k, icon, key, !s.voice, dark ? milk : enabled ? C.ink : 0x6c6555);
    lettering(k, p, word(s, key), small ? 0 : 0.265, small ? -0.208 : 0, 0.016,
      tw - (small ? 0.176 : 0.906), small ? 0.31 : 0.372, dark ? '#fff9e7' : enabled ? '#193b39' : '#5b5547');
    hit(p, key, word(s, key), [tw, footer], key === 'mute' ? s.voice : undefined, !enabled);
  });
}
