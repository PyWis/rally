// Rally 1977 · pista: Luna
// Formato e campi: vedi piste1977/README.md
// "gravity":0.55: aderenza laterale e frenata al 55% (le curve si fanno più piano e si scivola di più).
// Sulla Luna non piove.
RallyPiste.add({
  id:"luna",
  name:"Luna",
  desc:"Gara sulla Luna: gravità ridotta, si scivola in curva e si frena tardi a proprio rischio · crateri e base lunare · non piove mai",
  seed:1969,
  gravity:0.55,
  rain:{"none":true},
  forests:8,
  trees:900,
  waypoints:[[900,4250],[2100,4380],[3300,4350],[4400,4150],[5000,3600],[4500,3100],[3700,3000],[3300,2500],[3900,2000],[4800,2100],[5500,2500],[6000,2000],[5800,1200],[5200,700],[4300,800],[3600,1200],[2900,900],[2400,450],[1500,500],[900,1000],[1300,1700],[2100,1900],[2100,2700],[1300,2900],[700,3300],[600,3900]],
  finish:[2000,4370],
  lakes:[],
  river:[],
  // moduli della base lunare: ostacoli rotondi
  obstacles:[{x:5300,y:3500,r:70},{x:5550,y:3350,r:50},{x:2900,y:3500,r:60}],
  clear:[{x:5420,y:3420,r:260},{x:2900,y:3500,r:200},{x:4200,y:2500,r:420}],
  zones:[["Mare della Tranquillità",3700,3000],["Cratere Copernico",4200,2500],["Curva della base",6000,2000],["Esse di Apollo",2100,2300]],
  colors:{"grass":"#8c8c8a","greens":["#858583","#939391","#7c7c7a","#9b9b99","#8a8a88"],"flowers":["#6f6f6d","#a8a8a6"],"sand":"#a5a5a2","water":["#2a2a2e","#3a3a40","#6a6a72"],"dirt":["#777775","#6a6a68","#828280"],"trees":[["#6a6a68","#7a7a78","#8c8c8a"]],"pines":[["#5c5c5a","#7d7d7b"]],"pineRatio":1,"mini":"#7c7c7a","desert":true,"kerb":["#f4f4f0","#2f62d8"]},
  // crateri: anello chiaro, fondo scuro
  ground(w,api){
    const R=api.R;
    const crater=(x,y,r)=>{ w.fillStyle='rgba(40,40,44,.28)'; w.beginPath(); w.arc(x,y,r,0,Math.PI*2); w.fill();
      w.strokeStyle='rgba(220,220,215,.35)'; w.lineWidth=Math.max(3,r*0.12); w.beginPath(); w.arc(x-r*0.08,y-r*0.08,r,0,Math.PI*2); w.stroke();
      w.fillStyle='rgba(0,0,0,.18)'; w.beginPath(); w.arc(x+r*0.15,y+r*0.15,r*0.75,0,Math.PI*2); w.fill(); };
    crater(4200,2500,380); crater(3000,1750,180); crater(1500,3700,260);
    for(let i=0;i<160;i++) crater(R()*api.W,R()*api.H,15+R()*R()*120);
  },
  // la Terra all’orizzonte, la base lunare e la bandiera
  decor(w){
    w.save(); w.translate(6050,4350);
    w.fillStyle='#1f5fb0'; w.beginPath(); w.arc(0,0,190,0,Math.PI*2); w.fill();
    w.fillStyle='#3d9a4a'; for(const [x,y,r] of [[-60,-40,70],[50,30,60],[-20,90,40],[90,-80,35]]){ w.beginPath(); w.arc(x,y,r,0,Math.PI*2); w.fill(); }
    w.fillStyle='rgba(255,255,255,.55)'; for(const [x,y,r] of [[-100,20,50],[20,-100,45],[110,60,30]]){ w.beginPath(); w.arc(x,y,r,0,Math.PI*2); w.fill(); }
    w.fillStyle='rgba(0,0,0,.45)'; w.beginPath(); w.arc(60,0,190,-Math.PI/2,Math.PI/2); w.fill();
    w.restore();
    for(const [x,y,r] of [[5300,3500,70],[5550,3350,50],[2900,3500,60]]){
      w.fillStyle='rgba(0,0,0,.3)'; w.beginPath(); w.arc(x+10,y+12,r,0,Math.PI*2); w.fill();
      w.fillStyle='#e8e8e4'; w.beginPath(); w.arc(x,y,r,0,Math.PI*2); w.fill();
      w.strokeStyle='#9aa4ae'; w.lineWidth=5; w.beginPath(); w.arc(x,y,r*0.65,0,Math.PI*2); w.stroke();
      w.fillStyle='#2f62d8'; w.fillRect(x-r*0.5,y-6,r,12); }
    w.strokeStyle='#ccc'; w.lineWidth=4; w.beginPath(); w.moveTo(5420,3240); w.lineTo(5420,3170); w.stroke();
    w.fillStyle='#d7262b'; w.fillRect(5422,3170,46,28); w.fillStyle='#f4f4f0'; w.fillRect(5422,3182,46,6);
  }
});
