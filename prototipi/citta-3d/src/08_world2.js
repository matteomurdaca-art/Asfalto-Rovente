// Negozi, armeria, rapine, vestiti: punti di interesse (POI) sulla mappa
(function(){
var $=function(i){return document.getElementById(i);};
var HH=G.HH;
G.OUTFITS=[
 {n:'Stile di partenza',shirt:0,pants:0,p:0},{n:'Giacca nera',shirt:0x151515,pants:0x1b1b1b,p:120},
 {n:'Completo grigio',shirt:0x6b7280,pants:0x4b5563,p:200},{n:'Camicia bianca',shirt:0xf1f1f1,pants:0x2b2d42,p:150},
 {n:'Mimetica',shirt:0x4b5d3a,pants:0x3b4a2c,p:180},{n:'Tuta blu',shirt:0x1d4e89,pants:0x1d4e89,p:100},
 {n:'Camicia hawaii',shirt:0xff7b00,pants:0xf4e9c8,p:130},{n:'Smoking',shirt:0x0b0b0f,pants:0x0b0b0f,p:400}];
G.pl.outfit=0;G.pl.owned=[0];
G.applyOutfit=function(){
 var pl=G.pl,o=G.OUTFITS[pl.outfit]||G.OUTFITS[0],old=pl.model.g,vis=old.visible;
 G.scene.remove(old);
 var pm=G.makeHero({gender:pl.gender,style:pl.style,shirt:o.shirt,pants:o.pants});
 pm.g.visible=vis;pm.g.position.copy(old.position);pm.g.rotation.y=old.rotation.y;
 pl.model=pm;G.scene.add(pm.g);if(G.refreshWeaponMesh)G.refreshWeaponMesh();};
var DEF=[
 {id:'bar',type:'bar',name:'BAR SCIARRA',bi:3,bj:3,side:'W',off:0,col:0xff8a3b},
 {id:'moda1',type:'abiti',name:'MODA UOMO DONNA',bi:3,bj:3,side:'N',off:-10,col:0x3bd1ff},
 {id:'moda2',type:'abiti',name:'VESTITI & CO',bi:1,bj:4,side:'S',off:8,col:0x3bd1ff},
 {id:'armi',type:'armeria',name:'ARMERIA TONI',bi:4,bj:3,side:'W',off:0,col:0xff3b3b},
 {id:'m1',type:'market',name:'MARKET ALFA',bi:2,bj:3,side:'E',off:12,col:0x7dff6b},
 {id:'m2',type:'market',name:'MARKET BETA',bi:4,bj:1,side:'N',off:-8,col:0x7dff6b},
 {id:'m3',type:'market',name:'MARKET GAMMA',bi:1,bj:2,side:'S',off:10,col:0x7dff6b},
 {id:'m4',type:'market',name:'MARKET DELTA',bi:1,bj:0,side:'E',off:6,col:0x7dff6b},
 {id:'m5',type:'market',name:'MARKET OMEGA',bi:5,bj:4,side:'W',off:-10,col:0x7dff6b},
 {id:'gioi',type:'gioielleria',name:'GIOIELLI ORO',bi:2,bj:4,side:'W',off:6,col:0xc86bff},
 {id:'banca',type:'banca',name:'BANCA DEL LAGO',bi:4,bj:4,side:'N',off:0,col:0xffa500},
 {id:'garage',type:'garage',name:'GARAGE FERRANTE',bi:4,bj:2,side:'E',off:0,col:0xb0b0b0},
 {id:'farm',type:'farmacia',name:'FARMACIA SAN ROCCO',bi:0,bj:2,side:'E',off:4,col:0x3bff8a},
 {id:'tabac',type:'tabacchi',name:'TABACCHI N.7',bi:3,bj:1,side:'S',off:6,col:0x5fa8ff}];
var ROB={market:{min:150,max:400,w:2,t:2.5},gioielleria:{min:600,max:1000,w:3,t:4},banca:{min:2500,max:4000,w:4,t:6},farmacia:{min:250,max:550,w:2,t:3},tabacchi:{min:180,max:420,w:2,t:3},alimentari:{min:120,max:350,w:2,t:3}};
var HINT={bar:'Parla con il boss',abiti:'Entra nel negozio',armeria:'Entra nell\'armeria',market:'Entra e rapina',gioielleria:'Entra e rapina',banca:'Entra e rapina',farmacia:'Entra e rapina',alimentari:'Entra e rapina',tabacchi:'Entra e rapina',garage:'Garage della Famiglia'};
G.pois=[];G.poiById={};
function signTex(text,col){
 var c=document.createElement('canvas');c.width=512;c.height=160;var x=c.getContext('2d');
 var hex='#'+('000000'+col.toString(16)).slice(-6);
 x.fillStyle='#14141a';x.fillRect(0,0,512,160);x.fillStyle=hex;x.fillRect(0,0,512,14);x.fillRect(0,146,512,14);
 x.fillStyle='#fff';x.font='bold 66px Arial';x.textAlign='center';x.textBaseline='middle';
 var f=66;while(x.measureText(text).width>470&&f>26){f-=4;x.font='bold '+f+'px Arial';}
 x.fillText(text,256,82);
 var t=new THREE.CanvasTexture(c);return t;}
G.edgePt=function(bi,bj,side,off){var cx=G.blockC(bi),cz=G.blockC(bj);
 if(side==='W')return[cx-HH,cz+off,-1,0];if(side==='E')return[cx+HH,cz+off,1,0];
 if(side==='N')return[cx+off,cz-HH,0,-1];return[cx+off,cz+HH,0,1];};
G.buildPois=function(scene){
 DEF.forEach(function(d){
  var e=G.edgePt(d.bi,d.bj,d.side,d.off),p={id:d.id,type:d.type,name:d.name,x:e[0],z:e[1],col:d.col,cool:0};
  var g=new THREE.Group();g.position.set(p.x,0,p.z);
  var pole=new THREE.Mesh(new THREE.BoxGeometry(.22,5,.22),new THREE.MeshLambertMaterial({color:0x333840}));
  pole.position.set(e[2]*1.2,2.5,e[3]*1.2);g.add(pole);
  var sg=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.75),new THREE.MeshBasicMaterial({map:signTex(d.name,d.col),side:THREE.DoubleSide}));
  sg.position.set(e[2]*1.2,5.3,e[3]*1.2);if(e[2]===0)sg.rotation.y=Math.PI/2;g.add(sg);
  var ring=new THREE.Mesh(new THREE.TorusGeometry(2.2,.2,6,24),new THREE.MeshBasicMaterial({color:d.col}));ring.rotation.x=Math.PI/2;ring.position.y=.3;g.add(ring);
  var col=new THREE.Mesh(new THREE.CylinderGeometry(2,2,16,14,1,true),new THREE.MeshBasicMaterial({color:d.col,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide}));col.position.y=8;g.add(col);
  p.ring=ring;scene.add(g);G.pois.push(p);G.poiById[p.id]=p;});
 addMorePois(scene);};
