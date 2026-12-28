import { flocks, nest, locations, intentions, things, letter } from './rules.mjs';
import { rounds, svg, icon, range, showHint } from './play.mjs';
import { hills, branch, birdArt, colors } from './birds.mjs';
import { gardenDefs, bench, yard } from './garden.mjs';
import { mailDefs, sky, capi } from './capi.mjs';

export function ninhos(root, ctx) {
  rounds(root, ctx, flocks[ctx.level - 1], (rows, game) => {
    const { board, title, say } = game;
    const flock = nest(rows);
    title.textContent = 'Quantos passarinhos há?';
    let first = 0;
    const perch = size => {
      const birds = range(size).map(i => {
        const id = first + i;
        return `<button type="button" class="ct-bird" aria-label="Contar passarinho ${colors[id][0]}">
          ${birdArt(id)}<span class="ct-mark" aria-hidden="true" hidden></span></button>`;
      });
      first += size;
      return `<div class="ct-perch">${branch}${birds.join('')}</div>`;
    };
    board.innerHTML = `<div class="ct-grove" data-rows="${rows.length}" role="group" aria-label="Passarinhos nos ninhos">
        <span class="ct-sun"></span>${hills}${rows.map(perch).join('')}
      </div>
      <div class="ct-center" role="group" aria-label="Escolha o total">
        ${flock.options.map(n => `<button type="button" class="ct-btn ct-answer" aria-label="${n} ${n === 1 ? 'passarinho' : 'passarinhos'}">${n}</button>`).join('')}
      </div>`;
    const birds = [...board.querySelectorAll('.ct-bird')];
    function mark(id) {
      const b = birds[id];
      const order = flock.mark(id);
      b.classList.remove('ct-highlight');
      b.setAttribute('aria-label', `Passarinho ${colors[id][0]} contado, número ${order}`);
      b.setAttribute('aria-disabled', 'true');
      const tag = b.querySelector('.ct-mark');
      tag.textContent = order;
      tag.hidden = false;
    }
    const total = flock.total === 1 ? '1 passarinho' : flock.total + ' passarinhos';
    say('Toque nas aves para contar ou escolha o total.');
    birds.forEach((b, i) => b.onclick = () => {
      if (flock.order.has(i)) return;
      mark(i);
      const n = flock.order.size;
      say(n === flock.total ? `Você contou ${total}. Escolha o número.` : `Você já contou ${n}. Continue contando.`);
    });
    board.querySelectorAll('.ct-answer').forEach(b => b.onclick = () => {
      if (!flock.check(Number(b.textContent))) {
        say(flock.order.size === flock.total
          ? 'O último número que você marcou é o total. Vamos conferir?'
          : 'Tente outra vez. Toque em cada passarinho que ainda está sem número.');
        return;
      }
      birds.forEach((_, i) => mark(i));
      b.classList.add('ct-correct');
      game.done(`Você encontrou ${total}!`);
    });
    game.hint(() => {
      const i = birds.findIndex((b, index) => !flock.order.has(index));
      if (i < 0) return say(`Você contou ${total}. Encontre o número ${flock.total}.`);
      showHint(birds[i]);
      say(`Toque no passarinho ${colors[i][0]} com o contorno tracejado.`);
    });
  });
}

