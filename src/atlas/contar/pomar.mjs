import { orchard, orchards, paths, bridge } from './rules.mjs';
import { range, rounds, rowOfDots, svg, showHint } from './play.mjs';
import { hills } from './birds.mjs';
import { capi, mailDefs } from './capi.mjs';

const fruit = `<path d="M0-12q-2-9 4-15" fill="none" stroke="#75452b" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M0-16q-18 2-16-13Q-3-30 0-16Z" fill="#c4dc77" stroke="#396049" stroke-width="1.6"/>
  <path d="M0-14C-27-30-27 8-12 18Q-7 21 0 18Q11 23 17 11C29-16 12-22 0-14Z" fill="#e65e45" stroke="#8c3d30" stroke-width="2"/>
  <path d="M-12 15Q12 15 17-11Q25-2 13 15Q10 20-1 17Q-9 21-12 15Z" fill="#b93e32"/>
  <path d="M-14-4Q-13-11-7-10" fill="none" stroke="#ffbaa2" stroke-width="4" stroke-linecap="round"/>`;
const fruitSpots = [[0,40],[-53,60],[53,63],[-92,111],[3,104],[94,115],[-49,146],[47,158],[2,196]];
function appleTree(count, ghosts, matched, right, numeric) {
  const apples = range(Math.max(count, ghosts)).map(i => {
    const [x,y] = fruitSpots[i];
    const label = matched !== null && i < matched;
    const unpaired = matched !== null && !label;
    const art = i >= count
      ? '<circle r="22" fill="#e7eed5" stroke="#315443" stroke-width="3.5" stroke-dasharray="6 4"/>'
      : `${unpaired ? '<circle r="26" fill="#ffe085" stroke="#fff" stroke-width="4" stroke-dasharray="8 4"/>' : ''}
        <g transform="scale(${right && i % 2 === 0 ? 0.93 : 1.03})">${fruit}</g>
        ${label ? `<circle r="15" fill="#fffbea"/><text y="8" text-anchor="middle" fill="#173f40" font-size="23" font-weight="900">${i+1}</text>` : ''}`;
    return `<g transform="translate(${144 + (right ? -x : x)} ${y})">${art}</g>`;
  });
  return svg(`
    <ellipse cx="144" cy="273" rx="92" ry="11" fill="#355c3950"/>
    <path d="M101 271Q141 236 113 170L175 171Q150 226 184 271Q137 284 101 271Z" fill="#b87c46" stroke="#794c32" stroke-width="4"/>
    <path d="M145 259Q136 233 145 202M125 264L131 248" stroke="#eab673" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M84 209Q39 216 44 172C-6 159 9 71 49 68Q52 16 104 20Q141-16 177 16Q232 6 239 65C295 78 283 159 252 170Q246 220 193 213Q143 261 84 209Z" fill="${right ? '#5a995e' : '#498866'}" stroke="#32664c" stroke-width="6"/>
    <path d="M88 199Q46 207 54 165C4 146 24 79 59 78Q64 25 106 30Q141 4 177 27Q222 19 229 75C277 84 271 149 242 157Q235 213 190 202Q139 244 88 199Z" fill="none" stroke="#d5e5ac" stroke-linecap="round" stroke-dasharray="5 6" stroke-width="2.5"/>
    <g fill="#9ac575"><path d="M72 98Q74 77 95 84Q85 97 72 98ZM108 117Q93 113 94 101Q109 100 108 117ZM164 67Q184 70 174 87ZM169 185Q185 172 198 184Q181 195 169 185Z"/></g>
    ${numeric ? `<circle cx="144" cy="115" r="70" fill="#fff6d9" stroke="#e6be73" stroke-width="6"/><text x="144" y="153" text-anchor="middle" font-size="108" font-weight="900" fill="#244e45">${count}</text>` : apples.join('')}`,
    '0 0 288 290', 'ct-tree');
}

