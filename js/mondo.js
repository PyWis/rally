// Rally 1977 · grafica delle auto, disegno del mondo e minimappa
// I file del gioco condividono le variabili globali: vanno caricati nell’ordine di js/avvio.js
"use strict";
// ================= auto (grafica) =================
const COLORS=[
  {name:'ITA',full:'Italia',        body:'#d7262b',roof:'#a51a1f',stripe:null},
  {name:'FRA',full:'Francia',       body:'#2f62d8',roof:'#21469e',stripe:null},
  {name:'ESP',full:'Spagna',        body:'#f2c320',roof:'#bf9410',stripe:'#d7262b'},
  {name:'GBR',full:'Regno Unito',   body:'#2a9d4a',roof:'#1d7135',stripe:null},
  {name:'JPN',full:'Giappone',      body:'#ecebe4',roof:'#bdbcb4',stripe:'#d7262b',single:true},
  {name:'NZL',full:'Nuova Zelanda', body:'#f07a1c',roof:'#b85a10',stripe:null},
  {name:'DEU',full:'Germania',      body:'#8e9297',roof:'#6b6f74',stripe:null},
  {name:'ARG',full:'Argentina',     body:'#6cc4e8',roof:'#4a9cc0',stripe:'#f2c320'},
  {name:'USA',full:'Stati Uniti',   body:'#ecebe4',roof:'#bdbcb4',stripe:'#2f62d8'},
  {name:'SWE',full:'Svezia',        body:'#f2c320',roof:'#bf9410',stripe:'#2f62d8',single:true},
  {name:'FIN',full:'Finlandia',     body:'#1d4fae',roof:'#143a82',stripe:'#f4f4f0',single:true},
  {name:'BRA',full:'Brasile',       body:'#139447',roof:'#0d6c33',stripe:'#f2c320',single:true}];
// i campionati salvati con i vecchi nomi (es. "Italia 2") passano alle sigle ISO-3 (ITA2); le chiavi dei punti restano uguali
for(const ch of [SAVE.champ,SAVE.fia]) if(ch&&ch.roster) for(const r of ch.roster){
  const m=String(r.name||'').match(/ (\d+)$/); if(COLORS[r.team]) r.name=COLORS[r.team].name+(m?m[1]:'');
}
const DIRS=32, SPR=32;
function drawCar(g,c){
  g.fillStyle='#111'; for(const [x,y] of [[-12,-10],[12,-10],[-12,10],[12,10]]) g.fillRect(x-5,y-3,10,6);
  g.fillStyle=c.body; g.beginPath(); g.roundRect(-20,-10,40,20,5); g.fill();
  if(c.stripe){ g.fillStyle=c.stripe; if(c.single) g.fillRect(-20,-2,40,4); else {g.fillRect(-20,-5,40,3); g.fillRect(-20,2,40,3);} }
  g.fillStyle=c.roof; g.fillRect(-9,-8,11,16);
  g.fillStyle='#f4f4f0'; g.beginPath(); g.arc(-3.5,0,4,0,Math.PI*2); g.fill();
  g.fillStyle='#1b2733'; g.fillRect(2,-8,6,16); g.fillRect(-12,-7,3,14);
  g.fillStyle='#fff6a0'; g.fillRect(17,-8,3,4); g.fillRect(17,4,3,4);
  g.fillStyle='#222'; g.fillRect(-22,-10,3,20);
}
function makeSprites(col){
  const arr=[];
  for(let d=0;d<DIRS;d++){const c=document.createElement('canvas');c.width=c.height=SPR;const g=c.getContext('2d');
    g.translate(SPR/2,SPR/2);g.rotate(d/DIRS*Math.PI*2);g.scale(RES,RES);drawCar(g,col);arr.push(c);}
  return arr;
}
const SC_SPR=makeSprites({body:'#f4f4f0',roof:'#f2c320',stripe:'#1b1b1b'});
const GHOST_SPR=makeSprites({body:'#9fe6ff',roof:'#5cc4ec',stripe:'#ffffff',single:true});
const SPRITES=COLORS.map(makeSprites);
const dirOf=a=>((Math.round(a/(Math.PI*2)*DIRS)%DIRS)+DIRS)%DIRS;

// ================= mondo =================
const wc=document.createElement('canvas'); wc.width=W*WRES; wc.height=H*WRES;
const w=wc.getContext('2d'); w.scale(WRES,WRES);
const cleanWorld=document.createElement('canvas'); cleanWorld.width=wc.width; cleanWorld.height=wc.height;
const cleanCtx=cleanWorld.getContext('2d');
function resetWorld(){ w.save(); w.setTransform(1,0,0,1,0,0); w.drawImage(cleanWorld,0,0); w.restore(); }

