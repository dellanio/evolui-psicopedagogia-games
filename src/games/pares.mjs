const animals = [
  {pairId:'fox',items:[{image:'fox',label:'Raposa'},{image:'fox',label:'Raposa'}]},
  {pairId:'owl',items:[{image:'owl',label:'Coruja'},{image:'owl',label:'Coruja'}]},
  {pairId:'bee',items:[{image:'bee',label:'Abelha'},{image:'bee',label:'Abelha'}]}
];
const associations = [
  {pairId:'clothes',items:[{image:'shoe',label:'Sapato'},{image:'sock',label:'Meia'}]},
  {pairId:'teeth',items:[{image:'brush',label:'Escova de dentes'},{image:'paste',label:'Pasta de dentes'}]},
  {pairId:'door',items:[{image:'key',label:'Chave'},{image:'lock',label:'Cadeado'}]}
];

export function createCards(level=1,random=Math.random) {
  const groups=level===3?associations:animals.slice(0,level===2?3:2);
  const cards=groups.flatMap(({pairId,items})=>items.map((item,index)=>({id:`${pairId}-${index}`,pairId,...item})));
  for(let i=cards.length-1;i>0;i--){
    const n=random(), j=Math.max(0,Math.min(i,Math.floor((Number.isFinite(n)?n:0)*(i+1))));
    [cards[i],cards[j]]=[cards[j],cards[i]];
  }
  return cards;
}
export function createPairState(level=1,random=Math.random){
  return {cards:createCards(level,random),visible:level!==2,selected:[],matched:[],result:'idle'};
}
export function retryPair(state){
  return state.selected.length!==0?{...state,selected:[],result:'idle'}:state;
}
export function chooseCard(state,id){
  const card=state.cards.find(c=>c.id===id);
  if(!card||state.matched.includes(id)||state.result==='complete')return state;
  const selection=state.selected.length===2?[]:state.selected;
  if(selection.includes(id))return {...state,selected:[],result:'idle'};
  if(selection.length===0)return {...state,selected:[id],result:'selected'};
  const first=state.cards.find(c=>c.id===selection[0]);
  if(first.pairId!==card.pairId)return {...state,selected:[first.id,id],result:'retry'};
  const matched=[...state.matched,first.id,id];
  return {...state,selected:[],matched,result:matched.length===state.cards.length?'complete':'match'};
}

