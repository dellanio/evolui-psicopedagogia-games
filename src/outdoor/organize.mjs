import { externalURL } from './shelves.mjs';

// Drafts keep all the game metadata, and a cancelled dialog never mutates the
// live lists. Rebuilding the scene and storing the result belong to the caller.
export function organize({ room, garden, onSave }) {
  const inside = room.slice();
  const outside = garden.slice();
  const dialog = document.createElement('dialog');
  dialog.className = 'shelf-editor';
  dialog.setAttribute('aria-labelledby', 'shelf-heading');
  dialog.setAttribute('aria-describedby', 'shelf-note');
  // All custom titles and addresses go into text nodes, never this template.
  dialog.innerHTML = `
    <div class="shelf-body">
      <div class="shelf-heading">
        <svg viewBox="0 0 56 56" aria-hidden="true" focusable="false">
          <rect width="56" height="56" rx="18" fill="#346f60"/>
          <g fill="none" stroke="#fff2ce" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 39h36M14 35V18h6v17m5 0V13h6v22m8 0-5-15 5-2 5 16"/>
            <path d="M26 21h4M15 26h4" stroke="#ffc477"/>
          </g>
        </svg>
        <div>
          <p>Área dos responsáveis</p>
          <h2 id="shelf-heading" tabindex="-1" autofocus>Organizar jogos</h2>
        </div>
      </div>
      <p id="shelf-note">As alterações ficam salvas neste dispositivo. Você pode trocar os jogos de lugar sem perder nenhum deles.</p>
      <section aria-labelledby="shelf-swap">
        <h3 id="shelf-swap">Trocar jogos de lugar</h3>
        <div class="shelf-fields">
          <label>Sai da sala
            <select name="room"></select>
          </label>
          <label>Entra na sala
            <select name="garden"></select>
          </label>
          <button type="button" data-swap>Trocar</button>
        </div>
        <p class="shelf-hint" data-swap-hint></p>
      </section>
      <section aria-labelledby="shelf-add">
        <h3 id="shelf-add">Adicionar um jogo ao jardim</h3>
        <p class="shelf-hint">Escolha um nome de até 36 caracteres e um endereço HTTPS que você já conferiu. O link abre fora da escola.</p>
        <form class="shelf-fields" novalidate autocomplete="off">
          <label>Nome do jogo
            <input type="text" name="title" maxlength="36" placeholder="Ex. Jogo das cores" required>
          </label>
          <label>Endereço do jogo
            <input name="url" type="url" inputmode="url" placeholder="https://…" required
              autocapitalize="none" spellcheck="false">
          </label>
          <button type="submit">Adicionar</button>
        </form>
        <p class="shelf-error" id="shelf-error" role="alert"></p>
        <div data-links hidden>
          <h4>Links no jardim</h4>
          <ul></ul>
        </div>
        <p class="shelf-hint" data-room-links hidden>Para remover um link da sala, troque-o primeiro por um jogo do jardim.</p>
      </section>
    </div>
    <div class="shelf-bottom">
      <p class="shelf-error" data-save-error role="alert"></p>
      <div class="shelf-status">
        <p role="status" aria-live="polite" aria-atomic="true"></p>
        <button type="button" data-undo hidden>Desfazer</button>
      </div>
      <div class="shelf-actions">
        <button type="button" data-cancel>Cancelar</button>
        <button type="button" data-save>Salvar alterações</button>
      </div>
    </div>`;
  const el = (query) => dialog.querySelector(query);
  const roomChoice = el('[name=room]');
  const target = el('[name=garden]');
  const swap = el('[data-swap]');
  const undo = el('[data-undo]');
  const form = el('form');
  const title = el('[name=title]');
  const url = el('[name=url]');
  const error = el('.shelf-error');
  const status = el('[role=status]');
  const save = el('[data-save]');
  let restore = null;

  function announce(message, reverse) {
    status.textContent = message;
    restore = reverse;
    undo.hidden = !reverse;
  }
  function choices(select, items, selected, prompt) {
    select.replaceChildren();
    if (prompt) {
      const placeholder = document.createElement('option');
      placeholder.textContent = prompt;
      placeholder.value = '';
      select.append(placeholder);
    }
    items.forEach((item, i) => {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = (select === roomChoice ? (i + 1) + ' · ' : '') + item.title +
        (item.url ? ' · link' : '');
      select.append(option);
    });
    if (items.some((item) => item.id === selected)) select.value = selected;
    select.disabled = items.length === 0;
  }
  function updateHint() {
    const game = inside.find((item) => item.id === roomChoice.value);
    const replacement = outside.find((item) => item.id === target.value);
    swap.disabled = !(game && replacement);
    el('[data-swap-hint]').textContent = swap.disabled ?
      'Escolha um jogo da sala e outro do jardim.' :
      '“' + game.title + '” vai para o jardim e “' + replacement.title + '” ocupa o seu lugar.';
  }
  function refresh(roomId = roomChoice.value, gardenId = target.value) {
    choices(roomChoice, inside, roomId);
    choices(target, outside, gardenId, outside.length ? 'Escolha no jardim' : 'Jardim vazio');
    updateHint();
    const links = el('ul');
    links.replaceChildren();
    el('[data-room-links]').hidden = !inside.some((item) => item.url);
    outside.forEach((game, i) => {
      if (!game.url) return;
      const row = document.createElement('li');
      const text = document.createElement('span');
      const name = document.createElement('strong');
      const address = document.createElement('small');
      name.textContent = game.title;
      address.textContent = game.url;
      text.append(name, address);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remover';
      remove.setAttribute('aria-label', 'Remover ' + game.title + ' do jardim');
      remove.onclick = () => {
        outside.splice(i, 1);
        refresh();
        announce('“' + game.title + '” saiu do jardim.', () => {
          outside.splice(i, 0, game);
          refresh(roomChoice.value, game.id);
        });
        undo.focus();
      };
      row.append(text, remove);
      links.append(row);
    });
    el('[data-links]').hidden = links.childElementCount === 0;
  }

  roomChoice.onchange = target.onchange = updateHint;
  swap.onclick = () => {
    const i = inside.findIndex((game) => game.id === roomChoice.value);
    const j = outside.findIndex((game) => game.id === target.value);
    if (i < 0 || j < 0) return;
    const fromRoom = inside[i], fromGarden = outside[j];
    inside[i] = fromGarden;
    outside[j] = fromRoom;
    refresh(fromGarden.id, '');
    announce('“' + fromGarden.title + '” entrou na sala. “' + fromRoom.title + '” foi para o jardim.', () => {
      inside[i] = fromRoom;
      outside[j] = fromGarden;
      refresh(fromRoom.id, fromGarden.id);
    });
    roomChoice.focus();
  };
  undo.onclick = () => {
    if (!restore) return;
    restore();
    announce('Última alteração desfeita.');
    roomChoice.focus();
  };

  function clearError() {
    error.textContent = '';
    for (const input of [title, url]) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
  }
  function invalid(input, message) {
    error.textContent = message;
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', error.id);
    input.focus();
    return false;
  }
  function addLink() {
    clearError();
    const name = title.value.trim().replace(/\s+/gu, ' ');
    if (!name) return invalid(title, 'Escreva o nome que aparecerá na placa do jogo.');
    if (name.length > 36) return invalid(title, 'Use até 36 caracteres no nome do jogo.');
    const address = externalURL(url.value.trim());
    if (!address) return invalid(url, 'Confira o endereço completo do jogo, incluindo https://.');
    const game = { id: 'link-' + crypto.randomUUID(), title: name, url: address };
    outside.push(game);
    form.reset();
    refresh(roomChoice.value, game.id);
    announce('“' + name + '” entrou no jardim. Salve para confirmar.', () => {
      outside.splice(outside.indexOf(game), 1);
      refresh();
    });
    return true;
  }
  form.oninput = clearError;
  form.onsubmit = (event) => {
    event.preventDefault();
    if (addLink()) title.focus();
  };
  save.onclick = () => {
    if ((title.value.trim() || url.value.trim()) && !addLink()) return;
    const failure = el('[data-save-error]');
    failure.textContent = '';
    try {
      onSave(inside, outside);
      dialog.close('saved');
    } catch (reason) {
      failure.textContent = reason?.message || 'Não foi possível salvar. Tente novamente.';
    }
  };
  el('[data-cancel]').onclick = () => dialog.close('cancelled');
  dialog.addEventListener('keydown', (event) => event.stopPropagation());
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  refresh();
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
