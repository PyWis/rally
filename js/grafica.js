// Rally 1977 · strumenti grafici: colori, auto, alberi, tetti, ombre, fumo, nuvole e riflessi sull’acqua
// Solo disegno: niente di questo file cambia la guida, gli ostacoli o le regole.
// I file del gioco condividono le variabili globali: vanno caricati nell’ordine di js/avvio.js
"use strict";
// ================= colori =================
const hexRgb=h=>{ if(h.length===4) h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]; const n=parseInt(h.slice(1),16); return [n>>16&255,n>>8&255,n&255]; };
// mescola due colori esadecimali: t=0 il primo, t=1 il secondo
function mix(a,b,t){ const p=hexRgb(a),q=hexRgb(b); return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join(''); }
const lighter=(c,t)=>mix(c,'#ffffff',t), darker=(c,t)=>mix(c,'#000000',t);
const alphaOf=(c,a)=>'rgba('+hexRgb(c).join(',')+','+a+')';

// risoluzione del mondo rispetto a quella indicata dalla pista: più dettaglio al computer, meno memoria sui telefoni
const QRES=(()=>{ const touch=window.matchMedia&&matchMedia('(pointer:coarse)').matches; return touch||(navigator.deviceMemory||8)<=4?1.2:1.5; })();

// ================= auto =================
// un solo disegno per colore, in alta risoluzione: il gioco lo ruota dell’angolo esatto (muso verso destra)
const CAR_PX=4, CAR_W=52, CAR_H=30;
function drawCarBody(g,c){
  const P=pts=>{ g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.fill(); };
  const shell=()=>{ g.beginPath(); g.moveTo(-19,-9.2); g.quadraticCurveTo(-20.5,-9,-20.5,-7); g.lineTo(-20.5,7); g.quadraticCurveTo(-20.5,9,-19,9.2);
    g.lineTo(-13,10); g.lineTo(-7,9.4); g.lineTo(7,9.4); g.lineTo(13,10); g.lineTo(18,8.8); g.quadraticCurveTo(21,7,21,0); g.quadraticCurveTo(21,-7,18,-8.8);
    g.lineTo(13,-10); g.lineTo(7,-9.4); g.lineTo(-7,-9.4); g.lineTo(-13,-10); g.closePath(); };
  g.fillStyle='#17181b'; g.beginPath(); g.roundRect(-22,-8.5,4,17,1.5); g.fill(); g.beginPath(); g.roundRect(18,-7.5,4,15,2); g.fill();   // paraurti
  g.fillStyle=c.body; shell(); g.fill();
  g.save(); shell(); g.clip();
  if(c.stripe){ g.fillStyle=c.stripe; if(c.single) g.fillRect(-22,-2.4,44,4.8); else { g.fillRect(-22,-5,44,3.2); g.fillRect(-22,1.8,44,3.2); } }
  const lg=g.createLinearGradient(0,-10,0,10);   // fiancate in ombra, cofano lucido
  lg.addColorStop(0,'rgba(0,0,0,.34)'); lg.addColorStop(0.2,'rgba(255,255,255,.2)'); lg.addColorStop(0.5,'rgba(255,255,255,.05)'); lg.addColorStop(0.8,'rgba(255,255,255,.1)'); lg.addColorStop(1,'rgba(0,0,0,.4)');
  g.fillStyle=lg; g.fillRect(-22,-11,44,22);
  g.restore();
  g.strokeStyle='rgba(0,0,0,.55)'; g.lineWidth=0.7; shell(); g.stroke();
  g.strokeStyle='rgba(0,0,0,.35)'; g.lineWidth=0.5;
  g.beginPath(); g.moveTo(10,-7.4); g.lineTo(18,-6.4); g.moveTo(10,7.4); g.lineTo(18,6.4); g.moveTo(-14.5,-8); g.lineTo(-14.5,8); g.stroke();   // cofano e baule
  g.fillStyle='rgba(0,0,0,.45)'; g.fillRect(12.5,-3.4,3.2,1.1); g.fillRect(12.5,2.3,3.2,1.1);
  g.fillStyle='#16202b'; P([[9.6,-7.6],[9.6,7.6],[4.2,6.6],[4.2,-6.6]]); P([[-13,-6.8],[-13,6.8],[-9.2,6.2],[-9.2,-6.2]]);   // parabrezza e lunotto
  P([[4,-8.4],[-8.6,-8.4],[-7.6,-7.1],[3,-7.1]]); P([[4,8.4],[-8.6,8.4],[-7.6,7.1],[3,7.1]]);
  g.fillStyle='rgba(170,210,240,.55)'; P([[9.2,-6.8],[9.2,-1.5],[4.6,-3.2],[4.6,-6]]); g.fillStyle='rgba(170,210,240,.3)'; P([[9.2,1],[9.2,3],[4.6,1.6],[4.6,0.2]]);
  g.fillStyle=c.roof; g.beginPath(); g.roundRect(-9.2,-6.8,13,13.6,1.8); g.fill();
  if(c.stripe){ g.fillStyle=c.stripe; if(c.single) g.fillRect(-9.2,-2.4,13,4.8); else { g.fillRect(-9.2,-5,13,3.2); g.fillRect(-9.2,1.8,13,3.2); } }
  g.fillStyle='rgba(255,255,255,.22)'; g.fillRect(-8.4,-6.2,11.4,1.3);
  g.fillStyle='rgba(0,0,0,.22)'; g.beginPath(); g.arc(-2.5,0.4,4.3,0,Math.PI*2); g.fill();
  g.fillStyle='#f7f6ee'; g.beginPath(); g.arc(-2.7,0,4.1,0,Math.PI*2); g.fill();   // tondo portanumero
  g.fillStyle='#20242a'; g.fillRect(-3.9,-0.5,2.6,1);
  g.fillStyle='#fff6b8'; for(const s of [-1,1]){ g.beginPath(); g.ellipse(18.6,s*5.9,1.5,2,s*0.35,0,Math.PI*2); g.fill(); }   // fari
  g.fillStyle='#fffbe6'; g.beginPath(); g.arc(20.6,-2.4,1.1,0,Math.PI*2); g.arc(20.6,2.4,1.1,0,Math.PI*2); g.fill();
  g.fillStyle='#a3161a'; g.fillRect(-20.8,-8,1.8,4); g.fillRect(-20.8,4,1.8,4);
  g.fillStyle='#17181b'; g.fillRect(5,-10.9,2,1.7); g.fillRect(5,9.2,2,1.7);   // specchietti
}
function makeSprite(col){
  const c=document.createElement('canvas'); c.width=CAR_W*CAR_PX; c.height=CAR_H*CAR_PX;
  const g=c.getContext('2d'); g.scale(CAR_PX,CAR_PX); g.translate(CAR_W/2,CAR_H/2); drawCarBody(g,col); return c;
}
// icona quadrata per il menu, col muso in alto
function carIcon(spr){
  const c=document.createElement('canvas'); c.width=c.height=132; const g=c.getContext('2d');
  g.translate(66,66); g.scale(2.8,2.8); g.rotate(-Math.PI/2); drawWheels(g,0); g.drawImage(spr,-CAR_W/2,-CAR_H/2,CAR_W,CAR_H); return c;
}
function drawWheels(g,steer){
  g.fillStyle='#101113';
  g.fillRect(-17,-11,9.5,5); g.fillRect(-17,6,9.5,5);
  for(const s of [-1,1]){ g.save(); g.translate(12.5,s*8.5); g.rotate(steer*0.38); g.fillRect(-4.7,-2.5,9.4,5); g.restore(); }
}
// auto completa: k = scala, steer = ruote anteriori, brake = luci dei freni accese
function paintCar(g,spr,x,y,a,k,steer,brake){
  g.save(); g.translate(x,y); g.rotate(a); g.scale(k,k);
  drawWheels(g,steer); g.drawImage(spr,-CAR_W/2,-CAR_H/2,CAR_W,CAR_H);
  if(brake){ g.fillStyle='rgba(255,50,40,.3)'; g.beginPath(); g.arc(-21,-6,4.5,0,Math.PI*2); g.arc(-21,6,4.5,0,Math.PI*2); g.fill();
    g.fillStyle='#ff4a3a'; g.fillRect(-21,-8,2,4); g.fillRect(-21,4,2,4); }
  g.restore();
}
// ombra sfumata dell’auto, disegnata una volta sola
const SHADOW=(()=>{ const c=document.createElement('canvas'); c.width=112; c.height=72; const g=c.getContext('2d'); g.scale(2,2);
  for(let k=6;k>=0;k--){ g.fillStyle='rgba(0,0,0,.115)'; g.beginPath(); g.roundRect(28-20-k,18-9.5-k,40+2*k,19+2*k,4+k); g.fill(); } return c; })();
