// Rally 1977 · danni, box, strategie, safety car, bandiera rossa e giri
// I file del gioco condividono le variabili globali: vanno caricati nell’ordine di js/avvio.js
"use strict";
// ================= danni =================
function hit(c,impact,x,y,side){
  if(redEnd||c.out||c.hitCd>0||state!=='race'||impact<90) return;
  const pct=side?(Math.random()<0.5?0:1)                      // urto laterale tra auto: 0% o 1%
               :Math.round(5+16*Math.min(1,(impact-90)/360)); // altrimenti da 5% a 21% secondo la violenza
  c.hitCd=0.45; damage(c,pct,x,y);
}
// danni: urti e atterraggi dei salti. Oltre il 50% bandiera arancione, al 100% auto distrutta
function damage(c,pct,x,y,msg){
  c.dmg=Math.min(100,c.dmg+pct);
  puff(x??c.x,y??c.y,'#ffd23f',6,170,0.3,4);
  if(c===player&&pct>0){
    cam.shake=Math.max(cam.shake,3+pct/4); showMsg(msg||'Danni +'+pct+'%',msg?1.6:0.9,true); sfxHit(pct);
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
function lavaOut(c){
  c.out=true; c.outT=0; c.vx*=0.2; c.vy*=0.2;
  puff(c.x,c.y,'#ff6a1c',24,180,0.8,9); puff(c.x,c.y,'#3a3a3a',18,90,1.6,12);
  if(c===player){cam.shake=9; showMsg('Finito nella lava: ritirato',2.6,true); sfxHit(25);}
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
  // penalità ancora rinviabile (primo passaggio): si sceglie tra pit stop normale e stop and go (tasto 0). "opt": penalità in sospeso
  const owed=c.penalty|0, opt=owed&&!penMust(c)?owed:0;
  const needs=c.flag||(raining&&rainLevel>0.3&&c.tyre!=='wet')||Math.min(100,c.dmg+Math.max(0,c.wear))>=c.pitThr;   // il computer fa il pit stop solo se gli serve
  const pen=opt&&(c===player||needs)?0:owed; let red=0;
  if(c.st&&!c.st.done){
    if(c.st.k==='X'){ if(!pen) red=Math.floor((raceTime-c.st.t0)/10); c.st.done=true; }   // 1 secondo in meno ogni 10 di preavviso
    else if(c.st.k==='E'||c.st.k==='Q') c.st.done=true;                                     // max gomma e stint lungo si annullano ai box
  }
  // il computer sceglie la riparazione completa quando l’auto è messa male
  const full=!pen&&(MAP.fullRepair||(c!==player&&c.dmg>=55&&!lastLap(c)&&Math.random()<0.75));   // Monte Jump: sempre completa
  c.pit={t:0,sIn,sG,sOut,t1,t2:move-t1,served:false,penalty:pen,opt:c===player?opt:0,red,full,map:false,choice:fixTyre((c.tyre==='soft'&&c.softLeft<=0)?'hard':c.tyre)};
  c.penSeen=false;
  if(pen){ c.penalty=0; c.penPass=0; }   // tutte le penalità in sospeso si scontano nella stessa sosta
  c.wantPit=false; c.stops++; c.prevRear=null; c.steer=0; c.lapBad=true;   // il giro in cui si rientra non vale
  if(c===player) showMsg(pen?(pen>1?'Doppia penalità':'Stop di penalità')+': '+Math.round(pitTotal(c.pit))+' secondi':'Ai box: '+Math.round(pitTotal(c.pit))+' secondi'+(red?' (preavviso −'+red+' s)':'')+(opt?' · premi 0 per scontare la penalità':''),opt?2.6:1.8,true);
}
// sosta da fermi: 4 s, 10 s con la riparazione completa, meno il preavviso (almeno 1 s); la penalità resta di 4 s (sosta di 10 s in tutto);
// due penalità insieme: 19 s da fermi, 25 s in tutto
const PEN2_TIME=25;
const pitStop=p=>p.penalty?(p.penalty>1?PEN2_TIME-(PIT_TIME-PIT_STOP):PIT_STOP):Math.max(1,(p.full?PIT_STOP+6:PIT_STOP)-p.red);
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
        p.served=true; c.wantPit=false; if(p.opt){ c.penalty=0; c.penPass=0; }
        if(c.finPend&&!owesStop(c)) finishCar(c);   // dopo il traguardo: la gara finisce alla liberazione dell’auto
        else if(c===player) showMsg('Penalità scontata: niente gomme né riparazioni',1.8,true);
      } else {
      p.served=true; if(c.penalty) c.penPass=(c.penPass|0)+1;   // pit stop normale: la penalità resta, obbligatoria al prossimo passaggio
      c.dmg=p.full?0:Math.round(c.dmg/2); c.flag=false; c.wantPit=false;
      newTyres(c,c===player?p.choice:(SESSION&&SESSION.kind==='quali'?aiQualiTyre(c):aiTyre(c)));   // massimo 2 set di morbide
      // il computer usa gli stessi strumenti del giocatore: mappa aggressiva con le dure, se mancano almeno 3 giri
      if(c!==player&&!c.mapUsed&&!SESSION&&c.tyre==='hard'&&lapsLeft(c)>=3&&Math.random()<(c.style==='aggressivo'?0.6:c.style==='paziente'?0.25:0.4)) p.map=true;
      if(p.map&&!c.mapUsed){ c.mapUsed=true; c.emap=3; engineRoll(c,3); }   // mappa aggressiva: 3 giri, rischio motore ×4 (1 tiro già fatto sul traguardo)
      if(c===player) showMsg((p.full?'Auto riparata':'Danni dimezzati')+', gomme '+TYRES[c.tyre].name.toLowerCase()+(c.emap>0&&p.map?' · mappa aggressiva':'')+(c.penalty?' · penalità al prossimo passaggio':''),1.8,true);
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
  t=fixTyre(t);
  if(t==='soft'&&!MAP.softOnly){ if(c.softLeft>0) c.softLeft--; else t='hard'; }
  c.tyre=t; c.wear=0; c.st=null; c.stintUsed=false;
}
function aiTyre(c){
  if(raining||rainLevel>0.5) return 'wet';
  return fixTyre(c.softPref<0.5&&c.softLeft>0?'soft':'hard');
}
function pitEntryCheck(c,near){
  if(c.pit||c.out||c.finished||state!=='race') return;
  if(SESSION&&SESSION.kind==='practice') return;   // prove libere: i box sono chiusi
  const r=relS(S[near.i]+near.t*SEG[near.i]-PIT.sA);
  if(r<0||r>PIT.sC-PIT.sA) return;
  if(r>50&&near.d>WD[near.i]+20&&onPitLane(c.x,c.y)){enterPit(c,r);return;}
  // stop and go: si sconta al primo o al secondo passaggio; al secondo, all’ultimo giro e dopo il traguardo è obbligatorio
  if(c.penalty){
    if(r<220) c.penSeen=true;
    else if(r>=300&&c.penSeen){
      c.penSeen=false; c.penPass=(c.penPass|0)+1;
      if(c!==player) c.wantPit=true; else showMsg('Penalità da scontare: al prossimo passaggio il box è obbligatorio',2,true);
    }
  }
  if(r>220&&r<300&&(c.flag||penMust(c)||(c.st&&c.st.k==='X'&&!c.st.done)||(c!==player&&c.wantPit))) enterPit(c,r);
}
// ================= limiti della pista e penalità =================
// Ruote: 4 punti dell’auto (avanti/dietro ±12, ai lati ±8). Un’auto è fuori quando tutte e 4 le ruote
// sono oltre il bordo della pista. Fino a 10 px nulla; l’avviso dipende dalla fascia più lontana raggiunta
// nell’uscita: 10-20 px 10%, 20-30 px 20%, 30-80 px sempre. Oltre 80 px bandiera bianca e nera.
// Un’uscita dà al massimo un avviso; dopo un avviso gli avvisi si fermano per 2 secondi; se la stessa uscita
// arriva oltre 80 px l’avviso diventa la penalità.
// Piste con i rettilinei attaccati ("twin", Aeroporto): passare sull’altro rettilineo è una doppia penalità, in qualifica bandiera nera.
// 5 avvisi = stop and go. Dopo 2 stop and go (per qualunque motivo) il successivo è la bandiera nera.
const TL_FREE=10, TL_PEN=80, TL_CD=2, TL_MAX_WARN=5, SG_MAX=2;
const TWIN_FREE=30;   // rettilinei attaccati: oltre 30 px sull’altro rettilineo è un attraversamento
const TL_BANDS=[[10,0.10],[20,0.20],[30,1]];   // [da px, probabilità dell’avviso] (fino alla fascia dopo)
// corsia box allargata: comprende la striscia tra la pista e la corsia, dove si entra e si esce dai box
function nearPit(x,y){
  if(x<PB[0]-140||x>PB[2]+140||y<PB[1]-140||y>PB[3]+140) return false;
  return distPoly(x,y,PIT_PTS)<PIT_HALF+70;
}
function wheelsOff(c,near){
  const i=near.i, a=T[i], b=T[(i+1)%N], t=near.t;
  const px=a.x+(b.x-a.x)*t, py=a.y+(b.y-a.y)*t, nx=a.nx+(b.nx-a.nx)*t, ny=a.ny+(b.ny-a.ny)*t, hw=WD[i];
  const fx=Math.cos(c.a), fy=Math.sin(c.a);
  let off=Infinity;   // la ruota più vicina alla pista decide
  for(const l of [12,-12]) for(const s of [8,-8]){
    const x=c.x+fx*l-fy*s, y=c.y+fy*l+fx*s;
    if(inSquare(x,y)||nearPit(x,y)) return 0;   // piazze, corsia box e raccordi con la pista contano come pista
    off=Math.min(off,Math.abs((x-px)*nx+(y-py)*ny)-hw);
  }
  return off;
}
function trackLimits(c,near,dt){
  c.tlCd=Math.max(0,(c.tlCd||0)-dt);
  if(state!=='race'||c.pit||c.out||c.gone||c.sink>0||c.blink>0||c.finished) return;
  const off=wheelsOff(c,near);
  if(off<=TL_FREE){ c.tlLevel=0; c.tlBand=0; c.twinX=false; return; }   // almeno una ruota entro 10 px dal bordo: l’uscita è finita
  if(c.twinX) return;                                       // attraversamento già punito in questa uscita
  if(c.twinOn&&off>TWIN_FREE){ twinCross(c); return; }
  const lv=c.tlLevel|0;
  // fascia raggiunta in questa uscita: alla prima entrata in ogni fascia si estrae l’avviso (una volta sola)
  let band=0; for(let k=0;k<TL_BANDS.length;k++) if(off>TL_BANDS[k][0]) band=k+1;
  let hit=false;
  // probabilità condizionata: chi arriva al massimo in una fascia prende l’avviso esattamente con la sua probabilità
  for(let k=(c.tlBand|0);k<band;k++){ const p0=k?TL_BANDS[k-1][1]:0; if(Math.random()<(TL_BANDS[k][1]-p0)/(1-p0)) hit=true; }
  if(band>(c.tlBand|0)) c.tlBand=band;
  if(SESSION){   // prove e qualifiche: niente penalità, il giro non vale (con le stesse regole dell’avviso)
    if(lv<1&&(hit||off>TL_PEN)){ c.tlLevel=1; if(!c.lapBad&&c===player) showMsg('Limiti della pista: giro non valido',1.8,true); c.lapBad=true; }
    return;
  }
  if(off>TL_PEN&&lv<2){
    c.tlLevel=2;
    if(lv===1) c.tlWarn=Math.max(0,(c.tlWarn|0)-1);   // l’avviso di questa uscita diventa la penalità
    stopGo(c,'fuori pista oltre '+TL_PEN+' px');
    return;
  }
  if(lv<1&&hit&&c.tlCd<=0){
    c.tlLevel=1; c.tlCd=TL_CD; c.tlWarn=(c.tlWarn|0)+1;
    if(c.tlWarn>=TL_MAX_WARN){ c.tlWarn=0; stopGo(c,TL_MAX_WARN+' avvisi per i limiti della pista'); }
    else if(c===player){ showMsg('Limiti della pista: avviso '+c.tlWarn+'/'+TL_MAX_WARN,1.6,true); sfxBeep(330,0.12); }
  }
}
// penalità non più rimandabile: secondo passaggio ai box, ultimo giro, oppure gara finita con lo stop and go in sospeso
const penMust=c=>c.penalty>0&&((c.penPass|0)>=1||!!c.finPend||lastLap(c));
// attraversamento sull’altro rettilineo: due stop and go (scontati insieme, 25 s) · qualifica: bandiera nera · prove: giro non valido
function twinCross(c){
  const why='passaggio sull’altro rettilineo', had=(c.tlLevel|0)===2?1:0;   // uno stop and go già preso in questa stessa uscita conta
  if(c.tlLevel===1&&!SESSION) c.tlWarn=Math.max(0,(c.tlWarn|0)-1);
  c.twinX=true; c.tlLevel=2; c.lapBad=true;
  if(SESSION){
    if(SESSION.kind==='quali'){ c.fbest=Infinity; blackFlag(c,why); }   // squalificato: perde i tempi e finisce in fondo
    else if(c===player) showMsg('Altro rettilineo: giro non valido',1.8,true);
    return;
  }
  for(let k=had;k<2&&!c.out;k++) stopGo(c,why);
  if(c===player&&!c.out) showMsg('Bandiera bianca e nera: '+why+' · doppia penalità, '+PEN2_TIME+' secondi ai box',3,true);
}
// bandiera bianca e nera: stop and go ai box; dopo SG_MAX stop and go la penalità successiva è la bandiera nera
function stopGo(c,why){
  if((c.sg|0)>=SG_MAX){ blackFlag(c,why); return; }
  c.sg=(c.sg|0)+1; c.penalty=(c.penalty|0)+1; if(c!==player&&(penMust(c)||Math.random()<0.5)) c.wantPit=true;   // il computer sceglie il primo o il secondo passaggio
  if(c===player){ showMsg('Bandiera bianca e nera: '+why+' · stop and go '+c.sg+'/'+SG_MAX+(c.penalty>1?' · 2 penalità insieme: '+PEN2_TIME+' secondi':''),2.8,true); sfxBeep(260,0.25); }
}
function blackFlag(c,why){
  c.dsq=true; c.out=true; c.outT=0; c.pit=null; c.penalty=0; c.flag=false; c.wantPit=false; c.hold=false;
  showMsg(c===player?'Bandiera nera: squalificato ('+why+')':c.name+': bandiera nera',2.8,true);
  if(c===player) sfxBeep(200,0.4);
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
// dietro la safety car: distanza tra i centri di due auto in fila (un’auto è lunga circa 40)
const SC_GAP=100, SC_GAP_MIN=84;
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
  const noNeut=MAP.noSC&&MAP.noRed;
  const z=noNeut?null:ZONES.find(z=>Math.hypot(c.x-z.x,c.y-z.y)<z.r);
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
  if(MAP.noSC&&MAP.noRed){ for(const c of cars) c.hold=false; return; }   // regola della pista: la gara non si neutralizza mai
  // ultimo giro dopo una safety car arrivata in fondo alla gara: non può rientrare in pista
  if(scFinal){ for(const c of cars) c.hold=false; return; }
  if(MAP.noSC){ redFlag(z); return; }   // regola della pista: niente safety car, ogni neutralizzazione è bandiera rossa
  const lead=ORDER.find(c=>!c.out&&!c.gone)||ORDER[0];
  if(!lead) return;
  // nel primo giro dopo una partenza dalla griglia, o nel giro in cui è appena rientrata, la safety car accompagna le auto al traguardo e rientra subito
  const short=lead.laps===gridLap||lead.laps===scEndLap;
  SC={s:carS(lead)+320, endLaps:lead.laps+(short?1:(laps||2)), short, aligned:false, t0:raceTime, head:null, headT:0, minEnd:0, rolled:false, crossed:false};   // di base 2 giri; la safety car fissa della pista usa "scLaps"
  showMsg('Safety car in pista · '+z.name+(short?' · rientra al traguardo':''),2.8,true);
}
function endSC(){
  const lead=ORDER.find(c=>!c.out&&!c.gone); scEndLap=lead?lead.laps:-1;
  for(const c of cars){ c.unlap=false; c.unlapP=null; }
  const ghost=SC.ghost, roll=SC.rollT!=null;
  SC=null; rainNeutral=false; for(const c of cars) if(c.hold){c.hold=false;c.gone=true;}
  if(scOver){ scFinal=true; showMsg((ghost?'Partenza lanciata':'Safety car rientra')+': ultimo giro, bandiera verde',2.6,true); return; }
  showMsg((ghost?'Partenza lanciata':'Safety car rientra')+': bandiera verde'+(roll&&!ghost?', partenza lanciata':''),2.2,true);
}
// auto in fila dietro la safety car: una volta allineate, le doppiate possono accelerare per sdoppiarsi
const scLive=c=>!c.out&&!c.gone&&!c.finished&&!c.pit&&!c.hold;
const progOf=c=>c.laps*N+c.progress;
// auto dietro la safety car, dalla più vicina: d = distanza dalla safety car
const scQueue=()=>cars.filter(scLive).map(c=>({c,d:((SC.s-carS(c))%L+L)%L})).sort((a,b)=>a.d-b.d);
function scLined(){   // tutte in fila, senza buchi
  const q=scQueue(); if(!q.length||q[0].d>400) return false;
  for(let i=1;i<q.length;i++) if(q[i].d-q[i-1].d>SC_GAP+90) return false;
  return true;
}
// il primo della fila non è il primo in classifica (es. il leader è andato ai box e davanti c’è un doppiato): dopo 3 secondi può sdoppiarsi
const SC_HEAD=3;
function scHead(){
  const h=scQueue().find(o=>!o.c.unlap), first=ORDER.find(scLive);
  if(!h||h.d>400||!first||h.c===first){ SC.head=null; return; }
  if(SC.head!==h.c){ SC.head=h.c; SC.headT=raceTime; return; }
  if(raceTime-SC.headT<SC_HEAD||!SC.crossed) return;
  h.c.unlap=true; SC.head=null;
  showMsg(h.c===player?'Sei in testa alla fila ma non sei primo: puoi sdoppiarti':h.c.name+' in testa alla fila ma non è prima: può sdoppiarsi',2.4,true);
}
// auto non allineate (adesso o mai state) quando la gara deve ripartire: una volta su tre un giro in più, estratto una sola volta.
// Si decide poco prima dell’ultima curva, così la modalità veloce non restituisce la guida per niente
function scExtra(lead){
  if(SC.rolled) return;
  const rl=scRestartLap(); let to;
  if(lead.laps>=rl) to=lead.laps+1;
  else if(lead.laps===rl-1&&raceTime-SC.t0>=SC_FREE&&lead.progress>N/2&&((S[F]-carS(lead))%L+L)%L<=handBackD()+400) to=rl+1;
  else return;
  SC.rolled=true;
  if((SC.aligned&&scLined())||Math.random()>=1/3) return;
  SC.minEnd=to; SC.short=false;
  // nel giro in più le doppiate possono sempre sdoppiarsi, anche se la fila non è mai stata allineata
  scRelease(lead,cars.filter(scLive)); const any=cars.some(c=>c.unlap);
  showMsg('La vettura non è ancora stata rimossa: un altro giro di safety car'+(player&&player.unlap?' · sei doppiato: puoi sdoppiarti':any?' · le doppiate possono sdoppiarsi':''),2.8,true);
}
// auto già in coda dietro la safety car, senza buchi: chi si sta sdoppiando non conta, chi è ancora lontano non blocca gli altri
function scTrain(){
  const q=scQueue().filter(o=>!o.c.unlap); if(!q.length||q[0].d>400) return [];
  let n=1; while(n<q.length&&q[n].d-q[n-1].d<=SC_GAP+90) n++;
  return q.slice(0,n).map(o=>o.c);
}
// via libera alle doppiate della lista: quelle dietro al primo e quelle finite tra lui e la safety car
// (mai prima che la safety car abbia superato il traguardo)
function scRelease(lead,list){
  if(!SC.crossed) return [];
  const lp=progOf(lead), sL=carS(lead), gSC=relS(SC.s-sL), out=[];
  for(const c of list){
    if(c===lead||c.unlap) continue;
    const g=relS(carS(c)-sL), between=g>0&&g<gSC&&progOf(c)<lp-N/2;
    if(progOf(c)<lp-N||between){ c.unlap=true; out.push(c); }
  }
  return out;
}
function scUnlap(lead){
  scHead();
  if(!SC.aligned&&scLined()) SC.aligned=true;
  // (non se la safety car rientra subito) ogni doppiata si sdoppia appena è in coda con il primo; dall’ultimo giro previsto tutte, anche quelle ancora lontane
  if(SC.rollT==null&&!SC.short&&!scFree()){
    const tr=scTrain(), all=lead.laps>=scEndAt()-1;
    const out=all?scRelease(lead,cars.filter(scLive)):tr.includes(lead)?scRelease(lead,tr):[];
    if(out.includes(player)) showMsg('Sei doppiato: puoi sdoppiarti',2.4,true);
    else if(out.length&&!SC.told) showMsg('Le doppiate possono sdoppiarsi',2.4,true);
    if(out.length) SC.told=true;
  }
  // sdoppiata: ha superato il primo e si è rimessa in fondo alla fila
  for(const c of cars){
    if(!c.unlap) continue;
    if(c.out||c.gone||c.finished){ c.unlap=false; c.unlapP=null; continue; }
    if(c.unlapP!=null){ if(progOf(c)<c.unlapP+N/2) continue; }   // partenza lanciata: si fa un giro intero e ci si riaccoda (un giro recuperato)
    else if(progOf(c)<progOf(lead)-N) continue;
    let ahead=null; for(let k=c.pos-2;k>=0;k--){ const o=ORDER[k]; if(scLive(o)&&!o.unlap){ ahead=o; break; } }
    const g=ahead?relS(carS(ahead)-carS(c)):0;
    if(!ahead||(g>0&&g<SC_GAP+60)){ c.unlap=false; c.unlapP=null; if(c===player) showMsg('Ti sei sdoppiato: resta in fila',1.8,true); }
  }
}
// modalità veloce (tasto K): il computer guida la tua auto dietro la safety car, fino all’ultima curva prima della ripartenza
let lastCurve={id:null,d:0};
function handBackD(){   // distanza dal traguardo a cui si riprende il controllo: un po’ prima dell’ultima curva
  if(lastCurve.id===MAP.id) return lastCurve.d;
  const isC=j=>VS[j]<0.85*VMAX;
  let d=0, j=(F-1+N)%N, k=0;
  for(;k<N&&!isC(j);k++){ d+=SEG[j]; j=(j-1+N)%N; }      // all’indietro dal traguardo fino all’uscita dell’ultima curva
  for(;k<N&&isC(j);k++){ d+=SEG[j]; j=(j-1+N)%N; }       // poi fino al suo ingresso
  lastCurve={id:MAP.id,d:k>=N?600:d+250};
  return lastCurve.d;
}
function autoSCDone(){   // la safety car rientra a questo traguardo e sei già alle porte dell’ultima curva
  const lead=ORDER.find(c=>!c.out&&!c.gone);
  if(!lead||lead.laps+1<scRestartLap()) return false;
  const dF=((S[F]-carS(player))%L+L)%L;
  return player.progress>0&&dF<=handBackD();   // progress>0: già passata la linea (in partenza dalla griglia si è dietro)
}
function toggleAutoSC(){
  if(autoSC){ autoSC=false; showMsg('Guida manuale',1.4,true); return; }
  if(!SC||state!=='race'||!player||player.out||player.finished||player.pit) return;
  if(autoSCDone()){ showMsg('Ripartenza vicina: guida tu',1.6,true); return; }
  autoSC=true; for(const k in input) input[k]=false;
  showMsg('Modalità veloce: guida il computer fino all’ultima curva',2,true);
}
function autoSCCheck(){
  if(!autoSC) return;
  if(!SC||!player||player.out||player.finished||state==='redflag'){ autoSC=false; if(!SC&&player&&!player.out&&!player.finished) showMsg('Bandiera verde: guida tu',2,true); return; }
  if(state==='race'&&autoSCDone()){ autoSC=false; for(const k in input) input[k]=false; showMsg('Ultima curva: tocca a te, si riparte!',2.2,true); }
}
// ================= eliminazione (Luna Park) =================
// ogni volta che il primo completa un giro, l’ultima auto in gara è eliminata; ci si ferma quando ne restano "knockout".
// Chi è eliminato è classificato (e prende i punti) nella posizione in cui si trovava; i ritirati finiscono dietro.
let elimLap=0, elimN=0;
const liveCars=()=>ORDER.filter(c=>!c.out&&!c.gone&&!c.finished);
const knockoutOn=()=>!!(MAP&&MAP.knockout)&&!SESSION;
function knockoutTick(){
  if(!knockoutOn()||state!=='race'||chequered||finishCount>0) return;
  const live=liveCars(), lead=live[0]; if(!lead||lead.laps<=elimLap) return;
  elimLap=lead.laps;
  if(live.length<=MAP.knockout) return;
  const c=live[live.length-1];
  c.elim=++elimN; c.elimPos=live.length; c.elimLap=c.laps+1;
  Object.assign(c,{out:true,outT:0,pit:null,air:0,sink:0,penalty:0,flag:false,wantPit:false,hold:false});
  puff(c.x,c.y,'#ffd23f',14,140,0.7,6);
  showMsg(c===player?'Eliminato: eri ultimo':c.name+' eliminata: era ultima',2.2,true);
  if(c===player) sfxBeep(220,0.35);
}
// ================= bandiera rossa: rientro ai box in corteo =================
// Il computer guida tutte le auto: davanti la safety car (solo disegnata, e mai nelle piste che non la prevedono), poi il primo,
// che è anche il primo a entrare ai box, e dietro le altre in ordine di classifica. Chi è fisicamente davanti a un’auto messa
// meglio si sposta di lato, si ferma e la lascia passare. Le posizioni restano quelle del momento della bandiera rossa.
// Ogni passaggio del primo al traguardo (corsia box compresa) manda avanti di un giro la gara, vedi redLap.
// rem: strada che manca all’ingresso dei box (negativa = già nella corsia) · off: distanza dal centro della pista
const ROLL_LEAD=360, ROLL_MAX=520, ROLL_PIT=230, ROLL_ACC=520;
function redRoll(then){
  const ord=standings().filter(c=>!c.out&&!c.gone), lead=ord[0];
  const gap=SC&&lead?clamp(relS(SC.s-carS(lead)),120,400):220;
  SC=null; autoSC=false; state='redflag'; for(const k in input) input[k]=false;
  RED={q:[],then:then||null,done:false,t:0,sc:null,rank:[],laps:0};
  // chi corre ancora, in ordine, con i giri interi di distacco dal primo (chi ha appena tagliato il traguardo non doppia nessuno)
  const run=ord.filter(c=>!c.finished&&!c.finPend);
  RED.rank=run.map(c=>({c,down:Math.floor((progOf(run[0])-progOf(c))/N)})); RED.laps=run.length?run[0].laps:0;
  const box=new Set();
  for(const c of ord){
    Object.assign(c,{air:0,sink:0,blink:0,steer:0,braking:false,prevRear:null,skid:false,tow:0});
    if(c.pit){   // è già ai box: aspetta davanti al garage, fuori dalla corsia
      const p=c.pit; c.pit=null; if(p.penalty&&!p.served&&!c.penalty) c.penalty=p.penalty;   // la penalità non scontata resta
      let k=c.team; while(box.has(k)) k=(k+1)%COLORS.length; box.add(k);
      const g=pointAt(garageS(k),PO-26); Object.assign(c,{x:g.x,y:g.y,a:Math.atan2(T[g.i].ty,T[g.i].tx),vx:0,vy:0}); continue;
    }
    const n=c.near||nearestTrack(c.x,c.y,c.lastIdx), s=S[n.i]+n.t*SEG[n.i], p=T[n.i];
    RED.q.push({c,rem:((PIT.sA-s)%L+L)%L,off:(c.x-p.x)*p.nx+(c.y-p.y)*p.ny,v:Math.hypot(c.vx,c.vy)});
  }
  // troppo vicina all’ingresso per fermarsi, ma deve far passare qualcuno: tira dritto e rientra al giro dopo
  RED.q.forEach((o,k)=>{ if(o.rem<60+o.v*o.v/(3.2*ROLL_ACC)&&RED.q.some((b,j)=>j<k&&b.rem>o.rem)) o.rem+=L; });
  RED.gap=Math.min(70,1050/Math.max(1,RED.q.length-1));   // distanza tra le auto ferme nella corsia
  if(!MAP.noSC&&RED.q.length) RED.sc=RED.q[0].rem-gap;
}
// il tratto nascosto del teleporter si salta
function rollSkip(rem){ const i=pointAt(PIT.sA-rem,0).i; if(!HID[i]) return rem; let r=rem; for(let k=i;HID[k%N];k++) r-=SEG[k%N]; return r; }
// un passaggio al traguardo durante il corteo: la gara avanza di un giro per tutti, i distacchi in giri non cambiano.
// La gara non finisce in corteo: resta sempre almeno un giro da correre
function redLap(){
  if(!RED.rank.length||(!TIMED&&RED.laps>=LAPS-1)) return;
  RED.laps++; redLaps++; elimLap=Math.max(elimLap,RED.laps);   // eliminazione: i giri in corteo non eliminano nessuno
  RED.rank.forEach(({c,down},k)=>{ c.laps=Math.max(0,RED.laps-down); c.progress=-1-k; });
  showMsg('Bandiera rossa · giro '+(RED.laps+1)+(TIMED?'':'/'+LAPS),1.8,true);
}
function rollTick(dt){
  RED.t+=dt; let moving=false;
  RED.q.forEach((o,k)=>{
    const c=o.c, rem0=o.rem, pre=RED.q[k-1], stop=-(PIT.sC-30-PIT.sA-k*RED.gap), left=o.rem-stop;   // il primo si ferma in fondo alla corsia
    const aside=o.rem>0&&RED.q.some((b,j)=>j<k&&b.rem>o.rem);
    let v=k?ROLL_MAX:ROLL_LEAD;
    if(aside) v=0;
    else if(pre){ const g=o.rem-pre.rem, want=o.rem>0?SC_GAP:RED.gap; v=Math.min(v,Math.max(0,pre.v+(g-want)*1.4)); }
    const s=PIT.sA-o.rem;
    if(o.rem<0) v=Math.min(v,ROLL_PIT); else v=Math.min(v,Math.sqrt(ROLL_PIT*ROLL_PIT+2*ROLL_ACC*o.rem),0.85*VS[pointAt(s,0).i]);
    v=Math.min(v,Math.sqrt(2*400*Math.max(0,left)));
    o.v+=clamp(v-o.v,-ROLL_ACC*1.6*dt,ROLL_ACC*dt); const there=left<2&&o.v<60; if(there) o.v=0; else moving=true;
    o.rem=there?stop:Math.max(stop,rollSkip(o.rem-o.v*dt));   // arrivata: posto esatto, così gli scarti non si sommano
    if(!k&&Math.floor((PIT.sA-S[F]-o.rem)/L)>Math.floor((PIT.sA-S[F]-rem0)/L)) redLap();
    const s2=PIT.sA-o.rem, i=pointAt(s2,0).i, to=aside?WD[i]-28:o.rem<300?pitOff(s2):0;
    o.off+=clamp(to-o.off,-240*dt,240*dt);
    const p=pointAt(s2,o.off), dx=p.x-c.x, dy=p.y-c.y, d=Math.hypot(dx,dy);
    const ta=Math.atan2(T[p.i].ty,T[p.i].tx);
    c.a+=wrapA((d>0.8&&d<40&&o.v>30?Math.atan2(dy,dx):ta)-c.a)*Math.min(1,dt*9);
    c.x=p.x; c.y=p.y; c.vx=Math.cos(ta)*o.v; c.vy=Math.sin(ta)*o.v; c.braking=v<o.v-20;
  });
  if(RED.sc!=null&&RED.q.length){   // la safety car accompagna il primo, tira dritto e si ferma dopo l’uscita dei box
    const end=-(PIT.sD-PIT.sA+250), lead=RED.q[0], r=RED.sc;
    RED.sc=Math.max(end,rollSkip(lead.rem>0?Math.min(r,Math.max(r-ROLL_MAX*dt,Math.min(r-lead.v*dt,lead.rem-200))):r-Math.min(ROLL_LEAD,40+1.2*(r-end))*dt));
  }
  if(moving&&RED.t<240) return;
  RED.done=true;
  if(RED.then){ RED.then(); return; }
  showMsg(floodRestart?'Tutti ai box · si riparte dalla griglia':'Tutti ai box · scegli le gomme',2.5,true);
}
// punto della pista in cui disegnare la safety car: quella in gara o quella del corteo (null = non c’è)
function scDrawS(){
  if(SC) return SC.ghost?null:SC.s;
  if(!RED||RED.sc==null||state==='intro') return null;
  const s=PIT.sA-RED.sc; return HID[pointAt(s,0).i]?null:s;
}
function redFlag(z){
  if(state==='pause'){setTimeout(()=>redFlag(z),500);return;}
  if(state!=='race'||chequered) return;
  if(MAP.noRed){ deploySC(z); return; }   // regola della pista: mai bandiera rossa, al suo posto la safety car
  redRoll(); for(const c of cars){ c.unlap=false; c.unlapP=null; } redT=8; redReason='';   // il tempo per scegliere le gomme al pannello dei box
  if(player) player.rfChoice=player.tyre;
  showMsg('Bandiera rossa · '+z.name+' · tutti ai box dietro al primo',3.5,true);
}
// bandiera rossa che chiude subito la gara: conta la posizione in pista in quel momento.
// Chi ha penalità da scontare non può più farlo: i 10 (o 25) secondi diventano strada persa, in base al suo giro migliore
function redFlagEnd(){
  redEnd=true; chequered=true; rainNeutral=true;   // rainNeutral: chi rallenta con le gomme da asciutto non si ritira
  const secs=c=>{ const n=c.penalty||(c.pit&&!c.pit.served?c.pit.penalty:0)||0; return n>1?PEN2_TIME:n?PIT_TIME:0; };
  const val=c=>progOf(c)-secs(c)*N/(isFinite(c.best)?c.best:45);
  const live=cars.filter(c=>!c.out&&!c.gone&&!c.finished).map(c=>({c,v:val(c)})).sort((a,b)=>b.v-a.v);
  for(const {c} of live){ c.penalty=0; c.unlap=false; c.redEnd=true; finishCar(c); }
  redRoll(()=>{ state='race'; });   // il corteo verso i box, poi la classifica
  showMsg('Bandiera rossa: doppia pioggia all’ultimo giro · la gara finisce qui',3.5,true);
}
// le due piogge insieme: pista allagata, bandiera rossa.
// La pioggia normale si esaurisce, resta quella fissa della pista; si riparte dalla griglia con gomme da pioggia.
function flood(){
  floodDone=true; floodRestart=true; raining=true; rainPlan=null;
  for(const p of trackRain) if(leadProg>=p.start&&leadProg<p.end) p.start=-1e9;   // la pioggia della pista continua anche dopo la ripartenza
  for(const f of forecasts) if(f.rainAt<=leadProg+N) f.done=true;
  redRoll(); redT=5; redReason='pista allagata';
  showMsg('Pista allagata · bandiera rossa',3.5,true);
}
// partenza lanciata: un giro dietro la safety car (invisibile nelle piste che non la prevedono), bandiera verde al traguardo.
// Le doppiate possono sdoppiarsi subito, a velocità libera, finché non si riaccodano
const ROLL_P=0.2;
function rollStart(order,uneven,pen){
  const lap=Math.max(...order.map(c=>c.laps));   // giro del primo in classifica
  state='race'; goT=raceTime; scAhead=null; scPassed.clear();
  let s=S[F]-45;   // fila indiana dietro il traguardo, già in movimento
  for(const c of order){
    while(HID[pointAt(s,0).i]) s-=20;   // il tratto del teleporter non c’è
    // le doppiate partono già di lato, per passare
    const off=c.laps<lap?HALF*0.5:0, p=pointAt(s,off), t=T[p.i]; let d=p.i-F; if(d>N/2) d-=N; if(d<-N/2) d+=N;
    Object.assign(c,{x:p.x,y:p.y,a:Math.atan2(t.ty,t.tx),vx:t.tx*220,vy:t.ty*220,lastIdx:p.i,progress:d,lane:off,laneBase:off||c.laneBase});
    c.near=nearestTrack(c.x,c.y,p.i); s-=SC_GAP-10;
  }
  // rolled: niente giro extra per la vettura da rimuovere · t0: nessun sorpasso libero nei primi secondi
  SC={s:carS(order[0])+200, endLaps:lap+1, short:false, aligned:true, t0:raceTime-SC_FREE, head:null, headT:0, minEnd:0, rolled:true, crossed:true, rollT:raceTime+2, ghost:!!MAP.noSC};
  for(const c of order){ c.slowAt=null; c.unlap=c.laps<lap; c.unlapP=c.unlap?progOf(c):null; }
  showMsg('Partenza lanciata: un giro '+(SC.ghost?'di lancio, niente sorpassi':'dietro la safety car')+(player&&player.unlap?' · sei doppiato: puoi sdoppiarti':uneven?' · le doppiate possono sdoppiarsi':'')
    +(pen.includes(player)?' · penalità non scontata: parti in fondo':''),3.2,true);
}
function restartFromGrid(){
  RED=null;
  for(const c of cars) if(c.out){c.hold=false;c.gone=true;}
  // stop and go non scontato: si parte in fondo (più auto: in ordine di classifica) e la penalità vale come scontata
  for(const c of cars) if(c.finPend&&!c.out&&!c.gone){ c.penalty=0; finishCar(c); }   // aveva già tagliato il traguardo
  const live=standings().filter(c=>!c.out&&!c.gone&&!c.finished), pen=SESSION?[]:live.filter(c=>c.penalty>0);
  const order=live.filter(c=>!pen.includes(c)).concat(pen);
  for(const c of pen){ c.penalty=0; c.penPass=0; c.penSeen=false; }
  // auto a giri diversi: partenza lanciata dopo un giro dietro la safety car. A pieni giri tutte: una volta su cinque
  const uneven=order.some(c=>c.laps!==order[0].laps), roll=!SESSION&&order.length>1&&(uneven||Math.random()<ROLL_P);
  gridLap=Math.max(0,...order.map(c=>c.laps));   // si riparte dalla griglia: il giro che comincia conta come primo giro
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
  if(roll) rollStart(order,uneven,pen); else {
    state='countdown'; countdown=3;
    if(pen.includes(player)) showMsg('Penalità non scontata: riparti in fondo',2,true);
  }
  if(player&&!player.out) {cam.x=player.x; cam.y=player.y;}
}
// sotto safety car: un’auto sotto i 30 km/h può essere superata da chiunque
const SC_SLOW=30/KMH;
const scSlow=(c,w=1)=>c.slowAt!=null&&raceTime-c.slowAt<w;   // w: da quanti secondi al massimo era sotto i 30 km/h
// sotto safety car si può superare un’auto lenta; le doppiate che si sdoppiano passano tutti
// nei primi 3 secondi dopo l’ingresso della safety car si rallenta, ma il sorpasso è ancora consentito
const SC_FREE=3;
const scFree=()=>!!SC&&raceTime-SC.t0<SC_FREE;
const scPassOk=(a,b,w)=>scFree()||scSlow(b,w)||!!a.unlap||!!b.unlap;
// giro del primo al cui traguardo rientra la safety car (con le gomme da asciutto nella doppia pioggia resta fuori 2 giri in più)
function scEndAt(){
  const dry=SC.rain&&heavyRain&&cars.some(c=>!c.out&&!c.gone&&!c.finished&&c.tyre!=='wet');
  return SC.endLaps+(dry?2:0);
}
// la safety car aspetta che le doppiate abbiano finito di sdoppiarsi (non quando rientra subito), al massimo un giro in più
const scWaitUnlap=()=>!SC.short&&cars.some(c=>c.unlap&&!c.out&&!c.gone&&!c.finished);
const scRestartLap=()=>Math.max(SC.minEnd,scEndAt()+(scWaitUnlap()?1:0));   // minEnd: giro in più perché la vettura non è stata rimossa
function scCap(c){
  if(!SC||c.finished||c.pit||c.out) return Infinity;
  if(c.unlap) return Infinity;   // doppiata che si sdoppia: velocità libera
  const sC=carS(c); let cap=430;
  const gSC=relS(SC.s-sC); if(gSC>0&&gSC<170) cap=Math.min(cap,SC_SPEED);
  // l’auto davanti in pista con cui tenere la fila (anche se doppiata): si saltano quelle lente, che si possono superare
  // (in guida automatica la tua auto resta comunque in fila), e quelle che si sdoppiano
  let ahead=null, gMin=SC_GAP+60;
  for(const o of cars){
    if(o===c||o.out||o.gone||o.pit||o.finished||o.unlap) continue;
    if(scSlow(o)&&!(c===player&&autoSC)) continue;
    const g=relS(carS(o)-sC); if(g>0&&g<gMin){ gMin=g; ahead=o; }
  }
  if(ahead){
    const g=relS(carS(ahead)-sC);
    // almeno una vettura di spazio: si rallenta sotto SC_GAP_MIN, si tiene il passo fino a SC_GAP, oltre si recupera piano
    if(g>0&&g<SC_GAP+60){ const va=Math.hypot(ahead.vx,ahead.vy);
      cap=Math.min(cap,g<SC_GAP_MIN?va*0.75:g<SC_GAP?va*0.97:va+(g-SC_GAP)*0.6); }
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
  // dopo il traguardo (o in attesa dello stop and go) i giri non contano più: il giro di rientro non cambia l’ordine d’arrivo
  if(drive&&c.progress>=N&&(c.finPend||(c.finished&&!SESSION))){ c.progress-=N; return; }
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
    let fin=false, ext=false;
    if(!c.finished){
      if(SESSION) fin=SESSION.kind==='quali'&&raceTime>=SESSION.dur;   // qualifiche: dopo la bandiera si chiude il giro
      else if(!TIMED){
        fin=c.laps>=LAPS;
        // la gara non finisce dietro la safety car: un giro in più finché non rientra, poi un ultimo giro senza safety car
        if(fin&&SC&&finishCount===0){ fin=false; ext=true; LAPS=c.laps+1; scOver=true; }
      }
      else if(chequered) fin=true;
      else if(raceTime>=RACE_SECS&&standings()[0]===c){
        if(SC){ ext=true; scOver=true; }   // tempo scaduto sotto safety car: si continua finché non rientra
        else {
          chequered=true; fin=true;
          if(player&&c!==player&&!player.finished&&!player.out) showMsg('Bandiera a scacchi!',2.2,true);
        }
      }
    }
    if(ext&&(c!==player||!player.finished)) showMsg((SC.ghost?'Giro di lancio':'Safety car in pista')+': si corre un giro in più',2.4,true);
    if(c.emap>0) c.emap--;                                     // la mappa aggressiva dura 3 giri
    if(!fin&&!c.finished) engineRoll(c,c.emap>0?4:1);          // con la mappa il rischio si calcola 4 volte
    if(fin&&owesStop(c)){
      // stop and go da scontare: la gara di quest’auto finisce quando viene liberata dalla sosta di penalità
      c.finPend=true; if(c!==player) c.wantPit=true;
      if(c===player) showMsg('Traguardo con lo stop and go da scontare: la tua gara finisce quando riparti dai box',3,true);
    } else if(fin) finishCar(c);
    else if(c===player&&!c.finished&&!ext){
      showMsg(SESSION?(!valid?'Giro non valido: passaggio ai box':flying?'Tempo '+fmt(lt)+(lt===c.fbest?' · migliore':''):'Giro di lancio concluso')+recTxt
        :(TIMED?'Giro '+(c.laps+1):c.laps===LAPS-1&&!(SC&&scOver)?'Ultimo giro!':'Giro '+(c.laps+1)+'/'+LAPS)+'  gomme +'+tw+'%'+recTxt,1.8,true);
    }
  }
}
const owesStop=c=>c.penalty>0||!!(c.pit&&c.pit.penalty&&!c.pit.served);
function finishCar(c){
  c.finished=true; c.finPend=false; c.finishTime=raceTime; c.finishPos=++finishCount; c.flag=false; c.wantPit=false;
  if(c===player&&SESSION) showMsg('Sessione conclusa · '+fmt(c.fbest),2.2,true);
  else if(c===player){
    showMsg(c.finishPos===1?'Vittoria!':c.finishPos+'° posto',2.5);
    if(!TIMED&&!redEnd&&!redLaps){const r=SAVE.records[recKey()]||(SAVE.records[recKey()]={}); if(!(r.race<=c.finishTime)){r.race=+c.finishTime.toFixed(3); store();}}
  }
}
function lastLap(c){
  if(SESSION) return false;
  if(!TIMED) return c.laps>=LAPS-1;
  return chequered||raceTime>RACE_SECS-(isFinite(c.best)?c.best:50);
}
const lapLabel=c=>TIMED||SESSION?String(c.laps+1):Math.min(c.laps+1,LAPS)+'';

