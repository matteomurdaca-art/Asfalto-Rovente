// Storia: la Famiglia Ferrante (capitoli a missioni)
(function(){
var $=function(i){return document.getElementById(i);};
var S=G.story={idx:0,step:-1,active:false,done:false,t:0,cur:null,van:null,target:null,tgt:null};
function P(id){return G.poiById[id];}
function say(who,txt){return{t:'say',who:who,txt:txt};}
function go(to,txt,o){o=o||{};return{t:'goto',to:to,txt:txt,r:o.r||5,veh:o.veh||'any',time:o.time||0,pay:o.pay||0};}
var CH=[
{title:'Il Bar di Salvo',retry:2,steps:[
 say('Salvo','Quindi sei tu quell{o|a} che cerca lavoro. Io sono Salvo. In questa città niente si muove senza il benestare di Don Aurelio Ferrante, e il benestare si guadagna.'),
 say('Salvo','Prima prova: prendi un veicolo qui fuori e portalo al garage della Famiglia. Senza fare danni, se ci riesci.'),
 {t:'getcar',txt:'Prendi un veicolo (premi E vicino a un\'auto, moto, bici, monopattino o skateboard)'},
 go('garage','Porta il veicolo al GARAGE FERRANTE (cerchio grigio)',{r:7,veh:'veh'}),
 {t:'give',money:150},
 say('Salvo','Hai le mani buone. Resta nei paraggi: ho altro per te.')]},
{title:'Il pizzo',retry:1,steps:[
 say('Salvo (telefono)','Giro del pizzo. Tre negozi della zona ci devono la busta settimanale. Passa a ritirarla. Sii gentile... ma non troppo.'),
 go('m1','Ritira la busta: MINIMARKET 24',{r:4,pay:100}),
 go('m2','Ritira la busta: MARKET SOLE',{r:4,pay:100}),
 go('m3','Ritira la busta: ALIMENTARI ROSA',{r:4,pay:100}),
 go('bar','Porta le buste a Salvo, al bar',{r:5,pay:200}),
 say('Salvo','Ti sei fatt{o|a} notare dalle persone giuste. Vai così.')]},
{title:'Un ferro per Salvo',retry:2,steps:[
 say('Salvo','Per strada i pugni non bastano. Ti anticipo 600 dollari: vai da Toni, l\'armiere, e comprati una pistola.'),
 {t:'give',money:600},
 go('armi','Vai all\'ARMERIA TONI (cerchio rosso)',{r:4,veh:'foot'}),
 {t:'buy',what:'pistola',txt:'Compra la pistola da Toni (E nel cerchio)'},
 say('Toni','Ricorda: sparare attira la polizia. Q cambia arma, Spazio spara e la camera è la tua mira. Non sprecare i colpi.')]},
{title:'Il debito di Gino',retry:1,steps:[
 say('Salvo','Gino il Cane ci deve dei soldi e se ne vanta. Lo trovi vicino alla gioielleria. Fagli capire come funziona. Poi sparisci.'),
 {t:'kill',near:'gioi',name:'Gino il Cane',txt:'Trova e ferma Gino il Cane (punto rosso)'},
 {t:'clean',txt:'Sparisci: semina la polizia'},
 go('garage','Torna al GARAGE FERRANTE',{r:7,pay:600}),
 say('Salvo','Pulito. Don Aurelio ha sentito il tuo nome.')]},
{title:'Colpo al market',retry:1,steps:[
 say('Salvo','Il MARKET SOLE paga i nostri rivali. Entraci con l\'arma in mano e svuota la cassa. Poi nascondi tutto al garage.'),
 {t:'rob',poi:'m2',txt:'Rapina il MARKET SOLE: arma in mano, premi E nel cerchio'},
 {t:'clean',txt:'Scappa e semina la polizia'},
 go('garage','Nasconditi al GARAGE FERRANTE',{r:7,pay:300}),
 say('Salvo','Ti sei tenut{o|a} la cassa, ma hai mandato un bel messaggio.')]},
{title:'Il furgone blindato',retry:1,steps:[
 say('Salvo','Ogni settimana un blindato porta i soldi in banca. Ti segno il furgone sulla mappa. Fermalo: auto addosso o colpi, scegli tu.'),
 {t:'van',txt:'Ferma il furgone blindato (punto rosso): speronalo o sparagli'},
 {t:'loot',txt:'Prendi i sacchi dal furgone fermo'},
 {t:'clean',txt:'Scappa: semina la polizia'},
 go('garage','Porta i soldi al GARAGE FERRANTE',{r:7,pay:1000}),
 say('Salvo','Un bel colpo. Don Aurelio sorride, e non sorride mai.')]},
{title:'La soffiata',retry:2,steps:[
 say('Salvo (urgente)','I fratelli di Gino sanno di te e la polizia è stata avvisata. Portami questo pacco al bar. Hai 110 secondi, buona fortuna.'),
 {t:'getcar',txt:'Prendi un veicolo, in fretta!'},
 {t:'wanted',n:2},
 go('bar','Porta il pacco al BAR SCIARRA prima che scada il tempo',{r:6,time:110}),
 {t:'clean',txt:'Semina la polizia'},
 {t:'give',money:800},
 say('Salvo','Respira. Ora Don Aurelio vuole parlarti di persona.')]},
{title:'Il colpo grosso',retry:2,steps:[
 say('Don Aurelio','{Ragazzo|Ragazza}. La Banca del Lago. Il blindato era solo l\'antipasto. Fai il colpo e sei dei nostri per sempre. Ti serve un fucile: ecco 1500.'),
 {t:'give',money:1500},
 {t:'buy',what:'fucile',txt:'Compra il fucile a pompa da Toni (ARMERIA TONI)'},
 go('banca','Raggiungi la BANCA DEL LAGO (cerchio arancione)',{r:5,veh:'any'}),
 {t:'rob',poi:'banca',txt:'Rapina la banca: fucile in mano, premi E nel cerchio'},
 go('garage','FUGGI! Raggiungi il GARAGE FERRANTE',{r:7}),
 {t:'clean',txt:'Semina la polizia'},
 {t:'give',money:5000},
 say('Don Aurelio','Benvenuto in Famiglia.'),
 say('Salvo','Per ora i capitoli finiscono qui. La città è tua: rapine, consegne e guai. Altre missioni arriveranno.')]}];
G.STORY=CH;
function target(){
 var st=S.cur;if(!st)return null;
 if(st.t==='goto'){var q=typeof st.to==='string'?P(st.to):st.to;return{x:q.x,z:q.z};}
 if(st.t==='buy')return{x:P('armi').x,z:P('armi').z};
 if(st.t==='rob')return{x:P(st.poi).x,z:P(st.poi).z};
 if(st.t==='kill'&&S.target)return{x:S.target.x,z:S.target.z,red:true};
 if(st.t==='van'&&S.van)return{x:S.van.x,z:S.van.z,red:true};
 if(st.t==='loot'&&S.lootPos)return{x:S.lootPos.x,z:S.lootPos.z};
 if(st.t==='clean'||st.t==='getcar')return null;
 return null;}
G.storyTarget=function(){
 if(!S.active&&!S.done&&S.idx===0){var b=P('bar');return{x:b.x,z:b.z};}
 return S.active?target():null;};
G.storyText=function(){
 if(S.done)return null;
 if(!S.active)return S.idx===0?'STORIA: vai al BAR SCIARRA (cerchio arancione) e parla con Salvo — oppure fai consegne al punto giallo':null;
 var st=S.cur;if(!st)return null;var tx=st.txt||'';if(S.timeLeft>0)tx+=' ('+Math.ceil(S.timeLeft)+'s)';
 return 'Cap.'+(S.idx+1)+' · '+CH[S.idx].title+': '+tx;};
// dialogo
G.say=function(who,txt,cb){S.dlgT=performance.now();G.modal=true;$('dlg').style.display='flex';$('dlgWho').textContent=who;$('dlgTxt').textContent=G.gtxt?G.gtxt(txt):txt;S.dlgCb=cb;};
function dlgNext(){if($('dlg').style.display==='none')return;$('dlg').style.display='none';G.modal=false;var cb=S.dlgCb;S.dlgCb=null;if(cb)cb();}
$('dlgBtn').onclick=dlgNext;
addEventListener('keydown',function(e){if($('dlg').style.display!=='none'&&performance.now()-(S.dlgT||0)>350&&(e.code==='Space'||e.code==='Enter'||e.code==='KeyE')){e.preventDefault();dlgNext();}});
// beacon
var bg=null,bcyl,bring;
function ensureBeacon(){if(bg)return;bg=new THREE.Group();
 bcyl=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,80,16,1,true),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}));bcyl.position.y=40;bg.add(bcyl);
 bring=new THREE.Mesh(new THREE.TorusGeometry(2.9,.28,6,20),new THREE.MeshBasicMaterial({color:0xffffff}));bring.rotation.x=Math.PI/2;bring.position.y=1;bg.add(bring);
 bg.visible=false;G.scene.add(bg);}