function paintShadow(g,x,y,a,k,alpha){ g.save(); g.globalAlpha=alpha; g.translate(x,y); g.rotate(a); g.scale(k,k); g.drawImage(SHADOW,-28,-18,56,36); g.restore(); }

// ================= luci della notte (disegnate una volta sola) =================
// fascio dei fari verso destra, auto in (70,200): coni sovrapposti, così il bordo è sfumato, più l’alone attorno all’auto
const BEAM=(()=>{ const c=document.createElement('canvas'); c.width=460; c.height=400; const g=c.getContext('2d'); g.translate(70,200);
  const fill=(r0,r,a)=>{ const q=g.createRadialGradient(0,0,r0,0,0,r); q.addColorStop(0,'rgba(0,0,0,'+a+')'); q.addColorStop(0.5,'rgba(0,0,0,'+a*0.7+')'); q.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=q; g.beginPath(); };
  for(const [sp,a] of [[0.52,.2],[0.47,.2],[0.42,.2],[0.37,.22],[0.31,.24],[0.24,.27],[0.16,.3]]){ fill(10,380,a); g.moveTo(14,10); g.arc(0,0,380,sp,-sp,true); g.lineTo(14,-10); g.closePath(); g.fill(); }
  fill(0,70,.7); g.arc(0,0,70,0,Math.PI*2); g.fill(); return c; })();
