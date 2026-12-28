import {btn,row,prompt,action,panel} from './ui.mjs';
import {forecast,wardrobe,weather,missing,repack,tools,jobs,canUse,toolTray,lineRound,uniqueChoice} from './rules.mjs';
import {svg,icon,figure,r,c,p,g} from './art.mjs';
import {outside,workshop} from './scenes.mjs';

export function mala(root,ctx) {
  const {level}=ctx;
  let i=0,bag=[],out=false,need='',help=false;
  const board=panel(root,ctx,{act,tip:()=>check(true)});
  function draw(focus){
    const {needs,options}=weather(level,i);
    // Keep the same tool if a clue stays true after a change of weather.
    const rack=options.map(k=>bag.find(item=>!options.includes(item)&&wardrobe[item][1]===wardrobe[k][1])||k);
    const signals=needs.map(k=>`<span class="v-signal ${k===need?'v-light':''}">${icon(k)}${forecast[k][0]}</span>`).join('');
    board.paint(prompt(out?'Tudo pronto para o passeio!':'O que vai na mala?',i,6)+
      row(signals,'v-signals')+outside(i,needs,bag,out)+
      row(rack.map(k=>btn('pick:'+k,icon(k)+wardrobe[k][0],
        'v-tile '+(help&&wardrobe[k][1]===need?'v-light':''),bag.includes(k),'',out)).join(''),'v-rack')+
      row(out?btn('back','Voltar à mala')+action(i,6,level===3?'Mudar o tempo':'Outro passeio'):
        btn('check','Sair para passear','v-primary')),focus);
  }
  function check(tip){
    if(out)return ctx.feedback('Pode voltar à mala ou continuar.');
    const {needs}=weather(level,i);
    need=missing(needs,bag)[0]||'';
    help=tip;
    if(need)ctx.feedback(forecast[need][1]);
    else if(tip)ctx.feedback('A mala está pronta. Podemos sair!');
    else{out=true;ctx.feedback('Você escolheu '+bag.map(k=>wardrobe[k][0].toLowerCase()).join(' e ')+'.');}
    draw(out?'next':null);
  }
  function act(key,k){
    if(key==='check')return check(false);
    need='';help=false;
    if(key==='pick'){
      const limit=level===1?1:2;
      if(bag.includes(k))bag=bag.filter(v=>v!==k);
      else{
        const task=wardrobe[k][1];
        const cleaned=bag.filter(v=>wardrobe[v][1]!==task);
        if(cleaned.length===limit){
          const invalid=cleaned.findIndex(v=>!weather(level,i).needs.includes(wardrobe[v][1]));
          cleaned.splice(invalid<0?0:invalid,1);
        }
        bag=[...cleaned,k];
      }
      ctx.feedback(bag.length?'Na mala, '+bag.map(k=>wardrobe[k][0].toLowerCase()).join(' e ')+'.':'A mala está vazia.');
    }
    if(key==='back'){out=false;ctx.feedback('Você pode mudar sua escolha.');}
    if(key==='next'){
      if(++i===6)return board.finish('Seis passeios com a mala pronta!');
      bag=level===3?repack(bag,weather(level,i).needs):[];
      out=false;
      ctx.feedback(bag.length?'O tempo mudou. Mantive '+wardrobe[bag[0]][0].toLowerCase()+' na mala.':'Vamos preparar outro passeio?');
    }
    draw(key==='next'?'start':null);
  }
  draw();
  return board.close;
}

