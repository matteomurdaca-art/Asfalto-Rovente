// Polizia più realistica e vite del giocatore.
// - A piedi: l'auto della polizia si ferma vicino a te, un agente scende e ti insegue di corsa.
//   Camminando ti prende, correndo puoi seminarlo. Se ti prende sei arrestato e perdi una vita.
// - In auto: la polizia cerca di speronarti da dietro o di mettersi di traverso davanti a te.
//   Se resti bloccato, l'agente scende, ti tira fuori dall'auto e ti arresta.
//   Su moto, bici, monopattino e skateboard uno speronamento ti butta a terra.
// - Vite: 3. Finite le vite il livello ricomincia da capo (con di nuovo 3 vite).
(function(){
var $=function(i){return document.getElementById(i);};
var pl=G.pl,MAXL=3,MAXCOPS=3;
pl.lives=MAXL;
G.cops=[];G.arrest=null;
var pinT=0;
// ---------- variabilità: ogni volante e ogni agente è diverso ----------
// abilità della volante: 0.72 (lenta e prudente) .. 1.15 (veloce e aggressiva)
function skill(c){if(c.skill===undefined){var r=Math.random();c.skill=r<.35?G.rrand(.72,.86):r<.8?G.rrand(.86,1.02):G.rrand(1.02,1.15);
 c.aggr=Math.random()<.35+c.skill*.3;c.react=G.rrand(0.2,1.6);c.pinNeed=G.rrand(.8,2.2);}return c.skill;}
// ---------- cosa sa la polizia di te: dove ti ha visto l'ultima volta ----------
var K={x:pl.x,z:pl.z,t:-99,veh:null},seeT=0;
G.policeKnow=K;
function los(x0,z0,x1,z1){var d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/3);
 for(var i=1;i<n;i++){var t=i/n;if(G.hitStatic(x0+(x1-x0)*t,z0+(z1-z0)*t,0.05))return false;}return true;}
function sees(x,z,range){var d=Math.hypot(pl.x-x,pl.z-z);return d<10||(d<range&&los(x,z,pl.x,pl.z));}
function spotted(){K.x=pl.x;K.z=pl.z;K.t=G.t;K.veh=pl.mode==='car'?pl.car:null;}
function seenRecently(s){return G.t-K.t<(s||1.5);}
// i testimoni chiamano la polizia: sa dove sei in quel momento
var baseCrime=G.crime;G.crime=function(){baseCrime.apply(this,arguments);spotted();};
function updateSight(dt){
 seeT-=dt;if(seeT>0)return;seeT=0.3;if(!pl.wanted)return;
 for(var i=0;i<G.cars.length;i++){var c=G.cars[i];if(c.police&&c.chase&&!c.dead&&sees(c.x,c.z,60)){spotted();return;}}
 for(i=0;i<G.cops.length;i++){var k=G.cops[i];if(!(k.down>0)&&sees(k.x,k.z,40)){spotted();return;}}}
// cambiare mezzo lontano dagli occhi della polizia fa perdere le tracce
var baseToggle=G.toggleCar;
G.toggleCar=function(){var before=pl.car,wasMoving=null,c2=null;
 if(pl.mode!=='car'){c2=G.nearestCar();wasMoving=c2&&c2.ai&&c2.sp>1;}
 var r=baseToggle.apply(this,arguments);
 if(pl.mode==='car'&&pl.car&&pl.car!==before&&pl.car!==K.veh&&pl.wanted>0&&!G.arrest&&!seenRecently(2.5)){
  pl.wanted=wasMoving?1:0;K.veh=pl.car;
  G.msg(wasMoving?'Hai cambiato mezzo di nascosto: la polizia ti ha perso, ma il proprietario ha chiamato!':'Hai cambiato mezzo senza essere visto: la polizia ha perso le tue tracce',3.5);}
 return r;};
// velocità dei mezzi guidati dal giocatore: ogni modello ha la sua
var MOD={berlina:{acc:14,top:24,steer:1.9},station:{acc:13,top:22.5,steer:1.8},suv:{acc:12,top:21,steer:1.7},cabrio:{acc:17,top:29,steer:2.1},sportiva:{acc:22,top:37,steer:2.3},limousine:{acc:9.5,top:20,steer:1.45}};
var KIND={taxi:{acc:14,top:23.5,steer:1.9},police:{acc:16,top:27,steer:2},van:{acc:10,top:18,steer:1.6},blindato:{acc:7,top:15,steer:1.3},sedan:null};
G.vehStats=function(c,VP){var base=VP[c.kind]||VP.car,m=KIND[c.kind]||(c.g&&c.g.userData&&MOD[c.g.userData.model]);
 if(!m)return base;return{acc:m.acc,top:m.top,steer:m.steer,hurt:base.hurt,thr:base.thr};};
// ---------- agenti a piedi ----------
var COP_LOOK={skin:0xd9a37c,shirt:0x1d2b45,pants:0x141a28,hair:0x161412,coat:0x16213a,hat:'cap',hatCol:0x0e1526,shoes:0x0a0a0a};
var SKINS=[0xf1c8a5,0xd9a37c,0xa87550,0x7a5236];
function doorOf(c,side){var k=side||1;return [c.x+Math.cos(c.a)*1.8*k,c.z-Math.sin(c.a)*1.8*k];}
function deploy(c,st){
 if(c.cop||G.cops.length>=MAXCOPS)return null;
 var dp=doorOf(c),fs=G.freeSpot(dp[0],dp[1],0.4);
 var look={};for(var k in COP_LOOK)look[k]=COP_LOOK[k];look.skin=G.rpick(SKINS);
 var m=G.makePerson(look);
 // distintivo dorato sul petto
 var badge=new THREE.Mesh(new THREE.BoxGeometry(.07,.08,.02),new THREE.MeshBasicMaterial({color:0xe8c35a}));badge.position.set(-.1,1.22,.17);m.g.add(badge);
 var cop={run:G.rrand(5.6,7.6),wind:G.rrand(5,10),grabT:0,lost:0,p:m,static:true,cop:true,x:fs[0],z:fs[1],a:c.a,down:0,scare:0,vis:true,sp:0,len:1,dx:0,dz:1,t:0,car:c,st:st,life:0,retT:0,spd:0};
 m.g.position.set(cop.x,0,cop.z);G.scene.add(m.g);G.peds.push(cop);G.cops.push(cop);
 c.crewOut=true;c.cop=cop;
 return cop;}
function removeCop(cop){
 var i=G.peds.indexOf(cop);if(i>=0)G.peds.splice(i,1);
 i=G.cops.indexOf(cop);if(i>=0)G.cops.splice(i,1);
 G.scene.remove(cop.p.g);
 if(cop.car&&cop.car.cop===cop){cop.car.cop=null;cop.car.crewOut=false;}}
function clearCops(){while(G.cops.length)removeCop(G.cops[0]);
 for(var i=0;i<G.cars.length;i++){G.cars[i].crewOut=false;G.cars[i].cop=null;}}
G.clearCops=clearCops;
function carAlive(c){return c&&!c.dead&&!c.wreck&&G.cars.indexOf(c)>=0;}
// muove l'agente verso (tx,tz) scivolando lungo muri e marciapiedi
function walk(cop,tx,tz,spd,dt){
 var dx=tx-cop.x,dz=tz-cop.z,d=Math.hypot(dx,dz);
 if(d<0.05||spd<=0){cop.spd=0;return d;}
 var st=Math.min(spd*dt,d),nx=cop.x+dx/d*st,nz=cop.z+dz/d*st,moved=false;
 if(!G.hitStatic(nx,cop.z,0.35)){cop.x=nx;moved=true;}
 if(!G.hitStatic(cop.x,nz,0.35)){cop.z=nz;moved=true;}
 if(!moved){ // ostacolo (palo, panchina, albero): prova ad aggirarlo di lato
  var ba=Math.atan2(dx,dz),tries=[0.8,-0.8,1.57,-1.57,2.3,-2.3];if(cop.side<0)tries=tries.map(function(v){return -v;});
  for(var k=0;k<tries.length&&!moved;k++){var aa=ba+tries[k],ax=cop.x+Math.sin(aa)*st,az=cop.z+Math.cos(aa)*st;
   if(!G.hitStatic(ax,az,0.35)){cop.x=ax;cop.z=az;moved=true;cop.side=tries[k]>0?1:-1;}}}
 cop.spd=moved?spd:0;
 cop.a+=G.wrap(Math.atan2(dx,dz)-cop.a)*Math.min(1,dt*10);
 return d;}
function startArrest(cop,txt){
 G.arrest={t:2.0,cop:cop};pl.down=99;pl.vx=pl.vz=0;
 G.msg(txt||'Preso! Sei in arresto.',2.2);
 if(G.sfx)G.sfx('hit');}
function updateCops(dt){
 var foot=pl.mode!=='car',pc=pl.car;
 for(var i=G.cops.length-1;i>=0;i--){var cop=G.cops[i],g=cop.p.g;cop.life+=dt;
  var dpl=Math.hypot(pl.x-cop.x,pl.z-cop.z);
  if(cop.dead){cop.deadT=(cop.deadT||0)+dt;if(cop.deadT>10||dpl>120)removeCop(cop);continue;}
  if(cop.down>0)continue; // a terra: lo anima updatePeds
  if(cop.out){cop.outT+=dt;var m=cop.p;g.position.set(cop.x,-0.32,cop.z);g.rotation.y=cop.a;g.visible=dpl<130;
   m.legL.rotation.x=-1.5;m.legR.rotation.x=0.2;m.armL.rotation.x=-0.6;m.armR.rotation.x=-0.9;
   if(cop.outT>40||dpl>140)removeCop(cop);continue;}
  if(cop.wasDown){cop.wasDown=false;}
  // decide cosa fare
  var st=cop.st;
  if(G.arrest){st=G.arrest.cop===cop?'cuff':'hold';}
  else if(pl.wanted===0)st='return';
  else if(st==='chase'&&!foot)st=(dpl<10&&Math.abs(pc.sp)<3)?'pull':'return';
  else if(st==='pull'&&foot)st='chase';
  else if(st==='pull'&&Math.abs(pc.sp)>5&&dpl>3.5){st='return';G.msg('Sei ripartito: l\'agente torna alla volante',2);}
  else if(st==='return'&&dpl<25&&pl.wanted>0&&carAlive(cop.car)&&cop.car.chase&&sees(cop.x,cop.z,40)){cop.lost=0;st=foot?'chase':(dpl<9&&Math.abs(pc.sp)<2.5?'pull':'return');}
  else if(st==='hold')st=foot?'chase':'return';
  if(st!==cop.st){cop.st=st;cop.retT=0;}
  var tx=cop.x,tz=cop.z,spd=0,d;
  if(st==='chase'){
   // corre al massimo finché ha fiato, poi rallenta; se ti perde di vista va dove ti ha visto e poi rinuncia
   var vis=sees(cop.x,cop.z,40);cop.lost=vis?0:cop.lost+dt;
   if(vis){tx=pl.x;tz=pl.z;}else{tx=K.x;tz=K.z;}
   cop.wind-=dt;spd=cop.wind>0?cop.run:Math.max(4.2,cop.run-2.4);if(dpl<3)spd=Math.min(spd,6.2);
   if(cop.grabT>0){cop.grabT-=dt;spd=cop.grabT>0.5?0:spd*0.6;} // dopo una presa a vuoto barcolla
   if(cop.lost>4){cop.st='return';G.msg('L\'agente ti ha perso di vista',2);}}
  else if(st==='pull'){var dp=doorOf(pc);tx=dp[0];tz=dp[1];spd=6.5;}
  else if(st==='cuff'){tx=pl.x+Math.cos(pl.a)*0.8;tz=pl.z-Math.sin(pl.a)*0.8;spd=3;}
  else if(st==='return'){cop.retT+=dt;
   if(carAlive(cop.car)&&Math.hypot(cop.car.x-cop.x,cop.car.z-cop.z)<45){var dc=doorOf(cop.car);tx=dc[0];tz=dc[1];spd=6.5;}
   else{tx=cop.x+Math.sin(cop.a)*5;tz=cop.z+Math.cos(cop.a)*5;spd=3;if(cop.retT>6||dpl>60){removeCop(cop);continue;}}}
  d=walk(cop,tx,tz,spd,dt);
  if(st==='cuff'||st==='hold')cop.a+=G.wrap(Math.atan2(pl.x-cop.x,pl.z-cop.z)-cop.a)*Math.min(1,dt*8);
  // il giocatore che fugge in auto può investirlo
  g.position.set(cop.x,0,cop.z);g.rotation.y=cop.a;g.visible=dpl<130;
  if(g.visible)G.animPerson(cop.p,cop.spd,dt,0);
  if(st==='return'&&carAlive(cop.car)&&d<1.6){removeCop(cop);continue;}
  if(st==='chase'&&foot&&!G.arrest&&dpl<1.0&&!(cop.grabT>0)){
   // tenta di afferrarti: se stai correndo e cambi direzione è facile che vada a vuoto
   var ps=Math.hypot(pl.vx,pl.vz),turnAway=Math.abs(G.wrap(Math.atan2(pl.vx,pl.vz)-cop.a));
   var ch=ps<2?0.95:ps<6?0.75:(turnAway>0.9?0.25:0.45);
   if(Math.random()<ch){startArrest(cop,'Preso! L\'agente ti ammanetta.');continue;}
   cop.grabT=1.1;G.msg('L\'agente ha provato ad afferrarti ma ti è sfuggito!',1.8);}
  if(st==='pull'&&!foot&&!G.arrest&&d<1.3){
   var two=pc.two;G.toggleCar();pl.x+=0;startArrest(cop,two?'L\'agente ti tira giù dal mezzo: sei in arresto!':'L\'agente ti tira fuori dall\'auto: sei in arresto!');}
 }}
// ---------- spari contro la polizia ----------
// agente colpito: rallenta e barcolla; al 3° colpo smette di inseguirti e resta a terra in ginocchio
G.shotCop=function(p,shot){
 if(!p.cop)return false;if(p.out)return true;
 if(p.lastShot===shot)return true;p.lastShot=shot; // un colpo di fucile conta una volta sola
 p.hits=(p.hits||0)+1;G.crime(2,'');if(G.sfx)G.sfx('hit');
 if(p.hits>=3){p.out=true;p.st='out';p.outT=0;
  if(p.car&&p.car.cop===p){var c=p.car;c.cop=null;c.crewOut=false;c.chase=false;c.ai=false;c.parked=true;c.sp=0;} // volante abbandonata
  G.msg('Agente ferito: si ferma e smette di inseguirti',2.5);}
 else{p.run*=0.72;p.wind=Math.min(p.wind,2);p.grabT=0.9;G.msg('Agente colpito ('+p.hits+'/3): rallenta',1.8);}
 return true;};
// volante colpita: si ammacca, dal 4° colpo fuma e va piano, al 5° si guasta e resta ferma
G.shotPoliceCar=function(c,shot,h){
 if(!c.police)return false;if(c.wreck)return true;
 if(c.lastShot===shot)return true;c.lastShot=shot;
 c.shotHits=(c.shotHits||0)+1;G.crime(2,'Hai sparato alla polizia!');
 var lv=[0,1,1,2,3,4][Math.min(5,c.shotHits)];
 try{if(G.dentCar&&h){var dx=h.x-c.x,dz=h.z-c.z,l=Math.hypot(dx,dz)||1;G.dentCar(c,dx/l,dz/l,(G.DAMAGE&&G.DAMAGE.TH||4)*1.1);}}catch(e){}
 c.dmg=Math.max(c.dmg||0,lv);
 if(c.shotHits>=5){c.wreck=true;c.wreckT=G.t;c.chase=false;c.ai=false;c.sp*=0.3;
  // l'agente a bordo scende e resta lì vicino, senza più inseguirti
  G.msg('Volante colpita 5 volte: motore guasto, esce fumo!',2.5);}
 else G.msg('Volante colpita ('+c.shotHits+'/5)',1.4);
 return true;};
// ---------- auto della polizia all'inseguimento ----------
G.policeChase=function(c,dt){
 var foot=pl.mode!=='car',pc=pl.car,nx,nz;
 if(c.bump>0)c.bump-=dt;
 if(c.crewOut){ // ferma con lo sportello aperto mentre l'agente è fuori
  if(!c.cop||G.cops.indexOf(c.cop)<0){c.crewOut=false;c.cop=null;}
  c.sp*=Math.max(0,1-5*dt);nx=c.x+Math.sin(c.a)*c.sp*dt;nz=c.z+Math.cos(c.a)*c.sp*dt;if(!G.carHit(c,nx,nz,c.a)){c.x=nx;c.z=nz;}return;}
 var sk=skill(c)*((c.dmg||0)>=3?0.6:(c.dmg||0)>=1?0.9:1),know=seenRecently(1.5);
 if(c.reactT===undefined)c.reactT=c.react;
 // se non ti vede va dove sei stato visto l'ultima volta e poi gira lì intorno a cercarti
 if(!know){var kx=K.x,kz=K.z;
  if(Math.hypot(kx-c.x,kz-c.z)<14){if(!c.srch||G.t>c.srchT){c.srch=[kx+G.rrand(-40,40),kz+G.rrand(-40,40)];c.srchT=G.t+5;}kx=c.srch[0];kz=c.srch[1];}
  var dk=Math.hypot(kx-c.x,kz-c.z),wa=G.wrap(Math.atan2(kx-c.x,kz-c.z)-c.a);c.a+=G.clamp(wa,-2.4*dt,2.4*dt);
  c.sp+=G.clamp(Math.min(11*sk,dk*0.8)*(1-Math.min(.5,Math.abs(wa)*.6))-c.sp,-14*dt,7*dt);
  c.x+=Math.sin(c.a)*c.sp*dt;c.z+=Math.cos(c.a)*c.sp*dt;if(G.carSlide(c,dt)&&Math.abs(c.sp)<2)c.stuck+=dt;else c.stuck=Math.max(0,c.stuck-dt);
  if(c.stuck>2.5){c.stuck=0;G.spawnPolice(true,true);G.removeCar(c);}return;}
 var dx=pl.x-c.x,dz=pl.z-c.z,d=Math.hypot(dx,dz),tx=pl.x,tz=pl.z,vmax=17,block=false,want;
 if(foot||!pc){
  // si avvicina e si ferma qualche metro prima, poi fa scendere l'agente
  vmax=d<16?Math.max(0,(d-5)*1.3):16*sk;
  if(d<13)c.reactT-=dt;else c.reactT=c.react;
  if(d<13&&c.reactT<=0&&!G.arrest&&pl.wanted>0&&deploy(c,'chase'))G.msg('Un agente scende dalla volante e ti insegue! Corri!',2.5);
 }else{
  var fx=Math.sin(pc.a),fz=Math.cos(pc.a),psp=pc.sp,ahead=-(dx*fx+dz*fz);
  if(ahead>4&&psp>4&&d<35&&c.aggr){ // è davanti a te: taglia la strada e si mette di traverso
   block=true;tx=pl.x+fx*Math.min(d*0.6,9);tz=pl.z+fz*Math.min(d*0.6,9);vmax=Math.min(12,d*0.45)*sk;
  }else{ // è dietro o di lato: punta dove sarai tra poco e ti sperona
   var lead=G.clamp(d/22,0,1.1);tx=pl.x+fx*psp*lead;tz=pl.z+fz*psp*lead;vmax=Math.min(16*sk,d<12?(c.aggr?Math.max(Math.abs(psp)+4,13):Math.abs(psp)+1):19);}
 }
 want=Math.atan2(tx-c.x,tz-c.z);
 if(block&&d<12){var across=pc.a+Math.PI/2;if(Math.abs(G.wrap(across-c.a))>Math.PI/2)across+=Math.PI;want=across;}
 var da=G.wrap(want-c.a);var turn=2.2+sk*0.7;c.a+=G.clamp(da,-turn*dt,turn*dt);
 vmax*=(1-Math.min(.5,Math.abs(da)*.6));
 c.sp+=G.clamp(vmax-c.sp,-14*dt,6.5*sk*dt);
 nx=c.x+Math.sin(c.a)*c.sp*dt;nz=c.z+Math.cos(c.a)*c.sp*dt;
 // muri e pali: la volante scivola lungo l'ostacolo invece di piantarsi (05_contatti.js)
 c.x=nx;c.z=nz;if(G.carSlide(c,dt)&&Math.abs(c.sp)<2)c.stuck+=dt;else if(Math.abs(c.sp)>2||(foot&&d<16))c.stuck=Math.max(0,c.stuck-dt);
 if(c.stuck>2.5){c.stuck=0;G.spawnPolice(true,true);G.removeCar(c);return;}
 // speronamento
 if(!foot&&pc&&d<3.7&&!(c.bump>0)&&!G.arrest&&Math.abs(c.sp)>Math.abs(pc.sp)*Math.cos(G.wrap(c.a-pc.a))+2.5){
  var force=G.clamp((Math.abs(c.sp)+Math.abs(pc.sp)*0.3)/16,0.25,1);c.bump=G.rrand(1.8,3.5);
  if(pc.two){if(Math.abs(c.sp)>4||Math.abs(pc.sp)>5){G.toggleCar();G.hurt(12);pl.vx=pl.vz=0;G.msg('Speronato! Sei caduto a terra',2.5);}c.sp*=.3;return;}
  var side=Math.sin(c.a)*dz-Math.cos(c.a)*dx>0?1:-1;
  pc.sp*=1-0.3*force;
  var px=Math.sin(c.a)*0.9*force,pz=Math.cos(c.a)*0.9*force;
  if(!G.carHit(pc,pc.x+px,pc.z+pz,pc.a)){pc.x+=px;pc.z+=pz;}
  var na=pc.a+side*0.4*force;if(!G.carHit(pc,pc.x,pc.z,na))pc.a=na;
  G.hurt(2+5*force);c.sp*=.35;
  if(force>0.45)G.msg('Speronato dalla polizia!',1.6);
  if(G.scarePeds)G.scarePeds(c.x,c.z,12);}
};
// ---------- giocatore: arresto, auto bloccata ----------
var baseUpdatePlayer=G.updatePlayer;
G.updatePlayer=function(dt){
 var I=G.in;
 if(G.arrest){I.fwd=0;I.right=0;I.run=false;I.brake=false;pl.vx=pl.vz=0;}
 baseUpdatePlayer(dt);
 if(G.arrest){
  var a=G.arrest,m=pl.model;a.t-=dt;
  // mani dietro la schiena
  if(m&&pl.mode==='foot'){m.armL.rotation.x=0.55;m.armR.rotation.x=0.55;m.armL.rotation.z=0.35;m.armR.rotation.z=-0.35;m.legL.rotation.x=0;m.legR.rotation.x=0;}
  if(a.t<=0){if(m){m.armL.rotation.z=0;m.armR.rotation.z=0;}G.arrest=null;pl.down=0;G.die('arrest');}
  return;}
 // auto bloccata dalla polizia: dopo un attimo l'agente scende
 if(pl.mode==='car'&&pl.wanted>0){
  var pc=pl.car,near=null,nd=8;
  for(var i=0;i<G.cars.length;i++){var c=G.cars[i];if(!c.police||!c.chase||c.crewOut||c.dead)continue;skill(c);var d=Math.hypot(c.x-pl.x,c.z-pl.z);if(d<nd){nd=d;near=c;}}
  var pulling=G.cops.some(function(k){return k.st==='pull';});
  if(near&&Math.abs(pc.sp)<2.5&&!pulling&&!(pc.heli&&pc.alt>1.5)){pinT+=dt;
   if(pinT>(near.pinNeed||1.1)){pinT=0;if(deploy(near,'pull'))G.msg('Sei bloccato! L\'agente scende per arrestarti: riparti subito!',3);}}
  else pinT=Math.max(0,pinT-dt*2);
 }else pinT=0;
 // finché la polizia ti vede, le stelle non scendono
 if(pl.wanted>0){var close=false;
  updateSight(dt);close=seenRecently(1);
  if(close)pl.lastCrime=Math.max(pl.lastCrime,G.t-20);}
};
var baseUpdatePeds=G.updatePeds;
G.updatePeds=function(dt){baseUpdatePeds(dt);
 for(var i=0;i<G.cops.length;i++){var k=G.cops[i];if(k.down>0)k.wasDown=true;}
 updateCops(dt);};
// durante l'arresto non si può salire in auto né usare negozi
var baseUseE=G.useE;G.useE=function(){if(G.arrest)return;return baseUseE.apply(this,arguments);};
// ---------- vite ----------
var baseDie=G.die;
G.die=function(why){
 clearCops();G.arrest=null;pl.down=0;pinT=0;
 if(pl.model){pl.model.armL.rotation.z=0;pl.model.armR.rotation.z=0;}
 var m0=pl.money;pl.lives=(pl.lives||MAXL)-1;var over=pl.lives<=0;
 baseDie();var loss=Math.max(0,m0-pl.money),txt;
 if(over){pl.lives=MAXL;
  txt=(G.restartLevel&&G.restartLevel())?'Hai perso tutte le vite: il livello ricomincia da capo.':'Hai perso tutte le vite! Ricominci con '+MAXL+' vite.';}
 else txt=(why==='arrest'?'Arrestato!':'Sei finito a terra!')+' Perdi una vita (ne restano '+pl.lives+') e $'+loss+'. Si riparte dal bar.';
 G.msg(txt,5);};
var baseReset=G.resetProgress;G.resetProgress=function(){clearCops();G.arrest=null;pl.down=0;pl.lives=MAXL;return baseReset.apply(this,arguments);};
var baseSave=G.extraSave;G.extraSave=function(o){if(baseSave)baseSave(o);o.lives=pl.lives;};
var baseLoad=G.extraLoad;G.extraLoad=function(s){if(baseLoad)baseLoad(s);pl.lives=s.lives>0?Math.min(MAXL,s.lives):MAXL;};
// ---------- interfaccia: cuori e agenti sulla minimappa ----------
// riquadro in alto a destra, sotto Indietro/Pausa: barra della vita (a zero perdi una vita) e cuori
var box=document.createElement('div');box.id='vita';
box.style.cssText='position:fixed;right:8px;top:56px;z-index:4;pointer-events:none;display:flex;flex-direction:column;align-items:flex-end;gap:3px;text-shadow:0 1px 3px #000';
box.innerHTML='<div style="display:flex;align-items:center;gap:6px"><span style="font:bold 12px sans-serif;color:#eee;letter-spacing:.5px">VITA</span><span id="lives" style="font-size:18px;letter-spacing:2px;color:#ff4d5e;line-height:1"></span></div>';
document.body.appendChild(box);
var hpb=$('hpbar'),hpi=$('hpin');box.appendChild(hpb);
hpb.style.cssText='width:150px;height:12px;margin:0;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.85);border-radius:6px;overflow:hidden;box-shadow:0 1px 4px #000';
hpi.style.transition='width .15s,background-color .3s';
var lv=$('lives'),mini=$('mini');
var shown=-1,baseHUD=G.updateHUD,lastHp=100,flash=0;
G.updateHUD=function(dt){baseHUD(dt);
 if(pl.lives!==shown){shown=pl.lives;var s='';for(var i=0;i<MAXL;i++)s+=i<pl.lives?'\u2665':'\u2661';lv.textContent=s;}
 var hp=Math.max(0,pl.hp);hpi.style.backgroundColor=hp>60?'#3ccf5a':hp>30?'#f2c230':'#e63946';
 if(hp<lastHp-0.5)flash=0.25;lastHp=hp;if(flash>0)flash-=dt;hpb.style.borderColor=flash>0?'#ff4d5e':'rgba(255,255,255,.85)';
 box.style.display=G.running?'flex':'none';
 // sempre sotto i pulsanti in alto; sul telefono la minimappa scende sotto la barra
 var tb=$('topbtn').getBoundingClientRect();box.style.top=Math.round(tb.bottom+6)+'px';
 if(G.coarse){var r=box.getBoundingClientRect();mini.style.top=Math.round(r.bottom+6)+'px';}};
var baseMini=G.drawMiniExtra;
G.drawMiniExtra=function(mx,S,p){if(baseMini)baseMini(mx,S,p);
 for(var i=0;i<G.cops.length;i++){var k=G.cops[i];if(k.dead)continue;mx.fillStyle=Math.floor(G.t*4)%2?'#ff4040':'#4aa3ff';mx.beginPath();mx.arc(k.x,k.z,2.2/S*1.2,0,6.283);mx.fill();}};
})();