const BEAM_LIT=(()=>{ const c=document.createElement('canvas'); c.width=230; c.height=200; const g=c.getContext('2d'); g.drawImage(BEAM,0,0,230,200);
  g.globalCompositeOperation='source-in'; g.fillStyle='#ffe2a0'; g.fillRect(0,0,230,200); return c; })();
const TAIL=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,'rgb(255,45,30)'); q.addColorStop(1,'rgba(255,45,30,0)'); g.fillStyle=q; g.fillRect(0,0,64,64); return c; })();

// ================= alberi (R = generatore casuale della pista) =================
// macchie tonde sparse: un solo tracciato per colore
function clumps(g,x,y,n,rad,size,color){
  g.fillStyle=color; g.beginPath();
  for(let k=0;k<n;k++){ const a=k/n*Math.PI*2+R()*0.9, d=rad*(0.55+0.45*R()), s=size*(0.75+0.5*R()), px=x+Math.cos(a)*d, py=y+Math.sin(a)*d; g.moveTo(px+s,py); g.arc(px,py,s,0,Math.PI*2); }
  g.fill();
}
function drawLeafTree(g,x,y,r,tc){
  g.fillStyle=darker(tc[0],0.25); g.beginPath(); g.arc(x,y,r*0.8,0,Math.PI*2); g.fill();
  clumps(g,x,y,9,r*0.8,r*0.32,darker(tc[0],0.18));
  clumps(g,x-r*0.06,y-r*0.06,9,r*0.68,r*0.3,tc[0]);
  clumps(g,x-r*0.14,y-r*0.16,8,r*0.5,r*0.26,tc[1]);
  clumps(g,x-r*0.24,y-r*0.28,5,r*0.34,r*0.17,mix(tc[1],tc[2],0.6));
  clumps(g,x-r*0.32,y-r*0.36,4,r*0.22,r*0.09,lighter(tc[2],0.12));
}
function drawPine(g,x,y,r,pc){
  const a0=R()*6.3;
  for(let j=0;j<4;j++){   // palchi di rami, sempre più chiari verso la cima
    const q=r*(1.08-j*0.26), cx=x-j*r*0.05, cy=y-j*r*0.07;
    g.fillStyle=j===0?darker(pc[0],0.15):mix(pc[0],pc[1],j/3); g.beginPath();
    for(let k=0;k<20;k++){ const a=a0+j*0.5+k/20*Math.PI*2, rr=k%2?q*0.66:q; g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr); }
    g.closePath(); g.fill();
  }
  g.fillStyle=lighter(pc[1],0.28); g.beginPath(); g.arc(x-r*0.18,y-r*0.24,r*0.1,0,Math.PI*2); g.fill();
}
function drawRock(g,x,y,r,pc){
  const n=8, a0=R()*6.3, P=[]; for(let k=0;k<n;k++){ const rr=r*(0.72+0.3*R()), a=a0+k/n*Math.PI*2; P.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr*0.85]); }
  const tx=x-r*0.16, ty=y-r*0.2;
  g.fillStyle=darker(pc[0],0.12); g.beginPath(); for(const p of P) g.lineTo(p[0],p[1]); g.closePath(); g.fill();
  for(let k=0;k<n;k++){   // facce: più chiare quelle rivolte alla luce (in alto a sinistra)
    const p=P[k], q=P[(k+1)%n], lit=clamp(0.5-((p[0]+q[0])/2-x+(p[1]+q[1])/2-y)/(r*2.4),0,1);
    g.fillStyle=mix(darker(pc[0],0.18),lighter(pc[1],0.1),lit); g.beginPath(); g.moveTo(p[0],p[1]); g.lineTo(q[0],q[1]); g.lineTo(tx+(q[0]-tx)*0.42,ty+(q[1]-ty)*0.42); g.lineTo(tx+(p[0]-tx)*0.42,ty+(p[1]-ty)*0.42); g.closePath(); g.fill();
  }
  g.fillStyle=lighter(pc[1],0.14); g.beginPath(); for(const p of P) g.lineTo(tx+(p[0]-tx)*0.44,ty+(p[1]-ty)*0.44); g.closePath(); g.fill();
}
function drawCactus(g,x,y,r,tc){
  const blob=(px,py,s)=>{ g.fillStyle=darker(tc[0],0.15); g.beginPath(); g.arc(px,py,s,0,Math.PI*2); g.fill();
    g.fillStyle=tc[1]; g.beginPath(); g.arc(px-s*0.14,py-s*0.14,s*0.76,0,Math.PI*2); g.fill();
    g.strokeStyle=tc[2]; g.lineWidth=1.1; g.beginPath(); for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; g.moveTo(px+Math.cos(a)*s*0.2,py+Math.sin(a)*s*0.2); g.lineTo(px+Math.cos(a)*s*0.85,py+Math.sin(a)*s*0.85); } g.stroke(); };
  for(let k=0;k<3;k++){ const a=x*7+k*2.1; blob(x+Math.cos(a)*r*0.6,y+Math.sin(a)*r*0.6,r*0.3); }
  blob(x,y,r*0.5);
}

