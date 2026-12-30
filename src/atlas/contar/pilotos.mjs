import { colors } from './birds.mjs';
import { prices, locations } from './rules.mjs';

const bark = 0x995630,
  honey = 0xe7a354,
  green = 0x42875a,
  mint = 0x80ba59,
  lemon = 0xffc641,
  ruby = 0xde5039,
  ink = 0x352236,
  cream = 0xfff5da;
const sides = [-1, 1],
  pulse = (t) => Math.sin(Math.PI * t);

// Layered hills, flowering trees and the curved horizon of the school garden.
function outdoors({ set, w, h, oval, block, group }, garden) {
  const u = Math.min(w / 620, h / 320);
  oval(set, 0xffdc76, w * 0.76, h * 0.17, -620, 66 * u);
  for (const x of [0.26, 0.61]) {
    const cloud = group(set, w * x, h * 0.14, -550, u);
    oval(cloud, 0xfffcf2, 0, 0, 0, 98, 23, 24);
    oval(cloud, 0xfffcf2, -12, -10, 0, 39, 37, 34);
    oval(cloud, 0xfffcf2, 16, -6, 0, 31, 26, 25);
  }
  for (const s of sides) {
    const edge = s < 0 ? 0 : w;
    oval(set, 0x9fc98d, edge, h * 0.9, -490, w * 1.45, h, 60);
    const tree = group(set, edge + s * 8, h * 0.48, -350, u);
    block(tree, bark, 0, 20, 0, 87, 380, 90).rotation.z = s * 0.08;
    for (let i = 0; i < 6; i++) {
      const x = -s * (i * 30);
      oval(tree, [green, 0x62a659, mint][i % 3], x, -55 - i * 26, i * 3, 124, 118, 72);
      oval(tree, 0xf28546, x, -33 - i * 26, 42, 19);
    }
    for (let i = 0; i < 5; i++)
      oval(
        set,
        i % 2 ? green : 0x579c71,
        edge - s * i * w * 0.066,
        h * (0.77 + 0.02 * i),
        -240,
        w * 0.24,
        h * (0.44 - 0.04 * (i % 3)),
        65,
      );
  }
  oval(set, 0xa6cf67, w / 2, h * 1.12, -180, w * 1.8, h * (garden ? 1.06 : 0.68), 50);
  for (let i = 0; i < 14; i++) {
    const x = ((i + 0.4) * w) / 14,
      y = h * (0.92 + 0.03 * Math.sin(i * 5));
    for (const s of sides)
      oval(set, green, x + s * 4 * u, y, -110, 6 * u, 16 * u, 6 * u).rotation.z = s * -0.65;
    if (i % 3 === 0) {
      for (let j = 0; j < 5; j++)
        oval(
          set,
          cream,
          x + 6 * u * Math.sin(j * 1.257),
          y - u * (10 + 6 * Math.cos(j * 1.257)),
          -100,
          8 * u,
        );
      oval(set, lemon, x, y - 10 * u, -94, 7 * u);
    }
  }
}
export function grove(k) {
  const { area, center, set, oval, block, ring, cone, group, w, move } = k;
  outdoors(k, false);
  const members = [];
  for (const row of area.querySelectorAll('.ct-perch')) {
    const [, y, size] = center(row);
    block(set, bark, w / 2, y + 0.38 * size, -65, w * 1.2, 0.115 * size, 54);
    for (const s of sides)
      for (let j = 0; j < 3; j++)
        oval(
          set,
          j === 1 ? green : mint,
          w * (0.5 + s * (0.45 - 0.02 * j)),
          y + size * (0.27 + 0.08 * j),
          -29,
          size * 0.24,
          size * 0.1,
          size * 0.1,
        ).rotation.z = s * (0.6 - j * 0.6);
  }
  area.querySelectorAll('.ct-bird').forEach((b, i) => {
    const [x, y, size] = center(b),
      nest = group(set, x, y, 0, size / 106);
    const [, main, dark, light] = colors[i];
    oval(nest, 0x91502d, 0, 30, 0, 94, 34, 62);
    for (let j = 0; j < 3; j++) {
      const band = ring(nest, [0xb96933, 0xe89c4f, 0xf6bd6b][j], 0, 38 - 7 * j, 0, 76 + 12 * j, 62, 53);
      band.rotation.x = 1.25;
    }
    for (let n = -3; n <= 3; n++)
      oval(nest, 0xffd895, n * 10, 41 - n * n * 0.6, 31, 4, 8, 3).rotation.z = -0.65;
    const bird = group(nest, 0, b.hasAttribute('aria-disabled') ? -5 : 0, 0);
    bird.rotation.y = i % 2 ? 0.24 : -0.24;
    oval(bird, main, 0, -2, 0, 72, 70, 59);
    oval(bird, cream, 0, 14, 14, 55, 37, 29);
    const wings = [];
    for (const s of sides) {
      wings.push(oval(bird, dark, s * 32, 8, 2, 22, 40, 33));
      oval(bird, ink, s * 14, -10, 27, 10, 13, 8);
      oval(bird, 0xffffff, s * 14 - 1, -12, 31, 3.6);
      oval(bird, 0xff9880, s * 22, -1, 22, 10, 5, 6);
      oval(bird, light, s * 5, -38, 0, 10, 21, 11).rotation.z = -s * 0.45;
    }
    cone(bird, 0xffa52c, 0, -1, 35, 18, 19, 13).rotation.x = 1.75;
    members.push({ bird, wings, b });
  });
  return (btn) => {
    if (!btn?.matches('.ct-answer,.ct-bird')) return;
    const selected = members.filter((m) => m.b === btn || btn.classList.contains('ct-correct'));
    if (!selected.length) return;
    move((t) => {
      for (const { bird, wings } of selected) {
        bird.position.y = 5 + 10 * pulse(t);
        bird.rotation.z = 0.15 * Math.sin(t * 2 * Math.PI);
        wings.forEach((wing, i) => (wing.rotation.z = (i ? 1 : -1) * pulse(t) * 1.25));
      }
    });
  };
}

