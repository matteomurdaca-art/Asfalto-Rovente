(function(){
var $=function(i){return document.getElementById(i);};
var K=G.keys,T=G.touch,tStick=null,tLook=null;
var coarse=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
G.coarse=coarse;
addEventListener('keydown',function(e){
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.code)>=0)e.preventDefault();
 K[e.code]=true;
 if(!G.running)return;
 if(e.code==='Escape'||e.code==='KeyP')G.togglePause();
 if(G.paused||G.modal)return;
 if(e.code==='KeyE')G.useE();
 if(e.code==='KeyQ')G.cycleWeapon();
 if(e.code==='Space'&&G.pl.mode==='foot')G.attack();});
addEventListener('keyup',function(e){K[e.code]=false;});
addEventListener('blur',function(){for(var k in K)K[k]=false;});
// mouse: trascina per girare la camera
var drag=false;
document.addEventListener('mousedown',function(e){if(e.target.closest&&e.target.closest('button'))return;drag=true;G.cam.hold=true;});
addEventListener('mouseup',function(){drag=false;G.cam.hold=false;});
addEventListener('mousemove',function(e){if(!drag||!G.running||G.paused)return;
 G.cam.yaw-=e.movementX*0.005;G.cam.pitch=G.clamp(G.cam.pitch+e.movementY*0.004,0.05,1.25);G.cam.lastDrag=G.t;});
// touch
function inBtn(t){return t.target&&t.target.closest&&t.target.closest('button');}
document.addEventListener('touchstart',function(e){
 if(!G.running||G.paused||G.modal)return;
 var onUI=false;
 for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];if(inBtn(t)){onUI=true;continue;}
  if(t.clientX<innerWidth*0.5&&tStick===null){tStick={id:t.identifier,x:t.clientX,y:t.clientY};var b=$('stick');b.style.display='block';b.classList.add('on');b.classList.remove('rest');b.style.left=(t.clientX-50)+'px';b.style.top=(t.clientY-50)+'px';$('knob').style.transform='translate(0,0)';}
  else if(t.clientX>=innerWidth*0.5&&tLook===null){tLook={id:t.identifier,x:t.clientX,y:t.clientY};G.cam.hold=true;}}
 if(!onUI)e.preventDefault();},{passive:false});
document.addEventListener('touchmove',function(e){
 if(G.modal||(!tStick&&!tLook))return;
 for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];
  if(tStick&&t.identifier===tStick.id){var dx=(t.clientX-tStick.x)/45,dy=(t.clientY-tStick.y)/45,l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}T.x=dx;T.y=-dy;$('knob').style.transform='translate('+dx*35+'px,'+dy*35+'px)';}
  else if(tLook&&t.identifier===tLook.id){G.cam.yaw-=(t.clientX-tLook.x)*0.0065;G.cam.pitch=G.clamp(G.cam.pitch+(t.clientY-tLook.y)*0.0045,0.05,1.25);tLook.x=t.clientX;tLook.y=t.clientY;G.cam.lastDrag=G.t;}}
 e.preventDefault();},{passive:false});
function tEnd(e){for(var i=0;i<e.changedTouches.length;i++){var t=e.changedTouches[i];
 if(tStick&&t.identifier===tStick.id){tStick=null;T.x=0;T.y=0;if(G.stickRest)G.stickRest();else $('stick').style.display='none';}
 if(tLook&&t.identifier===tLook.id){tLook=null;G.cam.hold=false;}}}
document.addEventListener('touchend',tEnd);document.addEventListener('touchcancel',tEnd);
G.pollInput=function(){
 var f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+T.y,r=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+T.x;
 var I=G.in;I.fwd=G.clamp(f,-1,1);I.right=G.clamp(r,-1,1);I.run=(K.ShiftLeft||K.ShiftRight||Math.hypot(T.x,T.y)>0.92)?1:0;I.brake=(G.pl.mode==='car'&&K.Space)?1:0;};
// salvataggio
var SK='cittaadulta-save-v1';
G.save=function(){try{var p=G.pl;var o={money:p.money,hp:p.hp,x:p.mode==='car'?p.car.x+3:p.x,z:p.z};if(G.extraSave)G.extraSave(o);localStorage.setItem(SK,JSON.stringify(o));}catch(e){}};
G.loadSave=function(){try{var s=localStorage.getItem(SK);return s?JSON.parse(s):null;}catch(e){return null;}};
// menu
G.showMenu=function(mode,extra){
 var m=$('menu');m.style.display='flex';var save=G.loadSave();
 var isMain=mode==='main';m.className=isMain?'main':'';
 $('mKick').style.display=$('mRoad').style.display=isMain?'block':'none';
 if(isMain){$('mTitle').className='big';$('mTitle').innerHTML='<span>Asfalto</span><span class="b2">Rovente</span>';}
 else{$('mTitle').className='';$('mTitle').textContent=mode==='pause'?'Pausa':'Arrestato!';}
 $('mSub').textContent=mode==='dead'?'La polizia ti ha fermato. Hai perso $'+extra+'.':mode==='pause'?'Il gioco è fermo.':'Gioco per adulti, violenza stilizzata. Nomi e grafiche originali.';
 $('bResume').style.display=mode==='pause'?'block':'none';
 $('bCont').style.display=(mode==='main'&&save)?'block':'none';
 $('bNew').style.display=(mode==='main'||mode==='dead')?'block':'none';
 $('bNew').textContent=mode==='dead'?'Riprova':'Nuova partita';
 $('bExit').style.display=mode==='pause'?'block':'none';
 $('mHelp').style.display='none';$('bHelp').style.display=mode==='pause'?'none':'block';};
