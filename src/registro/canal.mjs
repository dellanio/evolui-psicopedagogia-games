import { versoesDoConteudo } from './versao.mjs';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const campos = (valor, nomes) =>
  valor !== null &&
  typeof valor === 'object' &&
  Object.keys(valor).sort().join() === [...nomes].sort().join();
const nomesDosAjustes = ['som', 'musica', 'movimento', 'voz', 'travarNivel'];

// Campo a mais também recusa: nome, idade ou credencial não entram por engano.
export function validarAbertura(dados) {
  if (!campos(dados, ['formato', 'partida', 'jogo', 'nivel', 'ajustes'])) return null;
  const { formato, partida, jogo, nivel, ajustes } = dados;
  if (formato !== 1 || typeof partida !== 'string' || !uuid.test(partida)) return null;
  if (typeof jogo !== 'string' || !Object.hasOwn(versoesDoConteudo, jogo) || ![1, 2, 3].includes(nivel)) return null;
  if (!campos(ajustes, nomesDosAjustes)) return null;
  if (!nomesDosAjustes.every((nome) => typeof ajustes[nome] === 'boolean')) return null;
  // Nesta fase o nível só muda por uma nova abertura da página pai.
  if (!ajustes.travarNivel) return null;
  return { formato, partida, jogo, nivel, ajustes: { ...ajustes } };
}

// Uma moldura com allow-same-origin teria acesso à página pai. Nela não há registro.
export const isolado = (janela = window) => janela.parent !== janela && janela.origin === 'null';

// Espera uma abertura da página pai, servida do mesmo endereço que o jogo. Depois
// dela, só o canal recebido conta. `desistir` corre se nenhuma chegar a tempo,
// mas uma abertura atrasada ainda vale: melhor trocar de tela do que perder o registro.
export function esperarAbertura({ abrir, desistir, janela = window, prazo = 1000 }) {
  let relogio;
  const endereco = new URL(janela.location.href).origin;
  function receber(evento) {
    if (evento.source !== janela.parent || evento.origin !== endereco || evento.ports.length !== 1) return;
    const primeira = validarAbertura(evento.data);
    if (!primeira) return;
    clearTimeout(relogio);
    janela.removeEventListener('load', contar);
    janela.removeEventListener('message', receber);
    const [porta] = evento.ports;
    const usadas = new Set([primeira.partida]);
    const emitir = (mensagem) => porta.postMessage(mensagem);
    porta.onmessage = ({ data }) => {
      const nova = validarAbertura(data);
      if (!nova || usadas.has(nova.partida)) return;
      usadas.add(nova.partida);
      abrir(nova, emitir);
    };
    abrir(primeira, emitir);
  }
  function contar() {
    relogio = setTimeout(desistir, prazo);
  }
  janela.addEventListener('message', receber);
  if (janela.document.readyState === 'complete') contar();
  else janela.addEventListener('load', contar);
}
