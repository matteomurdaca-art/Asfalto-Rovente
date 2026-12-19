(function(){
var cache={};function mt(h){if(!cache[h])cache[h]=new THREE.MeshLambertMaterial({color:h});return cache[h];}
var unit=new THREE.BoxGeometry(1,1,1);
var blobGeo=new THREE.PlaneGeometry(1,1);blobGeo.rotateX(-Math.PI/2);
var blobMat=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28,depthWrite:false});
function part(par,sx,sy,sz,hex,x,y,z){var m=new THREE.Mesh(unit,mt(hex));m.scale.set(sx,sy,sz);m.position.set(x,y,z);par.add(m);return m;}
function blob(g,sx,sz){var b=new THREE.Mesh(blobGeo,blobMat);b.scale.set(sx,1,sz);b.position.y=0.06;g.add(b);}
// ---------- persone (ogni parte del corpo è un'unica mesh: più dettagli, meno disegni) ----------
var _cm=null;function carMat(){if(!_cm)_cm=new THREE.MeshLambertMaterial({vertexColors:true});return _cm;}
var _lm=null;function litMat(){if(!_lm)_lm=new THREE.MeshBasicMaterial({vertexColors:true});return _lm;}
function dk(h,f){var c=G.col(h);return[c[0]*f,c[1]*f,c[2]*f];}
function addB(par,b,mat){var ms=b.meshes(mat||carMat());ms.forEach(function(m){par.add(m);});return ms[0];}
G.makePerson=function(o){
 var g=new THREE.Group(),lL=new THREE.Group(),lR=new THREE.Group(),aL=new THREE.Group(),aR=new THREE.Group();
 lL.position.set(-.13,.75,0);lR.position.set(.13,.75,0);aL.position.set(-.34,1.4,0);aR.position.set(.34,1.4,0);
 var sk=o.skin,sh=o.shirt,pa=o.pants,ha=o.hair,co=o.coat,top=co||sh,shoe=o.shoes||0x141210;
 [lL,lR].forEach(function(l){var b=new G.Batch();b.box(0,-0.62,0,.2,.62,.22,pa);b.box(0,-0.3,.111,.012,.3,.005,dk(pa,.7));
  b.box(0,-0.75,.04,.21,.12,.32,shoe);b.box(0,-0.76,.04,.22,.03,.33,0x050505);addB(l,b);});
 [aL,aR].forEach(function(a){var b=new G.Batch();b.box(0,-0.5,0,.16,.5,.16,top);b.box(0,-0.55,0,.165,.07,.165,co?dk(co,.7):dk(sh,.8));
  b.box(0,-0.69,.01,.13,.15,.14,sk);b.box(0,-0.62,.075,.05,.06,.04,sk);addB(a,b);});
 var b=new G.Batch();
 // busto a V, fianchi, cintura
 b.taper(0,0.78,0,.44,.25,.54,.28,.66,top);b.box(0,0.7,0,.44,.1,.25,pa);
 b.box(0,0.75,0,.455,.07,.265,0x17120e);b.box(0,0.755,.133,.07,.06,.01,0xb59a5a);
 if(co){b.taper(0,0.28,0,.54,.32,.45,.27,.5,co);b.box(0,0.28,.161,.01,.5,.005,dk(co,.6));
  b.box(0,1.06,.142,.14,.36,.01,sh);b.beam([-.15,1.44,.145],[-.02,1.06,.15],.07,dk(co,.75),.02);b.beam([.15,1.44,.145],[.02,1.06,.15],.07,dk(co,.75),.02);
  b.box(0,1.36,0,.4,.1,.3,dk(co,.85));}
 else{b.box(0,1.4,0,.3,.06,.27,dk(sh,.75));for(var k=0;k<3;k++)b.box(0,0.88+k*.17,.141,.03,.03,.01,dk(sh,.55));}
 // collo e testa con viso
 b.box(0,1.44,0,.14,.12,.14,sk);b.box(0,1.55,0,.3,.3,.3,sk);b.box(0,1.55,.0,.26,.06,.31,dk(sk,.92));
 b.box(-.07,1.69,.151,.06,.035,.005,0xf0eee6);b.box(.07,1.69,.151,.06,.035,.005,0xf0eee6);
 b.box(-.065,1.69,.153,.03,.035,.005,0x15100c);b.box(.075,1.69,.153,.03,.035,.005,0x15100c);
 b.box(-.07,1.74,.152,.08,.022,.006,ha);b.box(.07,1.74,.152,.08,.022,.006,ha);
 b.box(0,1.61,.15,.05,.08,.05,dk(sk,.88));b.box(0,1.585,.151,.1,.018,.006,dk(sk,.55));
 b.box(-.152,1.64,0,.01,.07,.06,dk(sk,.85));b.box(.152,1.64,0,.01,.07,.06,dk(sk,.85));
 if(o.hat==='fedora'){var hc=o.hatCol||0x17171a;b.box(0,1.81,0,.48,.035,.48,hc);b.taper(0,1.845,0,.33,.33,.27,.25,.18,hc);b.box(0,1.845,0,.335,.05,.335,o.band||0x6e1b1b);}
 else if(o.hat==='cap'){var cc=o.hatCol||0x2a2a2e;b.box(0,1.79,0,.32,.12,.32,cc);b.box(0,1.79,.2,.28,.03,.15,cc);}
 else{b.box(0,1.81,0,.32,.1,.32,ha);b.box(0,1.58,-.13,.32,.24,.06,ha);b.box(-.155,1.66,0,.02,.15,.18,ha);b.box(.155,1.66,0,.02,.15,.18,ha);b.box(0,1.79,.13,.32,.05,.06,ha);}
 addB(g,b);g.add(lL,lR,aL,aR);blob(g,.9,.9);
 return{g:g,legL:lL,legR:lR,armL:aL,armR:aR,ph:0};};
