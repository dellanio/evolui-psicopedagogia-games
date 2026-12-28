import { crops } from './rules.mjs';

const whole = [
  'M32 34Q34 23 63 30Q78 33 67 54L47 91Q43 96 41 83Z',
  'M49 90Q52 82 36 79C9 68 15 29 49 29S93 70 63 80L49 94Z',
  'M47 28C12 15 2 63 23 79Q51 99 78 78C99 56 82 16 47 28Z',
  'M22 65L59 17Q72 5 84 19Q92 29 79 44L43 86Q29 97 17 85Q11 76 22 65Z',
  'M45 15Q50 27 69 36C109 63 68 102 37 88C6 77 12 49 32 35Q43 25 45 15Z',
  'M49 27C14 16 0 61 21 77Q34 89 50 84C91 94 109 36 67 27Z',
  'M17 52C24 29 55 14 73 25C94 36 81 76 56 81C28 90 7 79 17 52Z',
  'M48 30C20 17 8 38 21 66Q23 91 43 83Q53 94 64 84Q79 92 83 56C92 25 65 19 48 30Z',
];
const markings = [
  'M35 43l13 2m-5 12l-6-1m24 2l-6-1m-6 14l-9-2','M26 58q4 9 13 10M27 47q2-5 9-7',
  'M52 30L28 29L44 36L37 43L53 36L69 43L61 34L72 29Z','M32 65l26-32M49 60l21-23M26 78h1M69 26h1M44 72h1',
  'M45 28Q19 66 45 84M50 28Q79 66 54 84M47 34L49 81',
  'M42 29Q17 53 39 82M57 29Q81 53 60 82M48 34L49 80M25 34Q8 52 24 72M74 33Q94 54 76 75',
  'M34 46h1M45 66h1M26 67h1M66 40h1M70 56h1M50 33h1',
  'M34 33Q30 53 43 83M63 33Q71 57 64 82',
];
export function vegetable(index,view) {
  const {skin,inside} = crops[index];
  const leaf = [0,1,2,5,7].includes(index) ?
    '<path fill="#4e904f" stroke="#366f44" d="M50 32Q29 18 30 7Q43 7 49 19Q50 5 61 4L57 20Q66 10 76 13L57 32Z"/>' : '';
  const food = '<path fill="'+skin+'" d="'+whole[index]+'"/>'+leaf+
    '<path fill="'+(index===2?'#56914e':'none')+'" stroke="'+(index===2?'#416f41':'#56291e59')+'" d="'+markings[index]+'"/>';
  const pieces = [0,1,2].map((v)=>{
    const rings = index===4 || index===1;
    const flesh = rings ? [9,17,23].map(r=>'<circle r="'+r+'" fill="none" stroke="'+skin+'" stroke-width="2"/>').join('') :
      [0,6].includes(index) ? '<circle r="13" fill="'+skin+'" opacity=".44" stroke="none"/>' :
      [0,120,240].map(angle=>'<g transform="rotate('+angle+')"><path fill="#fff5bc" stroke="none" d="M0 3Q-21 22 0 20Q21 22 0 3"/><ellipse cy="14" rx="2.2" ry="5" fill="#8d5c34" stroke="none"/></g>').join('');
    return '<g transform="translate('+(35+16*v)+' '+(32+16*v)+') scale(1 .79)"><circle r="29" fill="'+skin+'"/><circle cy="-3" r="24" stroke="none" fill="'+inside+'"/>'+flesh+'</g>';
  }).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="89" rx="34" ry="6" fill="#844e2520"/>
    <g stroke="#593b32" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4">${view===2 ? pieces :
    '<g transform="rotate(9 50 50)">'+food+'</g>'}</g></svg>`;
}
function reader(x,mirror,skin,hair,cloth) {
  return `<g transform="translate(${x},0) scale(${mirror},1)" stroke="#483329" stroke-width="2.5" stroke-linejoin="round">
    <path fill="${cloth}" d="M-33 147L-29 114Q-15 85 19 103Q35 117 36 147"/>
    <path fill="${skin}" d="M-10 87v16q11 15 21 0V86Z"/><circle cy="61" r="38" fill="${hair}"/>
    <path fill="${skin}" d="M-21 57Q-34 47-34 64Q-32 77-21 75Q-16 99 12 98Q43 91 35 52Q19 53 4 35Q-4 52-21 57Z"/>
    <g fill="#3b2d29"><ellipse cx="-2" cy="65" rx="1.9" ry="3.4"/><ellipse cx="23" cy="65" rx="1.9" ry="3.4"/></g>
    <path d="M5 81q7 6 14-1" stroke-linecap="round" fill="none"/>
    <path d="M-13 74h7M27 74h3" stroke-linecap="round" stroke-width="5" stroke="#e6725f99"/>
    <path fill="${skin}" d="M18 123L46 109Q53 99 60 105Q73 117 51 124L22 139Z"/>
  </g>`;
}
export function picture(story,page,ending){
  const item=ending ? ending[2] : story.icon;
  const heart=page===2?'?':item;
  return `<svg class="q-story" aria-hidden="true" viewBox="0 0 360 148" xmlns="http://www.w3.org/2000/svg">
    <rect width="360" height="148" fill="#c0e7e5"/>
    <circle cx="313" cy="28" r="24" fill="#ffcf63"/>
    <path fill="#96c078" d="M0 78Q90 35 200 96Q290 54 360 90V148H0Z"/>
    <path fill="#71ad78" d="M0 103Q150 73 273 116L360 90V148H0Z"/>
    ${reader(76,1,'#b96b44','#48312b','#f29546')}${reader(284,-1,'#efb480','#643926','#477d9d')}
    <rect x="96" y="128" width="168" height="28" rx="12" fill="#edb762" stroke="#9a6039" stroke-width="3"/>
    <circle cx="180" cy="67" r="47" fill="#fffcf0" stroke="#fff" stroke-width="4"/>
    <text x="180" y="85" font-size="54" font-weight="bold" fill="#34574b" text-anchor="middle">${heart}</text>
    ${page===2?'<text x="180" y="134" font-size="25" text-anchor="middle">'+item+'</text>':''}
  </svg>`;
}