// ================= edifici =================
// ombra allungata: il volume della casa proiettato in basso a destra
function buildingShadow(g,b){
  const o=b.tall?34:13, x=b.x-b.w/2, y=b.y-b.h/2, u=o*1.15;
  g.moveTo(x,y+b.h); g.lineTo(x+o,y+b.h+u); g.lineTo(x+b.w+o,y+b.h+u); g.lineTo(x+b.w+o,y+u); g.lineTo(x+b.w,y); g.lineTo(x,y); g.closePath();
}
function drawBuilding(g,b){
  const x0=b.x-b.w/2, y0=b.y-b.h/2, horiz=b.w>=b.h;
  g.save(); g.translate(b.x,b.y);
  if(b.tall){   // grattacielo: parapetto, tetto piano, impianti
    const w2=b.w/2, h2=b.h/2;
    g.fillStyle=lighter(b.c,0.22); g.fillRect(-w2,-h2,b.w,b.h);
    g.fillStyle=darker(b.c,0.3); g.fillRect(-w2+5,-h2+5,b.w-10,b.h-10);
    g.fillStyle=b.c; g.fillRect(-w2+11,-h2+12,b.w-17,b.h-18);
    g.strokeStyle='rgba(255,255,255,.07)'; g.lineWidth=2; g.beginPath(); for(let x=-w2+30;x<w2-10;x+=24){ g.moveTo(x,-h2+12); g.lineTo(x,h2-7); } g.stroke();
    for(const [fx,fy,fw,fh] of [[-0.3,-0.28,0.24,0.2],[0.08,0.06,0.2,0.18],[-0.28,0.16,0.14,0.14]]){
      const x=fx*b.w,y=fy*b.h,W1=fw*b.w,H1=fh*b.h;
      g.fillStyle='rgba(0,0,0,.35)'; g.fillRect(x+5,y+6,W1,H1); g.fillStyle='#8b9299'; g.fillRect(x,y,W1,H1); g.fillStyle='#646b73'; g.fillRect(x+3,y+3,W1-6,H1-6);
      g.fillStyle='#3c4248'; g.beginPath(); g.arc(x+W1/2,y+H1/2,Math.min(W1,H1)*0.28,0,Math.PI*2); g.fill(); }
    g.restore(); return;
  }
  if(!horiz) g.rotate(Math.PI/2);   // colmo lungo il lato maggiore
  const lw=horiz?b.w:b.h, lh=horiz?b.h:b.w, hx=lw/2, hy=lh/2, hip=Math.min(hy*0.7,hx*0.45);
  const face=(P,c)=>{ g.fillStyle=c; g.beginPath(); for(const p of P) g.lineTo(p[0],p[1]); g.closePath(); g.fill(); };
  // quattro falde: chiare quelle verso la luce (in alto e a sinistra)
  const up=horiz?lighter(b.c,0.1):darker(b.c,0.24), dn=horiz?darker(b.c,0.24):lighter(b.c,0.1), le=horiz?lighter(b.c,0.03):lighter(b.c,0.05), ri=darker(b.c,0.14);
  face([[-hx,-hy],[hx,-hy],[hx-hip,0],[-hx+hip,0]],up); face([[-hx,hy],[hx,hy],[hx-hip,0],[-hx+hip,0]],dn);
  face([[-hx,-hy],[-hx,hy],[-hx+hip,0]],le); face([[hx,-hy],[hx,hy],[hx-hip,0]],ri);
  g.strokeStyle='rgba(0,0,0,.13)'; g.lineWidth=1.4; g.beginPath();   // file di tegole
  for(let y=7;y<hy;y+=7){ const e=hip*(1-y/hy); for(const s of [-1,1]){ g.moveTo(-hx+e,s*y); g.lineTo(hx-e,s*y); } }
  for(let x=7;x<hip;x+=7){ const e=hy*(1-x/hip); for(const s of [-1,1]){ g.moveTo(s*(hx-x),-e); g.lineTo(s*(hx-x),e); } }
  g.stroke();
  g.strokeStyle='rgba(255,255,255,.3)'; g.lineWidth=2.2; g.beginPath(); g.moveTo(-hx+hip,0); g.lineTo(hx-hip,0); g.stroke();
  g.strokeStyle='rgba(255,255,255,.14)'; g.lineWidth=1.6; g.beginPath(); for(const sx of [-1,1]) for(const sy of [-1,1]){ g.moveTo(sx*(hx-hip),0); g.lineTo(sx*hx,sy*hy); } g.stroke();
  g.strokeStyle='rgba(0,0,0,.35)'; g.lineWidth=1.6; g.strokeRect(-hx+0.8,-hy+0.8,lw-1.6,lh-1.6);
  g.restore();
  const cx=x0+b.w*(horiz?0.7:0.3), cy=y0+b.h*0.3;   // comignolo
  g.fillStyle='rgba(0,0,0,.3)'; g.fillRect(cx-4,cy-3,14,15); g.fillStyle='#b9aea0'; g.fillRect(cx-6,cy-6,12,12); g.fillStyle='#2b2522'; g.fillRect(cx-3,cy-3,6,6);
}