const art = {
  fox:`<path d="M13 45 12 13 37 29Q50 22 63 29L88 13 87 45Q96 73 66 86Q50 92 34 86Q4 73 13 45Z" fill="#d98d58" stroke="#ac683f" stroke-width="2.7"/><path d="M19 25 35 35 20 40ZM81 25 65 35 80 40Z" fill="#edb1a0"/><path d="M13 54Q32 46 50 71Q68 46 87 54Q85 81 50 87Q15 81 13 54" fill="#fff0d6"/><path d="M34 48q4-4 8 0M58 48q4-4 8 0" fill="none" stroke="#604e40" stroke-width="3" stroke-linecap="round"/><path d="M44 66Q50 62 56 66Q54 72 50 72Q46 72 44 66" fill="#604e40"/>`,
  owl:`<path d="M19 28 21 13 35 24Q50 18 65 24L79 13 81 28Q92 42 86 65Q80 89 50 89Q20 89 14 65Q8 42 19 28" fill="#ae967b" stroke="#806951" stroke-width="2.8"/><ellipse cx="50" cy="69" rx="26" ry="20" fill="#e2c5a2"/><circle cx="33" cy="44" r="19" fill="#f6e6bf"/><circle cx="67" cy="44" r="19" fill="#f6e6bf"/><circle cx="33" cy="45" r="8" fill="#655346"/><circle cx="67" cy="45" r="8" fill="#655346"/><circle cx="30" cy="42" r="2.3" fill="#fff"/><circle cx="64" cy="42" r="2.3" fill="#fff"/><path d="M43 57h14l-7 9Z" fill="#e3a755"/><path d="M39 75q5 5 10 0M51 75q5 5 10 0" fill="none" stroke="#aa9075" stroke-width="2.5" stroke-linecap="round"/>`,
  bee:`<ellipse cx="31" cy="34" rx="14" ry="21" transform="rotate(-38 31 34)" fill="#d2e5dd" stroke="#7eaaa8" stroke-width="2"/><ellipse cx="65" cy="30" rx="14" ry="21" transform="rotate(31 65 30)" fill="#d2e5dd" stroke="#7eaaa8" stroke-width="2"/><ellipse cx="50" cy="62" rx="34" ry="24" fill="#f4ca68" stroke="#a98a4f" stroke-width="2.5"/><path d="M35 43Q26 63 34 81M50 39Q41 63 49 85" fill="none" stroke="#796453" stroke-width="8"/><circle cx="69" cy="54" r="3.5" fill="#604e40"/><circle cx="81" cy="54" r="3.5" fill="#604e40"/><path d="M69 67q6 5 12 0M67 38q-8-13-15-12M81 39q7-12 13-8" fill="none" stroke="#604e40" stroke-width="2.5" stroke-linecap="round"/>`,
  shoe:`<path d="M18 28h31l8 18q8 8 24 8h4q8 0 8 14v7H8V62L19 49Z" fill="#79a7a5" stroke="#558180" stroke-width="3.3"/><path d="M8 74h85v10H9q-4 0-4-5Z" fill="#f1d9a9" stroke="#ae926f" stroke-width="2.5"/><path d="M48 35l-8 7M51 43l-8 7M56 50l-8 7" stroke="#fff5dc" stroke-width="4" stroke-linecap="round"/>`,
  sock:`<path d="M26 13h36l-1 39 21 11Q98 75 82 89Q72 96 57 87L31 71Q20 64 22 50Z" fill="#a59bc4" stroke="#7b739e" stroke-width="3"/><path d="M26 13h36v14H25Z" fill="#cec4e6" stroke="#7b739e" stroke-width="2.4"/><path d="M22 54Q35 51 43 78L30 71Q21 65 22 54ZM70 57Q63 74 75 91" fill="#cfc5e3" stroke="#7b739e" stroke-width="2"/>`,
  brush:`<path d="M26 81Q21 87 15 81Q8 75 15 68L59 25l10-2 6 8Z" fill="#74a7bb" stroke="#4d8397" stroke-width="2.8"/><rect x="61" y="10" width="30" height="18" rx="5" fill="#8bc0c9" stroke="#4d8397" stroke-width="2.5"/><path d="M65 11V3m7 8V3m7 8V3m7 8V3" stroke="#cabf9a" stroke-width="4" stroke-linecap="round"/>`,
  paste:`<path d="M18 17 69 9 82 57 29 75Z" fill="#eadcb4" stroke="#ae9975" stroke-width="2.5"/><path d="M32 34l35-6 5 20-35 8Z" fill="#83aaa4"/><path d="M29 75l11 9 36-9 6-18" fill="#81a8aa" stroke="#668b8e" stroke-width="2.5"/><rect x="43" y="80" width="29" height="10" rx="3" fill="#8ac0c4" stroke="#668b8e" stroke-width="2.5"/>`,
  key:`<circle cx="29" cy="33" r="21" fill="#e7ba6a" stroke="#af8950" stroke-width="3"/><circle cx="29" cy="33" r="9" fill="#fff0d6" stroke="#af8950" stroke-width="2.5"/><path d="M43 47 87 78l-7 11-11-7 3-7-12-8-5 6-12-8 4-7-13-10Z" fill="#e7ba6a" stroke="#af8950" stroke-width="3"/>`,
  lock:`<path d="M25 46V34a25 25 0 0 1 50 0v12" fill="none" stroke="#9c9b8f" stroke-width="12" stroke-linecap="round"/><rect x="15" y="42" width="70" height="47" rx="11" fill="#e7ba6a" stroke="#af8950" stroke-width="2.8"/><circle cx="50" cy="61" r="5" fill="#8b744e"/><path d="M50 63v10" stroke="#8b744e" stroke-width="4" stroke-linecap="round"/>`
};
function icon(key){return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${art[key]||''}</svg>`;}
const back = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M25 68Q25 28 74 20Q76 58 25 68Z" fill="#e2efdb" stroke="#adc7a6" stroke-width="2.5"/><path d="M24 76Q47 52 60 40" fill="none" stroke="#88a993" stroke-width="3" stroke-linecap="round"/></svg>';

export function mount(root,ctx){
  const level=[1,2,3].includes(ctx?.level)?ctx.level:1;
  let state=createPairState(level);
  const partida=ctx?.registro?.(state);
  const container=document.createElement('section');
  container.className='game-pares';
  container.dataset.motion=ctx?.settings?.motion===true?'on':'off';
  container.innerHTML=`
   <p class="pair-instruction">${level===3?'Escolha dois cartões que combinam no dia a dia.':level===2?'Vire dois cartões e encontre imagens iguais.':'Encontre dois cartões com a mesma imagem.'}</p>
   <div class="pair-grid" role="group" aria-label="Cartões para encontrar pares"></div>
   <div class="pair-footer">
     <p class="pair-progress" aria-live="polite"></p>
     <button type="button" class="pair-retry" hidden>Tentar novamente</button>
   </div>`;
  root.replaceChildren(container);
  const grid=container.querySelector('.pair-grid');
  grid.dataset.count=String(state.cards.length);
  const retry=container.querySelector('.pair-retry');
  const buttons=state.cards.map((card,index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='pair-card';
    button.dataset.card=card.id;
    button.innerHTML=`<span class="pair-card-face">${icon(card.image)}<span class="pair-label">${card.label}</span></span><span class="pair-card-back">${back}</span><span class="pair-found" hidden>Encontrado</span>`;
    button.addEventListener('click',()=>{
      partida?.toque(state,'card:'+card.id);
      partida?.livre();
      const next=chooseCard(state,card.id);
      if(next===state)return;
      state=next;update();
      switch(state.result){
        case 'selected':ctx?.feedback?.('Agora escolha outro cartão.');break;
        case 'retry':ctx?.feedback?.('Ainda não combinam. Você pode tentar de novo.');break;
        case 'match':ctx?.feedback?.('Você encontrou um par.');break;
        case 'complete':ctx?.feedback?.('Todos os pares foram encontrados.');ctx?.complete?.('Você encontrou todos os pares!');break;
        default:ctx?.feedback?.('Escolha um cartão.');break;
      }
    });
    grid.append(button);
    return button;
  });
  function update(){
    for(let index=0;index<buttons.length;index++){
      const card=state.cards[index],button=buttons[index];
      const matched=state.matched.includes(card.id),selected=state.selected.includes(card.id);
      const shown=state.visible||matched||selected;
      button.classList.toggle('is-revealed',shown);
      button.classList.toggle('is-selected',selected);
      button.classList.toggle('is-matched',matched);
      button.setAttribute('aria-pressed',String(selected||matched));
      button.setAttribute('aria-label',shown?`Cartão ${index+1}: ${card.label}${matched?', encontrado':''}`:`Cartão ${index+1}, virado`);
      button.setAttribute('aria-disabled',String(matched));
      button.querySelector('.pair-found').hidden=!matched;
      button.querySelector('.pair-card-face').setAttribute('aria-hidden',String(!shown));
      button.querySelector('.pair-card-back').setAttribute('aria-hidden','true');
    }
    retry.hidden=state.result!=='retry';
    container.querySelector('.pair-progress').textContent=`${state.matched.length/2} de ${state.cards.length/2} pares encontrados`;
  }
  retry.addEventListener('click',()=>{state=retryPair(state);update();ctx?.feedback?.('Escolha dois cartões para tentar de novo.');buttons[0].focus();});
  update();
  ctx?.feedback?.('Escolha um cartão para começar.');
  partida?.pronto();
  partida?.livre();
  return ()=>container.remove();
}
