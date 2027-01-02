// 30 roteiros por jogo, com o resumo esperado escrito à mão. Tudo fictício.
// [nível, toques, tentativas esperadas por alvo, toques sem peça escolhida]
//
// Pares: "f0" é a primeira carta da raposa. Estação: "0" escolhe a peça 0 e
// ">1" toca o encaixe 1. Quem não encaixa tudo para antes do fim.
// Esperado: E encaixou, f erro de figura, F erro de forma, i erro indefinido.
export const roteiros = {
  pares: [
    [1, 'f0 f1 o0 o1', 'fox:E owl:E'],
    [1, 'o1 o0 f1 f0', 'fox:E owl:E'],
    [1, 'f0 o0 f0 f1 o0 o1', 'fox:fE owl:E'],
    [1, 'o0 f0 f0 f1 o0 o1', 'fox:E owl:fE'],
    [1, 'f0 o0 f1 o1 f0 f1 o1 o0', 'fox:ffE owl:E'],
    [1, 'f0 o1 o0 f1 f0 f1 o0 o1', 'fox:fE owl:fE'],
    [1, 'f0 f0 f0 f1 o0 o1', 'fox:E owl:E'],
    [1, 'f0 f0 o0 o1 f0 f1', 'fox:E owl:E'],
    [1, 'f0 f1', 'fox:E owl:'],
    [1, '', 'fox: owl:'],
    [1, 'o0', 'fox: owl:'],
    [1, 'f0 o0', 'fox:f owl:'],
    [1, 'f0 f1 o0 o0 o0 o1', 'fox:E owl:E'],
    [2, 'f0 f1 o0 o1 b0 b1', 'bee:E fox:E owl:E'],
    [2, 'f0 o0 f0 f1 o0 o1 b0 b1', 'bee:E fox:iE owl:E'],
    [2, 'b0 o0 o0 o1 b0 f0 b0 b1 f0 f1', 'bee:iiE fox:E owl:E'],
    [2, 'f0 b0 o0 f1 b1 o1 f0 f1 b0 b1 o0 o1', 'bee:iE fox:iE owl:iE'],
    [2, 'b1 b0', 'bee:E fox: owl:'],
    [2, 'o0 b0 o0 f0 o0 b1', 'bee: fox: owl:iii'],
    [2, 'o0 o0 o1 o0 f0 f1 b0 b1', 'bee:E fox:E owl:E'],
    [2, 'f0 o0 o1 f1', 'bee: fox:i owl:i'],
    [3, 'c0 c1 t0 t1 d0 d1', 'clothes:E door:E teeth:E'],
    [3, 'd1 d0 t1 t0 c1 c0', 'clothes:E door:E teeth:E'],
    [3, 'c0 t0 c0 c1 t0 t1 d0 d1', 'clothes:fE door:E teeth:E'],
    [3, 't0 d0 t0 c0 t0 t1 c0 c1 d0 d1', 'clothes:E door:E teeth:ffE'],
    [3, 'd0 c0 c0 d1 t0 t1 d0 d1 c0 c1', 'clothes:fE door:fE teeth:E'],
    [3, 'c0 c1 d0 t0', 'clothes:E door:f teeth:'],
    [3, 't0 t0 d0 d0', 'clothes: door: teeth:'],
    [3, 'c1 d1 d1 t1 t1 c1 c0 c1 d0 d1 t0 t1', 'clothes:fE door:fE teeth:fE'],
    [3, 'd0 t0 d0 t1 d0 d1 t1 t0 c0 c1', 'clothes:E door:ffE teeth:E'],
  ],
  // Nível 1: 0 círculo, 1 triângulo, 2 quadrado. Nível 2: 0 círculo azul,
  // 1 círculo laranja, 2 triângulo verde, 3 quadrado roxo. Nível 3: 3 e 5
  // triângulo laranja, 4 círculo azul, com 0, 1 e 2 já no lugar.
  estacao: [
    [1, '0 >0 1 >1 2 >2', '0:E 1:E 2:E'],
    [1, '2 >2 1 >1 0 >0', '0:E 1:E 2:E'],
    [1, '0 >1 >0 1 >1 2 >2', '0:FE 1:E 2:E'],
    [1, '0 >1 >2 >0 1 >1 2 >2', '0:FFE 1:E 2:E'],
    [1, '>0 0 >0 1 >1 2 >2', '0:E 1:E 2:E', 1],
    [1, '>2 >1 2 >2 1 >1 0 >0', '0:E 1:E 2:E', 2],
    [1, '0 1 >1 0 >0 2 >2', '0:E 1:E 2:E'],
    [1, '0 >2 1 >1 0 >0 2 >2', '0:FE 1:E 2:E'],
    [1, '0 >0', '0:E 1: 2:'],
    [1, '', '0: 1: 2:'],
    [1, '>1', '0: 1: 2:', 1],
    [1, '2 >0 >1', '0: 1: 2:FF'],
    [2, '0 >0 1 >1 2 >2 3 >3', '0:E 1:E 2:E 3:E'],
    [2, '3 >3 2 >2 1 >1 0 >0', '0:E 1:E 2:E 3:E'],
    [2, '0 >1 >0 1 >1 2 >2 3 >3', '0:iE 1:E 2:E 3:E'],
    [2, '1 >0 >1 0 >0 2 >2 3 >3', '0:E 1:iE 2:E 3:E'],
    [2, '2 >3 >2 3 >1 >3', '0: 1: 2:iE 3:iE'],
    [2, '3 >2 >3 0', '0: 1: 2: 3:iE'],
    [2, '>3 3 >3 0 >0 1 >1 2 >2', '0:E 1:E 2:E 3:E', 1],
    [2, '0 >1 1 >0 0 >0 1 >1 2 >2 3 >3', '0:iE 1:iE 2:E 3:E'],
    [2, '2 >0 >1 >3 >2', '0: 1: 2:iiiE 3:'],
    [3, '3 >3 4 >4 5 >5', '3:E 4:E 5:E'],
    [3, '5 >3 4 >4 3 >5', '3:E 4:E 5:E'],
    [3, '4 >3 >4 3 >3 5 >5', '3:E 4:iE 5:E'],
    [3, '3 >4 >3 4 >5 >4 5 >5', '3:iE 4:iE 5:E'],
    [3, '>4 4 >4 3 >5 5 >3', '3:E 4:E 5:E', 1],
    [3, '5 >4 >4 >5', '3: 4: 5:iiE'],
    [3, '4 >5 >3 >4', '3: 4:iiE 5:'],
    [3, '', '3: 4: 5:'],
    [3, '3 4 >4 5 >5 3 >3', '3:E 4:E 5:E'],
  ],
};

