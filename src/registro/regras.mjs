// Lê a mesa antes do toque e diz o que o toque significou. Sem tela, sem relógio.
// Vale para a cena 3D e para a lista acessível, que usam as mesmas chaves.

// Cada alvo é um par ou uma peça. Peças que já vêm no lugar ficam de fora.
export function alvosDe(jogo, mesa) {
  const ids =
    jogo === 'pares'
      ? mesa.cards.map((card) => card.pairId)
      : mesa.pieces.map((piece) => piece.id).filter((id) => !Object.values(mesa.placements).includes(id));
  // Ordem alfabética, para não contar a posição das cartas na mesa.
  return [...new Set(ids)].sort();
}

const jogada = (alvo, resultado, tipoDeErro) => ({ alvo, resultado, ...(tipoDeErro && { tipoDeErro }) });

function pares(mesa, acao, id) {
  const card = mesa.cards.find((c) => c.id === id);
  if (acao !== 'card' || !card) return null;
  const first = mesa.selected.length === 1 ? mesa.cards.find((c) => c.id === mesa.selected[0]) : null;
  if (mesa.matched.includes(id)) return jogada((first || card).pairId, 'ocupado');
  if (!first || first.id === id) return null;
  if (first.pairId === card.pairId) return jogada(first.pairId, 'encaixou');
  // Com as cartas viradas, o desencontro pode ser só sorte.
  return jogada(first.pairId, 'nao-encaixou', mesa.visible ? 'figura' : 'indefinido');
}

function estacao(mesa, acao, id) {
  const slot = mesa.slots.find((s) => s.id === id);
  if (acao !== 'slot' || !slot) return null;
  if (!mesa.choice) return jogada(null, 'sem-escolha');
  if (mesa.placements[id]) return jogada(mesa.choice, 'ocupado');
  const piece = mesa.pieces.find((p) => p.id === mesa.choice);
  const forma = piece.shape === slot.shape;
  const cor = mesa.level === 1 || piece.color === slot.color;
  if (forma && cor) return jogada(piece.id, 'encaixou');
  // Não há tipo para cor. Se ela também diverge, não existe explicação única.
  return jogada(piece.id, 'nao-encaixou', cor ? 'forma' : 'indefinido');
}

export function lerToque(jogo, mesa, chave) {
  const [acao, id] = chave.split(':');
  return (jogo === 'pares' ? pares : estacao)(mesa, acao, id);
}
