// Shared stage definitions and pure checks. All content is local to this module.
export const wardrobe = {
  capa:['Capa','chuva'], guarda:['Guarda-chuva','chuva'],
  bone:['Boné','sol'], chapeu:['Chapéu','sol'],
  casaco:['Casaco','frio'], cachecol:['Cachecol','frio'],
  bota:['Botas','pocas'], galocha:['Galochas','pocas'],
  luva:['Luvas','maos'], bolso:['Bolso de lã','maos']
};
export const forecast = {
  chuva:['Chuva','Cubra a cabeça e os ombros para ficar longe dos pingos.'],
  sol:['Sol forte','Uma aba pode fazer sombra no rosto.'],
  frio:['Frio','Escolha algo quentinho para o pescoço ou o corpo.'],
  pocas:['Poças','O que protege os pés na água?'],
  maos:['Mãos frias','O que pode aquecer os dedos?']
};
const skies=[
  ['chuva','frio'],['frio','sol'],['sol','pocas'],
  ['pocas','chuva'],['chuva','maos'],['maos','frio']
];
export function rotate(list,i) {
  const offset=i%list.length;
  return [...list.slice(offset),...list.slice(0,offset)];
}
export function missing(needs,items){
  return needs.filter(key=>!items.some(item=>wardrobe[item]?.[1]===key));
}
export function repack(items,needs){
  return items.filter(item=>needs.includes(wardrobe[item]?.[1]));
}
export function weather(level,round) {
  const i=round%skies.length;
  const needs=skies[i].slice(0,level===1?1:2);
  const stock=Object.keys(wardrobe);
  const valid=needs.map((key,j)=>repack(stock,[key])[(i+j)%2]);
  const extra=stock.filter(k=>!needs.includes(wardrobe[k][1]));
  const options=level===1?[valid[0],extra[i%extra.length]]:
    [...valid,repack(stock,[needs[0]])[(i+1)%2],extra[i%extra.length]];
  return {needs, options: rotate(options,i+1)};
}

export const tools={
  regador:['Regador','Leva água às plantas.'],mangueira:['Mangueira','Leva água de uma torneira.'],
  pa:['Pá','Abre a terra.'],enxada:['Enxada','Solta a terra.'],
  pincel:['Pincel','Espalha tinta.'],rolo:['Rolo','Cobre uma parede com tinta.'],
  colher:['Colher','Mistura a sopa.'],foue:['Batedor','Mistura ingredientes.'],
  vassoura:['Vassoura','Varre as folhas.'],ancinho:['Ancinho','Junta folhas no jardim.'],
  fita:['Fita métrica','Mede comprimentos.'],regua:['Régua','Mede objetos pequenos.']
};
export const jobs=[
  ['regar','O que ajuda a regar as mudas?','A água chegou às raízes.','planta',['regador','pa','mangueira','rolo']],
  ['cavar','O que ajuda a abrir um buraco na terra?','A terra está pronta para a semente.','terra',['regador','pa','enxada','ancinho']],
  ['pintar','O que espalha tinta na parede?','A parede ganhou cor.','parede',['vassoura','rolo','regua','pincel']],
  ['mexer','O que ajuda a mexer a sopa?','A sopa ficou bem misturada.','panela',['foue','fita','colher','pincel']],
  ['juntar','O que ajuda a juntar as folhas?','As folhas formaram um montinho.','folhas',['enxada','vassoura','ancinho','regador']],
  ['medir','Como medir o comprimento do lápis?','O lápis mede dez centímetros.','lapis',['fita','ancinho','regua','colher']]
].map(([id,prompt,done,art,choices],i)=>({id,prompt,done,art,choices,accept:Object.keys(tools).slice(2*i,2*i+2)}));
export function canUse(action,id){
  return jobs.some(job=>job.id===action&&job.accept.includes(id));
}

// In the final level one tray serves both jobs. The first tool stays at its station.
export function toolTray(level,index,delivered) {
  const {choices}=jobs[index];
  if(level===1) return choices.slice(0,2);
  if(level===2) return rotate(choices,index);
  const start=index-index%2;
  const [a,b]=jobs[start].accept, [c,d]=jobs[start+1].accept;
  return rotate([a,c,b,d],start).filter(key=>key!==delivered);
}

const types=['barco','balão','peixe'], patterns=['listras','bolinhas','sem estampa'];
const cards=types.flatMap((tipo,t)=>['pequeno','grande'].flatMap((tamanho,n)=>
  patterns.map((estampa,e)=>({tipo,tamanho,estampa,cor:['azul','laranja','verde'][(t+n+e)%3]}))));
export const matches=(piece,clues)=>Object.entries(clues).every(([key,value])=>piece[key]===value);
export function uniqueChoice(list,clues) {
  const solutions=list.filter(c=>matches(c,clues));
  return solutions.length===1?solutions[0]:null;
}
export function lineRound(level,i){
  const goal=cards[i*7%18];
  const {tipo,tamanho,estampa}=goal;
  let clues, choices;
  if(level===1){
    clues={tamanho};
    choices=cards.filter(c=>c.tipo===tipo&&c.estampa===estampa);
  }else if(level===2){
    clues={tipo,estampa};
    choices=cards.filter(c=>c.tamanho===tamanho&&(c.tipo===tipo || c.estampa===estampa)).slice();
    choices.splice(choices.findIndex(c=>c.tipo!==tipo),1);
  }else{
    clues={tipo,tamanho,estampa};
    choices=[goal,
      cards.find(c=>c.tipo===tipo&&c.tamanho===tamanho&&c.estampa!==estampa),
      ...cards.filter(c=>c.tipo!==tipo&&c.tamanho===tamanho&&c.estampa===estampa),
      ...cards.filter(c=>c.tipo===tipo&&c.tamanho!==tamanho).sort((a,b)=>Number(b.estampa===estampa)-Number(a.estampa===estampa)).slice(0,2)
    ];
  }
  if(!uniqueChoice(choices,clues)) throw Error('A rodada precisa de uma única solução.');
  return {clues,cards:rotate(choices,i+1)};
}

