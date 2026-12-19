// Rally 1977 · pista: Circuito 8
// Formato e campi: vedi piste1977/README.md
RallyPiste.add({
  id:"otto",
  name:"Circuito 8",
  desc:"Laghi, boschi e fiume come in Valle, ma la pista si incrocia a raso: all’incrocio ci si può scontrare · niente safety car: ogni neutralizzazione è bandiera rossa",
  layout:2,             // tracciato ridisegnato: record e fantasma ripartono da zero
  seed:1978,
  forests:14,
  trees:1500,
  cross:true,
  noSC:true,
  waypoints:[[3200,2400],[3900,3050],[4600,3700],[5100,3800],[5300,4300],[5900,4350],[6100,3900],[6050,3200],[6050,2400],[6050,1600],[5850,950],[5250,850],[5000,1400],[4500,1400],[3900,1750],[3200,2400],[2500,3050],[1800,3700],[1200,3650],[950,4250],[450,4150],[350,3500],[800,2400],[400,1700],[500,1100],[1000,850],[1700,1100],[2500,1750]],
  finish:[6050,2550],
  lakes:[{"x":1450,"y":2400,"rx":420,"ry":300},{"x":4850,"y":2400,"rx":360,"ry":260},{"x":3200,"y":4350,"rx":420,"ry":230}],
  river:[[-20,380],[1200,260],[2400,430],[3600,300],[4800,440],[6420,320]],
  zones:[["Incrocio",3200,2400],["Tornante ovest",700,4230],["Esse del fiume",5100,1150],["Esse sud",5250,4100],["Curva nord",1000,870]],
  colors:{"grass":"#3f7a2a","greens":["#3a7226","#447f2d","#356a24","#4c8a33","#3d7529"],"flowers":["#e8e07a","#f2f2f2"],"sand":"#c9b27a","water":["#2b66a8","#3474b8","#6fa3d8"],"dirt":["#a58a5a","#94784a","#b89c6a"],"trees":[["#295a1e","#3a7c2b","#5a9b3c"]],"pines":[["#1f4a1b","#2e6a28"]],"pineRatio":0.35,"mini":"#2b5a20"},
  clear:[{x:3200,y:2400,r:420}]
});
