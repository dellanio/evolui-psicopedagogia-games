import { atlas } from './catalog.mjs';
import { birdArt, branch, hills } from './contar/birds.mjs';
import { p, c, r, g, svg, icon, shape } from './vila/art.mjs';
import { vegetable } from './quintal/art.mjs';
import './directory.css';

const coral='#ef805d', green='#52a287', yellow='#ffcb61', paper='#fff7dc', blue='#69adc8', ink='#4a3f3a';
const simple = {pomares:'maca',mala:'mala',oficios:'regador',varal:'barco',casa:'casa',metades:'peixe',finais:'livro',mudou:'caixa',atelie:'pincel'};
function sticker(id){
  if(simple[id])return icon(simple[id]);
  const drawings={
    ninhos:birdArt(2),
    tatu:svg(p('M13 62Q18 14 60 22Q86 25 89 65L17 78L5 84Z','#b891ad')+p('M27 35Q41 44 35 70M42 27Q58 36 51 65M56 23Q73 29 66 59')+
      p('M29 68v12h11l3-12M59 68v12h11l3-12M51 63Q53 38 70 44Q82 49 94 66Q93 78 67 72Z','#f0b079')+p('M57 50Q48 26 62 29Q68 30 65 49',coral)+c(74,56,2,ink)+c(93,66,3,ink)),
    correio:svg(r(8,23,84,57,8,yellow)+p('M10 25L50 56L90 25M10 78L39 48M91 78L60 47')+p('M50 68Q20 47 37 39Q45 35 50 44Q60 30 68 43Q73 55 50 68',coral)),
    'ponte-numeros':svg(p('M7 76Q50 31 93 76V56Q50 9 7 56Z',yellow)+p('M23 45V25M77 45V25M7 56V30Q50 1 93 30V56')+p('M8 85q10-6 21 0t21 0t21 0t21 0','none',blue,5)),
    quitanda:svg(r(17,20,66,46,9,green)+r(24,26,50,22,4,paper)+r(6,57,88,27,5,coral)+r(43,67,14,5,2,yellow)+c(73,75,15,yellow)+c(73,75,9,yellow)),
    relogio:svg(c(50,50,42,coral)+c(50,50,34,paper)+p('M51 28V50L66 57','none',ink,6)+c(51,50,4,yellow)),
    palavras:svg(g(5,29,.85,r(0,0,63,64,7,yellow)+p('M15 48L31 15L47 48M22 37H41','none',ink,6),-12)+g(50,33,.8,r(0,0,60,61,7,coral)+p('M19 14V47H33Q50 39 35 30Q49 12 34 14ZM19 30H35','none',paper,6),9)),
    sentidos:svg(p('M58 59L87 88','none',ink,16)+p('M58 59L87 88','none',coral,10)+c(40,40,31,yellow)+c(40,40,24,'#c4eced')+p('M26 39Q26 31 34 27','none',paper,5)),
    sons:svg(p('M20 45L73 9','none',ink,4)+r(5,27,90,58,10,coral)+r(12,33,76,13,4,paper)+c(31,65,15,green)+c(31,65,8,ink)+c(60,64,6,yellow)+c(79,64,6,yellow)),
    batuque:svg(r(14,40,72,45,8,blue)+p('M14 45L30 80L49 43L70 80L86 45','none',paper,4)+r(9,35,82,11,4,coral)+r(9,78,82,10,4,coral)+p('M15 10L39 28M85 10L61 28','none',ink,5)+c(39,28,6,yellow)+c(61,28,6,yellow)),
    sombras:svg(g(32,93,1,r(-12,-60,24,60,6,green)+p('M-22-75L-12-47H12L22-75Z',coral)+r(-23,-81,46,10,4,yellow)+c(0,-35,5,paper),28)),
    rampa:svg(p('M9 36L92 85H9Z',green)+c(49,36,22,coral)+c(43,30,5,paper,'none')),
    cena:svg(r(8,15,84,72,5,yellow)+r(15,24,70,55,4,paper)+g(31,34,.4,shape('sol'))+p('M10 22Q18 51 33 55L23 81H10ZM90 22Q82 51 67 55L77 81H90Z',coral)),
    retalhos:svg([coral,green,blue,yellow].map((color,i)=>g(9+42*(i%2),9+42*Math.floor(i/2),1,r(0,0,39,39,7,color)+c(19,19,8,paper))).join('')),
    horta:vegetable(0,0),
  };
  return drawings[id];
}

const filters=['Todos','Números','Comunicação','Exploração','Criação','Memória','Pilotos 3D'];
const tags = [1,3,2,1,1,1,1,3,3,5,2,3,3,4,3,3,3,2,5,4,3,2,4,5];
export function directory(main, launch, all) {
  main.className='atlas-directory';
  main.innerHTML=`<section class="ad-welcome">
    <div><span class="eyebrow">JARDIM DA CIRANDA</span><h1>Vamos brincar?</h1>
    <p>Escolha uma das 24 brincadeiras do Atlas em 3D.</p></div>
    <div class="ad-tree" aria-hidden="true">${hills}<div>${birdArt(1)}${birdArt(2)}${birdArt(0)}</div>${branch}</div>
  </section>
  <nav class="ad-nav" aria-label="Filtrar por tema">${filters.map((label,i)=>`<button data-topic="${i}" aria-pressed="${i===0}">${label}</button>`).join('')}</nav>
  <div class="ad-grid">${atlas.map((game,i)=>`<button data-game="${game.id}" data-tag="${tags[i]}">
    <span class="ad-pic" style="background:${game.color}">${sticker(game.id)}</span>
    <span class="ad-copy"><strong>${game.title}</strong><span>${game.goal}</span></span>
    <span class="ad-chevron" aria-hidden="true">›</span>
  </button>`).join('')}</div>
  <footer><button class="quiet-button" id="ad-all">Ver todo o acervo</button><span>✿ evolui.</span></footer>`;
  main.querySelector('#ad-all').onclick=all;
  const games=main.querySelectorAll('[data-game]');
  const topics=main.querySelectorAll('[data-topic]');
  games.forEach((b,i)=>b.onclick=()=>launch(atlas[i]));
  for(const button of topics)button.onclick=()=>{
    const topic=button.dataset.topic;
    for(const b of topics)b.setAttribute('aria-pressed',String(b===button));
    for(const b of games)b.hidden=topic==='6' ? !['ninhos','tatu','quitanda'].includes(b.dataset.game) : topic!=='0' && topic!==b.dataset.tag;
  };
}
