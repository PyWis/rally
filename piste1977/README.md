# Piste di Rally 1977

Ogni pista è un file JavaScript a sé. Il gioco (`index.html`) all'avvio legge `piste1977/elenco.js`, che dice
quante piste e quante finali ci sono, e carica in ordine `piste1977/pista1.js`, `piste1977/pista2.js`, … fino a quel numero.
Le piste finali (come Sydney) stanno a parte, in `piste1977/finali/finale1.js`, `finale2.js`, …
Se `elenco.js` manca, il gioco cerca le piste da solo e si ferma al primo numero che non trova (il browser segnala
allora un errore 404 per quel file: è innocuo).

- Servono **almeno 12 piste normali**, altrimenti il gioco mostra un avviso e non parte.
- I numeri devono essere **consecutivi**: se manca `pista7.js`, `pista8.js` e le successive non vengono caricate.
- Per aggiungere una pista crea il file con il numero successivo (es. `pista23.js`) e aggiorna `piste:` in `elenco.js`
  (per una finale, `finali:`).
- I campionati (Classic, Gran Premio, Endurance) si corrono su 3, 6, 12 piste estratte a sorte o su tutte.
- Le piste finali non compaiono nell'elenco delle piste: ognuna diventa un **GP internazionale** (oggi Sydney,
  Buenos Aires, Londra notturna e Roma), con un suo pulsante nel menu e le stesse regole (si aprono vincendo l'Endurance).
  Il campionato Internazionale si corre su tutte le finali.

Il gioco va aperto dalla cartella che contiene anche `piste1977/`, `js/`, `css/` e `fonts/`. La versione 1976 usa ancora la cartella `piste/`. Funziona sia aprendo il file dal disco sia da un server web.

## Formato

```js
RallyPiste.add({
  id:"valle",               // identificativo unico (record, fantasma e campionati salvati lo usano: non cambiarlo)
  name:"Valle",             // nome nel menu
  desc:"…",                 // descrizione nel menu
  seed:1983,                // seme del generatore casuale (alberi, case, dettagli)
  waypoints:[[x,y],…],      // punti di controllo del tracciato (anello chiuso), mondo 6400×4800
  finish:[x,y],             // punto più vicino al traguardo
  // facoltativi
  layout:2,                // versione del tracciato: alzala quando cambi i waypoints, così record e fantasma
                           // del vecchio tracciato si azzerano (vittorie e sblocchi restano)
  width:170, straightWidth:116,      // larghezza della pista e dei rettilinei
  forests:14, trees:1500, forestsAt:[[x,y,r],…],
  lakes:[{x,y,rx,ry,beach,frozen}], river:[[x,y],…], land:[{x,y,rx,ry,beach}],   // land: isole nel mare
  squares:[{x,y,w,h,fountain:{x,y,r},statues:[{x,y,r}]}], village:{x,y,r,n}, dunes:[{x,y,rx,ry}],
  walls:true, buildings:750, ice:true, engineNeutralize:true, engineFail:false,
  neutral:{lap:10}, scLaps:1,
  rain:{none:true} | {dur:4} | {fixedLaps:3} | {normal:false,chance:0.5,times:2,laps:9} | {normal:false,fixed:[[5,14]],q3:true} | {normal:false,countMin:0,countMax:3,lapsMin:3,lapsMax:6},
  zones:[["Nome",x,y],…],            // zone dove i guasti portano safety car o bandiera rossa
  noSC:true,                         // niente safety car: ogni neutralizzazione diventa bandiera rossa
  cross:true,                        // la pista si incrocia a raso (le auto restano sul ramo che stanno percorrendo)
  teleport:[a,b],                    // waypoint a = portale d’entrata, b = portale d’uscita (a<b): il tratto tra i due
                                     // non si disegna e non si guida; conviene che prosegua dritto oltre i portali
  standOut:true,                     // tribuna dietro i box invece che dal lato opposto della pista
  twin:{a:[-2,15],b:[19,36]},         // rettilinei attaccati: due tratti di waypoint affiancati e percorsi in versi opposti (distanza = width), fino all’apice
                                     // delle curve ai due capi (un numero negativo conta all’indietro dal primo waypoint);
                                     // passare dall'uno all'altro è una doppia penalità, in qualifica bandiera nera
  colors:{grass,greens,flowers,sand,water,dirt,trees,pines,pineRatio,mini,kerb:[c1,c2],road,…},
  world:[9600,7200], worldRes:0.375, // mondo più grande (solo piste speciali); la risoluzione vera è worldRes × QRES (js/grafica.js)
  special:"sydney",                  // solo per le finali: identificativo del GP internazionale

  // regole speciali (tutte facoltative)
  lava:true,                         // laghi e fiume diventano lava (colora colors.water): chi ci finisce si ritira
  jump:{wp:17,dmg:12},               // trampolino al waypoint wp: l'auto vola senza controllo, all'atterraggio danni +dmg%
  fullRepair:true,                   // ai box la riparazione completa è obbligatoria
  noRed:true,                        // mai bandiera rossa: ogni neutralizzazione è safety car. Con noSC la gara non si neutralizza mai
  knockout:6,                        // a ogni giro del primo l'ultima auto è eliminata, finché ne restano 6
  wind:{a:90,da:35,v:22,gust:34},    // vento: direzione in gradi (o quella opposta), oscillazione, forza, raffiche (px al secondo)
  deck:150,                          // passerella: oltre 150 px dal bordo della pista c'è il vuoto (si cade e si riparte)
  aurora:true,                       // veli dell'aurora boreale sopra la scena (da usare con night)
  softOnly:true,                     // niente gomme dure: solo morbide, set illimitati
  gravity:0.55,                      // gravità ridotta: meno grip e frenata, curve più lente (usa rain:{none:true})
  night:true,                        // gara di notte: fari delle auto e lampioni lungo la pista
  lampColor:"#ffd27a", nightShade:"rgba(5,7,26,.84)",   // colore dei lampioni e del buio
  lights:[{x,y,r,c}],                // luci in più nella notte (insegne, lanterne…)
  rain:{normal:false,perLap:{p2:0.5,p3:0.2,double:0.33,doubleLaps:1}},   // pioggia estratta giro per giro (vedi js/gara.js)
  rain:{hourly:[{name:"sereno",none:true},{name:"pioggia",normal:false,countMin:2,countMax:3,lapsMin:3,lapsMax:6},…]},
                                     // meteo che cambia ogni ora (ora reale): ogni ora sceglie un profilo

  rain:{burst:{chance:0.05,laps:4,start:0.5},scOnDouble:true},   // doppia pioggia improvvisa di 4 giri (start: probabilità che sia dalla partenza);
                                     // scOnDouble: il primo giro di ogni doppia pioggia è sempre sotto safety car;
                                     // se comincia all'ultimo giro, bandiera rossa e gara finita subito

  // funzioni della pista
  blocks:[{x,y,w,h,c}],              // edifici messi a mano (hangar, terminal); tall:false per il tetto a falde
  obstacles:[{x,y,r}],               // ostacoli circolari in più (es. il faro)
  clear:[{x,y,r}],                   // zone dove non si mettono alberi né case
  ground(w,api){ … }                 // disegni sotto la pista (api = {R, colors, map, W, H, T, WD, HID, pit})
  decor(w,api){ … }                  // disegni propri, sul canvas del mondo (coordinate del mondo);
                                     // api = {R: generatore casuale della pista, colors, map}
});
```
