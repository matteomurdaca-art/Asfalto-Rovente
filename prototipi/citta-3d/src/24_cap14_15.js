// Capitolo 14 "Il testimone" (scorta in limousine con inseguitori armati) e capitolo 15 "Guerra tra famiglie" (difesa a ondate + assalto alla villa).
(function(){
var S=G.story,pl=G.pl;
function tracer(x0,y0,z0,x1,y1,z1,col){
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x0,y0,z0,x1,y1,z1],3));
 var l=new THREE.Line(g,new THREE.LineBasicMaterial({color:col||0xff6a5a}));l.userData.life=0.07;G.scene.add(l);(G.tracers=G.tracers||[]).push(l);}
function rnd(a,b){return a+Math.random()*(b-a);}
function pole(b,x,z,txt,col){
 var cv=document.createElement('canvas');cv.width=512;cv.height=128;var c=cv.getContext('2d');
 c.fillStyle='#14141a';c.fillRect(0,0,512,128);c.fillStyle='#'+('000000'+col.toString(16)).slice(-6);c.fillRect(0,0,512,12);c.fillRect(0,116,512,12);
 c.fillStyle='#fff';c.font='bold 58px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,256,66);
 var sg=new THREE.Mesh(new THREE.PlaneGeometry(7,1.75),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));
 sg.position.set(x,6,z);G.scene.add(sg);b.box(x,0,z,0.25,5.2,0.25,0x333840);}

// ---------- auto rivali: inseguono e sparano ----------
var rivals=[];
function spawnRival(x,z,a){
 var c=G.spawnParked(G.rpick([0x15151a,0x3a1020,0x1c1c22]),'sedan',x,z,a);
 c.parked=false;c.rival=true;c.sp=8;c.rhp=2;c.shT=1+Math.random();c.stuckT=0;c.bump=0;rivals.push(c);return c;}
function rivalNear(c,r){ // sulla strada dietro/di lato a r metri
 var h=c.a,ang=h+Math.PI+rnd(-0.5,0.5),x=c.x+Math.sin(ang)*r,z=c.z+Math.cos(ang)*r;
 var ls=G.LIM-12;x=G.clamp(x,-ls,ls);z=G.clamp(z,-ls,ls);
 if(Math.abs(Math.sin(h))<Math.abs(Math.cos(h)))x=G.road(G.clamp(Math.round((x+G.HALF)/G.P),0,G.N))+rnd(-3,3);
 else z=G.road(G.clamp(Math.round((z+G.HALF)/G.P),0,G.N))+rnd(-3,3);
 return[x,z,h];}
function rivalUpdate(c,dt,tx,tz,hurtFn){
 var dx=tx-c.x,dz=tz-c.z,d=Math.hypot(dx,dz);
 if(c.dead){c.sp*=Math.max(0,1-3*dt);c.x+=Math.sin(c.a)*c.sp*dt;c.z+=Math.cos(c.a)*c.sp*dt;return;}
 var da=G.wrap(Math.atan2(dx,dz)-c.a);c.a+=G.clamp(da,-2.7*dt,2.7*dt);
 var vmax=(d<7?5:18.5)*(1-Math.min(.5,Math.abs(da)*.6));
 c.sp+=G.clamp(vmax-c.sp,-14*dt,9*dt);
 c.x+=Math.sin(c.a)*c.sp*dt;c.z+=Math.cos(c.a)*c.sp*dt;
 G.carSlide(c,dt);
 if(c.sp<2)c.stuckT+=dt;else c.stuckT=Math.max(0,c.stuckT-dt);
 if(c.stuckT>2.5){c.stuckT=0;var p=rivalNear(pl.car||{a:0,x:pl.x,z:pl.z},70);c.x=p[0];c.z=p[1];c.a=p[2];c.sp=8;}
 if(c.bump>0)c.bump-=dt;
 // spari
 if(d<34&&d>3.5){c.shT-=dt;if(c.shT<=0){c.shT=1.1+Math.random()*0.6;tracer(c.x,1.2,c.z,tx,1.2,tz);if(Math.random()<0.5){if(G.sfx)G.sfx('shot');hurtFn(7);}}}
 // speronamento
 if(d<3.6&&c.bump<=0){c.bump=1.0;hurtFn(5);if(pl.car){pl.car.sp*=0.75;}c.sp*=0.4;if(G.sfx)G.sfx('crash');}
 // se lo sperone viene dal giocatore a velocità: l'auto rivale si danneggia
 if(d<3.6&&pl.car&&Math.abs(pl.car.sp)>11&&!(c.hitT>0)){c.hitT=1.2;c.rhp--;if(c.rhp<=0){c.dead=true;c.dieT=G.t+8;G.msg('Auto rivale fuori uso!',1.8);}}
 if(c.hitT>0)c.hitT-=dt;}
