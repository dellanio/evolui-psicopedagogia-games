import { solids, matches, shadowTasks, experiment, rolls } from './rules.mjs';
import { svg, key, row, ask, note, tabletop, advance, lampIcon, turnIcon } from './ui.mjs';

// A small set of beveled toys is shared between the stage and the ramp.
const toys = {
  bola: `<circle cx="50" cy="50" r="41" fill="#bf513d"/>
    <circle cx="47" cy="46" r="38" fill="#f18061" stroke="none"/>
    <path d="M15 45Q32 68 87 54M54 11Q37 24 41 52T61 89" stroke="#ffdb99" stroke-width="6" fill="none"/>
    <ellipse cx="29" cy="32" rx="7" ry="11" transform="rotate(30 29 32)" fill="#ffe0b8" stroke="none"/>`,
  cubo: `<path d="M12 25L41 9L88 22V75L60 92L12 78Z" fill="#edaa45"/>
    <path fill="#bf7839" d="M60 39L88 22V75L60 92Z"/><path d="M12 25L41 9L88 22L60 39Z" fill="#ffe5a0"/>
    <path d="M20 38L20 70L51 79" fill="none" stroke="#ffcc6b" stroke-width="5"/>
    <ellipse cx="37" cy="58" rx="10" ry="12" fill="#fff2d6" stroke="none"/>`,
  cilindro: `<path d="M21 22Q50 3 79 22V78C79 96 21 96 21 78Z" fill="#52ab98"/>
    <path d="M65 29V86L77 81V24" fill="#35816e" stroke="none"/>
    <path d="M30 36V75" stroke="#8cd4b8" stroke-width="6"/>
    <path d="M23 63Q50 82 77 63" stroke="#f9dd86" fill="none" stroke-width="7"/>
    <ellipse cx="50" cy="22" rx="29" ry="12" fill="#aee1c6"/>`,
  cone: `<path d="M49 8L12 76C6 98 94 98 88 76Z" fill="#e57955"/>
    <path d="M49 12L65 87Q85 87 87 78Z" fill="#be5139" stroke="none"/>
    <path d="M24 57Q49 70 76 57L70 46Q49 57 30 46Z" stroke="none" fill="#ffdb81"/>`,
  piramide: `<path d="M9 70L48 8L91 75L57 91Z" fill="#8e80b1"/>
    <path d="M9 70L48 8L57 91Z" fill="#c8b9df"/>
    <path d="M23 66L42 33" fill="none" stroke="#efe0ff" stroke-width="5"/>`,
  prisma: `<path d="M8 78L36 24L66 12L93 69L63 82Z" fill="#599ccc"/>
    <path d="M8 78L36 24L63 82Z" fill="#a9d9e8"/><path d="M36 24L66 12L93 69L63 82Z" fill="#4793ad"/>
    <path d="M22 69L36 43" stroke="#ddf5f8" stroke-width="5"/>`
};
function wooden(id) {
  const side=id==='deitado';
  const name=side||id==='base'?'cilindro':id;
  return `<g stroke="#704530" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round" ${side?'transform="rotate(90 50 50)"':''}>${toys[name]}</g>`;
}
function toy(id,above=false) {
  if(!above)return svg(wooden(id));
  // Fixed overhead views preserve the exact profile used on the screen.
  if(id==='bola')return svg(wooden(id));
  const colors={cilindro:'#60baa1',cubo:'#edaa45',cone:'#ed8765',piramide:'#c0a2dc',prisma:'#86c9d4'};
  const detail = {
    cone:'<circle cx="50" cy="50" r="19" stroke="#ffda86" stroke-width="8" fill="none"/>',
    piramide:'<path d="M14 14L86 86M14 86L86 14" stroke="#7f5c9c" stroke-width="3"/><path d="M14 14H86L50 50Z" fill="#decaea"/>',
    prisma:'<path d="M50 15H74V85H50Z" fill="#5295a6"/>',
    cilindro:'<circle cx="50" cy="50" r="27" fill="#aee1c6"/>'
  };
  return svg(`<path d="${masks[solids[id][2]]}" stroke="#704530" stroke-width="3" fill="${colors[id]}"/>${detail[id]||''}`,undefined,'data-above="true"');
}
const masks = {
  'círculo':'M50 14A36 36 0 1 1 49.99 14Z',
  'quadrado':'M14 14H86V86H14Z',
  'triângulo':'M50 14L86 86H14Z',
  'retângulo':'M25 14H75V86H25Z'
};
function screen(target, lit, label) {
  const ok=target===lit;
  const light=lit ? `<path d="${masks[lit]}" fill="${ok?'#308362':'#ee823d66'}" stroke="${ok?'#1c6648':'#bd4a28'}" stroke-width="3"/>`:'';
  const image=svg(`<path d="${masks[target]}" fill="#394a54"/>${light}${lit&&!ok?`<path d="${masks[target]}" stroke="white" fill="none" stroke-dasharray="4 4" stroke-width="2"/>`:''}`);
  return `<figure><figcaption>${label}</figcaption>${image}<span>${lit ? ok?'Encaixou!':lit+' sobre '+target : target}</span></figure>`;
}
export function sombras(root,ctx) {
  const tasks=shadowTasks[ctx.level];
  const dual=ctx.level===3;
  let round=0, choice=null, flipped=false, lit=false;
  const {paint,dispose}=tabletop(root,ctx,'theater',act);
  function solved() {
    return lit && matches(tasks[round].shape,choice,tasks[round].top,flipped,dual);
  }
  function render(focus) {
    const task=tasks[round],target=solids[task.shape],selected=choice && solids[choice];
    const front=screen(target[task.top?2:1],lit && selected[flipped?2:1],dual?'De frente':'Sombra no pano');
    const top=dual ? screen(target[task.top?1:2],lit && selected[flipped?1:2],'De cima'):'';
    const options=task.options.map(id=>key('toy:'+id,toy(id,choice===id&&flipped)+solids[id][0],choice===id,'of-tile')).join('');
    const controls=ctx.level===1?'':key('turn',turnIcon+'Girar peça',null,'',!choice);
    paint(
      ask((ctx.level===2?'De que lado a sombra combina?':dual?'Qual peça faz as duas sombras?':'Qual peça faz esta sombra?')+' <small>'+(round+1)+' / '+tasks.length+'</small>')+
      `<div class="of-screen ${lit?'of-lit':''}">${front}${top}</div>`+
      row(options,'of-tray')+
      (ctx.level===1?'':note(choice?solids[choice][0]+' · '+(flipped?'vista de cima':'vista de frente'):'Escolha uma peça para girar.'))+
      row(controls+(solved()?advance(round,tasks.length):key('test',lampIcon+'Ligar lanterna',null,'of-main',!choice))), focus);
  }
  function start() {
    choice=ctx.level===2?tasks[round].shape:null;
    flipped=false; lit=false;
  }
  function act(action,value) {
    if(action==='next' && solved()){
      if(round===tasks.length-1) return ctx.complete('As três sombras encontraram suas peças!');
      round++; start(); render(choice?'turn':'toy:'+tasks[round].options[0]); return;
    }
    if(action==='toy') { choice=value; lit=false; }
    if(action==='turn') {flipped=!flipped; lit=false;}
    if(action==='test' && choice) {
      lit=true;
      ctx.feedback(solved()?'O contorno combinou!':'Veja onde as bordas se separam. Vamos tentar outra vez?');
    }
    render(solved()?'next':undefined);
  }
  ctx.hint(()=>{
    const task=tasks[round], s=solids[task.shape];
    ctx.feedback(dual?'De frente, procure um '+s[task.top?2:1]+'. De cima, um '+s[task.top?1:2]+'.':
      ctx.level===2?'Experimente a vista '+(task.top?'de cima.':'de frente.'):'Experimente a peça “'+s[0]+'”.');
  });
  start();render();
  return dispose;
}