G.animPerson=function(p,spd,dt,punch){
 p.ph+=spd*dt*2.2;var s=Math.sin(p.ph)*Math.min(1,spd/2)*.9;
 p.legL.rotation.x=s;p.legR.rotation.x=-s;p.armL.rotation.x=-s;p.armR.rotation.x=s;
 if(punch>0)p.armR.rotation.x=-Math.sin((1-punch/0.3)*Math.PI)*1.9;};
var skins=[0xf1c8a5,0xd9a37c,0xa87550,0x7a5236],shirts=[0x8c1c1c,0x2f4a6b,0x6b5a3a,0x3a5a4a,0x4a3a5a,0xd8d4c8,0x5a5a5a,0x7a2a2a],pants=[0x1c1d24,0x2a3444,0x3a3a42,0x4a463c],hairs=[0x161412,0x4a2e1e,0xb89058,0x777777];
var coats=[0x262421,0x3a3530,0x7a6a4e,0x1c1d22,0x4a4038,0x5a1414],hats=[0x151517,0x3a3530,0x4a3e32];
function pedLook(){var o={skin:G.rpick(skins),shirt:G.rpick(shirts),pants:G.rpick(pants),hair:G.rpick(hairs)},r=Math.random();
 if(Math.random()<.4)o.coat=G.rpick(coats);if(r<.25){o.hat='fedora';o.hatCol=G.rpick(hats);o.band=0x111111;}else if(r<.35){o.hat='cap';o.hatCol=G.rpick(hats);}
 return o;}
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
  var pp=G.makePerson(pedLook());
  var cur={bi:Math.floor(Math.random()*G.N),bj:Math.floor(Math.random()*G.N),sx:Math.random()<.5?-1:1,sz:Math.random()<.5?-1:1};
  var p={p:pp,cur:cur,prev:null,nxt:null,t:Math.random(),sp:G.rrand(1.3,1.9),off:G.rrand(-.5,.5),down:0,scare:0,x:0,z:0,a:0,vis:true};
  if(G.pedCarattere)G.pedCarattere(p);
  p.nxt=chooseNext(p);setSeg(p);G.scene.add(pp.g);G.peds.push(p);}
};
G.updatePeds=function(dt){
 var pl=G.pl;
 for(var i=0;i<G.peds.length;i++){var p=G.peds[i],g=p.p.g;
  if(p.down>0){p.down-=dt;var q=Math.min(1,(4-p.down)*4);if(p.down<1)q=p.down;g.rotation.x=-Math.PI/2*Math.max(0,Math.min(1,q));g.position.y=0.15*g.rotation.x/-1.57;
   if(p.down<=0){g.rotation.x=0;g.position.y=0;}continue;}
  if(p.static){var q2=Math.hypot(p.x-pl.x,p.z-pl.z);g.visible=q2<130;if(g.visible){g.position.set(p.x,0,p.z);g.rotation.y=p.a;G.animPerson(p.p,0,dt,0);}continue;}
  if(G.pedMood&&G.pedMood(p,dt))continue; // carattere: rissa, fuga a vuoto, ritorno sul marciapiede
  if(p.scare>0)p.scare-=dt;
  var spd=p.scare>0?(p.tipo==='spaventato'?7:5.5):p.sp;p.t+=spd*dt/p.len;
  if(p.t>=1){p.prev=p.cur;p.cur=p.nxt;p.nxt=chooseNext(p);setSeg(p);p.t-=1;}
  p.x=p.ax+(p.bx-p.ax)*p.t-p.dz*p.off;p.z=p.az+(p.bz-p.az)*p.t+p.dx*p.off;
  var want=Math.atan2(p.dx,p.dz);p.a+=G.wrap(want-p.a)*Math.min(1,dt*10);
  var ddx=p.x-pl.x,ddz=p.z-pl.z,d2=ddx*ddx+ddz*ddz;p.vis=d2<110*110;g.visible=p.vis;
  if(p.vis){g.position.set(p.x,0,p.z);g.rotation.y=p.a;G.animPerson(p.p,spd,dt,0);if(G.pedPose)G.pedPose(p);}
 }};
