/* Capa Pop · "Capa por capa", loop original de city pop con sonido de 16 bits.
   Todo se sintetiza en vivo con Web Audio: no hay archivos de audio.
   Suena solo cuando el visitante toca el botón de sonido. */
(function(){
'use strict';
const BPM=100, STEP=60/BPM/4, BAR=STEP*16, BARS=8;
const mtof=m=>440*Math.pow(2,(m-69)/12);

// Armonía (un acorde por media barra): notas MIDI, la primera es el bajo
const CH=[
 ['F',[41,57,60,64,67]],['F',[41,57,60,64,67]],
 ['Em7',[40,55,59,62,64]],['A7',[45,55,61,64,65]],
 ['Dm9',[38,57,60,64,65]],['Dm9',[38,57,60,64,65]],
 ['Gm7',[43,58,62,65,69]],['C9',[36,58,62,64,67]],
 ['Bbmaj7',[46,57,62,65,69]],['Bbmaj7',[46,57,62,65,69]],
 ['Am7',[45,55,60,64,67]],['D7',[38,54,60,62,66]],
 ['Gm9',[43,53,58,62,69]],['Gm9',[43,53,58,62,69]],
 ['C7sus',[36,58,60,65,67]],['C7',[36,58,60,64,67]]
];
// Melodía: [paso de 16avos dentro de la barra, nota, duración en pasos]
const MEL=[
 [[0,72,2],[2,76,2],[4,79,4],[10,77,2],[12,76,2],[14,74,2]],
 [[0,76,6],[6,74,1],[7,73,1],[8,73,2],[10,76,2],[12,79,3],[15,77,1]],
 [[0,76,4],[4,74,2],[6,72,2],[8,69,4],[12,72,2],[14,74,2]],
 [[0,74,3],[3,77,3],[6,74,2],[8,72,2],[10,70,2],[12,72,4]],
 [[0,81,3],[3,79,3],[6,77,2],[8,74,4],[12,77,2],[14,79,2]],
 [[0,79,4],[4,76,2],[6,72,2],[8,78,3],[11,76,1],[12,74,4]],
 [[0,74,2],[2,77,2],[4,81,2],[6,79,2],[8,77,2],[10,74,2],[12,70,2],[14,74,2]],
 [[0,72,8],[10,76,2],[12,79,2],[14,82,2]]
];
// Bajo "slap": [paso, octava (0 o 12), duración]
const BASS=[[0,0,2],[3,12,1],[4,0,1],[6,0,2],[8,0,2],[10,12,1],[11,0,1],[13,12,1],[14,0,2]];
const KICK=[0,7,8,10], SNARE=[4,12], HAT=[0,2,4,6,8,10,12,14], OPEN=[14];
const STAB=[[0,3],[6,2],[10,2],[14,1]];

function pulse(ctx,duty){const n=32,re=new Float32Array(n),im=new Float32Array(n);
 for(let i=1;i<n;i++){re[i]=2/(i*Math.PI)*Math.sin(i*Math.PI*duty)}return ctx.createPeriodicWave(re,im)}

function build(ctx,out){
 const bus=ctx.createGain();bus.gain.value=.9;
 const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;
 bus.connect(comp);comp.connect(out);
 // eco estilo cassette para la melodía y los acordes
 const send=ctx.createGain();send.gain.value=.28;const dl=ctx.createDelay(1);dl.delayTime.value=STEP*3;
 const fb=ctx.createGain();fb.gain.value=.33;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;
 send.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(bus);
 const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);{const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const W={lead:pulse(ctx,.25),arp:pulse(ctx,.125)};

 function env(g,t,a,peak,dec,sus,end){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setTargetAtTime(sus,t+a,dec);g.gain.setTargetAtTime(0,end,.04)}
 function lead(t,m,len){const o=ctx.createOscillator(),g=ctx.createGain(),v=ctx.createOscillator(),vg=ctx.createGain();
  o.setPeriodicWave(W.lead);o.frequency.value=mtof(m);v.frequency.value=5.6;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(mtof(m)*.012,t+Math.min(len,.35));
  v.connect(vg);vg.connect(o.frequency);env(g,t,.01,.19,.18,.12,t+len);o.connect(g);g.connect(bus);g.connect(send);
  o.start(t);v.start(t);o.stop(t+len+.3);v.stop(t+len+.3)}
 function ep(t,m,len,vel){ // piano eléctrico FM
  const c=ctx.createOscillator(),md=ctx.createOscillator(),mg=ctx.createGain(),g=ctx.createGain(),f=mtof(m);
  c.frequency.value=f;md.frequency.value=f;mg.gain.setValueAtTime(f*1.6,t);mg.gain.setTargetAtTime(f*.15,t,.12);
  md.connect(mg);mg.connect(c.frequency);env(g,t,.005,.05*vel,.35,.02*vel,t+len);c.connect(g);g.connect(bus);g.connect(send);
  c.start(t);md.start(t);c.stop(t+len+.3);md.stop(t+len+.3)}
 function bass(t,m,len){const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  o.type='square';o.frequency.value=mtof(m);f.type='lowpass';f.Q.value=7;f.frequency.setValueAtTime(2200,t);f.frequency.setTargetAtTime(380,t,.05);
  env(g,t,.004,.26,.12,.14,t+len);o.connect(f);f.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.2)}
 function arp(t,m){const o=ctx.createOscillator(),g=ctx.createGain();o.setPeriodicWave(W.arp);o.frequency.value=mtof(m);
  env(g,t,.003,.035,.05,0,t+STEP*.9);o.connect(g);g.connect(bus);g.connect(send);o.start(t);o.stop(t+STEP+.2)}
 function kick(t){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);
  g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.35)}
 function hiss(t,dur,lvl,hp,bp){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;
  f.type=bp?'bandpass':'highpass';f.frequency.value=hp;g.gain.setValueAtTime(lvl,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(f);f.connect(g);g.connect(bus);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
 function snare(t){hiss(t,.18,.22,1800,true);const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(140,t+.08);
  g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.15)}

 // programa una barra completa
 return function bar(i,t0,intro){
  const b=i%BARS,chA=CH[b*2][1],chB=CH[b*2+1][1];
  const at=s=>t0+s*STEP+(s%2?STEP*.12:0); // swing leve
  const chord=s=>s<8?chA:chB;
  STAB.forEach(([s,l])=>chord(s).slice(1).forEach(m=>ep(at(s),m,l*STEP,s?.8:1)));
  BASS.forEach(([s,o,l])=>bass(at(s),chord(s)[0]+o,l*STEP));
  if(intro)return;
  KICK.forEach(s=>kick(at(s)));SNARE.forEach(s=>snare(at(s)));
  HAT.forEach(s=>hiss(at(s),OPEN.includes(s)?.2:.04,OPEN.includes(s)?.06:.045,7000));
  MEL[b].forEach(([s,m,l])=>lead(at(s),m,l*STEP));
  for(let s=0;s<16;s++){const c=chord(s);if(s%2===1)arp(at(s),c[1+((s>>1)%4)]+24)}
 };
}