// Altri locali in cui entrare: almeno uno su ogni lato di ogni isolato con palazzi,
// così camminando è sempre facile trovare un posto (negozi, alimentari, farmacie, tabacchi, armerie...)
var MORE={
 alimentari:{col:0x7dff6b,n:['ALIMENTARI ROSA','MINIMARKET DUE PONTI','DROGHERIA BIANCHI','SUPER 8','BOTTEGA DEL CORSO','MINIMARKET LUNA','ALIMENTARI DEL PORTO','PICCOLO MARKET','EMPORIO NOTTE','MARKET VIOLA','SPESA FACILE','ALIMENTARI FERRO']},
 farmacia:{col:0x3bff8a,n:['FARMACIA CENTRALE','FARMACIA DEL PONTE','FARMACIA LUCE','FARMACIA SANTA RITA','PARAFARMACIA VERDE']},
 tabacchi:{col:0x5fa8ff,n:['TABACCHI N.12','TABACCHI N.21','BAR TABACCHI ROMA','TABACCHI N.3','TABACCHI DEL CORVO','TABACCHI N.44']},
 abiti:{col:0x3bd1ff,n:['BOUTIQUE NERA','SARTORIA VALENTI','MODA NOTTE','JEANS & CO','ABITI DI LUSSO']},
 armeria:{col:0xff3b3b,n:['ARMERIA FALCO','ARMI E CACCIA BRUNO','ARMERIA IL MIRINO','ARMERIA SPADA','ARMERIA DEL VICOLO']},
 gioielleria:{col:0xc86bff,n:['ORO E PERLE','GIOIELLI LUNARI','OREFICERIA SOLE']}};
var ORDER=['alimentari','tabacchi','farmacia','alimentari','armeria','abiti','tabacchi','alimentari','gioielleria','farmacia','armeria','alimentari'];
function smallSign(text,col){var c=document.createElement('canvas');c.width=256;c.height=80;var x=c.getContext('2d'),hx='#'+('000000'+col.toString(16)).slice(-6);
 x.fillStyle='#14141a';x.fillRect(0,0,256,80);x.fillStyle=hx;x.fillRect(0,0,256,7);x.fillRect(0,73,256,7);
 x.fillStyle='#fff';var f=34;x.font='bold '+f+'px Arial';while(x.measureText(text).width>236&&f>12){f-=2;x.font='bold '+f+'px Arial';}
 x.textAlign='center';x.textBaseline='middle';x.fillText(text,128,41);return new THREE.CanvasTexture(c);}