// avanzamento
function cleanup(){
 if(S.target){var i=G.peds.indexOf(S.target);if(i>=0){G.peds.splice(i,1);}G.scene.remove(S.target.p.g);S.target=null;}
 if(S.van){G.removeCar(S.van);S.van=null;}
 S.lootPos=null;S.timeLeft=0;}
function beginStep(st){
 S.cur=st;S.t=0;
 if(st.t==='say'){G.say(st.who,st.txt,advance);return;}
 if(st.t==='give'){var pl=G.pl;if(st.money){pl.money+=st.money;G.msg('+$'+st.money,2.5);}advance();return;}
 if(st.t==='wanted'){G.pl.crimeCool=0;G.crime(st.n,'La polizia ti sta cercando!');G.pl.wanted=Math.max(G.pl.wanted,st.n);G.pl.lastCrime=G.t;advance();return;}
 if(st.t==='goto'){S.timeLeft=st.time||0;return;}
 if(st.t==='rob'){var p=P(st.poi);p.cool=0;return;}
 if(st.t==='kill'){
  var b=P(st.near),fs=G.freeSpot(b.x+(b.x<0?3:-3),b.z+5,0.6);
  var o=G.OUTFITS[7],pp=G.makePerson({skin:0xc99a74,shirt:0xb5121b,pants:0x1b1b1b,hair:0x111111});
  var tp={p:pp,static:true,target:true,x:fs[0],z:fs[1],a:Math.PI,down:0,scare:0,vis:true,sp:0,len:1,dx:0,dz:1,t:0};
  G.scene.add(pp.g);G.peds.push(tp);S.target=tp;return;}
 if(st.t==='van'){S.van=G.spawnAI('blindato');S.van.vmax=8;S.van.hitCool=0;return;}
 if(st.t==='loot'){S.lootPos={x:S.van.x,z:S.van.z};return;}
}
function advance(){
 S.step++;var ch=CH[S.idx];
 if(S.step>=ch.steps.length){chapterDone();return;}
 beginStep(ch.steps[S.step]);}