export function pomares(root, ctx) {
  rounds(root, ctx, orchards[ctx.level - 1], ([target, start], game) => {
    const { title, board, say } = game;
    const cap = ctx.level * 3;
    const tree = orchard(target, start, cap);
    title.textContent = 'Deixe as duas árvores com a mesma quantidade.';
    board.innerHTML = `<div class="ct-land ct-orchard"><div class="ct-sun"></div>${hills}
       <div class="ct-pair" role="img"></div>
       <div class="ct-captions"><span>Modelo</span><span>Sua árvore</span></div>
      </div>
      <div class="ct-center">
        <button type="button" class="ct-btn" aria-label="Devolver uma maçã à cesta">− Devolver</button>
        <span class="ct-basket">${svg(`<path d="M11 42C11-2 53-2 53 42" stroke="#98643a" stroke-width="5" fill="none"/>
          <g transform="translate(21 29) scale(.52)">${fruit}</g><g transform="translate(42 28) scale(.56)">${fruit}</g>
          <path d="M3 32h58l-8 25H11Z" fill="#daa056" stroke="#92582d" stroke-width="3" stroke-linejoin="round"/>
          <path d="M9 40h46M11 49h42M19 33l4 22M45 33l-4 22" fill="none" stroke="#af6f38" stroke-width="3"/>`)}</span>
        <button type="button" class="ct-btn" aria-label="Acrescentar uma maçã à árvore">+ Colocar</button>
      </div>
      <div class="ct-center"><button type="button" class="ct-btn ct-primary">Conferir</button></div>`;
    const pair = board.querySelector('.ct-pair');
    const [remove, add, check] = board.querySelectorAll('button');
    function render(compared = false) {
      const marks = compared ? Math.min(target, tree.count) : null;
      pair.innerHTML = appleTree(target, 0, marks, false, ctx.level === 3 && !compared)
        + appleTree(tree.count, ctx.level === 1 ? target : 0, marks, true, false);
      pair.setAttribute('aria-label', `Modelo com ${target}. Sua árvore tem ${tree.count}.`);
      remove.disabled = tree.count === 0;
      add.disabled = tree.count === cap;
      remove.classList.remove('ct-highlight');
      add.classList.remove('ct-highlight');
    }
    const update = step => {
      tree.change(step);
      render();
      say(`Sua árvore tem ${tree.count} ${tree.count === 1 ? 'maçã' : 'maçãs'}. Quando quiser, toque em Conferir.`);
    };
    remove.onclick = () => update(-1);
    add.onclick = () => update(1);
    check.onclick = () => {
      render(true);
      if (tree.difference === 0) game.done(`Todas as maçãs encontraram um par! Cada árvore tem ${target}.`);
      else say(tree.difference > 0 ? 'Sobraram maçãs à direita. Devolva as que estão com o anel amarelo.' :
        'As maçãs com anel amarelo estão sem par. Coloque mais na árvore da direita.');
    };
    game.hint(() => {
      render(true);
      showHint(tree.difference === 0 ? check : tree.difference > 0 ? remove : add);
      say(tree.difference === 0 ? 'Toda maçã tem um par. Toque em Conferir.' :
        `${tree.difference > 0 ? 'Devolva' : 'Coloque'} ${Math.abs(tree.difference)} ${Math.abs(tree.difference) === 1 ? 'maçã' : 'maçãs'}.`);
    });
    render();
    say('Coloque ou devolva maçãs na árvore da direita. Depois, confira os pares.');
  });
}

const river = `<svg class="ct-landscape" aria-hidden="true" viewBox="0 0 760 280" preserveAspectRatio="none">
  <path fill="#7eb68c" d="M0 0Q90 30 130 20Q180 0 250 26Q300 44 380 25Q410 8 500 35Q588 4 670 20Q703 4 760 0V72H0Z"/>
  <path fill="#508966" d="M0 10Q30 5 45 50Q78 19 104 58Q141 23 167 51L217 76H0ZM760 5Q700 4 696 48Q654 2 604 54L524 74H760Z"/>
  <path fill="#62acb2" d="M0 70Q147 44 327 66T760 61V280H0Z"/>
  <path fill="#86c8c9" d="M0 104Q120 126 305 93T760 100V257Q639 212 494 257T0 227Z"/>
  <g stroke="#d7f4df" stroke-width="6" stroke-linecap="round" fill="none" opacity=".78">
    <path d="M66 116h105M158 95h67M243 117h52M577 90h88M280 219h57M450 230h92M123 244h81M626 213h25"/>
  </g>
  <g fill="#4a9673"><ellipse cx="578" cy="241" rx="42" ry="15"/><ellipse cx="169" cy="86" rx="32" ry="10"/></g>
  <path d="M552 234q-7-27 22-10q7-39 17-3q32-14 16 9q-30 23-55 4Z" fill="#fff3dd"/>
  <ellipse cx="580" cy="230" rx="12" ry="5" fill="#f6bd54"/>
  <path fill="#80a668" d="M0 55Q105 97 81 213Q130 230 131 280H0ZM760 29Q677 60 676 152Q704 215 643 280H760Z"/>
  <path d="M13 100Q79 134 29 214M752 77Q721 99 742 210" stroke-width="46" fill="none" stroke="#a7c778" stroke-linecap="round"/>
</svg>`;

