// Keep the last active task visible across overlapping imports and scene changes.
// Short operations should finish without flashing a full-screen overlay.
const pending = new Set();
let timer;
const painted = () => new Promise(resolve => {
  if (document.hidden) return resolve();
  requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
});

export function beginLoading(label, { immediate = false, delay = 180 } = {}) {
  const panel = document.getElementById('evolui-loading');
  const status = document.getElementById('loading-message');
  const app = document.getElementById('app');
  const task = { label };
  pending.add(task);

  function show() {
    clearTimeout(timer);
    timer = undefined;
    const latest = [...pending].at(-1);
    if (!latest) return;
    if (status.textContent !== latest.label) status.textContent = latest.label;
    panel.hidden = false;
    app.setAttribute('aria-busy', 'true');
  }
  if (immediate || !panel.hidden) show();
  else timer ??= setTimeout(show, delay);

  return {
    painted,
    set(message) {
      task.label = message;
      if (!panel.hidden && pending.has(task)) show();
    },
    async done() {
      if (!pending.delete(task)) return;
      if (pending.size) {
        if (!panel.hidden) show();
        return;
      }
      clearTimeout(timer);
      timer = undefined;
      if (panel.hidden) return;
      await painted();
      if (pending.size) return;
      panel.hidden = true;
      app.setAttribute('aria-busy', 'false');
    },
  };
}
