// Rally 1977 · danni, box, strategie, safety car, bandiera rossa e giri
// I file del gioco condividono le variabili globali: vanno caricati nell’ordine di js/avvio.js
"use strict";
// ================= danni =================
function hit(c,impact,x,y,side){
  if(c.out||c.hitCd>0||state!=='race'||impact<90) return;
  const pct=side?(Math.random()<0.5?0:1)                      // urto laterale tra auto: 0% o 1%
               :Math.round(5+16*Math.min(1,(impact-90)/360)); // altrimenti da 5% a 21% secondo la violenza
  c.dmg=Math.min(100,c.dmg+pct); c.hitCd=0.45;
  puff(x??c.x,y??c.y,'#ffd23f',6,170,0.3,4);
  if(c===player&&pct>0){
    cam.shake=Math.max(cam.shake,3+pct/4); showMsg('Danni +'+pct+'%',0.9,true); sfxHit(pct);
    const b=$('dmgBox'); b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash');
  }
  if(c.dmg>50&&c.dmg<100&&!c.flag&&!(SESSION&&SESSION.kind==='practice')){   // nelle prove libere niente box
    c.flag=true; c.wantPit=true;
    if(c===player) setTimeout(()=>{if(player===c&&c.flag&&!c.out) showMsg('Bandiera arancione: box!',2.4,true);},900);
  }
  if(c.dmg>=100) wreck(c);
}
function wreck(c){
  c.out=true; c.outT=0;
  puff(c.x,c.y,'#ff8a1c',18,200,0.6,8); puff(c.x,c.y,'#444',14,120,1.2,10);
  if(c===player){cam.shake=10; showMsg('Auto distrutta',2.5,true); sfxHit(30);}
}
function aquaOut(c){
  c.out=true; c.outT=0; puff(c.x,c.y,'#cfe6ff',20,160,0.8,8);
  if(c===player){cam.shake=8; showMsg('Fuori pista con le gomme da asciutto: ritirato',2.6,true); sfxHit(20);}
}
function respawn(c,idx){
  const p=T[idx]; c.x=p.x+p.nx*clamp(c.lane,-40,40); c.y=p.y+p.ny*clamp(c.lane,-40,40);
  c.a=Math.atan2(p.ty,p.tx); c.vx=c.vy=0; c.blink=1.5; c.prevRear=null; c.stuckT=0; c.reverseT=0;
}