const table = `
<ellipse cx="190" cy="334" rx="166" ry="17" fill="#567743" opacity=".28"/>
<g fill="#549893" stroke="#326b67" stroke-width="3">
 <rect x="61" y="197" width="32" height="140" rx="9"/><rect x="280" y="197" width="32" height="140" rx="9"/>
 <rect x="41" y="187" width="289" height="41" rx="10"/>
</g>
<rect width="337" height="37" rx="14" x="18" y="167" fill="url(#ct-board)" stroke="#a86638" stroke-width="3"/>
<path d="M32 176h307" fill="none" stroke="#ffedbc" stroke-width="7" stroke-linecap="round"/>
<path d="M40 216h296" stroke="#367771" stroke-width="4"/>
${[413, 650].map(x => `<g transform="translate(${x} 245)">
 <ellipse cy="85" rx="49" ry="11" fill="#71733e" opacity=".35"/>
 <ellipse cy="-59" rx="27" ry="39" fill="none" stroke="#855036" stroke-width="8"/>
 <rect x="-36" y="-44" width="72" height="114" rx="11" fill="#ffdb73" stroke="#914335" stroke-width="7"/>
 <path d="M-48-35L-22-67H22L48-35ZM-44 64H44V82H-44Z" stroke="#853c30" stroke-width="5" stroke-linejoin="round" fill="#d67054"/>
 <path d="M-20-19V39M20-19V39" stroke="#ffa049" stroke-width="4"/>
 <circle r="16" cy="14" fill="#fff6bf"/>
</g>`).join('')}`;

function positionModel(i) {
  const pair = '<g fill="#bd6d53"><path d="M5 23h25l-4 28H9Z M86 23h25l-4 28H90Z"/></g>';
  const wood = '<path fill="#bb7744" d="M18 26h80v6H18z M23 30h6v24h-6zM87 30h6v24h-6z"/>';
  return svg((i === 2 ? pair : wood) + `<use href="#ct-tatu" x="39" y="${i === 0 ? 0 : 29}" width="38" height="26"/>`, '0 0 116 56', 'ct-example');
}

export function tatu(root, ctx) {
  const garden = locations[ctx.level - 1];
  const furniture = garden.flipped ? `<g transform="translate(720) scale(-1 1)">${bench}</g>`
    : ctx.level === 3 ? table : bench;
  rounds(root, ctx, garden.order, (target, game) => {
    const { board, title, say } = game;
    const requested = garden.targets[target];
    title.innerHTML = `Ponha o tatu <strong>${requested.name}</strong>.`;
    const place = p => `left:${p.x}%;top:${p.y}%`;
    board.innerHTML = `${gardenDefs}
      <div class="ct-tatu-scene" role="group" aria-label="Escolha a posição do tatu">
        ${yard.replace('<!--furniture-->', furniture)}
        ${garden.targets.map(p => `<button type="button" class="ct-spot" aria-label="${p.name}" style="${place(p)}">
         <span>${svg('<path d="M16 4v24M4 16h24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="5.5"/>', '0 0 32 32')}</span></button>`).join('')}
        <div class="ct-pet" style="${place(requested)}" hidden>${svg('<use href="#ct-tatu" width="196" height="132"/>', '0 0 196 132')}</div>
      </div>
      <div class="ct-center ct-model">${garden.model ? 'Modelo ' + positionModel(target) :
        svg('<use href="#ct-tatu" width="196" height="132"/>', '0 0 196 132', 'ct-example') + 'Onde devo ficar?'}</div>`;
    const spots = board.querySelectorAll('.ct-spot');
    say('Toque em um dos três círculos do jardim.');
    spots.forEach((b, i) => b.onclick = () => {
      if (i !== target) return say(`Esse lugar fica ${garden.targets[i].name}. Tente outro círculo.`);
      board.querySelector('.ct-pet').hidden = false;
      board.querySelector('.ct-model').hidden = true;
      game.done(`O tatu está ${requested.name}!`);
    });
    game.hint(() => { showHint(spots[target]); say(requested.clue); });
  });
}

