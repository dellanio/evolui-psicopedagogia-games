import { versoesDoConteudo } from './versao.mjs';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const campos = (valor, nomes) =>
  valor !== null &&
  typeof valor === 'object' &&
  Object.keys(valor).sort().join() === [...nomes].sort().join();
const nomesDosAjustes = ['som', 'musica', 'movimento', 'voz', 'travarNivel'];

// Duas formas, e só elas: com registro (formato e partida) ou sem registro (nenhum
// dos dois). Uma partida presente e inválida é recusada, nunca lida como sem registro.
// Campo a mais também recusa: nome, idade ou credencial não entram por engano.
export function validarAbertura(dados) {
  const comum = ['jogo', 'nivel', 'ajustes'];
  const comRegistro = campos(dados, ['formato', 'partida', ...comum]);
  if (!comRegistro && !campos(dados, comum)) return null;
  const { formato, partida, jogo, nivel, ajustes } = dados;
  if (comRegistro && (formato !== 1 || typeof partida !== 'string' || !uuid.test(partida))) return null;
  if (typeof jogo !== 'string' || !Object.hasOwn(versoesDoConteudo, jogo) || ![1, 2, 3].includes(nivel)) return null;
  if (!campos(ajustes, nomesDosAjustes)) return null;
  if (!nomesDosAjustes.every((nome) => typeof ajustes[nome] === 'boolean')) return null;
  // Nesta fase o nível só muda por uma nova abertura da página pai.
  if (!ajustes.travarNivel) return null;
  return { ...(comRegistro && { formato, partida }), jogo, nivel, ajustes: { ...ajustes } };
}

// Uma moldura com allow-same-origin teria acesso à página pai. Nela não há registro.
export const isolado = (janela = window) => janela.parent !== janela && janela.origin === 'null';

// Espera uma abertura da página pai, servida do mesmo endereço que o jogo. O conteúdo
// diz se há registro: `abrir` recebe `emitir` nulo quando não há. Uma abertura com
// registro precisa de uma porta; depois da primeira porta, só ela conta. `desistir`
// corre se nenhuma abertura chegar a tempo, mas uma atrasada ainda vale. `recusar`,
// se houver, corre na hora em que a página pai manda uma abertura inválida antes de
// qualquer jogo. Depois do primeiro jogo, recusa não faz nada.
export function esperarAbertura({ abrir, desistir, recusar, janela = window, prazo = 1000 }) {
  let relogio;
  const endereco = new URL(janela.location.href).origin;
  const usadas = new Set();
  let aberta = false;
  function atender(dados, porta) {
    const abertura = validarAbertura(dados);
    if (!abertura || (abertura.partida && (!porta || usadas.has(abertura.partida)))) return false;
    if (abertura.partida) usadas.add(abertura.partida);
    abrir(abertura, abertura.partida ? (mensagem) => porta.postMessage(mensagem) : null);
    return true;
  }
  function receber(evento) {
    if (evento.source !== janela.parent || evento.origin !== endereco) return;
    const [porta] = evento.ports;
    const aceita = evento.ports.length <= 1 && atender(evento.data, porta);
    if (!aceita && (aberta || !recusar)) return;
    clearTimeout(relogio);
    janela.removeEventListener('load', contar);
    if (!aceita) return recusar();
    aberta = true;
    if (!porta) return;
    janela.removeEventListener('message', receber);
    porta.onmessage = ({ data }) => atender(data, porta);
  }
  function contar() {
    relogio = setTimeout(desistir, prazo);
  }
  janela.addEventListener('message', receber);
  if (janela.document.readyState === 'complete') contar();
  else janela.addEventListener('load', contar);
}