function clearRivals(){rivals.forEach(function(c){G.removeCar(c);});rivals=[];}

// ---------- capitolo 14 ----------
var e14={ph:'garage',limo:null,hp:100,A:null,B:null,w:0,t:0,waveT:0,limoBuilt:false};
function pts(){var A={x:G.road(1),z:G.road(1)},B={x:G.road(5),z:G.road(5)};e14.A=A;e14.B=B;}
function signsOnce(){
 if(e14.sg)return;e14.sg=true;pts();
 var b=new G.Batch();pole(b,e14.A.x+8,e14.A.z+8,'CASA PROTETTA',0x3bd1ff);pole(b,e14.B.x+8,e14.B.z+8,'TRIBUNALE',0xffd23b);
 b.meshes(new THREE.MeshLambertMaterial({vertexColors:true})).forEach(function(m){G.scene.add(m);});}
function inLimo(){return pl.mode==='car'&&pl.car===e14.limo;}
S.ext.escort={
 begin:function(){
  signsOnce();var g=G.poiById.garage;
  e14.ph='garage';e14.hp=100;e14.w=0;e14.t=0;e14.waveT=0;
  e14.limo=G.spawnLux('limousine',0x0d0d10,{x:g.x+5.4,z:g.z+5,a:0},{armored:true,alarm:false,name:'Limousine del testimone'});
  e14.limo.mission=true;e14.limo.hp=400;
  G.msg('La limousine è pronta davanti al garage',3);},
 target:function(){
  if(e14.ph==='garage'&&e14.limo)return{x:e14.limo.x,z:e14.limo.z,name:'LIMOUSINE',col:0xffd23b};
  if(e14.ph==='pickup'||e14.ph==='wait')return{x:e14.A.x,z:e14.A.z,name:'CASA PROTETTA',col:0x3bd1ff};
  return{x:e14.B.x,z:e14.B.z,name:'TRIBUNALE',col:0xffd23b};},
 text:function(){
  if(e14.ph==='garage')return 'Prendi la limousine davanti al garage (punto giallo)';
  if(!inLimo())return 'Risali sulla limousine: il testimone è a bordo!';
  if(e14.ph==='pickup')return 'Vai alla CASA PROTETTA a prendere il testimone';
  if(e14.ph==='wait')return 'Resta fermo: il testimone sta salendo... '+Math.max(0,Math.ceil(3-e14.t))+'s';
  return 'Porta il testimone al TRIBUNALE · blindatura '+Math.max(0,Math.round(e14.hp))+'%';},
 update:function(dt){
  var L=e14.limo;
  if(!L||G.cars.indexOf(L)<0){S.fail('La limousine è andata persa');return;}
  if(L.wreck){S.fail('Limousine distrutta: il testimone non ce l\'ha fatta');return;}
  var hf=function(n){if(!inLimo())return;e14.hp-=n*0.9;G.hurt(n*0.25);if(Math.random()<0.4)G.msg('Ti sparano! Blindatura '+Math.max(0,Math.round(e14.hp))+'%',1.3);if(e14.hp<=0)S.fail('Il testimone è stato colpito: missione fallita');};
  if(e14.ph==='garage'){if(inLimo()){e14.ph='pickup';G.msg('Ottimo, vai a prendere il testimone',3);}return;}
  if(!inLimo()){return;}
  if(e14.ph==='pickup'){
   if(Math.hypot(L.x-e14.A.x,L.z-e14.A.z)<9&&Math.abs(L.sp)<4){e14.ph='wait';e14.t=0;}return;}
  if(e14.ph==='wait'){e14.t+=dt;if(Math.abs(L.sp)>5||Math.hypot(L.x-e14.A.x,L.z-e14.A.z)>14){e14.t=0;G.msg('Fermati vicino alla casa!',1.2);}
   if(e14.t>=3){e14.ph='drive';e14.waveT=0;e14.w=0;G.msg('Il testimone è a bordo! Arrivano!',3.5);if(G.sfx)G.sfx('alarm');}return;}
  // guida con inseguitori
  e14.waveT-=dt;
  if(e14.w<3&&e14.waveT<=0){e14.w++;e14.waveT=13;
   for(var k=0;k<2;k++){var p=rivalNear(L,rnd(70,95));var c=spawnRival(p[0]+(k?5:-5),p[1],p[2]);}
   G.msg('Auto rivali alle spalle! ('+e14.w+'/3)',2.5);}
  for(var i=0;i<rivals.length;i++){var r=rivals[i];if(G.cars.indexOf(r)<0)continue;rivalUpdate(r,dt,L.x,L.z,hf);}
  var dd=Math.hypot(L.x-e14.B.x,L.z-e14.B.z);
  if(dd<10&&Math.abs(L.sp)<5){
   var pay=3500+(e14.hp>60?1000:0);pl.money+=pay;G.msg('Testimone consegnato: +$'+pay+(e14.hp>60?' (bonus: auto in buono stato)':''),4);if(G.sfx)G.sfx('cash');
   S.advance();}},
 clean:function(){clearRivals();if(e14.limo&&G.cars.indexOf(e14.limo)>=0&&!(pl.mode==='car'&&pl.car===e14.limo))G.removeCar(e14.limo);e14.limo=null;}};
