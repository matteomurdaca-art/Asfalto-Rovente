// Armi: pugni, mazza, pistola, fucile a pompa
(function(){
var pl=G.pl;
pl.weapons={mazza:false,pistola:false,fucile:false,silenziata:false,cecchino:false};pl.ammo={pistola:0,fucile:0,silenziata:0,cecchino:0};pl.weapon='pugni';pl.atkT=0;
var ORDER=['pugni','mazza','pistola','silenziata','fucile','cecchino'];
var NAMES={pugni:'Pugni',mazza:'Mazza',pistola:'Pistola',fucile:'Fucile a pompa',silenziata:'Pistola silenziata',cecchino:'Fucile di precisione'};
var CFG={pistola:{range:55,cd:0.32,dmg:34,rays:1,spread:0.02,cone:0.3},fucile:{range:24,cd:0.9,dmg:36,rays:5,spread:0.13,cone:0.4},silenziata:{range:40,cd:0.5,dmg:34,rays:1,spread:0.012,cone:0.28,silent:true},cecchino:{range:170,cd:1.3,dmg:100,rays:1,spread:0.003,cone:0.045}};
G.weaponLabel=function(){var w=pl.weapon;return NAMES[w]+(CFG[w]?' · '+(pl.ammo[w]||0):'');};
G.refreshWeaponMesh=function(){
 var arm=pl.model.armR,old=arm.children.filter(function(c){return c.userData.wpn;});old.forEach(function(c){arm.remove(c);});
 var w=pl.weapon,m=null,mat=function(h){return new THREE.MeshLambertMaterial({color:h});};
 if(w==='pistola'||w==='silenziata'){m=new THREE.Mesh(new THREE.BoxGeometry(.09,.13,.32),mat(0x1b1b1f));m.position.set(0,-.62,.12);
  if(w==='silenziata'){var sp=new THREE.Mesh(new THREE.CylinderGeometry(.033,.033,.22,8),mat(0x0b0b0d));sp.rotation.x=Math.PI/2;sp.position.set(0,.025,.26);m.add(sp);}}
 else if(w==='fucile'){m=new THREE.Mesh(new THREE.BoxGeometry(.1,.12,1.0),mat(0x2a2a2f));m.position.set(0,-.62,.4);}
 else if(w==='cecchino'){m=new THREE.Mesh(new THREE.BoxGeometry(.08,.1,1.45),mat(0x20262b));m.position.set(0,-.62,.55);var sc=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.32,8),mat(0x0b0b0d));sc.rotation.x=Math.PI/2;sc.position.set(0,.09,.1);m.add(sc);}
 else if(w==='mazza'){m=new THREE.Mesh(new THREE.BoxGeometry(.09,.95,.09),mat(0x8b5a2b));m.position.set(0,-.45,.1);m.rotation.x=-.5;}
 if(m){m.userData.wpn=1;arm.add(m);}};
G.selectWeapon=function(n){if(n!=='pugni'&&!pl.weapons[n])return;pl.weapon=n;G.refreshWeaponMesh();G.msg(NAMES[n],1.2);};
G.cycleWeapon=function(){
 var i=ORDER.indexOf(pl.weapon),k;
 for(k=1;k<=ORDER.length;k++){var n=ORDER[(i+k)%ORDER.length];if(n==='pugni'||pl.weapons[n]){G.selectWeapon(n);return;}}};
function tracer(x0,y0,z0,x1,y1,z1,col){
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x0,y0,z0,x1,y1,z1],3));
 var l=new THREE.Line(g,new THREE.LineBasicMaterial({color:col||0xffe27a}));l.userData.life=0.07;G.scene.add(l);(G.tracers=G.tracers||[]).push(l);}
function beep(f,d,type){try{var A=window.AudioContext||window.webkitAudioContext;if(!A)return;G.ac=G.ac||new A();var o=G.ac.createOscillator(),g=G.ac.createGain();
 o.type=type||'square';o.frequency.value=f;g.gain.value=0.05;o.connect(g);g.connect(G.ac.destination);o.start();g.gain.exponentialRampToValueAtTime(0.0001,G.ac.currentTime+d);o.stop(G.ac.currentTime+d);}catch(e){}}
