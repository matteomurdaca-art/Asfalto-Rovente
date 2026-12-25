// Storia: la Famiglia Ferrante (livelli a missioni, ognuno aperto dal briefing del boss)
(function(){
var $=function(i){return document.getElementById(i);};
var S=G.story={idx:0,step:-1,active:false,done:false,t:0,cur:null,van:null,target:null,tgt:null,ext:{}};
// S.ext: tipi di passo aggiunti da altri moduli (per esempio 15_mare.js): {begin(st),update(dt,st),target(st),text(st),clean()}
function P(id){return G.poiById[id];}
function PT(q){return{x:q.x,z:q.z,name:q.name,col:q.col};}
function say(who,txt){return{t:'say',who:who,txt:txt};}
function go(to,txt,o){o=o||{};return{t:'goto',to:to,txt:txt,r:o.r||5,veh:o.veh||'any',time:o.time||0,pay:o.pay||0};}
// Ogni livello si apre con il briefing del boss (brief), mostrato in una schermata a parte.
var CH=[
{title:'Il giro dei market',retry:1,brief:[
 'Entra, entra. Chiudi la porta, che il fumo deve restare qui dentro. E non sederti su quella poltrona: è di Duchessa. Lei in questa casa c\'era prima di te, e ci sarà anche dopo.',
 'Mi hanno parlato di te. Dicono che hai le mani svelte e la lingua corta. Bene: la prima qualità mi serve, la seconda mi serve di più.',
 'Io sono Aurelio Ferrante. Da trent\'anni in questa città la gente dorme tranquilla perché io decido che può farlo. È un servizio. E i servizi, {ragazzo|ragazza}, si pagano.',
 'Cinque negozianti se ne sono dimenticati. Il MARKET ALFA, il BETA, il GAMMA, il DELTA e l\'OMEGA. Mesi senza una busta, e la settimana scorsa uno di loro ha perfino riso, quando ha sentito il mio nome.',
 'Non voglio sangue: il sangue sporca i tappeti e porta i giornalisti. Voglio che capiscano. Prendi questa mazza. Entri, la fai vedere, apri la cassa e prendi tutto. Una cassa vuota spiega le cose meglio di cento parole. Qualcuno alzerà le mani, qualcuno scapperà dal retro, e qualcuno vorrà fare l\'eroe: con quelli, usa la mazza.',
 'I market li trovi segnati sulla mappa, l\'ordine lo scegli tu. La polizia si farà viva: tu sii più svelt{o|a} di lei.',
 'Quando li avrai visitati tutti, torni qui al Bar Sciarra e mi porti ogni centesimo. Ogni centesimo. Poi io ti darò la tua parte, perché chi è leale con me non resta mai a mani vuote.'],
 accept:'Accetta il lavoro',steps:[
 {t:'give',weapon:'mazza'},
 {t:'robAll',type:'market'},
 go('bar','Porta i soldi a Don Aurelio, al BAR SCIARRA (cerchio arancione)',{r:5,veh:'foot'}),
 {t:'handover',cut:0.3},
 say('Don Aurelio','Conto giusto. Hai mani svelte e la bocca chiusa: due qualità rare. Salvo, il mio uomo, ti chiamerà presto.')]},
{title:'Il pizzo',retry:0,brief:[
 'Duchessa ti saluta. Io pure: la tua visita ai market ha fatto più rumore di quanto speravo.',
 'L\'ALFA, il BETA e il GAMMA mi hanno fatto sapere che da questa settimana pagheranno puntuali. Hanno capito che la protezione costa meno di una vetrina nuova.',
 'Passa a ritirare le buste e portale a Salvo, al bar. Sii gentile, sorridi pure... ma fa\' in modo che il sorriso metta un po\' di paura.'],steps:[
 go('m1','Ritira la busta: MARKET ALFA',{r:4,pay:100}),
 go('m2','Ritira la busta: MARKET BETA',{r:4,pay:100}),
 go('m3','Ritira la busta: MARKET GAMMA',{r:4,pay:100}),
 go('bar','Porta le buste a Salvo, al bar',{r:5,pay:200}),
 say('Salvo','Ti sei fatt{o|a} notare dalle persone giuste. Vai così.')]},
{title:'Un ferro vero',retry:1,brief:[
 'Una mazza va bene per le casse. Ma per strada ci sono uomini che non si spaventano davanti a un pezzo di legno.',
 'Ti anticipo 600 dollari. Vai da Toni, l\'armiere: è un vecchio amico e non fa domande. Comprati una pistola.',
 'E ricorda: un\'arma è come un buon sigaro. Si tira fuori solo quando serve, e mai per farsi guardare.'],steps:[
 {t:'give',money:600},
 go('armi','Vai all\'ARMERIA TONI (cerchio rosso)',{r:4,veh:'foot'}),
 {t:'buy',what:'pistola',txt:'Compra la pistola da Toni (E nel cerchio)'},
 say('Toni','Ricorda: sparare attira la polizia. Q cambia arma, Spazio spara e la camera è la tua mira. Non sprecare i colpi.')]},
{title:'Il debito di Gino',retry:0,brief:[
 'Gino il Cane. Gli ho prestato dei soldi quando nessuno gli avrebbe dato nemmeno un caffè. Ora non paga, e va in giro a dire che Ferrante è diventato vecchio.',
 'Lo trovi vicino alla gioielleria, a fare il galletto. Fagli capire come funzionano le cose in questa città.',
 'Poi sparisci, semina la polizia e torna al garage. Io non ti ho mandato, e tu non mi hai mai visto.'],steps:[
 {t:'kill',near:'gioi',name:'Gino il Cane',txt:'Trova e ferma Gino il Cane (punto rosso)'},
 {t:'clean',txt:'Sparisci: semina la polizia'},
 go('garage','Torna al GARAGE FERRANTE',{r:7,pay:600}),
 say('Salvo','Pulito. Don Aurelio ha sentito il tuo nome.')]},
{title:'Oro sporco',retry:0,brief:[
 'Sai cosa c\'è dietro le vetrine di GIOIELLI ORO? I soldi dei nostri rivali, lavati e stirati come camicie.',
 'Entraci con l\'arma in mano e svuota la cassaforte. Non è un furto: è restituire l\'ordine naturale delle cose.',
 'Poi semina la polizia e nascondi tutto al garage. E stavolta, niente regali ai commessi.'],steps:[
 {t:'rob',poi:'gioi',txt:'Rapina GIOIELLI ORO: entra (E nel cerchio) e prendi la refurtiva'},
 {t:'clean',txt:'Scappa e semina la polizia'},
 go('garage','Nasconditi al GARAGE FERRANTE',{r:7,pay:300}),
 say('Salvo','Ti sei tenut{o|a} la cassa, ma hai mandato un bel messaggio.')]},
{title:'Il furgone blindato',retry:0,brief:[
 'Ogni giovedì un furgone blindato attraversa la città e porta in banca i soldi di gente che non conosco. Questa settimana li porterà a me.',
 'Te lo segno sulla mappa. Fermalo come preferisci: un\'auto addosso o qualche colpo ben piazzato. Basta che si fermi.',
 'Prendi i sacchi e portali al garage. E non contarli per strada: i soldi contati in fretta portano sfortuna.'],steps:[
 {t:'van',txt:'Ferma il furgone blindato (punto rosso): speronalo o sparagli'},
 {t:'loot',txt:'Prendi i sacchi dal furgone fermo'},
 {t:'clean',txt:'Scappa: semina la polizia'},
 go('garage','Porta i soldi al GARAGE FERRANTE',{r:7,pay:1000}),
 say('Salvo','Un bel colpo. Don Aurelio sorride, e non sorride mai.')]},
{title:'La soffiata',retry:0,brief:[
 'Qualcuno ha parlato. I fratelli di Gino sanno chi sei, e la polizia ha ricevuto una telefonata molto dettagliata.',
 'C\'è un pacco che deve arrivare al bar, e deve arrivarci adesso. Hai 110 secondi.',
 'Non farmi pentire di averti scelt{o|a}. Duchessa odia i cambi di programma, e io odio vederla nervosa.'],steps:[
 {t:'getcar',txt:'Prendi un veicolo, in fretta!'},
 {t:'wanted',n:2},
 go('bar','Porta il pacco al BAR SCIARRA prima che scada il tempo',{r:6,time:110}),
 {t:'clean',txt:'Semina la polizia'},
 {t:'give',money:800},
 say('Salvo','Respira. Ora Don Aurelio vuole parlarti di persona.')]},
{title:'Il colpo grosso',retry:1,brief:[
 '{Ragazzo|Ragazza}. Siediti, stavolta puoi. Duchessa ha deciso che sei dei nostri, e lei non sbaglia mai.',
 'La Banca del Lago. Il blindato era solo l\'antipasto: dentro quel caveau c\'è la pensione di metà dei miei nemici.',
 'Ti serve un fucile, ecco 1500 dollari. Toni sa già tutto. Fai il colpo e da domani in questa città nessuno ti chiederà più chi sei.'],steps:[
 {t:'give',money:1500},
 {t:'buy',what:'fucile',txt:'Compra il fucile a pompa da Toni (ARMERIA TONI)'},
 go('banca','Raggiungi la BANCA DEL LAGO (cerchio arancione)',{r:5,veh:'any'}),
 {t:'rob',poi:'banca',txt:'Rapina la banca: entra (E nel cerchio), la guardia può reagire'},
 go('garage','FUGGI! Raggiungi il GARAGE FERRANTE',{r:7}),
 {t:'clean',txt:'Semina la polizia'},
 {t:'give',money:5000},
 say('Don Aurelio','Benvenut{o|a} in Famiglia.'),
 say('Salvo','Aspetta, non esultare ancora: Don Aurelio ha già un altro lavoro per te. Stavolta si va fuori dalle mura, e c\'è di mezzo l\'acqua.')]}];
G.STORY=CH;
function markets(type){return G.pois.filter(function(p){return p.type===(type||'market');});}
function nextMarket(){var pl=G.pl,best=null,bd=1e9;markets(S.cur&&S.cur.type).forEach(function(p){if(S.robbed[p.id])return;var d=Math.hypot(p.x-pl.x,p.z-pl.z);if(d<bd){bd=d;best=p;}});return best;}
S.robbed={};S.loot=0;
G.storyRobbed=function(p){return S.active&&S.cur&&S.cur.t==='robAll'&&!!S.robbed[p.id];};
function target(){
 var st=S.cur;if(!st)return null;
 if(S.ext[st.t]&&S.ext[st.t].target)return S.ext[st.t].target(st);
 if(st.t==='goto'){var q=typeof st.to==='string'?P(st.to):st.to;return PT(q);}
 if(st.t==='buy')return PT(P('armi'));
 if(st.t==='rob')return PT(P(st.poi));
 if(st.t==='robAll'){var n=nextMarket();return n?PT(n):null;}
 if(st.t==='kill'&&S.target)return{x:S.target.x,z:S.target.z,red:true,name:st.name};
 if(st.t==='van'&&S.van)return{x:S.van.x,z:S.van.z,red:true,name:'FURGONE BLINDATO'};
 if(st.t==='loot'&&S.lootPos)return{x:S.lootPos.x,z:S.lootPos.z,name:'SACCHI DI SOLDI',col:0x7dff6b};
 if(st.t==='clean'||st.t==='getcar')return null;
 return null;}
G.storyTarget=function(){
 if(!S.active&&!S.done&&S.idx===0)return PT(P('bar'));
 return S.active?target():null;};
G.storyText=function(){
 if(S.done)return null;
 if(!S.active)return S.idx===0?'STORIA: vai al BAR SCIARRA (cerchio arancione), il boss ha un lavoro per te — oppure fai consegne al punto giallo':null;
 var st=S.cur;if(!st)return null;var tx=st.txt||'';
 if(st.t==='robAll'){var all=markets(st.type),k=all.filter(function(p){return S.robbed[p.id];}).length,n=nextMarket();tx='Rapina tutti i market: '+k+'/'+all.length+(n?' · il più vicino è '+n.name:'');}if(S.ext[st.t]&&S.ext[st.t].text)tx=S.ext[st.t].text(st)||tx;if(S.timeLeft>0)tx+=' ('+Math.ceil(S.timeLeft)+'s)';
 return 'Liv.'+(S.idx+1)+' · '+CH[S.idx].title+': '+tx;};
// dialogo
G.say=function(who,txt,cb){S.dlgT=performance.now();G.modal=true;$('dlg').style.display='flex';$('dlgWho').textContent=who;$('dlgTxt').textContent=G.gtxt?G.gtxt(txt):txt;S.dlgCb=cb;};
function dlgNext(){if($('dlg').style.display==='none')return;$('dlg').style.display='none';G.modal=false;var cb=S.dlgCb;S.dlgCb=null;if(cb)cb();}
$('dlgBtn').onclick=dlgNext;
addEventListener('keydown',function(e){if($('dlg').style.display!=='none'&&performance.now()-(S.dlgT||0)>350&&(e.code==='Space'||e.code==='Enter'||e.code==='KeyE')){e.preventDefault();dlgNext();}});
// beacon
var bg=null,bcyl,bring;
function ensureBeacon(){if(bg)return;bg=new THREE.Group();
 bcyl=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.4,120,16,1,true),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide,fog:false}));bcyl.position.y=60;bg.add(bcyl);
 bring=new THREE.Mesh(new THREE.TorusGeometry(2.9,.28,6,20),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}));bring.rotation.x=Math.PI/2;bring.position.y=1;bg.add(bring);
 bg.visible=false;G.scene.add(bg);}
