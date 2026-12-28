import {fruitLookup} from './lenses.mjs';
import {panel,row,prompt,btn,action} from './ui.mjs';
import {explore,fruits,lenses,objects,putAway,rooms,targets,films,endFrame,rotate} from './rules.mjs';
import {icon} from './art.mjs';
import {film,room} from './scenes.mjs';

export function sentidos(root,ctx){
  let idx=0,open=[],visited=[];
  const {level}=ctx;
  const board=panel(root,ctx,{act,tip(){
    ctx.feedback(level===3?'Escolha um sentido para comparar as duas frutas.':'Escolha um sentido ou termine quando quiser.');
  }});
  const fruitPair=()=>level===3?[fruits[idx],fruits[(idx+1)%fruits.length]]:[fruits[idx]];
  const details=()=>open.flatMap(k=>fruitPair().map(fruit=>{
    const column=lenses.findIndex(([key])=>k===key);
    return '<div class="v-detail">'+fruitLookup(fruit[0],k)+'<div><strong>'+fruit[1]+' · '+lenses[column][1]+'</strong><br>'+fruit[column+2]+'</div></div>';
  })).join('');
  function draw(){
    const trio=fruitPair();
    const choices=lenses.map(([key,name])=>{
      const seen=trio.every(([id])=>visited.includes(id+'-'+key));
      return btn('look:'+key,icon(key)+(seen?'✓ ':'')+name,'v-tile',open.includes(key),name+(seen?', visitado':''));
    }).join('');
    const items=trio.map(([id,name])=>'<div class="v-lens">'+icon(id)+'<strong>'+name+'</strong></div>').join('');
    board.paint(prompt(['','Como é essa fruta?','Abra dois detalhes para comparar.','O que muda de uma fruta para a outra?'][level])+
      row(items,'v-fruit')+row(choices,'v-rack v-lenses')+row(details()||'<span>Escolha um sentido para abrir a lupa.</span>','v-details')+
      row(btn('skip','Prefiro pular')+btn('another',level===3?'Outra dupla':'Outra fruta')+btn('end','Terminar','v-primary')));
  }
  function act(key,k){
    if(key==='end') return board.finish('Você fechou a lupa. Pode voltar quando quiser.');
    if(key==='another'){
      idx=(idx+1)%fruits.length;
      open=[];
      ctx.feedback(fruitPair().map(f=>f[1]).join(' e ')+'.');
    }
    if(key==='skip'){
      open=[];
      ctx.feedback('Tudo bem. Você pode escolher outro sentido ou terminar.');
    }
    if(key==='look'){
      visited=explore(visited,fruitPair().map(f=>f[0]),k);
      open=open.includes(k)?open.filter(key=>key!==k):[...open,k].slice(level===2?-2:-1);
      ctx.feedback(open.includes(k)?fruitPair().map(f=>f[1]+', '+f[lenses.findIndex(([id])=>k===id)+2].toLowerCase()).join('. ')+'.':'Você fechou esse detalhe.');
    }
    draw();
  }
  draw();
  return board.close;
}