function loadTrack(m){
  MAP=m; TH=m.colors; R=rng(m.seed);
  {const ws=m.world||[6400,4800], wr=m.worldRes||0.5;
    if(ws[0]!==W||ws[1]!==H||wr!==WRES){
      W=ws[0]; H=ws[1]; WRES=wr; MS=MW/W;
      wc.width=Math.round(W*WRES); wc.height=Math.round(H*WRES); cleanWorld.width=wc.width; cleanWorld.height=wc.height;
    }
    w.setTransform(WRES,0,0,WRES,0,0); GW=Math.ceil(W/CELL); GH=Math.ceil(H/CELL);}
  T=buildTrack(m.waypoints); N=T.length;
  HID=hidOf(m,N); TELE=m.teleport?{iA:m.teleport[0]*STEPS,iB:m.teleport[1]*STEPS}:null;
  JUMP=m.jump?m.jump.wp*STEPS:null; JUMP_DMG=m.jump&&m.jump.dmg!=null?m.jump.dmg:12;
  SEG=new Float64Array(N); S=new Float64Array(N+1);
  for(let i=0;i<N;i++){const b=T[(i+1)%N];SEG[i]=Math.hypot(b.x-T[i].x,b.y-T[i].y);S[i+1]=S[i]+SEG[i];}
  L=S[N];
  // velocità “sicura” in ogni punto e verso della curva
  VS=new Float64Array(N); VSR=new Float64Array(N); const turn=new Float64Array(N);   // VSR: velocità in curva senza il tetto di VMAX
  for(let i=0;i<N;i++){
    const a=T[(i-5+N)%N],b=T[(i+5)%N];
    const sd=wrapA(Math.atan2(b.ty,b.tx)-Math.atan2(a.ty,a.tx)), dth=Math.abs(sd);
    let arc=0; for(let k=-5;k<5;k++) arc+=SEG[(i+k+N)%N];
    const r=dth<1e-4?1e9:arc/dth;
    VSR[i]=Math.min(1.9*r,Math.sqrt(1000*r)); VS[i]=Math.min(VMAX,VSR[i]); turn[i]=sd;
    if(HID[i]){VS[i]=VSR[i]=VMAX; turn[i]=0;}   // nel teleporter si entra a tutta
  }
  // distanza dalla prossima staccata e lato interno della curva (per i sorpassi del computer)
  NEXTC_D=new Float64Array(N); NEXTC_SIDE=new Int8Array(N);
  for(let i=0;i<N;i++){
    let d=0; NEXTC_D[i]=1e9; NEXTC_SIDE[i]=0;
    for(let k=0;k<140;k++){const j=(i+k)%N;
      if(VS[j]<0.85*VMAX){NEXTC_D[i]=d; NEXTC_SIDE[i]=turn[j]>=0?1:-1; break;}
      d+=SEG[j]; if(d>1600) break;}
  }
  // larghezza: "width" di base, "straightWidth" sui rettilinei, raccordate dolcemente
  {const baseW=m.width||170, strW=m.straightWidth||baseW, raw=new Float64Array(N);
    for(let i=0;i<N;i++) raw[i]=(VS[i]>=0.93*VMAX?strW:baseW)/2;
    WD=new Float64Array(N); for(let i=0;i<N;i++){let a=0; for(let k=-14;k<=14;k++) a+=raw[(i+k+N)%N]; WD[i]=a/29;}}
  LAKES=m.lakes||[]; RIVER=m.river||[]; SQUARES=m.squares||[]; LAND=m.land||[];
  grid=new Array(GW*GH);
  for(const q of SQUARES){ if(q.fountain) gridAdd({x:q.fountain.x,y:q.fountain.y,r:q.fountain.r}); for(const st of q.statues||[]) gridAdd({x:st.x,y:st.y,r:st.r}); }
  for(const o of m.obstacles||[]) gridAdd({x:o.x,y:o.y,r:o.r});   // ostacoli della pista (es. il faro)
  const inClear=(x,y,pad)=>(m.clear||[]).some(z=>Math.hypot(x-z.x,y-z.y)<z.r+pad);   // zone senza alberi né case
  // traguardo e tribuna
  F=0;{let b=1e15;for(let i=0;i<N;i++){const d=(T[i].x-m.finish[0])**2+(T[i].y-m.finish[1])**2;if(d<b){b=d;F=i;}}}
  fp=T[F];
  // nella zona dei box la larghezza resta quella del traguardo
  HALF=WD[F]; TW=2*HALF; PO=-(HALF+95); EDGE=-(HALF-25);
  for(let i=0;i<N;i++){const r=relS(S[i]-S[F]); if(r>-760&&r<960) WD[i]=HALF;}
  STAND={x:fp.x+fp.nx*(HALF+100),y:fp.y+fp.ny*(HALF+100),a:Math.atan2(fp.ty,fp.tx),w:260,h:50};
  for(let k=-4;k<=4;k++) gridAdd({x:STAND.x+Math.cos(STAND.a)*k*30,y:STAND.y+Math.sin(STAND.a)*k*30,r:26});
  // corsia box
  PIT={sA:S[F]-650}; PIT.sB=PIT.sA+RAMP; PIT.sC=S[F]+680; PIT.sD=PIT.sC+RAMP;   // corsia allungata per i 12 garage
  PIT_PTS=[]; for(let s=PIT.sA;s<=PIT.sD+0.1;s+=15){const p=pitPos(s);PIT_PTS.push([p.x,p.y]);}
  PB=[1e9,1e9,-1e9,-1e9]; for(const [x,y] of PIT_PTS){PB=[Math.min(PB[0],x),Math.min(PB[1],y),Math.max(PB[2],x),Math.max(PB[3],y)];}
  for(let s=PIT.sB+30;s<=PIT.sC-30;s+=12){const p=pointAt(s,-(HALF+51)); gridAdd({x:p.x,y:p.y,r:5});}  // muretto
  // circuito cittadino: barriere su tutto il percorso, aperte solo all’ingresso e all’uscita dei box
  WALLS=null;
  if(m.walls){
    WALLS=[[],[]];
    for(let s=0;s<L;s+=12){
      const i=pointAt(s,0).i, r=relS(s-PIT.sA);
      for(const sg of [-1,1]){
        const side=WALLS[sg<0?0:1];
        if(sg<0&&r>-40&&r<PIT.sD-PIT.sA+40){side.push(null); continue;}
        const p=pointAt(s,sg*(WD[i]+16)); gridAdd({x:p.x,y:p.y,r:5}); side.push([p.x,p.y]);
      }
    }
  }
  // notte: lampioni lungo la pista, a lati alterni, più le luci proprie della pista ("lights": lanterne, insegne)
  NIGHT_L=[];
  if(m.night){
    let k=0;
    for(let s=0;s<L;s+=340){ const pi=pointAt(s,0).i; if(HID[pi]) continue;
      const sg=(k++%2)?1:-1, p=pointAt(s,sg*(WD[pi]+38)); NIGHT_L.push({x:p.x,y:p.y,r:300,c:m.lampColor||'rgba(255,214,150,.55)',lamp:true}); }
    for(const l of m.lights||[]) NIGHT_L.push({x:l.x,y:l.y,r:l.r||220,c:l.c||'rgba(255,90,90,.6)'});
  }
  // case attorno alle piazze
  BUILDINGS=[];
  for(const q of SQUARES){
    for(const [ex,ey,dx,dy,len] of [[-1,-1,1,0,q.w],[-1,1,1,0,q.w],[-1,-1,0,1,q.h],[1,-1,0,1,q.h]]){
      for(let t=40;t<len-40;t+=95){
        const bw=dx?80:56, bh=dx?56:80, x=q.x+ex*q.w/2+dx*t+(dx?0:ex*52), y=q.y+ey*q.h/2+dy*t+(dy?0:ey*52);
        const ns=nearestSeg(x,y,0,N-1); if(ns.d<WD[ns.i]+70) continue;
        BUILDINGS.push({x,y,w:bw,h:bh,c:['#c9a27a','#d8b48a','#b88a62','#e0c49c'][(t/95|0)%4]});
      }
    }
  }
  // alberi, raggruppati in boschi
  const forests=[]; for(let i=0;i<(m.forests||14);i++) forests.push({x:R()*W,y:R()*H,r:350+R()*450});
  for(const [fx,fy,fr] of m.forestsAt||[]) forests.push({x:fx,y:fy,r:fr});
  trees=[];
  const maxT=m.trees||1500, pals=TH.trees.length;
  for(let tries=0;tries<26000&&trees.length<maxT;tries++){
    const x=60+R()*(W-120), y=60+R()*(H-120);
    let dens=0.18; for(const f of forests){const d2=(x-f.x)**2+(y-f.y)**2; dens=Math.max(dens,Math.exp(-d2/(2*f.r*f.r)));}
    if(R()>dens) continue;
    if(inLake(x,y,45+((LAKES.find(l=>l.beach)||{}).beach||0))||distPoly(x,y,RIVER)<RIVER_HALF+30) continue;
    if(LAND.length&&!inGrass(x,y,25)) continue;
    if(m.dunes&&m.dunes.some(d=>((x-d.x)/(d.rx+30))**2+((y-d.y)/(d.ry+30))**2<1)) continue;
    if(Math.hypot(x-STAND.x,y-STAND.y)<200) continue;
    if(distPoly(x,y,PIT_PTS)<150||inSquare(x,y,190)) continue;
    if(inClear(x,y,0)) continue;
    let ok=true; gridQuery(x,y,o=>{if((o.x-x)**2+(o.y-y)**2<36*36) ok=false;}); if(!ok) continue;
    {const ns=nearestSeg(x,y,0,N-1); if(ns.d<WD[ns.i]+(m.walls?110:60)) continue;}
    const r=14+R()*10, t={x,y,r:r*0.8,draw:r,type:R()<TH.pineRatio?1:0,pal:pals>1?(R()*pals)|0:0};
    trees.push(t); gridAdd(t);
  }
  // città: isolati di case al posto dei boschi
  if(TH.city){
    for(let tries=0;tries<(m.buildings||700)*20&&BUILDINGS.length<(m.buildings||700);tries++){
      const tall=TH.tall&&R()<0.3, sz=tall?2:1;   // "tall": qualche grattacielo più grande
      const bw=(60+R()*120)*(tall?1.3:1), bh=(60+R()*120)*(tall?1.3:1), x=80+R()*(W-160), y=80+R()*(H-160), rad=Math.hypot(bw,bh)/2;
      if(inLake(x,y,rad+30)||distPoly(x,y,RIVER)<RIVER_HALF+40+rad) continue;
      if(Math.hypot(x-STAND.x,y-STAND.y)<240+rad||distPoly(x,y,PIT_PTS)<170+rad) continue;
      if(inClear(x,y,rad)) continue;
      const ns=nearestSeg(x,y,0,N-1); if(ns.d<WD[ns.i]+60+rad) continue;
      let ok=true; for(const b of BUILDINGS) if(Math.abs(b.x-x)<(b.w+bw)/2+14&&Math.abs(b.y-y)<(b.h+bh)/2+14){ok=false;break;}
      if(ok) for(const t of trees) if(Math.abs(t.x-x)<bw/2+t.draw&&Math.abs(t.y-y)<bh/2+t.draw){ok=false;break;}
      if(!ok) continue;
      BUILDINGS.push({x,y,w:bw,h:bh,c:TH.roofs[(R()*TH.roofs.length)|0],tall:sz>1});
    }
  }
  // villaggio: un gruppo di case in una zona della pista
  if(m.village){
    const v=m.village; let placed=0;
    for(let tries=0;tries<v.n*60&&placed<v.n;tries++){
      const a=R()*Math.PI*2, dd=Math.sqrt(R())*v.r, x=v.x+Math.cos(a)*dd, y=v.y+Math.sin(a)*dd;
      const bw=60+R()*60, bh=50+R()*50, rad=Math.hypot(bw,bh)/2;
      if(LAND.length&&!inGrass(x,y,rad)) continue;
      if(inLake(x,y,rad+30)||inClear(x,y,rad)||Math.hypot(x-STAND.x,y-STAND.y)<240+rad||distPoly(x,y,PIT_PTS)<170+rad) continue;
      const ns=nearestSeg(x,y,0,N-1); if(ns.d<WD[ns.i]+60+rad) continue;
      let ok=true; for(const b of BUILDINGS) if(Math.abs(b.x-x)<(b.w+bw)/2+16&&Math.abs(b.y-y)<(b.h+bh)/2+16){ok=false;break;}
      if(ok) for(const t of trees) if(Math.abs(t.x-x)<bw/2+t.draw&&Math.abs(t.y-y)<bh/2+t.draw){ok=false;break;}
      if(!ok) continue;
      BUILDINGS.push({x,y,w:bw,h:bh,c:TH.roofs[(R()*TH.roofs.length)|0]}); placed++;
    }
  }
  // palazzi e case sono ostacoli: ogni edificio entra in tutte le celle che copre
  for(const b of BUILDINGS){
    const o={x:b.x,y:b.y,rect:true,hw:b.w/2,hh:b.h/2,r:0};
    for(let gy=Math.max(0,Math.floor((b.y-b.h/2)/CELL));gy<=Math.min(GH-1,Math.floor((b.y+b.h/2)/CELL));gy++)
      for(let gx=Math.max(0,Math.floor((b.x-b.w/2)/CELL));gx<=Math.min(GW-1,Math.floor((b.x+b.w/2)/CELL));gx++){const k=gy*GW+gx;(grid[k]||(grid[k]=[])).push(o);}
  }
  ZONES=(m.zones||[]).map(([name,x,y])=>{const n=nearestSeg(x,y,0,N-1),p=T[n.i];return {name,x:p.x,y:p.y,r:320};});
  drawWorld();
  cleanCtx.clearRect(0,0,cleanWorld.width,cleanWorld.height); cleanCtx.drawImage(wc,0,0);
  drawMiniBg();
  cars=[]; player=null; SC=null; particles.length=0; ORDER=[];
  cam.x=fp.x; cam.y=fp.y;
}

