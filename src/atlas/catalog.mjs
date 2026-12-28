// Keep the catalog independent of the boards so entering the school stays light.
const rows = [
  ['ninhos', 'Ninhos de Contar', 'Contar os passarinhos que voltaram ao ninho', '🐥', 'contar'],
  ['tatu', 'Cadê o Tatu?', 'Colocar o tatu na posição indicada', '🪴', 'contar'],
  ['correio', 'Correio de Figuras', 'Combinar figuras para dar um recado', '✉️', 'contar'],
  ['pomares', 'Pomares Gêmeos', 'Deixar os dois pomares com a mesma quantidade', '🍎', 'contar'],
  ['ponte-numeros', 'Ponte dos Números', 'Completar a sequência de tábuas da ponte', '🌉', 'contar'],
  ['quitanda', 'Caixa da Quitanda', 'Juntar moedas para pagar a compra', '🪙', 'contar'],
  ['relogio', 'Relógio da Praça', 'Ajustar os ponteiros para o próximo evento', '🕒', 'contar'],
  ['mala', 'Mala de Sol e Chuva', 'Preparar a mala de acordo com o tempo', '🧳', 'vila'],
  ['oficios', 'Quem Usa Isso?', 'Escolher uma ferramenta para cada tarefa', '🔨', 'vila'],
  ['varal', 'Varal de Pistas', 'Encontrar a figura com as pistas do varal', '⛵', 'vila'],
  ['palavras', 'Fábrica de Palavras', 'Usar as letras para montar palavras', '🔤', 'vila'],
  ['sentidos', 'Lupa dos Sentidos', 'Explorar os objetos com os sentidos', '🔍', 'vila'],
  ['sons', 'Quem Fez Esse Som?', 'Descobrir quem está atrás da cortina', '📻', 'quintal'],
  ['batuque', 'Batuque do Quintal', 'Tocar, inventar e repetir batidas', '🥁', 'quintal'],
  ['sombras', 'Teatro de Sombras', 'Descobrir a peça pela sombra no palco', '🔦', 'oficina'],
  ['rampa', 'Rola ou Para?', 'Experimentar formas em uma rampa', '🛝', 'oficina'],
  ['casa', 'Casa de Bolso', 'Escolher onde guardar as coisas da casa', '🏠', 'vila'],
  ['cena', 'Cena Seguinte', 'Experimentar novos caminhos para uma história', '🎭', 'vila'],
  ['metades', 'Oficina de Metades', 'Encontrar a parte que completa o bicho', '🐠', 'oficina'],
  ['retalhos', 'Retalhos da Vila', 'Montar uma paisagem de tecido', '🧵', 'oficina'],
  ['horta', 'Da Horta à Cesta', 'Reconhecer o ingrediente inteiro ou cortado', '🥕', 'quintal', 'mercado'],
  ['finais', 'Histórias de Dois Finais', 'Escolher e rever os caminhos de cada história', '📖', 'quintal', 'emocoes'],
  ['atelie', 'Ateliê de Estampas', 'Criar padrões e decorar peças de tecido', '🎨', 'oficina', 'trilhas'],
  ['mudou', 'O Que Mudou?', 'Descobrir qual brinquedo mudou de lugar', '🧸', 'quintal', 'pares'],
];
const paper = ['#ffe5b5','#d2ede0','#f8d7c7','#d5e9fa','#e9dff5'];
export const atlas = rows.map(([id,title,goal,icon,family,parent],i) =>
  ({id,title,goal,icon,family,parent,color:paper[i%paper.length]}));
export const modeFor = parent => parent && atlas.find(g => g.parent === parent);
