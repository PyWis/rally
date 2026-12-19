// Rally 1977 · pista: Salina
// Formato e campi: vedi piste1977/README.md
// "softOnly":true: le gomme dure non si possono montare e i set di morbide non finiscono mai.
RallyPiste.add({
  id:"salina",
  name:"Salina",
  desc:"Distesa di sale abbagliante e pozze di salamoia rosa · niente gomme dure: solo morbide, senza limite di set",
  seed:1934,
  softOnly:true,
  forests:2,
  trees:260,
  waypoints:[[1060,4300],[1320,4300],[1736,4300],[2153,4300],[2569,4300],[2986,4300],[3402,4300],[3818,4300],[4235,4300],[4651,4300],[4911,4300],[5070,4245],[5276,4086],[5594,3838],[5800,3678],[5900,3473],[5900,3233],[5800,3028],[5577,2981],[5325,3044],[4988,3128],[4651,3212],[4398,3275],[4211,3251],[3983,3127],[3637,2938],[3517,2798],[3520,2613],[3645,2477],[4022,2288],[4400,2100],[4739,2055],[5078,2009],[5417,1964],[5674,1930],[5836,1844],[5900,1672],[5900,1412],[5900,1209],[5900,949],[5828,769],[5651,689],[5392,678],[5031,662],[4670,646],[4309,631],[3948,615],[3688,604],[3528,651],[3315,800],[2970,1041],[2757,1190],[2602,1237],[2449,1182],[2243,1023],[1987,823],[1782,664],[1597,610],[1338,636],[1193,651],[934,677],[767,761],[700,935],[700,1195],[700,1424],[700,1653],[700,1913],[749,2065],[878,2159],[1124,2241],[1226,2275],[1360,2377],[1403,2540],[1338,2695],[1188,2864],[1038,3032],[866,3226],[800,3399],[800,3659],[800,4040],[876,4224]],
  finish:[2100,4400],
  // vasche di salamoia (ci si affonda come nell’acqua)
  lakes:[{"x":4500,"y":3900,"rx":320,"ry":130},{"x":2000,"y":2300,"rx":420,"ry":260},{"x":4700,"y":1650,"rx":420,"ry":200},{"x":2300,"y":3600,"rx":380,"ry":200}],
  zones:[["Esse delle vasche",4300,3300],["Curva del sale",3200,2700],["Tornante nord",5900,700],["Esse ovest",1600,2400]],
  colors:{"grass":"#eeeae2","greens":["#f4f1ea","#e6e1d6","#fbf9f4","#ddd7ca","#efebe3"],"flowers":["#ffffff","#d9d1c2"],"sand":"#e2d8c6","water":["#d98aa0","#e8a6b8","#f7d6df"],"dirt":["#cfc6b4","#c2b8a4","#dcd4c4"],"trees":[["#8a9a6a","#a2b07e","#bcc89a"]],"pines":[["#bdb3a0","#d5ccba"]],"pineRatio":0.8,"mini":"#e6e1d6","desert":true},
  // crosta di sale a celle esagonali
  ground(w,api){
    w.strokeStyle='rgba(170,160,140,.28)'; w.lineWidth=3;
    const s=110, h=s*Math.sqrt(3)/2;
    for(let y=0,row=0;y<api.H+h;y+=h,row++) for(let x=(row%2)*s*0.75;x<api.W+s;x+=s*1.5){
      w.beginPath(); for(let k=0;k<6;k++){const a=k*Math.PI/3; w.lineTo(x+Math.cos(a)*s/2,y+Math.sin(a)*s/2);} w.closePath(); w.stroke(); }
  }
});
