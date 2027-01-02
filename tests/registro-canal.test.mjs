import assert from 'node:assert/strict';
import test from 'node:test';
import { esperarAbertura, isolado, validarAbertura } from '../src/registro/canal.mjs';

const abertura = (mudanca = {}) => ({
  formato: 1, partida: '3f0f6c1e-7a52-4c8e-9a55-0b1d8c2e7f10', jogo: 'pares', nivel: 1,
  ajustes: { som: false, musica: false, movimento: false, voz: false, travarNivel: true }, ...mudanca,
});
function janela() {
  const alvo = new EventTarget();
  const parent = {};
  return Object.assign(alvo, { parent, origin: 'null', location: { href: 'https://exemplo.test/jogos/0.3.0/' }, document: { readyState: 'complete' } });
}
function chegar(j, { data = abertura(), source = j.parent, origin = 'https://exemplo.test', ports } = {}) {
  const canal = new MessageChannel();
  const e = new Event('message');
  Object.assign(e, { data, source, origin, ports: ports ?? [canal.port2] });
  j.dispatchEvent(e);
  return canal;
}

test('aceita a abertura do contrato', () => assert.deepEqual(validarAbertura(abertura()), abertura()));
for (const [nome, dados] of [
  ['nulo', null], ['texto', 'pares'], ['outro formato', abertura({ formato: 2 })],
  ['partida sem UUID', abertura({ partida: 'maria' })], ['partida em lista', abertura({ partida: [abertura().partida] })],
  ['jogo livre', abertura({ jogo: 'jardim' })], ['jogo herdado', abertura({ jogo: 'constructor' })], ['nível 4', abertura({ nivel: 4 })],
  ['nível em texto', abertura({ nivel: '1' })], ['nome de pessoa', abertura({ nome: 'Fulano' })],
  ['ajuste faltando', abertura({ ajustes: { som: true } })],
  ['ajuste que não é sim ou não', abertura({ ajustes: { ...abertura().ajustes, som: 1 } })],
  ['ajuste a mais', abertura({ ajustes: { ...abertura().ajustes, idade: true } })],
  ['nível destravado', abertura({ ajustes: { ...abertura().ajustes, travarNivel: false } })],
])
  test('recusa ' + nome, () => assert.equal(validarAbertura(dados), null));

for (const [nome, falha] of [
  ['outra janela', { source: {} }], ['outro endereço', { origin: 'https://outro.test' }], ['origem nula', { origin: 'null' }],
  ['mensagem sem canal', { ports: [] }], ['dados inválidos', { data: { formato: 1 } }],
])
  test('ignora ' + nome + ' e segue avulso', async () => {
    const j = janela();
    let abriu = 0;
    await new Promise((desistir) => {
      esperarAbertura({ janela: j, prazo: 5, desistir, abrir: () => abriu++ });
      chegar(j, falha).port1.close();
    });
    assert.equal(abriu, 0);
  });

test('usa só o canal recebido, troca de partida por ele e ignora repetição', async () => {
  const j = janela();
  const abertas = [];
  const fim = Promise.withResolvers();
  esperarAbertura({
    janela: j, prazo: 5, desistir: () => assert.fail('desistiu'),
    abrir(a, emitir) { abertas.push(a.partida); emitir({ eco: a.partida }); },
  });
  const canal = chegar(j);
  chegar(j, { data: abertura({ partida: '11111111-1111-4111-8111-111111111111' }) }).port1.close();
  const outra = '22222222-2222-4222-8222-222222222222';
  const ecos = [];
  canal.port1.onmessage = ({ data }) => { ecos.push(data.eco); if (data.eco === outra) fim.resolve(); };
  canal.port1.postMessage(abertura());
  canal.port1.postMessage({ lixo: true });
  canal.port1.postMessage(abertura({ partida: outra }));
  await fim.promise;
  canal.port1.close();
  assert.deepEqual(abertas, [abertura().partida, outra]);
  assert.deepEqual(ecos, abertas);
});