// riporta un pedone sulla rete dei marciapiedi partendo dal punto in cui si trova
G.pedRejoin=function(p){
 var bi=Math.max(0,Math.min(G.N-1,Math.round((p.x+G.HALF)/G.P-.5))),bj=Math.max(0,Math.min(G.N-1,Math.round((p.z+G.HALF)/G.P-.5)));
 p.cur={bi:bi,bj:bj,sx:p.x<G.blockC(bi)?-1:1,sz:p.z<G.blockC(bj)?-1:1};p.prev=null;p.nxt=chooseNext(p);setSeg(p);p.t=0;
 var A=G.pedPos(p.cur);return[A[0]-p.dz*p.off,A[1]+p.dx*p.off];};
G.scarePeds=function(x,z,r){for(var i=0;i<G.peds.length;i++){var p=G.peds[i];if(Math.hypot(p.x-x,p.z-z)<r)p.scare=6;}};
// ---------- auto ----------
var carCols=[0x7a0e14,0x1d2a3e,0xd9d4c2,0x1c1d22,0x2f3e34,0x5c6066,0x4a2a22,0xa8955e,0x3a2a44,0x111114,0xb9b9b4,0x9e1b1b];
var CHROME=0xb9bcc2,GLASS=0x121a26,TIRE=0x0d0d0d;
var beamGeo=new THREE.PlaneGeometry(1,1);beamGeo.rotateX(-Math.PI/2);var _bm=null;
function addBeam(g,out,w,l,z){if(!_bm)_bm=new THREE.MeshBasicMaterial({map:G.tex.beam,color:0xffe7b0,transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false});
 var m=new THREE.Mesh(beamGeo,_bm);m.scale.set(w,1,l);m.position.set(0,0.09,z+l/2);m.renderOrder=3;g.add(m);out.beam=m;}