const replies = {
  want: { ball: 'Aqui está a bola!', book: 'Aqui está o livro!', kite: 'Aqui está a pipa!' },
  help: { ball: 'Vamos rolar a bola juntos?', book: 'Posso virar as páginas com você.', kite: 'Posso segurar a linha da pipa.' },
};
const intentPictures = { want: 'heart', stop: 'hand', help: 'help' };
export function correio(root, ctx) {
  const mail = letter();
  const single = ctx.level === 1;
  const choice = (key, id, image, label) => `
    <button type="button" class="ct-choice" data-key="${key}" data-value="${id}" aria-pressed="false">${icon(image)}<span>${label}</span></button>`;
  const presets = ['ball', 'book', ''].map(id =>
    choice('preset', id, id || 'hand', id ? 'Quero ' + things[id] : 'Não quero'));
  const intents = Object.keys(intentions).slice(0, ctx.level).map(id =>
    choice('intent', id, intentPictures[id], intentions[id]));
  const items = Object.entries(things).map(([id, item]) =>
    choice('item', id, id, item[2].toUpperCase() + item.slice(3)));
  root.innerHTML = `<section class="ct ct-correio">
    ${mailDefs}
    <h3>${single ? 'Escolha um bilhete para a Capi.' : 'Monte um bilhete para a Capi.'}</h3>
    <div class="ct-post">${sky}${capi}<div class="ct-bubble" role="status"></div></div>
    <div class="ct-group" role="group" aria-label="${single ? 'Bilhetes prontos' : 'Como começa o bilhete?'}">${(single ? presets : intents).join('')}</div>
    ${single ? '' : `<div class="ct-group" role="group" aria-label="Escolha o objeto">${items.join('')}</div>`}
    <div class="ct-note" aria-live="polite">${icon('mail')}<span></span></div>
    <div class="ct-center">
      <button class="ct-btn ct-undo" type="button">Desfazer</button>
      <button class="ct-btn ct-primary" type="button">Mostrar</button>
      <button class="ct-btn ct-edit" type="button">Editar</button>
    </div></section>`;
  if (typeof ctx.data?.story === 'string' && ctx.data.story.trim()) {
    root.querySelector('h3').textContent = 'Depois de “' + ctx.data.story + '”, que recado você quer mostrar à Capi?';
  }
  const find = selector => root.querySelector('.ct-' + selector);
  const buttons = [...root.querySelectorAll('.ct-choice')];
  function draw() {
    const { intent, item } = mail.state;
    for (const b of buttons) {
      const { key, value } = b.dataset;
      const selected = single ? intent && (value ? value === item : intent === 'stop') : mail.state[key] === value;
      b.setAttribute('aria-pressed', String(!!selected));
    }
    find('undo').disabled = !mail.canUndo;
    find('primary').disabled = !mail.ready;
    find('edit').disabled = !intent && !item;
    find('post').classList.toggle('ct-read', mail.shown);
    find('post').classList.toggle('ct-give', mail.shown && intent !== 'stop');
    if (item) find('gift').setAttribute('href', '#ct-' + item);
    find('note span').textContent = mail.message;
    find('note').classList.toggle('ct-shown', mail.shown);
    let reply = single ? 'Oi! Escolha um bilhete.' : 'Oi! O que você quer me contar?';
    if (mail.shown) {
      reply = intent === 'stop' ? (item ? `Tudo bem. Vou guardar ${things[item]}.` : 'Tudo bem. Eu respeito sua escolha.') : replies[intent][item];
    } else if (mail.ready) reply = 'Toque em Mostrar para eu ler.';
    else if (intent) reply = 'Escolha uma figura para completar.';
    else if (item) reply = 'Como começa o seu bilhete?';
    find('bubble').textContent = reply;
  }
  buttons.forEach(b => b.onclick = () => {
    mail.pick(b.dataset.key, b.dataset.value || null);
    draw();
  });
  find('primary').onclick = () => { mail.show(); draw(); };
  find('undo').onclick = () => { mail.undo(); draw(); if (!mail.canUndo) buttons[0].focus(); };
  find('edit').onclick = () => { mail.shown = false; draw(); buttons[0].focus(); };
  ctx.hint(() => ctx.feedback(mail.ready ? 'Toque em Mostrar ou escolha outra figura.' :
    single ? 'Escolha um bilhete. Depois toque em Mostrar.' : 'Você pode mostrar “Não quero” mesmo sem escolher um objeto.'));
  ctx.feedback('Você pode trocar de ideia a qualquer momento.');
  draw();
}
