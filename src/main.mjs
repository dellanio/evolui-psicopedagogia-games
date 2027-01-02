import { esperarAbertura, isolado } from './registro/canal.mjs';
import { imitarLink } from './imitar/catalog.mjs';
import { modeFor } from './atlas/catalog.mjs';
import { playAtlas } from './atlas/host.mjs';
import './games/construcao.css';
import { beginLoading } from './loading.mjs';
import './outdoor/yard.css';
import './outdoor/organize.css';
import './outdoor/accessible.css';
import { careIds, learningIds, findActivity } from './outdoor/catalog.mjs';
import { loadShelves, saveShelves, visitLink, pageCount } from './outdoor/shelves.mjs';
import { organize } from './outdoor/organize.mjs';
let shelves = loadShelves();
const escapeText = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const itemById = id => findActivity(id) || [...shelves.room, ...shelves.garden].find(t => t.id === id);
import { createMusic } from './music/player.mjs';
import roomTrack from './music/sala.mp3?url';
import panelTrack from './music/painel.mp3?url';
import { pages, onNarration } from './voice.mjs';
import { symbol } from './play/controls.mjs';
import './style.css';
import './games/jardim-pares.css';
import './games/estacao-rotina.css';
import './games/mercado-emocoes.css';
import './games/trilhas.css';
import './games/voz.css';
import { roomSettings } from './catalog.mjs';
import { tap, silence } from './room/sound.mjs';
const music = createMusic({ room: roomTrack, panel: panelTrack });
const modules = import.meta.glob('./games/*.mjs');
let roomNode = null,
  previousGame = null,
  returnControl = null,
  roomError = false;
const app = document.querySelector('#app');
let saved;
try {
  saved = JSON.parse(localStorage.getItem('evolui-settings') || 'null');
} catch {}
let settings = roomSettings(saved ?? { motion: true, animate: true }),
  active = null,
  scene = null,
  disposeGame = null,
  revision = 0,
  view = ['#painel', '#atlas'].includes(location.hash) || document.body.dataset.start === 'atlas' ? 'atlas' : 'room',
  paused = false;
const byId = (id) => document.getElementById(id);
function save() {
  music.configure(view, settings);
  try {
    localStorage.setItem('evolui-settings', JSON.stringify(settings));
  } catch {}
  document.documentElement.dataset.motion = settings.animate ? 'on' : 'off';
}
save();

function titleTab(title) {
  document.title = title + ' | Evolui';
}
function clean() {
  revision++;
  scene?.hold();
  if (disposeGame) {
    disposeGame();
    disposeGame = null;
  }
  active = null;
  paused = false;
  silence();
}
function settingsMarkup() {
  return `<label class="level-control" for="level">Nível <select id="level" aria-label="Nível de desafio"><option value="1">1 · Explorar</option><option value="2">2 · Descobrir</option><option value="3">3 · Avançar</option></select></label><button class="quiet-button" id="motion">Ajustes</button>`;
}
function header(game = null) {
  return `<header class="topbar"><button id="home" class="brand" aria-label="Voltar à escola Evolui"><span class="brand-icon" aria-hidden="true">✿</span><span><strong>evolui<span class="brand-dot">.</span></strong><small>ESCOLA DE DESCOBERTAS</small></span></button><div class="topbar-tools">${settingsMarkup()}${game ? '<button id="back" class="primary">← Escola</button>' : ''}</div></header>`;
}
function wireHeader(voicePage) {
  byId('home').addEventListener('click', () => switchView('room'));
  let back = byId('back');
  if (back) back.addEventListener('click', () => renderHome());
  const level = byId('level');
  if (voicePage) {
    level.parentElement.firstChild.textContent = 'Prancha ';
    level.setAttribute('aria-label', 'Prancha de comunicação');
    pages.forEach((name, i) => { level.options[i].textContent = name; });
  }
  level.value = String(voicePage || settings.level);
  level.addEventListener('change', () => {
    if (voicePage) return renderGame('voz', Number(level.value));
    settings = roomSettings({ ...settings, level: Number(level.value) });
    save();
    if (active) renderGame(active.id);
  });
  byId('motion').addEventListener('click', () => (active ? togglePause(true) : openPanel('settings')));
}
function catalog(games) {
  return `<div class="catalog-grid">${games
    .map((g, i) => {
      return `<button class="game-card" data-game="${g.id}"><span class="card-photo" style="background:${g.color};display:grid;place-items:center;font-size:5rem" aria-hidden="true">${g.icon}<span class="card-index">${i + 1}</span></span><span class="card-title">${escapeText(g.title)}</span><span class="card-goal">${g.goal}</span><span class="card-play">Brincar <span aria-hidden="true">→</span></span></button>`;
    })
    .join('')}</div>`;
}
function switchView(next) {
  view = next;
  music.configure(view, settings);
  renderHome();
}
// A new route supersedes any pending module import on the old route.
let screenLoad;
async function loadingScreen(label, immediate, render) {
  clean();
  const token = revision;
  const load = beginLoading(label, { immediate });
  screenLoad?.done();
  screenLoad = load;
  let focus;
  try {
    if (immediate) await load.painted();
    if (token === revision) focus = await render(token, load);
  } finally {
    if (screenLoad === load) screenLoad = null;
    await load.done();
  }
  if (token === revision && focus?.isConnected) focus.focus({ preventScroll: true });
}

