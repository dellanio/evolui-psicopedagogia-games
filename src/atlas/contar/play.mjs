import { stage } from './palco.mjs';
// All values interpolated into game markup come from local illustration and level data.
export function rounds(root, ctx, scenes, draw) {
  let tip;
  const mount = ['ninhos','tatu','quitanda'].includes(ctx.id) ? stage(ctx) : null;
  ctx.hint(() => tip?.());
  function open(index) {
    let won = false;
    root.innerHTML = `<section class="ct ct-${ctx.id}" data-tier="${ctx.level}">
      <div class="ct-top"><h3 tabindex="-1"></h3>
        <span class="ct-round">Rodada ${index + 1}/${scenes.length}</span></div>
      <div class="ct-game"></div>
      <div class="ct-after" hidden></div>
    </section>`;
    const title = root.querySelector('h3');
    const board = root.querySelector('.ct-game');
    const after = root.querySelector('.ct-after');
    const last = index + 1 === scenes.length;
    const advance = () => last ? ctx.complete(after.dataset.message) : open(index + 1);
    function done(message, alternate) {
      if (won) return;
      won = true;
      board.querySelectorAll('button').forEach(b => b.disabled = true);
      tip = () => ctx.feedback(message);
      after.dataset.message = message;
      if (last && !alternate) return advance();
      ctx.feedback(message);
      after.innerHTML = `
        ${alternate ? '<button type="button" class="ct-btn ct-other">Pagar de outro jeito</button>' : ''}
        <button type="button" class="ct-btn ct-primary">${last ? 'Concluir' : 'Próxima rodada'}</button>`;
      after.hidden = false;
      if (alternate) after.querySelector('.ct-other').onclick = () => {
        won = false;
        after.hidden = true;
        alternate();
      };
      const next = after.querySelector('.ct-primary');
      next.onclick = () => { after.hidden = true; advance(); };
      next.focus({ preventScroll: true });
    }
    tip = null;
    draw(scenes[index], {
      board, title, done, index, get won() { return won; },
      hint(fn) { tip = fn; },
      say(text) { ctx.feedback(text); },
    });
    mount?.(board,index);
    if (index > 0) title.focus({ preventScroll: true });
  }
  open(0);
}

export const svg = (body, box = '0 0 64 64', cls = '') =>
  `<svg aria-hidden="true" focusable="false" class="${cls}" viewBox="${box}">${body}</svg>`;
export const icon = id => svg(`<use href="#ct-${id}"/>`);
export const range = length => Array.from({ length }, (_, i) => i);
export function rowOfDots(n) {
  return `<span class="ct-dots" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`;
}
export function showHint(button) {
  button.classList.add('ct-highlight');
  button.focus({ preventScroll: true });
}
