// Rally 1977 · menu, sblocchi, hall of fame, pausa e utilità
// I file del gioco condividono le variabili globali: vanno caricati nell’ordine di js/avvio.js
"use strict";
// ================= menu =================
// ---- progressi e sblocchi ----
// SAVE.wins[pista][gara][difficoltà] = vittorie · gara: '3' sprint, '9' gara lunga, 'time' 24 minuti
const RACES=['3','9','time'], DLIST=['bronze','silver','gold'], WIN_ALL=6;
const won=(t,m,d)=>((((SAVE.wins||{})[t]||{})[m]||{})[d]|0)>0;
const tracksWon=(m,d)=>MAPS.filter(x=>won(x.id,m,d)).length;          // piste diverse vinte
// difficoltà: Silver dopo aver vinto in Bronze su quella pista, Gold dopo aver vinto in Silver;
// con 6 vittorie in Bronze (su piste diverse) Silver e Gold si aprono su tutte le piste per quella gara
function diffOpen(t,m,d){
  if(d==='bronze') return true;
  if(tracksWon(m,'bronze')>=WIN_ALL) return true;
  return won(t,m,d==='silver'?'bronze':'silver');
}
// gare: la 9 giri dopo aver vinto la sprint, la 24 minuti dopo aver vinto la 9 giri (stessa pista, stessa difficoltà)
const modeOpen=(t,m,d)=>m==='3'||won(t,m==='9'?'3':'9',d);
const avail=(t,m,d)=>!!SAVE.licAll[d]||(diffOpen(t,m,d)&&modeOpen(t,m,d));   // licenza: tutte le piste in quella difficoltà
function recordWin(t,m,d){
  const W=SAVE.wins||(SAVE.wins={}), a=W[t]||(W[t]={}), b=a[m]||(a[m]={});
  b[d]=(b[d]|0)+1; store();
}
// campionati (sempre in Gold)
const goldTime=()=>tracksWon('time','gold');
const classicOpen=()=>!!SAVE.licChamp.classic||goldTime()>=WIN_ALL;
const gpOpen=()=>!!SAVE.licChamp.fia||!!SAVE.classicWon||goldTime()>=MAPS.length;
const enduOpen=()=>!!SAVE.licChamp.endu||(!!SAVE.classicWon&&gpOpen()&&((SAVE.gpDone|0)>=3||!!SAVE.gpWon));
const SYD_DAYS=7, DAY=86400000;
const sydOpen=()=>!!SYDNEY&&(SAVE.sydUntil||0)>Date.now();
// ---- gara licenza ----
// Si apre dopo LIC_RUNS gare qualsiasi (contate dall’ultimo tentativo). È una gara di 24 minuti su una pista estratta a sorte,
// in una difficoltà a scelta (anche Gold). Chi vince sceglie il premio: un campionato, oppure tutte le piste (sprint, gara lunga
// e 24 minuti) nella difficoltà della licenza. Chi non vince, o abbandona, aspetta LIC_LOCK secondi di gioco effettivo
// (tempo passato a guidare: gare, prove e qualifiche, non menu né pausa).
const LIC_RUNS=3, LIC_LOCK=3*3600;
const licOpen=()=>!SAVE.lic.reward&&(SAVE.lic.runs|0)>=LIC_RUNS&&SAVE.lic.lock<=0;
if(SAVE.lic.active){ SAVE.lic.active=false; SAVE.lic.lock=LIC_LOCK; store(); }   // pagina chiusa durante la gara licenza: tentativo perso
function licRun(){ if(LIC) return; SAVE.lic.runs=Math.min(99,(SAVE.lic.runs|0)+1); store(); }   // una gara in più (le sessioni non contano)
let licSaveT=0;
function licTick(dt){   // conto alla rovescia del blocco: solo mentre si guida
  if(SAVE.lic.lock<=0||!(state==='race'||state==='countdown'||state==='redflag')) return;
  SAVE.lic.lock=Math.max(0,SAVE.lic.lock-dt);
  licSaveT+=dt; if(licSaveT>=5||SAVE.lic.lock<=0){ licSaveT=0; store(); }
}
const hm=s=>{const m=Math.ceil(s/60), h=Math.floor(m/60); return (h?h+' h ':'')+(m%60)+' min';};
function startLicense(){
  if(!licOpen()) return;
  LIC={map:MAPS[(Math.random()*MAPS.length)|0], diff:diffSel, done:false};
  SAVE.lic.active=true; SAVE.lic.runs=0; store();
  startRace();
  showMsg('Gara licenza · '+LIC.map.name,2.4,true);
}
function licResult(win){
  LIC.done=true; SAVE.lic.active=false;
  if(win) SAVE.lic.reward=LIC.diff; else SAVE.lic.lock=LIC_LOCK;
  store();
}
// premi ancora da sbloccare: tutte le piste nella difficoltà della licenza e i campionati chiusi
function licChoices(d){
  const all=MAPS.every(m=>RACES.every(r=>avail(m.id,r,d)));
  return [
    {k:'all',name:'Tutte le piste in '+DIFFS[d].name,tag:'Sprint, gara lunga e 24 minuti su ogni pista',ok:!all},
    {k:'classic',name:'Campionato Classic',tag:'9 giri su tutte le piste · Gold',ok:!classicOpen()},
    {k:'fia',name:'Campionato Gran Premio',tag:'Un weekend su ogni pista · Gold',ok:!gpOpen()},
    {k:'endu',name:'Campionato Endurance',tag:'Qualifiche, 15 giri e 24 minuti · Gold',ok:!enduOpen()}];
}
function licChoicesHTML(){
  const d=SAVE.lic.reward; if(!d) return '';
  const list=licChoices(d);
  if(!list.some(o=>o.ok)) return '<p>Hai già sbloccato tutto quello che la licenza può darti.</p><div class="btns"><button class="go sm" data-licr="none">Va bene</button></div>';
  return '<div class="opts two">'+list.map(o=>'<button class="opt" type="button" data-licr="'+o.k+'"'+(o.ok?'':' disabled')+'><b>'+o.name+'</b><em class="tag">'+(o.ok?o.tag:'Già sbloccato')+'</em></button>').join('')+'</div>';
}
function licReward(k){
  const d=SAVE.lic.reward; if(!d) return;
  const before=unlockSet();
  if(k==='all') SAVE.licAll[d]=true;
  else if(k==='classic'||k==='fia'||k==='endu') SAVE.licChamp[k]=true;
  else if(k!=='none') return;
  SAVE.lic.reward=null; store();
  const unl=newUnlocks(before);
  for(const id of ['licBox','licBanner']) $(id).hidden=true;
  if(!$('finish').hidden){
    if(unl.length) $('finText').textContent+=' Sbloccato: '+unl.join(', ')+'.';
    $('menuBtn').hidden=false; $('menuBtn').focus();
  }
  updateMenu();
}
// tutto ciò che è aperto in questo momento (per annunciare i nuovi sblocchi)
function unlockSet(){
  const out=new Set();
  for(const m of MAPS) for(const r of RACES) for(const d of DLIST) if(avail(m.id,r,d)) out.add(m.name+' · '+modeName(r)+' '+DIFFS[d].name);
  if(classicOpen()) out.add('Campionato Classic'); if(gpOpen()) out.add('Campionato Gran Premio');
  if(enduOpen()) out.add('Campionato Endurance'); if(sydOpen()) out.add('GP internazionali: '+FINALS.map(m=>m.name).join(', ')+' (7 giorni)');
  return out;
}
function newUnlocks(before){
  const now=unlockSet(), list=[...now].filter(k=>!before.has(k));
  // se si sblocca una difficoltà su tutte le piste, la si dice una volta sola
  const per={}; for(const k of list){const [tn,rest]=k.split(' · '); if(rest) (per[rest]=per[rest]||[]).push(tn);}
  const out=[];
  for(const k of list){const [tn,rest]=k.split(' · ');
    if(!rest){out.push(k); continue;}
    if(per[rest].length>1){ if(per[rest][0]===tn) out.push(rest+(per[rest].length===MAPS.length?' su tutte le piste':' su '+per[rest].length+' piste')); }
    else out.push(rest+' a '+tn);}
  return out;
}

