// Capitolo 12 "Le ali di Duchessa" (primo volo, anelli, consegna) e capitolo 13 "Il casinò" (tetto, caveau, inseguimento aereo).
(function(){
var NAT=G.NAT,S=G.story,pl=G.pl;
function inHeli(){return pl.mode==='car'&&pl.car&&pl.car.heli;}
function gy(c){return G.heliGround(c.x,c.z);}
function agl(c){return c.alt-gy(c);}
// elicottero da usare: quello che guidi, altrimenti quello dell'eliporto
function theHeli(){return inHeli()?pl.car:G.ensurePadHeli();}
function landed(c,x,z,r){return inHeli()&&pl.car===c&&agl(c)<0.45&&Math.hypot(c.x-x,c.z-z)<r&&Math.abs(c.sp)<4;}
function discTex(txt,bg,fg){var cv=document.createElement('canvas');cv.width=cv.height=256;var x=cv.getContext('2d');
 x.fillStyle=bg;x.beginPath();x.arc(128,128,124,0,7);x.fill();x.strokeStyle=fg;x.lineWidth=10;x.beginPath();x.arc(128,128,112,0,7);x.stroke();
 x.fillStyle='#f2f2f2';x.font='bold 150px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,136);return new THREE.CanvasTexture(cv);}
function padAt(x,y,z,tex,r){var m=new THREE.Mesh(new THREE.CircleGeometry(r||5.2,32),new THREE.MeshBasicMaterial({map:tex,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
 m.rotation.x=-Math.PI/2;m.position.set(x,y,z);G.scene.add(m);return m;}

// ---------- capitolo 12 ----------
var RINGS=[[3,3,32],[4,3,42],[4,4,52],[3,4,42],[2,4,34],[2,3,30]];
var FARM={x:300,z:0,name:'CASCINA',col:0x6ccf5a,built:false};
function buildFarm(){if(FARM.built)return;FARM.built=true;
 padAt(FARM.x,0.15,FARM.z,discTex('H','#2d4a22','#f2f2f2'),5.6);
 var b=new G.Batch();b.box(FARM.x+9,1.8,FARM.z+3,7,3.6,5,0x8a3a2a);b.spire(FARM.x+9,3.6,FARM.z+3,6,3.2,0x4a2a1c);
 b.meshes(new THREE.MeshLambertMaterial({vertexColors:true})).forEach(function(m){G.scene.add(m);});
 G.addBox&&0;}
var h12={ph:'board',n:0,rings:[],t:0};
function mkRings(){
 if(h12.rings.length)return;
 RINGS.forEach(function(r,i){
  var m=new THREE.Mesh(new THREE.TorusGeometry(7,0.55,8,28),new THREE.MeshBasicMaterial({color:0xffd23b,transparent:true,opacity:0.9,fog:false}));
  m.position.set(G.road(r[0]),r[2],G.road(r[1]));m.rotation.y=(i%2)?Math.PI/2:0;G.scene.add(m);h12.rings.push(m);});}
function killRings(){h12.rings.forEach(function(m){G.scene.remove(m);});h12.rings=[];}
S.ext.heli12={
 begin:function(){h12.ph='board';h12.n=0;h12.t=0;G.ensurePadHeli();killRings();},
 target:function(){
  if(h12.ph==='board'){var p=G.buildHeliPad();return{x:p.x,z:p.z,name:'ELIPORTO',col:0xf2c500};}
  if(h12.ph==='rings'){if(!inHeli()){var h=theHeli();return{x:h.x,z:h.z,name:'ELICOTTERO',col:0xf2c500};}var r=RINGS[h12.n];return{x:G.road(r[0]),z:G.road(r[1]),name:'ANELLO '+(h12.n+1)+'/'+RINGS.length,col:0xffd23b};}
  if(h12.ph==='land'){var q=G.heliPad;return{x:q.x,z:q.z,name:'ELIPORTO',col:0xf2c500};}
  return{x:FARM.x,z:FARM.z,name:'CASCINA',col:0x6ccf5a};},
 text:function(){
  if(h12.ph==='board')return 'Raggiungi l\'ELIPORTO e sali sull\'elicottero (E). R sale, F scende';
  if(!inHeli()&&h12.ph!=='board')return 'Risali sull\'elicottero per continuare (E)';
  if(h12.ph==='rings'){var c=pl.car;return 'Passa dentro gli anelli gialli: '+h12.n+'/'+RINGS.length+' · quota '+Math.round(c.alt)+' m';}
  if(h12.ph==='land')return 'Atterra sull\'H dell\'eliporto, piano (F per scendere)';
  return 'Consegna il pacco alla CASCINA: vola a est e atterra sull\'H verde';},
 update:function(dt){
  var c=inHeli()?pl.car:null;
  mkRings();
  if(h12.ph==='board'){if(c){h12.ph='rings';G.msg(G.coarse?'Quota! Tieni premuto Su':'Quota! Tieni premuto R per salire',3);}return;}
  if(c&&c.crashed){}
  if(h12.ph==='rings'){
   h12.rings.forEach(function(m,i){m.material.opacity=i===h12.n?0.95:(i<h12.n?0.0:0.35);m.visible=i>=h12.n;m.rotation.z+=0;});
   if(!c)return;
   var r=RINGS[h12.n],d=Math.hypot(c.x-G.road(r[0]),c.alt+0.8-r[2],c.z-G.road(r[1]));
   if(d<8.5){h12.n++;if(G.sfx)G.sfx('cash');G.msg('Anello '+h12.n+'/'+RINGS.length,1.6);
    if(h12.n>=RINGS.length){killRings();h12.ph='land';G.msg('Bravo! Ora atterra all\'eliporto',3.5);}}
   return;}
  if(h12.ph==='land'){
   var q=G.heliPad;if(c&&landed(c,q.x,q.z,8)){h12.ph='farm';buildFarm();G.msg('Pacco caricato: portalo alla cascina, a est',4);}
   return;}
  if(h12.ph==='farm'){
   if(c&&landed(c,FARM.x,FARM.z,9)){pl.money+=2200;G.msg('Pacco consegnato: +$2200',4);S.advance();}}},
 clean:function(){killRings();}};
G.STORY.push({title:'Le ali di Duchessa',retry:0,brief:[
 'Duchessa è la più brava con i motori che conosca, e ha un elicottero nascosto nell\'eliporto della città. Dice che chi non sa volare è un pedone con troppa fantasia.',
 'Ti insegna in cinque minuti: R per salire, F per scendere, W e S avanti e indietro, A e D per girare. Sul telefono i tasti Su e Giù sono a destra, il joystick a sinistra.',
 'La prova è semplice: passa dentro gli anelli gialli sopra la città, torna a posarti sull\'H, poi porta un pacco a una cascina a est. Se tocchi un palazzo, scendi più in fretta di quanto vorresti.',
 'Con l\'elicottero la polizia ti vede da lontano ma non ti raggiunge: dall\'alto, le volanti non possono fare nulla.'],
 steps:[
 {t:'heli12',txt:'Impara a volare',hint:function(where,t,K){return 'L\'eliporto (H gialla) è '+where+'. Sali con '+K('Esali')+', poi tieni premuto R: quando sei a 25-30 m vai avanti con W e gira con A/D. Per atterrare tieni premuto F sopra l\'H e rallenta.';}},
 {t:'say',who:'Duchessa',txt:'Non male per uno che fino a ieri guidava il camion. Adesso sai volare: tieniti pronto, perché Salvo ha un lavoro dove l\'elicottero serve davvero.'}]});

// ---------- capitolo 13: il casinò ----------
var CAS=null;
var _hg=G.heliGround;G.heliGround=function(x,z){var r=_hg(x,z);if(G.decks)for(var i=0;i<G.decks.length;i++){var d=G.decks[i];if(Math.abs(x-d.x)<d.hx&&Math.abs(z-d.z)<d.hz&&d.h>r)r=d.h;}return r;};
function buildCasino(){
 if(CAS)return CAS;
 var best=null;G.solids.forEach(function(s){if(!best||s.h>best.h)best=s;});
 var tx=(best.x0+best.x1)/2,h=best.h,cx=tx,cz=best.z0-12;
 CAS={x:cx,z:cz,h:h};
 // pista di atterraggio a sbalzo sul lato della torre (il tetto ha la guglia)
 G.decks=G.decks||[];G.decks.push({x:cx,z:cz,hx:9,hz:9,h:h});
 padAt(cx,h+0.14,cz,discTex('H','#3a1c1c','#d9a838'),5.6);
 var b=new G.Batch();
 b.box(cx,h-0.6,cz+0.5,18,1.2,18,0x2b2b33);
 b.box(cx,h+0.45,cz-9,18,0.9,0.25,0xd9a838);b.box(cx-9,h+0.45,cz,0.25,0.9,18,0xd9a838);b.box(cx+9,h+0.45,cz,0.25,0.9,18,0xd9a838);
 b.beam([cx-8,h-1.2,best.z0],[cx-8,h-14,cz-8],0.5,0x2b2b33);b.beam([cx+8,h-1.2,best.z0],[cx+8,h-14,cz-8],0.5,0x2b2b33);
 b.beam([cx-8,h-14,cz-8],[cx-8,h-1.2,cz-8],0.5,0x2b2b33);b.beam([cx+8,h-14,cz-8],[cx+8,h-1.2,cz-8],0.5,0x2b2b33);
 var cv=document.createElement('canvas');cv.width=512;cv.height=128;var x=cv.getContext('2d');
 x.fillStyle='#14080a';x.fillRect(0,0,512,128);x.strokeStyle='#ffd23b';x.lineWidth=8;x.strokeRect(6,6,500,116);
 x.fillStyle='#ffd23b';x.font='bold 64px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('CASINÒ AURORA',256,66);
 var sg=new THREE.Mesh(new THREE.PlaneGeometry(14,3.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide,fog:false}));
 sg.position.set(cx,h+4.2,best.z0-0.6);sg.rotation.y=Math.PI;G.scene.add(sg);
 b.meshes(new THREE.MeshLambertMaterial({vertexColors:true})).forEach(function(m){G.scene.add(m);});
 return CAS;}
var ph13=null;
function spawnPolHeli(){
 var a=Math.random()*6.28,x=pl.x+Math.cos(a)*190,z=pl.z+Math.sin(a)*190;
 var c=G.spawnHeli(x,z,0,0x14307a);c.pol=true;c.keep=true;c.alt=90;c.rot=1;c.shot=0;c.far=0;ph13=c;return c;}
function polAI(c,dt){
 var dx=pl.x-c.x,dz=pl.z-c.z,d=Math.hypot(dx,dz),pa=pl.mode==='car'?(pl.car.alt||0):G.heliGround(pl.x,pl.z);
 var want=d>26?Math.min(26,(d-20)*1.1+4):Math.max(0,(d-12)*0.6);
 c.sp+=(want-c.sp)*Math.min(1,dt*1.5);
 var ta=Math.atan2(dx,dz);c.a+=G.wrap(ta-c.a)*Math.min(1,dt*2.2);
 c.x+=Math.sin(c.a)*c.sp*dt;c.z+=Math.cos(c.a)*c.sp*dt;
 var g=G.heliGround(c.x,c.z),ty=d>70?Math.max(g+12,Math.max(pa+8,60)):Math.max(g+9,pa+7);
 c.alt+=(ty-c.alt)*Math.min(1,dt*0.9);
 c.bank=G.wrap(ta-c.a)*0.3;c.pitchV=c.sp/26*0.18;
 if(d<48){c.shot-=dt;if(c.shot<=0){c.shot=1.0+Math.random()*0.4;if(Math.random()<0.42){if(G.sfx)G.sfx('shot');G.hurt(4);}}}
 if(d>160)c.far+=dt;else c.far=0;}
var c13={ph:'board',t:0,vault:0,pol:null};
S.ext.casino={
 begin:function(){buildCasino();c13.ph='board';c13.t=0;c13.vault=0;G.ensurePadHeli();},
 target:function(){
  if(c13.ph==='board'){var p=G.buildHeliPad();return{x:p.x,z:p.z,name:'ELIPORTO',col:0xf2c500};}
  if(c13.ph==='roof'){return{x:CAS.x,z:CAS.z,name:'CASINÒ AURORA',col:0xffd23b};}
  if(c13.ph==='vault')return{x:CAS.x,z:CAS.z,name:'CAVEAU',col:0xffd23b};
  var g=G.poiById.garage;return{x:g.x,z:g.z,name:'GARAGE FERRANTE',col:0xb0b0b0};},
 text:function(){
  if(c13.ph==='board')return 'Sali sull\'elicottero all\'ELIPORTO (E)';
  if(c13.ph==='roof')return 'Atterra sull\'H dorata, sulla pista a sbalzo del CASINÒ AURORA (la torre più alta)';
  if(c13.ph==='vault')return 'Resta sul tetto mentre aprono il caveau: '+Math.max(0,Math.ceil(14-c13.vault))+'s';
  return 'Scappa dall\'elicottero della polizia: atterra al GARAGE FERRANTE';},
 update:function(dt){
  var c=inHeli()?pl.car:null;
  if(ph13&&G.cars.indexOf(ph13)>=0)polAI(ph13,dt);
  if(c13.ph==='board'){if(c){c13.ph='roof';G.msg('Il casinò è la torre più alta: atterra sul tetto',3.5);}return;}
  if(c13.ph==='roof'){
   if(!c)return;
   if(landed(c,CAS.x,CAS.z,9)){c13.ph='vault';c13.vault=0;c13.heliOn=false;
    if(G.crime)G.crime(3,'Allarme al casinò!');else pl.wanted=Math.max(pl.wanted,3);
    if(G.sfx)G.sfx('alarm');G.msg('Allarme! La polizia sta arrivando: aspetta che aprano il caveau',4);}
   return;}
  if(c13.ph==='vault'){
   if(!c||agl(c)>2.5||Math.hypot(c.x-CAS.x,c.z-CAS.z)>13){c13.vault=Math.max(0,c13.vault-dt*2);if(c&&c13.vault>0)G.msg('Torna sul tetto, il caveau sta ancora aprendo',1.2);}
   else c13.vault+=dt;
   if(!ph13&&c13.vault>6){spawnPolHeli();G.msg('Elicottero della polizia in arrivo!',3);}
   if(c13.vault>=14){pl.money+=6000;if(G.sfx)G.sfx('cash');G.msg('Caveau svuotato: +$6000. Decolla e scappa!',4);c13.ph='escape';c13.t=0;if(!ph13)spawnPolHeli();}
   return;}
  if(c13.ph==='escape'){
   var g=G.poiById.garage;
   if(c&&landed(c,g.x,g.z,10)){c13.ph='done';c13.t=0;if(ph13){G.msg('Atterrato! L\'elicottero della polizia perde il contatto',3.5);}}
   if(ph13&&ph13.far>6){G.removeHeli(ph13);ph13=null;G.msg('Hai seminato l\'elicottero',3);}
   return;}
  if(c13.ph==='done'){c13.t+=dt;if(c13.t>2.5){S.advance();}}},
 clean:function(){if(ph13){if(G.cars.indexOf(ph13)>=0)G.removeHeli(ph13);ph13=null;}}};
G.STORY.push({title:'Il casinò',retry:0,brief:[
 'Il Casinò Aurora è la torre più alta della città. Il caveau è in cima, perché i suoi proprietari amano guardare tutti dall\'alto. Peccato che anche l\'elicottero guardi dall\'alto.',
 'Sul tetto c\'è un\'eliporto privato. Atterra lì, e il caveau si apre da solo dopo qualche secondo: noi abbiamo comprato un tecnico che lo sblocca da dentro.',
 'Appena tocchi il tetto parte l\'allarme: la polizia ha un elicottero che ti ronzerà intorno e ogni tanto spara. Resta sul tetto finché non senti il segnale, poi decolla e porta tutto al garage.',
 'Vola basso tra i palazzi: lì l\'elicottero della polizia fa fatica a stare dietro. Se ti stacca da terra un colpo, non fermarti.'],
 steps:[
 {t:'casino',txt:'Il colpo al casinò',hint:function(where,t,K){return 'La torre del casinò è la più alta, '+where+'. Sali con R fino a superare il tetto, atterra sull\'H dorata e aspetta 14 secondi. Poi decolla e vola al garage: se ti perdono di vista per qualche secondo ti lasciano in pace.';}},
 {t:'clean',txt:'Semina la polizia'},
 {t:'say',who:'Salvo',txt:'Seimila dollari in contanti e nessun morto: a Don Aurelio piace questo genere di lavoro. Poi ti dico una cosa che non ti piacerà: un testimone vuole parlare con la polizia, e noi vogliamo che arrivi in tribunale in forma.'}]});
})();
