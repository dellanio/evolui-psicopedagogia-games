import test from 'node:test';
import assert from 'node:assert/strict';
import * as games from '../src/atlas/contar/rules.mjs';

test('Ninhos tem nove bandos e uma opção correta em cada rodada', () => {
  assert.equal(games.flocks.flat().length, 9);
  for (const [level, scenes] of games.flocks.entries()) {
    for (const rows of scenes) {
      const n = rows.reduce((sum, row) => sum + row, 0);
      assert.ok(n > 0 && n <= [3, 5, 9][level]);
      const state = games.nest(rows);
      assert.equal(state.options.length, 3);
      assert.equal(new Set(state.options).size, 3);
      assert.deepEqual(state.options.filter(i => state.check(i)), [n]);
    }
  }
});

test('Ninhos preserva a ordem de contagem e permite resposta direta', () => {
  const n = games.nest([3, 2]);
  assert.equal(n.check(5), true);
  assert.equal(n.mark(4), 1);
  assert.equal(n.mark(4), 1);
  assert.equal(n.mark(0), 2);
  assert.equal(n.check(4), false);
  assert.equal(n.mark(4), 1);
  assert.equal(n.mark(2), 3);
});

test('Tatu distingue o vão entre os vasos das duas posições no banco', () => {
  const bench = games.locations[1];
  assert.equal(bench.targets.length, 3);
  assert.equal(bench.targets[2].name, 'entre os vasos');
  assert.notEqual(bench.targets[0].name, bench.targets[2].name);
  for (const [level, scene] of games.locations.entries()) {
    assert.equal(new Set(scene.targets.map(p => p.name)).size, 3);
    assert.equal(scene.model, level < 2);
    for (const id of scene.order) assert.ok(scene.targets[id]);
  }
});

test('Correio não exige objeto para recusar e deixa pedir ajuda sem limpar', () => {
  const mail = games.letter();
  mail.pick('intent', 'stop');
  assert.equal(mail.show(), true);
  assert.equal(mail.message, 'Não quero.');
  mail.pick('intent', 'help');
  assert.equal(mail.show(), false);
  mail.pick('item', 'kite');
  assert.equal(mail.show(), true);
  assert.equal(mail.message, 'Quero ajuda com a pipa.');
  mail.undo();
  assert.equal(mail.ready, false);
  mail.undo();
  assert.equal(mail.message, 'Não quero.');
  assert.ok(mail.ready);
});

test('Pomares limita o estoque e permite devolver as duas maçãs sem par', () => {
  assert.equal(games.orchards.flat().length, 12);
  for (const [level, list] of games.orchards.entries()) {
    for (const [left, right] of list) {
      assert.ok(left !== right && Math.max(left, right) <= [3,6,9][level]);
    }
  }
  const trees = games.orchard(3, 5, 6);
  assert.equal(trees.difference, 2);
  trees.change(-1);
  trees.change(-1);
  assert.equal(trees.difference, 0);
  for (let i = 0; i < 10; i++) trees.change(-1);
  assert.equal(trees.count, 0);
  for (let i = 0; i < 10; i++) trees.change(1);
  assert.equal(trees.count, 6);
});

test('Ponte permite pôr o 6 antes do 4 e a capivara espera pela primeira lacuna', () => {
  const b = games.bridge(3, 4, [1,3]);
  assert.deepEqual(b.boards, [3, null, 5, null]);
  assert.equal(b.fit(3, 6), true);
  assert.equal(b.crossed, 1);
  assert.equal(b.fit(1, 5), false);
  assert.deepEqual(b.boards, [3, null, 5, 6]);
  assert.equal(b.fit(1, 4), true);
  assert.equal(b.crossed, 4);
});

test('Ponte inclui todas as tábuas necessárias sem repetições em dez desafios', () => {
  assert.equal(games.paths.flat().length, 10);
  for (const [start, length, gaps] of games.paths.flat()) {
    const b = games.bridge(start, length, gaps);
    assert.equal(b.choices.length, 3);
    assert.equal(new Set(b.choices).size, 3);
    for (const i of gaps) {
      assert.ok(b.choices.includes(start + i));
      assert.ok(b.fit(i, start + i));
    }
    assert.equal(b.crossed, length);
  }
});

test('Quitanda enumera pagamentos viáveis das oito etiquetas com o estoque real', () => {
  assert.equal(games.prices.flat().length, 8);
  for (const [level, list] of games.prices.entries()) {
    for (const { price, stock } of list) {
      const solutions = games.payments(price, stock);
      assert.ok(solutions.length >= (level === 2 ? 2 : 1));
      for (const [units, doubles, fives] of solutions) {
        assert.equal(units + doubles * 2 + fives * 5, price);
        assert.ok(units <= stock[0] && doubles <= stock[1] && fives <= stock[2]);
      }
    }
  }
  const five = games.payments(5, [3, 3, 1]);
  assert.ok(five.some(s => s.join() === '0,0,1'));
  assert.ok(five.some(s => s.join() === '1,2,0'));
});

test('Quitanda não cria peças e não retira o excedente ao conferir', () => {
  const till = games.till(5, [1, 2, 1]);
  till.move(0, 1);
  till.move(0, 1);
  till.move(2, 1);
  assert.equal(till.difference, 1);
  assert.deepEqual(till.paid, [1, 0, 1]);
  till.move(0, -1);
  till.move(0, -1);
  assert.equal(till.difference, 0);
  assert.deepEqual(till.paid, [0, 0, 1]);
});

test('Relógio posiciona os dois ponteiros em 3h30 e cruza o meio-dia', () => {
  assert.deepEqual(games.angles(210), { hour: 105, minute: 180 });
  assert.equal(games.snap(705 + 15, 15), 0);
  assert.equal(games.snap(-15, 15), 705);
  assert.equal(games.digital(0), '12:00');
  assert.equal(games.digital(210), '3:30');
  assert.equal(games.fromDial(705, 0, 'minute', 15), 0);
  assert.equal(games.fromDial(0, 270, 'minute', 15), 705);
  assert.equal(games.fromDial(0, 106, 'hour', 30), 210);
  assert.equal(games.fromDial(0, 106, 'hour', 60), 240);
  assert.equal(games.events.flat().length, 6);
  for (const [level, list] of games.events.entries()) {
    for (const event of list) {
      assert.notEqual(event.start, event.target);
      assert.equal(event.target % [60, 30, 15][level], 0);
    }
  }
});

test('No nível de quartos de hora os eventos não escondem um ponteiro no outro', () => {
  for (const { target } of games.events[2]) {
    assert.ok([15, 45].includes(target % 60));
    const { hour, minute } = games.angles(target);
    assert.ok(Math.min(Math.abs(hour - minute), 360 - Math.abs(hour - minute)) >= 20);
  }
});