export function ponte(root, ctx) {
  rounds(root, ctx, paths[ctx.level - 1], ([start, length, gaps], game) => {
    const { board, title, say } = game;
    const puzzle = bridge(start, length, gaps);
    let picked, dots = false;
    title.textContent = ctx.level === 1 ? `Qual tábua vem depois de ${start + length - 2}?` : 'Complete o caminho da Capi.';
    board.innerHTML = `${mailDefs}
      <div class="ct-land ct-river">${river}
        <div class="ct-crossing" style="--boards:${length}">${capi}
          ${puzzle.boards.map((value, i) => value ? `<span class="ct-wood">${value}</span>` :
            `<button type="button" class="ct-wood ct-gap" data-gap="${i}" aria-label="Vão na posição ${i+1}">?</button>`).join('')}
        </div>
      </div>
      <div class="ct-center ct-pieces">${puzzle.choices.map(n => `<button type="button" class="ct-wood" aria-label="Tábua ${n}" aria-pressed="false">${n}</button>`).join('')}</div>
      <div class="ct-center"><button type="button" class="ct-btn ct-flip" aria-pressed="false">Ver os pontos</button></div>
      <div class="ct-tip" hidden></div>`;
    const pieces = [...board.querySelectorAll('.ct-pieces button')];
    const slots = [...board.querySelectorAll('.ct-gap')];
    const crossing = board.querySelector('.ct-crossing');
    const flip = board.querySelector('.ct-flip');
    const tip = board.querySelector('.ct-tip');
    const select = value => {
      picked = value;
      pieces.forEach((b, i) => b.setAttribute('aria-pressed', String(picked === puzzle.choices[i])));
    };
    const walk = () => {
      crossing.style.setProperty('--at', (puzzle.crossed - 0.5) / length * 100 + '%');
      crossing.setAttribute('aria-label', `Capi chegou ao número ${start + puzzle.crossed - 1}.`);
    };
    walk();
    pieces.forEach((b,i) => b.onclick = () => {
      select(puzzle.choices[i]);
      say(`Tábua ${picked}. Toque no vão onde ela deve ficar.`);
    });
    flip.onclick = () => {
      dots = !dots;
      flip.textContent = dots ? 'Ver os números' : 'Ver os pontos';
      flip.setAttribute('aria-pressed', String(dots));
      pieces.forEach((b,i) => {
        const n = puzzle.choices[i];
        b.innerHTML = dots ? rowOfDots(n) : String(n);
      });
    };
    slots.forEach(b => b.onclick = () => {
      const i = Number(b.dataset.gap);
      if (picked == null) return say('Escolha uma tábua abaixo da ponte e depois toque em um vão.');
      if (!puzzle.fit(i, picked)) return say(`Aqui vem o número logo depois de ${start + i - 1}. Troque de tábua ou experimente outro vão.`);
      b.textContent = picked;
      b.setAttribute('aria-label', 'Tábua ' + picked);
      b.classList.remove('ct-gap', 'ct-highlight');
      b.disabled = true;
      pieces[puzzle.choices.indexOf(picked)].disabled = true;
      select(null);
      walk();
      if (puzzle.crossed === length) {
        crossing.classList.add('ct-read');
        game.done('O caminho está inteiro. A Capi atravessou!');
      } else {
        say(puzzle.crossed < i ? 'Essa tábua encaixou! A Capi espera no primeiro vão.' : 'A Capi avançou. Falta uma tábua!');
        pieces.find(p => !p.disabled).focus({preventScroll: true});
      }
    });
    game.hint(() => {
      tip.hidden = false;
      tip.textContent = 'Sequência completa · ' + range(length).map(i => i + start).join('  ·  ');
      showHint(slots.find(b => !b.disabled));
      say('Compare os números com a sequência. A Capi só pode passar pelo trecho completo.');
    });
    say('Escolha uma tábua e depois toque no vão da ponte.');
  });
}
