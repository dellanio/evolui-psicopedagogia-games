import { alvosDe, lerToque } from './regras.mjs';
import { versaoDoJogo, versoesDoConteudo } from './versao.mjs';

export const limites = Object.freeze({ eventos: 500, bytes: 100_000 });
const tamanho = (valor) => new TextEncoder().encode(JSON.stringify(valor)).length;

// Conta uma partida. Não conhece tela, canal nem criança. Não calcula média ou nota.
export function criarPartida({ abertura, caminho, mesa, emitir, relogio = () => performance.now() }) {
  const { partida, jogo, nivel, ajustes } = abertura;
  const versoes = { versaoDoJogo, versaoDoConteudo: versoesDoConteudo[jogo] };
  const alvos = alvosDe(jogo, mesa).map((alvo) => ({
    alvo,
    tentativas: 0,
    encaixou: false,
    ajudaAntes: 'nenhuma',
    respostaMs: [],
    tiposDeErro: [],
  }));
  const ajudas = { pedidas: 0, automaticas: 0 };
  const pausas = new Set();
  let origem = null,
    ultimo = 0,
    n = 0,
    bytes = 0,
    encerrada = false;
  let pausadoEm = 0,
    tempoPausadoMs = 0;
  // O intervalo de resposta abre quando a mesa aceita a próxima jogada.
  let livreEm = null,
    semTempo = false;

  function agora() {
    ultimo = Math.max(ultimo, Math.round(relogio() - origem));
    return ultimo;
  }
  const ativa = () => origem !== null && !encerrada;

  function resumo(tempoTotalMs, comoTerminou) {
    return {
      formato: 1,
      partida,
      jogo,
      nivel,
      ...versoes,
      caminho,
      ajustes: { ...ajustes },
      tempoTotalMs,
      tempoPausadoMs: tempoPausadoMs + (pausas.size ? tempoTotalMs - pausadoEm : 0),
      comoTerminou,
      alvos: alvos.map((a) => ({ ...a, respostaMs: [...a.respostaMs], tiposDeErro: [...a.tiposDeErro] })),
      ajudas: { ...ajudas },
    };
  }
  function enviar(tipo, t, campos) {
    const evento = { n: n + 1, t, tipo, ...campos };
    bytes += tamanho(evento);
    n++;
    emitir(evento);
  }
  function terminar(motivo) {
    if (!ativa()) return;
    const t = agora();
    encerrada = true;
    enviar('fim', t, { motivo });
    emitir(resumo(t, motivo));
  }
  // O último evento e o resumo sempre cabem. A folga cobre o que a jogada soma ao resumo.
  function registrar(tipo, campos = {}) {
    const t = agora();
    const previsto =
      bytes + tamanho({ n: n + 1, t, tipo, ...campos }) + tamanho(resumo(t, 'interrompida-por-falha')) + 200;
    if (n + 1 >= limites.eventos || previsto > limites.bytes) {
      terminar('interrompida-por-falha');
      return false;
    }
    enviar(tipo, t, campos);
    return true;
  }

  return {
    get encerrada() {
      return encerrada;
    },
    // Só quando a criança já pode jogar.
    pronto() {
      if (origem !== null) return;
      origem = relogio();
      registrar('pronto', { ...versoes, jogo, nivel });
    },
    // Animação, exemplo e fala acabaram. Chamar de novo não reinicia a contagem.
    livre() {
      if (ativa() && !pausas.size) livreEm ??= agora();
    },
    toque(antes, chave) {
      if (!ativa() || pausas.size) return;
      const lida = lerToque(jogo, antes, chave);
      // Tocou antes de o exemplo ou a animação terminar.
      if (livreEm === null) semTempo = true;
      if (!lida) return;
      const { alvo: id, resultado, tipoDeErro } = lida;
      const tentativa = resultado === 'encaixou' || resultado === 'nao-encaixou';
      const respostaMs = !tentativa || semTempo ? null : agora() - livreEm;
      if (!registrar('jogada', { alvo: id, resultado, respostaMs, ...(tipoDeErro && { tipoDeErro }) })) return;
      if (!tentativa) return;
      const alvo = alvos.find((a) => a.alvo === id);
      // Vale a última tentativa do alvo. Pedir ajuda diz mais que receber uma.
      alvo.ajudaAntes = ajudas.pedidas ? 'pedida' : ajudas.automaticas ? 'automatica' : 'nenhuma';
      alvo.tentativas++;
      alvo.respostaMs.push(respostaMs);
      if (tipoDeErro) alvo.tiposDeErro.push(tipoDeErro);
      alvo.encaixou = resultado === 'encaixou';
      livreEm = null;
      semTempo = false;
      if (alvos.every((a) => a.encaixou)) terminar('completa');
    },
    ajuda(tipo) {
      if (!ativa()) return;
      if (livreEm !== null) semTempo = true;
      if (registrar('ajuda', { ajuda: tipo })) ajudas[tipo === 'pedida' ? 'pedidas' : 'automaticas']++;
    },
    // Botão e tela oculta podem se sobrepor. Conta um período só.
    pausar(motivo) {
      if (!ativa() || pausas.has(motivo)) return;
      if (!pausas.size) {
        if (!registrar('pausa', { motivo })) return;
        pausadoEm = ultimo;
        if (livreEm !== null) semTempo = true;
      }
      pausas.add(motivo);
    },
    retomar(motivo) {
      if (!ativa() || !pausas.has(motivo)) return;
      if (pausas.size === 1) {
        if (!registrar('retomada', { motivo })) return;
        tempoPausadoMs += ultimo - pausadoEm;
      }
      pausas.delete(motivo);
    },
    terminar,
  };
}
