// Rally 1977 · pista: Vulcano
// Formato e campi: vedi piste1977/README.md
// La pista sale a spirale attorno al cono fino al cratere: lassù un teleporter riporta le auto in valle,
// subito prima del traguardo. Laghi e fiume sono di lava ("lava":true): chi ci finisce dentro si ritira.
RallyPiste.add({
  id:"vulcano",
  name:"Vulcano",
  desc:"Si sale a spirale fino al cratere e un teleporter riporta in valle · lava ovunque: chi ci finisce dentro si ritira",
  seed:1883,
  lava:true,
  forests:4,
  trees:700,
  // waypoint 46 = portale d’entrata (sotto il cratere), 49 = portale d’uscita (in valle); 47 e 48 sono il tratto nascosto
  teleport:[46,49],
  waypoints:[[1500,4400],[2400,4420],[3300,4400],[3893,4353],[4440,4186],[4843,3874],[5179,3560],[5604,3283],[5911,2917],[5769,2488],[5397,2143],[5293,1805],[5339,1348],[4997,1014],[4312,1064],[3785,1154],[3389,944],[2867,717],[2394,901],[2206,1345],[2016,1623],[1535,1742],[1133,1990],[1277,2356],[1688,2635],[1802,2881],[1709,3236],[1911,3528],[2426,3532],[2869,3434],[3170,3545],[3543,3739],[3924,3660],[4097,3333],[4204,3085],[4516,2989],[4848,2831],[4812,2568],[4505,2350],[4360,2183],[4417,1947],[4322,1721],[3978,1687],[3643,1769],[3428,1733],[3191,1600],[2926,1617],[2427,1649],[200,4330],[700,4330]],
  finish:[2000,4410],
  // cratere e pozze di lava (colori in "water")
  lakes:[{"x":3350,"y":2520,"rx":470,"ry":330},{"x":6150,"y":3350,"rx":200,"ry":420},{"x":3700,"y":330,"rx":520,"ry":150},{"x":650,"y":2650,"rx":160,"ry":420},{"x":2350,"y":4050,"rx":420,"ry":160},{"x":5150,"y":2350,"rx":150,"ry":260}],
  // colata principale: scende dal cratere verso nord-ovest e passa sotto la pista (ponti)
  river:[[3050,2350],[2650,2000],[2200,1550],[1700,1050],[1200,550],[800,-20]],
  zones:[["Tornante della colata",1250,2050],["Curva del cratere",4770,2700],["Ponte di lava",2100,1400],["Salita est",5800,2900]],
  colors:{"grass":"#4a3b33","greens":["#43352e","#52423a","#3b2f29","#5a4840","#4c3d35"],"flowers":["#2a2320","#6b5a50"],"sand":"#2b2422","water":["#c2410c","#f26b1d","#ffd23f"],"dirt":["#6b5040","#5a4234","#7c5e4a"],"trees":[["#2f3a22","#45522e","#5e6b3c"]],"pines":[["#2c2522","#3d3430"]],"pineRatio":1,"mini":"#3e322b","desert":true},
  // sotto la pista: curve di livello sempre più scure verso il cratere, cenere e crepe incandescenti
  ground(w,api){
    const R=api.R, cx=3350, cy=2520;
    for(let k=9;k>=1;k--){ w.fillStyle='rgba(20,12,10,'+(0.05+0.02*(9-k)).toFixed(2)+')';
      w.beginPath(); w.ellipse(cx,cy,330*k,250*k,0,0,Math.PI*2); w.fill(); }
    w.strokeStyle='rgba(255,140,60,.10)'; w.lineWidth=4;
    for(let k=2;k<=9;k++){ w.beginPath(); w.ellipse(cx,cy,330*k,250*k,0,0,Math.PI*2); w.stroke(); }
    for(let i=0;i<90;i++){ const a=R()*Math.PI*2, r=600+R()*2600, x=cx+Math.cos(a)*r*1.3, y=cy+Math.sin(a)*r;
      w.strokeStyle='rgba(255,'+(80+(R()*90|0))+',20,.45)'; w.lineWidth=2+R()*3; w.beginPath(); w.moveTo(x,y);
      for(let s=0;s<4;s++) w.lineTo(x+(R()-.5)*120,y+(R()-.5)*120); w.stroke(); }
  },
  // fumo sopra il cratere
  decor(w,api){
    const R=api.R;
    for(let i=0;i<26;i++){ const x=3350+(R()-.5)*700, y=2520+(R()-.5)*480, r=60+R()*90;
      w.fillStyle='rgba(60,55,55,'+(0.12+R()*0.15).toFixed(2)+')'; w.beginPath(); w.arc(x,y,r,0,Math.PI*2); w.fill(); }
  }
});
