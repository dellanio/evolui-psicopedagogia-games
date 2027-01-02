// Plays the recorded package inside a real sandboxed frame, in the 3D scene and
// in the accessible list, and compares every summary with the expected one.
// Usage: node scripts/pacote.mjs && node scripts/registro-check.mjs [roteiros|bordas] [filtro]
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { servir } from './demo-registro.mjs';
import { versaoDoJogo } from '../src/registro/versao.mjs';
import { chaves, comparavel, esperado, roteiros } from '../tests/registro-roteiros.mjs';

const args = ['--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
if (process.env.CHROMIUM_PATH) args.push('--no-sandbox');
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args });
const servidor = await servir();
const endereco = servidor.url + 'jogos/' + versaoDoJogo + '/index.html';
const quieto = { som: false, musica: false, movimento: false, voz: false, travarNivel: true };

// Uma página pai mínima. `recebidas` é o canal; `soltas`, tudo que vier por fora dele.
// O navegador reclama de foco sem gesto, porque aqui os toques são simulados.
const esperados = /focus-without-user-activation|Blocked autofocusing/;
async function abrirPai({ semWebGL = false, sandbox = 'allow-scripts', viewport = { width: 1180, height: 820 } } = {}) {
  const contexto = await navegador.newContext({ viewport, reducedMotion: 'no-preference' });
  if (semWebGL)
    await contexto.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (tipo, ...resto) {
        return String(tipo).startsWith('webgl') ? null : original.call(this, tipo, ...resto);
      };
    });
  const pagina = await contexto.newPage();
  const erros = [], pedidos = [];
  pagina.on('pageerror', (e) => erros.push(e.message));
  pagina.on('console', (m) => {
    if (m.type() !== 'error' || esperados.test(m.text()) || /favicon/.test(m.location().url)) return;
    if (!semWebGL || !/Error creating WebGL context/.test(m.text())) erros.push(m.text());
  });
  pagina.on('request', (r) => { if (/^https?:/.test(r.url())) pedidos.push(r.url()); });
  await pagina.goto(servidor.url + 'demo.css');
  await pagina.setContent('<body style="margin:0"></body>');
  await pagina.evaluate(({ endereco, sandbox }) => {
    window.recebidas = [];
    window.soltas = [];
    window.addEventListener('message', (e) => soltas.push(e.data));
    window.moldura = Object.assign(document.createElement('iframe'), { style: 'border:0;width:100vw;height:100vh' });
    moldura.setAttribute('sandbox', sandbox);
    moldura.src = endereco;
    window.carregada = new Promise((pronta) => { moldura.onload = pronta; });
    document.body.append(moldura);
    window.abrir = (jogo, nivel, ajustes) => {
      const abertura = { formato: 1, partida: crypto.randomUUID(), jogo, nivel, ajustes };
      if (window.porta) porta.postMessage(abertura);
      else {
        const canal = new MessageChannel();
        window.porta = canal.port1;
        porta.onmessage = (e) => recebidas.push(e.data);
        moldura.contentWindow.postMessage(abertura, '*', [canal.port2]);
      }
      return abertura.partida;
    };
  }, { endereco, sandbox });
  await pagina.evaluate(() => carregada);
  const quadro = pagina.frames()[1];
  const recebidas = () => pagina.evaluate(() => recebidas);
  const espera = (fn, arg) => pagina.waitForFunction(fn, arg, { timeout: 45000 });
  return {
    contexto, pagina, quadro, erros, pedidos, recebidas,
    async iniciar(jogo, nivel, ajustes = quieto) {
      const antes = (await recebidas()).filter((m) => m.tipo === 'pronto').length;
      const id = await pagina.evaluate((a) => abrir(...a), [jogo, nivel, ajustes]);
      await espera((n) => recebidas.filter((m) => m.tipo === 'pronto').length > n, antes);
      return id;
    },
    resumo: (id) => espera((id) => recebidas.find((m) => m.partida === id), id).then((r) => r.jsonValue()),
    // Espera dois quadros entre toques, para a mesa voltar a aceitar jogada.
    tocar: (lista) => quadro.evaluate(async (lista) => {
      for (const chave of lista) {
        const [tipo, id] = chave.split(':');
        const alvo = document.querySelector(`[data-key="${chave}"]`) || document.querySelector(`#game-board [data-${tipo}="${id}"]`);
        if (!alvo || alvo.disabled) throw Error('Alvo indisponível: ' + chave);
        alvo.click();
        for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
      }
    }, lista),
    clicar: (seletor) => quadro.evaluate((s) => document.querySelector(s).click(), seletor),
    ocultar: (sim) => quadro.evaluate((sim) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => sim });
      document.dispatchEvent(new Event('visibilitychange'));
    }, sim),
  };
}

