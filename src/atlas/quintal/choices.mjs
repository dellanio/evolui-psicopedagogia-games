import cropSheet from './horta.webp?inline';
import { speak, stopSpeech } from '../../voice.mjs';
import { crops, change, isChanged, stories } from './rules.mjs';
import { vegetable, picture } from './art.mjs';
import { board, btn, row, icon } from './board.mjs';

export function horta(root,ctx) {
  let n=0, chosen=false, added=false, drag;
  const ui=board(root,ctx,act);
  function act(key,id) {
    if(key==='basket'&&!added) {
      chosen=!chosen;
      ctx.feedback(chosen?'Agora toque no ingrediente que combina.':'Você pode escolher direto na horta.');
    }
    if(key==='crop'&&!added) {
      if(+id!==n) return ctx.feedback('Este é outro ingrediente. Compare a forma e a casca.');
      added=true;
      chosen=false;
      ctx.feedback(crops[n].name+' na cesta. Você pode retirar ou continuar.');
    }
    if(key==='undo'&&added) {added=false; ctx.feedback('Vamos escolher de novo.');}
    if(key==='next'&&added) {
      if(n===7) return ctx.complete('A cesta está pronta com os oito ingredientes!');
      n++;added=false;ctx.feedback('');
    }
    paint();
  }
  function cropImage(i){
    if(ctx.level!==2) return vegetable(i,ctx.level-1);
    return '<span class="q-photo" aria-hidden="true" style="background-image:url('+cropSheet+');background-position:'+((i%4)*100/3)+'% '+(i<4?0:100)+'%"></span>';
  }
  function paint(){
    const ids = [n,(n+3)%8,(n+5)%8].slice(0,ctx.level===1?2:3);
    const offset=(n+1)%ids.length;
    const order=[...ids.slice(offset),...ids.slice(0,offset)];
    const goal=btn('basket',vegetable(n,0)+'<span>'+crops[n].name+'</span>','q-basket',chosen,added);
    const list=crops.map((c,i)=>'<li class="'+(i<n || i===n&&added?'q-in':'')+'" aria-label="'+c.name+(i<n||i===n&&added?' na cesta':' pendente')+'">'+(i<n||i===n&&added?vegetable(i,0):'·')+'</li>').join('');
    ui.paint(added?'Já está na cesta!':'O que vai na cesta da sopa?',
      '<div class="q-market">'+goal+'<div><strong>Minha cesta</strong><ol>'+list+'</ol></div></div>'+
      row(order.map(i=>btn('crop:'+i,cropImage(i)+'<span>'+(ctx.level===1?crops[i].name:'')+'</span>','q-option',null,added)
        .replace('type="button"','type="button" aria-label="'+crops[i].name+(ctx.level===3?' em rodelas':'')+'"')).join(''),'q-options')+
      (added?row(btn('undo','Retirar')+btn('next',n===7?'Terminar':'Próximo ingrediente','q-primary')):'<p>Toque na figura ou arraste entre a horta e a cesta.</p>'),(n+1)+' / 8');
  }
  const piece=e=>e?.closest('[data-q^="crop:"],[data-q="basket"]');
  ui.el.addEventListener('pointerdown',e=>{
    const target=piece(e.target);
    if(!target||added||!e.isPrimary||e.button!==0) return;
    drag={target,id:e.pointerId,x:e.clientX,y:e.clientY};
    target.setPointerCapture(e.pointerId);
  });
  function cancel(){ if(drag) {drag.target.style.transform='';drag.target.classList.remove('q-floating');drag=null;} }
  ui.el.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId) return;
    const x=e.clientX-drag.x, y=e.clientY-drag.y;
    if(Math.hypot(x,y)<8 && !drag.moved) return;
    drag.moved=true;
    drag.target.classList.add('q-floating');
    drag.target.style.transform='translate('+x+'px,'+y+'px)';
  });
  ui.el.addEventListener('pointerup',e=>{
    if (drag?.id!==e.pointerId) return;
    const {target,moved}=drag;
    cancel();
    if(!moved) return;
    const end=piece(document.elementFromPoint(e.clientX,e.clientY));
    // Prevent the pointer capture click from counting a drop twice.
    const ignore=ev=>{if(ev.detail) ev.stopPropagation();}; target.addEventListener('click',ignore,{once:true});
    setTimeout(()=>target.removeEventListener('click',ignore),0);
    if(end && ui.el.contains(end) && [target,end].filter(b=>b.dataset.q==='basket').length===1)
      act(...[target,end].find(b=>b.dataset.q!=='basket').dataset.q.split(':'));
  });
  ui.el.addEventListener('pointercancel',cancel);
  ui.pause=cancel;
  ctx.hint(()=>ctx.feedback(crops[n].hint));
  paint();
}

