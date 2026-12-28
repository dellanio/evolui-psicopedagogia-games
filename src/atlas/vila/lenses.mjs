import {svg,c,p,g,r,shape} from './art.mjs';
// A circular crop of the fruit itself for skin and colour, or a sensory cue.
export function fruitLookup(id,sense) {
  const key='v-lupa-'+id+'-'+sense;
  const crop='<defs><clipPath id="'+key+'">'+c(41,41,30,'white','none')+'</clipPath></defs>';
  const detail={
    tato:g(-33,-38,1.5,shape(id)),
    visao:g(12,11,.58,shape(id)),
    olfato:[25,40,55].map(x=>p('M'+x+' 58q10-8 1-16t0-17','none','#559277',4)).join(''),
    audicao:[0,1,2,3,4,5,6].map((n)=>r(16+n*8,37-n%4*4,4,8+n%4*8,2,'#37718b','none')).join(''),
    paladar:g(11,12,.58,shape('paladar'))
  };
  return svg(crop+p('M60 60L88 88','none','#895f3b',16)+c(41,41,35,'#fffaf0','#bb813f',8)+
    '<g clip-path="url(#'+key+')">'+detail[sense]+'</g>');
}