function startChapter(i){S.idx=i;S.active=true;S.step=-1;cleanup();advance();}
function chapterDone(){
 cleanup();S.cur=null;S.active=false;S.idx++;G.msg('Capitolo completato!',3);
 if(S.idx>=CH.length){S.done=true;S.idx=CH.length;return;}
 startChapter(S.idx);}
function fail(why){
 if(!S.active)return;G.msg(why,3.5);var ch=CH[S.idx];cleanup();S.step=Math.max(-1,(ch.retry||1)-1)-0;
 // riparte dal passo indicato (dopo i dialoghi)
 S.step=(ch.retry||0)-1;advance();}
G.onDie=function(){if(S.active)fail('Missione fallita: riprova il capitolo');};
G.storyTalk=function(p){
 if(S.done){G.say('Salvo','Sei dei nostri, ormai. Goditi la città.');return;}
 if(S.active){G.say('Salvo','Hai già un lavoro da finire. Pensa a quello, poi ne riparliamo.');return;}
 startChapter(S.idx);};
G.onRob=function(p){var st=S.cur;if(S.active&&st&&st.t==='rob'&&st.poi===p.id)advance();};
G.onPedDown=function(p){if(S.active&&S.cur&&S.cur.t==='kill'&&p===S.target){G.msg('Fatto.',2);advance();}};
G.onCarDown=function(c){if(S.active&&S.cur&&S.cur.t==='van'&&c===S.van){G.msg('Il furgone è fermo!',2.5);advance();}};
function inVeh(){return G.pl.mode==='car';}
G.updateStory=function(dt){
 ensureBeacon();var pl=G.pl,st=S.cur;
 var tg=G.storyTarget();
 if(tg){bg.visible=true;bg.position.set(tg.x,0,tg.z);var c=tg.red?0xff2a2a:0xffffff;bcyl.material.color.setHex(c);bring.material.color.setHex(c);bring.rotation.z+=dt*2;bring.position.y=1+Math.sin(G.t*3)*.3;}
 else bg.visible=false;
 if(!S.active||!st)return;
 if(S.timeLeft>0){S.timeLeft-=dt;if(S.timeLeft<=0){fail('Tempo scaduto!');return;}}
 if(st.t==='goto'){var q=typeof st.to==='string'?P(st.to):st.to,d=Math.hypot(q.x-pl.x,q.z-pl.z);
  var okv=st.veh==='any'||(st.veh==='foot'&&!inVeh())||(st.veh==='veh'&&inVeh());
  if(d<st.r&&okv){if(st.pay){pl.money+=st.pay;G.msg('+$'+st.pay,2.5);}advance();}}
 else if(st.t==='getcar'){if(inVeh())advance();}
 else if(st.t==='buy'){if(pl.weapons[st.what])advance();}
 else if(st.t==='clean'){if(pl.wanted===0)advance();}
 else if(st.t==='kill'){if(S.target&&S.target.down>0)advance();}
 else if(st.t==='van'){var v=S.van;
  if(!v){advance();return;}
  if(v.hitCool>0)v.hitCool-=dt;
  if(pl.mode==='car'&&v.hitCool<=0&&Math.hypot(pl.x-v.x,pl.z-v.z)<4.6&&Math.abs(pl.car.sp)>8){v.hitCool=1;v.hp-=55;pl.car.sp*=.5;G.crime(1,'');G.hurt(3);if(v.hp<=0&&!v.dead){v.dead=true;v.ai=false;v.sp=0;G.onCarDown(v);}}}
 else if(st.t==='loot'){var l=S.lootPos;if(Math.hypot(l.x-pl.x,l.z-pl.z)<5.5){pl.money+=1500;pl.crimeCool=0;G.crime(2,'Sacchi presi! +$1500');advance();}}
};
// salvataggio
G.extraSave=function(o){var p=G.pl;o.weapons=p.weapons;o.ammo=p.ammo;o.weapon=p.weapon;o.outfit=p.outfit;o.owned=p.owned;o.gender=p.gender;o.style=p.style;o.story={idx:S.idx,done:S.done};};
G.extraLoad=function(s){var p=G.pl;
 if(s.weapons)p.weapons=s.weapons;if(s.ammo)p.ammo=s.ammo;p.weapon=s.weapon||'pugni';p.outfit=s.outfit||0;p.owned=s.owned||[0];p.gender=s.gender==='f'?'f':'m';p.style=s.style||'mala';
 G.applyOutfit();G.refreshWeaponMesh();
 if(s.story){S.idx=Math.min(s.story.idx||0,CH.length);S.done=!!s.story.done;S.active=false;}};
G.resetProgress=function(){var p=G.pl;cleanup();S.idx=0;S.done=false;S.active=false;S.cur=null;S.step=-1;
 p.weapons={mazza:false,pistola:false,fucile:false};p.ammo={pistola:0,fucile:0};p.weapon='pugni';p.outfit=0;p.owned=[0];G.rob=null;
 G.applyOutfit();G.refreshWeaponMesh();for(var i=0;i<G.pois.length;i++)G.pois[i].cool=0;G.closeModal();};
G.resumeStoryAfterLoad=function(){if(!S.active&&!S.done&&S.idx>0){startChapter(S.idx);}};
})();
