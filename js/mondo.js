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
const DIRS=32;   // direzioni registrate nel fantasma del giro migliore
const SC_SPR=makeSprite({body:'#f4f4f0',roof:'#f2c320',stripe:'#1b1b1b'});
const GHOST_SPR=makeSprite({body:'#9fe6ff',roof:'#5cc4ec',stripe:'#ffffff',single:true});
const SPRITES=COLORS.map(makeSprite);
const dirOf=a=>((Math.round(a/(Math.PI*2)*DIRS)%DIRS)+DIRS)%DIRS;

// ================= mondo =================
const wc=document.createElement('canvas'); wc.width=W*WRES; wc.height=H*WRES;
const w=wc.getContext('2d'); w.scale(WRES,WRES);
const cleanWorld=document.createElement('canvas'); cleanWorld.width=wc.width; cleanWorld.height=wc.height;
const cleanCtx=cleanWorld.getContext('2d');
function resetWorld(){ w.save(); w.setTransform(1,0,0,1,0,0); w.drawImage(cleanWorld,0,0); w.restore(); }

function loadTrack(m){
  MAP=m; TH=m.colors; R=rng(m.seed);
  {const ws=m.world||[6400,4800], wr=(m.worldRes||0.5)*QRES;
    if(ws[0]!==W||ws[1]!==H||wr!==WRES){
      W=ws[0]; H=ws[1]; WRES=wr; MS=MW/W;
      wc.width=Math.round(W*WRES); wc.height=Math.round(H*WRES); cleanWorld.width=wc.width; cleanWorld.height=wc.height;
    }
    w.setTransform(WRES,0,0,WRES,0,0); GW=Math.ceil(W/CELL); GH=Math.ceil(H/CELL);}
  T=buildTrack(m.waypoints); N=T.length;
  HID=hidOf(m,N); TELE=m.teleport?{iA:m.teleport[0]*STEPS,iB:m.teleport[1]*STEPS}:null;
  TWIN=m.twin?{a:m.twin.a.map(k=>k*STEPS),b:m.twin.b.map(k=>k*STEPS)}:null;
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
  const so=m.standOut?-(HALF+250):HALF+100;   // "standOut": tribuna dal lato dei box, dietro i garage
  STAND={x:fp.x+fp.nx*so,y:fp.y+fp.ny*so,a:Math.atan2(fp.ty,fp.tx)+(m.standOut?Math.PI:0),w:260,h:50};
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
  for(const b of m.blocks||[]) BUILDINGS.push({x:b.x,y:b.y,w:b.w,h:b.h,c:b.c,tall:b.tall!==false});   // edifici messi a mano (hangar, terminal…)
  // alberi, raggruppati in boschi
  const forests=[]; for(let i=0;i<(m.forests||14);i++) forests.push({x:R()*W,y:R()*H,r:350+R()*450});
  for(const [fx,fy,fr] of m.forestsAt||[]) forests.push({x:fx,y:fy,r:fr});
  trees=[];
  const maxT=m.trees??1500, pals=TH.trees.length;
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
  drawWorld(); makeGlints();
  cleanCtx.clearRect(0,0,cleanWorld.width,cleanWorld.height); cleanCtx.drawImage(wc,0,0);
  drawMiniBg();
  cars=[]; player=null; SC=null; RED=null; particles.length=0; ORDER=[];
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
    for(const [m,a] of [[150,.35],[105,.5],[70,.8]]) for(const l of LAND) ell(l,m,alphaOf(wb,a));
    for(const l of LAND) ell(l,34,wcol);
    for(const l of LAND) ell(l,12,lighter(wcol,.55));   // schiuma sulla riva
    for(const l of LAND) ell(l,0,darker(TH.sand,.14));
    for(const l of LAND) ell(l,-14,TH.sand);
    for(let i=0;i<3000*AK;i++){const x=R()*W,y=R()*H; if(!inLand(x,y,-6)||inGrass(x,y,-6)) continue; w.fillStyle=R()<0.5?'rgba(255,255,255,.35)':'rgba(150,120,70,.25)'; w.fillRect(x,y,5,5);}
    landClip=new Path2D(); for(const l of LAND){const b=l.beach||110; landClip.moveTo(l.x+l.rx-b,l.y); landClip.ellipse(l.x,l.y,l.rx-b,l.ry-b,0,0,Math.PI*2);}
    w.save(); w.clip(landClip);
  }
  w.fillStyle=TH.grass; w.fillRect(0,0,W,H);
  drawGround(greens,AK);
  if(landClip) w.restore();
  // disegni sotto la pista, definiti nel file della pista (es. la griglia di Matrix)
  if(typeof MAP.ground==='function'){ w.save(); try{ MAP.ground(w,{R,colors:TH,map:MAP,W,H,T,WD,HID,pit:PIT_PTS}); }catch(err){ console.error('Pista '+MAP.id+': errore in ground()',err); } w.restore(); }
  for(const d of MAP.dunes||[]){   // dune di sabbia
    w.fillStyle=TH.sand; w.beginPath(); w.ellipse(d.x,d.y,d.rx,d.ry,0,0,Math.PI*2); w.fill();
    w.strokeStyle='rgba(150,120,70,.35)'; w.lineWidth=5;
    for(let k=1;k<4;k++){w.beginPath(); w.ellipse(d.x,d.y-d.ry*0.15*k,d.rx*(1-k*0.2),d.ry*(1-k*0.25),0,Math.PI*1.1,Math.PI*1.9); w.stroke();}
  }
  for(const l of LAKES){
    const bch=l.beach||26;
    const ell=(rx,ry,c)=>{w.fillStyle=c;w.beginPath();w.ellipse(l.x,l.y,rx,ry,0,0,Math.PI*2);w.fill();};
    ell(l.rx+bch+8,l.ry+bch*0.85+8,alphaOf(darker(TH.sand,.3),.4)); ell(l.rx+bch,l.ry+bch*0.85,TH.sand); ell(l.rx+7,l.ry+7,darker(TH.sand,.2));
    if(l.frozen||MAP.lava){ ell(l.rx,l.ry,wa); ell(l.rx*0.7,l.ry*0.6,wb); }
    else {   // riva chiara, fondo più scuro verso il centro
      ell(l.rx,l.ry,lighter(wcol,.35)); ell(l.rx-5,l.ry-5,mix(wb,wcol,.55));
      const deep=darker(wa,.18); for(let k=0;k<9;k++){ const f=k/8, q=0.95-0.62*f; ell(l.rx*q,l.ry*q,mix(mix(wb,wcol,.3),deep,f)); }
    }
    if(l.frozen){ w.strokeStyle='rgba(255,255,255,.7)'; w.lineWidth=3;
      for(let k=0;k<14;k++){let x=l.x+(R()*2-1)*l.rx*0.6,y=l.y+(R()*2-1)*l.ry*0.6; w.beginPath(); w.moveTo(x,y);
        for(let j=0;j<4;j++){x+=(R()*2-1)*70; y+=(R()*2-1)*50; w.lineTo(x,y);} w.stroke();} }
  }
  w.lineJoin='round'; w.lineCap='round';
  if(RIVER.length>1){
    const rp=new Path2D(); rp.moveTo(RIVER[0][0],RIVER[0][1]); for(const p of RIVER) rp.lineTo(p[0],p[1]);
    w.strokeStyle=TH.sand; w.lineWidth=RIVER_HALF*2+26; w.stroke(rp);
    w.strokeStyle=darker(TH.sand,.22); w.lineWidth=RIVER_HALF*2+10; w.stroke(rp);
    if(MAP.lava){ w.strokeStyle=wa; w.lineWidth=RIVER_HALF*2; w.stroke(rp); w.strokeStyle=wb; w.lineWidth=RIVER_HALF; w.stroke(rp); }
    else { w.strokeStyle=mix(wb,wcol,.55); w.lineWidth=RIVER_HALF*2; w.stroke(rp);
      for(let k=0;k<6;k++){ w.strokeStyle=mix(wb,darker(wa,.12),k/5); w.lineWidth=RIVER_HALF*(1.8-k*0.24); w.stroke(rp); } }
  }
  w.fillStyle=wcol;
  for(let i=0;i<4000*AK;i++){const x=R()*W,y=R()*H; if((inLake(x,y,-60)&&!LAKES.some(l=>l.frozen))||distPoly(x,y,RIVER)<RIVER_HALF-10) w.fillRect(x,y,12,4);}
  const tp=trackPath(T,HID,1);
  // fascia lungo il tracciato: con larghezza costante un solo tratto, altrimenti segmento per segmento
  const uniform=WD.every(v=>v===WD[0]);
  const band=(extra,color,dash)=>{
    w.strokeStyle=color; if(dash) w.setLineDash(dash);
    if(uniform){ w.lineCap=dash?'butt':'round'; w.lineWidth=2*WD[0]+extra; w.stroke(tp); w.lineCap='round'; }
    else{ w.lineCap=dash?'butt':'round';
      for(let i=0;i<N;i++){if(HID[i]) continue; const a=T[i],b=T[(i+1)%N]; w.lineWidth=2*WD[i]+extra; if(dash) w.lineDashOffset=S[i];
        w.beginPath(); w.moveTo(a.x,a.y); w.lineTo(b.x,b.y); w.stroke();}
      w.lineCap='round'; }
    w.setLineDash([]); w.lineDashOffset=0;
  };
  if(!MAP.walls) for(let i=0;i<6500*LK;i++){const k=(R()*N)|0,p=T[k]; if(HID[k]) continue; const o=(R()<0.5?-1:1)*(WD[k]+22+R()*5), s=R()*SEG[k], r=2+R()*3.5;   // bordo irregolare della terra
    w.fillStyle=TH.dirt[(R()*3)|0]; w.beginPath(); w.arc(p.x+p.nx*o+p.tx*s,p.y+p.ny*o+p.ty*s,r,0,Math.PI*2); w.fill();}
  band(52,TH.dirt[0]);
  for(let i=0;i<6000*LK;i++){const k=(R()*N)|0,p=T[k],o=(R()<0.5?-1:1)*(WD[k]+12+R()*12),s=R()*SEG[k],q=2+R()*3; if(HID[k]) continue;
    w.fillStyle=R()<0.5?TH.dirt[1]:TH.dirt[2]; w.fillRect(p.x+p.nx*o+p.tx*s,p.y+p.ny*o+p.ty*s,q,q);}
  const kerb=TH.kerb||['#f2f2ee','#d8312c'], road=TH.road||'#4d5258';   // colori facoltativi di cordoli e asfalto
  band(25,darker(TH.dirt[1],.35));
  band(20,kerb[0]);
  band(20,kerb[1],[22,22]);
  const onBridge=T.map((p,i)=>!HID[i]&&(distPoly(p.x,p.y,RIVER)<72||(LAND.length>0&&!inLand(p.x,p.y,-30))));   // ponti su fiume e sul mare
  w.lineCap='butt';
  for(let i=0;i<N;i++){ if(!onBridge[i]) continue; const a=T[i],b=T[(i+1)%N];
    const ha=WD[i]+29, hb=WD[(i+1)%N]+29, q=1.5;   // quadrilatero tra i due bordi: niente fessure all’esterno delle curve
    w.fillStyle='#8a8178'; w.beginPath(); w.moveTo(a.x+a.nx*ha-a.tx*q,a.y+a.ny*ha-a.ty*q); w.lineTo(b.x+b.nx*hb+b.tx*q,b.y+b.ny*hb+b.ty*q);
    w.lineTo(b.x-b.nx*hb+b.tx*q,b.y-b.ny*hb+b.ty*q); w.lineTo(a.x-a.nx*ha-a.tx*q,a.y-a.ny*ha-a.ty*q); w.closePath(); w.fill(); }
  w.lineCap='round';
  band(0,darker(road,.22)); band(-5,road);
  band(-9,mix(road,'#f0eee2',.72)); band(-16,road);   // riga bianca ai bordi
  const asph=[darker(road,.16),darker(road,.08),lighter(road,.07),lighter(road,.13)];
  for(let i=0;i<150*LK;i++){const k=(R()*N)|0,p=T[k],o=(R()*2-1)*WD[k]*0.6; if(HID[k]) continue;   // rappezzi e chiazze larghe
    w.fillStyle=alphaOf(R()<0.6?darker(road,.3):lighter(road,.2),.13); w.beginPath(); w.ellipse(p.x+p.nx*o,p.y+p.ny*o,40+R()*70,10+R()*18,Math.atan2(p.ty,p.tx),0,Math.PI*2); w.fill();}
  for(let i=0;i<60000*LK;i++){const k=(R()*N)|0,p=T[k],o=(R()*2-1)*(WD[k]-10),s=R()*SEG[k],q=1.6+R()*2; if(HID[k]) continue;
    w.fillStyle=asph[(R()*4)|0]; w.fillRect(p.x+p.nx*o+p.tx*s,p.y+p.ny*o+p.ty*s,q,q);}
  drawRubber(road);
  if(MAP.ice) for(let i=0;i<26000*LK;i++){const k=(R()*N)|0,p=T[k],o=(R()*2-1)*WD[k],s=R()*SEG[k]; if(HID[k]) continue;   // brina sull’asfalto
    w.fillStyle=R()<0.6?'rgba(225,238,246,.55)':'rgba(190,215,232,.45)'; w.fillRect(p.x+p.nx*o+p.tx*s,p.y+p.ny*o+p.ty*s,5,3);}
  // corsia box
  const pitP=new Path2D(); PIT_PTS.forEach((p,i)=>i?pitP.lineTo(p[0],p[1]):pitP.moveTo(p[0],p[1]));
  const pitMid=new Path2D(); for(let s=PIT.sB;s<=PIT.sC;s+=15){const p=pitPos(s); s===PIT.sB?pitMid.moveTo(p.x,p.y):pitMid.lineTo(p.x,p.y);}
  w.lineCap='butt'; w.strokeStyle='#e8e6d8'; w.lineWidth=PIT_HALF*2+8; w.stroke(pitMid);
  w.lineCap='round'; w.strokeStyle=road; w.lineWidth=PIT_HALF*2; w.stroke(pitP);
  for(let i=0;i<7000;i++){const s=PIT.sA+R()*(PIT.sD-PIT.sA),p=pointAt(s,pitOff(s)+(R()*2-1)*30);
    w.fillStyle=asph[(R()*4)|0]; w.fillRect(p.x,p.y,2.6,2.6);}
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
  w.fillStyle='rgba(0,0,0,.32)'; w.beginPath(); for(const b of BUILDINGS) buildingShadow(w,b); w.fill();
  for(const b of BUILDINGS) drawBuilding(w,b);
  if(TELE) for(const [k,inn] of [[TELE.iA,true],[TELE.iB,false]]) drawPortal(T[k],WD[k],inn);
  if(JUMP!=null) drawRamp(JUMP);
  // disegni propri della pista (es. Opera House, faro), definiti nel file della pista
  if(typeof MAP.decor==='function'){ w.save(); try{ MAP.decor(w,{R,colors:TH,map:MAP,W,H,T,WD,HID,pit:PIT_PTS}); }catch(err){ console.error('Pista '+MAP.id+': errore in decor()',err); } w.restore(); }
  for(const [k,a] of [[1.2,.12],[1,.2]]) for(const t of trees){ w.fillStyle='rgba(0,0,0,'+a+')'; w.beginPath(); w.ellipse(t.x+t.draw*0.42,t.y+t.draw*0.5,t.draw*1.12*k,t.draw*0.9*k,0.75,0,Math.PI*2); w.fill(); }
  for(const t of trees){
    if(TH.desert){ if(t.type===1) drawRock(w,t.x,t.y,t.draw,TH.pines[0]); else drawCactus(w,t.x,t.y,t.draw,TH.trees[0]); }
    else if(t.type===1) drawPine(w,t.x,t.y,t.draw,TH.pines[t.pal%TH.pines.length]);
    else drawLeafTree(w,t.x,t.y,t.draw,TH.trees[t.pal]);
  }
}
// terreno: grandi chiazze sfumate, macchie, poi ciuffi d’erba, sassi (deserto) o lastre (città)
function drawGround(greens,AK){
  const lo=darker(TH.grass,.3), hi=lighter(TH.grass,.22), pick=()=>greens[(R()*greens.length)|0];
  for(let i=0;i<230*AK;i++){ const x=R()*W,y=R()*H,r=160+R()*380,c=R()<0.55?lo:hi, g=w.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,alphaOf(c,.2)); g.addColorStop(1,alphaOf(c,0)); w.fillStyle=g; w.fillRect(x-r,y-r,2*r,2*r); }
  if(TH.city){
    for(let i=0;i<16000*AK;i++){ const s=10+R()*16; w.fillStyle=alphaOf(pick(),.55); w.fillRect(Math.round(R()*W/16)*16,Math.round(R()*H/16)*16,s>18?32:16,16); }
    w.strokeStyle=alphaOf(lo,.22); w.lineWidth=1.5; w.beginPath(); for(let x=0;x<=W;x+=64){w.moveTo(x,0);w.lineTo(x,H);} for(let y=0;y<=H;y+=64){w.moveTo(0,y);w.lineTo(W,y);} w.stroke();
  } else {
    for(let i=0;i<13000*AK;i++){ const s=5+R()*16; w.fillStyle=alphaOf(pick(),.5); w.beginPath(); w.ellipse(R()*W,R()*H,s,s*(0.45+R()*0.4),R()*3,0,Math.PI*2); w.fill(); }
    if(TH.desert){   // increspature e sassolini
      w.lineCap='round'; w.lineWidth=2.5; w.strokeStyle=alphaOf(lo,.2); w.beginPath();
      for(let i=0;i<5200*AK;i++){ const x=R()*W,y=R()*H,l=14+R()*30; w.moveTo(x,y); w.quadraticCurveTo(x+l/2,y-5-R()*5,x+l,y); } w.stroke();
      for(let i=0;i<5000*AK;i++){ const x=R()*W,y=R()*H,s=1.4+R()*2.4; w.fillStyle=alphaOf(lo,.55); w.fillRect(x+1,y+1,s,s); w.fillStyle=alphaOf(hi,.8); w.fillRect(x,y,s,s); }
    } else {   // ciuffi: tre fili ciascuno, un tracciato per colore
      w.lineCap='round'; w.lineWidth=1.7;
      const cols=[darker(TH.grass,.22),darker(TH.grass,.12),lighter(TH.grass,.12),lighter(TH.grass,.2)];
      for(const c of cols){ w.strokeStyle=alphaOf(c,.75); w.beginPath();
        for(let i=0;i<6500*AK;i++){ const x=R()*W,y=R()*H,h=4+R()*5; w.moveTo(x-1.5,y); w.lineTo(x-4,y-h*0.7); w.moveTo(x,y); w.lineTo(x+R()-0.5,y-h); w.moveTo(x+1.5,y); w.lineTo(x+4,y-h*0.7); } w.stroke(); }
    }
  }
  if(!TH.city) for(let i=0;i<620*AK;i++){   // fiori a gruppetti
    const x=R()*W,y=R()*H; w.fillStyle=R()<0.5?TH.flowers[0]:TH.flowers[1]; for(let k=0,n=2+R()*5;k<n;k++){ w.beginPath(); w.arc(x+(R()-.5)*46,y+(R()-.5)*34,1.5+R()*0.9,0,Math.PI*2); w.fill(); } }
}
// gomma sull’asfalto: scia scura sulla traiettoria, che taglia verso l’interno delle curve
function drawRubber(road){
  const k0=new Float64Array(N), off=new Float64Array(N), D=30;
  for(let i=0;i<N;i++){ const a=T[(i-4+N)%N],b=T[(i+4)%N]; let arc=0; for(let k=-4;k<4;k++) arc+=SEG[(i+k+N)%N]; k0[i]=wrapA(Math.atan2(b.ty,b.tx)-Math.atan2(a.ty,a.tx))/(arc||1); }
  for(let i=0;i<N;i++){ let q=0,ws=0; for(let k=-D;k<=D;k++){ const g=1-Math.abs(k)/(D+1); q+=k0[(i+k+N)%N]*g; ws+=g; } off[i]=clamp(q/ws*330,-1,1)*(WD[i]-48); }
  const line=d=>{ const q=new Path2D(); let pen=false; for(let j=0;j<=N;j++){ const i=j%N,p=T[i],o=off[i]+d; if(HID[i]){pen=false;continue;} const x=p.x+p.nx*o,y=p.y+p.ny*o; pen?q.lineTo(x,y):q.moveTo(x,y); pen=true; } return q; };
  const mid=line(0), c=darker(road,.6);
  for(const lw of [74,56,40]){ w.strokeStyle=alphaOf(c,.085); w.lineWidth=lw; w.stroke(mid); }
  w.strokeStyle=alphaOf(c,.16); w.lineWidth=6; w.stroke(line(-9)); w.stroke(line(9));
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

