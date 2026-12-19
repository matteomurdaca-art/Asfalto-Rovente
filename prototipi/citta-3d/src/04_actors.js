(function(){
var cache={};function mt(h){if(!cache[h])cache[h]=new THREE.MeshLambertMaterial({color:h});return cache[h];}
var unit=new THREE.BoxGeometry(1,1,1);
var blobGeo=new THREE.PlaneGeometry(1,1);blobGeo.rotateX(-Math.PI/2);
var blobMat=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28,depthWrite:false});
function part(par,sx,sy,sz,hex,x,y,z){var m=new THREE.Mesh(unit,mt(hex));m.scale.set(sx,sy,sz);m.position.set(x,y,z);par.add(m);return m;}
function blob(g,sx,sz){var b=new THREE.Mesh(blobGeo,blobMat);b.scale.set(sx,1,sz);b.position.y=0.06;g.add(b);}
// ---------- persone ----------
G.makePerson=function(o){
 var g=new THREE.Group(),lL=new THREE.Group(),lR=new THREE.Group(),aL=new THREE.Group(),aR=new THREE.Group();
 lL.position.set(-.13,.75,0);lR.position.set(.13,.75,0);aL.position.set(-.34,1.4,0);aR.position.set(.34,1.4,0);
 part(lL,.2,.75,.22,o.pants,0,-.375,0);part(lR,.2,.75,.22,o.pants,0,-.375,0);
 part(aL,.16,.6,.16,o.shirt,0,-.3,0);part(aR,.16,.6,.16,o.shirt,0,-.3,0);
 part(aL,.14,.12,.14,o.skin,0,-.64,0);part(aR,.14,.12,.14,o.skin,0,-.64,0);
 g.add(lL,lR,aL,aR);part(g,.5,.65,.27,o.shirt,0,1.1,0);part(g,.3,.3,.3,o.skin,0,1.7,0);part(g,.33,.12,.33,o.hair,0,1.87,0);blob(g,.9,.9);
 return{g:g,legL:lL,legR:lR,armL:aL,armR:aR,ph:0};};
G.animPerson=function(p,spd,dt,punch){
 p.ph+=spd*dt*2.2;var s=Math.sin(p.ph)*Math.min(1,spd/2)*.9;
 p.legL.rotation.x=s;p.legR.rotation.x=-s;p.armL.rotation.x=-s;p.armR.rotation.x=s;
 if(punch>0)p.armR.rotation.x=-Math.sin((1-punch/0.3)*Math.PI)*1.9;};
var skins=[0xf1c8a5,0xd9a37c,0xa87550,0x7a5236],shirts=[0xe63946,0x457b9d,0xf4a261,0x2a9d8f,0x9b5de5,0xf1faee,0x6a994e,0xffd166],pants=[0x2b2d42,0x3a506b,0x4a4e69,0x6b705c],hairs=[0x222222,0x5a3825,0xc9a066,0x888888];
G.pedPos=function(n){return[G.blockC(n.bi)+n.sx*G.HH,G.blockC(n.bj)+n.sz*G.HH];};
function neighbors(n){
 var out=[];out.push({bi:n.bi,bj:n.bj,sx:-n.sx,sz:n.sz,w:1});out.push({bi:n.bi,bj:n.bj,sx:n.sx,sz:-n.sz,w:1});
 var ni=n.bi+n.sx;if(ni>=0&&ni<G.N)out.push({bi:ni,bj:n.bj,sx:-n.sx,sz:n.sz,w:.7});
 var nj=n.bj+n.sz;if(nj>=0&&nj<G.N)out.push({bi:n.bi,bj:nj,sx:n.sx,sz:-n.sz,w:.7});
 return out;}
function same(a,b){return a&&b&&a.bi===b.bi&&a.bj===b.bj&&a.sx===b.sx&&a.sz===b.sz;}
function chooseNext(p){
 var nb=neighbors(p.cur),opts=[],i;
 for(i=0;i<nb.length;i++)if(!same(nb[i],p.prev))opts.push(nb[i]);
 if(!opts.length)opts=nb;
 if(p.scare>0){var best=null,bd=-1;for(i=0;i<opts.length;i++){var q=G.pedPos(opts[i]),dd=Math.hypot(q[0]-G.pl.x,q[1]-G.pl.z)+Math.random()*8;if(dd>bd){bd=dd;best=opts[i];}}return best;}
 var tot=0;for(i=0;i<opts.length;i++)tot+=opts[i].w;var r=Math.random()*tot;
 for(i=0;i<opts.length;i++){r-=opts[i].w;if(r<=0)return opts[i];}return opts[0];}
