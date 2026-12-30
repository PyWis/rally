// Rally 1977 · HUD, fine gara, aggiornamento, disegno e avvio
// I file del gioco condividono le variabili globali: vanno caricati nell’ordine di js/avvio.js
"use strict";
// ================= ciclo =================
const cv=$('game'), ctx=cv.getContext('2d');
let dpr=1,cssW=0,cssH=0;
function resize(){
  dpr=Math.min(2,window.devicePixelRatio||1); cssW=innerWidth; cssH=innerHeight;
  cv.width=Math.round(cssW*dpr); cv.height=Math.round(cssH*dpr);
  mini.width=MW*dpr; mini.height=MH*dpr;
}
addEventListener('resize',resize); resize();

const hud={trk:$('trk'),pos:$('pos'),lap:$('lap'),time:$('time'),best:$('best'),rec:$('rec'),spd:$('spd'),dmgPct:$('dmgPct'),dmgBar:$('dmgBar'),wx:$('wx'),fc:$('fc'),board:$('board'),wearPct:$('wearPct'),wearBar:$('wearBar'),status:$('status'),tyreK:$('tyreK'),pitPanel:$('pitPanel'),ppT:$('ppT'),strat:[...document.querySelectorAll('#strat button')]};
const unitTxt=k=>SESSION&&SESSION.kind==='quali'?(k>1?k+' minuti':'1 minuto'):(k>1?k+' giri':'1 giro');
const inLaps=k=>'tra '+unitTxt(k);
const fcLaps=f=>Math.max(1,Math.ceil((f.rainAt-leadProg)/N));
function setText(el,v){if(el._v!==v){el.textContent=v;el._v=v;}}
function updateHud(dt){
  if($('strat').hidden===!!player) $('strat').hidden=!player;
  // pulsante touch della modalità veloce: solo con la safety car in pista
  {const fb=$('fastBtn'), show=!!(SC&&state==='race'&&player&&!player.out&&!player.finished&&!player.pit);
   if(fb.hidden===show) fb.hidden=!show;
   if(show){ setText(fb,autoSC?'GUIDA TU':'VELOCE'); fb.classList.toggle('on',autoSC); fb.setAttribute('aria-pressed',autoSC?'true':'false'); }}
  if(!player){
    if(SESSION&&state==='race'){ setText(hud.trk,MAP.name+' · '+phaseLabel()+' · '+sessionClock()); boardT-=dt; if(boardT<=0){boardT=0.25; hud.board.innerHTML=sessionBoardHTML();} }
    return;
  }
  const st=standings();
  if(GP) setText(hud.trk,(CH?'GP '+(CH.round+1)+'/'+chLen(CH)+' · ':'')+MAP.name+' · '+phaseLabel());
  else setText(hud.trk,CH?MAP.name+' · gara '+(raceRound+1)+'/'+chLen(CH):MAP.name+' · '+(LIC?'Licenza · ':'')+modeName(MODE_KEY==='time'?'time':MODE_KEY));
  hud.pos.textContent=(st.indexOf(player)+1)+'/'+cars.length;
  let remTxt='';   // il tempo rimasto ha una sua casella, così il giro non esce dal pannello
  if(TIMED){const rem=RACE_SECS-raceTime; hud.lap.textContent=lapLabel(player);
    remTxt=rem>0?Math.floor(rem/60)+':'+String(Math.floor(rem%60)).padStart(2,'0'):'🏁';}
  else if(SESSION){ hud.lap.textContent=lapLabel(player); remTxt=sessionClock(); if(remTxt==='bandiera') remTxt='🏁'; }
  else hud.lap.textContent=lapLabel(player)+'/'+LAPS;
  {const rc=$('remainCell'); setText($('remain'),remTxt); if(rc.hidden===!!remTxt) rc.hidden=!remTxt;}
  hud.time.textContent=fmt(player.finished&&!SESSION?player.finishTime:raceTime);
  hud.best.textContent=fmt(SESSION?player.fbest:player.best);
  const rec=SAVE.records[recKey()]; setText(hud.rec,rec&&rec.lap?fmt(rec.lap):'–');
  hud.spd.textContent=player.out?0:Math.round(Math.hypot(player.vx,player.vy)*KMH);
  hud.dmgPct.textContent=Math.round(player.dmg)+'%';
  hud.dmgBar.style.width=player.dmg+'%';
  hud.dmgBar.style.background=player.dmg<40?'#3fc35a':player.dmg<75?'#ffd23f':'#e8322f';
  setText(hud.wx,raining?(heavyRain?'Doppia pioggia':'Pioggia'):MAP.ice?'Ghiaccio':MAP.gravity?'Gravità ridotta':MAP.night?'Notte serena':'Sereno'); hud.wx.classList.toggle('rain',raining||!!MAP.ice);
  const fc=raining?null:forecasts.find(f=>f.issued&&!f.done);
  setText(hud.fc,[WIND?'Vento da '+windName()+' · '+Math.round(WIND.f)+' km/h':'',fc?'Previsione: pioggia '+inLaps(fcLaps(fc)):''].filter(Boolean).join(' · '));
  hud.wearPct.textContent=Math.round(player.wear)+'%'; hud.wearBar.style.width=player.wear+'%';
  const ty=TYRES[player.tyre]; hud.tyreK.textContent=ty.name; hud.tyreK.style.color=ty.color;
  // pannello dei box: alla sosta, e in bandiera rossa prima della ripartenza (solo gomme)
  const rf=rfPanel(), pp=player.pit, showPanel=rf||!!(pp&&!pp.served&&(!pp.penalty||pp.opt));
  if(hud.pitPanel.hidden===showPanel) hud.pitPanel.hidden=!showPanel;
  if(showPanel){
    const choice=rf?(player.rfChoice||player.tyre):pp.choice;
    setText($('ppTitle'),rf?'Bandiera rossa: scegli le gomme':pp.penalty?'Sconti la penalità':'Scegli le gomme');
    hud.ppT.textContent=Math.max(0,rf?redT:pp.t1+pitStop(pp)-0.5-pp.t).toFixed(1)+' s';
    hud.pitPanel.querySelectorAll('button[data-tyre]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.tyre===choice?'true':'false'); b.disabled=!tyreOk(b.dataset.tyre,rf)||(!rf&&!!pp.penalty);});
    const sl=player.softLeft; $('ppSoft').textContent=MAP.softOnly?'illimitate':rf&&player.tyre==='soft'?'tieni le montate':sl>0?(sl===1?'1 set rimasto':sl+' set rimasti'):'finite';
    if($('ppX').hidden!==rf) $('ppX').hidden=rf;
    const opt=rf?0:pp.opt; if($('ppPen').hidden===!!opt) $('ppPen').hidden=!opt;   // primo passaggio con una penalità: pit stop o stop and go
    if(opt){ const bp=hud.pitPanel.querySelector('[data-pp="pen"]'); bp.setAttribute('aria-pressed',pp.penalty?'true':'false');
      setText($('ppPenT'),'sosta '+(opt>1?PEN2_TIME:PIT_TIME)+' s · niente gomme né riparazioni'); }
    if(!rf){
      const bf=hud.pitPanel.querySelector('[data-pp="full"]'), bm=hud.pitPanel.querySelector('[data-pp="map"]');
      bf.setAttribute('aria-pressed',pp.full?'true':'false'); bf.disabled=!!MAP.fullRepair||!!pp.penalty;
      bm.setAttribute('aria-pressed',pp.map?'true':'false'); bm.disabled=player.mapUsed||!!pp.penalty;
      setText($('ppMap'),player.mapUsed?'già usata':'aggressiva · 1 volta');
    }
  }
  // pulsanti delle strategie
  for(const b of hud.strat){
    const k=b.dataset.st, on=!!(player.st&&player.st.k===k&&!player.st.done), dis=!stintOk(player,k);
    if(b.disabled!==dis) b.disabled=dis;
    b.classList.toggle('on',on);
  }
  let stx='';
  const passed=[...scPassed].find(([c,t])=>raceTime-t<=SC_GRACE);
  if(state==='redflag') stx='<span class="red">Bandiera rossa'+(redReason?' · '+redReason:'')+(RED&&!RED.done?' · rientro ai box dietro al primo':'')+'</span>';
  else if(player.pit) stx='Box '+Math.max(0,pitTotal(player.pit)-player.pit.t).toFixed(1)+' s';
  else if(player.penalty&&!player.out) stx='<span class="warn"><i class="bw"></i>Bandiera bianca e nera · stop and go ai box'+(player.penalty>1?' ×'+player.penalty:'')+(player.penalty>1?' insieme, '+PEN2_TIME+' s':'')+(player.finPend?' per chiudere la gara':penMust(player)?' · obbligatorio a questo passaggio':' · entro 2 passaggi')+'</span>';
  else if(heavyRain&&rainNeutral&&player.tyre!=='wet'&&!player.out&&!player.finished) stx='<span class="sc">Safety car per doppia pioggia · rientra a montare le gomme da pioggia</span>';
  else if(heavyRain&&player.tyre!=='wet'&&!player.out&&!player.finished) stx='<span class="red">Doppia pioggia: con gomme da asciutto non sterzi</span>';
  else if(SC&&passed&&!player.out&&!player.finished) stx='<span class="warn">'+passed[0].name+' ti ha passato · riprendi la posizione: '+Math.max(0,SC_GRACE-(raceTime-passed[1])).toFixed(1)+' s</span>';
  else if(SC&&autoSC&&!player.out&&!player.finished) stx='<span class="sc">Safety car · modalità veloce, guida il computer</span>';
  else if(SC&&player.unlap&&!player.out&&!player.finished) stx='<span class="sc">Safety car · sei doppiato: puoi sdoppiarti</span>';
  else if(SC&&scFree()&&!player.out&&!player.finished) stx='<span class="sc">Safety car · sorpassi consentiti ancora '+Math.max(0,SC_FREE-(raceTime-SC.t0)).toFixed(1)+' s</span>';
  else if(SC&&!player.out&&!player.finished) stx='<span class="sc">Safety car · niente sorpassi · K modalità veloce</span>';
  else if(player.flag&&!player.out) stx='<span class="warn"><i class="flag"></i>Rientra ai box</span>';
  else if(SESSION&&state==='race'&&!player.finished) stx=sessionStatus(st);
  else if(koRisk(st)) stx='<span class="warn">Ultimo: eliminato se il primo chiude il giro</span>';
  else if(state==='race'&&!player.finished&&(stintStatus(player)||player.emap>0)) stx=[stintStatus(player),player.emap>0?'Mappa aggressiva · '+(player.emap>1?player.emap+' giri':'1 giro'):''].filter(Boolean).join(' · ');
  else if(state==='race'&&!player.finished&&!SESSION&&((player.tlWarn|0)>0||(player.sg|0)>0)) stx='<span class="warn">Limiti della pista · avvisi '+(player.tlWarn|0)+'/'+TL_MAX_WARN+(player.sg?' · stop and go '+player.sg+'/'+SG_MAX:'')+'</span>';
  else if(state==='race'&&!player.finished&&(player.boost>0||player.tow)) stx=[player.boost>0?'Boost +'+player.boost+'%':'',player.tow?'Scia':''].filter(Boolean).join(' · ');
  if(SC&&SC.ghost) stx=stx.replace('Safety car','Giro di lancio');   // piste senza safety car: stesse regole, ma non c’è
  if(hud.status._v!==stx){hud.status.innerHTML=stx; hud.status._v=stx;}
  boardT-=dt; if(boardT<=0){boardT=0.25; hud.board.innerHTML=gapsHTML(); if(endShown&&finLive) $('finList').innerHTML=standingsHTML(true);}
}
// Luna Park: sei l’ultimo in gara e al prossimo passaggio del primo verresti eliminato
function koRisk(st){
  if(!knockoutOn()||state!=='race'||player.out||player.finished||finishCount>0||chequered||(!TIMED&&LAPS-st[0].laps<=1)) return false;
  const live=st.filter(c=>!c.out&&!c.gone&&!c.finished); return live.length>MAP.knockout&&live[live.length-1]===player;
}
function gapStr(a,b){
  if(!a.finished&&!b.finished){
    const d=(a.laps*N+a.progress)-(b.laps*N+b.progress);
    if(d>=N){const g=Math.floor(d/N); return g+(g>1?' giri':' giro');}
  }
  const k=Math.min(a.laps,b.laps);
  if(k<1||a.cross[k]==null||b.cross[k]==null) return null;
  return (b.cross[k]-a.cross[k]).toFixed(2);
}
function gapsHTML(){
  if(SESSION) return sessionBoardHTML();
  const st=standings(), pi=st.indexOf(player);
  const last=c=>c.lapTimes.length?fmt(c.lapTimes[c.lapTimes.length-1]):'–';
  const stat=c=>c.out?(c.dsq?'sq.':c.elim?'elim.':'rit.'):c.pit?'box':null;
  const fmtG=(g,sign)=>g==null?'–':sign+g;
  const row=(i,val,me)=>{const c=st[i];return '<li class="'+(me?'me':'')+'"><i style="background:'+c.col.body+'"></i>'+(i+1)+'. '+nameOf(c)+'<span>'+val+'</span></li>';};
  let h='<li class="hd">Posizioni</li>';
  if(pi>0){
    let lv=stat(st[0])||last(st[0]);
    if(pi===1&&!stat(st[0])){const g=gapStr(st[0],player); if(g!=null) lv+=' −'+g;}
    h+=row(0,lv,false);
    if(pi>1) h+=row(pi-1,stat(st[pi-1])||fmtG(gapStr(st[pi-1],player),'−'),false);
  }
  h+=row(pi,stat(player)||last(player),true);
  if(pi<st.length-1) h+=row(pi+1,stat(st[pi+1])||fmtG(gapStr(player,st[pi+1]),'+'),false);
  return h;
}

function showFinish(){
  if(GP){ gpRaceFinish(); return; }
  endShown=true; finLive=true;
  $('againBtn').textContent='Corri di nuovo'; $('gpNext').hidden=true; $('gpTyreBox').hidden=true; $('hofEntry').hidden=true; $('pickFin').hidden=true;
  SAVE.played[MAP.id]=true; store();
  // vittoria in una gara singola: conta per gli sblocchi (pista, gara, difficoltà)
  let unl=[];
  const iWon=!player.out&&player.finishPos===1;
  if(!CH){ const before=unlockSet();
    if(iWon&&!LIC) recordWin(MAP.id,MODE_KEY,diffSel);
    countRun(MODE_KEY,diffSel);
    if(LIC&&!LIC.done) licResult(iWon);
    unl=newUnlocks(before); }
  $('finSub').textContent=CH?'Classic · gara '+(raceRound+1)+' di '+chLen(CH)+' · '+MAP.name:(LIC?'Gara licenza '+licName()+' · ':'')+MAP.name+' · '+modeName(MODE_KEY)+' · '+DIFFS[LIC?LIC.diff:diffSel].name;
  $('finTitle').textContent=player.elim?'Eliminato':player.out?(player.dsq?'Bandiera nera':player.engine?'Motore rotto':'Auto distrutta'):(player.finishPos===1?'Vittoria!':'Traguardo!');
  $('finText').innerHTML=(player.elim?'Eri ultimo quando il primo ha chiuso il giro: eliminato al giro '+player.elimLap+(TIMED?'':' di '+LAPS)+', '+player.elimPos+'° in quel momento.':player.out
    ?(player.dsq?'Squalificato al giro ':'Ritirata al giro ')+lapLabel(player)+(TIMED?'.':' di '+LAPS+'.')
    :player.finishPos+'° posto in '+fmt(player.finishTime)+' · giro migliore '+fmt(player.best)+' · soste ai box '+player.stops)
    +(redEnd?' · gara chiusa con la bandiera rossa per doppia pioggia':'')
    +(raceNewRecord?' · nuovo record del giro!':'')
    +(CH?' Le auto ancora in pista vengono classificate nella posizione in cui si trovano quando assegni i punti.':'')
    +(LIC?(iWon?' Licenza '+licName()+' superata!'+(LIC.diff==='gold'&&!LIC.intl?' ('+Math.min(licWon('gold'),PLAT_WINS)+'/'+PLAT_WINS+' per la Platinum)':'')
      :(LIC.intl?' Licenza non superata: puoi riprovare finché i GP internazionali sono aperti.':' Licenza non superata: per riprovare corri altre '+LIC_RUNS+' gare '+DIFFS[LIC.diff].name+'.')):'')
    +(unl.length?' Sbloccato: '+unl.join(', ')+'.':'');
  $('finList').innerHTML=standingsHTML(true);
  $('finListLbl').hidden=true; $('finList2Lbl').hidden=true; $('finList2').hidden=true;
  $('againBtn').hidden=!!CH||!!LIC; $('menuBtn').hidden=!!CH;
  $('champNext').hidden=!CH; $('champGo').hidden=true; $('champMenu').hidden=true;
  $('finish').hidden=false;
}

const drops=[]; for(let i=0;i<320;i++) drops.push({x:Math.random(),y:Math.random(),s:0.7+Math.random()*0.6,l:0.02+Math.random()*0.03});

function update(dt){
  if(state==='countdown'){
    const prev=Math.ceil(countdown); countdown-=dt; const now=Math.ceil(countdown);
    if(countdown<=0){state='race'; goT=raceTime; showMsg('Via!',0.9); sfxBeep(880,0.35);}
    else{ if(now!==prev||msgT<=0) showMsg(String(now),1.1); if(now!==lastBeep){lastBeep=now; sfxBeep(440,0.14);} }
  }
  if(state==='race'){
    raceTime+=dt;
    if(TIMED&&!timeUpShown&&raceTime>=RACE_SECS){timeUpShown=true; showMsg('Tempo scaduto: ultimo giro del leader',2.4,true);}
    ORDER=standings();
    const span=Math.max(1,ORDER.length-1);   // boost proporzionale: 1° 0%, ultimo +14%
    ORDER.forEach((c,i)=>{c.pos=i+1; c.boost=(!SESSION&&!c.out&&!c.finished)?Math.round(BOOST_MAX*i/span):0;});
  }

  if(state==='redflag'&&RED&&!RED.done) rollTick(dt);   // prima tutti ai box, poi il tempo per le gomme
  else if(state==='redflag'){ redT-=dt; if(redT<=0){ showMsg('Ripartenza dalla griglia',1.2,true); restartFromGrid(); } }
  if(state==='race'||state==='countdown'||state==='redflag'){
    updateTow();
    const sub=2, h=dt/sub;
    for(let s=0;s<sub;s++){
      for(const c of cars){
        const ctrl=(c===player&&!c.finished&&!c.out&&!autoSC)?playerCtrl():aiControl(c,h);
        if(RED&&!c.out) continue;   // bandiera rossa: le auto le muove il corteo (js/regole.js)
        physics(c,ctrl,h);
        if(c.blink>0) c.blink-=h;
      }
      if(!RED) collideCars();
    }
  }
  if(state==='race') windTick(dt);
  knockoutTick();
  if(SESSION&&state==='race') sessionTick();
  if(state==='race') for(const c of cars) stintTick(c);
  if(state==='race'&&!SESSION) checkPileup(dt);
  // registrazione del fantasma (posizioni del giro in corso, 20 al secondo)
  if(state==='race'&&player&&!player.finished&&!player.out){
    ghostAcc+=dt;
    while(ghostAcc>=GHOST_DT){ghostAcc-=GHOST_DT; ghostRec.push(Math.round(player.x),Math.round(player.y),dirOf(player.a));}
    if(ghostRec.length>3*20*600) ghostRec.length=0;
  }

  // safety car: chi va sotto i 30 km/h si può superare
  // (non nei primi secondi di una partenza lanciata: lì sono tutte ferme)
  if(SC&&state==='race'&&!(raceTime<SC.rollT)) for(const c of cars) if(!c.pit&&!c.out&&!c.gone&&Math.hypot(c.vx,c.vy)<SC_SLOW) c.slowAt=raceTime;
  // sorpasso in regime di safety car: bandiera bianca e nera e stop ai box obbligatorio
  if(SC&&state==='race'&&player&&!player.out&&!player.finished&&!player.pit&&!player.penalty){
    const ahead=new Set(cars.filter(c=>c!==player&&score(c)>score(player)));
    const live=c=>!c.pit&&!c.out&&!c.gone&&!c.finished;
    if(scAhead&&!scFree()){   // nei primi 3 secondi si può ancora superare: si riparte dall’ordine di quel momento
      // ti ha passato un’auto: hai 3 secondi per riprenderti la posizione senza penalità
      for(const c of ahead) if(!scAhead.has(c)&&live(c)&&!scPassOk(c,player,3)){ scPassed.set(c,raceTime); showMsg(c.name+' ti ha superato: riprendi la posizione entro '+SC_GRACE+' s',2.2,true); }
      for(const c of scAhead) if(!ahead.has(c)&&live(c)){
        const t=scPassed.get(c); scPassed.delete(c);
        if(t!=null&&raceTime-t<=SC_GRACE){ showMsg('Posizione su '+c.name+' recuperata: nessuna penalità',1.8,true); continue; }
        if(scPassOk(player,c,3)){ if(scSlow(c,3)) showMsg(c.name+' sotto i 30 km/h: sorpasso consentito',1.8,true); continue; }
        stopGo(player,SC.ghost?'sorpasso nel giro di lancio':'sorpasso con la safety car'); break;
      }
    }
    for(const [c,t] of scPassed) if(raceTime-t>SC_GRACE||!ahead.has(c)) scPassed.delete(c);
    scAhead=player.penalty?null:ahead;
  } else { scAhead=null; scPassed.clear(); }

  if(SC&&state==='race'){
    const lead=ORDER.find(c=>!c.out&&!c.gone);
    if(lead){
      const g=relS(SC.s-carS(lead)), f0=relS(SC.s-S[F]);
      SC.s+=(g>380?140:g<130?SC_SPEED+70:SC_SPEED)*dt;
      if(g<40) SC.s=carS(lead)+80;
      const f1=relS(SC.s-S[F]); if(f0<0&&f1>=0&&f1-f0<L/4) SC.crossed=true;   // da qui le doppiate possono sdoppiarsi
      scUnlap(lead); scExtra(lead);
      if(lead.laps>=scRestartLap()) endSC();
    }
  }
  if(autoSC) autoSCCheck();
  // pioggia e previsioni
  if(state==='race'){
    if(SESSION&&SESSION.kind==='quali') leadProg=(SESSION.clock0+raceTime)/60*N;   // qualifiche: 1 minuto vale 1 giro
    else { leadProg=0; for(const c of cars) leadProg=Math.max(leadProg,c.laps*N+c.progress); }
    const inP=p=>!!p&&leadProg>=p.start&&leadProg<p.end;
    const a=inP(rainPlan), act=trackRain.filter(inP), tr=act[0], b=act.length>0;
    {
      const now=a||b, heavy=(a?1:0)+act.length>=2;
      if(now!==raining){raining=now; showMsg(now?(b&&!a?'Inizia a piovere · '+unitTxt(tr.laps):'Inizia a piovere'):'Smette di piovere',2.2,true);
        if(now&&MAP.rain&&MAP.rain.scOnRain&&!SESSION&&!chequered) setTimeout(()=>deploySC({name:'pioggia'}),900);}   // regola della pista: con la pioggia entra la safety car
      if(heavy!==heavyRain&&heavy&&SESSION&&SESSION.kind==='quali') qualiRedFlag();   // qualifiche: bandiera rossa
      else if(heavy!==heavyRain||(rainStart&&heavy)){heavyRain=heavy; rainStart=false;
        // seconda pioggia iniziata nello stesso giro della prima: entra la safety car e chi ha le gomme da asciutto può guidare fino al cambio gomme
        const lapOf=p=>Math.floor(p.start/N), starts=[a?rainPlan:null,...act].filter(Boolean).map(lapOf);
        const sameLap=starts.some((l,i)=>starts.indexOf(l)!==i);
        // regola della pista "scOnDouble" (Costa): sempre, e se la safety car è già in pista resta fuori almeno un giro intero
        const always=!!(MAP.rain&&MAP.rain.scOnDouble);
        const first=ORDER.find(c=>!c.out&&!c.gone);
        if(heavy&&always&&!SESSION&&first&&(finishCount>0||lastLap(first))){ redFlagEnd(); }   // all’ultimo giro la gara finisce qui
        else if(heavy&&(sameLap||always)&&!SESSION&&!chequered){
          const had=!!SC; deploySC({name:'doppia pioggia'});
          if(SC){ SC.rain=true; rainNeutral=true; const ld=ORDER.find(c=>!c.out&&!c.gone); if(had&&always&&ld) SC.endLaps=Math.max(SC.endLaps,ld.laps+2); }
          else rainNeutral=false;
        }
        if(!redEnd) showMsg(heavy?(rainNeutral?'Doppia pioggia! Safety car: rientra a cambiare le gomme':'Doppia pioggia! Con le gomme da asciutto non si sterza'):'La pioggia cala',2.6,true);}
    }
    if(NEUTRAL&&!NEUTRAL.done&&!chequered&&leadProg>=NEUTRAL.at){
      NEUTRAL.done=true; const z=ZONES.length?ZONES[(Math.random()*ZONES.length)|0]:{name:'incidente'};
      if(NEUTRAL.sc) deploySC(z,MAP.scLaps); else if(Math.random()<0.75) deploySC(z); else redFlag(z);
    }
    if(raceTime>1.2) for(const f of forecasts){
      if(f.done) continue;
      if(!f.issued&&leadProg>=f.rainAt-2*N){f.issued=true; f.k=fcLaps(f); showMsg('Meteo: pioggia in arrivo '+inLaps(f.k),2.4,true);}
      else if(f.issued){
        const k=fcLaps(f); if(k!==f.k){f.k=k; if(k===1&&leadProg<f.rainAt) showMsg('Meteo: pioggia in arrivo '+inLaps(1),2,true);}
        if(leadProg>=f.rainAt){f.done=true; if(!f.real) showMsg('Il meteo aveva sbagliato: niente pioggia',2.2,true);}
      }
    }
  }
  rainLevel+=((raining?1:0)-rainLevel)*Math.min(1,dt*0.35);
  heavyLevel+=((heavyRain?1:0)-heavyLevel)*Math.min(1,dt*0.5);
  for(const d of drops){d.y+=d.s*dt*1.7; d.x-=d.s*dt*0.35; if(d.y>1){d.y-=1.05;d.x=Math.random()*1.2;} if(d.x<-0.1)d.x+=1.2;}

  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;if(p.life<=0){particles.splice(i,1);continue;}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.94;p.vy*=0.94;}

  const camCar=player&&!player.gone?player:(state!=='intro'?ORDER.find(c=>!c.gone&&!c.out):null);
  if(camCar){
    const tx=camCar.x+camCar.vx*0.35, ty=camCar.y+camCar.vy*0.35, k=Math.min(1,dt*4);
    cam.x+=(tx-cam.x)*k; cam.y+=(ty-cam.y)*k;
  }
  const base=Math.max(0.55,Math.min(1.25,Math.min(cssW,cssH)/760));
  const sp=player?Math.hypot(player.vx,player.vy):0;
  const tz=base*(1-0.12*Math.min(1,sp/VMAX));
  cam.zoom+=(Math.max(tz,cssW/W,cssH/H)-cam.zoom)*Math.min(1,dt*2);
  cam.shake*=Math.exp(-dt*8);

  if(msgT>0){msgT-=dt; if(msgT<=0) msgEl.textContent='';}
  if(state==='race'&&player&&!player.finished&&!player.out&&player.wrongT>0.8&&msgT<=0){msgEl.textContent='Contromano!';msgEl.classList.add('small');}
  else if(msgT<=0) msgEl.textContent='';

  if(player&&!SESSION&&state==='race'&&(player.finished||player.out)){
    endT+=dt;
    if(!endShown&&endT>1.8) showFinish();
  }
  updateHud(dt);
}

