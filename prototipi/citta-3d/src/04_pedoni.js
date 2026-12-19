// Caratteri dei pedoni: remissivi (incassano i pugni), spaventati (scappano), reattivi (reagiscono e contrattaccano)
(function(){
var TIPI=[['remissivo',.5],['spaventato',.3],['reattivo',.2]];
function tira(){var r=Math.random();for(var i=0;i<TIPI.length;i++){r-=TIPI[i][1];if(r<=0)return TIPI[i][0];}return 'remissivo';}
// punto esclamativo rosso sopra la testa di chi è arrabbiato
var _ang=null;function angryMat(){if(_ang)return _ang;var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d');
 x.fillStyle='#c62020';x.beginPath();x.arc(32,32,28,0,7);x.fill();x.lineWidth=4;x.strokeStyle='#1a0606';x.stroke();
 x.fillStyle='#fff';x.font='bold 46px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('!',32,35);
 var t=new THREE.CanvasTexture(c);_ang=new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true});return _ang;}
function icona(p,on){if(on&&!p.ico){p.ico=new THREE.Sprite(angryMat());p.ico.scale.set(.45,.45,1);p.ico.position.y=2.3;p.ico.renderOrder=9;p.p.g.add(p.ico);}
 if(p.ico)p.ico.visible=on;}

G.pedCarattere=function(p,tipo){
 p.tipo=tipo||tira();var g=p.p.g;
 if(p.tipo==='reattivo'){g.scale.set(1.09,1.04,1.09);p.sp=G.rrand(1.2,1.5);}      // più robusti, passo deciso
 else if(p.tipo==='spaventato'){g.scale.set(.95,.97,.95);p.sp=G.rrand(1.7,2.1);} // più minuti, passo svelto
 return p;};

function fineRissa(p){p.fight=0;p.hits=0;p.scare=0;icona(p,false);p.ret=G.pedRejoin(p);p.retT=20;}
function passo(p,dx,dz,sp,dt){var l=Math.hypot(dx,dz)||1,nx=p.x+dx/l*sp*dt,nz=p.z+dz/l*sp*dt;
 if(!G.hitStatic(nx,p.z,.3))p.x=nx;if(!G.hitStatic(p.x,nz,.3))p.z=nz;}
function mostra(p,spd,dt){var g=p.p.g,pl=G.pl,dd=Math.hypot(p.x-pl.x,p.z-pl.z);p.vis=dd<110;g.visible=p.vis;
 if(p.vis){g.position.set(p.x,0,p.z);g.rotation.y=p.a;G.animPerson(p.p,spd,dt,p.pT||0);}}

// il giocatore ha dato un pugno a questo pedone
G.pedPunched=function(p){
 if(p.tipo==='reattivo'&&!(p.hits>=1)&&!p.static){
  p.hits=1;p.fight=14;p.stun=.45;p.atk=.8;icona(p,true);
  G.msg('Questo passante non ci sta: reagisce!',2);return;}
 if(p.tipo==='spaventato'&&!p.static&&!(p.fight>0)){ // non cade: si spaventa e scappa a mani alzate
  p.panic=8;p.scare=8;G.msg('Il passante scappa terrorizzato!',1.5);return;}
 p.down=4;
 if(p.fight>0)fineRissa(p);};

// solo i passanti vicini che vedono la scena (guardano da quella parte, senza muri in mezzo) si allontanano
G.scareSeen=function(x,z,r,except){
 for(var i=0;i<G.peds.length;i++){var p=G.peds[i];if(p===except||p.down>0||p.fight>0||p.static)continue;
  var dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d>r)continue;
  if(d>2.5&&Math.abs(G.wrap(Math.atan2(dx,dz)-p.a))>1.9)continue; // di spalle: non vede
  var ok=true;for(var t=.5;t<d;t+=.5){if(G.hitStatic(p.x+dx/d*t,p.z+dz/d*t,.05)){ok=false;break;}}
  if(ok&&p.scare<6)p.scare=6;}};

// chiamata da updatePeds per ogni pedone in piedi: true = l'ho gestito io in questo fotogramma
G.pedMood=function(p,dt){
 var pl=G.pl,dx,dz,d;
 if(p.fight>0){
  if(p.dead){fineRissa(p);return false;}
  dx=pl.x-p.x;dz=pl.z-p.z;d=Math.hypot(dx,dz);
  p.fight-=dt;if(p.atk>0)p.atk-=dt;if(p.pT>0)p.pT-=dt;if(p.stun>0)p.stun-=dt;
  if(pl.mode!=='foot'||pl.hp<=0||d>16||p.fight<=0||G.modal){fineRissa(p);return true;}
  p.a+=G.wrap(Math.atan2(dx,dz)-p.a)*Math.min(1,dt*8);
  var spd=0;
  if(p.stun>0){passo(p,-dx,-dz,2.6,dt);spd=1;}            // barcolla all'indietro
  else if(d>1.25){spd=d>4?5.2:3;passo(p,dx,dz,spd,dt);}  // ti viene addosso
  if(d<1.7&&p.atk<=0&&p.stun<=0){
   p.atk=1+Math.random()*.6;p.pT=.3;G.hurt(10);if(G.sfx)G.sfx('hit');
   pl.vx+=dx/(d||1)*5;pl.vz+=dz/(d||1)*5;p.fight=Math.max(p.fight,6);}
  mostra(p,spd,dt);
  if(p.vis&&!(p.pT>0)){p.p.armL.rotation.x=-1.25;p.p.armR.rotation.x=-1.1;p.p.armL.rotation.z=-.25;p.p.armR.rotation.z=.25;} // guardia
  return true;}
 if(p.ret){ // torna a piedi sul marciapiede dopo la rissa
  dx=p.ret[0]-p.x;dz=p.ret[1]-p.z;d=Math.hypot(dx,dz);p.retT-=dt;
  if(d<.3||p.retT<=0){p.ret=null;p.p.armL.rotation.z=p.p.armR.rotation.z=0;return false;}
  p.a+=G.wrap(Math.atan2(dx,dz)-p.a)*Math.min(1,dt*8);
  var nx=p.x+dx/d*1.8*dt,nz=p.z+dz/d*1.8*dt;p.x=nx;p.z=nz;
  mostra(p,1.8,dt);p.p.armL.rotation.z=p.p.armR.rotation.z=0;return true;}
 if(p.panic>0){p.panic-=dt;if(p.scare<1)p.scare=1;}
 return false;};

// posa dopo l'animazione di camminata: lo spaventato colpito scappa a mani alzate
G.pedPose=function(p){
 var m=p.p;
 if(p.panic>0){var w=Math.sin(G.t*14+p.off*9)*.25;
  m.armL.rotation.x=-2.75+w;m.armR.rotation.x=-2.75-w;m.armL.rotation.z=-.35;m.armR.rotation.z=.35;}
 else if(m.armL.rotation.z!==0){m.armL.rotation.z=m.armR.rotation.z=0;}};
})();
