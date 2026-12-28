import { silence } from '../../room/sound.mjs';

// Short toy imitations. Build a single disposable mono buffer per gesture, as
// in the school taps. No samples, backing track, network access or microphone.
let context;
export function sample(id, rate) {
  const dst = new Float32Array(Math.ceil(rate*[1.1,.92,1.05,1.45,.8,1.25,.44,.36,1.22,.28][id]));
  function pulse(time,duration,freq,end,decay,level=1,timbre='sine') {
    const offset=Math.round(time*rate);
    let phase=0, smooth=0;
    for(let j=0;j<duration*rate&&j+offset<dst.length;j++) {
      const t=j/rate, p=t/duration;
      phase+=2*Math.PI*(freq+(end-freq)*p)/rate;
      const s=Math.sin(phase);
      const noise=Math.random()*2-1;
      smooth+=.15*(noise-smooth);
      const wave=timbre==='noise'?noise-smooth:timbre==='steam'?smooth*2:
        timbre==='reed'?Math.tanh(3*s)*(.73+.25*Math.sin(phase*2.03)):s;
      const envelope=Math.min(1,t*170,(duration-t)*35)*Math.exp(-decay*p);
      dst[offset+j]+=level*wave*envelope;
    }
  }
  switch(id){
    case 0: for(const t of [0,.21,.63,.79]) pulse(t,.15,1800,3100,1.6,.42); break;
    case 1: for(const t of [0,.48]) for(let i=0;i<9;i++) pulse(t+i*.035,.045,290-i*8,115,1.3,.83,'reed');break;
    case 2: for(const t of [0,.36,.72]) for(let i=0;i<4;i++) pulse(t+i*.046,.038,3800,4100,.65,.34);break;
    case 3:
      for(const t of [0,.26,.52,.78]) pulse(t,.19,50,50,2.5,.96,'steam');
      for(const f of [478,580]) pulse(.85,.5,f,f*.94,.9,.42,'reed');
      break;
    case 4: for(const t of [0,.33]) for(const f of [380,473]) pulse(t,.24,f,f,.43,.37,'reed');break;
    case 5: for(const t of [0,.2,.48]) for(const f of [1530,2160]) pulse(t,.69,f,f,6,.29);break;
    case 6: pulse(0,.38,168,45,6);pulse(0,.06,20,20,4,.23,'noise');break;
    case 7: for(let i=0;i<12;i++)pulse(i*.024,.045,0,0,2,.52,'noise');break;
    case 8: for(const f of [816,1224,2110])pulse(0,1.21,f,f,5,.3);break;
    case 9: for(const t of [0,.013,.029])pulse(t,.18,0,0,8,.66,'steam');break;
  }
  return dst;
}
export function channel(root,ctx) {
  let current;
  function stop(){
    if(current){current.stop(); current.disconnect(); current=null;}
  }
  function play(id) {
    stop();
    if(!ctx.settings.sound || !ctx.settings.volume || !window.AudioContext) return false;
    try {
      silence();
      context ??= new AudioContext();
      if(context.state==='suspended') context.resume().catch(stop);
      const wave=sample(id,context.sampleRate);
      const buffer=context.createBuffer(1,wave.length,context.sampleRate);
      buffer.copyToChannel(wave,0);
      const gain=context.createGain();
      gain.gain.value=.28*ctx.settings.volume;
      const source=context.createBufferSource();
      source.buffer=buffer;
      source.connect(gain).connect(context.destination);
      source.onended=()=>{gain.disconnect();if(source===current)current=null;};
      current=source;
      source.start();
      return true;
    } catch {return false;}
  }
  root.addEventListener('atlas-sound',stop,{signal:ctx.signal});
  ctx.signal.addEventListener('abort',stop,{once:true});
  return {play,stop};
}
