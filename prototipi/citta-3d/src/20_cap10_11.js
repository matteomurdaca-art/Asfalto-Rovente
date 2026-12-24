// Capitolo 10 "Il contratto" (omicidio a pagamento in silenzio) e capitolo 11 "Su ordinazione" (auto di lusso).
(function(){
var NAT=G.NAT,S=G.story,pl=G.pl;
function PT(q){return{x:q.x,z:q.z,name:q.name,col:q.col};}

// ---------- la terrazza del ristorante "La Gondola", in una piazza della città ----------
var terr=null;
function plazaBlock(){
 var best=null,bd=1e9,k;
 for(k in G.blockType){if(G.blockType[k]!=='plaza')continue;var p=k.split(','),cx=G.blockC(+p[0]),cz=G.blockC(+p[1]),d=Math.hypot(cx,cz);if(d<bd){bd=d;best={cx:cx,cz:cz};}}
 if(!best)for(k in G.blockType){if(G.blockType[k]!=='park')continue;var q=k.split(',');best={cx:G.blockC(+q[0]),cz:G.blockC(+q[1])};break;}
 return best||{cx:0,cz:0};}
function buildTerrace(){
 if(terr)return terr;
 var B=plazaBlock(),cx=B.cx,cz=B.cz-14,b=new G.Batch(),i;
 terr={cx:cx,cz:cz};
 // pedana di legno
 b.box(cx,0.2,cz,30,0.12,9,0x6b4a2e);
 // ringhiera bassa sui lati
 b.box(cx,0.32,cz-4.6,30,0.9,0.12,0x2a1c12);b.box(cx-15.1,0.32,cz,0.12,0.9,9,0x2a1c12);b.box(cx+15.1,0.32,cz,0.12,0.9,9,0x2a1c12);
 // tavoli con ombrellone
 [-10,-5,0,5,10].forEach(function(tx){
  b.box(cx+tx,0.32,cz,0.12,0.8,0.12,0x2a2a2a);b.box(cx+tx,1.1,cz,1.3,0.07,1.3,0xf2efe6);
  b.beam([cx+tx,0.32,cz],[cx+tx,2.9,cz],0.07,0x3a2a1c);
  b.spire(cx+tx,2.9,cz,3.4,0.7,tx%10===0?0x8a1c1c:0xe8e0c8);
  [-1,1].forEach(function(s){b.box(cx+tx+s*1.1,0.32,cz,0.45,0.5,0.45,0x3a2a1c);b.box(cx+tx+s*1.1,0.85,cz,0.45,0.1,0.45,0x3a2a1c);});
  G.addCircle(cx+tx,cz,0.85);});
 // insegna
 var cv=document.createElement('canvas');cv.width=512;cv.height=96;var x=cv.getContext('2d');
 x.fillStyle='#1a0e0a';x.fillRect(0,0,512,96);x.strokeStyle='#d9a838';x.lineWidth=6;x.strokeRect(6,6,500,84);
 x.fillStyle='#ffd98a';x.font='bold 46px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('RISTORANTE LA GONDOLA',256,50);
 var sg=new THREE.Mesh(new THREE.PlaneGeometry(9,1.7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));
 sg.position.set(cx,3.6,cz-4.7);G.scene.add(sg);
 b.box(cx-4.6,0.2,cz-4.7,0.2,3.0,0.2,0x2a1c12);b.box(cx+4.6,0.2,cz-4.7,0.2,3.0,0.2,0x2a1c12);
 b.meshes(new THREE.MeshLambertMaterial({vertexColors:true})).forEach(function(m){G.scene.add(m);});
 return terr;}

// ---------- capitolo 10: il contratto ----------
var c10={alarm:false,vip:null,t:0};
G.onFoeAlarm=function(f){if(S.cur&&S.cur.t==='contract'){c10.alarm=true;if(c10.vip&&c10.vip.down<=0){c10.vip.st='alert';c10.vip.flee=true;}}};
S.ext.contract={
 begin:function(){
  var T=buildTerrace(),cx=T.cx,cz=T.cz;c10.alarm=false;G.foeCop=false;
  c10.vip=G.spawnFoe({role:'vip',look:'vip',x:cx,z:cz+0.2,a:Math.PI,hp:68,vip:true,armed:false,flee:false,sweep:false,speed:4.6,tag:'c10',group:'c10',name:'Notaio Vanni',callsCops:false});
  c10.vip.keep=true;
  G.spawnFoe({role:'guard',x:cx-12,z:cz+2.2,a:0,hp:70,tag:'c10',group:'c10',patrol:[[cx-12,cz+2.5],[cx+12,cz+2.5],[cx+12,cz+6],[cx-12,cz+6]],name:'Guardia'});
  G.spawnFoe({role:'guard',x:cx+7,z:cz+7,a:Math.PI*0.9,hp:70,tag:'c10',group:'c10',name:'Guardia'});
  G.spawnFoe({role:'guard',x:cx-8,z:cz-2.8,a:Math.PI/2,hp:70,tag:'c10',group:'c10',sweep:true,name:'Guardia'});
 },
 target:function(){var v=c10.vip;if(!v||v.down>0)return null;return{x:v.x,z:v.z,red:true,name:'NOTAIO VANNI'};},
 text:function(){return c10.alarm?'Il notaio scappa! Fermalo (punto rosso)':'Elimina il notaio Vanni (punto rosso) senza farti vedere: usa la pistola silenziata';},
 update:function(dt){
  var v=c10.vip;if(!v){S.advance();return;}
  if(v.down>0){G.msg(c10.alarm?'Contratto eseguito... ma con rumore.':'Contratto eseguito in silenzio.',3);S.advance();return;}
  if(c10.alarm&&!v.flee){v.flee=true;v.st='alert';}
  if(v.flee&&Math.hypot(v.x-pl.x,v.z-pl.z)>85){S.fail('Il notaio è scappato: il contratto è saltato');}},
 clean:function(){G.clearFoes('c10');c10.vip=null;}};
S.ext.c10bonus={
 begin:function(){if(!c10.alarm){pl.money+=1500;G.msg('Lavoro pulito: nessuno ti ha visto! +$1500',3.5);}S.advance();},
 update:function(){}};

G.STORY.push({title:'Il contratto',retry:1,brief:[
 'Il notaio Corrado Vanni ha venduto a un\'altra famiglia le carte di una nostra proprietà. Un notaio non muore per caso, ma questo ha firmato la sua condanna da solo.',
 'Ogni sera cena alla terrazza del ristorante La Gondola, in una delle piazze della città. Ha tre guardie del corpo: una pattuglia, una controlla, una sta ferma e guarda.',
 'Niente rumore. Toni ha una pistola silenziata, te la pago io. Le guardie ti notano se cammini con l\'arma in mano: tienila in tasca finché non sei vicino, e spara quando nessuno guarda dalla tua parte.',
 'Se nessuno ti vede, la paga è doppia. Se ti vedono, il notaio scappa e tu resti da solo con la polizia. Fai in fretta e fai bene.'],
 steps:[
 {t:'give',money:1000},
 {t:'buy',what:'silenziata',txt:'Compra la pistola silenziata da Toni (ARMERIA TONI)'},
 {t:'contract',txt:'Elimina il notaio Vanni',hint:function(where,t,K){
  return 'La terrazza del ristorante La Gondola è '+where+', in una piazza. Il notaio è il punto rosso. Tieni le armi riposte (premi '+K('arma')+' fino ai Pugni) mentre ti avvicini: le guardie vedono davanti a sé, un punto interrogativo sopra la testa vuol dire che ti stanno notando. Colpisci da dietro o da un angolo morto con la silenziata ('+K('atk')+'): servono 2 colpi.';}},
 {t:'c10bonus'},
 {t:'clean',txt:'Semina la polizia e le guardie'},
 {t:'goto',to:'bar',txt:'Torna al BAR SCIARRA per il compenso',r:6,veh:'any',time:0,pay:3000},
 {t:'say',who:'Salvo',txt:'Don Aurelio ha detto solo: "pulito". Per lui è il complimento più grande. Ora prepara le chiavi: serve qualcuno che sappia rubare auto che costano più di una casa.'}]});

// ---------- capitolo 11: su ordinazione ----------
var CARS=[
 {name:'SPORTIVA ROSSA',model:'sportiva',col:0xc1121f,spot:[true,2,3,30,0],base:1500,guards:0},
 {name:'LIMOUSINE NERA',model:'limousine',col:0x0d0d10,spot:[false,4,1,34,1],base:2200,guards:1},
 {name:'SUV BLINDATO',model:'suv',col:0x16171a,spot:[true,5,4,24,2],base:3000,guards:2,armored:true}];
var lx={i:0,c:null,phase:'steal'};
function garageP(){return G.poiById.garage;}
S.ext.lux={
 begin:function(st){
  var d=CARS[st.i],sp=G.curbSpot.apply(null,d.spot);lx.i=st.i;lx.phase='steal';lx.done=false;
  lx.c=G.spawnLux(d.model,d.col,sp,{armored:d.armored,name:d.name});lx.c.mission=true;
  if(d.guards>=1){var o=[Math.cos(sp.a+1.57)*2.5,-Math.sin(sp.a+1.57)*2.5];
   G.spawnFoe({role:'guard',look:d.guards===1?'valet':'guard',x:sp.x+o[0]+1.2,z:sp.z+o[1]-1.2,a:Math.atan2(-o[0],-o[1]),hp:70,tag:'c11',group:'c11',sweep:true,name:'Autista'});}
  if(d.guards>=2){var pp=[[sp.x-12,sp.z+3],[sp.x+12,sp.z+3],[sp.x+12,sp.z-4],[sp.x-12,sp.z-4]];
   G.spawnFoe({role:'guard',x:pp[0][0],z:pp[0][1],a:0,hp:70,tag:'c11',group:'c11',patrol:pp,name:'Guardia'});
   G.spawnFoe({role:'guard',x:sp.x+5,z:sp.z-5,a:Math.PI,hp:70,tag:'c11',group:'c11',sweep:true,name:'Guardia'});}
 },
 target:function(st){var c=lx.c;
  if(lx.phase==='steal'&&c)return{x:c.x,z:c.z,name:CARS[lx.i].name,col:0xffd23b};
  var g=garageP();return PT({x:g.x,z:g.z,name:'GARAGE FERRANTE',col:0xb0b0b0});},
 text:function(st){var d=CARS[lx.i],n=lx.c?lx.c.dmg||0:0;
  return lx.phase==='steal'?'Ruba la '+d.name+' (punto giallo, '+(lx.i+1)+'/3): attento all\'antifurto':
   'Porta la '+d.name+' al GARAGE FERRANTE: ogni ammaccatura costa $300'+(n?' (danni: '+n+')':'');},
 update:function(dt,st){
  var c=lx.c,d=CARS[lx.i];
  if(!c||G.cars.indexOf(c)<0){S.fail('L\'auto non c\'è più: il contratto è saltato');return;}
  var inCar=pl.mode==='car'&&pl.car===c;
  if(lx.phase==='steal'){if(inCar){lx.phase='deliver';G.msg('Ottimo, portala al garage senza graffi',3);}}
  else{
   if(c.wreck){S.fail('Auto distrutta: il ricettatore non la vuole più');return;}
   if(!inCar){lx.phase='steal';G.msg('Sei sceso dall\'auto: risali per consegnarla',2.5);return;}
   var g=garageP(),dd=Math.hypot(g.x-c.x,g.z-c.z);
   if(dd<9&&Math.abs(c.sp)<4){
    var pay=Math.max(400,d.base-300*(c.dmg||0));
    G.toggleCar();G.removeCar(c);lx.c=null;pl.money+=pay;
    G.msg('Auto consegnata: +$'+pay+((c.dmg||0)?' (meno i danni)':' (nessun graffio!)'),4);
    S.advance();}}},
 clean:function(){if(lx.c&&G.cars.indexOf(lx.c)>=0&&!(pl.mode==='car'&&pl.car===lx.c)&&lx.c.lux&&lx.c.mission){G.removeCar(lx.c);}lx.c=null;G.clearFoes('c11');}};

G.STORY.push({title:'Su ordinazione',retry:0,brief:[
 'Un collezionista in campagna ha gusti costosi e nessuno scrupolo sulla provenienza. Mi ha ordinato tre auto, e io non dico mai di no a chi paga in anticipo.',
 'Una sportiva rossa parcheggiata in strada, una limousine nera con l\'autista lì vicino, e un SUV blindato che due guardie tengono d\'occhio giorno e notte.',
 'Hanno tutte l\'antifurto: appena ti metti al volante suona e la polizia parte. Portale al garage senza graffi, perché il collezionista paga in base a come arrivano.',
 'Se alla fine hai ancora la fedina pulita, vieni a prenderti i complimenti.'],
 steps:[
 {t:'lux',i:0,txt:'Ruba la prima auto',hint:function(where,t,K){return 'La sportiva rossa è '+where+'. Avvicinati e premi '+K('Esali')+': l\'antifurto suona e la polizia arriva. Poi portala al garage guidando piano: ogni urto la ammacca e costa $300.';}},
 {t:'clean',txt:'Semina la polizia'},
 {t:'lux',i:1,txt:'Ruba la seconda auto',hint:function(where,t,K){return 'La limousine è '+where+'. L\'autista è lì vicino: se ti vede con un\'arma in mano dà l\'allarme. Avvicinati senza armi, sali con '+K('Esali')+' e portala al garage: è lunga e pesante, frena prima.';}},
 {t:'clean',txt:'Semina la polizia'},
 {t:'lux',i:2,txt:'Ruba la terza auto',hint:function(where,t,K){return 'Il SUV blindato è '+where+', con due guardie. Hai due strade: eliminarle in silenzio con la silenziata, oppure salire di corsa e scappare: il SUV è robusto e regge urti che distruggono le altre.';}},
 {t:'clean',txt:'Semina la polizia'},
 {t:'say',who:'Salvo',txt:'Il collezionista ha chiamato per dire che sei un artista. Io dico che sei un problema per le assicurazioni. Prossima tappa: Duchessa vuole insegnarti a volare.'}]});
})();
