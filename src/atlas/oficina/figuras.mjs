import { animals, figureSlots, place } from './rules.mjs';
import { svg, key, ask, row, tabletop, note } from './ui.mjs';

const eye=(x,y)=>`<circle cx="${x}" cy="${y}" r="8" fill="#43352c" stroke="none"/><circle cx="${x+2}" cy="${y-2}" r="2.6" fill="white" stroke="none"/>`;
const wheel=x=>`<circle cx="${x}" cy="131" r="28" fill="#405c61"/><circle cx="${x}" cy="131" r="13" fill="#fdd681"/>`;
const toys={
  peixe:['Peixe',`<path d="M100 55Q113 5 151 15L176 61M101 120Q134 164 166 153L174 117" fill="#ed9650"/>
    <path d="M184 82Q226 28 280 25L263 90L280 153Q226 147 184 101Z" fill="#e9844c"/>
    <path d="M24 89Q58 -9 179 57L214 90L180 123Q65 186 24 89Z" fill="#58b4b2"/>
    <path d="M24 89Q48 39 92 39Q72 91 97 139Q48 133 24 89Z" fill="#f6c65f"/>
    <path d="M118 91Q151 87 181 108Q163 132 118 91Z" fill="#f8b760"/>
    <path d="M115 59q10 18 20 0M141 68q10 17 20 0M36 104Q48 109 55 99" fill="none"/>
    ${eye(61,74)}`],
  carro:['Carro',`<path d="M18 124V95Q18 73 57 73L95 26H185Q211 26 236 74Q283 72 283 104V125Q267 139 19 127Z" fill="#e46745"/>
    <path d="M75 73L104 38H144V73ZM156 73V38H181Q201 38 223 73Z" fill="#c4e7df"/>
    <path d="M21 111H280" stroke="#f9c05c" stroke-width="8"/>
    <path d="M132 85H153" fill="none"/>${wheel(74)}${wheel(223)}
    <circle cx="34" cy="93" r="9" fill="#fff3ad"/>`],
  raposa:['Raposa',`<path d="M158 98Q245 127 237 24Q333 100 225 144L146 130Z" fill="#e87f40"/>
    <path d="M235 67L237 24Q263 46 274 73L254 66L252 80Z" fill="#fff4d3"/>
    <path d="M84 148Q75 51 157 65Q205 66 215 146H184L175 125L126 127L119 151Z" fill="#eb8747"/>
    <path d="M35 68L26 15L75 41Q96 30 117 40L156 17L149 87Q104 150 51 105Z" fill="#f39953"/>
    <path d="M35 68Q76 72 92 96Q119 69 149 72Q148 112 96 124Q41 120 35 68Z" fill="#fff4d3"/>
    ${eye(65,65)}${eye(121,65)}<path d="M81 98H103Q91 118 81 98Z" fill="#44332c"/>`],
  coruja:['Coruja',`<path d="M109 60Q56 30 13 57Q24 110 98 126L152 103L205 126Q280 110 287 57Q242 30 188 60Z" fill="#a086be"/>
    <path d="M83 91L52 83M224 91L254 83M119 143L111 163M182 143L190 163" stroke-width="10"/>
    <path d="M86 23L128 39Q149 29 170 39L213 23L205 77Q220 146 150 150Q78 147 95 78Z" fill="#bca3d4"/>
    <circle cx="125" cy="72" r="25" fill="#fff5d5"/><circle cx="175" cy="72" r="25" fill="#fff5d5"/>
    ${eye(125,72)}${eye(175,72)}<path d="M137 96L150 110L163 96L150 87Z" fill="#eaa74b"/>
    <path d="M119 116q10 16 20 0M161 116q10 16 20 0M139 128q10 14 20 0" fill="none"/>`],
  barco:['Barco',`<path d="M37 100L77 28H132V102M143 96V12L236 96Z" fill="#fff0be"/>
    <path d="M143 12L187 23L143 35Z" fill="#d85546"/>
    <path d="M12 102H288L242 150H49Z" fill="#368e9f"/>
    <path d="M36 116H261" stroke="#a7ded1" stroke-width="8"/>
    <path d="M62 63H127" stroke="#edab4c" stroke-width="13"/>
    <path d="M30 158q25 -15 50 0t50 0t50 0t50 0t50 0" stroke="#4cb8c9" fill="none" stroke-width="9"/>`],
  viola:['Violão',`<path d="M132 74L267 39L284 75L139 106Z" fill="#97663f"/>
    <path d="M106 38Q74 8 35 45Q-6 84 48 144Q91 177 125 134Q179 139 179 94Q177 50 142 45Z" fill="#efb04c"/>
    <circle cx="112" cy="88" r="30" fill="#7c4839"/><path d="M57 79L70 123" stroke-width="12"/>
    <path d="M229 45L270 28L288 76L240 82Z" fill="#b0653e"/>
    <path d="M62 96L267 48M65 106L269 58" stroke="#ffe098" fill="none"/>`],
  maca:['Maçã',`<path d="M137 56Q143 18 164 9" fill="none" stroke-width="10"/>
    <path d="M158 46Q194 1 245 21Q228 58 158 46Z" fill="#77a563"/>
    <path d="M146 55Q64 6 47 79Q39 179 148 149Q232 188 247 92Q248 32 192 44Z" fill="#e46a51"/>
    <path d="M81 76Q106 55 145 72Q211 40 213 98Q210 148 145 132Q71 151 81 76Z" fill="#ffe9bb"/>
    <path d="M121 89Q101 118 133 109ZM167 110Q193 116 176 88Z" fill="#764835"/>`],
  aviao:['Avião',`<path d="M115 74L81 14H136L207 78M233 80L255 30H286L278 100Z" fill="#e78851"/>
    <path d="M22 86Q32 58 84 62L281 77Q289 109 253 112L49 117Q11 118 22 86Z" fill="#77b9bd"/>
    <path d="M117 100L77 162H135L204 101Z" fill="#f5aa4d"/>
    <circle cx="72" cy="88" r="14" fill="#fff1cc"/><circle cx="111" cy="88" r="13" fill="#fff1cc"/>
    <path d="M26 59L26 125" stroke-width="10"/>`]
};
const ids=Object.keys(toys);
function cut(id, box='0 0 300 180',fitted=false) {
  const [x,y,width,height]=box.split(' ');
  return svg(`<svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="${box}" overflow="hidden"><g stroke="#67422e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${toys[id][1]}</g></svg>`,box,fitted?'preserveAspectRatio="none"':'');
}
// The center seam on the three-part board separates the fin from the body.
// Every template shares the same anchor rectangles so pieces also mix in free play.
const cuts={
  1:['0 0 150 180','150 0 150 180'],
  2:['0 0 200 90','0 90 200 90','200 0 100 180'],
  3:['0 0 150 90','0 90 150 90','150 0 150 90','150 90 150 90']
};
const anchors={
  1:['lado esquerdo','lado direito'],
  2:['parte de cima','parte de baixo','lado direito'],
  3:['em cima à esquerda','embaixo à esquerda','em cima à direita','embaixo à direita']
};
function description(id,level,i) {
  if(id==='peixe'&&level===2) return ['Cabeça do peixe','Nadadeira','Cauda do peixe'][i];
  if(id==='carro'&&level===2&&i===1) return 'Roda do carro';
  return toys[id][0]+', '+anchors[level][i];
}

