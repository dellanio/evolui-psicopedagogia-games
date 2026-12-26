const symbols = {
  back: 'M26 8H15L5 17l10 9V15h6q8 0 8 10Q34 8 26 8',
  pause: 'M9 6h4v20H9z M20 6h4v20h-4z',
  again: 'M6 14a11 11 0 1 1 2 9 M5 6v9h9',
  help: 'M10 15V6a2.5 2.5 0 0 1 5 0v9-4a2.4 2.4 0 0 1 5 0v4-2a2.4 2.4 0 0 1 5 0v3a2.5 2.5 0 0 1 5 0c0 8-2 14-10 14h-4q-4 0-7-4l-6-8q0-5 4-3l3 3z',
  resume: 'M9 5v22l17-11Z',
  house: 'M3 15L16 4l13 11M7 13v15h18V13M14 27v-8h5v8',
  list: 'M5 5h8v8H5z M19 5h8v8h-8z M5 19h8v8H5z M19 19h8v8h-8z',
};
export function symbol(id) {
  return (
    '<svg viewBox="0 0 32 32" aria-hidden="true" fill="' +
    (['back', 'pause', 'resume'].includes(id) ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="' +
    (id === 'help' ? 2.1 : 2.65) +
    '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    symbols[id] +
    '"/></svg>'
  );
}
export function controls(container, action) {
  const layer = document.createElement('section');
  layer.className = 'toy-controls';
  layer.innerHTML =
    '<div class="toy-tools"></div><div class="touch-spots"></div><span class="accessible-only" role="status" aria-live="polite"></span>';
  const tray = layer.firstElementChild,
    buttons = layer.children[1],
    status = layer.lastElementChild;
  const tools = {
    back: 'Voltar à sala',
    again: 'Recomeçar',
    level: 'Escolher nível',
    help: 'Mostrar como',
    pause: 'Pausar',
  };
  for (const [id, label] of Object.entries(tools)) {
    const btn = document.createElement('button');
    btn.className = 'wood-key';
    btn.dataset.tool = id;
    btn.setAttribute('aria-label', label);
    if (id !== 'level') btn.innerHTML = symbol(id);
    btn.onclick = () => action(id);
    tray.append(btn);
  }
  container.append(layer);
  const level = tray.querySelector('[data-tool=level]');
  function draw(s, spots, message) {
    layer.dataset.station = s.id;
    layer.dataset.complete = String(s.done);
    level.innerHTML = [1, 2, 3].map((n) => '<i class="' + (n <= s.level ? 'on' : '') + '"></i>').join('');
    level.setAttribute('aria-label', 'Nível ' + s.level + ' de 3. Mudar para ' + ((s.level % 3) + 1));
    const focus = document.activeElement?.dataset.key;
    const visibleFocus = focus && document.activeElement.matches(':focus-visible');
    buttons.replaceChildren();
    for (const t of spots) {
      const b = document.createElement('button');
      b.className = 'touch-zone';
      b.dataset.key = t.key;
      b.setAttribute('aria-label', t.label);
      if (t.selected != null) b.setAttribute('aria-pressed', String(t.selected));
      b.onclick = () => action('pick', t.key);
      b.style.cssText = 'left:' + t.x + 'px;top:' + t.y + 'px;width:' + t.w + 'px;height:' + t.h + 'px';
      buttons.append(b);
    }
    if (visibleFocus)
      (
        [...buttons.children].find((b) => b.dataset.key === focus) ||
        buttons.firstChild ||
        tray.firstChild
      ).focus({ preventScroll: true });
    if (message) status.textContent = message;
  }
  let track = false,
    last;
  layer.addEventListener('pointerdown', (e) => {
    const key = e.target.dataset.key;
    if (e.isPrimary && key?.startsWith('point:')) {
      track = true;
      last = key;
      e.preventDefault();
      action('pick', key);
    }
  });
  const moving = (e) => {
    if (!track || !e.isPrimary) return;
    const key = document.elementFromPoint(e.clientX, e.clientY)?.dataset.key;
    if (key?.startsWith('point:') && key !== last) {
      last = key;
      action('pick', key);
    }
  };
  window.addEventListener('pointermove', moving);
  const stop = () => {
    track = false;
  };
  window.addEventListener('pointerup', stop);
  window.addEventListener('pointercancel', stop);
  return {
    layer,
    tray,
    buttons,
    draw,
    destroy() {
      window.removeEventListener('pointermove', moving);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      layer.remove();
    },
  };
}