function setSeg(p){var A=G.pedPos(p.cur),B=G.pedPos(p.nxt);p.ax=A[0];p.az=A[1];p.bx=B[0];p.bz=B[1];p.len=Math.hypot(p.bx-p.ax,p.bz-p.az);p.dx=(p.bx-p.ax)/p.len;p.dz=(p.bz-p.az)/p.len;}
G.peds=[];
G.spawnPeds=function(n){
 for(var i=0;i<n;i++){
  var pp=G.makePerson({skin:G.rpick(skins),shirt:G.rpick(shirts),pants:G.rpick(pants),hair:G.rpick(hairs)});
  var cur={bi:Math.floor(Math.random()*G.N),bj:Math.floor(Math.random()*G.N),sx:Math.random()<.5?-1:1,sz:Math.random()<.5?-1:1};
  var p={p:pp,cur:cur,prev:null,nxt:null,t:Math.random(),sp:G.rrand(1.3,1.9),off:G.rrand(-.5,.5),down:0,scare:0,x:0,z:0,a:0,vis:true};
  p.nxt=chooseNext(p);setSeg(p);G.scene.add(pp.g);G.peds.push(p);}
};
G.updatePeds=function(dt){
 var pl=G.pl;
 for(var i=0;i<G.peds.length;i++){var p=G.peds[i],g=p.p.g;
  if(p.down>0){p.down-=dt;var q=Math.min(1,(4-p.down)*4);if(p.down<1)q=p.down;g.rotation.x=-Math.PI/2*Math.max(0,Math.min(1,q));g.position.y=0.15*g.rotation.x/-1.57;
   if(p.down<=0){g.rotation.x=0;g.position.y=0;}continue;}
  if(p.static){var q2=Math.hypot(p.x-pl.x,p.z-pl.z);g.visible=q2<130;if(g.visible){g.position.set(p.x,0,p.z);g.rotation.y=p.a;G.animPerson(p.p,0,dt,0);}continue;}
  if(p.scare>0)p.scare-=dt;
  var spd=p.scare>0?5.5:p.sp;p.t+=spd*dt/p.len;
  if(p.t>=1){p.prev=p.cur;p.cur=p.nxt;p.nxt=chooseNext(p);setSeg(p);p.t-=1;}
  p.x=p.ax+(p.bx-p.ax)*p.t-p.dz*p.off;p.z=p.az+(p.bz-p.az)*p.t+p.dx*p.off;
  var want=Math.atan2(p.dx,p.dz);p.a+=G.wrap(want-p.a)*Math.min(1,dt*10);
  var ddx=p.x-pl.x,ddz=p.z-pl.z,d2=ddx*ddx+ddz*ddz;p.vis=d2<110*110;g.visible=p.vis;
  if(p.vis){g.position.set(p.x,0,p.z);g.rotation.y=p.a;G.animPerson(p.p,spd,dt,0);}
 }};