function wheel(b,x,y,z,r,w,side){b.cylX(x,y,z,r,w,12,TIRE);b.cylX(x+side*w*0.12,y,z,r*0.5,w*0.9,10,0x7d8086);b.cylX(x+side*w*0.2,y,z,r*0.18,w*0.9,6,0x2a2a2a);}
G.makeBikeMesh=function(kind,color){
 var b=new G.Batch(),lt=new G.Batch(),g=new THREE.Group(),out={},moto=kind==='moto',D2=0x1a1a1c;
 if(moto){
  [0.78,-0.78].forEach(function(z){b.cylX(0,0.36,z,0.36,0.14,14,TIRE);b.cylX(0,0.36,z,0.2,0.16,10,0x6a6d72);b.cylX(0,0.36,z,0.07,0.18,6,CHROME);});
  b.beam([-.08,.36,.78],[-.08,1.02,.56],.05,CHROME);b.beam([.08,.36,.78],[.08,1.02,.56],.05,CHROME);
  b.beam([0,.98,.5],[0,.55,-.1],.09,D2);b.beam([-.1,.5,-.05],[-.1,.36,-.78],.06,D2);b.beam([.1,.5,-.05],[.1,.36,-.78],.06,D2);
  b.box(0,0.2,0.05,0.32,0.4,0.55,0x2a2a2e);for(var k=0;k<4;k++)b.box(0,0.3+k*0.07,0.32,0.38,0.025,0.12,CHROME);
  b.box(0,0.66,0.25,0.34,0.16,0.62,color);b.taper(0,0.82,0.25,0.34,0.62,0.24,0.42,0.14,color);b.box(0,0.85,0.25,0.35,0.03,0.2,dk(color,.5));
  b.box(0,0.8,-0.35,0.3,0.13,0.65,D2);b.box(0,0.72,-0.82,0.22,0.08,0.5,color);b.box(0,0.72,0.82,0.16,0.05,0.42,color);
  b.beam([.18,.28,.15],[.22,.45,-.95],.1,CHROME);b.beam([-.18,.28,.15],[-.18,.32,-.2],.06,CHROME);
  b.beam([-.4,1.15,.6],[.4,1.15,.6],.04,D2);b.box(-0.42,1.12,0.6,0.08,0.06,0.06,0x111);b.box(0.42,1.12,0.6,0.08,0.06,0.06,0x111);
  b.beam([-.25,1.15,.6],[-.3,1.38,.55],.02,D2);b.beam([.25,1.15,.6],[.3,1.38,.55],.02,D2);b.box(-.3,1.38,.55,.1,.05,.03,CHROME);b.box(.3,1.38,.55,.1,.05,.03,CHROME);
  b.box(0,0.9,0.66,0.26,0.24,0.1,CHROME);lt.box(0,0.92,0.715,0.2,0.18,0.02,0xfff4cc);lt.box(0,0.78,-1.075,0.16,0.06,0.02,0xff1a1a);
  b.box(0,0.25,-1.05,0.22,0.12,0.02,0xd8d4c0);
 }else{
  [0.6,-0.6].forEach(function(z){b.ringX(0,0.36,z,0.34,0.035,14,0x111,6,0x9a9a9a);b.cylX(0,0.36,z,0.04,0.1,6,CHROME);});
  var F=color;
  b.beam([0,.4,-.15],[0,.95,-.3],.045,F);b.beam([0,.88,-.28],[0,.9,.42],.045,F);b.beam([0,.4,-.15],[0,.86,.42],.05,F);
  b.beam([-.05,.4,-.15],[-.05,.36,-.6],.03,F);b.beam([.05,.4,-.15],[.05,.36,-.6],.03,F);
  b.beam([-.05,.9,-.28],[-.05,.36,-.6],.03,F);b.beam([.05,.9,-.28],[.05,.36,-.6],.03,F);
  b.beam([-.04,.9,.42],[-.04,.36,.6],.03,CHROME);b.beam([.04,.9,.42],[.04,.36,.6],.03,CHROME);b.beam([0,.9,.42],[0,1.18,.5],.04,CHROME);
  b.beam([-.3,1.18,.52],[.3,1.18,.52],.035,D2);b.box(-.3,1.15,.52,.06,.06,.1,0x111);b.box(.3,1.15,.52,.06,.06,.1,0x111);
  b.box(0,0.95,-0.38,0.16,0.07,0.3,D2);b.cylX(0,0.4,-0.15,0.1,0.06,10,0x555);
  b.box(-.14,.3,-.12,.1,.03,.07,0x222);b.box(.14,.48,-.18,.1,.03,.07,0x222);
  b.box(0,0.55,-0.6,0.12,0.03,0.4,dk(F,.6));
  lt.box(0,1.04,0.52,0.08,0.07,0.04,0xfff4cc);lt.box(0,0.62,-0.82,0.06,0.04,0.02,0xff1a1a);
 }
 addB(g,b);out.lights=addB(g,lt,litMat());
 blob(g,0.9,moto?2.4:2.0);
 if(moto)addBeam(g,out,3.2,8,0.75);else addBeam(g,out,1.8,5,0.55);
 var r=G.makePerson(pedLook());
 r.g.position.set(0,moto?0.02:0.18,moto?-0.35:-0.3);
 r.legL.rotation.x=-1.15;r.legR.rotation.x=-1.15;r.armL.rotation.x=-1.25;r.armR.rotation.x=-1.25;
 if(moto){var hb=new G.Batch();hb.box(0,1.53,0,.38,.36,.4,0x111111);hb.box(0,1.62,.2,.3,.12,.02,0x2a3340);hb.box(0,1.86,0,.3,.04,.34,0x1d1d1f);addB(r.g,hb);}
 g.add(r.g);out.rider=r.g;
 out.g=g;out.L=moto?2.2:1.9;out.W=moto?0.7:0.55;return out;};
