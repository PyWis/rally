// Rally 1977 · finestre (?) e riepilogo del menu
/* ================= interfaccia: finestre (?) e riepilogo ================= */
(() => {
"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const txt=(el,sel)=>{const e=el.querySelector(sel); return e?e.textContent.trim():'';};
const isTouch=matchMedia('(pointer:coarse)').matches;
const item=(title,body,meta,badge)=>'<div class="it"><h3>'+esc(title)+(badge||'')+'</h3>'+(body?'<p>'+esc(body)+'</p>':'')+(meta?'<p class="meta">'+esc(meta)+'</p>':'')+'</div>';

const HELP={
  rules:()=>({title:'Come si gioca',html:(()=>{const t=$('tplRules').content.cloneNode(true);
    t.querySelector(isTouch?'.keys-desk':'.keys-mob').remove(); const d=document.createElement('div'); d.appendChild(t); return d.innerHTML;})()}),
  tracks:()=>({title:'Piste',html:[...document.querySelectorAll('#trackOpts .opt')].map(b=>{
    const smalls=[...b.querySelectorAll('small')].filter(s=>!s.className);
    return item(txt(b,'b'),smalls.map(s=>s.textContent).join(' '),txt(b,'.rec'),txt(b,'.ok')?' <span class="badge">Già corsa</span>':'');}).join('')}),
  modes:()=>({title:'Modalità',html:[...document.querySelectorAll('[data-laps]')].map(b=>
    item(txt(b,'b'),txt(b,'small'),'',b.disabled?' <span class="badge lk">Bloccata</span>':'')).join('')+
    item('Come si sblocca','Su tutte le piste: la gara lunga (9 giri) si apre dopo aver corso 10 sprint, la gara da 24 minuti dopo 10 gare lunghe (qualunque pista e difficoltà; conta arrivare alla fine della gara, non vincerla).')+
    item('Gare licenza','Una per difficoltà: gara lunga (9 giri) su una pista estratta a sorte. La licenza Bronze si apre dopo 3 gare Bronze e, se la vinci, apre le gare Silver; la Silver si apre dopo 3 gare Silver e apre le Gold; la Gold si apre dopo 3 gare Gold e apre la strada ai campionati. Se non vinci, o abbandoni, per riprovare servono altre 3 gare in quella difficoltà. La licenza Gold si può rivincere: con 5 vittorie ottieni la licenza Platinum.')+
    item('Classic','9 giri a gara, 1 auto per squadra, in Gold. Si apre vincendo la gara licenza Gold e correndo almeno 3 gare da 24 minuti.')+
    item('Gran Premio','Un weekend per pista (prove libere, qualifiche, sprint, gara di 15 giri), 2 auto per squadra, in Gold. Si apre vincendo il Classic, oppure con la licenza Platinum (5 gare licenza Gold vinte).')+
    item('Endurance','A ogni tappa qualifiche, gara di 15 giri e gara di 24 minuti, entrambe a punti; 2 auto per squadra, in Gold. Si apre vincendo il Gran Premio, oppure portando a termine 3 campionati.')+
    item('Numero di gare','Classic, Gran Premio ed Endurance si possono fare con 3, 6, 12 gare (piste estratte a sorte) o su tutte le piste. Il numero di gare conta solo per aprire i GP internazionali.')+
    item('GP internazionali','Sydney, Buenos Aires, Londra (in notturna) e Roma. Vincendo l’Endurance con tutte le gare si aprono tutti insieme per 7 giorni; vincendola con 12 gare ne scegli uno solo, sempre per 7 giorni; con 3 o 6 gare non si aprono. Ogni nuova vittoria fa ripartire i 7 giorni. Tentativi illimitati: sprint di 15 giri e gara di 40 giri. Chi vince entra nella hall of fame.')+
    item('Licenza Internazionale','9 giri in Gold su un GP internazionale estratto a sorte. Si corre mentre sono aperti tutti i GP internazionali, con tentativi illimitati, e si vince una volta sola.')+
    item('Campionato Internazionale','Solo GP internazionali: un weekend per ciascuno, con prove, qualifiche, sprint di 15 giri e gara di 40; 2 auto per squadra, in Gold. Per iniziarlo servono la licenza Internazionale e tutti i GP internazionali aperti; una volta iniziato resta salvato e si può finire anche dopo la scadenza.')+
    item('Punteggio','Gare dei campionati: 25, 18, 15, 12, 10, 8, 6, 4, 2, 1. Sprint del Gran Premio e dell’Internazionale: 10, 6, 4, 3, 2, 1.')}),
  diff:()=>({title:'Difficoltà',html:[...document.querySelectorAll('.opt[data-diff]')].map(b=>item(txt(b,'b'),txt(b,'small'))).join('')+
    item('Sblocchi','Bronze è aperta su tutte le piste. Le gare Silver si aprono vincendo la gara licenza Bronze, le Gold vincendo la licenza Silver, su tutte le piste insieme.')+
    item('Campionati','I campionati e i GP internazionali si corrono sempre in Gold.')}),
  tyres:()=>({title:'Gomme',html:[...document.querySelectorAll('.opt[data-tyre]')].map(b=>item(txt(b,'b'),txt(b,'small'))).join('')+
    item('Pioggia','Si montano ai box quando il giro è bagnato. Con il sereno si consumano il 40% in più.')+
    item('Set di morbide','Ne hai 2 per gara, compreso quello della partenza. Sulla Salina sono illimitate e le dure sono vietate.')})
};
let lastFocus=null;
function openHelp(key){
  const h=HELP[key]&&HELP[key](); if(!h) return;
  lastFocus=document.activeElement;
  $('helpTitle').textContent=h.title; $('helpBody').innerHTML=h.html; $('helpBody').scrollTop=0;
  $('helpWrap').hidden=false; $('helpClose').focus();
}
function closeHelp(){ if($('helpWrap').hidden) return; $('helpWrap').hidden=true; if(lastFocus&&lastFocus.focus) lastFocus.focus(); }
document.addEventListener('click',e=>{
  const q=e.target.closest('[data-help]'); if(q){ e.preventDefault(); e.stopPropagation(); openHelp(q.dataset.help); return; }
  if(e.target===$('helpWrap')||e.target.closest('#helpClose')) closeHelp();
},true);
document.addEventListener('keydown',e=>{
  if($('helpWrap').hidden) return;
  if(e.code==='Escape'){ e.preventDefault(); closeHelp(); }
  e.stopPropagation();   // con la finestra aperta i tasti non arrivano al gioco
},true);

/* riepilogo della scelta nel menu (solo desktop) */
function summary(){
  const on=sel=>document.querySelector(sel+'[aria-pressed="true"]');
  const mode=on('[data-laps]'), track=on('#trackOpts .opt'), tyre=on('.opt[data-tyre]');
  const parts=[];
  if(!$('trackBlock').hidden&&track) parts.push('<b>'+esc(txt(track,'b'))+'</b>');
  if(mode) parts.push(esc(txt(mode,'b'))+(mode.querySelector('.tag')?' '+esc(txt(mode,'.tag')):''));
  parts.push(esc($('colName').textContent));
  const len=on('.opt[data-chlen]'); if(!$('chLenBlock').hidden&&len) parts.push(len.dataset.chlen==='all'?'tutte le gare':len.dataset.chlen+' gare');
  const diff=on('.opt[data-diff]'); if(diff) parts.push(esc(txt(diff,'b')));
  if(!$('tyreBlock').hidden&&tyre) parts.push('gomme '+esc(txt(tyre,'b').toLowerCase()));
  $('menuSum').innerHTML=parts.join(', ');
}
document.addEventListener('click',()=>setTimeout(summary,0));
document.addEventListener('rally:ready',summary);   // le piste sono caricate: il menu è completo
new MutationObserver(()=>{ if(!$('intro').hidden) summary(); }).observe($('intro'),{attributes:true,attributeFilter:['hidden']});
summary();
})();
