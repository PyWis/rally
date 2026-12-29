// Rally 1977 · pilota del computer, fisica, urti e ammucchiate
// I file del gioco condividono le variabili globali: vanno caricati nell’ordine di js/avvio.js
"use strict";
// ================= pilota del computer =================
function aiControl(c,dt){
  const ctrl={thr:0,brk:0,steer:0,hb:false};
  if(c.out||c.gone||!c.near||c.pit) return ctrl;
  if(c===player){}   // guida automatica dietro la safety car: niente strategie né soste decise dal computer
  else if(!c.finished&&SESSION){
    // prove libere: niente box · qualifiche: si rientra solo per la bandiera arancione o per cambiare gomme col meteo
    if(SESSION.kind==='quali'){
      if(c.flag) c.wantPit=true;
      if(raining&&rainLevel>0.3&&c.tyre!=='wet') c.wantPit=true;
      if(!raining&&rainLevel<0.15&&c.tyre==='wet') c.wantPit=true;
    } else c.wantPit=false;
  } else if(!c.finished){
    const prob=Math.min(100,c.dmg+Math.max(0,c.wear));
    const last=lastLap(c);
    if(penMust(c)) c.wantPit=true;
    if(c.flag||(prob>=c.pitThr&&!last)) c.wantPit=true;
    if(!last){
      if(raining&&rainLevel>0.3&&c.tyre!=='wet') c.wantPit=true;
      if(!raining&&rainLevel<0.15&&c.tyre==='wet'&&c.dryEager) c.wantPit=true;
    }
    aiStint(c,dt);
  }
  const near=c.near, fx=Math.cos(c.a), fy=Math.sin(c.a);
  const sp=Math.hypot(c.vx,c.vy), vf=c.vx*fx+c.vy*fy;
  const sCar=S[near.i]+near.t*SEG[near.i];
  const dC=NEXTC_D[near.i], inSide=NEXTC_SIDE[near.i], cornerNear=dC<480;
  let slow=false, follow=Infinity;
  c.laneHold-=dt; if(c.laneHold<=0) c.laneTarget=c.laneBase;
  c.dive=Math.max(0,c.dive-dt);
  // chi c’è davanti (da superare) e chi arriva da dietro (da cui difendersi)
  let blk=null,bfw=1e9,bLat=0,threat=false;
  for(const o of cars){
    if(o===c||o.gone||o.blink>0||o.sink>0||o.pit) continue;
    const rx=o.x-c.x, ry=o.y-c.y, fw=rx*fx+ry*fy;
    if(fw<-110||fw>170) continue;
    const lat=-rx*fy+ry*fx;
    if(fw>=-35){ if(fw<=160&&Math.abs(lat)<=40&&fw<bfw){blk=o;bfw=fw;bLat=lat;} }
    else if(fw<-20&&Math.abs(lat)<60&&o.vx*fx+o.vy*fy>vf+10) threat=true;
  }
  const hwi=WD[near.i], lim=hwi-22;
  if(blk&&(!SC||(c===player?!!c.unlap:scPassOk(c,blk)))){
    const o=blk, ovf=o.vx*fx+o.vy*fy;
    if(ovf<vf-15||bfw<45){
      if(cornerNear&&c.style==='paziente'&&!c.finished){
        // aspetta il rettilineo: si accoda e prende la scia
        c.laneTarget=clamp(o.off,-lim,lim); c.laneHold=0.5;
        if(bfw<120) follow=Math.max(60,ovf+(bfw>70?15:-25));
      } else if(cornerNear&&c.style==='aggressivo'&&bfw<150&&!c.finished){
        // staccata all’interno: si butta dentro e frena più tardi
        c.laneTarget=inSide*(hwi-30); c.laneHold=1.0; c.dive=0.9;
        if(bfw<55&&Math.abs(bLat)<22) slow=true;
      } else {
        const side=o.off>c.off?-1:1;
        let t=o.off+side*64; if(Math.abs(t)>lim) t=o.off-side*64;
        c.laneTarget=clamp(t,-lim,lim); c.laneHold=1.2;
        if(bfw>0&&bfw<75&&ovf<vf-40) slow=true;
      }
    }
  } else if(threat&&c.defend&&!SC&&cornerNear&&!c.finished&&c.laneHold<=0){
    c.laneTarget=inSide*(hwi-45); c.laneHold=0.6;      // chiude la porta prima della curva
  }
  c.lane+=(c.laneTarget-c.lane)*Math.min(1,dt*1.6);
  c.lane=clamp(c.lane,-lim,lim);   // dove la strada si stringe, si rientra
  const sT=sCar+80+sp*0.45, rA=relS(sCar-PIT.sA);
  const pitting=c.wantPit&&!c.finished&&rA>-600&&rA<300;
  let tp;
  if(pitting){const rT=relS(sT-PIT.sA); tp=pointAt(sT,rT<0?EDGE-10:pitOff(PIT.sA+rT));}
  else tp=pointAt(sT,c.lane);
  const diff=wrapA(Math.atan2(tp.y-c.y,tp.x-c.x)-c.a);
  ctrl.steer=clamp(diff*2.6,-1,1);

  const rainF=MAP.ice?0.3:c.tyre==='wet'?1-0.7*heavyLevel:1-0.7*rainLevel, dec=((c.dec||650)+(c.dive>0?140:0))*GRAV();   // gravità ridotta: frenate più lunghe
  const gk=Math.sqrt(GRAV());   // gravità ridotta: in curva si va piano (velocità ∝ √aderenza), in rettilineo no
  let target=(c.finished?c.vtop*0.7:c.vtop)*(c.tow?1.06:1);
  let dist=-near.t*SEG[near.i];
  for(let k=0;k<80;k++){
    const j=(near.i+k)%N, v=(gk<1?Math.min(VS[j],VSR[j]*gk):VS[j])*c.corner;
    const allowed=Math.sqrt(v*v*rainF+2*dec*Math.max(0,dist));
    if(allowed<target) target=allowed;
    dist+=SEG[j]; if(dist>1100) break;
  }
  if(c.surf>=2) target=Math.min(target,260);
  if(slow) target=Math.min(target,sp-30);
  target=Math.min(target,follow);
  if(pitting&&rA>-280) target=Math.min(target,240);
  target=Math.min(target,scCap(c));
  if(Math.abs(diff)>0.9) target=Math.min(target,200);
  if(sp<target-8) ctrl.thr=1; else if(sp>target+30) ctrl.brk=1; else if(sp<target) ctrl.thr=0.5;

  if(state==='race'){
    if(sp<25&&c.reverseT<=0) c.stuckT+=dt; else c.stuckT=Math.max(0,c.stuckT-dt);
    if(sp>200) c.stuckCount=0;
    if(c.reverseT>0){c.reverseT-=dt; ctrl.thr=0; ctrl.brk=1; ctrl.steer=-ctrl.steer;}
    else if(c.stuckT>1.3){c.reverseT=0.9; c.stuckT=0; c.stuckCount++;}
    if(c.stuckCount>=3){respawn(c,near.i); c.stuckCount=0;}
  }
  return ctrl;
}
function playerCtrl(){
  return {thr:input.up?1:0,brk:input.down?1:0,steer:(input.right?1:0)-(input.left?1:0),hb:input.hb};
}
// scia: chi segue da vicino un’altra auto in rettilineo ha meno resistenza dell’aria
function updateTow(){
  for(const c of cars) c.tow=0;
  if(state!=='race'||SC) return;
  for(const c of cars){
    if(c.gone||c.out||c.pit||c.sink>0) continue;
    if(Math.hypot(c.vx,c.vy)<250) continue;
    const fx=Math.cos(c.a), fy=Math.sin(c.a);
    for(const o of cars){
      if(o===c||o.gone||o.out||o.pit) continue;
      const rx=o.x-c.x, ry=o.y-c.y, fw=rx*fx+ry*fy;
      if(fw<40||fw>170) continue;
      if(Math.abs(-rx*fy+ry*fx)<22){c.tow=1;break;}
    }
  }
}