export function oficios(root,ctx) {
  const {level}=ctx;
  let i=0,person=0,used='',delivered='',hint=false;
  const board=panel(root,ctx,{act,tip(){
    if(used)return ctx.feedback(jobs[i].done);
    hint=true;draw();
    ctx.feedback(tools[options().find(k=>canUse(jobs[i].id,k))][1]);
  }});
  function options(){
    return toolTray(level,i,delivered);
  }
  function draw(focus){
    const job=jobs[i];
    const pairIndex=i-i%2;
    const pair=level===3?row([pairIndex,pairIndex+1].map((idx,k)=>
      `<span class="v-signal ${idx===i?'v-light':''}">${k+1}. ${idx<i?'✓ '+icon(delivered):icon(jobs[idx].art)}${jobs[idx].id}</span>`).join(''),'v-signals'):'';
    board.paint(prompt(used?job.done:job.prompt,level===3?i>>1:i,level===3?3:6)+pair+
      workshop(job,person,used)+
      row(options().map(k=>btn('use:'+k,icon(k)+tools[k][0],'v-tile '+(hint&&canUse(job.id,k)?'v-light':''),used===k,'',!!used)).join(''),'v-rack')+
      row(btn('swap','Trocar de pessoa')+(used?action(i,6,level===3&&i%2===0?'Segunda tarefa':'Próxima tarefa'):'')),focus);
  }
  function act(key,id){
    if(key==='swap'){person=(person+1)%3;ctx.feedback('A tarefa continua a mesma.');}
    if(key==='use'){
      if(!canUse(jobs[i].id,id))return ctx.feedback(tools[id][1]+' '+jobs[i].prompt);
      used=id;hint=false;ctx.feedback(jobs[i].done);
    }
    if(key==='next'){
      if(++i===6)return board.finish('Você resolveu as seis tarefas!');
      delivered=level===3&&i%2===1?used:'';
      used='';hint=false;person=(person+1)%3;
      ctx.feedback(jobs[i].prompt);
    }
    draw(key==='next'?'start':key==='use'?'next':null);
  }
  draw();
  return board.close;
}

const colors={azul:'#5aaacb',laranja:'#ee9657',verde:'#79b890'};
function cloth(card,i){
  const {tipo,tamanho,estampa,cor}=card;
  const paint='v-textile-'+i, scale=tamanho==='pequeno'?.61:1;
  const motif=estampa==='listras'?p('M3 0V14','none','#fff4d6',5):
    estampa==='bolinhas'?c(7,7,3.4,'#fff4d6','none'):'';
  const defs=`<defs><pattern id="${paint}" patternUnits="userSpaceOnUse" width="14" height="14" patternTransform="rotate(22)">${r(0,0,14,14,0,colors[cor],'none')+motif}</pattern></defs>`;
  return svg(defs+g((1-scale)*50,(1-scale)*54,scale,figure(tipo,'url(#'+paint+')')));
}
const describe=t=>['listras','bolinhas'].includes(t)?'com '+t:t;
export function varal(root,ctx) {
  let idx=0,attempt=null,hint=false,done=false;
  const board=panel(root,ctx,{act,tip(){
    if(done)return ctx.feedback('Você encontrou a figura.');
    hint=true;
    const {cards,clues}=lineRound(ctx.level,idx);
    const solution=uniqueChoice(cards,clues);
    draw('hang:'+cards.indexOf(solution));
    ctx.feedback('Procure o '+solution.tipo+' '+solution.tamanho+' '+describe(solution.estampa)+'.');
  }});
  function draw(focus){
    const {cards,clues}=lineRound(ctx.level,idx);
    const tip=uniqueChoice(cards,clues);
    const tags=Object.entries(clues).map(([key,value])=>{
      const matched=attempt?.[key]===value;
      return `<span class="v-clue ${matched?'v-clipped':''}">${matched?'✓ ':''}${describe(value)}</span>`;
    }).join('');
    const clothes=cards.map((card,i)=>{
      const {tipo,cor,tamanho,estampa}=card;
      const text=[tipo,tamanho,cor,describe(estampa)].join(' ');
      return btn('hang:'+i,cloth(card,i)+`<small><i style="background:${colors[cor]}"></i>${cor}</small>`,'v-cloth '+(hint&&card===tip?'v-light':''),card.tipo===attempt?.tipo&&card.tamanho===attempt.tamanho&&card.estampa===attempt.estampa,text,done);
    }).join('');
    board.paint(prompt('Qual figura combina com as pistas?',idx,6)+row(tags,'v-signals')+
      `<div class="v-line v-count-${cards.length}">${clothes}</div>`+
      (done?row(action(idx,6,'Outras pistas')):''),focus);
  }
  function act(key,index){
    if(key==='next'){
      if(++idx===6)return board.finish('Você encontrou as seis figuras!');
      hint=done=false;attempt=null;
      ctx.feedback('Veja as novas pistas.');
      return draw('start');
    }
    const {cards,clues}=lineRound(ctx.level,idx);
    attempt=cards[index];
    const missing=Object.keys(clues).filter(k=>clues[k]!==attempt[k]);
    done=!missing.length;
    ctx.feedback(done?'Todas as pistas combinam!':'Ainda falta encontrar a pista “'+describe(clues[missing[0]])+'”.');
    draw(done?'next':null);
  }
  draw();
  return board.close;
}
