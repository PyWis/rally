// Rally 1977 · pista: Aeroporto
// Formato e campi: vedi piste1977/README.md
// Un lungo rettangolo attorno alle piste di volo, battuto dal vento ("wind"): soffia di traverso sui rettilinei lunghi,
// da nord o da sud secondo la gara, con le raffiche. "noRed":true: mai bandiera rossa, si neutralizza sempre con la safety car.
RallyPiste.add({
  id:"aeroporto",
  name:"Aeroporto",
  desc:"Un lungo rettangolo attorno alle piste di volo: due rettilinei infiniti e quattro curve a 90° · vento di traverso con le raffiche · sempre safety car, mai bandiera rossa",
  seed:1903,
  world:[9600,4800],
  worldRes:0.4,
  width:240,
  noRed:true,
  wind:{"a":90,"da":35,"v":22,"gust":34},   // a: direzione in gradi (90 = verso sud, oppure al contrario), da: quanto oscilla, v: forza, gust: raffiche
  forests:10,
  trees:420,
  waypoints:[[700,3710],[770,3880],[940,3950],[1180,3950],[1606,3950],[2032,3950],[2458,3950],[2884,3950],[3309,3950],[3735,3950],[4161,3950],[4587,3950],[5013,3950],[5439,3950],[5865,3950],[6291,3950],[6716,3950],[7142,3950],[7568,3950],[7994,3950],[8420,3950],[8660,3950],[8830,3880],[8900,3710],[8900,3470],[8900,3052],[8900,2634],[8900,2216],[8900,1798],[8900,1380],[8900,1140],[8830,970],[8660,900],[8420,900],[7994,900],[7568,900],[7142,900],[6716,900],[6291,900],[5865,900],[5439,900],[5013,900],[4587,900],[4161,900],[3735,900],[3309,900],[2884,900],[2458,900],[2032,900],[1606,900],[1180,900],[940,900],[770,970],[700,1140],[700,1380],[700,1798],[700,2216],[700,2634],[700,3052],[700,3470]],
  finish:[4300,3950],
  lakes:[],
  river:[],
  zones:[["Curva degli hangar",8850,3850],["Testata 09",750,1000],["Testata 27",8850,1000],["Curva della torre",750,3850]],
  colors:{"grass":"#6f8f45","greens":["#698840","#77984c","#62803a","#7f9f55","#6c8b43"],"flowers":["#e8d84a","#f2f2f2"],"sand":"#c9bc92","water":["#2f6fb0","#4486c4","#9cc8ea"],"dirt":["#a39a80","#938a70","#b3aa90"],"trees":[["#35602a","#477a38","#689a50"]],"pines":[["#24461f","#35632c"]],"pineRatio":0.3,"mini":"#5f7d3c","kerb":["#f4f4f0","#ff8a1c"]},
  // terminal, hangar e torre di controllo (edifici veri: ci si sbatte contro)
  blocks:[{"x":4600,"y":3080,"w":1500,"h":150,"c":"#b8c4d0"},{"x":4600,"y":2960,"w":420,"h":120,"c":"#8ea2b8"},{"x":7300,"y":3080,"w":300,"h":220,"c":"#7d8a96"},{"x":7660,"y":3080,"w":300,"h":220,"c":"#8a7d6e"},{"x":8020,"y":3080,"w":300,"h":220,"c":"#7d8a96"},{"x":2500,"y":3050,"w":90,"h":90,"c":"#d8dde2"},{"x":1800,"y":3080,"w":420,"h":200,"c":"#a5685a"}],
  clear:[{x:1700,y:2400,r:1000},{x:2900,y:2400,r:1000},{x:4100,y:2400,r:1000},{x:5300,y:2400,r:1000},{x:6500,y:2400,r:1000},{x:7900,y:2400,r:1000}],
  // piste di volo, vie di rullaggio e piazzale
  ground(w){
    const rw=(y,h)=>{ w.fillStyle='rgba(0,0,0,.18)'; w.fillRect(1290,y-h/2-10,7020,h+20); w.fillStyle='#4a4e54'; w.fillRect(1300,y-h/2,7000,h);
      w.fillStyle='#e8e8e0'; w.fillRect(1300,y-h/2+8,7000,5); w.fillRect(1300,y+h/2-13,7000,5); for(let x=1900;x<7700;x+=170) w.fillRect(x,y-4,90,8);
      for(const x of [1340,8100]) for(let k=0;k<8;k++) w.fillRect(x,y-h/2+24+k*(h-48)/8,160,(h-48)/16);
      w.font='bold 90px sans-serif'; w.textAlign='center'; w.textBaseline='middle'; for(const [x,t,a] of [[1640,'09',Math.PI/2],[7960,'27',-Math.PI/2]]){ w.save(); w.translate(x,y); w.rotate(a); w.fillText(t,0,0); w.restore(); } };
    w.fillStyle='#73777c'; w.fillRect(1500,2560,6700,90); for(const x of [1700,4700,7900]) w.fillRect(x-45,1500,90,1100);   // rullaggio
    w.fillStyle='#8b8f94'; w.fillRect(3500,2560,2200,560); w.fillRect(7050,2600,1200,520); w.fillRect(1550,2600,1050,520);
    w.strokeStyle='#ffd23f'; w.lineWidth=5; w.beginPath(); w.moveTo(1500,2605); w.lineTo(8200,2605); w.stroke();
    rw(1550,210); rw(2150,210);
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
    plane(3850,2790,Math.PI/2,0.9,'#d7262b'); plane(4350,2760,Math.PI/2,0.9,'#2f62d8'); plane(4900,2760,Math.PI/2,0.9,'#2a9d4a'); plane(5400,2790,Math.PI/2,0.9,'#f07a1c');
    plane(3300,1550,0,1.15,'#2f62d8'); plane(6400,2605,Math.PI,0.9,'#f2c320'); plane(7300,2810,Math.PI/2,0.6,'#d7262b'); plane(7660,2810,Math.PI/2,0.6,'#6cc4e8');
    w.fillStyle='#e9eef2'; w.beginPath(); w.arc(2500,3050,62,0,TAU); w.fill(); w.fillStyle='#2b4a66'; w.beginPath(); w.arc(2500,3050,48,0,TAU); w.fill(); w.fillStyle='#d8312c'; w.beginPath(); w.arc(2500,3050,16,0,TAU); w.fill();
    for(const [x,y] of [[1500,3520],[8150,3520],[1500,1260],[8150,1260],[4800,1260]]){ w.save(); w.translate(x,y); w.rotate(0.5);
      w.fillStyle='#555'; w.beginPath(); w.arc(0,0,7,0,TAU); w.fill(); for(let k=0;k<5;k++){ w.fillStyle=k%2?'#f4f4f0':'#ff6a1c'; const a=15-k*1.8, b=13-k*1.8; w.beginPath(); w.moveTo(k*18,-a); w.lineTo((k+1)*18,-b); w.lineTo((k+1)*18,b); w.lineTo(k*18,a); w.fill(); } w.restore(); }
  }
});
