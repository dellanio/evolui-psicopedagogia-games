// The same models drive the controls, the visual answers and the hints.
export const flocks = [
  [[1], [2], [3]],
  [[1, 2], [2, 2], [3, 2]],
  [[2, 1, 3], [3, 2, 3], [4, 3, 2]],
];

export function nest(rows) {
  const total = rows.reduce((sum, n) => sum + n, 0);
  const first = Math.max(1, Math.min(total - 1, 7));
  const numbers = [first, first + 1, first + 2];
  const order = new Map();
  return {
    total,
    options: numbers.slice(total % 3).concat(numbers.slice(0, total % 3)),
    check: value => value === total,
    mark(id) {
      if (!order.has(id)) order.set(id, order.size + 1);
      return order.get(id);
    },
    order,
  };
}

function garden(furniture, pair, flipped, model, order) {
  const x = flipped ? 74 : 26;
  return {
    furniture, pair, flipped, model, order,
    targets: [
      { name: 'em cima ' + furniture, x, y: 34, clue: 'Procure o círculo sobre a madeira.' },
      { name: 'embaixo ' + furniture, x, y: 74, clue: 'Procure o círculo que fica na sombra do móvel.' },
      { name: 'entre ' + pair, x: 100 - x, y: 74, clue: 'Deixe um objeto de cada lado do tatu.' },
    ],
  };
}

export const locations = [
  garden('do banco', 'os vasos', false, true, [1, 0]),
  garden('do banco', 'os vasos', true, true, [2, 0, 1]),
  garden('da mesa', 'as lanternas', false, false, [0, 2, 1]),
];

export const intentions = { want: 'Quero', stop: 'Não quero', help: 'Quero ajuda com' };
export const things = { ball: 'a bola', book: 'o livro', kite: 'a pipa' };

export function letter() {
  let text = { intent: null, item: null };
  const history = [];
  return {
    get state() { return text; },
    get ready() { return text.intent === 'stop' || !!(text.intent && text.item); },
    get message() {
      const { intent, item } = text;
      if (!intent && !item) return 'Seu bilhete fica aqui.';
      return [intentions[intent] || '…', things[item]].filter(Boolean).join(' ') + (this.ready ? '.' : '…');
    },
    get canUndo() { return !!history.length; },
    shown: false,
    show() { return this.shown = this.ready; },
    pick(key, value) {
      // Keep a small local undo stack only while this activity is open.
      history.push(text);
      if (history.length > 24) history.shift();
      text = key === 'preset' ? { intent: value ? 'want' : 'stop', item: value }
        : { ...text, [key]: text[key] === value ? null : value };
      this.shown = false;
    },
    undo() {
      if (history.length) text = history.pop();
      this.shown = false;
    },
  };
}

export const orchards = [
  [[1, 0], [2, 1], [3, 1], [3, 0]],
  [[3, 5], [4, 2], [2, 6], [6, 3]],
  [[7, 5], [5, 8], [9, 4], [6, 9]],
];

export function orchard(target, initial, capacity) {
  let count = initial;
  return {
    get count() { return count; },
    get difference() { return count - target; },
    change(step) { count = Math.min(capacity, Math.max(0, count + step)); },
  };
}

// [first number, board count, positions to fill]
export const paths = [
  [[1, 3, [2]], [1, 4, [3]], [1, 5, [4]]],
  [[1, 5, [2]], [3, 5, [1]], [5, 5, [3]]],
  [[3, 4, [1, 3]], [1, 5, [1, 2]], [6, 5, [2, 4]], [8, 5, [1, 3]]],
];

export function bridge(start, length, gaps) {
  const boards = Array.from({ length }, (_, i) => gaps.includes(i) ? null : start + i);
  const choices = gaps.map(i => start + i);
  for (const n of [start + length, start - 1, start, start + 1]) {
    if (choices.length === 3) break;
    if (n > 0 && n <= 12 && !choices.includes(n)) choices.push(n);
  }
  choices.push(...choices.splice(0, (start + length) % 3));
  return {
    boards, choices,
    get crossed() {
      const index = boards.indexOf(null);
      return index < 0 ? length : index;
    },
    fit(i, value) {
      if (boards[i] !== null || value !== start + i) return false;
      boards[i] = value;
      return true;
    },
  };
}

export const prices = [
  [
    { item: 'A pera', price: 1, stock: [3, 0, 0] },
    { item: 'O tomate', price: 3, stock: [4, 0, 0] },
    { item: 'O pão', price: 5, stock: [6, 0, 0] },
  ],
  [
    { item: 'A cenoura', price: 4, stock: [3, 3, 0] },
    { item: 'O milho', price: 7, stock: [3, 3, 0] },
    { item: 'A melancia', price: 8, stock: [4, 3, 0] },
  ],
  [
    { item: 'O pão', price: 5, stock: [3, 3, 1] },
    { item: 'A cesta', price: 10, stock: [3, 4, 2] },
  ],
];

export const units = [1, 2, 5];
export function payments(price, stock) {
  const options = [];
  for (let five = stock[2]; five >= 0; five--) {
    for (let two = stock[1]; two >= 0; two--) {
      const ones = price - 5 * five - 2 * two;
      if (ones >= 0 && ones <= stock[0]) options.push([ones, two, five]);
    }
  }
  return options;
}
export function till(price, stock) {
  const paid = [0, 0, 0];
  return {
    paid,
    get sum() { return paid.reduce((total, n, i) => total + n * units[i], 0); },
    get difference() { return this.sum - price; },
    move(i, change) {
      if (paid[i] + change >= 0 && paid[i] + change <= stock[i]) paid[i] += change;
    },
  };
}

// Clock values are minutes since 12:00, including the second turn of the minute hand.
export const events = [
  [
    { name: 'O teatrinho', start: 60, target: 180, actor: 'capi' },
    { name: 'O circo das aves', start: 240, target: 420, actor: 'bird' },
  ],
  [
    { name: 'O teatro do tatu', start: 150, target: 210, actor: 'tatu' },
    { name: 'O show de mágica', start: 450, target: 360, actor: 'bunny' },
  ],
  [
    { name: 'O baile das estrelas', start: 705, target: 15, actor: 'star' },
    { name: 'O desfile das flores', start: 600, target: 645, actor: 'flower' },
  ],
];

export const snap = (time, step) => ((Math.round(time / step) * step) % 720 + 720) % 720;
export const angles = time => ({ hour: time / 2, minute: (time % 60) * 6 });
export const digital = time => (Math.floor(time / 60) || 12) + ':' + String(time % 60).padStart(2, '0');

export function fromDial(time, degrees, hand, step) {
  if (hand === 'hour') return snap(degrees * 2, step);
  // Pick the closest revolution, so dragging past 12 changes the hour as well.
  const delta = ((degrees - angles(time).minute + 540) % 360) - 180;
  return snap(time + delta / 6, step);
}