// Reproducción en vivo con programación anticipada
let ctx=null,master=null,bar=null,next=0,n=0,timer=null;
function tick(){while(next<ctx.currentTime+.6){bar(n,next,n<1);n++;next+=BAR}}
function start(){
 if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx=new AC();master=ctx.createGain();master.connect(ctx.destination);bar=build(ctx,master)}
 ctx.resume();master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(0,ctx.currentTime);master.gain.linearRampToValueAtTime(.55,ctx.currentTime+1.2);
 n=0;next=ctx.currentTime+.1;tick();timer=setInterval(tick,150);return true}
function stop(){if(!ctx)return;clearInterval(timer);timer=null;const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(0,t+.4);
 setTimeout(()=>{if(!timer)ctx.suspend()},500)}

window.CapaPopMusica={start,stop,build,BAR,BARS,get playing(){return !!timer}};

document.addEventListener('DOMContentLoaded',()=>{const b=document.getElementById('sndBtn');if(!b)return;
 b.addEventListener('click',()=>{if(timer){stop();b.classList.remove('on');b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Activar música');b.title='Activar música'}
  else if(start()){b.classList.add('on');b.setAttribute('aria-pressed','true');b.setAttribute('aria-label','Silenciar música');b.title='Silenciar música'}});
 document.addEventListener('visibilitychange',()=>{if(!ctx||!timer)return;document.hidden?ctx.suspend():ctx.resume()});
});
})();
