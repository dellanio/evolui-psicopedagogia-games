export const crops = [
  {name:'Cenoura',skin:'#ee8128',inside:'#ffb754',hint:'A casca é laranja e tem risquinhos.'},
  {name:'Beterraba',skin:'#993550',inside:'#dd5e83',hint:'A casca é roxa e as folhas têm talos vermelhos.'},
  {name:'Tomate',skin:'#ce3c2e',inside:'#ff7756',hint:'Procure a casca vermelha e lisa.'},
  {name:'Pepino',skin:'#468143',inside:'#cae394',hint:'Olhe a casca verde com pequenas pintas.'},
  {name:'Cebola',skin:'#b7824a',inside:'#ffedc1',hint:'A casca é dourada e o miolo tem camadas.'},
  {name:'Abóbora',skin:'#4c7152',inside:'#ffb239',hint:'Por fora é verde e tem gomos bem marcados.'},
  {name:'Batata',skin:'#c29056',inside:'#ffe18c',hint:'A casca marrom tem pequenas covinhas.'},
  {name:'Pimentão',skin:'#e8ac24',inside:'#fff188',hint:'A casca amarela tem três barriguinhas.'},
];
export const stories = [
  {name:'A bola azul', icon:'🔵',pages:['Lia levou sua bola azul ao parque.','Davi viu a bola e quis brincar também.','Lia ainda está jogando. O que Davi pode fazer?'],
    ends:[['Combinar a vez','Lia termina a jogada e passa a bola para Davi.','🤝'],['Procurar outro jogo','Davi escolhe a amarelinha e convida Lia para depois.','👣']]},
  {name:'A hora do lanche',icon:'🍎',pages:['Rui e Sara ajudaram na horta.','Chegou a hora de comer as maçãs.','As mãos estão com terra. O que eles podem fazer?'],
    ends:[['Ir até a pia','Na pia, eles lavam as mãos com água e sabão e voltam para a mesa.','🧼'],['Pedir ajuda','Sara chama uma pessoa adulta. Juntos, encontram uma torneira baixa para lavar as mãos.','🚰']]},
  {name:'O lápis verde',icon:'✏️',pages:['Bia está desenhando uma floresta.','Caio procura um lápis para fazer a grama.','Só há um lápis verde. Que ideia os dois podem experimentar?'],
    ends:[['Usar por turnos','Bia faz uma folha, Caio faz a grama e o lápis vai e volta.','🔄'],['Misturar as cores','Caio junta o amarelo e o azul e descobre outro verde.','🎨']]},
  {name:'Chuva no quintal',icon:'🌧️',pages:['Ana e Ivo preparam um piquenique.','O céu escurece e começa a chover.','A toalha ainda está seca. Onde pode ser o piquenique?'],
    ends:[['Armar uma cabana','Os dois estendem a toalha na sala e montam uma cabana de lençóis.','⛺'],['Esperar um pouco','Eles guardam a cesta. Quando o céu clareia, saem para o quintal.','☀️']]},
];
const toys = [['Urso','🧸'],['Bola','⚽'],['Carrinho','🚗'],['Trem','🚂'],['Pato','🦆'],['Barco','⛵']];
export function change(level,round) {
  const before = [...toys.slice(round),...toys.slice(0,round)].slice(0,[0,3,4,6][level]);
  const from = (round*5+1)%before.length;
  if(level===2) before.splice((from+2)%5,0,null);
  const after = [...before];
  if(level===1) after[from]=null;
  else {
    const to = level===2 ? before.indexOf(null) : (from+5-round%4)%6;
    [after[from],after[to]]=[after[to],after[from]];
  }
  return {before,after};
}
export const isChanged = ({before,after},index) => before[index]!==after[index];
export const advance = (pattern, answer, next) =>
  pattern[answer.length]===next ? [...answer,next] : answer;
export const measure = (notes, next) => notes.length>=5 ? notes : [...notes,next];

const sounds = [
  ['Passarinho','🐦','Tenho penas e canto lá no alto.','Meu bico se abre para piar.'],
  ['Sapo','🐸','Pulo de folha em folha na lagoa.','Tenho a pele lisa e faço coaxos.'],
  ['Grilo','🦗','Sou pequeno e canto à noite.','Esfrego as asas para cantar.'],
  ['Trem','🚂','Viajo sobre trilhos.','Levo vários vagões.'],
  ['Carro','🚗','Tenho quatro rodas e uma buzina.','Quem me guia usa um volante.'],
  ['Bicicleta','🚲','Minhas duas rodas giram com as pedaladas.','Tenho uma campainha no guidão.'],
  ['Tambor','🥁','Duas baquetas batem na minha pele.','Meu som é grave, tum, tum.'],
  ['Chocalho','🪇','Tenho sementes que dançam dentro de mim.','Basta me sacudir para escutar.'],
  ['Sino','🔔','Sou de metal e tenho um badalo.','Minha boca fica virada para baixo.'],
].map(([name,icon,hint,detail],id)=>({id,name,icon,hint,detail}));
export const instruments = [...sounds.slice(6),{id:9,name:'Palmas',icon:'👏'}];
export function soundRound(level,round) {
  const i = (round*5)%9;
  const choices = level===1 ? [sounds[i],sounds[(i+4)%9]] : sounds.slice(i-i%3,i-i%3+3);
  const sequence = [sounds[i]];
  if (level===3) sequence.push(choices[(i+1+(round%2))%3]);
  const first = (round*2+Math.floor(round/2)+1)%choices.length;
  return {sequence,choices:[...choices.slice(first),...choices.slice(0,first)]};
}
