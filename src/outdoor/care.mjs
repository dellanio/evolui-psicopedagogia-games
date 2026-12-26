import { C, group, jade, milk, sea, honey } from '../play/wood.mjs';
import { polygon } from '../room/craft.mjs';
import { text3D } from './labels.mjs';
import { careIcon } from './care-icons.mjs';
import { careChoices, day, nowNext } from './care-state.mjs';
export { createCare, playCare, careChoices } from './care-state.mjs';

const soft = [0xffe6be, 0xcedeeb, 0xf7d7cb, 0xd5e7ca, 0xe6dcf2, 0xf6eabc];
const muted = 0xd7cfb6;
const teal = 0x196960;

// Front-face origins keep the projected touch target on the raised wooden tile.
function tile({ k, g, hit }, x, y, w, h, color, choice) {
  const p = group(g, x, y, 0.299);
  const selected = choice?.selected;
  const inset = selected ? 0.153 : 0.062;
  k.contact(p, 0, -0.084, -0.255, w * 1.42, h * 1.58, 0.76);
  k.slab(p, w, h, 0.223, selected ? teal : C.oak, 0, -0.024, -0.147);
  k.slab(p, w - inset, h - inset, 0.171, selected ? 0xffe599 : color, 0, 0, -0.085);
  if (choice) hit(p, choice.key, choice.label, [w, h], choice.selected, choice.disabled);
  return p;
}

function cells(area, items, columns, top, bottom, draw) {
  const { width, gap } = area;
  const rows = Math.ceil(items.length / columns);
  const w = (width - gap * (columns - 1)) / columns;
  const h = (top - bottom - gap * (rows - 1)) / rows;
  items.forEach((item, i) => draw(item, i,
    (i % columns - (columns - 1) / 2) * (w + gap),
    top - h / 2 - Math.floor(i / columns) * (h + gap), w, h));
}

function words(k, p, text, x, y, w, h, color) {
  text3D(k, p, text, x, y, 0.013, w, h, color);
}

function lines(k, p, text, x, w, h) {
  const title = text.split(' ');
  if (text.length <= Math.floor(w * 5.2) || title.length === 1) {
    words(k, p, text, x, 0, w, Math.min(0.52, h * 0.64));
    return;
  }
  let split = 1, best = Infinity;
  for (let i = 1; i < title.length; i++) {
    const delta = Math.abs(title.slice(0,i).join(' ').length - text.length / 2);
    if (delta < best) { best = delta; split = i; }
  }
  const height = Math.min(0.38, h * 0.395);
  words(k, p, title.slice(0, split).join(' '), x, height * 0.49, w, height);
  words(k, p, title.slice(split).join(' '), x, -height * 0.49, w, height);
}

function heading(a, text, height, symbol = '') {
  const p = tile(a, 0, a.top - height / 2, a.width, height, C.ivory);
  const space = symbol ? 0.9 : 0;
  if (symbol) careIcon(a.k, p, symbol, -a.width / 2 + 0.517, 0, 0.03, height * 0.8);
  lines(a.k, p, text, space / 2, a.width - space - 0.45, height);
  return a.top - height - a.gap;
}

function mark(k, p, w, h, heart = false) {
  const badge = group(p, w / 2 - 0.24, h / 2 - 0.226, 0.083);
  k.disk(badge, 0, 0, 0, 0.153, teal, 0.108);
  if (heart) k.heart(badge, 0, 0, 0.069, 0.255, milk);
  else k.check(badge, 0, 0, 0.067, 0.34);
}

function menuGrid(a, menu, top, bottom) {
  const { k, small, s } = a;
  const cols = small || menu.length === 4 ? 2 : 3;
  cells(a, menu, cols, top, bottom, (opt, i, x, y, w, h) => {
    const card = tile(a, x, y, w, h, opt.disabled ? muted : soft[i], opt);
    const scale = Math.min(1.06, h * 0.835);
    const inset = scale + 0.18;
    careIcon(k, card, opt.key, -w / 2 + inset / 2 + 0.085, 0, 0.016, scale);
    words(k, card, opt.label, inset / 2 - 0.04, 0, w - inset - 0.18, small ? 0.381 : 0.406);
    if (opt.selected) mark(k, card, w, h, s.id === 'sentir');
  });
}

