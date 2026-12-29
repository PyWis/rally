// Rally 1977 · pista: Costa
// Formato e campi: vedi piste1977/README.md
RallyPiste.add({
  id:"costa",
  name:"Costa",
  desc:"Vista mare: rettilineo lungo, esse della baia e tornante nord · 5% di doppia pioggia improvvisa",
  layout:2,             // tracciato ridisegnato: record e fantasma ripartono da zero
  seed:2024,
  forests:9,
  trees:1000,
  waypoints:[[800,4250],[1900,4420],[3100,4420],[4200,4400],[4900,4420],[5150,4200],[5250,3850],[5650,3600],[5950,3300],[6000,2500],[5600,1900],[4900,1750],[4500,1800],[4450,2300],[3900,2400],[3250,2150],[3050,1500],[3550,1050],[3650,550],[3300,400],[2600,450],[2000,500],[1200,700],[700,1300],[500,2200],[1200,2500],[1200,3100],[450,3350],[450,3950]],
  finish:[2300,4420],
  lakes:[{"x":3300,"y":3300,"rx":650,"ry":380},{"x":5700,"y":350,"rx":1100,"ry":550,"beach":90}],
  river:[],
  // 5%: doppia pioggia improvvisa di 4 giri, una volta su due dalla partenza; il primo giro è sempre sotto safety car
  rain:{burst:{chance:0.05,laps:4,start:0.5},scOnDouble:true},
  zones:[["Curva del porto",5150,4200],["Esse della baia",4470,2050],["Curva del faro",5950,2700],["Tornante nord",3550,480],["Esse ovest",1200,2800]],
  colors:{"grass":"#6a9a3c","greens":["#649234","#73a144","#5d8a32","#7ca94b","#6b983b"],"flowers":["#f3e6a0","#ffffff"],"sand":"#e2cf98","water":["#1f6fb0","#2c86c4","#7cc0e6"],"dirt":["#d4bd88","#c4ab76","#e2cf9e"],"trees":[["#3f6e2a","#548c38","#74ab50"]],"pines":[["#2b5c25","#41803a"]],"pineRatio":0.75,"mini":"#4f7a2e"}
});