G.scarePeds=function(x,z,r){for(var i=0;i<G.peds.length;i++){var p=G.peds[i];if(Math.hypot(p.x-x,p.z-z)<r)p.scare=6;}};
// ---------- auto ----------
var carCols=[0xc1121f,0x1d4e89,0xf4f1de,0x2b2d42,0x6a994e,0x8d99ae,0xe07a5f,0xf2cc8f,0x7b2cbf,0x181818,0xd8d8d8];
G.makeBikeMesh=function(kind,color){
 var b=new G.Batch(),g=new THREE.Group(),out={},moto=kind==='moto';
 if(moto){
  b.box(0,0.38,0.9,0.14,0.78,0.78,0x111111);b.box(0,0.38,-0.9,0.2,0.78,0.78,0x111111);
  b.box(0,0.7,0.0,0.34,0.32,1.5,color);b.box(0,0.98,0.2,0.3,0.16,0.7,0x222222);b.box(0,0.9,-0.45,0.32,0.1,0.7,0x1a1a1a);
  b.box(0,0.85,0.75,0.12,0.8,0.12,0x888888);b.box(0,1.2,0.7,0.8,0.08,0.08,0x222222);b.box(0,1.05,0.95,0.3,0.22,0.12,0xfff2b0);
  b.box(0,0.62,-1.05,0.3,0.1,0.14,0xd22a2a);
 }else{
  b.box(0,0.36,0.62,0.07,0.72,0.72,0x111111);b.box(0,0.36,-0.62,0.07,0.72,0.72,0x111111);
  b.box(0,0.55,0.0,0.06,0.06,1.25,color);b.box(0,0.78,-0.35,0.06,0.5,0.06,color);b.box(0,0.98,-0.38,0.18,0.07,0.3,0x222222);
  b.box(0,0.9,0.55,0.06,0.7,0.06,0x777777);b.box(0,1.2,0.55,0.62,0.06,0.06,0x222222);
 }
 b.meshes(carMat()).forEach(function(m){g.add(m);});
 blob(g,0.9,moto?2.4:2.0);
 var r=G.makePerson({skin:G.rpick(skins),shirt:G.rpick(shirts),pants:0x22262e,hair:G.rpick(hairs)});
 r.g.position.set(0,moto?0.02:0.18,moto?-0.35:-0.3);
 r.legL.rotation.x=-1.15;r.legR.rotation.x=-1.15;r.armL.rotation.x=-1.25;r.armR.rotation.x=-1.25;
 if(moto){var hm=new THREE.Mesh(unit,mt(0x111111));hm.scale.set(.36,.3,.38);hm.position.set(0,1.85,0);r.g.add(hm);}
 r.g.children.forEach(function(c){});
 g.add(r.g);out.rider=r.g;
 out.g=g;out.L=moto?2.2:1.9;out.W=moto?0.7:0.55;return out;};
// mezzi leggeri in piedi: monopattino elettrico e skateboard
G.makeBoardMesh=function(kind,color){
 var b=new G.Batch(),g=new THREE.Group(),out={},sk=kind==='skate';
 if(sk){
  b.box(0,0.16,0,0.26,0.05,0.86,color);b.box(0,0.19,0,0.24,0.01,0.8,0x1a1a1a);
  b.box(0,0.18,0.45,0.24,0.05,0.1,color);b.box(0,0.18,-0.45,0.24,0.05,0.1,color);
  b.box(0,0.1,0.3,0.22,0.04,0.05,0x9a9a9a);b.box(0,0.1,-0.3,0.22,0.04,0.05,0x9a9a9a);
  [[-1,0.3],[1,0.3],[-1,-0.3],[1,-0.3]].forEach(function(w){b.box(w[0]*0.12,0.05,w[1],0.06,0.1,0.1,0xf1faee);});
 }else{
  b.box(0,0.12,0.5,0.06,0.24,0.24,0x111111);b.box(0,0.12,-0.48,0.08,0.24,0.24,0x111111);
  b.box(0,0.2,0,0.16,0.06,0.9,0x2b2d42);b.box(0,0.24,0,0.14,0.02,0.8,0x111111);
  b.box(0,0.24,-0.45,0.07,0.06,0.28,color);
  b.box(0,0.7,0.56,0.05,1.0,0.05,color);b.box(0,1.18,0.52,0.52,0.05,0.05,0x222222);
  b.box(-0.27,1.18,0.52,0.06,0.07,0.12,0x111111);b.box(0.27,1.18,0.52,0.06,0.07,0.12,0x111111);
  b.box(0,1.02,0.6,0.12,0.08,0.04,0xfff2b0);b.box(0,0.28,-0.62,0.1,0.05,0.04,0xd22a2a);
 }
 b.meshes(carMat()).forEach(function(m){g.add(m);});
 blob(g,sk?0.5:0.6,sk?1.1:1.4);
 var r=G.makePerson({skin:G.rpick(skins),shirt:G.rpick(shirts),pants:0x22262e,hair:G.rpick(hairs)});
 if(sk){ // posizione di traverso sulla tavola, braccia larghe per l'equilibrio
  r.g.position.set(0,0.19,0);r.g.rotation.y=1.25;r.legL.rotation.z=0.12;r.legR.rotation.z=-0.12;
  r.armL.rotation.z=-0.7;r.armR.rotation.z=0.7;
 }else{ // in piedi sulla pedana, mani sul manubrio
  r.g.position.set(0,0.23,-0.12);r.armL.rotation.x=-0.95;r.armR.rotation.x=-0.95;r.legL.rotation.x=0.18;r.legR.rotation.x=-0.18;
 }
 g.add(r.g);out.rider=r.g;out.riderP=r;
 out.g=g;out.L=sk?0.9:1.2;out.W=sk?0.4:0.5;return out;};
