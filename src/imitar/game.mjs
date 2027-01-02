import { start, mark, choices, commands } from './session.mjs';
import { dinosaur } from './dinosaur.mjs';
import { createNarration } from './narration.mjs';
import './game.css';

const icons = [
  'M4 13l5 5L21 5',
  'M2 14h4l4-3h5a2 2 0 0 1 0 4h-4m6-2 3-2a2 2 0 0 1 2 3l-9 6H8l-6-2M12 2v4M6 4l2 3m10-3-2 3',
  'M4 12h16',
  'M6 6h12v12H6z',
];
export async function play(app, loading, music) {
  document.title = 'Mestre Mandou • Meu Cantinho | Evolui';
  app.innerHTML = `
    <main id="main" class="imitar" aria-label="Meu Cantinho">
      <section>
        <div class="brand">Mestre<br>Mandou</div>
        <span class="progress"></span>
        <h1 aria-live="polite"></h1>
        <div class="stage"></div>
        <button class="listen">
          <svg viewBox="0 0 48 40" aria-hidden="true">
            <path fill="currentColor" d="M3 11H11L23 2Q27 0 27 5V35Q27 40 23 38L11 29H3Q1 29 1 26V14Q1 11 3 11"/>
            <path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" d="M33 11Q40 20 33 29M39 5Q51 20 39 35"/>
          </svg>
          <span>Ouvir de novo</span>
        </button>
      </section>
      <footer aria-label="Mediador">
        <strong>Mediador</strong>
        ${[...choices, 'Parar']
          .map(
            (label, i) => `
          <button><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[i]}"/></svg>${label}</button>`,
          )
          .join('')}
      </footer>
      <dialog class="stop-dialog" aria-labelledby="stop-question">
        <h2 id="stop-question">Quer parar de brincar?</h2>
        <div>
          <button autofocus>Continuar</button>
          <button class="confirm-stop">Parar</button>
        </div>
      </dialog>
    </main>`;
  const find = (selector) => app.querySelector(selector);
  const title = find('h1');
  const listen = find('.listen');
  const label = find('.listen span');
  const footer = find('footer');
  const dialog = find('.stop-dialog');
  let state = start();
  const voice = createNarration(new Audio(), (speaking) => {
    music.narrating(speaking);
    listen.classList.toggle('speaking', speaking && state.status === 'playing');
  });
  const [model] = await Promise.all([dinosaur(find('.stage')), document.fonts.ready]);
  function narrate() {
    const current = state;
    const playing = state.status === 'playing';
    model(playing ? state.marks.length : state.status);
    if (document.hidden) return voice.stop();
    if (playing) label.textContent = 'Ouvir de novo';
    voice.play(current).catch((error) => {
      if (state === current && playing && error.name !== 'AbortError')
        label.textContent = 'Ouvir comando';
    });
  }
  function show() {
    const i = state.marks.length;
    const playing = state.status === 'playing';
    const finished = state.status === 'complete';
    find('.progress').innerHTML = playing
      ? `Imitar • ${i + 1} de ${commands.length}<span aria-hidden="true">${commands
          .map((_, n) => `<i class="${n <= i ? 'filled' : ''}"></i>`)
          .join('')}</span>`
      : 'Imitar';

    footer.hidden = !playing;
    find('section').classList.toggle('ended', !playing);
    if (playing) {
      title.innerHTML = `O dinossauro mandou<span>${commands[i]}!</span>`;
    } else {
      title.innerHTML = finished
        ? 'Muito bem!<span>Que legal brincar com você!</span>'
        : 'Sessão incompleta<span>Até a próxima!</span>';
      label.textContent = 'Jogar de novo';
      listen.focus();
    }
    narrate();
  }
  footer.onclick = (event) => {
    const button = event.target.closest('button');
    if (!button || state.status !== 'playing') return;
    const choice = button.textContent;
    if (choice === 'Parar') {
      voice.stop();
      dialog.showModal();
      return;
    }
    state = mark(state, choice);
    show();
  };
  dialog.querySelector('[autofocus]').onclick = () => dialog.close();
  find('.confirm-stop').onclick = () => {
    dialog.close();
    state = mark(state, 'Parar');
    show();
  };
  listen.onclick = () => {
    if (state.status === 'playing') return narrate();
    state = start();
    show();
  };
  window.addEventListener('pagehide', voice.stop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) voice.stop();
  });
  find('#main').setAttribute('tabindex', '-1');
  await loading.done();
  show();
}