G.STORY.push({title:'Il testimone',retry:0,brief:[
 'Un contabile dei Bellandi ha deciso di parlare con i giudici. Don Aurelio non lo ama, ma ama ancora meno i Bellandi: se il testimone arriva in tribunale, loro cadono.',
 'Prendi la limousine blindata dal garage, vai alla casa protetta, carica il testimone e portalo al tribunale. È dall\'altra parte della città.',
 'I Bellandi lo sanno: manderanno auto nere che ti seguono, ti speronano e sparano. La limousine regge qualche colpo, ma non tutto: guarda la blindatura.',
 'Non fermarti per nessuna ragione e non farti prendere dal panico: sei più veloce di loro, se guidi pulito.'],
 steps:[
 {t:'escort',txt:'Scorta il testimone',hint:function(where,t,K){return 'La limousine è parcheggiata davanti al GARAGE FERRANTE ('+where+'). Il resto del percorso è segnato dal punto di arrivo: prima CASA PROTETTA, poi TRIBUNALE. Le auto rivali sono più lente di te: non frenare, e se ne speroni una a tutta velocità la metti fuori uso.';}},
 {t:'clean',txt:'Semina la polizia'},
 {t:'say',who:'Salvo',txt:'Il tribunale ha il suo testimone e i Bellandi hanno un problema. Purtroppo hanno anche molti uomini armati e poca pazienza: aspettati una guerra.'}]});

