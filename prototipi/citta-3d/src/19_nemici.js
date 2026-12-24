// NEMICI A PIEDI: guardie e uomini di famiglie rivali.
// Hanno vista (cono davanti a sé), sospetto (? poi !), allarme che si propaga al gruppo, inseguimento e spari.
// Si colpiscono come i passanti (G.peds, flag foe) ma hanno salute: G.foeHit(f,danno,silenzioso).
// Usati dai capitoli 10+ della storia (vedi 20_cap10_11.js).
(function(){
var pl=G.pl,S=G.story;
G.foes=[];
var LOOK={
 guard:{topCol:0x15151a,tie:0x7a0f14,pantsCol:0x0c0c10},
 valet:{topCol:0x6a1a22,tie:0x111111,pantsCol:0x111114,inner:0xf2f2f2,muscle:false},
 thug:{topCol:0x3a1646,tie:0xd9a838,pantsCol:0x111114},
 boss:{topCol:0x1d2a3a,tie:0xd9a838,pantsCol:0x14181f,hairCol:0x777777},
 vip:{topCol:0xcfc3a8,tie:0x6a1a22,pantsCol:0x3a3328,muscle:false,hairCol:0x8a8a8a,inner:0xf2f2f2},
 accountant:{topCol:0x4a5a6a,tie:0xdddddd,pantsCol:0x2a3038,muscle:false,hairCol:0x3a2a20}};
var SKINS=[0xd9a37c,0xa87550,0x7a5236,0xf1c8a5];
function model(look){
 var sp={top:'jacket',topCol:look.topCol,inner:look.inner||0xf2f2f2,tie:look.tie,legs:'suit',pantsCol:look.pantsCol,shoes:'oxford',hair:look.hair||'shaved',hairCol:look.hairCol||0x1a1410,muscle:look.muscle!==false};
 var m=G.makeHero({gender:'m',style:'mala',skin:G.rpick(SKINS),q:0.8,spec:sp});
 var gun=new THREE.Mesh(new THREE.BoxGeometry(.09,.13,.32),new THREE.MeshLambertMaterial({color:0x1b1b1f}));
 gun.position.set(0,-.62,.12);gun.visible=false;m.armR.add(gun);m.gun=gun;return m;}
// icone sopra la testa: ? (sospetta) e ! (allarme)
var icoMat={};
function icoM(ch,col){var k=ch+col;if(icoMat[k])return icoMat[k];var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d');
 x.fillStyle=col;x.beginPath();x.arc(32,32,28,0,7);x.fill();x.lineWidth=4;x.strokeStyle='#1a0606';x.stroke();
 x.fillStyle='#fff';x.font='bold 46px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,32,35);
 return icoMat[k]=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true});}
function setIco(f,kind){
 if(f.icoK===kind)return;f.icoK=kind;
 if(!f.ico){f.ico=new THREE.Sprite(icoM('?','#e0a020'));f.ico.scale.set(.5,.5,1);f.ico.position.y=2.35;f.ico.renderOrder=9;f.p.g.add(f.ico);}
 if(!kind){f.ico.visible=false;return;}
 f.ico.material=kind==='alert'?icoM('!','#c62020'):icoM('?','#e0a020');f.ico.visible=true;}

G.spawnFoe=function(o){
 var look=LOOK[o.look||o.role||'guard']||LOOK.guard,m=model(look),sp=G.freeSpot(o.x,o.z,0.4);
 var f={foe:true,static:true,p:m,x:sp[0],z:sp[1],a:o.a||0,down:0,scare:0,vis:true,sp:0,len:1,dx:0,dz:1,t:0,hits:0,
  role:o.role||'guard',group:o.group||'g',name:o.name,vip:!!o.vip,hp:o.hp||70,maxhp:o.hp||70,patrol:o.patrol||null,pi:0,wait:0,
  st:o.aggro?'alert':'idle',sus:0,shootT:1+Math.random(),spd:0,aggro:!!o.aggro,range:o.range||17,hurtT:0,armed:o.armed!==false,
  callsCops:o.callsCops!==false,sweep:o.sweep!==false,ph:Math.random()*6,home:{x:sp[0],z:sp[1],a:o.a||0},deadT:0,tag:o.tag||null,flee:!!o.flee,speed:o.speed||4.6,fire:o.fire||1.0,acc:o.acc||0.35,dmg:o.dmg||5};
 m.g.position.set(f.x,0,f.z);m.g.rotation.y=f.a;G.scene.add(m.g);G.peds.push(f);G.foes.push(f);return f;};
G.removeFoe=function(f){var i=G.peds.indexOf(f);if(i>=0)G.peds.splice(i,1);i=G.foes.indexOf(f);if(i>=0)G.foes.splice(i,1);G.scene.remove(f.p.g);};
G.clearFoes=function(tag){for(var i=G.foes.length-1;i>=0;i--){var f=G.foes[i];if(!tag||f.tag===tag)G.removeFoe(f);}G.foeCop=false;};
G.foesAlert=function(tag){return G.foes.some(function(f){return f.down<=0&&f.st==='alert'&&(!tag||f.tag===tag);});};
G.foesAlive=function(tag){return G.foes.filter(function(f){return f.down<=0&&(!tag||f.tag===tag);}).length;};

