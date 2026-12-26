import { canvasMap, grain, random, speckle, TAU } from './craft.mjs';

const dark = '#263e3c',
  milk = '#fff1cf',
  gold = '#ecaa36',
  leaf = '#68884a',
  blue = '#538697',
  rust = '#c45d39';
function brush(ctx) {
  function circle(x, y, r, c) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = c;
    ctx.fill();
  }
  function rect(x, y, w, h, r, c) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = c;
    ctx.fill();
  }
  function line(path, c, width = 5) {
    ctx.beginPath();
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    path.forEach((p) => ctx.lineTo(...p));
    ctx.strokeStyle = c;
    ctx.stroke();
  }
  function poly(pts, c) {
    line(pts, c, 1);
    ctx.fillStyle = c;
    ctx.fill();
  }
  return { circle, rect, line, poly };
}
export function icon(ctx, id, x, y, size) {
  const { circle, rect, line, poly } = brush(ctx);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  ctx.translate(-50, -50);
  switch (id) {
    case 'dia':
    case 'rotina':
      circle(50, 50, 41, blue);
      circle(50, 50, 34, milk);
      line(
        [
          [50, 25],
          [50, 51],
          [67, 62],
        ],
        dark,
        7,
      );
      break;
    case 'emocoes':
      rect(7, 24, 86, 59, 6, rust);
      rect(12, 17, 36, 58, 4, milk);
      rect(52, 17, 36, 58, 4, milk);
      for (const i of [0, 40]) for (const j of [32, 43, 54]) rect(19 + i, j, 22, 4, 2, '#a96e43');
      break;
    case 'jardim':
      circle(75, 51, 21, leaf);
      circle(75, 51, 14, milk);
      poly(
        [
          [6, 31],
          [48, 55],
          [46, 77],
          [5, 43],
        ],
        blue,
      );
      rect(28, 32, 45, 52, 9, blue);
      circle(49, 57, 9, milk);
      line(
        [
          [9, 27],
          [4, 44],
        ],
        leaf,
        7,
      );
      break;
    case 'pares':
    case 'cat':
    case 'dog': {
      const c = id === 'cat' ? '#788185' : id === 'dog' ? '#bd7840' : rust;
      poly(
        [
          [13, 57],
          [10, 8],
          [44, 26],
          [56, 26],
          [90, 8],
          [87, 56],
        ],
        c,
      );
      rect(11, 23, 78, 65, 32, c);
      if (id === 'dog') for (const l of [13, 87]) rect(l - 10, 20, 20, 49, 10, '#7f432c');
      circle(36, 67, 18, milk);
      circle(64, 67, 18, milk);
      for (const l of [33, 67]) circle(l, 50, 4.8, dark);
      circle(50, 65, 6, dark);
      line(
        [
          [45, 74],
          [50, 77],
          [55, 74],
        ],
        dark,
        2,
      );
      break;
    }
    case 'estacao':
      rect(8, 41, 78, 28, 9, '#2a797c');
      rect(55, 24, 30, 40, 4, blue);
      rect(48, 18, 44, 9, 4, rust);
      rect(19, 19, 12, 27, 3, '#2a797c');
      rect(13, 15, 24, 9, 3, gold);
      for (const l of [27, 69]) {
        circle(l, 73, 13, dark);
        circle(l, 73, 6, gold);
      }
      break;
    case 'mercado':
      circle(38, 58, 29, '#c84f37');
      circle(61, 58, 29, '#d4553b');
      line(
        [
          [50, 38],
          [47, 14],
        ],
        dark,
        5,
      );
      poly(
        [
          [51, 29],
          [60, 10],
          [82, 8],
          [72, 26],
        ],
        leaf,
      );
      break;
    case 'frases':
    case 'voz':
      rect(6, 11, 88, 65, 23, '#247579');
      poly(
        [
          [29, 72],
          [20, 91],
          [51, 72],
        ],
        '#247579',
      );
      for (const l of [28, 50, 72]) circle(l, 44, 7, milk);
      break;
    case 'water':
      ctx.beginPath();
      ctx.moveTo(50, 7);
      ctx.bezierCurveTo(40, 25, 18, 42, 18, 60);
      ctx.bezierCurveTo(18, 102, 82, 102, 82, 60);
      ctx.bezierCurveTo(82, 42, 60, 25, 50, 7);
      ctx.fillStyle = '#3186b7';
      ctx.fill();
      circle(35, 61, 7, milk);
      break;
    case 'trilhas':
      circle(22, 45, 15, '#85a459');
      circle(18, 41, 3, dark);
      for (const l of [39, 75]) circle(l, 73, 9, leaf);
      circle(57, 47, 31, leaf);
      circle(57, 47, 19, '#91ae60');
      rect(21, 61, 72, 9, 4, gold);
      break;
    case 'sun':
      for (let i = 0; i < 8; i++) {
        let a = (i * TAU) / 8;
        line(
          [
            [50 + 31 * Math.sin(a), 50 + 31 * Math.cos(a)],
            [50 + 42 * Math.sin(a), 50 + 42 * Math.cos(a)],
          ],
          gold,
          6,
        );
      }
      circle(50, 50, 24, gold);
      break;
    case 'brush':
      line(
        [
          [22, 85],
          [69, 21],
        ],
        blue,
        11,
      );
      for (let i = 0; i < 5; i++)
        line(
          [
            [68 - i * 3, 23 + i * 4],
            [81 - i * 3, 32 + i * 4],
          ],
          milk,
          4,
        );
      break;
    case 'bed':
      rect(11, 18, 10, 59, 3, rust);
      rect(13, 52, 74, 17, 2, rust);
      rect(82, 41, 9, 36, 3, rust);
      rect(22, 36, 20, 16, 4, milk);
      rect(43, 36, 39, 17, 4, blue);
      break;
    case 'sentir':
      id='happy';
    case 'happy':
    case 'worried':
      for (const l of [25, 41, 62, 78]) circle(l, 29, 16, '#714025');
      circle(50, 54, 36, '#ffb67e');
      for (const l of [37, 63]) circle(l, 51, 3.4, dark);
      line(
        [
          [39, 66],
          [50, id === 'happy' ? 73 : 60],
          [61, 66],
        ],
        dark,
        4,
      );
      break;
    case 'calma':
      circle(41, 57, 32, blue);
      circle(32, 48, 10, milk);
      circle(77, 23, 14, blue);
      break;
    case 'bolinha':
      circle(50, 50, 37, rust);
      circle(36, 36, 10, milk);
      break;
    case 'sequencia':
      for (const [i, color] of [blue, gold, rust].entries())
        rect(14+i*26, 14+i*6, 21, 72-i*12, 7, color);
      break;
    case 'sombra':
      circle(50, 54, 33, dark);
      for (const l of [25,75]) circle(l, 28, 15, dark);
      break;
    default:
      if (id.startsWith('link-')) {
        circle(50, 50, 43, blue);
        line([[31,69],[68,32]],milk,9);
        line([[33,32],[68,32],[68,67]],milk,9);
      } else {
        rect(13,53,35,32,5,rust);
        rect(53,53,35,32,5,blue);
        poly([[23,47],[50,9],[77,47]],gold);
      }
  }
  ctx.restore();
}
export function plaque(s) {
  return canvasMap(768, 256, (c, w, h) => {
    const { circle } = brush(c);
    c.save();
    c.beginPath();
    c.roundRect(2, 2, w - 4, h - 4, 85);
    c.clip();
    grain(c, w, h, '#ffe2b2');
    c.restore();
    c.beginPath();
    c.roundRect(12, 12, w - 24, h - 24, 78);
    c.lineWidth = 5;
    c.strokeStyle = '#c5885055';
    c.stroke();
    circle(119, 128, 79, '#fdf0ce');
    icon(c, s.id, 119, 128, 145);
    const lines = s.title.split(' ');
    const first = lines.shift();
    c.font = '900 88px "Trebuchet MS", "DejaVu Sans", sans-serif';
    c.textAlign = 'center';
    c.fillStyle = '#183d3a';
    c.fillText(first, 462, lines.length ? 105 : 160, 476);
    c.fillText(lines.join(' '), 462, 204, 476);
    for (const x of [29, 739]) circle(x, 128, 8, '#995930');
  });
}
export const tile = (id) => canvasMap(256, 256, (c) => icon(c, id, 128, 128, 250));
export function rug(stations) {
  return canvasMap(1536, 1536, (c, w) => {
    const r = w / 2;
    c.save();
    c.translate(r, r);
    c.fillStyle = '#fae5be';
    c.fillRect(-r, -r, w, w);
    function border(rad, thickness, color) {
      c.beginPath();
      c.arc(0, 0, rad, 0, TAU);
      c.lineWidth = thickness;
      c.strokeStyle = color;
      c.stroke();
    }
    border(735, 9, '#d2a57d');
    border(718, 6, '#e1ba8b');
    border(750, 4, '#fef1d5');
    const colors = [
      '#c88170',
      '#82a2a3',
      '#a6af74',
      '#edb166',
      '#659991',
      '#df866d',
      '#8499b7',
      '#a0aa6e',
    ];
    stations.forEach((s, i) => {
      c.save();
      c.rotate(((i - 3.5) * TAU) / 8);
      c.beginPath();
      c.moveTo(0, -36);
      c.bezierCurveTo(-72, -207, -202, -391, 0, -573);
      c.bezierCurveTo(202, -391, 72, -207, 0, -36);
      c.fillStyle = colors[i];
      c.fill();
      c.setLineDash([7, 7]);
      c.lineWidth = 4;
      c.strokeStyle = '#fff3dbbf';
      c.stroke();
      c.setLineDash([]);
      c.globalAlpha = 0.8;
      icon(c, s.id, 0, -636, 90);
      c.restore();
    });
    border(26, 10, '#df9e58');
    c.restore();
    c.fillStyle = '#80533013';
    for (let i = 0; i < w; i += 4) c.fillRect(i, 0, 1, w);
    speckle(c, w, w, 42);
  });
}
export function parquet() {
  return canvasMap(1536, 1536, (c, w, h) => {
    grain(c, w, h, '#ffdaa8');
    const rng = random(38);
    for (let y = 0; y < h; y += 48) {
      c.fillStyle = 'rgba(138,72,32,' + (0.02 + rng() * 0.13) + ')';
      c.fillRect(0, y, w, 48);
      c.fillStyle = '#8f5d495b';
      c.fillRect(0, y, w, 1.3);
      c.fillStyle = '#fff3d494';
      c.fillRect(0, y + 2, w, 1.2);
      for (let x = 400 * rng(); x < w; x += 350 + rng() * 200) {
        c.fillStyle = '#6b3d263d';
        c.fillRect(x, y, 1.5, 48);
      }
    }
    const g = c.createRadialGradient(w * 0.5, h * 0.5, w * 0.275, w * 0.5, h * 0.5, w * 0.505);
    g.addColorStop(0, '#71361000');
    g.addColorStop(1, '#622800b8');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(0, 540);
    c.rotate(-0.41);
    const glow = c.createLinearGradient(0, 0, 1150, 0);
    glow.addColorStop(0, '#fff4c373');
    glow.addColorStop(0.5, '#fff7d05e');
    glow.addColorStop(1, '#fff7d000');
    c.fillStyle = glow;
    c.filter = 'blur(9px)';
    for (let y = -300; y < 1600; y += 320)
      for (let i = 0; i < 2; i++) c.fillRect(30, y + 110 * i, 1050, 86);
    c.restore();
  });
}
// Daylight behind the windows. Several seeded variations keep neighbouring
// windows distinct. The diffuse silhouettes stay outside the picking layers.
export function canopy(seed) {
  return canvasMap(512, 768, (c, w, h) => {
    const rnd = random(seed),
      { circle } = brush(c),
      g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#a2d9ee');
    g.addColorStop(0.47, '#fff9d7');
    g.addColorStop(1, '#a7c977');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const colors = ['#89ae53', '#dce591', '#698d44', '#477b53', '#a4c76d', '#b7d172', '#dfe8b1'];
    for (let i = 0; i < 34; i++) {
      const x = rnd() * 620 - 60,
        y = rnd() * 510 + 200 + 70 * Math.sin(x * 0.01 + seed);
      const fill = colors[Math.floor(rnd() * colors.length)];
      for (let j = 0; j < 33; j++)
        circle(x + rnd() * 150 - 75, y + rnd() * 170 - 65, 14 + rnd() * 28, fill);
    }
    for (let i = 0; i < 750; i++) {
      const x = rnd() * w,
        y = rnd() * h;
      if (y > 120 || x < 110 || x > 420)
        circle(x, y, 3 + rnd() * 15, rnd() < 0.45 ? '#fffecd66' : '#ffffffe0');
    }
    c.filter = 'blur(6px)';
    c.drawImage(c.canvas, 0, 0);
    c.filter = 'none';
    c.fillStyle = '#fff8d93a';
    c.fillRect(0, 0, w, h);
  });
}
