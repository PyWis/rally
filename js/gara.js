// Rally 1977 · stato della gara, piloti, meteo, partenza e comandi
// I file del gioco condividono le variabili globali: vanno caricati nell’ordine di js/avvio.js
"use strict";
// ================= stato della gara =================
let cars=[], player=null;
let state='intro', countdown=0, raceTime=0, LAPS=3, MODE_KEY='3', sel=3, tyreSel='hard', colorSel=0, finishCount=0;
let diffSel=diffKey(SAVE.diff), trackSel=clamp(SAVE.track|0,0,MAPS.length-1), CH=null, raceRound=0;
let LIC=null;   // gara licenza in corso: {map, diff, done} (vedi js/menu.js)
let GP=null, SESSION=null;   // Gran Premio: weekend in corso e sessione a tempo (prove libere o qualifiche)
let scAhead=null;            // auto davanti a te mentre c’è la safety car (per scoprire i sorpassi)
const scPassed=new Map();    // auto che ti hanno passato con la safety car: hai 3 secondi per riprenderti la posizione
const SC_GRACE=3;
let TIMED=false, chequered=false, timeUpShown=false;
const RACE_SECS=24*60, BOOST_MAX=14;   // boost dell’ultimo classificato, qualunque sia il numero di auto
let endT=0, endShown=false, finLive=false, boardT=0, lastBeep=0;
let rainPlan=null, raining=false, rainLevel=0, forecasts=[], leadProg=0;
let heavyRain=false, heavyLevel=0;   // doppia pioggia: due piogge attive insieme
let redEnd=false;        // gara chiusa in anticipo dalla bandiera rossa (Costa: doppia pioggia all’ultimo giro)
let rainStart=false;     // si parte già sotto la doppia pioggia: la safety car entra al via
let rainNeutral=false;   // safety car per la doppia pioggia: con gomme da asciutto si guida lo stesso fino al cambio gomme
let goT=0, contacts=[], pairT=new Map(), pileT=0, pileBlock=0;   // ammucchiate: contatti tra auto registrati dopo il via
let trackRain=[], floodDone=false, floodRestart=false, redReason='';
let NEUTRAL=null;   // pista con "neutral":"always": safety car o bandiera rossa sicura, a un giro estratto
let ghostRec=[], ghostAcc=0, raceNewRecord=false;
const GHOST_DT=0.05;
const particles=[];
const cam={x:0,y:0,zoom:1,shake:0};
let msgT=0;
let SC=null, redT=0, ORDER=[];
let redLaps=0;   // giri passati in corteo (il cronometro è fermo: niente record di gara)
let RED=null;   // bandiera rossa: corteo delle auto verso i box, vedi redRoll in js/regole.js
let scOver=false, scFinal=false;   // safety car alla fine della gara: giri in più, poi un ultimo giro senza safety car
let gridLap=0, scEndLap=-1;   // giro del primo dopo l’ultima partenza dalla griglia e giro in cui è rientrata l’ultima safety car
let autoSC=false;   // tasto K: modalità veloce, il computer guida la tua auto dietro la safety car
const POINTS={storico:[10,6,4,3,2,1], moderno:[25,18,15,12,10,8,6,4,2,1]};
const AI_KEYS=['corner','vtop','softPref','dryEager','pitThr','style','defend','dec'];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const recKey=()=>MAP.id+':'+MODE_KEY;
const modeName=m=>({time:'24 minuti',gp:'Gran Premio',endu:'Endurance','3':'Sprint 3 giri','9':'Gara 9 giri'})[String(m)]||m+' giri';