// mezzi leggeri in piedi: monopattino elettrico e skateboard
G.makeBoardMesh=function(kind,color){
 var b=new G.Batch(),lt=new G.Batch(),g=new THREE.Group(),out={},sk=kind==='skate',D2=0x1a1a1c;
 if(sk){
  b.box(0,0.16,0,0.26,0.05,0.86,color);b.box(0,0.19,0,0.24,0.01,0.8,D2);
  b.box(0,0.18,0.45,0.24,0.05,0.1,color);b.box(0,0.18,-0.45,0.24,0.05,0.1,color);
  b.box(0,0.1,0.3,0.22,0.04,0.05,CHROME);b.box(0,0.1,-0.3,0.22,0.04,0.05,CHROME);
  [0.3,-0.3].forEach(function(z){b.cylX(-0.12,0.05,z,0.05,0.06,8,0xd8d4c0);b.cylX(0.12,0.05,z,0.05,0.06,8,0xd8d4c0);});
 }else{
  b.cylX(0,0.12,0.5,0.12,0.07,12,TIRE);b.cylX(0,0.12,-0.48,0.12,0.09,12,TIRE);
  b.cylX(0,0.12,0.5,0.05,0.08,6,CHROME);b.cylX(0,0.12,-0.48,0.06,0.1,6,0x555);
  b.box(0,0.2,0,0.16,0.06,0.9,0x2b2d42);b.box(0,0.235,0,0.14,0.01,0.8,0x111);
  b.box(0,0.24,-0.45,0.07,0.06,0.28,color);
  b.beam([0,.2,.42],[0,1.18,.55],.05,color);b.beam([0,.12,.5],[0,.3,.44],.035,CHROME);
  b.beam([-.27,1.18,.55],[.27,1.18,.55],.035,D2);b.box(-0.27,1.18,0.55,0.06,0.07,0.12,0x111);b.box(0.27,1.18,0.55,0.06,0.07,0.12,0x111);
  b.box(0,1.0,0.57,0.12,0.1,0.06,D2);
  lt.box(0,1.0,0.605,0.09,0.07,0.02,0xfff4cc);lt.box(0,0.3,-0.62,0.08,0.04,0.02,0xff1a1a);
 }
 addB(g,b);out.lights=addB(g,lt,litMat());
 blob(g,sk?0.5:0.6,sk?1.1:1.4);
 if(!sk)addBeam(g,out,1.6,4.5,0.6);
 var r=G.makePerson(pedLook());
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
 var b=new G.Batch(),lt=new G.Batch(),L=4.3,W=1.9,g=new THREE.Group(),out={},wz=1.4,wr=0.38;
 if(kind==='police')color=0x15161a;
 var body=kind==='blindato'?0x5d6266:color,dkb=dk(body,.5);
 if(kind==='blindato'||kind==='van'){
  var arm=kind==='blindato';L=arm?5.4:5.0;W=arm?2.2:2.0;wz=L*0.3;wr=arm?0.45:0.4;
  b.box(0,0.32,-0.35,W,arm?2.05:1.85,L-0.7,body);
  b.box(0,0.32,L/2-0.55,W,0.85,1.1,body);b.taper(0,1.17,L/2-0.62,W,0.95,W-0.1,0.5,0.85,body,-0.22);
  b.taper(0,1.2,L/2-0.6,W-0.2,0.86,W-0.3,0.42,0.7,GLASS,-0.22);
  [-1,1].forEach(function(s){b.box(s*(W/2+0.005),1.2,L/2-0.75,0.01,0.6,0.7,GLASS);
   b.box(s*(W/2+0.01),0.32,L/2-1.25,0.012,1.5,0.025,dkb);b.box(s*(W/2+0.09),1.25,L/2-0.4,0.12,0.12,0.06,body);
   wheel(b,s*(W/2-0.13),wr,wz,wr,0.3,s);wheel(b,s*(W/2-0.13),wr,-wz,wr,0.3,s);
   b.box(s*(W/2+0.005),0.25,wz,0.012,0.6,1.05,0x080808);b.box(s*(W/2+0.005),0.25,-wz,0.012,0.6,1.05,0x080808);});
  b.box(0,0.32,-L/2-0.005,0.025,1.7,0.012,dkb);b.box(0,0.18,L/2+0.02,W+0.1,0.24,0.16,arm?0x222:CHROME);b.box(0,0.18,-L/2-0.02,W+0.1,0.24,0.16,0x222);
  b.box(0,0.55,L/2+0.005,W*0.55,0.28,0.02,0x161616);
  if(arm){b.box(0,0.9,0,W+0.04,0.12,L-0.6,0x2d4a3a);b.box(0,2.0,-0.35,W+0.04,0.1,L-0.6,0x2d4a3a);
   for(var q=-2;q<=2;q++){b.box(W/2+0.02,1.2,-0.35+q*0.8,0.02,0.15,0.4,GLASS);b.box(-W/2-0.02,1.2,-0.35+q*0.8,0.02,0.15,0.4,GLASS);}
   for(q=-6;q<=6;q++){b.box(W/2+0.015,1.85,-0.35+q*0.35,0.02,0.04,0.04,0x9a9a9a);b.box(-W/2-0.015,1.85,-0.35+q*0.35,0.02,0.04,0.04,0x9a9a9a);}
   lt.box(0,2.38,L/2-0.9,0.9,0.12,0.2,0xff9a2a);}
  else{for(q=-2;q<=2;q++){b.beam([-W/2+0.1,2.2,-0.35+q*0.8],[W/2-0.1,2.2,-0.35+q*0.8],0.05,0x222);}
   b.beam([-W/2+0.1,2.24,-2.0],[-W/2+0.1,2.24,1.4],0.05,0x222);b.beam([W/2-0.1,2.24,-2.0],[W/2-0.1,2.24,1.4],0.05,0x222);
   b.box(W/2+0.008,0.95,-0.6,0.01,0.12,L-1.6,dk(body,.7));b.box(-W/2-0.008,0.95,-0.6,0.01,0.12,L-1.6,dk(body,.7));}
  lt.box(-0.7,0.62,L/2+0.02,0.3,0.2,0.04,0xfff4cc);lt.box(0.7,0.62,L/2+0.02,0.3,0.2,0.04,0xfff4cc);
  lt.box(-0.85,0.5,-L/2-0.02,0.2,0.3,0.04,0xff1a1a);lt.box(0.85,0.5,-L/2-0.02,0.2,0.3,0.04,0xff1a1a);
 }else{
  // berlina dalle forme d'epoca
  b.box(0,0.12,0,W-0.3,0.22,L-0.9,0x0b0b0b);
  b.box(0,0.3,0,W,0.44,L-0.3,body);b.box(0,0.34,L/2-0.2,W-0.08,0.36,0.4,body);b.box(0,0.34,-L/2+0.2,W-0.08,0.36,0.4,body);
  b.taper(0,0.74,1.35,W-0.04,1.5,W-0.3,1.3,0.05,body);b.taper(0,0.74,-1.62,W-0.04,0.95,W-0.3,0.8,0.05,body);
  b.taper(0,0.74,-0.28,W-0.14,2.4,W-0.4,1.45,0.6,GLASS,-0.08);
  b.taper(0,1.34,-0.36,W-0.38,1.5,W-0.52,1.28,0.08,body);
  [-1,1].forEach(function(s){
   var xo=s*(W/2-0.08),xi=s*(W/2-0.21);
   b.beam([xo,0.76,0.9],[xi,1.36,0.36],0.08,body);b.beam([xo,0.76,-1.48],[xi,1.36,-1.0],0.1,body);b.beam([xo,0.76,-0.3],[xi,1.36,-0.3],0.08,body);
   b.box(s*(W/2+0.01),0.7,0,0.02,0.035,L-0.5,CHROME);
   b.box(s*(W/2+0.006),0.34,0.32,0.01,0.38,0.022,dkb);b.box(s*(W/2+0.006),0.34,-0.9,0.01,0.38,0.022,dkb);
   b.box(s*(W/2+0.015),0.6,0.12,0.02,0.04,0.14,CHROME);b.box(s*(W/2+0.015),0.6,-1.08,0.02,0.04,0.14,CHROME);
   b.box(s*(W/2+0.09),0.82,0.95,0.12,0.09,0.06,body);
   b.box(s*(W/2+0.005),0.12,wz,0.012,0.6,1.0,0x080808);b.box(s*(W/2+0.005),0.12,-wz,0.012,0.6,1.0,0x080808);
   wheel(b,s*(W/2-0.12),wr,wz,wr,0.26,s);wheel(b,s*(W/2-0.12),wr,-wz,wr,0.26,s);
   b.box(s*0.68,0.36,L/2-0.04,0.38,0.28,0.04,CHROME);lt.box(s*0.68,0.38,L/2-0.02,0.3,0.2,0.04,0xfff4cc);
   lt.box(s*0.72,0.46,-L/2+0.02,0.34,0.14,0.04,0xff1a1a);});
  b.box(0,0.3,L/2-0.0,W*0.42,0.28,0.04,CHROME);for(var sl=-2;sl<=2;sl++)b.box(sl*0.14,0.33,L/2+0.02,0.03,0.22,0.02,0x111);
  b.box(0,0.18,L/2+0.02,W+0.08,0.14,0.16,CHROME);b.box(0,0.18,-L/2-0.02,W+0.08,0.14,0.16,CHROME);
  b.box(0,0.22,L/2+0.105,0.42,0.11,0.01,0xd8d4c0);b.box(0,0.22,-L/2-0.105,0.42,0.11,0.01,0xd8d4c0);
  if(kind==='taxi'){b.box(0,1.42,-0.36,0.74,0.04,0.3,0x111);lt.box(0,1.46,-0.36,0.66,0.2,0.26,0xffd23b);
   for(var t=-9;t<=9;t+=2){b.box(W/2+0.012,0.5,t*0.18,0.012,0.08,0.18,0x111);b.box(-W/2-0.012,0.5,t*0.18,0.012,0.08,0.18,0x111);}}
  if(kind==='police'){b.box(W/2+0.008,0.32,-0.3,0.012,0.4,1.95,0xe8e8e8);b.box(-W/2-0.008,0.32,-0.3,0.012,0.4,1.95,0xe8e8e8);
   b.box(0,0.15,L/2+0.2,W*0.6,0.5,0.06,0x111);b.box(-0.45,0.15,L/2+0.1,0.06,0.5,0.2,0x111);b.box(0.45,0.15,L/2+0.1,0.06,0.5,0.2,0x111);
   b.box(0,1.42,-0.36,1.3,0.06,0.35,0x1a1a1a);b.box(0,0.5,0,0.01,0.01,0.01,0x000);}
 }
 addB(g,b);out.lights=addB(g,lt,litMat());
 blob(g,W+0.6,L+0.6);addBeam(g,out,5,11,L/2);
 if(kind==='police'){out.lL=new THREE.Mesh(unit,new THREE.MeshBasicMaterial({color:0x440000}));out.lR=new THREE.Mesh(unit,new THREE.MeshBasicMaterial({color:0x000044}));
  [out.lL,out.lR].forEach(function(m,i){m.scale.set(0.55,0.16,0.3);m.position.set(i?0.32:-0.32,1.56,-0.36);g.add(m);});}
 out.g=g;out.L=L;out.W=W;return out;};
