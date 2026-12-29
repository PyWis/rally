// Rally 1977 · costanti, salvataggi, tracciato, superfici, ostacoli e corsia box
// I file del gioco condividono le variabili globali: vanno caricati nell’ordine di js/avvio.js
"use strict";
const ALL_MAPS=RallyPiste.all;   // piste caricate da js/avvio.js
const $=id=>document.getElementById(id);
// ================= costanti =================
let W = 6400, H = 4800, WRES = 0.5;   // dimensione e risoluzione della mappa (cambiano con la pista)
let TW = 170, HALF = TW / 2;   // larghezza della pista al traguardo (cambia con la pista)
let WD=null;                    // mezza larghezza della pista punto per punto
const KMH = 0.32, VMAX = 585;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const wrapA=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a;};
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
let R = rng(1);
// le piste arrivano dai file della cartella "piste1977"; le finali (Sydney) non sono tra le piste normali
const MAPS = ALL_MAPS.filter(m=>!m.final&&!m.special), FINALS = ALL_MAPS.filter(m=>m.final||m.special);
const SYDNEY = FINALS.find(m=>m.special==='sydney')||FINALS[0]||null;
// piste di un campionato: "tracks" (id); i campionati salvati prima delle nuove piste usano le 6 originali
const OLD6=['valle','costa','colli','capitol','deserto','campagna'];
const chIds=ch=>ch.tracks||OLD6, chLen=ch=>chIds(ch).length;
const chMap=(ch,k)=>{const id=chIds(ch)[k==null?ch.round:k]; return ALL_MAPS.find(m=>m.id===id)||MAPS[0];};   // anche le finali: campionato Internazionale

// ================= salvataggi =================
const STORE_KEY='rally1977.v1';
const SAVE={played:{},records:{},ghosts:{},champ:null,audio:true,track:0};   // gare fatte e licenze: vedi js/menu.js
try{const s=localStorage.getItem(STORE_KEY); if(s) Object.assign(SAVE,JSON.parse(s));}catch(_){}
function store(){try{localStorage.setItem(STORE_KEY,JSON.stringify(SAVE));}catch(_){}}
// pista ridisegnata ("layout" nel file della pista): record e fantasma del vecchio tracciato non valgono più.
// Le vittorie e gli sblocchi restano.
{ const LY=SAVE.layouts||(SAVE.layouts={}); let ch=false;
  for(const m of ALL_MAPS){ const v=m.layout||1; if((LY[m.id]||1)===v) continue;
    for(const k of Object.keys(SAVE.records)) if(k.startsWith(m.id+':')) delete SAVE.records[k];
    delete SAVE.ghosts[m.id]; LY[m.id]=v; ch=true; }
  if(ch) store(); }