G.LIGHT={bici:1,monopattino:1,skate:1}; // mezzi leggeri: niente reato se urti un pedone
G.makeCarMesh=function(kind,color){
 if(kind==='moto'||kind==='bici')return G.makeBikeMesh(kind,color);
 if(kind==='monopattino'||kind==='skate')return G.makeBoardMesh(kind,color);
 var b=new G.Batch(),L=4.3,W=1.9,g=new THREE.Group(),out={};
 if(kind==='blindato'){L=5.4;W=2.2;b.box(0,0.4,0,W,2.0,L,0xe9ecef);b.box(0,1.0,L/2,W-0.2,0.7,0.08,0x1c2a38);b.box(0,0.55,0,W+0.05,0.12,L-0.4,0x2d6a4f);b.box(0,1.45,-0.8,W+0.04,0.1,3.0,0x2d6a4f);}
 else if(kind==='van'){L=5.0;W=2.0;b.box(0,0.35,0,W,1.7,L,color);b.box(0,0.9,L/2,W-0.3,0.6,0.08,0x1c2a38);b.box(W/2,1.0,1.3,0.06,0.5,1.2,0x1c2a38);b.box(-W/2,1.0,1.3,0.06,0.5,1.2,0x1c2a38);}
 else{
  b.box(0,0.35,0,W,0.7,L,color);b.box(0,1.0,-0.25,W-0.2,0.65,2.3,0x1c2a38);b.box(0,1.65,-0.25,W-0.3,0.12,2.0,color);
  if(kind==='taxi')b.box(0,1.77,-0.25,0.8,0.25,0.3,0xffffff);
  if(kind==='police'){b.box(W/2+0.01,0.45,0,0.02,0.35,2.6,0xffffff);b.box(-W/2-0.01,0.45,0,0.02,0.35,2.6,0xffffff);b.box(0,1.77,-0.25,1.3,0.1,0.35,0x222222);}
 }
 b.box(0,0.15,L/2,W+0.05,0.3,0.15,0x222222);b.box(0,0.15,-L/2,W+0.05,0.3,0.15,0x222222);
 [[-1,1.4],[1,1.4],[-1,-1.4],[1,-1.4]].forEach(function(w){b.box(w[0]*W/2,0,w[1],0.3,0.76,0.76,0x111111);});
 b.box(-0.65,0.5,L/2,0.4,0.2,0.06,0xfff2b0);b.box(0.65,0.5,L/2,0.4,0.2,0.06,0xfff2b0);b.box(-0.65,0.5,-L/2,0.4,0.2,0.06,0xd22a2a);b.box(0.65,0.5,-L/2,0.4,0.2,0.06,0xd22a2a);
 b.meshes(carMat()).forEach(function(m){g.add(m);});
 blob(g,W+0.6,L+0.6);
 if(kind==='police'){out.lL=new THREE.Mesh(unit,new THREE.MeshBasicMaterial({color:0x440000}));out.lR=new THREE.Mesh(unit,new THREE.MeshBasicMaterial({color:0x000044}));
  [out.lL,out.lR].forEach(function(m,i){m.scale.set(0.55,0.16,0.3);m.position.set(i?0.4:-0.4,1.9,-0.25);g.add(m);});}
 out.g=g;out.L=L;out.W=W;return out;};
var _cm=null;function carMat(){if(!_cm)_cm=new THREE.MeshLambertMaterial({vertexColors:true});return _cm;}
G.cars=[];
function carObj(kind,color){
 var m=G.makeCarMesh(kind,color);
 var two=kind==='moto'||kind==='bici'||kind==='monopattino'||kind==='skate';
 return{kind:kind,g:m.g,rider:m.rider,riderP:m.riderP,two:two,L:m.L,W:m.W,rad:m.W/2+0.15,off:two?0.3:m.L/2-1.0,x:0,z:0,a:0,sp:0,ai:false,parked:false,driven:false,police:kind==='police',chase:false,shock:0,stuck:0,ghost:0,ni:0,nj:0,dir:0,vmax:kind==='moto'?G.rrand(11,16):kind==='blindato'?9:G.rrand(9,13),lL:m.lL,lR:m.lR,hp:kind==='blindato'?260:100};}
