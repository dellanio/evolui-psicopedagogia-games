// Markup comes only from static game content, never from a player.
export const btn=(action,html,cls='',selected=null,label='',disabled=false)=>
  `<button type="button" class="${cls}" data-do="${action}"${selected==null?'':' aria-pressed="'+selected+'"'}${label?' aria-label="'+label+'"':''}${disabled?' disabled':''}>${html}</button>`;
export const row=(html,cls='')=>`<div class="v-row ${cls}">${html}</div>`;
export const prompt=(html,i,n)=>`<div class="v-title"><h3 tabindex="-1">${html}</h3>${n?'<span aria-label="Rodada '+(i+1)+' de '+n+'">'+(i+1)+' / '+n+'</span>':''}</div>`;
export const action=(i,n,name='Próxima rodada')=>btn('next',i===n-1?'Concluir':name,'v-primary');
export function panel(root,ctx,handlers) {
  const box=document.createElement('section');
  box.className='v-vila v-'+ctx.id;
  root.replaceChildren(box);
  let paused=false, finished=false;
  const enabled=()=>!paused&&!finished&&!ctx.signal?.aborted;
  ctx.onPause?.(value=>{paused=value;});
  ctx.hint(()=>{if(enabled()) handlers.tip()});
  box.addEventListener('click',e=>{
    const button=e.target.closest('button[data-do]');
    if(!enabled()||!button||button.disabled)return;
    handlers.act(...button.dataset.do.split(':'));
  });
  return {
    box,
    paint(html,focus){
      const previous=box.contains(document.activeElement)?document.activeElement.dataset.do:null;
      box.innerHTML=html;
      const target=focus||previous;
      if(target) {
        const node=target==='start'?box.querySelector('h3'):box.querySelector('[data-do="'+target+'"]:enabled');
        (node||box.querySelector('button:enabled'))?.focus({preventScroll:true});
      }
    },
    finish(text) {
      finished=true;
      box.querySelectorAll('button').forEach(b=>b.disabled=true);
      ctx.complete(text);
    },
    close:()=>box.remove()
  };
}
