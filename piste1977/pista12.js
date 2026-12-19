// Rally 1977 · pista: Matrix
// Formato e campi: vedi piste1977/README.md
RallyPiste.add({
  id:"matrix",
  name:"Matrix",
  desc:"Mondo cibernetico: un circuito stampato tutto a curve secche, e un teleporter collega i due lati opposti della pista: è parte obbligatoria del giro · non piove · niente safety car, solo bandiera rossa",
  layout:2,             // tracciato ridisegnato: record e fantasma ripartono da zero
  seed:1999,
  width:180,
  forests:6,
  trees:500,
  buildings:420,
  rain:{"none":true},
  noSC:true,
  // waypoint 61 = portale d’entrata, 64 = portale d’uscita; 62 e 63 sono il tratto nascosto (fuori mappa)
  teleport:[61,64],
  waypoints:[[5100,2400],[4850,2400],[4600,2400],[4459,2341],[4400,2200],[4400,1900],[4459,1759],[4600,1700],[4800,1700],[4900,1700],[5100,1700],[5241,1641],[5300,1500],[5300,1300],[5300,1100],[5300,900],[5241,759],[5100,700],[4900,700],[4522,700],[4144,700],[3767,700],[3389,700],[3011,700],[2633,700],[2256,700],[1878,700],[1500,700],[1300,700],[1159,759],[1100,900],[1100,1300],[1159,1441],[1300,1500],[1500,1500],[1850,1500],[2200,1500],[2400,1500],[2541,1559],[2600,1700],[2600,1900],[2600,2275],[2600,2650],[2600,3025],[2600,3400],[2600,3600],[2541,3741],[2400,3800],[2200,3800],[2000,3800],[1800,3800],[1659,3741],[1600,3600],[1600,3400],[1600,3100],[1600,2800],[1600,2600],[1541,2459],[1400,2400],[1200,2400],[850,2400],[400,2400],[-200,2400],[6600,2400],[5900,2400]],
  finish:[3100,700],
  lakes:[],
  river:[],
  zones:[["Portale d’ingresso",700,2420],["Portale d’uscita",5500,2410],["Nodo nord",5300,1200],["Ciclo sud",2100,3800]],
  colors:{"grass":"#06140c","greens":["#081a0f","#0a2214","#051109","#0c2617","#071a0e"],"flowers":["#39ff88","#1bd46c"],"sand":"#0d2a1a","water":["#0b2a3a","#12405a","#3fd0ff"],
    "dirt":["#0f3a24","#0b2c1b","#14492d"],"trees":[["#0b3d22","#14663a","#39ff88"]],"pines":[["#062514","#0f4a2a"]],"pineRatio":0.5,"mini":"#0a2414",
    "city":true,"tall":true,"roofs":["#0d1f16","#11291d","#0a1912","#152f22"],"kerb":["#39ff88","#062514"],"road":"#1b2324"},
  // sotto la pista: griglia al neon e colonne di caratteri verdi
  ground(w,api){
    const R=api.R;
    w.strokeStyle='rgba(57,255,136,.10)'; w.lineWidth=2;
    for(let x=0;x<=api.W;x+=160){w.beginPath(); w.moveTo(x,0); w.lineTo(x,api.H); w.stroke();}
    for(let y=0;y<=api.H;y+=160){w.beginPath(); w.moveTo(0,y); w.lineTo(api.W,y); w.stroke();}
    w.font='bold 18px monospace'; w.textAlign='center';
    const glyphs='01アイウエオカキクケコサシスセソ<>/\\=+*';
    for(let c=0;c<70;c++){
      const x=R()*api.W, y0=R()*api.H, n=6+((R()*14)|0);
      for(let k=0;k<n;k++){ w.fillStyle=k===n-1?'rgba(200,255,220,.55)':'rgba(57,255,136,'+(0.08+0.3*k/n).toFixed(2)+')';
        w.fillText(glyphs[(R()*glyphs.length)|0],x,y0+k*22); }
    }
  }
});