function armadillo({ group, oval }, p) {
  const a = group(p, 0, 0, 50);
  oval(a, 0x965971, -40, 6, 0, 57, 13, 13).rotation.z = 0.28;
  for (const x of [-27, 20]) for (const z of [-13, 13]) oval(a, 0xb16e51, x, 21, z, 18, 22, 14);
  oval(a, 0x79516c, -5, -3, 0, 88, 59, 58);
  for (let i = -2; i <= 2; i++) {
    const d = 1 - i * i * 0.05;
    oval(a, i % 2 ? 0xbc80a1 : 0xd09ab3, i * 14 - 6, -5, 0, 18, 61 * d, 62 * d);
    for (let j = -1; j < 2; j++) oval(a, 0xf4c6b6, i * 14 - 6, j * 9 - 6, 31 * d, 4);
  }
  const head = group(a, 37, 0, 9);
  oval(head, 0xf2ac71, 0, 0, 0, 49, 44, 44);
  for (const s of sides) {
    oval(head, 0xb56850, -9, -21, s * 12, 15, 29, 11).rotation.z = 0.42;
    oval(head, 0xffb4ac, -8, -23, s * 12 + 4, 8, 20, 6).rotation.z = 0.42;
  }
  oval(head, 0xffce92, 19, 8, 3, 38, 22, 31);
  oval(head, ink, 36, 4, 4, 12);
  oval(head, ink, 4, -5, 21, 9, 11, 7);
  oval(head, 0xffffff, 5, -7, 25, 3);
  oval(head, 0xf08169, -6, 4, 20, 10, 6, 4);
  head.rotation.y = -0.38;
  return a;
}

