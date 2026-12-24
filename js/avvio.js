// Rally 1977 · avvio
// ================= caricamento delle piste e del gioco =================
// Ogni pista è un file a sé: piste1977/pista1.js, piste1977/pista2.js, … (numerati di seguito, senza buchi).
// Le piste finali (come Sydney) stanno a parte: piste1977/finali/finale1.js, finale2.js, …
// Ogni file chiama RallyPiste.add({...}); il gioco parte solo se le piste normali sono almeno 12. Formato: piste1977/README.md
// piste1977/elenco.js dice quante piste e quante finali caricare, così il browser non chiede file che non esistono.
// Senza elenco.js il gioco le cerca da solo (pista1.js, pista2.js, … fino al primo numero che manca).
window.RallyPiste={MIN:12,MAX:99,list:[],elenco:null,all:null,add(m){this.list.push(m);}};
(() => {
// file del gioco, nell’ordine in cui vanno eseguiti (condividono le variabili globali)
const GAME=['base','grafica','mondo','audio','gara','menu','regole','pilota','campionato','ciclo'].map(n=>'js/'+n+'.js');
const load=src=>new Promise(ok=>{const el=document.createElement('script'); el.src=src;
  el.onload=()=>ok(true); el.onerror=()=>{el.remove(); ok(false);}; document.head.appendChild(el);});
const valid=m=>m&&m.id&&Array.isArray(m.waypoints)&&m.waypoints.length>3;
async function scan(prefix,count){   // carica prefix1.js, prefix2.js, … (count file, oppure finché ne trova)
  const out=[], max=count==null?RallyPiste.MAX:count;
  for(let i=1;i<=max;i++){
    RallyPiste.list=[];
    if(!await load(prefix+i+'.js')) break;
    for(const m of RallyPiste.list) if(valid(m)) out.push(m);
  }
  return out;
}
(async()=>{
  await load('piste1977/elenco.js');
  const el=RallyPiste.elenco||{};
  const piste=await scan('piste1977/pista',el.piste), finali=(await scan('piste1977/finali/finale',el.finali)).map(m=>Object.assign(m,{final:true}));
  if(piste.length<RallyPiste.MIN){
    const e=document.getElementById('loadErr');
    e.querySelector('p').textContent='Nella cartella “piste1977” ci sono '+piste.length+' piste valide: ne servono almeno '+RallyPiste.MIN+
      ' (pista1.js, pista2.js, … numerate senza buchi, e il loro numero in elenco.js).';
    document.getElementById('intro').hidden=true; e.hidden=false; return;
  }
  RallyPiste.all=piste.concat(finali);
  for(const src of GAME) if(!await load(src)){
    const e=document.getElementById('loadErr');
    e.querySelector('h1').textContent='File mancante';
    e.querySelector('p').textContent='Non riesco a caricare '+src+': il gioco va aperto dalla sua cartella, con le cartelle js, css e piste1977.';
    document.getElementById('intro').hidden=true; e.hidden=false; return;
  }
  document.dispatchEvent(new Event('rally:ready'));
})();
})();
