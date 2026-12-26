import { Shape } from 'three';
import { C, TAU, group, polygon, canvasMap } from './craft.mjs';
import { plaque, tile } from './art.mjs';

function platform(g, k, s, w = 2.23) {
  const { box, wood, print, shadow } = k;
  shadow(g, 0, 0.009, 0, w * 1.62, 2.43, 0.87);
  shadow(g, 0, 0.012, 0, w * 1.29, 1.78, 0.94);
  box(g, w - 0.21, 0.105, 1.12, wood(C.walnut), 0, 0.098, 0, 0.044);
  box(g, w - 0.08, 0.558, 1.22, wood(0xe2a66d), 0, 0.367, 0, 0.137);
  box(g, w, 0.145, 1.34, wood(0xf8c892), 0, 0.693, 0, 0.065);
  box(g, 1.87, 0.59, 0.122, wood(0xc28b58), 0, 0.37, 0.641, 0.06);
  const label = print(g, 0, 0.373, 0.707, w - 0.1, 0.638, plaque(s));
  label.name = 'placa-' + s.id;
  label.userData.label = true;
  return group(g, 0, 0.77, 0);
}
function card(g, k, id, x, y, z, size) {
  const o = group(g, x, y, z);
  o.rotation.x = -0.085;
  k.box(o, size, size, 0.12, k.wood(C.birch), 0, 0, 0, 0.055);
  k.print(o, 0, 0, 0.065, size * 0.93, size * 0.93, tile(id));
  return o;
}
function fox(g, k) {
  const { ball, curve, felt, solid, shadow } = k;
  const ginger = felt(0xe67b34),
    cream = felt(0xffedcf),
    brown = felt(0x6a301c);
  shadow(g, 0, 0.003, 0, 2.15, 1.27);
  ball(g, 0, 0.69, -0.16, 0.655, 0.712, 0.472, ginger);
  ball(g, 0, 0.625, 0.19, 0.444, 0.556, 0.22, cream);
  for (const s of [-1, 1]) {
    ball(g, s * 0.586, 0.25, -0.015, 0.301, 0.272, 0.32, ginger);
    ball(g, s * 0.63, 0.157, 0.145, 0.216, 0.151, 0.224, brown);
  }
  const h = group(g, 0, 1.312, -0.085);
  h.rotation.z = -0.055;
  for (const s of [-1, 1]) {
    const e = group(h, s * 0.445, 0.23, -0.013);
    e.rotation.z = -s * 0.34;
    solid(
      e,
      polygon([
        [-0.225, 0],
        [0.225, 0],
        [0, 0.456],
      ]),
      0.137,
      ginger,
      0,
      0,
      0,
      0.064,
    );
    solid(
      e,
      polygon([
        [-0.143, 0.046],
        [0.143, 0.046],
        [0, 0.369],
      ]),
      0.021,
      felt(0xffc292),
      0,
      0,
      0.135,
      0.024,
    );
  }
  ball(h, 0, 0, 0, 0.723, 0.591, 0.524, ginger);
  for (const s of [-1, 1]) {
    ball(h, s * 0.284, -0.235, 0.225, 0.391, 0.251, 0.277, cream).rotation.z = s * 0.31;
    const eye = [
      [-0.109, -0.04],
      [-0.06, 0.02],
      [0, 0.043],
      [0.06, 0.02],
      [0.105, -0.04],
    ];
    curve(
      h,
      eye.map(([x, y]) => [s * (0.293 + x), y, 0.516 - 0.18 * x]),
      0.021,
      0x36251c,
      14,
    );
    ball(h, s * 0.442, -0.157, 0.488, 0.076, 0.036, 0.019, felt(0xf19b76));
    curve(
      h,
      [
        [0, -0.26, 0.568],
        [s * 0.052, -0.304, 0.553],
        [s * 0.108, -0.283, 0.535],
      ],
      0.011,
      0x533025,
      14,
    );
    for (let j = 0; j < 7; j++) {
      const t = j * 0.115 + 0.155;
      const pt = (a) => [s * 0.72 * Math.sin(a), 0.576 * Math.cos(a), 0.137];
      k.bar(h, pt(t), pt(t + 0.048), 0.007, 0xf9ad69);
    }
    card(g, k, s < 0 ? 'dog' : 'cat', s * 0.342, 0.321, 0.398, 0.627);
    ball(g, s * 0.53, 0.769, 0.122, 0.158, 0.316, 0.178, ginger).rotation.z = -s * 0.41;
    ball(g, s * 0.464, 0.702, 0.398, 0.139, 0.091, 0.123, brown);
  }
  ball(h, 0, -0.176, 0.431, 0.187, 0.15, 0.136, cream);
  ball(h, 0, -0.18, 0.562, 0.095, 0.064, 0.066, 0x392721);
  ball(h, -0.024, -0.157, 0.62, 0.023, 0.012, 0.011, C.ivory);
}
function train(g, k) {
  const { box, wood, cylinder, ball, solid, shadow } = k;
  const wheels = group(g);
  wheels.name = 'rodas';
  for (const z of [-0.244, 0.244]) {
    box(g, 2.46, 0.053, 0.078, wood(C.walnut), 0, 0.034, z, 0.018);
  }
  for (let i = -5; i <= 5; i++) box(g, 0.09, 0.024, 0.84, wood(C.oak), i * 0.225, 0.018, 0, 0.008);
  shadow(g, 0, 0.074, 0, 2.58, 1.19);
  for (const [x, w] of [
    [-0.63, 1.176],
    [0.624, 1.185],
  ]) {
    box(g, w, 0.177, 0.62, wood(C.wood), x, 0.337, 0, 0.054);
    box(g, w * 0.97, 0.071, 0.586, wood(C.red), x, 0.439, 0, 0.024);
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const a = x + s * 0.353;
        cylinder(wheels, a, 0.267, 0.321 * t, 0.196, 0.196, 0.118, wood(C.walnut)).rotation.x =
          Math.PI / 2;
        cylinder(wheels, a, 0.267, 0.388 * t, 0.158, 0.158, 0.025, wood(C.birch)).rotation.x =
          Math.PI / 2;
        cylinder(wheels, a, 0.267, 0.41 * t, 0.069, 0.069, 0.04, wood(C.oak)).rotation.x = Math.PI / 2;
      }
  }
  const cab = group(g, -0.275, 0.464, 0);
  box(cab, 0.423, 0.285, 0.567, wood(C.teal), 0, 0.133, 0);
  for (const s of [-1, 1]) box(cab, 0.09, 0.519, 0.567, wood(C.teal), s * 0.17, 0.427, 0);
  box(cab, 0.539, 0.129, 0.679, wood(0x225658), 0, 0.713, 0, 0.055);
  cylinder(g, -0.849, 0.718, 0, 0.298, 0.298, 0.67, wood(0x378986)).rotation.z = Math.PI / 2;
  cylinder(g, -1.201, 0.718, 0, 0.261, 0.261, 0.055, wood(0x194f52)).rotation.z = Math.PI / 2;
  cylinder(g, -1.24, 0.718, 0, 0.172, 0.172, 0.069, wood(C.gold)).rotation.z = Math.PI / 2;
  cylinder(g, -0.965, 1.095, 0, 0.139, 0.093, 0.28, wood(C.teal));
  cylinder(g, -0.965, 1.243, 0, 0.151, 0.151, 0.088, wood(C.gold));
  solid(
    g,
    polygon([
      [-0.177, 0],
      [0.177, 0],
      [0, 0.328],
    ]),
    0.383,
    wood(C.gold),
    0.238,
    0.498,
    0,
    0.019,
  );
  box(g, 0.346, 0.36, 0.413, wood(C.red), 0.63, 0.658, 0);
  ball(g, 1.027, 0.673, 0, 0.175, 0.193, 0.189, wood(0x497692));
  for (const s of [-1, 1])
    k.bar(g, [-0.981, 0.273, s * 0.445], [-0.272, 0.273, s * 0.445], 0.024, 0xd39762);
}
function garden(g, k) {
  const { bar, ball, wood, box, cylinder, curve, shadow } = k;
  const frame = wood(0x78a28b);
  for (const z of [-0.46, 0.431]) {
    for (const s of [-1, 1]) {
      box(g, 0.089, 1.26, 0.082, frame, 0.903 * s, 0.636, z);
      bar(g, [0.914 * s, 1.233, z], [0, 1.8, z], 0.058, frame);
    }
  }
  for (const s of [-1, 1]) bar(g, [0.903 * s, 1.227, -0.477], [0.903 * s, 1.227, 0.46], 0.047, frame);
  bar(g, [0, 1.8, -0.477], [0, 1.8, 0.454], 0.058, frame);
  shadow(g, -0.21, 0.003, 0, 2.04, 1.41);
  box(g, 1.02, 0.38, 0.68, wood(0xb47c50), -0.305, 0.204, -0.016, 0.054);
  box(g, 1.09, 0.107, 0.734, wood(C.wood), -0.305, 0.371, -0.016, 0.045);
  box(g, 0.982, 0.05, 0.599, 0x624431, -0.305, 0.414, -0.016);
  for (const [i, x] of [-0.659, -0.329, 0.012].entries()) {
    const y = [0.976, 1.16, 1.036][i],
      c = k.felt([0xdf5940, 0xeaa833, 0xe67e64][i]);
    bar(g, [x, 0.418, 0], [x, y, 0.014], 0.024, C.leaf);
    for (const s of [-1, 1]) {
      ball(
        g,
        x + 0.075 * s,
        0.61,
        0.05 + 0.025 * s,
        0.064,
        0.219,
        0.034,
        k.felt(s > 0 ? 0x658632 : 0x91ae54),
      ).rotation.z = -s * 0.52;
      ball(g, x + 0.066 * s, y, 0.029, 0.095, 0.177, 0.085, c).rotation.z = -s * 0.285;
    }
    ball(g, x, y + 0.014, -0.024, 0.115, 0.183, 0.097, c);
  }
  const can = group(g, 0.408, 0, 0.298);
  cylinder(can, 0, 0.234, 0, 0.212, 0.26, 0.408, wood(C.ivory));
  cylinder(can, 0, 0.439, 0, 0.216, 0.216, 0.044, wood(C.oak));
  cylinder(can, 0, 0.463, 0, 0.17, 0.17, 0.017, 0x836649);
  curve(
    can,
    [
      [0.175, 0.38, 0],
      [0.366, 0.446, 0],
      [0.457, 0.31, 0],
      [0.401, 0.169, 0],
      [0.212, 0.139, 0],
    ],
    0.034,
    C.cream,
  );
  bar(can, [-0.19, 0.19, 0], [-0.462, 0.484, 0.094], 0.052, C.cream);
  cylinder(can, -0.481, 0.503, 0.094, 0.105, 0.048, 0.12, wood(C.cream)).rotation.z = 0.79;
  for (let j = 0; j < 5; j++) {
    const a = (j * TAU) / 5;
    ball(can, 0.074 * Math.cos(a), 0.256 + 0.074 * Math.sin(a), 0.225, 0.044, 0.046, 0.025, C.red);
  }
  ball(can, 0, 0.255, 0.246, 0.044, 0.044, 0.02, C.gold);
}
function grocer(g, k) {
  const { box, wood, ball, bar, cylinder, curve, shadow } = k;
  shadow(g, 0, 0.005, 0, 2.25, 1.2);
  for (const s of [-1, 1]) box(g, 0.085, 1.57, 0.095, wood(C.oak), s * 0.954, 0.775, -0.262);
  box(g, 2.145, 0.105, 0.418, wood(C.oak), 0, 1.638, -0.312);
  for (let i = -4; i <= 4; i++) {
    const c = k.felt(i % 2 === 0 ? 0xe46f58 : 0xffefd2),
      x = i * 0.246;
    box(g, 0.25, 0.088, 1.145, c, x, 1.49, 0.024, 0.017).rotation.x = 0.424;
    cylinder(g, x, 1.235, 0.536, 0.123, 0.123, 0.089, c).rotation.x = Math.PI / 2;
  }
  for (let i = -1; i < 2; i++) {
    const crate = group(g, i * 0.672, 0.003, 0.009);
    box(crate, 0.645, 0.095, 0.895, wood(C.wood), 0, 0.059, 0);
    for (const s of [-1, 1]) {
      box(crate, 0.665, 0.228, 0.047, wood(C.oak), 0, 0.145, s * 0.421, 0.022);
      box(crate, 0.04, 0.253, 0.819, wood(C.birch), s * 0.308, 0.15, 0, 0.019);
    }
    for (let j = 0; j < 5; j++) {
      const x = ((j % 2) - 0.5) * 0.265,
        z = (Math.floor(j / 2) - 0.5) * 0.313;
      if (i) {
        const apple = group(crate, j === 4 ? 0 : x, j === 4 ? 0.508 : 0.312, j === 4 ? -0.01 : z);
        ball(apple, 0, 0, 0, 0.152, 0.15, 0.15, wood(i < 0 ? 0xd73c26 : 0xf28b22));
        bar(apple, [0, 0.132, 0], [0.036, 0.218, 0], 0.014, C.walnut);
        ball(apple, -0.051, 0.161, 0, 0.078, 0.032, 0.031, C.leaf).rotation.z = -0.43;
      } else if (j < 4) {
        const y = 0.32 + (j % 2) * 0.113;
        curve(
          crate,
          [
            [-0.21, y + 0.1, z],
            [-0.135, y, z],
            [0.03, y - 0.042, z],
            [0.21, y + 0.075, z],
          ],
          0.07,
          0xffbd2b,
        );
        bar(crate, [0.19, y + 0.05, z], [0.25, y + 0.146, z], 0.025, C.walnut);
      }
    }
  }
}
function songbird(g, k) {
  const { ball, bar, felt, shadow, solid, wood } = k;
  const turquoise = felt(0x36afbb),
    teal = felt(0x20798d),
    cream = felt(C.ivory),
    honey = felt(0xffb02b);
  shadow(g, -0.446, 0.004, 0, 1.22, 1.06);
  const bird = group(g, -0.45, 0, -0.043, 0.18);
  ball(bird, 0, 0.471, 0, 0.434, 0.458, 0.375, turquoise);
  ball(bird, 0, 0.425, 0.205, 0.336, 0.349, 0.205, cream);
  const head = group(bird, 0, 0.97, 0.039);
  head.rotation.z = -0.085;
  ball(head, 0, 0, 0, 0.497, 0.428, 0.416, turquoise);
  ball(head, -0.087, 0.428, -0.024, 0.074, 0.153, 0.063, teal).rotation.z = 0.66;
  ball(head, 0.034, 0.422, 0, 0.072, 0.132, 0.062, turquoise).rotation.z = -0.32;
  for (const s of [-1, 1]) {
    ball(bird, s * 0.182, 0.082, 0.189, 0.152, 0.082, 0.19, honey).rotation.y = s * 0.16;
    const wing = group(bird, s * 0.397, 0.46, 0.087);
    wing.rotation.z = s * 0.45;
    ball(wing, 0, 0, 0, 0.145, 0.283, 0.214, teal);
    // Small running stitches follow the outer curve of each felt wing.
    const stitch = (t) => [s * 0.115 * Math.cos(t), 0.225 * Math.sin(t), 0.13];
    for (let i = -2; i <= 2; i++) bar(wing, stitch(i * 0.4 - 0.1), stitch(i * 0.4 + 0.1), 0.009, C.cream);

    const cheek = group(head, s * 0.188, -0.056, 0.267, s * 0.28);
    ball(cheek, 0, 0, 0, 0.229, 0.225, 0.144, cream);
    ball(cheek, 0, 0.043, 0.139, 0.055, 0.066, 0.038, 0x30231e);
    ball(cheek, -0.015, 0.066, 0.172, 0.016, 0.016, 0.009, C.ivory);
    ball(cheek, s * 0.082, -0.054, 0.126, 0.06, 0.031, 0.017, felt(C.rose));
  }
  ball(head, 0, -0.131, 0.417, 0.087, 0.058, 0.093, felt(0xe27927));
  ball(head, 0, -0.068, 0.434, 0.12, 0.069, 0.129, honey);

  // A single carved outline keeps the speech bubble and its tail seamless.
  const sign = group(g, 0.547, 1.128, -0.08, 0.13);
  shadow(g, 0.558, 0.003, 0.137, 0.99, 0.798);
  k.cylinder(sign, 0.046, -0.705, 0, 0.053, 0.069, 0.846, wood(C.oak));
  const bubble = new Shape();
  bubble.moveTo(-0.218, -0.304);
  bubble.quadraticCurveTo(-0.241, -0.391, -0.362, -0.458);
  bubble.quadraticCurveTo(-0.183, -0.464, -0.056, -0.304);
  bubble.lineTo(0.205, -0.304);
  bubble.quadraticCurveTo(0.449, -0.304, 0.449, -0.06);
  bubble.lineTo(0.449, 0.06);
  bubble.quadraticCurveTo(0.449, 0.304, 0.205, 0.304);
  bubble.lineTo(-0.205, 0.304);
  bubble.quadraticCurveTo(-0.449, 0.304, -0.449, 0.06);
  bubble.lineTo(-0.449, -0.06);
  bubble.quadraticCurveTo(-0.449, -0.304, -0.218, -0.304);
  solid(sign, bubble, 0.114, wood(C.oak), 0, 0, 0, 0.042);
  solid(sign, bubble, 0.03, C.ivory, 0, 0, 0.096, 0.013);
  for (const i of [-1, 0, 1]) ball(sign, i * 0.226, 0, 0.132, 0.079, 0.079, 0.039, C.teal);
  card(g, k, 'water', 0.313, 0.213, 0.305, 0.421).rotation.y = 0.09;
  card(g, k, 'mercado', 0.783, 0.213, 0.304, 0.421).rotation.y = -0.11;
}
function routine(g, k) {
  const { wood, box, solid, ball, cylinder, bar, ring } = k;
  solid(
    g,
    polygon([
      [-0.923, 0],
      [0.923, 0],
      [0.923, 1.338],
      [0, 2.04],
      [-0.923, 1.338],
    ]),
    0.56,
    wood(0x70abb7),
    0,
    0.062,
    0,
    0.056,
  );
  for (const s of [-1, 1])
    box(g, 1.389, 0.181, 0.896, wood(C.red), s * 0.519, 1.683, 0, 0.073).rotation.z = -s * 0.665;
  cylinder(g, 0, 1.13, 0.376, 0.514, 0.514, 0.13, wood(C.birch), 64).rotation.x = Math.PI / 2;
  ring(g, 0, 1.13, 0.434, 0.51, 0.037, wood(C.oak));
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12;
    box(
      g,
      0.026,
      0.074,
      0.024,
      C.ink,
      0.41 * Math.sin(a),
      1.13 + 0.41 * Math.cos(a),
      0.45,
      0.009,
    ).rotation.z = -a;
  }
  bar(g, [0, 1.13, 0.469], [-0.228, 1.271, 0.469], 0.034, C.ink);
  bar(g, [0, 1.13, 0.47], [0.208, 1.412, 0.47], 0.029, C.teal);
  ball(g, 0, 1.13, 0.501, 0.059, 0.059, 0.039, C.gold);
  ['sun', 'brush', 'bed'].forEach((id, i) => card(g, k, id, (i - 1) * 0.547, 0.315, 0.412, 0.487));
}
function stories(g, k) {
  const { wood, felt, box, ball, cylinder, bar, shadow, print } = k;
  cylinder(g, 0, 0.539, -0.242, 0.402, 0.565, 1.92, wood(0x945332));
  for (const s of [-1, 1]) {
    bar(g, [0, 0.968, -0.222], [s * 0.664, 1.734, -0.253], 0.148, wood(0x955638));
    box(g, 0.138, 1.266, 0.738, wood(C.oak), s * 0.461, 0.728, -0.084);
  }
  for (const y of [0.533, 0.983, 1.409]) box(g, 1.21, 0.095, 0.651, wood(C.wood), 0, y, -0.016);
  for (let i = 0; i < 4; i++)
    box(
      g,
      0.154,
      0.324,
      0.335,
      wood([C.blue, C.gold, C.red, C.teal][i]),
      (i - 1.5) * 0.18,
      1.19,
      0.136,
      0.02,
    ).rotation.z = i === 0 ? 0.15 : 0;
  for (const [x, y, r, col] of [
    [-0.601, 1.739, 0.552, 0x52713c],
    [0.621, 1.749, 0.521, 0x7f9b45],
    [-0.15, 2.146, 0.69, 0x6e963d],
    [0.334, 2.047, 0.524, 0x9cae50],
    [-0.406, 1.82, 0.547, 0x7ca549],
    [0.101, 1.678, 0.432, 0x608639],
  ]) {
    ball(g, x, y, x === 0.101 ? 0.184 : -0.073, r, r * 0.908, 0.396, felt(col));
  }
  shadow(g, 0, 0.007, 0.201, 1.73, 0.859);
  const book = group(g, 0, 0.44, 0.447);
  book.rotation.x = -0.47;
  for (const s of [-1, 1]) {
    const page = group(book, s * 0.393, 0, 0, -s * 0.191);
    box(page, 0.827, 0.956, 0.122, wood(0xa45536), 0, 0, -0.009);
    box(page, 0.782, 0.892, 0.102, wood(C.ivory), 0, 0, 0.071);
    print(page, 0, 0.039, 0.128, 0.623, 0.634, tile(s < 0 ? 'happy' : 'worried'));
    for (let j = 0; j < 2; j++)
      box(page, 0.43 - j * 0.13, 0.021, 0.009, C.oak, 0, -0.285 - 0.058 * j, 0.127, 0.004);
  }
}
function turtle(g, k) {
  const { ball, felt, box, wood, curve, shadow, print, cylinder } = k;
  const base = box(g, 2.169, 0.14, 1.25, wood(C.cream), 0, 0.065, 0, 0.065);
  const map = canvasMap(512, 256, (c) => {
    c.lineWidth = 7;
    c.strokeStyle = '#276669';
    c.lineCap = 'round';
    c.setLineDash([13, 17]);
    c.beginPath();
    c.moveTo(32, 230);
    c.bezierCurveTo(296, 239, -37, 135, 156, 122);
    c.bezierCurveTo(316, 111, 77, 50, 227, 18);
    c.stroke();
  });
  print(g, 0, 0.143, 0, 2.076, 1.146, map).rotation.x = -Math.PI / 2;
  const t = group(g, 0.17, 0.139, -0.107, 0.48);
  shadow(t, 0, 0.007, 0, 1.67, 1.02);
  const skin = felt(0xa8bc65),
    shell = felt(0x386a50);
  for (const s of [-1, 1])
    for (const d of [-1, 1]) ball(t, s * 0.34, 0.157, d * 0.307, 0.172, 0.152, 0.139, skin);
  ball(t, 0.02, 0.37, 0, 0.64, 0.22, 0.492, skin);
  ball(t, 0.058, 0.435, 0, 0.571, 0.462, 0.469, shell);
  ball(t, 0.05, 0.358, 0, 0.635, 0.097, 0.504, felt(0x638f52));
  for (let i = -1; i < 2; i++) {
    const a = i * 0.845;
    const line = Array.from({ length: 12 }, (_, j) => {
      const b = 0.04 + j * 0.14;
      return [
        0.058 + 0.578 * Math.sin(a) * Math.cos(b),
        0.431 + 0.464 * Math.sin(b),
        0.474 * Math.cos(a) * Math.cos(b),
      ];
    });
    curve(t, line, 0.011, 0xc4be67);
  }
  ball(t, -0.569, 0.536, 0.072, 0.341, 0.321, 0.311, skin);
  for (const d of [-1, 1]) {
    curve(
      t,
      [
        [-0.772, 0.561, 0.072 + d * 0.25],
        [-0.709, 0.604, 0.072 + d * 0.277],
        [-0.642, 0.564, 0.072 + d * 0.303],
      ],
      0.014,
      C.ink,
    );
    ball(t, -0.59, 0.49, 0.072 + d * 0.305, 0.051, 0.029, 0.017, C.rose);
  }
  curve(
    t,
    [
      [-0.893, 0.477, 0.162],
      [-0.851, 0.423, 0.202],
      [-0.793, 0.46, 0.272],
    ],
    0.012,
    C.ink,
  );
  for (let i = 0; i < 2; i++) {
    const p = group(g, 0.42, 0.188, 0.325 + i * 0.179, 0.149);
    cylinder(p, 0, 0, 0, 0.053, 0.053, 1.067, wood(i ? C.red : C.blue), 8).rotation.z = Math.PI / 2;
    cylinder(p, -0.61, 0, 0, 0.003, 0.052, 0.151, wood(C.birch)).rotation.z = Math.PI / 2;
    cylinder(p, -0.683, 0, 0, 0.002, 0.019, 0.052, C.ink).rotation.z = Math.PI / 2;
  }
}
function blocks(g, k) {
  const { box, solid, wood, shadow } = k;
  shadow(g, 0, 0.004, 0, 2.28, 1.1);
  for (const s of [-1, 1]) {
    box(g, 0.42, 0.46, 0.43, wood(s < 0 ? C.teal : C.red), s * 0.795, 0.236, 0);
    box(g, 0.42, 0.401, 0.417, wood(s < 0 ? C.gold : C.blue), s * 0.795, 0.67, 0);
    box(g, 0.328, 0.365, 0.41, wood(s < 0 ? C.blue : C.gold), s * 0.841, 1.061, 0);
    solid(
      g,
      polygon([
        [-0.221, 0],
        [0.221, 0],
        [0, 0.302],
      ]),
      0.395,
      wood(C.red),
      s * 0.843,
      1.254,
      0,
      0.016,
    );
  }
  for (let i = 0; i < 7; i++) {
    const points = [];
    for (const r of [0.66, 0.397])
      for (let j = 0; j <= 5; j++) {
        const angle = ((i + (r === 0.66 ? j : 5 - j) / 5) * Math.PI) / 7;
        points.push([r * Math.cos(angle), r * Math.sin(angle)]);
      }
    solid(
      g,
      polygon(points),
      0.4,
      wood([C.green, C.teal, C.blue, C.gold, C.blue, C.teal, C.green][i]),
      0,
      0.216,
      0,
      0.009,
    );
  }
  for (const s of [-1, 1]) {
    box(g, 0.25, 0.205, 0.395, wood(C.wood), s * 0.529, 0.119, 0, 0.02);
    box(g, 0.272, 0.215, 0.209, wood(s > 0 ? C.gold : C.red), s * 0.26, 0.12, 0.33);
    const stool = group(g, s * 1.101 + 0.18, -0.77, 0.955);
    shadow(stool, 0, 0.015, 0, 0.719, 0.735);
    for (const t of [-1, 1])
      for (const u of [-1, 1])
        k.bar(stool, [0.203 * t, 0.018, u * 0.177], [0.115 * t, 0.319, u * 0.111], 0.042, wood(C.oak));
    k.cylinder(stool, 0, 0.361, 0, 0.242, 0.242, 0.081, wood(C.birch));
    k.ball(stool, 0, 0.421, 0, 0.254, 0.075, 0.254, k.felt(s < 0 ? C.blue : C.rose));
  }
}
export const makers = {
  construcao: blocks,
  rotina: routine,
  emocoes: stories,
  jardim: garden,
  pares: fox,
  estacao: train,
  mercado: grocer,
  voz: songbird,
  trilhas: turtle,
};
export function makeToy(root, k, s, extraFigure) {
  const g = group(root);
  g.name = s.id;
  g.userData.gameId = s.id;
  const top = platform(g, k, s, s.id === 'estacao' ? 2.55 : 2.23);
  top.name = 'brinquedo-' + s.id;
  if (Object.hasOwn(makers,s.id)) makers[s.id](top, k);
  else extraFigure(top, k, s);
  return g;
}
