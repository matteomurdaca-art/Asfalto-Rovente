G.pl={x:8.7,z:8.7,a:Math.PI/2,mode:'foot',car:null,hp:100,money:0,wanted:0,lastCrime:-99,crimeCool:0,vx:0,vz:0,punchT:0,model:null,down:0};
G.cam={yaw:Math.PI/2,pitch:0.35,dist:6,eff:6,lastDrag:-99,hold:false};
G.msgT=0;
G.msg=function(t,s){var e=document.getElementById('msg');e.textContent=t;e.style.display='block';G.msgT=s||2.5;};
G.hurt=function(n){G.pl.hp-=n;G.pl.hurtT=0.3;};
G.crime=function(n,text){
 var pl=G.pl;pl.lastCrime=G.t;
 if(pl.crimeCool<=0){pl.wanted=Math.min(5,pl.wanted+n);pl.crimeCool=2;}
 if(text)G.msg(text,2.5);};
G.initPlayer=function(){
 var pm=G.makeHero({gender:G.pl.gender,style:G.pl.style});
 G.pl.model=pm;G.scene.add(pm.g);};
G.freeSpot=function(x,z,r){r=r||0.5;
 if(!G.hitStatic(x,z,r))return [x,z];
 for(var d=0.5;d<12;d+=0.5)for(var k=0;k<16;k++){var a=k*Math.PI/8,nx=x+Math.cos(a)*d,nz=z+Math.sin(a)*d;if(!G.hitStatic(nx,nz,r))return [nx,nz];}
 return [x,z];};
G.nearestCar=function(){var best=null,bd=4.8,pl=G.pl;
 for(var i=0;i<G.cars.length;i++){var c=G.cars[i],d=Math.hypot(c.x-pl.x,c.z-pl.z);if(d<bd){bd=d;best=c;}}return best;};
G.toggleCar=function(){
 var pl=G.pl;
 if(pl.mode==='car'){var c=pl.car,lx=Math.cos(c.a),lz=-Math.sin(c.a),done=false,tries=[[2.4,0],[-2.4,0],[0,-3.4]];
  for(var i=0;i<tries.length&&!done;i++){var x=c.x+lx*tries[i][0]+Math.sin(c.a)*tries[i][1],z=c.z+lz*tries[i][0]+Math.cos(c.a)*tries[i][1];
   if(!G.hitStatic(x,z,0.5)){pl.x=x;pl.z=z;done=true;}}
  if(!done){pl.x=c.x;pl.z=c.z;}
  c.driven=false;c.parked=true;c.ai=false;c.chase=false;pl.mode='foot';pl.car=null;pl.model.g.visible=true;pl.vx=pl.vz=0;G.msg(c.two?'Sei sceso':'Sei sceso dall\'auto',1.5);return;}
 var c2=G.nearestCar();if(!c2){G.msg('Avvicinati a un\'auto e premi E',1.8);return;}
 if(c2.ai&&c2.sp>1){G.crime(c2.police?2:1,c2.police?'Auto della polizia rubata!':'Auto rubata!');}
 else if(c2.police){G.crime(2,'Auto della polizia rubata!');}
 c2.ai=false;c2.parked=false;c2.chase=false;c2.driven=true;c2.shock=0;
 pl.mode='car';pl.car=c2;pl.model.g.visible=false;
 G.msg(c2.kind==='monopattino'?'Sul monopattino elettrico: W/S acceleri e freni, A/D sterzi':c2.kind==='skate'?'Sullo skateboard: W spingi, S freni, A/D sterzi':'In auto: W/S acceleri e freni, A/D sterzi, Spazio freno a mano',2.5);};
G.punch=function(){
 var pl=G.pl;if(pl.mode!=='foot'||pl.punchT>0||pl.down>0)return;pl.punchT=0.3;
 var fx=Math.sin(pl.a),fz=Math.cos(pl.a),hit=false;
 for(var i=0;i<G.peds.length;i++){var p=G.peds[i];if(p.down>0)continue;var dx=p.x-pl.x,dz=p.z-pl.z,d=Math.hypot(dx,dz);
  if(d<2.4&&(dx*fx+dz*fz)/(d||1)>0.2){if(G.pedPunched)G.pedPunched(p);else p.down=4;hit=true;}}
 if(hit){G.crime(1,'Aggressione! La polizia è stata avvisata');G.scarePeds(pl.x,pl.z,18);}};
