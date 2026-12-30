import { symbol } from '../play/controls.mjs';
import { silence } from '../room/sound.mjs';
import { atlas } from './catalog.mjs';
import './host.css';

const boards = import.meta.glob('./*/index.mjs');

// A single modal keeps the exact rack, camera or original game behind the board.
// Each new mount owns its listeners, feedback, sounds and asynchronous imports.
export function playAtlas(initial, settings, save, onTitle, onClose) {
  const dialog = document.createElement('dialog');
  dialog.className = 'atlas-shell';
  dialog.setAttribute('aria-labelledby', 'atlas-title');
  dialog.innerHTML = `
    <div class="atlas-top">
      <button data-act="back">${symbol('back')} Voltar</button>
      <h1 id="atlas-title" tabindex="-1"></h1>
      <button data-act="pause" aria-label="Pausar">${symbol('pause')}</button>
    </div>
    <div class="atlas-tools">
      <div role="group" aria-label="Nível"><span>Nível</span>
        ${[1,2,3].map(n => `<button data-level="${n}" aria-label="Nível ${n}">${n}</button>`).join('')}
      </div>
      <button data-act="hint">${symbol('help')} Dica</button>
      <button data-act="reset" aria-label="Recomeçar" title="Recomeçar">${symbol('again')}</button>
      <button data-act="sound" aria-label="Sons dos brinquedos"></button>
    </div>
    <div class="atlas-body"></div>
    <div class="atlas-feedback"><span role="status" aria-live="polite"></span>
      <button data-act="replay" hidden>Jogar de novo</button>
    </div>
    <section class="atlas-paused" hidden><h2>Pausa</h2>
      <button data-act="resume">${symbol('resume')} Continuar</button>
      <button data-act="exit">Voltar</button>
    </section>`;
  const get = s => dialog.querySelector(s);
  const control = s => get('[data-act="'+s+'"]');
  const title = get('h1'), note = get('[role=status]'), page = get('.atlas-body');
  const life = new AbortController();
  let round, dispose, paused = false, help, pauseHook, game = initial, data;
  let level = settings.level, lastFocus;

  function end() {
    round?.abort();
    dispose?.();
    silence();
    dispose = pauseHook = help = null;
  }
  function pause(next) {
    if (paused === next) return;
    paused = next;
    if (paused) {
      lastFocus = document.activeElement;
      silence();
    }
    pauseHook?.(paused);
    for (const el of dialog.children) el.inert = paused;
    const cover = get('.atlas-paused');
    cover.inert = false;
    cover.hidden = !paused;
    dialog.classList.toggle('is-paused',paused);
    if (paused) control('resume').focus({preventScroll:true});
    else if (dialog.contains(lastFocus) && !lastFocus.disabled) lastFocus.focus({preventScroll:true});
    else title.focus();
  }
  function feedback(value) {
    note.textContent = String(value || '');
  }
  function soundLabel() {
    const enabled = settings.sound && settings.volume > 0;
    control('sound').setAttribute('aria-pressed',String(enabled));
    control('sound').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(enabled?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg><span>Som</span>';
  }
  async function open(id, extra, nextLevel=level) {
    const target = atlas.find(g=>g.id===id);
    if (!target || life.signal.aborted) return;
    end();
    round = new AbortController();
    const {signal} = round;
    game = target;
    data = extra;
    level = nextLevel;
    dialog.dataset.atlas = id;
    dialog.style.setProperty('--atlas-paper', game.color);
    title.textContent = game.title;
    onTitle(game.title);
    title.focus({preventScroll:true});
    dialog.scrollTop = 0;
    for (const b of dialog.querySelectorAll('[data-level]'))
      b.setAttribute('aria-pressed',String(Number(b.dataset.level)===level));
    control('replay').hidden = true;
    control('hint').disabled = true;
    const board = document.createElement('div');
    board.className = 'atlas-board';
    board.setAttribute('aria-busy','true');
    page.replaceChildren(board);
    feedback('Preparando a brincadeira…');
    try {
      const family = game.family;
      const mod = await boards['./'+family+'/index.mjs']();
      if (signal.aborted) return;
      feedback('');
      const context = {
        id,level,data,signal,settings,
        open: (key,payload) => { if(!signal.aborted) open(key,payload); },
        feedback: text => {
          if (signal.aborted) return;
          if (!text) control('replay').hidden=true;
          feedback(text);
        },
        complete: text => {
          if (signal.aborted) return;
          feedback(text || 'Você conseguiu!');
          control('replay').hidden = false;
        },
        hint(fn) { help=fn; control('hint').disabled=false; },
        onPause(fn) { pauseHook=fn; if(paused) fn(true); },
      };
      const result = mod[family][id](board,context);
      if (typeof result==='function') dispose=result;
      if (!['ninhos','tatu','quitanda'].includes(id)) {
        try {
          const { mountVolume } = await import('./volume/stage.mjs');
          if (!signal.aborted) {
            const freeze = mountVolume(board,context);
            const pauseGame = pauseHook;
            if (freeze) context.onPause(value=>{ pauseGame?.(value); freeze(value); });
          }
        } catch (e) { console.warn('Mantendo a versão ilustrada.',e); }
      }
    } catch(error) {
      if (!signal.aborted) {
        console.error(error);
        feedback('A atividade não abriu. Toque em recomeçar ou volte para escolher outra.');
      }
    } finally { board.setAttribute('aria-busy','false'); }
  }
  control('back').onclick = control('exit').onclick = () => dialog.close();
  control('reset').onclick = control('replay').onclick = () => open(game.id,data);
  control('pause').onclick = () => pause(true);
  control('resume').onclick = () => pause(false);
  control('hint').onclick = () => help?.();
  control('sound').onclick = () => {
    settings.sound = !(settings.sound && settings.volume);
    if (settings.sound && !settings.volume) settings.volume = 0.5;
    if (!settings.sound) silence();
    save();
    soundLabel();
    page.firstElementChild?.dispatchEvent(new Event('atlas-sound'));
    feedback(settings.sound ? 'Som ligado.' : 'Som desligado.');
  };
  for (const b of dialog.querySelectorAll('[data-level]')) b.onclick = () => {
    if (Number(b.dataset.level) !== level) open(game.id,data,Number(b.dataset.level));
  };
  dialog.onkeydown = e => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) pause(!paused);
  };
  dialog.oncancel = e => { e.preventDefault(); pause(!paused); };
  dialog.onclose = () => {
    life.abort();
    end();
    dialog.remove();
    onClose();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden) pause(true);},{signal:life.signal});
  window.addEventListener('pagehide',()=>pause(true),{signal:life.signal});
  document.body.append(dialog);
  soundLabel();
  dialog.showModal();
  open(game.id);
}
