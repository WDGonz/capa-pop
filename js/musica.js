/* Capa Pop · "Capa por capa", tema original estilo opening de anime con sonido de 16 bits.
   Estrofa de 8 compases + estribillo de 8 compases, en loop.
   Todo se sintetiza en vivo con Web Audio: no hay archivos de audio.
   Suena solo cuando el visitante toca el botón de sonido. */
(function(){
'use strict';
const BPM=172, STEP=60/BPM/4, BAR=STEP*16, BARS=16;
const mtof=m=>440*Math.pow(2,(m-69)/12);

// Acordes por compás (re mayor): [bajo, notas del acorde]
const C={Bm:[47,[54,59,62,66]],G:[43,[55,59,62,67]],D:[38,[54,57,62,66]],A:[45,[57,61,64,69]],
 Em:[40,[55,59,62,64]],Fsm:[42,[54,57,61,66]]};
const PROG=['Bm','G','D','A','Bm','G','Em','A', 'G','A','Fsm','Bm','G','A','D','D'];
// Melodía: [paso de 16avos, nota, duración en pasos]
const MEL=[
 [[0,66,2],[2,69,2],[4,71,2],[6,69,2],[8,66,2],[10,64,2],[12,66,4]],
 [[0,62,2],[2,64,2],[4,66,2],[6,67,2],[8,66,4],[12,64,2],[14,62,2]],
 [[0,62,2],[2,66,2],[4,69,2],[6,74,4],[10,73,2],[12,71,2],[14,69,2]],
 [[0,69,6],[6,71,2],[8,73,2],[10,71,2],[12,69,4]],
 [[0,66,2],[2,69,2],[4,71,2],[6,74,2],[8,73,2],[10,71,2],[12,69,4]],
 [[0,71,2],[2,74,2],[4,76,2],[6,74,2],[8,71,4],[12,74,2],[14,76,2]],
 [[0,78,4],[4,76,2],[6,74,2],[8,71,2],[10,74,2],[12,76,4]],
 [[0,76,8],[8,73,2],[10,76,2],[12,78,2],[14,81,2]],
 // estribillo
 [[0,83,4],[4,81,2],[6,79,2],[8,78,2],[10,79,2],[12,81,4]],
 [[0,81,4],[4,78,2],[6,76,2],[8,73,2],[10,76,2],[12,81,4]],
 [[0,81,2],[2,85,4],[6,83,2],[8,81,2],[10,78,2],[12,81,4]],
 [[0,78,6],[6,76,2],[8,74,2],[10,76,2],[12,78,2],[14,81,2]],
 [[0,83,4],[4,81,2],[6,79,2],[8,78,2],[10,79,2],[12,83,2],[14,86,2]],
 [[0,85,4],[4,83,2],[6,81,2],[8,79,2],[10,81,2],[12,85,4]],
 [[0,86,8],[8,85,2],[10,83,2],[12,81,4]],
 [[0,81,2],[3,81,2],[6,86,2],[10,78,2],[12,76,2],[14,73,2]]
];
const KIME=[0,3,6]; // golpes al unísono del último compás

function pulse(ctx,duty){const n=32,re=new Float32Array(n),im=new Float32Array(n);
 for(let i=1;i<n;i++){re[i]=2/(i*Math.PI)*Math.sin(i*Math.PI*duty)}return ctx.createPeriodicWave(re,im)}

function build(ctx,out){
 const bus=ctx.createGain();bus.gain.value=.85;
 const comp=ctx.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;comp.attack.value=.005;
 bus.connect(comp);comp.connect(out);
 // eco para la melodía
 const send=ctx.createGain();send.gain.value=.22;const dl=ctx.createDelay(1);dl.delayTime.value=STEP*3;
 const fb=ctx.createGain();fb.gain.value=.28;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3000;
 send.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(bus);
 // "guitarra": distorsión + filtro
 const gtr=ctx.createGain();gtr.gain.value=.5;const ws=ctx.createWaveShaper();{const k=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;k[i]=Math.tanh(x*6)}ws.curve=k}
 const gl=ctx.createBiquadFilter();gl.type='lowpass';gl.frequency.value=3200;const gh=ctx.createBiquadFilter();gh.type='highpass';gh.frequency.value=90;
 const go=ctx.createGain();go.gain.value=.16;gtr.connect(ws);ws.connect(gl);gl.connect(gh);gh.connect(go);go.connect(bus);
 const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);{const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const W={lead:pulse(ctx,.25),arp:pulse(ctx,.125)};

 function env(g,t,a,peak,dec,sus,end){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setTargetAtTime(sus,t+a,dec);g.gain.setTargetAtTime(0,end,.03)}
 function lead(t,m,len,vol,wave){const o=ctx.createOscillator(),g=ctx.createGain(),v=ctx.createOscillator(),vg=ctx.createGain();
  o.setPeriodicWave(wave||W.lead);o.frequency.value=mtof(m);v.frequency.value=6;vg.gain.setValueAtTime(0,t);vg.gain.setValueAtTime(0,t+Math.min(len*.4,.25));vg.gain.linearRampToValueAtTime(mtof(m)*.01,t+len);
  v.connect(vg);vg.connect(o.frequency);env(g,t,.006,vol,.12,vol*.7,t+len*.92);o.connect(g);g.connect(bus);g.connect(send);
  o.start(t);v.start(t);o.stop(t+len+.25);v.stop(t+len+.25)}
 function power(t,root,len,mute){[0,7,12].forEach(iv=>{[-6,6].forEach(det=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='sawtooth';o.frequency.value=mtof(root+iv);o.detune.value=det;
  env(g,t,.004,.3,mute?.05:.4,mute?0:.22,t+len);o.connect(g);g.connect(gtr);o.start(t);o.stop(t+len+.2)})})}
 function bass(t,m,len){const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  o.type='sawtooth';o.frequency.value=mtof(m);f.type='lowpass';f.Q.value=4;f.frequency.setValueAtTime(1800,t);f.frequency.setTargetAtTime(500,t,.04);
  env(g,t,.003,.3,.08,.2,t+len*.85);o.connect(f);f.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.15)}
 function arp(t,m){const o=ctx.createOscillator(),g=ctx.createGain();o.setPeriodicWave(W.arp);o.frequency.value=mtof(m);
  env(g,t,.002,.03,.04,0,t+STEP*.8);o.connect(g);g.connect(bus);o.start(t);o.stop(t+STEP+.15)}
 function kick(t,v=.6){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(45,t+.1);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.3)}
 function hiss(t,dur,lvl,f0,bp){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;
  f.type=bp?'bandpass':'highpass';f.frequency.value=f0;g.gain.setValueAtTime(lvl,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(f);f.connect(g);g.connect(bus);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
 function snare(t,v=1){hiss(t,.16,.26*v,1900,true);const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(240,t);o.frequency.exponentialRampToValueAtTime(150,t+.07);
  g.gain.setValueAtTime(.2*v,t);g.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.12)}
 function tom(t,f){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+.15);
  g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);g.connect(bus);o.start(t);o.stop(t+.25)}
 const crash=t=>hiss(t,1.4,.1,5000);

 // programa un compás completo
 return function bar(i,t0,intro){
  const b=i%BARS,chorus=b>=8,[root,tones]=C[PROG[b]],at=s=>t0+s*STEP,last=b===BARS-1,pre=b===7;
  if(last){ // kime: golpes al unísono y redoble
   KIME.forEach(s=>{power(at(s),root+12,STEP*2,false);bass(at(s),root,STEP*2);kick(at(s));crash(at(s))});
   [8,10,12,13,14,15].forEach((s,k)=>k<2?tom(at(s),k?140:180):snare(at(s),.6+k*.1));
   MEL[b].forEach(([s,m,l])=>lead(at(s),m,l*STEP,.17));return}
  // guitarra: corcheas, apagadas en la estrofa y abiertas en el estribillo
  for(let s=0;s<16;s+=2)power(at(s),root+12,STEP*(chorus?2:1.2),!chorus);
  for(let s=0;s<16;s+=2)bass(at(s),root,STEP*2);
  if(intro){for(let s=0;s<16;s+=4)hiss(at(s),.04,.05,8000);return}
  // batería
  if(b===0||b===8)crash(at(0));
  (chorus?[0,4,8,12,14]:[0,7,8,10]).forEach(s=>kick(at(s)));
  [4,12].forEach(s=>snare(at(s)));
  for(let s=0;s<16;s+=2)hiss(at(s),chorus?.09:.035,chorus?.04:.045,chorus?6000:8000);
  if(pre)[12,13,14,15].forEach((s,k)=>snare(at(s),.5+k*.15));
  // melodía (en el estribillo, doblada una octava abajo)
  MEL[b].forEach(([s,m,l])=>{lead(at(s),m,l*STEP,chorus?.17:.15);if(chorus)lead(at(s),m-12,l*STEP,.07,W.arp)});
  if(chorus)for(let s=0;s<16;s++)arp(at(s),tones[s%4]+24);
 };
}

// Reproducción en vivo con programación anticipada
let ctx=null,master=null,bar=null,next=0,n=0,timer=null;
function tick(){while(next<ctx.currentTime+.6){bar(n,next,n<1);n++;next+=BAR}}
function start(){
 if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx=new AC();master=ctx.createGain();master.connect(ctx.destination);bar=build(ctx,master)}
 ctx.resume();master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(0,ctx.currentTime);master.gain.linearRampToValueAtTime(.5,ctx.currentTime+.8);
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
