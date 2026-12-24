// Rally 1977 · menu, sblocchi, hall of fame, pausa e utilità
// I file del gioco condividono le variabili globali: vanno caricati nell’ordine di js/avvio.js
"use strict";
// ================= menu =================
// ---- progressi e sblocchi ----
// SAVE.wins[pista][gara][difficoltà] = vittorie (solo per i segni sulle piste) · gara: '3' sprint, '9' gara lunga, 'time' 24 minuti
// SAVE.runs[gara] = gare portate al traguardo (qualunque difficoltà) · SAVE.lics[difficoltà] = {n: gare in quella difficoltà
// dall’ultimo tentativo di licenza, won: licenze vinte}
const RACES=['3','9','time'], DLIST=['bronze','silver','gold'];
const RUNS_NEXT=10, LIC_RUNS=3, PLAT_WINS=5, CH_DONE_ENDU=3, TIME_CLASSIC=3;
const won=(t,m,d)=>((((SAVE.wins||{})[t]||{})[m]||{})[d]|0)>0;
if(!SAVE.runs){   // salvataggi di prima: le vittorie valgono come gare fatte
  SAVE.runs={};
  for(const r of RACES) SAVE.runs[r]=MAPS.reduce((s,m)=>s+DLIST.reduce((a,d)=>a+((((SAVE.wins||{})[m.id]||{})[r]||{})[d]|0),0),0);
}
if(!SAVE.lics) SAVE.lics={bronze:{n:0,won:0},silver:{n:0,won:0},gold:{n:0,won:0}};
if(SAVE.chDone==null) SAVE.chDone=(SAVE.gpDone|0)+(SAVE.classicWon?1:0);
delete SAVE.lic; delete SAVE.licAll; delete SAVE.licChamp;   // vecchia gara licenza
store();
const runs=m=>SAVE.runs[m]|0, licWon=d=>SAVE.lics[d].won|0;
// difficoltà: Bronze sempre; Silver con la licenza Bronze, Gold con la licenza Silver (su tutte le piste)
const diffOpen=d=>d==='bronze'||licWon(d==='silver'?'bronze':'silver')>0;
// gare: la gara lunga dopo 10 sprint, la 24 minuti dopo 10 gare lunghe (qualunque pista e difficoltà)
const modeOpen=m=>m==='3'||runs(m==='9'?'3':'9')>=RUNS_NEXT;
const avail=(t,m,d)=>diffOpen(d)&&modeOpen(m);
function recordWin(t,m,d){
  const W=SAVE.wins||(SAVE.wins={}), a=W[t]||(W[t]={}), b=a[m]||(a[m]={});
  b[d]=(b[d]|0)+1; store();
}
// una gara singola portata al traguardo (non campionati, weekend né licenze): conta per gare e licenze
function countRun(m,d){
  if(CH||GP||LIC||!RACES.includes(m)) return;
  SAVE.runs[m]=runs(m)+1; const l=SAVE.lics[d]; if(l) l.n=Math.min(99,(l.n|0)+1); store();
}
// ---- gare licenza ----
// Una per difficoltà, aperta dopo 3 gare in quella difficoltà (contate dall’ultimo tentativo). Gara lunga (9 giri)
// su una pista estratta a sorte: vincerla sblocca la difficoltà successiva (Gold: i campionati). La Bronze e la Silver
// si corrono finché non si vincono; la Gold si può ripetere: 5 vittorie danno la licenza Platinum.
const platinum=()=>licWon('gold')>=PLAT_WINS;
const licName=()=>LIC.intl?'Internazionale':DIFFS[LIC.diff].name;
const licDone=d=>d==='gold'?platinum():licWon(d)>0;
const licOpen=d=>diffOpen(d)&&!licDone(d)&&(SAVE.lics[d].n|0)>=LIC_RUNS;
const licAny=()=>DLIST.some(licOpen);
function startLicense(){
  if(!licOpen(diffSel)) return;
  LIC={map:MAPS[(Math.random()*MAPS.length)|0], diff:diffSel, done:false};
  SAVE.lics[diffSel].n=0; store();   // il tentativo si consuma alla partenza: abbandonare o chiudere vale come non superarla
  startRace();
  showMsg('Gara licenza '+DIFFS[LIC.diff].name+' · '+LIC.map.name,2.4,true);
}
// licenza Internazionale: 9 giri in Gold su un GP internazionale estratto a sorte, mentre i GP sono tutti aperti.
// Tentativi illimitati; si vince una volta sola e apre il campionato Internazionale
function startIntlLicense(){
  if(!intlLicOpen()) return;
  LIC={map:FINALS[(Math.random()*FINALS.length)|0], diff:'gold', intl:true, done:false};
  startRace();
  showMsg('Gara licenza Internazionale · '+LIC.map.name,2.4,true);
}
function licResult(win){
  LIC.done=true;
  if(LIC.intl){ if(win) SAVE.licIntl=true; }
  else if(win){ const l=SAVE.lics[LIC.diff]; l.won=(l.won|0)+1; }
  store();
}
// campionati (sempre in Gold)
const classicOpen=()=>licWon('gold')>0&&runs('time')>=TIME_CLASSIC;
const gpOpen=()=>!!SAVE.classicWon||platinum();
const enduOpen=()=>!!SAVE.gpWon||(SAVE.chDone|0)>=CH_DONE_ENDU;
const SYD_DAYS=7, DAY=86400000;
// GP internazionali: tutti insieme (SAVE.sydUntil) vincendo l’Endurance con tutte le gare, oppure uno solo a scelta
// (SAVE.intlUntil[id]) vincendo l’Endurance da 12 gare. SAVE.intlPick: scelta ancora da fare
const intlUntil=id=>Math.max(SAVE.sydUntil||0,(SAVE.intlUntil||{})[id]||0);
const intlOpen=m=>!!m&&intlUntil(m.id)>Date.now();
const allIntlOpen=()=>FINALS.length>0&&FINALS.every(intlOpen);
const intlLicOpen=()=>allIntlOpen()&&!SAVE.licIntl;
const intlChOpen=()=>allIntlOpen()&&!!SAVE.licIntl;
function pickIntl(id){
  if(!SAVE.intlPick||!FINALS.some(m=>m.id===id)) return;
  (SAVE.intlUntil=SAVE.intlUntil||{})[id]=Date.now()+SYD_DAYS*DAY; SAVE.intlPick=false; store();
}
// tutto ciò che è aperto in questo momento (per annunciare i nuovi sblocchi)
function unlockSet(){
  const out=new Set();
  for(const r of RACES) if(modeOpen(r)) out.add(modeName(r));
  for(const d of DLIST) if(diffOpen(d)) out.add('gare '+DIFFS[d].name);
  for(const d of DLIST) if(licOpen(d)) out.add('gara licenza '+DIFFS[d].name);
  if(platinum()) out.add('licenza Platinum');
  if(classicOpen()) out.add('Campionato Classic'); if(gpOpen()) out.add('Campionato Gran Premio');
  if(enduOpen()) out.add('Campionato Endurance');
  if(allIntlOpen()) out.add('GP internazionali: '+FINALS.map(m=>m.name).join(', ')+' ('+SYD_DAYS+' giorni)');
  else for(const m of FINALS) if(intlOpen(m)) out.add('GP di '+m.name+' ('+SYD_DAYS+' giorni)');
  if(intlLicOpen()) out.add('gara licenza Internazionale');
  if(intlChOpen()) out.add('Campionato Internazionale');
  return out;
}
const newUnlocks=before=>[...unlockSet()].filter(k=>!before.has(k));

