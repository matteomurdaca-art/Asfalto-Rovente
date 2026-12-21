// Coccodrilli del Lago Nero: stilizzati, niente sangue. Pattugliano le acque basse, inseguono barche, nuotatori e chi cammina vicino alla riva.
(function(){
var NAT=G.NAT,crocs=G.crocs=[];
function dk(h,f){return G.carKit.dk(h,f);}
G.makeCrocMesh=function(sc){
 var b=G.softBatch(),t1=G.softBatch(),t2=G.softBatch(),lt=G.softBatch(),g=new THREE.Group(),OL=0x39452a,DK=0x242d1a,BEL=0x8a9466,K=G.carKit;
 // corpo e dorso a creste
 b.box(0,0,0.1,0.95,0.5,2.0,OL);for(var i=0;i<6;i++)b.box(0,0.5,-0.5+i*0.32,0.2,0.1,0.18,DK);
 // testa, muso e mandibola inferiore con i denti
 b.box(0,0.02,1.4,0.64,0.34,0.62,OL);b.box(0,0.04,2.0,0.4,0.2,0.85,OL);b.box(0,-0.1,1.95,0.36,0.08,0.9,BEL);
 for(i=0;i<5;i++){b.box(-0.2,-0.04,1.65+i*0.17,0.03,0.07,0.04,0xe8e4d0);b.box(0.2,-0.04,1.65+i*0.17,0.03,0.07,0.04,0xe8e4d0);}
 // zampe
 [[-0.58,-0.2,0.65],[0.58,-0.2,0.65],[-0.58,-0.2,-0.45],[0.58,-0.2,-0.45]].forEach(function(p){b.box(p[0],p[1],p[2],0.3,0.16,0.5,DK);});
 // occhi che brillano nel buio
 lt.box(-0.2,0.38,1.32,0.1,0.07,0.1,0xffd23b);lt.box(0.2,0.38,1.32,0.1,0.07,0.1,0xffd23b);
 // coda in due pezzi che ondeggiano
 t1.box(0,0.0,-0.5,0.62,0.36,1.0,OL);for(i=0;i<3;i++)t1.box(0,0.36,-0.3-i*0.28,0.16,0.08,0.16,DK);
 t2.box(0,0.0,-0.5,0.4,0.26,1.0,OL);t2.box(0,0.0,-1.45,0.2,0.16,0.9,OL);
 K.addB(g,b);K.addB(g,lt,K.litMat());
 var g1=new THREE.Group(),g2=new THREE.Group();g1.position.set(0,0.0,-0.9);g2.position.set(0,0,-1.0);
 K.addB(g1,t1);K.addB(g2,t2);g1.add(g2);g.add(g1);
 g.rotation.order='YXZ';g.scale.set(sc,sc,sc);g.userData.t1=g1;g.userData.t2=g2;return g;};
var HOMES=[[420,110,38,2],[455,200,42,2],[400,265,40,2],[500,95,34,1],[385,60,22,1],[640,150,40,4],[800,-70,70,2]];
G.spawnCrocs=function(){
 HOMES.forEach(function(h){for(var k=0;k<h[3];k++){
  var sc=0.95+Math.random()*0.5,g=G.makeCrocMesh(sc),x=h[0],z=h[1],t;
  for(t=0;t<40;t++){var a=Math.random()*6.283,d=Math.random()*h[2],px=h[0]+Math.cos(a)*d,pz=h[1]+Math.sin(a)*d;if(NAT.dWater(px,pz)<-3){x=px;z=pz;break;}}
  var c={g:g,x:x,z:z,a:Math.random()*6.283,sp:0,sc:sc,hp:40+sc*30,maxhp:40+sc*30,home:h,tx:x,tz:z,wt:0,lastBite:-9,dead:0,sight:h[2]>35?36:30,hunt:false};
  g.position.set(x,0.02,z);G.scene.add(g);crocs.push(c);}});};
G.crocHit=function(c,dmg){
 if(c.dead>0)return;c.hp-=dmg;c.hunt=true;c.hurtT=0.3;
 if(c.hp<=0){c.dead=50;c.hunt=false;G.msg('Coccodrillo fuori combattimento',1.8);}};
function nearestCroc(x,z,r){var best=null,bd=r;for(var i=0;i<crocs.length;i++){var c=crocs[i];if(c.dead>0)continue;var d=Math.hypot(c.x-x,c.z-z);if(d<bd){bd=d;best=c;}}return best;}
G.nearestCroc=nearestCroc;
// pugni e mazza contro i coccodrilli
var _pu=G.punch;G.punch=function(){var pl=G.pl,had=pl.punchT>0;_pu.apply(this,arguments);
 if(!had&&pl.punchT>0){var c=nearestCroc(pl.x+Math.sin(pl.a)*1.4,pl.z+Math.cos(pl.a)*1.4,2.6);if(c)G.crocHit(c,10);}};
var _at=G.attack;G.attack=function(){var pl=G.pl,w=pl.weapon,ready=pl.atkT<=0;_at.apply(this,arguments);
 if(ready&&w==='mazza'&&pl.atkT>0){var c=nearestCroc(pl.x+Math.sin(pl.a)*1.5,pl.z+Math.cos(pl.a)*1.5,2.8);if(c)G.crocHit(c,28);}};
function turn(c,want,rate,dt){c.a+=G.clamp(G.wrap(want-c.a),-rate*dt,rate*dt);}
function step(c,sp,dt){
 var nx=c.x+Math.sin(c.a)*sp*dt,nz=c.z+Math.cos(c.a)*sp*dt;
 if(NAT.dWater(nx,nz)<2.5){c.x=nx;c.z=nz;return true;}
 return false;}
var biteMsgT=0;
G.updateCrocs=function(dt){
 var pl=G.pl,i,c;if(biteMsgT>0)biteMsgT-=dt;
 var inBoat=pl.mode==='car'&&pl.car&&pl.car.kind==='barca',swim=pl.mode==='foot'&&pl.swim,shore=pl.mode==='foot'&&!pl.swim&&pl.x>NAT.XC0&&NAT.dWater(pl.x,pl.z)<3.5;
 var prey=inBoat?1:swim?2:shore?3:0;
 for(i=0;i<crocs.length;i++){c=crocs[i];
  var dx=pl.x-c.x,dz=pl.z-c.z,d=Math.hypot(dx,dz);
  c.g.visible=d<240;
  if(c.dead>0){c.dead-=dt;c.g.position.y=Math.max(-0.7,c.g.position.y-dt*0.5);c.g.rotation.z=Math.min(Math.PI,c.g.rotation.z+dt*3);
   if(c.dead<=0){c.hp=c.maxhp;c.g.rotation.z=0;c.g.position.y=0.02;c.hunt=false;}continue;}
  if(d>260){continue;}
  // inseguimento
  if(prey&&d<c.sight)c.hunt=true;else if(!prey||d>c.sight*1.7)c.hunt=false;
  var moving=0;
  if(c.hunt&&prey){
   turn(c,Math.atan2(dx,dz),3.4,dt);
   var want=d>3?6.8:1.2;c.sp+=G.clamp(want-c.sp,-12*dt,6*dt);
   if(!step(c,c.sp,dt))c.sp*=0.5;moving=c.sp;
   if(d<2.7+c.sc*0.4&&G.t-c.lastBite>1.3){c.lastBite=G.t;c.biteT=0.35;
    if(G.sfx)G.sfx('bite');var dmg=prey===1?9:prey===2?16:12;G.hurt(dmg*(0.8+c.sc*0.3));
    if(prey===1){pl.car.sp*=0.55;}
    if(biteMsgT<=0){biteMsgT=2.5;G.msg('Un coccodrillo ti ha morso!',1.8);}}}
  else{
   c.wt-=dt;
   if(c.wt<=0||Math.hypot(c.tx-c.x,c.tz-c.z)<2.5){c.wt=3+Math.random()*5;
    for(var t=0;t<12;t++){var a=Math.random()*6.283,r=Math.random()*c.home[2],px=c.home[0]+Math.cos(a)*r,pz=c.home[1]+Math.sin(a)*r;if(NAT.dWater(px,pz)<-3){c.tx=px;c.tz=pz;break;}}}
   turn(c,Math.atan2(c.tx-c.x,c.tz-c.z),1.2,dt);
   var tw=c.wt>5?0.4:1.3;c.sp+=(tw-c.sp)*Math.min(1,dt*2);if(!step(c,c.sp,dt)){c.wt=0;c.sp*=0.5;}moving=c.sp;}
  c.g.position.set(c.x,NAT.dWater(c.x,c.z)<0?0.02:0.16,c.z);c.g.rotation.y=c.a;
  var w=Math.sin(G.t*(2+moving*0.9)+i)*(0.2+Math.min(0.5,moving*0.07)),u=c.g.userData;u.t1.rotation.y=w;u.t2.rotation.y=-w*1.3;
  // morso: il muso si solleva un istante
  if(c.biteT>0){c.biteT-=dt;c.g.rotation.x=-Math.sin(c.biteT/0.35*Math.PI)*0.35;}else c.g.rotation.x=0;
 }};
var br=G.resetProgress;
G.resetProgress=function(){if(br)br();for(var i=0;i<crocs.length;i++){var c=crocs[i];c.hp=c.maxhp;c.dead=0;c.hunt=false;c.g.rotation.z=0;c.g.position.y=0.02;}};
})();