G.sfx=function(k){if(k==='shot')beep(120,0.12,'sawtooth');else if(k==='boom')beep(70,0.22,'sawtooth');else if(k==='hit')beep(220,0.06,'square');};
function hurtCar(c,dmg){
 if(c.driven||c.dead)return;c.hp-=dmg;
 if(c.police){G.crime(2,'Hai sparato alla polizia!');}
 if(c.hp<=0){c.dead=true;c.chase=false;c.ai=false;c.sp=0;c.parked=false;if(c.kind!=='blindato')c.dieT=G.t+10;if(G.onCarDown)G.onCarDown(c);}}
function ray(ox,oz,ang,range,dmg){
 var dx=Math.sin(ang),dz=Math.cos(ang),i,d,x,z;
 var cand=[];for(i=0;i<G.peds.length;i++){var p=G.peds[i];if(p.down>0)continue;if(Math.hypot(p.x-ox,p.z-oz)<range+2)cand.push({k:'p',o:p,r:.5});}
 for(i=0;i<G.cars.length;i++){var c=G.cars[i];if(c.driven||c.dead||Math.hypot(c.x-ox,c.z-oz)<2.5&&false)continue;if(Math.hypot(c.x-ox,c.z-oz)<range+4)cand.push({k:'c',o:c,r:c.rad+0.2});}
 for(i=0;i<(G.crocs||[]).length;i++){var cr=G.crocs[i];if(cr.dead>0)continue;if(Math.hypot(cr.x-ox,cr.z-oz)<range+3)cand.push({k:'x',o:cr,r:1.1*cr.sc});}
 for(d=1.2;d<range;d+=0.5){x=ox+dx*d;z=oz+dz*d;
  if(G.hitStatic(x,z,0.04))return{d:d,x:x,z:z};
  for(i=0;i<cand.length;i++){var t=cand[i],o=t.o;
   if(t.k==='p'){if(Math.hypot(o.x-x,o.z-z)<t.r)return{d:d,x:x,z:z,ped:o};}
   else if(t.k==='x'){if(Math.hypot(o.x-x,o.z-z)<t.r)return{d:d,x:x,z:z,croc:o};}
   else{var s=Math.sin(o.a),co=Math.cos(o.a);for(var q=-1;q<=1;q+=2)if(Math.hypot(o.x+s*o.off*q-x,o.z+co*o.off*q-z)<t.r)return{d:d,x:x,z:z,car:o};}}}
 return{d:range,x:ox+dx*range,z:oz+dz*range};}
function killPed(p,sil){if(p.foe&&G.foeHit){G.foeHit(p,sil?34:60,!!sil);return;}
 if(sil){p.down=45;p.dead=true;if(G.onPedDown)G.onPedDown(p);return;}
 p.down=45;p.dead=true;G.crime(2,'Hai colpito un passante!');G.scarePeds(p.x,p.z,35);if(G.onPedDown)G.onPedDown(p);}
