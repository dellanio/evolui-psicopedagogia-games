const ROUTES={
  1:[[15,71],[38,52],[63,63],[84,30]],
  2:[[14,73],[31,48],[48,28],[68,40],[83,68],[89,25]],
  3:[[12,76],[30,74],[46,55],[30,31],[48,17],[67,24],[78,43],[67,72],[89,79]]
};

export function createTrail(level=1) {
  level=Object.hasOwn(ROUTES,level)?Number(level):1;
  return {level,points:ROUTES[level].map(p=>[...p]),visited:0,complete:false};
}
export function visitPoint(state,index) {
  if(state.complete)return {state,status:'done'};
  if(index>=0&&index<state.visited)return {state,status:'already'};
  if(!Number.isInteger(index)||index!==state.visited)return {state,status:'try'};
  const visited=state.visited+1,complete=visited===state.points.length;
  return {state:{...state,visited,complete},status:complete?'complete':'visited'};
}
export function resetTrail(state) {return createTrail(state.level);}

function turtle() {
  return '<svg viewBox="0 0 100 70" focusable="false" aria-hidden="true"><ellipse cx="36" cy="59" rx="13" ry="7" fill="#63965e"/><ellipse cx="61" cy="58" rx="13" ry="8" fill="#63965e"/><path d="M16 46Q4 39 3 50L18 56" fill="#63965e"/><ellipse cx="42" cy="37" rx="30" ry="24" fill="#a07546" stroke="#654c31" stroke-width="2"/><path d="M20 27L35 18L50 23L59 37L49 54L30 53L20 40Z M35 18L36 36L59 37 M36 36L30 53" fill="none" stroke="#695236" stroke-width="3" stroke-linecap="round"/><ellipse cx="76" cy="39" rx="18" ry="16" fill="#85ad68" stroke="#476b42" stroke-width="2"/><circle cx="83" cy="34" r="3" fill="#273e31"/><path d="M82 45q4 3 8-1" stroke="#273e31" fill="none" stroke-linecap="round" stroke-width="2"/></svg>';
}

