// Rally 1977 · pista: Luna Park
// Formato e campi: vedi piste1977/README.md
// "knockout":6: ogni volta che il primo completa un giro l’ultima auto in gara è eliminata, oltre a quelle che si ritirano;
// le eliminazioni si fermano quando restano 6 auto. Trampolino sul rettilineo nord, incrocio a raso e gara di notte.
RallyPiste.add({
  id:"lunapark",
  name:"Luna Park",
  desc:"A ogni giro l’ultima auto è eliminata, finché ne restano 6 · di notte tra le giostre: un trampolino (6% di danni) e un incrocio a raso · niente safety car: ogni neutralizzazione è bandiera rossa",
  seed:1895,
  knockout:6,
  cross:true,
  noSC:true,
  night:true,
  nightShade:"rgba(14,6,34,.72)",
  jump:{"wp":16,"dmg":6},
  forests:8,
  trees:650,
  waypoints:[[750,4150],[1600,4350],[2600,4350],[3600,4350],[4500,4230],[5300,3850],[5700,3150],[5250,2550],[4500,2400],[3700,2400],[2900,2400],[2000,2400],[1100,2250],[650,1650],[800,950],[1600,600],[2500,570],[3400,570],[4400,570],[5300,750],[5650,1300],[5050,1750],[4150,1550],[3350,1350],[2900,1750],[2900,2400],[2850,3000],[2300,3400],[1600,3380],[950,3350],[550,3700]],
  finish:[2600,4350],
  lakes:[{"x":4300,"y":3250,"rx":430,"ry":260}],
  river:[],
  zones:[["Incrocio",2900,2400],["Curva delle tazze",5650,1300],["Ruota panoramica",5650,3000],["Tunnel dell’amore",700,1500]],
  colors:{"grass":"#3a5a34","greens":["#355430","#40633a","#304c2c","#466c3f","#38572f"],"flowers":["#ff6ac2","#ffe14a"],"sand":"#c8a878","water":["#24508c","#3468ac","#8fc4f0"],"dirt":["#a8845a","#94744c","#ba966a"],"trees":[["#24521e","#35702a","#559a40"],["#7a2f6a","#a04a8c","#d07ab8"]],"pines":[["#1b421a","#2a6026"]],"pineRatio":0.15,"mini":"#33502e","kerb":["#ffe14a","#e0338a"]},
  lampColor:"rgba(255,214,150,.5)",
  lights:[{"x":1900,"y":1500,"r":520,"c":"rgba(255,60,170,.6)"},{"x":4300,"y":3250,"r":520,"c":"rgba(60,200,255,.5)"},{"x":3900,"y":1950,"r":300,"c":"rgba(255,220,60,.6)"},{"x":1500,"y":2900,"r":330,"c":"rgba(120,255,120,.55)"},{"x":4400,"y":1050,"r":320,"c":"rgba(190,90,255,.6)"},{"x":6050,"y":2150,"r":380,"c":"rgba(255,120,40,.6)"},{"x":3550,"y":2850,"r":300,"c":"rgba(255,90,90,.55)"}],
  obstacles:[{x:1500,y:2900,r:120},{x:4400,y:1050,r:110},{x:3550,y:2850,r:90}],
  clear:[{x:2900,y:2400,r:380},{x:1900,y:1500,r:450},{x:1500,y:2900,r:210},{x:4400,y:1050,r:220},{x:3550,y:2850,r:200},{x:6050,y:2150,r:260},{x:3900,y:1950,r:180}],
  // ruota panoramica, giostre a spicchi, tendone del circo e bancarelle
  decor(w){
    const TAU=Math.PI*2, col=['#e0338a','#ffe14a','#3cc8ff','#7ee05a','#ff8a1c','#a05aff'];
    const wheel=(x,y,r)=>{ w.save(); w.translate(x,y); w.fillStyle='rgba(0,0,0,.28)'; w.beginPath(); w.arc(18,22,r,0,TAU); w.fill();
      w.strokeStyle='#f0e8ff'; w.lineWidth=9; w.beginPath(); w.arc(0,0,r,0,TAU); w.stroke(); w.lineWidth=4; w.beginPath(); w.arc(0,0,r*0.62,0,TAU); w.stroke();
      for(let k=0;k<16;k++){ const a=k/16*TAU, cx=Math.cos(a)*r, cy=Math.sin(a)*r; w.strokeStyle='rgba(240,232,255,.8)'; w.beginPath(); w.moveTo(0,0); w.lineTo(cx,cy); w.stroke();
        w.fillStyle=col[k%6]; w.beginPath(); w.arc(cx,cy,24,0,TAU); w.fill(); w.strokeStyle='#22143a'; w.stroke(); }
      w.fillStyle='#ffe14a'; w.beginPath(); w.arc(0,0,28,0,TAU); w.fill(); w.restore(); };
    const ride=(x,y,r,c1,c2,n=12)=>{ w.save(); w.translate(x,y); w.fillStyle='rgba(0,0,0,.32)'; w.beginPath(); w.arc(12,15,r,0,TAU); w.fill();
      for(let k=0;k<n;k++){ w.fillStyle=k%2?c1:c2; w.beginPath(); w.moveTo(0,0); w.arc(0,0,r,k/n*TAU,(k+1)/n*TAU); w.closePath(); w.fill(); }
      w.strokeStyle='#ffe9a8'; w.lineWidth=6; w.beginPath(); w.arc(0,0,r-3,0,TAU); w.stroke();
      for(let k=0;k<n;k++){ const a=(k+.5)/n*TAU; w.fillStyle='#fff6c8'; w.beginPath(); w.arc(Math.cos(a)*(r-3),Math.sin(a)*(r-3),6,0,TAU); w.fill(); }
      w.fillStyle='#f4f4f0'; w.beginPath(); w.arc(0,0,r*0.14,0,TAU); w.fill(); w.restore(); };
    w.fillStyle='#8a7a6a'; w.beginPath(); w.arc(1900,1500,390,0,TAU); w.fill();   // piazzale della ruota
    wheel(1900,1500,310);
    ride(1500,2900,120,'#e0338a','#f4f4f0'); ride(4400,1050,110,'#a05aff','#ffe14a'); ride(3550,2850,90,'#d8312c','#f4f4f0',16);
    // bancarelle a strisce
    for(const [x,y,c] of [[3700,1950,0],[3820,1950,2],[3940,1950,3],[4060,1950,4],[6050,2020,1],[6050,2140,5],[6050,2260,2]]){
      w.fillStyle='rgba(0,0,0,.3)'; w.fillRect(x-38,y-26,90,66); for(let k=0;k<6;k++){ w.fillStyle=k%2?'#f4f4f0':col[c]; w.fillRect(x-45+k*15,y-33,15,66); } }
    // barchette a cigno sul laghetto
    for(const [x,y] of [[4100,3200],[4350,3320],[4520,3160]]){ w.fillStyle='#f8f8ff'; w.beginPath(); w.ellipse(x,y,24,14,0.3,0,TAU); w.fill(); w.fillStyle='#ff8a1c'; w.beginPath(); w.arc(x+24,y+6,5,0,TAU); w.fill(); }
  }
});
