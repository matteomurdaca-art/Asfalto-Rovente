// PROTEZIONE: giubbotto antiproiettile e bodyguard (si comprano all'armeria)
(function(){
var pl=G.pl,PRICE_VEST=600,PRICE_VEST_FIX=300,PRICE_GUARD=2000,PRICE_HEAL=150,GUARD_HP=150;
pl.armor=0;
var guard=null,shotId=1000,coverMsgT=0,rescueCool=0,hudEl=null,vestBar=null,guardBar=null,vestRow=null,guardRow=null,thrT=0;

// ---------- danni: bodyguard e giubbotto ----------
// gli urti con i veicoli non sono colpi: né il giubbotto né il bodyguard li fermano
var _cd=G.crashDamage;
G.crashDamage=function(){var v=_cd.apply(this,arguments);if(v>0){G._urto=true;Promise.resolve().then(function(){G._urto=false;});}return v;};
var _hurt=G.hurt;
G.hurt=function(n){
 if(!(n>0))return;
 var urto=G._urto;G._urto=false;
 if(!urto&&guard&&guard.hp>0&&!G.inside&&guard.near&&Math.random()<0.75){ // il bodyguard si mette in mezzo
  guard.hp-=n;guard.hurtT=0.3;if(G.sfx)G.sfx('hit');
  if(G.t-coverMsgT>2.5){coverMsgT=G.t;G.msg('Il bodyguard ha preso il colpo per te!',1.6);}
  if(guard.hp<=0)killGuard();
  return;}
 if(!urto&&pl.armor>0){var ab=Math.min(pl.armor,n*0.7);pl.armor-=ab;n-=ab;if(G.sfx)G.sfx('hit');
  if(pl.armor<=0.01){pl.armor=0;G.msg('Il giubbotto antiproiettile è distrutto!',2);}}
 if(n>0)_hurt.call(this,n);};

// ---------- armeria ----------
var _items=G.armoryItems;
G.armoryItems=function(){
 var a=_items?_items():[],v=Math.round(pl.armor||0),alive=guard&&guard.hp>0;
 a.push({label:'Giubbotto antiproiettile'+(v>0?' (hai '+v+'%)':'')+(v>=100?'':' - assorbe il 70% dei colpi'),price:v>=100?0:v>0?PRICE_VEST_FIX:PRICE_VEST,off:v>=100,act:function(){pl.armor=100;G.msg('Giubbotto indossato',1.5);}});
 a.push({label:alive?'Bodyguard (assunto, salute '+Math.round(guard.hp/GUARD_HP*100)+'%)':'Assumi un bodyguard - ti segue e prende i colpi per te',price:alive?0:PRICE_GUARD,off:alive,act:function(){hire(false);}});
 if(alive&&guard.hp<GUARD_HP-1)a.push({label:'Cure al bodyguard (salute '+Math.round(guard.hp/GUARD_HP*100)+'%)',price:PRICE_HEAL,off:false,act:function(){guard.hp=GUARD_HP;G.msg('Il bodyguard è come nuovo',1.5);}});
 return a;};

// ---------- il bodyguard ----------
function makeModel(){
 var skin=G.rpick([0xd9a37c,0xa87550,0x7a5236,0xf1c8a5]);
 var m=G.makeHero({gender:'m',style:'mala',skin:skin,q:0.85,spec:{top:'jacket',topCol:0x101014,inner:0xf2f2f2,tie:0x101014,legs:'suit',pantsCol:0x0c0c10,shoes:'oxford',hair:'shaved',hairCol:0x1a1410,muscle:true}});
 var sg=new THREE.Mesh(new THREE.BoxGeometry(.2,.04,.035),new THREE.MeshBasicMaterial({color:0x050505}));sg.position.set(0,1.665-.78,.118);m.torso.add(sg);
 var gun=new THREE.Mesh(new THREE.BoxGeometry(.09,.13,.32),new THREE.MeshLambertMaterial({color:0x1b1b1f}));gun.position.set(0,-.62,.12);gun.userData.wpn=1;gun.visible=false;m.armR.add(gun);m.gun=gun;
 return m;}
function hire(silent){
 if(guard&&guard.hp>0)return;
 removeGuard();
 var m=makeModel(),sp=G.freeSpot(pl.x+2,pl.z+1,0.5);
 guard={p:m,x:sp[0],z:sp[1],a:pl.a||0,hp:GUARD_HP,hurtT:0,shootT:0.5,spd:0,near:true,target:null,deadT:0,t:0,hid:false};
 m.g.position.set(guard.x,0,guard.z);G.scene.add(m.g);
 if(!silent)G.msg('Hai assunto un bodyguard: ti seguirà e ti coprirà',3);}
function removeGuard(){if(guard){G.scene.remove(guard.p.g);var i=G.people.indexOf(guard.p);if(i>=0)G.people.splice(i,1);}guard=null;}
function killGuard(){
 if(!guard||guard.dead)return;guard.dead=true;guard.hp=0;guard.deadT=0;guard.p.gun.visible=false;guard.p.g.visible=true;
 G.msg('Il bodyguard è caduto! Puoi assumerne un altro all\'armeria',3.5);}
G.hasBodyguard=function(){return !!(guard&&guard.hp>0);};

function walk(gd,tx,tz,spd,dt){
 var dx=tx-gd.x,dz=tz-gd.z,d=Math.hypot(dx,dz);
 if(d<0.05||spd<=0){gd.spd=0;return d;}
 var st=Math.min(spd*dt,d),nx=gd.x+dx/d*st,nz=gd.z+dz/d*st,moved=false,wm=G.wmode;G.wmode=0;
 if(!G.hitStatic(nx,gd.z,0.35)){gd.x=nx;moved=true;}
 if(!G.hitStatic(gd.x,nz,0.35)){gd.z=nz;moved=true;}
 if(!moved){var ba=Math.atan2(dx,dz),tr=[0.8,-0.8,1.57,-1.57];
  for(var k=0;k<tr.length&&!moved;k++){var aa=ba+tr[k],ax=gd.x+Math.sin(aa)*st,az=gd.z+Math.cos(aa)*st;if(!G.hitStatic(ax,az,0.35)){gd.x=ax;gd.z=az;moved=true;}}}
 G.wmode=wm;gd.spd=moved?spd:0;return d;}

// minacce: agenti a piedi, volanti che sparano, passanti che ti aggrediscono, coccodrilli
function findThreat(){
 var best=null,bd=1e9,i,d,gx=guard.x,gz=guard.z;
 function consider(o,kind,x,z,maxd){d=Math.hypot(x-gx,z-gz);if(d<maxd&&d<bd){bd=d;best={o:o,kind:kind,x:x,z:z,d:d};}}
 if(pl.wanted>0)for(i=0;i<G.cops.length;i++){var c=G.cops[i];if(c.out||c.dead||!(c.down<=0||c.down===undefined))continue;if(c.st==='return')continue;consider(c,'cop',c.x,c.z,24);}
 if(pl.wanted>=3)for(i=0;i<G.cars.length;i++){var q=G.cars[i];if(q.police&&q.chase&&!q.dead&&!q.wreck)consider(q,'pcar',q.x,q.z,32);}
 for(i=0;i<G.peds.length;i++){var p=G.peds[i];if(p.cop||p.foe||!(p.fight>0)||p.down>0||p.target)continue;consider(p,'ped',p.x,p.z,20);}
 for(i=0;i<(G.crocs||[]).length;i++){var k=G.crocs[i];if(k.dead>0||!k.hunt)continue;consider(k,'croc',k.x,k.z,24);}
 for(i=0;i<(G.foes||[]).length;i++){var fo=G.foes[i];if(fo.down>0||fo.st!=='alert')continue;consider(fo,'foe',fo.x,fo.z,28);}
 return best;}
function fire(t,dt){
 var gd=guard,p=gd.p,ox=gd.x,oz=gd.z,tx=t.x,tz=t.z;
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([ox,1.25,oz,tx,t.kind==='pcar'?0.8:1.1,tz],3));
 var l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffd36a}));l.userData.life=0.07;G.scene.add(l);(G.tracers=G.tracers||[]).push(l);
 if(G.sfx)G.sfx('shot');
 if(Math.random()>0.65)return; // mancato
 shotId++;var oc=G.crime;G.crime=function(){}; // difendere te non aumenta le ricerche
 try{
  if(t.kind==='cop'&&G.shotCop)G.shotCop(t.o,shotId);
  else if(t.kind==='pcar'&&G.shotPoliceCar)G.shotPoliceCar(t.o,shotId,{x:tx,z:tz});
  else if(t.kind==='ped'){t.o.hits=(t.o.hits||0)+1;if(t.o.hits>=2){t.o.fight=0;t.o.down=4;}if(G.sfx)G.sfx('hit');}
  else if(t.kind==='croc'&&G.crocHit)G.crocHit(t.o,28);
  else if(t.kind==='foe'&&G.foeHit)G.foeHit(t.o,30,false);
 }catch(e){}
 G.crime=oc;}

