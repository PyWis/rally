// Rally 1977 · audio
// I file del gioco condividono le variabili globali: vanno caricati nell’ordine di js/avvio.js
"use strict";
// ================= audio =================
const AUD={ctx:null,on:SAVE.audio!==false};
function audioInit(){
  if(AUD.ctx){ if(AUD.ctx.state==='suspended') AUD.ctx.resume(); return; }
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
  try{
    const a=new AC(); AUD.ctx=a;
    const master=a.createGain(); master.gain.value=AUD.on?0.5:0; master.connect(a.destination);
    // motore: due oscillatori filtrati, il tono segue velocità e marcia
    const o1=a.createOscillator(); o1.type='sawtooth';
    const o2=a.createOscillator(); o2.type='square';
    const lp=a.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=600; lp.Q.value=3;
    const g2=a.createGain(); g2.gain.value=0.35;
    const eg=a.createGain(); eg.gain.value=0;
    o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(eg); eg.connect(master);
    o1.frequency.value=60; o2.frequency.value=30; o1.start(); o2.start();
    // rumore: sgommate e pioggia
    const nb=a.createBuffer(1,a.sampleRate,a.sampleRate), d=nb.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    const ns=a.createBufferSource(); ns.buffer=nb; ns.loop=true;
    const bp=a.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1700; bp.Q.value=1.4;
    const sg=a.createGain(); sg.gain.value=0;
    const hp=a.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=2800;
    const rg=a.createGain(); rg.gain.value=0;
    ns.connect(bp); bp.connect(sg); sg.connect(master);
    ns.connect(hp); hp.connect(rg); rg.connect(master); ns.start();
    Object.assign(AUD,{master,o1,o2,lp,eg,sg,rg,noise:nb});
  }catch(_){AUD.ctx=null;}
}
function toggleAudio(){
  AUD.on=!AUD.on; SAVE.audio=AUD.on; store();
  if(AUD.master) AUD.master.gain.setTargetAtTime(AUD.on?0.5:0,AUD.ctx.currentTime,0.05);
  const b=$('sndBtn'); b.textContent=AUD.on?'Audio sì':'Audio no'; $('pAudio').textContent=b.textContent; b.setAttribute('aria-pressed',AUD.on?'true':'false');
}
$('sndBtn').addEventListener('click',()=>{audioInit(); toggleAudio();});
if(!AUD.on){$('sndBtn').textContent='Audio no'; $('sndBtn').setAttribute('aria-pressed','false'); $('pAudio').textContent='Audio no';}
$('pAudio').addEventListener('click',()=>{audioInit(); toggleAudio();});
const GEARS=[48,82,116,150,1e9];
function audioFrame(){
  if(!AUD.ctx||!AUD.o1) return;
  const t=AUD.ctx.currentTime;
  const live=player&&!player.out&&!document.hidden&&(state==='race'||state==='countdown'||state==='redflag');
  const kmh=player&&!player.out?Math.hypot(player.vx,player.vy)*KMH:0;
  let g=0; while(kmh>GEARS[g]) g++;
  const lo=g?GEARS[g-1]*0.62:0, hi=GEARS[g]<1e8?GEARS[g]:220, rpm=clamp((kmh-lo)/(hi-lo),0,1);
  const thr=live&&(player.finished?0.4:input.up?1:0);
  const f=52+rpm*120+g*7;
  AUD.o1.frequency.setTargetAtTime(f,t,0.04); AUD.o2.frequency.setTargetAtTime(f*0.5,t,0.04);
  AUD.lp.frequency.setTargetAtTime(380+rpm*800+thr*1000,t,0.06);
  AUD.eg.gain.setTargetAtTime(live?(player.finished?0.05:0.09+0.08*thr):0,t,0.1);
  AUD.sg.gain.setTargetAtTime(live&&player.skid&&kmh>25?0.09:0,t,0.04);
  AUD.rg.gain.setTargetAtTime(state==='intro'||state==='pause'?0:rainLevel*0.07,t,0.4);
}
function sfxHit(pct){
  if(!AUD.ctx||!AUD.noise||!AUD.on) return;
  const a=AUD.ctx,t=a.currentTime,s=a.createBufferSource(); s.buffer=AUD.noise;
  const f=a.createBiquadFilter(); f.type='lowpass'; f.frequency.value=380+pct*40;
  const g=a.createGain(); g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(Math.min(0.7,0.2+pct/25),t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+0.28);
  s.connect(f); f.connect(g); g.connect(AUD.master); s.start(t,Math.random()*0.5); s.stop(t+0.32);
}
function sfxBeep(freq,dur){
  if(!AUD.ctx||!AUD.master||!AUD.on) return;
  const a=AUD.ctx,t=a.currentTime,o=a.createOscillator(),g=a.createGain(); o.type='square'; o.frequency.value=freq;
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.12,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); g.connect(AUD.master); o.start(t); o.stop(t+dur+0.05);
}