// ---------- capitolo 15 ----------
var W15=[4,5,7],e15={ph:'defend',w:0,wait:0,away:0,boss:null,vill:null};
function villa(){
 if(e15.vill)return e15.vill;
 var cx=295,cz=-72,b=new G.Batch(),hw=19,hd=15;
 e15.vill={x:cx,z:cz};
 // muro di cinta con cancello a sud (z positivo)
 var WL=[[cx,cz-hd,hw*2,1],[cx-hw,cz,1,hd*2],[cx+hw,cz,1,hd*2],[cx-hw/2-3,cz+hd,hw-6,1],[cx+hw/2+3,cz+hd,hw-6,1]];
 WL.forEach(function(w){b.box(w[0],0,w[1],w[2],3.2,w[3],0xb8ab8a);G.addSolid(w[0],w[1],w[2],w[3],3.2);});
 // casa
 b.box(cx,0,cz-5,16,6.5,9,0xe6dcc0);b.spire(cx,6.5,cz-5,9.5,3.4,0x8a2a1c);G.addSolid(cx,cz-5,16,9,6.5);
 // porta e colonne
 b.box(cx,0,cz-0.4,3,3,0.3,0x4a2a1c);[-6,-3,3,6].forEach(function(o){b.box(cx+o,0,cz-0.3,0.5,3.5,0.5,0xf2efe6);});
 // siepi
 [[cx-12,cz+6],[cx+12,cz+6],[cx-12,cz-10],[cx+12,cz-10]].forEach(function(q){b.box(q[0],0,q[1],3,1.4,3,0x2e5a2a);G.addCircle(q[0],q[1],1.6);});
 // cartello
 pole(b,cx,cz+hd+4,'VILLA BELLANDI',0xff3b3b);
 b.meshes(new THREE.MeshLambertMaterial({vertexColors:true})).forEach(function(m){G.scene.add(m);});
 return e15.vill;}
function wavePos(i,n){var g=G.poiById.garage,a=(i/n)*Math.PI*1.2-0.5+(e15.w*1.3);return[g.x+Math.cos(a)*rnd(40,58),g.z+Math.sin(a)*rnd(40,58)];}
S.ext.arm15={
 begin:function(){var W=pl.weapons;
  if(!W.pistola){W.pistola=true;}pl.ammo.pistola=Math.max(pl.ammo.pistola||0,60);
  if(!W.fucile)W.fucile=true;pl.ammo.fucile=Math.max(pl.ammo.fucile||0,24);
  pl.hp=100;G.msg('Salvo ti ha lasciato armi e munizioni nel garage',3.5);S.advance();},
 update:function(){}};
S.ext.defend={
 begin:function(){e15.w=0;e15.wait=3;e15.away=0;e15.ph='defend';},
 target:function(){var g=G.poiById.garage;return{x:g.x,z:g.z,name:'GARAGE FERRANTE',col:0xb0b0b0};},
 text:function(){var n=G.foesAlive('c15');
  if(e15.wait>0&&e15.w<3)return 'Ondata '+(e15.w+1)+'/3 in arrivo... prepara le armi';
  if(e15.w>=3&&n===0)return 'Difesa riuscita!';
  return 'Difendi il garage: ondata '+e15.w+'/3 · nemici '+n;},
 update:function(dt){
  var g=G.poiById.garage,d=Math.hypot(pl.x-g.x,pl.z-g.z);
  if(d>130){e15.away+=dt;G.msg('Torna al garage! ('+Math.ceil(15-e15.away)+'s)',1);if(e15.away>15){S.fail('Hai lasciato il garage ai Bellandi');return;}}else e15.away=0;
  var n=G.foesAlive('c15');
  if(n===0&&e15.w<3){e15.wait-=dt;if(e15.wait<=0){var cnt=W15[e15.w];
    for(var i=0;i<cnt;i++){var p=wavePos(i,cnt);G.spawnFoe({role:'thug',look:'thug',x:p[0],z:p[1],a:0,hp:55,aggro:true,tag:'c15',group:'c15',callsCops:false,speed:5,fire:1.2,acc:0.3,dmg:4,name:'Uomo dei Bellandi'});}
    e15.w++;e15.wait=6;G.msg('Ondata '+e15.w+'/3! Arrivano da ogni lato',3);if(G.sfx)G.sfx('alarm');}}
  else if(n===0&&e15.w>=3){G.msg('Il garage è salvo!',2.5);S.advance();}},
 clean:function(){G.clearFoes('c15');}};