function carVsCars(c,dt){
 var s=Math.sin(c.a),co=Math.cos(c.a);
 for(var i=0;i<G.cars.length;i++){var o=G.cars[i];if(o===c)continue;
  var dx0=o.x-c.x,dz0=o.z-c.z;if(dx0*dx0+dz0*dz0>40)continue;
  var os=Math.sin(o.a),oc=Math.cos(o.a);
  for(var p=-1;p<=1;p+=2)for(var q=-1;q<=1;q+=2){
   var ax=c.x+s*c.off*p,az=c.z+co*c.off*p,bx=o.x+os*o.off*q,bz=o.z+oc*o.off*q;
   var dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz),m=c.rad+o.rad;
   if(d<m&&d>0.001){var ov=m-d,nx=dx/d,nz=dz/d;o.x+=nx*ov*.7;o.z+=nz*ov*.7;c.x-=nx*ov*.3;c.z-=nz*ov*.3;
    if(Math.abs(c.sp)>9&&!(c.hitT>0)){G.hurt(Math.abs(c.sp)*.25);c.hitT=.5;}
    c.sp*=0.85;o.shock=1.2;o.sp*=.5;if(Math.abs(c.sp)>5)G.scarePeds(c.x,c.z,12);}
  }}
 if(c.hitT>0)c.hitT-=dt;}
var VP={car:{acc:14,top:24,steer:1.9,hurt:1,thr:7},moto:{acc:19,top:34,steer:2.7,hurt:1.7,thr:5},bici:{acc:6,top:9,steer:2.6,hurt:1.4,thr:4},
 monopattino:{acc:9,top:10.5,steer:2.4,hurt:1.5,thr:4},skate:{acc:4,top:7.5,steer:2.1,hurt:1.3,thr:3.5}};
function updateCarDrive(dt){
 var pl=G.pl,c=pl.car,I=G.in,P=VP[c.kind]||VP.car;
 var thr=I.fwd,st=I.right;
 if(thr>0.05){c.sp+=thr*Math.max(G.LIGHT[c.kind]?1.2:2,P.acc*(1-Math.max(0,c.sp)/P.top))*dt;}
 else if(thr<-0.05){if(c.sp>0.5)c.sp-=26*dt*-thr;else c.sp+=thr*8*dt;if(c.sp<-8)c.sp=-8;}
 else{c.sp-=Math.sign(c.sp)*Math.min(Math.abs(c.sp),3*dt)+c.sp*0.2*dt;}
 if(I.brake)c.sp*=Math.max(0,1-3.5*dt);
 var spd=Math.abs(c.sp),sr=P.steer*st*G.clamp(spd/6,0,1)/(1+spd/35)*(I.brake?1.5:1);
 var oa=c.a;c.a-=sr*Math.sign(c.sp||1)*dt;
 var nx=c.x+Math.sin(c.a)*c.sp*dt,nz=c.z+Math.cos(c.a)*c.sp*dt;
 if(G.carHit(c,nx,nz,c.a)){
  if(G.carHit(c,c.x,c.z,c.a)){c.a=oa;if(thr<-0.05||c.sp<0){c.x=nx;c.z=nz;}else{c.sp=0;}}
  else{if(Math.abs(c.sp)>P.thr)G.hurt((Math.abs(c.sp)-P.thr)*.9*P.hurt);c.sp*=-0.35;}}
 else{c.x=nx;c.z=nz;}
 carVsCars(c,dt);
 // skateboard: il pilota spinge con un piede quando acceleri
 if(c.kind==='skate'&&c.riderP){var rp=c.riderP;if(thr>0.05&&c.sp<P.top*0.95){rp.ph=(rp.ph||0)+dt*7;rp.legR.rotation.x=Math.sin(rp.ph)*0.7;}else rp.legR.rotation.x*=Math.max(0,1-dt*8);}
 // pedoni investiti
 if(spd>(G.LIGHT[c.kind]?6:3.5)){var s=Math.sin(c.a),co=Math.cos(c.a);
  for(var i=0;i<G.peds.length;i++){var p=G.peds[i];if(p.down>0)continue;
   var dx=p.x-c.x,dz=p.z-c.z;if(dx*dx+dz*dz>30)continue;
   for(var q=-1;q<=1;q+=2){var ex=c.x+s*c.off*q,ez=c.z+co*c.off*q;if(Math.hypot(p.x-ex,p.z-ez)<c.rad+0.5){p.down=G.LIGHT[c.kind]?3:4.5;if(!G.LIGHT[c.kind])G.crime(1,'Pedone investito! Ricercato');if(c.kind==='moto'){G.hurt(4);c.sp*=.8;}G.scarePeds(c.x,c.z,20);break;}}}}
 pl.x=c.x;pl.z=c.z;pl.a=c.a;}