const trackBtns=MAPS.map((m,k)=>{
  const b=document.createElement('button'); b.className='opt'; b.type='button'; b.dataset.track=k;
  const c=document.createElement('canvas'); c.width=120; c.height=90; paintMap(c.getContext('2d'),m,buildTrack(m.waypoints),120/W,2.5);
  b.appendChild(c);
  b.insertAdjacentHTML('beforeend','<b>'+m.name+'</b><small>'+m.desc+'</small><small class="rec"></small><small class="prog"></small><small class="ok"></small>');
  $('trackOpts').appendChild(b); return b;
});
{const box=$('sws');
  COLORS.forEach((col,k)=>{const b=document.createElement('button'); b.className='sw'; b.type='button';
    b.setAttribute('aria-label',col.full+' ('+col.name+')'); b.title=col.full; b.setAttribute('aria-pressed',k===0?'true':'false');
    const img=document.createElement('img'); img.alt=''; img.src=SPRITES[k][24].toDataURL(); b.appendChild(img);
    b.addEventListener('click',()=>{colorSel=k; $('colName').textContent=col.name;
      box.querySelectorAll('.sw').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));});
    box.appendChild(b);});}
const press=(list,on)=>list.forEach(o=>o.setAttribute('aria-pressed',o===on?'true':'false'));
let loadTimer=0;
const CHAMPS=['classic','fia','endu','lic'];   // scelte senza pista (la licenza la estrae a sorte)
// GP internazionali: uno per ogni pista finale (sel = 'intl:'+id). Si aprono tutti insieme vincendo l’Endurance
const intlSel=v=>typeof v==='string'&&v.startsWith('intl:'), intlMap=v=>FINALS.find(m=>'intl:'+m.id===v)||SYDNEY;
const intlBtns=FINALS.map(m=>{
  const b=document.createElement('button'); b.className='opt'; b.type='button'; b.dataset.laps='intl:'+m.id; b.setAttribute('aria-pressed','false');
  b.innerHTML='<b><span class="lf">GP </span>'+m.name+'</b><small class="lk"></small><i class="ic ic-lock"></i>';
  $('licBtn').before(b); return b;
});
document.addEventListener('click',e=>{
  const lr=e.target.closest('[data-licr]'); if(lr){ if(!lr.disabled) licReward(lr.dataset.licr); return; }
  const b=e.target.closest('.opt'); if(!b||b.disabled) return;
  if(b.dataset.track!=null){
    trackSel=+b.dataset.track; SAVE.track=trackSel; store(); press(trackBtns,b);
    clearTimeout(loadTimer); loadTimer=setTimeout(()=>{if(state==='intro'&&MAPS[trackSel].id!==MAP.id) loadTrack(MAPS[trackSel]);},30);
  } else if(b.dataset.laps){
    const v=b.dataset.laps; sel=CHAMPS.includes(v)||v==='time'||intlSel(v)?v:+v;
    press(document.querySelectorAll('[data-laps]'),b);
  } else {
    if(b.dataset.tyre) tyreSel=b.dataset.tyre;
    if(b.dataset.diff){ diffSel=diffKey(b.dataset.diff); SAVE.diff=diffSel; store(); }
    if(b.dataset.gptyre&&GP) GP.tyreNext=b.dataset.gptyre;
    press(b.parentElement.querySelectorAll('.opt'),b);
  }
  updateMenu();
});
const raceSel=()=>!CHAMPS.includes(sel)&&!intlSel(sel);
const lockMsg={
  '9':'Vinci la Sprint (3 giri) su questa pista in questa difficoltà',
  time:'Vinci la Gara lunga (9 giri) su questa pista in questa difficoltà'};
