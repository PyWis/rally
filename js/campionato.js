// Rally 1977 · classifica, campionati e Gran Premio
// I file del gioco condividono le variabili globali: vanno caricati nell’ordine di js/avvio.js
"use strict";
// ================= classifica =================
function score(c){
  if(SESSION) return -(c.dsq?2e6+c.slot:isFinite(c.fbest)?c.fbest:1e6+c.slot);   // sessioni a tempo: conta il giro migliore, gli squalificati in fondo
  if(c.finished&&redEnd) return 1e9-c.finishPos;   // gara chiusa dalla bandiera rossa: vale l’ordine di quel momento
  if(c.finished) return 1e9+c.laps*1e5-c.finishTime;
  const p=c.laps*N+c.progress;
  if(c.elim) return -5e6+c.elim;   // eliminato dal regolamento: dietro a chi corre, davanti ai ritirati
  return c.out?-1e7+p:p;
}
const standings=()=>cars.slice().sort((a,b)=>score(b)-score(a));
const classified=c=>!c.out||!!c.elim;   // chi è eliminato (Luna Park) resta in classifica, i ritirati no
const nameOf=c=>c===player?'Tu':c.name;
function standingsHTML(full){
  const st=standings(), win=st.find(c=>c.finished);
  return st.map((c,i)=>{
    let r;
    if(c.finished){const dl=win.laps-c.laps;
      r=(c===win)?fmt(c.finishTime):c.redEnd?'bandiera rossa':dl>0?'+'+dl+(dl>1?' giri':' giro'):'+'+fmt(c.finishTime-win.finishTime);}
    else if(c.out) r=c.dsq?'squalificata':c.elim?'eliminata':'ritirata';
    else r=c.pit?'ai box':'in gara, giro '+lapLabel(c);
    if(full&&c.stops) r+=' · box '+c.stops;
    if(!full&&!c.out&&!c.finished) r=c.pit?'box':(c.flag?'<i class="flag"></i>':'')+(c.dmg>0?c.dmg+'% ':'');
    if(!c.out){const ty=TYRES[c.tyre]; r+=' <b style="color:'+ty.color+';font-weight:400">'+(full?ty.name:ty.k)+'</b>';}
    if(full&&GP&&GP.phase==='sprint') r+=' · giro '+fmt(c.best);
    const pt=racePoints(); if(full&&pt){const p=classified(c)?(pt[i]||0):0; if(p) r+=' · +'+p;}
    return '<li class="'+(c===player?'me':'')+'"><i style="background:'+c.col.body+'"></i>'+(i+1)+'. '+nameOf(c)+'<span>'+r+'</span></li>';
  }).join('');
}