var ringGeo=null,poleGeo=null,poleMat=null;
function addMorePois(scene){
 var R=G.mulberry(777),k=0,used={},types=Object.keys(MORE),cnt={};
 ringGeo=ringGeo||new THREE.TorusGeometry(1.9,.17,6,20);poleGeo=poleGeo||new THREE.BoxGeometry(.18,4.2,.18);poleMat=poleMat||new THREE.MeshLambertMaterial({color:0x333840});
 for(var bi=0;bi<G.N;bi++)for(var bj=0;bj<G.N;bj++){
  var bt=G.blockType&&G.blockType[bi+','+bj];if(bt==='park'||bt==='plaza')continue;
  ['N','E','S','W'].forEach(function(side){
   var tries=[10,-10,18,-18,3],e=null;
   for(var t=0;t<tries.length;t++){var c=G.edgePt(bi,bj,side,tries[t]),ok=true;
    for(var i=0;i<G.pois.length;i++){var q=G.pois[i];if(Math.hypot(q.x-c[0],q.z-c[1])<9){ok=false;break;}}
    if(ok){e=c;break;}}
   if(!e)return;
   var type=ORDER[k%ORDER.length];k++;var M=MORE[type];cnt[type]=(cnt[type]||0);var name=M.n[cnt[type]%M.n.length];cnt[type]++;
   var p={id:'x'+bi+bj+side,type:type,name:name,x:e[0],z:e[1],col:M.col,cool:0,extra:true};
   var g=new THREE.Group();g.position.set(p.x,0,p.z);
   var pole=new THREE.Mesh(poleGeo,poleMat);pole.position.set(e[2]*1.2,2.1,e[3]*1.2);g.add(pole);
   var sg=new THREE.Mesh(new THREE.PlaneGeometry(3.8,1.2),new THREE.MeshBasicMaterial({map:smallSign(name,M.col),side:THREE.DoubleSide}));
   sg.position.set(e[2]*1.2,4.5,e[3]*1.2);if(e[2]===0)sg.rotation.y=Math.PI/2;g.add(sg);
   var ring=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:M.col}));ring.rotation.x=Math.PI/2;ring.position.y=.3;g.add(ring);
   p.ring=ring;scene.add(g);G.pois.push(p);G.poiById[p.id]=p;});}}
// pannello negozio
G.modal=false;
G.closeModal=function(){$('shop').style.display='none';$('dlg').style.display='none';G.modal=false;};
G.openShop=function(title,build){
 G.modal=true;var box=$('shop'),list=$('shopList');box.style.display='flex';$('shopTitle').textContent=title;
 function render(){list.innerHTML='';$('shopMoney').textContent='Soldi: $ '+G.pl.money;
  build().forEach(function(it){var b=document.createElement('button');b.textContent=it.label+(it.price?'  ·  $'+it.price:'');b.disabled=!!it.off;
   if(it.off)b.style.opacity=.45;b.onclick=function(){if(it.price&&G.pl.money<it.price){G.msg('Non hai abbastanza soldi',1.5);return;}if(it.price)G.pl.money-=it.price;it.act();render();};list.appendChild(b);});}
 render();};
$('shopClose').onclick=function(){G.closeModal();};
function openClothes(){
 G.openShop('Negozio di abbigliamento',function(){var pl=G.pl;return G.OUTFITS.map(function(o,i){
  var own=pl.owned.indexOf(i)>=0;
  return{label:(pl.outfit===i?'\u2713 ':'')+o.n+(own?' (tuo)':''),price:own?0:o.p,off:pl.outfit===i,act:function(){if(pl.owned.indexOf(i)<0)pl.owned.push(i);pl.outfit=i;G.applyOutfit();}};});});}
G.armoryItems=function(){var pl=G.pl,W=pl.weapons;return[
  {label:'Mazza da baseball'+(W.mazza?' (tua)':''),price:W.mazza?0:80,off:W.mazza,act:function(){W.mazza=true;G.selectWeapon('mazza');}},
  {label:'Pistola'+(W.pistola?' (tua)':''),price:W.pistola?0:450,off:W.pistola,act:function(){W.pistola=true;pl.ammo.pistola+=24;G.selectWeapon('pistola');}},
  {label:'Fucile a pompa'+(W.fucile?' (tuo)':''),price:W.fucile?0:1300,off:W.fucile,act:function(){W.fucile=true;pl.ammo.fucile+=10;G.selectWeapon('fucile');}},
  {label:'Munizioni pistola +30 (hai '+pl.ammo.pistola+')',price:120,off:!W.pistola,act:function(){pl.ammo.pistola+=30;}},
  {label:'Cartucce fucile +12 (hai '+pl.ammo.fucile+')',price:150,off:!W.fucile,act:function(){pl.ammo.fucile+=12;}},
  {label:'Kit medico (+60 salute)',price:100,off:pl.hp>=100,act:function(){pl.hp=Math.min(100,pl.hp+60);}}];};