// ================= box =================
function enterPit(c,rFrom){
  if(c.pit||c.out||c.finished) return;
  const sIn=PIT.sA+clamp(rFrom??130,0,garageS(c.team)-PIT.sA-40), sG=garageS(c.team), sOut=PIT.sD, move=PIT_TIME-PIT_STOP;
  const t1=move*(sG-sIn)/(sOut-sIn);
  const pen=!!c.penalty; let red=0;
  if(c.st&&!c.st.done){
    if(c.st.k==='X'){ if(!pen) red=Math.floor((raceTime-c.st.t0)/10); c.st.done=true; }   // 1 secondo in meno ogni 10 di preavviso
    else if(c.st.k==='E'||c.st.k==='Q') c.st.done=true;                                     // max gomma e stint lungo si annullano ai box
  }
  // il computer sceglie la riparazione completa quando l’auto è messa male
  const full=c!==player&&!pen&&c.dmg>=55&&!lastLap(c)&&Math.random()<0.75;
  c.pit={t:0,sIn,sG,sOut,t1,t2:move-t1,served:false,penalty:pen,red,full,map:false,choice:(c.tyre==='soft'&&c.softLeft<=0)?'hard':c.tyre};
  c.penalty=false;
  c.wantPit=false; c.stops++; c.prevRear=null; c.steer=0; c.lapBad=true;   // il giro in cui si rientra non vale
  if(c===player) showMsg(pen?'Stop di penalità: 10 secondi':'Ai box: '+Math.round(pitTotal(c.pit))+' secondi'+(red?' (preavviso −'+red+' s)':''),1.8,true);
}
// sosta da fermi: 4 s, 10 s con la riparazione completa, meno il preavviso (almeno 1 s); la penalità resta di 4 s
const pitStop=p=>p.penalty?PIT_STOP:Math.max(1,(p.full?PIT_STOP+6:PIT_STOP)-p.red);
const pitTotal=p=>p.t1+pitStop(p)+p.t2;
function updatePit(c,dt){
  const p=c.pit; p.t+=dt;
  const stop=pitStop(p);
  let s;
  if(p.t<p.t1) s=p.sIn+(p.sG-p.sIn)*sm(p.t/p.t1);
  else if(p.t<p.t1+stop) s=p.sG;
  else s=p.sG+(p.sOut-p.sG)*sm((p.t-p.t1-stop)/p.t2);
  if(p.t>=p.t1){
    if(p.t<p.t1+stop&&Math.random()<0.3) puff(c.x,c.y,'#ffd23f',1,90,0.25,3);
    if(!p.served&&p.t>p.t1+stop-0.5){
      if(p.penalty){   // stop di penalità: si sta fermi e basta, niente gomme e niente riparazioni
        p.served=true; c.wantPit=false;
        if(c===player) showMsg('Penalità scontata: niente gomme né riparazioni',1.8,true);
      } else {
      p.served=true; c.dmg=p.full?0:Math.round(c.dmg/2); c.flag=false; c.wantPit=false;
      newTyres(c,c===player?p.choice:(SESSION&&SESSION.kind==='quali'?aiQualiTyre(c):aiTyre(c)));   // massimo 2 set di morbide
      // il computer usa gli stessi strumenti del giocatore: mappa aggressiva con le dure, se mancano almeno 3 giri
      if(c!==player&&!c.mapUsed&&!SESSION&&c.tyre==='hard'&&lapsLeft(c)>=3&&Math.random()<(c.style==='aggressivo'?0.6:c.style==='paziente'?0.25:0.4)) p.map=true;
      if(p.map&&!c.mapUsed){ c.mapUsed=true; c.emap=3; engineRoll(c,3); }   // mappa aggressiva: 3 giri, rischio motore ×4 (1 tiro già fatto sul traguardo)
      if(c===player) showMsg((p.full?'Auto riparata':'Danni dimezzati')+', gomme '+TYRES[c.tyre].name.toLowerCase()+(c.emap>0&&p.map?' · mappa aggressiva':''),1.8,true);
      }
    }
  }
  const pos=pitPos(s), ah=pitPos(s+4);
  const jx=pos.x-c.x, jy=pos.y-c.y, ok=Math.hypot(jx,jy)<50&&dt>0;
  c.vx=ok?jx/dt:0; c.vy=ok?jy/dt:0;
  c.x=pos.x; c.y=pos.y; c.a=Math.atan2(ah.y-pos.y,ah.x-pos.x);
  if(p.t>=pitTotal(p)){
    const tp=T[pos.i]; c.a=Math.atan2(tp.ty,tp.tx);
    c.vx=Math.cos(c.a)*200; c.vy=Math.sin(c.a)*200;
    c.pit=null; c.blink=1.0; c.lane=EDGE; c.stuckT=0; c.reverseT=0; c.lapBad=true;   // nemmeno quello di uscita
  }
}
// gomme nuove: comincia un nuovo stint (si può scegliere di nuovo una strategia)
function newTyres(c,t){
  if(t==='soft'){ if(c.softLeft>0) c.softLeft--; else t='hard'; }
  c.tyre=t; c.wear=0; c.st=null; c.stintUsed=false;
}
function aiTyre(c){
  if(raining||rainLevel>0.5) return 'wet';
  return c.softPref<0.5&&c.softLeft>0?'soft':'hard';
}
function pitEntryCheck(c,near){
  if(c.pit||c.out||c.finished||state!=='race') return;
  if(SESSION&&SESSION.kind==='practice') return;   // prove libere: i box sono chiusi
  const r=relS(S[near.i]+near.t*SEG[near.i]-PIT.sA);
  if(r<0||r>PIT.sC-PIT.sA) return;
  if(r>50&&near.d>WD[near.i]+20&&onPitLane(c.x,c.y)){enterPit(c,r);return;}
  if(r>220&&r<300&&(c.flag||c.penalty||(c.st&&c.st.k==='X'&&!c.st.done)||(c!==player&&c.wantPit))) enterPit(c,r);
}
// ================= strategie dello stint (una per treno di gomme, anche per il computer) =================
const STINT={
  E:{name:'Max gomma',info:'usura −30% per 15 s, poi +40%'},
  X:{name:'Avviso ai box',info:'rientra al prossimo passaggio'},
  Z:{name:'Ripulitura gomma',info:'usura +20% per 30 s, poi −40%'},
  Q:{name:'Stint lungo',info:'usura ferma a +25% per 5 traguardi, poi +30%'},
  C:{name:'Stint da qualifica',info:'metà usura al prossimo traguardo, poi il triplo'}};