function los(x0,z0,x1,z1){var d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/1.2);for(var k=1;k<n;k++){var t=k/n;if(G.hitStatic(x0+(x1-x0)*t,z0+(z1-z0)*t,0.05))return false;}return true;}
function walk(f,tx,tz,spd,dt){
 var dx=tx-f.x,dz=tz-f.z,d=Math.hypot(dx,dz);
 if(d<0.05||spd<=0){f.spd=0;return d;}
 var st=Math.min(spd*dt,d),nx=f.x+dx/d*st,nz=f.z+dz/d*st,moved=false,wm=G.wmode;G.wmode=0;
 if(!G.hitStatic(nx,f.z,0.35)){f.x=nx;moved=true;}
 if(!G.hitStatic(f.x,nz,0.35)){f.z=nz;moved=true;}
 if(!moved){var ba=Math.atan2(dx,dz),tr=[0.8,-0.8,1.57,-1.57];
  for(var k=0;k<tr.length&&!moved;k++){var aa=ba+tr[k],ax=f.x+Math.sin(aa)*st,az=f.z+Math.cos(aa)*st;if(!G.hitStatic(ax,az,0.35)){f.x=ax;f.z=az;moved=true;}}}
 G.wmode=wm;f.spd=moved?spd:0;return d;}

function alarm(f,why){
 if(f.st==='alert'||f.down>0)return;
 var first=!G.foesAlert(f.group);
 for(var i=0;i<G.foes.length;i++){var o=G.foes[i];if(o.down>0||o.st==='alert')continue;
  if(o===f||o.group===f.group||Math.hypot(o.x-f.x,o.z-f.z)<28){o.st='alert';o.sus=1;o.lostT=0;o.shootT=0.7+Math.random()*0.6;}}
 if(first){
  G.msg(why||'Ti hanno visto! Allarme!',3);
  if(f.callsCops&&!G.foeCop){G.foeCop=true;G.crime(2,'Hanno chiamato la polizia!');}
  if(G.onFoeAlarm)G.onFoeAlarm(f);}}
G.foeAlarm=alarm;

G.foeHit=function(f,dmg,silent){
 if(f.down>0)return;
 f.hp-=dmg;f.hurtT=0.25;if(G.sfx)G.sfx('hit');
 if(f.hp<=0){die(f);return;}
 alarm(f,silent?'Una guardia è stata colpita: allarme!':'Ti hanno visto! Allarme!');};
function die(f){
 f.down=99999;f.dead=true;f.st='dead';f.deadT=0;setIco(f,null);f.p.gun.visible=false;
 f.p.g.visible=true;
 if(G.onFoeDown)G.onFoeDown(f);}

function shootAt(f,d){
 var ox=f.x+Math.sin(f.a)*0.6,oz=f.z+Math.cos(f.a)*0.6;
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([ox,1.3,oz,pl.x,1.1,pl.z],3));
 var l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xff6a5a}));l.userData.life=0.07;G.scene.add(l);(G.tracers=G.tracers||[]).push(l);
 if(d<45&&G.sfx)G.sfx('shot');
 if(Math.random()<(d<9?f.acc+0.15:d>22?f.acc-0.12:f.acc))G.hurt(f.dmg+Math.floor(Math.random()*3));}

var accT=0;
function seesPlayer(f,d,cone){
 if(d>f.range&&f.st!=='alert')return false;
 if(d>45)return false;
 var ang=Math.abs(G.wrap(Math.atan2(pl.x-f.x,pl.z-f.z)-f.a));
 if(ang>cone)return false;
 return los(f.x,f.z,pl.x,pl.z);}
function exposed(){
 if(pl.wanted>0)return true;
 if(pl.mode==='car'&&pl.car&&Math.abs(pl.car.sp)>9)return true;
 return pl.mode==='foot'&&pl.weapon!=='pugni';}

