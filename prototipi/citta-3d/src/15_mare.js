// Mare aperto: container alla deriva, casse da recuperare in barca e il capitolo 9 della storia ("Il carico in mare").
(function(){
var NAT=G.NAT,S=G.story;
var CONT=[[800,-70,0.3,0,12.2],[814,-79,1.2,1,6.1],[788,-60,-0.6,2,12.2],[826,-64,0.1,3,6.1],[774,-78,1.9,4,12.2],[806,-48,2.4,0,6.1],[795,-94,0.8,1,12.2],[832,-92,-1.0,3,6.1],[770,-46,0.5,2,6.1],[860,-20,1.4,1,12.2],[742,-100,2.8,4,6.1]];
var CCOL=[0xc4521e,0x1f4e8c,0x8a1c1c,0x2f6b3a,0x8a8f94];
var conts=[],cratePts=[[812,-56],[762,-98],[676,142]];
var PIER={x:396,z:0,name:'PONTILE DEL LAGO',col:0x3bd1ff};
G.buildMare=function(scene){
 CONT.forEach(function(c,i){
  var L=c[4],col=CCOL[c[3]],dkc=G.carKit.dk(col,0.6),b=new G.Batch(),g=new THREE.Group();
  b.box(0,0.0,0,2.44,2.6,L,col);
  for(var k=-L/2+0.4;k<L/2-0.3;k+=0.45){b.box(1.24,0.15,k,0.08,2.3,0.2,dkc);b.box(-1.24,0.15,k,0.08,2.3,0.2,dkc);}
  b.box(0,2.6,0,2.5,0.1,L+0.05,dkc);b.box(0,-0.05,0,2.5,0.12,L+0.05,dkc);
  b.box(0,0.1,L/2+0.03,2.3,2.4,0.08,dk2(col));b.box(-0.55,0.3,L/2+0.09,0.08,2.0,0.06,0xb9bcc2);b.box(0.55,0.3,L/2+0.09,0.08,2.0,0.06,0xb9bcc2);
  b.box(0,1.2,-L/2-0.03,2.3,1.2,0.04,0xe8e8e8);
  b.meshes(new THREE.MeshLambertMaterial({vertexColors:true})).forEach(function(m){g.add(m);});
  g.position.set(c[0],0.5,c[1]);g.rotation.y=c[2];g.rotation.z=(i%3-1)*0.04;g.userData.ph=i*1.7;scene.add(g);conts.push(g);
  for(var q=-L/2+1.4;q<=L/2-1.2;q+=2.4)NAT.addCircle(c[0]+Math.sin(c[2])*q,c[1]+Math.cos(c[2])*q,1.5);});
 function dk2(h){return G.carKit.dk(h,0.8);}
};
// ---- casse galleggianti
var crates=[];
function crateMesh(){
 var g=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:0x6b4a2a}),d=new THREE.MeshLambertMaterial({color:0x2e2012});
 var b=new THREE.Mesh(new THREE.BoxGeometry(1.3,0.9,1.3),m);b.position.y=0.3;g.add(b);
 [-0.35,0.35].forEach(function(z){var s=new THREE.Mesh(new THREE.BoxGeometry(1.34,0.94,0.1),d);s.position.set(0,0.3,z);g.add(s);});
 var lb=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.3,0.02),new THREE.MeshBasicMaterial({color:0xf2f2f2}));lb.position.set(0,0.4,0.66);g.add(lb);
 var ring=new THREE.Mesh(new THREE.TorusGeometry(1.7,0.12,6,24),new THREE.MeshBasicMaterial({color:0x7dff6b,fog:false}));ring.rotation.x=Math.PI/2;ring.position.y=0.12;g.add(ring);g.userData.ring=ring;
 var col=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,60,14,1,true),new THREE.MeshBasicMaterial({color:0x7dff6b,transparent:true,opacity:0.22,depthWrite:false,side:THREE.DoubleSide,fog:false}));col.position.y=30;g.add(col);
 return g;}
function clearOf(x,z){for(var i=0;i<CONT.length;i++){var c=CONT[i];for(var q=-c[4]/2;q<=c[4]/2;q+=1.5)if(Math.hypot(c[0]+Math.sin(c[2])*q-x,c[1]+Math.cos(c[2])*q-z)<4.5)return false;}return true;}
function placeCrates(){
 clearCrates();
 cratePts.forEach(function(p,i){var x=p[0],z=p[1],t=0;while(!clearOf(x,z)&&t<30){x+=1.5;z-=1.0;t++;}
  var g=crateMesh();g.position.set(x,0.08,z);G.scene.add(g);crates.push({g:g,x:x,z:z,got:false,ph:i*2.1});});
}
function clearCrates(){crates.forEach(function(c){G.scene.remove(c.g);});crates=[];}
S.cargo=0;
function left(){return crates.filter(function(c){return !c.got;});}
function nearestLeft(){var pl=G.pl,best=null,bd=1e9;left().forEach(function(c){var d=Math.hypot(c.x-pl.x,c.z-pl.z);if(d<bd){bd=d;best=c;}});return best;}
G.updateMare=function(dt){
 conts.forEach(function(g){g.position.y=0.5+Math.sin(G.t*0.8+g.userData.ph)*0.06;g.rotation.x=Math.sin(G.t*0.6+g.userData.ph)*0.015;});
 crates.forEach(function(c){c.g.position.y=0.08+Math.sin(G.t*1.5+c.ph)*0.07;c.g.userData.ring.rotation.z+=dt*1.5;c.g.visible=!c.got;});};
