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
    item('Come si sblocca','Su ogni pista e in ogni difficoltà: la gara lunga (9 giri) si apre vincendo la sprint (3 giri), la gara da 24 minuti vincendo la gara lunga.')+
    item('Classic','9 giri su tutte le piste, 1 auto per squadra, in Gold. Si apre vincendo 6 gare da 24 minuti in Gold su piste diverse, oppure con la gara licenza.')+
    item('Gran Premio','Un weekend su ogni pista (prove libere, qualifiche, sprint, gara di 15 giri), 2 auto per squadra, in Gold. Si apre vincendo il Classic o vincendo in Gold la gara da 24 minuti su tutte le piste, oppure con la gara licenza.')+
    item('Endurance','Su ogni pista qualifiche, gara di 15 giri e gara di 24 minuti, entrambe a punti; 2 auto per squadra, in Gold. Si apre vincendo il Classic e portando a termine il Gran Premio 3 volte, oppure vincendolo, oppure con la gara licenza.')+
    item('Gara licenza','Si apre dopo 3 gare qualsiasi. Una gara di 24 minuti su una pista estratta a sorte, nella difficoltà che scegli (anche Gold subito). Se vinci scegli il premio: un campionato chiuso, oppure tutte le piste (sprint, gara lunga e 24 minuti) nella difficoltà della licenza. Se non vinci, o abbandoni, puoi riprovare dopo 3 ore di gioco effettivo (il tempo passato in pista; menu e pausa non contano) e altre 3 gare.')+
    item('GP internazionali','Sydney, Buenos Aires e Londra (in notturna): si aprono insieme per 7 giorni vincendo il campionato Endurance; ogni nuova vittoria fa ripartire i 7 giorni. Tentativi illimitati: sprint di 15 giri e gara di 40 giri. Chi vince entra nella hall of fame.')+
    item('Punteggio','Gare dei campionati: 25, 18, 15, 12, 10, 8, 6, 4, 2, 1. Sprint del Gran Premio: 10, 6, 4, 3, 2, 1.')}),
  diff:()=>({title:'Difficoltà',html:[...document.querySelectorAll('.opt[data-diff]')].map(b=>item(txt(b,'b'),txt(b,'small'))).join('')+
    item('Sblocchi','Su ogni pista e per ogni gara: Silver si apre vincendo in Bronze, Gold vincendo in Silver. Con 6 vittorie in Bronze su piste diverse in una gara, Silver e Gold si aprono su tutte le piste per quella gara. La gara licenza può aprire tutte le piste nella sua difficoltà.')+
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
  const diff=on('.opt[data-diff]'); if(diff) parts.push(esc(txt(diff,'b')));
  if(!$('tyreBlock').hidden&&tyre) parts.push('gomme '+esc(txt(tyre,'b').toLowerCase()));
  $('menuSum').innerHTML=parts.join(', ');
}
document.addEventListener('click',()=>setTimeout(summary,0));
document.addEventListener('rally:ready',summary);   // le piste sono caricate: il menu è completo
new MutationObserver(()=>{ if(!$('intro').hidden) summary(); }).observe($('intro'),{attributes:true,attributeFilter:['hidden']});
summary();
})();