export const words=[
  ['bola','BOLA'],['arara','ARARA'],['pao','PÃO'],['sol','SOL'],
  ['mala','MALA'],['casa','CASA'],['lua','LUA'],['livro','LIVRO'],
  ['peixe','PEIXE'],['gato','GATO'],['barco','BARCO'],['maca','MAÇÃ']
];
export const stamps=word=>[...word.normalize('NFC')].map((char,id)=>({char,id}));
export function printWord(word,tiles){
  return tiles.every(Boolean)&&new Set(tiles.map(c=>c.id)).size===tiles.length&&
    tiles.map(c=>c.char).join('')===word.normalize('NFC');
}

export const lenses=[['visao','Visão'],['tato','Tato'],['olfato','Olfato'],['audicao','Audição'],['paladar','Paladar']];
export const fruits=[
  ['laranja','Laranja','Alaranjada e redonda','Casca com furinhos','Perfume cítrico','Esguicho ao espremer','Doce ou azeda'],
  ['maca','Maçã','Vermelha com cabinho','Casca fina e lisa','Cheiro suave de fruta','Croc ao partir','Doce ou ácida'],
  ['banana','Banana','Amarela e curva','Polpa macia','Aroma doce quando madura','Som baixo ao descascar','Doce quando madura'],
  ['melancia','Melancia','Verde com listras','Casca lisa e dura','Aroma leve e fresco','Ploc ao abrir','Doce e suculenta'],
  ['morango','Morango','Vermelho com pontinhos','Pequenas saliências','Perfume doce','Quase sem som ao cortar','Doce ou azedinho'],
  ['uva','Uva','Roxas em um cacho','Pele lisa e fina','Perfume delicado','Estalo ao soltar do cacho','Doce ou ácida']
];
export function explore(visited,ids,key){
  return key?[...new Set([...visited,...ids.map(id=>id+'-'+key)])]:visited;
}

export const rooms=['Sala','Quarto','Cozinha','Banheiro'];
export const targets=[
  ['estante','Estante',0],['caixa','Caixa de brinquedos',0],
  ['prateleira','Prateleira',1],['cama','Cama',1],
  ['fruteira','Fruteira',2],['armario','Armário',2],
  ['pia','Pia',3],['toalheiro','Toalheiro',3]
];
export const objects=[
  ['livro','livro','Guardar para ler depois.',['estante','prateleira']],
  ['bola','bola','Juntar aos outros brinquedos na caixa.',['caixa']],
  ['gato','gatinho de pelúcia','Guardar na caixa ou deixar na cama.',['caixa','cama']],
  ['almofada','almofada','Deixar na cama para descansar.',['cama']],
  ['barco','barco de brinquedo','Guardar na caixa de brinquedos.',['caixa']],
  ['vaso','vasinho','Enfeitar a estante ou a prateleira.',['estante','prateleira']],
  ['maca','maçã','Guardar junto das outras frutas.',['fruteira']],
  ['panela','panela','Guardar no armário da cozinha.',['armario']],
  ['escova','escova','Deixar perto da torneira.',['pia']],
  ['toalha','toalha','Pendurar para secar.',['toalheiro']],
  ['banana','banana','Guardar junto das outras frutas.',['fruteira']],
  ['sabonete','sabonete','Deixar perto da torneira.',['pia']]
];
export function putAway(placements,id,target){
  const obj=objects.find(([key])=>key===id);
  return obj?.[3].includes(target)?{...placements,[id]:target}:placements;
}

const strip=(open,setup,action,actionName,altAction,ends)=>({
  open, setup, action, actionName, altAction,
  ends:ends.map(([text,art])=>({text,art}))
});
export const films=[
  strip(false,['Uma muda no vaso.','vaso'],['O regador virou.','virou'],'Virar o regador','Empilhar blocos',
    [['A água cai na terra.','rega'],['A água sobe para o céu.','ceu']]),
  strip(false,['Uma bola no banco.','banco'],['A bola passou da borda.','borda'],'Rolar a bola','Jogar a bola para cima',
    [['A bola cai no chão.','chao'],['A bola fica no ar.','ar']]),
  strip(false,['A janela está fechada.','fechada'],['Uma mão abre a janela.','abriu'],'Abrir a janela','Fechar a janela',
    [['O vento mexe a cortina.','vento'],['A janela vira uma porta.','porta']]),
  strip(true,['Dois amigos no jardim.','dupla'],['Cris oferece a bola a Duda.','oferta'],'','',
    [['Duda aceita a bola.','aceita'],['Duda prefere ler.','leitura'],['Não sei ainda.','oferta']]),
  strip(true,['Duda trouxe um livro.','historia'],['Cris pede para ouvir a história.','pede'],'','',
    [['Duda lê com Cris.','juntos'],['Duda prefere ler a sós.','solo'],['Não sei ainda.','pede']]),
  strip(true,['Cris cuida do jardim.','horta'],['Duda oferece ajuda.','ajuda'],'','',
    [['Os dois regam as plantas.','dois'],['Cris prefere regar sem ajuda.','uma'],['Não sei ainda.','ajuda']])
];
export function endFrame(strip,index){
  return strip.open||index===0?strip.ends[index]??null:null;
}
