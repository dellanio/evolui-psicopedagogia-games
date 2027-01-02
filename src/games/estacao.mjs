const SHAPES = Object.freeze({ circle: 'círculo', triangle: 'triângulo', square: 'quadrado' });
const COLORS = Object.freeze({ blue: 'azul', orange: 'laranja', green: 'verde', purple: 'roxo' });

const patterns = [
  [['circle','blue'], ['triangle','orange'], ['square','green']],
  [['circle','blue'], ['circle','orange'], ['triangle','green'], ['square','purple']],
  [['circle','blue'], ['triangle','orange'], ['circle','blue'], ['triangle','orange'], ['circle','blue'], ['triangle','orange']]
];

export function createStation(level = 1) {
  level = [1,2,3].includes(level) ? level : 1;
  const sequence = patterns[level - 1];
  const slots = sequence.map(([shape, color], i) => ({id: 'slot-'+i, shape, color}));
  const pieces = sequence.map(([shape, color], i) => ({id: 'piece-'+i, shape, color}));
  // Start with the cargo deliberately in a different order than the slots.
  pieces.unshift(pieces.pop());
  return {level, slots, pieces, placements:{}};
}

// Level three starts with a visible prefix, to infer the alternating pattern.
export function withPrefix(state) {
  if (state.level !== 3) return state;
  return {...state, placements: {'slot-0':'piece-0', 'slot-1':'piece-1', 'slot-2':'piece-2'}};
}

export function placePiece(state, pieceId, slotId) {
  const piece = state.pieces.find(p => p.id === pieceId);
  const slot = state.slots.find(s => s.id === slotId);
  const unchanged = status => ({state, status});
  if (!piece || !slot) return unchanged('invalid');
  if (state.placements[slotId] || Object.values(state.placements).includes(pieceId)) return unchanged('occupied');
  if (piece.shape !== slot.shape || (state.level > 1 && piece.color !== slot.color)) return unchanged('mismatch');
  const next = {...state, placements: {...state.placements, [slotId]: pieceId}};
  return {state: next, status: Object.keys(next.placements).length === state.slots.length ? 'complete' : 'placed'};
}

const make = (tag, className, text) => {
  const elem = document.createElement(tag);
  if (className) elem.className = className;
  if (text !== undefined) elem.textContent = text;
  return elem;
};
function button(className, label, onClick) {
  const elem = make('button', className);
  elem.type = 'button';
  elem.setAttribute('aria-label', label);
  elem.addEventListener('click', onClick);
  return elem;
}
function description(shape, color) { return SHAPES[shape] + ' ' + COLORS[color]; }
function shapeIcon(shape, color, socket = false) {
  const elem = make('span', 'e-shape e-'+shape+' e-'+color+(socket ? ' e-socket' : ''));
  elem.setAttribute('aria-hidden','true');
  return elem;
}

export function mount(root, ctx) {
  let state = createStation(ctx.level);
  // A game opened by a parent page must offer the same pieces here and in the 3D scene.
  if (ctx.registro) state = withPrefix(state);
  const partida = ctx.registro?.(state);
  let selected = null;
  let finished = false;
  const scene = make('section','game-estacao');
  scene.setAttribute('aria-label','Estação das Formas');
  root.replaceChildren(scene);

  const title = make('p','e-instructions',state.level === 1 ?
    'Escolha uma peça e toque no encaixe da mesma forma.' :
    state.level === 2 ? 'Observe a forma e a cor de cada encaixe.' :
      'Complete o vagão seguindo a sequência de formas e cores.');
  scene.append(title);
  const landscape = make('div','e-landscape');
  const sun = make('div','e-sun'); sun.setAttribute('aria-hidden','true');
  const cloud = make('div','e-cloud'); cloud.setAttribute('aria-hidden','true');
  const train = make('div','e-train');
  const loco = make('div','e-loco');
  loco.setAttribute('aria-hidden','true');
  loco.append(make('i','e-chimney'),make('i','e-cab'),make('i','e-boiler'),make('i','e-wheel e-wheel-a'),make('i','e-wheel e-wheel-b'));
  const wagon = make('div','e-wagon');
  wagon.append(make('i','e-wagon-roof'),make('i','e-wheel e-wheel-a'),make('i','e-wheel e-wheel-b'));
  const slotsArea = make('div','e-slots');
  wagon.append(slotsArea);
  train.append(loco,wagon);
  const tracks = make('div','e-tracks'); tracks.setAttribute('aria-hidden','true');
  landscape.append(sun,cloud,train,tracks);
  scene.append(landscape);
  const cargoHeading = make('p','e-subhead','Peças para carregar');
  const cargo = make('div','e-cargo');
  scene.append(cargoHeading,cargo);
  const progress = make('p','e-progress'); progress.setAttribute('aria-live','polite');
  scene.append(progress);

  function focusNext() {
    const next = cargo.querySelector('button:not(:disabled)');
    if (next) next.focus({preventScroll:true});
  }
  function render() {
    slotsArea.replaceChildren();
    for (const slot of state.slots) {
      const placed = state.pieces.find(p => p.id === state.placements[slot.id]);
      const label = state.level === 1 ? SHAPES[slot.shape] : description(slot.shape, slot.color);
      const b = button('e-slot', (placed ? 'Encaixe preenchido: ' : 'Encaixe: ')+label, () => {
        if (finished) return;
        partida?.toque({...state, choice: selected}, 'slot:'+slot.id);
        partida?.livre();
        if (!selected) return ctx.feedback('Escolha uma peça primeiro.');
        const result = placePiece(state, selected, slot.id);
        if (result.status === 'mismatch') return ctx.feedback('Vamos tentar outro encaixe. Observe '+(state.level === 1 ? 'a forma.' : 'a forma e a cor.'));
        if (result.status !== 'placed' && result.status !== 'complete') return;
        state = result.state;
        selected = null;
        finished = result.status === 'complete';
        render();
        if (finished) {
          train.classList.add('e-full');
          if (ctx.settings?.motion) train.classList.add('e-roll');
          ctx.complete('Vagão carregado! O trem está pronto para a próxima viagem.');
        } else {
          ctx.feedback('Peça encaixada!');
          focusNext();
        }
      });
      b.dataset.slot = slot.id;
      b.disabled = !!placed || finished;
      b.append(placed ? shapeIcon(placed.shape,placed.color) : shapeIcon(slot.shape,state.level > 1 ? slot.color : 'neutral',true));
      b.append(make('span','e-slot-label',label));
      slotsArea.append(b);
    }
    cargo.replaceChildren();
    for (const piece of state.pieces) {
      const used = Object.values(state.placements).includes(piece.id);
      const b = button('e-piece'+(selected === piece.id ? ' e-selected' : ''),description(piece.shape,piece.color), () => {
        selected = piece.id;
        for (const el of cargo.querySelectorAll('button')) {
          const isSelected = el.dataset.piece === selected;
          el.classList.toggle('e-selected',isSelected);
          el.setAttribute('aria-pressed',String(isSelected));
        }
        ctx.feedback('Agora escolha o encaixe.');
      });
      b.dataset.piece = piece.id;
      b.disabled = used || finished;
      b.setAttribute('aria-pressed',String(selected === piece.id));
      b.append(shapeIcon(piece.shape,piece.color),make('span','e-piece-label',used ? 'Carregada' : description(piece.shape,piece.color)));
      if (used) b.classList.add('e-used');
      cargo.append(b);
    }
    progress.textContent = Object.keys(state.placements).length+' de '+state.slots.length+' peças carregadas';
  }
  render();
  partida?.pronto();
  partida?.livre();
  return () => scene.remove();
}
