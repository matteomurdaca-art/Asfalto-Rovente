// Fucile di precisione con mirino: tasto Z (o pulsante "Mirino" sul telefono) per zoomare.
(function(){
var pl=G.pl,cam=G.cam,Z={on:false,py:null,pp:null,rt:0};
function can(){return pl.mode==='foot'&&pl.weapon==='cecchino'&&G.running&&!G.modal;}
G.zoomOn=function(){return Z.on;};
function setOn(v){Z.on=v;Z.py=null;ov.style.display=v?'block':'none';if(pl.model)pl.model.g.visible=!v;}
function toggle(){if(!can()){if(Z.on)setOn(false);return;}setOn(!Z.on);}
// mirino a schermo
var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:3;pointer-events:none;display:none';
ov.innerHTML='<div style="position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px 0 0 -75px;border:2px solid rgba(255,255,255,.55);border-radius:50%"></div>'+
 '<div style="position:absolute;left:50%;top:50%;width:2px;height:190px;margin:-95px 0 0 -1px;background:rgba(255,40,40,.75)"></div>'+
 '<div style="position:absolute;left:50%;top:50%;width:190px;height:2px;margin:-1px 0 0 -95px;background:rgba(255,40,40,.75)"></div>'+
 '<div style="position:absolute;inset:0;box-shadow:inset 0 0 160px 60px rgba(0,0,0,.6)"></div>';
document.body.appendChild(ov);
var btn=document.createElement('button');btn.id='bZoom';btn.textContent='Mirino';
btn.style.cssText='position:fixed;right:12px;bottom:calc(var(--ctlH,150px) + 12px);z-index:6;display:none;width:74px;height:50px;border-radius:14px;background:rgba(30,30,38,.8);color:#fff;border:2px solid rgba(255,255,255,.6);font:bold 14px sans-serif;touch-action:none';
document.body.appendChild(btn);
function press(e){e.preventDefault();e.stopPropagation();toggle();}
btn.addEventListener('touchstart',press,{passive:false});btn.addEventListener('mousedown',press);
addEventListener('keydown',function(e){if(e.code==='KeyZ'&&!e.repeat)toggle();});
// camera ad altezza occhi, FOV stretto, rotazione più lenta
var _uc=G.updateCamera;
G.updateCamera=function(dt){
 if(Z.on&&!can())setOn(false);
 btn.style.display=(pl.weapon==='cecchino'&&pl.mode==='foot'&&G.running&&!G.modal&&!G.paused)?'block':'none';
 btn.style.background=Z.on?'#ffd23b':'rgba(30,30,38,.8)';btn.style.color=Z.on?'#111':'#fff';
 if(!Z.on){_uc.call(this,dt);return;}
 if(Z.py!==null){cam.yaw=Z.py+(cam.yaw-Z.py)*0.32;cam.pitch=Z.pp+(cam.pitch-Z.pp)*0.32;}
 cam.pitch=G.clamp(cam.pitch,0.05,1.25);Z.py=cam.yaw;Z.pp=cam.pitch;cam.lastDrag=G.t;
 var c=G.camera,ey=1.75,dx=Math.sin(cam.yaw),dz=Math.cos(cam.yaw);
 c.position.set(pl.x+dx*0.1,ey,pl.z+dz*0.1);
 c.lookAt(pl.x+dx*60,ey+(0.35-cam.pitch)*40,pl.z+dz*60);
 c.fov+=(13-c.fov)*Math.min(1,dt*8);c.updateProjectionMatrix();
 pl.a=cam.yaw;};
// armeria: fucile di precisione
var _items=G.armoryItems;
G.armoryItems=function(){
 var a=_items?_items():[],W=pl.weapons;
 a.push({label:'Fucile di precisione'+(W.cecchino?' (tuo)':'')+' - mirino con zoom (tasto Z)',price:W.cecchino?0:2500,off:W.cecchino,act:function(){W.cecchino=true;pl.ammo.cecchino=(pl.ammo.cecchino||0)+6;G.selectWeapon('cecchino');}});
 a.push({label:'Munizioni di precisione +6 (hai '+(pl.ammo.cecchino||0)+')',price:220,off:!W.cecchino,act:function(){pl.ammo.cecchino=(pl.ammo.cecchino||0)+6;}});
 return a;};
})();