const ONCE=['Z','Q','C'];
const addWear=(c,d)=>{c.wear=Math.min(100,c.wear+d);};   // può andare sotto zero (conta come zero)
function stintOk(c,k){
  if(!STINT[k]||c.stintUsed||c.pit||c.out||c.gone||c.finished||state!=='race') return false;
  if(ONCE.includes(k)&&c.raceUsed[k]) return false;               // ripulitura, stint lungo e stint da qualifica: una volta per gara
  if(k==='C') return c.tyre==='hard'&&c.wear<=0;                 // solo con le dure nuove
  if(k==='X') return !(SESSION&&SESSION.kind==='practice');      // prove libere: box chiusi
  return true;
}
function useStint(c,k){
  if(!stintOk(c,k)) return false;
  const st={k,t0:raceTime,done:false};
  if(k==='E') addWear(c,-30);
  else if(k==='Z') addWear(c,20);
  else if(k==='Q'){ st.n=5; st.start=c.wear; st.base=Math.min(100,c.wear+25); c.wear=st.base; }
  else if(k==='C') st.n=2;
  else if(k==='X') c.wantPit=true;
  c.st=st; c.stintUsed=true; c.raceUsed[k]=true;
  if(c===player) showMsg(STINT[k].name+': '+STINT[k].info,2.2,true);
  return true;
}
// gli effetti non si sommano: alla scadenza il secondo valore prende il posto del primo
function stintTick(c){   // effetti a tempo di max gomma e ripulitura
  const st=c.st; if(!st||st.done||c.out) return;
  const el=raceTime-st.t0;
  if(st.k==='E'&&el>=15){ st.done=true; addWear(c,70); if(c===player) showMsg('Max gomma finito: usura +40% (non più −30%)',1.8,true); }
  if(st.k==='Z'&&el>=30){ st.done=true; addWear(c,-60); if(c===player) showMsg('Gomme ripulite: usura −40% (non più +20%)',1.8,true); }
}
function stintLap(c,tw){   // usura del traguardo con stint lungo e stint da qualifica
  const st=c.st; if(!st||st.done) return tw;
  if(st.k==='Q'){ c.wear=st.base; if(--st.n>0) return 0; st.done=true; return Math.round(st.start+30-st.base); }   // alla fine: +30 sul valore di partenza, al posto del +25
  if(st.k==='C'){ if(st.n===2){ st.n=1; return Math.round(tw/2); } st.done=true; return tw*3; }
  return tw;
}
const lapsLeft=c=>SESSION?0:TIMED?Math.max(0,(RACE_SECS-raceTime)/(isFinite(c.best)?c.best:50)):LAPS-c.laps;
function aiStint(c,dt){
  if(c.stintUsed||SESSION||c.finished) return;
  c.stintT-=dt; if(c.stintT>0) return; c.stintT=2+Math.random()*2;
  const left=lapsLeft(c), last=lastLap(c), prob=Math.min(100,c.dmg+Math.max(0,c.wear)), r=Math.random();
  if(c.tyre==='hard'&&c.wear<=0&&left>=3&&r<0.12) useStint(c,'C');
  else if(!last&&!c.wantPit&&left>=2&&prob>=c.pitThr-12&&r<0.5) useStint(c,'X');      // annuncia la sosta in anticipo
  else if(left<=2&&c.wear>25&&r<0.6) useStint(c,'E');                                   // finale: il +40% non pesa più
  else if(left>=7&&c.wear>=15&&c.wear<=45&&r<0.12) useStint(c,'Q');
  else if(left>=4&&c.wear<15&&r<0.08) useStint(c,'Z');
}
function stintStatus(c){
  const st=c.st; if(!st||st.done) return '';
  const el=raceTime-st.t0;
  if(st.k==='E') return 'Max gomma · '+Math.ceil(15-el)+' s';
  if(st.k==='Z') return 'Ripulitura gomma · '+Math.ceil(30-el)+' s';
  if(st.k==='Q') return 'Stint lungo · '+(st.n>1?st.n+' traguardi':'1 traguardo');
  if(st.k==='C') return 'Stint da qualifica · '+(st.n===2?'metà usura':'usura tripla');
  if(st.k==='X') return 'Avviso ai box · sosta −'+Math.floor(el/10)+' s';
  return '';
}

