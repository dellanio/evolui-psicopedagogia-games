// Cut-paper shapes in a 100-unit frame. All names and colours are local constants.
const ink='#593e32', cream='#fff5cf', teal='#498d79', mint='#96c875', sun='#ffc755',
  coral='#e96e4e', blue='#61aac9', brown='#b77849', lilac='#a792c9', none='none';
export const p=(d,fill=none,stroke=ink,w=2.6)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
export const c=(x,y,r,f,s=ink,w=2.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
export const r=(x,y,a,b,h,f,s=ink,w=2.6)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${h}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
export const g=(x,y,scale,shapes,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${shapes}</g>`;
export const svg=(content,w=100,h=100,cls='v-icon')=>`<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
export const shadow=(x,y,w,h=6)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#553920" opacity=".17"/>`;
const twig=p('M47 30Q46 18 38 9',none,ink,5)+p('M47 24Q48 4 72 8Q69 29 47 24',mint);
const sparkle=p('M29 45Q30 37 37 36',none,cream,5);
const fruit=f=>p('M49 30Q10 12 12 52Q18 101 50 87Q89 99 89 45Q84 16 49 30Z',f)+twig+sparkle;
const pipe=(d,f=sun,w=9)=>p(d,none,ink,w+4)+p(d,none,f,w);
const foliage=p('M48 54V23',none,teal,5)+p('M47 46Q13 45 14 17Q48 16 47 46M49 35Q48 8 83 9Q81 36 49 35',mint)+p('M32 30L45 43M68 18L51 33',none,teal,3);
const handle=p('M19 51C-4 15 31 15 34 40',none,ink,10)+p('M19 51C-4 15 31 15 34 40',none,teal,5);
const sunDisk=c(50,50,25,sun,'#af622d',3)+Array.from({length:10},(_,i)=>g(50,50,1,p('M0 35V43',none,'#d68a31',5),i*36)).join('')+sparkle;
const cloud=p('M16 61C-7 54 6 25 24 31C27 0 68 3 72 30C99 23 107 62 80 61Z','#fffef0','#557c8b',3);
const boot=f=>p('M18 10H66L64 56Q93 57 92 79L83 86H20Z',f)+r(14,10,55,14,4,cream)+r(16,78,77,12,5,brown)+p('M28 32V57',none,cream,5);
const toolBlade=p('M30 46L75 50Q89 78 53 96Q19 81 30 46',blue)+p('M51 49L53 77',none,cream,4);
const stars=Array.from({length:5},(_,i)=>c(24+13*i,53-Math.abs(i-2)*3,2.5,cream,none)).join('');
const pot=p('M14 55L24 89Q49 95 77 89L87 55Z',coral)+r(9,48,82,15,4,'#fa9c70')+p('M23 72H78',none,cream,4);
const shelf=r(9,65,82,13,3,brown)+p('M19 78v12l14-12M80 78v12L67 78',brown)+[teal,coral,sun,blue].map((f,i)=>r(17+16*i,21+i%2*9,15,43-i%2*9,3,f)+r(20+16*i,51,8,4,1,cream,none)).join('');
const book=p('M8 16Q25 9 50 21Q71 10 92 16V84Q76 76 50 89Q24 77 8 84Z',teal)+p('M15 9Q38 6 50 18Q67 7 85 10V74Q67 69 50 81Q31 70 15 74Z',cream)+p('M50 19V79M23 28L39 30M23 39L40 42M60 44L76 41M60 55L76 51',none,brown,3);
const pillow=p('M11 21Q9 11 26 21Q55 10 77 19Q92 9 89 30Q94 49 89 68Q96 86 77 78Q50 87 25 78Q3 85 12 66Q6 48 11 21Z',lilac)+p('M21 30L30 36M21 68L30 63M79 31L70 36M78 68L70 64',none,cream,4)+c(50,49,5,cream);
const art={
  sol:sunDisk,
  chuva:cloud+[18,47,76].map(x=>p(`M${x} 71l-5 14`,none,'#3884af',6)).join(''),
  frio:[0,60,120].map(a=>g(50,50,1,p('M0 -43V43M-11 -31L0 -21L11 -31M-11 31L0 21L11 31',none,'#3884af',5),a)).join(''),
  pocas:p('M7 65Q11 54 37 56Q63 32 92 61Q101 81 42 81Q3 81 7 65',blue)+p('M18 66Q33 58 56 61',none,cream,4)+p('M56 7Q29 45 55 47Q81 42 56 7',blue),
  maos:g(0,12,.8,bootHand(blue))+g(56,3,.42,[0,60,120].map(a=>g(50,50,1,p('M0 -43V43M-11 -31L0 -21L11 -31M-11 31L0 21L11 31',none,'#277da1',6),a)).join('')),
  capa:p('M29 36Q17 7 50 6Q82 6 72 36L95 77Q47 99 6 77Z',sun)+p('M32 29Q48 17 67 29Q48 44 32 29',coral)+p('M50 38V84M22 70L36 74M64 74L77 70')+[49,62,75].map(y=>c(57,y,2,ink)).join(''),
  guarda:pipe('M50 9V79Q51 99 35 89Q29 86 29 79',brown,4)+p('M5 51Q9 12 50 14Q91 15 95 52Q78 42 67 54Q51 46 35 54Q24 43 5 51Z',coral)+p('M35 53Q34 21 50 14Q69 20 67 53Q52 45 35 53',sun),
  chapeu:p('M22 55Q11 14 43 22Q50 28 58 22Q86 16 78 55Z',sun)+r(21,46,58,14,4,teal)+p('M9 59Q51 55 90 59Q111 81 48 81Q-8 80 9 59Z',sun)+p('M18 68H71',none,cream,4),
  bone:p('M11 62Q14 14 50 20Q84 19 84 62L38 67Z',blue)+p('M44 21Q71 25 61 61M14 62Q89 56 94 70Q85 85 47 68Z',coral)+c(42,20,5,coral)+c(38,44,9,cream),
  casaco:p('M35 16L12 30L5 71L22 78L30 47L24 91H75L71 47L80 77L97 71L88 30L66 16Z',teal)+p('M34 10L50 22L64 10L72 24L50 35L28 24Z',cream)+p('M50 35V89M30 65L42 70M59 71L70 64',none,cream,4),
  cachecol:p('M43 37L32 84L52 90L62 38M60 37L68 78L88 73L78 31',coral)+r(9,13,75,32,15,sun)+p('M27 17L20 40M45 17L38 40M63 17L56 40M37 74L53 78M68 65L84 61',none,cream,5),
  bota:g(2,4,.77,boot(coral))+g(25,20,.76,boot(coral)),
  galocha:g(1,4,.8,boot(sun))+g(25,19,.76,boot(sun)),
  luva:g(5,4,.78,bootHand(coral))+g(40,25,.73,bootHand(sun)),
  bolso:r(10,29,80,48,23,lilac)+p('M23 30Q13 53 23 75M77 30Q86 53 77 75',none,cream,7)+stars,
  regador:handle+p('M58 48L88 20L94 28L66 73Z',teal)+r(17,37,51,48,9,'#70bb9b')+r(14,31,58,12,5,teal)+p('M79 16L96 29',none,ink,7)+c(41,63,10,cream),
  mangueira:pipe('M83 87C57 86 13 89 14 48C10 5 72 10 73 46C73 77 33 77 33 46C33 18 59 43 74 24',teal,10)+g(65,20,1,r(0,0,26,14,3,sun),-35),
  pa:toolBlade+pipe('M51 58V23',brown,7)+r(32,5,37,18,7,coral)+r(40,11,21,5,2,cream,none),
  enxada:g(6,0,1,pipe('M20 85L60 18',brown,9)+p('M49 18L68 8L85 52L53 61Z',blue)+p('M54 53L80 46',none,cream,4)),
  pincel:g(-2,28,.8,g(5,-13,1.2,p('M31 11L72 10L73 45L32 45Z',sun)+p('M31 12L72 10L73 24Q62 16 55 23Q38 27 31 20Z',coral)+p('M42 45Q56 37 62 45L59 85Q58 100 45 90Z',brown)+r(30,37,45,15,4,blue)+c(52,83,3,cream),-22)),
  rolo:pipe('M77 25H90V47H50V63',blue,4)+r(7,9,70,30,9,coral)+r(39,56,22,37,7,teal)+p('M17 16H60',none,cream,4),
  colher:g(2,-6,1,pipe('M55 42L21 90',brown,10)+g(71,36,1,'<ellipse rx="18" ry="28" fill="#dc985d" stroke="#593e32" stroke-width="3"/>',38)+p('M65 23Q55 30 59 42',none,cream,4)),
  foue:g(8,-3,.98,pipe('M50 58L16 91',teal,12)+p('M42 58Q30 8 65 12Q92 9 82 39Q75 64 42 58Q97 21 69 17Q49 20 42 58Z',none,'#426d88',4)),
  vassoura:pipe('M83 7L44 53',brown,8)+p('M28 43Q54 35 61 63L53 95L5 72Z',sun)+p('M27 47L59 62',none,coral,8)+p('M25 61L16 77M39 66L32 83M48 71L44 89'),
  ancinho:pipe('M50 9V57',brown,8)+[16,33,50,67,84].map(x=>pipe('M'+x+' 60v25',blue,5)).join('')+r(10,49,80,15,5,teal),
  fita:r(35,66,60,17,3,sun)+p('M69 67V75M79 67V78M88 67V75')+c(40,49,34,teal)+c(40,49,19,cream)+c(40,49,7,coral),
  regua:g(1,68,1,r(0,0,96,24,3,sun)+Array.from({length:9},(_,i)=>p(`M${8+10*i} 1v${i%2?7:13}`)).join(''),-40),
  vaso:foliage+pot, planta:foliage+pot, terra:p('M6 76Q5 52 21 53Q26 30 48 38Q68 19 77 51Q94 54 95 76Z',brown)+p('M23 63L28 59M62 53H67M44 69L48 67',none,cream,4),
  parede:r(7,13,86,77,5,'#f8d8a1')+p('M8 37H92M8 65H92M31 15V36M73 15V36M54 37V64M32 66V88M70 66V88',none,brown,3),
  panela:r(5,47,90,14,6,ink)+p('M17 40H83V75Q83 89 69 89H31Q17 89 17 75Z',coral)+r(13,34,74,16,8,cream)+r(20,38,60,8,4,sun,none)+p('M32 24Q24 19 34 10M51 28Q43 20 53 8M65 22Q60 16 70 10',none,teal,4),
  lapis:g(0,69,1,r(0,0,83,19,3,sun)+p('M82 0L99 10L82 19Z',cream)+r(0,0,12,19,2,coral)+p('M19 8H76',none,cream,3),-39),
  folha:p('M15 79Q10 19 88 10Q87 86 15 79',mint)+p('M10 91L72 27M35 60V39M47 51L66 50',none,teal,5),
  bola:c(50,50,41,coral)+p('M26 17Q73 50 26 83Q49 95 70 85Q46 44 70 15Q47 5 26 17Z',cream)+p('M13 34Q52 69 88 34Q98 48 88 66Q52 90 13 66Q3 48 13 34Z',blue)+sparkle,
  arara:p('M16 91L46 53L59 70Z',blue)+p('M34 74Q10 13 53 10Q78 6 78 33Q85 87 34 74',coral)+p('M43 44Q28 56 20 78Q48 78 55 60Z',blue)+c(62,32,12,cream)+c(63,29,4,ink)+p('M74 25Q98 24 89 54Q82 42 72 43Z',sun),
  pao:p('M9 66Q6 36 45 21Q78 10 92 42Q101 65 62 78Q16 93 9 66Z','#e8a751')+p('M25 38L41 54M44 27L59 44M64 25L76 37',none,cream,7),
  mala:r(33,11,34,22,6,brown)+r(40,17,20,13,2,cream)+r(5,25,90,61,10,'#d48b52')+r(22,25,10,61,3,sun)+r(68,25,10,61,3,sun)+r(40,46,20,17,2,teal)+p('M12 33H84',none,cream,3),
  casa:r(19,40,62,52,4,cream)+p('M5 47L50 7L95 47Z',coral)+r(43,61,23,31,3,teal)+r(25,56,12,15,2,blue),
  lua:p('M67 11Q39 29 55 56Q68 72 89 62Q79 96 40 88Q-3 72 19 29Q38 3 67 11Z',sun)+c(30,51,5,'#d49733',none)+c(43,71,7,'#d49733',none),
  livro:book,
  gato:p('M16 46L18 11L37 28Q52 24 64 29L84 12L85 47Q100 86 52 89Q0 85 16 46',sun)+p('M23 24L33 32L24 36ZM78 24L69 32L78 36Z',coral,none)+c(36,51,4,ink)+c(64,51,4,ink)+p('M45 63L55 63L50 68Z',coral)+p('M50 69Q44 76 40 70M50 69Q56 76 60 70M29 65L8 60M28 70L8 75M71 65L93 60M72 70L93 75'),
  maca:fruit('#e96654'), laranja:c(49,56,36,'#f69b31')+twig+sparkle+[[51,78],[64,61],[69,70],[58,69],[74,48],[37,72]].map(([x,y])=>c(x,y,1.8,'#ba6527',none)).join(''),
  banana:p('M13 16L22 15Q28 66 78 62L89 49Q101 77 63 88Q11 99 13 16',sun)+p('M23 44Q38 85 81 69',none,cream,5)+r(11,9,13,11,2,brown),
  melancia:p('M7 33H93Q94 90 49 90Q6 88 7 33',teal)+p('M10 33H90Q87 81 50 81Q12 82 10 33',cream,none)+p('M14 33H86Q84 75 50 75Q16 76 14 33',coral,none)+p('M25 40L29 46M46 42V47M71 41L67 46M42 56L44 60M59 56L57 60',none,ink,4),
  morango:p('M10 42Q13 17 49 22Q95 14 88 51Q72 87 49 94Q23 90 10 42Z',coral)+p('M25 18L42 21L47 7L53 21L73 15L62 29L74 37L50 32L29 37L36 28Z',teal)+stars+c(39,68,2,cream,none)+c(59,68,2,cream,none),
  uva:twig+[[50,79],[36,58],[63,57],[24,36],[50,33],[75,35],[47,52]].map(([x,y])=>c(x,y,14,lilac)+c(x-5,y-4,3,cream,none)).join(''),
  visao:p('M4 50Q51-7 96 50Q49 108 4 50Z',cream)+c(50,50,23,teal)+c(50,50,12,ink)+c(44,41,5,cream,none),
  tato:p('M26 53V23Q32 10 39 22V42V13Q44 1 51 12V41V17Q59 7 64 18V44V27Q71 18 77 28V56Q80 99 44 93Q29 92 20 66L9 51Q8 40 19 43Z','#df9863')+p('M29 54Q44 54 44 66'),
  olfato:p('M42 12Q44 44 24 58Q1 81 39 84L72 82Q95 81 82 61Q68 40 60 11','#f2bb83')+p('M28 75Q36 66 44 76Q52 92 59 77Q64 67 74 74',none,ink,4),
  audicao:p('M25 42Q18 5 54 9Q98 16 69 66Q58 74 57 83Q38 107 26 77','#f2bb83')+p('M36 42Q38 13 61 25Q75 37 59 56Q47 72 41 63Q49 48 37 44',none,brown,5),
  paladar:p('M7 38Q25 22 51 30Q76 23 93 38Q73 76 49 72Q15 73 7 38',ink)+p('M7 38Q30 11 51 24Q70 12 93 38Q52 46 7 38',coral)+p('M27 55Q43 50 70 55Q73 93 48 91Q26 92 27 55Z','#f29390')+p('M49 58V72'),
  almofada:pillow,prateleira:shelf,estante:g(6,1,.9,shelf)+g(6,44,.9,r(9,44,82,13,3,brown)+r(16,32,66,10,3,coral)+r(9,-34,6,81,2,brown)+r(85,-34,6,81,2,brown)),
  caixa:c(36,34,21,coral)+r(54,18,28,31,4,teal)+r(7,41,86,48,6,sun)+r(4,37,92,12,4,brown)+r(33,57,34,12,4,cream),
  cama:r(6,17,15,74,5,brown)+r(82,40,13,51,5,brown)+r(9,51,84,26,4,cream)+g(15,29,.33,pillow)+r(43,46,43,31,5,teal)+p('M55 48V74M64 48V74',none,cream,3),
  armario:r(7,9,86,83,5,brown)+r(12,15,36,70,4,'#f2c681')+r(52,15,35,70,4,'#f2c681')+c(39,49,4,teal)+c(61,49,4,teal),
  pia:pipe('M25 44V21Q50 2 53 24',blue,6)+r(41,62,20,31,4,blue)+p('M9 41H91Q89 74 51 73Q12 74 9 41Z',cream)+r(4,37,92,12,6,blue),
  toalheiro:pipe('M11 24H89',brown,6)+r(24,16,50,66,5,blue)+p('M28 67H69M28 74H69',none,cream,3),
  toalha:r(13,15,74,74,5,lilac)+p('M18 64H82M18 74H82',none,cream,4),
  escova:g(12,15,.8,pipe('M24 92L35 20H69',teal,12)+[43,53,63,73].map(x=>pipe('M'+x+' 8v16',cream,6)).join('')),
  sabonete:r(7,36,83,44,19,'#f59d93')+c(29,29,12,cream)+c(49,15,8,blue)+c(72,26,6,cream)+p('M25 54H68',none,cream,4)
};
function bootHand(f){return p('M25 69L10 47Q7 29 24 38L32 45L32 24Q32 0 52 7Q79 3 79 32L76 73Z',f)+r(22,68,58,19,6,cream);}
art.fruteira=g(7,10,.53,art.maca)+g(39,8,.58,art.laranja)+p('M5 52H95Q80 100 50 90Q14 94 5 52',sun)+p('M11 63H89',none,cream,4);
art.folhas=[[-4,13,-9],[40,8,4],[49,60,17],[2,61,-13]].map(([a,b,d])=>g(a,b,.42,art.folha,d)).join('');
export const figure=(type,f=sun)=>{
  if(type==='barco')return p('M7 63H94L78 86Q52 91 25 86Z',f)+p('M46 62V9L11 54H46',cream)+p('M55 53V14L85 53Z',f)+c(50,73,5,cream);
  if(type==='peixe')return p('M22 50L5 25V77ZM22 50Q65 2 94 50Q63 96 22 50Z',f)+p('M67 27Q52 54 67 73M41 43L27 49L41 58',cream)+c(75,45,4,ink);
  return p('M43 62Q38 79 48 84Q54 89 42 97')+p('M44 62Q9 41 25 18Q40-2 65 9Q94 28 58 62L63 70H39Z',f)+sparkle;
};
export function shape(id){
  if(['barco','peixe','balão'].includes(id)) return figure(id,id==='peixe'?blue:coral);
  if(!art[id]) throw Error('Desenho ausente: '+id);
  return art[id];
}
export const icon=id=>svg(shape(id));
export const toy=(id,x,y,w)=>g(x,y,w/100,shape(id));
export function child(i=0,clothes=[]){
  const skin=['#c58251','#875031','#f6be8d'][i%3],hair=['#492e28','#342929','#8a4f35'][i%3];
  const has=k=>clothes.includes(k), coat=has('capa')?sun:has('casaco')?teal:[blue,lilac,coral][i%3];
  const shoes=has('bota')?coral:has('galocha')?sun:brown;
  return shadow(50,126,41)+pipe('M39 91V118M62 91V118','#495f83',12)+r(24,111,21,14,5,shoes)+r(56,111,21,14,5,shoes)+
    pipe('M32 69L15 88M68 69L86 82',coat,12)+c(13,91,7,has('luva')?sun:skin)+c(88,84,7,has('luva')?sun:skin)+
    p('M35 57L65 57L78 99Q50 105 22 99Z',coat)+p('M50 70V92',none,cream,3)+
    c(49,33,32,has('capa')?sun:hair)+(i%3===1?[20,33,48,65,77].map((x,j)=>c(x,17-7*Math.sin(.8*j),11,hair,hair)).join(''):'')+
    c(20,42,8,skin)+c(80,42,8,skin)+c(50,38,28,skin)+p('M22 34Q27 2 61 10Q77 11 80 34Q57 26 49 19Q42 32 22 34Z',hair)+
    c(38,40,3,ink)+c(62,40,3,ink)+p('M44 52Q50 58 56 52',none,ink,2.5)+
    (has('cachecol')?r(25,60,51,12,5,coral)+r(52,66,11,23,4,sun):'')+
    (has('bolso')?r(32,78,37,19,6,lilac):'')+
    (has('bone')?toy('bone',4,-28,92):has('chapeu')?toy('chapeu',2,-39,96):'');
}
