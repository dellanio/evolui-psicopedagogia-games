import { games } from '../catalog.mjs';
import { activities, findActivity, order } from './catalog.mjs';

const storeKey = 'evolui-acervo-v1';
export const capacity = 6;
export const pageCount = items => Math.max(1, Math.ceil(items.length / capacity));
export const shelfPage = (items, page) => items.slice(page * capacity, (page + 1) * capacity);

export function externalURL(value) {
  try {
    if (typeof value !== 'string' || !/^https:\/\//i.test(value.trim())) return null;
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password || !url.hostname) return null;
    return url.href;
  } catch { return null; }
}

function entry(v) {
  if (typeof v === 'string') return findActivity(v);
  const url = externalURL(v?.url);
  if (!url || !/^link-[a-zA-Z0-9-]+$/.test(v.id) || typeof v.title !== 'string' || !v.title.trim()) return null;
  return { id: v.id, title: v.title.trim().slice(0, 36), url, icon: '↗', color:'#fbe7ca',
    goal:'Abrir em outro site com um adulto' };
}

// New built-ins appear automatically at the end, even on customized tablets.
export function collection(data) {
  const used = new Set();
  const take = v => {
    const item = entry(v);
    if (!item || used.has(item.id)) return [];
    used.add(item.id);
    return [item];
  };
  const room = (Array.isArray(data?.room) ? data.room : []).slice(0,8).flatMap(take);
  for (const item of games) {
    if (room.length === 8) break;
    room.push(...take(item.id));
  }
  const garden = [...(Array.isArray(data?.garden) ? data.garden : []), ...order, ...activities.map(g => g.id)].flatMap(take);
  return { room, garden };
}

export function loadShelves() {
  try { return collection(JSON.parse(localStorage.getItem(storeKey))); }
  catch { return collection(); }
}
export function saveShelves(room, garden) {
  const record = item => item.url ? { id:item.id, title:item.title, url:item.url } : item.id;
  const data = { room: room.map(record), garden: garden.map(record) };
  const checked = collection(data);
  if (checked.garden.length !== garden.length || checked.room.some((g, i) => g.id !== room[i]?.id))
    throw new Error('Confira os jogos e links antes de salvar.');
  try { localStorage.setItem(storeKey, JSON.stringify(data)); }
  catch { throw new Error('Não foi possível salvar o acervo neste navegador.'); }
  return checked;
}

export function visitLink(item) {
  const url = externalURL(item.url);
  if (!url || document.querySelector('dialog[open]')) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'garden-away';
  dialog.setAttribute('aria-labelledby', 'away-title');
  dialog.innerHTML = '<h2 id="away-title">Vamos abrir outro site?</h2><p>Peça a um adulto para conferir o endereço.</p><strong></strong><p class="destination" dir="ltr"></p><div><button autofocus type="button" class="primary">Ficar aqui</button><a rel="noopener noreferrer" target="_blank" class="quiet-button">Abrir o site ↗</a></div>';
  dialog.querySelector('strong').textContent = item.title;
  dialog.querySelector('.destination').textContent = new URL(url).hostname;
  const link = dialog.querySelector('a');
  link.href = url;
  link.addEventListener('click', () => dialog.close());
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
}