const trackBtns=MAPS.map((m,k)=>{
  const b=document.createElement('button'); b.className='opt'; b.type='button'; b.dataset.track=k;
  const c=document.createElement('canvas'); c.width=120; c.height=90; paintMap(c.getContext('2d'),m,buildTrack(m.waypoints),120/(m.world?m.world[0]:6400),2.5);
  b.appendChild(c);
  b.insertAdjacentHTML('beforeend','<b>'+m.name+'</b><small>'+m.desc+'</small><small class="rec"></small><small class="prog"></small><small class="ok"></small>');
  $('trackOpts').appendChild(b); return b;
});
{const box=$('sws');
  COLORS.forEach((col,k)=>{const b=document.createElement('button'); b.className='sw'; b.type='button';
    b.setAttribute('aria-label',col.full+' ('+col.name+')'); b.title=col.full; b.setAttribute('aria-pressed',k===0?'true':'false');
    const img=document.createElement('img'); img.alt=''; img.src=carIcon(SPRITES[k]).toDataURL(); b.appendChild(img);
    b.addEventListener('click',()=>{colorSel=k; $('colName').textContent=col.name;
      box.querySelectorAll('.sw').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));});
    box.appendChild(b);});}
const press=(list,on)=>list.forEach(o=>o.setAttribute('aria-pressed',o===on?'true':'false'));
let loadTimer=0;
const CHAMPS=['classic','fia','endu','lic','intlch','intllic'];   // scelte senza pista (le licenze la estraggono a sorte)
// quante gare nei campionati Classic, Gran Premio ed Endurance: 3, 6, 12 (piste estratte a sorte) o tutte
const CH_LENS=['3','6','12','all'];
let chLenSel=CH_LENS.includes(SAVE.chLen)?SAVE.chLen:'all';
// GP internazionali: uno per ogni pista finale (sel = 'intl:'+id). Si aprono tutti insieme vincendo l’Endurance
const intlSel=v=>typeof v==='string'&&v.startsWith('intl:'), intlMap=v=>FINALS.find(m=>'intl:'+m.id===v)||SYDNEY;
const intlBtns=FINALS.map(m=>{
  const b=document.createElement('button'); b.className='opt'; b.type='button'; b.dataset.laps='intl:'+m.id; b.setAttribute('aria-pressed','false');
  b.innerHTML='<b><span class="lf">GP </span>'+m.name+'</b><small class="lk"></small><i class="ic ic-lock"></i>';
  $('licBtn').before(b); return b;
});
document.addEventListener('click',e=>{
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
    if(b.dataset.chlen){ chLenSel=b.dataset.chlen; SAVE.chLen=chLenSel; store(); }
    if(b.dataset.gptyre&&GP) GP.tyreNext=b.dataset.gptyre;
    press(b.parentElement.querySelectorAll('.opt'),b);
  }
  updateMenu();
});
const raceSel=()=>!CHAMPS.includes(sel)&&!intlSel(sel);
const lockMsg={
  '9':()=>'Corri '+RUNS_NEXT+' gare Sprint · '+Math.min(runs('3'),RUNS_NEXT)+'/'+RUNS_NEXT,
  time:()=>'Corri '+RUNS_NEXT+' gare lunghe · '+Math.min(runs('9'),RUNS_NEXT)+'/'+RUNS_NEXT};