// ================= motore rotto, safety car, bandiera rossa (solo 24 minuti) =================
const ENGINE_P=1/200, SC_SPEED=260;
const engineOn=()=>!(MAP&&MAP.engineFail===false)&&(TIMED||!!(GP&&GP.phase==='final'&&!SESSION));   // guasti: Endurance e gara lunga del GP, se la pista li prevede
const carS=c=>c.near?S[c.near.i]+c.near.t*SEG[c.near.i]:0;
// tiri per il guasto al motore nel giro che comincia; con la mappa aggressiva vale anche fuori dall’Endurance
function engineRoll(c,n){
  if(!(engineOn()||(c.emap>0&&!SESSION&&!(MAP&&MAP.engineFail===false)))) return;
  for(let k=0;k<n&&c.engineAt==null;k++) if(Math.random()<ENGINE_P) c.engineAt=(0.1+Math.random()*0.85)*N;
}
function engineFail(c){
  c.out=true; c.outT=0; c.engine=true; c.pit=null;
  puff(c.x,c.y,'#555',16,90,1.4,10);
  const z=ZONES.find(z=>Math.hypot(c.x-z.x,c.y-z.y)<z.r);
  showMsg((c===player?'Motore rotto!':c.name+': motore rotto')+(z?' · '+z.name:''),2.4,true);
  // regola della pista "engineNeutralize": ogni guasto porta safety car o bandiera rossa, ovunque avvenga
  const zz=z||(MAP.engineNeutralize?{name:(c===player?'la tua auto':c.name)+' ferma in pista'}:null);
  if(zz&&state==='race'&&!chequered){
    if(!SC){
      c.hold=true;
      if(Math.random()<0.9) setTimeout(()=>deploySC(zz),1200); else setTimeout(()=>redFlag(zz),1200);
    } else if(MAP.engineNeutralize){
      // safety car già in pista: resta fuori due giri in più contando da adesso
      c.hold=true;
      const lead=ORDER.find(o=>!o.out&&!o.gone);
      if(lead) SC.endLaps=Math.max(SC.endLaps,lead.laps+2);
    }
  }
}
function deploySC(z,laps){
  if(state==='pause'){setTimeout(()=>deploySC(z,laps),500);return;}
  if(state!=='race'||SC||chequered) return;
  if(MAP.noSC){ redFlag(z); return; }   // regola della pista: niente safety car, ogni neutralizzazione è bandiera rossa
  const lead=ORDER.find(c=>!c.out&&!c.gone)||ORDER[0];
  if(!lead) return;
  SC={s:carS(lead)+320, endLaps:lead.laps+(laps||2)};   // di base 2 giri; la safety car fissa della pista usa "scLaps"
  showMsg('Safety car in pista · '+z.name,2.8,true);
}
function endSC(){
  SC=null; rainNeutral=false; for(const c of cars) if(c.hold){c.hold=false;c.gone=true;}
  showMsg('Safety car rientra: bandiera verde',2.2,true);
}
function redFlag(z){
  if(state==='pause'){setTimeout(()=>redFlag(z),500);return;}
  if(state!=='race'||chequered) return;
  SC=null; state='redflag'; redT=8; redReason='';   // il tempo per scegliere le gomme al pannello dei box
  if(player) player.rfChoice=player.tyre;
  showMsg('Bandiera rossa · '+z.name+' · scegli le gomme',3.5,true);
}
// le due piogge insieme: pista allagata, bandiera rossa.
// La pioggia normale si esaurisce, resta quella fissa della pista; si riparte dalla griglia con gomme da pioggia.
function flood(){
  floodDone=true; floodRestart=true; raining=true; rainPlan=null;
  for(const p of trackRain) if(leadProg>=p.start&&leadProg<p.end) p.start=-1e9;   // la pioggia della pista continua anche dopo la ripartenza
  for(const f of forecasts) if(f.rainAt<=leadProg+N) f.done=true;
  SC=null; state='redflag'; redT=5; redReason='pista allagata';
  showMsg('Pista allagata · bandiera rossa',3.5,true);
}
function restartFromGrid(){
  for(const c of cars) if(c.out){c.hold=false;c.gone=true;}
  const order=standings().filter(c=>!c.out&&!c.gone&&!c.finished);
  order.forEach((c,slot)=>{
    placeGrid(c,slot);
    Object.assign(c,{vx:0,vy:0,steer:0,pit:null,sink:0,blink:0,prevRear:null,wrongT:0,stuckT:0,reverseT:0,stuckCount:0,lapStart:raceTime,standing:true});
  });
  ghostRec=[]; ghostAcc=0; lastBeep=0;
  // durante la sospensione l’auto viene riparata (danni dimezzati)
  for(const c of order){ c.dmg=Math.round(c.dmg/2); if(c.dmg<=50) c.flag=false; c.wantPit=c.flag; }
  if(floodRestart){
    floodRestart=false; redReason='';
    for(const c of order){c.tyre='wet'; c.wear=0; c.wantPit=c.flag; c.st=null; c.stintUsed=false;}   // cambio gomme gratuito durante la sospensione
    showMsg('Ripartenza con gomme da pioggia',1.6,true);
  } else {
    // cambio gomme dal pannello dei box: stessa mescola = si tengono quelle montate
    for(const c of order){
      const t=c===player?(c.rfChoice||c.tyre):aiTyre(c);
      if(t!==c.tyre||(c!==player&&c.wear>35&&(t!=='soft'||c.softLeft>0))) newTyres(c,t);
      c.rfChoice=null;
    }
    if(player&&order.includes(player)) showMsg('Danni dimezzati · gomme '+TYRES[player.tyre].name.toLowerCase(),1.6,true);
  }
  state='countdown'; countdown=3;
  if(player&&!player.out) {cam.x=player.x; cam.y=player.y;}
}
function scCap(c){
  if(!SC||c.finished||c.pit||c.out) return Infinity;
  const sC=carS(c); let cap=430;
  const gSC=relS(SC.s-sC); if(gSC>0&&gSC<170) cap=Math.min(cap,SC_SPEED);
  const ahead=ORDER[c.pos-2];
  if(ahead&&!ahead.out&&!ahead.gone&&!ahead.pit){
    const g=relS(carS(ahead)-sC);
    if(g>0&&g<95) cap=Math.min(cap,Math.hypot(ahead.vx,ahead.vy)*0.98+(g>60?25:0));
  }
  return cap;
}