function makeCar(id,team,name){
  return {id,team,name,key:name,col:COLORS[team],spr:SPRITES[team],x:0,y:0,a:0,vx:0,vy:0,steer:0,lastIdx:0,progress:0,laps:0,
    finished:false,finishTime:0,out:false,gone:false,outT:0,dmg:0,hitCd:0,sink:0,blink:0,surf:0,prevRear:null,
    near:null,off:0,lane:0,laneBase:0,laneTarget:0,laneHold:0,corner:1,vtop:VMAX,stuckT:0,reverseT:0,stuckCount:0,
    pull:Math.random()<0.5?-1:1,wrongT:0,lapStart:0,best:Infinity,lapTimes:[],
    wear:0,flag:false,pit:null,wantPit:false,stops:0,boost:0,pos:0,
    tyre:'hard',softPref:Math.random(),dryEager:Math.random()<0.6,cross:[0],
    pitThr:30+Math.random()*50,softLeft:2,
    style:'normale',defend:false,dive:0,tow:0,skid:false,standing:true,fbest:Infinity,slot:0,lapBad:false,
    st:null,stintUsed:false,raceUsed:{},stintT:2+Math.random()*3,emap:0,mapUsed:false,rfChoice:null};
}
// piloti: chi corre e con che carattere (nel campionato restano gli stessi per tutte le gare)
function buildRoster(per,team,diff=diffSel){
  const D=DIFFS[diffKey(diff)];
  const r=[{key:'tu',team,name:COLORS[team].name+(per>1?'1':''),player:true}];
  for(let t=0;t<COLORS.length;t++) for(let k=0;k<per;k++){ if(t===team&&k===0) continue;
    const name=COLORS[t].name+(per>1?String(k+1):''); r.push({key:name,team:t,name}); }
  const ais=shuffle(r.slice(1));
  ais.forEach((c,k)=>{const f=k/(ais.length-1), q=Math.random();
    Object.assign(c,{corner:D.corner(f), vtop:VMAX*D.vtop(f), dec:D.dec, softPref:Math.random(), dryEager:Math.random()<0.6,
      pitThr:30+Math.random()*50, style:q<0.35?'aggressivo':q<0.7?'paziente':'normale', defend:Math.random()<0.5});});
  return r;
}
function placeGrid(c,slot){
  const row=slot>>1,col=slot&1,off=col?38:-38;
  const p=pointAt(S[F]-(45+row*52+col*30),off);
  c.x=p.x;c.y=p.y;c.a=Math.atan2(T[p.i].ty,T[p.i].tx);c.lastIdx=p.i;
  let d=p.i-F; if(d>N/2)d-=N; if(d<-N/2)d+=N; c.progress=d;
  c.lane=off; c.laneBase=(Math.random()*2-1)*30; c.laneTarget=c.laneBase;
  c.near=nearestTrack(c.x,c.y);
}
function pickWeighted(items){let r=Math.random()*items.reduce((s,i)=>s+i[1],0);for(const [v,wt] of items){if((r-=wt)<=0)return v;}return items[items.length-1][0];}
function planRain(){
  if(MAP.rain&&(MAP.rain.none||MAP.rain.normal===false||MAP.rain.hourly)) return null;   // regola della pista
  if(!TIMED&&(LAPS<6||Math.random()>=0.5)) return null;     // 24 minuti: pioggia sicura
  const nl=TIMED?28:LAPS;
  const startLap=pickWeighted(Array.from({length:nl},(_,i)=>[i+1,i===0?2:1]));  // il primo giro vale doppio
  const dur=MAP.rain&&MAP.rain.dur?MAP.rain.dur:pickWeighted([[2,35],[3,35],[4,20],[5,10]]);   // "dur": la pioggia dura sempre tanti giri
  const start=(startLap-1)*N+(0.15+Math.random()*0.6)*N;
  return {start,end:start+dur*N,startLap,dur};
}
// regole della pista (campo "rain" nel blocco delle piste):
//   fixedLaps: pioggia di N giri in ogni gara · chance/times/laps: "times" estrazioni, ognuna con probabilità "chance", di una pioggia di "laps" giri
//   countMin/countMax + lapsMin/lapsMax: da countMin a countMax piogge, ognuna da lapsMin a lapsMax giri
//   normal:false: niente pioggia normale · none:true: mai pioggia · due piogge attive insieme = doppia pioggia
//   perLap:{p2,p3,double,doubleLaps}: a ogni giro senza pioggia probabilità p2 di una pioggia di 2 giri e p3 di 3 giri;
//     a ogni giro che comincia già sotto la pioggia probabilità "double" di una seconda pioggia di doubleLaps giri (doppia pioggia)
//   hourly:[{name, …regola},…]: ogni ora di orologio vale una delle regole della lista (vedi hourWeather in js/base.js)
//   burst:{chance,laps,start}: con probabilità "chance" doppia pioggia improvvisa (mai annunciata) di "laps" giri, dalla partenza con probabilità "start"
//   scOnDouble:true: il primo giro di ogni doppia pioggia è sempre sotto safety car; se comincia all’ultimo giro, bandiera rossa e gara finita
function planTrackRain(quali){
  const r=hourWeather(MAP)||MAP.rain, out=[]; if(!r||r.none) return out;
  const nl=TIMED?28:LAPS;
  const add=laps=>{const lap=1+Math.floor(Math.random()*nl), start=(lap-1)*N+(0.15+Math.random()*0.6)*N; out.push({start,end:start+laps*N,laps});};
  if(r.fixedLaps) add(r.fixedLaps);
  if(r.perLap){   // estrazione giro per giro (Foresta)
    const q=r.perLap; let main=null;   // pioggia principale in corso
    for(let lap=1;lap<=nl;lap++){
      const at=(lap-1)*N, x=Math.random();
      if(main&&main.end>at){   // il giro comincia sotto la pioggia: forse arriva la seconda
        if(Math.random()<q.double){ const s=at+(0.05+Math.random()*Math.max(0,Math.min(0.9,(main.end-at)/N-0.1)))*N;
          out.push({start:s,end:s+(q.doubleLaps||1)*N,laps:q.doubleLaps||1}); }
      } else if(x<q.p2+q.p3){
        const laps=x<q.p2?2:3, s=at+(0.15+Math.random()*0.6)*N;
        main={start:s,end:s+laps*N,laps}; out.push(main);
      }
    }
  }
  if(r.burst&&Math.random()<r.burst.chance){   // due piogge identiche; in qualifica mai dal primo istante
    const start=!quali&&Math.random()<r.burst.start?0:(Math.floor(Math.random()*nl)+0.15+Math.random()*0.6)*N;
    for(let k=0;k<2;k++) out.push({start,end:start+r.burst.laps*N,laps:r.burst.laps,sudden:true});
  }
  // fixed: [[da,a],...] pioggia sicura in quei giri; due periodi sovrapposti = doppia pioggia
  if(r.fixed) for(const [a,b] of r.fixed) out.push({start:(a-1)*N,end:b*N,laps:b-a+1,fixed:true});
  if(r.laps||(r.chance!=null&&r.lapsMin)) for(let k=0;k<(r.times||1);k++) if(Math.random()<(r.chance??1))
    add(r.laps||r.lapsMin+Math.floor(Math.random()*(r.lapsMax-r.lapsMin+1)));
  if(r.countMax!=null){   // countMin…countMax piogge, ognuna lunga lapsMin…lapsMax giri
    const n=(r.countMin||0)+Math.floor(Math.random()*(r.countMax-(r.countMin||0)+1));
    for(let k=0;k<n;k++) add(r.lapsMin+Math.floor(Math.random()*(r.lapsMax-r.lapsMin+1)));
  }
  return out;
}
// previsioni: annunciano ogni pioggia vera 3 volte su 4; in una gara su 10 danno un falso allarme
function planForecasts(){
  const list=[], periods=[rainPlan,...trackRain].filter(Boolean);
  for(const p of periods) if(!p.sudden&&Math.random()<0.75) list.push({rainAt:p.start,real:true,fixed:!!p.fixed});
  if(!(MAP.rain&&MAP.rain.none)&&Math.random()<0.10){
    // momento del falso allarme, lontano dalle piogge vere (se ci sono)
    const nl=TIMED?28:LAPS;
    for(let k=0;k<40;k++){
      const at=Math.floor(Math.random()*nl)*N+(0.15+Math.random()*0.6)*N;
      if(periods.every(p=>at<p.start-2.5*N||at>p.end+N)){list.push({rainAt:at,real:false});break;}
    }
  }
  return list;
}
function startRace(){
  if(GP){ startWeekend(); return; }
  if(LIC){ beginRace({map:LIC.map, laps:9, modeKey:'9', roster:buildRoster(1,colorSel,LIC.diff)}); return; }
  const mode=CH?CH.fmt:sel;
  beginRace({map:CH?chMap(CH):MAPS[trackSel], laps:mode, modeKey:String(mode), roster:CH?CH.roster:buildRoster(mode==='time'?2:1,colorSel)});
}
const rainNow=()=>{const inP=p=>!!p&&leadProg>=p.start&&leadProg<p.end; return inP(rainPlan)||trackRain.some(inP);};
// o: map, laps, modeKey, roster, [active] chi corre, [grid] ordine di partenza, [softs] set di morbide, [tyre] scelta gomme, [session], [weather]
function beginRace(o){
  const map=o.map;
  if(!MAP||MAP.id!==map.id) loadTrack(map); else resetWorld();
  SESSION=o.session||null;
  TIMED=o.laps==='time'; LAPS=(TIMED||SESSION)?9999:o.laps; MODE_KEY=o.modeKey; raceRound=CH?CH.round:0;
  chequered=false; timeUpShown=false; SC=null; ORDER=[]; scPassed.clear(); scOver=false; scFinal=false; gridLap=0; scEndLap=-1; autoSC=false;
  windInit(); elimLap=0; elimN=0;
  RED=null; redLaps=0; redEnd=false; rainNeutral=false; goT=0; contacts=[]; pairT.clear(); pileT=0; pileBlock=0;
  const roster=o.roster.filter(r=>!o.active||o.active.includes(r.key));
  cars=roster.map((r,id)=>{const c=makeCar(id,r.team,r.name); c.key=r.key; if(!r.player) for(const k of AI_KEYS) c[k]=r[k]; return c;});
  player=cars.find(c=>c.key==='tu')||null;
  const order=o.grid?o.grid.map(k=>cars.find(c=>c.key===k)).filter(Boolean):shuffle(cars.slice());   // senza ordine: griglia casuale
  for(const c of cars) if(!order.includes(c)) order.push(c);
  order.forEach((c,slot)=>{placeGrid(c,slot); c.slot=slot;});
  // Q2 e Q3: ogni auto riparte, ferma, dal punto in cui si trovava alla fine della Q precedente
  if(o.place) for(const c of cars){
    const p=o.place[c.key]; if(!p) continue;
    c.x=p.x; c.y=p.y; c.a=p.a;
    const n=nearestTrack(c.x,c.y,p.i); c.near=n; c.lastIdx=n.i; c.progress=(n.i-F+N)%N;
    const t=T[n.i], lim=WD[n.i]-22; c.lane=clamp((c.x-t.x)*t.nx+(c.y-t.y)*t.ny,-lim,lim); c.laneTarget=c.laneBase;
  }
  raceTime=0; finishCount=0; endT=0; endShown=false; finLive=false; particles.length=0; lastBeep=0;
  if(o.weather){ rainPlan=o.weather.rainPlan; trackRain=o.weather.trackRain; forecasts=o.weather.forecasts; floodDone=o.weather.flood; }
  else if(SESSION){ rainPlan=null; trackRain=[]; forecasts=[]; floodDone=false; }
  else { rainPlan=planRain(); trackRain=planTrackRain(); floodDone=false; forecasts=planForecasts(); }
  floodRestart=false; redReason='';
  NEUTRAL=null;
  if(!SESSION&&MAP.neutral==='always'){
    const nl=TIMED?20:LAPS, lap=2+Math.floor(Math.random()*Math.max(1,nl-2));
    NEUTRAL={at:(lap-1)*N+(0.2+0.5*Math.random())*N,done:false};
  } else if(!SESSION&&MAP.neutral&&MAP.neutral.lap){   // giro fisso: la safety car entra appena il primo inizia quel giro
    NEUTRAL={at:(MAP.neutral.lap-1)*N+0.05*N,done:false,sc:true};
  }
  leadProg=SESSION&&SESSION.kind==='quali'?SESSION.clock0/60*N:0;
  if(o.extraRain) trackRain=trackRain.concat(o.extraRain);   // es. sprint bagnata dopo le qualifiche
  raining=rainNow(); rainLevel=raining?1:0;
  {const inP=p=>!!p&&leadProg>=p.start&&leadProg<p.end; heavyRain=((inP(rainPlan)?1:0)+trackRain.filter(inP).length)>=2; heavyLevel=heavyRain?1:0;}
  rainStart=heavyRain&&!SESSION&&!!(MAP.rain&&MAP.rain.scOnDouble); if(rainStart) rainNeutral=true;
  for(const c of cars){
    if(o.softs) c.softLeft=o.softs[c.key]??2;
    if(MAP.softOnly) c.softLeft=99;                              // Salina: morbide senza limite
    let t=fixTyre(o.tyre?o.tyre(c):(c===player?tyreSel:(Math.random()<0.5?'soft':'hard')));
    if(t==='soft'&&c.softLeft<=0&&!o.keepTyres) t='hard';
    c.tyre=t; if(t==='soft'&&!o.keepTyres&&!MAP.softOnly) c.softLeft--;   // la partenza usa un set (non se si tengono le gomme montate)
  }
  ghostRec=[]; ghostAcc=0; raceNewRecord=false;
  state='countdown'; countdown=3;
  const fc=player||cars[0]; cam.x=fc.x; cam.y=fc.y;
  document.getElementById('intro').hidden=true; document.getElementById('finish').hidden=true; document.getElementById('pause').hidden=true;
  for(const k in input) input[k]=false;
  document.querySelectorAll('#touch button').forEach(b=>b.classList.remove('on'));
}
function showMenu(){
  LIC=null; CH=null; GP=null; SESSION=null; RED=null; $('hof').hidden=true;
  state='intro'; document.getElementById('finish').hidden=true; document.getElementById('intro').hidden=false;
  if(MAPS[trackSel].id!==MAP.id) loadTrack(MAPS[trackSel]);
  updateMenu();
  document.getElementById('startBtn').focus();
}

