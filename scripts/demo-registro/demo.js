// Página pai de exemplo. Cria o ID da partida, abre o jogo numa moldura isolada
// e só conversa pelo canal que ela mesma criou. Os registros vivem na memória.
const versao = document.documentElement.dataset.versao;
const byId = (id) => document.getElementById(id);
const nomes = {
  fox: 'Raposa', owl: 'Coruja', bee: 'Abelha', clothes: 'Sapato e meia', teeth: 'Escova e pasta', door: 'Chave e cadeado',
  pares: 'Oficina dos Pares', estacao: 'Estação das Formas', cena: 'cena 3D', lista: 'lista acessível',
  completa: 'Completa', 'parou-antes': 'Parou antes', 'interrompida-por-falha': 'Interrompida por falha',
  nenhuma: 'Nenhuma', pedida: 'Pedida', automatica: 'Automática', figura: 'figura', forma: 'forma', ordem: 'ordem', indefinido: 'indefinido',
};
const pecas = {
  1: ['Círculo', 'Triângulo', 'Quadrado'],
  2: ['Círculo azul', 'Círculo laranja', 'Triângulo verde', 'Quadrado roxo'],
  3: ['', '', '', '1º triângulo laranja', 'Círculo azul', '2º triângulo laranja'],
};
const nomeDoAlvo = (r, alvo) => (r.jogo === 'estacao' ? pecas[r.nivel][alvo.split('-')[1]] : nomes[alvo]);
const segundos = (ms) => (ms / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' s';

let porta = null, moldura = null, eventos = [], espera;
const partidas = [];
window.registros = partidas;

function estado(texto) {
  byId('estado').textContent = texto;
}
function receber({ data }) {
  if (data.tipo) {
    eventos.push(data);
    if (data.tipo === 'pronto') {
      clearTimeout(espera);
      estado('Partida em andamento.');
    }
    return;
  }
  partidas.push({ resumo: data, eventos });
  eventos = [];
  mostrar();
  estado('Partida encerrada: ' + nomes[data.comoTerminou].toLowerCase() + '.');
}
byId('abrir').onsubmit = (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const abertura = {
    formato: 1,
    partida: crypto.randomUUID(),
    jogo: f.get('jogo'),
    nivel: Number(f.get('nivel')),
    ajustes: { som: f.has('som'), musica: f.has('musica'), movimento: f.has('movimento'), voz: false, travarNivel: true },
  };
  clearTimeout(espera);
  espera = setTimeout(() => estado('O jogo não respondeu. Esta partida não está sendo registrada.'), 45000);
  estado('Carregando o jogo…');
  byId('iniciar').textContent = 'Iniciar outra partida';
  byId('fechar').hidden = false;
  byId('palco').scrollIntoView({ block: 'nearest' });
  // Com o jogo já aberto, a nova partida vai pelo mesmo canal.
  if (porta) return porta.postMessage(abertura);
  moldura = document.createElement('iframe');
  moldura.title = nomes[abertura.jogo];
  moldura.setAttribute('sandbox', 'allow-scripts');
  moldura.allow = 'autoplay';
  moldura.src = '/jogos/' + versao + '/index.html';
  moldura.onload = () => {
    if (porta) return;
    const canal = new MessageChannel();
    porta = canal.port1;
    porta.onmessage = receber;
    // A moldura isolada não tem origem com nome, por isso o destino é '*'.
    moldura.contentWindow.postMessage(abertura, '*', [canal.port2]);
  };
  byId('palco').replaceChildren(moldura);
};
// Fechar no meio não avisa o jogo. Quem percebe é a página pai.
byId('fechar').onclick = () => {
  clearTimeout(espera);
  porta?.close();
  porta = moldura = null;
  byId('palco').innerHTML = '<p>O jogo abre aqui.</p>';
  byId('fechar').hidden = true;
  byId('iniciar').textContent = 'Iniciar partida';
  estado(eventos.length ? 'O jogo foi fechado no meio. Ficaram ' + eventos.length + ' eventos, sem resumo.' : 'Nenhuma partida aberta.');
  if (eventos.length) partidas.push({ resumo: null, eventos });
  eventos = [];
  if (partidas.length) mostrar();
};

function item(nome, valor) {
  return `<div><dt>${nome}</dt><dd>${valor}</dd></div>`;
}
function cartao({ resumo: r, eventos: lista }, i) {
  const bruto = (titulo, dado) =>
    `<details><summary>${titulo}</summary><pre tabindex="0">${JSON.stringify(dado, null, 2).replaceAll('<', '&lt;')}</pre></details>`;
  if (!r) return `<article><h3>Partida ${i + 1}: fechada no meio</h3><p>Sem resumo. Ficaram só os eventos recebidos.</p>${bruto('Ver eventos', lista)}</article>`;
  const linhas = r.alvos.map((a) => `<tr><th scope="row">${nomeDoAlvo(r, a.alvo)}</th><td>${a.tentativas}</td>
    <td>${!a.tentativas ? 'Não tentou' : !a.encaixou ? 'Não encaixou' : a.tentativas === 1 ? 'Na primeira' : 'Depois de tentar de novo'}</td>
    <td>${a.respostaMs.map((ms) => (ms === null ? 'sem tempo' : segundos(ms))).join('; ') || 'Nenhum'}</td>
    <td>${a.tiposDeErro.map((t) => nomes[t]).join('; ') || 'Nenhuma'}</td><td>${nomes[a.ajudaAntes]}</td></tr>`).join('');
  return `<article><h3>Partida ${i + 1}: ${nomes[r.jogo]}, nível ${r.nivel}</h3>
    <dl>${item('Como terminou', nomes[r.comoTerminou])}${item('Tempo ativo', segundos(r.tempoTotalMs - r.tempoPausadoMs))}
      ${item('Em pausa', segundos(r.tempoPausadoMs))}${item('Ajudas pedidas', r.ajudas.pedidas)}${item('Ajudas automáticas', r.ajudas.automaticas)}
      ${item('Onde jogou', nomes[r.caminho])}</dl>
    <div class="rolagem" tabindex="0" role="region" aria-label="Alvos da partida ${i + 1}"><table><thead><tr><th scope="col">Alvo</th><th scope="col">Tentativas</th><th scope="col">Encaixou</th>
      <th scope="col">Tempo de cada resposta</th><th scope="col">Diferença em cada erro</th><th scope="col">Ajuda antes</th></tr></thead><tbody>${linhas}</tbody></table></div>
    ${bruto('Ver resumo', r)}${bruto('Ver eventos', lista)}</article>`;
}
function mostrar() {
  byId('registros').innerHTML = partidas.map(cartao).reverse().join('');
}
