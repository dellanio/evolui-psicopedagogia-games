import { c, g, p, r, shadow, toy, child, svg } from './art.mjs';

const sky=(weather=[])=>r(0,0,600,214,0,weather.includes('chuva')?'#bbd5d8':'#bde3ea','none')+
 p('M0 102Q100 34 218 107Q317 29 463 108Q550 70 600 75V220H0Z','#98c490','none')+
 p('M0 129Q166 87 300 130Q435 92 600 128V220H0Z','#c1d88b','none')+
 [10,64,507,561].map((x,i)=>g(x,101-i%2*13,1,r(3,0,14,52,6,'#c08249','none')+c(10,-18,33,'#519678','none')+c(-5,-26,20,'#84b56a','none'))).join('')+
 p('M0 172Q123 148 235 174T600 161V226H0Z','#9ec974','none')+
 [38,129,405,563].map(x=>p(`M${x} 180l6 8 9-13`,'none','#609553',4)).join('')+
 (weather.includes('sol')?toy('sol',432,8,66):'')+
 (weather.includes('pocas')?toy('pocas',374,122,107):'')+
 (weather.includes('chuva')?Array.from({length:24},(_,i)=>p(`M${20+i*24} ${i*23%70+6}l-6 15`,'none','#6097af',3)).join(''):'')+
 (weather.includes('frio')?toy('frio',442,24,39)+toy('frio',398,58,24):'');
export function outside(person,needs,packed,out){
 const wear=out?packed:[];
 return svg(sky(needs)+
   (!out?r(8,5,584,197,14,'none','#b47c4e',18)+p('M170 8V203M451 8V203','none','#c79863',13):'')+
   toy('mala',121,92,114)+g(246,47,1.1,child(person,wear))+
   (wear.includes('guarda')?p('M346 138L317 45','none','#563923',5)+g(230,-9,1.64,p('M6 37Q48-20 94 37Q78 29 68 37Q52 29 36 37Q24 29 6 37','#ed7354')+p('M36 37Q34 13 50 9Q71 13 68 37Q52 29 36 37','#ffcc58')):'')+
   (out?wear.map((k,j)=>toy(k,375+(j%2)*54,96+Math.floor(j/2)*48,46)).join(''):''),600,210,'v-picture');
}
const stream=(x,y)=>g(x,y,1,[0,12,24,36].map((v,i)=>p(`M${v} ${i%2*9}l-5 11`,'none','#177cac',5)).join(''));
export function workshop(job,person,choice){
 const id=job.id;
 const effect={
   regar:stream(364,65),
   cavar:shadow(393,133,28,11),
   pintar:r(356,76,41,58,2,'#448d7a','none'),
   mexer:p('M360 108Q381 91 417 107','none','#ce7037',5),
   juntar:toy('folha',365,93,69),
   medir:g(339,106,.88,toy('regua',0,0,96),39)
 };
 const use={regar:[293,7,.77,22],cavar:[334,36,.85,20],pintar:[302,37,.68,4],mexer:[326,22,.85,0],juntar:[293,37,.86,0],medir:[333,104,.94,39]};
 const [x,y,s,a]=use[id];
 const workplace=['regar','cavar','juntar'].includes(id)?sky():r(0,0,600,213,0,'#b1d3c3','none')+r(441,12,123,89,12,'#fff3d6','#977748',6)+toy('sol',473,18,64)+p('M0 116H600','none','#629280',12);
 return svg(workplace+g(100,17,1.44,child(person))+r(0,145,600,74,0,'#e6ae69','none')+
   p('M0 152H600M0 179H600M28 194H112M415 194H550','none','#ba844c',3)+shadow(390,161,71)+
   toy(job.art,333,51,117)+(choice?effect[id]+g(x,y,s,toy(choice,0,0,100),a):''),600,210,'v-picture');
}
export function room(index){
 const palettes=[['#b7d8c8','#e69a65'],['#d4c9e0','#c99b66'],['#f6dda0','#be8950'],['#bee4e8','#89bcb9']];
 const [wall,floor]=palettes[index];
 return svg(r(0,0,610,230,0,wall,'none')+
  Array.from({length:18},(_,i)=>p(`M${i*36} 0v171`,'none','#fff5dd',2)).join('')+
  (index>1?[0,1,2,3,4].map(k=>p(`M0 ${k*35}h610`,'none','#fff5dd',2)).join(''):'')+
  r(0,162,610,70,0,floor,'none')+
  p('M0 159H610','none','#f9e8bf',9)+shadow(301,200,210,19)+
  r(249,14,112,108,24,'#a8d7dd','#ae734d',6)+
  toy(index===1?'lua':'sol',274,18,61)+
  p('M305 19V120M251 75H360','none','#fff2d6',6)+toy(['vaso','gato','panela','toalha'][index],273,122,68),610,230,'v-picture');
}

function actor(x,who,item){
 return g(x,30,1.28,child(who))+(item?toy(item,x+57,113,63):'');
}
export function film(art){
 const friends=(a,b)=>actor(141,1,a)+actor(323,2,b);
 const acts={
   vaso:toy('vaso',288,76,115)+toy('regador',132,96,94),
   virou:toy('vaso',288,76,115)+g(224,6,.99,toy('regador',0,0,100),23),
   rega:toy('vaso',288,76,115)+g(224,6,.99,toy('regador',0,0,100),23)+stream(296,69)+stream(293,90),
   dupla:friends('bola',null),oferta:friends()+toy('bola',259,80,74),aceita:friends(null,'bola'),leitura:friends('bola','livro'),
   historia:actor(323,2,'livro'),pede:friends(null,'livro'),juntos:friends()+toy('livro',226,86,142),solo:actor(331,2,'livro')+actor(47,1,'bola'),
   horta:actor(156,1,'regador')+toy('vaso',284,89,106),
   ajuda:actor(136,1,'regador')+toy('vaso',269,90,108)+actor(382,2),
   dois:friends('regador','regador')+toy('vaso',276,123,84)+stream(274,134),
   uma:actor(141,1,'regador')+toy('vaso',269,90,108)+stream(278,129)
 };
 if(['banco','borda','chao'].includes(art)){
   const [x,y]={banco:[178,22],borda:[334,46],chao:[382,125]}[art];
   return svg(sky()+r(132,100,23,89,5,'#a7754e')+r(282,100,23,89,5,'#a7754e')+r(103,89,224,23,6,'#e6b476')+toy('bola',x,y,72),600,215,'v-picture');
 }
 if(['fechada','abriu','vento'].includes(art)){
   return svg(sky(['sol'])+p('M0 0H170V218H0ZM430 0H600V218H430Z','#ffe6bf','none')+
    r(168,7,264,194,8,'none','#99633c',14)+
    (art==='fechada'?p('M177 14H424V194H177Z','#e6f0f6a1','none')+p('M300 11V198','none','#99633c',13):'')+
    p(art==='vento'?'M117 0Q123 150 261 160L221 200Q98 175 65 0Z':'M67 0L47 187Q106 215 145 181L121 0Z','#ed8a71')+
    (art==='abriu'?toy('tato',320,104,85):'')+
    (art==='vento'?p('M393 66Q283 37 248 90Q219 130 258 135Q284 138 282 109M397 98Q336 83 310 129','none','#fffaf0',8):''),600,215,'v-picture');
 }
 return svg(sky()+acts[art],600,215,'v-picture');
}