S.ext.villa={
 begin:function(){var v=villa();e15.boss=null;
  var cx=v.x,cz=v.z;
  e15.boss=G.spawnFoe({role:'boss',look:'boss',x:cx,z:cz+1.8,a:0,hp:130,vip:true,armed:true,tag:'c15v',group:'c15v',name:'Don Bellandi',callsCops:false,dmg:6,fire:0.9,acc:0.4,sweep:true});
  var pp=[[cx-14,cz+10],[cx+14,cz+10],[cx+14,cz-10],[cx-14,cz-10]];
  G.spawnFoe({role:'guard',x:pp[0][0],z:pp[0][1],a:0,hp:70,tag:'c15v',group:'c15v',patrol:pp,callsCops:false,name:'Guardia Bellandi'});
  G.spawnFoe({role:'guard',x:pp[2][0],z:pp[2][1],a:3,hp:70,tag:'c15v',group:'c15v',patrol:[pp[2],pp[3],pp[0],pp[1]],callsCops:false,name:'Guardia Bellandi'});
  G.spawnFoe({role:'guard',x:cx-9,z:cz+4,a:1.2,hp:70,tag:'c15v',group:'c15v',sweep:true,callsCops:false,name:'Guardia Bellandi'});
  G.spawnFoe({role:'guard',x:cx+9,z:cz+4,a:-1.2,hp:70,tag:'c15v',group:'c15v',sweep:true,callsCops:false,name:'Guardia Bellandi'});
  G.spawnFoe({role:'thug',look:'thug',x:cx-4,z:cz+12,a:0,hp:60,tag:'c15v',group:'c15v',sweep:true,callsCops:false,name:'Sgherro'});
  G.spawnFoe({role:'thug',look:'thug',x:cx+4,z:cz+12,a:0,hp:60,tag:'c15v',group:'c15v',sweep:true,callsCops:false,name:'Sgherro'});
 },
 target:function(){var b=e15.boss;if(b&&b.down<=0)return{x:b.x,z:b.z,red:true,name:'DON BELLANDI'};var v=e15.vill;return{x:v.x,z:v.z,red:true,name:'VILLA BELLANDI'};},
 text:function(){var n=G.foesAlive('c15v');return 'Assalta la VILLA BELLANDI (a est, in campagna) ed elimina Don Bellandi · uomini rimasti '+n;},
 update:function(){var b=e15.boss;if(!b){S.advance();return;}
  if(b.down>0){pl.money+=5000;G.msg('Don Bellandi è caduto: +$5000',4);if(G.sfx)G.sfx('cash');S.advance();}},
 clean:function(){G.clearFoes('c15v');e15.boss=null;}};
G.STORY.push({title:'Guerra tra famiglie',retry:0,brief:[
 'I Bellandi non hanno gradito il testimone. Stanotte mandano tutti gli uomini che hanno ad attaccare il garage: se lo perdiamo, perdiamo le auto, le armi e metà della famiglia.',
 'Ti lascio armi e munizioni. Resisti a tre ondate: la prima è piccola, l\'ultima è seria. Usa i muri come riparo e non startene fermo in mezzo alla strada.',
 'Quando hanno finito gli uomini, tocca al capo: Don Bellandi vive in una villa in campagna, a est, oltre il cancello della città. Mura alte, guardie che pattugliano e un cancello solo.',
 'Se riesci ad arrivare senza che ti vedano, tanto meglio. Se partono i colpi, ricordati che il silenzio è finito e conta solo chi resta in piedi.'],
 steps:[
 {t:'arm15'},
 {t:'defend',txt:'Difendi il garage',hint:function(where,t,K){return 'Resta vicino al GARAGE FERRANTE ('+where+'). Gli uomini dei Bellandi arrivano da fuori: ripàrati dietro i muri, spara con '+K('Spazio')+' e cambia arma con '+K('arma')+'. Se la salute scende, allontanati e respira.';}},
 {t:'villa',txt:'Assalta la villa',hint:function(where,t,K){return 'La villa è a est, in campagna, oltre il cancello della città (muro con la scritta VILLA BELLANDI). Puoi avvicinarti da un lato e usare la silenziata per le guardie. Don Bellandi è il punto rosso.';}},
 {t:'clean',txt:'Sparisci e semina la polizia'},
 {t:'say',who:'Salvo',txt:'Ora i Bellandi sono finiti. Don Aurelio è soddisfatto... troppo. Qualcuno ha detto ai Bellandi dove trovare il testimone, e non siamo stati noi. C\'è un traditore in famiglia.'}]});
})();
