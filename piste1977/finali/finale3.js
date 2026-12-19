// Rally 1977 · pista finale: Londra
// Formato e campi: vedi piste1977/README.md
// GP internazionale in notturna con le stesse regole di Sydney: mondo doppio, niente guasti al motore, da 0 a 3 piogge di 3-6 giri.
RallyPiste.add({
  id:"londra",
  name:"Londra",
  desc:"GP internazionale in notturna: il doppio di ogni altra pista, quattro ponti sul Tamigi, il Big Ben e la ruota panoramica",
  special:"londra",
  world:[9600,7200],
  worldRes:0.375,
  seed:1066,
  night:true,
  forests:10,
  forestsAt:[[5200,5500,600],[1800,1600,450]],
  trees:650,
  buildings:1900,
  engineFail:false,
  rain:{"normal":false,"countMin":0,"countMax":3,"lapsMin":3,"lapsMax":6},
  waypoints:[[1211,6700],[1531,6700],[2098,6700],[2665,6700],[3232,6700],[3799,6700],[4366,6700],[4932,6700],[5499,6700],[6066,6700],[6633,6700],[7200,6700],[7586,6483],[7972,6266],[8358,6049],[8637,5892],[8800,5613],[8800,5293],[8800,5008],[8800,4688],[8635,4409],[8356,4253],[8221,4178],[8063,3965],[8120,3706],[8312,3450],[8544,3141],[8736,2885],[8800,2693],[8800,2373],[8800,1956],[8800,1540],[8800,1220],[8706,994],[8480,900],[8160,900],[7700,900],[7240,900],[6920,900],[6694,994],[6600,1220],[6600,1540],[6600,1960],[6600,2280],[6506,2506],[6280,2600],[5960,2600],[5840,2600],[5520,2600],[5294,2506],[5200,2280],[5200,1960],[5200,1440],[5200,1120],[5106,894],[4880,800],[4560,800],[4250,800],[3940,800],[3620,800],[3394,894],[3300,1120],[3300,1440],[3300,1744],[3300,2047],[3300,2367],[3394,2594],[3620,2820],[3746,2946],[3972,3172],[4056,3476],[3978,3786],[3858,4266],[3738,4747],[3661,5058],[3547,5232],[3350,5300],[3030,5300],[2940,5300],[2620,5300],[2394,5206],[2300,4980],[2300,4660],[2300,4129],[2300,3598],[2300,3068],[2300,2537],[2300,2217],[2245,2037],[2099,1920],[1802,1801],[1536,1694],[1239,1576],[941,1608],[800,1873],[800,2193],[800,2685],[800,3176],[800,3668],[800,4160],[800,4480],[879,4690],[1090,4931],[1273,5140],[1350,5384],[1224,5607],[901,5849],[784,6022],[799,6231],[917,6506]],
  finish:[4000,6750],
  lakes:[{"x":5400,"y":5600,"rx":300,"ry":160}],
  // il Tamigi attraversa la città da ovest a est: la pista lo passa su quattro ponti
  river:[[-20,3900],[1500,3600],[2800,4200],[4200,3700],[5400,3300],[6600,3900],[8000,3500],[9620,3800]],
  zones:[["Ponte della Torre",8350,3450],["Westminster",3950,3800],["Hyde Park",5200,1700],["Ponte di Battersea",2300,4000],["Camden",800,1500]],
  colors:{"grass":"#6d6a66","greens":["#68655f","#726f69","#64615c","#787570","#6b6863"],"flowers":["#7d7a74","#5e5b56"],"sand":"#9c8f78","water":["#2b3a44","#33475a","#6f8aa0"],"dirt":["#8f8a80","#857f75","#99948a"],
    "trees":[["#2f5228","#416a34","#5c8a48"]],"pines":[["#24461f","#35632c"]],"pineRatio":0.15,"mini":"#5e5b56",
    "city":true,"tall":true,"roofs":["#5a4a44","#7a6a5c","#4a4f58","#8e8a84","#6a3a32","#3e444c","#9a8a74"],"kerb":["#d8312c","#f4f4f0"]},
  lampColor:"rgba(255,214,150,.5)",
  lights:[{"x":4450,"y":3950,"r":300,"c":"rgba(255,220,140,.7)"},{"x":6400,"y":4500,"r":320,"c":"rgba(120,180,255,.6)"},{"x":7250,"y":3714,"r":280,"c":"rgba(255,230,180,.55)"},{"x":4600,"y":6950,"r":240,"c":"rgba(255,60,60,.6)"}],
  clear:[{x:4450,y:3950,r:200},{x:6400,y:4500,r:320}],
  obstacles:[{x:4450,y:3950,r:46}],
  // Big Ben (torre vista dall’alto), ruota panoramica e Tower Bridge disegnato sopra il fiume
  decor(w){
    w.save(); w.translate(4450,3950);
    w.fillStyle='rgba(0,0,0,.35)'; w.fillRect(-30,-30,110,80);
    w.fillStyle='#c9a65a'; w.fillRect(-44,-44,88,88); w.fillStyle='#a8873f'; w.fillRect(-30,-30,60,60);
    w.fillStyle='#f4ecd0'; w.beginPath(); w.arc(0,0,18,0,Math.PI*2); w.fill(); w.strokeStyle='#2a2a2a'; w.lineWidth=3;
    w.beginPath(); w.moveTo(0,0); w.lineTo(0,-13); w.moveTo(0,0); w.lineTo(9,4); w.stroke(); w.restore();
    w.save(); w.translate(6400,4500); w.strokeStyle='#e8e8ee'; w.lineWidth=8;
    w.beginPath(); w.arc(0,0,240,0,Math.PI*2); w.stroke(); w.lineWidth=3;
    for(let k=0;k<16;k++){const a=k/16*Math.PI*2; w.beginPath(); w.moveTo(0,0); w.lineTo(Math.cos(a)*240,Math.sin(a)*240); w.stroke();
      w.fillStyle='#6fa8ff'; w.fillRect(Math.cos(a)*240-12,Math.sin(a)*240-12,24,24);}
    w.fillStyle='#ccc'; w.beginPath(); w.arc(0,0,20,0,Math.PI*2); w.fill(); w.restore();
    // Tower Bridge: due torri sul Tamigi unite da due passerelle
    w.fillStyle='#8e98a4'; w.fillRect(7100,3690,300,12); w.fillRect(7100,3730,300,12);
    for(const x of [7100,7400]){ w.fillStyle='rgba(0,0,0,.3)'; w.fillRect(x-50,3666,120,110);
      w.fillStyle='#b9b2a2'; w.fillRect(x-60,3656,120,110); w.fillStyle='#2f62d8'; w.fillRect(x-60,3656,120,14); w.fillRect(x-60,3752,120,14); }
  }
});