function feelingsBoard(a) {
  const { k, s, prompt, choices, small, top, gap } = a;
  const above = heading(a, prompt, small ? 1 : 0.878);
  const controls = choices.slice(-2), footer = small ? 1.048 : 0.862;
  menuGrid(a, choices.slice(0, -2), above, -top + gap + footer);
  cells(a, controls, 2, -top + footer, -top, (opt, i, x, y, w, h) => {
    const p = tile(a, x, y, w, h, C.ivory, opt);
    const center = small ? 0.37 : 0.8;
    if (!i) careIcon(k, p, 'nao-sei', -w / 2 + center + 0.15, 0, 0.022, h * 0.85);
    else k.arrow(p, -w / 2 + center + 0.15, 0, 0.069, 0.786);
    words(k, p, opt.label, 0.328, 0, w - 1.24, 0.407);
    if (opt.selected) mark(k, p, w, h, true);
  });
}

function dayBoard(a) {
  const { k, s, choices, small, top, gap } = a;
  const [now, next] = nowNext(s);
  const header = small ? 1.266 : 1.098;
  if (now) {
    cells(a, [now, next], 2, top, top - header, (step, i, x, y, w, h) => {
      const p = tile(a, x, y, w, h, i ? C.ivory : teal);
      const tone = i ? '#183b3d' : '#fff5de';
      if (step) careIcon(k, p, step[0], -w / 2 + 0.577, 0, 0.028, 0.915);
      else k.star(p, -w / 2 + 0.577, 0, 0.095, 0.327);
      words(k, p, i ? 'Depois' : 'Agora', 0.443, 0.208, w - 1.269, 0.345, tone);
      words(k, p, step ? step[1] : 'Fim do dia', 0.443, -0.171, w - 1.269, 0.447, tone);
    });
  } else heading(a, 'Fim do dia', header, 'quiet');
  cells(a, choices, small ? 2 : 3, top - header - gap, -top, (opt, i, x, y, w, h) => {
    const [key, name, time] = day[i];
    const p = tile(a, x, y, w, h, now?.[0] === key ? 0xb6e1d1 : C.ivory, opt);
    careIcon(k, p, key, -w / 2 + 0.654, 0, 0.027, 1.033);
    words(k, p, time, 0.425, 0.217, w - 1.596, 0.341, '#345b5a');
    words(k, p, name, 0.495, -0.177, w - 1.333, 0.393);
    if (opt.selected) mark(k, p, w, h);
    else k.ring(p, w / 2 - 0.248, h / 2 - 0.242, 0.067, 0.106, 0.024, sea);
  });
}

function restBoard(a) {
  const { k, g, s, prompt, choices, top, small, gap, loop } = a;
  const above = heading(a, prompt, small ? 0.99 : 0.821);
  if (!s.motif) {
    cells(a, choices, small ? 2 : 4, above, -top, (opt, i, x, y, w, h) => {
      const p = tile(a, x, y, w, h, [0xdcdced, 0xd6f1e9, 0xffe4cf, 0xffe8af][i], opt);
      const size = Math.min(w - 0.471, h - 0.832);
      careIcon(k, p, opt.key, 0, 0.295, 0.024, size);
      words(k, p, opt.label, 0, small ? -0.893 : -1.021, w - 0.31, 0.464);
    });
    return;
  }
  const footer = small ? 1.041 : 0.863;
  const bottom = -top + footer + gap;
  const middle = (above + bottom) / 2;
  const size = (above - bottom) * 0.907;
  const ring = group(g, 0, middle, 0.091);
  k.disk(ring, 0, 0, 0, size * 0.519, k.felt(0xadd1c1), 0.084);
  k.ring(ring, 0, 0, 0.047, size * 0.521, 0.033, k.felt(0xd4e4be));
  const relief = careIcon(k, ring, s.motif, 0, 0, 0.066, size * 0.838);
  if (s.moving && loop) {
    // The first frame matches the stationary sculpture. No clock or target.
    loop(seconds => relief.scale.setScalar(size * (0.838 - 0.139 * Math.sin(seconds * Math.PI / 4))));
  }
  for (const d of [-1, 1]) {
    const branch = group(g, d * (a.width * 0.5 - 0.49), middle - size * 0.24, 0.147);
    branch.scale.setScalar(small ? 0.7 : 1.52);
    k.line(branch, [[0,-0.25],[-d*0.17,0.24],[-d*0.1,0.844]], 0x356658, 0.031, 0.041);
    for (let i = 0; i < 4; i++) k.leaf(branch, -d*0.113, i*0.213, 0.058,
      i % 2 ? d : -d, i % 2 ? 0x669753 : 0xb2c989, 1.14);
    k.star(branch, -d*0.112, 1.077, 0.067, 0.155, honey);
  }
  cells(a, choices, choices.length, -top + footer, -top, (opt, i, x, y, w, h) => {
    const p = tile(a, x, y, w, h, i ? teal : C.ivory, opt);
    if (!i) k.arrow(p, small ? -0.915 : -1.254, 0, 0.088, 0.724).rotation.z = Math.PI;
    else if (s.moving) k.slab(p, 0.321, 0.321, 0.106, milk, small ? -0.981 : -1.27, 0, 0.065);
    else k.arrow(p, small ? -0.981 : -1.27, 0, 0.088, 0.642, milk);
    words(k, p, opt.label, 0.246, 0, Math.min(2.03, w - 0.882), 0.425, i ? '#fff3dd' : '#183b3d');
  });
}

