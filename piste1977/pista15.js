// Rally 1977 · pista: Notte
// Formato e campi: vedi piste1977/README.md
// Le regole di Capitol (barriere, strade larghe, 2 possibili piogge da 9 giri al 50%) in una città giapponese di notte:
// "night":true spegne la luce, restano lampioni, fari, lanterne e insegne ("lights").
RallyPiste.add({
  id:"notte",
  name:"Notte",
  desc:"Città giapponese di notte: si vede solo coi fari e coi lampioni · barriere e strade larghe come a Capitol · 2 possibili piogge da 9 giri (50% ciascuna)",
  seed:794,
  width:230,
  walls:true,
  night:true,
  forests:3,
  forestsAt:[[3100,1300,420],[1600,2500,300],[4900,2200,300]],
  trees:420,
  buildings:760,
  rain:{"normal":false,"chance":0.5,"times":2,"laps":9},
  waypoints:[[1030,4300],[1260,4300],[1673,4300],[2087,4300],[2500,4300],[2913,4300],[3327,4300],[3740,4300],[3970,4300],[4133,4233],[4200,4070],[4200,3630],[4267,3467],[4430,3400],[4660,3400],[4900,3400],[5140,3400],[5370,3400],[5533,3333],[5600,3170],[5600,2940],[5600,2495],[5600,2050],[5600,1605],[5600,1160],[5600,930],[5533,767],[5370,700],[5140,700],[4700,700],[4260,700],[4030,700],[3867,767],[3800,930],[3800,1160],[3800,1540],[3800,1770],[3733,1933],[3570,2000],[3340,2000],[3100,2000],[2860,2000],[2630,2000],[2467,1933],[2400,1770],[2400,1540],[2400,1160],[2400,930],[2333,767],[2170,700],[1940,700],[1600,700],[1260,700],[1030,700],[867,767],[800,930],[800,1160],[800,1607],[800,2053],[800,2500],[800,2947],[800,3393],[800,3840],[800,4070],[867,4233]],
  finish:[2300,4300],
  // laghetto delle carpe nel giardino del tempio
  lakes:[{"x":3100,"y":1250,"rx":360,"ry":230}],
  // canale che attraversa la città (ponti)
  river:[[4900,-20],[4950,900],[4850,1800],[4950,2700],[4850,3600],[4950,4820]],
  zones:[["Incrocio di Shinbashi",4200,3500],["Curva del tempio",3800,1900],["Ponte del canale",4900,700],["Viale ovest",800,2500]],
  colors:{"grass":"#34363d","greens":["#30323a","#383a42","#2c2e35","#3d3f47","#33353c"],"flowers":["#4a4c55","#26282e"],"sand":"#5a5148","water":["#1b2c44","#24395a","#5d7fae"],"dirt":["#4a4740","#403d37","#57534b"],
    "trees":[["#b5577a","#d97fa0","#f6bfd2"],["#a84d6f","#cc7594","#f0b3c8"]],"pines":[["#1d3a22","#2b5230"]],"pineRatio":0.25,"mini":"#2c2e35",
    "city":true,"tall":true,"roofs":["#2c2a2e","#3a2f2f","#4a3530","#26303a","#5a2626","#3d3d44"],"kerb":["#d8312c","#f4f4f0"],"road":"#2a2b30"},
  lampColor:"rgba(255,226,170,.5)",
  // lanterne rosse e insegne al neon: il disegno è in decor, qui le luci che si accendono di notte
  lights:[{"x":2700,"y":1250,"r":200,"c":"rgba(255,70,60,.75)"},{"x":3500,"y":1250,"r":200,"c":"rgba(255,70,60,.75)"},{"x":3100,"y":1650,"r":200,"c":"rgba(255,70,60,.75)"},{"x":3100,"y":880,"r":200,"c":"rgba(255,70,60,.75)"},
    {"x":1500,"y":4500,"r":260,"c":"rgba(255,60,170,.7)"},{"x":2700,"y":4500,"r":260,"c":"rgba(60,220,255,.7)"},{"x":3500,"y":4500,"r":260,"c":"rgba(255,200,60,.7)"},
    {"x":5800,"y":1350,"r":260,"c":"rgba(120,255,120,.65)"},{"x":5800,"y":2300,"r":260,"c":"rgba(255,60,170,.7)"},{"x":4600,"y":500,"r":260,"c":"rgba(60,220,255,.7)"},
    {"x":1500,"y":500,"r":260,"c":"rgba(255,200,60,.7)"},{"x":600,"y":1800,"r":260,"c":"rgba(255,60,90,.7)"},{"x":600,"y":3300,"r":260,"c":"rgba(160,90,255,.7)"},{"x":4800,"y":3200,"r":220,"c":"rgba(255,140,40,.7)"}],
  // giardino del tempio con il torii, la pagoda e le lanterne; insegne verticali lungo i viali
  decor(w,api){
    const torii=(x,y,a)=>{ w.save(); w.translate(x,y); w.rotate(a);
      w.fillStyle='rgba(0,0,0,.35)'; w.fillRect(-88,-12,190,30);
      w.fillStyle='#c8261e'; w.fillRect(-95,-18,190,18); w.fillStyle='#1b1b1b'; w.fillRect(-100,-22,200,8);
      w.fillStyle='#a51d17'; w.fillRect(-70,-6,140,10); w.fillRect(-66,-14,22,30); w.fillRect(44,-14,22,30); w.restore(); };
    torii(3100,1700,0); torii(3100,800,Math.PI);
    // pagoda a cinque tetti vista dall’alto
    w.save(); w.translate(3560,1250);
    for(let k=0;k<5;k++){ const s=120-k*20; w.fillStyle=k%2?'#3a2622':'#5a2c24'; w.fillRect(-s/2,-s/2,s,s);
      w.strokeStyle='#c99a4a'; w.lineWidth=3; w.strokeRect(-s/2,-s/2,s,s); }
    w.fillStyle='#e0b25a'; w.beginPath(); w.arc(0,0,8,0,Math.PI*2); w.fill(); w.restore();
    // lanterne di carta attorno al laghetto
    for(const [x,y] of [[2700,1250],[3500,1250],[3100,1650],[3100,880]]){
      w.fillStyle='#2a1a14'; w.fillRect(x-14,y-14,28,28); w.fillStyle='#ff5a3c'; w.beginPath(); w.arc(x,y,11,0,Math.PI*2); w.fill(); }
    // insegne al neon: cartelli con scritte verticali
    const neon=[[1500,4500,'#ff3ca8','夜'],[2700,4500,'#3cdcff','光'],[3500,4500,'#ffc83c','寿'],[5800,1350,'#78ff78','楽'],[5800,2300,'#ff3ca8','酒'],
      [4600,500,'#3cdcff','東'],[1500,500,'#ffc83c','京'],[600,1800,'#ff3c5a','祭'],[600,3300,'#a05aff','月'],[4800,3200,'#ff8c28','麺']];
    w.font='bold 46px sans-serif'; w.textAlign='center'; w.textBaseline='middle';
    for(const [x,y,c,t] of neon){ w.fillStyle='#14141a'; w.fillRect(x-40,y-70,80,140);
      w.strokeStyle=c; w.lineWidth=5; w.strokeRect(x-34,y-64,68,128); w.fillStyle=c; w.fillText(t,x,y-22); w.fillText(t,x,y+30); }
  }
});