function openArmory(){G.openShop('Armeria Toni',G.armoryItems);}
G.usePoi=function(p){
 var pl=G.pl;
 if(p.type==='abiti'){openClothes();return;}
 if(p.type==='armeria'){if(G.enterArmory)G.enterArmory(p);else openArmory();return;}
 if(p.type==='bar'){if(G.storyTalk)G.storyTalk(p);return;}
 if(p.type==='garage'){G.msg('Il garage della Famiglia. Qui lasci le auto "calde".',2.5);return;}
 var r=ROB[p.type];if(!r)return;
 if(G.storyBlocksRob&&G.storyBlocksRob(p))return;
 if(G.t<p.cool){G.msg('Qui hai già preso tutto. Torna più tardi.',2.5);return;}
 // la rapina si fa dentro il locale (13_interni.js): cassiere remissivo, che scappa o che reagisce
 if(G.enterLocale){G.enterLocale(p);return;}
 if(G.rob)return;
 G.rob={p:p,t:r.t,r:r};G.crime(0,'');pl.crimeCool=0;G.crime(1,'Rapina in corso! Resta nel cerchio');G.scarePeds(p.x,p.z,35);};
function updateRob(dt){
 var rb=G.rob,pl=G.pl;if(!rb)return;
 if(pl.mode!=='foot'||Math.hypot(pl.x-rb.p.x,pl.z-rb.p.z)>5){G.rob=null;G.msg('Rapina annullata',2);return;}
 rb.t-=dt;G.msg('Rapina in corso... '+Math.max(0,Math.ceil(rb.t))+'s',0.5);
 if(rb.t<=0){var amt=Math.round(G.rrand(rb.r.min,rb.r.max)/10)*10;pl.money+=amt;rb.p.cool=G.t+300;pl.crimeCool=0;G.crime(rb.r.w,'Colpo riuscito! +$'+amt+'. Scappa!');
  G.scarePeds(rb.p.x,rb.p.z,50);var pp=rb.p;G.rob=null;if(G.onRob)G.onRob(pp,amt);}}
G.useE=function(){
 if(G.modal||!G.running)return;
 if(G.pl.mode==='foot'&&G.nearPoi){G.usePoi(G.nearPoi);return;}
 G.toggleCar();};
G.eLabel=function(){var pl=G.pl;if(pl.mode==='car')return pl.car.two?'Scendi':'Scendi';return G.nearPoi?'Entra':'Sali';};
G.updateWorld2=function(dt){
 var pl=G.pl,best=null,bd=3.6;
 for(var i=0;i<G.pois.length;i++){var p=G.pois[i];p.ring.rotation.z+=dt*1.5;
  var d=Math.hypot(p.x-pl.x,p.z-pl.z);if(pl.mode==='foot'&&d<bd){bd=d;best=p;}}
 G.nearPoi=best;
 var h=$('hint');
 if(best&&!G.modal){h.style.display='block';h.textContent='E · '+HINT[best.type]+' — '+best.name;}else h.style.display='none';
 updateRob(dt);};
G.drawMiniExtra=function(mx,S,pl){
 var lim=60/S*0.95;
 for(var i=0;i<G.pois.length;i++){var p=G.pois[i],dx=p.x-pl.x,dz=p.z-pl.z,dd=Math.hypot(dx,dz);
  if(dd>lim)continue;mx.fillStyle=G.storyRobbed&&G.storyRobbed(p)?'#555':'#'+('000000'+p.col.toString(16)).slice(-6);mx.fillRect(p.x-3,p.z-3,6,6);mx.strokeStyle='#000';mx.lineWidth=1;mx.strokeRect(p.x-3,p.z-3,6,6);}
 var t=G.storyTarget&&G.storyTarget();
 if(t){var dx2=t.x-pl.x,dz2=t.z-pl.z,d2=Math.hypot(dx2,dz2),tx=t.x,tz=t.z;if(d2>lim){tx=pl.x+dx2/d2*lim;tz=pl.z+dz2/d2*lim;}
  mx.fillStyle=t.red?'#ff2a2a':'#ffffff';mx.strokeStyle='#000';mx.lineWidth=1.5;mx.beginPath();mx.arc(tx,tz,5/S*(1+0.15*Math.sin(G.t*6)),0,6.283);mx.fill();mx.stroke();}};
})();