function controlIcon(k, p, key, voice, color) {
  if (key === 'groups') {
    for (const x of [-0.101,0.101]) for (const y of [-0.09,0.09]) k.slab(p, 0.151, 0.141, 0.076, color, x, y);
  } else if (key === 'undo') {
    k.arrow(p, 0, 0, 0.014, 0.656, color).rotation.z = Math.PI;
  } else if (key === 'clear') {
    for (const d of [-1,1]) k.bar(p, [-0.131,d*0.131,0], [0.131,-d*0.131,0], 0.035, color);
  } else if (key === 'speak') {
    k.slab(p, 0.463, 0.274, 0.123, color);
    k.slab(p, 0.117, 0.117, 0.08, color, -0.111, -0.118).rotation.z = Math.PI / 4;
    for (const x of [-0.123,0,0.123]) k.disk(p, x, 0, 0.069, 0.033, teal, 0.026);
  } else {
    k.solid(p, polygon([[-0.207,-0.063],[-0.111,-0.063],[0,-0.171],[0,0.171],[-0.111,0.063],[-0.207,0.063]]),
      0.038, color, 0, 0, 0, 0.011);
    if (voice) k.line(p, [[0.077,-0.133],[0.153,0],[0.077,0.133]], color, 0.028, 0);
    else for (const d of [-1,1]) k.bar(p, [0.071,d*0.073,0], [0.218,-d*0.073,0], 0.023, color);
  }
}

function communicationBoard(a) {
  const { k, s, prompt, choices, small, top, width, gap } = a;
  const header = small ? 1.188 : 0.989;
  const footer = small ? 1.011 : 0.882;
  const banner = tile(a, 0, top - header / 2, width, header, C.ivory);
  const pictureWidth = small ? 0.49 : 0.65;
  const strip = s.tokens.length * pictureWidth;
  s.tokens.forEach((key, i) => careIcon(k, banner, key,
    -width / 2 + 0.182 + pictureWidth * (i + 0.5), 0, 0.021, pictureWidth * 0.953));
  const wordsPanel = group(banner, strip / 2, s.notice ? 0.134 : 0, 0);
  lines(k, wordsPanel, prompt, 0, width - strip - 0.521, header - (s.notice ? 0.346 : 0));
  if (s.notice) words(k, banner, s.notice, strip / 2, -header * 0.283, width - strip - 0.52, 0.271, '#80351d');
  menuGrid(a, choices.slice(0,-5), top - header - gap, -top + footer + gap);
  cells(a, choices.slice(-5), 5, -top + footer, -top, (opt, i, x, y, w, h) => {
    const primary = !opt.disabled && opt.key === 'speak';
    const p = tile(a, x, y, w, h, opt.disabled ? muted : primary ? teal : C.ivory, opt);
    const icon = group(p, 0, small ? 0.169 : 0.144, 0.081);
    icon.scale.setScalar(small ? 1.009 : 0.916);
    controlIcon(k, icon, opt.key, s.voice, primary ? milk : opt.disabled ? 0x6c6555 : teal);
    const label = opt.key === 'mute' && small ? 'Voz' : opt.label;
    words(k, p, label, 0, small ? -0.219 : -0.191, w - 0.172, small ? 0.303 : 0.314,
      primary ? '#fff8df' : opt.disabled ? '#5c5346' : '#183b3d');
  });
}

export function careBoard(options) {
  const { k, g, w, h, s, small } = options;
  const tint = { calma: 0x669d90, sentir: 0x9790ae, dia: 0x79a4ac, frases: 0x7fa99a };
  k.mat(g, w, h, tint[s.id]);
  const area = { ...options, ...careChoices(s), width: w - 0.702, top: h / 2 - 0.352, gap: small ? 0.134 : 0.165 };
  ({ calma: restBoard, sentir: feelingsBoard, dia: dayBoard, frases: communicationBoard }[s.id])(area);
}
