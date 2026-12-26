const emotions = {
  feliz:{label:"Feliz",mouth:"M32 58 Q50 77 68 58", brows:"",fill:"#e6bb68"},
  triste:{label:"Triste",mouth:"M33 69 Q50 52 67 69",brows:"M23 36 L38 29 M62 29 L77 36",fill:"#9ebdc7"},
  bravo:{label:"Bravo",mouth:"M37 67 Q50 60 63 67",brows:"M24 32 L39 40 M61 40 L76 32",fill:"#dca28e"},
  preocupado:{label:"Preocupado",mouth:"M43 63 Q50 55 57 63",brows:"M26 33 Q33 26 40 31 M60 31 Q67 26 74 33",fill:"#dcc5a1"},
  "nao-sei":{label:"Não sei",mouth:"M37 63 Q50 67 63 63",brows:"M26 34 Q34 26 40 34",fill:"#b6b9b8"}
};
const care = {perguntar:"Perguntar se precisa de ajuda",espaco:"Dar espaço",ajuda:"Pedir ajuda a um adulto",companhia:"Fazer companhia se a pessoa quiser"};
const scenes = [
  {name:"O brinquedo caiu",description:"Lia deixou cair seu carrinho. O brinquedo ficou desmontado. Ela está olhando para ele.",prompt:"Como Lia pode estar se sentindo?",art:"toy"},
  {name:"Um amigo chegou",description:"Ravi está desenhando. Um amigo chega e pergunta se pode desenhar junto.",prompt:"Como Ravi pode estar se sentindo?",art:"friend"},
  {name:"Chuva no passeio",description:"Bia ia ao parque, mas começou a chover. Agora ela pode brincar dentro de casa.",prompt:"Como Bia pode estar se sentindo?",art:"rain"}
];
export function createHistoria(level = 1) {
  const safe=[1,2,3].includes(Number(level))?Number(level):1;
  return {level:safe,index:0,total:safe,emotions:[],care:null,done:false,help:false,paused:false};
}
export function historiaAction(state,action) {
  if (state.done) return state;
  if(action.type==="pause")return {...state,paused:!state.paused};
  if(state.paused)return state;
  if(action.type==="help")return {...state,help:true};
  if(action.type==="emotion"&&Object.hasOwn(emotions,action.id)){
    let selected=state.emotions;
    if (selected.includes(action.id)) selected=selected.filter(x=>x!==action.id);
    else if(action.id==="nao-sei")selected=["nao-sei"];
    else selected=[...selected.filter(x=>x!=="nao-sei"),action.id];
    return {...state,emotions:selected};
  }
  if(action.type==="care"&&Object.hasOwn(care,action.id))return {...state,care:action.id};
  if(action.type==="next"&&state.emotions.length&&state.care){
    if(state.index+1>=state.total)return {...state,done:true};
    return {...state,index:state.index+1,emotions:[],care:null,help:false};
  }
  return state;
}
const face = id => {
 const e=emotions[id];
 return `<svg class="ev-face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="37" fill="${e.fill}" stroke="#596861" stroke-opacity=".18" stroke-width="3"/><circle cx="36" cy="45" r="4" fill="#454540"/><circle cx="64" cy="45" r="4" fill="#454540"/><path d="${e.mouth}" stroke="#454540" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="${e.brows}" stroke="#454540" stroke-width="3.4" stroke-linecap="round" fill="none"/>${id==="nao-sei"?'<path d="M80 16 Q86 8 92 14 Q98 22 88 28 L88 33" stroke="#576c79" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="88" cy="40" r="2.5" fill="#576c79"/>':""}</svg>`;
};
const person=(x,hair,shirt,skin)=>`<g transform="translate(${x} 0)"><ellipse cx="0" cy="155" rx="48" ry="8" fill="#685d4a1f"/><path d="M-29 128 Q-27 104 0 101 Q27 104 29 128 L32 148 H-32Z" fill="${shirt}"/><path d="M-19 143 L-27 154 M19 143 L27 154" stroke="#647574" stroke-width="13" stroke-linecap="round"/><circle cx="0" cy="77" r="34" fill="${skin}"/><path d="M-33 79 Q-46 35 -5 32 Q36 25 36 73 Q17 56 3 61 Q-8 69 -33 79Z" fill="${hair}"/><circle cx="-12" cy="81" r="3" fill="#51473e"/><circle cx="12" cy="81" r="3" fill="#51473e"/><path d="M-5 93 Q0 96 5 93" stroke="#936953" stroke-width="2.5" stroke-linecap="round" fill="none"/></g>`;
function sceneArt(kind){
const props=kind==="toy"?'<g transform="translate(131 130) rotate(12)"><rect x="0" y="0" width="53" height="17" rx="6" fill="#d08b74"/><path d="M10 1 L20 -12 H42 L48 1" fill="#c47761"/><circle cx="44" cy="18" r="8" fill="#647574"/><circle cx="-10" cy="25" r="8" fill="#647574"/></g>':kind==="friend"?'<rect x="114" y="135" width="72" height="23" rx="5" fill="#e6d7bc"/><path d="M123 150 Q140 125 151 148 Q163 135 177 144" stroke="#7d9e89" stroke-width="3" fill="none"/><path d="M166 131 L185 118" stroke="#bc966a" stroke-width="5" stroke-linecap="round"/>':'<g stroke="#94b3bc" stroke-width="4" stroke-linecap="round"><path d="M131 25 L125 37 M151 32 L145 44 M172 23 L166 35 M187 42 L181 54"/></g><path d="M119 145 Q143 105 170 145Z" fill="#daae7b"/><path d="M145 145 V157" stroke="#8e795a" stroke-width="4"/>';
return `<svg class="ev-story-art" viewBox="0 0 300 180" aria-hidden="true"><rect x="0" y="0" width="300" height="149" rx="18" fill="#e8e2ce"/><rect x="0" y="133" width="300" height="47" fill="#c4aa86"/><ellipse cx="150" cy="157" rx="108" ry="17" fill="#bdc9ae"/><rect x="16" y="17" width="57" height="74" rx="7" fill="#a98c6a"/><rect x="24" y="24" width="41" height="60" rx="4" fill="#ece0c8"/><rect x="28" y="37" width="6" height="28" rx="2" fill="#718f80"/><rect x="37" y="30" width="8" height="35" rx="2" fill="#cfab78"/><rect x="48" y="43" width="9" height="22" rx="2" fill="#c78d7f"/><path d="M25 68 H66" stroke="#9a7a55" stroke-width="4"/><rect x="119" y="15" width="67" height="70" rx="8" fill="#b2cdd0" stroke="#f7f1e4" stroke-width="7"/><path d="M152 18 V82 M122 48 H183" stroke="#f7f1e4" stroke-width="4"/><path d="M255 125 V88" stroke="#8e7e5f" stroke-width="4" stroke-linecap="round"/><path d="M235 92 Q242 63 256 61 Q269 63 274 92Z" fill="#d6b67a"/><rect x="234" y="123" width="42" height="6" rx="3" fill="#9e8562"/>${person(82,"#80634c","#829e91","#deb68e")}${person(218,"#594d40","#b4a3b3","#bc8d6c")}${props}</svg>`;
}
export function mount(root,ctx) {
  let state=createHistoria(ctx.level);
  const container=document.createElement("section");
  container.className="game-emocoes ev-clay-game";
  container.dataset.motion=ctx.settings?.motion===false?"reduced":"normal";
  container.setAttribute("aria-label","Histórias e Emoções");
  root.append(container);
  const render=(focusId)=>{
    const scene=scenes[state.index];
    const disabled=state.paused?"disabled":"";
    container.innerHTML=`<div class="ev-scene ev-emotion-scene">${sceneArt(scene.art)}<div class="ev-story-caption"><span class="ev-story-step">História ${state.index+1} de ${state.total}</span><strong>${scene.name}</strong><p>${scene.description}</p></div></div>
    <p class="ev-prompt">${state.paused?"Você pode continuar quando quiser.":state.help?"Podemos sentir mais de uma coisa. Tudo bem se você não souber.":scene.prompt+" Você pode escolher mais de uma opção."}</p>
    <div class="ev-choice-grid ev-emotion-grid" aria-label="Emoções possíveis">${Object.keys(emotions).map(id=>'<button class="ev-choice ev-emotion" type="button" data-action="emotion" data-id="'+id+'" aria-pressed="'+state.emotions.includes(id)+'" '+disabled+'>'+face(id)+'<span>'+emotions[id].label+'</span></button>').join("")}</div>
    <p class="ev-prompt ev-care-label">O que podemos fazer?</p>
    <div class="ev-care-grid" aria-label="Ações de cuidado">${Object.entries(care).map(([id,label])=>'<button type="button" class="ev-action ev-care" data-action="care" data-id="'+id+'" aria-pressed="'+(state.care===id)+'" '+disabled+'>'+label+'</button>').join("")}</div>
    <div class="ev-actions"><button class="ev-action ev-primary" type="button" data-action="next" ${!state.emotions.length||!state.care||state.paused?"disabled":""}>${state.index+1===state.total?"✓ Concluir história":"Próxima história →"}</button><button type="button" data-action="help" class="ev-action" ${disabled}>? Ajuda</button><button type="button" data-action="pause" class="ev-action" aria-pressed="${state.paused}">${state.paused?"▶ Continuar":"Ⅱ Pausa"}</button></div>`;
    if(focusId){Array.from(container.querySelectorAll("button")).find(b=>(b.dataset.id||b.dataset.action)===focusId&&!b.disabled)?.focus({preventScroll:true});}
  };
  const handle=e=>{
    const btn=e.target.closest("button[data-action]");
    if(!btn||!container.contains(btn)||btn.disabled||state.done)return;
    const type=btn.dataset.action;
    const previous=state;
    state=historiaAction(state,{type,id:btn.dataset.id});
    if(state.done&&!previous.done){ctx.complete("Você explorou as histórias! Cada pessoa pode sentir algo diferente.");return;}
    if(type==="care")ctx.feedback("Essa é uma maneira de demonstrar cuidado. Podemos respeitar o que a pessoa prefere.");
    if(type==="help")ctx.feedback("Você pode escolher mais de uma opção ou não sei.");
    if(type==="pause")ctx.feedback(state.paused?"Vamos descansar.":"Podemos continuar.");
    if(type==="next"&&state.index!==previous.index)ctx.feedback("Vamos conhecer outra história.");
    render(type==="next"?null:(btn.dataset.id||type));
    if(type==="next")container.querySelector(".ev-prompt")?.scrollIntoView({block:"nearest",behavior:"instant"});
  };
  container.addEventListener("click",handle);
  render();
  return ()=>container.removeEventListener("click",handle);
}