export function casa(root,ctx){
  const n=ctx.level===1?1:ctx.level===2?2:4;
  const list=n===4?[0,7,8,3,1,6,9,5,4,10,11,2]:n===2?[0,3,1,5,4,2]:[0,1,5,4,2];
  let placements={},history=[],place=0,chosen='',tip=false;
  const board=panel(root,ctx,{act,tip(){
    if(history.length===list.length)return ctx.feedback('Veja onde cada objeto ficou.');
    if(!chosen)return ctx.feedback('Toque no objeto primeiro.');
    tip=true;
    const first=targets.find(([target])=>request()[3].includes(target));
    place=first[2];
    draw('target:'+first[0]);
    ctx.feedback('Experimente '+first[1].toLowerCase()+' no ambiente '+rooms[place]+'.');
  }});
  function request(){return objects[list[history.length]];}
  function draw(focus){
    const finished=history.length===list.length;
    const spaces=rooms.slice(0,n).map((name,i)=>btn('room:'+i,name,'',place===i)).join('');
    const furniture=targets.filter(t=>t[2]===place).map(([key,name])=>{
      const contents=objects.filter(([id])=>placements[id]===key);
      const hint=tip&&request()?.[3].includes(key);
      return btn('target:'+key,icon(key)+'<span>'+name+'</span>'+
        '<span class="v-placed">'+contents.map(([id])=>icon(id)).join('')+'</span>','v-furniture '+(hint?'v-light':''),null,
        name+(contents.length?', com '+contents.map(t=>t[1]).join(', '):''),finished);
    }).join('');
    const [id,object,job]=request()||[];
    const inventory=history.map(obj=>{
      const [,dest,idx]=targets.find(t=>t[0]===placements[obj]);
      return '<span class="v-address">'+icon(obj)+'<span>'+objects.find(([key])=>key===obj)[1]+' · '+rooms[idx]+'<br>'+dest+'</span></span>';
    }).join('');
    board.paint(prompt(finished?'Cada coisa no seu cantinho!':job,Math.min(history.length,list.length-1),list.length)+
      row(n>1?spaces:'<strong>Sala</strong>','v-tabs')+
      '<div class="v-room">'+room(place)+furniture+'</div>'+
      (finished?row(inventory,'v-inventory'):row(
        btn('select:'+id,icon(id)+(chosen?'Selecionado · ':'Escolher · ')+object,'v-request',!!chosen)+
        '<span>'+(chosen?'Agora toque no móvel.':'Toque no objeto e depois no móvel.')+'</span>','v-request-row'))+
      row(btn('undo','Desfazer','',null,'Desfazer última escolha',!history.length)+(finished?btn('end','Terminar','v-primary'):'')),focus);
  }
  function act(key,k){
    tip=false;
    if(key==='select'){chosen=chosen?'':k;ctx.feedback(chosen?'Escolha onde guardar.':'Toque no objeto para selecionar.');}
    if(key==='room'){place=Number(k);ctx.feedback(rooms[place]+'. '+(chosen?'A seleção continua com você.':''));}
    if(key==='target'){
      if(!chosen)return ctx.feedback('Toque no objeto que você quer guardar.');
      const result=putAway(placements,chosen,k);
      if(result===placements)return ctx.feedback('Esse móvel tem outro uso. '+request()[2]);
      const current=targets.find(t=>t[0]===k)[1];
      placements=result;history.push(chosen);chosen='';
      ctx.feedback('Você escolheu '+current.toLowerCase()+'.');
    }
    if(key==='undo'&&history.length){
      chosen=history.pop();
      place=targets.find(t=>t[0]===placements[chosen])[2];
      delete placements[chosen];
      ctx.feedback('O objeto voltou para você.');
    }
    if(key==='end')return board.finish('A casa está organizada!');
    draw(key==='target'?'start':null);
  }
  draw();
  return board.close;
}

export function cena(root,ctx){
  const {level}=ctx;
  const strips=films.filter(s=>s.open===(level===3));
  let i=0,frame=0,branch=null;
  const board=panel(root,ctx,{act,tip(){
    if(frame===0) return ctx.feedback('Use o botão para ver o próximo quadro.');
    const strip=strips[i];
    if(frame===2)return ctx.feedback('Você pode rever os quadros no seu ritmo.');
    ctx.feedback(strip.open?'Escolha um caminho para ver o que acontece.':level===1?strip.action[0]:strip.ends[0].text);
  }});
  function draw(focus){
    const strip=strips[i];
    const [caption,art]=frame===0?strip.setup:frame===1?strip.action:[branch.text,branch.art];
    const question=frame!==1?caption:level===1?'Qual ação você viu?':level===2?'O que pode acontecer?':'Como a história pode continuar?';
    const options=level===1?[strip.actionName,strip.altAction]:strip.ends.map(e=>e.text);
    const buttons=rotate(options.map((s,k)=>btn('choose:'+k,s)),strip.open?0:(i+1)%2).join('');
    const nav=btn('rewind','Rever do início','',null,'Rever do início',frame===0)+
      (frame===2?btn('prev',strip.open?'Testar outro final':'Quadro anterior'):'')+
      (frame===0?btn('forward','Próximo quadro','v-primary'):'')+
      (frame===2?action(i,strips.length,'Outra história'):'');
    board.paint(prompt(question,i,strips.length)+
      '<div class="v-theatre"><div class="v-reel" role="img" aria-label="'+caption+'">'+film(art)+'</div><div class="v-caption">Quadro '+(frame+1)+' / 3'+
      (frame===1&&level>1?' · '+caption:'')+'</div></div>'+
      (frame===1?row(buttons,'v-endings'):'')+row(nav),focus);
  }
  function act(key,value){
    if(key==='next'){
      if(++i===strips.length)return board.finish(level===3?'Você explorou caminhos diferentes.':'Você completou as três cenas!');
      frame=0;branch=null;
    }
    if(key==='rewind'){frame=0;}
    if(key==='forward')frame=1;
    if(key==='prev'){frame=Math.max(0,frame-1);}
    if(key==='choose'){
      branch=endFrame(strips[i],+value);
      if(!branch){
        ctx.feedback('Vamos rever o que aconteceu? Você também pode tentar de novo.');
        return draw('rewind');
      }
      frame=2;
    }
    ctx.feedback(frame===2?branch.text:frame===1?level===1?'Qual ação você viu?':strips[i].action[0]:strips[i].setup[0]);
    draw(frame===2?'next':'start');
  }
  draw();
  return board.close;
}
