# Rally 1977 · Registro delle regole speciali delle piste

Questo è l'elenco delle regole che cambiano da una pista all'altra. Le regole uguali per tutte le piste (danni, box, gomme, limiti della pista, safety car, ammucchiate…) sono nella finestra «Come si gioca» del gioco.

I dati vengono dai file in `piste1977/` (formato dei campi: `piste1977/README.md`). Se cambi una pista, aggiorna anche questo registro.

## Regole di base (valgono dove la pista non dice altro)

| Argomento | Regola di base |
|---|---|
| Pioggia | Sprint (3 giri): mai. Gara lunga (9 giri) e gare da 6 giri in su: 50% di probabilità di una pioggia. 24 minuti: pioggia sicura. Dura 2-5 giri (2 e 3 giri 35% ciascuno, 4 giri 20%, 5 giri 10%) e il primo giro ha probabilità doppia di essere quello in cui comincia. |
| Doppia pioggia | Due piogge attive insieme. Con le gomme da asciutto non si sterza. Se la seconda comincia nello stesso giro della prima entra la safety car. |
| Previsioni | Annunciano 3 piogge vere su 4; in una gara su 10 c'è un falso allarme. |
| Safety car | Resta in pista 2 giri. Nessuno si sdoppia prima che la safety car abbia superato il traguardo. Da lì le doppiate si sdoppiano appena sono in coda con il primo, senza aspettare quelle ancora lontane; nell’ultimo giro previsto tutte. Se il primo della fila non è il primo in classifica, dopo 3 secondi può sdoppiarsi. Se alla ripartenza le auto non sono allineate (o non lo sono mai state), 33% di probabilità di un giro in più: «la vettura non è ancora stata rimossa» (una volta sola per safety car); in quel giro le doppiate possono sempre sdoppiarsi. |
| Bandiera rossa | Tutte le auto rientrano ai box in corteo, guidate dal computer: prima il leader, poi le altre in ordine di classifica, dietro la safety car (non si vede nelle piste senza safety car). Ogni passaggio del primo al traguardo, corsia box compresa, manda avanti di un giro la gara per tutti (i distacchi in giri non cambiano; resta sempre almeno un giro da correre; con un giro in corteo non si salva il record di gara). Poi 8 secondi per le gomme e ripartenza dalla griglia. In qualifica niente corteo. Chi ha uno stop and go non scontato riparte in fondo e la penalità è cancellata. |
| Partenza lanciata | Dopo la bandiera rossa, sempre se le auto sono a giri diversi, altrimenti nel 20% dei casi: un giro dietro la safety car (invisibile nelle piste senza safety car), le doppiate si sdoppiano a velocità libera, bandiera verde al traguardo. |
| Penalità | Lo stop and go (10 secondi) si sconta al primo o al secondo passaggio ai box; al secondo, all'ultimo giro e dopo il traguardo è obbligatorio. Rientrando al primo passaggio si sceglie: pit stop normale (la penalità resta per il passaggio dopo) o stop and go, premendo 0. Due penalità in sospeso si scontano nella stessa sosta: 25 secondi in tutto. |
| Guasti al motore | Solo nelle gare da 24 minuti (anche nell'Endurance) e nella gara di 15 giri del Gran Premio, oppure con la mappa motore aggressiva. Il guasto neutralizza la gara solo se l'auto si ferma in una delle zone con nome della pista (le curve segnate): safety car nel 90% dei casi, bandiera rossa nel 10%. |
| Gomme | 2 set di morbide per gara, partenza compresa. Gomme da pioggia consentite. |
| Box | Sosta di 10 secondi con danni dimezzati; la riparazione completa (16 secondi) è facoltativa. |

## Piste

| Pista | Regole speciali |
|---|---|
| **Valle** | Ogni guasto al motore neutralizza la gara (safety car o bandiera rossa), ovunque si fermi l'auto; se la safety car è già in pista, resta fuori altri 2 giri. Laghi e fiume: chi ci finisce dentro affonda. |
| **Costa** | In ogni gara 5% di probabilità di una doppia pioggia improvvisa (mai annunciata) di 4 giri, una volta su due dalla partenza; si aggiunge alla pioggia di base. Il primo giro sotto la doppia pioggia è sempre dietro la safety car, per cambiare le gomme. Se comincia all'ultimo giro del primo (o dopo il suo arrivo): bandiera rossa e gara finita subito, con le posizioni di quel momento; le penalità da scontare diventano tempo perso. In qualifica la doppia pioggia (stessa probabilità, mai dal primo istante) porta la bandiera rossa. |
| **Colli** | 3 giri di pioggia in ogni gara, in un momento estratto a sorte. Resta possibile anche la pioggia di base, quindi può arrivare la doppia pioggia. |
| **Capitol** | Città con barriere e strade larghe (230 px). Niente pioggia di base: 2 possibili piogge da 9 giri, ognuna al 50%; se si sovrappongono c'è la doppia pioggia. |
| **Deserto** | Non piove mai. |
| **Campagna** | Ogni guasto al motore neutralizza la gara. Rettilinei stretti (116 px) e una grande piazza lastricata dove si può guidare ovunque. |
| **Spiaggia** | Pioggia sicura dal 5° al 14° giro, doppia pioggia dal 7° al 13°. Nel Gran Premio piove anche in Q3. Safety car sicura al 10° giro, che resta in pista 1 giro. Ogni guasto al motore neutralizza la gara. Tre isole unite da ponti: fuori dalla terra c'è il mare e si affonda. |
| **Ghiacciaio** | Ghiaccio su tutto il giro: l'aderenza è sempre quella della pioggia con le gomme da asciutto. Gomme da pioggia vietate. Non piove mai. |
| **Isola** | Niente pioggia di base: 3 possibili piogge (20% ciascuna) da 2 a 5 giri. Quando comincia a piovere entra la safety car. Strade larghe (238 px). Fuori dall'isola c'è il mare. |
| **Oceano** | Quando piove, la pioggia dura sempre 4 giri. Metà pista sul mare aperto: chi esce di strada sull'acqua affonda. Strade larghe (200 px). |
| **Circuito 8** | La pista si incrocia a raso: all'incrocio ci si può scontrare con chi arriva dall'altro ramo. Niente safety car: ogni neutralizzazione è bandiera rossa. |
| **Matrix** | Un teleporter collega i due lati della pista ed è parte obbligatoria del giro. Non piove mai. Niente safety car: ogni neutralizzazione è bandiera rossa. |
| **Vulcano** | Si sale a spirale fino al cratere, dove un teleporter riporta in valle subito prima del traguardo. Laghi, fiume e colata sono di lava: chi ci finisce dentro si ritira. |
| **Foresta** | Strada stretta (136 px, 124 px sui rettilinei). Niente pioggia di base: a ogni giro asciutto 50% di probabilità di una pioggia di 2 giri e 20% di una di 3 giri; a ogni giro che comincia già sotto la pioggia 33% di una seconda pioggia di 1 giro (doppia pioggia). |
| **Notte** | Gara di notte: si vede solo dove arrivano fari, lampioni, lanterne e insegne. Barriere e strade larghe come a Capitol, con le stesse piogge: 2 possibili da 9 giri, ognuna al 50%. |
| **Salina** | Gomme dure vietate: solo morbide, con set illimitati. |
| **Luna** | Gravità ridotta: aderenza in curva e frenata al 55%. Non piove mai. |
| **Monte Jump** | Trampolino in cima al passo: in volo non si sterza, non si accelera e non si frena, e all'atterraggio si prende il 12% di danni. Ai box la riparazione completa è obbligatoria (16 secondi). |
| **Aurora** | Ghiaccio e notte insieme: l'aderenza è sempre quella della pioggia con le gomme da asciutto e si vede solo dove arrivano fari e lampioni. Gomme da pioggia vietate. Non piove mai. |
| **Luna Park** | Eliminazione: ogni volta che il primo completa un giro l'ultima auto in gara è eliminata, oltre a quelle che si ritirano, finché ne restano 6 (non nelle prove e in qualifica). Chi è eliminato resta in classifica e prende i punti della sua posizione, davanti ai ritirati. Gara di notte, trampolino (6% di danni all'atterraggio) e incrocio a raso. Niente safety car: ogni neutralizzazione è bandiera rossa. |
| **Stazione orbitale** | Gravità ridotta: aderenza in curva e frenata al 55%. Un teleporter è parte obbligatoria del giro. Oltre la passerella (150 px dal bordo) c'è il vuoto: chi ci cade viene rimesso in pista. Non piove mai. Niente safety car e niente bandiera rossa: la gara non si neutralizza mai. |
| **Aeroporto** | I due rettilinei lunghi sono attaccati, uniti da un anello stretto a un capo e da un'inversione attorno a una boa (un ostacolo vero) all'altro. Si può passare dall'uno all'altro: chi lo fa (tutte le ruote oltre 30 px dalla linea in mezzo) prende una doppia penalità, 25 secondi (bandiera nera se aveva già uno stop and go); in qualifica bandiera nera, con i tempi annullati; nelle prove giro non valido. Vento di traverso sui rettilinei lunghi, da nord o da sud secondo la gara, con le raffiche: sposta l'auto di lato, di più in velocità. Mai bandiera rossa: ogni neutralizzazione è safety car. In qualifica due piogge insieme contano come una sola. Strade larghe (240 px). |