const nomes = { f: 'fox', o: 'owl', b: 'bee', c: 'clothes', t: 'teeth', d: 'door' };
export function chaves(jogo, toques) {
  return toques.split(' ').filter(Boolean).map((t) => {
    if (jogo === 'pares') return 'card:' + nomes[t[0]] + '-' + t[1];
    return t[0] === '>' ? 'slot:slot-' + t[1] : 'piece:piece-' + t;
  });
}
const erros = { f: 'figura', F: 'forma', i: 'indefinido' };
export function esperado(jogo, texto) {
  const alvos = texto.split(' ').map((item) => {
    const [nome, marcas] = item.split(':');
    return {
      alvo: jogo === 'pares' ? nome : 'piece-' + nome,
      tentativas: marcas.length,
      encaixou: marcas.endsWith('E'),
      tiposDeErro: [...marcas].filter((m) => m !== 'E').map((m) => erros[m]),
    };
  });
  return { alvos, comoTerminou: alvos.every((a) => a.encaixou) ? 'completa' : 'parou-antes' };
}
// O que tem de ser igual na cena e na lista. Ajudas e tempos podem diferir.
export function comparavel(resumo) {
  return {
    alvos: resumo.alvos.map(({ alvo, tentativas, encaixou, tiposDeErro }) => ({ alvo, tentativas, encaixou, tiposDeErro })),
    comoTerminou: resumo.comoTerminou,
  };
}
