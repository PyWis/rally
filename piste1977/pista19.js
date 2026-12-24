// Rally 1977 · pista: Aurora
// Formato e campi: vedi piste1977/README.md
// Ghiaccio ("ice") e notte ("night") insieme; "aurora":true disegna i veli dell’aurora boreale sopra la scena.
RallyPiste.add({
  id:"aurora",
  name:"Aurora",
  desc:"Ghiaccio e notte insieme, sotto l’aurora boreale: aderenza da pioggia su tutto il giro, si vede coi fari e coi lampioni · gomme da pioggia vietate",
  seed:1882,
  ice:true,
  night:true,
  aurora:true,
  nightShade:"rgba(6,12,38,.74)",
  forests:16,
  trees:1200,
  rain:{"none":true},
  waypoints:[[950,4200],[1900,4330],[2900,4330],[3900,4270],[4800,4030],[5500,3500],[5850,2800],[5500,2250],[4800,2300],[4300,2850],[3500,3100],[2900,2600],[3300,2000],[4000,1650],[4900,1550],[5700,1300],[5800,750],[5100,480],[4100,570],[3200,800],[2300,570],[1400,500],[750,900],[750,1550],[1300,2000],[1850,2350],[1700,2950],[1050,3150],[600,3650]],
  finish:[2900,4330],
  lakes:[{"x":4450,"y":3500,"rx":420,"ry":240,"frozen":true},{"x":2250,"y":1450,"rx":520,"ry":330,"frozen":true}],
  river:[],
  village:{"x":2500,"y":3400,"r":420,"n":12},
  zones:[["Lago dell’aurora",3300,2000],["Tornante delle renne",5800,900],["Curva del villaggio",1800,2700],["Baia ghiacciata",5750,3000]],
  colors:{"grass":"#dfe8ef","greens":["#d6e0e8","#eaf0f5","#cad6df","#e2eaf0","#c4d1db"],"flowers":["#ffffff","#b4c8d6"],"sand":"#b9cad6","water":["#8fc0dc","#aed6ea","#e6f6ff"],"dirt":["#aebbc4","#9caab4","#c0cbd3"],"trees":[["#4a4a50","#686a72","#8c9098"]],"pines":[["#1f3f38","#dfeef2"],["#28493c","#eef6fa"]],"pineRatio":0.9,"mini":"#4c6680","roofs":["#a5302a","#8a2a26","#7a3a2a","#e9f0f4"],"kerb":["#f4f4f0","#2f62d8"]},
  lampColor:"rgba(255,220,160,.5)",
  // finestre del villaggio e riflessi verdi sui laghi gelati
  lights:[{"x":2500,"y":3400,"r":460,"c":"rgba(255,190,110,.55)"},{"x":2250,"y":1450,"r":620,"c":"rgba(60,255,160,.42)"},{"x":4450,"y":3500,"r":520,"c":"rgba(150,110,255,.42)"},{"x":4700,"y":950,"r":420,"c":"rgba(60,255,190,.38)"},{"x":1100,"y":2500,"r":380,"c":"rgba(120,120,255,.36)"}],
  clear:[{x:2500,y:3400,r:120}],
  // il falò al centro del villaggio e due slitte
  decor(w){
    w.fillStyle='rgba(120,80,40,.35)'; w.beginPath(); w.arc(2500,3400,60,0,Math.PI*2); w.fill();
    for(let k=0;k<6;k++){ w.save(); w.translate(2500,3400); w.rotate(k*Math.PI/3); w.fillStyle='#5a3a22'; w.fillRect(6,-5,34,10); w.restore(); }
    w.fillStyle='#ff8a1c'; w.beginPath(); w.arc(2500,3400,18,0,Math.PI*2); w.fill(); w.fillStyle='#ffd23f'; w.beginPath(); w.arc(2500,3400,9,0,Math.PI*2); w.fill();
    for(const [x,y,a] of [[2390,3330,0.4],[2610,3480,-0.6]]){ w.save(); w.translate(x,y); w.rotate(a);
      w.fillStyle='#6b4428'; w.fillRect(-34,-13,60,26); w.fillStyle='#c8332b'; w.fillRect(-26,-9,40,18);
      w.strokeStyle='#3b2616'; w.lineWidth=3; w.beginPath(); w.moveTo(-38,-16); w.lineTo(38,-16); w.moveTo(-38,16); w.lineTo(38,16); w.stroke(); w.restore(); }
  }
});
