// O jogo aberto pela página pai: uma atividade só, com nível e ajustes dela.
// Sem registro, a tela é a mesma e `emitir` é nulo: nada é contado nem enviado.
// Sem links, sem estantes, sem preferências lidas ou gravadas.
import { beginLoading } from '../loading.mjs';
import { symbol } from '../play/controls.mjs';
import { silence, tap } from '../room/sound.mjs';
import { routeGame } from '../catalog.mjs';
import { mountSchool } from '../school-scene.mjs';
import * as pares from '../games/pares.mjs';
import * as estacao from '../games/estacao.mjs';
import { criarPartida } from './partida.mjs';
import './tela.css';

const listas = { pares, estacao };
const byId = (id) => document.getElementById(id);

// Numa moldura do pacote, sem abertura válida: nada da escola, nada para tocar.
export function telaNeutra(app) {
  document.title = 'Evolui';
  document.querySelector('.skip').hidden = true;
  app.innerHTML = `<main id="main" class="registro-fim registro-neutra"><div role="alert">
    <h1>Não foi possível abrir o jogo.</h1><p>Chame a pessoa que está com você.</p></div></main>`;
}

export function telaRegistrada(app, music) {
  let atual = null;

  function abrir(abertura, emitir) {
    atual?.fechar('parou-antes');
    document.querySelector('.skip').hidden = false;
    const jogo = routeGame(abertura.jogo);
    const { som, musica, movimento } = abertura.ajustes;
    const settings = {
      level: abertura.nivel,
      motion: movimento,
      animate: movimento,
      sound: som,
      volume: 0.5,
      music: musica,
      musicVolume: 0.2,
      mode: 'assistido',
    };
    let partida = null,
      scene = null,
      desmontar = null,
      painel = null,
      fechada = false,
      jogando = false;
    const registro = (caminho) => (mesa) => {
      jogando = true;
      if (!emitir) return null;
      partida = criarPartida({ abertura, caminho, mesa, emitir });
      const { pronto } = partida;
      // Uma página que já abriu escondida começa em pausa.
      partida.pronto = () => {
        pronto();
        if (document.hidden) partida.pausar('tela-oculta');
      };
      return partida;
    };
    const oculta = () => partida?.[document.hidden ? 'pausar' : 'retomar']('tela-oculta');
    const tecla = (e) => {
      if (e.key !== 'Escape' || painel || !jogando) return;
      e.preventDefault();
      pausar();
    };
    document.addEventListener('visibilitychange', oculta);
    window.addEventListener('keydown', tecla);

    function fechar(motivo) {
      if (fechada) return;
      fechada = true;
      partida?.terminar(motivo);
      document.removeEventListener('visibilitychange', oculta);
      window.removeEventListener('keydown', tecla);
      painel?.remove();
      scene?.destroy();
      desmontar?.();
      silence();
      app.replaceChildren();
    }
    function encerrar(motivo) {
      if (fechada) return;
      fechar(motivo);
      document.body.classList.remove('immersive');
      music.configure('panel', { ...settings, music: false });
      app.innerHTML = `<main id="main" class="registro-fim"><span aria-hidden="true">✿</span>
        <h1 tabindex="-1">${motivo === 'interrompida-por-falha' ? 'A brincadeira parou aqui' : 'Até a próxima brincadeira'}</h1>
        <p>Chame a pessoa que está com você.</p></main>`;
      app.querySelector('h1').focus({ preventScroll: true });
    }
    function pausar() {
      if (painel || fechada) return;
      partida?.pausar('botao');
      scene?.hold();
      silence();
      painel = document.createElement('dialog');
      painel.id = 'room-panel';
      painel.setAttribute('aria-labelledby', 'panel-heading');
      painel.innerHTML = `<div class="pause-head"><span class="pause-icon" aria-hidden="true">Ⅱ</span>
        <div><h2 id="panel-heading">Pausa</h2><p>Sua brincadeira espera por você.</p></div></div>
        <div class="pause-actions"><button class="primary" id="resume-game" autofocus>${symbol('resume')}Continuar</button>
        <button class="quiet-button" id="stop-game">Parar de brincar</button></div>`;
      document.body.append(painel);
      const sair = () => {
        painel.close();
        painel.remove();
        painel = null;
      };
      const continuar = () => {
        sair();
        partida?.retomar('botao');
        scene?.resume(settings);
      };
      byId('resume-game').onclick = continuar;
      byId('stop-game').onclick = () => {
        sair();
        encerrar('parou-antes');
      };
      painel.oncancel = (e) => {
        e.preventDefault();
        continuar();
      };
      painel.showModal();
    }

    function montarLista() {
      document.body.classList.remove('immersive');
      app.innerHTML = `<main id="main" class="game-page registro-lista"><div class="game-heading"><div><h1 id="game-title" tabindex="-1">${jogo.title}</h1></div>
        <div class="game-actions"><button id="pause-game" class="quiet-button">Ⅱ Pausar</button><button id="stop-list" class="quiet-button">Parar</button></div></div>
        <section class="game-panel" style="--game-accent:${jogo.color}" aria-labelledby="game-title"><div id="game-board"></div></section>
        <div id="feedback" class="feedback" role="status" aria-live="polite"></div></main>`;
      byId('pause-game').onclick = pausar;
      byId('stop-list').onclick = () => encerrar('parou-antes');
      byId('game-board').onclick = (e) => {
        if (e.target.closest('button')) tap(settings.sound, false, settings.volume);
      };
      const falar = (mensagem) => {
        byId('feedback').textContent = String(mensagem);
      };
      desmontar = listas[abertura.jogo].mount(byId('game-board'), {
        level: abertura.nivel,
        settings: { ...settings, motion: movimento },
        feedback: falar,
        complete: falar,
        registro: registro('lista'),
      });
    }
    async function montar() {
      document.documentElement.dataset.motion = movimento ? 'on' : 'off';
      document.title = jogo.title;
      music.configure('room', settings);
      const load = beginLoading('Preparando ' + jogo.title + '…', { immediate: true });
      try {
        await load.painted();
        if (fechada) return;
        document.body.classList.add('immersive');
        app.innerHTML = `<main id="main" class="immersive-room" aria-label="${jogo.title}"><div id="world" role="region" aria-label="${jogo.title}" inert></div>
          <nav class="accessible-controls" aria-label="Controles da sala"></nav></main>`;
        scene = mountSchool(byId('world'), {
          ...settings,
          registro: registro('cena'),
          getSettings: () => settings,
          onPause: (acao) => (acao === 'lost' ? encerrar('interrompida-por-falha') : pausar()),
          onReturn: () => encerrar('parou-antes'),
        });
      } catch (e) {
        // Sem WebGL, a mesma brincadeira abre em botões.
        console.warn('Cena indisponível:', e.message);
        scene = null;
      }
      if (fechada) return load.done();
      // O carregamento só sai com o jogo já no lugar, para a sala não piscar.
      if (!scene) montarLista();
      else {
        byId('world').inert = false;
        scene.enter(abertura.jogo);
      }
      await load.done();
      if (!fechada) byId('game-title')?.focus({ preventScroll: true });
    }
    atual = { fechar };
    montar();
  }
  return { abrir };
}
