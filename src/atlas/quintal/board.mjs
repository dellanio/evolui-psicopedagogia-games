export const btn = (action,text,cls='',pressed=null,disabled=false) =>
  `<button type="button" data-q="${action}" class="${cls}" ${pressed==null?'':'aria-pressed="'+pressed+'"'} ${disabled?'disabled':''}>${text}</button>`;
export const row = (content,cls='') => '<div class="q-row '+cls+'">'+content+'</div>';
export const icon = s => '<span class="q-icon" aria-hidden="true">'+s+'</span>';
export function board(root,ctx,act) {
  const el = document.createElement('section');
  el.className='quintal q-'+ctx.id;
  root.replaceChildren(el);
  let frozen=false, onPause, close;
  ctx.onPause(value => { frozen=value; onPause?.(value); });
  ctx.signal.addEventListener('abort',()=>close?.(),{once:true});
  el.onclick = e => {
    const key=e.target.closest('[data-q]');
    if(key && !key.disabled && !frozen) act(...key.dataset.q.split(':'));
  };
  return {
    el,
    set pause(fn) {onPause=fn; if(frozen) fn(true);},
    set close(fn) {close=fn;},
    paint(title,html,progress='',focus) {
      const prev = el.contains(document.activeElement) && document.activeElement.dataset.q;
      el.innerHTML='<header><h2 tabindex="-1">'+title+'</h2>'+(progress?'<b>'+progress+'</b>':'')+'</header>'+html;
      if(prev || focus) {
        const next=el.querySelector('[data-q="'+(focus||prev)+'"]:enabled')||el.querySelector('h2');
        next.focus({preventScroll:true});
      }
    },
  };
}