// ================= dispositivi lenti =================
// se il gioco resta sotto i 50 fotogrammi al secondo per circa 3 secondi si spengono gli effetti più pesanti
let fxLow=false, fxAvg=1/60, fxSlow=0;
function fxTick(dt){
  if(fxLow||dt<=0||dt>0.25||document.hidden) return;   // scheda in secondo piano o pausa del browser: non conta
  fxAvg+=(dt-fxAvg)*0.05; fxSlow=fxAvg>1/50?fxSlow+dt:0; if(fxSlow>3) fxLow=true;
}

// ================= riflessi, nuvole, vignettatura =================
let GLINTS=[];   // luccichii animati sull’acqua: x, y, fase, lunghezza
function makeGlints(){
  GLINTS=[]; const G=rng((MAP.seed||1)+77), sea=LAND.length>0, max=sea?2600:900;
  const add=(x,y)=>GLINTS.push([x,y,G()*6.3,9+G()*16]);
  for(const l of LAKES) if(!l.frozen) for(let k=0,n=Math.min(260,l.rx*l.ry/1100);k<n;k++){ const a=G()*6.3,d=Math.sqrt(G())*0.88; add(l.x+Math.cos(a)*l.rx*d,l.y+Math.sin(a)*l.ry*d); }
  for(let i=0;i+1<RIVER.length;i++){ const a=RIVER[i],b=RIVER[i+1]; for(let k=0;k<Math.hypot(b[0]-a[0],b[1]-a[1])/34;k++){ const t=G(); add(a[0]+(b[0]-a[0])*t+(G()*2-1)*20,a[1]+(b[1]-a[1])*t+(G()*2-1)*20); } }
  if(sea) for(let k=0;k<max;k++){ const x=G()*W,y=G()*H; if(!inLand(x,y,40)) add(x,y); }
  // mai sopra la strada (ponti e tratti sul mare)
  GLINTS=GLINTS.filter(q=>{ const n=nearestSeg(q[0],q[1],0,N-1); return n.d>WD[n.i]+48&&!onPitLane(q[0],q[1]); });
}
function drawGlints(g,left,top,vw,vh,t){
  g.fillStyle=TH.water[2];
  for(const q of GLINTS){ if(q[0]<left-30||q[0]>left+vw+30||q[1]<top-30||q[1]>top+vh+30) continue;
    const s=Math.sin(t*1.5+q[2]); if(s<=0) continue;
    g.globalAlpha=s*0.75; g.beginPath(); g.ellipse(q[0]+Math.sin(t*0.6+q[2])*5,q[1],q[3]*(0.5+0.5*s),1.7,0,0,Math.PI*2); g.fill(); }
  g.globalAlpha=1;
}
const CLOUD=(()=>{ const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'), Q=rng(42);
  for(let k=0;k<26;k++){ const a=Q()*6.3,d=Q()*68,x=128+Math.cos(a)*d*1.25,y=128+Math.sin(a)*d*0.7,r=24+Q()*26,gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,'rgba(8,14,34,.34)'); gr.addColorStop(1,'rgba(8,14,34,0)'); g.fillStyle=gr; g.fillRect(0,0,256,256); } return c; })();
