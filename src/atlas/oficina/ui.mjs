export const svg = (contents,viewBox='0 0 100 100',attrs='') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" aria-hidden="true" ${attrs}>${contents}</svg>`;
export function key(action, text, active, cls='', disabled=false, label='') {
  return `<button type="button" class="${cls}" data-action="${action}"${disabled?' disabled':''}${
    active==null?'':' aria-pressed="'+active+'"'}${label?' aria-label="'+label+'"':''}>${text}</button>`;
}
export const row=(content,cls='')=>`<div class="of-row ${cls}">${content}</div>`;
export const ask=text=>`<p class="of-ask">${text}</p>`;
export const note=text=>`<p class="of-note">${text}</p>`;

// All controls are native buttons. Keep focus on the user's current action after a redraw.
export function tabletop(root,ctx,cls,handler) {
  const el = document.createElement('section');
  el.className='of-table of-'+cls;
  root.replaceChildren(el);
  el.addEventListener('click',e=>{
    const button=e.target.closest('button[data-action]');
    if (button && !button.disabled) handler(...button.dataset.action.split(':'));
  });
  function paint(content, next) {
    const previous = el.contains(document.activeElement) ? document.activeElement.dataset.action : null;
    el.innerHTML=content;
    const action = previous && (next || previous);
    if (action) {
      const first=el.querySelector('button:enabled');
      (el.querySelector('[data-action="'+action+'"]:enabled')||first)?.focus({preventScroll:true});
    }
  }
  return {el,paint,dispose:()=>el.remove()};
}
export function advance(current, length) {
  return key('next',current+1===length?'Terminar':'Outra sombra',null,'of-main');
}
export const icon = (d) => svg(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`);
export const turnIcon=icon('M81 45A32 32 0 1 0 77 69M84 19V47H56');
export const lampIcon=icon('M34 65L14 84M21 90L42 70M28 57L57 28L72 43L43 72ZM54 25L75 46M67 15L72 5M83 23L92 14M86 37L97 33');
