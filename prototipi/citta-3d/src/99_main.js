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
$('stage').appendChild(renderer.domElement);G.renderer=renderer;
// notte crepuscolare in stile noir: cielo scuro con l'ultimo rosso all'orizzonte, luna, nebbia, pioggia
scene.background=new THREE.Color(0x0b0d14);scene.fog=new THREE.Fog(0x0e1018,60,330);
G.hemi=new THREE.HemisphereLight(0x7f8fc0,0x1a1414,0.75);scene.add(G.hemi);
var sun=new THREE.DirectionalLight(0xb4c4ff,0.55);sun.position.set(-90,150,60);scene.add(sun);G.sunL=sun;
var rim=new THREE.DirectionalLight(0xff6a4a,0.18);rim.position.set(120,25,-160);scene.add(rim);G.rimL=rim;
// cielo
(function(){var g=new THREE.SphereGeometry(700,24,16),p=g.attributes.position,c=[],i;
 var H=[[0.0,[0.42,0.10,0.08]],[0.06,[0.26,0.07,0.09]],[0.16,[0.09,0.06,0.12]],[0.4,[0.04,0.045,0.09]],[1,[0.01,0.012,0.03]]];
 for(i=0;i<p.count;i++){var h=Math.max(0,p.getY(i)/700),k=0;while(k<H.length-2&&h>H[k+1][0])k++;
  var t=Math.min(1,(h-H[k][0])/(H[k+1][0]-H[k][0])),a=H[k][1],b=H[k+1][1];
  // il bagliore rosso è più forte verso il tramonto
  var w=Math.max(0,(p.getX(i)*0.6-p.getZ(i)*0.8)/700)*0.5+0.5;
  c.push((a[0]+(b[0]-a[0])*t)*(h<0.2?w*1.3:1),(a[1]+(b[1]-a[1])*t),(a[2]+(b[2]-a[2])*t));}
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
 G.sky=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));G.sky.renderOrder=-1;scene.add(G.sky);
 // stelle
 var sp=[],R=G.mulberry(99);for(i=0;i<500;i++){var u=R()*6.283,v=0.18+R()*1.3,r=650;sp.push(Math.cos(u)*Math.cos(v)*r,Math.sin(v)*r,Math.sin(u)*Math.cos(v)*r);}
 var sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
 G.stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xcfd8ff,size:1.6,sizeAttenuation:false,fog:false,depthWrite:false,transparent:true}));G.sky.add(G.stars);
 // luna con alone
 var mp=new THREE.Vector3(-260,300,180);
 var moon=new THREE.Mesh(new THREE.CircleGeometry(20,28),new THREE.MeshBasicMaterial({color:0xf4f1e6,fog:false,depthWrite:false}));moon.material.transparent=true;moon.position.copy(mp);moon.lookAt(0,0,0);G.sky.add(moon);G.moonMesh=moon;
 var hc=document.createElement('canvas');hc.width=hc.height=128;var hx=hc.getContext('2d'),hg=hx.createRadialGradient(64,64,10,64,64,64);
 hg.addColorStop(0,'rgba(220,225,255,.55)');hg.addColorStop(.4,'rgba(160,170,220,.18)');hg.addColorStop(1,'rgba(0,0,0,0)');hx.fillStyle=hg;hx.fillRect(0,0,128,128);
 var halo=new THREE.Mesh(new THREE.PlaneGeometry(150,150),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(hc),transparent:true,blending:THREE.AdditiveBlending,fog:false,depthWrite:false}));
 halo.position.copy(mp).multiplyScalar(1.01);halo.lookAt(0,0,0);G.sky.add(halo);G.moonHalo=halo;})();
// pioggia sottile che segue la camera (due strati per ripetersi senza salti)
(function(){var n=900,v=[],R=G.mulberry(5),i,H=40;
 for(i=0;i<n;i++){var x=(R()-.5)*70,y=R()*H,z=(R()-.5)*70;v.push(x,y,z,x-0.12,y-1.1,z+0.06,x,y+H,z,x-0.12,y+H-1.1,z+0.06);}
 var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
 G.rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x8a9bc0,transparent:true,opacity:0.32,depthWrite:false}));
 G.rain.frustumCulled=false;G.rain.userData.H=H;scene.add(G.rain);})();
// vignettatura scura sui bordi
(function(){var v=document.createElement('div');v.id='vignette';
 v.style.cssText='position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,.55) 100%)';
 var st=$('stage');st.parentNode.insertBefore(v,st.nextSibling);})();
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
 G.msg('Il BAR SCIARRA è il cerchio arancione: il boss ti aspetta (E)',5);if(cont)G.resumeStoryAfterLoad();};
var last=performance.now(),acc=0,saveT=0;
function frame(now){
 var dt=Math.min(0.05,(now-last)/1000);last=now;
 try{
  if(built&&G.running&&!G.paused&&!G.modal&&G.inside){G.t+=dt;G.pollInput();G.updateInterior(dt);}
  else if(built&&G.running&&!G.paused&&!G.modal){
   G.t+=dt;G.pollInput();G.updateLights();G.updatePlayer(dt);G.updateWeapons(dt);G.updateWorld2(dt);G.updateStory(dt);G.updateCars(dt);G.updatePeds(dt);G.updateContacts(dt);G.updateMission(dt);
   if(G.aiCount<20&&Math.random()<dt*2)G.spawnAI();
   saveT+=dt;if(saveT>10){saveT=0;G.save();}
  }
  if(built&&G.inside&&G.running){G.updateHUD(dt);G.renderInterior(renderer);}
  else if(built&&!(G.brief&&G.brief.open)){
   if(G.running){G.updateCamera(dt);G.updateHUD(dt);G.drawMini();}
   else{G.camera.position.set(Math.cos(now/9000)*90,45,Math.sin(now/9000)*90);G.camera.lookAt(0,5,0);}
   G.sky.position.copy(camera.position);
   if(G.rain){var H=G.rain.userData.H;G.rain.position.set(camera.position.x,camera.position.y-H-((now/1000*28)%H)+H*0.6,camera.position.z);}
   renderer.render(scene,camera);}
 }catch(e){fail(e);}
 requestAnimationFrame(frame);}
try{build();G.showMenu('main');}catch(e){fail(e);}
window.__G=G;
try{if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('sw.js');}catch(e){}
requestAnimationFrame(frame);
})();
