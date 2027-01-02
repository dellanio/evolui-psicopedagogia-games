import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { start } from '../src/play/rules.mjs';
import { lerToque } from '../src/registro/regras.mjs';
import { criarPartida, limites } from '../src/registro/partida.mjs';

const ajustes = { som: false, musica: false, movimento: true, voz: false, travarNivel: true };
const id = '3f0f6c1e-7a52-4c8e-9a55-0b1d8c2e7f10';
function abrir(jogo = 'pares', nivel = 1, mesa = start(jogo, nivel)) {
  let hora = 1000;
  const saida = [];
  const partida = criarPartida({
    abertura: { formato: 1, partida: id, jogo, nivel, ajustes },
    caminho: 'cena',
    mesa,
    emitir: (m) => saida.push(m),
    relogio: () => hora,
  });
  const passa = (ms) => { hora += ms; };
  const tipos = () => saida.map((m) => m.tipo ?? 'resumo');
  const jogadas = () => saida.filter((m) => m.tipo === 'jogada');
  return { partida, mesa, saida, passa, tipos, jogadas };
}
const contrato = readFileSync(new URL('../docs/registro-de-partidas.md', import.meta.url), 'utf8');
const resumosDoContrato = [...contrato.matchAll(/```json\n([^`]+)```/g)].map(([, texto]) => JSON.parse(texto)).filter((r) => r.alvos);
const com = (mesa, ...selected) => ({ ...mesa, selected });

test('o exemplo do contrato sai com os mesmos campos e valores', () => {
  const { partida, mesa, saida, passa } = abrir();
  partida.pronto();
  partida.ajuda('automatica');
  passa(3000);
  partida.livre();
  passa(4200);
  partida.toque(com(mesa, 'fox-0'), 'card:fox-1');
  partida.livre();
  passa(5100);
  partida.toque(com(mesa, 'owl-0'), 'card:fox-0');
  partida.ajuda('automatica');
  passa(2700);
  partida.livre();
  partida.pausar('botao');
  passa(20000);
  partida.retomar('botao');
  passa(60000);
  partida.toque(com(mesa, 'owl-0'), 'card:owl-1');
  assert.deepEqual(saida.at(-1), {
    formato: 1, partida: id, jogo: 'pares', nivel: 1, versaoDoJogo: '0.3.0', versaoDoConteudo: 'pares-1',
    caminho: 'cena', ajustes, tempoTotalMs: 95000, tempoPausadoMs: 20000, comoTerminou: 'completa',
    alvos: [
      { alvo: 'fox', tentativas: 1, encaixou: true, ajudaAntes: 'automatica', respostaMs: [4200], tiposDeErro: [] },
      { alvo: 'owl', tentativas: 2, encaixou: true, ajudaAntes: 'automatica', respostaMs: [5100, null], tiposDeErro: ['figura'] },
    ],
    ajudas: { pedidas: 0, automaticas: 2 },
  });
  assert.deepEqual(saida.at(-1), resumosDoContrato.find((r) => r.jogo === 'pares'));
  const eventos = saida.slice(0, -1);
  assert.deepEqual(eventos.map((e) => e.n), eventos.map((_, i) => i + 1));
  assert.deepEqual(eventos[0], { n: 1, t: 0, tipo: 'pronto', versaoDoJogo: '0.3.0', versaoDoConteudo: 'pares-1', jogo: 'pares', nivel: 1 });
  assert.deepEqual(eventos[3], { n: 4, t: 12300, tipo: 'jogada', alvo: 'owl', resultado: 'nao-encaixou', respostaMs: 5100, tipoDeErro: 'figura' });
  assert.deepEqual(eventos.at(-1), { n: 9, t: 95000, tipo: 'fim', motivo: 'completa' });
});

test('o exemplo da Estação no contrato é o que o jogo entrega', () => {
  const { partida, mesa, saida, passa } = abrir('estacao', 2);
  const tocar = (peca, encaixe, espera) => {
    passa(espera);
    partida.toque({ ...mesa, choice: 'piece-' + peca }, 'slot:slot-' + encaixe);
  };
  partida.pronto();
  partida.ajuda('automatica');
  passa(3000);
  partida.livre();
  tocar(0, 1, 3800);
  partida.ajuda('automatica');
  passa(2900);
  partida.livre();
  tocar(0, 0, 2400);
  for (const [peca, espera] of [[1, 2900], [2, 3100], [3, 2500]]) {
    passa(400);
    partida.livre();
    if (peca === 2) partida.ajuda('pedida');
    tocar(peca, peca, espera);
  }
  assert.deepEqual(saida.at(-1), resumosDoContrato.find((r) => r.jogo === 'estacao'));
});

test('nada sai antes de a criança poder jogar nem depois do fim', () => {
  const { partida, mesa, tipos } = abrir();
  partida.toque(com(mesa, 'fox-0'), 'card:fox-1');
  partida.pausar('botao');
  partida.terminar('parou-antes');
  assert.deepEqual(tipos(), []);
  partida.pronto();
  partida.pronto();
  partida.terminar('parou-antes');
  partida.terminar('completa');
  partida.ajuda('pedida');
  partida.pausar('botao');
  partida.toque(com(mesa, 'fox-0'), 'card:fox-1');
  assert.deepEqual(tipos(), ['pronto', 'fim', 'resumo']);
});

for (const [nome, entre, esperado] of [
  ['sem interrupção', () => {}, 900],
  ['com pausa', (p) => { p.pausar('botao'); p.retomar('botao'); }, null],
  ['com a tela oculta', (p) => { p.pausar('tela-oculta'); p.retomar('tela-oculta'); }, null],
  ['com ajuda pedida', (p) => p.ajuda('pedida'), null],
  ['com ajuda automática', (p) => p.ajuda('automatica'), null],
])
  test('tempo de resposta ' + nome, () => {
    const { partida, mesa, passa, jogadas } = abrir();
    partida.pronto();
    partida.livre();
    passa(400);
    entre(partida);
    passa(500);
    partida.toque(com(mesa, 'fox-0'), 'card:fox-1');
    assert.equal(jogadas()[0].respostaMs, esperado);
  });

test('tocar antes de o exemplo terminar deixa só aquela resposta sem tempo', () => {
  const { partida, mesa, passa, jogadas } = abrir();
  partida.pronto();
  partida.ajuda('automatica');
  partida.toque(mesa, 'card:fox-0');
  partida.livre();
  passa(700);
  partida.toque(com(mesa, 'fox-0'), 'card:fox-1');
  passa(370);
  partida.livre();
  passa(800);
  partida.livre();
  partida.toque(com(mesa, 'owl-0'), 'card:owl-1');
  assert.deepEqual(jogadas().map((j) => j.respostaMs), [null, 800]);
});

test('tocar com a peça ainda em movimento deixa só aquela resposta sem tempo', () => {
  const { partida, mesa, passa, jogadas } = abrir();
  partida.pronto();
  partida.livre();
  passa(500);
  partida.toque(com(mesa, 'fox-0'), 'card:fox-1');
  passa(100);
  partida.toque(com(mesa, 'owl-0'), 'card:fox-0');
  passa(300);
  partida.livre();
  passa(700);
  partida.toque(com(mesa, 'owl-0'), 'card:owl-1');
  assert.deepEqual(jogadas().map((j) => j.respostaMs), [500, null, 700]);
});

test('a pausa durante o exemplo não apaga o tempo de depois', () => {
  const { partida, mesa, passa, jogadas } = abrir();
  partida.pronto();
  partida.ajuda('automatica');
  partida.pausar('botao');
  partida.livre();
  passa(9000);
  partida.retomar('botao');
  partida.livre();
  passa(650);
  partida.toque(com(mesa, 'fox-0'), 'card:fox-1');
  assert.equal(jogadas()[0].respostaMs, 650);
});

test('botão e tela oculta juntos contam uma pausa só', () => {
  const { partida, saida, passa, tipos } = abrir();
  partida.pronto();
  partida.pausar('botao');
  partida.pausar('botao');
  passa(1000);
  partida.pausar('tela-oculta');
  passa(2000);
  partida.retomar('tela-oculta');
  passa(3000);
  partida.retomar('botao');
  passa(500);
  partida.terminar('parou-antes');
  assert.deepEqual(tipos(), ['pronto', 'pausa', 'retomada', 'fim', 'resumo']);
  assert.equal(saida.at(-1).tempoPausadoMs, 6000);
  assert.equal(saida.at(-1).tempoTotalMs, 6500);
});

test('parar durante a pausa conta a pausa até o fim', () => {
  const { partida, saida, passa } = abrir();
  partida.pronto();
  passa(100);
  partida.pausar('tela-oculta');
  passa(900);
  partida.terminar('parou-antes');
  assert.deepEqual([saida.at(-1).tempoTotalMs, saida.at(-1).tempoPausadoMs], [1000, 900]);
});

test('um relógio que volta não faz o tempo voltar', () => {
  const { partida, saida, passa } = abrir();
  partida.pronto();
  passa(500);
  partida.ajuda('pedida');
  passa(-300);
  partida.ajuda('pedida');
  assert.deepEqual(saida.map((e) => e.t), [0, 500, 500]);
});

for (const [nome, jogo, nivel, mudanca, chave, alvo, resultado, tipoDeErro] of [
  ['figura em Pares 1', 'pares', 1, { selected: ['fox-0'] }, 'card:owl-1', 'fox', 'nao-encaixou', 'figura'],
  ['figura em Pares 3', 'pares', 3, { selected: ['door-0'] }, 'card:teeth-1', 'door', 'nao-encaixou', 'figura'],
  ['indefinido em Pares 2', 'pares', 2, { selected: ['fox-0'] }, 'card:bee-1', 'fox', 'nao-encaixou', 'indefinido'],
  ['carta já encontrada', 'pares', 1, { selected: [], matched: ['fox-0', 'fox-1'] }, 'card:fox-0', 'fox', 'ocupado'],
  ['carta encontrada com outra na mão', 'pares', 1, { selected: ['owl-0'], matched: ['fox-0', 'fox-1'] }, 'card:fox-0', 'owl', 'ocupado'],
  ['forma na Estação 1', 'estacao', 1, { choice: 'piece-0' }, 'slot:slot-1', 'piece-0', 'nao-encaixou', 'forma'],
  ['só a cor na Estação 2', 'estacao', 2, { choice: 'piece-0' }, 'slot:slot-1', 'piece-0', 'nao-encaixou', 'indefinido'],
  ['forma e cor na Estação 2', 'estacao', 2, { choice: 'piece-0' }, 'slot:slot-2', 'piece-0', 'nao-encaixou', 'indefinido'],
  ['encaixe sem peça', 'estacao', 1, { choice: null }, 'slot:slot-1', null, 'sem-escolha'],
  ['encaixe cheio', 'estacao', 3, { choice: 'piece-3' }, 'slot:slot-0', 'piece-3', 'ocupado'],
])
  test('classifica ' + nome, () => {
    const { partida, mesa, jogadas, saida } = abrir(jogo, nivel);
    partida.pronto();
    partida.livre();
    partida.toque({ ...mesa, ...mudanca }, chave);
    const tentativa = resultado.endsWith('encaixou');
    const { n, t, tipo, ...resto } = jogadas()[0];
    assert.deepEqual(resto, { alvo, resultado, respostaMs: tentativa ? 0 : null, ...(tipoDeErro && { tipoDeErro }) });
    partida.terminar('parou-antes');
    assert.equal(saida.at(-1).alvos.reduce((soma, a) => soma + a.tentativas, 0), tentativa ? 1 : 0);
  });

for (const [nivel, peca, encaixe] of [[2, 'piece-0', 'slot-2'], [3, 'piece-3', 'slot-4']])
  test(`na Estação ${nivel}, forma só vale quando a cor está certa`, () => {
    const mesa = { ...start('estacao', nivel), choice: peca };
    const { shape, color } = mesa.pieces.find((p) => p.id === peca);
    const outra = ['circle', 'triangle', 'square'].find((s) => s !== shape);
    for (const [forma, cor, tipo] of [[outra, color, 'forma'], [outra, 'outra', 'indefinido'], [shape, 'outra', 'indefinido']]) {
      const slots = mesa.slots.map((s) => (s.id === encaixe ? { ...s, shape: forma, color: cor } : s));
      const { partida, jogadas } = abrir('estacao', nivel, { ...mesa, slots });
      partida.pronto();
      partida.toque({ ...mesa, slots }, 'slot:' + encaixe);
      assert.equal(jogadas()[0].tipoDeErro, tipo, forma + ' ' + cor);
    }
  });

test('acerto depois de um erro tem tempo quando o exemplo já terminou', () => {
  const { partida, mesa, passa, jogadas } = abrir();
  partida.pronto();
  partida.livre();
  passa(300);
  partida.toque(com(mesa, 'fox-0'), 'card:owl-0');
  partida.ajuda('automatica');
  passa(2850);
  partida.livre();
  passa(1200);
  partida.toque(com(mesa, 'fox-0'), 'card:fox-1');
  assert.deepEqual(jogadas().map((j) => j.respostaMs), [300, 1200]);
});

test('ordem existe só no contrato: nenhum toque destes dois jogos gera esse tipo', () => {
  const vistos = new Set();
  for (const nivel of [1, 2, 3]) {
    const pares = start('pares', nivel);
    for (const a of pares.cards) for (const b of pares.cards) vistos.add(lerToque('pares', com(pares, a.id), 'card:' + b.id)?.tipoDeErro);
    const estacao = start('estacao', nivel);
    for (const p of estacao.pieces) for (const s of estacao.slots) vistos.add(lerToque('estacao', { ...estacao, choice: p.id }, 'slot:' + s.id)?.tipoDeErro);
  }
  vistos.delete(undefined);
  assert.deepEqual([...vistos].sort(), ['figura', 'forma', 'indefinido']);
});

test('peças que já vêm no lugar ficam fora do resumo', () => {
  const { partida, saida } = abrir('estacao', 3);
  partida.pronto();
  partida.terminar('parou-antes');
  assert.deepEqual(saida.at(-1).alvos.map((a) => a.alvo), ['piece-3', 'piece-4', 'piece-5']);
});

test('ajuda pedida antes da última tentativa vale mais que a automática', () => {
  const { partida, mesa, saida } = abrir();
  partida.pronto();
  partida.toque(com(mesa, 'owl-0'), 'card:owl-1');
  partida.ajuda('automatica');
  partida.toque(com(mesa, 'fox-0'), 'card:owl-1');
  partida.ajuda('pedida');
  partida.toque(com(mesa, 'fox-0'), 'card:fox-1');
  assert.deepEqual(saida.at(-1).alvos.map((a) => [a.alvo, a.ajudaAntes]), [['fox', 'pedida'], ['owl', 'nenhuma']]);
});

test('a partida nunca passa de 500 eventos nem de 100 kB e ainda entrega o resumo', () => {
  const longo = { toque: (p, mesa) => p.toque(com(mesa, 'fox-0'), 'card:owl-1'), pausa: (p) => { p.pausar('botao'); p.retomar('botao'); } };
  for (const [nome, passo] of Object.entries(longo)) {
    const { partida, mesa, saida, passa } = abrir();
    partida.pronto();
    for (let i = 0; i < 700; i++) { passa(100000); partida.livre(); passo(partida, mesa); }
    const resumo = saida.at(-1);
    assert.equal(resumo.comoTerminou, 'interrompida-por-falha', nome);
    assert.equal(saida.at(-2).tipo, 'fim');
    assert.ok(saida.length - 1 <= limites.eventos, nome + saida.length);
    const bytes = saida.reduce((soma, m) => soma + new TextEncoder().encode(JSON.stringify(m)).length, 0);
    assert.ok(bytes <= limites.bytes, nome + bytes);
    const conta = saida.filter((m) => m.resultado === 'nao-encaixou').length;
    assert.equal(resumo.alvos[0].tentativas, conta);
  }
});

test('o resumo não traz média, nota, posição ou dado pessoal', () => {
  const { partida, saida } = abrir();
  partida.pronto();
  partida.terminar('parou-antes');
  assert.deepEqual(Object.keys(saida.at(-1)).sort(), ['ajudas', 'ajustes', 'alvos', 'caminho', 'comoTerminou', 'formato', 'jogo', 'nivel', 'partida', 'tempoPausadoMs', 'tempoTotalMs', 'versaoDoConteudo', 'versaoDoJogo']);
  assert.deepEqual(Object.keys(saida.at(-1).alvos[0]).sort(), ['ajudaAntes', 'alvo', 'encaixou', 'respostaMs', 'tentativas', 'tiposDeErro']);
});