function updateGuard(dt){
 var gd=guard;if(!gd)return;var p=gd.p,g=p.g;gd.t+=dt;
 if(gd.dead){gd.deadT+=dt;var q=Math.min(1,gd.deadT*3);g.rotation.x=-Math.PI/2*q;g.position.set(gd.x,0.15*q,gd.z);G.animPerson(p,0,dt,0);
  if(gd.deadT>10)removeGuard();return;}
 if(gd.hurtT>0)gd.hurtT-=dt;
 var inCar=pl.mode==='car'&&pl.car,ref=inCar?pl.car:pl;
 var d=Math.hypot(ref.x-gd.x,ref.z-gd.z);
 // dentro un locale aspetta fuori
 if(G.inside){g.visible=false;gd.near=false;return;}
 // in auto/barca/moto: viaggia con te
 if(inCar){gd.hid=true;g.visible=false;gd.x=pl.car.x;gd.z=pl.car.z;gd.near=true;gd.target=null;gd.p.gun.visible=false;return;}
 if(gd.hid){gd.hid=false;var sp=G.freeSpot(pl.x+1.6,pl.z+0.4,0.4);gd.x=sp[0];gd.z=sp[1];}
 g.visible=true;
 if(d>50){var s2=G.freeSpot(pl.x+Math.cos(gd.t)*2.5,pl.z+Math.sin(gd.t)*2.5,0.4);gd.x=s2[0];gd.z=s2[1];d=Math.hypot(pl.x-gd.x,pl.z-gd.z);}
 gd.near=d<16;
 // minaccia più vicina (ogni tanto)
 thrT-=dt;if(thrT<=0){thrT=0.25;gd.target=findThreat();}
 var tg=gd.target,tx,tz,spd=0,aim=false;
 if(tg){ // si mette tra te e la minaccia, a un paio di metri da te, e spara
  var ax=tg.x-pl.x,az=tg.z-pl.z,al=Math.hypot(ax,az)||1;tx=pl.x+ax/al*2.0;tz=pl.z+az/al*2.0;
  var dd=Math.hypot(tx-gd.x,tz-gd.z);spd=dd>0.6?Math.min(8.5,2+dd*3):0;
  walk(gd,tx,tz,spd,dt);
  var want=Math.atan2(tg.x-gd.x,tg.z-gd.z);gd.a+=G.wrap(want-gd.a)*Math.min(1,dt*12);
  aim=true;gd.shootT-=dt;
  if(gd.shootT<=0&&Math.hypot(tg.x-gd.x,tg.z-gd.z)<(tg.kind==='pcar'?32:26)){gd.shootT=0.6+Math.random()*0.4;fire(tg,dt);}}
 else{ // segue a distanza di 2-3 metri
  var dx=pl.x-gd.x,dz=pl.z-gd.z,dl=Math.hypot(dx,dz);
  if(dl>2.6){var ps=Math.hypot(pl.vx||0,pl.vz||0);spd=Math.min(9,Math.max(3,ps+(dl-2.6)*3));tx=pl.x;tz=pl.z;walk(gd,tx,tz,spd,dt);
   gd.a+=G.wrap(Math.atan2(dx,dz)-gd.a)*Math.min(1,dt*8);}
  else{gd.spd=0;gd.a+=G.wrap(Math.atan2(dx,dz)+0.6-gd.a)*Math.min(1,dt*3);}}
 g.position.set(gd.x,0,gd.z);g.rotation.y=gd.a;g.rotation.x=0;
 G.animPerson(p,gd.spd,dt,0);
 p.gun.visible=aim;
 if(aim){p.armR.rotation.x=-1.45;p.armR.rotation.z=0.05;}
 // lampeggia quando è colpito
 // arresto: il bodyguard stende l'agente e ti libera
 rescueCool-=dt;
 if(G.arrest&&rescueCool<=0&&d<14){
  var cop=G.arrest.cop;G.arrest=null;pl.down=0;if(pl.model){pl.model.armL.rotation.z=0;pl.model.armR.rotation.z=0;}
  if(cop){cop.down=5;cop.grabT=3;cop.wind=0;}
  gd.hp-=20;gd.hurtT=0.3;rescueCool=4;
  var sp3=G.freeSpot(pl.x+(cop?(cop.x-pl.x):1)*0.5,pl.z+(cop?(cop.z-pl.z):0)*0.5,0.4);gd.x=sp3[0];gd.z=sp3[1];
  G.msg('Il bodyguard stende l\'agente e ti libera!',2.5);if(G.sfx)G.sfx('hit');
  if(gd.hp<=0)killGuard();}}

