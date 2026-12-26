const TARGETS = {
  1: ['wood', 'stone', 'wood', 'stone'],
  2: ['wood', 'arch', 'stone', 'arch', 'wood', 'stone'],
  3: ['wood', 'stone', 'arch', 'wood', 'arch', 'stone', 'wood', 'arch']
};
const PIECES = {
  wood: {label:'Madeira', long:'Bloco de madeira', icon:'▰'},
  stone: {label:'Pedra', long:'Bloco de pedra', icon:'●'},
  arch: {label:'Arco', long:'Bloco em arco', icon:'∩'}
};

export function createBridge(level=1, mode='solo') {
  level = Object.hasOwn(TARGETS,level) ? Number(level) : 1;
  return {level, mode: mode === 'duo' ? 'duo' : 'solo', target:[...TARGETS[level]], placed:[], turn:0, complete:false};
}

function fill(state, choice) {
  if (choice !== state.target[state.placed.length]) return {state, status:'try'};
  const placed=[...state.placed,choice];
  const complete=placed.length===state.target.length;
  return {state:{...state,placed,turn:1-state.turn,complete},status:complete?'complete':'placed'};
}

export function placeBlock(state,choice) {
  if (state.complete) return {state,status:'done'};
  if (state.mode==='solo' && state.turn===1) return {state,status:'wait'};
  return fill(state,choice);
}

export function companionStep(state) {
  if (state.complete) return {state,status:'done'};
  if (state.mode!=='solo' || state.turn!==1) return {state,status:'wait'};
  return fill(state,state.target[state.placed.length]);
}

function avatar(kind) {
  // Original simple, low-detail illustrations. Shapes complement the turn text.
  const bear=kind==='bear';
  const ears=bear
    ? '<circle cx="26" cy="27" r="15"/><circle cx="74" cy="27" r="15"/>'
    : '<ellipse cx="30" cy="14" rx="11" ry="20"/><ellipse cx="70" cy="14" rx="11" ry="20"/>';
  const color=bear?'#bf8b5a':'#eadcbd';
  return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g fill="'+color+'" stroke="#523e2e" stroke-width="2">'+ears+'<ellipse cx="50" cy="59" rx="36" ry="34"/></g><ellipse cx="50" cy="69" rx="19" ry="14" fill="#f9e8cc"/><circle cx="37" cy="54" r="4" fill="#3c302b"/><circle cx="63" cy="54" r="4" fill="#3c302b"/><ellipse cx="50" cy="64" rx="6" ry="4" fill="#3c302b"/><path d="M44 71l6 3 6-3" stroke="#3c302b" fill="none" stroke-linecap="round" stroke-width="2"/></svg>';
}

