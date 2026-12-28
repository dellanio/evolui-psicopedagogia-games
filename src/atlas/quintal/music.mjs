import { board, row, btn, icon } from './board.mjs';
import { instruments, soundRound, measure, advance } from './rules.mjs';
import { channel } from './sounds.mjs';

export function sons(root,ctx) {
  let n=0, step=0, clue=false, more=false;
  const audio=channel(root,ctx);
  let {sequence,choices}=soundRound(ctx.level,n);
  const ui=board(root,ctx,(key,id)=>{
    if(key==='next') {
      if(n===8) return ctx.complete('Você descobriu os nove sons!');
      ({sequence,choices}=soundRound(ctx.level,++n));
      step=0;clue=more=false;ctx.feedback('');
    }
    const answer=sequence[step];
    if(key==='listen'&&!audio.play(answer.id)) {
      clue=true;ctx.feedback('Veja a pista ou ligue o som no alto da tela.');
    }
    if(key==='peek')clue=true;
    if(key==='pick') {
      audio.stop();
      if(+id===answer.id) {
        step++;clue=more=false;
        ctx.feedback(step===sequence.length?'A cortina abriu!':'Agora descubra a próxima pista.');
      } else {
        clue=more=true;
        ctx.feedback('Aqui vai outro detalhe. Você pode tentar de novo.');
      }
    }
    paint();
  });
  function paint(){
    const answer=sequence[step];
    const revealed = sequence.slice(0,step).map(s=>icon(s.icon)+' '+s.name).join(' e ');
    const description = clue&&answer?answer.hint+(more?' '+answer.detail:''):'';
    ui.paint(answer?'Quem está atrás da cortina?':'Olhe quem apareceu!',
      '<div class="q-theater"><div class="q-curtain">'+(answer?
        (description||'<span aria-hidden="true">?</span>'):revealed)+'</div></div>'+
      (answer?row(btn('listen','Ouvir pista'+(sequence.length===2?' '+(step+1):''),'q-primary')+btn('peek','Ver pista'))+
        row(choices.map(s=>btn('pick:'+s.id,icon(s.icon)+s.name,'q-option')).join(''),'q-options')+
        (step?'<p>Primeira pista · '+revealed+'</p>':''):
        row(btn('next',n===8?'Terminar':'Outro som','q-primary'))),(n+1)+' / 9');
  }
  ui.pause=v=>{if(v)audio.stop();};
  ctx.hint(()=>{clue=true;paint();ctx.feedback(sequence[step]?.hint||'Você já descobriu!');});
  paint();
}

export function batuque(root,ctx) {
  const audio=channel(root,ctx);
  const rhythms=[[0,1],[2,2,3],[3,0,1],[1,3,0],[2,1,3]];
  let pattern=ctx.level===2?rhythms[0]:[], taps=[], n=0;
  let playing=-1, timer, paused=false, composing=ctx.level===3;
  const ui=board(root,ctx,(key,id)=>{
    if(key==='stop'){stop();return paint();}
    if(playing>=0)return;
    if(key==='listen') {playing=0;return demo();}
    if(key==='hit'){
      const i=Number(id);
      audio.play(instruments[i].id);
      if(ctx.level===1) taps=[...taps.slice(-7),i];
      else if(composing) pattern=measure(pattern,i);
      else {
        const next=advance(pattern,taps,i);
        if(next===taps) return ctx.feedback('Continue com '+instruments[pattern[taps.length]].name.toLowerCase()+'.');
        taps=next;
        ctx.feedback(taps.length===pattern.length?'Você completou o eco!':'Isso! Siga a ordem.');
      }
    }
    if(key==='answer'){composing=false;taps=[];ctx.feedback('Agora repita as batidas.');}
    if(key==='undo')pattern=pattern.slice(0,-1);
    if(key==='clear'){taps=[]; if(composing)pattern=[];}
    if(key==='next'){
      if(ctx.level===2 && n<rhythms.length-1) {pattern=rhythms[++n];taps=[];ctx.feedback('Vamos tocar outra sequência.');}
      else {stop();return ctx.complete('Seu batuque está pronto!');}
    }
    paint();
  });
  function stop(){clearTimeout(timer);playing=-1;audio.stop();}
  function demo(){
    const score=ctx.level===1?taps:pattern;
    if(playing>=score.length){playing=-1;return paint();}
    audio.play(instruments[score[playing]].id);
    paint();
    timer=setTimeout(()=>{playing++;demo();},780);
  }
  function strip(list,count,label,highlight) {
    return '<div class="q-strip"><strong>'+label+'</strong>'+row(Array.from({length:count},(_,i)=>{
      const s=instruments[list[i]];
      return '<span class="q-beat '+(highlight && playing===i?'q-lit':'')+'" aria-label="'+(s?s.name:'Espaço '+(i+1))+'">'+(s?s.icon:'·')+'</span>';
    }).join(''))+'</div>';
  }
  function paint(){
    const free=ctx.level===1, done=!free&&!composing&&taps.length===pattern.length, busy=playing>=0;
    const full=composing&&pattern.length===5;
    const seq=free?taps:pattern;
    const pads=instruments.map((s,i)=>btn('hit:'+i,icon(s.icon)+s.name,'q-instrument',busy&&seq[playing]===i,busy||full||done)).join('');
    ui.paint(free?'Invente uma batida':composing?'Crie até cinco batidas':'Agora é sua vez de tocar',
      (free?'':strip(pattern,composing?5:pattern.length,'Modelo',true))+
      (composing?'':strip(taps,free?8:pattern.length,'Você',free))+
      row(pads,'q-pads')+row(busy?btn('stop','Parar'):
        btn('listen','Reproduzir','',null,!seq.length)+
        (composing?btn('undo','Desfazer','',null,!pattern.length)+btn('answer','Repetir meu ritmo','q-primary',null,!pattern.length):
        btn('clear','Limpar','',null,!taps.length))+
        (done||free?btn('next',ctx.level===2&&n<4?'Outro ritmo':'Terminar','q-primary',null,!taps.length):'')),
      ctx.level===2?(n+1)+' / 5':'');
  }
  ui.pause=value=>{
    paused=value;
    if(paused){clearTimeout(timer);audio.stop();}
    else if(playing>=0)demo();
  };
  ui.close=stop;
  ctx.hint(()=>ctx.feedback(ctx.level===1?'Toque e depois escolha Reproduzir.':composing?'Escolha até cinco batidas. Depois toque em Repetir meu ritmo.':pattern.length===taps.length?'Você completou a sequência.':'A próxima batida é '+instruments[pattern[taps.length]].name.toLowerCase()+'.'));
  paint();
}