test('uma abertura atrasada ainda vale', async () => {
  const j = janela();
  let aberta;
  await new Promise((desistir) => esperarAbertura({ janela: j, prazo: 1, desistir, abrir: (a) => { aberta = a; } }));
  chegar(j).port1.close();
  assert.equal(aberta.jogo, 'pares');
});

const semRegistro = (mudanca = {}) => ({ jogo: 'estacao', nivel: 2, ajustes: { ...abertura().ajustes, som: true }, ...mudanca });
const sem = (objeto, campo) => Object.fromEntries(Object.entries(objeto).filter(([nome]) => nome !== campo));

test('aceita a abertura sem registro nos dois jogos', () => {
  for (const jogo of ['pares', 'estacao'])
    for (const nivel of [1, 2, 3]) assert.deepEqual(validarAbertura(semRegistro({ jogo, nivel })), semRegistro({ jogo, nivel }));
});
for (const [nome, partida] of [['vazia', ''], ['nula', null], ['indefinida', undefined], ['que não é UUID', 'abc'], ['falsa', false], ['zero', 0]])
  test('partida presente e ' + nome + ' é recusada, e não vira jogo sem registro', () => {
    assert.equal(validarAbertura(semRegistro({ partida })), null);
    assert.equal(validarAbertura(abertura({ partida })), null);
    assert.equal(validarAbertura({ ...semRegistro({ partida }), formato: 1 }), null);
  });
test('partida válida sem formato é recusada', () => assert.equal(validarAbertura(semRegistro({ partida: abertura().partida })), null));
test('formato sem partida é recusado', () => assert.equal(validarAbertura(semRegistro({ formato: 1 })), null));
test('campo registro não existe no contrato', () => {
  for (const registro of [true, false]) {
    assert.equal(validarAbertura(semRegistro({ registro })), null);
    assert.equal(validarAbertura(abertura({ registro })), null);
  }
});
for (const [modo, base] of [['com registro', abertura()], ['sem registro', semRegistro()]]) {
  for (const campo of Object.keys(base))
    // Tirar só a partida de uma abertura registrada também deixa o formato sobrando.
    test(`abertura ${modo} sem ${campo} é recusada`, () => assert.equal(validarAbertura(sem(base, campo)), null));
  for (const campo of Object.keys(base.ajustes))
    test(`abertura ${modo} sem o ajuste ${campo} é recusada`, () =>
      assert.equal(validarAbertura({ ...base, ajustes: sem(base.ajustes, campo) }), null));
  for (const [nome, mudanca] of [
    ['campo extra', { nome: 'Fulano' }], ['ajuste extra', { ajustes: { ...base.ajustes, volume: true } }],
    ['jogo desconhecido', { jogo: 'jardim' }], ['jogo nulo', { jogo: null }], ['nível 0', { nivel: 0 }], ['nível 1,5', { nivel: 1.5 }],
    ['ajustes nulos', { ajustes: null }], ['ajuste em texto', { ajustes: { ...base.ajustes, som: 'sim' } }],
    ['nível destravado', { ajustes: { ...base.ajustes, travarNivel: false } }],
  ])
    test(`abertura ${modo} com ${nome} é recusada`, () => assert.equal(validarAbertura({ ...base, ...mudanca }), null));
}

test('sem registro, com ou sem porta, abre sem dar por onde emitir', async () => {
  for (const ports of [undefined, []]) {
    const j = janela();
    const abertas = [];
    esperarAbertura({ janela: j, prazo: 1, desistir: () => assert.fail('desistiu'), abrir: (...a) => abertas.push(a) });
    const canal = chegar(j, { data: semRegistro(), ports });
    await new Promise((r) => setTimeout(r, 10));
    canal.port1.close();
    assert.deepEqual(abertas, [[semRegistro(), null]]);
  }
});
test('registrada sem porta é recusada, e não vira jogo sem registro', async () => {
  const j = janela();
  let abriu = 0;
  await new Promise((desistir) => {
    esperarAbertura({ janela: j, prazo: 5, desistir, abrir: () => abriu++ });
    chegar(j, { ports: [] }).port1.close();
  });
  assert.equal(abriu, 0);
});
for (const [nome, falha] of [['outra janela', { source: {} }], ['outro endereço', { origin: 'https://outro.test' }], ['duas portas', { ports: [{}, {}] }]])
  test('sem registro, recusa ' + nome, async () => {
    const j = janela();
    let abriu = 0;
    await new Promise((desistir) => {
      esperarAbertura({ janela: j, prazo: 5, desistir, abrir: () => abriu++ });
      chegar(j, { data: semRegistro(), ...falha }).port1.close();
    });
    assert.equal(abriu, 0);
  });
