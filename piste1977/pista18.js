// Rally 1977 · pista: Monte Jump
// Formato e campi: vedi piste1977/README.md
// "jump":{wp,dmg}: al waypoint wp c’è un trampolino. Chi ci passa sopra (oltre ~45 km/h) vola senza controllo
// e all’atterraggio prende dmg% di danni. "fullRepair":true: a ogni sosta la riparazione è sempre completa.
RallyPiste.add({
  id:"montejump",
  name:"Monte Jump",
  desc:"Passo alpino con tornanti e un trampolino in cima: in volo non si controlla l’auto e l’atterraggio costa il 12% di danni · ai box riparazione completa obbligatoria",
  seed:1956,
  jump:{"wp":17,"dmg":12},
  fullRepair:true,
  forests:16,
  trees:1500,
  waypoints:[[900,4300],[2100,4400],[3300,4350],[4300,4100],[4600,3500],[4000,3200],[3400,3400],[2900,3000],[3500,2500],[4600,2500],[5400,2900],[5900,2500],[5600,1900],[6000,1300],[5700,700],[4900,650],[3900,650],[3000,650],[2100,650],[1300,700],[800,1200],[1300,1700],[900,2300],[1500,2800],[1000,3400],[600,3900]],
  finish:[2100,4400],
  lakes:[{"x":2200,"y":3700,"rx":380,"ry":220},{"x":4300,"y":1500,"rx":360,"ry":240}],
  river:[[6420,3300],[5600,3600],[5000,4200],[4700,4820]],
  zones:[["Tornante del rifugio",4600,3500],["Esse della malga",2900,3000],["Atterraggio",2500,650],["Tornante del larice",800,1200]],
  colors:{"grass":"#5d8a3c","greens":["#578434","#669344","#4f7a30","#72a04e","#5c8a3a"],"flowers":["#f2f2f2","#e8c84a","#8a6ad0"],"sand":"#b9ad92","water":["#2f7fb0","#4a96c8","#9ccde8"],"dirt":["#8a7a5c","#7a6a4e","#9c8c6c"],"trees":[["#2f5a24","#3f7430","#5a9444"]],"pines":[["#1a3d1f","#2a5a2e"],["#1f4423","#e8eef0"]],"pineRatio":0.8,"mini":"#4f7a30"},
  // neve e rocce sulla cima (in alto), pietraie lungo i tornanti
  ground(w,api){
    const R=api.R;
    for(let i=0;i<260;i++){ const x=R()*api.W, y=R()*R()*1500, r=40+R()*140;
      const a=0.35+0.4*(1-y/1500); w.save(); w.translate(x,y); w.rotate(R()*3); w.scale(1.6,1.15);   // chiazze di neve dai bordi sfumati
      const g=w.createRadialGradient(0,0,0,0,0,r); g.addColorStop(0,'rgba(245,248,250,'+a.toFixed(2)+')'); g.addColorStop(0.65,'rgba(245,248,250,'+(a*0.8).toFixed(2)+')'); g.addColorStop(1,'rgba(245,248,250,0)');
      w.fillStyle=g; w.beginPath(); w.arc(0,0,r,0,Math.PI*2); w.fill(); w.restore(); }
    for(let i=0;i<700;i++){ w.fillStyle='rgba(140,135,125,.45)'; w.beginPath(); w.arc(R()*api.W,R()*api.H,4+R()*10,0,Math.PI*2); w.fill(); }
  },
  // rifugio alpino e cartello del trampolino
  decor(w){
    w.fillStyle='rgba(0,0,0,.3)'; w.fillRect(3960,2830,180,120);
    w.fillStyle='#7a4a2a'; w.fillRect(3950,2820,180,120); w.fillStyle='#b5523b'; w.fillRect(3940,2810,200,50); w.fillStyle='#8e3a2b'; w.fillRect(3940,2860,200,10);
    w.fillStyle='#f4f4f0'; w.fillRect(4020,2900,30,40);
  }
});
