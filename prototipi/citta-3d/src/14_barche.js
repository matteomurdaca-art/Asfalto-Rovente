// Barche guidabili sul Lago Nero e sul mare, nuoto, onde e scia.
// Una barca è un mezzo come gli altri (G.cars, kind 'barca') ma sta solo sull'acqua: G.wmode dice a G.edgePush (14_natura.js) che regole usare.
(function(){
var K=G.carKit,BOAT={acc:9,top:17,steer:1.55,hurt:1.1,thr:6};
function dk(h,f){return K.dk(h,f);}
G.makeBoatMesh=function(color){
 var b=G.softBatch(),bow=G.softBatch(),lt=G.softBatch(),g=new THREE.Group(),out={},W=1.9,L=5.0,WHITE=0xe8e6dc,DECK=0xb89a6a,D2=0x1a1a1c;
 g.rotation.order='YXZ';
 // scafo, fascia bianca, ponte di legno
 b.box(0,-0.15,-0.8,W,0.85,3.4,color);b.box(0,0.3,-0.8,W+0.08,0.1,3.5,WHITE);b.box(0,0.7,-0.85,W-0.22,0.06,3.2,DECK);
 b.box(0,-0.2,-0.8,W-0.3,0.12,3.3,dk(color,0.4));
 // consolle, parabrezza, panca, motore fuoribordo
 b.box(0,0.76,-0.05,0.9,0.42,0.5,WHITE);b.box(0,1.1,-0.05,0.5,0.06,0.3,D2);
 b.taper(0,0.76,0.3,1.6,0.1,1.5,0.06,0.5,K.GLASS,-0.3);
 b.box(0,0.76,-1.15,1.4,0.3,0.5,0x2a2f36);b.box(0,1.06,-1.4,1.4,0.34,0.1,0x2a2f36);
 b.box(0,0.1,-2.6,0.3,0.95,0.4,D2);b.box(0,1.0,-2.6,0.34,0.3,0.46,dk(color,0.8));b.box(0,-0.45,-2.65,0.08,0.45,0.2,K.CHROME);
 [-1,1].forEach(function(s){b.box(s*0.95,0.76,-1.0,0.06,0.07,3.0,K.CHROME);b.box(s*0.6,0.76,1.2,0.06,0.07,0.9,K.CHROME);});
 // prua a punta (un tronco di piramide ruotato in avanti)
 bow.taper(0,0,0,W,0.85,0.18,0.3,1.7,color);bow.taper(0,0,0.28,W-0.3,0.14,0.1,0.1,1.5,DECK);
 var bg=new THREE.Group();K.addB(bg,bow);bg.rotation.x=Math.PI/2;bg.position.set(0,0.275,0.9);g.add(bg);
 // luci di navigazione: rossa a sinistra, verde a destra, fanale bianco a poppa e faro a prua
 lt.box(-0.78,0.66,1.0,0.12,0.12,0.12,0xff2a2a);lt.box(0.78,0.66,1.0,0.12,0.12,0.12,0x2aff6a);lt.box(0,1.1,-2.6,0.14,0.14,0.14,0xfff4cc);lt.box(0,0.9,1.65,0.2,0.14,0.14,0xfff4cc);
 K.addB(g,b);out.lights=K.addB(g,lt,K.litMat());
 K.addBeam(g,out,3.4,10,2.2);
 // pilota
 var r=G.makePerson({skin:0xd9a37c,shirt:0x2f4a6b,pants:0x1c1d24,hair:0x161412});
 r.g.position.set(0,0.3,-0.85);r.legL.rotation.x=-1.45;r.legR.rotation.x=-1.45;r.armL.rotation.x=-1.15;r.armR.rotation.x=-1.15;
 g.add(r.g);out.rider=r.g;
 // scia di schiuma dietro la poppa
 if(!G._wakeGeo){G._wakeGeo=new THREE.PlaneGeometry(1,1);G._wakeGeo.rotateX(-Math.PI/2);
  var c=document.createElement('canvas');c.width=64;c.height=128;var x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=gr;x.beginPath();x.moveTo(26,0);x.lineTo(38,0);x.lineTo(64,128);x.lineTo(0,128);x.closePath();x.fill();
  G._wakeMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:0.5,depthWrite:false,blending:THREE.AdditiveBlending});}
 var wk=new THREE.Mesh(G._wakeGeo,G._wakeMat.clone());wk.position.set(0,0.1,-2.7);wk.renderOrder=3;wk.userData.wake=1;g.add(wk);out.wake=wk;
 out.g=g;out.L=L;out.W=W;return out;};