export function mount(root,ctx) {
  const shell=document.createElement('section');
  shell.className='game-trilhas';
  shell.setAttribute('aria-label','Trilhas e Desenhos');
  if(ctx.settings?.motion===false)shell.classList.add('quiet-motion');
  root.append(shell);
  let state=createTrail(ctx.level);
  let activePointer=null;
  const routeStr=state.points.map(p=>p.join(',')).join(' ');
  shell.innerHTML='<div class="trail-message"><span class="trail-animal" aria-hidden="true">'+turtle()+'</span><div><strong>Ajude a tartaruga a chegar ao lago.</strong><p>Toque nos pontos em ordem ou passe o dedo sobre eles. Vá no seu ritmo.</p></div></div>'+
    '<div class="trail-scene" aria-label="Trilha de pontos até o lago"><svg class="trail-background" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect width="100" height="100" fill="#c5dba2"/><path d="M0 0H100V18Q84 6 62 15T22 13T0 20Z" fill="#e4efd1"/><path d="M0 100V86Q21 72 30 90T69 92T100 88V100Z" fill="#a6c480"/><ellipse cx="'+state.points.at(-1)[0]+'" cy="'+state.points.at(-1)[1]+'" rx="11" ry="13" fill="#90cde0"/><ellipse cx="'+state.points.at(-1)[0]+'" cy="'+state.points.at(-1)[1]+'" rx="8" ry="9" fill="none" stroke="#d6ebea" stroke-width="1"/><polyline points="'+routeStr+'" stroke="#bdaa7e" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/><polyline points="'+routeStr+'" stroke="#f4e3b5" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/><polyline points="'+routeStr+'" stroke="#fff5da" stroke-width="1" stroke-dasharray="3 3" stroke-linecap="round" stroke-linejoin="round" fill="none"/><polyline class="trail-progress" points="" stroke="#316c77" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'+
    state.points.map(([x,y],i)=>'<button type="button" class="trail-point" data-point="'+i+'" style="--x:'+x+'%;--y:'+y+'%" aria-label="Ponto '+(i+1)+'" aria-pressed="false">'+(i+1)+'</button>').join('')+
    '<div class="trail-turtle" aria-hidden="true">'+turtle()+'</div></div>'+
    '<div class="trail-footer"><p class="trail-hint" role="status"></p><button type="button" class="trail-reset">Recomeçar trilha</button></div>';
  const stage=shell.querySelector('.trail-scene');
  const points=Array.from(shell.querySelectorAll('.trail-point'));
  const progress=shell.querySelector('.trail-progress');
  const marker=shell.querySelector('.trail-turtle');
  const hint=shell.querySelector('.trail-hint');

  function update(){
    for (const [i,button] of points.entries()) {
      const visited=i<state.visited;
      button.classList.toggle('visited',visited);
      button.classList.toggle('next',i===state.visited&&!state.complete);
      button.setAttribute('aria-pressed',String(visited));
      button.setAttribute('aria-label','Ponto '+(i+1)+(visited?', visitado':i===state.visited?', próximo':''));
      if(i===state.visited&&!state.complete)button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    }
    progress.setAttribute('points',state.points.slice(0,state.visited).map(p=>p.join(',')).join(' '));
    const [x,y]=state.points[Math.max(0,state.visited-1)];
    marker.style.left=x+'%';marker.style.top=y+'%';
    hint.textContent=state.complete?'A tartaruga chegou ao lago!':'Próximo ponto: '+(state.visited+1)+'.';
  }
  function choose(index,quiet=false){
    const result=visitPoint(state,index);
    if (result.status==='try'&&!quiet)ctx.feedback('Você pode continuar pelo ponto '+(state.visited+1)+'.');
    if(result.status!=='visited'&&result.status!=='complete')return;
    state=result.state;update();
    if(result.status==='complete')ctx.complete('A tartaruga chegou ao lago. Você encontrou todo o caminho!');
    else if(!quiet)ctx.feedback('Caminho encontrado. Vamos ao próximo ponto.');
  }
  function click(event){
    const point=event.target.closest('[data-point]');
    if(point&&stage.contains(point))choose(Number(point.dataset.point));
    else if(event.target.closest('.trail-reset')){state=resetTrail(state);update();ctx.feedback('A trilha está pronta para começar de novo.');}
  }
  function hitTest(event) {
    const index=state.visited;
    if(index>=points.length)return;
    const b=points[index].getBoundingClientRect();
    if(event.clientX>=b.left&&event.clientX<=b.right&&event.clientY>=b.top&&event.clientY<=b.bottom)choose(index,true);
  }
  function down(event) {
    if(event.button!==0&&event.pointerType==='mouse')return;
    activePointer=event.pointerId;
    const point=event.target.closest('[data-point]');
    if(point&&stage.contains(point))choose(Number(point.dataset.point));
    else hitTest(event);
    if(stage.setPointerCapture)try{stage.setPointerCapture(event.pointerId);}catch{}
  }
  function move(event){if(activePointer===event.pointerId)hitTest(event);}
  function up(event){if(activePointer===event.pointerId){hitTest(event);activePointer=null;}}
  function cancel(event){if(activePointer===event.pointerId)activePointer=null;}
  shell.addEventListener('click',click);
  stage.addEventListener('pointerdown',down);
  stage.addEventListener('pointermove',move);
  stage.addEventListener('pointerup',up);
  stage.addEventListener('pointercancel',cancel);
  stage.addEventListener('lostpointercapture',cancel);
  update();
  return ()=>{
    shell.removeEventListener('click',click);
    stage.removeEventListener('pointerdown',down);stage.removeEventListener('pointermove',move);
    stage.removeEventListener('pointerup',up);stage.removeEventListener('pointercancel',cancel);
    stage.removeEventListener('lostpointercapture',cancel);
  };
}