// ================= input =================
const input={up:false,down:false,left:false,right:false,hb:false};
const KEYMAP={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'hb'};
addEventListener('keydown',e=>{
  if(e.target&&e.target.tagName==='INPUT'){ if(e.code==='Enter') $('hofSave').click(); return; }   // si sta scrivendo il nome
  if(!$('hof').hidden&&e.code==='KeyQ'&&SYDNEY){ e.preventDefault(); startSydney(true); return; }        // debug: Q nella hall of fame avvia Sydney
  audioInit();
  if(e.code==='KeyM'&&!e.repeat){toggleAudio();return;}
  if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat){ if(state==='pause') resumeGame(); else pauseGame(); if(state==='pause'||e.code==='KeyP') e.preventDefault(); return; }
  if(state==='pause') return;   // in pausa Invio e Spazio attivano il pulsante col focus
  if(state==='intro'&&(e.code==='Enter'||e.code==='Space')&&!e.repeat){
    if(document.activeElement&&document.activeElement.tagName==='BUTTON') return;  // Invio e Spazio attivano il pulsante col focus
    e.preventDefault();menuStart();return;}
  if(KEYMAP[e.code]){input[KEYMAP[e.code]]=true;e.preventDefault();}
  if(e.code==='KeyR'&&!e.repeat&&state!=='intro'&&!CH&&!GP&&!LIC) startRace();
  if(e.code==='KeyK'&&!e.repeat) toggleAutoSC();
  {const t={Digit0:'pen',Numpad0:'pen',Digit1:'soft',Digit2:'hard',Digit3:'wet',Digit4:'full',Digit5:'map',Numpad1:'soft',Numpad2:'hard',Numpad3:'wet',Numpad4:'full',Numpad5:'map'}[e.code]; if(t&&!e.repeat) pitPick(t);}
  {const k={KeyE:'E',KeyX:'X',KeyZ:'Z',KeyQ:'Q',KeyC:'C'}[e.code]; if(k&&!e.repeat&&player) useStint(player,k);}
});
addEventListener('keyup',e=>{if(KEYMAP[e.code]) input[KEYMAP[e.code]]=false;});
addEventListener('blur',()=>{for(const k in input) input[k]=false;});
addEventListener('pointerdown',audioInit);
document.querySelectorAll('#touch button[data-k]').forEach(b=>{
  const k=b.dataset.k;
  const on=e=>{e.preventDefault();input[k]=true;b.classList.add('on');try{b.setPointerCapture(e.pointerId);}catch(_){}};
  const off=()=>{input[k]=false;b.classList.remove('on');};
  b.addEventListener('pointerdown',on); b.addEventListener('pointerup',off);
  b.addEventListener('pointercancel',off); b.addEventListener('lostpointercapture',off);
  b.addEventListener('contextmenu',e=>e.preventDefault());
});
// pulsante touch della modalità veloce (come il tasto K)
$('fastBtn').addEventListener('pointerdown',e=>{ e.preventDefault(); audioInit(); toggleAutoSC(); });
$('fastBtn').addEventListener('contextmenu',e=>e.preventDefault());
document.querySelectorAll('#pitPanel button').forEach(b=>b.addEventListener('pointerdown',e=>{
  e.preventDefault(); pitPick(b.dataset.tyre||b.dataset.pp);
}));
document.querySelectorAll('#strat button').forEach(b=>b.addEventListener('pointerdown',e=>{
  e.preventDefault(); if(player) useStint(player,b.dataset.st);
}));
// gomme consentite al pannello dei box (in bandiera rossa si possono tenere le morbide montate anche senza set rimasti)
const tyreOk=(t,keep)=>(t!=='soft'||player.softLeft>0||(keep&&player.tyre==='soft'))&&!(t==='wet'&&MAP.ice)&&!(t==='hard'&&MAP.softOnly);
const rfPanel=()=>state==='redflag'&&!(RED&&!RED.done)&&!floodRestart&&player&&!player.out&&!player.gone&&!player.finished;
function pitPick(k){
  if(!player) return;
  if(rfPanel()){ if(TYRES[k]&&tyreOk(k,true)) player.rfChoice=k; return; }
  const p=player.pit; if(!p||p.served) return;
  if(k==='pen'){ if(p.opt){ p.penalty=p.penalty?0:p.opt; showMsg(p.penalty?'Sconti la penalità: '+Math.round(pitTotal(p))+' secondi, niente gomme né riparazioni':'Pit stop: la penalità resta per il prossimo passaggio',1.8,true); } return; }
  if(p.penalty) return;
  if(k==='full'){ if(!MAP.fullRepair) p.full=!p.full; }   // Monte Jump: la riparazione completa è obbligatoria
  else if(k==='map'){ if(!player.mapUsed) p.map=!p.map; }
  else if(TYRES[k]&&tyreOk(k)) p.choice=k;
}

