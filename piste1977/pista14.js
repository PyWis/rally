// Rally 1977 · pista: Foresta
// Formato e campi: vedi piste1977/README.md
// Stradina stretta e tortuosa nel bosco fitto. Il meteo cambia ogni ora di orologio ("rain":{"hourly":[…]}):
// tutte le gare della stessa ora hanno la stessa regola. Con più piogge sovrapposte arriva la doppia pioggia.
RallyPiste.add({
  id:"foresta",
  name:"Foresta",
  desc:"Stretta e tortuosa nel bosco fitto · il meteo cambia ogni ora, anche con la doppia pioggia",
  seed:1907,
  width:136,
  straightWidth:124,
  forests:26,
  trees:2900,
  rain:{"hourly":[
    {"name":"sereno","none":true},
    {"name":"piovaschi","normal":false,"countMin":1,"countMax":2,"lapsMin":1,"lapsMax":3},
    {"name":"pioggia, doppia possibile","normal":false,"countMin":2,"countMax":3,"lapsMin":3,"lapsMax":6},
    {"name":"temporale, doppia probabile","normal":false,"countMin":3,"countMax":4,"lapsMin":4,"lapsMax":7}]},
  waypoints:[[900,4300],[1800,4400],[2700,4350],[3300,4100],[3500,3600],[3100,3250],[2600,3500],[2100,3300],[2200,2800],[2800,2600],[3600,2700],[4200,3100],[4500,3700],[5100,4100],[5800,3900],[5900,3300],[5400,2900],[5600,2400],[6000,1900],[5700,1300],[5100,1500],[4700,2100],[4100,2000],[3900,1400],[4400,900],[4000,450],[3200,600],[2800,1100],[2200,1400],[1600,1000],[1100,500],[600,900],[800,1600],[500,2300],[900,2900],[600,3500],[700,4000]],
  finish:[1800,4400],
  lakes:[{"x":1500,"y":2450,"rx":330,"ry":230},{"x":4900,"y":3050,"rx":240,"ry":170}],
  // torrente che attraversa il bosco da nord a sud (ponti di legno)
  river:[[3300,-20],[3500,800],[3200,1500],[3550,2200],[3900,3100],[3800,3900],[4100,4820]],
  zones:[["Tornante del torrente",3500,3600],["Esse dei faggi",2200,2800],["Curva del capanno",5700,1300],["Discesa delle felci",600,2300]],
  colors:{"grass":"#2f5a22","greens":["#2a521e","#356326","#24481a","#3d6c2c","#2e5821"],"flowers":["#e8d24a","#f2f2f2","#c93c3c"],"sand":"#8f7a52","water":["#3d5f4a","#4b735a","#8fb29a"],"dirt":["#6e5638","#5e482e","#806544"],"trees":[["#1c3f15","#2b5a20","#3f7a2e"],["#173512","#24501b","#386e2a"],["#2a4a16","#3d6a22","#5a8a34"]],"pines":[["#11300f","#1d4a19"]],"pineRatio":0.45,"mini":"#24481a"},
  // muschio e foglie sul sottobosco
  ground(w,api){
    const R=api.R;
    for(let i=0;i<5000;i++){ w.fillStyle=R()<0.5?'rgba(120,150,60,.10)':'rgba(140,90,40,.10)';
      w.beginPath(); w.arc(R()*api.W,R()*api.H,6+R()*14,0,Math.PI*2); w.fill(); }
  }
});
