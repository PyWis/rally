// Rally 1977 · pista: Stazione orbitale
// Formato e campi: vedi piste1977/README.md
// "gravity":0.55 come sulla Luna, un teleporter obbligatorio e "deck":150: la passerella continua 150 px oltre i bordi
// della pista, poi c’è il vuoto. "noSC" e "noRed" insieme: la gara non si neutralizza mai. Non piove.
RallyPiste.add({
  id:"stazione",
  name:"Stazione orbitale",
  desc:"Passerelle sospese nello spazio: gravità ridotta e un teleporter tra i due moduli · fuori dalla passerella si cade nel vuoto · niente pioggia, niente safety car e niente bandiera rossa",
  seed:2001,
  width:200,
  gravity:0.55,
  deck:150,
  noSC:true,
  noRed:true,
  trees:0,
  forests:1,
  rain:{"none":true},
  // waypoint 25 = portale d’entrata, 28 = portale d’uscita; 26 e 27 sono il tratto nascosto (fuori mappa)
  teleport:[25,28],
  waypoints:[[850,3850],[1350,4250],[2100,4350],[3000,4350],[3900,4350],[4800,4270],[5500,3900],[5700,3300],[5250,2850],[4600,2950],[4000,3250],[3300,3150],[2950,2600],[3300,2100],[3500,1600],[3200,1100],[3400,600],[4000,480],[4550,800],[4650,1350],[4900,1800],[5250,1950],[5500,1950],[5700,1950],[5850,1950],[5950,1950],[6700,1950],[-300,1950],[450,1950],[1000,1950],[1500,1950],[2000,2150],[2150,2650],[1800,3050],[1150,3100],[750,3400]],
  finish:[3000,4350],
  lakes:[],
  river:[],
  colors:{"grass":"#070a18","greens":["#070a18","#080c1c"],"flowers":["#0a0e20","#0a0e20"],"sand":"#3a4256","water":["#0a1030","#141c48","#6f8ad8"],"dirt":["#4a5468","#424b5e","#566078"],"trees":[["#4a5468","#566078","#667088"]],"pines":[["#4a5468","#566078"]],"pineRatio":0,"mini":"#0b1024","kerb":["#ffd23f","#1b1e28"],"road":"#3c4454"},
  // lo spazio: stelle, nebulose e un pianeta; poi le passerelle di metallo sotto la pista e sotto i box
  ground(w,api){
    const {R,W,H,T,WD,HID,pit,map}=api, TAU=Math.PI*2, N=T.length;
    w.fillStyle='#05070f'; w.fillRect(0,0,W,H);
    for(const [x,y,r,c] of [[900,900,1100,'70,40,150'],[5200,900,900,'20,80,150'],[2600,2600,900,'120,30,90'],[5700,4300,900,'30,50,140']]){
      const g=w.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba('+c+',.38)'); g.addColorStop(1,'rgba('+c+',0)'); w.fillStyle=g; w.fillRect(x-r,y-r,2*r,2*r); }
    for(let i=0;i<5200;i++){ const s=R()<0.94?1.5+R()*2:3+R()*3; w.fillStyle=['#ffffff','#cfe0ff','#ffe9c8'][(R()*3)|0]; w.globalAlpha=0.35+R()*0.65; w.beginPath(); w.arc(R()*W,R()*H,s,0,TAU); w.fill(); }
    w.globalAlpha=1;
    {const x=1500,y=950,r=520,g=w.createRadialGradient(x-180,y-180,60,x,y,r); g.addColorStop(0,'#7fc4ff'); g.addColorStop(.55,'#2f6fc0'); g.addColorStop(1,'#0b1c40'); w.fillStyle=g; w.beginPath(); w.arc(x,y,r,0,TAU); w.fill();
      w.save(); w.clip(); w.fillStyle='rgba(90,170,100,.55)'; for(const [a,b,c,d] of [[-180,-120,190,110],[120,60,230,130],[-80,280,170,90],[210,-260,120,70]]){ w.beginPath(); w.ellipse(x+a,y+b,c,d,0.4,0,TAU); w.fill(); }
      w.strokeStyle='rgba(255,255,255,.35)'; w.lineWidth=26; for(const b of [-200,20,220]){ w.beginPath(); w.moveTo(x-520,y+b); w.quadraticCurveTo(x,y+b-90,x+520,y+b+30); w.stroke(); } w.restore();
      w.strokeStyle='rgba(140,200,255,.35)'; w.lineWidth=16; w.beginPath(); w.arc(x,y,r+8,0,TAU); w.stroke(); }
    // passerella: tre passate (bordo luminoso, struttura, piastre)
    const D=map.deck, pp=new Path2D(); pit.forEach((p,i)=>i?pp.lineTo(p[0],p[1]):pp.moveTo(p[0],p[1]));
    w.lineCap='round'; w.lineJoin='round';
    for(const [m,c] of [[14,'rgba(90,170,255,.30)'],[5,'#8fb8e8'],[0,'#2a3142'],[-10,'#39425a']]){
      w.strokeStyle=c;
      for(let i=0;i<N;i++){ if(HID[i]) continue; const a=T[i], b=T[(i+1)%N]; w.lineWidth=2*(WD[i]+D+m); w.beginPath(); w.moveTo(a.x,a.y); w.lineTo(b.x,b.y); w.stroke(); }
      w.lineWidth=2*(105+m); w.stroke(pp);
    }
    // giunti delle piastre e luci di segnalazione
    for(let i=0;i<N;i+=6){ if(HID[i]) continue; const p=T[i];
      for(const s of [-1,1]){ const a=WD[i]+30, b=WD[i]+D-16; w.strokeStyle='rgba(10,14,26,.5)'; w.lineWidth=3; w.beginPath(); w.moveTo(p.x+p.nx*s*a,p.y+p.ny*s*a); w.lineTo(p.x+p.nx*s*b,p.y+p.ny*s*b); w.stroke();
        if(i%12===0){ w.fillStyle=s>0?'#ff5a4f':'#5affa0'; w.beginPath(); w.arc(p.x+p.nx*s*(b+4),p.y+p.ny*s*(b+4),6,0,TAU); w.fill(); } } }
  },
  // pannelli solari, modulo centrale e navetta, sospesi fuori dalle passerelle
  decor(w){
    const TAU=Math.PI*2;
    const panel=(x,y,a)=>{ w.save(); w.translate(x,y); w.rotate(a); w.fillStyle='#c9d2de'; w.fillRect(-14,-170,28,340);
      for(const s of [-1,1]) for(let k=0;k<4;k++){ w.fillStyle='#173a7a'; w.fillRect(s>0?20:-140,-165+k*84,120,76); w.strokeStyle='#6f9ae0'; w.lineWidth=2; for(let j=0;j<4;j++) w.strokeRect((s>0?20:-140)+j*30,-165+k*84,30,76); } w.restore(); };
    panel(2450,1300,0.3); panel(5600,900,-0.4); panel(6050,2650,0.1); panel(300,2900,0);
    w.save(); w.translate(4150,2150); w.fillStyle='#aab4c4'; w.beginPath(); w.arc(0,0,190,0,TAU); w.fill(); w.fillStyle='#d8dfe8'; w.beginPath(); w.arc(-10,-10,165,0,TAU); w.fill();
    w.strokeStyle='#7f8a9c'; w.lineWidth=6; for(let k=0;k<8;k++){ w.beginPath(); w.moveTo(0,0); w.lineTo(Math.cos(k/8*TAU)*165,Math.sin(k/8*TAU)*165); w.stroke(); }
    w.fillStyle='#2f62d8'; w.beginPath(); w.arc(0,0,62,0,TAU); w.fill(); w.fillStyle='#bfe4ff'; w.beginPath(); w.arc(-10,-12,34,0,TAU); w.fill(); w.restore();
    w.save(); w.translate(600,4500); w.rotate(-0.35); w.fillStyle='#e8ecf2'; w.beginPath(); w.moveTo(150,0); w.quadraticCurveTo(90,-34,-90,-34); w.lineTo(-90,34); w.quadraticCurveTo(90,34,150,0); w.fill();
    w.fillStyle='#4a5468'; w.beginPath(); w.moveTo(20,-30); w.lineTo(-90,-110); w.lineTo(-90,-30); w.moveTo(20,30); w.lineTo(-90,110); w.lineTo(-90,30); w.fill(); w.fillStyle='#1b2433'; w.fillRect(80,-12,24,24);
    w.fillStyle='#5ab0ff'; w.fillRect(-108,-22,18,14); w.fillRect(-108,8,18,14); w.restore();
  }
});
