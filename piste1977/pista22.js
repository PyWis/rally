// Rally 1977 · pista: Aeroporto
// Formato e campi: vedi piste1977/README.md
// Due rettilinei lunghissimi e attaccati ("twin"), senza niente in mezzo, uniti da un anello stretto a est e da un’inversione attorno a una boa a ovest, battuti dal vento ("wind"): soffia di traverso sui rettilinei lunghi,
// da nord o da sud secondo la gara, con le raffiche. "noRed":true: mai bandiera rossa, si neutralizza sempre con la safety car.
RallyPiste.add({
  id:"aeroporto",
  name:"Aeroporto",
  desc:"Due rettilinei infiniti attaccati l’uno all’altro, percorsi in versi opposti, con un anello stretto a un capo e un’inversione secca attorno a una boa all’altro · chi passa sull’altro rettilineo prende una doppia penalità · vento di traverso con le raffiche · sempre safety car, mai bandiera rossa",
  layout:3,             // tracciato ridisegnato: record e fantasma ripartono da zero
  seed:1903,
  world:[9600,4800],
  worldRes:0.4,
  width:240,
  noRed:true,
  wind:{"a":90,"da":35,"v":22,"gust":34},   // a: direzione in gradi (90 = verso sud, oppure al contrario), da: quanto oscilla, v: forza, gust: raffiche
  forests:10,
  trees:420,
  waypoints:[[8000,2520],[7500,2520],[7000,2520],[6500,2520],[6000,2520],[5500,2520],[5000,2520],[4500,2520],[4000,2520],[3500,2520],[3000,2520],[2500,2520],[2000,2520],[1500,2520],[1190,2525],[900,2570],[780,2520],[730,2400],[780,2280],[900,2230],[1190,2275],[1500,2280],[2000,2280],[2500,2280],[3000,2280],[3500,2280],[4000,2280],[4500,2280],[5000,2280],[5500,2280],[6000,2280],[6500,2280],[7000,2280],[7500,2280],[8000,2280],[8290,2235],[8620,2130],[8755,2166],[8854,2265],[8890,2400],[8854,2535],[8755,2634],[8620,2670],[8290,2565]],
  twin:{a:[-2,15],b:[19,36]},   // rettilinei attaccati: tratti di waypoint (ovest ed est). Passare dall’uno all’altro è una doppia penalità, in qualifica bandiera nera
  finish:[4800,2520],
  standOut:true,        // tribuna dietro i box: dall’altra parte c’è l’altro rettilineo
  obstacles:[{x:900,y:2400,r:24}],   // la boa
  lakes:[],
  river:[],
  zones:[["Boa",730,2400],["Anello",8890,2400]],
  colors:{"grass":"#6f8f45","greens":["#698840","#77984c","#62803a","#7f9f55","#6c8b43"],"flowers":["#e8d84a","#f2f2f2"],"sand":"#c9bc92","water":["#2f6fb0","#4486c4","#9cc8ea"],"dirt":["#a39a80","#938a70","#b3aa90"],"trees":[["#35602a","#477a38","#689a50"]],"pines":[["#24461f","#35632c"]],"pineRatio":0.3,"mini":"#5f7d3c","kerb":["#f4f4f0","#ff8a1c"]},
  // terminal, hangar e torre di controllo (edifici veri: ci si sbatte contro)
  blocks:[{"x":4800,"y":3830,"w":1500,"h":150,"c":"#b8c4d0"},{"x":4800,"y":3950,"w":420,"h":120,"c":"#8ea2b8"},{"x":6400,"y":3830,"w":300,"h":220,"c":"#7d8a96"},{"x":6760,"y":3830,"w":300,"h":220,"c":"#8a7d6e"},{"x":7120,"y":3830,"w":300,"h":220,"c":"#7d8a96"},{"x":2700,"y":3780,"w":90,"h":90,"c":"#d8dde2"},{"x":3400,"y":3830,"w":420,"h":200,"c":"#a5685a"}],
  clear:[{x:2900,y:1250,r:900},{x:4200,y:1250,r:900},{x:5500,y:1250,r:900},{x:6700,y:1250,r:900},{x:3200,y:3400,r:800},{x:4600,y:3400,r:800},{x:5700,y:3400,r:800},{x:6700,y:3400,r:800}],
  // piste di volo, vie di rullaggio e piazzale
  ground(w){
    const rw=(y,h)=>{ const X=2350, LW=4900; w.fillStyle='rgba(0,0,0,.18)'; w.fillRect(X-10,y-h/2-10,LW+20,h+20); w.fillStyle='#4a4e54'; w.fillRect(X,y-h/2,LW,h);
      w.fillStyle='#e8e8e0'; w.fillRect(X,y-h/2+8,LW,5); w.fillRect(X,y+h/2-13,LW,5); for(let x=X+600;x<X+LW-600;x+=170) w.fillRect(x,y-4,90,8);
      for(const x of [X+40,X+LW-200]) for(let k=0;k<8;k++) w.fillRect(x,y-h/2+24+k*(h-48)/8,160,(h-48)/16);
      w.font='bold 90px sans-serif'; w.textAlign='center'; w.textBaseline='middle'; for(const [x,t,a] of [[X+340,'09',Math.PI/2],[X+LW-340,'27',-Math.PI/2]]){ w.save(); w.translate(x,y); w.rotate(a); w.fillText(t,0,0); w.restore(); } };
    w.fillStyle='#73777c'; w.fillRect(2500,3170,4700,90); for(const x of [2700,4800,6900]) w.fillRect(x-45,800,90,560);   // rullaggio
    w.fillStyle='#8b8f94'; w.fillRect(3950,3260,1700,620); w.fillRect(6200,3260,1120,620); w.fillRect(2560,3260,1100,620);
    w.strokeStyle='#ffd23f'; w.lineWidth=5; w.beginPath(); w.moveTo(2500,3215); w.lineTo(7200,3215); w.stroke();
    rw(800,210); rw(1360,210);
  },
  // aerei parcheggiati e in rullaggio, torre, maniche a vento
  decor(w){
    const TAU=Math.PI*2;
    const plane=(x,y,a,s,c)=>{ w.save(); w.translate(x,y); w.rotate(a); w.scale(s,s);
      for(const sh of [1,0]){ w.save(); if(sh) w.translate(12,16); const f=(v)=>{ w.fillStyle=sh?'rgba(0,0,0,.28)':v; };
        f('#cfd6de'); w.beginPath(); w.moveTo(30,-10); w.lineTo(-40,-150); w.lineTo(-68,-150); w.lineTo(-30,-10); w.lineTo(-30,10); w.lineTo(-68,150); w.lineTo(-40,150); w.lineTo(30,10); w.fill();
        w.beginPath(); w.moveTo(-120,-6); w.lineTo(-150,-56); w.lineTo(-168,-56); w.lineTo(-150,0); w.lineTo(-168,56); w.lineTo(-150,56); w.lineTo(-120,6); w.fill();
        f('#f4f6f8'); w.beginPath(); w.ellipse(-10,0,150,17,0,0,TAU); w.fill(); if(!sh){ w.fillStyle=c; w.fillRect(-160,-5,70,10); w.fillStyle='#22303e'; w.fillRect(118,-8,12,16); w.fillStyle='#8a94a0'; for(const [px,py] of [[-6,-62],[-6,62]]) w.fillRect(px-18,py-9,40,18); } w.restore(); }
      w.restore(); };
    plane(4150,3480,Math.PI/2,0.9,'#d7262b'); plane(4600,3480,Math.PI/2,0.9,'#2f62d8'); plane(5050,3480,Math.PI/2,0.9,'#2a9d4a'); plane(5480,3480,Math.PI/2,0.9,'#f07a1c');
    plane(3500,1360,0,1.15,'#2f62d8'); plane(6100,3215,Math.PI,0.9,'#f2c320'); plane(6400,3560,Math.PI/2,0.6,'#d7262b'); plane(6760,3560,Math.PI/2,0.6,'#6cc4e8');
    w.fillStyle='#e9eef2'; w.beginPath(); w.arc(2700,3780,62,0,TAU); w.fill(); w.fillStyle='#2b4a66'; w.beginPath(); w.arc(2700,3780,48,0,TAU); w.fill(); w.fillStyle='#d8312c'; w.beginPath(); w.arc(2700,3780,16,0,TAU); w.fill();
    // linea gialla doppia tra i due rettilinei attaccati: da non superare
    w.fillStyle='#ffc21c'; w.fillRect(1190,2392,7010,5); w.fillRect(1190,2403,7010,5);
    // la boa
    w.fillStyle='rgba(0,0,0,.35)'; w.beginPath(); w.arc(908,2410,26,0,TAU); w.fill();
    for(const [q,c] of [[26,'#ff6a1c'],[19,'#f4f4f0'],[12,'#ff6a1c'],[5,'#ffd23f']]){ w.fillStyle=c; w.beginPath(); w.arc(900,2400,q,0,TAU); w.fill(); }
    for(const [x,y] of [[2900,2800],[6700,2800],[2900,2000],[6700,2000],[4800,2000]]){ w.save(); w.translate(x,y); w.rotate(0.5);
      w.fillStyle='#555'; w.beginPath(); w.arc(0,0,7,0,TAU); w.fill(); for(let k=0;k<5;k++){ w.fillStyle=k%2?'#f4f4f0':'#ff6a1c'; const a=15-k*1.8, b=13-k*1.8; w.beginPath(); w.moveTo(k*18,-a); w.lineTo((k+1)*18,-b); w.lineTo((k+1)*18,b); w.lineTo(k*18,a); w.fill(); } w.restore(); }
  }
});
