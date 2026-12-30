import { payments, prices, till, units } from './rules.mjs';
import { rounds, range, svg, showHint, rowOfDots } from './play.mjs';

const produce = {
  'A pera': `<path d="M32 18Q31 7 38 3" stroke="#784729" stroke-width="4" fill="none"/>
    <path d="M31 13Q16 13 16 3Q29 1 31 13" fill="#407844"/>
    <path d="M22 22Q23 12 32 12Q41 11 42 22C44 31 57 34 53 48Q48 62 32 61Q11 61 10 44Q10 34 17 31Z" fill="#b6cc56" stroke="#638639" stroke-width="2"/>
    <path d="M18 45q-1-6 4-9" stroke="#f6ffbb" stroke-width="5" stroke-linecap="round" fill="none"/>
    <g fill="#a48d43"><circle cx="39" cy="31" r="1.4"/><circle cx="42" cy="46" r="1.5"/><circle cx="35" cy="50" r="1.5"/></g>`,
  'O tomate': `<path d="M6 35Q5 9 31 16Q58 8 58 35Q57 58 33 59Q7 58 6 35Z" fill="#e86348" stroke="#a5412b" stroke-width="2"/>
    <path d="M27 17Q19 10 14 12Q18 16 19 19L10 25L27 23L32 31L36 21L50 24L40 16L46 10L34 15L36 5L30 5Z" fill="#508344"/>
    <path d="M14 38q-2-5 3-9" fill="none" stroke="#ffc59a" stroke-width="5" stroke-linecap="round"/>`,
  'O pão': `<path d="M4 41Q4 16 30 12Q54 10 60 38Q62 51 48 52H15Q4 52 4 41Z" fill="#e8a044" stroke="#a65927" stroke-width="2"/>
    <path d="M10 31Q29 11 50 26M12 46H51" fill="none" stroke="#f7c06b" stroke-width="5" stroke-linecap="round"/>
    <path d="M23 15Q15 22 21 31M33 14Q27 22 33 30M43 18Q39 23 45 30" fill="none" stroke="#fff3b2" stroke-width="4" stroke-linecap="round"/>`,
  'A cenoura': `<path d="M42 19Q21 0 37 4L43 14Q46-5 53 3L49 15Q67 4 61 17L47 25Z" fill="#488c51"/>
    <path d="M8 58Q6 58 9 49L27 16Q33 6 47 20Q54 28 42 35Z" fill="#ee8a30" stroke="#ac572d" stroke-width="2"/>
    <path d="M26 20l9 7M16 39l5 3M33 38l-5-4" stroke="#ce5d29" stroke-width="3.5" stroke-linecap="round"/>`,
  'O milho': `<rect x="18" y="4" width="28" height="55" rx="14" fill="#f9ca4e" stroke="#b27c2a" stroke-width="2"/>
    <path d="M27 6v41M36 5v40M19 16h25M19 24h26M19 32h25M19 40h25" stroke="#d79833" stroke-width="1.9"/>
    <path d="M32 60Q8 56 7 21Q22 35 32 35Q43 29 58 16Q51 55 32 60Z" fill="#83ad57" stroke="#537f4b" stroke-width="2"/>
    <path d="M31 59Q29 46 46 32Q31 42 18 35Z" fill="#4c854b"/>`,
  'A melancia': `<path d="M2 36L44 8Q76 40 41 56Q15 61 2 36Z" fill="#8dbc64" stroke="#44865e" stroke-width="3"/>
    <path d="M3 35L44 9Q62 37 37 48Q13 53 3 35Z" fill="#ea6c57" stroke="#fff2b9" stroke-width="3"/>
    <g fill="#553833"><ellipse cx="25" cy="36" rx="2" ry="3"/><ellipse cx="38" cy="25" rx="2" ry="3"/><ellipse cx="39" cy="38" rx="2" ry="3"/></g>`,
  'A cesta': `<path d="M10 41Q15-29 54 41" stroke="#9e6438" stroke-width="6" fill="none"/>
    <g fill="#dd6b43"><circle cx="16" cy="30" r="10"/><circle cx="44" cy="29" r="10" fill="#76ad61"/><circle cx="30" cy="24" r="9" fill="#edb549"/></g>
    <path d="M4 31H60L52 56H12Z" fill="#e7ae67" stroke="#8b522a" stroke-width="2.5"/>
    <path d="M8 39H56M10 47H53M18 32L22 55M32 32V55M46 32L42 55" stroke="#a96b3d" stroke-width="2.5"/>`,
};

function token(i) {
  return `<span class="ct-token ct-token-${i}" aria-hidden="true"><span>${units[i]}</span>${rowOfDots(units[i])}</span>`;
}
const piece = i => i === 0 ? 'moeda de 1' : 'vale de ' + units[i];