// Na cena sem animação, o exemplo fica parado até o próximo toque: a resposta
// seguinte a um exemplo não tem tempo. Na lista não há exemplo.
function temposEsperados(eventos) {
  let semTempo = false;
  const nulos = [];
  for (const e of eventos) {
    if (e.tipo === 'ajuda') semTempo = true;
    if (e.tipo !== 'jogada' || !e.resultado.endsWith('encaixou')) continue;
    nulos.push(semTempo);
    semTempo = false;
  }
  return nulos;
}
async function conferirRoteiros(jogo, caminho, de, ate) {
  // Tela pequena: aqui só importa a sequência, e a cena é desenhada sem placa de vídeo.
  const pai = await abrirPai({ semWebGL: caminho === 'lista', viewport: { width: 480, height: 360 } });
  for (const [nivel, toques, alvos, semEscolha = 0] of roteiros[jogo].slice(de, ate)) {
    const nome = [jogo, caminho, nivel, toques].join(' ');
    const inicio = (await pai.recebidas()).length;
    const id = await pai.iniciar(jogo, nivel);
    await pai.tocar(chaves(jogo, toques));
    const alvo = esperado(jogo, alvos);
    if (alvo.comoTerminou !== 'completa') await pai.clicar(caminho === 'cena' ? '[data-tool=back]' : '#stop-list');
    const resumo = await pai.resumo(id);
    assert.deepEqual(comparavel(resumo), alvo, nome);
    assert.equal(resumo.caminho, caminho, nome);
    const eventos = (await pai.recebidas()).slice(inicio, -1);
    assert.deepEqual(eventos.map((e) => e.n), eventos.map((_, i) => i + 1), nome);
    assert.equal(eventos.filter((e) => e.resultado === 'sem-escolha').length, semEscolha, nome);
    const jogadas = eventos.filter((e) => e.tipo === 'jogada' && e.resultado.endsWith('encaixou'));
    assert.deepEqual(jogadas.map((j) => j.respostaMs === null), temposEsperados(eventos), nome);
    assert.ok(eventos.every((e, i) => !i || e.t >= eventos[i - 1].t), nome);
    if (caminho === 'lista') assert.deepEqual(resumo.ajudas, { pedidas: 0, automaticas: 0 }, nome);
  }
  assert.deepEqual(pai.erros, []);
  await pai.contexto.close();
  console.log('ok roteiros', de + 1, 'a', ate, jogo, caminho);
}

