// Rally 1977 · pista finale: Roma
// Formato e campi: vedi piste1977/README.md
// GP internazionale con le stesse regole di Sydney: mondo doppio, niente guasti al motore, da 0 a 3 piogge di 3-6 giri.
RallyPiste.add({
  id:"roma",
  name:"Roma",
  desc:"GP internazionale: il doppio di ogni altra pista, attorno al Colosseo, sui ponti del Tevere e attraverso piazze lastricate",
  special:"roma",
  world:[9600,7200],
  worldRes:0.375,
  seed:753,
  forests:12,
  forestsAt:[[7200,1800,550],[1700,1500,350],[3500,5400,380]],
  trees:800,
  buildings:1800,
  engineFail:false,
  rain:{"normal":false,"countMin":0,"countMax":3,"lapsMin":3,"lapsMax":6},
  waypoints:[[1133,5881],[1143,6295],[1503,6500],[1923,6500],[2336,6500],[2748,6500],[3161,6500],[3574,6500],[3986,6500],[4399,6500],[4812,6500],[5224,6500],[5637,6500],[6050,6500],[6462,6500],[6875,6500],[7288,6500],[7788,6500],[8002,6452],[8227,6345],[8453,6238],[8678,6131],[8804,6021],[8850,5860],[8850,5680],[8768,5482],[8570,5400],[8290,5400],[7893,5400],[7497,5400],[7100,5400],[6703,5400],[6306,5400],[5910,5400],[5513,5400],[5183,5400],[5023,5359],[4903,5245],[4765,5024],[4626,4802],[4583,4609],[4669,4431],[4850,4250],[5031,4069],[5212,3888],[5424,3800],[5724,3800],[6101,3800],[6477,3800],[6854,3800],[7231,3800],[7607,3800],[7984,3800],[8284,3800],[8459,3743],[8568,3595],[8633,3402],[8697,3210],[8761,3018],[8750,2787],[8648,2557],[8545,2327],[8443,2098],[8428,1897],[8481,1704],[8534,1510],[8586,1317],[8530,1030],[8268,900],[7938,900],[7591,900],[7243,900],[6896,900],[6549,900],[6249,900],[6057,969],[5954,1145],[5899,1440],[5850,1700],[5801,1960],[5746,2255],[5643,2431],[5451,2500],[5167,2500],[4884,2500],[4600,2500],[4388,2412],[4300,2200],[4300,1900],[4300,1650],[4300,1400],[4300,1100],[4212,888],[4000,800],[3700,800],[3273,800],[2846,800],[2419,800],[1992,800],[1564,800],[1244,800],[1050,866],[936,1036],[882,1234],[828,1432],[774,1630],[797,1849],[964,1992],[1247,2091],[1592,2212],[1936,2333],[2280,2453],[2526,2539],[2652,2634],[2700,2784],[2700,3044],[2700,3471],[2700,3751],[2629,3937],[2453,4029],[2175,4062],[1948,4088],[1722,4115],[1424,4150],[1195,4306],[1191,4582],[1315,4831],[1440,5079],[1436,5319],[1335,5506],[1234,5694]],
  finish:[5600,6500],
  lakes:[],
  // il Tevere: la pista lo passa su due ponti
  river:[[3300,-20],[3550,900],[3350,1800],[3600,2800],[3300,3700],[3550,4600],[3150,5500],[3350,6500],[3100,7220]],
  // San Pietro, Piazza del Popolo e Piazza Venezia: si può guidare ovunque
  squares:[{"x":2650,"y":3300,"w":620,"h":700,"fountain":{"x":2900,"y":3110,"r":44},"statues":[{"x":2480,"y":3300,"r":30}]},{"x":5850,"y":1700,"w":640,"h":560,"fountain":{"x":6060,"y":1700,"r":48},"statues":[]},{"x":4950,"y":4150,"w":620,"h":520,"statues":[{"x":5130,"y":4310,"r":34}]}],
  zones:[["Colosseo",8650,5550],["San Pietro",2700,3300],["Piazza del Popolo",5850,1700],["Piazza Venezia",4900,4200],["Ponte Milvio",3500,800]],
  colors:{"grass":"#a08a6c","greens":["#9a8466","#a79072","#947e60","#ad9678","#9d876a"],"flowers":["#b9a486","#86725a"],"sand":"#cdb88c","water":["#4a6a4e","#5c7e5e","#9ab898"],"dirt":["#c6b490","#b8a682","#d2c09c"],
    "trees":[["#4a6a2c","#5f8238","#86a856"]],"pines":[["#2c4f24","#4a7838"]],"pineRatio":0.6,"mini":"#8a765a",
    "city":true,"roofs":["#b5613b","#c2703f","#a5532f","#cf8450","#b8734a","#d9a066","#9c4c34"],"kerb":["#f4f4f0","#8e1b2b"]},
  clear:[{x:7100,y:4650,r:560},{x:6500,y:3100,r:380},{x:1650,y:3350,r:300},{x:2650,y:3300,r:470},{x:5850,y:1700,r:430},{x:4950,y:4150,r:410}],
  // il Colosseo è un ostacolo (tre cerchi che ne coprono l’ellisse); così la cupola di San Pietro
  obstacles:[{x:6990,y:4650,r:330},{x:7100,y:4650,r:345},{x:7210,y:4650,r:330},{x:1650,y:3350,r:170}],
  decor(w){
    const TAU=Math.PI*2, el=(x,y,a,b,c)=>{ w.fillStyle=c; w.beginPath(); w.ellipse(x,y,a,b,0,0,TAU); w.fill(); };
    // Colosseo: anelli di arcate, gradinate e arena coi sotterranei
    el(7135,4695,450,370,'rgba(0,0,0,.32)'); el(7100,4650,445,350,'#d8c49a'); el(7100,4650,415,320,'#a98f62'); el(7100,4650,395,302,'#d2bb8c');
    for(let k=0;k<72;k++){ const a=k/72*TAU; w.fillStyle='#6a5638'; w.beginPath(); w.ellipse(7100+Math.cos(a)*430,4650+Math.sin(a)*335,9,13,a+Math.PI/2,0,TAU); w.fill(); }
    for(let k=0;k<5;k++) el(7100,4650,370-k*42,280-k*34,k%2?'#bfa676':'#cdb584');
    el(7100,4650,175,115,'#8a7450'); w.strokeStyle='#5c4a30'; w.lineWidth=6; for(let k=-3;k<=3;k++){ const h=Math.sqrt(1-(k*34/115)**2)*170; w.beginPath(); w.moveTo(7100-h,4650+k*34*0.95); w.lineTo(7100+h,4650+k*34*0.95); w.stroke(); }
    // San Pietro: la cupola e il colonnato
    w.fillStyle='rgba(0,0,0,.3)'; w.fillRect(1500,3230,350,300); w.fillStyle='#e0d6c0'; w.fillRect(1480,3205,350,290); el(1650,3350,135,135,'#8fa3a8'); el(1642,3342,118,118,'#a9bcc0');
    w.strokeStyle='#d8dfe0'; w.lineWidth=5; for(let k=0;k<12;k++){ w.beginPath(); w.moveTo(1650,3350); w.lineTo(1650+Math.cos(k/12*TAU)*132,3350+Math.sin(k/12*TAU)*132); w.stroke(); } el(1650,3350,26,26,'#e8dfc8'); el(1650,3350,10,10,'#e0b25a');
    // Circo Massimo
    w.fillStyle='#8fa05a'; w.beginPath(); w.roundRect(6050,2960,900,280,140); w.fill(); w.strokeStyle='#cdb584'; w.lineWidth=12; w.stroke(); w.fillStyle='#cdb584'; w.fillRect(6230,3090,540,20);
  }
});