// ================= fisica =================
const GRASS_MARK=()=>alphaOf(darker(TH.grass,.45),.35);   // solchi fuori pista, del colore del terreno
function physics(c,ctrl,dt){
  if(c.gone) return;
  const drive=state==='race';
  c.hitCd=Math.max(0,c.hitCd-dt);
  if(drive){c.lapT=(c.lapT||0)+dt; if(raining) c.wetT=(c.wetT||0)+dt;}   // quanta parte del giro è sul bagnato
  let near=nearestTrack(c.x,c.y,c.lastIdx); if(TWIN) near=twinNear(c,near); c.near=near;
  c.skid=false;
  if(c.pit){updatePit(c,dt); lapCheck(c,near,drive,0,dt); return;}
  // salto (Monte Jump): in volo niente sterzo, niente gas e niente freni; all’atterraggio danni fissi
  if(c.air>0){ airborne(c,dt); lapCheck(c,near,drive,Math.hypot(c.vx,c.vy),dt); return; }
  if(JUMP!=null&&drive&&!c.out&&!(c.sink>0)&&takeOff(c,near)){ lapCheck(c,near,drive,Math.hypot(c.vx,c.vy),dt); return; }
  const tp=T[near.i]; c.off=(c.x-tp.x)*tp.nx+(c.y-tp.y)*tp.ny;
  const surf=c.twinOn?0:surfaceAt(c.x,c.y,near.d,near.i); c.surf=surf;
  if(near.d>WD[near.i]+20&&onPitLane(c.x,c.y)) c.lapBad=true;   // passare dalla corsia box annulla il giro

  if(c.out){
    c.outT+=dt; const k=Math.exp(-3*dt); c.vx*=k; c.vy*=k; c.x+=c.vx*dt; c.y+=c.vy*dt;
    if(!c.elim&&Math.random()<0.25) puff(c.x,c.y,'#3a3a3a',1,30,1.4,10);
    if(c.outT>(c.engine?6:3)&&!c.hold) c.gone=true;
    return;
  }
  if(c.sink>0){
    c.sink-=dt; c.vx*=Math.exp(-5*dt); c.vy*=Math.exp(-5*dt); c.x+=c.vx*dt; c.y+=c.vy*dt;
    if(Math.random()<0.3) puff(c.x,c.y,'#cfe6ff',2,60,0.5,6);
    if(c.sink<=0) respawn(c,near.i);
    return;
  }
  if(surf===4&&MAP.lava&&drive){ lavaOut(c); return; }   // Vulcano: nella lava ci si ritira
  if(surf===4){
    c.sink=0.9; puff(c.x,c.y,MAP.deck?'#5c6c9c':'#e6f2ff',26,180,0.7,8);
    if(c===player){cam.shake=6; showMsg(MAP.deck?'Nel vuoto!':'Splash!',1); sfxHit(8);}
    return;
  }

  const fx=Math.cos(c.a), fy=Math.sin(c.a);
  let vf=c.vx*fx+c.vy*fy, vl=-c.vx*fy+c.vy*fx;
  // doppia pioggia con gomme da asciutto: appena esci di strada sei fuori gara
  if(drive&&heavyLevel>0.5&&c.tyre!=='wet'&&!rainNeutral&&near.d>WD[near.i]-4){ aquaOut(c); return; }
  const SF=SURF[surf], wet=rainLevel, dmg=c.dmg/100;
  // aderenza: asciutto normale · pioggia: gomme da asciutto basse, da pioggia quasi normali · doppia pioggia: da pioggia basse
  const wetPen=MAP.ice?1:c.tyre==='wet'?0.13*rainLevel+0.87*heavyLevel:rainLevel;   // ghiaccio: sempre come la pioggia con gomme da asciutto
  const prob=Math.min(100,c.dmg+Math.max(0,c.wear))/100;   // l’usura sotto zero conta come zero
  const power=(1-0.5*prob)*(1+c.boost/100)*(c.emap>0&&c.tyre==='hard'?TYRES.soft.acc:TYRES[c.tyre].acc);   // mappa aggressiva: dure come morbide
  const thr=drive?ctrl.thr:0, brk=drive&&ctrl.brk, hb=drive&&ctrl.hb;

  let steerT=ctrl.steer; if(prob>0.4&&Math.abs(vf)>60) steerT=clamp(steerT+c.pull*(prob-0.4)/0.6*0.18,-1,1);
  if(c.tyre!=='wet'&&heavyLevel>0.5&&!rainNeutral) steerT=0;   // doppia pioggia con gomme da asciutto: non si sterza
  c.steer+=(steerT-c.steer)*Math.min(1,dt*10);

  if(thr>0) vf+=640*SF.acc*power*(1-0.08*wetPen)*thr*dt;
  if(brk){ if(vf>20) vf-=950*(1-0.45*wetPen)*GRAV()*dt; else vf-=320*dt; }
  if(vf<-170) vf=-170;
  const cap=scCap(c); if(vf>cap) vf-=Math.min(vf-cap,900*dt);
  vf-=(0.45*SF.drag*vf+0.0011*(c.tow?0.85:1)*vf*Math.abs(vf))*dt;
  if(!thr&&!brk) vf-=Math.sign(vf)*Math.min(Math.abs(vf),60*SF.drag*dt);

  let grip=SF.grip*(1-(1-WET[surf])*wetPen)*(1-0.22*prob)*GRAV();
  if(hb){grip=1.4; vf-=Math.sign(vf)*Math.min(Math.abs(vf),200*dt);}
  vl*=Math.exp(-grip*dt);

  const sp=Math.abs(vf);
  const turnF=Math.min(1,sp/140)*(1-Math.min(0.35,sp/1600));
  c.a+=c.steer*(hb?3.7:2.7)*turnF*(vf<0?-1:1)*dt;

  c.vx=fx*vf-fy*vl; c.vy=fy*vf+fx*vl;
  c.x+=c.vx*dt; c.y+=c.vy*dt;
  if(WIND&&drive){   // vento: di lato sposta l’auto (di più in velocità), davanti o dietro la frena o la spinge
    const k=Math.min(1,Math.abs(vf)/300), side=-WIND.x*fy+WIND.y*fx, along=WIND.x*fx+WIND.y*fy;
    c.x+=-fy*side*k*dt; c.y+=fx*side*k*dt;
    c.vx+=fx*along*k*dt; c.vy+=fy*along*k*dt;
  }

  const hitSeen=new Set();
  gridQuery(c.x,c.y,o=>{
    if(hitSeen.has(o)) return; hitSeen.add(o);
    let nx,ny;
    if(o.rect){   // edificio: punto del rettangolo più vicino all’auto
      const qx=clamp(c.x,o.x-o.hw,o.x+o.hw), qy=clamp(c.y,o.y-o.hh,o.y+o.hh), dx=c.x-qx, dy=c.y-qy, d=Math.hypot(dx,dy);
      if(d>=13) return;
      if(d>0){ nx=dx/d; ny=dy/d; c.x=qx+nx*13; c.y=qy+ny*13; }
      else{ const px=o.hw-Math.abs(c.x-o.x), py=o.hh-Math.abs(c.y-o.y);
        if(px<py){ nx=Math.sign(c.x-o.x)||1; ny=0; c.x=o.x+nx*(o.hw+13); } else { nx=0; ny=Math.sign(c.y-o.y)||1; c.y=o.y+ny*(o.hh+13); } }
    } else {
      const dx=c.x-o.x, dy=c.y-o.y, d=Math.hypot(dx,dy), min=o.r+13;
      if(!(d<min&&d>0)) return;
      nx=dx/d; ny=dy/d; c.x=o.x+nx*min; c.y=o.y+ny*min;
    }
    const vn=c.vx*nx+c.vy*ny;
    if(vn<0){
      c.vx-=1.5*vn*nx; c.vy-=1.5*vn*ny; c.vx*=0.6; c.vy*=0.6;
      if(-vn>80) puff(c.x-nx*14,c.y-ny*14,o.rect?'#9a958c':'#3a7c2b',8,120,0.5,5);
      hit(c,-vn,c.x-nx*14,c.y-ny*14);
    }
  });
  if(c.x<20){hit(c,Math.abs(c.vx));c.x=20;c.vx=Math.abs(c.vx)*0.4;}
  if(c.x>W-20){hit(c,Math.abs(c.vx));c.x=W-20;c.vx=-Math.abs(c.vx)*0.4;}
  if(c.y<20){hit(c,Math.abs(c.vy));c.y=20;c.vy=Math.abs(c.vy)*0.4;}
  if(c.y>H-20){hit(c,Math.abs(c.vy));c.y=H-20;c.vy=-Math.abs(c.vy)*0.4;}

  const speed=Math.hypot(c.vx,c.vy);
  const rear=[0,1].map(k=>{const s=k?1:-1;return{x:c.x-fx*12-fy*9*s,y:c.y-fy*12+fx*9*s};});
  const skidding=Math.abs(vl)>110||(hb&&speed>60)||(brk&&vf>220);
  c.skid=surf<=1&&skidding; c.braking=!!brk&&vf>20;
  const dry=1-0.6*wet;
  let mark=null;
  if(surf<=1&&skidding) mark='rgba(22,22,24,'+(0.32*dry).toFixed(2)+')';
  else if(surf===2&&speed>50) mark='rgba(110,84,48,.35)';
  else if(surf===3&&speed>50) mark=GRASS_MARK();
  if(mark&&c.prevRear){
    w.strokeStyle=mark; w.lineWidth=5; w.lineCap='butt';
    for(let k=0;k<2;k++){w.beginPath();w.moveTo(c.prevRear[k].x,c.prevRear[k].y);w.lineTo(rear[k].x,rear[k].y);w.stroke();}
  }
  c.prevRear=mark?rear:null;
  const rr=rear[Math.random()<.5?0:1];
  if(surf<=1&&skidding&&wet<0.5&&Math.random()<0.4) puff(rr.x,rr.y,'#d9d9d9',1,30,0.6,6);
  if(surf<=1&&wet>0.3&&speed>150&&Math.random()<0.5*wet) puff(rr.x,rr.y,'#cfd8e6',1,50,0.45,6);
  if(surf===2&&speed>80&&Math.random()<0.5) puff(rr.x,rr.y,'#c8b38a',1,40,0.6,6);
  if(surf===3&&speed>80&&Math.random()<0.35) puff(rr.x,rr.y,lighter(TH.grass,.25),1,40,0.4,4);
  if(dmg>0.5&&Math.random()<(dmg-0.5)*0.8) puff(c.x-fx*6,c.y-fy*6,dmg>0.8?'#333':'#8a8a8a',1,25,1.0,8);
  if(c===player&&surf===1&&speed>150) cam.shake=Math.max(cam.shake,1.2);

  const nn=TELE&&teleport(c)?c.near:near;   // passato il portale: si riparte dall’altro lato
  trackLimits(c,nn,dt);
  lapCheck(c,nn,drive,speed,dt);
  pitEntryCheck(c,nn);
}
// salto: si decolla passando sul trampolino (punto JUMP del tracciato) abbastanza veloci;
// il volo dura di più quanto più si va forte
function takeOff(c,near){
  const rel=i=>{let d=i-JUMP; if(d>N/2) d-=N; if(d<-N/2) d+=N; return d;};
  const a=rel(c.lastIdx), b=rel(near.i);
  if(!(a<0&&b>=0&&b-a<40)) return false;
  const sp=Math.hypot(c.vx,c.vy); if(sp<150) return false;   // piano si passa sopra la rampa senza staccarsi
  c.airMax=c.air=0.35+0.55*Math.min(1,sp/VMAX); c.steer=0; c.prevRear=null;
  puff(c.x,c.y,'#cbb894',8,120,0.5,6);
  if(c===player){ showMsg('Salto!',0.8,true); sfxBeep(660,0.1); }
  return true;
}
function airborne(c,dt){
  c.air-=dt; c.x+=c.vx*dt; c.y+=c.vy*dt;
  const k=Math.exp(-0.15*dt); c.vx*=k; c.vy*=k;
  if(c.air>0) return;
  c.air=0; c.prevRear=null;
  puff(c.x,c.y,'#cbb894',22,200,0.7,9);
  if(c===player) cam.shake=Math.max(cam.shake,9);
  damage(c,JUMP_DMG,c.x,c.y,'Atterraggio: danni +'+JUMP_DMG+'%');
}
// teleporter: chi supera il portale d’entrata ricompare al portale d’uscita, con la stessa velocità e la stessa posizione sulla carreggiata
function teleport(c){
  const A=T[TELE.iA], B=T[TELE.iB], ax=c.x-A.x, ay=c.y-A.y, along=ax*A.tx+ay*A.ty, lat=ax*A.nx+ay*A.ny;
  if(along<0||along>160||Math.abs(lat)>WD[TELE.iA]+34) return false;
  let d=TELE.iA-c.lastIdx; if(d<0) d+=N; if(d>80) return false;   // solo arrivando dalla pista prima del portale
  const rot=Math.atan2(B.ty,B.tx)-Math.atan2(A.ty,A.tx), cr=Math.cos(rot), sr=Math.sin(rot), ox=c.x, oy=c.y;
  puff(c.x,c.y,'#39ff88',10,140,0.4,6);
  c.x=B.x+B.nx*lat+B.tx*along; c.y=B.y+B.ny*lat+B.ty*along;
  const vx=c.vx*cr-c.vy*sr, vy=c.vx*sr+c.vy*cr; c.vx=vx; c.vy=vy; c.a+=rot;
  c.progress+=TELE.iB-c.lastIdx; c.lastIdx=TELE.iB; c.near=nearestTrack(c.x,c.y,TELE.iB); c.prevRear=null;
  puff(c.x,c.y,'#39ff88',14,160,0.5,6);
  if(c===player){ cam.x+=c.x-ox; cam.y+=c.y-oy; sfxBeep(1320,0.12); }
  return true;
}

