import { events, angles, snap, digital, fromDial } from './rules.mjs';
import { rounds, svg, range } from './play.mjs';
import { mailDefs, capi } from './capi.mjs';
import { gardenDefs } from './garden.mjs';
import { birdArt } from './birds.mjs';

const face = `
  <circle r="139" fill="#aa613b"/>
  <circle r="133" fill="#f0b565" stroke="#fcce87" stroke-width="5"/>
  <circle r="120" fill="#fffaf0" stroke="#89582d" stroke-width="3"/>
  ${range(60).map(i =>
    `<path d="M0 -114v${i % 5 ? 4 : 8}" transform="rotate(${i*6})" stroke="${i % 5 ? '#a38f74' : '#30554c'}" stroke-width="${i % 5 ? 1.6 : 4}" stroke-linecap="round"/>`).join('')}
  ${range(12).map(i => {
    const angle = i * Math.PI / 6;
    return `<text x="${91 * Math.sin(angle)}" y="${8 - 91 * Math.cos(angle)}" font-size="23" font-weight="900" text-anchor="middle" fill="#204d44">${i || 12}</text>`;
  }).join('')}`;

function hands(time, model) {
  const { hour, minute } = angles(time);
  const appearance = model ? ' stroke-dasharray="4 9" opacity=".67"' : '';
  return `<g fill="none" stroke-linecap="round"${appearance}>
    <path d="M0 7V-53" transform="rotate(${hour})" stroke="#c45537" stroke-width="${model ? 15 : 11}"/>
    <path d="M0 10V-75" transform="rotate(${minute})" stroke="#1a665c" stroke-width="${model ? 11 : 6}"/>
  </g>`;
}

const show = {
  capi,
  bird: birdArt(2),
  tatu: svg('<use href="#ct-tatu" width="196" height="132"/>', '0 0 196 132'),
  flower: svg('<use href="#ct-bloom" transform="translate(36 36)" color="#ed7d62"/>', '0 0 72 72'),
  star: svg(`<path d="M32 3L40 22L60 24L45 38L49 58L32 48L15 58L19 38L4 24L24 22Z" fill="#ffd974" stroke="#ac6a30" stroke-width="3" stroke-linejoin="round"/>
    <g fill="#532e1b"><circle cx="26" cy="30" r="2"/><circle cx="38" cy="30" r="2"/></g>
    <path d="M28 36Q32 41 36 36" fill="none" stroke="#713d24" stroke-width="2" stroke-linecap="round"/>`),
  bunny: svg(`<g fill="#fff1dc" stroke="#825835" stroke-width="1.6">
    <ellipse cx="22" cy="20" rx="7" ry="18" transform="rotate(-17 22 20)"/>
    <ellipse cx="42" cy="20" rx="7" ry="18" transform="rotate(17 42 20)"/>
    <ellipse cx="32" cy="37" rx="21" ry="17"/>
    </g>
    <g fill="#ffbd9e"><ellipse cx="22" cy="16" rx="3" ry="11" transform="rotate(-17 22 16)"/><ellipse cx="42" cy="16" rx="3" ry="11" transform="rotate(17 42 16)"/></g>
    <circle cx="23" cy="34" r="2.5"/><circle cx="41" cy="34" r="2.5"/><path d="M29 37h6l-3 4Z" fill="#d67568"/>
    <path d="M12 45H52L48 62H16Z" fill="#2f5c59" stroke="#193933" stroke-width="2"/>
    <rect x="5" y="44" width="54" height="6" rx="3" fill="#ca5e4a"/>`),
};

const stage = actor => `<div aria-hidden="true" class="ct-theater">
  <div class="ct-actor">${show[actor]}</div>
  ${svg(`
   <g class="ct-curtains">
     <g fill="#c55843" stroke="#893f31" stroke-width="2">
       <path d="M12 16L118 20V137Q89 143 77 132Q59 145 47 132Q27 144 12 133Z"/>
       <path d="M118 20L224 16V133Q204 144 189 132Q170 145 161 132Q139 144 118 137Z"/>
     </g>
     <path d="M36 22L29 117M61 22L57 120M97 24L92 120M137 22L142 120M170 22L179 122M205 22L208 120" stroke="#f18368" stroke-width="8" stroke-linecap="round"/>
     <path d="M12 118Q63 132 118 119Q173 132 224 118" stroke="#f5c271" stroke-width="5" fill="none"/>
   </g>
   <path fill="#8d482d" d="M5 20H23V141H5ZM213 20H231V141H213Z"/>
   <path d="M15 23V134M222 23V134" stroke="#e5af69" stroke-width="7"/>
   <path d="M4 5Q115-1 232 5V24Q194 46 167 24Q118 56 69 24Q40 46 4 24Z" stroke="#a04430" stroke-width="3" fill="#e27052"/>
   <g fill="#ffe68e">${range(10).map(i => `<circle cx="${18+i*22}" cy="14" r="4"/>`).join('')}</g>
   <rect x="1" y="139" width="234" height="14" rx="4" fill="#9a5d36"/><rect x="1" y="136" width="234" height="8" rx="4" fill="#f0bd76"/>`,
   '0 0 236 154', 'ct-proscenium')}
</div>`;

