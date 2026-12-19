// Rally 1977 · pista finale: Buenos Aires
// Formato e campi: vedi piste1977/README.md
// GP internazionale con le stesse regole di Sydney: mondo doppio, niente guasti al motore, da 0 a 3 piogge di 3-6 giri.
RallyPiste.add({
  id:"buenosaires",
  name:"Buenos Aires",
  desc:"GP internazionale: il doppio di ogni altra pista, tra i viali larghi, l’Obelisco, i tetti colorati della Boca e il Río de la Plata",
  special:"buenosaires",
  world:[9600,7200],
  worldRes:0.375,
  seed:1536,
  forests:12,
  forestsAt:[[2300,1700,500],[5600,5800,420]],
  trees:700,
  buildings:1800,
  engineFail:false,
  rain:{"normal":false,"countMin":0,"countMax":3,"lapsMin":3,"lapsMax":6},
  waypoints:[[1200,6600],[3000,6750],[5000,6750],[6600,6600],[7300,6000],[7200,5000],[6400,4800],[5600,4900],[5200,5450],[4200,5450],[3600,4800],[3700,4000],[4400,3600],[5400,3600],[6400,3400],[7100,2800],[7200,1900],[6900,1000],[6000,800],[5300,1150],[5100,1900],[4200,2350],[3200,2100],[2900,1400],[3300,650],[2500,450],[1500,500],[900,1100],[1600,1600],[2200,2400],[2300,3200],[1500,3600],[900,3400],[600,4300],[1100,5000],[600,5700],[800,6300]],
  finish:[4000,6750],
  // il Río de la Plata a est
  lakes:[{"x":9500,"y":3600,"rx":1300,"ry":4300,"beach":0},{"x":5600,"y":2200,"rx":340,"ry":220}],
  river:[],
  // Plaza de la República con l’Obelisco (ostacolo al centro della piazza, fuori traiettoria)
  squares:[{"x":4900,"y":3500,"w":760,"h":520,"statues":[{"x":4900,"y":3330,"r":36}]}],
  zones:[["Obelisco",4900,3600],["Curva della Boca",7300,6000],["Costanera",7200,1900],["Palermo",2900,1400],["Avenida de Mayo",3700,4000]],
  colors:{"grass":"#8f8a80","greens":["#8a857b","#96918a","#858077","#9c968c","#8c877e"],"flowers":["#a39e94","#7d786f"],"sand":"#d8c49a","water":["#7a6a4a","#8c7c5a","#b8a88a"],"dirt":["#c8c1b3","#bdb6a8","#d3ccbe"],
    "trees":[["#5a3a8a","#7a52b0","#a07ad6"],["#3f6a34","#548444","#78a35e"]],"pines":[["#2e5a2a","#447a3a"]],"pineRatio":0.15,"mini":"#6f6a62",
    "city":true,"tall":true,"roofs":["#d7262b","#2f62d8","#f2c320","#2a9d4a","#f07a1c","#e8e4da","#6cc4e8","#b5523b"]},
  clear:[{x:4900,y:3330,r:120}],
  // l’Obelisco visto dall’alto: base quadrata e punta, con l’ombra lunga
  decor(w){
    w.save(); w.translate(4900,3330);
    w.fillStyle='rgba(0,0,0,.35)'; w.beginPath(); w.moveTo(-18,10); w.lineTo(18,10); w.lineTo(230,140); w.lineTo(200,160); w.closePath(); w.fill();
    w.fillStyle='#e9e4d8'; w.fillRect(-36,-36,72,72); w.fillStyle='#d2ccbe'; w.beginPath(); w.moveTo(-36,-36); w.lineTo(36,-36); w.lineTo(0,0); w.closePath(); w.fill();
    w.fillStyle='#bfb8aa'; w.beginPath(); w.moveTo(36,-36); w.lineTo(36,36); w.lineTo(0,0); w.closePath(); w.fill();
    w.restore();
  }
});
