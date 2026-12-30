// Build the application first. This route exercises the same catalog and dialogs with or without a GPU.
import assert from 'node:assert/strict';
import { browser, prepareAtlas, errors, external } from './test-lab.mjs';

const rounds = {
  ninhos: [3, 3, 3], tatu: [2, 3, 3], correio: [1, 1, 1],
  pomares: [4, 4, 4], 'ponte-numeros': [3, 3, 4], quitanda: [3, 3, 2], relogio: [2, 2, 2],
};

async function play(page, id, level) {
  if (level === 1) await page.locator(`[data-game="${id}"]`).evaluate(b => b.click());
  await page.locator('.ct h3').waitFor();
  await page.locator(`.atlas-tools [data-level="${level}"]`).evaluate(b => b.click());
  await page.locator('.atlas-board[aria-busy=false] .ct').waitFor();
  await page.evaluate(() => {
    document.querySelector('[data-act=pause]').click();
    if (document.querySelector('.atlas-paused').hidden) throw Error('Não entrou em pausa.');
    document.querySelector('[data-act=resume]').click();
  });
  if (id === 'relogio' && level === 3) {
    const dial = page.locator('.ct-dial');
    const digital = page.locator('.ct-digital');
    await dial.press('ArrowRight');
    assert.equal(await digital.textContent(), '12:00');
    await dial.press('ArrowLeft');
    assert.equal(await digital.textContent(), '11:45');
    const box = await dial.boundingBox();
    const move = (x,y) => page.mouse.move(box.x + box.width * (.5+x/284), box.y + box.height * (.5+y/284));
    await move(-75,0);
    await page.mouse.down();
    await move(-50,-48);
    await move(0,-73);
    await page.mouse.up();
    assert.equal(await digital.textContent(), '12:00');
  }
  // The first input is a true pointer action. Subsequent moves are deterministic DOM
  // clicks to cover all rounds, including alternative orders and incorrect answers.
  await page.locator('[data-act=hint]').click();
  await page.evaluate(({ id, level, count }) => {
    const q = s => document.querySelector(s);
    const all = s => [...document.querySelectorAll(s)];
    const assertThat = (ok, message) => {
      if (!ok) throw new Error(`${id} · nível ${level} · ${message}`);
    };
    function press(button) {
      const b = typeof button === 'string' ? q(button) : button;
      assertThat(b && !b.disabled && b.checkVisibility(), 'Controle indisponível · ' + button);
      b.click();
    }
    function bounds() {
      const dialog = q('.atlas-shell');
      assertThat(dialog.scrollWidth <= dialog.clientWidth, 'Rolagem lateral');
      for (const b of all('.ct button').filter(b => b.checkVisibility())) {
        const r = b.getBoundingClientRect();
        assertThat(r.width >= 47.95 && r.height >= 47.95 && r.left >= 0 && r.right <= innerWidth + 1,
          'Tamanho ou posição de ' + (b.getAttribute('aria-label') || b.textContent));
      }
    }
    for (let round = 0; round < count; round++) {
      if (round) press('[data-act=hint]');
      bounds();
      if (id === 'ninhos') {
        const n = all('.ct-bird').length;
        if (n !== 5) {
          press('.ct-bird');
          press('.ct-bird');
          assertThat(all('.ct-mark:not([hidden])').length === 1, 'Marca duplicada');
          press(all('.ct-answer').find(b => +b.textContent !== n));
          assertThat(all('.ct-mark:not([hidden])').length === 1, 'Perda das marcas ao errar');
        }
        press(all('.ct-answer').find(b => +b.textContent === n));
        assertThat(all('.ct-mark:not([hidden])').length === n, 'Ninho incompleto');
      } else if (id === 'tatu') {
        const requested = q('.ct-top strong').textContent;
        const spots = all('.ct-spot');
        press(spots.find(b => b.getAttribute('aria-label') !== requested));
        assertThat(q('.ct-pet').hidden, 'Aceitou uma posição diferente');
        press(spots.find(b => b.getAttribute('aria-label') === requested));
        assertThat(!q('.ct-pet').hidden, 'Tatu ausente');
      } else if (id === 'correio') {
        press(level === 1 ? '[data-value=""]' : '[data-value=stop]');
        press('.ct-primary');
        assertThat(q('.ct-note').textContent === 'Não quero.', 'Recusa sem objeto');
        if (level === 3) {
          press('[data-value=help]');
          press('[data-value=kite]');
          press('.ct-primary');
          assertThat(q('.ct-give .ct-gift')?.getAttribute('href') === '#ct-kite', 'Ajuda com a pipa');
        }
        press('.ct-edit');
        press('.ct-undo');
        assertThat(!q('.ct-read'), 'Desfazer preservou a oferta');
      } else if (id === 'pomares') {
        const [model, current] = q('.ct-pair').getAttribute('aria-label').match(/\d+/g).map(Number);
        press('.ct-game .ct-primary');
        for (let i = 0; i < Math.abs(model-current); i++) press(all('.ct-game button')[model > current ? 1 : 0]);
        press('.ct-game .ct-primary');
        assertThat(all('.ct-tree text').length === model * 2, 'Pares não representados');
      } else if (id === 'ponte-numeros') {
        const start = Number(q('.ct-crossing .ct-wood').textContent);
        const gaps = all('.ct-gap').reverse();
        press('.ct-flip');
        for (const slot of gaps) {
          const value = start + Number(slot.dataset.gap);
          press(`.ct-pieces [aria-label="Tábua ${value}"]`);
          press(slot);
          assertThat(Number(slot.textContent) === value, 'Encaixe fora de ordem');
        }
      } else if (id === 'quitanda') {
        const solutions = [[[1], [1,1,1], [1,1,1,1,1]], [[2,2], [2,2,2,1], [2,2,2,1,1]], [[1,2,2], [5,5]]];
        const check = '.ct-game .ct-primary';
        if (level === 3 && !round) {
          press('[data-token="2"]');
          press('[data-token="0"]');
          press(check);
          assertThat(q('.ct-total').textContent === 'Total 6', 'Pagamento alterado ao errar');
          press('[data-return="0"]');
          press(check);
          press('.ct-other');
        }
        for (const n of solutions[level-1][round]) press(`[data-token="${[1,2,5].indexOf(n)}"]`);
        press(check);
        if (level === 3 && round === 1) press('.ct-after .ct-primary');
      } else if (id === 'relogio') {
        const target = q('.ct-ticket strong').textContent;
        for (let i=0; i<48 && q('.ct-digital').textContent !== target; i++) press('[aria-label^="Avançar"]');
        press('.ct-game .ct-primary');
        assertThat(q('.ct-open'), 'Cortina fechada');
      }
      bounds();
      if (round + 1 < count) press('.ct-after .ct-primary');
      else if (id !== 'correio') assertThat(q('[data-act=replay]').checkVisibility(), 'Não concluiu');
    }
  }, { id, level, count: rounds[id][level-1] });
  if (level < 3) return;
  await page.locator('[data-act=back]').evaluate(b => b.click());
  await page.locator('.atlas-shell').waitFor({state:'detached'});
}

try {
  for (const width of [320, 1040]) {
    const { ctx, page, catalog } = await prepareAtlas({ width, height: 800 });
    page.setDefaultTimeout(12000);
    await page.locator(catalog).click();
    for (const id of Object.keys(rounds)) {
      for (const level of [1, 2, 3]) await play(page, id, level);
      console.log(`${width} px · ${id} · 3 níveis OK`);
    }
    await page.locator('[data-game=finais]').click();
    await page.locator('.atlas-tools [data-level="3"]').click();
    await page.locator('[data-q=next]').click();
    await page.locator('[data-q=next]').click();
    await page.locator('[data-q=mail]').click();
    await page.locator('.ct-correio').waitFor();
    assert.match(await page.title(),/Correio de Figuras/);
    assert.match(await page.locator('.ct-correio h3').textContent(), /A bola azul/);
    await ctx.close();
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log('42 percursos, incluindo o relógio por teclado e arraste. Transição das histórias para o Correio OK.');
} finally {
  await browser.close();
}
