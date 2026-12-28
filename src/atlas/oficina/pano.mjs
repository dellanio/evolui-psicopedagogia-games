import { quilt, place, readDesign, undo, picture } from './rules.mjs';
import { scenes, templates, fabrics, artwork, defs, linePath } from './tecidos.mjs';
import { svg, key, row, ask, note, tabletop } from './ui.mjs';

export function retalhos(root,ctx) {
  const custom=readDesign(ctx.data?.estampa);
  const views=custom?[{name:'Meu desenho',art:artwork(custom,'ofquilt')},...scenes]:scenes;
  const tiles=quilt(ctx.level),slots=tiles.map(t=>t.id),cols=ctx.level===3?3:2;
  const order=tiles.length===2?[1,0]:tiles.length===4?[2,3,1,0]:[3,5,0,1,2,4];
  const label=({col,row})=>'linha '+(row+1)+', coluna '+(col+1);
  let view=0,selected=null,state={},reference=ctx.level===1,wrong=-1;
  const {el,paint,dispose}=tabletop(root,ctx,'quilt',act);
  function render(focus) {
    const ref=views[view], count=Object.keys(state).length, solved=count===slots.length;
    const art=svg(`<defs><g id="ofquilt-scene">${ref.art}</g></defs>`,'0 0 600 360','class="of-defs"');
    const part=(tile,inFrame=false)=>svg(`<svg x="${tile.col*tile.width}" y="${tile.row*tile.height}" width="${tile.width}" height="${tile.height}" viewBox="${tile.viewBox}" overflow="hidden"><use href="#ofquilt-scene"/></svg>`,tile.viewBox,inFrame?'preserveAspectRatio="none"':'');
    const panel=tiles.map((t,i)=>key('put:'+i,state[i]?part(t,true):`<span>${i+1}</span>`,null,
      'of-socket '+(state[i]?'of-fitted':wrong===i?'of-miss':''),!!state[i]&&selected===null,
      (state[i]?'Completo, ':'Espaço ')+(i+1)+', '+label(t))).join('');
    const tray=order.map(i=>key('pick:'+i,part(tiles[i]),i===selected,
      'of-patch'+(state[i]?' of-used':''),!!state[i],'Retalho, '+label(tiles[i]))).join('');
    const mini=reference?`<figure>${svg('<use href="#ofquilt-scene"/>','0 0 600 360')}<figcaption>Modelo</figcaption></figure>`:'';
    paint(art+
      row(views.map((scene,i)=>key('scene:'+i,scene.name,view===i)).join(''),'of-tabs')+
      ask((solved?'Você completou a cena!':'Escolha um retalho e toque na moldura.')+
        ' <small>'+count+' / '+tiles.length+'</small>')+
      `<div class="of-mosaic"><div class="of-frame ${solved?'of-solved':''}" style="--columns:${cols}">${solved?svg('<use href="#ofquilt-scene"/>','0 0 600 360','preserveAspectRatio="none"'):panel}</div>
        <div class="of-guide">${mini}${key('ref',reference?'Ocultar modelo':'Ver modelo',reference)}</div></div>`+
      (solved?row(key('done','Terminar',null,'of-main')):row(tray,'of-patches of-patches-'+tiles.length)),focus);
  }
  function act(action,n) {
    const i=Number(n);
    if(action==='done') return ctx.complete('Cada retalho achou o seu lugar!');
    if(action==='ref')reference=!reference;
    if(action==='scene'&&view!==i){view=i; state={}; selected=null; wrong=-1;}
    if(action==='pick'){selected=i; wrong=-1;}
    if(action==='put'){
      if(selected===null) return ctx.feedback('Pegue um retalho primeiro.');
      const next=place(state,slots,slots[selected],i);
      const last=selected;
      selected=null;
      if(next===state){
        wrong=i;
        ctx.feedback('O retalho voltou. Observe a borda e tente de novo.');
        return render('pick:'+last);
      }
      wrong=-1; state=next;
      ctx.feedback('Encaixou!');
      const pending=order.find(j=>!state[j]);
      return render(pending===undefined?'done':'pick:'+pending);
    }
    render();
  }
  ctx.hint(()=>{
    const i=selected??order.find(j=>!state[j]);
    if(i===undefined) return ctx.feedback('A cena já está completa.');
    reference=true; render();
    if(selected===null)el.querySelector('[data-action="pick:'+i+'"]').classList.add('of-clue');
    el.querySelector('[data-action="put:'+i+'"]').classList.add('of-clue');
    ctx.feedback('Compare o retalho com a posição '+(i+1)+' do modelo.');
  });
  render();
  return dispose;
}