function drawWorld(){
  w.setLineDash([]); w.globalAlpha=1;
  const greens=TH.greens;
  const AK=W*H/30720000, LK=Math.max(1,L/22000);   // più area e più pista: più dettagli
  const [wa,wb,wcol]=TH.water;
  let landClip=null;
  if(LAND.length){   // mare con isole: acqua, fondale basso, spiaggia, poi l’erba solo dentro le isole
    w.fillStyle=wa; w.fillRect(0,0,W,H);
    for(let i=0;i<6000*AK;i++){const x=R()*W,y=R()*H; if(inLand(x,y,90)) continue; w.fillStyle=R()<0.6?wb:wcol; w.fillRect(x,y,16,4);}
    const ell=(l,m,c)=>{w.fillStyle=c; w.beginPath(); w.ellipse(l.x,l.y,l.rx+m,l.ry+m,0,0,Math.PI*2); w.fill();};
    for(const l of LAND) ell(l,70,wb);
    for(const l of LAND) ell(l,26,wcol);
    for(const l of LAND) ell(l,0,TH.sand);
    for(let i=0;i<3000*AK;i++){const x=R()*W,y=R()*H; if(!inLand(x,y,-6)||inGrass(x,y,-6)) continue; w.fillStyle=R()<0.5?'rgba(255,255,255,.35)':'rgba(150,120,70,.25)'; w.fillRect(x,y,5,5);}
    landClip=new Path2D(); for(const l of LAND){const b=l.beach||110; landClip.moveTo(l.x+l.rx-b,l.y); landClip.ellipse(l.x,l.y,l.rx-b,l.ry-b,0,0,Math.PI*2);}
    w.save(); w.clip(landClip);
  }
  w.fillStyle=TH.grass; w.fillRect(0,0,W,H);
  for(let i=0;i<28000*AK;i++){const s=6+R()*12;w.fillStyle=greens[(R()*greens.length)|0];w.fillRect(R()*W,R()*H,s,s*(0.5+R()));}
  for(let i=0;i<2000*AK;i++){w.fillStyle=R()<0.5?TH.flowers[0]:TH.flowers[1];w.fillRect(R()*W,R()*H,4,4);}
  if(landClip) w.restore();
  // disegni sotto la pista, definiti nel file della pista (es. la griglia di Matrix)
  if(typeof MAP.ground==='function'){ w.save(); try{ MAP.ground(w,{R,colors:TH,map:MAP,W,H}); }catch(err){ console.error('Pista '+MAP.id+': errore in ground()',err); } w.restore(); }
  for(const d of MAP.dunes||[]){   // dune di sabbia
    w.fillStyle=TH.sand; w.beginPath(); w.ellipse(d.x,d.y,d.rx,d.ry,0,0,Math.PI*2); w.fill();
    w.strokeStyle='rgba(150,120,70,.35)'; w.lineWidth=5;
    for(let k=1;k<4;k++){w.beginPath(); w.ellipse(d.x,d.y-d.ry*0.15*k,d.rx*(1-k*0.2),d.ry*(1-k*0.25),0,Math.PI*1.1,Math.PI*1.9); w.stroke();}
  }
  for(const l of LAKES){
    const bch=l.beach||26;
    const ell=(rx,ry,c)=>{w.fillStyle=c;w.beginPath();w.ellipse(l.x,l.y,rx,ry,0,0,Math.PI*2);w.fill();};
    ell(l.rx+bch,l.ry+bch*0.85,TH.sand); ell(l.rx,l.ry,wa); ell(l.rx*0.7,l.ry*0.6,wb);
    if(l.frozen){ w.strokeStyle='rgba(255,255,255,.7)'; w.lineWidth=3;
      for(let k=0;k<14;k++){let x=l.x+(R()*2-1)*l.rx*0.6,y=l.y+(R()*2-1)*l.ry*0.6; w.beginPath(); w.moveTo(x,y);
        for(let j=0;j<4;j++){x+=(R()*2-1)*70; y+=(R()*2-1)*50; w.lineTo(x,y);} w.stroke();} }
  }
  w.lineJoin='round'; w.lineCap='round';
  if(RIVER.length>1){
    const rp=new Path2D(); rp.moveTo(RIVER[0][0],RIVER[0][1]); for(const p of RIVER) rp.lineTo(p[0],p[1]);
    w.strokeStyle=TH.sand; w.lineWidth=RIVER_HALF*2+26; w.stroke(rp);
    w.strokeStyle=wa; w.lineWidth=RIVER_HALF*2; w.stroke(rp);
    w.strokeStyle=wb; w.lineWidth=RIVER_HALF; w.stroke(rp);
  }
  w.fillStyle=wcol;
  for(let i=0;i<4000*AK;i++){const x=R()*W,y=R()*H; if((inLake(x,y,-60)&&!LAKES.some(l=>l.frozen))||distPoly(x,y,RIVER)<RIVER_HALF-10) w.fillRect(x,y,12,4);}
  const tp=trackPath(T,HID,1);
  // fascia lungo il tracciato: con larghezza costante un solo tratto, altrimenti segmento per segmento
  const uniform=WD.every(v=>v===WD[0]);
  const band=(extra,color,dash)=>{
    w.strokeStyle=color; if(dash) w.setLineDash(dash);
    if(uniform){ w.lineWidth=2*WD[0]+extra; w.stroke(tp); }
    else{ w.lineCap=dash?'butt':'round';
      for(let i=0;i<N;i++){if(HID[i]) continue; const a=T[i],b=T[(i+1)%N]; w.lineWidth=2*WD[i]+extra; if(dash) w.lineDashOffset=S[i];
        w.beginPath(); w.moveTo(a.x,a.y); w.lineTo(b.x,b.y); w.stroke();}
      w.lineCap='round'; }
    w.setLineDash([]); w.lineDashOffset=0;
  };
  band(52,TH.dirt[0]);
  for(let i=0;i<6000*LK;i++){const k=(R()*N)|0,p=T[k],o=(R()<0.5?-1:1)*(WD[k]+12+R()*14); if(HID[k]) continue;
    w.fillStyle=R()<0.5?TH.dirt[1]:TH.dirt[2]; w.fillRect(p.x+p.nx*o,p.y+p.ny*o,5,5);}
  const kerb=TH.kerb||['#f2f2ee','#d8312c'], road=TH.road||'#4d5258';   // colori facoltativi di cordoli e asfalto
  band(20,kerb[0]);
  band(20,kerb[1],[22,22]);
  const onBridge=T.map((p,i)=>!HID[i]&&(distPoly(p.x,p.y,RIVER)<72||(LAND.length>0&&!inLand(p.x,p.y,-30))));   // ponti su fiume e sul mare
  w.lineCap='butt';
  for(let i=0;i<N;i++){ if(!onBridge[i]) continue; const a=T[i],b=T[(i+1)%N];
    w.strokeStyle='#8a8178'; w.lineWidth=2*WD[i]+58; w.beginPath(); w.moveTo(a.x,a.y); w.lineTo(b.x,b.y); w.stroke(); }
  w.lineCap='round';
  band(0,road);
  const asph=TH.road?['#161d1e','#222a2b','#283133','#141a1b']:['#454a50','#565b62','#5d6268','#42464b'];
  for(let i=0;i<40000*LK;i++){const k=(R()*N)|0,p=T[k],o=(R()*2-1)*WD[k]*0.95,s=R()*8; if(HID[k]) continue;
    w.fillStyle=asph[(R()*4)|0]; w.fillRect(p.x+p.nx*o+p.tx*s,p.y+p.ny*o+p.ty*s,4,4);}
  if(MAP.ice) for(let i=0;i<26000*LK;i++){const k=(R()*N)|0,p=T[k],o=(R()*2-1)*WD[k],s=R()*8; if(HID[k]) continue;   // brina sull’asfalto
    w.fillStyle=R()<0.6?'rgba(225,238,246,.55)':'rgba(190,215,232,.45)'; w.fillRect(p.x+p.nx*o+p.tx*s,p.y+p.ny*o+p.ty*s,5,3);}
  // corsia box
  const pitP=new Path2D(); PIT_PTS.forEach((p,i)=>i?pitP.lineTo(p[0],p[1]):pitP.moveTo(p[0],p[1]));
  const pitMid=new Path2D(); for(let s=PIT.sB;s<=PIT.sC;s+=15){const p=pitPos(s); s===PIT.sB?pitMid.moveTo(p.x,p.y):pitMid.lineTo(p.x,p.y);}
  w.lineCap='butt'; w.strokeStyle='#e8e6d8'; w.lineWidth=PIT_HALF*2+8; w.stroke(pitMid);
  w.lineCap='round'; w.strokeStyle=road; w.lineWidth=PIT_HALF*2; w.stroke(pitP);
  for(let i=0;i<5000;i++){const s=PIT.sA+R()*(PIT.sD-PIT.sA),p=pointAt(s,pitOff(s)+(R()*2-1)*30);
    w.fillStyle=asph[(R()*4)|0]; w.fillRect(p.x,p.y,4,4);}
  for(let s=PIT.sB+30;s<=PIT.sC-30;s+=12){const p=pointAt(s,-(HALF+51));
    w.fillStyle='#2b2b2b'; w.fillRect(p.x-6,p.y-6,12,12); w.fillStyle=Math.round(s/12)%2?'#d8d6cf':'#b9b6ad'; w.fillRect(p.x-5,p.y-5,10,9);}
  for(let k=0;k<COLORS.length;k++){          // un garage per ogni squadra
    const s=garageS(k), p=pointAt(s,PO), g=pointAt(s,PO-PIT_HALF-32), ang=Math.atan2(T[p.i].ty,T[p.i].tx), col=COLORS[k];
    w.save(); w.translate(p.x,p.y); w.rotate(ang); w.strokeStyle=col.body; w.lineWidth=3; w.strokeRect(-21,-16,42,32); w.restore();
    w.save(); w.translate(g.x,g.y); w.rotate(ang);
    w.fillStyle='rgba(0,0,0,.3)'; w.fillRect(-19,-18,44,44);
    w.fillStyle='#8d9096'; w.fillRect(-22,-22,44,44);
    w.fillStyle=col.body; w.fillRect(-22,-22,44,26);
    w.fillStyle=col.stripe||col.roof; for(let x=-22;x<22;x+=11) w.fillRect(x+3,-22,5,26);
    w.fillStyle='#1e2024'; w.fillRect(-16,10,32,12);
    w.restore();
  }
  {const p=pointAt(S[F],PO); w.save(); w.translate(p.x,p.y); w.rotate(Math.atan2(fp.ty,fp.tx));
    for(let k=0;k*10<PIT_HALF*2;k++) for(let c=0;c<2;c++){w.fillStyle=(k+c)%2?'#111':'#f4f4f4';w.fillRect(-10+c*10,-PIT_HALF+k*10,10,10);}
    w.restore();}
  for(const [s,t] of [[PIT.sB+40,'PIT IN'],[PIT.sC-40,'PIT OUT']]){
    const p=pitPos(s); w.save(); w.translate(p.x,p.y); w.rotate(Math.atan2(T[p.i].ty,T[p.i].tx));
    w.fillStyle='rgba(240,238,225,.85)'; w.font='bold 20px monospace'; w.textAlign='center'; w.textBaseline='middle'; w.fillText(t,0,0); w.restore();}
  // piazze lastricate con la fontana in mezzo
  for(const q of SQUARES){
    const x0=q.x-q.w/2, y0=q.y-q.h/2, cb=TH.cobble||['#a8987a','#b8a888','#9a8a6e'];
    w.fillStyle=cb[0]; w.fillRect(x0,y0,q.w,q.h);
    for(let i=0;i<q.w*q.h/90;i++){w.fillStyle=cb[1+((R()*2)|0)]; w.fillRect(x0+R()*(q.w-9),y0+R()*(q.h-7),9,7);}
    w.strokeStyle='#7d6d55'; w.lineWidth=8; w.strokeRect(x0+4,y0+4,q.w-8,q.h-8);
    const f=q.fountain;
    if(f){ w.fillStyle='rgba(0,0,0,.25)'; w.beginPath(); w.arc(f.x+8,f.y+10,f.r,0,Math.PI*2); w.fill();
      w.fillStyle='#cfc6b2'; w.beginPath(); w.arc(f.x,f.y,f.r,0,Math.PI*2); w.fill();
      w.fillStyle=TH.water[0]; w.beginPath(); w.arc(f.x,f.y,f.r-10,0,Math.PI*2); w.fill();
      w.fillStyle=TH.water[2]; w.beginPath(); w.arc(f.x,f.y,f.r*0.35,0,Math.PI*2); w.fill();
      w.fillStyle='#e6ddc8'; w.beginPath(); w.arc(f.x,f.y,8,0,Math.PI*2); w.fill(); }
    for(const st of q.statues||[]){   // statua su piedistallo, vista dall’alto
      const r=st.r;
      w.fillStyle='rgba(0,0,0,.3)'; w.fillRect(st.x-r+9,st.y-r+11,r*2,r*2);
      w.fillStyle='#8f8676'; w.fillRect(st.x-r,st.y-r,r*2,r*2);
      w.fillStyle='#bfb6a2'; w.fillRect(st.x-r+5,st.y-r+5,r*2-10,r*2-10);
      w.fillStyle='#4f6b5a'; w.beginPath(); w.ellipse(st.x,st.y,r*0.45,r*0.32,0.5,0,Math.PI*2); w.fill();
      w.fillStyle='#6f907a'; w.beginPath(); w.arc(st.x+r*0.15,st.y-r*0.1,r*0.2,0,Math.PI*2); w.fill();
      w.fillRect(st.x-r*0.5,st.y-r*0.08,r,r*0.16);
    }
  }
  w.setLineDash([34,36]); w.strokeStyle='rgba(240,238,225,.85)'; w.lineWidth=4; w.stroke(tp); w.setLineDash([]);
  // barriere del circuito cittadino
  if(WALLS){
    w.lineCap='butt'; w.lineJoin='round';
    for(const side of WALLS){
      const paths=[]; let pa=null;
      for(const p of side){ if(!p){pa=null; continue;} if(!pa){pa=new Path2D(); pa.moveTo(p[0],p[1]); paths.push(pa);} else pa.lineTo(p[0],p[1]); }
      if(!side.includes(null)&&paths[0]) paths[0].closePath();
      for(const q of paths){
        w.strokeStyle='rgba(0,0,0,.3)'; w.lineWidth=14; w.save(); w.translate(4,5); w.stroke(q); w.restore();
        w.strokeStyle='#2a2c30'; w.lineWidth=13; w.stroke(q);
        w.strokeStyle='#c9ccd1'; w.lineWidth=9; w.stroke(q);
        w.setLineDash([40,40]); w.strokeStyle='#d8312c'; w.lineWidth=4; w.stroke(q); w.setLineDash([]);
      }
    }
    w.lineCap='round';
  }
  for(let i=0;i<N;i+=2){ if(!onBridge[i]) continue; const p=T[i];
    for(const sg of [-1,1]){const x=p.x+p.nx*sg*(WD[i]+22),y=p.y+p.ny*sg*(WD[i]+22);
      w.fillStyle='#2d2a27'; w.fillRect(x-7,y-7,14,14); w.fillStyle='#b9b2a6'; w.fillRect(x-5,y-6,10,10);} }
  // traguardo a scacchi + caselle della griglia
  w.save(); w.translate(fp.x,fp.y); w.rotate(Math.atan2(fp.ty,fp.tx));
  const sq=12; for(let k=0;k*sq<TW;k++) for(let c=0;c<3;c++){w.fillStyle=(k+c)%2?'#111':'#f4f4f4';w.fillRect(-18+c*sq,-HALF+k*sq,sq,sq);}
  w.fillStyle='rgba(240,238,225,.8)';
  for(let slot=0;slot<24;slot++){const row=slot>>1,col=slot&1,bx=-18-(45+row*52+col*30)+22,by=col?38:-38;
    w.fillRect(bx,by-14,4,28); w.fillRect(bx-26,by-14,26,3); w.fillRect(bx-26,by+11,26,3);}
  w.restore();
  // tribuna
  w.save(); w.translate(STAND.x,STAND.y); w.rotate(STAND.a);
  w.fillStyle='rgba(0,0,0,.3)'; w.fillRect(-STAND.w/2+8,-STAND.h/2+10,STAND.w,STAND.h);
  const crowd=['#ffd23f','#e8322f','#ffffff','#3b6fd8','#f08c2a','#2fae5a','#d9a77e'];
  for(let row=0;row<3;row++){ w.fillStyle=row%2?'#5d6167':'#777b81'; w.fillRect(-STAND.w/2,-STAND.h/2+row*13,STAND.w,13);
    for(let x=-STAND.w/2+4;x<STAND.w/2-4;x+=8){ if(R()<0.15) continue; w.fillStyle=crowd[(R()*crowd.length)|0]; w.fillRect(x,-STAND.h/2+row*13+3,6,6);} }
  for(let x=-STAND.w/2;x<STAND.w/2;x+=16){w.fillStyle=Math.round(x/16)%2?'#d8312c':'#f2f2ee';w.fillRect(x,STAND.h/2-11,16,11);}
  w.restore();
  for(const b of BUILDINGS){const o=b.tall?26:10; w.fillStyle='rgba(0,0,0,.3)'; w.fillRect(b.x-b.w/2+o,b.y-b.h/2+o*1.2,b.w,b.h);}
  for(const b of BUILDINGS){
    const x0=b.x-b.w/2, y0=b.y-b.h/2, horiz=b.w>=b.h;
    w.fillStyle=b.c; w.fillRect(x0,y0,b.w,b.h);
    w.fillStyle='rgba(0,0,0,.16)'; if(horiz) w.fillRect(x0,b.y,b.w,b.h/2); else w.fillRect(b.x,y0,b.w/2,b.h);
    w.fillStyle='rgba(255,255,255,.18)'; if(horiz) w.fillRect(x0,b.y-2,b.w,3); else w.fillRect(b.x-2,y0,3,b.h);
    if(b.tall){   // tetto del grattacielo: bordo chiaro e impianti
      w.strokeStyle='rgba(255,255,255,.35)'; w.lineWidth=4; w.strokeRect(x0+6,y0+6,b.w-12,b.h-12);
      w.fillStyle='#5d636a'; w.fillRect(b.x-b.w*0.25,b.y-b.h*0.25,b.w*0.18,b.h*0.18); w.fillRect(b.x+b.w*0.08,b.y+b.h*0.05,b.w*0.14,b.h*0.14);
    }
  }
  if(TELE) for(const [k,inn] of [[TELE.iA,true],[TELE.iB,false]]) drawPortal(T[k],WD[k],inn);
  if(JUMP!=null) drawRamp(JUMP);
  // disegni propri della pista (es. Opera House, faro), definiti nel file della pista
  if(typeof MAP.decor==='function'){ w.save(); try{ MAP.decor(w,{R,colors:TH,map:MAP}); }catch(err){ console.error('Pista '+MAP.id+': errore in decor()',err); } w.restore(); }
  for(const t of trees){w.fillStyle='rgba(0,0,0,.28)';w.beginPath();w.ellipse(t.x+7,t.y+9,t.draw*1.05,t.draw*0.9,0,0,Math.PI*2);w.fill();}
  for(const t of trees){
    const r=t.draw;
    if(TH.desert){
      if(t.type===1){   // roccia
        const pc=TH.pines[0]; w.fillStyle=pc[0]; w.beginPath();
        for(let k=0;k<7;k++){const a=k/7*Math.PI*2, rr=r*(0.6+0.4*Math.abs(Math.sin(k*1.7+t.x))); w.lineTo(t.x+Math.cos(a)*rr,t.y+Math.sin(a)*rr*0.8);}
        w.closePath(); w.fill();
        w.fillStyle=pc[1]; w.beginPath(); w.arc(t.x-r*0.2,t.y-r*0.2,r*0.35,0,Math.PI*2); w.fill();
      } else {          // cactus visto dall’alto
        const tc=TH.trees[0]; w.fillStyle=tc[0];
        for(let k=0;k<3;k++){const a=t.x*7+k*2.1; w.beginPath(); w.arc(t.x+Math.cos(a)*r*0.55,t.y+Math.sin(a)*r*0.55,r*0.28,0,Math.PI*2); w.fill();}
        w.beginPath(); w.arc(t.x,t.y,r*0.45,0,Math.PI*2); w.fill();
        w.fillStyle=tc[1]; w.beginPath(); w.arc(t.x-2,t.y-2,r*0.3,0,Math.PI*2); w.fill();
        w.fillStyle=tc[2]; w.fillRect(t.x-1,t.y-r*0.4,2,r*0.8); w.fillRect(t.x-r*0.4,t.y-1,r*0.8,2);
      }
      continue;
    }
    if(t.type===1){
      const pc=TH.pines[t.pal%TH.pines.length];
      w.fillStyle=pc[0]; w.beginPath();
      for(let k=0;k<16;k++){const a=k/16*Math.PI*2,rr=k%2?r*0.55:r; w.lineTo(t.x+Math.cos(a)*rr,t.y+Math.sin(a)*rr);}
      w.closePath(); w.fill();
      w.fillStyle=pc[1]; w.beginPath(); w.arc(t.x-2,t.y-2,r*0.45,0,Math.PI*2); w.fill();
    } else {
      const tc=TH.trees[t.pal];
      w.fillStyle=tc[0]; w.beginPath(); w.arc(t.x,t.y,r,0,Math.PI*2); w.fill();
      w.fillStyle=tc[1]; w.beginPath(); w.arc(t.x-3,t.y-3,r*0.72,0,Math.PI*2); w.fill();
      w.fillStyle=tc[2]; w.beginPath(); w.arc(t.x-6,t.y-6,r*0.34,0,Math.PI*2); w.fill();
    }
  }
}