G.updatePlayer=function(dt){
 var pl=G.pl,I=G.in,cam=G.cam;
 if(pl.crimeCool>0)pl.crimeCool-=dt;if(pl.punchT>0)pl.punchT-=dt;if(pl.hurtT>0)pl.hurtT-=dt;
 if(pl.mode==='car')updateCarDrive(dt);
 else{
  if(G.hitStatic(pl.x,pl.z,0.4)){var fs=G.freeSpot(pl.x,pl.z,0.45);pl.x=fs[0];pl.z=fs[1];}
  var fx=Math.sin(cam.yaw),fz=Math.cos(cam.yaw),rx=-fz,rz=fx,mag=Math.min(1,Math.hypot(I.fwd,I.right));
  var tvx=0,tvz=0;
  if(mag>0.05){var dx=fx*I.fwd+rx*I.right,dz=fz*I.fwd+rz*I.right,l=Math.hypot(dx,dz)||1,sp=(I.run?8.5:5.5)*Math.min(1,mag*1.15);tvx=dx/l*sp;tvz=dz/l*sp;}
  pl.vx+=(tvx-pl.vx)*Math.min(1,dt*10);pl.vz+=(tvz-pl.vz)*Math.min(1,dt*10);
  var nx=pl.x+pl.vx*dt,nz=pl.z+pl.vz*dt;
  if(!G.hitStatic(nx,pl.z,0.4)&&!carBlock(nx,pl.z))pl.x=nx;if(!G.hitStatic(pl.x,nz,0.4)&&!carBlock(pl.x,nz))pl.z=nz;
  var sp2=Math.hypot(pl.vx,pl.vz);
  if(sp2>0.5)pl.a+=G.wrap(Math.atan2(pl.vx,pl.vz)-pl.a)*Math.min(1,dt*12);
  var m=pl.model;m.g.position.set(pl.x,0,pl.z);m.g.rotation.y=pl.a;G.animPerson(m,sp2,dt,pl.punchT);
  if(pl.hp<100)pl.hp=Math.min(100,pl.hp+dt*1.5);
 }
 // ricercato
 if(pl.wanted>0&&G.t-pl.lastCrime>25){pl.wanted--;pl.lastCrime=G.t-10;if(!pl.wanted)G.msg('Non sei più ricercato',2.5);}
 policeManage(dt);
 if(pl.hp<=0)G.die();
};
function carBlock(x,z){
 for(var i=0;i<G.cars.length;i++){var c=G.cars[i];if(c.driven)continue;var dx=c.x-x,dz=c.z-z;if(dx*dx+dz*dz>16)continue;
  var s=Math.sin(c.a),co=Math.cos(c.a);
  for(var q=-1;q<=1;q+=2)if(Math.hypot(c.x+s*c.off*q-x,c.z+co*c.off*q-z)<c.rad+0.35)return true;}
 return false;}
var polT=0;
function policeManage(dt){
 polT-=dt;if(polT>0)return;polT=1;var pl=G.pl,want=pl.wanted>0?Math.min(5,pl.wanted+1):0,chasing=0,i,c;
 for(i=0;i<G.cars.length;i++)if(G.cars[i].police&&G.cars[i].chase)chasing++;
 if(want===0){for(i=0;i<G.cars.length;i++){c=G.cars[i];if(c.police&&c.chase){c.chase=false;c.ai=true;G.reroute(c);}}
  if(G.polCount<2)G.spawnPolice(false,true);return;}
 while(chasing<want){var done=false;
  for(i=0;i<G.cars.length;i++){c=G.cars[i];if(c.police&&c.ai&&!c.chase){c.chase=true;done=true;break;}}
  if(!done)G.spawnPolice(true,true);chasing++;}
}
G.die=function(){
 var pl=G.pl,loss=Math.min(pl.money,Math.round(pl.money*0.1)+20);pl.money-=loss;if(G.rob)G.rob=null;
 if(pl.mode==='car')G.toggleCar();
 pl.hp=100;pl.wanted=0;var sp1=G.freeSpot(9.6,18,0.5);pl.x=sp1[0];pl.z=sp1[1];pl.vx=pl.vz=0;G.cam.yaw=Math.PI/2;
 for(var i=0;i<G.cars.length;i++){var c=G.cars[i];if(c.police&&c.chase){c.chase=false;c.ai=true;G.reroute(c);}}
 G.msg('Arrestato! Perdi $'+loss+'. Si riparte dal bar.',4.5);if(G.onDie)G.onDie();};