export function mudou(root,ctx) {
  let n=0, stage='before', pair=change(ctx.level,n), compare=false;
  const ui=board(root,ctx,(key,pos)=>{
    if(key==='go') {stage='after';ctx.feedback('Escolha uma posição que mudou.');}
    if(key==='compare') compare=!compare;
    if(key==='slot'&&stage==='after'){
      if(!isChanged(pair,+pos)) {
        compare=true;
        ctx.feedback('Aqui continua igual. Compare as duas prateleiras.');
      } else {
        stage='found';compare=false;
        ctx.feedback('Você encontrou a mudança! Tudo voltou ao lugar.');
      }
    }
    if(key==='next'&&stage==='found') {
      if(n===5)return ctx.complete('Você encontrou as seis mudanças!');
      pair=change(ctx.level,++n); stage='before';ctx.feedback('');
    }
    paint();
  });
  function shelf(values,active=false){
    return row(values.map((t,i)=>{
      const content=icon(t?.[1]||'◌')+'<span>'+(t?.[0]||'Vazio')+'</span>';
      const cls='q-toy'+(stage==='found'&&isChanged(pair,i)?' q-found':'');
      return active?btn('slot:'+i,content,cls):'<div class="'+cls+'">'+content+'</div>';
    }).join(''),'q-shelf');
  }
  function paint(){
    const look=stage==='before', found=stage==='found';
    ui.paint(look?'Olhe os brinquedos com calma':found?'Tudo de volta ao lugar!':'O que mudou na prateleira?',
      (compare?'<strong>Antes</strong>'+shelf(pair.before)+'<strong>Agora</strong>':'')+
      (look||found?shelf(pair.before):shelf(pair.after,true))+
      row(look?btn('go','Pode mudar','q-primary'):found?btn('next',n===5?'Terminar':'Outra prateleira','q-primary'):btn('compare',compare?'Esconder a primeira':'Ver como era','',compare)),(n+1)+' / 6');
  }
  ctx.hint(()=>{if(stage==='after'){compare=true;paint();}ctx.feedback('Compare cada lugar, começando pela esquerda.');});
  paint();
}

export function finais(root,ctx) {
  let book=0, history=[0], feelings=new Set(), seen=new Set();
  const moods=['Alegre','Triste','Com raiva','Com medo','Em paz','Não sei'];
  const ui=board(root,ctx,(key,id)=>{
    const s=stories[book];
    if(key==='read') {
      if(!ctx.settings.sound||!ctx.settings.volume) return ctx.feedback('Ligue o som para ouvir a história.');
      return speak(currentText(),()=>ctx.feedback('A voz não está disponível. A história está escrita na página.'));
    }
    stopSpeech();
    if(key==='book') {book=+id;history=[0];seen.clear();feelings.clear();}
    if(key==='next') history.push(history.at(-1)+1);
    if(key==='end') {history.push(3+Number(id));seen.add(id);feelings.clear();}
    if(key==='back'&&history.length>1) {history.pop();feelings.clear();}
    if(key==='feel') {
      if(feelings.has(id))feelings.delete(id);
      else {if(+id===5) feelings.clear();feelings.delete('5');feelings.add(id);}
    }
    if(key==='mail') return ctx.open('correio',{story:s.name});
    if(key==='finish') {
      feelings.clear();
      history=[0];
      seen.clear();
      ui.paint('Fim da história',picture(s,0)+'<p>'+s.name+'</p>'+row(btn('book:'+((book+1)%stories.length),'Ler outro livro','q-primary')));
      return ctx.complete('Você chegou ao fim de “'+s.name+'”.');
    }
    ctx.feedback('');
    paint();
  });
  const currentText=()=> {
    const p=history.at(-1), s=stories[book];
    return p<3?s.pages[p]:s.ends[p-3][1];
  };
  function paint(){
    const p=history.at(-1), s=stories[book];
    const choices=s.ends.map(([label,,pic],i)=>btn('end:'+i,icon(pic)+label+(ctx.level>1&&seen.has(String(i))?' ✓':''),'q-choice')).join('');
    const mood=moods.map((m,i)=>btn('feel:'+i,m,'',feelings.has(String(i)))).join('');
    ui.paint(s.name,row(stories.map((story,i)=>btn('book:'+i,story.icon+' '+story.name,'',i===book)).join(''),'q-books')+
      '<article>'+picture(s,p,s.ends[p-3])+'<p>'+currentText()+'</p></article>'+
      (p===2?row(choices+(ctx.level===3?btn('mail','Criar um recado no Correio'):'')):'')+
      (p>2?'<p>Como você se sente? Escolha se quiser.</p>'+row(mood):'')+
      row((p>0?btn('back',p===3||p===4?'Rever a escolha':'Voltar uma página'):'')+btn('read','Ouvir página')+
      (p<2?btn('next','Virar a página','q-primary'):p>2?btn('finish','Fechar a história','q-primary'):'')),Math.min(4,p+1)+' / 4');
  }
  ctx.hint(()=>ctx.feedback(history.at(-1)<2?'Vire a página para descobrir o que aconteceu.':'Você pode voltar e experimentar outro caminho.'));
  ui.close=stopSpeech;
  paint();
}