// ================= minimappa =================
const mini=document.getElementById('mini'), mctx=mini.getContext('2d');
const MW=160, MH=120; let MS=MW/W;
const mbg=document.createElement('canvas'); mbg.width=MW; mbg.height=MH;
function paintMap(g,m,P,s,wTrack){
  const cw=g.canvas.width, ch=g.canvas.height;
  if(m.land){ g.fillStyle=m.colors.water[0]; g.fillRect(0,0,cw,ch); g.fillStyle=m.colors.mini;
    for(const l of m.land){g.beginPath();g.ellipse(l.x*s,l.y*s,l.rx*s,l.ry*s,0,0,Math.PI*2);g.fill();} }
  else { g.fillStyle=m.colors.mini; g.fillRect(0,0,cw,ch); }
  g.fillStyle=m.colors.water[0];
  for(const l of m.lakes||[]){g.beginPath();g.ellipse(l.x*s,l.y*s,l.rx*s,l.ry*s,0,0,Math.PI*2);g.fill();}
  if(m.river&&m.river.length>1){g.strokeStyle=m.colors.water[0]; g.lineWidth=2; g.beginPath(); for(const p of m.river) g.lineTo(p[0]*s,p[1]*s); g.stroke();}
  g.fillStyle='#c8b896'; for(const q of m.squares||[]) g.fillRect((q.x-q.w/2)*s,(q.y-q.h/2)*s,q.w*s,q.h*s);
  g.strokeStyle='#d8d8d0'; g.lineWidth=wTrack; g.lineJoin='round'; g.stroke(trackPath(P,hidOf(m,P.length),s));
  if(m.teleport){ g.fillStyle='#39ff88'; for(const k of m.teleport){const p=P[k*STEPS]; g.fillRect(p.x*s-2,p.y*s-2,4,4);} }
}
// tracciato come Path2D in scala s, interrotto nel tratto del teleporter
function trackPath(P,hid,s){
  const path=new Path2D(), M=P.length; let any=false;
  path.moveTo(P[0].x*s,P[0].y*s);
  for(let i=1;i<=M;i++){const p=P[i%M]; if(hid[i-1]){any=true; path.moveTo(p.x*s,p.y*s);} else path.lineTo(p.x*s,p.y*s);}
  if(!any) path.closePath();
  return path;
}
// portale del teleporter: anello verde al neon di traverso sulla pista, con la scritta
function drawPortal(p,hw,inn){
  const a=Math.atan2(p.ty,p.tx);
  w.save(); w.translate(p.x,p.y); w.rotate(a);
  w.fillStyle='rgba(57,255,136,.18)'; w.fillRect(inn?-60:0,-hw-30,60,2*hw+60);
  for(const [lw,c] of [[26,'rgba(57,255,136,.25)'],[14,'#1bd46c'],[6,'#b9ffd8']]){w.strokeStyle=c; w.lineWidth=lw; w.beginPath(); w.moveTo(0,-hw-34); w.lineTo(0,hw+34); w.stroke();}
  for(const sg of [-1,1]){w.fillStyle='#0b1a12'; w.fillRect(-16,sg*(hw+34)-16,32,32); w.fillStyle='#39ff88'; w.fillRect(-9,sg*(hw+34)-9,18,18);}
  w.rotate(-Math.PI/2); w.fillStyle='#d6ffe6'; w.font='bold 22px monospace'; w.textAlign='center'; w.textBaseline='middle';
  w.fillText(inn?'TELEPORT IN':'TELEPORT OUT',0,inn?-34:34);
  w.restore();
}
// trampolino del salto: rampa di legno a strisce di traverso sulla pista e segni della zona d’atterraggio
function drawRamp(i){
  const p=T[i], hw=WD[i], a=Math.atan2(p.ty,p.tx);
  w.save(); w.translate(p.x,p.y); w.rotate(a);
  w.fillStyle='rgba(0,0,0,.35)'; w.fillRect(-110,-hw-6,120,2*hw+12);
  for(let k=0;k<8;k++){ w.fillStyle=k%2?'#8a5a2b':'#a8733c'; w.fillRect(-110+k*15,-hw,15,2*hw); }
  w.fillStyle='#ffd23f'; w.fillRect(0,-hw,10,2*hw);
  for(let y=-hw;y<hw;y+=24){ w.fillStyle='#1b1b1b'; w.fillRect(0,y,10,12); }
  w.fillStyle='rgba(255,255,255,.55)';
  for(const x of [330,430,530]) for(const s of [-1,1]) w.fillRect(x,s*hw*0.55-4,46,8);
  w.rotate(-Math.PI/2); w.fillStyle='#fff'; w.font='bold 26px monospace'; w.textAlign='center'; w.fillText('JUMP',0,-120);
  w.restore();
}
function drawMiniBg(){
  const g=mbg.getContext('2d');
  paintMap(g,MAP,T,MS,3);
  g.strokeStyle='#9a9a94'; g.lineWidth=1; g.beginPath(); for(const p of PIT_PTS) g.lineTo(p[0]*MS,p[1]*MS); g.stroke();
  g.strokeStyle='#d8d8d0'; g.lineWidth=3; g.stroke(trackPath(T,HID,MS));
  g.fillStyle='#111'; g.fillRect(fp.x*MS-1,fp.y*MS-4,3,8);
}

// difficoltà dei piloti del computer: f va da 0 (il più forte) a 1 (il più lento)
//   corner: velocità in curva rispetto a quella "sicura" · vtop: velocità massima · dec: staccata
const DIFFS={
  bronze:{name:'Bronze',corner:f=>1.00-0.12*f, vtop:f=>0.97-0.07*f, dec:650},
  silver:{name:'Silver',corner:f=>1.07-0.08*f, vtop:f=>1.00-0.05*f, dec:750},
  gold:  {name:'Gold',  corner:f=>1.16-0.05*f, vtop:f=>1.03-0.03*f, dec:860}};
const diffKey=d=>DIFFS[d]?d:'bronze';

