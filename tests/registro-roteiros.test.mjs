import assert from 'node:assert/strict';
import test from 'node:test';
import { play, start } from '../src/play/rules.mjs';
import { chooseCard, createPairState } from '../src/games/pares.mjs';
import { createStation, placePiece, withPrefix } from '../src/games/estacao.mjs';
import { criarPartida } from '../src/registro/partida.mjs';
import { chaves, comparavel, esperado, roteiros } from './registro-roteiros.mjs';

const ajustes = { som: false, musica: false, movimento: false, voz: false, travarNivel: true };
function gravar(jogo, nivel, caminho, mesa) {
  const saida = [];
  const abertura = { formato: 1, partida: crypto.randomUUID(), jogo, nivel, ajustes };
  const partida = criarPartida({ abertura, caminho, mesa, emitir: (m) => saida.push(m) });
  partida.pronto();
  return { partida, saida };
}
// As mesmas regras puras que cada tela chama. O navegador confere as telas.
const caminhos = {
  cena(jogo, nivel, toques) {
    let mesa = start(jogo, nivel);
    const { partida, saida } = gravar(jogo, nivel, 'cena', mesa);
    for (const chave of toques) {
      partida.toque(mesa, chave);
      mesa = play(mesa, chave).next;
    }
    partida.terminar('parou-antes');
    return saida;
  },
  lista(jogo, nivel, toques) {
    let mesa = jogo === 'pares' ? createPairState(nivel) : withPrefix(createStation(nivel));
    let choice = null;
    const { partida, saida } = gravar(jogo, nivel, 'lista', mesa);
    for (const chave of toques) {
      const id = chave.split(':')[1];
      if (jogo === 'pares') {
        partida.toque(mesa, chave);
        mesa = chooseCard(mesa, id);
      } else if (chave.startsWith('piece')) choice = id;
      else {
        partida.toque({ ...mesa, choice }, chave);
        const antes = mesa;
        if (choice) mesa = placePiece(mesa, choice, id).state;
        if (mesa !== antes) choice = null;
      }
    }
    partida.terminar('parou-antes');
    return saida;
  },
};
for (const [jogo, lista] of Object.entries(roteiros)) {
  test('há 30 roteiros diferentes de ' + jogo, () => {
    assert.equal(lista.length, 30);
    assert.equal(new Set(lista.map((r) => r[0] + r[1])).size, 30);
  });
  for (const [caminho, jogar] of Object.entries(caminhos))
    test(`os 30 roteiros de ${jogo} dão o resumo esperado na ${caminho}`, () => {
      for (const [nivel, toques, alvos, semEscolha = 0] of lista) {
        const saida = jogar(jogo, nivel, chaves(jogo, toques));
        const nome = nivel + ' ' + toques;
        assert.deepEqual(comparavel(saida.at(-1)), esperado(jogo, alvos), nome);
        assert.equal(saida.filter((e) => e.resultado === 'sem-escolha').length, semEscolha, nome);
      }
    });
}