var _mk=G.makeCarMesh;
G.makeCarMesh=function(kind,color){if(kind==='barca')return G.makeBoatMesh(color);return _mk.apply(this,arguments);};
// parametri di guida
var _vs=G.vehStats;G.vehStats=function(c,VP){if(c.kind==='barca')return BOAT;return _vs?_vs(c,VP):(VP[c.kind]||VP.car);};
// ogni mezzo usa le regole d'acqua giuste negli urti
var _cs=G.carSlide;G.carSlide=function(c,dt){var m=G.wmode;G.wmode=c.kind==='barca'?1:0;try{return _cs.call(this,c,dt);}finally{G.wmode=m;}};
// dondolio sull'acqua
var _sp=G.setCarPose;G.setCarPose=function(c){_sp.call(this,c);
 if(c.kind!=='barca')return;
 var sp=Math.abs(c.sp),st=c.driven?G.in.right:0;
 c.g.position.y=0.07+Math.sin(G.t*1.7+c.x*0.3)*0.04;
 c.g.rotation.x=-0.05*Math.min(1,sp/13)+Math.sin(G.t*1.3+c.z*0.2)*0.015;
 c.g.rotation.z=Math.sin(G.t*1.1+c.z)*0.02-st*Math.min(1,sp/14)*0.12;};
// a nuoto: più lento, mezzo corpo sott'acqua
var _up=G.updatePlayer;
G.updatePlayer=function(dt){var pl=G.pl,I=G.in,f0=I.fwd,r0=I.right,run0=I.run,sw=false;
 if(pl.mode==='foot'){G.wmode=2;if(G.inWater(pl.x,pl.z)){sw=true;I.fwd*=0.45;I.right*=0.45;I.run=0;}}
 try{_up.call(this,dt);}finally{G.wmode=0;I.fwd=f0;I.right=r0;I.run=run0;}
 var was=pl.swim;pl.swim=pl.mode==='foot'&&G.inWater(pl.x,pl.z);
 if(pl.swim&&!was)G.msg('Sei in acqua! Torna su una barca (E) o nuota a riva. Attento ai coccodrilli!',3.5);};
var _uc=G.updateContacts;
G.updateContacts=function(dt){_uc.call(this,dt);var pl=G.pl;
 if(pl.mode==='foot'&&pl.model&&pl.swim){pl.model.g.position.y=-0.85;}};
// salire e scendere
var _tg=G.toggleCar;
G.toggleCar=function(){var pl=G.pl,c=pl.mode==='car'?pl.car:null,boat=c&&c.kind==='barca';
 var r=_tg.apply(this,arguments);
 if(boat&&pl.mode==='foot'){
  c.sp=0;
  if(G.inWater(pl.x,pl.z)){ // sceso in acqua: cerca la riva o il pontile più vicino
   var best=null,bd=1e9,a,d;
   G.wmode=0;
   for(d=1.5;d<=10&&!best;d+=1)for(a=0;a<24;a++){var x=c.x+Math.cos(a/24*6.283)*d,z=c.z+Math.sin(a/24*6.283)*d;if(!G.hitStatic(x,z,0.5)){var dd=Math.hypot(x-c.x,z-c.z);if(dd<bd){bd=dd;best=[x,z];}}}
   if(best){pl.x=best[0];pl.z=best[1];G.msg('Sei sceso dalla barca',1.5);}
   else G.msg('Sei sceso in acqua! Risali sulla barca (E) o nuota a riva',3);}
  else G.msg('Sei sceso dalla barca',1.5);}
 else if(!boat&&pl.mode==='car'&&pl.car&&pl.car.kind==='barca')G.msg('In barca: W/S acceleri e freni, A/D sterzi. Attenzione ai coccodrilli!',3.5);
 return r;};
// scia
var _ucs=G.updateCars;
G.updateCars=function(dt){_ucs.call(this,dt);
 for(var i=0;i<G.cars.length;i++){var c=G.cars[i];if(c.kind!=='barca'||!c.g.visible)continue;
  var wk=c._wk;if(!wk){for(var q=0;q<c.g.children.length;q++)if(c.g.children[q].userData&&c.g.children[q].userData.wake)wk=c._wk=c.g.children[q];}
  if(!wk)continue;
  var sp=Math.abs(c.sp),k=Math.min(1,sp/12);wk.visible=sp>0.6;wk.scale.set(1.6+k*2.2,1,2+k*7);wk.position.z=-2.6-(2+k*7)/2;wk.material.opacity=0.15+0.4*k;}};
// barche ormeggiate al pontile
G.spawnBoats=function(){
 var cols=[0xb5342a,0x1d4e89,0x2f6b3a,0xc98a1e];
 [[372,-4.5],[372,4.5],[383,-4.5],[383,4.5]].forEach(function(p,i){var c=G.spawnParked(cols[i],'barca',p[0],p[1],Math.PI/2);c.moored=true;});};
})();
