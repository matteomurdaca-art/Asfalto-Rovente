(function(){
var $=function(i){return document.getElementById(i);};
function fail(e){var d=$('errbox');d.style.display='block';d.textContent='Errore: '+(e&&e.message?e.message:e)+(e&&e.stack?' | '+String(e.stack).split('\n')[1]:'');}
window.addEventListener('error',function(e){fail(e.error||e.message);});
if(typeof THREE==='undefined'){fail('motore 3D non caricato');return;}
var scene=new THREE.Scene();G.scene=scene;
var camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,0.3,900);G.camera=camera;
var renderer;
try{renderer=new THREE.WebGLRenderer({antialias:!G.coarse});}catch(e){fail('grafica 3D (WebGL) non disponibile su questo dispositivo');return;}
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,G.coarse?1.5:2));renderer.setSize(innerWidth,innerHeight);
$('stage').appendChild(renderer.domElement);
scene.background=new THREE.Color(0xcfe4f4);scene.fog=new THREE.Fog(0xcfe4f4,130,520);
scene.add(new THREE.HemisphereLight(0xdfeeff,0x6b6258,0.95));
var sun=new THREE.DirectionalLight(0xfff1d6,0.8);sun.position.set(80,160,50);scene.add(sun);
// cielo
(function(){var g=new THREE.SphereGeometry(700,16,10),p=g.attributes.position,c=[],i;
 for(i=0;i<p.count;i++){var h=Math.max(0,p.getY(i)/700);c.push(0.81+(0.37-0.81)*h,0.89+(0.66-0.89)*h,0.96+(0.91-0.96)*h);}
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
 G.sky=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));G.sky.renderOrder=-1;scene.add(G.sky);
 var s=new THREE.Mesh(new THREE.SphereGeometry(22,10,8),new THREE.MeshBasicMaterial({color:0xfff6d0,fog:false}));s.position.set(300,330,160);G.sky.add(s);})();
addEventListener('resize',function(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
var built=false;
function build(){
 G.makeTextures();G.buildCity(scene);G.buildPois(scene);G.initPlayer();
 // auto di partenza e parcheggiate
 G.spawnParked(0xc1121f,'sedan',14,5.6,Math.PI/2);
 for(var i=0;i<42;i++)G.spawnParkedRandom();
 for(i=0;i<9;i++)G.spawnParkedBike('bici');
 for(i=0;i<9;i++)G.spawnParkedBike('moto');
 for(i=0;i<7;i++)G.spawnParkedBike('monopattino');
 for(i=0;i<6;i++)G.spawnParkedBike('skate');
 G.spawnParked(0x1d4e89,'moto',5.9,24,0);G.spawnParked(0xe07a5f,'bici',5.9,30,0);G.spawnParked(0x2a9d8f,'monopattino',5.9,16.5,0);G.spawnParked(0xffd166,'skate',5.9,20.5,0);
 for(i=0;i<22;i++)G.spawnAI();
 G.spawnPolice(false,true);G.spawnPolice(false,true);
 G.spawnPeds(70);built=true;}
G.startGame=function(cont){
 var pl=G.pl;pl.mode==='car'&&G.toggleCar();G.resetProgress();
 var sp0=G.freeSpot(9.6,9.6,0.5);pl.x=sp0[0];pl.z=sp0[1];pl.a=Math.PI/2;pl.hp=100;pl.wanted=0;pl.vx=pl.vz=0;pl.punchT=0;pl.model.g.visible=true;
 G.cam.yaw=Math.PI/2;G.cam.pitch=0.35;
 if(cont){var s=G.loadSave();if(s){pl.money=s.money||0;pl.x=s.x;pl.z=s.z;if(G.hitStatic(pl.x,pl.z,0.5)){pl.x=sp0[0];pl.z=sp0[1];}if(G.extraLoad)G.extraLoad(s);}}else{pl.money=0;}
 G.newMission();G.running=true;G.paused=false;G.hideMenu();
 G.msg('Il BAR SCIARRA è il cerchio arancione: parla con Salvo (E)',5);if(cont)G.resumeStoryAfterLoad();};
var last=performance.now(),acc=0,saveT=0;
function frame(now){
 var dt=Math.min(0.05,(now-last)/1000);last=now;
 try{
  if(built&&G.running&&!G.paused&&!G.modal){
   G.t+=dt;G.pollInput();G.updateLights();G.updatePlayer(dt);G.updateWeapons(dt);G.updateWorld2(dt);G.updateStory(dt);G.updateCars(dt);G.updatePeds(dt);G.updateMission(dt);
   if(G.aiCount<20&&Math.random()<dt*2)G.spawnAI();
   saveT+=dt;if(saveT>10){saveT=0;G.save();}
  }
  if(built){
   if(G.running){G.updateCamera(dt);G.updateHUD(dt);G.drawMini();}
   else{G.camera.position.set(Math.cos(now/9000)*90,45,Math.sin(now/9000)*90);G.camera.lookAt(0,5,0);}
   G.sky.position.copy(camera.position);
   renderer.render(scene,camera);}
 }catch(e){fail(e);}
 requestAnimationFrame(frame);}
try{build();G.showMenu('main');}catch(e){fail(e);}
window.__G=G;
try{if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('sw.js');}catch(e){}
requestAnimationFrame(frame);
})();