// ombre delle nuvole che attraversano la mappa (non di notte, non sulla Luna, non nelle piste al coperto)
function drawClouds(g,left,top,vw,vh,t){
  if(MAP.night||MAP.gravity||TH.road) return;
  g.globalAlpha=0.36; g.imageSmoothingEnabled=true;
  for(let k=0;k<9;k++){ const s=760+(k*317%5)*150, span=W+2*s, x=((k*1777+t*(16+k%3*5))%span)-s, y=(k*1291)%H-s/2;
    if(x<left+vw&&x+s*1.3>left&&y<top+vh&&y+s>top) g.drawImage(CLOUD,x,y,s*1.3,s); }
  g.globalAlpha=1;
}
// aurora boreale ("aurora":true): veli verdi, azzurri e viola che ondeggiano sopra la scena, disegnati a colonne sfumate
const VEILS=[['40,255,150',-0.02,0.5,1.3,0.11],['60,200,255',0.36,0.42,1.7,-0.08],['170,80,255',0.62,0.46,1.1,0.09]].map(v=>{
  const c=document.createElement('canvas'); c.width=1; c.height=128; const q=c.getContext('2d'), gr=q.createLinearGradient(0,0,0,128);
  gr.addColorStop(0,'rgba('+v[0]+',0)'); gr.addColorStop(0.3,'rgba('+v[0]+',.26)'); gr.addColorStop(1,'rgba('+v[0]+',0)'); q.fillStyle=gr; q.fillRect(0,0,1,128); return [c,...v.slice(1)]; });