// ================= campionato =================
// punti della gara in corso: campionato normale col suo punteggio, FIA con storico nella sprint e moderno nella gara
const gpLike=ch=>!!ch&&(ch.kind==='fia'||ch.kind==='intl');   // weekend con sprint e gara: Gran Premio e Internazionale
const chSlot=ch=>({fia:'fia',endu:'endu',intl:'intl'})[ch.kind]||'champ';   // dove si salva il campionato in SAVE
let hofChamp=false;   // la hall of fame aspetta il nome del campione Internazionale (non del vincitore di un GP)
function racePoints(){
  if(!CH) return null;
  if(gpLike(CH)) return GP&&!SESSION?(GP.phase==='sprint'?POINTS.storico:POINTS.moderno):null;
  if(CH.kind==='endu') return GP&&!SESSION?POINTS.moderno:null;   // Endurance: punti pieni sia nella 15 giri sia nella 24 minuti
  return POINTS[CH.pts];
}
function awardPoints(table=POINTS[CH.pts],endRound=true,resetLast=true){
  const st=standings(), gained=resetLast?{}:(CH.last||{});
  st.forEach((c,i)=>{
    const p=classified(c)?(table[i]||0):0;
    CH.points[c.key]=(CH.points[c.key]||0)+p; gained[c.key]=(gained[c.key]||0)+p;
    if(endRound&&classified(c)){ if(i===0) CH.wins[c.key]=(CH.wins[c.key]||0)+1; CH.best[c.key]=Math.min(CH.best[c.key]??99,i+1); }
  });
  CH.last=gained;
  if(endRound) CH.round++;
  const done=CH.round>=chLen(CH), slot=chSlot(CH);
  SAVE[slot]=done?null:CH;
  if(done&&endRound){   // campionato concluso: sblocchi
    const champ=champTable()[0].r.player, before=unlockSet();
    SAVE.chDone=(SAVE.chDone|0)+1;   // campionati portati a termine (3 aprono l’Endurance)
    if(CH.kind==='fia'){ SAVE.gpDone=(SAVE.gpDone|0)+1; if(champ) SAVE.gpWon=true; }
    else if(CH.kind==='endu'){   // GP internazionali per 7 giorni: tutti con l’Endurance completa, uno a scelta con 12 gare, nessuno con 3 o 6
      if(champ&&chSize(CH)==='all') SAVE.sydUntil=Date.now()+SYD_DAYS*DAY;
      else if(champ&&chSize(CH)==='12') SAVE.intlPick=true;
    }
    else if(CH.kind==='intl'){ if(champ) SAVE.intlWon=true; }
    else if(champ) SAVE.classicWon=true;
    CH.newUnlocks=newUnlocks(before);
  }
  store();
}
function champTable(){
  return CH.roster.map(r=>({r,pts:CH.points[r.key]||0,wins:CH.wins[r.key]||0,best:CH.best[r.key]??99}))
    .sort((a,b)=>b.pts-a.pts||b.wins-a.wins||a.best-b.best);
}
// classifica a squadre: somma dei punti dei piloti di ogni squadra
function teamTable(){
  const t={};
  for(const r of CH.roster){
    const e=t[r.team]||(t[r.team]={team:r.team,pts:0,last:0,wins:0,best:99,mine:false});
    e.pts+=CH.points[r.key]||0; e.last+=CH.last?(CH.last[r.key]||0):0; e.wins+=CH.wins[r.key]||0;
    e.best=Math.min(e.best,CH.best[r.key]??99); if(r.player) e.mine=true;
  }
  return Object.values(t).sort((a,b)=>b.pts-a.pts||b.wins-a.wins||a.best-b.best);
}
const chName=ch=>ch.kind==='fia'?'Campionato Gran Premio':ch.kind==='endu'?'Campionato Endurance':ch.kind==='intl'?'Campionato Internazionale':'Campionato Classic';
function showChampTable(){
  const done=CH.round>=chLen(CH), tab=champTable(), me=tab.findIndex(e=>e.r.player), top=tab[0];
  const fia=gpLike(CH), name=chName(CH), unit=fia?'il weekend ':CH.kind==='endu'?'la tappa ':'la gara ';
  $('finSub').textContent=done?'Classifica finale · '+name:name+' dopo '+unit+CH.round+' di '+chLen(CH);
  $('finTitle').textContent=done?(top.r.player?'Sei campione!':'Campione: '+top.r.name):name;
  $('gpNext').hidden=true; $('gpTyreBox').hidden=true; $('againBtn').hidden=true; $('menuBtn').hidden=true;
  const tt=teamTable(), mt=tt.findIndex(e=>e.mine), myTeam=COLORS[tt[mt].team].name;
  const gap=(i,list)=>i>0?', a '+(list[0].pts-list[i].pts)+' dal primo':'';
  const pt=n=>n+(n===1?' punto':' punti');
  $('finText').textContent=done
    ?'Squadre: vince '+(tt[0].mine?'la tua squadra, ':'')+COLORS[tt[0].team].name+' con '+pt(tt[0].pts)+'. Tu chiudi '+(me+1)+'° tra i piloti e '+myTeam+' è '+(mt+1)+'ª tra le squadre.'
    :'Piloti: sei '+(me+1)+'° con '+pt(tab[me].pts)+gap(me,tab)+'. Squadre: '+myTeam+' è '+(mt+1)+'ª con '+pt(tt[mt].pts)+gap(mt,tt)+'.';
  if(done&&CH.newUnlocks&&CH.newUnlocks.length) $('finText').textContent+=' Sbloccato: '+CH.newUnlocks.join(', ')+'.';
  $('finList2').innerHTML=tt.map((e,i)=>'<li class="'+(e.mine?'me':'')+'"><i style="background:'+COLORS[e.team].body+'"></i>'+(i+1)+'. '+COLORS[e.team].name+
    '<span>'+e.pts+' pt'+(e.last?' (+'+e.last+')':'')+(e.wins?' · '+e.wins+(e.wins>1?' vittorie':' vittoria'):'')+'</span></li>').join('');
  $('finListLbl').hidden=false; $('finList2Lbl').hidden=false; $('finList2').hidden=false;
  $('finList').innerHTML=tab.map((e,i)=>{const g=CH.last?CH.last[e.r.key]:0, col=COLORS[e.r.team].body;
    return '<li class="'+(e.r.player?'me':'')+'"><i style="background:'+col+'"></i>'+(i+1)+'. '+(e.r.player?'Tu':e.r.name)+
      '<span>'+e.pts+' pt'+(g?' (+'+g+')':'')+(e.wins?' · '+e.wins+(e.wins>1?' vittorie':' vittoria'):'')+'</span></li>';}).join('');
  hofChamp=done&&CH.kind==='intl'&&!!top.r.player;
  $('hofEntry').hidden=!hofChamp; $('hofName').value=''; if(hofChamp) $('hofLbl').textContent='Hai vinto il campionato Internazionale: scrivi il tuo nome per la hall of fame';
  $('pickFin').hidden=!(done&&SAVE.intlPick);
  $('champNext').hidden=true;
  $('champGo').hidden=done; if(!done) $('champGo').textContent=(fia?'Weekend ':CH.kind==='endu'?'Tappa ':'Gara ')+(CH.round+1)+': '+chMap(CH).name;
  $('champMenu').hidden=false; $('champMenu').textContent=done?'Torna al menu':'Menu';
  $('finish').scrollTop=0;
}