// stato della gara licenza di una difficoltà, per il pulsante
function licState(d){
  const D=DIFFS[d].name, l=SAVE.lics[d], n=Math.min(l.n|0,LIC_RUNS)+'/'+LIC_RUNS;
  if(!diffOpen(d)) return null;
  if(d==='gold'){
    if(platinum()) return 'Gold: licenza Platinum ottenuta ('+PLAT_WINS+' vittorie)';
    return 'Gold'+(licWon('gold')?' · vinte '+licWon('gold')+'/'+PLAT_WINS+' per la Platinum':'')+(licOpen(d)?' · pronta':' · corri '+LIC_RUNS+' gare Gold · '+n);
  }
  const nx=d==='bronze'?'Silver':'Gold';
  return licWon(d)?D+': superata':D+(licOpen(d)?' · pronta: vinci e sblocchi le gare '+nx:' · corri '+LIC_RUNS+' gare '+D+' · '+n);
}
function updateMenu(){
  const tid=MAPS[trackSel].id, sk=String(sel);
  // gare: una gara è selezionabile se è aperta su questa pista almeno in una difficoltà
  for(const r of RACES){
    const btn=document.querySelector('[data-laps="'+r+'"]'), any=DLIST.some(d=>avail(tid,r,d));
    btn.disabled=!any;
    $('lock'+r).textContent=any?(r==='time'?'24 minuti · 2 auto per squadra':r+' giri · 1 auto per squadra'):lockMsg[r]();
  }
  if(raceSel()&&!DLIST.some(d=>avail(tid,sk,d))){ sel=3; }
  // campionati
  const ok=v=>v?'✓':'✗';
  $('classicBtn').disabled=!classicOpen();
  $('classicLock').textContent=classicOpen()?'9 giri a gara · 3, 6, 12 o tutte le '+MAPS.length+' piste · 1 auto per squadra · Gold'
    :'Vinci la gara licenza Gold e corri '+TIME_CLASSIC+' gare da 24 minuti · licenza Gold '+ok(licWon('gold')>0)+' · 24 minuti '+Math.min(runs('time'),TIME_CLASSIC)+'/'+TIME_CLASSIC;
  $('fiaBtn').disabled=!gpOpen();
  $('fiaLock').textContent=gpOpen()?'Weekend con prove, qualifiche, sprint e gara di 15 giri · 3, 6, 12 o tutte le piste · 2 auto per squadra · Gold'
    :'Vinci il Classic, oppure prendi la licenza Platinum ('+PLAT_WINS+' gare licenza Gold vinte) · Classic '+ok(SAVE.classicWon)+' · licenze Gold '+Math.min(licWon('gold'),PLAT_WINS)+'/'+PLAT_WINS;
  $('enduBtn').disabled=!enduOpen();
  $('enduLock').textContent=enduOpen()?'Tappe con qualifiche, gara di 15 giri e gara di 24 minuti · 3, 6, 12 o tutte le piste · 2 auto per squadra · Gold'
    :'Vinci il Gran Premio, oppure porta a termine '+CH_DONE_ENDU+' campionati · Gran Premio '+ok(SAVE.gpWon)+' · campionati '+Math.min(SAVE.chDone|0,CH_DONE_ENDU)+'/'+CH_DONE_ENDU;
  {const two=n=>String(n).padStart(2,'0');
  intlBtns.forEach((b,k)=>{ const m=FINALS[k], open=intlOpen(m), u=new Date(intlUntil(m.id)); b.disabled=!open;
    b.querySelector('.lk').textContent=open?'Aperto fino al '+two(u.getDate())+'/'+two(u.getMonth()+1)+' ore '+two(u.getHours())+':'+two(u.getMinutes())+' · sprint 15 giri, gara 40 giri'
      :'Vinci l’Endurance: con tutte le gare si aprono tutti, con 12 ne scegli uno'; });}
  const ao=allIntlOpen();
  $('intlChBtn').disabled=!intlChOpen();
  $('intlChLock').textContent=(intlChOpen()?'Weekend su '+FINALS.map(m=>m.name).join(', ')+': prove, qualifiche, sprint di 15 giri e gara di 40 · 2 auto per squadra · Gold'
    :'Servono la licenza Internazionale e tutti i GP internazionali aperti · licenza '+ok(SAVE.licIntl)+' · GP aperti '+FINALS.filter(intlOpen).length+'/'+FINALS.length)+(SAVE.intlWon?' · già vinto ✓':'');
  $('intlLicBtn').disabled=!intlLicOpen();
  $('intlLicLock').textContent=SAVE.licIntl?'Superata: apre il campionato Internazionale quando tutti i GP internazionali sono aperti'
    :ao?'9 giri in Gold su un GP internazionale a sorte · vinci e apri il campionato Internazionale · tentativi illimitati'
    :'Si corre mentre sono aperti tutti i GP internazionali · '+FINALS.filter(intlOpen).length+'/'+FINALS.length;
  const lo=licAny(); $('licBtn').disabled=!lo;
  $('licLock').textContent='Gara lunga su una pista a sorte · '+DLIST.map(licState).filter(Boolean).join(' · ');
  for(const [k,ok] of [['classic',classicOpen()],['fia',gpOpen()],['endu',enduOpen()],['lic',lo],['intlch',intlChOpen()],['intllic',intlLicOpen()]]) if(!ok&&sel===k) sel=3;
  if(intlSel(sel)&&!intlOpen(intlMap(sel))) sel=3;
  press(document.querySelectorAll('[data-laps]'),document.querySelector('[data-laps="'+sel+'"]'));
  const lic=sel==='lic', champ=!raceSel()&&!lic, syd=intlSel(sel);
  $('trackBlock').hidden=champ||lic; $('tyreBlock').hidden=champ&&sel!=='classic'&&sel!=='intllic';
  // numero di gare: solo per Classic, Gran Premio ed Endurance
  $('chLenBlock').hidden=!hasLen(sel);
  press(document.querySelectorAll('[data-chlen]'),document.querySelector('[data-chlen="'+chLenSel+'"]'));
  $('chLenAll').textContent=MAPS.length+' piste';
  $('chLenNote').textContent=(chLenSel==='all'?'Si corre su tutte le piste, in ordine.':'Le '+chLenSel+' piste sono estratte a sorte all’inizio del campionato.')
    +(sel==='endu'?(chLenSel==='all'?' Se vinci si aprono tutti i GP internazionali per '+SYD_DAYS+' giorni.':chLenSel==='12'?' Se vinci scegli un solo GP internazionale, aperto per '+SYD_DAYS+' giorni.':' Con questo numero di gare i GP internazionali non si aprono.'):'');
  $('startBtn').textContent=sel==='classic'?'Inizia il Classic':sel==='fia'?'Inizia il Gran Premio':sel==='endu'?'Inizia l’Endurance':sel==='intlch'?'Inizia l’Internazionale':sel==='intllic'?'Corri per la licenza':syd?'Corri a '+intlMap(sel).name:lic?'Corri per la licenza':'Parti';
  // difficoltà: nei campionati sempre Gold; nelle gare solo quelle sbloccate su questa pista
  const mk=String(sel);
  if(raceSel()&&!avail(tid,mk,diffSel)){ const ok=DLIST.filter(d=>avail(tid,mk,d)); diffSel=ok[ok.length-1]||'bronze'; }
  if(lic&&!licOpen(diffSel)){ const ok=DLIST.filter(licOpen); diffSel=ok[ok.length-1]||diffSel; }
  document.querySelectorAll('[data-diff]').forEach(b=>{b.disabled=champ?b.dataset.diff!=='gold':lic?!licOpen(b.dataset.diff):!avail(tid,mk,b.dataset.diff);});
  press(document.querySelectorAll('[data-diff]'),document.querySelector('[data-diff="'+(champ?'gold':diffSel)+'"]'));
  $('diffNote').textContent=champ?'I campionati, i GP internazionali e la licenza Internazionale si corrono sempre in Gold.'
    :lic?'Scegli quale licenza correre: Bronze apre le gare Silver, Silver apre le Gold, Gold apre i campionati ('+PLAT_WINS+' vittorie: licenza Platinum).'
    :'Bronze è sempre aperta. Le gare Silver si aprono vincendo la gara licenza Bronze, le Gold vincendo la licenza Silver.';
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
  const ic=SAVE.intl;
  $('intlBanner').hidden=!ic;
  if(ic) $('ibText').textContent='Internazionale in corso: weekend '+(ic.round+1)+' di '+chLen(ic)+', '+chMap(ic).name+'. Il weekend riparte dalle prove libere.';
  showIntlPick();
}
// scelta del GP internazionale dopo aver vinto l’Endurance da 12 gare: nella schermata finale o, se la si rimanda, nel menu
function showIntlPick(){
  for(const id of ['pickBanner','pickFin']) $(id).hidden=!SAVE.intlPick;
}
for(const box of document.querySelectorAll('[data-pickbox]')) for(const m of FINALS){
  const b=document.createElement('button'); b.type='button'; b.className='go sm'; b.textContent=m.name;
  b.addEventListener('click',()=>{ if(!SAVE.intlPick) return; pickIntl(m.id); showIntlPick();
    if($('intro').hidden) $('finText').textContent+=' Aperto per '+SYD_DAYS+' giorni: GP di '+m.name+'.'; else updateMenu(); });
  box.appendChild(b);
}
const hasLen=s=>s==='classic'||s==='fia'||s==='endu';
const allTracks=()=>MAPS.map(m=>m.id);
// piste del campionato: tutte in ordine, oppure 3, 6 o 12 estratte a sorte; l’Internazionale si corre su tutte le finali
const champTracks=kind=>kind==='intl'?FINALS.map(m=>m.id):chLenSel==='all'?allTracks():shuffle(allTracks()).slice(0,+chLenSel);
// numero di gare scelto: 'all' o 3, 6, 12 (i campionati salvati prima di questa scelta erano su tutte le piste)
const chSize=ch=>ch.size||'all';
function newChamp(kind,fmt,per){
  return {kind,fmt,pts:'moderno',round:0,size:kind==='intl'?'all':chLenSel,tracks:champTracks(kind),roster:buildRoster(per,colorSel,'gold'),diff:'gold',points:{},wins:{},best:{},last:null};
}
// GP internazionale (Sydney, Buenos Aires, Londra…): stesso formato per tutti
function startIntl(map,debug){
  GP=null; CH=null; SESSION=null; $('hof').hidden=true;
  startWeekend({map,sprint:15,final:40,sydney:true,debug});
}
const startSydney=debug=>startIntl(SYDNEY,debug);
function menuStart(){
  GP=null; SESSION=null;
  if(intlSel(sel)){ if(intlOpen(intlMap(sel))) startIntl(intlMap(sel),false); return; }
  if(sel==='intlch'){ if(!intlChOpen()) return; CH=newChamp('intl','gp',2); SAVE.intl=CH; store(); startWeekend(); return; }
  if(sel==='intllic'){ CH=null; startIntlLicense(); return; }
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
  const champ=hofChamp;   // nome del campione Internazionale: senza tempo di gara
  (SAVE.hof=SAVE.hof||[]).push({name,gp:champ?'Campione Internazionale':MAP.name,team:player.team,diff:'gold',date:new Date().toISOString().slice(0,10),...(champ?{}:{time:+player.finishTime.toFixed(2)})});
  store(); $('hofEntry').hidden=true; $('finText').textContent+=' '+name+' entra nella hall of fame!';
});
$('cbGo').addEventListener('click',()=>{GP=null; CH=SAVE.champ; if(CH) startRace();});
$('fbGo').addEventListener('click',()=>{CH=SAVE.fia; if(CH) startWeekend();});
$('ebGo').addEventListener('click',()=>{CH=SAVE.endu; if(CH) startWeekend();});
$('ibGo').addEventListener('click',()=>{CH=SAVE.intl; if(CH) startWeekend();});
$('ibQuit').addEventListener('click',()=>{SAVE.intl=null; store(); updateMenu();});
$('fbQuit').addEventListener('click',()=>{SAVE.fia=null; store(); updateMenu();});
$('ebQuit').addEventListener('click',()=>{SAVE.endu=null; store(); updateMenu();});
$('cbQuit').addEventListener('click',()=>{SAVE.champ=null; store(); updateMenu();});
$('againBtn').addEventListener('click',startRace);
$('menuBtn').addEventListener('click',showMenu);
$('champNext').addEventListener('click',()=>{finLive=false; awardPoints(); showChampTable();});
$('champGo').addEventListener('click',()=>{ if(CH&&CH.kind!=='classic'&&CH.kind) startWeekend(); else startRace(); });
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
  if(LIC) $('pauseText').textContent='Gara licenza '+licName()+' a '+MAP.name+'. Se torni al menu il tentativo è perso: '+(LIC.intl?'puoi riprovare finché i GP internazionali sono aperti.':'per riprovare servono altre '+LIC_RUNS+' gare '+licName()+'.');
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

