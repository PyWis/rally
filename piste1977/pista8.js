// Rally 1977 · pista: Ghiacciaio
// Formato e campi: vedi piste1977/README.md
RallyPiste.add({
  id:"ghiacciaio",
  name:"Ghiacciaio",
  desc:"Ghiaccio del nord: aderenza da pioggia su tutto il giro, gomme da pioggia vietate",
  layout:2,             // tracciato ridisegnato: record e fantasma ripartono da zero
  seed:1952,
  forests:16,
  trees:1400,
  ice:true,
  rain:{"none":true},
  waypoints:[[800,4250],[2000,4400],[3200,4350],[4200,4100],[4900,3550],[4350,3000],[3700,2750],[3250,2250],[3800,1700],[4700,1800],[5400,2300],[6050,2050],[6050,1100],[5850,550],[5300,650],[4300,500],[3300,700],[2600,1250],[2150,650],[1100,600],[600,1100],[800,1800],[1600,2150],[1850,2750],[1500,3000],[900,3100],[550,3700]],
  finish:[1900,4390],
  lakes:[{"x":2600,"y":3300,"rx":450,"ry":300,"frozen":true},{"x":5600,"y":3600,"rx":380,"ry":260,"frozen":true}],
  river:[],
  zones:[["Lago gelato",3250,2250],["Tornante del fiordo",5900,600],["Discesa della morena",2150,650],["Curva della slitta",1700,2900],["Curva della morena bassa",4850,3500]],
  colors:{"grass":"#e6ecef","greens":["#dfe6ea","#f2f5f7","#d4dde3","#e9eef1","#cdd8df"],"flowers":["#ffffff","#bfcfd9"],"sand":"#c9d6de","water":["#a9cfe3","#c4e0ee","#eef8fc"],"dirt":["#b8c2c8","#a7b2b9","#c9d1d6"],"trees":[["#5a5048","#776a5e","#9a8d80"]],"pines":[["#2a4a3a","#e8f0f4"],["#335a44","#f4f8fa"]],"pineRatio":0.85,"mini":"#7f98a8"}
});
