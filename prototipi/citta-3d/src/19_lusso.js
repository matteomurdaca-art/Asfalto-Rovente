// AUTO DI LUSSO: sportiva e limousine (modelli in 04_auto_modelli.js), SUV blindato, antifurto.
// Parcheggiate nei punti della storia o a caso per la città: rubarle fa scattare l'allarme.
(function(){
var pl=G.pl;
G.curbSpot=function(hor,i,k,off,d){ // punto a bordo strada come le auto parcheggiate (04_actors.js)
 var along=G.road(k)+off,lat=G.road(i),x,z;
 if(hor){x=along;z=lat+G.LO[d][1]*5.6;}else{x=lat+G.LO[d][0]*5.6;z=along;}
 return{x:x,z:z,a:G.DA[d]};};
G.spawnLux=function(model,color,spot,o){
 o=o||{};
 for(var q=G.cars.length-1;q>=0;q--){var c0=G.cars[q];if(c0.parked&&Math.hypot(c0.x-spot.x,c0.z-spot.z)<7)G.removeCar(c0);}
 G._forceModel=model;var c=G.spawnParked(color,'sedan',spot.x,spot.z,spot.a);G._forceModel=null;
 c.lux=true;c.alarm=o.alarm!==false;c.armored=!!o.armored;c.luxName=o.name||'Auto di lusso';
 if(c.armored)c.hp=260;
 return c;};
// allarme: suono e polizia
function alarmFx(c){
 G.crime(2,'Antifurto! La polizia sta arrivando');
 if(G.sfx){G.sfx('alarm');setTimeout(function(){if(G.running)G.sfx('alarm');},1500);setTimeout(function(){if(G.running)G.sfx('alarm');},3000);}}
var _tc=G.toggleCar;
G.toggleCar=function(){
 var foot=pl.mode==='foot',c=foot?G.nearestCar():null;
 _tc.apply(this,arguments);
 if(foot&&c&&pl.mode==='car'&&pl.car===c&&c.alarm&&!c.alarmOn){c.alarmOn=true;alarmFx(c);}};
// qualche auto di lusso a caso per la città
var done=false;
var SPOTS=[[true,1,1,26,0],[false,2,4,40,3],[true,4,0,22,2],[false,5,2,30,1],[true,0,4,36,0],[false,1,5,20,3]];
var COL=[0xc1121f,0xf2c500,0x0d0d10,0xe8e8ea,0x1b3b8f,0x1f6b3a];
G.spawnLuxCity=function(){
 if(done||!G.cars||!G.cars.length)return;done=true;
 for(var i=0;i<SPOTS.length;i++){var s=SPOTS[i],sp=G.curbSpot(s[0],s[1],s[2],s[3],s[4]);
  if(Math.hypot(sp.x-pl.x,sp.z-pl.z)<20)continue;
  G.spawnLux(i%3===2?'limousine':'sportiva',i%3===2?0x0d0d10:COL[i],sp,{name:i%3===2?'Limousine':'Sportiva'});}};
var _um=G.updateMission;
G.updateMission=function(dt){var r=_um.apply(this,arguments);if(!done&&G.running)G.spawnLuxCity();return r;};
})();
