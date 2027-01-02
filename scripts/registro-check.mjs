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
async function abrirPai({ marca = true, busca = '', semWebGL = false, preferencias = false, sandbox = 'allow-scripts', viewport = { width: 1180, height: 820 } } = {}) {
  const contexto = await navegador.newContext({ viewport, reducedMotion: 'no-preference' });
  if (semWebGL)
    await contexto.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (tipo, ...resto) {
        return String(tipo).startsWith('webgl') ? null : original.call(this, tipo, ...resto);
      };
    });
  // Um armazenamento que funciona e já tem preferências, para provar que elas não
  // são usadas. Sem isto a moldura isolada nem consegue abrir o armazenamento.
  if (preferencias)
    await contexto.addInitScript((dados) => {
      window.acessos = [];
      const falso = {
        getItem: (nome) => (acessos.push('ler ' + nome), nome === 'evolui-settings' ? dados : null),
        setItem: (nome) => { acessos.push('gravar ' + nome); },
      };
      Object.defineProperty(window, 'localStorage', { configurable: true, get: () => falso });
    }, JSON.stringify({ level: 3, motion: true, animate: true, sound: true, music: true }));
  // Sem a marca do pacote, a mesma página é o jogo avulso.
  if (!marca)
    await contexto.addInitScript(() => {
      const o = new MutationObserver(() => {
        if (!document.body) return;
        document.body.removeAttribute('data-pacote');
        o.disconnect();
      });
      o.observe(document, { childList: true, subtree: true });
    });
  // O que ficou na tela, depois de cada quadro pintado, e qualquer pedaço da escola
  // que tenha entrado na página, mesmo entre dois quadros.
  await contexto.addInitScript(() => {
    const ver = (s) => document.querySelector(s)?.checkVisibility();
    window.telas = [];
    window.escola = [];
    window.textos = new Set();
    window.tela = () => ver('#evolui-loading') ? 'carregando' : ver('.registro-neutra') ? 'neutra'
      : document.querySelector('.toy-controls[data-ready=true]') || ver('.registro-lista') ? 'jogo' : ver('.registro-fim') ? 'fim' : 'outra';
    const canal = new MessageChannel();
    canal.port1.onmessage = () => {
      if (!document.getElementById('app')) return;
      if (telas.at(-1) !== tela()) telas.push(tela());
      if (ver('#loading-message')) textos.add(document.querySelector('#loading-message').textContent);
    };
    const pedir = window.requestAnimationFrame.bind(window);
    const quadro = () => { canal.port2.postMessage(0); pedir(quadro); };
    quadro();
    new MutationObserver(() => {
      for (const s of ['#world', '[data-game]', '.topbar', '.catalog-grid', '#room-panel', '#level', '.imitar-link', '.imitar-loading'])
        if (document.querySelector(s) && !escola.includes(s)) escola.push(s);
    }).observe(document, { childList: true, subtree: true, attributes: true });
  });
  // A cena só pede quadros enquanto algo se mexe: conta os pedidos para saber que parou.
  await contexto.addInitScript(() => {
    const { requestAnimationFrame: pedir, cancelAnimationFrame: cancelar } = window;
    window.pendentes = new Set();
    window.ultimoQuadro = 0;
    window.requestAnimationFrame = (fn) => {
      const id = pedir.call(window, (t) => {
        pendentes.delete(id);
        try { fn(t); } finally { window.ultimoQuadro = performance.now(); }
      });
      pendentes.add(id);
      return id;
    };
    window.cancelAnimationFrame = (id) => { pendentes.delete(id); cancelar.call(window, id); };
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
    // Manda qualquer coisa pela janela, com zero ou mais portas.
    window.mandar = (dados, portas = 0) => {
      const canais = Array.from({ length: portas }, () => new MessageChannel());
      for (const c of canais) c.port1.onmessage = (e) => recebidas.push(e.data);
      moldura.contentWindow.postMessage(dados, '*', canais.map((c) => c.port2));
      window.ultimaPorta = canais[0]?.port1;
    };
  }, { endereco: endereco + busca, sandbox });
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
    telas: () => quadro.evaluate(() => telas),
    textos: () => quadro.evaluate(() => [...textos]),
    chegarEm: (nome) => quadro.waitForFunction((nome) => telas.at(-1) === nome, nome, { timeout: 45000 }),
    // Nada da escola entrou na página e nada saiu dela.
    async limpo() {
      assert.deepEqual(await quadro.evaluate(() => escola), []);
      assert.deepEqual(await pagina.evaluate(() => [soltas, recebidas]), [[], []]);
    },
    async neutra() {
      await quadro.waitForFunction(() => telas.at(-1) === 'neutra', null, { timeout: 45000 });
      const texto = await quadro.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim());
      assert.equal(texto, 'Não foi possível abrir o jogo. Chame a pessoa que está com você.');
      assert.equal(await quadro.evaluate(() => [...document.querySelectorAll('a, button, input, select, canvas, dialog')].filter((e) => e.checkVisibility()).length), 0);
    },
    mandar: (dados, portas) => pagina.evaluate((a) => mandar(...a), [dados, portas]),
    parada: () => quadro.waitForFunction(() => ultimoQuadro && !pendentes.size && performance.now() - ultimoQuadro > 400, null, { timeout: 45000, polling: 100 }),
    // Sem registro não há `pronto`: quem espera olha a tela.
    naTela: (nivel, jogo) => quadro.waitForFunction(([jogo, nivel]) => {
      const tem = (tipo, id) => !!document.querySelector(`[data-key="${tipo}:${id}"], #game-board [data-${tipo}="${id}"]`);
      const visto = jogo === 'pares'
        ? (tem('card', 'door-0') ? 3 : tem('card', 'bee-0') ? 2 : tem('card', 'fox-0') ? 1 : 0)
        : (tem('slot', 'slot-5') ? 3 : tem('slot', 'slot-3') ? 2 : tem('slot', 'slot-0') ? 1 : 0);
      return visto === nivel && !!document.querySelector('.toy-controls[data-ready=true], .registro-lista');
    }, [jogo, nivel], { timeout: 45000 }),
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
  async 'sem abertura: carregamento, tela neutra no prazo e jogo atrasado'() {
    const pai = await abrirPai();
    await pai.neutra();
    assert.deepEqual(await pai.telas(), ['carregando', 'neutra']);
    assert.ok((await pai.textos()).every((t) => !/escola/i.test(t)), String(await pai.textos()));
    // Teclado e toque não trazem a escola nem os ajustes.
    await pai.quadro.locator('body').click();
    for (const tecla of ['Escape', 'Tab', 'Enter', 'Escape']) await pai.pagina.keyboard.press(tecla);
    await pai.pagina.waitForTimeout(500);
    await pai.neutra();
    await pai.limpo();
    // A abertura atrasada troca a tela neutra pelo jogo, e o registro é o normal.
    const id = await pai.iniciar('pares', 1);
    await pai.chegarEm('jogo');
    await pai.tocar(chaves('pares', 'f0 f1 o0 o1'));
    const resumo = await pai.resumo(id);
    assert.equal(resumo.comoTerminou, 'completa');
    assert.deepEqual(await pai.telas(), ['carregando', 'neutra', 'carregando', 'jogo']);
    const eventos = (await pai.recebidas()).filter((m) => m.tipo);
    assert.deepEqual([eventos[0].tipo, eventos[0].n, eventos[0].t], ['pronto', 1, 0]);
    assert.deepEqual(await pai.pagina.evaluate(() => soltas), []);
    return pai;
  },
  async 'jogo atrasado sem registro troca a tela neutra na lista'() {
    const pai = await abrirPai({ semWebGL: true });
    await pai.neutra();
    await pai.limpo();
    await pai.mandar({ jogo: 'estacao', nivel: 1, ajustes: quieto });
    await pai.chegarEm('jogo');
    assert.deepEqual(await pai.telas(), ['carregando', 'neutra', 'carregando', 'jogo']);
    assert.deepEqual(await pai.pagina.evaluate(() => [soltas, recebidas]), [[], []]);
    return pai;
  },
  async 'abertura dentro do prazo vai do carregamento direto ao jogo'() {
    const pai = await abrirPai();
    await pai.pagina.waitForTimeout(400);
    await pai.limpo();
    assert.deepEqual(await pai.telas(), ['carregando']);
    await pai.iniciar('pares', 2);
    await pai.chegarEm('jogo');
    assert.deepEqual(await pai.telas(), ['carregando', 'jogo']);
    return pai;
  },
  async 'endereço com busca não escapa da espera'() {
    const pai = await abrirPai({ busca: '?jogo=mestre-mandou#atlas' });
    await pai.neutra();
    assert.deepEqual(await pai.telas(), ['carregando', 'neutra']);
    await pai.limpo();
    return pai;
  },
  async 'recusa durante a partida registrada preserva a partida'() {
    const pai = await abrirPai();
    const id = await pai.iniciar('pares', 1);
    await pai.tocar(chaves('pares', 'f0 f1'));
    const antes = (await pai.recebidas()).length;
    const ruim = { formato: 1, partida: '', jogo: 'estacao', nivel: 1, ajustes: quieto };
    for (const dados of [ruim, { ...ruim, partida: id }, { jogo: 'estacao', nivel: 9, ajustes: quieto }, null, 'oi']) {
      await pai.pagina.evaluate((d) => porta.postMessage(d), dados);
      await pai.mandar(dados, 1);
      await pai.mandar(dados);
    }
    await pai.pagina.waitForTimeout(1500);
    assert.equal((await pai.recebidas()).length, antes);
    assert.deepEqual(await pai.quadro.evaluate(() => telas.at(-1)), 'jogo');
    await pai.tocar(chaves('pares', 'o0 o1'));
    const resumo = await pai.resumo(id);
    assert.deepEqual(resumo.alvos.map((a) => [a.alvo, a.tentativas]), [['fox', 1], ['owl', 1]]);
    const eventos = (await pai.recebidas()).filter((m) => m.tipo);
    assert.deepEqual(eventos.map((e) => e.n), eventos.map((_, i) => i + 1));
    assert.deepEqual(await pai.pagina.evaluate(() => soltas), []);
    return pai;
  },
  async 'recusa durante o carregamento e a partida sem registro preserva o jogo'() {
    const pai = await abrirPai({ semWebGL: true });
    const certa = { jogo: 'pares', nivel: 1, ajustes: quieto };
    // O navegador só deixa a moldura mover o foco depois de um toque de verdade.
    await pai.pagina.mouse.click(300, 300);
    await pai.pagina.evaluate(([certa, ruim]) => { mandar(certa); mandar(ruim); mandar(ruim, 1); }, [certa, { ...certa, partida: null }]);
    await pai.naTela(1, 'pares');
    await pai.quadro.waitForFunction(() => document.activeElement?.id === 'game-title');
    await pai.tocar(chaves('pares', 'f0 f1'));
    await pai.mandar({ ...certa, nivel: 7 });
    await pai.pagina.waitForTimeout(1500);
    assert.equal(await pai.quadro.locator('.pair-found:visible').count(), 2);
    assert.deepEqual(await pai.telas(), ['carregando', 'jogo']);
    assert.deepEqual(await pai.pagina.evaluate(() => [soltas, recebidas]), [[], []]);
    return pai;
  },
  async 'pacote fora de moldura é o avulso de sempre'() {
    const pai = await abrirPai();
    await pai.pagina.goto(endereco);
    await pai.pagina.locator('#world canvas').waitFor({ timeout: 45000 });
    await pai.pagina.locator('#evolui-loading').waitFor({ state: 'hidden', timeout: 45000 });
    assert.ok(await pai.pagina.locator('[data-game]').count() > 5);
    assert.equal(await pai.pagina.locator('.registro-neutra').count(), 0);
    return pai;
  },
  async 'sem a marca do pacote, a moldura isolada segue avulsa'() {
    const pai = await abrirPai({ marca: false });
    await pai.mandar({ jogo: 'pares', nivel: 9, ajustes: quieto }, 1);
    await pai.quadro.locator('#world canvas').waitFor({ timeout: 45000 });
    await pai.quadro.locator('#evolui-loading').waitFor({ state: 'hidden', timeout: 45000 });
    await pai.clicar('[data-game=pares]');
    await pai.quadro.locator('.toy-controls[data-ready=true]').waitFor({ timeout: 45000 });
    assert.equal(await pai.quadro.locator('[data-tool]').count(), 5);
    assert.equal(await pai.quadro.locator('.registro-neutra').count(), 0);
    assert.deepEqual(await pai.pagina.evaluate(() => [soltas, recebidas]), [[], []]);
    return pai;
  },
  ...Object.fromEntries(['pares', 'estacao'].flatMap((jogo) => ['cena', 'lista'].map((caminho) => [
    `sem registro: ${jogo} na ${caminho}`,
    async () => {
      const pai = await abrirPai({ semWebGL: caminho === 'lista', preferencias: true });
      const acessos = () => pai.quadro.evaluate(() => acessos.length);
      const antes = await acessos();
      for (const nivel of [1, 2, 3]) {
        // Com ou sem porta, o que vale é o conteúdo da abertura.
        await pai.mandar({ jogo, nivel, ajustes: quieto }, nivel === 2 && caminho === 'cena' ? 1 : 0);
        await pai.naTela(nivel, jogo);
        assert.equal(await pai.quadro.evaluate(() => document.documentElement.dataset.motion), 'off');
        const visiveis = await pai.quadro.evaluate(() => [...document.querySelectorAll('a[href], select, input, [data-tool], [data-game], .game-actions button')]
          .filter((e) => e.checkVisibility() && !e.matches('.skip')).map((e) => e.dataset.tool || e.id || e.outerHTML));
        assert.deepEqual(visiveis.sort(), caminho === 'cena' ? ['back', 'help', 'pause'] : ['pause-game', 'stop-list']);
        await pai.clicar(caminho === 'cena' ? '[data-tool=pause]' : '#pause-game');
        assert.equal(await pai.quadro.locator('#room-panel a, #room-panel input, #room-panel select').count(), 0);
        await pai.clicar('#resume-game');
        if (caminho === 'cena') await pai.clicar('[data-tool=help]');
        await pai.tocar(chaves(jogo, {
          pares: ['f0 o0 f0 f1 o0 o1', 'f0 f1 o0 o1 b0 b1', 'c0 c1 t0 t1 d0 d1'],
          estacao: ['0 >1 >0 1 >1 2 >2', '0 >0 1 >1 2 >2 3 >3', '3 >3 4 >4 5 >5'],
        }[jogo][nivel - 1]));
        // Um caminho trocou de porta: a próxima abertura vai por ela.
        if (nivel === 2 && caminho === 'cena') {
          await pai.pagina.evaluate((a) => ultimaPorta.postMessage(a), { jogo, nivel: 3, ajustes: quieto });
          await pai.naTela(3, jogo);
          break;
        }
      }
      await pai.clicar(caminho === 'cena' ? '[data-tool=back]' : '#stop-list');
      await pai.quadro.locator('.registro-fim').waitFor();
      assert.equal(await pai.quadro.locator('a[href]:visible:not(.skip), button:visible').count(), 0);
      assert.equal(await acessos(), antes, 'leu ou gravou preferência');
      await pai.pagina.waitForTimeout(200);
      assert.deepEqual(await pai.pagina.evaluate(() => [soltas, recebidas]), [[], []]);
      return pai;
    },
  ]))),
  async 'cada abertura recusada mostra a tela neutra, sem responder'() {
    const base = { jogo: 'pares', nivel: 1, ajustes: quieto };
    const registrada = { ...base, formato: 1, partida: '3f0f6c1e-7a52-4c8e-9a55-0b1d8c2e7f10' };
    const { nivel, ...semNivel } = base;
    const casos = [
      ...['', null, 'abc', 0, undefined].flatMap((partida) => [[{ ...base, partida }, 0], [{ ...registrada, partida }, 1]]),
      [semNivel, 0], [{ ...base, registro: false }, 1], [{ ...base, formato: 1 }, 1], [{ ...base, partida: registrada.partida }, 1],
      [{ ...base, nome: 'Fulano' }, 0], [registrada, 0], [registrada, 2], [base, 2],
    ];
    // Cada caso numa moldura nova, porque a tela neutra já estaria lá no seguinte.
    for (const [i, [dados, portas]] of casos.entries()) {
      const pai = await abrirPai({ semWebGL: true });
      const inicio = Date.now();
      await pai.mandar(dados, portas);
      await pai.neutra();
      if (!i) assert.ok(Date.now() - inicio < 900, 'esperou o prazo para recusar');
      assert.deepEqual(await pai.telas(), ['carregando', 'neutra'], JSON.stringify([dados, portas]));
      await pai.limpo();
      assert.deepEqual(pai.erros, []);
      if (i === casos.length - 1) {
        // Depois da recusa, uma abertura certa ainda vale.
        await pai.mandar(base);
        await pai.naTela(1, 'pares');
        return pai;
      }
      await pai.contexto.close();
    }
  },
  async 'passa de sem registro para registrada e volta'() {
    const pai = await abrirPai();
    await pai.mandar({ jogo: 'pares', nivel: 1, ajustes: quieto });
    await pai.naTela(1, 'pares');
    await pai.tocar(chaves('pares', 'f0 f1'));
    const id = await pai.iniciar('pares', 1);
    await pai.tocar(chaves('pares', 'f0 f1'));
    await pai.pagina.evaluate((a) => porta.postMessage(a), { jogo: 'estacao', nivel: 1, ajustes: quieto });
    await pai.naTela(1, 'estacao');
    await pai.tocar(chaves('estacao', '0 >0'));
    const tudo = await pai.recebidas();
    assert.deepEqual(tudo.map((m) => m.tipo ?? m.partida), ['pronto', 'ajuda', 'jogada', 'fim', id]);
    return pai;
  },
  // Com animação, na cena: cada causa de tempo nulo sozinha, e o controle com tempo.
  ...Object.fromEntries(Object.entries({
    'nada no intervalo': [async () => {}, false],
    'pausa pelo botão': [async (pai) => { await pai.clicar('[data-tool=pause]'); await pai.clicar('#resume-game'); }, true],
    'tela oculta': [async (pai) => { await pai.ocultar(true); await pai.ocultar(false); }, true],
    'ajuda pedida': [async (pai) => { await pai.clicar('[data-tool=help]'); await pai.parada(); }, true],
  }).map(([nome, [acao, nulo]]) => ['tempo com ' + nome, async () => {
    const pai = await abrirPai({ viewport: { width: 480, height: 360 } });
    const id = await pai.iniciar('pares', 1, { ...quieto, movimento: true });
    await pai.parada();
    await acao(pai);
    await pai.tocar(chaves('pares', 'f0 f1'));
    await pai.clicar('[data-tool=back]');
    const [ms] = (await pai.resumo(id)).alvos[0].respostaMs;
    assert.equal(ms === null, nulo, String(ms));
    return pai;
  }])),
  async 'tempo com exemplo visível, exemplo terminado e peça em movimento'() {
    const pai = await abrirPai({ viewport: { width: 480, height: 360 } });
    const id = await pai.iniciar('pares', 1, { ...quieto, movimento: true });
    // Exemplo inicial na tela: nulo. O erro chama outro exemplo.
    await pai.tocar(chaves('pares', 'f0 o0'));
    // Exemplo do erro ainda na tela: nulo de novo.
    await pai.tocar(chaves('pares', 'f0 o0'));
    // Exemplo do erro terminado: o acerto tem tempo.
    await pai.parada();
    await pai.tocar(chaves('pares', 'f0'));
    // Toca a coruja antes de qualquer quadro, com as cartas ainda em movimento: nulo.
    await pai.quadro.evaluate((lista) => {
      for (const chave of lista) document.querySelector(`[data-key="${chave}"]`).click();
    }, chaves('pares', 'f1 o0'));
    await pai.tocar(chaves('pares', 'o1'));
    const resumo = await pai.resumo(id);
    const jogadas = (await pai.recebidas()).filter((m) => m.tipo === 'jogada');
    assert.deepEqual(jogadas.map((j) => [j.alvo, j.resultado, j.respostaMs === null]),
      [['fox', 'nao-encaixou', true], ['fox', 'nao-encaixou', true], ['fox', 'encaixou', false], ['owl', 'encaixou', true]]);
    assert.ok(resumo.alvos[0].respostaMs[2] > 0);
    return pai;
  },
  async 'toques sem peça e em par encontrado não têm tempo'() {
    // Na cena, um par encontrado nem recebe toque. Os dois casos existem na lista.
    const pai = await abrirPai({ semWebGL: true });
    await pai.iniciar('estacao', 1);
    await pai.tocar(chaves('estacao', '>0'));
    await pai.iniciar('pares', 1);
    await pai.tocar(chaves('pares', 'f0 f1 f0'));
    const jogadas = (await pai.recebidas()).filter((m) => ['sem-escolha', 'ocupado'].includes(m.resultado));
    assert.deepEqual(jogadas.map((j) => [j.resultado, j.respostaMs]), [['sem-escolha', null], ['ocupado', null]]);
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