// ================= tracciato (dipende dalla pista caricata) =================
let MAP=null, TH=null, T=[], N=0, SEG=null, S=null, L=1, VS=null, VSR=null, NEXTC_D=null, NEXTC_SIDE=null;
let F=0, fp=null, STAND=null, PIT=null, PIT_PTS=[], PB=[0,0,0,0], LAKES=[], RIVER=[], ZONES=[], trees=[];
const STEPS=28;   // punti del tracciato per ogni waypoint: il waypoint k è il punto k*STEPS
// teleporter ("teleport":[a,b] = waypoint di entrata e di uscita): il tratto tra i due portali non esiste,
// non si disegna e non si guida. hidOf dà, per ogni segmento del tracciato, 1 se è nel tratto nascosto
function hidOf(m,M){const h=new Uint8Array(M); if(m.teleport) for(let i=m.teleport[0]*STEPS;i<m.teleport[1]*STEPS;i++) h[i]=1; return h;}
let HID=new Uint8Array(0), TELE=null;
// rettilinei attaccati ("twin":{a:[wp,wp],b:[wp,wp]}): due tratti affiancati, percorsi in versi opposti, senza niente in mezzo.
// Si può passare dall’uno all’altro (vedi twinCross in js/regole.js)
let TWIN=null;
function twinNear(c,near){
  const inR=(r,i)=>(i>=r[0]&&i<=r[1])||i-N>=r[0], h=c.lastIdx, o=inR(TWIN.a,h)?TWIN.b:inR(TWIN.b,h)?TWIN.a:null;
  c.twinOn=false; if(!o) return near;
  const own=nearestSeg(c.x,c.y,h-50,h+50);   // si resta sul proprio rettilineo anche quando si è sull’altro
  if(own.d>700) return near;
  if(own.d<=WD[own.i]) return own;
  const q=nearestSeg(c.x,c.y,o[0],o[1]); if(q.d>=WD[q.i]) return own;
  // attraversamento già punito e auto girata nel verso dell’altro rettilineo: la gara continua da lì
  const t=T[q.i]; if(c.twinX&&Math.cos(c.a)*t.tx+Math.sin(c.a)*t.ty>0.5&&c.vx*t.tx+c.vy*t.ty>40) return q;
  c.twinOn=true; return own;
}
// salto ("jump":{wp:k, dmg:12}): punto del tracciato del trampolino e danni all’atterraggio · notte ("night":true): luci dei lampioni
let JUMP=null, JUMP_DMG=12, NIGHT_L=[];
function buildTrack(WP){
  const pts=[],n=WP.length;
  for(let i=0;i<n;i++){
    const p0=WP[(i-1+n)%n],p1=WP[i],p2=WP[(i+1)%n],p3=WP[(i+2)%n];
    for(let s=0;s<STEPS;s++){
      const t=s/STEPS,t2=t*t,t3=t2*t;
      const f=(a,b,c,d)=>0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);
      pts.push({x:f(p0[0],p1[0],p2[0],p3[0]),y:f(p0[1],p1[1],p2[1],p3[1])});
    }
  }
  const M=pts.length;
  for(let i=0;i<M;i++){
    const a=pts[(i-1+M)%M],b=pts[(i+1)%M],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;
    pts[i].tx=dx/l;pts[i].ty=dy/l;pts[i].nx=-dy/l;pts[i].ny=dx/l;
  }
  return pts;
}
function pointAt(s,off){
  s=((s%L)+L)%L; let lo=0,hi=N-1;
  while(lo<hi){const m=(lo+hi+1)>>1; if(S[m]<=s) lo=m; else hi=m-1;}
  const a=T[lo],b=T[(lo+1)%N],t=(s-S[lo])/SEG[lo];
  const nx=a.nx+(b.nx-a.nx)*t, ny=a.ny+(b.ny-a.ny)*t;
  return {x:a.x+(b.x-a.x)*t+nx*off,y:a.y+(b.y-a.y)*t+ny*off,i:lo};
}
function nearestSeg(x,y,from,to){
  let best=1e15,bi=0,bt=0;
  for(let k=from;k<=to;k++){
    const i=((k%N)+N)%N; if(HID[i]) continue;   // il tratto del teleporter non c’è
    const a=T[i],b=T[(i+1)%N],dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy;
    let t=((x-a.x)*dx+(y-a.y)*dy)/l2; t=t<0?0:t>1?1:t;
    const px=a.x+dx*t-x,py=a.y+dy*t-y,d=px*px+py*py;
    if(d<best){best=d;bi=i;bt=t;}
  }
  return {d:Math.sqrt(best),i:bi,t:bt};
}
function nearestTrack(x,y,hint){
  // circuito con incrocio: si resta sul ramo che si stava percorrendo anche lontano dalla pista
  if(hint!=null){const r=nearestSeg(x,y,hint-50,hint+50); if(r.d<260||(MAP&&MAP.cross&&r.d<1200)) return r;}
  return nearestSeg(x,y,0,N-1);
}
function distPoly(x,y,P){
  let best=1e15;
  for(let i=0;i<P.length-1;i++){
    const a=P[i],b=P[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy;
    let t=((x-a[0])*dx+(y-a[1])*dy)/l2; t=t<0?0:t>1?1:t;
    const px=a[0]+dx*t-x,py=a[1]+dy*t-y,d=px*px+py*py;
    if(d<best)best=d;
  }
  return Math.sqrt(best);
}

// ================= acqua e superfici =================
const RIVER_HALF=35;
function inLake(x,y,m){for(const l of LAKES){const ex=(x-l.x)/(l.rx+m),ey=(y-l.y)/(l.ry+m);if(ex*ex+ey*ey<1)return true;}return false;}
// isole ("land"): fuori dalle isole è mare. inLand con m negativo = dentro la costa di m
let LAND=[];
function inLand(x,y,m){for(const l of LAND){const ex=(x-l.x)/(l.rx+m),ey=(y-l.y)/(l.ry+m);if(ex*ex+ey*ey<1)return true;}return false;}
function inGrass(x,y,m){for(const l of LAND){const b=(l.beach||110)+m,ex=(x-l.x)/(l.rx-b),ey=(y-l.y)/(l.ry-b);if(l.rx>b&&l.ry>b&&ex*ex+ey*ey<1)return true;}return false;}
function inWater(x,y){
  for(const l of LAKES){ if(l.frozen) continue; const ex=(x-l.x)/l.rx,ey=(y-l.y)/l.ry; if(ex*ex+ey*ey<1) return true; }   // lago ghiacciato: ci si scivola sopra, non si affonda
  return distPoly(x,y,RIVER)<RIVER_HALF||(LAND.length>0&&!inLand(x,y,0));
}
// piazze: grandi aree lastricate dove si può guidare ovunque
let SQUARES=[], WALLS=null, BUILDINGS=[];
function inSquare(x,y,m=0){for(const q of SQUARES) if(Math.abs(x-q.x)<q.w/2+m&&Math.abs(y-q.y)<q.h/2+m) return true; return false;}
// superfici: 0 asfalto, 1 cordolo, 2 terra, 3 erba, 4 acqua
const SURF=[
  {drag:1.0,grip:10.5,acc:1.00},
  {drag:1.4,grip:8.6, acc:1.00},
  {drag:2.0,grip:5.7, acc:0.85},
  {drag:3.2,grip:4.4, acc:0.70},
  {drag:7.0,grip:2.0, acc:0.20}];
const WET=[0.28,0.28,0.4,0.45,1];   // gomme da asciutto sotto la pioggia: grip crollato
const TYRES={
  soft:{name:'Morbide',k:'M',color:'#ff5a4f',acc:1.10,wear:1.10},
  hard:{name:'Dure',   k:'D',color:'#f3efd8',acc:1.00,wear:1.00},
  wet: {name:'Pioggia',k:'P',color:'#5aa8ff',acc:1.00,wear:1.00}};   // con il sereno usura +40%
// regole speciali delle piste
//   softOnly (Salina): le dure non si possono usare e le morbide non finiscono mai
//   gravity (Luna): meno aderenza laterale e frenate più lunghe (1 = normale)
//   fullRepair (Monte Jump): a ogni sosta la riparazione è sempre completa
//   noSC: niente safety car, solo bandiera rossa · noRed (Aeroporto): niente bandiera rossa, solo safety car
//   noSC e noRed insieme (Stazione orbitale): la gara non si neutralizza mai
//   knockout (Luna Park): a ogni giro del primo l’ultima auto in gara è eliminata, finché ne restano "knockout"
//   deck (Stazione orbitale): larghezza della passerella oltre il bordo della pista, poi il vuoto
//   wind (Aeroporto): vento, vedi windTick
const fixTyre=t=>(MAP&&MAP.softOnly&&t==='hard')?'soft':t;
const GRAV=()=>(MAP&&MAP.gravity)||1;
// vento ("wind":{a:direzione in gradi, da:oscillazione, v:forza, gust:raffiche}). La forza è lo spostamento laterale in px al secondo.
// A ogni partenza si sorteggia il verso (a oppure a+180); poi direzione e forza cambiano piano, con le raffiche.
let WIND=null;
function windInit(){
  const m=MAP.wind; WIND=m?{a0:(m.a+(Math.random()<0.5?180:0))*Math.PI/180,p:Math.random()*6.3,q:Math.random()*6.3,t:0,x:0,y:0,a:0,f:0}:null;
  if(WIND) windTick(0);
}
function windTick(dt){
  if(!WIND) return;
  const m=MAP.wind, W1=WIND, t=W1.t+=dt;
  const g=Math.max(0,Math.sin(t*0.55+W1.p)*0.6+Math.sin(t*0.23+W1.q)*0.6);   // raffiche: da 0 a circa 1
  W1.a=W1.a0+(m.da||0)*Math.PI/180*Math.sin(t*0.07+W1.q);
  W1.f=m.v+(m.gust||0)*g;
  W1.x=Math.cos(W1.a)*W1.f; W1.y=Math.sin(W1.a)*W1.f;
}
// nome del vento: da dove soffia
const windName=()=>['ovest','nord-ovest','nord','nord-est','est','sud-est','sud','sud-ovest'][((Math.round(WIND.a/(Math.PI/4))%8)+8)%8];
// meteo che cambia ogni ora (rain:{hourly:[...]}): ogni ora di orologio sceglie uno dei profili, uguale per tutte le gare di quell’ora
function hourWeather(m){
  const r=m&&m.rain; if(!r||!r.hourly) return null;
  const h=Math.floor(Date.now()/3600000), k=(Math.imul(h^(h>>>7),2654435761)>>>0)%r.hourly.length;
  return r.hourly[k];
}
function surfaceAt(x,y,d,i){
  const hw=WD?WD[i]:HALF;
  if(d<hw||inSquare(x,y)) return 0;
  if(onPitLane(x,y)) return 0;
  if(d<hw+10) return 1;
  if(d<hw+26) return 2;
  if(MAP.deck&&d>hw+MAP.deck&&!nearPit(x,y)) return 4;   // Stazione orbitale: oltre la passerella c’è il vuoto
  if(inWater(x,y)) return 4;
  return 3;
}

// ================= ostacoli (griglia spaziale) =================
const CELL=128; let GW=Math.ceil(W/CELL), GH=Math.ceil(H/CELL);
let grid=new Array(GW*GH);
function gridAdd(o){const k=Math.floor(o.y/CELL)*GW+Math.floor(o.x/CELL);(grid[k]||(grid[k]=[])).push(o);}
function gridQuery(x,y,fn){
  const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);
  for(let j=cy-1;j<=cy+1;j++){ if(j<0||j>=GH) continue;
    for(let i=cx-1;i<=cx+1;i++){ if(i<0||i>=GW) continue; const c=grid[j*GW+i]; if(c) for(const o of c) fn(o); } }
}

// ================= corsia box =================
let PO=-(HALF+95), EDGE=-(HALF-25);
const PIT_HALF=35, RAMP=180, PIT_TIME=10, PIT_STOP=4;
const sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
function pitOff(s){
  if(s<PIT.sB) return EDGE+(PO-EDGE)*sm((s-PIT.sA)/RAMP);
  if(s>PIT.sC) return PO+(EDGE-PO)*sm((s-PIT.sC)/RAMP);
  return PO;
}
const pitPos=s=>pointAt(s,pitOff(s));
function onPitLane(x,y){
  if(x<PB[0]-60||x>PB[2]+60||y<PB[1]-60||y>PB[3]+60) return false;
  return distPoly(x,y,PIT_PTS)<PIT_HALF;
}
const garageS=k=>S[F]+80+k*48;          // ogni squadra ha il suo box, dopo la linea del traguardo (12 squadre)
const relS=v=>{let r=((v%L)+L)%L; if(r>L/2) r-=L; return r;};