G.addCar=function(c){G.scene.add(c.g);G.cars.push(c);return c;};
function nodeOK(i,j){return i>=0&&i<=G.N&&j>=0&&j<=G.N;}
function laneLat(c){return c.dir%2===0?G.road(c.nj)+G.LO[c.dir][1]*G.LANE:G.road(c.ni)+G.LO[c.dir][0]*G.LANE;}
G.placeOnRoad=function(c,d,i,j,u){ // parte dal nodo (i,j) verso dir d
 c.dir=d;var x0=G.road(i),z0=G.road(j);
 c.x=x0+G.DX[d]*u*G.P+G.LO[d][0]*G.LANE;c.z=z0+G.DZ[d]*u*G.P+G.LO[d][1]*G.LANE;c.a=G.DA[d];c.ni=i+G.DX[d];c.nj=j+G.DZ[d];};
G.spawnAI=function(kind){
 var color=G.rpick(carCols),k=kind||(Math.random()<.12?'taxi':Math.random()<.13?'van':Math.random()<.14?'moto':'sedan');
 if(k==='taxi')color=0xf2b705;if(k==='van')color=G.rpick([0xf4f1de,0x8d99ae,0x1d4e89]);
 var c=carObj(k,color);c.ai=true;
 for(var t=0;t<30;t++){var i=Math.floor(Math.random()*(G.N+1)),j=Math.floor(Math.random()*(G.N+1)),d=Math.floor(Math.random()*4);
  if(!nodeOK(i+G.DX[d],j+G.DZ[d]))continue;G.placeOnRoad(c,d,i,j,G.rrand(.2,.8));
  var ok=Math.hypot(c.x-G.pl.x,c.z-G.pl.z)>40;for(var q=0;q<G.cars.length&&ok;q++)if(Math.hypot(G.cars[q].x-c.x,G.cars[q].z-c.z)<7)ok=false;
  if(ok)break;}
 G.addCar(c);return c;};
G.spawnParked=function(color,kind,x,z,a){var c=carObj(kind||'sedan',color||G.rpick(carCols));c.parked=true;c.x=x;c.z=z;c.a=a;return G.addCar(c);};
G.spawnParkedBike=function(kind){
 for(var t=0;t<40;t++){var hor=Math.random()<.5,i=Math.floor(Math.random()*(G.N+1)),k=Math.floor(Math.random()*G.N),d=hor?G.rpick([0,2]):G.rpick([1,3]);
  var along=G.road(k)+G.rrand(13,G.P-13),lat=G.road(i),x,z,lo=G.LIGHT[kind]?6.3:5.9;
  if(hor){x=along;z=lat+G.LO[d][1]*lo;}else{x=lat+G.LO[d][0]*lo;z=along;}
  var ok=true;for(var q=0;q<G.cars.length;q++)if(Math.hypot(G.cars[q].x-x,G.cars[q].z-z)<4){ok=false;break;}
  if(Math.hypot(x-G.pl.x,z-G.pl.z)<12||G.hitStatic(x,z,0.9))ok=false;
  if(ok){var c=carObj(kind,G.rpick(carCols));c.parked=true;c.x=x;c.z=z;c.a=G.DA[d];return G.addCar(c);}}};
G.spawnParkedRandom=function(){
 for(var t=0;t<30;t++){var hor=Math.random()<.5,i=Math.floor(Math.random()*(G.N+1)),k=Math.floor(Math.random()*G.N),d=hor?G.rpick([0,2]):G.rpick([1,3]);
  var along=G.road(k)+G.rrand(13,G.P-13),lat=G.road(i),x,z;
  if(hor){x=along;z=lat+G.LO[d][1]*5.6;}else{x=lat+G.LO[d][0]*5.6;z=along;}
  var ok=true;for(var q=0;q<G.cars.length;q++)if(Math.hypot(G.cars[q].x-x,G.cars[q].z-z)<6.5){ok=false;break;}
  if(Math.hypot(x-G.pl.x,z-G.pl.z)<15)ok=false;
  if(ok){var kk=Math.random()<.15?'van':'sedan';return G.spawnParked(G.rpick(carCols),kk,x,z,G.DA[d]);}}};