// camera
G.updateCamera=function(dt){
 var pl=G.pl,cam=G.cam,c=G.camera,drive=pl.mode==='car';
 // di default la camera torna alle spalle del personaggio mentre si muove;
 // se il giocatore la gira (trascinando) resta dove l'ha messa finché la tiene e per qualche secondo dopo
 var free=!cam.hold&&G.t-cam.lastDrag>2.5;
 if(drive){var sp=Math.abs(pl.car.sp);
  if(free&&sp>2)cam.yaw+=G.wrap(pl.car.a-(pl.car.sp<0?Math.PI:0)-cam.yaw)*Math.min(1,dt*2.2);}
 else{var ws=Math.hypot(pl.vx,pl.vz),d=G.wrap(pl.a-cam.yaw);
  // non segue chi cammina verso la camera, altrimenti l'inquadratura si girerebbe di colpo
  if(free&&ws>1&&G.in.fwd>-0.2&&Math.abs(d)<2.3)cam.yaw+=d*Math.min(1,dt*(1.2+ws*0.25));}
 if(free&&(drive?Math.abs(pl.car.sp)>2:Math.hypot(pl.vx,pl.vz)>1))cam.pitch+=(0.35-cam.pitch)*Math.min(1,dt*1.5);
 var want=drive?9.5+Math.min(4,Math.abs(pl.car.sp)*.14):6;
 var ty=drive?1.5:1.6;
 var cp=Math.cos(cam.pitch),sp2=Math.sin(cam.pitch);
 var bx=-Math.sin(cam.yaw)*cp,bz=-Math.cos(cam.yaw)*cp,by=sp2;
 var f=1;for(var i=1;i<=10;i++){var t=i/10,x=pl.x+bx*want*t,y=ty+by*want*t,z=pl.z+bz*want*t;if(G.hitCam(x,y,z)){f=(i-1)/10;break;}}
 var tgt=want*f;cam.eff+=(tgt-cam.eff)*Math.min(1,dt*(tgt<cam.eff?14:3));
 c.position.set(pl.x+bx*cam.eff,ty+by*cam.eff,pl.z+bz*cam.eff);
 c.lookAt(pl.x,ty+0.2,pl.z);
 c.fov+=((drive?62+Math.min(14,Math.abs(pl.car.sp)*.5):62)-c.fov)*Math.min(1,dt*3);c.updateProjectionMatrix();
};
// missioni
G.mission={x:0,z:0,mesh:null};
G.newMission=function(){
 var pl=G.pl;for(var t=0;t<30;t++){var i=1+Math.floor(Math.random()*(G.N-1)),j=1+Math.floor(Math.random()*(G.N-1));
  G.mission.x=G.road(i);G.mission.z=G.road(j);if(Math.hypot(G.mission.x-pl.x,G.mission.z-pl.z)>110)break;}
 if(!G.mission.mesh){var g=new THREE.Group();
  var cyl=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,70,16,1,true),new THREE.MeshBasicMaterial({color:0xffd23b,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}));cyl.position.y=35;g.add(cyl);
  var ring=new THREE.Mesh(new THREE.TorusGeometry(3.2,.3,6,20),new THREE.MeshBasicMaterial({color:0xffd23b}));ring.rotation.x=Math.PI/2;ring.position.y=1;g.add(ring);G.mission.ring=ring;
  G.scene.add(g);G.mission.mesh=g;}
 G.missionDist=Math.hypot(G.mission.x-pl.x,G.mission.z-pl.z);G.mission.mesh.position.set(G.mission.x,0,G.mission.z);};
G.updateMission=function(dt){
 var m=G.mission,pl=G.pl;if(!m.mesh)return;
 if(G.story&&G.story.active){m.mesh.visible=false;return;}m.mesh.visible=true;m.ring.rotation.z+=dt*2;m.ring.position.y=1+Math.sin(G.t*3)*.3;
 var d=Math.hypot(m.x-pl.x,m.z-pl.z);
 if(d<8&&pl.mode==='car'&&!pl.car.two){var r=50+Math.round((G.missionDist||0)/4);pl.money+=r;G.msg('Consegna completata! +$'+r,3);G.newMission();}
};