// avanzamento
function cleanup(){
 if(S.target){var i=G.peds.indexOf(S.target);if(i>=0){G.peds.splice(i,1);}G.scene.remove(S.target.p.g);S.target=null;}
 if(S.van){G.removeCar(S.van);S.van=null;}
 for(var k in S.ext)if(S.ext[k].clean)S.ext[k].clean();
 S.lootPos=null;S.timeLeft=0;}
function beginStep(st){
 S.cur=st;S.t=0;
 if(S.ext[st.t]){if(S.ext[st.t].begin)S.ext[st.t].begin(st);return;}
 if(st.t==='say'){G.say(st.who,st.txt,advance);return;}
 if(st.t==='give'){var pl=G.pl;if(st.money){pl.money+=st.money;G.msg('+$'+st.money,2.5);}
  if(st.weapon){pl.weapons[st.weapon]=true;G.selectWeapon(st.weapon);G.msg('Don Aurelio ti ha dato: '+st.weapon,2.5);}advance();return;}
 if(st.t==='robAll'){markets(st.type).forEach(function(p){if(!S.robbed[p.id])p.cool=0;});if(allRobbed())advance();return;}
 if(st.t==='handover'){var pl2=G.pl,giv=Math.min(pl2.money,S.loot),cut=Math.round(S.loot*st.cut/10)*10;pl2.money+=cut-giv;
  G.msg('Consegni $'+giv+' a Don Aurelio. La tua parte: $'+cut,4);S.loot=0;advance();return;}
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
function allRobbed(){var st=S.cur;return markets(st&&st.type).every(function(p){return S.robbed[p.id];});}
function startChapter(i){S.idx=i;S.active=true;S.step=-1;S.robbed={};S.loot=0;cleanup();var ch=CH[i];
 if(ch.brief&&G.showBrief)G.showBrief({level:'LIVELLO '+(i+1),title:ch.title,lines:ch.brief,accept:ch.accept},advance);else advance();}
function chapterDone(){
 cleanup();S.cur=null;S.active=false;S.idx++;G.msg('Capitolo completato!',3);
 if(S.idx>=CH.length){S.done=true;S.idx=CH.length;return;}
 startChapter(S.idx);}
function fail(why){
 if(!S.active)return;G.msg(why,3.5);var ch=CH[S.idx];cleanup();
 // riparte dal passo indicato (il briefing non si ripete; i market già rapinati restano tali)
 S.step=(ch.retry||0)-1;advance();}
// finite le vite: il livello in corso ricomincia dal briefing
G.restartLevel=function(){if(!S.active)return false;var i=S.idx;cleanup();S.active=false;S.cur=null;startChapter(i);return true;};
G.onDie=function(){if(S.active)fail('Missione fallita: riprova il capitolo');};
G.storyTalk=function(p){
 if(S.done){G.say('Don Aurelio','Sei dei nostri, ormai. Goditi la città.');return;}
 if(S.active){G.say('Don Aurelio','Hai già un lavoro da finire. Pensa a quello, poi ne riparliamo.');return;}
 startChapter(S.idx);};
G.onRob=function(p,amt){var st=S.cur;if(!S.active||!st)return;
 if(st.t==='rob'&&st.poi===p.id){advance();return;}
 if(st.t==='robAll'&&p.type===(st.type||'market')&&!S.robbed[p.id]){S.robbed[p.id]=true;S.loot+=amt||0;
  if(allRobbed()){G.msg('Tutti i market rapinati! Porta i soldi al boss.',3.5);advance();}}};
G.onPedDown=function(p){if(S.active&&S.cur&&S.cur.t==='kill'&&p===S.target){G.msg('Fatto.',2);advance();}};
G.onCarDown=function(c){if(S.active&&S.cur&&S.cur.t==='van'&&c===S.van){G.msg('Il furgone è fermo!',2.5);advance();}};
function inVeh(){return G.pl.mode==='car';}
G.updateStory=function(dt){
 ensureBeacon();var pl=G.pl,st=S.cur;
 var tg=G.storyTarget();
 if(tg){bg.visible=true;bg.position.set(tg.x,0,tg.z);var c=tg.red?0xff2a2a:(tg.col||0xffffff);bcyl.material.color.setHex(c);bring.material.color.setHex(c);bring.rotation.z+=dt*2;bring.position.y=1+Math.sin(G.t*3)*.3;}
 else bg.visible=false;
 if(!S.active||!st)return;
 if(S.ext[st.t]){if(S.ext[st.t].update)S.ext[st.t].update(dt,st);return;}
 if(S.timeLeft>0){S.timeLeft-=dt;if(S.timeLeft<=0){fail('Tempo scaduto!');return;}}
 if(st.t==='goto'){var q=typeof st.to==='string'?P(st.to):st.to,d=Math.hypot(q.x-pl.x,q.z-pl.z);
  var okv=st.veh==='any'||(st.veh==='foot'&&!inVeh())||(st.veh==='veh'&&inVeh())||(st.veh==='boat'&&inVeh()&&pl.car.kind==='barca');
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
 if(s.story){S.idx=Math.min(s.story.idx||0,CH.length);S.done=!!s.story.done;S.active=false;if(S.done&&(s.story.idx||0)<CH.length){S.done=false;S.idx=s.story.idx;}}};
G.resetProgress=function(){var p=G.pl;cleanup();S.idx=0;S.done=false;S.active=false;S.cur=null;S.step=-1;
 p.weapons={mazza:false,pistola:false,fucile:false,silenziata:false,cecchino:false};p.ammo={pistola:0,fucile:0,silenziata:0,cecchino:0};p.weapon='pugni';p.outfit=0;p.owned=[0];G.rob=null;
 G.applyOutfit();G.refreshWeaponMesh();for(var i=0;i<G.pois.length;i++)G.pois[i].cool=0;G.closeModal();};
S.advance=advance;S.fail=fail; // usati dai passi aggiunti da altri moduli (S.ext)
G.resumeStoryAfterLoad=function(){if(!S.active&&!S.done&&S.idx>0){startChapter(S.idx);}};
})();