const names={bola:'Bola',cubo:'Cubo',deitado:'Deitado',base:'Em pé'};
const testName=id=>id==='base'||id==='deitado'?'Cilindro '+names[id].toLowerCase():names[id];
const resultText=rolled=>rolled?'rolou':'ficou parado';
function hill(id,launched,animated) {
  const moving=launched && rolls[id];
  const model=id==='deitado' ?
    '<rect x="13" y="18" width="75" height="64" rx="24" fill="#42967f" stroke="#634431" stroke-width="3"/>'+
    '<circle cx="40" cy="50" r="32" fill="#9cdab9" stroke="#634431" stroke-width="3"/>'+
    '<g class="of-spin"><circle cx="40" cy="50" r="27" fill="none" stroke="#73bf9c" stroke-width="2"/>'+
    '<path d="M40 26V74M16 50H64" stroke="#fce2a0" stroke-width="6" stroke-linecap="round"/></g>':
    id==='bola'?'<g class="of-spin">'+wooden(id)+'</g>':wooden(id);
  const coords = x=>`translate(${x} ${x*.227+10}) rotate(12 40 74) scale(.86)`;
  const dy=id==='deitado'?10:0;
  const piece=`<g transform="translate(0 ${dy})">${model}</g>`;
  return svg(`<rect width="600" height="229" fill="#d8ece3"/>
    <circle cx="485" cy="56" r="31" fill="#f7c96e"/>
    <path d="M0 153Q99 48 211 114T419 107T600 101V230H0Z" fill="#a7cb99"/>
    <path d="M0 192Q130 95 300 167T600 147V230H0Z" fill="#7fae80"/>
    <path d="M56 103V219H488Z" fill="#ba7949"/><path d="M80 127L404 202H80Z" fill="#e5ad6e"/>
    <path d="M40 86L552 202L548 219L36 103Z" fill="#f4c480" stroke="#905937" stroke-width="3"/>
    <path d="M44 86L550 201" fill="none" stroke="#846142" stroke-width="6" stroke-dasharray="3 6"/>
    <path d="M551 211V138" stroke="#905937" stroke-width="7" stroke-linecap="round"/>
    <path d="M551 135L592 149L551 165Z" fill="#d65c40"/>
    <path d="M190 81L385 125L363 108M385 125L355 133" stroke="#fff9e0" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="8 9"/>
    ${moving?`<g opacity=".36" transform="${coords(47)}">${piece}</g>`:''}
    <g class="${moving && animated?'of-moving':''}"><g transform="${coords(moving?456:47)}">${piece}</g></g>`,'0 0 600 229');
}
export function rampa(root,ctx) {
  const compare=ctx.level===3;
  const options=compare?Object.keys(rolls):ctx.level===2?['base','deitado']:['bola','cubo'];
  let id=options[0],prediction=null,history=[],released=false;
  const {paint,el,dispose}=tabletop(root,ctx,'hill',act);
  function render(focus) {
    const last=history.at(-1);
    const animation=ctx.settings?.animate===true && ctx.settings?.motion!==false;
    const result=released?`${testName(id)} ${resultText(last.outcome)} nesta rampa. `+
      (last.expected===last.outcome?'Você previu o movimento!':'Podemos testar de novo.'):'';
    const strips=history.map(t=>`<div>${toy(t.id)}<span><b>${testName(t.id)}</b><br>${t.outcome?'Rolou':'Parou'} · você escolheu ${t.expected?'rolar':'parar'}</span></div>`).join('');
    paint(
      ask(ctx.level===2?'De que jeito o cilindro rola?':compare?'Compare duas experiências.':'Vai rolar ou parar?')+
      `<div class="of-ramp" data-shape="${id}" data-rolled="${released&&rolls[id]}">${hill(id,released,animation)}</div>`+
      row(options.map(item=>key('piece:'+item,toy(item)+names[item],item===id,'of-tile',false,testName(item))).join(''),'of-tray')+
      note(result || 'Escolha a sua previsão para esta rampa aderente.')+
      row(key('guess:roll','Vai rolar',prediction===true)+key('guess:stay','Vai parar',prediction===false)+
        key('release',released?'Repetir':'Soltar',null,'of-main',prediction==null))+
      (history.length?`<div class="of-compare">${strips}</div>`:'')+
      (history.length===2?row(key('finish','Terminar as experiências')):''),focus);
  }
  function act(action,v) {
    if (action==='finish') return ctx.complete('Você experimentou dois apoios. O que mudou?');
    if (action==='piece'){id=v; prediction=null; released=false;}
    if (action==='guess'){prediction=v==='roll'; released=false;}
    if (action==='release'&&prediction!=null){
      history=experiment(history,id,prediction);
      released=true;
      ctx.feedback(rolls[id]?'A superfície curva rolou.':'A face plana ficou no lugar.');
    }
    render();
  }
  ctx.onPause(paused=>el.classList.toggle('of-paused',paused));
  ctx.hint(()=>ctx.feedback(options.length===2&&history.length===1?
    'Experimente agora a outra opção.':'Olhe a parte que toca a rampa. É reta ou curva?'));
  render();
  return dispose;
}
