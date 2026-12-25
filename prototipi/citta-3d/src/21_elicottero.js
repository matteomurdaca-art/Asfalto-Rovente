// ELICOTTERO: volo arcade. W/S avanti-indietro, A/D girano, R sale, F scende (su telefono: due tasti a destra).
// Si può atterrare a terra e sui tetti (G.heliGround). La camera segue virate, salita e discesa (G.heliCamera, chiamata da 05_player.js).
(function(){
var pl=G.pl,K=G.keys,I=G.in;
G.helis=[];
function clamp(v,a,b){return v<a?a:v>b?b:v;}

// ---------- il modello ----------
function lam(c){return new THREE.MeshLambertMaterial({color:c});}
function makeHeliMesh(color){
 var g=new THREE.Group(),body=lam(color),dark=lam(0x1a1c20),glass=new THREE.MeshLambertMaterial({color:0x6f93b5,transparent:true,opacity:0.7});
 function add(geo,mat,x,y,z,parent){var m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);(parent||g).add(m);return m;}
 // fusoliera a goccia
 var fus=add(new THREE.SphereGeometry(1,16,12),body,0,1.35,0.1);fus.scale.set(1.05,1.0,2.2);
 var cab=add(new THREE.SphereGeometry(1,14,10),glass,0,1.5,1.25);cab.scale.set(0.9,0.78,1.15);
 add(new THREE.BoxGeometry(1.5,0.5,1.8),dark,0,0.62,-0.3);                // pancia
 // trave di coda e deriva
 var tail=add(new THREE.CylinderGeometry(0.16,0.42,4.2,8),body,0,1.7,-3.2);tail.rotation.x=Math.PI/2;
 add(new THREE.BoxGeometry(0.1,1.1,0.9),body,0,2.15,-5.2);
 add(new THREE.BoxGeometry(1.5,0.08,0.5),body,0,1.8,-4.8);
 // pattini
 [-1,1].forEach(function(s){
  add(new THREE.BoxGeometry(0.1,0.1,3.4),dark,s*1.0,0.12,0.2);
  add(new THREE.BoxGeometry(0.08,0.62,0.08),dark,s*0.95,0.45,0.9);add(new THREE.BoxGeometry(0.08,0.62,0.08),dark,s*0.95,0.45,-0.55);});
 // rotore principale
 add(new THREE.CylinderGeometry(0.1,0.16,0.5,8),dark,0,2.45,0.05);
 var rot=new THREE.Group();rot.position.set(0,2.75,0.05);g.add(rot);
 for(var k=0;k<4;k++){var bl=add(new THREE.BoxGeometry(0.28,0.04,4.4),dark,0,0,0,rot);bl.rotation.y=k*Math.PI/2;bl.translateZ(2.2);}
 var disc=add(new THREE.CircleGeometry(4.5,24),new THREE.MeshBasicMaterial({color:0xcfd6dd,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}),0,0.02,0,rot);disc.rotation.x=-Math.PI/2;
 // rotore di coda
 var trot=new THREE.Group();trot.position.set(0.22,2.15,-5.3);g.add(trot);
 for(var q=0;q<2;q++){var tb=add(new THREE.BoxGeometry(0.05,0.9,0.1),dark,0,0,0,trot);tb.rotation.x=q*Math.PI/2;}
 // luce di segnalazione
 var lt=add(new THREE.SphereGeometry(0.1,6,6),new THREE.MeshBasicMaterial({color:0xff2222}),0,2.95,-0.9);
 var out={g:g,rotor:rot,disc:disc,trot:trot,beacon:lt,L:8,W:2.4};
 return out;}
var _mk=G.makeCarMesh;
G.makeCarMesh=function(kind,color){if(kind==='elicottero')return makeHeliMesh(color||0x22262c);return _mk.apply(this,arguments);};

// ---------- terreno sotto l'elicottero: strada, oppure il tetto di un palazzo ----------
G.heliGround=function(x,z){
 var y=0,S=G.solids,i,s;
 for(i=0;i<S.length;i++){s=S[i];if(x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1&&s.h>y)y=s.h;}
 return y;};
function blocked(x,z,alt){
 var S=G.solids,i,s,R=2.5;
 for(i=0;i<S.length;i++){s=S[i];if(alt<s.h-0.25&&x>s.x0-R&&x<s.x1+R&&z>s.z0-R&&z<s.z1+R)return s;}
 if(alt<7){var C=G.circles;for(i=0;i<C.length;i++){var c=C[i],dx=x-c.x,dz=z-c.z,m=c.r+1.5;if(dx*dx+dz*dz<m*m)return c;}}
 return null;}
function inWorld(x,z){
 var N=G.NAT,L=G.LIM-3;
 if(x>=-L&&x<=L&&z>=-L&&z<=L)return true;
 if(x>L&&x<(N&&N.XW?N.XW:900)-6&&Math.abs(z)<(N&&N.ZW?N.ZW:160)-6)return true;
 return false;}

// ---------- creazione ----------
G.spawnHeli=function(x,z,a,color){
 var c=G.spawnParked(color||0x22262c,'elicottero',x,z,a);
 c.heli=true;c.alt=G.heliGround(x,z);c.vy=0;c.rot=0;c.spin=0;c.bank=0;c.pitchV=0;c.hp=100;c.sp=0;c.noAlarm=true;
 G.helis.push(c);
 // ombra
 var sh=new THREE.Mesh(new THREE.CircleGeometry(1,20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.35,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
 sh.rotation.x=-Math.PI/2;sh.renderOrder=2;G.scene.add(sh);c.shadow=sh;
 return c;};
function removeHeli(c){var i=G.helis.indexOf(c);if(i>=0)G.helis.splice(i,1);if(c.shadow)G.scene.remove(c.shadow);G.removeCar(c);}
G.removeHeli=removeHeli;

// ---------- guida ----------
var chopT=0;
function crash(c,why){
 if(c.crashed)return;c.crashed=true;c.wreck=true;c.dead=true;c.driven=false;c.hp=0;
 G.msg(why||'L\'elicottero si è schiantato!',3.5);if(G.sfx)G.sfx('crash');
 if(pl.mode==='car'&&pl.car===c){
  c.parked=true;c.ai=false;pl.mode='foot';pl.car=null;pl.model.g.visible=true;pl.vx=pl.vz=0;
  var fs=G.freeSpot(c.x+3,c.z,0.5);pl.x=fs[0];pl.z=fs[1];
  if(G.heliGround(pl.x,pl.z)>0.5){var q=G.freeSpot(c.x+10,c.z+10,0.5);pl.x=q[0];pl.z=q[1];}
  G.hurt(55);}
 c.rot=0;if(c.beacon)c.beacon=null;}
G.driveHeli=function(dt){
 var c=pl.car,gy=G.heliGround(c.x,c.z);
 if(c.crashed){return;}
 var up=(K.KeyR||K.PageUp)?1:0,dn=(K.KeyF||K.PageDown)?1:0;
 // motore e rotore
 c.rot=Math.min(1,c.rot+dt*0.55);
 var ready=c.rot>0.75&&!c.falling;
 var vyT=ready?(up-dn)*7.5:(c.falling?-14:0);
 c.vy+=(vyT-c.vy)*Math.min(1,dt*2.6);
 var alt=c.alt+c.vy*dt;
 if(alt>110){alt=110;c.vy=Math.min(0,c.vy);}
 if(alt<=gy){ if(c.vy<-8.5||c.falling){crash(c,'Atterraggio troppo duro: l\'elicottero è distrutto!');return;}
  alt=gy;if(c.vy<0)c.vy=0;}
 c.alt=alt;
 var air=c.alt-gy>1.2&&ready;
 // avanti/indietro e virata
 var thr=I.fwd,top=air?31:0;
 if(air){
  if(thr>0.05)c.sp=Math.min(top,c.sp+thr*13*dt);
  else if(thr<-0.05)c.sp=Math.max(-11,c.sp+thr*15*dt);
  else c.sp-=Math.sign(c.sp)*Math.min(Math.abs(c.sp),5*dt);}
 else c.sp*=Math.max(0,1-6*dt);
 var yaw=ready?I.right:0;
 c.a-=yaw*1.55*dt;
 c.bank+=(yaw*0.38*clamp(Math.abs(c.sp)/16+0.25,0,1)-c.bank)*Math.min(1,dt*3);
 c.pitchV+=(clamp(c.sp/31,-0.4,1)*0.2-c.pitchV)*Math.min(1,dt*3);
 // spostamento con urti contro i palazzi (solo se più bassi del tetto)
 var nx=c.x+Math.sin(c.a)*c.sp*dt,nz=c.z+Math.cos(c.a)*c.sp*dt;
 var hit=blocked(nx,nz,c.alt);
 if(hit||!inWorld(nx,nz)){
  var tx=blocked(nx,c.z,c.alt)||!inWorld(nx,c.z),tz=blocked(c.x,nz,c.alt)||!inWorld(c.x,nz);
  var imp=Math.abs(c.sp);
  if(!tx)c.x=nx;if(!tz)c.z=nz;
  if(hit&&imp>2){c.hp-=imp*2.4;G.hurt(Math.min(6,imp*0.2));G.msg(imp>12?'Urto violento!':'Attento ai palazzi!',1.6);if(G.sfx)G.sfx('crash');
   c.sp=-c.sp*0.25;if(c.hp<=0){c.falling=true;G.msg('Elicottero danneggiato: si schianta!',3);}}
  else if(!hit)c.sp*=0.9;
 }else{c.x=nx;c.z=nz;}
 pl.x=c.x;pl.z=c.z;pl.a=c.a;
 // suono del rotore
 chopT-=dt;if(chopT<=0){chopT=0.17;if(G.sfx)G.sfx('chop');}
};
// i mezzi parcheggiati: rotore che si ferma, atterraggio morbido se erano in volo, ombra, rotazione dei rotori
function animHeli(c,dt){
 if(c.pol){c.rot=1;c.spin+=dt*34;return;}
 var gy=G.heliGround(c.x,c.z),drv=c.driven&&pl.car===c;
 if(!drv){c.rot=Math.max(0,c.rot-dt*0.5);if(c.alt>gy+0.01){c.vy=Math.max(-5,c.vy-8*dt);c.alt=Math.max(gy,c.alt+c.vy*dt);}else{c.alt=gy;c.vy=0;}
  c.bank*=Math.max(0,1-3*dt);c.pitchV*=Math.max(0,1-3*dt);}
 c.spin+=dt*c.rot*34;
}
var _sp=G.setCarPose;
G.setCarPose=function(c){
 if(!c.heli)return _sp.call(this,c);
 var g=c.g;g.position.set(c.x,c.alt,c.z);g.rotation.order='YXZ';g.rotation.y=c.a;g.rotation.x=c.pitchV||0;g.rotation.z=-(c.bank||0);
 if(c.rotor){c.rotor.rotation.y=c.spin;if(c.trot)c.trot.rotation.x=c.spin*1.7;if(c.disc)c.disc.material.opacity=Math.min(0.16,c.rot*0.18);}
 if(c.shadow){var h=Math.max(0,c.alt-G.heliGround(c.x,c.z)),k=1/(1+h*0.035);
  c.shadow.position.set(c.x,G.heliGround(c.x,c.z)+0.07,c.z);c.shadow.scale.set(3.4*k,3.4*k,1);c.shadow.rotation.z=-c.a;c.shadow.material.opacity=0.38*k+0.02;c.shadow.visible=c.g.visible;}};
// hook: collegare le parti del modello all'oggetto auto
var _um=G.updateMission;
G.updateMission=function(dt){var r=_um.apply(this,arguments);
 if(G.running&&!G.paused)for(var i=G.helis.length-1;i>=0;i--){var c=G.helis[i];
  if(!c.rotor){var m=c.g;c.rotor=c.g.children.filter(function(o){return o.isGroup;})[0];c.trot=c.g.children.filter(function(o){return o.isGroup;})[1];c.disc=c.rotor&&c.rotor.children[c.rotor.children.length-1];}
  animHeli(c,dt);
  if(c.crashed&&!c.driven&&G.t-(c.crashT||(c.crashT=G.t))>25&&!c.keep)removeHeli(c);}
 return r;};

// ---------- salire e scendere ----------
var _tc=G.toggleCar;
G.toggleCar=function(){
 if(pl.mode==='foot'){var nn=G.nearestCar();if(nn&&nn.heli&&nn.crashed){G.msg('L\'elicottero è distrutto',2);return;}}
 if(pl.mode==='car'&&pl.car&&pl.car.heli){
  var c=pl.car,gy=G.heliGround(c.x,c.z);
  if(c.alt-gy>1.0){G.msg('Atterra prima di scendere (tieni premuto F)',2.5);return;}
  if(gy>0.5){G.msg('Sei su un tetto: decolla e atterra a terra per scendere',3);return;}
  c.sp=0;}
 var wasFoot=pl.mode==='foot';
 _tc.apply(this,arguments);
 if(wasFoot&&pl.mode==='car'&&pl.car&&pl.car.heli){var h=pl.car;if(h.crashed){G.msg('È distrutto',1.5);}
  else{G.msg(G.coarse?'ELICOTTERO: Su/Giù a destra, joystick per volare':'ELICOTTERO: R sale, F scende, W/S avanti-indietro, A/D girano',5);h.falling=false;}}};
var _el=G.eLabel;G.eLabel=function(){if(pl.mode==='car'&&pl.car&&pl.car.heli)return 'Scendi';return _el.apply(this,arguments);};
var _wl=G.weaponLabel;G.weaponLabel=function(){if(pl.mode==='car'&&pl.car&&pl.car.heli){var c=pl.car;return 'Elicottero \u00b7 quota '+Math.max(0,Math.round(c.alt-G.heliGround(c.x,c.z)))+' m';}return _wl.apply(this,arguments);};

// ---------- camera: segue virata, salita e discesa ----------
G.heliCamera=function(dt){
 var c=pl.car,cam=G.cam,cm=G.camera;
 var free=!cam.hold&&G.t-cam.lastDrag>2.5;
 if(free)cam.yaw+=G.wrap(c.a-cam.yaw)*Math.min(1,dt*(2.0+Math.abs(c.bank)*4));
 var vy=clamp(c.vy,-7,7);
 if(free)cam.pitch+=((0.30-vy*0.03)-cam.pitch)*Math.min(1,dt*2.2);
 cam.pitch=clamp(cam.pitch,0.02,1.3);
 var base=c.alt+1.3;
 if(cam.ty===undefined)cam.ty=base;
 cam.ty+=(base-cam.ty)*Math.min(1,dt*(3.4+Math.abs(vy)*0.2));
 var want=15+Math.min(7,Math.abs(c.sp)*0.22)+Math.min(4,(c.alt-G.heliGround(c.x,c.z))*0.05);
 var cp=Math.cos(cam.pitch),sp2=Math.sin(cam.pitch),bx=-Math.sin(cam.yaw)*cp,bz=-Math.cos(cam.yaw)*cp,by=sp2;
 var f=1;for(var i=1;i<=10;i++){var t=i/10,x=c.x+bx*want*t,y=cam.ty+by*want*t,z=c.z+bz*want*t;if(G.hitCam(x,y,z)){f=(i-1)/10;break;}}
 var tg=want*f;cam.eff+=(tg-cam.eff)*Math.min(1,dt*(tg<cam.eff?14:3));
 cm.position.set(c.x+bx*cam.eff,cam.ty+by*cam.eff,c.z+bz*cam.eff);
 cm.lookAt(c.x,cam.ty+0.5,c.z);
 cm.fov+=((64+Math.min(10,Math.abs(c.sp)*0.3)-cm.fov))*Math.min(1,dt*3);cm.updateProjectionMatrix();};
// finito di guidare: la camera riparte da terra
var _uc=G.updateCamera;
G.updateCamera=function(dt){_uc.call(this,dt);if(!(pl.mode==='car'&&pl.car&&pl.car.heli))G.cam.ty=undefined;};

// ---------- eliporto in una piazza ----------
function plazas(){var out=[],k;for(k in G.blockType){if(G.blockType[k]!=='plaza')continue;var p=k.split(','),cx=G.blockC(+p[0]),cz=G.blockC(+p[1]);out.push({cx:cx,cz:cz,d:Math.hypot(cx,cz)});}
 out.sort(function(a,b){return a.d-b.d;});return out;}
G.heliPad=null;
G.buildHeliPad=function(){
 if(G.heliPad)return G.heliPad;
 var P=plazas();P=P[1]||P[0]||{cx:0,cz:0};
 var x=P.cx+11,z=P.cz+11;
 var cv=document.createElement('canvas');cv.width=cv.height=256;var cx=cv.getContext('2d');
 cx.fillStyle='#2b2e33';cx.beginPath();cx.arc(128,128,124,0,7);cx.fill();cx.strokeStyle='#f2c500';cx.lineWidth=10;cx.beginPath();cx.arc(128,128,112,0,7);cx.stroke();
 cx.fillStyle='#f2f2f2';cx.font='bold 150px Arial';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('H',128,136);
 var pad=new THREE.Mesh(new THREE.CircleGeometry(5.2,32),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
 pad.rotation.x=-Math.PI/2;pad.position.set(x,0.27,z);G.scene.add(pad);
 G.heliPad={x:x,z:z,name:'ELIPORTO',col:0xf2c500};
 // elicottero della Famiglia
 G.padHeli=G.spawnHeli(x,z,-Math.PI/2,0x1b2a3a);G.padHeli.keep=true;
 return G.heliPad;};
// se l'elicottero è stato distrutto o mancante, ne arriva un altro al pad
G.ensurePadHeli=function(){G.buildHeliPad();
 var h=G.padHeli;if(!h||h.crashed||G.cars.indexOf(h)<0){G.padHeli=G.spawnHeli(G.heliPad.x,G.heliPad.z,-Math.PI/2,0x1b2a3a);G.padHeli.keep=true;}
 return G.padHeli;};
var built=false;
var _um2=G.updateMission;
G.updateMission=function(dt){var r=_um2.apply(this,arguments);if(!built&&G.running&&G.blockType){built=true;try{G.buildHeliPad();}catch(e){}}return r;};
})();
