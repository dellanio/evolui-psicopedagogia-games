import {btn,row,prompt,action,panel} from './ui.mjs';
import {stamps,words,printWord,rotate} from './rules.mjs';
import {icon,svg,r,p,c} from './art.mjs';

// Sampled paths form an optional, forgiving tracing exercise for every letter.
const letters={
 A:'M14 88L47 12L80 88M28 58H65',B:'M21 89V13H48C89 11 82 51 47 50H21M48 50C90 49 87 89 50 89H21',
 C:'M77 22C17-24-7 112 76 79',E:'M77 13H22V88H77M22 50H68',G:'M74 23C14-24-8 112 78 80V53H53',
 I:'M26 13H74M50 13V88M26 88H74',L:'M22 13V87H76',
 M:'M12 88V14L50 62L88 14V88',O:'M50 13C5 13 5 88 50 88C95 88 95 13 50 13',
 P:'M23 88V13H52C88 13 88 54 52 54H23',R:'M23 88V13H52C88 13 88 54 52 54H23M49 54L80 88',
 S:'M77 24C49-5 3 24 33 42C42 47 60 50 69 57C95 85 42 100 19 77',
 T:'M12 13H88M50 14V88',U:'M18 13V56C18 100 82 100 82 56V13',
 V:'M12 13L50 88L88 13',X:'M17 13L83 88M83 13L17 88',
 Ã:'M14 90L47 28L80 90M28 65H65M30 14Q37 6 47 13T65 11',Ç:'M77 21C17-23-7 101 76 69M49 75Q62 91 45 94'
};
const tile=(s)=>`<b>${s}</b>`;
export function palavras(root,ctx){
  const level=ctx.level;
  let i=0,answer,reference,pieces,filled,holes,selected=null,done=false,model=false,trace=false;
  const board=panel(root,ctx,{act,tip(){
    if(done)return ctx.feedback('A palavra ficou pronta!');
    const idx=holes.find(n=>filled[n]?.char!==reference[n].char);
    if(idx===undefined)return ctx.feedback('Agora aperte a prensa.');
    const match=pieces.find(piece=>piece.char===reference[idx].char&&!filled.includes(piece))||
      pieces.find(piece=>piece.char===reference[idx].char);
    selected=match;model=true;
    draw('place:'+idx);
    ctx.feedback('Carimbe a letra '+match.char+' no espaço '+(idx+1)+'.');
  }});
  function setup(){
    answer=words[i][1];reference=stamps(answer);
    holes=level===3?reference.map(t=>t.id):[level===1?0:1+i%(reference.length-1)];
    filled=reference.map(t=>holes.includes(t.id)?null:t);
    const need=reference[holes[0]];
    const extra=['I','U','A','E','O','B','P'].filter(k=>k!==need.char).slice(0,2).map((char,j)=>({char,id:10+j}));
    pieces=level===3?rotate(reference,1):rotate([need,...extra],1+i);
    trace=done=false;model=level===1;selected=null;
  }
  function draw(focus){
    const head=done?'A prensa imprimiu '+answer+'!':level===3?'Monte o nome da figura.':level===2?'Qual letra está faltando?':'Encontre a primeira letra.';
    const pending=holes.find(n=>!filled[n])??holes.find(n=>filled[n]?.char!==reference[n].char);
    const slots=filled.map((piece,n)=>{
      const html=tile(piece?.char||'＿');
      return !holes.includes(n)||done?'<span class="v-fixed">'+html+'</span>':
        btn('place:'+n,html,'v-slot '+(pending===n?'v-pending':''),null,'Espaço '+(n+1)+(piece?', letra '+piece.char:', vazio'));
    }).join('');
    const stock=pieces.map((piece,n)=>{
      const used=filled.includes(piece);
      return btn('select:'+piece.id,tile(piece.char),'v-stamp '+(used?'v-used':''),selected===piece,
        'Carimbo '+piece.char+', peça '+(n+1)+(used?', já na palavra':''));
    }).join('');
    const top='<span role="img" aria-label="Figura de '+answer.toLowerCase()+'">'+icon(words[i][0])+'</span><div>'+(model||done?'<strong>'+answer+'</strong>':'')+
      (level===3&&!done?btn('model',model?'Ocultar modelo':'Ver modelo','',model):'')+'</div>';
    const press=svg(r(8,29,84,57,7,'#ce7d4a')+r(21,45,58,28,4,'#e6f3ea')+p('M50 34V12M32 12H68','none','#545c50',10)+r(28,35,44,22,4,'#6c9781')+c(46,45,3,'#fffaf0'),100,100);
    board.paint(prompt(head,i,words.length)+row(top,'v-copy')+
      '<div class="v-press">'+row(slots,'v-slots')+'</div>'+
      (done?row(action(i,words.length,'Outra palavra')):
        row(stock,'v-ink')+
        (trace?drawTrace():'')+
        row(btn('trace',trace?'Fechar traçado':'Traçar letra','',trace)+btn('print',press+'Imprimir','v-primary',null,'Imprimir palavra',filled.includes(null)),'v-controls')),focus);
  }
  function drawTrace(){
    const letter=selected?.char||reference[holes[0]].char;
    return `<div class="v-trace"><svg viewBox="0 0 100 100" aria-label="Contorno da letra ${letter}" role="img">
      <path d="${letters[letter]}" stroke="#e8d0a9" stroke-width="13" stroke-linecap="round" fill="none" />
      <path d="${letters[letter]}" stroke="#6a4b2b" stroke-width="3.5" stroke-dasharray="0.5 8" stroke-linecap="round" fill="none"/>
      <g></g></svg><div>Se quiser, siga os pontos com o dedo ou use os botões.
      ${row(btn('dot','Ligar ponto')+btn('clear','Apagar'))}</div></div>`;
  }
  function dot(x,y){
    const group=board.box.querySelector('.v-trace g');
    if(group&&group.childElementCount<500)group.insertAdjacentHTML('beforeend',c(x,y,4,'#377861','none'));
  }
  function move(e){
    if(!e.buttons||ctx.signal?.aborted||!e.target.closest('.v-trace svg'))return;
    const rect=board.box.querySelector('.v-trace svg').getBoundingClientRect();
    dot((e.clientX-rect.left)*100/rect.width,(e.clientY-rect.top)*100/rect.height);
  }
  board.box.addEventListener('pointerdown',move);
  board.box.addEventListener('pointermove',move);
  function act(key,id){
    let focus;
    if(key==='next'){
      if(++i===words.length)return board.finish('Você imprimiu as doze palavras!');
      setup();ctx.feedback('Escolha um carimbo e toque no espaço.');focus='start';
    }
    if(key==='model')model=!model;
    if(key==='trace')trace=!trace;
    if(key==='dot'){
      const path=board.box.querySelector('.v-trace path'),group=board.box.querySelector('.v-trace g');
      const at=Number(group.dataset.at||0),len=path.getTotalLength();
      const {x,y}=path.getPointAtLength(Math.min(len,at));
      dot(x,y);group.dataset.at=(at>=len?0:at+8);
      return;
    }
    if(key==='select'){
      selected=pieces.find(piece=>piece.id===+id);
      ctx.feedback('Carimbo '+selected.char+'. Escolha um espaço.');
    }
    if(key==='place'){
      const n=+id;
      if(!selected){
        if(!filled[n])return ctx.feedback('Escolha um carimbo primeiro.');
        selected=filled[n];filled[n]=null;
        ctx.feedback('Você retirou a letra '+selected.char+'.');
      }else{
        const old=filled.indexOf(selected);
        if(old!==-1&&old!==n) filled[old]=filled[n];
        filled[n]=selected;selected=null;trace=false;
        ctx.feedback(filled.includes(null)?'Escolha a próxima letra.':'Confira e use a prensa.');
        focus=filled.includes(null)?'select:'+pieces.find(t=>!filled.includes(t)).id:'print';
      }
    }
    if(key==='print'){
      done=printWord(answer,filled);
      if(!done){
        const miss=holes.find(n=>filled[n]?.char!==reference[n].char);
        ctx.feedback('Vamos olhar o espaço '+(miss+1)+' outra vez. Você pode trocar só essa letra.');
        focus='place:'+miss;
      }else{ctx.feedback('A palavra é '+answer+'!');focus='next';}
    }
    draw(focus);
  }
  setup();draw();
  return board.close;
}