G.spawnPolice=function(chase,far){
 var c=carObj('police',0x1d3557);c.vmax=11;c.ai=true;c.chase=!!chase;
 for(var t=0;t<40;t++){var i=Math.floor(Math.random()*(G.N+1)),j=Math.floor(Math.random()*(G.N+1)),d=Math.floor(Math.random()*4);
  if(!nodeOK(i+G.DX[d],j+G.DZ[d]))continue;G.placeOnRoad(c,d,i,j,G.rrand(.2,.8));
  var dd=Math.hypot(c.x-G.pl.x,c.z-G.pl.z);if(dd>(far?90:60)&&dd<(far?170:400))break;}
 return G.addCar(c);};
G.reroute=function(c){
 var i=G.clamp(Math.round((c.x+G.HALF)/G.P),0,G.N),j=G.clamp(Math.round((c.z+G.HALF)/G.P),0,G.N);
 var dxn=G.road(i)-c.x,dzn=G.road(j)-c.z,d;
 if(Math.abs(dxn)>Math.abs(dzn))d=dxn>0?0:2;else d=dzn>0?1:3;
 c.ni=i;c.nj=j;c.dir=d;};
function chooseDir(c){
 var back=(c.dir+2)%4,opts=[];
 for(var d=0;d<4;d++){if(d===back)continue;if(!nodeOK(c.ni+G.DX[d],c.nj+G.DZ[d]))continue;opts.push(d);if(d===c.dir)opts.push(d);}
 if(!opts.length)opts.push(back);
 return opts[Math.floor(Math.random()*opts.length)];}
G.setCarPose=function(c){c.g.position.set(c.x,0,c.z);c.g.rotation.y=c.a;};
function aiCar(c,dt){
 if(c.shock>0){c.shock-=dt;c.sp*=(1-3*dt);c.x+=Math.sin(c.a)*c.sp*dt;c.z+=Math.cos(c.a)*c.sp*dt;return;}
 var d=c.dir,ds;
 if(d===0)ds=G.road(c.ni)-c.x;else if(d===1)ds=G.road(c.nj)-c.z;else if(d===2)ds=c.x-G.road(c.ni);else ds=c.z-G.road(c.nj);
 if(ds<6){var nd=chooseDir(c);c.ni+=G.DX[nd];c.nj+=G.DZ[nd];c.dir=nd;d=nd;
  if(!nodeOK(c.ni,c.nj)){c.ni=G.clamp(c.ni,0,G.N);c.nj=G.clamp(c.nj,0,G.N);}
  if(d===0)ds=G.road(c.ni)-c.x;else if(d===1)ds=G.road(c.nj)-c.z;else if(d===2)ds=c.x-G.road(c.ni);else ds=c.z-G.road(c.nj);}
 var lat=laneLat(c),tx,tz;
 if(d===0){tx=Math.min(c.x+9,G.road(c.ni));tz=lat;}else if(d===2){tx=Math.max(c.x-9,G.road(c.ni));tz=lat;}
 else if(d===1){tz=Math.min(c.z+9,G.road(c.nj));tx=lat;}else{tz=Math.max(c.z-9,G.road(c.nj));tx=lat;}
 var da=G.wrap(Math.atan2(tx-c.x,tz-c.z)-c.a);c.a+=G.clamp(da,-2.6*dt,2.6*dt);
 var vmax=c.vmax*(1-Math.min(.6,Math.abs(da)*.9));
 // semaforo
 var st=G.lightState(d%2,G.t);
 if(st!==2&&ds>8&&ds<40&&!(st===1&&ds<12))vmax=Math.min(vmax,Math.sqrt(2*6*(ds-8)));
 // ostacoli davanti
 if(c.ghost>0)c.ghost-=dt;else{
  var fx=Math.sin(c.a),fz=Math.cos(c.a),rx=-fz,rz=fx,blk=false,i,o,rX,rZ,fw,lt;
  for(i=0;i<G.cars.length;i++){o=G.cars[i];if(o===c||o.parked)continue;rX=o.x-c.x;rZ=o.z-c.z;fw=rX*fx+rZ*fz;if(fw<0||fw>12)continue;lt=Math.abs(rX*rx+rZ*rz);
   if(lt<1.8){vmax=Math.min(vmax,Math.max(0,(fw-5.2))*1.3);blk=true;}}
  for(i=0;i<G.peds.length;i++){o=G.peds[i];if(o.down>0)continue;rX=o.x-c.x;rZ=o.z-c.z;fw=rX*fx+rZ*fz;if(fw<0||fw>9)continue;lt=Math.abs(rX*rx+rZ*rz);if(lt<1.5){vmax=Math.min(vmax,Math.max(0,(fw-3.5))*1.3);blk=true;}}
  if(G.pl.mode==='foot'){rX=G.pl.x-c.x;rZ=G.pl.z-c.z;fw=rX*fx+rZ*fz;lt=Math.abs(rX*rx+rZ*rz);if(fw>0&&fw<9&&lt<1.5){vmax=Math.min(vmax,Math.max(0,(fw-3.5))*1.3);blk=true;}}
  if(blk&&c.sp<.5){c.stuck+=dt;if(c.stuck>5){c.ghost=3;c.stuck=0;}}else c.stuck=0;}
 c.sp+=G.clamp(vmax-c.sp,-10*dt,4*dt);if(c.sp<0)c.sp=0;
 c.x+=Math.sin(c.a)*c.sp*dt;c.z+=Math.cos(c.a)*c.sp*dt;}