const airH=c=>c.air>0&&c.airMax?Math.sin(Math.PI*(1-c.air/c.airMax)):0;
// notte: un velo scuro con i buchi dei lampioni e dei fari, poi gli aloni colorati di lampioni, lanterne e insegne
const nightCv=document.createElement('canvas'), nctx=nightCv.getContext('2d');
function lightHole(g,x,y,r,a){
  const gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(0,0,0,'+a+')'); gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr; g.fillRect(x-r,y-r,2*r,2*r);
}
function drawNight(left,top,vw,vh,scale,list){
  // il buio è tutto sfumato: basta calcolarlo a mezza risoluzione
  const nw=Math.ceil(cv.width/2), nh=Math.ceil(cv.height/2), ns=scale/2;
  if(nightCv.width!==nw||nightCv.height!==nh){ nightCv.width=nw; nightCv.height=nh; }
  const g=nctx, inV=(x,y,r)=>x>left-r&&x<left+vw+r&&y>top-r&&y<top+vh+r;
  g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.clearRect(0,0,nightCv.width,nightCv.height);
  g.fillStyle=MAP.nightShade||'rgba(5,7,26,.84)'; g.fillRect(0,0,nightCv.width,nightCv.height);
  g.setTransform(ns,0,0,ns,-left*ns,-top*ns); g.globalCompositeOperation='destination-out';
  for(const l of NIGHT_L) if(inV(l.x,l.y,l.r)) lightHole(g,l.x,l.y,l.r,l.lamp?0.8:0.6);
  const beams=list.filter(c=>!c.out&&!c.gone).map(c=>({x:c.x,y:c.y,a:c.a}));
  const scS=scDrawS(); if(scS!=null){const p=pointAt(scS,0); beams.push({x:p.x,y:p.y,a:Math.atan2(T[p.i].ty,T[p.i].tx)});}
  for(const b of beams){
    g.save(); g.translate(b.x,b.y); g.rotate(b.a); g.drawImage(BEAM,-70,-200,460,400); g.restore();
  }
  g.globalCompositeOperation='source-over';
  ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(nightCv,0,0,nw*2,nh*2);
  ctx.setTransform(scale,0,0,scale,-left*scale,-top*scale); ctx.globalCompositeOperation='lighter';
  for(const l of NIGHT_L){ if(!inV(l.x,l.y,l.r)) continue; const r=l.lamp?l.r*0.45:l.r*0.7;
    const gr=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,r); gr.addColorStop(0,l.c); gr.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=gr; ctx.fillRect(l.x-r,l.y-r,2*r,2*r); }
  ctx.globalAlpha=0.15;   // luce calda dei fari sulla strada
  for(const b of beams){ ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.a); ctx.drawImage(BEAM_LIT,-70,-200,460,400); ctx.restore(); }
  for(const c of list){ if(c.out||c.gone) continue; const r=c.braking?30:16;
    ctx.globalAlpha=c.braking?0.8:0.45; ctx.drawImage(TAIL,c.x-Math.cos(c.a)*21-r,c.y-Math.sin(c.a)*21-r,2*r,2*r); }
  ctx.globalAlpha=1;
  ctx.globalCompositeOperation='source-over';
}
function render(){
  const scale=cam.zoom*dpr, vw=cv.width/scale, vh=cv.height/scale;
  const sx=(Math.random()-.5)*cam.shake, sy=(Math.random()-.5)*cam.shake;
  let left=Math.max(0,Math.min(W-vw,cam.x-vw/2+sx)), top=Math.max(0,Math.min(H-vh,cam.y-vh/2+sy));
  const now=performance.now()/1000;

  ctx.setTransform(1,0,0,1,0,0); ctx.imageSmoothingEnabled=!fxLow;
  ctx.drawImage(wc,left*WRES,top*WRES,vw*WRES,vh*WRES,0,0,cv.width,cv.height); ctx.imageSmoothingEnabled=true;
  ctx.setTransform(scale,0,0,scale,-left*scale,-top*scale);

  drawGlints(ctx,left,top,vw,vh,now);

  for(const p of particles){
    if(p.x<left-40||p.x>left+vw+40||p.y<top-40||p.y>top+vh+40) continue;
    ctx.globalAlpha=Math.max(0,p.life/p.max)*0.55; ctx.fillStyle=p.color;
    const s=p.size*(1.6-p.life/p.max); ctx.beginPath(); ctx.arc(p.x,p.y,s*0.62,0,Math.PI*2); ctx.fill();
    if(s>5){ ctx.globalAlpha*=0.4; ctx.beginPath(); ctx.arc(p.x,p.y,s*1.05,0,Math.PI*2); ctx.fill(); }   // sbuffo sfumato
  }
  ctx.globalAlpha=1;

  // fantasma del giro migliore su questa pista
  let ghost=null;
  const G=MAP&&SAVE.ghosts[MAP.id];
  if(G&&player&&!player.standing&&!player.finished&&!player.out&&state==='race'){
    const f=(raceTime-player.lapStart)/GHOST_DT, i=Math.floor(f), d=G.d;
    if(i>=0&&i*3+5<d.length){const u=f-i; ghost={x:d[i*3]+(d[i*3+3]-d[i*3])*u,y:d[i*3+1]+(d[i*3+4]-d[i*3+1])*u,dir:d[i*3+2]};
      ctx.globalAlpha=0.45; paintCar(ctx,GHOST_SPR,ghost.x,ghost.y,ghost.dir/DIRS*Math.PI*2,1,0,false); ctx.globalAlpha=1;}
  }

  const vis=c=>!c.gone&&c.x>left-60&&c.x<left+vw+60&&c.y>top-60&&c.y<top+vh+60;
  const drawList=cars.filter(vis).sort((a,b)=>(a===player)-(b===player));
  for(const c of drawList){
    const k=c.sink>0?Math.max(0.2,c.sink/0.9):1, h=airH(c);   // in volo l’ombra si allontana
    paintShadow(ctx,c.x+4+h*30,c.y+5+h*36,c.a,k,1-0.4*h);
  }
  for(const c of drawList){
    if(c.blink>0&&Math.floor(c.blink*12)%2) continue;
    const k=c.sink>0?Math.max(0.2,c.sink/0.9):1;
    ctx.globalAlpha=c.out?(c.hold?1:Math.max(0,1-Math.max(0,c.outT-(c.engine?5:2)))):k;
    paintCar(ctx,c.spr,c.x,c.y,c.a,k*(1+0.4*airH(c)),c.steer||0,c.braking&&!c.out&&!c.pit);   // in volo l’auto sembra più grande
    if(c.out&&!c.elim){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a);ctx.fillStyle='rgba(20,15,10,.6)';ctx.beginPath();ctx.roundRect(-20,-10,40,20,4);ctx.fill();ctx.restore();}
    ctx.globalAlpha=1;
  }
  const scS=scDrawS();
  if(scS!=null){
    const p=pointAt(scS,0), a=Math.atan2(T[p.i].ty,T[p.i].tx);
    paintShadow(ctx,p.x+4,p.y+5,a,1,1); paintCar(ctx,SC_SPR,p.x,p.y,a,1,0,false);
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(a);
    ctx.fillStyle=(Math.floor(performance.now()/180)%2)?'#ff8a1c':'#ffd23f'; ctx.fillRect(-6,-8,6,16); ctx.restore();
  }
  if(player&&!player.gone){
    const x=Math.round(player.x), y=Math.round(player.y)-34;
    ctx.fillStyle='#000'; ctx.beginPath(); ctx.moveTo(x-9,y-3); ctx.lineTo(x+9,y-3); ctx.lineTo(x,y+9); ctx.fill();
    ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.moveTo(x-6,y-1); ctx.lineTo(x+6,y-1); ctx.lineTo(x,y+6); ctx.fill();
  }

  if(!fxLow) drawClouds(ctx,left,top,vw,vh,now);
  if(MAP.night) drawNight(left,top,vw,vh,scale,drawList);
  if(MAP.aurora) drawAurora(ctx,cv.width,cv.height,now);
  if(WIND) drawWind(ctx,cv.width,cv.height,scale);

  if(rainLevel>0.01){
    ctx.setTransform(1,0,0,1,0,0);
    ctx.fillStyle='rgba(22,32,58,'+(0.3*rainLevel+0.15*heavyLevel).toFixed(3)+')'; ctx.fillRect(0,0,cv.width,cv.height);
    ctx.strokeStyle='rgba(205,220,245,'+(0.6*rainLevel).toFixed(3)+')'; ctx.lineWidth=1.5*dpr*(1+heavyLevel); ctx.beginPath();
    const n=Math.floor(drops.length*rainLevel), cw=cv.width, ch=cv.height;
    for(let i=0;i<n;i++){const d=drops[i],x=d.x*cw,y=d.y*ch; ctx.moveTo(x,y); ctx.lineTo(x+d.l*0.22*ch,y-d.l*ch);}
    ctx.stroke();
  }

  if(!fxLow){ ctx.setTransform(1,0,0,1,0,0); drawVignette(ctx,cv.width,cv.height); }

  const md=mini.width/MW;
  mctx.setTransform(md,0,0,md,0,0); mctx.imageSmoothingEnabled=false;
  mctx.drawImage(mbg,0,0);
  if(engineOn()&&state!=='intro'){ mctx.strokeStyle='rgba(255,138,28,.85)'; mctx.lineWidth=1.5;
    for(const z of ZONES){mctx.beginPath(); mctx.arc(z.x*MS,z.y*MS,z.r*MS,0,Math.PI*2); mctx.stroke();} }
  if(scS!=null){const p=pointAt(scS,0); mctx.fillStyle='#000'; mctx.fillRect(p.x*MS-3,p.y*MS-3,6,6); mctx.fillStyle='#fff'; mctx.fillRect(p.x*MS-2,p.y*MS-2,4,4);}
  if(ghost){mctx.strokeStyle='#9fe6ff'; mctx.lineWidth=1; mctx.strokeRect(ghost.x*MS-2.5,ghost.y*MS-2.5,5,5);}
  for(const c of cars){ if(c.gone||c===player) continue;
    mctx.fillStyle=c.col.body; mctx.fillRect(c.x*MS-2,c.y*MS-2,4,4); }
  if(player&&!player.gone){
    mctx.fillStyle='#000'; mctx.fillRect(player.x*MS-4,player.y*MS-4,8,8);
    mctx.fillStyle='#ffd23f'; mctx.fillRect(player.x*MS-3,player.y*MS-3,6,6);
  }
}

// ================= avvio =================
loadTrack(MAPS[trackSel]);
updateMenu();
let last=performance.now();
function frame(t){
  if(state==='race') fxTick((t-last)/1000);
  const dt=Math.min(0.033,Math.max(0,(t-last)/1000)); last=t;
  // nel campionato, a gara finita per te, il resto del gruppo corre a velocità 4×
  // nelle sessioni a tempo senza di te (eliminato, ritirato o già rientrato) il tempo scorre 20×
  // modalità veloce dietro la safety car (tasto K): 4×
  const ff=(state==='race'&&SESSION&&(!player||player.out||player.finished))?20
    :(autoSC&&state==='race')?4
    :(state==='redflag'&&RED&&!RED.done)?4   // corteo verso i box
    :((CH||GP)&&endShown&&finLive&&state==='race'&&cars.some(c=>!c.finished&&!c.out&&!c.gone))?(GP?8:4):1;
  for(let i=0;i<ff;i++) update(dt);
  render(); audioFrame(); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
$('startBtn').disabled=false;
// @debug-hook