// ---------- barre sul display ----------
function initHud(){
 hudEl=document.createElement('div');
 hudEl.style.cssText='position:fixed;right:8px;top:98px;width:150px;pointer-events:none;font:bold 10px Arial,sans-serif;color:#fff;text-shadow:0 1px 2px #000;z-index:5';
 function row(txt,col){var r=document.createElement('div');r.style.cssText='display:none;margin-top:3px;text-align:right';r.textContent=txt;var b=document.createElement('div');b.style.cssText='height:6px;background:rgba(0,0,0,.5);border:1px solid #fff;margin-top:1px';var i=document.createElement('div');i.style.cssText='height:100%;width:100%;background:'+col;b.appendChild(i);r.appendChild(b);hudEl.appendChild(r);return {r:r,i:i};}
 var v=row('GIUBBOTTO','#4aa3ff'),g=row('BODYGUARD','#f2a33a');vestRow=v.r;vestBar=v.i;guardRow=g.r;guardBar=g.i;
 document.body.appendChild(hudEl);}
function updateHud(){
 if(!hudEl)initHud();
 var show=G.running&&!G.inside;
 hudEl.style.display=show?'block':'none';
 var a=Math.max(0,Math.round(pl.armor||0));vestRow.style.display=a>0?'block':'none';vestBar.style.width=a+'%';
 var ok=guard&&guard.hp>0;guardRow.style.display=ok?'block':'none';if(ok)guardBar.style.width=Math.max(0,guard.hp/GUARD_HP*100)+'%';}

// ---------- aggancio al ciclo di gioco, salvataggio, morte ----------
var _um=G.updateMission;
G.updateMission=function(dt){var r=_um.apply(this,arguments);try{if(!G.paused&&G.running)updateGuard(dt);updateHud();}catch(e){}return r;};
var _es=G.extraSave;G.extraSave=function(o){if(_es)_es(o);o.armor=Math.round(pl.armor||0);o.guard=guard&&guard.hp>0?Math.round(guard.hp):0;};
var _el=G.extraLoad;G.extraLoad=function(s){if(_el)_el(s);pl.armor=s.armor>0?Math.min(100,s.armor):0;removeGuard();if(s.guard>0){hire(true);guard.hp=Math.min(GUARD_HP,s.guard);}};
var _rp=G.resetProgress;G.resetProgress=function(){if(_rp)_rp.apply(this,arguments);pl.armor=0;removeGuard();};
var _die=G.die;G.die=function(){pl.armor=0;if(guard&&guard.hp>0){guard.hid=true;}return _die.apply(this,arguments);};
})();