export function yard(k) {
  const { area, set, w, group, oval, block, drum, ring, ctx, move, center } = k;
  outdoors(k, true);
  const u = w / 720,
    g = locations[ctx.level - 1],
    table = ctx.level === 3;
  const [top, bottom, pair] = [...area.querySelectorAll('.ct-spot')].map(center);
  const seat = group(set, top[0], top[1] + 55 * u, 0, u);
  oval(seat, 0x749f4e, 0, 134, -53, 343, 40, 12);
  for (const s of sides) {
    block(seat, 0x287e79, s * 118, 68, 0, 28, 140, 34).rotation.z = 0.05 * s;
    if (!table) block(seat, 0x327773, s * 116, -33, -55, 20, 122, 19);
  }
  if (!table)
    for (let j = 0; j < 2; j++) block(seat, j ? honey : 0xe07f3e, 0, -88 + j * 40, -42, 294, 37, 15);
  const plank = block(seat, table ? 0xb26c45 : 0xb66132, 0, 10, 0, 322, 25, 72);
  plank.rotation.x = 0.27;
  block(seat, 0xf9b960, 0, 0, 16, 326, 17, 81).rotation.x = 0.26;
  for (const s of sides) {
    const pot = group(set, pair[0] + s * 111 * u, bottom[1], 0, u);
    oval(pot, 0x759b48, 0, 52, -60, 112, 27, 9);
    if (table) {
      ring(pot, ink, 0, -79, 0, 35, 43, 40);
      block(pot, 0xffce56, 0, -9, 0, 68, 99, 58);
      for (const side of sides) block(pot, bark, side * 31, -9, 24, 9, 106, 8);
      for (const i of [-60, 40]) block(pot, ruby, 0, i, 0, 87, 21, 74);
      oval(pot, cream, 0, -10, 32, 31, 51, 13);
    } else {
      drum(pot, 0xcd6143, 0, 8, 0, 88, 88, 88).rotation.x = 0.15;
      drum(pot, 0xf6905c, 0, -32, 0, 102, 23, 102).rotation.x = 0.15;
      for (let j = -2; j <= 2; j++)
        oval(pot, j % 2 ? green : mint, j * 14, -66 + Math.abs(j) * 7, 0, 27, 80, 22).rotation.z =
          -0.47 * j;
      for (const i of [-1, 1]) oval(pot, lemon, i * 17, -87 + i * 8, 22, 24);
    }
  }
  const pet = area.querySelector('.ct-pet'),
    [x, y] = [top, bottom, pair][g.order[k.index]];
  const base = group(set, x, y + 10 * u, 85, u);
  oval(base, 0x684133, 0, 31, -20, 116, 11, 12);
  const animal = armadillo(k, base);
  base.visible = !pet.hidden;
  return (btn) => {
    if (!btn?.matches('.ct-spot') || pet.hidden) return;
    base.visible = true;
    move((t) => {
      animal.position.y = 24 * pulse(t);
      animal.rotation.y = -0.62 * (1 - t);
      animal.rotation.z = 0.09 * Math.sin(t * 2 * Math.PI);
    });
  };
}

function fruit({ oval, block, drum, cone, ring }, p, item) {
  const stem = () => {
    block(p, bark, 3, -31, 0, 6, 23, 6).rotation.z = -0.25;
    oval(p, green, -9, -36, 0, 27, 12, 12).rotation.z = -0.5;
  };
  if (item === 'A pera') {
    oval(p, 0xbdd53c, 0, 9, 0, 66, 59, 64);
    oval(p, 0xbdd53c, 0, -10, 0, 42, 48, 44);
    stem();
  } else if (item === 'O tomate') {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      oval(p, ruby, 15 * Math.cos(a), 5, 15 * Math.sin(a), 54, 65, 54);
      oval(p, green, 13 * Math.cos(a), -25, 13 * Math.sin(a), 36, 7, 17).rotation.y = -a;
    }
    block(p, green, 0, -32, 0, 6, 17, 6);
  } else if (item === 'O pão') {
    oval(p, 0xd77b2c, 0, 8, 0, 115, 60, 64);
    for (let i = -1; i < 2; i++) oval(p, 0xffce7c, i * 24, -8, 17, 11, 30, 23).rotation.z = -0.48;
  } else if (item === 'A cenoura') {
    cone(p, 0xff7e1c, 0, 7, 0, 42, 79, 42).rotation.x = Math.PI;
    for (let i = -1; i < 2; i++)
      oval(p, i ? mint : green, i * 8, -40, 0, 14, 33, 15).rotation.z = -i * 0.55;
    p.rotation.z = -0.64;
  } else if (item === 'O milho') {
    oval(p, lemon, 0, 0, 0, 41, 90, 41);
    for (let i = -3; i <= 3; i++)
      for (let j = -1; j <= 1; j++)
        oval(p, 0xffdc4e, j * 11, i * 10, 17 - 3 * j * j - i * i * 0.65, 11, 10, 11);
    for (const s of sides)
      oval(p, s === 1 ? green : mint, s * 16, 17, 15, 21, 65, 20).rotation.z = -s * 0.47;
    p.rotation.z = -0.48;
  } else if (item === 'A melancia') {
    oval(p, green, 0, 0, 0, 103, 82, 82);
    for (let i = -2; i <= 2; i++)
      ring(p, 0x96c745, 19 * i, 0, 0, 97 - i * i * 7, 97 - i * i * 7, 53).rotation.y = 1.57;
  } else {
    ring(p, bark, 0, -7, 0, 79, 85, 42);
    for (let i = -1; i <= 1; i++)
      oval(p, [green, ruby, lemon][i + 1], i * 26, -9 + Math.abs(i) * 6, 7, 39);
    drum(p, honey, 0, 20, 0, 99, 43, 83);
    for (let i = 0; i < 3; i++)
      ring(p, bark, 0, 6 + i * 13, 0, 103 - i * 6, 95 - i * 5, 53).rotation.x = 1.48;
  }
}