test('aberta sem porta, a página pai ainda troca de nível e pode passar a registrar', async () => {
  const j = janela();
  const abertas = [];
  esperarAbertura({ janela: j, prazo: 1, desistir: () => assert.fail('desistiu'), abrir: (a, emitir) => abertas.push([a.nivel, typeof emitir]) });
  chegar(j, { data: semRegistro({ nivel: 1 }), ports: [] }).port1.close();
  chegar(j, { data: semRegistro({ nivel: 3 }), ports: [] }).port1.close();
  const canal = chegar(j);
  // Com um canal aberto, a janela não manda mais.
  chegar(j, { data: semRegistro({ nivel: 2 }), ports: [] }).port1.close();
  canal.port1.postMessage(semRegistro({ nivel: 2 }));
  canal.port1.postMessage(semRegistro({ nivel: 2, partida: null }));
  await new Promise((r) => setTimeout(r, 20));
  canal.port1.close();
  assert.deepEqual(abertas, [[1, 'object'], [3, 'object'], [1, 'function'], [2, 'object']]);
});

test('só há registro em moldura isolada', () => {
  const pai = {};
  assert.equal(isolado({ parent: pai, origin: 'null' }), true);
  assert.equal(isolado({ parent: pai, origin: 'https://exemplo.test' }), false);
  const solta = { origin: 'null' };
  solta.parent = solta;
  assert.equal(isolado(solta), false);
});

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
function escuta(opcoes = {}) {
  const j = janela(), fatos = [];
  esperarAbertura({
    janela: j, prazo: 20, desistir: () => fatos.push('desistiu'), recusar: () => fatos.push('recusou'),
    abrir: (a) => fatos.push('abriu ' + a.nivel), ...opcoes,
  });
  const mandar = (dados) => chegar(j, { ports: [], ...dados }).port1.close();
  return { fatos, mandar };
}
test('a recusa avisa na hora e dispensa o prazo', async () => {
  const { fatos, mandar } = escuta();
  mandar({ data: semRegistro({ partida: null }) });
  assert.deepEqual(fatos, ['recusou']);
  await espera(40);
  assert.deepEqual(fatos, ['recusou']);
  mandar({ data: semRegistro({ nivel: 3 }) });
  assert.deepEqual(fatos, ['recusou', 'abriu 3']);
});
test('mensagem de outra janela ou de outro endereço não conta como recusa', async () => {
  const { fatos, mandar } = escuta();
  mandar({ data: null, source: {} });
  mandar({ data: null, origin: 'https://outro.test' });
  assert.deepEqual(fatos, []);
  await espera(40);
  assert.deepEqual(fatos, ['desistiu']);
});
test('recusa depois de uma abertura válida não chama nada', async () => {
  const { fatos, mandar } = escuta();
  mandar({ data: semRegistro({ nivel: 1 }) });
  mandar({ data: semRegistro({ nivel: 9 }) });
  mandar({ data: abertura() });
  mandar({ data: semRegistro(), ports: [{}, {}] });
  await espera(40);
  assert.deepEqual(fatos, ['abriu 1']);
});
test('sem tratar recusa, como no avulso, vale o prazo', async () => {
  const { fatos, mandar } = escuta({ recusar: undefined });
  mandar({ data: null });
  assert.deepEqual(fatos, []);
  await espera(40);
  assert.deepEqual(fatos, ['desistiu']);
});