function collideCars(){
  for(let a=0;a<cars.length;a++){
    const A=cars[a]; if(A.gone||A.sink>0||A.blink>0||A.pit||A.air>0) continue;
    for(let b=a+1;b<cars.length;b++){
      const B=cars[b]; if(B.gone||B.sink>0||B.blink>0||B.pit||B.air>0) continue;
      if((B.x-A.x)**2+(B.y-A.y)**2>3600) continue;
      const ca=Math.cos(A.a),sa=Math.sin(A.a),cb=Math.cos(B.a),sb=Math.sin(B.a);
      for(const pa of [9,-9]) for(const pb of [9,-9]){
        const ax=A.x+ca*pa, ay=A.y+sa*pa, bx=B.x+cb*pb, by=B.y+sb*pb;
        let nx=ax-bx, ny=ay-by; const d=Math.hypot(nx,ny);
        if(d>=22||d===0) continue;
        nx/=d; ny/=d; const pen=(22-d)/2;
        A.x+=nx*pen; A.y+=ny*pen; B.x-=nx*pen; B.y-=ny*pen;
        const vn=(A.vx-B.vx)*nx+(A.vy-B.vy)*ny;
        if(vn<0){
          const j=-1.3*vn/2; A.vx+=j*nx; A.vy+=j*ny; B.vx-=j*nx; B.vy-=j*ny;
          const side=Math.abs(nx*ca+ny*sa)<0.55&&Math.abs(nx*cb+ny*sb)<0.55;
          hit(A,-vn,(ax+bx)/2,(ay+by)/2,side); hit(B,-vn,(ax+bx)/2,(ay+by)/2,side);
          logContact(A,B);
        }
      }
    }
  }
}