G.carHit=function(c,x,z,a){var s=Math.sin(a),co=Math.cos(a);return G.hitStatic(x+s*c.off,z+co*c.off,c.rad)||G.hitStatic(x-s*c.off,z-co*c.off,c.rad);};
function chasePolice(c,dt){
 var pl=G.pl,dx=pl.x-c.x,dz=pl.z-c.z,d=Math.hypot(dx,dz);
 var da=G.wrap(Math.atan2(dx,dz)-c.a);c.a+=G.clamp(da,-2.8*dt,2.8*dt);
 var vmax=d<5?3:16;vmax*=(1-Math.min(.5,Math.abs(da)*.6));
 c.sp+=G.clamp(vmax-c.sp,-14*dt,8*dt);
 var nx=c.x+Math.sin(c.a)*c.sp*dt,nz=c.z+Math.cos(c.a)*c.sp*dt;
 if(G.carHit(c,nx,nz,c.a)){c.sp*=-.2;c.stuck+=dt;}else{c.x=nx;c.z=nz;if(Math.abs(c.sp)>2)c.stuck=Math.max(0,c.stuck-dt);}
 if(c.stuck>2.5){c.stuck=0;var t=G.spawnPolice(true,true);G.removeCar(c);return;}
 if(d<3.2){
  if(pl.mode==='foot')G.hurt(22*dt);
  else if(!(c.bump>0)){G.hurt(4);pl.car.sp*=.6;c.sp*=.3;c.bump=1;}
 }
 if(c.bump>0)c.bump-=dt;}
G.removeCar=function(c){var i=G.cars.indexOf(c);if(i>=0)G.cars.splice(i,1);G.scene.remove(c.g);};
G.updateCars=function(dt){
 var pl=G.pl;
 for(var i=G.cars.length-1;i>=0;i--){var c=G.cars[i];
  if(c.driven){}
  else if(c.police&&c.chase)chasePolice(c,dt);
  else if(c.ai)aiCar(c,dt);
  else if(Math.abs(c.sp)>.05){c.sp*=(1-4*dt);c.x+=Math.sin(c.a)*c.sp*dt;c.z+=Math.cos(c.a)*c.sp*dt;}
  var dx=c.x-pl.x,dz=c.z-pl.z,vis=dx*dx+dz*dz<220*220;c.g.visible=vis;if(c.rider)c.rider.visible=!c.parked||c.driven;
  if(c.dieT&&G.t>c.dieT){G.removeCar(c);continue;}
  if(vis)G.setCarPose(c);
  if(c.police&&c.chase&&c.lL){var on=Math.floor(G.t*6)%2===0;c.lL.material.color.setHex(on?0xff2222:0x440000);c.lR.material.color.setHex(on?0x000044:0x2244ff);}
  else if(c.lL){c.lL.material.color.setHex(0x440000);c.lR.material.color.setHex(0x000044);}
 }
 var ai=0,pol=0;for(var k=0;k<G.cars.length;k++){if(G.cars[k].ai&&!G.cars[k].police)ai++;if(G.cars[k].police)pol++;}
 G.aiCount=ai;G.polCount=pol;
};
})();
