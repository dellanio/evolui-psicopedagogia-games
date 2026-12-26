// Illustrated cards use familiar everyday objects and actions. No medical or behavioural scoring.
const scenarios = [
  {
    title: 'Escovar os dentes',
    result: 'Dentes limpos!',
    resultIcon: '🪥',
    steps: [
      { id: 'pasta', label: 'Colocar pasta na escova', icon: '🪥', badge: '💧' },
      { id: 'escovar', label: 'Escovar os dentes', icon: '😁', badge: '🪥' },
      { id: 'enxaguar', label: 'Enxaguar a boca', icon: '🚰', badge: '💧' },
    ],
  },
  {
    title: 'Lavar as mãos',
    result: 'Mãos limpas!',
    resultIcon: '👐',
    steps: [
      { id: 'molhar', label: 'Molhar as mãos', icon: '👐', badge: '💧' },
      { id: 'sabao', label: 'Passar sabonete', icon: '🧼', badge: '👐' },
      { id: 'enxaguar-maos', label: 'Enxaguar as mãos', icon: '🚰', badge: '🫧' },
      { id: 'secar', label: 'Secar as mãos', icon: '🧻', badge: '👐' },
    ],
  },
  {
    title: 'Preparar a mochila',
    result: 'Mochila pronta!',
    resultIcon: '🎒',
    steps: [
      { id: 'abrir', label: 'Abrir a mochila', icon: '🎒', badge: '↕' },
      { id: 'livros', label: 'Guardar os livros', icon: '📚', badge: '🎒' },
      { id: 'estojo', label: 'Guardar o estojo', icon: '✏️', badge: '🎒' },
      { id: 'agua', label: 'Guardar a garrafinha', icon: '💧', badge: '🎒' },
      { id: 'fechar', label: 'Fechar a mochila', icon: '🎒', badge: '✓' },
    ],
  },
];

export function createRoutine(level = 1) {
  level = [1, 2, 3].includes(level) ? level : 1;
  const scenario = scenarios[level - 1];
  const steps = scenario.steps.map((s) => ({ ...s }));
  const cards = [...steps];
  cards.unshift(cards.pop());
  return {
    level,
    title: scenario.title,
    result: scenario.result,
    resultIcon: scenario.resultIcon,
    steps,
    cards,
    placements: {},
  };
}

export function placeStep(state, stepId, index) {
  const unchanged = (status) => ({ state, status });
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= state.steps.length ||
    !state.steps.some((s) => s.id === stepId)
  )
    return unchanged('invalid');
  if (state.placements[index] || Object.values(state.placements).includes(stepId))
    return unchanged('occupied');
  const backpackItem =
    state.level === 3 &&
    index > 0 &&
    index < state.steps.length - 1 &&
    ['livros', 'estojo', 'agua'].includes(stepId);
  if (!backpackItem && state.steps[index].id !== stepId) return unchanged('mismatch');
  const next = { ...state, placements: { ...state.placements, [index]: stepId } };
  return {
    state: next,
    status: Object.keys(next.placements).length === next.steps.length ? 'complete' : 'placed',
  };
}
const make = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
function button(cls, label, fn) {
  const b = make('button', cls);
  b.type = 'button';
  b.setAttribute('aria-label', label);
  b.addEventListener('click', fn);
  return b;
}
function illustration(step) {
  const frame = make('span', 'r-art');
  const icon = make('span', 'r-icon', step.icon);
  icon.setAttribute('aria-hidden', 'true');
  const badge = make('span', 'r-badge', step.badge);
  badge.setAttribute('aria-hidden', 'true');
  frame.append(icon, badge);
  return frame;
}

export function mount(root, ctx) {
  let state = createRoutine(ctx.level),
    selected = null,
    finished = false;
  const scene = make('section', 'game-rotina');
  scene.setAttribute('aria-label', 'Minha Rotina');
  const room = make('div', 'r-room r-room-' + state.level);
  const headline = make('h3', 'r-title', state.title);
  room.append(
    headline,
    make(
      'p',
      'r-instructions',
      'Escolha um cartão e toque no lugar em que ele acontece. Vamos montar a rotina!',
    ),
  );
  const deck = make('div', 'r-cards');
  const target = make('div', 'r-target');
  const progress = make('p', 'r-progress');
  progress.setAttribute('aria-live', 'polite');
  room.append(deck);
  scene.append(room, make('h4', 'r-subtitle', 'Organize os passos'), target, progress);
  root.replaceChildren(scene);
  function focusNext() {
    const next = deck.querySelector('button:not(:disabled)');
    if (next) next.focus({ preventScroll: true });
  }
  function resultPanel() {
    const result = make('div', 'r-result');
    const symbol = make('span', 'r-result-icon', state.resultIcon);
    symbol.setAttribute('aria-hidden', 'true');
    const text = make('strong', 'r-result-text', state.result);
    result.append(symbol, text);
    const list = make('ol', 'r-summary');
    for (const id of Object.values(state.placements))
      list.append(make('li', '', state.steps.find((step) => step.id === id).label));
    result.append(list);
    scene.append(result);
    if (ctx.settings?.motion) result.classList.add('r-result-reveal');
  }
  function render() {
    deck.replaceChildren();
    for (const step of state.cards) {
      const used = Object.values(state.placements).includes(step.id);
      const b = button('r-card' + (selected === step.id ? ' r-selected' : ''), step.label, () => {
        selected = step.id;
        for (const card of deck.querySelectorAll('button')) {
          const isSelected = card.dataset.step === selected;
          card.classList.toggle('r-selected', isSelected);
          card.setAttribute('aria-pressed', String(isSelected));
        }
        ctx.feedback('Agora escolha o número desse passo.');
      });
      b.dataset.step = step.id;
      b.setAttribute('aria-pressed', String(selected === step.id));
      b.disabled = used || finished;
      b.append(illustration(step), make('span', 'r-label', step.label));
      if (used) b.classList.add('r-used');
      deck.append(b);
    }
    target.replaceChildren();
    for (const [index] of state.steps.entries()) {
      const placed = state.steps.find((s) => s.id === state.placements[index]);
      const b = button(
        'r-slot',
        placed ? 'Passo ' + (index + 1) + ': ' + placed.label : 'Posicionar no passo ' + (index + 1),
        () => {
          if (finished) return;
          if (!selected) return ctx.feedback('Escolha um cartão primeiro.');
          const result = placeStep(state, selected, index);
          if (result.status === 'mismatch')
            return ctx.feedback('Vamos tentar outra posição. O que fazemos antes ou depois?');
          if (result.status !== 'placed' && result.status !== 'complete') return;
          state = result.state;
          selected = null;
          finished = result.status === 'complete';
          render();
          if (finished) {
            resultPanel();
            ctx.complete('Você organizou a rotina! ' + state.result);
          } else {
            ctx.feedback('Passo organizado!');
            focusNext();
          }
        },
      );
      b.disabled = !!placed || finished;
      b.append(make('span', 'r-number', String(index + 1)));
      if (placed) b.append(illustration(placed), make('span', 'r-slot-label', placed.label));
      else b.append(make('span', 'r-placeholder', 'Coloque aqui'));
      target.append(b);
    }
    progress.textContent =
      Object.keys(state.placements).length + ' de ' + state.steps.length + ' passos organizados';
  }
  render();
  return () => scene.remove();
}