function updateMenu(){
  const tid=MAPS[trackSel].id, sk=String(sel);
  // gare: una gara è selezionabile se è aperta su questa pista almeno in una difficoltà
  for(const r of RACES){
    const btn=document.querySelector('[data-laps="'+r+'"]'), any=DLIST.some(d=>avail(tid,r,d));
    btn.disabled=!any;
    $('lock'+r).textContent=any?(r==='time'?'24 minuti · 2 auto per squadra':r+' giri · 1 auto per squadra'):lockMsg[r];
  }
  if(raceSel()&&!DLIST.some(d=>avail(tid,sk,d))){ sel=3; }
  // campionati
  const g6=Math.min(goldTime(),WIN_ALL);
  $('classicBtn').disabled=!classicOpen();
  $('classicLock').textContent=classicOpen()?'9 giri su tutte le '+MAPS.length+' piste · 1 auto per squadra · Gold'
    :'Vinci 6 gare da 24 minuti in Gold (piste diverse) · '+g6+'/'+WIN_ALL;
  $('fiaBtn').disabled=!gpOpen();
  $('fiaLock').textContent=gpOpen()?'Un weekend su ogni pista: prove, qualifiche, sprint e gara di 15 giri · 2 auto per squadra · Gold'
    :'Vinci il Classic, oppure le gare da 24 minuti in Gold su tutte le piste · '+goldTime()+'/'+MAPS.length;
  $('enduBtn').disabled=!enduOpen();
  $('enduLock').textContent=enduOpen()?'Su ogni pista: qualifiche, gara di 15 giri e gara di 24 minuti · 2 auto per squadra · Gold'
    :'Vinci il Classic e corri il Gran Premio fino in fondo 3 volte (o vincilo) · Classic '+(SAVE.classicWon?'✓':'✗')+' · Gran Premio '+(SAVE.gpWon?'vinto':Math.min(SAVE.gpDone|0,3)+'/3');
  const so=sydOpen();
  {const u=new Date(SAVE.sydUntil||0), two=n=>String(n).padStart(2,'0');
  for(const b of intlBtns){ b.disabled=!so;
    b.querySelector('.lk').textContent=so?'Aperto fino al '+two(u.getDate())+'/'+two(u.getMonth()+1)+' ore '+two(u.getHours())+':'+two(u.getMinutes())+' · tentativi illimitati · sprint 15 giri, gara 40 giri · chi vince entra nella hall of fame'
      :'Vinci il campionato Endurance: i GP internazionali restano aperti '+SYD_DAYS+' giorni (ogni nuova vittoria li fa ripartire)'; }}
  const lo=licOpen(), ls=SAVE.lic; $('licBtn').disabled=!lo;
  $('licLock').textContent=ls.reward?'Licenza superata: scegli il premio qui sopra'
    :ls.lock>0?'Non superata: riprova tra '+hm(ls.lock)+' di gioco (in pista, pause e menu esclusi)'
    :lo?'24 minuti su una pista a sorte, in qualunque difficoltà (anche Gold). Vinci e sblocca un campionato o tutte le piste in quella difficoltà. Se perdi o abbandoni: 3 ore di gioco prima di riprovare'
    :'Corri '+LIC_RUNS+' gare qualsiasi · '+Math.min(ls.runs|0,LIC_RUNS)+'/'+LIC_RUNS;
  $('licBanner').hidden=!ls.reward;   // premio non ancora scelto (es. pagina chiusa sulla schermata finale)
  if(ls.reward){ $('lbText').textContent='Hai superato la licenza in '+DIFFS[ls.reward].name+': scegli il premio.'; $('lbChoices').innerHTML=licChoicesHTML(); }
  for(const [k,ok] of [['classic',classicOpen()],['fia',gpOpen()],['endu',enduOpen()],['lic',lo]]) if(!ok&&sel===k) sel=3;
  if(intlSel(sel)&&!so) sel=3;
  press(document.querySelectorAll('[data-laps]'),document.querySelector('[data-laps="'+sel+'"]'));
  const lic=sel==='lic', champ=!raceSel()&&!lic, syd=intlSel(sel);
  $('trackBlock').hidden=champ||lic; $('tyreBlock').hidden=champ&&sel!=='classic';
  $('startBtn').textContent=sel==='classic'?'Inizia il Classic':sel==='fia'?'Inizia il Gran Premio':sel==='endu'?'Inizia l’Endurance':syd?'Corri a '+intlMap(sel).name:lic?'Corri per la licenza':'Parti';
  // difficoltà: nei campionati sempre Gold; nelle gare solo quelle sbloccate su questa pista
  const mk=String(sel);
  if(raceSel()&&!avail(tid,mk,diffSel)){ const ok=DLIST.filter(d=>avail(tid,mk,d)); diffSel=ok[ok.length-1]||'bronze'; }
  document.querySelectorAll('[data-diff]').forEach(b=>{b.disabled=champ?b.dataset.diff!=='gold':lic?false:!avail(tid,mk,b.dataset.diff);});
  press(document.querySelectorAll('[data-diff]'),document.querySelector('[data-diff="'+(champ?'gold':diffSel)+'"]'));
  $('diffNote').textContent=champ?'I campionati e i GP internazionali si corrono sempre in Gold.'
    :lic?'La licenza si corre nella difficoltà che scegli, anche Gold: se vinci, il premio “tutte le piste” vale in questa difficoltà.'
    :'Silver si apre vincendo in Bronze su questa pista, Gold vincendo in Silver. Con '+WIN_ALL+' vittorie in Bronze su piste diverse (in questa gara: '+Math.min(tracksWon(mk,'bronze'),WIN_ALL)+'/'+WIN_ALL+') Silver e Gold si aprono su tutte le piste.';
  // Salina: in partenza solo morbide (nei campionati la regola vale lo stesso, sulla sola Salina)
  {const so=raceSel()&&!!MAPS[trackSel].softOnly, hb=document.querySelector('#tyreBlock [data-tyre="hard"]');
   hb.disabled=so; if(so&&tyreSel==='hard'){ tyreSel='soft'; }
   press(document.querySelectorAll('#tyreBlock [data-tyre]'),document.querySelector('#tyreBlock [data-tyre="'+tyreSel+'"]'));}
  const rk=String(sel==='classic'?9:sel==='fia'||sel==='endu'?'gp':sel);
  const L1={bronze:'B',silver:'S',gold:'G'};
  trackBtns.forEach((b,k)=>{const m=MAPS[k], r=SAVE.records[m.id+':'+rk];
    {const hw=hourWeather(m); if(hw) b.querySelector('small').textContent=m.desc+' · quest’ora: '+hw.name;}
    b.querySelector('.rec').textContent=r&&r.lap?'Record '+fmt(r.lap):'Nessun record';
    b.querySelector('.prog').innerHTML=RACES.map(x=>{const w=DLIST.filter(d=>won(m.id,x,d)).map(d=>L1[d]).join('');
      return (x==='time'?'24′':x+'g')+' <i>'+(w||'–')+'</i>';}).join(' · ');
    const all=RACES.every(x=>won(m.id,x,'gold'));
    b.querySelector('.ok').textContent=all?'✓':''; b.querySelector('.ok').title=all?'Tutte le gare vinte in Gold':'';
    b.setAttribute('aria-pressed',k===trackSel?'true':'false');});
  const c=SAVE.champ;
  $('champBanner').hidden=!c;
  if(c) $('cbText').textContent='Classic in corso: gara '+(c.round+1)+' di '+chLen(c)+', '+chMap(c).name+'.';
  const f=SAVE.fia;
  $('fiaBanner').hidden=!f;
  if(f) $('fbText').textContent='Gran Premio in corso: weekend '+(f.round+1)+' di '+chLen(f)+', '+chMap(f).name+'. Il weekend riparte dalle prove libere.';
  const en=SAVE.endu;
  $('enduBanner').hidden=!en;
  if(en) $('ebText').textContent='Endurance in corso: tappa '+(en.round+1)+' di '+chLen(en)+', '+chMap(en).name+'. La tappa riparte dalle qualifiche.';
}
const allTracks=()=>MAPS.map(m=>m.id);
function newChamp(kind,fmt,per){
  return {kind,fmt,pts:'moderno',round:0,tracks:allTracks(),roster:buildRoster(per,colorSel,'gold'),diff:'gold',points:{},wins:{},best:{},last:null};
}
// GP internazionale (Sydney, Buenos Aires, Londra…): stesso formato per tutti
function startIntl(map,debug){
  GP=null; CH=null; SESSION=null; $('hof').hidden=true;
  startWeekend({map,sprint:15,final:40,sydney:true,debug});
}
const startSydney=debug=>startIntl(SYDNEY,debug);
function menuStart(){
  GP=null; SESSION=null;
  if(intlSel(sel)){ if(sydOpen()) startIntl(intlMap(sel),false); return; }
  if(sel==='fia'){ if(!gpOpen()) return; CH=newChamp('fia','gp',2); SAVE.fia=CH; store(); startWeekend(); return; }
  if(sel==='endu'){ if(!enduOpen()) return; CH=newChamp('endu','endu',2); SAVE.endu=CH; store(); startWeekend(); return; }
  if(sel==='lic'){ startLicense(); return; }
  if(sel==='classic'){ if(!classicOpen()) return; CH=newChamp('classic',9,1); SAVE.champ=CH; store(); startRace(); return; }
  CH=null;
  if(!avail(MAPS[trackSel].id,String(sel),diffSel)) return;
  startRace();
}
$('startBtn').addEventListener('click',menuStart);
// ================= hall of fame =================
function showHof(){
  const list=SAVE.hof||[];
  $('hofList').innerHTML=list.length?list.map((e,i)=>'<li><i style="background:'+COLORS[e.team].body+'"></i>'+(i+1)+'. '+e.name.replace(/[<>&]/g,'')+
    '<span>'+(e.gp?e.gp+' · ':'')+COLORS[e.team].name+(e.diff?' · '+DIFFS[diffKey(e.diff)].name:'')+' · '+e.date.split('-').reverse().join('/')+(e.time?' · '+fmt(e.time):'')+'</span></li>').join('')
    :'<li>Nessun vincitore, per ora.</li>';
  $('intro').hidden=true; $('hof').hidden=false; $('hofBack').focus();
}
$('hofBtn').addEventListener('click',showHof);
$('hofBack').addEventListener('click',()=>{$('hof').hidden=true; $('intro').hidden=false;});
$('hofSave').addEventListener('click',()=>{
  const name=$('hofName').value.trim().slice(0,18)||'Anonimo';
  (SAVE.hof=SAVE.hof||[]).push({name,gp:MAP.name,team:player.team,diff:'gold',date:new Date().toISOString().slice(0,10),time:+player.finishTime.toFixed(2)});
  store(); $('hofEntry').hidden=true; $('finText').textContent+=' '+name+' entra nella hall of fame!';
});
$('cbGo').addEventListener('click',()=>{GP=null; CH=SAVE.champ; if(CH) startRace();});
$('fbGo').addEventListener('click',()=>{CH=SAVE.fia; if(CH) startWeekend();});
$('ebGo').addEventListener('click',()=>{CH=SAVE.endu; if(CH) startWeekend();});
$('fbQuit').addEventListener('click',()=>{SAVE.fia=null; store(); updateMenu();});
$('ebQuit').addEventListener('click',()=>{SAVE.endu=null; store(); updateMenu();});
$('cbQuit').addEventListener('click',()=>{SAVE.champ=null; store(); updateMenu();});
$('againBtn').addEventListener('click',startRace);
$('menuBtn').addEventListener('click',showMenu);
$('champNext').addEventListener('click',()=>{finLive=false; awardPoints(); showChampTable();});
$('champGo').addEventListener('click',()=>{ if(CH&&(CH.kind==='fia'||CH.kind==='endu')) startWeekend(); else startRace(); });
$('champMenu').addEventListener('click',showMenu);

