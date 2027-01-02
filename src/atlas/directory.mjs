import { atlas } from './catalog.mjs';
import { birdArt } from './contar/birds.mjs';
import './directory.css';

// The two sheets contain twelve scenes each, in reading order.
const cards = {
  ninhos: [0, 1, 'Conta os pássaros e liga a quantidade ao número correspondente.'],
  tatu: [1, 3, 'Posiciona o tatu para explorar noções como em cima, embaixo e entre.'],
  correio: [2, 2, 'Combina figuras para fazer pedidos, recusar ou pedir ajuda.'],
  pomares: [3, 1, 'Compara os pomares e ajusta a quantidade de maçãs para igualar os dois.'],
  'ponte-numeros': [4, 1, 'Escolhe as tábuas que faltam para completar a sequência numérica.'],
  quitanda: [5, 1, 'Junta moedas e vales para praticar a soma ao pagar uma compra.'],
  relogio: [6, 1, 'Move os ponteiros para relacionar horários e atividades do dia.'],
  mala: [7, 3, 'Escolhe o que levar na mala de acordo com o tempo.'],
  oficios: [8, 3, 'Escolhe ferramentas para relacionar cada objeto à sua função.'],
  varal: [9, 5, 'Lembra das pistas e procura a figura que combina com elas.'],
  palavras: [10, 2, 'Organiza letras para formar palavras e explorar a escrita.'],
  sentidos: [11, 3, 'Explora objetos e identifica suas características pelos sentidos.'],
  sons: [12, 3, 'Associa o som à sua origem para descobrir quem está atrás da cortina.'],
  batuque: [13, 4, 'Cria e repete batidas para explorar ritmos e sequências.'],
  sombras: [14, 3, 'Compara contornos para encontrar a figura que projeta a sombra.'],
  rampa: [15, 3, 'Testa formas na rampa e observa quais rolam ou param.'],
  casa: [16, 3, 'Escolhe onde guardar os objetos para praticar a organização.'],
  cena: [17, 2, 'Escolhe a próxima cena para explorar a sequência da história.'],
  metades: [18, 5, 'Combina as partes do bicho para reconhecer a figura inteira.'],
  retalhos: [19, 4, 'Combina formas e cores para montar uma paisagem de tecido.'],
  horta: [20, 3, 'Compara alimentos inteiros e cortados para reconhecer cada ingrediente.'],
  finais: [21, 2, 'Experimenta escolhas e compara dois finais para a mesma história.'],
  atelie: [22, 4, 'Repete formas e cores para criar padrões no tecido.'],
  mudou: [23, 5, 'Lembra onde estavam os brinquedos e identifica o que mudou de lugar.'],
};
const themes = ['Todos','Números','Comunicação','Exploração','Criação','Memória','Pilotos 3D'];
const icons = ['⊞','🌉','💌','🔍','🥁','🧸','🧊'];
let topic = 0, page = 0, size;

export function directory(main, launch, all) {
  size ??= matchMedia('(max-width: 660px)').matches ? 3 : 6;
  main.className = 'atlas-directory';
  main.innerHTML = `
    <div class="ad-title"><h1>O que vamos jogar?</h1>
      <div aria-hidden="true">${[1,2,0].map(n=>birdArt(n)).join('')}</div>
      <span id="ad-count"></span>
    </div>
    <nav class="ad-nav" aria-label="Temas"><strong>Temas</strong>
      ${themes.map((t,i)=>`<button data-topic="${i}"><span aria-hidden="true">${icons[i]}</span>${t}</button>`).join('')}
      <a class="imitar-link" href="?jogo=mestre-mandou">Mestre Mandou</a>
    </nav>
    <div class="ad-grid"></div>
    <div class="ad-size" role="group" aria-label="Jogos por página">
      ${[3,6,12].map(n=>`<button data-size="${n}" aria-label="${n} jogos por página">${n}</button>`).join('')}
    </div>
    <div class="ad-pages">
      <button id="ad-prev" aria-label="Página anterior">←</button>
      <span aria-live="polite" id="ad-status"></span>
      <button id="ad-next" aria-label="Próxima página">→</button>
    </div>
    <button class="quiet-button" id="ad-all">Ver todo o acervo</button>`;
  const find = s => main.querySelector(s);
  const grid = find('.ad-grid');
  const prev = find('#ad-prev'), next = find('#ad-next');
  const topics = main.querySelectorAll('[data-topic]');
  const sizes = main.querySelectorAll('[data-size]');
  function render() {
    const filtered = atlas.filter(({id}) => topic === 6
      ? ['ninhos','tatu','quitanda'].includes(id)
      : !topic || cards[id][1] === topic);
    const pages = Math.ceil(filtered.length / size);
    for (const b of topics) b.setAttribute('aria-pressed', Number(b.dataset.topic) === topic);
    for (const b of sizes) b.setAttribute('aria-pressed', Number(b.dataset.size) === size);
    find('#ad-count').textContent = filtered.length + ' brincadeiras';
    find('#ad-status').textContent = (page + 1) + ' de ' + pages;
    prev.disabled = page === 0;
    next.disabled = page === pages - 1;
    grid.replaceChildren();
    for (const game of filtered.slice(page * size, (page+1) * size)) {
      const [i, , description] = cards[game.id];
      const b = document.createElement('button');
      b.dataset.game = game.id;
      b.innerHTML = `<span aria-hidden="true" class="ad-pic"><span class="ad-image sheet-${Math.floor(i/12)}"
        style="background-position:${i%3*50}% ${Math.floor(i%12/3)*100/3}%"></span></span>
        <strong>${game.title}</strong><span class="ad-go" aria-hidden="true">▶</span>
        <span class="ad-goal">${description}</span>`;
      b.onclick = () => launch(game);
      grid.append(b);
    }
  }
  function change(n) {
    page = n;
    render();
    grid.firstElementChild.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  for (const b of topics) b.onclick = () => { topic = Number(b.dataset.topic); page = 0; render(); };
  for (const b of sizes) b.onclick = () => { size = Number(b.dataset.size); change(0); };
  prev.onclick = () => change(page-1);
  next.onclick = () => change(page+1);
  find('#ad-all').onclick = all;
  render();
}