function drawAurora(g,cw,ch,t){
  const n=96; g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='lighter';
  for(const [c,y0,h,k,v] of VEILS) for(let i=0;i<n;i++){
    const u=i/n, x=Math.round(cw*u), x1=Math.round(cw*(i+1)/n), y=ch*(y0+0.07*Math.sin(u*6.3*k+t*v*6)+0.035*Math.sin(u*11+t*v*9));
    g.globalAlpha=0.5+0.3*Math.sin(u*19*k+t*1.1)+0.2*Math.sin(u*43+t*0.7*k); g.drawImage(c,x,y,x1-x,ch*h);
  }
  g.globalAlpha=1; g.globalCompositeOperation='source-over';
}
// vento: scie chiare che corrono nella direzione in cui soffia
const GUSTS=[]; for(let i=0;i<46;i++) GUSTS.push({x:Math.random(),y:Math.random(),s:0.7+Math.random()*0.7,l:26+Math.random()*50});
let gustT=0;
function drawWind(g,cw,ch,scale){
  const n=performance.now()/1000, dt=state==='pause'?0:Math.min(0.05,n-gustT); gustT=n;
  const ux=Math.cos(WIND.a), uy=Math.sin(WIND.a), v=WIND.f*9*scale;
  g.setTransform(1,0,0,1,0,0); g.lineCap='round'; g.lineWidth=1.6*scale;
  g.strokeStyle='rgba(255,255,255,'+Math.min(0.42,0.1+WIND.f/160).toFixed(3)+')'; g.beginPath();
  for(const q of GUSTS){
    q.x=(q.x+ux*v*q.s*dt/cw+1)%1; q.y=(q.y+uy*v*q.s*dt/ch+1)%1;
    const x=q.x*cw, y=q.y*ch, l=q.l*scale; g.moveTo(x,y); g.lineTo(x-ux*l,y-uy*l);
  }
  g.stroke();
}
const VIG=document.createElement('canvas');
function drawVignette(g,cw,ch){
  const vw=Math.ceil(cw/4), vh=Math.ceil(ch/4);
  if(VIG.width!==vw||VIG.height!==vh){ VIG.width=vw; VIG.height=vh; const v=VIG.getContext('2d'), r=Math.hypot(vw,vh)/2, gr=v.createRadialGradient(vw/2,vh/2,r*0.5,vw/2,vh/2,r);
    gr.addColorStop(0,'rgba(8,8,30,0)'); gr.addColorStop(1,'rgba(8,8,30,.28)'); v.fillStyle=gr; v.fillRect(0,0,vw,vh); }
  g.drawImage(VIG,0,0,cw,ch);
}