export function relogio(root, ctx) {
  const step = [60, 30, 15][ctx.level - 1];
  const label = ['1 hora', '30 minutos', '15 minutos'][ctx.level - 1];
  let release = () => {};
  ctx.onPause(paused => { if (paused) release(); });
  rounds(root, ctx, events[ctx.level - 1], (event, game) => {
    let time = event.start;
    const { title, board, say } = game;
    title.innerHTML = `${event.name} começa às <strong>${digital(event.target)}</strong>. Acerte o relógio.`;
    board.innerHTML = `${mailDefs}${gardenDefs}
      <div class="ct-land ct-square">
        <div class="ct-timepiece">
          <div class="ct-dial" role="slider" aria-label="Hora do relógio. Use as setas para ajustar." aria-valuemin="0" aria-valuemax="${720-step}" tabindex="0">
            ${svg(face + '<g class="ct-model-hands"></g><g class="ct-hands"></g><circle r="9" fill="#794324" stroke="#f9ca77" stroke-width="4"/>','-142 -142 284 284')}
          </div>
          <span class="ct-digital"></span>
        </div>
        <div class="ct-event">
          <div class="ct-ticket">Início <strong>${digital(event.target)}</strong></div>
          ${stage(event.actor)}
        </div>
      </div>
      <div class="ct-clock-key"><span>Ponteiro curto · Horas</span><span>Ponteiro longo · Minutos</span></div>
      <div class="ct-center">
        <button class="ct-btn" type="button" aria-label="Voltar ${label}">− ${label}</button>
        <button class="ct-btn" type="button" aria-label="Avançar ${label}">+ ${label}</button>
        <button class="ct-btn ct-primary" type="button">Conferir</button>
      </div>`;
    const slider = board.querySelector('.ct-dial');
    const [back, forward, check] = board.querySelectorAll('button');
    const model = board.querySelector('.ct-model-hands');
    const position = board.querySelector('.ct-hands');
    const digitalValue = board.querySelector('.ct-digital');
    function setTime(minutes) {
      if (game.won) return;
      time = snap(minutes, step);
      digitalValue.textContent = digital(time);
      slider.setAttribute('aria-valuenow', time);
      slider.setAttribute('aria-valuetext', digital(time));
      position.innerHTML = hands(time, false);
    }
    function hint() {
      model.innerHTML = hands(event.target, true);
      say('Faça os ponteiros cobrirem as linhas pontilhadas. O horário pedido é ' + digital(event.target) + '.');
    }
    back.onclick = () => setTime(time - step);
    forward.onclick = () => setTime(time + step);
    check.onclick = () => {
      if (time !== event.target) {
        say('O relógio marca ' + digital(time) + '. Ajuste até chegar a ' + digital(event.target) + '.');
        return;
      }
      release();
      board.querySelector('.ct-theater').classList.add('ct-open');
      model.replaceChildren();
      slider.setAttribute('aria-disabled','true');
      slider.tabIndex = -1;
      game.done(`São ${digital(time)}. As cortinas se abriram!`);
    };
    slider.onkeydown = e => {
      const dir = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (dir) { e.preventDefault(); e.stopPropagation(); setTime(time + dir * step); }
    };
    // On drag, lock the hand closest to the contact point until release.
    let drag;
    function point(e) {
      const bounds = slider.getBoundingClientRect();
      const x = (e.clientX - bounds.left) * 284 / bounds.width - 142;
      const y = (e.clientY - bounds.top) * 284 / bounds.height - 142;
      return { x, y, angle: (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360 };
    }
    function dragTo(e) {
      if (drag?.id !== e.pointerId || game.won) return;
      const { x, y, angle } = point(e);
      if (Math.hypot(x,y) < 13) return;
      setTime(fromDial(time, angle, drag.hand, step));
    }
    slider.onpointerdown = e => {
      if (game.won || !e.isPrimary || e.button !== 0) return;
      const { x, y } = point(e);
      const { hour, minute } = angles(time);
      const distance = (degrees,length) => Math.hypot(x - length * Math.sin(degrees * Math.PI / 180), y + length * Math.cos(degrees * Math.PI / 180));
      const hand = step === 60 || Math.hypot(x,y) > 86 || distance(hour,53) <= distance(minute,75) ? 'hour' : 'minute';
      slider.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, hand };
      dragTo(e);
    };
    release = () => {
      if (drag && slider.hasPointerCapture(drag.id)) slider.releasePointerCapture(drag.id);
      drag = null;
    };
    slider.onpointermove = dragTo;
    slider.onpointerup = e => { dragTo(e); release(); };
    slider.onpointercancel = slider.onlostpointercapture = release;
    setTime(time);
    game.hint(hint);
    if (ctx.level === 1) hint();
    else say('Arraste os ponteiros, use os botões ou as setas do teclado.');
  });
  return () => release();
}
