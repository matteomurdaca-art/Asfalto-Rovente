// CICLO GIORNO/NOTTE: un giorno intero dura 2 ore reali di gioco (la pausa ferma il tempo)
(function(){
var DAY_SECONDS=7200,START=19.5,PI=Math.PI;
G.hour=START;G.DAY_SECONDS=DAY_SECONDS;
function C(h){return new THREE.Color(h);}
// fotogrammi chiave: ora, cielo (alto, medio, orizzonte), nebbia, emisfera (cielo, suolo, intensità), sole/luna (colore, intensità), controluce, bagliore all'orizzonte
function K(h,top,mid,hor,fog,hs,hg,hi,sc,si,rc,ri,gl){return {h:h,top:C(top),mid:C(mid),hor:C(hor),fog:C(fog),hs:C(hs),hg:C(hg),hi:hi,sc:C(sc),si:si,rc:C(rc),ri:ri,gl:gl};}
var NIGHT=K(0,0x03040b,0x0a0c1c,0x1a1220,0x0e1018,0x7f8fc0,0x1a1414,0.75,0xb4c4ff,0.55,0xff6a4a,0.18,0.25);
var KF=[NIGHT,
 K(5,0x03040b,0x0a0c1c,0x1a1220,0x0e1018,0x7f8fc0,0x1a1414,0.75,0xb4c4ff,0.55,0xff6a4a,0.18,0.25),
 K(6,0x1d2548,0x6b5a7a,0xe8855a,0x6c5a6a,0x9a8fb0,0x2a2022,0.8,0xffa868,0.7,0xff6a4a,0.2,1),
 K(7.5,0x3d78c8,0x8bb4e0,0xdfe6ea,0xc8d4dc,0xcfe0f5,0x4a4034,0.9,0xfff1d0,0.9,0xffd9a0,0.12,0.25),
 K(12,0x2f6fcc,0x7fb2ea,0xcfe3f4,0xcddbe6,0xdbe8f8,0x5a5446,0.95,0xffffff,1.0,0xffffff,0.05,0),
 K(17,0x3a72c0,0x9ab8dc,0xf3dcb6,0xd8cdbd,0xe4dcd0,0x4e4234,0.9,0xffd9a0,0.9,0xff9a5a,0.15,0.5),
 K(18.7,0x2a3a6e,0xa85a6e,0xff7a3c,0x8a5a58,0xb08aa0,0x2a2024,0.85,0xff8a4a,0.8,0xff5a3a,0.25,1),
 K(20,0x0f1432,0x3a2a4e,0x8a3a4a,0x2a1f2e,0x7f7fb0,0x1a1414,0.75,0xb4a0ff,0.6,0xff6a4a,0.2,0.8),
 K(21.5,0x03040b,0x0b0d1c,0x2a1620,0x0e1018,0x7f8fc0,0x1a1414,0.75,0xb4c4ff,0.55,0xff6a4a,0.18,0.3),
 K(24,0x03040b,0x0a0c1c,0x1a1220,0x0e1018,0x7f8fc0,0x1a1414,0.75,0xb4c4ff,0.55,0xff6a4a,0.18,0.25)];
var cur={top:C(0),mid:C(0),hor:C(0),fog:C(0),hs:C(0),hg:C(0),sc:C(0),rc:C(0),hi:0,si:0,ri:0,gl:0};
function sstep(x,a,b){var t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);}
function mix(h){
 var i=0;while(i<KF.length-2&&h>KF[i+1].h)i++;
 var a=KF[i],b=KF[i+1],t=sstep(h,a.h,b.h);
 ['top','mid','hor','fog','hs','hg','sc','rc'].forEach(function(k){cur[k].copy(a[k]).lerp(b[k],t);});
 ['hi','si','ri','gl'].forEach(function(k){cur[k]=a[k]+(b[k]-a[k])*t;});}

var sunDisc=null,sunHalo=null,sunDir=new THREE.Vector3(),moonDir=new THREE.Vector3(),skyT=-9,clockEl=null,lastTxt='';
function initSky(){
 if(sunDisc||!G.sky)return;
 sunDisc=new THREE.Mesh(new THREE.CircleGeometry(26,32),new THREE.MeshBasicMaterial({color:0xfff2c0,fog:false,depthWrite:false,transparent:true}));G.sky.add(sunDisc);
 var hc=document.createElement('canvas');hc.width=hc.height=128;var hx=hc.getContext('2d'),hg=hx.createRadialGradient(64,64,6,64,64,64);
 hg.addColorStop(0,'rgba(255,240,200,.9)');hg.addColorStop(.25,'rgba(255,200,120,.4)');hg.addColorStop(1,'rgba(255,160,80,0)');hx.fillStyle=hg;hx.fillRect(0,0,128,128);
 sunHalo=new THREE.Mesh(new THREE.PlaneGeometry(380,380),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(hc),transparent:true,blending:THREE.AdditiveBlending,fog:false,depthWrite:false}));G.sky.add(sunHalo);}
function skyColors(sx,sz){ // colora la cupola: gradiente verticale + bagliore verso il sole
 var g=G.sky.geometry,p=g.attributes.position,col=g.attributes.color,i,R=700,gl=cur.gl;
 var warm=new THREE.Color(0xff7a3c),tmp=new THREE.Color(),sl=Math.hypot(sx,sz)||1;sx/=sl;sz/=sl;
 for(i=0;i<p.count;i++){
  var x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=Math.max(0,y/R),xl=Math.hypot(x,z)||1;
  if(h<0.12)tmp.copy(cur.hor).lerp(cur.mid,h/0.12*0.45);else if(h<0.4)tmp.copy(cur.hor).lerp(cur.mid,0.45+(h-0.12)/0.28*0.55);else tmp.copy(cur.mid).lerp(cur.top,(h-0.4)/0.6);
  var w=Math.max(0,(x*sx+z*sz)/xl);w*=w;
  var k=gl*w*(1-sstep(h,0.02,0.3));
  if(k>0)tmp.lerp(warm,Math.min(1,k*0.85));
  col.setXYZ(i,tmp.r,tmp.g,tmp.b);}
 col.needsUpdate=true;}

