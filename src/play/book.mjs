import { group, C, ink, jade, sea, milk, red, honey, spread } from './wood.mjs';
const feelings = {
  feliz: 'Feliz',
  triste: 'Triste',
  bravo: 'Bravo',
  preocupado: 'Preocupado',
  'nao-sei': 'Não sei',
};
const care = {
  perguntar: 'Perguntar se precisa de ajuda',
  espaco: 'Dar espaço',
  ajuda: 'Pedir ajuda a um adulto',
  companhia: 'Fazer companhia',
};
const stories = [
  'O carrinho de Lia se desmontou.',
  'Um amigo chegou enquanto Ravi desenhava.',
  'Bia ia ao parque e começou a chover.',
];
function character(k, g, x, y, role, size, color) {
  const p = group(g, x, y, 0.13);
  p.scale.setScalar(size);
  k.slab(p, 0.589, 0.502, 0.188, color, 0, -0.401, 0.038);
  for (const i of [-1, 1]) k.ball(p, i * 0.16, -0.607, 0.062, 0.142, 0.081, 0.098, ink);
  k.face(p, role, 0, 0.018, 0.108, 0.93);
}
function scene(k, g, index, after) {
  const { slab, ball, disk, line, bar } = k;
  slab(g, 3.23, 1.743, 0.094, index === 2 ? 0x9ec7c9 : 0xf7d199, 0, 0, 0.044);
  slab(g, 3.246, 0.504, 0.114, index === 2 ? 0x89ac5e : 0xd9a66e, 0, -0.58, 0.072);
  character(k, g, -0.826, 0.063, index === 1 ? 'friend' : 'child', 1.033, jade);
  if (index === 0) {
    const car = group(g, 0.448, -0.24, 0.195);
    car.rotation.z = after ? -0.349 : 0;
    slab(car, 1.08, 0.327, 0.189, red, 0, 0.041, 0.094);
    slab(car, 0.599, 0.293, 0.149, red, -0.059, 0.281, 0.072);
    slab(car, 0.4, 0.16, 0.08, 0x98d4dd, -0.059, 0.291, 0.142);
    for (const d of [-1, 1]) {
      const fell = d === 1 && after;
      const x = fell ? 0.851 : d * 0.333,
        y = fell ? 0.037 : -0.146;
      disk(car, x, y, 0.192, 0.173, ink);
      disk(car, x, y, 0.253, 0.085, C.birch);
    }
    if (after)
      for (let i = 0; i < 3; i++)
        bar(g, [0.678 + 0.17 * i, 0.166, 0.268], [0.621 + 0.25 * i, 0.44, 0.278], 0.032, red);
  } else if (index === 1) {
    slab(g, 1.18, 0.635, 0.086, milk, -0.069, -0.425, 0.252);
    line(
      g,
      [
        [-0.451, -0.52],
        [-0.271, -0.302],
        [-0.044, -0.531],
        [0.138, -0.337],
      ],
      jade,
      0.028,
      0.326,
    );
    bar(g, [0.163, -0.539, 0.334], [0.408, -0.18, 0.338], 0.049, red);
    if (after) character(k, g, 0.94, 0.126, 'child', 1.022, red);
    else slab(g, 0.712, 1.119, 0.112, 0xa77351, 0.934, 0.101, 0.123);
  } else {
    ball(g, 0.814, 0.094, 0.128, 0.412, 0.337, 0.115, 0x54824c);
    slab(g, 0.106, 0.54, 0.108, C.walnut, 0.816, -0.282, 0.177);
    if (!after) disk(g, -1.223, 0.582, 0.142, 0.201, honey);
    else {
      for (let i = 0; i < 5; i++)
        ball(g, -1.14 + i * 0.491, 0.573, 0.174, 0.383, i % 2 ? 0.223 : 0.17, 0.12, 0x738b9f);
      for (let i = 0; i < 7; i++)
        bar(g, [-1.11 + i * 0.361, 0.294, 0.361], [-1.16 + i * 0.361, 0.093, 0.36], 0.028, sea);
      k.line(
        g,
        [
          [-0.31, -0.027],
          [-0.01, 0.132],
          [0.297, -0.027],
        ],
        red,
        0.111,
        0.369,
      );
      bar(g, [0, -0.024, 0.383], [0, -0.497, 0.383], 0.033, C.walnut);
    }
  }
}
function gesture(k, g, id) {
  if (id === 'perguntar') {
    k.face(g, 'child', -0.161, -0.041, 0.039, 0.713);
    k.ball(g, 0.198, 0.113, 0.186, 0.266, 0.237, 0.102, sea);
    k.line(
      g,
      [
        [0.105, 0.159],
        [0.196, 0.224],
        [0.276, 0.16],
        [0.196, 0.077],
      ],
      milk,
      0.024,
      0.31,
    );
    k.disk(g, 0.193, 0.011, 0.316, 0.025, milk, 0.022);
  } else if (id === 'espaco') {
    k.face(g, 'child', -0.286, 0.068, 0.05, 0.504);
    k.face(g, 'friend', 0.286, 0.068, 0.05, 0.504);
    for (const d of [-1, 1]) k.arrow(g, 0.201 * d, -0.224, 0.15, 0.51, jade).rotation.z = d < 0 ? Math.PI : 0;
  } else {
    const adult = id === 'ajuda';
    k.face(g, 'friend', -0.201, adult ? -0.143 : -0.074, 0.051, 0.569);
    k.face(g, 'child', 0.197, adult ? 0.129 : -0.074, 0.058, adult ? 0.792 : 0.569);
    if (adult) k.hand(g, -0.263, 0.176, 0.164, 0.491, true);
    else k.heart(g, 0, 0.192, 0.156, 0.594);
  }
}
export function book({ k, g, s, w, h, small, hit, fold }) {
  const { slab, arrow, coin } = k;
  const y = h * 0.213;
  k.slab(g, w - 0.122, h * 0.49, 0.212, 0xb9804f, 0, -h * 0.234, -0.1);
  k.slab(g, w - 0.236, h * 0.464, 0.179, 0xe7b979, 0, -h * 0.228, -0.021);
  const book = group(g, 0, y, 0.06);
  for (const d of [-1, 1]) {
    const leaf = group(book);
    const p = group(leaf, d * 1.996, 0, 0);
    slab(p, 3.984, 2.576, 0.215, 0xaa4f34, 0, 0, 0.0);
    slab(p, 3.793, 2.433, 0.193, C.birch, 0, 0, 0.134);
    slab(p, 3.738, 2.362, 0.141, milk, 0, 0, 0.222);
    const pop = group(p, 0, 0.0, 0.325);
    scene(k, pop, s.index, d > 0);
    fold((t) => {
      leaf.rotation.y = -d * 1.421 * (1 - t);
      pop.scale.z = Math.max(0.014, t);
    });
  }
  slab(book, 0.123, 2.398, 0.161, C.oak, 0, 0, 0.232);
  arrow(book, 0, 0, 0.508, 0.91, jade);
  book.scale.setScalar(Math.min(1.021, (w - 0.17) / 8));
  const row = s.phase === 'feeling' ? feelings : care;
  const choices = Object.keys(row);
  const gap = Math.min(1.563, (w - 0.182) / choices.length);
  for (const [i, x] of spread(choices.length, gap).entries()) {
    const id = choices[i],
      chosen = s.phase === 'feeling' ? s.emotions.includes(id) : s.care === id;
    const p = coin(g, x, -h * 0.103, 0.1, gap * 0.443, chosen ? 0x84d6ab : milk);
    const q = group(p);
    q.scale.setScalar(gap * 0.814);
    if (s.phase === 'feeling') k.face(q, id, 0, 0, 0.07, 0.861);
    else gesture(k, q, id);
    if (chosen) {
      k.disk(q, 0.31, -0.24, 0.301, 0.14, jade);
      k.check(q, 0.31, -0.24, 0.37, 0.271);
    }
    if (s.phase !== 'result' && !s.done)
      hit(p, (s.phase === 'feeling' ? 'emotion:' : 'care:') + id, row[id], gap * 0.88, chosen);
  }
  const bt = -h * 0.363;
  if (s.done) return;
  if (s.phase === 'feeling') {
    if (s.emotions.length) {
      const p = coin(g, 0, bt, 0.09, 0.567, jade);
      k.check(p, 0, 0, 0.068, 1.087);
      hit(p, 'continue', 'Ver ações de cuidado', 1.241);
    } else
      for (const [i, x] of spread(s.total, 0.342).entries())
        k.disk(g, x, bt, 0.12, i === s.index ? 0.133 : 0.072, i === s.index ? jade : C.birch);
  } else {
    const p = coin(g, -1.742, bt, 0.095, 0.543, milk);
    arrow(p, 0, 0, 0.068, 0.89).rotation.z = Math.PI;
    hit(p, 'review', 'Mudar sentimentos', 1.132);
    s.emotions.forEach((id, i) => k.face(g, (i - (s.emotions.length - 1) * 0.5) * 0.588, bt, 0.117, 0.677));
    if (s.phase === 'result') {
      const q = coin(g, 1.742, bt, 0.095, 0.543, jade);
      k.check(q, 0, 0, 0.097, 1.074);
      hit(q, 'next', 'Concluir história', 1.132);
    }
  }
}
export function storyLabel(s) {
  return (
    stories[s.index] + (s.phase === 'feeling' ? ' Como pode estar se sentindo?' : ' Como podemos cuidar?')
  );
}