// ================= Gran Premio =================
// Prove libere 3 min (dure, box chiusi) · Qualifiche Q1-Q2-Q3 da 3 min, dopo Q1 e Q2 escono i 7 più lenti (1 set di morbide)
// · Doppia pioggia in qualifica: bandiera rossa. In Q1 e Q2 la sessione finisce e si passa alla successiva, in Q3 si aggiunge un minuto;
//   si riparte dalla griglia, sotto la pioggia e con le gomme da pioggia
// · Sprint 3 giri con la griglia delle qualifiche · Gara 15 giri con la griglia dei giri migliori della sprint (2 set di morbide tra sprint e gara)
const GP_PRACTICE=180, GP_Q=180, GP_QCUT=7;   // GP_QCUT: auto eliminate in Q1 e in Q2
const phaseLabel=()=>!GP?'':GP.phase==='practice'?'Prove libere':GP.phase==='quali'?'Qualifiche Q'+(GP.seg+1):GP.phase==='sprint'?'Sprint':GP.phase==='endu'?'Gara 24 minuti':GP.endu?'Gara 15 giri':'Gara';
function sessionClock(){
  if(!SESSION) return '';
  const rem=SESSION.dur-raceTime;
  return rem>0?Math.floor(rem/60)+':'+String(Math.floor(rem%60)).padStart(2,'0'):'bandiera';
}
function makeWeather(laps){   // pioggia secondo le regole di una gara di "laps" giri
  const sv=[TIMED,LAPS]; TIMED=false; LAPS=laps;
  rainPlan=planRain(); trackRain=planTrackRain(true); forecasts=planForecasts();
  const wx={rainPlan,trackRain,forecasts,flood:false};
  [TIMED,LAPS]=sv; return wx;
}
function startWeekend(opt={}){
  const map=opt.map||(CH?chMap(CH):MAPS[trackSel]);
  if(!MAP||MAP.id!==map.id) loadTrack(map);
  const roster=CH?CH.roster:buildRoster(2,colorSel,'gold');
  if(CH&&CH.kind==='intl') opt={sprint:15,final:40,sydney:true};   // Internazionale: il formato dei GP internazionali
  // Gran Premio, Endurance e Internazionale: i punti della prima gara si salvano subito; se il weekend riparte si torna ai punti di prima
  const endu=!!(CH&&CH.kind==='endu');
  if(CH&&(gpLike(CH)||endu)){
    if(CH.pre&&CH.pre.round===CH.round){ CH.points={...CH.pre.points}; CH.last=CH.pre.last&&{...CH.pre.last}; }
    else CH.pre={round:CH.round,points:{...CH.points},last:CH.last&&{...CH.last}};
    SAVE[chSlot(CH)]=CH; store();
  }
  GP={map,roster,phase:'practice',seg:0,softQ:{},softR:{},active:roster.map(r=>r.key),rank:shuffle(roster.map(r=>r.key)),
      elim:[],qtimes:[],grid:null,tyreNext:'hard',weather:null,next:null,
      sprintLaps:opt.sprint||3,finalLaps:opt.final||15,sydney:!!opt.sydney,debug:!!opt.debug,endu};
  for(const r of roster){GP.softQ[r.key]=1; GP.softR[r.key]=2;}
  if(endu){   // Endurance: niente prove libere né sprint, si parte dalle qualifiche
    SESSION=null; cars=[]; player=null; state='gpbreak'; GP.next='quali';
    $('intro').hidden=true; $('pause').hidden=true;
    gpShow({sub:map.name+' · Endurance · tappa '+(CH.round+1)+' di '+chLen(CH),title:'Qualifiche',
      text:'Qualifiche Q1, Q2 e Q3 (dopo Q1 e Q2 escono i 7 più lenti), poi la gara di '+GP.finalLaps+' giri e la gara di 24 minuti: entrambe danno punti. L’ordine di uscita in Q1 è estratto a sorte. In qualifica hai un solo set di morbide.',
      list:listRows(GP.rank.map(k=>roster.find(r=>r.key===k)),()=>''),next:'Qualifiche · Q1',tyres:'q'});
    return;
  }
  beginRace({map,laps:9999,modeKey:'gp',roster,grid:GP.rank,softs:Object.fromEntries(roster.map(r=>[r.key,0])),
    tyre:()=>'hard',session:{kind:'practice',dur:GP_PRACTICE}});
}
// gomme del computer in qualifica: pioggia se piove, la morbida nella Q in cui rischia di uscire, altrimenti dure nuove
function aiQualiTyre(c){
  if(raining) return 'wet';
  const n=GP.roster.length, idx=GP.rank.indexOf(c.key), target=idx<n-2*GP_QCUT?2:idx<n-GP_QCUT?1:0;
  return GP.seg>=target&&c.softLeft>0?'soft':'hard';
}
function startQuali(){
  GP.phase='quali';
  if(!GP.weather){ GP.weather=makeWeather(9);
    GP.weather.trackRain=GP.weather.trackRain.filter(p=>!p.fixed); GP.weather.forecasts=GP.weather.forecasts.filter(f=>!f.fixed); }   // la pioggia fissa vale per le gare
  const seg=GP.seg;
  // dopo la bandiera rossa per doppia pioggia: si parte dalla griglia, sotto la pioggia, con le gomme da pioggia nuove
  const red=seg>0&&!!GP.redStart; GP.redStart=false;
  const q3Rain=seg===2&&!red&&GP.map.rain&&GP.map.rain.q3?[{start:(GP.qClock/60-1)*N,end:((GP.qClock+GP_Q+200)/60)*N,laps:3}]:null;
  beginRace({map:GP.map,laps:9999,modeKey:'gp',roster:GP.roster,active:GP.active,grid:GP.rank,softs:GP.softQ,weather:GP.weather,
    place:seg>0&&!red?GP.place:null, keepTyres:seg>0,
    session:{kind:'quali',dur:GP_Q,seg,clock0:seg>0?GP.qClock:0}, extraRain:q3Rain,   // l’orologio del meteo prosegue da dove era finita la Q precedente
    tyre:c=>{
      if(red&&!MAP.ice) return 'wet';
      if(seg>0) return GP.qTyre[c.key]||'hard';   // tra una Q e l’altra le gomme restano quelle montate
      if(c===player) return GP.tyreNext;
      return aiQualiTyre(c);
    }});
  if(seg>0) for(const c of cars){
    c.wear=red?0:(GP.qWear[c.key]||0)-10;   // usura recuperata di 10 punti (può andare sotto zero); dopo la bandiera rossa gomme nuove
    const s=GP.qCar[c.key]; if(!s) continue;   // l’auto resta com’è: danni, bandiera arancione, auto distrutta
    c.dmg=red?Math.round(s.dmg/2):s.dmg;   // durante la bandiera rossa i danni vengono dimezzati
    c.flag=s.flag&&c.dmg>50; c.pull=s.pull; c.wantPit=c.flag;
    if(s.out){c.out=true; c.gone=true;}
  }
  if(!player) showMsg('Sei eliminato: la sessione scorre veloce',2.4,true);
}
function startGpRace(kind){
  GP.phase=kind;
  const firstRace=kind===(GP.endu?'final':'sprint');
  beginRace({map:GP.map,laps:kind==='sprint'?GP.sprintLaps:kind==='endu'?'time':GP.finalLaps,modeKey:kind==='endu'?'time':'gp',roster:GP.roster,grid:GP.grid,softs:GP.softR,
    extraRain:firstRace&&GP.wetStart?[{start:-N,end:1.5*N,laps:1.5}]:null,
    tyre:c=>c===player?GP.tyreNext:(raining?'wet':(Math.random()<0.5?'soft':'hard'))});
}
// doppia pioggia in qualifica: bandiera rossa. Resta una sola pioggia, che continua anche dopo la ripartenza.
// Q1 e Q2: la sessione finisce subito e si passa alla successiva · Q3: un minuto in più e ripartenza dalla griglia
function qualiRedFlag(){
  const inP=p=>!!p&&leadProg>=p.start&&leadProg<p.end;
  const act=[rainPlan,...trackRain].filter(inP);
  const keep=act.reduce((a,p)=>p.end>a.end?p:a,act[0]);
  for(const p of act) if(p!==keep) p.end=leadProg;
  if(keep) keep.end=Math.max(keep.end,leadProg+1.5*N);
  heavyRain=false; raining=true;
  if(MAP.noRed) return;   // regola della pista: niente bandiera rossa, resta una sola pioggia e si continua
  if(GP.seg<2||SESSION.flag){ GP.redStart=GP.seg<2; SESSION.red=true; redRoll(endSession); showMsg('Doppia pioggia · bandiera rossa · tutti ai box',3,true); return; }
  SESSION.dur+=60; floodRestart=true; redRoll(); redT=5; redReason='doppia pioggia';
  if(player) player.rfChoice=null;
  showMsg('Doppia pioggia · bandiera rossa · un minuto in più',3.5,true);
}
function sessionTick(){
  if(SESSION.kind==='practice'){ if(raceTime>=SESSION.dur) endSession(); return; }
  if(raceTime>=SESSION.dur&&!SESSION.flag){ SESSION.flag=true; if(player&&!player.finished) showMsg('Bandiera a scacchi: chiudi il giro',2.2,true); }
  if(SESSION.flag&&(cars.every(c=>c.finished||c.out||c.gone)||raceTime>SESSION.dur+120)) endSession();
}
const timeTxt=t=>isFinite(t)?fmt(t):'nessun tempo';
function sessionBoardHTML(){
  const st=standings(), pi=player?st.indexOf(player):-1;
  const row=i=>{const c=st[i]; return '<li class="'+(c===player?'me':'')+'"><i style="background:'+c.col.body+'"></i>'+(i+1)+'. '+nameOf(c)+'<span>'+(c.out?(c.dsq?'sq.':'rit.'):c.pit?'box':timeTxt(c.fbest))+'</span></li>';};
  const idx=pi<0?[0,1,2,3]:[...new Set([0,pi-1,pi,pi+1])].filter(i=>i>=0&&i<st.length);
  return '<li class="hd">Tempi · '+phaseLabel()+'</li>'+idx.slice(0,4).map(row).join('');
}
function sessionStatus(st){
  if(SESSION.kind==='practice') return 'Prove libere · box chiusi';
  if(SESSION.flag) return 'Bandiera a scacchi';
  if(GP.seg>=2) return 'Q3 · si decide la pole';
  const keep=cars.length-GP_QCUT, pos=st.indexOf(player)+1;
  return pos>keep?'<span class="warn">Zona eliminazione · passano i primi '+keep+'</span>':'Passano i primi '+keep;
}
function listRows(cs,valFn,outFrom){
  return cs.map((c,i)=>'<li class="'+(c.player||c.key==='tu'?'me ':'')+(outFrom!=null&&i>=outFrom?'out':'')+'"><i style="background:'+COLORS[c.team].body+'"></i>'+(i+1)+'. '+(c.key==='tu'?'Tu':c.name)+'<span>'+valFn(c,i)+'</span></li>').join('');
}
function endSession(){
  if(!SESSION||state==='gpbreak') return;
  const kind=SESSION.kind; state='gpbreak'; SESSION.over=true;
  for(const k in input) input[k]=false;
  const rk=standings(), keys=rk.map(c=>c.key), times={}; for(const c of cars) times[c.key]=c.fbest;
  const myPos=keys.indexOf('tu');
  if(kind==='practice'){
    GP.rank=keys; GP.seg=0; GP.next='quali';
    gpShow({sub:MAP.name+' · Gran Premio',title:'Prove libere',
      text:(myPos>=0?'Hai chiuso '+(myPos+1)+'° con '+timeTxt(times.tu)+'. ':'')+'L’ordine dei tempi decide chi esce per primo in Q1. In qualifica hai un solo set di morbide: scegli quando usarlo.',
      list:listRows(rk,c=>timeTxt(times[c.key])),next:'Qualifiche · Q1',tyres:'q'});
    return;
  }
  // qualifiche
  GP.weather={rainPlan,trackRain,forecasts,flood:floodDone};
  GP.qClock=SESSION.clock0+raceTime;   // la pioggia continua nella Q successiva esattamente com’era
  // dove si trova ogni auto alla fine della Q (chi è ai box riparte dall’uscita della corsia box)
  GP.place={};
  for(const c of cars){
    if(c.pit){const p=pitPos(PIT.sD-1), t=T[p.i]; GP.place[c.key]={x:p.x,y:p.y,a:Math.atan2(t.ty,t.tx)};}
    else GP.place[c.key]={x:c.x,y:c.y,a:c.a,i:c.lastIdx};
  }
  for(const c of cars) GP.softQ[c.key]=c.softLeft;
  GP.qTyre={}; GP.qWear={}; GP.qCar={};
  for(const c of cars){GP.qTyre[c.key]=c.tyre; GP.qWear[c.key]=c.wear; GP.qCar[c.key]={dmg:c.dmg,flag:c.flag,pull:c.pull,out:c.out||c.gone};}
  GP.qtimes[GP.seg]=times;
  const redTxt=SESSION.red?'Doppia pioggia: bandiera rossa, la Q'+(GP.seg+1)+' finisce qui. ':'';
  if(GP.seg<2){
    let cut=Math.max(0,rk.length-GP_QCUT);
    // tra chi passa ci sarebbero auto senza tempo: passano tutte, anche oltre il numero previsto
    const noTime=cut>0&&!isFinite(times[keys[cut-1]]);
    if(noTime) cut=rk.length;
    const out=keys.slice(cut);
    GP.elim.unshift(out); GP.active=keys.slice(0,cut); GP.rank=GP.active.slice(); GP.seg++; GP.next='quali';
    const meOut=out.includes('tu'), meIn=GP.active.includes('tu');
    gpShow({sub:MAP.name+' · Qualifiche',title:'Fine Q'+GP.seg,
      text:redTxt+(meOut?'Sei eliminato: partirai '+(myPos+1)+'°. Q'+(GP.seg+1)+' e il resto delle qualifiche scorrono veloci.':meIn?'Passi in Q'+(GP.seg+1)+' con il '+(myPos+1)+'° tempo.':'Le qualifiche continuano senza di te.')+(noTime?' Tra i qualificati ci sarebbero auto senza tempo: passano tutte, nessuno è eliminato.':' Gli ultimi '+GP_QCUT+' sono eliminati.'),
      list:listRows(rk,c=>timeTxt(times[c.key])+(keys.indexOf(c.key)>=cut?' · eliminato':''),cut),
      next:'Qualifiche · Q'+(GP.seg+1),tyres:null});
    if(meIn&&GP.redStart) $('finText').textContent+=' Si riparte dalla griglia, sotto la pioggia e con le gomme da pioggia nuove; i danni vengono dimezzati.';
    else if(meIn) $('finText').textContent+=' Ripartirai da dove sei ora, con le stesse gomme ('+TYRES[GP.qTyre.tu].name.toLowerCase()+'), usura '+Math.round(GP.qWear.tu-10)+'% e danni '+Math.round(GP.qCar.tu.dmg)+'%.';
    return;
  }
  GP.grid=[...keys,...GP.elim.flat()]; GP.next=GP.endu?'final':'sprint';
  // se dopo le qualifiche avrebbe ancora piovuto, la sprint è bagnata nel primo giro e mezzo
  {const endP=GP.qClock/60*N; GP.wetStart=[GP.weather.rainPlan,...GP.weather.trackRain].some(p=>p&&p.end>endP);}
  const gp=GP.grid.indexOf('tu');
  const ros=k=>GP.roster.find(r=>r.key===k);
  const n3=keys.length, n2=n3+(GP.elim[0]||[]).length;   // quante auto erano in Q3 e in Q2
  const qOf=k=>{const i=GP.grid.indexOf(k); return i<n3?GP.qtimes[2][k]:i<n2?GP.qtimes[1][k]:GP.qtimes[0][k];};
  const first=GP.endu?'la gara di '+GP.finalLaps+' giri':'la sprint';
  gpShow({sub:MAP.name+' · Qualifiche',title:gp===0?'Pole position!':GP.endu?'Griglia della gara':'Griglia della sprint',
    text:redTxt+(gp>=0?'Parti '+(gp+1)+'°. ':'')+(GP.endu?'La gara dura '+GP.finalLaps+' giri; hai 2 set di morbide.':'La sprint dura '+GP.sprintLaps+' giri; tra sprint e gara hai 2 set di morbide in tutto.')+(GP.wetStart?' Dopo le qualifiche continua a piovere: '+first+' è bagnata nel primo giro e mezzo.':''),
    list:listRows(GP.grid.map(ros),(r,i)=>timeTxt(qOf(r.key))+' · '+(i<n3?'Q3':i<n2?'Q2':'Q1')),next:GP.endu?'Gara · '+GP.finalLaps+' giri':'Gara sprint · '+GP.sprintLaps+' giri',tyres:'r'});
}
function gpShow(o){
  $('hofEntry').hidden=true; $('pickFin').hidden=true; hofChamp=false;
  $('finSub').textContent=o.sub; $('finTitle').textContent=o.title; $('finText').textContent=o.text;
  $('finList').innerHTML=o.list; $('finListLbl').hidden=true; $('finList2Lbl').hidden=true; $('finList2').hidden=true;
  for(const id of ['againBtn','champNext','champGo','champMenu']) $(id).hidden=true;
  $('menuBtn').hidden=false; $('menuBtn').textContent='Menu';
  $('gpNext').hidden=!o.next; if(o.next) $('gpNext').textContent=o.next;
  $('gpTyreBox').hidden=!o.tyres;
  if(o.tyres){
    const left=o.tyres==='q'?GP.softQ.tu:GP.softR.tu;
    GP.tyreNext=fixTyre('hard');
    const box=$('gpTyreBox'), soft=box.querySelector('[data-gptyre="soft"]');
    box.querySelector('[data-gptyre="wet"]').disabled=!!MAP.ice;   // ghiaccio: niente gomme da pioggia
    box.querySelector('[data-gptyre="hard"]').disabled=!!MAP.softOnly;   // Salina: niente dure
    soft.disabled=!(left>0); $('gpSoftLeft').textContent=MAP.softOnly?'illimitate':left>0?(left===1?'1 set rimasto':left+' set rimasti'):'finite';
    press(box.querySelectorAll('.opt'),box.querySelector('[data-gptyre="'+GP.tyreNext+'"]'));
  }
  $('finish').hidden=false; $('finish').scrollTop=0;
}
function gpRaceFinish(){
  endShown=true; finLive=true; SAVE.played[MAP.id]=true; store();
  const fin=GP.phase===(GP.endu?'endu':'final'), mid=GP.endu&&GP.phase==='final';
  const what=GP.phase==='sprint'?'Sprint '+GP.sprintLaps+' giri':GP.phase==='endu'?'Gara 24 minuti':'Gara '+GP.finalLaps+' giri';
  gpShow({sub:MAP.name+' · '+(GP.endu?'Endurance':GP.sydney?'GP di '+MAP.name:'Gran Premio')+' · '+what,
    title:player.elim?'Eliminato':player.out?(player.dsq?'Squalificato':'Ritirata'):(player.finishPos===1?'Vittoria!':player.finishPos+'° posto'),
    text:(player.elim?'Eliminato al giro '+player.elimLap+', '+player.elimPos+'° in quel momento: eri ultimo quando il primo ha chiuso il giro.':player.out?(player.dsq?'Bandiera nera al giro ':'Ritirata al giro ')+lapLabel(player)+'.':player.finishPos+'° posto · giro migliore '+fmt(player.best)+'.')
      +(fin?'':mid?' La griglia della gara di 24 minuti è l’ordine d’arrivo di questa gara.':' La griglia della gara si decide sui giri migliori di questa sprint.')
      +(CH?' Le auto ancora in pista vengono classificate nella posizione in cui si trovano quando vai avanti.':''),
    list:standingsHTML(true),next:fin?(CH?'Classifica del campionato':null):mid?'Griglia della gara di 24 minuti':'Griglia della gara',tyres:null});
  GP.next=fin?(CH?'finalDone':null):mid?'enduGrid':'sprintDone';
  if(fin&&!CH&&!GP.sydney){ $('againBtn').hidden=false; $('againBtn').textContent='Nuovo Gran Premio'; }
  if(fin&&GP.sydney&&!GP.debug&&!player.out&&player.finishPos===1){   // vittoria in un GP internazionale: nome nella hall of fame (non con la Q segreta)
    $('hofLbl').textContent='Hai vinto un GP internazionale: scrivi il tuo nome per la hall of fame';
    $('hofEntry').hidden=false; $('hofName').value=''; setTimeout(()=>$('hofName').focus(),50);
  }
}
function afterSprint(){
  finLive=false;
  const st=standings();
  if(gpLike(CH)) awardPoints(POINTS.storico,false,true);   // punti sprint: FIA storico
  for(const c of cars) GP.softR[c.key]=c.softLeft;
  const bt=c=>isFinite(c.best)?c.best:1e9;
  const g=cars.slice().sort((a,b)=>bt(a)-bt(b)||st.indexOf(a)-st.indexOf(b));
  GP.grid=g.map(c=>c.key); GP.next='final';
  const me=GP.grid.indexOf('tu');
  gpShow({sub:MAP.name+' · Gran Premio',title:me===0?'Pole per la gara!':'Griglia della gara',
    text:'Ordinata sui giri migliori della sprint: parti '+(me+1)+'°.'+(gpLike(CH)?' Punti della sprint assegnati col punteggio 10, 6, 4, 3, 2, 1.':''),
    list:listRows(g,c=>timeTxt(c.best)+(gpLike(CH)&&CH.last&&CH.last[c.key]?' · +'+CH.last[c.key]+' pt':'')),
    next:'Gara · '+GP.finalLaps+' giri',tyres:'r'});
}
// Endurance: dopo la 15 giri si assegnano i punti e la griglia della 24 minuti è l’ordine d’arrivo; 2 set di morbide nuovi
function afterFinal(){
  finLive=false;
  awardPoints(POINTS.moderno,false,true);
  const st=standings();
  for(const c of cars) GP.softR[c.key]=2;
  GP.grid=st.map(c=>c.key); GP.next='endu';
  const me=GP.grid.indexOf('tu');
  gpShow({sub:MAP.name+' · Endurance',title:me===0?'Pole per la 24 minuti!':'Griglia della gara di 24 minuti',
    text:'Ordine d’arrivo della gara di '+GP.finalLaps+' giri: parti '+(me+1)+'°. Hai 2 set di morbide nuovi. Si corre con 2 auto per squadra fino allo scadere dei 24 minuti.',
    list:listRows(st,c=>(c.out?(c.dsq?'squalificata':c.elim?'eliminata':'ritirata'):'')+(CH.last&&CH.last[c.key]?' +'+CH.last[c.key]+' pt':'')),
    next:'Gara · 24 minuti',tyres:'r'});
}
$('gpNext').addEventListener('click',()=>{
  const a=GP&&GP.next; if(!a) return;
  if(a==='quali') startQuali();
  else if(a==='sprint') startGpRace('sprint');
  else if(a==='sprintDone') afterSprint();
  else if(a==='final') startGpRace('final');
  else if(a==='enduGrid') afterFinal();
  else if(a==='endu') startGpRace('endu');
  else if(a==='finalDone'){ finLive=false; awardPoints(POINTS.moderno,true,false); showChampTable(); }   // punti gara: FIA moderno
});