export function shop(k) {
  const { area, w, h, set, ctx, board, group, block, oval, ring, drum, move } = k;
  const row = k.index;
  const u = Math.min(w / 370, h / 180);
  for (const s of sides) {
    const shelf = group(set, w * (0.5 + s * 0.43), h * 0.54, -165, u);
    block(shelf, bark, 0, 0, -29, 18, 156, 24);
    for (const y of [-20, 26]) {
      block(shelf, honey, 0, y, 0, 97, 16, 54);
      for (let j = -1; j <= 1; j++) oval(shelf, y < 0 ? 0xef9c30 : green, j * 26, y - 18, -1, 28);
    }
  }
  block(set, 0xb9693d, w / 2, h * 0.96, -48, w * 1.25, h * 0.34, 100).rotation.x = 0.36;
  block(set, honey, w / 2, h * 0.82, 0, w * 1.25, h * 0.19, 76).rotation.x = 0.39;
  for (let i = 0; i < 15; i++) {
    const x = ((i + 0.5) * w) / 15,
      color = i % 2 ? cream : ruby;
    block(set, color, x, 6, 56, w / 14.3, 39, 31).rotation.x = 0.42;
    oval(set, color, x, 22, 68, w / 15, 24, 11);
  }
  // Wooden counter, inset payment mat and the ceramic produce stand.
  block(set, 0x864838, w / 2, h * 0.966, 14, w * 1.1, 9, 11);
  block(set, 0x367e70, w * 0.7, h * 0.79, 44, 119 * u, 10 * u, 62 * u).rotation.x = 0.42;
  block(set, 0x69af8c, w * 0.7, h * 0.774, 44, 109 * u, 8 * u, 54 * u).rotation.x = 0.42;
  const plate = group(set, 0.36 * w, h * 0.76, 45, u);
  drum(plate, 0x1c746c, 0, 0, 0, 124, 13, 89).rotation.x = 0.19;
  drum(plate, cream, 0, -6, 0, 121, 7, 86).rotation.x = 0.19;
  const product = group(set, 0.36 * w, h * 0.47, 55, u);
  fruit(k, product, prices[ctx.level - 1][row].item);
  product.rotation.y = -0.32;
  const pile = group(set, 0.7 * w, h * 0.72, 81, u);
  function pay() {
    pile.clear();
    const coins = [...board.querySelectorAll('[data-return]')];
    coins.forEach((button, i) => {
      const type = Number(button.dataset.return);
      const coin = group(
        pile,
        ((i % 3) - (Math.min(3, coins.length) - 1) / 2) * 29,
        -Math.floor(i / 3) * 8,
        0,
      );
      if (type === 0) {
        drum(coin, 0xdf8218, 0, 0, 0, 31, 7, 31).rotation.x = 0.31;
        drum(coin, lemon, 0, -4, 0, 30, 3, 30).rotation.x = 0.31;
      } else block(coin, type === 1 ? 0x52b8a7 : 0xb28adc, 0, 0, 0, 29, 6, 38).rotation.x = 0.33;
    });
  }
  pay();
  return (btn) => {
    if (btn?.matches('.ct-turn')) {
      const start = product.rotation.y;
      // Keep the identifying details facing the child after a turn.
      const end = start < 0 ? 0.38 : -0.32;
      move((t) => (product.rotation.y = start + (end - start) * t + 0.68 * pulse(t)));
    } else if (btn?.matches('[data-token],[data-return],.ct-other')) {
      pay();
      const last = pile.children.at(-1),
        y = last?.position.y;
      move((t) => {
        if (last && btn.matches('[data-token]')) last.position.y = y + 19 * pulse(t);
        product.position.y = -h * 0.47 + 5 * pulse(t);
      });
    }
  };
}
