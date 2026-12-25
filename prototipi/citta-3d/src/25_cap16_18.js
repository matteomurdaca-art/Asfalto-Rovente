// Capitolo 16 "Il secondo contratto" (cecchino), 17 "Il traditore" (indagine, inseguimento, scelta), 18 "L'ultima corsa" (finale al porto, due finali).
(function(){
var S=G.story,pl=G.pl,NAT=G.NAT;
function rnd(a,b){return a+Math.random()*(b-a);}
// ---------- scelta a schermo (due bottoni) ----------
var chc=document.createElement('div');
chc.style.cssText='position:fixed;inset:0;z-index:15;background:rgba(0,0,0,.72);display:none;align-items:center;justify-content:center;padding:20px;box-sizing:border-box';
chc.innerHTML='<div style="max-width:440px;width:100%;background:#14141a;border:2px solid #d9a838;border-radius:14px;padding:20px;color:#fff;font-family:sans-serif;text-align:center"><div id="chcT" style="font-size:20px;font-weight:bold;color:#ffd23b;margin-bottom:10px"></div><div id="chcX" style="font-size:15px;line-height:1.4;margin-bottom:16px"></div><button id="chcA" style="display:block;width:100%;padding:14px;margin:8px 0;border-radius:10px;border:0;font:bold 16px sans-serif;background:#3b9b5a;color:#fff"></button><button id="chcB" style="display:block;width:100%;padding:14px;margin:8px 0;border-radius:10px;border:0;font:bold 16px sans-serif;background:#c1121f;color:#fff"></button></div>';
document.body.appendChild(chc);
G.choice=function(title,txt,a,b,cb){
 document.getElementById('chcT').textContent=title;document.getElementById('chcX').textContent=txt;
 document.getElementById('chcA').textContent=a;document.getElementById('chcB').textContent=b;
 G.modal=true;chc.style.display='flex';
 function done(v){chc.style.display='none';G.modal=false;document.getElementById('chcA').onclick=document.getElementById('chcB').onclick=null;cb(v);}
 document.getElementById('chcA').onclick=function(){done('a');};document.getElementById('chcB').onclick=function(){done('b');};};
// la scelta del capitolo 17 si ricorda nei salvataggi
G.traitorChoice=null;
var _es=G.extraSave;G.extraSave=function(o){if(_es)_es(o);o.traitor=G.traitorChoice;};
var _el=G.extraLoad;G.extraLoad=function(s){if(_el)_el(s);G.traitorChoice=s.traitor||null;};
var _rp=G.resetProgress;G.resetProgress=function(){if(_rp)_rp.apply(this,arguments);G.traitorChoice=null;};

function signPole(b,x,z,txt,col){
 var cv=document.createElement('canvas');cv.width=512;cv.height=128;var c=cv.getContext('2d');
 c.fillStyle='#14141a';c.fillRect(0,0,512,128);c.fillStyle='#'+('000000'+col.toString(16)).slice(-6);c.fillRect(0,0,512,12);c.fillRect(0,116,512,12);
 c.fillStyle='#fff';c.font='bold 56px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,256,66);
 var sg=new THREE.Mesh(new THREE.PlaneGeometry(6,1.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));
 sg.position.set(x,5.4,z);G.scene.add(sg);b.box(x,0,z,0.25,4.8,0.25,0x333840);}
function flush(b){b.meshes(new THREE.MeshLambertMaterial({vertexColors:true})).forEach(function(m){G.scene.add(m);});}

// ---------- capitolo 16: il secondo contratto ----------
var V={x:288,z:0},TG={x:392,z:0};
var c16={ph:'go',t:0,tg:null,gd:[]};
S.ext.sniper16={
 begin:function(){
  var W=pl.weapons;W.cecchino=true;pl.ammo.cecchino=Math.max(pl.ammo.cecchino||0,8);
  c16.ph='go';c16.t=0;
  if(!c16.sg){c16.sg=true;var b=new G.Batch();signPole(b,V.x,V.z+6,'POSTAZIONE',0xffd23b);flush(b);}
  c16.tg=G.spawnFoe({role:'vip',look:'vip',x:TG.x,z:TG.z,a:Math.PI/2,hp:60,vip:true,armed:false,sweep:false,flee:false,tag:'c16',group:'c16',name:'Console Ruggeri',callsCops:false});
  G.spawnFoe({role:'guard',x:TG.x-8,z:TG.z-1,a:-Math.PI/2,hp:70,tag:'c16',group:'c16',callsCops:false,sweep:false,name:'Guardia'});
  G.spawnFoe({role:'guard',x:TG.x-5,z:TG.z+1,a:-Math.PI/2,hp:70,tag:'c16',group:'c16',callsCops:false,sweep:false,name:'Guardia'});
  G.msg('Salvo ti ha dato il fucile di precisione (tasto Z o Mirino)',4);},
 target:function(){if(c16.ph==='go')return{x:V.x,z:V.z,name:'POSTAZIONE',col:0xffd23b};
  var t=c16.tg;if(t&&t.down<=0)return{x:t.x,z:t.z,red:true,name:'CONSOLE RUGGERI'};return null;},
 text:function(){if(c16.ph==='go')return 'Vai alla POSTAZIONE a est, lungo la strada per il lago';
  return 'Elimina il Console Ruggeri sul molo (zoom: Z/Mirino) · tempo '+Math.max(0,Math.ceil(100-c16.t))+'s';},
 update:function(dt){
  var t=c16.tg;if(!t){S.advance();return;}
  if(c16.ph==='go'){if(Math.hypot(pl.x-V.x,pl.z-V.z)<20&&pl.mode==='foot'){c16.ph='aim';c16.t=0;G.msg('Sei in posizione: il Console è a 100 metri. Prendi il mirino!',4);if(pl.weapon!=='cecchino')G.selectWeapon('cecchino');}
   else if(Math.hypot(pl.x-V.x,pl.z-V.z)<20&&pl.mode==='car')G.msg('Scendi dall\'auto (E) per sparare',1.5);
   return;}
  c16.t+=dt;
  if(t.down>0){var bonus=c16.t<45?1500:0;pl.money+=4500+bonus;G.msg('Bersaglio eliminato: +$'+(4500+bonus)+(bonus?' (bonus precisione)':''),4);if(G.sfx)G.sfx('cash');S.advance();return;}
  if(c16.t>100){S.fail('Il Console è salpato: occasione persa');}},
 clean:function(){G.clearFoes('c16');c16.tg=null;}};
G.STORY.push({title:'Il secondo contratto',retry:0,brief:[
 'Un altro contratto, ma stavolta niente corpo a corpo. Il Console Ruggeri passa dal molo del Porto del Lago Nero per salire sulla sua barca. Ha due guardie che non lo mollano mai.',
 'Ti dò il fucile di precisione. Dalla strada che porta al lago, a est del cancello, c\'è una postazione a un centinaio di metri dal molo, con la linea libera. Scendi dall\'auto, premi Z (o Mirino sul telefono) e trascina per puntare.',
 'Hai cento secondi da quando sei in posizione: poi la barca parte. Un colpo basta, ma le guardie sentiranno e correranno da te: non farti raggiungere.',
 'Sparare fa rumore: avrai la polizia alle calcagna per un po\'. Vai e torna di corsa.'],
 steps:[
 {t:'sniper16',txt:'Il colpo dal molo',hint:function(where,t,K){return 'La postazione è lungo la strada che esce dal cancello est, verso il lago. Scendi a piedi, equipaggia il fucile di precisione e premi Z per lo zoom: trascina per puntare il Console sul molo (punto rosso) e spara con '+K('Spazio')+'. Un colpo basta.';}},
 {t:'clean',txt:'Sparisci e semina la polizia'},
 {t:'say',who:'Salvo',txt:'Pulito. Ma c\'è una cosa che non mi torna: sapevano che il testimone e la villa erano nostri. Don Aurelio ha chiesto di te: vuole scoprire chi parla.'}]});

// ---------- capitolo 17: il traditore ----------
var SUS=[
 {poi:'m1',name:'Contabile Rizzi',look:'accountant',txt:'Io? Ero in ufficio col cassiere tutta la settimana! Se cerchi un traditore guarda l\'autista: da quando guida la limousine ha un orologio nuovo e non ha più un debito. Lo trovi in giro per i negozi, di solito vicino al VESTITI & CO.'},
 {poi:'moda2',name:'Cassiere Moro',look:'vip',txt:'Mercoledì ho visto Gallo, l\'autista, dietro la farmacia con due uomini dei Bellandi. Parlavano a bassa voce e lui guardava sempre alle spalle. Non dirgli che te l\'ho detto io, ti prego.'},
 {poi:'farm',name:'Autista Gallo',look:'valet',txt:'Io... io non ho fatto niente! Voi non capite, mi avevano minacciato la famiglia, io... non volevo...'}];
var c17={i:0,ph:'q',f:null,car:null,hits:0,away:0,hitT:0,done:false,g:null};
function susPos(k){var p=G.poiById[SUS[k].poi];return{x:p.x+(p.x>0?-2.5:2.5),z:p.z+2.5};}
S.ext.traitor={
 begin:function(){c17.i=0;c17.ph='q';c17.f=null;c17.car=null;c17.hits=0;c17.away=0;c17.done=false;c17.g=null;
  SUS.forEach(function(s,k){var p=susPos(k);s.f=G.spawnFoe({role:'guard',look:s.look,x:p.x,z:p.z,a:Math.PI*k,hp:40,armed:false,sweep:false,tag:'c17',group:'c17'+k,name:s.name,callsCops:false,flee:false});});
  G.msg('Tre sospettati: Rizzi, Moro e l\'autista Gallo. Parla con loro',4);},
 target:function(){
  if(c17.ph==='q'){var s=SUS[c17.i];if(s.f)return{x:s.f.x,z:s.f.z,name:s.name.toUpperCase(),col:0x3bd1ff};}
  if(c17.ph==='chase'&&c17.car)return{x:c17.car.x,z:c17.car.z,red:true,name:'GALLO'};
  if(c17.ph==='end'&&c17.g)return{x:c17.g.x,z:c17.g.z,red:true,name:'GALLO'};return null;},
 text:function(){
  if(c17.ph==='q')return 'Interroga '+SUS[c17.i].name+' (avvicinati a piedi) · '+(c17.i+1)+'/3';
  if(c17.ph==='chase')return 'Gallo scappa in auto! Fermalo: speronalo (3 colpi) o spara alla sua auto';
  if(c17.ph==='talk')return 'Ascolta Gallo...';
  return 'Decidi cosa fare di Gallo';},
 update:function(dt){
  if(c17.done)return;
  if(c17.ph==='q'){var s=SUS[c17.i];if(!s.f)return;
   if(pl.mode==='foot'&&Math.hypot(pl.x-s.f.x,pl.z-s.f.z)<3.8&&!G.modal){c17.ph='talk';
    G.say(s.name,s.txt,function(){
     if(c17.i<2){c17.i++;c17.ph='q';return;}
     // Gallo scappa: l'auto era lì vicino
     var g=SUS[2].f,x=g.x,z=g.z;g.p.g.visible=false;g.down=1;g.x=9999;
     G._forceModel=null;var c=G.spawnParked(0x2a2a30,'sedan',x+3,z+1,0);c.parked=false;c.ai=true;c.vmax=17;c.sp=6;c.rhp=3;c.hp=90;c.flee=true;
     G.reroute(c);c17.car=c;c17.ph='chase';c17.away=0;G.msg('Gallo scappa in auto! Inseguilo!',3);});}
   return;}
  if(c17.ph==='chase'){
   var c=c17.car;if(!c||G.cars.indexOf(c)<0){S.fail('Gallo è sparito: riprova');return;}
   var d=Math.hypot(c.x-pl.x,c.z-pl.z);
   if(d>240){c17.away+=dt;G.msg('Gallo ti sta sfuggendo!',1);if(c17.away>12){S.fail('Gallo è scappato');return;}}else c17.away=0;
   c.ai=true;c.parked=false;if(c.vmax<17)c.vmax=17;
   if(c17.hitT>0)c17.hitT-=dt;
   if(pl.mode==='car'&&d<4.2&&Math.abs(pl.car.sp)>9&&c17.hitT<=0){c17.hitT=1.2;c.rhp--;pl.car.sp*=0.6;c.sp*=0.5;if(G.sfx)G.sfx('crash');G.msg('Colpito! ('+(3-c.rhp)+'/3)',1.2);}
   if(c.rhp<=0||c.dead||c.wreck){c.ai=false;c.sp=0;c.dead=true;
    var gf=G.spawnFoe({role:'guard',look:'valet',x:c.x+2.5,z:c.z,a:0,hp:40,armed:false,sweep:false,tag:'c17',group:'c17g',name:'Autista Gallo',callsCops:false});
    c17.g=gf;c17.ph='talk';
    G.say('Gallo','Basta, basta! Hai ragione, sono stato io. I Bellandi mi hanno promesso una vita tranquilla. Ora lo so che era una bugia. Fai quello che devi.',function(){
     c17.ph='end';
     G.choice('Che fine fa Gallo?','Gallo ha tradito la Famiglia, ma è anche un uomo spaventato. Don Aurelio lascia a te la decisione.','Perdonarlo','Eliminarlo',function(v){
      c17.done=true;
      if(v==='a'){G.traitorChoice='spared';G.msg('Gallo giura fedeltà: ti aiuterà ancora.',4);if(c17.g){c17.g.flee=true;}}
      else{G.traitorChoice='killed';if(c17.g&&G.foeHit)G.foeHit(c17.g,999,true);G.msg('Il traditore non parlerà più.',4);}
      S.advance();});});}
  }},
 clean:function(){G.clearFoes('c17');if(c17.car&&G.cars.indexOf(c17.car)>=0&&!(pl.mode==='car'&&pl.car===c17.car))G.removeCar(c17.car);c17.car=null;}};
G.STORY.push({title:'Il traditore',retry:0,brief:[
 'Qualcuno ci ha venduto. Il testimone, la villa, il Console: i Bellandi sapevano sempre dove colpire. Don Aurelio ha tre sospettati e nessuna prova.',
 'Il contabile Rizzi, il cassiere Moro e l\'autista Gallo. Vai da ciascuno e ascolta cosa dice: uno mente, e non sempre il più nervoso.',
 'Quando lo scopri non fermarti a parlare: i traditori scappano. Raggiungilo e fermalo, a colpi di paraurti o di pistola.',
 'E poi dovrai decidere. Don Aurelio non vuole sapere come: vuole solo che la cosa sia chiusa. Ma la scelta ricadrà su di te, e avrà conseguenze nell\'ultimo capitolo.'],
 steps:[
 {t:'traitor',txt:'Trova il traditore',hint:function(where,t,K){return 'Ogni sospettato è un punto azzurro sulla mappa/bussola. Vai a piedi accanto a lui per interrogarlo. Il terzo scappa in auto: se stai a piedi cerca un\'auto; in auto speronalo ad almeno 9 m/s per tre volte.';}},
 {t:'clean',txt:'Semina la polizia'},
 {t:'say',who:'Don Aurelio',txt:'Pulito, come ti ho insegnato. Ma sappi che i Bellandi non erano gli unici: il Marchese Valdi ha pagato tutto. Domani lascia la città dal porto del lago, con i soldi di tutti. È l\'ultima corsa.'}]});

// ---------- capitolo 18: l'ultima corsa ----------
var PORT={x:340,z:0},PIEREND={x:392,z:0};
var c18={ph:'go',boss:null,t:0};
S.ext.finale={
 begin:function(){c18.ph='go';c18.boss=null;c18.t=0;},
 target:function(){if(c18.ph==='go')return{x:PORT.x,z:PORT.z,name:'PORTO DEL LAGO NERO',col:0x3bd1ff};
  var b=c18.boss;if(b&&b.down<=0)return{x:b.x,z:b.z,red:true,name:'MARCHESE VALDI'};return null;},
 text:function(){if(c18.ph==='go')return 'Vai al Porto del Lago Nero (est): puoi arrivare in auto, in barca o in elicottero';
  var b=c18.boss,n=G.foesAlive('c18');return 'Elimina il Marchese Valdi sul molo (punto rosso) · uomini rimasti '+n;},
 update:function(dt){
  if(c18.ph==='go'){
   if(Math.hypot(pl.x-PORT.x,pl.z-PORT.z)<95||Math.hypot(pl.x-PIEREND.x,pl.z-PIEREND.z)<110){
    c18.ph='fight';var sp=G.traitorChoice==='spared';
    c18.boss=G.spawnFoe({role:'boss',look:'boss',x:PIEREND.x-1,z:0,a:-Math.PI/2,hp:170,vip:true,armed:true,tag:'c18',group:'c18',name:'Marchese Valdi',callsCops:false,dmg:7,fire:0.8,acc:0.42,sweep:true});
    G.spawnFoe({role:'guard',x:PIEREND.x-6,z:-1,a:-Math.PI/2,hp:80,tag:'c18',group:'c18',callsCops:false,sweep:true,name:'Guardia del Marchese',dmg:6});
    G.spawnFoe({role:'guard',x:PIEREND.x-11,z:1,a:-Math.PI/2,hp:80,tag:'c18',group:'c18',callsCops:false,sweep:true,name:'Guardia del Marchese',dmg:6});
    var land=[[326,-14],[326,14],[336,-22],[336,22],[346,-9],[346,9]],cnt=sp?3:6;
    for(var i=0;i<cnt;i++){var q=land[i];G.spawnFoe({role:'thug',look:'thug',x:q[0],z:q[1],a:Math.PI/2*(i%2?1:-1),hp:60,tag:'c18',group:'c18',callsCops:false,sweep:true,name:'Sgherro del Marchese',patrol:i%2?[[q[0],q[1]],[q[0]+8,q[1]]]:null});}
    G.msg(sp?'Gallo ha messo fuori uso metà della sorveglianza: hai meno uomini contro!':'Il porto è presidiato: tutti gli uomini del Marchese sono qui',5);
    if(sp){pl.hp=100;}
   }return;}
  var b=c18.boss;if(!b){S.advance();return;}
  if(b.down>0){pl.money+=10000;G.msg('Il Marchese Valdi è caduto: +$10000',4);if(G.sfx)G.sfx('cash');S.advance();}},
 clean:function(){G.clearFoes('c18');c18.boss=null;}};
// finale a schermo: due finali, a seconda della scelta su Gallo
var END={
 spared:{t:'FINALE · LA FAMIGLIA',l:['Il Marchese Valdi è finito, e con lui l\'ultima minaccia. Don Aurelio ti stringe la mano e ti presenta, per la prima volta, ai suoi uomini come uno di loro.','Gallo, perdonato, guida di nuovo la limousine. Dice che il perdono è un debito che non si estingue mai: e, mentre lo dice, ti porta in giro per la città senza mai alzare lo sguardo.','Le strade ora sono tue. Il garage ha tre dipendenti in più, Salvo ha smesso di sudare quando suona il telefono e Duchessa ha comprato un secondo elicottero.','La Famiglia è salva: e forse è la parte più difficile.']},
 killed:{t:'FINALE · IL RISPETTO',l:['Il Marchese Valdi è finito, e con lui l\'ultima minaccia. Don Aurelio ti porge un sigaro e non ti guarda: quando uno come te chiude un conto, sa farlo da solo.','Gallo non c\'è più. Nessuno ne parla, ma tutti sanno chi ha fatto la scelta. Il rispetto in città si misura così: nei silenzi quando entri.','Hai una villa in collina, un garage pieno di auto che non ti servono e un elicottero con il tuo nome sulla fiancata.','Ma di notte, quando la città tace, c\'è sempre qualcuno che ti guarda dall\'ombra.']}};
var endEl=document.createElement('div');
endEl.style.cssText='position:fixed;inset:0;z-index:16;background:#07060a;color:#fff;font-family:Georgia,serif;display:none;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;overflow:auto';
endEl.innerHTML='<div style="max-width:520px;text-align:center"><div style="font-size:13px;letter-spacing:4px;color:#d9a838">ASFALTO ROVENTE</div><div id="endT" style="font-size:28px;font-weight:bold;margin:12px 0 18px;color:#ffd23b"></div><div id="endL" style="font-size:16px;line-height:1.55;text-align:left"></div><div style="margin-top:22px;font-size:13px;color:#aaa">Grazie per aver giocato.</div><button id="endB" style="margin-top:18px;padding:14px 28px;border-radius:12px;border:0;background:#ffd23b;color:#111;font:bold 17px sans-serif">Continua a giocare</button></div>';
document.body.appendChild(endEl);
S.ext.ending={
 begin:function(){var e=END[G.traitorChoice==='spared'?'spared':'killed'];
  document.getElementById('endT').textContent=e.t;
  document.getElementById('endL').innerHTML=e.l.map(function(p){var d=document.createElement('p');d.textContent=p;return d.outerHTML;}).join('');
  G.modal=true;endEl.style.display='flex';
  document.getElementById('endB').onclick=function(){endEl.style.display='none';G.modal=false;S.advance();};},
 update:function(){},
 text:function(){return 'Fine';},
 clean:function(){endEl.style.display='none';}};
G.STORY.push({title:'L\'ultima corsa',retry:0,brief:[
 'Il Marchese Valdi ha pagato i Bellandi, comprato il traditore e rubato i soldi di tre famiglie. Domani si imbarca dal Porto del Lago Nero con tutto il bottino. Non deve partire.',
 'Ha le sue guardie sul molo e a terra, e un capo che non ha mai perso una partita. Hai tutto quello che ti serve: pistola silenziata, fucile di precisione, auto, barca, elicottero.',
 'Il porto è a est, oltre il cancello. Puoi arrivare in auto lungo la strada del lago, dall\'acqua con una barca, o dall\'alto con l\'elicottero dell\'eliporto. Come arrivi è affar tuo.',
 'Se hai perdonato Gallo, ti ha già dato una mano. Se no, dovrai fare da solo. In ogni caso: questa è l\'ultima corsa.'],
 steps:[
 {t:'finale',txt:'Ferma il Marchese Valdi',hint:function(where,t,K){return 'Il Porto del Lago Nero è a est, oltre il cancello della città. Il Marchese è sul molo (punto rosso): le guardie a terra ti vedono arrivare, quindi o fai piazza pulita o ti avvicini dall\'acqua. Usa il fucile di precisione con Z se vuoi colpirlo da lontano.';}},
 {t:'clean',txt:'Sparisci e semina la polizia'},
 {t:'ending'}]});
})();