export function atelie(root,ctx) {
  const draw=ctx.level===3;
  const palette=fabrics.slice(0,ctx.level===1?3:5);
  // Each template keeps its own reversible list only for this session.
  const books=templates.map(()=>[]);
  let model=0,fabric=0,pen=false,stroke=null,cursor=[300,180];
  const {el,paint,dispose}=tabletop(root,ctx,'atelier',act);
  const composition=()=>({molde:model,operacoes:books[model]});
  function render(focus) {
    const current=templates[model], book=books[model], {colors}=picture(book);
    const data=composition();
    const swatches=palette.map(([title],i)=>key('color:'+i,
      svg(`<circle cx="50" cy="50" r="46" fill="url(#ofswatchtex${i})" stroke="#825937" stroke-width="3"/>`)+title,
      fabric===i,'of-swatch')).join('');
    const areaButtons=current.areas.map(([name],i)=>key('fill:'+i,name,null,'',false,
      name+(colors[i]==null?', sem estampa':', '+fabrics[colors[i]][0]))).join('');
    const preview=artwork(data,'ofdraw',true);
    const marker=pen?`<circle class="of-mark" cx="${cursor[0]}" cy="${cursor[1]}" r="10" fill="${fabrics[fabric][1]}" stroke="#244844" stroke-width="3" pointer-events="none"/>`:'';
    const board=`<svg viewBox="0 0 600 360" class="of-paper ${pen?'of-pencil':''}" role="img"
      aria-label="Desenho de ${current.name}. ${pen?'Use as setas e espaço para marcar.':'Você também pode pintar pelos botões das partes.'}"
      ${pen?'tabindex="0"':''}>${preview}${marker}</svg>`;
    const tools=draw?key('tool',pen?'Voltar a pintar':'Lápis livre',pen):'';
    paint(svg(defs('ofswatch'),'0 0 100 100','class="of-defs"')+
      row(templates.map((t,i)=>key('model:'+i,t.name,model===i)).join(''),'of-tabs')+
      ask(pen?'Desenhe sobre o papel.':'Escolha um tecido e toque no desenho.')+
      `<div class="of-desk"><div class="of-mat">${board}</div>
        <div class="of-box">${row(swatches,'of-palette')}
        ${pen?note('Ou use as setas e a barra de espaço no papel.'):row(areaButtons,'of-regions')}
        </div></div>`+
      row(tools+key('undo','Desfazer',null,'',!book.length)+
        key('done','Terminar')+(draw?key('quilt','Virar quebra-cabeça',null,'of-main'):'')),focus);
  }
  function act(action,n) {
    const i=Number(n);
    if(action==='done') return ctx.complete('Sua criação ficou pronta!');
    if(action==='quilt') return ctx.open('retalhos',{estampa:readDesign(composition())});
    if(action==='model'){model=i; pen=false;}
    if(action==='color')fabric=i;
    if(action==='tool'){pen=!pen;}
    if(action==='undo'&&books[model].length)books[model]=undo(books[model]);
    if(action==='fill'){
      const {colors}=picture(books[model]);
      if(colors[i]!==fabric)books[model].push({region:i,fabric});
      ctx.feedback(templates[model].areas[i][0]+' ganhou o tecido '+fabrics[fabric][0]+'.');
    }
    render();
    if(pen&&action==='tool')el.querySelector('.of-paper').focus({preventScroll:true});
  }
  el.addEventListener('click',e=>{
    if(!pen&&e.target.hasAttribute('data-region'))act('fill',e.target.dataset.region);
  });
  function localPoint(e,board) {
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse());
    return [Math.max(0,Math.min(600,Math.round(p.x))),Math.max(0,Math.min(360,Math.round(p.y)))];
  }
  el.addEventListener('pointerdown',e=>{
    const board=e.target.closest('.of-pencil');
    if(!board||!e.isPrimary||e.button!==0) return;
    board.setPointerCapture(e.pointerId);
    const line=document.createElementNS('http://www.w3.org/2000/svg','polyline');
    line.setAttribute('fill','none');
    line.setAttribute('stroke',fabrics[fabric][1]);
    line.setAttribute('stroke-width',10);
    line.setAttribute('stroke-linecap','round');
    line.setAttribute('stroke-linejoin','round');
    const points=[localPoint(e,board)];
    line.setAttribute('points',linePath(points));
    board.append(line);
    stroke={line,points,board,id:e.pointerId,fabric};
  });
  el.addEventListener('pointermove',e=>{
    if(!stroke||e.pointerId!==stroke.id)return;
    const p=localPoint(e,stroke.board),prev=stroke.points.at(-1);
    if(Math.hypot(p[0]-prev[0],p[1]-prev[1])<3)return;
    stroke.points.push(p);
    stroke.line.setAttribute('points',linePath(stroke.points));
  });
  function finish(e) {
    if(!stroke||e&&e.pointerId!==stroke.id)return;
    books[model].push({points:stroke.points,fabric:stroke.fabric});
    cursor=stroke.points.at(-1);
    stroke=null;render();
  }
  el.addEventListener('pointerup',finish);
  el.addEventListener('pointercancel',finish);
  el.addEventListener('keydown',e=>{
    if(!e.target.matches('.of-pencil')) return;
    const arrow={ArrowUp:[0,-10],ArrowDown:[0,10],ArrowLeft:[-10,0],ArrowRight:[10,0]}[e.key];
    if(!arrow&&e.key!==' '&&e.key!=='Enter')return;
    e.preventDefault();e.stopPropagation();
    if(arrow){
      cursor=cursor.map((v,i)=>Math.max(0,Math.min(i===0?600:360,v+arrow[i])));
      el.querySelector('.of-mark').setAttribute('cx',cursor[0]);
      el.querySelector('.of-mark').setAttribute('cy',cursor[1]);
    }else if(!e.repeat){
      books[model].push({points:[cursor],fabric});
      render();el.querySelector('.of-pencil').focus({preventScroll:true});
    }
  });
  ctx.onPause(paused=>{if(paused)finish();});
  ctx.hint(()=>ctx.feedback(pen?'Arraste o lápis no papel ou marque pontos com as setas e a barra de espaço.':
    'Escolha uma estampa e depois uma parte do desenho. Você pode deixar partes em branco.'));
  render();
  return dispose;
}