export function mount(root,ctx) {
  const shell=document.createElement('section');
  shell.className='game-construcao';
  shell.setAttribute('aria-label','Construção em Dupla');
  if (ctx.settings?.motion===false) shell.classList.add('quiet-motion');
  root.append(shell);
  let state=createBridge(ctx.level);

  function render() {
    const prevFocus=shell.contains(document.activeElement)?document.activeElement.dataset.key:null;
    const companion=state.mode==='solo'?'Coelho':'Pessoa 2';
    const first=state.mode==='solo'?'Você':'Pessoa 1';
    const next=state.target[state.placed.length];
    const available=state.level===1?['wood','stone']:['wood','stone','arch'];
    const slots=state.target.map((type,i)=>{
      const filled=i<state.placed.length;
      const current=i===state.placed.length&&!state.complete;
      return '<div class="bridge-slot '+(filled?'filled ':'')+(current?'current ':'')+type+'" aria-label="'+(filled?'Peça colocada: ':'Espaço para ')+PIECES[type].long+(current?', próximo espaço':'')+'"><span class="piece-shape '+type+'" aria-hidden="true">'+PIECES[type].icon+'</span><span class="slot-caption">'+(filled?'Pronto':PIECES[type].label)+'</span></div>';
    }).join('');
    const turnText=state.complete?'A ponte ficou pronta!':state.turn===0?'É a sua vez!':state.mode==='solo'?'É a vez do Coelho.':'É a vez da Pessoa 2.';
    const pieces=available.map(type=>'<button type="button" class="bridge-piece" data-choice="'+type+'" data-key="'+type+'" '+(state.complete||state.mode==='solo'&&state.turn===1?'disabled':'')+'><span class="piece-shape '+type+'" aria-hidden="true">'+PIECES[type].icon+'</span><span>'+PIECES[type].label+'</span></button>').join('');
    shell.innerHTML='<div class="bridge-controls"><span class="bridge-mode-label">Como quer brincar?</span><div role="group" aria-label="Modo de jogo" class="bridge-modes"><button type="button" data-mode="solo" data-key="solo" aria-pressed="'+(state.mode==='solo')+'">Com o Coelho</button><button type="button" data-mode="duo" data-key="duo" aria-pressed="'+(state.mode==='duo')+'">Duas pessoas</button></div></div>'+
      '<div class="bridge-scene" aria-label="Ponte sobre um rio">'+
      '<div class="bridge-landscape" aria-hidden="true"><div class="bridge-sun"></div><div class="bridge-hill h1"></div><div class="bridge-hill h2"></div><div class="bridge-river"></div><div class="bridge-bank bank-left"></div><div class="bridge-bank bank-right"></div><div class="bridge-reeds"></div></div>'+
      '<div class="bridge-turns"><div class="bridge-character '+(!state.complete&&state.turn===0?'active':'')+'">'+avatar('bear')+'<strong>'+first+'</strong>'+(!state.complete&&state.turn===0?'<span>Vez de jogar</span>':'<span>Companheiro</span>')+'</div><div class="bridge-turn-note" role="status">'+turnText+'</div><div class="bridge-character '+(!state.complete&&state.turn===1?'active':'')+'">'+avatar('rabbit')+'<strong>'+companion+'</strong>'+(!state.complete&&state.turn===1?'<span>Vez de jogar</span>':'<span>Companheiro</span>')+'</div></div>'+
      '<div class="bridge-deck" style="--slots:'+state.target.length+'">'+slots+'</div><p class="bridge-instruction">'+(state.complete?'Vocês construíram juntos.':state.mode==='solo'&&state.turn===1?'Quando quiser, deixe o Coelho colocar a próxima peça.':'Encontre a peça '+PIECES[next].label.toLowerCase()+' para o espaço destacado.')+'</p></div>'+
      '<div class="bridge-actions">'+(state.mode==='solo'&&state.turn===1&&!state.complete?'<button type="button" class="bridge-companion" data-key="companion" data-companion>Ver a peça do Coelho</button>':pieces)+'</div>';
    if (prevFocus) {
      const candidates=Array.from(shell.querySelectorAll('[data-key]'));
      (candidates.find(el=>el.dataset.key===prevFocus&&!el.disabled)||candidates.find(el=>el.hasAttribute('data-companion'))||candidates.find(el=>el.hasAttribute('data-choice')&&!el.disabled))?.focus({preventScroll:true});
    }
  }
  function apply(result) {
    if (result.status==='try') {ctx.feedback('Vamos tentar outra peça. Ela deve ter a mesma forma do espaço destacado.');return;}
    if (result.status==='wait'||result.status==='done') return;
    state=result.state;
    render();
    if (result.status==='complete') {
      ctx.complete('Parabéns! A ponte ficou pronta com o trabalho dos dois.');
    } else {
      ctx.feedback(state.turn===0?'Agora você joga.':state.mode==='solo'?'O Coelho pode ajudar agora.':'Agora é a vez da outra pessoa.');
    }
  }
  function onClick(event) {
    const button=event.target.closest('button');
    if(!button||!shell.contains(button))return;
    if(button.dataset.mode) {
      if (state.mode!==button.dataset.mode) {state={...state,mode:button.dataset.mode};render();ctx.feedback('Modo de jogo escolhido. A ponte continua como está.');}
    } else if(button.dataset.choice) apply(placeBlock(state,button.dataset.choice));
    else if(button.hasAttribute('data-companion')) apply(companionStep(state));
  }
  shell.addEventListener('click',onClick);
  render();
  return ()=>shell.removeEventListener('click',onClick);
}