G.applyDayNight=function(force){
 if(!G.sky||!G.mats||!G.sunL)return;
 initSky();
 var h=((G.hour%24)+24)%24;mix(h);
 var a=(h-6)/12*PI,el=Math.sin(a);
 sunDir.set(Math.cos(a),Math.sin(a),0.35).normalize();moonDir.set(-sunDir.x,-sunDir.y,-0.2).normalize();
 var dayF=sstep(el,-0.05,0.25),nightF=1-sstep(el,-0.1,0.16);
 // luci
 G.hemi.color.copy(cur.hs);G.hemi.groundColor.copy(cur.hg);G.hemi.intensity=cur.hi;
 G.sunL.color.copy(cur.sc);G.sunL.intensity=cur.si;
 G.sunL.position.copy(moonDir).lerp(sunDir,dayF).normalize().multiplyScalar(180);if(G.sunL.position.y<35)G.sunL.position.y=35;
 G.rimL.color.copy(cur.rc);G.rimL.intensity=cur.ri;
 // cielo e nebbia
 var sc=G.renderer&&G.sky.parent;
 G.sky.parent.background.copy(cur.hor);G.sky.parent.fog.color.copy(cur.fog);
 G.sky.parent.fog.near=60+70*dayF;G.sky.parent.fog.far=330+160*dayF;
 if(force||Math.abs(h-skyT)>0.02||h<skyT){skyT=h;skyColors(sunDir.x,sunDir.z);}
 G.stars.material.opacity=sstep(-el,0.0,0.2);G.stars.visible=G.stars.material.opacity>0.01;
 sunDisc.position.copy(sunDir).multiplyScalar(640);sunDisc.lookAt(0,0,0);sunHalo.position.copy(sunDir).multiplyScalar(630);sunHalo.lookAt(0,0,0);
 var sv=sstep(el,-0.08,0.04);sunDisc.visible=sunHalo.visible=sv>0.01;
 sunDisc.material.color.setHex(0xffa050).lerp(new THREE.Color(0xfff6d8),sstep(el,0,0.5));sunDisc.material.opacity=sv;sunHalo.material.opacity=sv*(0.9-0.5*sstep(el,0.2,0.8));
 var mp=moonDir.clone().multiplyScalar(640);G.moonMesh.position.copy(mp);G.moonMesh.lookAt(0,0,0);G.moonHalo.position.copy(mp).multiplyScalar(1.01);G.moonHalo.lookAt(0,0,0);
 var mv=sstep(-el,-0.08,0.1);G.moonMesh.material.opacity=mv;G.moonHalo.material.opacity=mv;G.moonMesh.visible=G.moonHalo.visible=mv>0.01;
 // luci della città: finestre, insegne, lampioni, fari
 var M=G.mats;
 M.bld.emissive.setScalar(0.04+0.96*nightF);M.twr.emissive.setScalar(0.04+0.96*nightF);M.shop.emissive.setScalar(0.3+0.7*nightF);
 M.glow.color.setScalar(0.18+0.82*nightF);M.pool.opacity=0.75*nightF;M.pool.visible=nightF>0.02;
 if(M.natPool){M.natPool.opacity=0.75*nightF;M.natPool.visible=nightF>0.02;}
 if(M.road){M.road.specular.setRGB(0.27,0.31,0.4).multiplyScalar(0.12+0.88*nightF);}
 if(G.beamMat)G.beamMat.opacity=0.08+0.37*nightF;
 // pioggia sottile solo di sera e di notte
 if(G.rain){G.rain.material.opacity=0.32*nightF;G.rain.visible=nightF>0.05;}
 G.nightF=nightF;G.dayF=dayF;
 // orologio
 if(clockEl){var hh=Math.floor(h),mm=Math.floor((h-hh)*60/5)*5,txt=(nightF>0.5?'\u263E ':'\u2600 ')+(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;if(txt!==lastTxt){lastTxt=txt;clockEl.textContent=txt;}}};
G.setHour=function(h){G.hour=h;G.applyDayNight(true);};

function initClock(){
 clockEl=document.createElement('div');
 clockEl.id='clk';clockEl.style.cssText='position:fixed;left:112px;top:12px;font:bold 15px Arial,sans-serif;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none;z-index:5;opacity:.9';
 document.body.appendChild(clockEl);}
var _um=G.updateMission,shown=false;
G.updateMission=function(dt){var r=_um.apply(this,arguments);
 if(!clockEl)initClock();
 if(G.running&&!G.paused)G.hour=(G.hour+dt*24/DAY_SECONDS)%24;
 clockEl.style.display=G.running&&!G.inside?'block':'none';
 try{G.applyDayNight(!shown);shown=true;}catch(e){}
 return r;};
var _es=G.extraSave;G.extraSave=function(o){if(_es)_es(o);o.hour=Math.round(G.hour*100)/100;};
var _el=G.extraLoad;G.extraLoad=function(s){if(_el)_el(s);if(typeof s.hour==='number')G.hour=s.hour;shown=false;};
var _rp=G.resetProgress;G.resetProgress=function(){if(_rp)_rp.apply(this,arguments);G.hour=START;shown=false;};
})();