export function quitanda(root, ctx) {
  rounds(root, ctx, prices[ctx.level - 1], ({item, price, stock}, game) => {
    const { title, board, say } = game;
    const options = payments(price, stock);
    let tillState = till(price, stock);
    let previous;
    title.textContent = item + ' custa ' + price + '. Como você vai pagar?';
    board.innerHTML = `
      <div class="ct-counter"><button type="button" class="ct-turn" aria-label="Girar produto">Girar</button>
        <button type="button" class="ct-refund" aria-label="Devolver uma peça do balcão" hidden></button>
        <div class="ct-awning"></div>
        <div class="ct-price">${svg(produce[item])}<span>Preço <strong>${price}</strong></span></div>
      </div>
      <div class="ct-drawer" role="group" aria-label="Peças disponíveis">
        ${units.map((n,i) => stock[i] ? `<button type="button" data-token="${i}">${token(i)}<span></span></button>` : '').join('')}
      </div>
      <div class="ct-tray">
        <div class="ct-bill"><span>Pagamento</span><span class="ct-total" aria-live="polite"></span></div>
        <div class="ct-paid" role="group" aria-label="Toque em uma peça para devolver"></div>
      </div>
      <div class="ct-center"><button type="button" class="ct-btn ct-primary">Conferir</button></div>
      <div class="ct-tip" hidden></div>`;
    const check = board.querySelector('.ct-primary');
    const tip = board.querySelector('.ct-tip');
    const tray = board.querySelector('.ct-paid');
    const tokens = [...board.querySelectorAll('[data-token]')];
    const bill = board.querySelector('.ct-total');
    const refund = board.querySelector('.ct-refund');
    refund.onclick = () => tray.querySelector('button:last-child')?.click();
    const pieces = payment => payment.flatMap((n,i) => Array(n).fill(i));
    const formula = payment => pieces(payment).map(i => units[i]).join(' + ') + ' = ' + price;

    function paint() {
      bill.textContent = 'Total ' + tillState.sum;
      board.querySelectorAll('.ct-highlight').forEach(b => b.classList.remove('ct-highlight'));
      const { paid } = tillState;
      tokens.forEach((b,i) => {
        const remaining = stock[i] - paid[i];
        b.disabled = remaining === 0;
        b.setAttribute('aria-label', 'Adicionar ' + piece(i) + '. Disponíveis ' + remaining);
        b.lastElementChild.textContent = '× ' + remaining;
      });
      const list = pieces(paid);
      refund.hidden = !list.length;
      refund.disabled = !list.length;
      tray.innerHTML = list.length ? list.map((i,j) =>
        `<button type="button" data-return="${i}" aria-label="Devolver ${piece(i)}. Peça ${j+1}">${token(i)}</button>`).join('')
        : '<span>Toque nas peças acima.</span>';
      tray.querySelectorAll('button').forEach((b, j) => b.onclick = () => {
        const i = Number(b.dataset.return);
        tillState.move(i, -1);
        paint();
        const returns = tray.querySelectorAll('button');
        (returns[j] || returns[j - 1] || tokens[i]).focus({preventScroll:true});
        say('Você devolveu uma peça. Confira o novo total.');
      });
    }
    tokens.forEach((b, i) => b.onclick = () => {
      tillState.move(i, 1);
      paint();
      if (b.disabled) (tokens.find(t => !t.disabled) || check).focus({ preventScroll: true });
      say('Para devolver uma peça, toque nela no pagamento.');
    });
    function hint() {
      const candidates = options.filter(op => op.join() !== previous?.join());
      const fits = candidates.find(op => op.every((n,i) => n >= tillState.paid[i]));
      const solution = fits || candidates[0];
      tip.hidden = false;
      tip.textContent = 'Uma possibilidade · ' + formula(solution);
      if (!fits) {
        const extra = solution.findIndex((n,i) => n < tillState.paid[i]);
        showHint(tray.querySelector(`[data-return="${extra}"]`));
        say('Você pode devolver a peça marcada.');
      } else {
        const next = solution.findIndex((n,i) => n > tillState.paid[i]);
        showHint(next === -1 ? check : tokens[next]);
        say(next === -1 ? 'Agora é só conferir.' : 'Experimente acrescentar ' + (next ? 'um ' : 'uma ') + piece(next) + '.');
      }
    }
    function anotherWay() {
      previous = tillState.paid;
      tillState = till(price, stock);
      check.disabled = false;
      board.querySelector('.ct-turn').disabled = false;
      paint();
      tip.hidden = false;
      tip.textContent = 'Primeiro jeito · ' + formula(previous);
      say('Agora tente outra combinação para o mesmo preço.');
      game.hint(hint);
      tokens[0].focus({ preventScroll: true });
    }
    check.onclick = () => {
      const diff = tillState.difference;
      if (diff) {
        const n = Math.abs(diff);
        say(`Você juntou ${tillState.sum}. É ${n} ${n === 1 ? 'unidade' : 'unidades'} a ${diff > 0 ? 'mais' : 'menos'}. ${diff > 0 ? 'Devolva uma peça.' : 'Tente juntar mais.'}`);
      } else if (tillState.paid.join() === previous?.join()) {
        say('Esse jeito funciona e já foi usado. Toque em Dica para experimentar outro.');
      } else {
        tip.hidden = false;
        tip.textContent = [previous, tillState.paid].filter(Boolean).map(formula).join('  /  ');
        game.done(previous ? 'Você pagou de dois jeitos diferentes!' : 'O pagamento ficou certinho!',
          ctx.level === 3 && !previous && options.length > 1 ? anotherWay : null);
      }
    };
    game.hint(hint);
    paint();
    say('Escolha as peças da gaveta. Para devolver, toque na peça que colocou.');
  });
}