var shotN=0;
function shoot(w){shotN++;
 var c=CFG[w];if(pl.ammo[w]<=0){G.msg('Senza munizioni! Compra altre cartucce all\'armeria',2);return;}
 pl.ammo[w]--;pl.atkT=c.cd;pl.punchT=0;var sil=!!c.silent;
 var cam=G.cam,ang=cam.yaw,best=null,ba=c.cone,i;
 for(i=0;i<G.peds.length;i++){var p=G.peds[i];if(p.down>0)continue;var dx=p.x-pl.x,dz=p.z-pl.z,dd=Math.hypot(dx,dz);if(dd>c.range||dd<1)continue;var a=Math.abs(G.wrap(Math.atan2(dx,dz)-ang));if(a<ba){ba=a;best=Math.atan2(dx,dz);}}
 for(i=0;i<G.cars.length;i++){var o=G.cars[i];if(o.driven||o.dead||!(o.police&&o.chase||o.kind==='blindato'))continue;var dx2=o.x-pl.x,dz2=o.z-pl.z,d2=Math.hypot(dx2,dz2);if(d2>c.range||d2<2)continue;var a2=Math.abs(G.wrap(Math.atan2(dx2,dz2)-ang));if(a2<ba){ba=a2;best=Math.atan2(dx2,dz2);}}
 for(i=0;i<(G.crocs||[]).length;i++){var kc=G.crocs[i];if(kc.dead>0)continue;var cx3=kc.x-pl.x,cz3=kc.z-pl.z,cd=Math.hypot(cx3,cz3);if(cd>c.range||cd<1)continue;var ca=Math.abs(G.wrap(Math.atan2(cx3,cz3)-ang));if(ca<ba){ba=ca;best=Math.atan2(cx3,cz3);}}
 if(best!==null)ang=best;
 pl.a=ang;if(sil){G.lastSil={x:pl.x,z:pl.z,a:ang,t:G.t};G.sfx('sil');}else{G.lastLoud={x:pl.x,z:pl.z,t:G.t};G.crime(1,'Spari in strada!');G.scarePeds(pl.x,pl.z,45);G.sfx(w==='fucile'?'boom':'shot');}
 var mx=pl.x+Math.sin(ang)*0.7,mz=pl.z+Math.cos(ang)*0.7;
 for(var r=0;r<c.rays;r++){
  var an=ang+(Math.random()-.5)*2*c.spread,h=ray(pl.x,pl.z,an,c.range,c.dmg);
  tracer(mx,1.4,mz,h.x,1.2,h.z,sil?0x9aa4b0:undefined);
  // la polizia ha regole sue (12_polizia.js): agenti feriti rallentano, volanti colpite si guastano
  if(h.ped){if(h.ped.foe)G.foeHit(h.ped,c.dmg,sil);else if(!(G.shotCop&&G.shotCop(h.ped,shotN)))killPed(h.ped,sil);}
  else if(h.croc){G.crocHit(h.croc,c.dmg);G.sfx('hit');}
  else if(h.car){if(!(G.shotPoliceCar&&G.shotPoliceCar(h.car,shotN,h)))hurtCar(h.car,c.dmg);G.sfx('hit');}}}
function melee(){
 pl.punchT=0.3;pl.atkT=0.5;var fx=Math.sin(pl.a),fz=Math.cos(pl.a),hit=false;
 for(var i=0;i<G.peds.length;i++){var p=G.peds[i];if(p.down>0)continue;var dx=p.x-pl.x,dz=p.z-pl.z,d=Math.hypot(dx,dz);
  if(d<2.9&&(dx*fx+dz*fz)/(d||1)>0.15){killPed(p);hit=true;}}
 if(hit)G.sfx('hit');}
G.attack=function(){
 if(G.modal||pl.mode!=='foot'||pl.atkT>0||pl.down>0)return;
 var w=pl.weapon;
 if(w==='pugni')return G.punch();
 if(w==='mazza')return melee();
 shoot(w);};
G.onDownCops=null;
var copT=0;
G.updateWeapons=function(dt){
 if(pl.atkT>0)pl.atkT-=dt;
 if(G.tracers){for(var i=G.tracers.length-1;i>=0;i--){var l=G.tracers[i];l.userData.life-=dt;if(l.userData.life<=0){G.scene.remove(l);l.geometry.dispose();G.tracers.splice(i,1);}}}
 if(pl.mode==='foot'&&(pl.weapon==='pistola'||pl.weapon==='silenziata'||pl.weapon==='fucile'||pl.weapon==='cecchino')&&pl.punchT<=0)pl.model.armR.rotation.x=-1.45;
 // la polizia spara se sei molto ricercato
 if(pl.wanted>=3){for(var k=0;k<G.cars.length;k++){var c=G.cars[k];if(!c.police||!c.chase||c.dead)continue;
  var d=Math.hypot(c.x-pl.x,c.z-pl.z);if(d>38||d<4)continue;if(pl.car&&pl.car.heli&&pl.car.alt>14)continue;c.shootT=(c.shootT||Math.random())-dt;
  if(c.shootT<=0){c.shootT=1.0+Math.random()*0.9;tracer(c.x,1.3,c.z,pl.x,1.2,pl.z,0xff6a5a);if(Math.random()<(pl.wanted>=4?0.4:0.28))G.hurt(5);}}}
};
})();