function moored(){var pl=G.pl,best=null,bd=1e9;for(var i=0;i<G.cars.length;i++){var c=G.cars[i];if(c.kind!=='barca')continue;var d=Math.hypot(c.x-pl.x,c.z-pl.z);if(d<bd){bd=d;best=c;}}return best;}
// ---- nuovi tipi di passo della storia
S.ext.boat={
 target:function(){var b=moored();return b?{x:b.x,z:b.z,name:'BARCA',col:0x3bd1ff}:PIER;},
 update:function(){var pl=G.pl;if(pl.mode==='car'&&pl.car&&pl.car.kind==='barca'){G.msg('Salpa verso i container: segui le boe rosse e la colonna di luce',4);S.advance();}},
 hint:null};
S.ext.crates={
 begin:function(){S.cargo=0;placeCrates();},
 target:function(){var c=nearestLeft();return c?{x:c.x,z:c.z,name:'CASSA '+(S.cargo+1)+'/3',col:0x7dff6b}:null;},
 text:function(st){return 'Recupera le casse in mare: '+S.cargo+'/3 (colonne verdi, usa la barca; attenti ai coccodrilli)';},
 update:function(dt){var pl=G.pl,inBoat=pl.mode==='car'&&pl.car&&pl.car.kind==='barca',sw=pl.mode==='foot'&&pl.swim;
  if(!inBoat&&!sw)return;
  crates.forEach(function(c){if(c.got)return;if(Math.hypot(c.x-pl.x,c.z-pl.z)<(inBoat?6.2:3.2)){c.got=true;S.cargo++;G.pl.money+=200;G.msg('Cassa recuperata '+S.cargo+'/3 (+$200)',3);}});
  if(S.cargo>=3){S.advance();}},
 clean:function(){clearCrates();S.cargo=0;}};
S.ext.allarme={
 begin:function(){
  G.pl.crimeCool=0;G.crime(2,'La guardia costiera ti ha visto! La polizia ti aspetta al pontile');G.pl.wanted=Math.max(G.pl.wanted,2);G.pl.lastCrime=G.t;
  for(var k=0;k<2;k++){var c=G.spawnPolice(true,true);c.x=344;c.z=k?9:-9;c.a=-Math.PI/2;c.sp=0;c.ni=0;c.nj=0;}
  S.advance();}};
// ---- capitolo 9
G.STORY.push({title:'Il carico in mare',retry:0,brief:[
 'Una nave in avaria al largo, a est della città, si è liberata di qualche container. Dentro ce n\'erano tre pieni di roba che sulla carta non è mai esistita. Roba nostra.',
 'Fuori dal cancello est la strada porta al Lago Nero. Al pontile ci sono delle barche ormeggiate: prendine una e portati al largo. Le boe rosse ti guidano fino ai container, e le tre casse sono segnate da colonne di luce verde.',
 'Attento all\'acqua. Nelle zone basse a sud vivono i coccodrilli, e non accettano né scuse né pagamenti. L\'ultima cassa galleggia vicino all\'isolotto, proprio dove fanno il nido. Se cadi in acqua, nuota subito verso la barca.',
 'Recupera le tre casse e riportale al pontile. Qualcuno alla guardia costiera avrà sentito la radio: quando arrivi, la polizia ti aspetta. Seminala e porta tutto al garage. Duchessa dice che porta fortuna a chi non annega.'],
 steps:[
 {t:'goto',to:PIER,txt:'Esci dal cancello est e raggiungi il PONTILE DEL LAGO (cerchio azzurro)',r:11,veh:'any',time:0,pay:0},
 {t:'boat',txt:'Sali su una barca ormeggiata: avvicinati e premi E',hint:function(where,t,K){return 'Le barche sono ormeggiate ai lati del pontile, '+where+'. Avvicinati a una e premi '+K('Esali')+' per salire. Poi W accelera, A e D sterzano.';}},
 {t:'crates',txt:'Recupera le casse in mare',hint:function(where,t,K){return 'Segui le boe rosse verso est: i container sono a circa 450 metri dal pontile. La cassa più vicina è '+where+'. Guida la barca fino alla colonna verde: si raccoglie da sola. Evita le zone con i coccodrilli e, se sei in acqua, risali con '+K('Esali')+'.';}},
 {t:'allarme'},
 {t:'goto',to:{x:388,z:0,name:'PONTILE DEL LAGO',col:0x3bd1ff},txt:'Torna in barca al PONTILE DEL LAGO: la polizia ti aspetta',r:12,veh:'boat',time:0,pay:0,
  hint:function(where){return 'Torna al pontile in barca, '+where+'. La polizia è sulla riva: non può entrare in acqua, quindi pensa prima a un piano per scendere.';}},
 {t:'clean',txt:'Scendi dalla barca e semina la polizia'},
 {t:'goto',to:'garage',txt:'Porta il carico al GARAGE FERRANTE',r:7,veh:'any',time:0,pay:2500},
 {t:'say',who:'Salvo',txt:'Tre casse, e nessun coccodrillo in meno... a parte quelli che hai fatto arrabbiare. Don Aurelio dice che il mare ti vuole bene. Per ora i capitoli finiscono qui: la città, il lago e il mare sono tuoi.'}]});
// i passi nuovi usano S.advance (esportato da 10_story.js)
})();
// aggancio finale: costruzione e aggiornamento delle zone fuori dalle mura
(function(){
var bp=G.buildPois;
G.buildPois=function(scene){bp.call(this,scene);G.buildNature(scene);G.buildMare(scene);G.spawnBoats();G.spawnCrocs();};
var um=G.updateMission;
G.updateMission=function(dt){um.call(this,dt);G.updateNature(dt);G.updateCrocs(dt);G.updateMare(dt);};
})();