function renderHome() {
  const list = view !== 'room';
  const heavy = list ? shelves.garden.length > 80 : !roomNode || !scene || roomError;
  return loadingScreen(list ? 'Organizando os jogos…' : 'Preparando a escola…', heavy, showHome);
}
async function showHome(token, load) {
  titleTab('Escola de descobertas');
  document.body.classList.toggle('immersive', view === 'room');
  if (view === 'atlas') {
    let directory;
    try {
      ({directory} = await import('./atlas/directory.mjs'));
    } catch {
      if (token !== revision) return;
      view = 'list';
      const focus = await showHome(token,load);
      byId('main').querySelector('.welcome p').textContent =
        'O índice ilustrado não abriu. Você pode escolher as mesmas atividades na lista.';
      return focus;
    }
    if (token !== revision) return;
    titleTab('Painel');
    app.innerHTML = header() + '<main id="main"></main>';
    wireHeader();
    directory(byId('main'), launchAtlas, () => switchView('list'));
    byId('home').setAttribute('aria-label','Voltar para a sala 3D');
    window.scrollTo(0,0);
    return byId('home');
  }
  if (view === 'list') {
    app.innerHTML =
      header() +
      `<main id="main"><section class="welcome"><div><span class="eyebrow">MODO ALTERNATIVO</span><h1>O que vamos brincar?</h1><p>Escolha a atividade, no seu ritmo.</p></div><button class="quiet-button" id="atlas-tab">Painel de brincadeiras</button><button id="room-tab" class="primary">← Voltar à sala 3D</button></section><section class="list-section">${imitarLink()}<h2>Sala</h2>${catalog(shelves.room)}<h2>Jardim da Ciranda</h2>${catalog(shelves.garden)}</section><footer><span>✿ evolui.</span><p>Jogos de aprendizagem e diversão. Não substituem acompanhamento profissional.</p></footer></main>`;
    wireHeader();
    byId('atlas-tab').onclick = () => switchView('atlas');
    byId('room-tab').addEventListener('click', () => switchView('room'));
    app
      .querySelectorAll('[data-game]')
      .forEach((button) => button.addEventListener('click', () => renderGame(button.dataset.game)));
    if (previousGame) return app.querySelector('[data-game="' + previousGame + '"]');
    return;
  }
  if (roomNode && scene && !roomError) {
    app.replaceChildren(roomNode);
    scene.resume(settings);
    if (scene.outdoors()) titleTab('Jardim da Ciranda');
    return returnControl?.isConnected ? returnControl : byId('world').querySelector('canvas');
  }
  app.innerHTML = `<main id="main" class="immersive-room" aria-label="Sala circular da Evolui">
    <div id="world" role="region" aria-label="Sala de aula 3D navegável. Deslize o dedo para olhar. Toque no chão para andar e nos objetos para brincar."></div>
    <nav class="accessible-controls" aria-label="Alternativas acessíveis para navegar na escola">
      <button id="room-atlas" aria-label="Abrir Painel de brincadeiras">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
          <rect x="2" y="2" width="9" height="9" rx="2"/><rect x="13" y="2" width="9" height="9" rx="2"/>
          <rect x="2" y="13" width="9" height="9" rx="2"/><rect x="13" y="13" width="9" height="9" rx="2"/>
        </svg>Painel
      </button>
      <button id="pause-room" class="accessible-only">Pausar e ajustar a sala</button><button id="list-tab" class="accessible-only">Lista de jogos (modo acessível)</button>
      <button id="reset-camera" class="accessible-only">Voltar ao início</button>
      ${['forward', 'back', 'left', 'right', 'turnLeft', 'turnRight'].map((direction, i) => `<button class="accessible-only" data-move="${direction}">${['Andar para frente', 'Andar para trás', 'Andar à esquerda', 'Andar à direita', 'Girar à esquerda', 'Girar à direita'][i]}</button>`).join('')}
      <button id="outdoor-tab" class="accessible-only">Abrir o Jardim da Ciranda</button>
      ${shelves.room.map((g) => `<button class="accessible-only" data-game="${g.id}">Abrir ${escapeText(g.title)}</button>`).join('')}
    </nav></main>`;
  byId('room-atlas').onclick = (event) => {
    returnControl = event.currentTarget;
    switchView('atlas');
  };
  byId('outdoor-tab').onclick = () => scene?.garden();
  byId('pause-room').onclick = () => openPanel();
  byId('list-tab').addEventListener('click', () => switchView('list'));
  app
    .querySelectorAll('[data-game]')
    .forEach((button) => button.addEventListener('click', () => scene?.enter(button.dataset.game)));
  try {
    load.set('Carregando a sala…');
    const { mountSchool } = await import('./school-scene.mjs');
    if (token !== revision) return;
    load.set('Arrumando os brinquedos…');
    await load.painted();
    if (token !== revision) return;
    roomError = false;
    roomNode = byId('main');
    scene = mountSchool(byId('world'), {
      ...settings,
      shelves,
      onZone: outdoors => {
        titleTab(outdoors ? 'Jardim da Ciranda' : 'Escola de descobertas');
        byId('main')?.setAttribute('aria-label', outdoors ? 'Jardim da Ciranda' : 'Sala circular da Evolui');
        byId('world')?.setAttribute('aria-label', outdoors ? 'Estante do jardim' : 'Sala circular. Toque na porta para abrir o jardim.');
      },
      onAtlas: launchAtlas,
      onSelect: (id) => {
        titleTab(itemById(id).title);
      },
      getSettings: () => settings,
      onLevel: (n) => {
        settings.level = n;
        save();
      },
      onReturn: () => titleTab('Escola de descobertas'),
      onPause: (action) => {
        if (action === 'lost') {
          roomError = true;
          scene?.destroy();
          scene = null;
          roomNode = null;
          if (!active && view === 'room') switchView('list');
        } else openPanel(action);
      },
    });
    load.set('Mostrando a sala…');
    if (byId('room-panel')?.open) scene.hold();
    byId('reset-camera').addEventListener('click', () => scene?.reset());
    app
      .querySelectorAll('[data-move]')
      .forEach((button) => button.addEventListener('click', () => scene?.move(button.dataset.move)));
  } catch (e) {
    if (token !== revision) return;
    console.warn('Sala 3D indisponível:', e.message);
    document.body.classList.remove('immersive');
    byId('world').innerHTML =
      '<div class="room-fallback"><span aria-hidden="true">✿</span><h2>Vamos abrir a lista de jogos?</h2><p>A sala 3D não está disponível neste aparelho. Todas as brincadeiras continuam acessíveis.</p><button class="primary" id="fallback-list">Ver todos os jogos →</button></div>';
    byId('fallback-list').addEventListener('click', () => switchView('list'));
  }
}
function launchAtlas(game) {
  if (document.querySelector('dialog[open]')) return;
  const previous = document.title;
  scene?.hold();
  silence();
  const origin = document.activeElement;
  playAtlas(game, settings, save, titleTab, () => {
    document.title = previous;
    if (view === 'room') scene?.resume(settings);
    if (!origin?.isConnected && origin?.dataset.activity === game.id)
      app.querySelector('[data-activity="' + game.id + '"]')?.focus({preventScroll:true});
  });
}
async function renderGame(id, page = 1) {
  if (itemById(id)?.family) return launchAtlas(itemById(id));
  if (!active && view === 'room') returnControl = document.activeElement;
  previousGame = id;
  const game = itemById(id);
  if (game?.url) return visitLink(game);
  if (!game) return renderHome();
  return loadingScreen('Abrindo ' + game.title + '…', false,
    (token, load) => showGame(game, page, token, load));
}
async function showGame(game, page, token, load) {
  const { id } = game;
  document.body.classList.remove('immersive');
  active = game;
  tap(settings.sound, true, settings.volume);
  titleTab(game.title);
  app.innerHTML =
    header(game) +
    `<main id="main" class="game-page"><div class="game-heading"><div><span class="eyebrow">ATIVIDADE DA CIRANDA</span><h1 id="game-title" tabindex="-1">${game.title}</h1><p>${game.goal}. Sem pressa, você pode repetir quando quiser.</p></div><div class="game-actions"><button id="pause-game" class="quiet-button" aria-pressed="false">Ⅱ Pausar</button><button id="restart-game" class="quiet-button">↻ Recomeçar</button></div></div><section class="game-panel" style="--game-accent:${game.color}" aria-labelledby="game-title"><div id="game-board"></div></section><div id="feedback" class="feedback" role="status" aria-live="polite"></div><div id="finish" class="finish" hidden><div class="finish-icon" aria-hidden="true">✿</div><div><strong id="finish-text"></strong><p>O que quer fazer agora?</p></div><button id="repeat" class="primary">Jogar de novo</button><button id="finish-home" class="quiet-button">Voltar à escola</button></div><footer><span>✿ evolui.</span><p>Você pode pausar ou voltar sempre que quiser.</p></footer></main>`;
  wireHeader(id === 'voz' ? page : null);
  if (careIds.has(id) || id === 'memoria') byId('level').parentElement.hidden = true;
  byId('pause-game').onclick = () => togglePause(true);
  byId('game-board').addEventListener('click', (e) => {
    if (id !== 'voz' && !paused && e.target.closest('button')) tap(settings.sound, false, settings.volume);
  });
  byId('restart-game').addEventListener('click', () => renderGame(id, page));
  byId('repeat').addEventListener('click', () => renderGame(id));
  byId('finish-home').addEventListener('click', () => renderHome());
  try {
    let mount;
    if (careIds.has(id) || learningIds.has(id)) {
      const { mountAlternative } = await import('./outdoor/accessible.mjs');
      mount = (root, ctx) => mountAlternative(id, root, ctx);
    } else {
      ({mount} = await modules['./games/' + (game.launch || id) + '.mjs']());
    }
    if (token !== revision) return;
    load.set('Preparando a atividade…');
    let d = mount(byId('game-board'), {
      level: id === 'voz' ? page : (game.level || settings.level),
      settings: {
        ...settings,
        get sound() { return settings.sound; },
        get volume() { return settings.volume; },
        get motion() {
          return settings.animate;
        },
      },
      feedback(message) {
        if (token === revision) byId('feedback').textContent = String(message);
      },
      complete(message) {
        if (token === revision) {
          byId('finish-text').textContent = String(message);
          byId('finish').hidden = false;
          byId('feedback').textContent = '';
        }
      },
    });
    if (typeof d === 'function') disposeGame = d;
  } catch (e) {
    if (token !== revision) return;
    console.error(e);
    byId('game-board').textContent =
      'Não foi possível abrir este jogo. Você pode voltar ou tentar novamente.';
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
  return byId('game-title');
}

function togglePause(value) {
  paused = value;
  byId('game-board').inert = value;
  byId('pause-game').setAttribute('aria-pressed', String(value));
  if (value) openPanel('game');
  else byId('pause-game').focus();
}
function openPanel(reason = 'pause') {
  if (byId('room-panel')) return;
  scene?.hold();
  silence();
  const playing = !!scene?.playing();
  const outside = scene?.outdoors();
  const variant = modeFor(active?.id || (playing && document.querySelector('.toy-controls')?.dataset.station));
  const room = !active && view === 'room' && !playing;
  const panel = document.createElement('dialog');
  panel.id = 'room-panel';
  panel.setAttribute('aria-labelledby', 'panel-heading');
  panel.innerHTML = `
    <div class="pause-head">
      <span class="pause-icon" aria-hidden="true">Ⅱ</span>
      <div><h2 id="panel-heading">${reason === 'garden-error' ? 'O jardim não abriu. Tente de novo ou veja a lista de jogos.' : reason === 'rest' ? 'Cantinho de descanso' : room || active ? 'Pausa' : 'Ajustes'}</h2>
      <p>${active || playing ? 'Sua brincadeira espera por você.' : room ? 'Explore no seu ritmo.' : 'Escolha como brincar.'}</p></div>
    </div>
    <div class="pause-actions">
      <button class="primary" id="resume-game" autofocus>${symbol('resume')}Continuar</button>
      ${variant ? '<button class="quiet-button" id="open-variant">' + variant.title + '</button>' : ''}
      ${room && !outside ? '<button class="quiet-button" id="open-garden">Jardim da Ciranda</button>' : ''}
      ${room ? '<button class="quiet-button" id="atlas-page">Painel</button><button class="quiet-button" id="entry">Voltar à entrada</button><button class="quiet-button" id="direct">' + symbol('list') + 'Ver todos os jogos</button>' : ''}
      ${active || playing ? '<button class="quiet-button" id="back-to-room">' + symbol('house') + (outside && playing ? 'Voltar ao jardim' : 'Voltar à sala') + '</button>' : ''}
      ${!active && !playing ? '<button class="quiet-button" id="organize">Organizar jogos · Adultos</button>' : ''}
    </div>
    <fieldset><legend>Ajustes</legend>
    <label>Música de fundo<input type="checkbox" id="opt-music" ${settings.music ? 'checked' : ''}></label>
    <label>Volume da música<input type="range" id="music-volume" min="0" max="100" step="5" value="${Math.round(settings.musicVolume * 100)}"></label>
    <label>Sons dos brinquedos<input type="checkbox" id="opt-sound" ${settings.sound ? 'checked' : ''}></label>
    <label>Volume dos sons<input type="range" id="volume" min="0" max="100" step="5" value="${Math.round(settings.volume * 100)}"></label>
    <label>Animações<input type="checkbox" id="opt-animate" ${settings.animate ? 'checked' : ''}></label>
    <label>Movimento suave da câmera<input type="checkbox" id="opt-motion" ${settings.motion ? 'checked' : ''}></label>
    <label>Exploração<select id="mode"><option value="assistido">Assistida</option><option value="livre">Livre</option></select></label>
    </fieldset>
    ${room && !outside ? '<p class="pause-hint">Arraste para olhar e toque no chão para andar. As setas mostram cada brinquedo. Toque em uma janela ou pressione Esc para pausar.</p>' : ''}`;
  document.body.append(panel);
  panel.showModal();
  function leave(fn) {
    panel.close();
    panel.remove();
    save();
    if (active) togglePause(false);
    if (room || playing) scene?.resume(settings);
    fn?.();
  }
  for (const id of ['music', 'sound', 'animate', 'motion']) {
    byId('opt-' + id).onchange = (e) => {
      settings[id] = e.target.checked;
      if (id === 'music') {
        save();
        music.unlock();
        return;
      }
      if (id === 'animate' && active) {
        const game = byId('game-board').firstElementChild;
        if (game) {
          game.classList.toggle('quiet-motion', !settings.animate);
          if (game.hasAttribute('data-motion')) {
            const pair = ['on', 'off'].includes(game.dataset.motion) ? ['on', 'off'] : ['normal', 'reduced'];
            game.dataset.motion = pair[settings.animate ? 0 : 1];
          }
        }
      }
      if (id === 'sound' && settings.sound) tap(true, false, settings.volume);
      else silence();
      save();
    };
  }
  byId('music-volume').oninput = (e) => {
    settings.musicVolume = Number(e.target.value) / 100;
    save();
    music.unlock();
  };
  byId('volume').oninput = (e) => {
    settings.volume = Number(e.target.value) / 100;
    save();
  };
  byId('volume').onchange = () => tap(settings.sound, false, settings.volume);
  byId('mode').value = settings.mode;
  byId('mode').onchange = (e) => {
    settings.mode = e.target.value;
    save();
  };
  byId('resume-game').onclick = () => leave();
  panel.oncancel = (e) => {
    e.preventDefault();
    leave();
  };
  if (byId('organize')) byId('organize').onclick = () => {
    const page = scene?.page() ?? 0;
    const before = shelves.garden.length;
    panel.close();
    panel.remove();
    save();
    const dialog = organize({
      ...shelves,
      onSave(room, garden) {
        shelves = saveShelves(room,garden);
      }
    });
    dialog.addEventListener('close', async () => {
      if (dialog.returnValue !== 'saved') {
        if (room) scene?.resume(settings);
        return;
      }
      const update = beginLoading('Organizando os brinquedos…', { immediate: room });
      try {
        if (room) await update.painted();
        scene?.destroy();
        scene=null;
        roomNode=null;
        await renderHome();
        if (outside && room) {
          update.set('Preparando o jardim…');
          await scene?.garden(shelves.garden.length>before ? pageCount(shelves.garden)-1 : page);
        }
      } finally {
        await update.done();
      }
    },{once:true});
  };
  if (room) {
    if (!outside) byId('open-garden').onclick=()=>leave(()=>scene?.garden());
    byId('atlas-page').onclick = () => leave(() => switchView('atlas'));
    byId('entry').onclick = () => leave(() => scene?.reset());
    byId('direct').onclick = () => leave(() => switchView('list'));
  }
  if (variant) byId('open-variant').onclick = () => leave(() => launchAtlas(variant));
  if (playing) byId('back-to-room').onclick = () => leave(() => scene.exit());
  if (active) byId('back-to-room').onclick = () => leave(() => switchView('room'));
}
// The published package inside an isolated frame belongs to the parent page: it
// never shows the school. It waits, plays what was asked, or says it could not open.
const noPacote = isolado() && document.body.hasAttribute('data-pacote');
let espera = null;
function esperarNoPacote() {
  music.configure('panel', { ...settings, music: false });
  espera = beginLoading('Abrindo o jogo…', { immediate: true });
  // Reloading cannot work here: a sandboxed frame has no forms.
  byId('evolui-loading').querySelector('form').remove();
  const neutra = async () => {
    const { telaNeutra } = await import('./registro/tela.mjs');
    if (!registrada) telaNeutra(app);
    espera.done();
  };
  esperarAbertura({ abrir: abrirRegistrada, desistir: neutra, recusar: neutra });
}
let registrada = null;
async function abrirRegistrada(abertura, emitir) {
  if (!registrada) {
    // Supersede whatever the free version was showing or still loading.
    clean();
    screenLoad?.done();
    scene?.destroy();
    scene = roomNode = null;
    for (const dialog of document.querySelectorAll('dialog')) dialog.remove();
    registrada = import('./registro/tela.mjs').then(({ telaRegistrada }) => telaRegistrada(app, music));
  }
  (await registrada).abrir(abertura, emitir);
  espera?.done();
}
music.show(!document.hidden);
for (const event of ['click', 'keydown', 'pointerup']) {
  window.addEventListener(event, (e) => {
    if (e.isTrusted) music.unlock();
  }, true);
}
window.addEventListener('pageshow', () => music.show(!document.hidden));
window.addEventListener('pagehide', () => {
  music.show(false);
  silence();
});
document.addEventListener('visibilitychange', () => {
  music.show(!document.hidden);
  if (document.hidden) silence();
});

if (noPacote) esperarNoPacote();
else if (new URLSearchParams(location.search).get('jogo') === 'mestre-mandou') {
  music.configure('panel', settings);
  const loading = beginLoading('Preparando o dinossauro…', { immediate: true });
  const panel = byId('evolui-loading');
  panel.classList.add('imitar-loading');
  panel.querySelector('strong').textContent = 'Mestre Mandou';
  const retry = panel.querySelector('button');
  retry.textContent = 'Tentar de novo';
  panel.querySelector('form').onsubmit = (event) => {
    event.preventDefault();
    location.reload();
  };
  import('./imitar/game.mjs')
    .then(({ play }) => play(app, loading, music))
    .catch((error) => {
      loading.set(error.message.includes('WebGL') ? 'Para ver o dinossauro, use um navegador com WebGL 2.' : 'Não foi possível carregar o dinossauro. Confira a conexão e tente de novo.');
      panel.querySelector('.groove').hidden = true;
      retry.style.animation = 'none';
      retry.style.visibility = 'visible';
      retry.focus();
    });
} else {
  onNarration(music.narrating);
  window.addEventListener('keydown', (e) => {
    if (registrada || e.key !== 'Escape' || !byId('evolui-loading').hidden || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    if (active) togglePause(true);
    else if (view === 'room') openPanel();
    else switchView('room');
  });
  // Only an isolated frame can be opened by a parent page, with or without a record.
  if (isolado()) esperarAbertura({ abrir: abrirRegistrada, desistir: renderHome });
  else renderHome();
}