$('bHelp').onclick=function(){var h=$('mHelp');h.style.display=h.style.display==='block'?'none':'block';};
G.hideMenu=function(){$('menu').style.display='none';};
G.togglePause=function(){if(!G.running)return;G.paused=!G.paused;if(G.paused)G.showMenu('pause');else G.hideMenu();};
G.exitToMenu=function(){if(G.running)G.save();G.running=false;G.paused=false;G.showMenu('main');};
$('bPause').onclick=function(){G.togglePause();};
$('bBack').onclick=function(){G.exitToMenu();};
$('bResume').onclick=function(){G.togglePause();};
$('bExit').onclick=function(){G.exitToMenu();};
$('bNew').onclick=function(){G.startGame(false);};
$('bCont').onclick=function(){G.startGame(true);};
if(coarse){$('touchUI').style.display='block';}
// HUD
var hudT=0;
G.updateHUD=function(dt){
 var pl=G.pl;
 if(G.msgT>0){G.msgT-=dt;if(G.msgT<=0)$('msg').style.display='none';}
 hudT-=dt;if(hudT<=0){hudT=0.1;
  $('money').textContent='$ '+pl.money;$('hpin').style.width=Math.max(0,pl.hp)+'%';
  var st='';for(var i=0;i<5;i++)st+=i<pl.wanted?'\u2605':'\u2606';$('stars').textContent=st;$('stars').style.color=pl.wanted?'#ffd23b':'#aaa';
  $('speed').textContent=pl.mode==='car'?Math.round(Math.abs(pl.car.sp)*3.6)+' km/h':'';
  var d=Math.round(Math.hypot(G.mission.x-pl.x,G.mission.z-pl.z));
  var stx=G.storyText&&G.storyText();
  $('mission').textContent=stx||(pl.mode==='car'?'Consegna: raggiungi il punto giallo ('+d+' m)':'Prendi un\'auto (E vicino a un\'auto) e vai al punto giallo ('+d+' m)');
  $('wpn').textContent=G.weaponLabel?G.weaponLabel():'';
  placeMission();}
};
// se lo schermo è stretto e il testo dell'obiettivo finirebbe sotto Indietro/Pausa o sui soldi, va sotto i soldi a sinistra
function placeMission(){
 var m=$('mission'),tb=$('topbtn').getBoundingClientRect(),hd=$('hud').getBoundingClientRect(),low=m.classList.contains('low');
 if(low){m.classList.remove('low');m.style.top='';}
 var r=m.getBoundingClientRect(),hit=r.right>tb.left-6||r.left<hd.right+6;
 if(hit){m.classList.add('low');m.style.top=Math.round(hd.bottom+6)+'px';}
 // i messaggi vanno sotto l'obiettivo (e sotto la minimappa, se è in alto) per non coprirli
 var mn=$('mini').getBoundingClientRect(),y=hit?m.getBoundingClientRect().bottom:0;if(hit&&mn.top<200)y=Math.max(y,mn.bottom);
 $('msg').style.top=hit?Math.round(y+6)+'px':'';}
// minimappa
var mc=$('mini'),mx=mc.getContext('2d');
G.drawMini=function(){
 var pl=G.pl,W=mc.width,cx=W/2,S=1.25;
 mx.clearRect(0,0,W,W);mx.save();mx.beginPath();mx.arc(cx,cx,cx-2,0,6.283);mx.clip();
 mx.fillStyle='#202327';mx.fillRect(0,0,W,W);
 mx.translate(cx,cx);mx.rotate(G.cam.yaw-Math.PI);mx.scale(S,S);mx.translate(-pl.x,-pl.z);
 mx.drawImage(G.mapCanvas,-G.MH,-G.MH);
 var i,o;mx.fillStyle='#e8e8e8';
 for(i=0;i<G.peds.length;i++){o=G.peds[i];if(Math.abs(o.x-pl.x)<90&&Math.abs(o.z-pl.z)<90){mx.fillRect(o.x-1,o.z-1,2,2);}}
 for(i=0;i<G.cars.length;i++){o=G.cars[i];if(o.driven)continue;if(Math.abs(o.x-pl.x)>90||Math.abs(o.z-pl.z)>90)continue;
  mx.fillStyle=o.police?(o.chase&&Math.floor(G.t*4)%2?'#ff4040':'#4aa3ff'):(o.parked?'#7d8a99':'#c9d1d9');mx.fillRect(o.x-1.6,o.z-1.6,3.2,3.2);}
 var m=G.mission,dx=m.x-pl.x,dz=m.z-pl.z,dd=Math.hypot(dx,dz),lim=60/S*0.95,mxp=m.x,mzp=m.z;
 if(dd>lim){mxp=pl.x+dx/dd*lim;mzp=pl.z+dz/dd*lim;}
 if(m.mesh&&m.mesh.visible){mx.fillStyle='#ffd23b';mx.beginPath();mx.arc(mxp,mzp,4.5/S*(1+0.15*Math.sin(G.t*5)),0,6.283);mx.fill();}
 if(G.drawMiniExtra)G.drawMiniExtra(mx,S,pl);
 mx.restore();
 mx.save();mx.translate(cx,cx);mx.fillStyle='#ff3b3b';mx.strokeStyle='#fff';mx.lineWidth=1.5;mx.beginPath();mx.moveTo(0,-8);mx.lineTo(6,6);mx.lineTo(0,3);mx.lineTo(-6,6);mx.closePath();mx.fill();mx.stroke();mx.restore();
 mx.strokeStyle='rgba(255,255,255,.7)';mx.lineWidth=2;mx.beginPath();mx.arc(cx,cx,cx-2,0,6.283);mx.stroke();
};
})();