G.cars=[];
function carObj(kind,color){
 var m=G.makeCarMesh(kind,color);
 var two=kind==='moto'||kind==='bici'||kind==='monopattino'||kind==='skate';
 return{kind:kind,g:m.g,rider:m.rider,riderP:m.riderP,beam:m.beam,lights:m.lights,two:two,L:m.L,W:m.W,rad:m.W/2+0.15,off:two?0.3:m.L/2-1.0,x:0,z:0,a:0,sp:0,ai:false,parked:false,driven:false,police:kind==='police',chase:false,shock:0,stuck:0,ghost:0,ni:0,nj:0,dir:0,vmax:kind==='moto'?G.rrand(11,16):kind==='blindato'?9:G.rrand(9,13),lL:m.lL,lR:m.lR,hp:kind==='blindato'?260:100};}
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
 var c=carObj('police',0x15161a);c.vmax=11;c.ai=true;c.chase=!!chase;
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
 c.x=nx;c.z=nz;if(G.carSlide(c,dt)&&Math.abs(c.sp)<2)c.stuck+=dt;else if(Math.abs(c.sp)>2)c.stuck=Math.max(0,c.stuck-dt);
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
  else if(c.police&&c.chase)(G.policeChase||chasePolice)(c,dt);
  else if(c.ai)aiCar(c,dt);
  else if(Math.abs(c.sp)>.05){c.sp*=(1-4*dt);c.x+=Math.sin(c.a)*c.sp*dt;c.z+=Math.cos(c.a)*c.sp*dt;}
  var dx=c.x-pl.x,dz=c.z-pl.z,vis=dx*dx+dz*dz<220*220;c.g.visible=vis;if(c.rider)c.rider.visible=!c.parked||c.driven;
  if(vis){var on=!c.parked||c.driven;if(c.beam)c.beam.visible=on;if(c.lights)c.lights.material=on?litMat():carMat();}
  if(c.dieT&&G.t>c.dieT){G.removeCar(c);continue;}
  if(vis)G.setCarPose(c);
  if(c.police&&c.chase&&c.lL){var on=Math.floor(G.t*6)%2===0;c.lL.material.color.setHex(on?0xff2222:0x440000);c.lR.material.color.setHex(on?0x000044:0x2244ff);}
  else if(c.lL){c.lL.material.color.setHex(0x440000);c.lR.material.color.setHex(0x000044);}
 }
 var ai=0,pol=0;for(var k=0;k<G.cars.length;k++){if(G.cars[k].ai&&!G.cars[k].police)ai++;if(G.cars[k].police)pol++;}
 G.aiCount=ai;G.polCount=pol;
};
})();