// ================= pausa =================
let prevState=null;
const canPause=()=>(state==='race'||state==='countdown'||state==='redflag')&&!endShown;
function pauseGame(){
  if(!canPause()) return;
  prevState=state; state='pause';
  for(const k in input) input[k]=false;
  document.querySelectorAll('#touch button').forEach(b=>b.classList.remove('on'));
  $('pauseText').textContent=GP
    ?(GP.sydney?'GP di '+MAP.name:GP.endu?'Endurance':'Gran Premio')+' a '+MAP.name+' · '+phaseLabel()+(CH?'. Se torni al menu il campionato resta salvato e '+(GP.endu?'la tappa ripartirà dalle qualifiche.':'il weekend ripartirà dalle prove libere.'):'. Se torni al menu il weekend finisce.')
    :CH
    ?'Classic, gara '+(raceRound+1)+' di '+chLen(CH)+' a '+MAP.name+'. Se torni al menu il campionato resta salvato e questa gara ripartirà dall’inizio.'
    :MAP.name+' · '+modeName(MODE_KEY)+(player&&!player.out?' · giro '+lapLabel(player)+', '+(standings().indexOf(player)+1)+'° posto':'');
  if(LIC) $('pauseText').textContent='Gara licenza a '+MAP.name+' · '+DIFFS[LIC.diff].name+'. Se torni al menu il tentativo è perso: '+hm(LIC_LOCK)+' di gioco prima di riprovare.';
  $('pRestart').hidden=!!CH||!!GP||!!LIC;
  $('pSkip').hidden=!(SESSION&&SESSION.kind==='practice');
  $('pause').hidden=false; $('resumeBtn').focus();
}
function resumeGame(){
  if(state!=='pause') return;
  state=prevState; prevState=null; $('pause').hidden=true;
  for(const k in input) input[k]=false;
}
$('pauseBtn').addEventListener('click',()=>{ if(state==='pause') resumeGame(); else pauseGame(); });
$('resumeBtn').addEventListener('click',resumeGame);
$('pRestart').addEventListener('click',startRace);
$('pSkip').addEventListener('click',()=>{$('pause').hidden=true; state=prevState; prevState=null; endSession();});
$('pMenu').addEventListener('click',()=>{$('pause').hidden=true; showMenu();});
document.addEventListener('visibilitychange',()=>{ if(document.hidden) pauseGame(); });   // cambi scheda o app: si ferma da solo

// ================= utilità =================
const msgEl=$('msg');
function showMsg(text,secs,small){msgEl.textContent=text;msgEl.classList.toggle('small',!!small);msgT=secs;}
const fmt=t=>{if(!isFinite(t))return'–';const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2);};
function puff(x,y,color,n,spd,life,size){
  for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=Math.random()*spd;
    particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life,max:life,size,color});}
  if(particles.length>900) particles.splice(0,particles.length-900);
}