export function metades(root,ctx) {
  const level=ctx.level;
  let mode='Montar', base='peixe', source='carro', selected=null, missed=-1;
  let guided={}, bicho={}, mixed=Object.fromEntries(figureSlots(base,2).map((s,i)=>[i,s]));
  const {el,paint,dispose}=tabletop(root,ctx,'toys',act);
  const modes=['Montar','Bichos no Lugar','Inventar'];
  const tray = () => mode===modes[1]?animals:figureSlots(mode==='Inventar'?source:base,mode==='Inventar'?2:level);
  const progress = () => mode===modes[1]?bicho:mode==='Inventar'?mixed:guided;
  const slots = () => mode===modes[1]?animals:figureSlots(base,mode==='Inventar'?2:level);
  function render(focus) {
    const wild=mode===modes[1], free=mode==='Inventar';
    const n=free?2:level, state=progress(), pieces=tray();
    const full=!free && Object.keys(state).length===slots().length;
    const title=full?(wild?'Os três bichos chegaram!':'Você montou a figura!'):
      wild?'Leve cada bicho até sua sombra.':free?'Misture partes de brinquedos diferentes.':
      (base==='peixe'&&n===2&&!state[2]?'Qual cauda completa este peixe?':'Vamos montar? Escolha uma parte e toque no encaixe.');
    const targets=slots().map((s,i)=>{
      const done=!!state[i], id=(state[i]||s).split('-')[0];
      const art=wild?cut(id):done||n<3?cut(id,cuts[n][i],true):'';
      const caption=wild?toys[id][0]:anchors[n][i];
      const cls='of-socket '+(done?'of-fitted':n===3&&!wild?'of-blank':'of-ghost')+
        (missed===i?' of-miss':'');
      return key('put:'+i,art||`<span>${i+1}</span>`,null,cls,done&&!free,
        (done?'Peça colocada, ':'Encaixe, ')+caption);
    }).join('');
    // Move the first tile to the end, so the loose parts always start out of order.
    const options=pieces.slice(1).concat(pieces[0]).map(s=>{
      const i=pieces.indexOf(s),id=s.split('-')[0],used=!free && !!state[i];
      const label=wild?toys[id][0]:description(id,n,i);
      return key('pick:'+s,wild?cut(id)+label:cut(id,cuts[n][i]),selected===s,
        'of-tile of-part'+(used?' of-used':''),used,label);
    }).join('');
    const match=selected?pieces.indexOf(selected):-1;
    const list=ids.map(id=>key('model:'+id,cut(id)+toys[id][0],(free?source:base)===id,'of-model')).join('');
    paint(
      row(modes.map(m=>key('mode:'+m,m,mode===m)).join(''),'of-tabs')+
      ask(title)+
      `<div class="${wild?'of-habitat':'of-body of-cut-'+n}">${targets}</div>`+
      (full?row(key('finish','Terminar',null,'of-main')+(!wild?key('mix','Misturar peças'):'')):
        row(options,'of-tray'))+
      (wild?'':`<div class="of-library"><label>${free?'Tirar partes de':'Brinquedos'}</label>${row(list,'of-models')}</div>`)+
      (free?row(key('restore','Voltar à figura inteira')):'')+
      (selected?note(free?'Toque onde a parte encaixa.':wild?'Agora escolha uma sombra.':'Agora toque no encaixe.'):''),
      focus);
    if(free&&match>=0) el.querySelectorAll('.of-socket')[match].classList.add('of-clue');
  }
  function act(action,v) {
    missed=-1;
    if(action==='finish')return ctx.complete(mode===modes[1]?'Todos os bichos estão em casa!':'Brinquedo montado!');
    if(action==='mode'||action==='mix'){mode=v||'Inventar'; selected=null;}
    if(action==='model'){
      if(mode==='Inventar') source=v;
      else if(v!==base){
        base=v; guided={};
        mixed=Object.fromEntries(figureSlots(base,2).map((s,i)=>[i,s]));
      }
      selected=null;
    }
    if(action==='restore'){mixed=Object.fromEntries(figureSlots(base,2).map((s,i)=>[i,s])); selected=null;}
    if(action==='pick') selected=v;
    if(action==='put'){
      if(!selected) return ctx.feedback('Escolha uma peça na bandeja.');
      const i=Number(v),free=mode==='Inventar';
      const next = free && i!==tray().indexOf(selected)?progress():place(progress(),slots(),selected,i,free);
      if(next===progress()){
        missed=i;
        ctx.feedback(mode===modes[1]?'Procure o mesmo contorno.':'Observe o lado da emenda e tente de novo.');
      } else {
        if(free) mixed=next;
        else if(mode===modes[1]) bicho=next;
        else guided=next;
        selected=null;
        ctx.feedback(free?'Você criou uma combinação!':'Encaixou!');
        const nextPiece=tray().find((s,i)=>!next[i]);
        return render(free?'model:'+source:nextPiece?'pick:'+nextPiece:'finish');
      }
    }
    render();
  }
  ctx.hint(()=>{
    const i=selected?tray().indexOf(selected):tray().findIndex((s,j)=>mode==='Inventar'||!progress()[j]);
    if(i<0) return ctx.feedback('Você já completou todos os encaixes.');
    const address=selected?'put:'+i:'pick:'+tray()[i];
    el.querySelector('[data-action="'+address+'"]')?.classList.add('of-clue');
    ctx.feedback(selected?'Coloque a peça na moldura marcada.':'Experimente a figura marcada.');
  });
  // Two taps, keyboard and dragging lead through the very same placement rule.
  let drag=null;
  el.addEventListener('pointerdown',e=>{
    const tile=e.target.closest('[data-action^="pick:"]:enabled');
    if(!tile||!e.isPrimary||e.button!==0) return;
    drag={tile,x:e.clientX,y:e.clientY,id:e.pointerId};
    tile.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)<8&&!drag.moved) return;
    drag.moved=true;
    drag.tile.style.transform='translate('+dx+'px,'+dy+'px)';
    drag.tile.style.zIndex='4';
    drag.tile.style.pointerEvents='none';
    const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest('.of-socket:enabled');
    el.querySelectorAll('.of-over').forEach(x=>x.classList.remove('of-over'));
    if(slot&&el.contains(slot)) {
      slot.classList.add('of-over');
      // Gently attract the piece to the center as it approaches an anchor.
      const target=slot.getBoundingClientRect();
      const here=drag.tile.getBoundingClientRect();
      const sx=target.left+target.width/2-here.left-here.width/2;
      const sy=target.top+target.height/2-here.top-here.height/2;
      if(Math.hypot(sx,sy)<32)
        drag.tile.style.transform='translate('+(dx+sx*.5)+'px,'+(dy+sy*.5)+'px)';
    }
  });
  function stop(e) {
    if(!drag||e&&drag.id!==e.pointerId) return;
    const {tile,moved}=drag;
    drag=null;
    if(!moved) return;
    const dest=el.querySelector('.of-over');
    tile.removeAttribute('style');
    if(dest&&e?.type==='pointerup'){
      selected=tile.dataset.action.slice(5);
      act('put',dest.dataset.action.slice(4));
    }else render();
  }
  el.addEventListener('pointerup',stop);
  el.addEventListener('pointercancel',stop);
  ctx.onPause(paused=>{if(paused)stop()});
  render();
  return dispose;
}
