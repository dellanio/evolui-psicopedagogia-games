import { symbol } from './play/controls.mjs';
import './style.css';
import './games/jardim-pares.css';
import './games/estacao-rotina.css';
import './games/mercado-emocoes.css';
import './games/construcao-trilhas.css';
import { games, roomSettings, routeGame } from './catalog.mjs';
import { tap, silence } from './room/sound.mjs';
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
  view = 'room',
  paused = false;
const byId = (id) => document.getElementById(id);
function save() {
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
function wireHeader() {
  byId('home').addEventListener('click', () => switchView('room'));
  let back = byId('back');
  if (back) back.addEventListener('click', () => renderHome());
  const level = byId('level');
  level.value = String(settings.level);
  level.addEventListener('change', () => {
    settings = roomSettings({ ...settings, level: Number(level.value) });
    save();
    if (active) renderGame(active.id);
  });
  byId('motion').addEventListener('click', () => (active ? togglePause(true) : openPanel('settings')));
}
function catalog() {
  return `<div class="catalog-grid">${games
    .map((g, i) => {
      return `<button class="game-card" data-game="${g.id}"><span class="card-photo" style="background:${g.color};display:grid;place-items:center;font-size:5rem" aria-hidden="true">${g.icon}<span class="card-index">${i + 1}</span></span><span class="card-title">${g.title}</span><span class="card-goal">${g.goal}</span><span class="card-play">Brincar <span aria-hidden="true">→</span></span></button>`;
    })
    .join('')}</div>`;
}
function switchView(next) {
  view = next;
  renderHome();
}
async function renderHome() {
  clean();
  const token = revision;
  titleTab('Escola de descobertas');
  document.body.classList.toggle('immersive', view === 'room');
  if (view === 'list') {
    app.innerHTML =
      header() +
      `<main id="main"><section class="welcome"><div><span class="eyebrow">MODO ALTERNATIVO</span><h1>O que vamos brincar?</h1><p>Escolha a atividade, no seu ritmo.</p></div><button id="room-tab" class="primary">← Voltar à sala 3D</button></section><section class="list-section">${catalog()}</section><footer><span>✿ evolui.</span><p>Jogos de aprendizagem e diversão. Não substituem acompanhamento profissional.</p></footer></main>`;
    wireHeader();
    byId('room-tab').addEventListener('click', () => switchView('room'));
    app
      .querySelectorAll('[data-game]')
      .forEach((button) => button.addEventListener('click', () => renderGame(button.dataset.game)));
    if (previousGame) app.querySelector('[data-game="' + previousGame + '"]')?.focus();
    return;
  }
  if (roomNode && scene && !roomError) {
    app.replaceChildren(roomNode);
    scene.resume(settings);
    if (returnControl?.isConnected) returnControl.focus({ preventScroll: true });
    else byId('world').querySelector('canvas')?.focus({ preventScroll: true });
    return;
  }
  // Na entrada a cena ocupa toda a tela. Apenas controles de acesso por
  // tecnologias assistivas entram na árvore de acessibilidade; ficam visíveis
  // quando focados por teclado, nunca cobrem o cenário por padrão.
  app.innerHTML = `<main id="main" class="immersive-room" aria-label="Sala circular da Evolui">
    <div id="world" role="region" aria-label="Sala de aula 3D navegável. Arraste o mouse ou o dedo para olhar; toque no chão para andar e toque em objetos para brincar."><div class="scene-loading" role="status">Preparando a escola…</div></div>
    <nav class="accessible-controls" aria-label="Alternativas acessíveis para navegar na escola">
      <button id="pause-room" class="accessible-only">Pausar e ajustar a sala</button><button id="list-tab" class="accessible-only">Lista de jogos (modo acessível)</button>
      <button id="reset-camera" class="accessible-only">Voltar ao início</button>
      ${['forward', 'back', 'left', 'right', 'turnLeft', 'turnRight'].map((direction, i) => `<button class="accessible-only" data-move="${direction}">${['Andar para frente', 'Andar para trás', 'Andar à esquerda', 'Andar à direita', 'Girar à esquerda', 'Girar à direita'][i]}</button>`).join('')}
      ${games.map((g) => `<button class="accessible-only" data-game="${g.id}">Abrir ${g.title}</button>`).join('')}
    </nav></main>`;
  byId('pause-room').onclick = () => openPanel();
  byId('list-tab').addEventListener('click', () => switchView('list'));
  app
    .querySelectorAll('[data-game]')
    .forEach((button) => button.addEventListener('click', () => scene?.enter(button.dataset.game)));
  try {
    const { mountSchool } = await import('./school-scene.mjs');
    if (token !== revision) return;
    roomError = false;
    roomNode = byId('main');
    scene = mountSchool(byId('world'), {
      ...settings,
      onSelect: (id) => {
        titleTab(routeGame(id).title);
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
      '<div class="room-fallback"><span aria-hidden="true">✿</span><h2>Vamos abrir a lista de jogos?</h2><p>A sala 3D não está disponível neste aparelho. Todas as brincadeiras continuam acessíveis.</p><button class="primary" id="fallback-list">Ver os oito jogos →</button></div>';
    byId('fallback-list').addEventListener('click', () => switchView('list'));
  }
}
async function renderGame(id) {
  if (!active && view === 'room') returnControl = document.activeElement;
  previousGame = id;
  const game = routeGame(id);
  if (!game) return renderHome();
  clean();
  document.body.classList.remove('immersive');
  active = game;
  tap(settings.sound, true, settings.volume);
  const token = revision;
  titleTab(game.title);
  app.innerHTML =
    header(game) +
    `<main id="main" class="game-page"><div class="game-heading"><div><span class="eyebrow">ATIVIDADE ${games.indexOf(game) + 1} DE 8</span><h1 id="game-title" tabindex="-1">${game.title}</h1><p>${game.goal}. Sem pressa, você pode repetir quando quiser.</p></div><div class="game-actions"><button id="pause-game" class="quiet-button" aria-pressed="false">Ⅱ Pausar</button><button id="restart-game" class="quiet-button">↻ Recomeçar</button></div></div><section class="game-panel" style="--game-accent:${game.color}" aria-labelledby="game-title"><div id="game-board"></div></section><div id="feedback" class="feedback" role="status" aria-live="polite"></div><div id="finish" class="finish" hidden><div class="finish-icon" aria-hidden="true">✿</div><div><strong id="finish-text"></strong><p>O que quer fazer agora?</p></div><button id="repeat" class="primary">Jogar de novo</button><button id="finish-home" class="quiet-button">Voltar à escola</button></div><footer><span>✿ evolui.</span><p>Você pode pausar ou voltar sempre que quiser.</p></footer></main>`;
  wireHeader();
  byId('pause-game').onclick = () => togglePause(true);
  byId('game-board').addEventListener('click', (e) => {
    if (!paused && e.target.closest('button')) tap(settings.sound, false, settings.volume);
  });
  byId('restart-game').addEventListener('click', () => renderGame(id));
  byId('repeat').addEventListener('click', () => renderGame(id));
  byId('finish-home').addEventListener('click', () => renderHome());
  try {
    const { mount } = await modules['./games/' + id + '.mjs']();
    if (token !== revision) return;
    let d = mount(byId('game-board'), {
      level: settings.level,
      settings: {
        ...settings,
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
  byId('game-title').focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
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
  const room = !active && view === 'room' && !playing;
  const panel = document.createElement('dialog');
  panel.id = 'room-panel';
  panel.setAttribute('aria-labelledby', 'panel-heading');
  panel.innerHTML = `
    <div class="pause-head">
      <span class="pause-icon" aria-hidden="true">Ⅱ</span>
      <div><h2 id="panel-heading">${reason === 'rest' ? 'Cantinho de descanso' : room || active ? 'Pausa' : 'Ajustes'}</h2>
      <p>${active || playing ? 'Sua brincadeira espera por você.' : room ? 'Explore no seu ritmo.' : 'Escolha como brincar.'}</p></div>
    </div>
    <div class="pause-actions">
      <button class="primary" id="resume-game" autofocus>${symbol('resume')}Continuar</button>
      ${room ? '<button class="quiet-button" id="entry">Voltar à entrada</button><button class="quiet-button" id="direct">' + symbol('list') + 'Ver os oito jogos</button>' : ''}
      ${active || playing ? '<button class="quiet-button" id="back-to-room">' + symbol('house') + 'Voltar à sala</button>' : ''}
    </div>
    <fieldset><legend>Ajustes</legend>
    ${[
      ['sound', 'Sons dos brinquedos'],
      ['animate', 'Animações'],
      ['motion', 'Movimento suave da câmera'],
    ]
      .map(
        ([id, label]) =>
          `<label>${label}<input type="checkbox" id="opt-${id}" ${settings[id] ? 'checked' : ''}></label>`,
      )
      .join('')}
    <label>Volume dos sons<input type="range" id="volume" min="0" max="100" step="5" value="${Math.round(settings.volume * 100)}"></label>
    <label>Exploração<select id="mode"><option value="assistido">Assistida</option><option value="livre">Livre</option></select></label>
    </fieldset>
    ${room ? '<p class="pause-hint">Arraste para olhar e toque no chão para andar. As setas mostram cada brinquedo. Toque em uma janela ou pressione Esc para pausar.</p>' : ''}`;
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
  for (const id of ['sound', 'animate', 'motion']) {
    byId('opt-' + id).onchange = (e) => {
      settings[id] = e.target.checked;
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
  if (room) {
    byId('entry').onclick = () => leave(() => scene?.reset());
    byId('direct').onclick = () => leave(() => switchView('list'));
  }
  if (playing) byId('back-to-room').onclick = () => leave(() => scene.exit());
  if (active) byId('back-to-room').onclick = () => leave(() => switchView('room'));
}
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || byId('room-panel')) return;
  e.preventDefault();
  if (active) togglePause(true);
  else if (view === 'room') openPanel();
  else switchView('room');
});
window.addEventListener('pagehide', () => {
  silence();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) silence();
});
renderHome();
