import { picture } from './rules.mjs';

export const fabrics = [
  ['Sol', '#f4c464',''],
  ['Lago', '#68bfb5',''],
  ['Goiaba','#f48770',''],
  ['Listras','#9380b6','<path d="M-4 4L4 -4M0 24L24 0M20 28L28 20" stroke="#dfd4ed" stroke-width="7"/>'],
  ['Bolinhas','#447faf','<circle cx="6" cy="6" r="4" fill="#c9ecf0"/><circle cx="18" cy="18" r="4" fill="#c9ecf0"/>']
];
export function defs(prefix) {
  return '<defs>'+fabrics.map(([,base,detail],i)=>`<pattern patternUnits="userSpaceOnUse" width="24" height="24" id="${prefix}tex${i}"><rect width="24" height="24" fill="${base}"/>${detail}</pattern>`).join('')+'</defs>';
}
export const templates=[
  {name:'Pipa',areas:[
    ['Lado esquerdo','M117 151L288 23L289 158Z'],
    ['Lado direito','M288 23L449 162L289 158Z'],
    ['Ponta','M117 151L449 162L285 305Z']],
    detail:`<path d="M285 305Q319 368 400 296T528 259" stroke="#815835" stroke-width="6" fill="none"/>
      <path d="M336 304L357 317L377 299L382 337L357 324L341 341ZM436 242L461 255L482 234L485 269L459 260L441 278Z" stroke="#79503c" stroke-width="4" fill="#f59370"/>`},
  {name:'Barco',areas:[
    ['Vela menor','M107 217L268 66V217Z'],['Vela maior','M286 217V24L482 217Z'],
    ['Casco','M81 233H519L458 310H160Z']],
    detail:'<path d="M60 320q30 -20 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0" fill="none" stroke="#5ca7b4" stroke-width="10"/>'},
  {name:'Flor',areas:[
    ['Pétalas','M303 52C364 -24 434 44 389 85C474 126 404 198 353 167C333 237 251 216 248 170C183 207 136 111 209 88C164 29 253 -10 303 52Z'],
    ['Miolo','M300 70A43 43 0 1 1 299.9 70Z'],
    ['Folhas','M300 285Q355 197 457 222Q410 333 300 311Q165 328 139 217Q243 198 300 285Z']],
    detail:'<path d="M300 215V326M300 303L378 264M300 303L225 264" stroke="#5a8961" stroke-width="8"/>'},
  {name:'Casa',areas:[
    ['Parede','M143 147H456V318H143Z'],['Telhado','M89 150L286 19L512 150Z'],
    ['Porta','M261 318V234A44 44 0 0 1 349 234V318Z']],
    detail:'<path d="M166 192h54v59h-54zM383 192h54v59h-54z" fill="#add9dd" stroke="#705038" stroke-width="6"/><circle cx="324" cy="265" r="7" fill="#7d5740"/>'},
  {name:'Borboleta',areas:[
    ['Asa esquerda','M295 153Q44 -80 89 130Q99 177 152 193Q36 333 200 317Q264 298 295 218Z'],
    ['Asa direita','M305 153Q556 -80 511 130Q501 177 448 193Q564 333 400 317Q336 298 305 218Z'],
    ['Corpo','M300 98C351 98 332 302 300 302C268 302 249 98 300 98Z']],
    detail:'<path d="M299 100Q283 41 255 36M301 100Q317 41 345 36" stroke="#714e3b" stroke-width="7" fill="none"/><circle cx="290" cy="139" r="5"/><circle cx="310" cy="139" r="5"/>'},
  {name:'Sorvete',areas:[
    ['Casquinha','M195 155H405L300 337Z'],['Bola esquerda','M306 129A83 83 0 1 1 305.9 129Z'],
    ['Bola direita','M454 129A83 83 0 1 1 453.9 129Z']],
    detail:'<path d="M252 216L310 301M287 215L331 275M324 215L284 271M362 215L300 304" stroke="#c08c53" opacity=".7" stroke-width="7"/>'}
];
const cloud = (x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M15 47C-8 45 0 15 23 22C31 -9 71 -5 75 22C112 6 121 48 92 48Z" fill="#fffae7"/></g>`;
const tree = (x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">
  <path d="M0 0Q-60 0 -44 -51Q-56 -96 -13 -101Q31 -137 48 -77Q85 -20 0 0" fill="#438b70"/>
  <path d="M0 50V-65M0 -10L25 -41M0 -25L-23 -53" fill="none" stroke="#915236" stroke-width="10" stroke-linecap="round"/>
  <g fill="#ffa964"><circle cx="-20" cy="-72" r="9"/><circle cx="27" cy="-61" r="10"/><circle cx="-24" cy="-25" r="8"/></g></g>`;
const sky=`<rect width="600" height="360" fill="#a8dce5"/>
 <circle cx="489" cy="72" r="42" fill="#ffd874"/>${cloud(33,28,.95)}${cloud(275,64,.7)}
 <path d="M0 177Q82 66 231 146T450 133T600 99V360H0Z" fill="#91bc85"/>
 <path d="M0 200Q106 142 364 205T600 170V360H0Z" fill="#b7d286"/>`;
const house=(x,y,k,color)=>`<g transform="translate(${x} ${y}) scale(${k})">
  <rect x="-66" y="-88" width="132" height="115" rx="8" fill="${color}"/>
  <path d="M-79 -76L0 -151L80 -76Z" fill="#c76045" stroke="#ae503d" stroke-width="9" stroke-linejoin="round"/>
  <rect x="-18" y="-28" width="37" height="55" rx="8" fill="#945637"/>
  <path d="M-52 -57h28v33h-28zM28 -57h28v33h-28z" fill="#52869a" stroke="#fff8de" stroke-width="7"/>
  <circle cy="-100" r="13" fill="#ffde89"/></g>`;
export const scenes=[
  {name:'Praça',art:sky+house(146,199,.85,'#ffc76d')+house(292,182,1.08,'#f9d9a0')+
    house(427,195,.79,'#f4aaa0')+tree(44,194,.8)+tree(530,207,.94)+
    `<path d="M294 215Q151 293 280 360H455Q251 286 303 215Z" fill="#f0cd91"/>
    <path d="M64 283H190M77 253H175M85 268V313M163 268V313" stroke="#ab693f" stroke-width="14" stroke-linecap="round"/>
    <path d="M408 289Q469 200 570 288Q539 323 413 323Z" fill="#76ad64"/>
    <g fill="#ef754b"><circle cx="460" cy="277" r="14"/><circle cx="501" cy="292" r="16"/><circle cx="526" cy="265" r="12"/></g>`},
  {name:'Lago',art:sky+tree(92,110,.83)+tree(577,124,.8)+
    `<path d="M0 141Q110 188 260 158T600 149V360H0Z" fill="#54adbf"/>
    <path d="M94 208h298L331 273H142Z" fill="#944933"/>
    <path d="M248 213V35" stroke="#814827" stroke-width="10"/>
    <path d="M262 41L391 192H262Z" fill="#fdf2c9"/><path d="M230 75L116 189H230Z" fill="#ef8059"/>
    <path d="M27 286q40 -16 80 0t80 0M183 323q40 -16 80 0t80 0M345 245q42 -11 84 0" stroke="#cff4ea" stroke-width="12" fill="none" stroke-linecap="round"/>
    <ellipse cx="512" cy="287" rx="71" ry="23" fill="#478c67"/><path d="M512 289Q457 286 460 249Q486 245 501 264Q505 235 523 234Q534 243 535 259Q550 245 570 252Q556 291 512 289" fill="#ffb7ad"/>`},
  {name:'Pomar',art:sky+tree(289,135,.8)+tree(99,207,1.35)+tree(481,184,1.2)+
    `<g stroke="#ffefd0" stroke-linecap="round" stroke-width="12"><path d="M0 249L600 213M0 284L600 246M26 238V307M103 233V302M181 225V301M420 212V275M499 201V263M568 198V257"/></g>
    <path d="M205 238Q268 94 354 238" fill="none" stroke="#9c5d37" stroke-width="12"/>
    <circle cx="237" cy="227" r="36" fill="#c65239"/><circle cx="324" cy="220" r="34" fill="#f9c255"/><circle cx="283" cy="214" r="30" fill="#e58352"/>
    <path d="M181 228H379L353 329H197Z" fill="#c48643"/><path d="M191 251H359M198 283H354M202 310H350" stroke="#e6b976" stroke-width="13"/>
    <circle cx="471" cy="303" r="26" fill="#d85d4c"/><circle cx="141" cy="315" r="19" fill="#f3be4d"/>`},
  {name:'Serra',art:sky+`<path d="M0 220L152 37L294 222Z" fill="#628c91"/>
    <path d="M154 221L334 12L513 220Z" fill="#47757d"/>
    <path d="M152 37L104 96L146 80L173 98L193 88ZM334 12L263 96L310 75L330 101L368 71L399 87Z" fill="#fff9df"/>
    <path d="M275 180L205 360H501L368 188Z" fill="#74bdca"/>
    <path d="M145 298Q273 157 442 283" fill="none" stroke="#9c6343" stroke-width="30"/>
    <path d="M145 286Q273 145 442 271" fill="none" stroke="#e0ab6e" stroke-width="22" stroke-dasharray="21 4"/>`+
    tree(47,252,.98)+tree(108,278,.64)+house(515,236,.92,'#e9bb74')}
];
export function linePath(points) {
  return points.map(p=>p.join(',')).join(' ')+(points.length===1?' '+points[0].join(','):'');
}
export function artwork(data,prefix,interactive=false) {
  const {colors,lines}=picture(data.operacoes);
  const template=templates[data.molde];
  const areas=template.areas.map(([,d],i)=>
    `<path ${interactive?'data-region="'+i+'"':''} d="${d}" stroke="#785740" stroke-width="7" stroke-linejoin="round" fill="${colors[i]==null?'#fffef7':'url(#'+prefix+'tex'+colors[i]+')'}"/>`).join('');
  const trails=lines.map(op=>`<polyline points="${linePath(op.points)}" stroke="${fabrics[op.fabric][1]}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return defs(prefix)+`<rect width="600" height="360" fill="#e5f2e5"/>${cloud(12,42,.66)}${cloud(472,99,.96)}
    <path d="M0 340Q75 272 168 360H0" fill="#9dc990"/><path d="M456 360Q533 280 600 315V360" fill="#96c8b6"/>
    ${areas}<g pointer-events="none">${template.detail}${trails}</g>`;
}