// ================= giri, record e fantasma =================
function onPlayerLap(lt,flying){
  let txt='';
  if(flying&&lt>5){
    const k=recKey(), r=SAVE.records[k]||(SAVE.records[k]={});
    if(!(r.lap<=lt)){ if(r.lap) txt='  record!'; r.lap=+lt.toFixed(3); raceNewRecord=true; }
    const g=SAVE.ghosts[MAP.id];
    if((!g||lt<g.t)&&ghostRec.length>20) SAVE.ghosts[MAP.id]={t:+lt.toFixed(3),d:ghostRec};
    store();
  }
  ghostRec=[]; ghostAcc=0;
  return txt;
}
function lapCheck(c,near,drive,speed,dt){
  let d=near.i-c.lastIdx; if(d>N/2)d-=N; if(d<-N/2)d+=N;
  c.lastIdx=near.i; c.progress+=d;
  if(c.engineAt!=null&&state==='race'&&!c.pit&&!c.finished&&!c.out&&c.progress>=c.engineAt){c.engineAt=null; engineFail(c); return;}
  if(c===player) c.wrongT=(d<0&&speed>40&&!c.pit)?c.wrongT+dt:Math.max(0,c.wrongT-dt*2);
  if(drive&&c.progress>=N){
    c.progress-=N; c.laps++;
    // un giro vale solo se fatto tutto in pista: niente rientro ai box, niente uscita dai box, niente corsia box
    const valid=!c.lapBad; c.lapBad=!!c.pit;
    const lt=raceTime-c.lapStart; c.lapStart=raceTime; c.lapTimes.push(lt); if(valid&&lt<c.best) c.best=lt;
    c.cross[c.laps]=raceTime;
    const flying=!c.standing; c.standing=false;            // il primo giro parte da fermo e non conta come tempo
    if(flying&&valid&&!c.finished&&lt<c.fbest) c.fbest=lt;   // dopo la bandiera i giri non contano più
    // qualifiche: dopo un giro valido il computer rientra ai box a cambiare le gomme
    if(SESSION&&SESSION.kind==='quali'&&c!==player&&flying&&valid&&!c.finished&&raceTime<SESSION.dur) c.wantPit=true;
    const recTxt=c===player&&!c.finished?onPlayerLap(lt,flying&&valid):'';
    // usura per giro: morbide 10-20, dure 5-12; da pioggia secondo quanto del giro è stato bagnato
    const rnd=(a,b)=>a+Math.random()*(b-a), wf=(c.wetT||0)/Math.max(1e-6,c.lapT||0);
    const tw=stintLap(c,Math.round(c.tyre==='soft'?rnd(10,20):c.tyre==='hard'?rnd(5,12):wf<=0?rnd(40,50):wf<0.5?rnd(10,24):rnd(5,12)));
    c.lapT=0; c.wetT=0;
    c.wear=Math.min(100,c.wear+tw);
    let fin=false;
    if(!c.finished){
      if(SESSION) fin=SESSION.kind==='quali'&&raceTime>=SESSION.dur;   // qualifiche: dopo la bandiera si chiude il giro
      else if(!TIMED) fin=c.laps>=LAPS;
      else if(chequered) fin=true;
      else if(raceTime>=RACE_SECS&&standings()[0]===c){
        chequered=true; fin=true;
        if(c!==player&&!player.finished&&!player.out) showMsg('Bandiera a scacchi!',2.2,true);
      }
    }
    if(c.emap>0) c.emap--;                                     // la mappa aggressiva dura 3 giri
    if(!fin&&!c.finished) engineRoll(c,c.emap>0?4:1);          // con la mappa il rischio si calcola 4 volte
    if(fin){
      c.finished=true; c.finishTime=raceTime; c.finishPos=++finishCount; c.flag=false; c.wantPit=false;
      if(c===player&&SESSION) showMsg('Sessione conclusa · '+fmt(c.fbest),2.2,true);
      else if(c===player){
        showMsg(c.finishPos===1?'Vittoria!':c.finishPos+'° posto',2.5);
        if(!TIMED){const r=SAVE.records[recKey()]||(SAVE.records[recKey()]={}); if(!(r.race<=c.finishTime)){r.race=+c.finishTime.toFixed(3); store();}}
      }
    } else if(c===player&&!c.finished){
      showMsg(SESSION?(!valid?'Giro non valido: passaggio ai box':flying?'Tempo '+fmt(lt)+(lt===c.fbest?' · migliore':''):'Giro di lancio concluso')+recTxt
        :(TIMED?'Giro '+(c.laps+1):c.laps===LAPS-1?'Ultimo giro!':'Giro '+(c.laps+1)+'/'+LAPS)+'  gomme +'+tw+'%'+recTxt,1.8,true);
    }
  }
}
function lastLap(c){
  if(SESSION) return false;
  if(!TIMED) return c.laps>=LAPS-1;
  return chequered||raceTime>RACE_SECS-(isFinite(c.best)?c.best:50);
}
const lapLabel=c=>TIMED||SESSION?String(c.laps+1):Math.min(c.laps+1,LAPS)+'';