## Campionati

Classic, Gran Premio ed Endurance si corrono su 3, 6, 12 piste estratte a sorte o su tutte. Il numero di gare conta solo per aprire i GP internazionali.

Il campionato **Internazionale** si corre solo sui GP internazionali, con prove, qualifiche, sprint di 15 giri e gara di 40. Per iniziarlo servono la **licenza Internazionale** (9 giri in Gold su un GP internazionale a sorte, tentativi illimitati) e tutti i GP internazionali aperti. Anche la licenza si corre solo mentre sono tutti aperti.

## GP internazionali

Vincendo l'Endurance con tutte le gare si aprono tutti per 7 giorni; con 12 gare se ne sceglie uno solo, sempre per 7 giorni; con 3 o 6 gare non si aprono. Formato: sprint di 15 giri e gara di 40 giri, sempre in Gold; chi vince entra nella hall of fame.

| Pista | Regole speciali |
|---|---|
| **Sydney** | Mondo grande il doppio delle altre piste. Niente guasti al motore. Niente pioggia di base: da 0 a 3 piogge, ognuna di 3-6 giri (se si sovrappongono c'è la doppia pioggia). |
| **Buenos Aires** | Le stesse regole di Sydney. Ha anche una piazza lastricata dove si può guidare ovunque. |
| **Londra** | Le stesse regole di Sydney, ma in notturna: si vede solo dove arrivano fari e lampioni. |
| **Roma** | Le stesse regole di Sydney. Ha tre piazze lastricate dove si può guidare ovunque; il Colosseo e la cupola di San Pietro sono ostacoli. |