// ================= ammucchiate =================
// almeno 6 auto che si toccano di continuo e almeno 21 contatti: 50% che una si ritiri, e allora 20% di safety car
const PILE_CARS=6, PILE_HITS=21, PILE_WIN=5;   // contatti contati negli ultimi 5 secondi
function logContact(A,B){
  if(state!=='race'||SESSION||raceTime-goT<5) return;   // non nei primi 5 secondi dopo il via
  const k=Math.min(A.id,B.id)*1000+Math.max(A.id,B.id), t=pairT.get(k);
  if(t!=null&&raceTime-t<0.3) return;                   // un tocco ogni 0,3 s per coppia
  pairT.set(k,raceTime); contacts.push({t:raceTime,a:A,b:B});
}
function checkPileup(dt){
  pileT-=dt; if(pileT>0) return; pileT=0.5;
  contacts=contacts.filter(e=>raceTime-e.t<=PILE_WIN);
  if(leadProg<pileBlock){ contacts=[]; return; }        // dopo un ritiro niente altri ritiri fino al giro successivo
  if(contacts.length<PILE_HITS) return;
  // gruppi di auto collegate dai contatti
  const up=new Map(), find=c=>{while(up.get(c)!==c) c=up.get(c); return c;};
  for(const e of contacts){ for(const c of [e.a,e.b]) if(!up.has(c)) up.set(c,c); up.set(find(e.a),find(e.b)); }
  const groups=new Map();
  for(const e of contacts){ const r=find(e.a), g=groups.get(r)||{cars:new Set(),hits:0}; g.cars.add(e.a); g.cars.add(e.b); g.hits++; groups.set(r,g); }
  for(const g of groups.values()){
    if(g.cars.size<PILE_CARS||g.hits<PILE_HITS) continue;
    contacts=contacts.filter(e=>!g.cars.has(e.a));     // l’ammucchiata è stata valutata: si ricomincia a contare
    if(Math.random()>=0.5) continue;
    const pool=[...g.cars].filter(c=>!c.out&&!c.gone&&!c.pit&&!c.finished); if(!pool.length) continue;
    const c=pool[(Math.random()*pool.length)|0];
    wreck(c); pileBlock=(Math.floor(leadProg/N)+1)*N;   // il giro successivo del primo
    if(c!==player) showMsg(c.name+' si ritira nell’ammucchiata',2.2,true);
    if(Math.random()<0.2&&!SC&&!chequered){ c.hold=true; setTimeout(()=>deploySC({name:'ammucchiata'}),1000); }
    break;
  }
}