const bordas = {
  async 'pausa, tela oculta e ajuda pedida na cena'() {
    const pai = await abrirPai();
    const id = await pai.iniciar('pares', 1);
    await pai.clicar('[data-tool=pause]');
    await pai.ocultar(true);
    await pai.pagina.waitForTimeout(300);
    await pai.ocultar(false);
    assert.equal(await pai.quadro.locator('#room-panel a, #room-panel input, #room-panel select').count(), 0);
    await pai.clicar('#resume-game');
    await pai.ocultar(true);
    await pai.ocultar(false);
    await pai.clicar('[data-tool=help]');
    await pai.tocar(chaves('pares', 'f0 f1 o0 o1'));
    const resumo = await pai.resumo(id);
    const eventos = (await pai.recebidas()).filter((m) => m.tipo);
    assert.deepEqual(eventos.map((e) => e.motivo ?? e.ajuda ?? e.tipo), ['pronto', 'automatica', 'botao', 'botao', 'tela-oculta', 'tela-oculta', 'pedida', 'jogada', 'jogada', 'completa']);
    assert.ok(resumo.tempoPausadoMs >= 300 && resumo.tempoPausadoMs < resumo.tempoTotalMs);
    assert.deepEqual(resumo.ajudas, { pedidas: 1, automaticas: 1 });
    return pai;
  },
  async 'pausa na lista e toque em par já encontrado'() {
    const pai = await abrirPai({ semWebGL: true });
    const id = await pai.iniciar('pares', 1);
    await pai.tocar(['card:fox-0', 'card:fox-1', 'card:fox-0', 'card:owl-0']);
    await pai.clicar('#pause-game');
    await pai.clicar('#resume-game');
    await pai.tocar(['card:owl-1']);
    const resumo = await pai.resumo(id);
    assert.deepEqual(resumo.alvos.map((a) => a.respostaMs.map((ms) => ms === null)), [[false], [true]]);
    const jogadas = (await pai.recebidas()).filter((m) => m.tipo === 'jogada');
    assert.deepEqual(jogadas.map((j) => j.resultado), ['encaixou', 'ocupado', 'encaixou']);
    return pai;
  },
  async 'troca de nível e recomeço encerram a partida anterior'() {
    const pai = await abrirPai();
    const primeira = await pai.iniciar('estacao', 1);
    await pai.tocar(['piece:piece-0', 'slot:slot-0']);
    const segunda = await pai.iniciar('estacao', 2);
    const terceira = await pai.iniciar('estacao', 2);
    await pai.iniciar('pares', 3);
    const tudo = await pai.recebidas();
    for (const id of [primeira, segunda, terceira]) {
      const i = tudo.findIndex((m) => m.partida === id);
      assert.equal(tudo[i].comoTerminou, 'parou-antes');
      assert.equal(tudo[i - 1].tipo, 'fim');
      assert.deepEqual([tudo[i + 1].tipo, tudo[i + 1].n, tudo[i + 1].t], ['pronto', 1, 0]);
    }
    assert.equal(tudo.find((m) => m.partida === primeira).alvos[0].tentativas, 1);
    assert.equal(await pai.quadro.locator('[data-tool=level], [data-tool=again], select, a:not(.skip)').count(), 0);
    return pai;
  },
  async 'aberturas seguidas não misturam partidas'() {
    const pai = await abrirPai();
    await pai.pagina.evaluate((a) => { for (const n of [1, 2, 3]) abrir('pares', n, a); }, quieto);
    await pai.pagina.waitForFunction(() => recebidas.some((m) => m.tipo === 'ajuda'), null, { timeout: 45000 });
    await pai.pagina.waitForTimeout(600);
    const prontos = (await pai.recebidas()).filter((m) => m.tipo === 'pronto');
    assert.deepEqual(prontos.map((p) => p.nivel), [3]);
    assert.equal(await pai.quadro.locator('canvas').count(), 1);
    return pai;
  },
  async 'fechamento no meio não manda resumo'() {
    const pai = await abrirPai();
    await pai.iniciar('pares', 1);
    await pai.tocar(chaves('pares', 'f0 f1'));
    await pai.pagina.evaluate(() => moldura.remove());
    await pai.pagina.waitForTimeout(300);
    // O navegador pode avisar que a tela sumiu antes de fechar. O fim nunca chega.
    const tipos = (await pai.recebidas()).map((m) => m.tipo);
    assert.deepEqual(tipos.slice(0, 3), ['pronto', 'ajuda', 'jogada']);
    assert.ok(tipos.slice(3).every((t) => t === 'pausa'));
    return pai;
  },
  async 'segue sem rede depois de abrir, com som, música e animação'() {
    const pai = await abrirPai();
    const ajustes = { ...quieto, som: true, musica: true, movimento: true };
    const primeira = await pai.iniciar('pares', 1, ajustes);
    await pai.contexto.setOffline(true);
    pai.pedidos.length = 0;
    // Toque de verdade, depois de o exemplo animado terminar.
    await pai.pagina.waitForTimeout(6000);
    for (const chave of chaves('pares', 'f0 f1')) await pai.quadro.locator(`[data-key="${chave}"]`).click();
    await pai.pagina.waitForTimeout(1500);
    for (const chave of chaves('pares', 'o0 o1')) await pai.quadro.locator(`[data-key="${chave}"]`).click();
    const resumo = await pai.resumo(primeira);
    for (const a of resumo.alvos) assert.ok(a.respostaMs[0] > 0, JSON.stringify(a));
    const segunda = await pai.iniciar('estacao', 1);
    await pai.tocar(chaves('estacao', '0 >0 1 >1 2 >2'));
    assert.equal((await pai.resumo(segunda)).comoTerminou, 'completa');
    assert.deepEqual(pai.pedidos, []);
    return pai;
  },
  async 'perder a cena encerra por falha'() {
    const pai = await abrirPai();
    const id = await pai.iniciar('pares', 1);
    await pai.quadro.evaluate(() => document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
    assert.equal((await pai.resumo(id)).comoTerminou, 'interrompida-por-falha');
    await pai.quadro.locator('.registro-fim').waitFor();
    return pai;
  },
  async 'parar mostra a despedida, sem voltar à sala'() {
    const pai = await abrirPai();
    const id = await pai.iniciar('pares', 1);
    await pai.clicar('[data-tool=pause]');
    await pai.clicar('#stop-game');
    assert.equal((await pai.resumo(id)).comoTerminou, 'parou-antes');
    await pai.quadro.locator('.registro-fim').waitFor();
    assert.equal(await pai.quadro.locator('canvas, button:visible').count(), 0);
    return pai;
  },
  async 'avulso em moldura sem abertura, e abertura atrasada'() {
    const pai = await abrirPai();
    await pai.quadro.locator('#world canvas').waitFor({ timeout: 45000 });
    await pai.quadro.locator('#evolui-loading').waitFor({ state: 'hidden', timeout: 45000 });
    await pai.clicar('[data-game=pares]');
    await pai.quadro.locator('.toy-controls[data-ready=true]').waitFor({ timeout: 45000 });
    assert.equal(await pai.quadro.locator('[data-tool]').count(), 5);
    await pai.tocar(chaves('pares', 'f0 f1'));
    assert.deepEqual(await pai.pagina.evaluate(() => [soltas, recebidas]), [[], []]);
    const id = await pai.iniciar('pares', 1);
    await pai.tocar(chaves('pares', 'f0 f1 o0 o1'));
    assert.equal((await pai.resumo(id)).comoTerminou, 'completa');
    assert.deepEqual(await pai.pagina.evaluate(() => soltas), []);
    return pai;
  },
  async 'moldura com acesso à página pai não registra'() {
    const pai = await abrirPai({ sandbox: 'allow-scripts allow-same-origin' });
    await pai.pagina.evaluate((a) => abrir('pares', 1, a), quieto);
    await pai.quadro.locator('#world canvas').waitFor({ timeout: 45000 });
    await pai.clicar('[data-game=pares]');
    await pai.quadro.locator('.toy-controls[data-ready=true]').waitFor({ timeout: 45000 });
    await pai.tocar(chaves('pares', 'f0 f1'));
    assert.deepEqual(await pai.pagina.evaluate(() => [soltas, recebidas]), [[], []]);
    return pai;
  },
  async 'a moldura registrada não tem armazenamento'() {
    const pai = await abrirPai();
    await pai.iniciar('pares', 1);
    assert.equal(await pai.quadro.evaluate(() => { try { return String(localStorage); } catch (e) { return e.name; } }), 'SecurityError');
    return pai;
  },
};
const falhas = [];
async function rodar(nome, fn) {
  try { await fn(); } catch (e) { falhas.push(nome); console.log('FALHOU', nome, e.message.slice(0, 900)); }
}
// Um segundo argumento roda só uma parte: 'pares cena 16' ou o nome de uma borda.
const [parte, filtro] = process.argv.slice(2);
try {
  if (parte !== 'bordas')
    await Promise.all(
      Object.keys(roteiros).flatMap((jogo) =>
        [['lista', 0, 30], ['cena', 0, 15], ['cena', 15, 30]].map(([caminho, de, ate]) => {
          const nome = [jogo, caminho, de + 1].join(' ');
          if (filtro && nome !== filtro) return;
          return rodar(nome, () => conferirRoteiros(jogo, caminho, de, ate));
        }),
      ),
    );
  if (parte !== 'roteiros')
    for (const [nome, fn] of Object.entries(bordas)) {
      if (filtro && !nome.includes(filtro)) continue;
      await rodar(nome, async () => {
        const pai = await fn();
        assert.deepEqual(pai.erros, []);
        await pai.contexto.close();
        console.log('ok', nome);
      });
    }
} finally {
  await navegador.close();
  servidor.fechar();
}
if (falhas.length) process.exitCode = 1;
else console.log('OK. Registro conferido na moldura isolada.');