function updateFoe(f,dt){
 var g=f.p.g,d=Math.hypot(pl.x-f.x,pl.z-f.z);
 if(f.down>0){ // a terra: sparisce dopo un po' se lontano
  f.deadT+=dt;if(f.deadT>60&&d>60&&!f.keep)G.removeFoe(f);return;}
 if(d>150){g.visible=false;return;}
 f.t+=dt;if(f.hurtT>0)f.hurtT-=dt;
 var spd=0,aim=false;
 if(G.inside){f.sus=Math.max(0,f.sus-dt);}
 if(f.st==='alert'){
  setIco(f,'alert');
  var vis=!G.inside&&los(f.x,f.z,pl.x,pl.z);
  if(!vis)f.lostT=(f.lostT||0)+dt;else f.lostT=0;
  if(d>70&&f.lostT>8){f.st='idle';f.sus=0;setIco(f,null);}
  if(f.flee){var ax=f.x-pl.x,az=f.z-pl.z,al=Math.hypot(ax,az)||1;walk(f,f.x+ax/al*20,f.z+az/al*20,f.speed,dt);spd=f.spd;f.a+=G.wrap(Math.atan2(ax,az)-f.a)*Math.min(1,dt*8);}
  else if(f.armed&&!G.inside){
   var want=Math.atan2(pl.x-f.x,pl.z-f.z);f.a+=G.wrap(want-f.a)*Math.min(1,dt*10);
   if(vis&&d<28){aim=true;if(d>12)spd=f.speed;else spd=0;walk(f,pl.x,pl.z,spd,dt);
    f.shootT-=dt;if(f.shootT<=0){f.shootT=f.fire*(0.8+Math.random()*0.5);shootAt(f,d);}}
   else if(d>3){spd=f.speed;walk(f,pl.x,pl.z,spd,dt);f.a+=G.wrap(Math.atan2(pl.x-f.x,pl.z-f.z)-f.a)*Math.min(1,dt*6);}}
 }else{
  // idle / pattuglia
  var pat=f.patrol;
  if(pat&&pat.length){
   if(f.wait>0){f.wait-=dt;if(f.sweep)f.a=f.home.a+Math.sin(f.t*0.5+f.ph)*0.35;}
   else{var q=pat[f.pi%pat.length],dd=walk(f,q[0],q[1],1.6,dt);spd=f.spd;
    if(dd>0.1)f.a+=G.wrap(Math.atan2(q[0]-f.x,q[1]-f.z)-f.a)*Math.min(1,dt*4);
    if(dd<0.6){f.pi++;f.wait=1.5+Math.random()*2.5;f.home.a=f.a;}}}
  else if(f.sweep)f.a=f.home.a+Math.sin(f.t*0.45+f.ph)*0.65;
  // vista e udito
  var seen=!G.inside&&seesPlayer(f,d,1.05),sus=f.sus;
  if(seen&&(exposed()||d<4.5)){f.sus+=dt*(d<7?1.7:d<12?1.0:0.6);}
  else f.sus=Math.max(0,f.sus-dt*0.45);
  var ls=G.lastSil;
  if(ls&&G.t-ls.t<0.35&&!G.inside){var da=Math.hypot(ls.x-f.x,ls.z-f.z);
   if(da<24&&Math.abs(G.wrap(Math.atan2(ls.x-f.x,ls.z-f.z)-f.a))<1.2&&los(f.x,f.z,ls.x,ls.z))f.sus=1;}
  var ll=G.lastLoud;if(ll&&G.t-ll.t<0.4&&Math.hypot(ll.x-f.x,ll.z-f.z)<55&&!G.inside)f.sus=1;
  if(f.sus<1){ // corpi trovati
   for(var i=0;i<G.foes.length;i++){var o=G.foes[i];if(!(o.down>0)||o.hidden)continue;
    var dd2=Math.hypot(o.x-f.x,o.z-f.z);if(dd2<13&&Math.abs(G.wrap(Math.atan2(o.x-f.x,o.z-f.z)-f.a))<1.05&&los(f.x,f.z,o.x,o.z)){f.sus=1;f.body=true;break;}}}
  if(f.sus>=1){alarm(f,f.body?'Hanno trovato un corpo! Allarme!':'Ti hanno visto! Allarme!');f.body=false;}
  else setIco(f,f.sus>0.12?'sus':null);
  if(f.sus>0.12&&f.sus<1){f.a+=G.wrap(Math.atan2(pl.x-f.x,pl.z-f.z)-f.a)*Math.min(1,dt*1.5);}
 }
 g.visible=true;g.position.set(f.x,0,f.z);g.rotation.y=f.a;g.rotation.x=0;
 G.animPerson(f.p,spd,dt,0);
 f.p.gun.visible=aim||f.st==='alert';
 if(f.p.gun.visible){f.p.armR.rotation.x=-1.45;f.p.armR.rotation.z=0.05;}
}

var _um=G.updateMission;
G.updateMission=function(dt){var r=_um.apply(this,arguments);
 if(G.running&&!G.paused&&G.foes.length){for(var i=G.foes.length-1;i>=0;i--){var f=G.foes[i];if(f)updateFoe(f,dt);}}
 return r;};
// morte del giocatore o ricominciare: via tutti
var _rp=G.resetProgress;G.resetProgress=function(){if(_rp)_rp.apply(this,arguments);G.clearFoes();};

// armeria: pistola silenziata e munizioni
var _items=G.armoryItems;
G.armoryItems=function(){
 var a=_items?_items():[],W=pl.weapons;
 a.splice(3,0,{label:'Pistola silenziata'+(W.silenziata?' (tua)':'')+' - non fa rumore',price:W.silenziata?0:900,off:W.silenziata,act:function(){W.silenziata=true;pl.ammo.silenziata=(pl.ammo.silenziata||0)+14;G.selectWeapon('silenziata');}});
 a.splice(5,0,{label:'Munizioni silenziata +14 (hai '+(pl.ammo.silenziata||0)+')',price:140,off:!W.silenziata,act:function(){pl.ammo.silenziata=(pl.ammo.silenziata||0)+14;}});
 return a;};
})();
