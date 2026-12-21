// Guida al prossimo luogo (indicatore sullo schermo, minimappa) e tasto Suggerimento (max 2 per livello)
(function(){
var $=function(i){return document.getElementById(i);};
var S=G.story,MAXH=2;
function hex(c){return '#'+('000000'+(c||0xffffff).toString(16)).slice(-6);}
function tgt(){var t=G.storyTarget&&G.storyTarget();if(t)return t;
 // fuori dalla storia: la consegna al punto giallo
 if(G.mission&&G.mission.mesh&&G.mission.mesh.visible)return{x:G.mission.x,z:G.mission.z,name:'CONSEGNA',col:0xffd23b};return null;}
function tcol(t){return t.red?'#ff2a2a':hex(t.col);}

// ---- indicatore sullo schermo: nome del luogo, distanza e freccia verso il bordo se è fuori vista
var mk=document.createElement('div');mk.id='tgtMk';
mk.innerHTML='<div id="tgtArr"></div><div id="tgtLbl"><b id="tgtName"></b><span id="tgtDist"></span></div>';
document.body.insertBefore(mk,$('mission'));
var v3=new THREE.Vector3(),boost=0;
function updMarker(){
 var t=tgt(),pl=G.pl;
 if(!t||!G.running||G.paused||G.modal||$('brief').style.display==='block'){mk.style.display='none';return;}
 var d=Math.hypot(t.x-pl.x,t.z-pl.z);if(d<3.5){mk.style.display='none';return;}
 mk.style.display='block';var c=tcol(t);
 $('tgtName').textContent=t.name||'OBIETTIVO';$('tgtDist').textContent=' · '+Math.round(d)+' m';
 mk.style.setProperty('--tc',c);mk.classList.toggle('boost',boost>0);
 v3.set(t.x,Math.min(14,4+d*0.04),t.z).project(G.camera);
 var W=innerWidth,H=innerHeight,ctl=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ctlH'))||0;
 var x=(v3.x+1)/2*W,y=(1-v3.y)/2*H,behind=v3.z>1;
 if(behind){x=W-x;y=H-y;}
 var mi=$('mission').getBoundingClientRect(),mL=70,mR=W-70,mT=Math.max(110,mi.bottom+(H<500?30:46)),mB=Math.max(H-ctl-(G.coarse?28:90),mT+10),off=behind||x<mL||x>mR||y<mT||y>mB;
 if(off){var cx=W/2,cy=(mT+mB)/2,dx=x-cx,dy=y-cy;if(behind&&Math.abs(dy)<1)dy=1;
  var k=Math.min(Math.abs((dx>0?mR-cx:cx-mL)/(dx||1e-6)),Math.abs((dy>0?mB-cy:cy-mT)/(dy||1e-6)));
  x=cx+dx*k;y=cy+dy*k;mk.classList.add('edge');mk.classList.toggle('up',y>H*0.45);$('tgtArr').style.transform='rotate('+Math.atan2(dy,dx)+'rad)';}
 else{mk.classList.remove('edge','up');$('tgtArr').style.transform='';}
 mk.style.left=Math.round(x)+'px';mk.style.top=Math.round(y)+'px';
 // l'etichetta non deve uscire dallo schermo
 var lb=$('tgtLbl');lb.style.marginLeft='0px';var r=lb.getBoundingClientRect();
 if(r.left<6)lb.style.marginLeft=Math.round(6-r.left)+'px';else if(r.right>W-6)lb.style.marginLeft=Math.round(W-6-r.right)+'px';}

// ---- minimappa: linea tratteggiata verso il luogo e anello colorato intorno
var baseMini=G.drawMiniExtra;
G.drawMiniExtra=function(mx,Sc,pl){
 if(baseMini)baseMini(mx,Sc,pl);
 var t=tgt();if(!t)return;
 var lim=60/Sc*0.95,dx=t.x-pl.x,dz=t.z-pl.z,d=Math.hypot(dx,dz),tx=t.x,tz=t.z,far=d>lim;
 if(far){tx=pl.x+dx/d*lim;tz=pl.z+dz/d*lim;}
 var c=tcol(t);mx.save();mx.strokeStyle=c;mx.globalAlpha=.85;mx.lineWidth=2.2/Sc;mx.setLineDash([4/Sc,3/Sc]);mx.lineDashOffset=-G.t*8/Sc;
 mx.beginPath();mx.moveTo(pl.x,pl.z);mx.lineTo(tx,tz);mx.stroke();mx.setLineDash([]);mx.globalAlpha=1;
 var r=(9+3*Math.sin(G.t*5)+(boost>0?4:0))/Sc;mx.lineWidth=2.6/Sc;mx.beginPath();mx.arc(tx,tz,r,0,6.283);mx.stroke();
 mx.strokeStyle='#000';mx.lineWidth=1/Sc;mx.beginPath();mx.arc(tx,tz,r+1.6/Sc,0,6.283);mx.stroke();
 mx.restore();};

// ---- tasto Suggerimento
var tb=$('topbtn'),bh=document.createElement('button');bh.id='bHint';
bh.innerHTML='&#128161; <span class="hl">Suggerimento</span> <b id="hintN">2</b>';
tb.insertBefore(bh,tb.firstChild);
S.hints={lvl:0,used:0};
function lvl(){return S.done?-1:S.idx;}
function left(){if(S.hints.lvl!==lvl()){S.hints={lvl:lvl(),used:0};}return MAXH-S.hints.used;}
function refresh(){var n=left();$('hintN').textContent=n;bh.classList.toggle('none',n<=0);
 bh.title='Suggerimento: ti dice cosa fare adesso ('+n+' rimasti in questo livello). Tasto H';}
function dirTo(x,z){
 var p=new THREE.Vector3(x,1,z).applyMatrix4(G.camera.matrixWorldInverse),a=Math.atan2(p.x,-p.z)*180/Math.PI,d=Math.round(Math.hypot(x-G.pl.x,z-G.pl.z));
 var w=Math.abs(a)<30?'davanti a te':Math.abs(a)>150?'alle tue spalle':a>0?(a<75?'davanti, sulla destra':'alla tua destra'):(a>-75?'davanti, sulla sinistra':'alla tua sinistra');
 return w+', a '+d+' metri';}
function K(k){var c=G.coarse;
 if(k==='E')return c?'il tasto «Entra»':'il tasto E';
 if(k==='Esali')return c?'il tasto «Sali»':'il tasto E';
 if(k==='Escendi')return c?'il tasto «Scendi»':'il tasto E';
 if(k==='atk')return c?'il grande tasto rosso':'Spazio';
 if(k==='arma')return c?'il tasto «Arma»':'Q';return k;}
var WN={pistola:'la pistola',fucile:'il fucile a pompa',mazza:'la mazza'};
function seeIt(t){return ' Sulla minimappa segui la linea tratteggiata; in città la colonna di luce e la freccia con il nome ti mostrano dove andare.';}
function hintText(){
 var pl=G.pl,st=S.cur,t=tgt(),car=pl.mode==='car';
 if(S.done)return 'La storia per ora è finita. Esplora la città, fai consegne al punto giallo o prova le rapine.';
 if(!S.active){var b=G.poiById.bar;
  return 'Vai al BAR SCIARRA, '+dirTo(b.x,b.z)+'.'+seeIt(t)+(car?' Nel cerchio arancione scendi dal veicolo ('+K('Escendi')+'), poi ':' Con un\'auto fai prima: avvicinati a una macchina e premi '+K('Esali')+'. Nel cerchio arancione, a piedi, ')+'premi '+K('E')+' per parlare con Don Aurelio.';}
 if(!st)return 'Segui le indicazioni in alto.';
 var where=t?dirTo(t.x,t.z):'';
 if(st.hint)return typeof st.hint==='function'?st.hint(where,t,K):st.hint;
 switch(st.t){
 case 'robAll':{var all=G.pois.filter(function(p){return p.type===(st.type||'market');}),k=all.filter(function(p){return S.robbed[p.id];}).length;
  return 'Ti mancano '+(all.length-k)+' market su '+all.length+'. Il più vicino è il '+t.name+', '+where+'.'+seeIt(t)+' Lì, a piedi, entra nel cerchio verde e premi '+K('E')+' per entrare nel market. Dentro avvicinati alla cassa: se il cassiere alza le mani o scappa premi il pulsante Prendi la refurtiva, se reagisce colpiscilo con '+K('atk')+' e spostati quando compare il punto esclamativo. Poi esci con '+K('E')+' e scappa.';}
 case 'goto':return 'Raggiungi '+t.name+', '+where+'.'+seeIt(t)+(st.veh==='foot'?' L\'ultimo tratto va fatto a piedi: dentro il cerchio scendi dal veicolo con '+K('Escendi')+'.':'')+(S.timeLeft>0?' Hai solo '+Math.ceil(S.timeLeft)+' secondi: prendi un\'auto veloce.':'');
 case 'buy':{var a=G.poiById.armi,da=Math.hypot(a.x-pl.x,a.z-pl.z),pr={pistola:450,fucile:1300}[st.what]||0;
  return (da>4?'Vai all\'ARMERIA TONI, '+dirTo(a.x,a.z)+'. A piedi, nel cerchio rosso, premi '+K('E')+'.':'Sei all\'armeria: premi '+K('E')+' per entrare.')+' Nel negozio compra '+(WN[st.what]||st.what)+(pr?' ($'+pr+(pl.money<pr?': ti mancano $'+(pr-pl.money)+', fai qualche consegna al punto giallo':'')+')':'')+'.';}
 case 'rob':{var need=st.poi==='banca'?'il fucile':'un\'arma';
  return 'Vai a '+t.name+', '+where+'.'+seeIt(t)+' A piedi entra nel cerchio e premi '+K('E')+'. Dentro vai alla cassa e prendi la refurtiva; se chi sta al bancone reagisce, lotta ('+K('atk')+'): meglio con '+need+' in mano ('+K('arma')+').';}
 case 'kill':return (t?'Il bersaglio è il punto rosso, '+where+'. ':'')+'Avvicinati e colpiscilo con '+K('atk')+' (con la pistola puoi farlo da lontano).';
 case 'clean':return 'Hai '+pl.wanted+' stell'+(pl.wanted===1?'a':'e')+'. Allontanati dalle auto della polizia (lampeggiano sulla minimappa) e non commettere altri reati: ogni 25 secondi circa senza guai perdi una stella.';
 case 'getcar':return 'Avvicinati a un\'auto o a una moto (i quadratini grigi sulla minimappa) e premi '+K('Esali')+'.';
 case 'van':return 'Il furgone blindato è il punto rosso, '+where+'. Speronalo più volte con un\'auto lanciata (oltre 30 km/h) oppure sparagli finché si ferma.';
 case 'loot':return 'Il furgone è fermo, '+where+'. Avvicinati a piedi o in auto: i sacchi si prendono da soli.';
 }
 return 'Segui le indicazioni in alto: '+(G.storyText&&G.storyText()||'');}
G.useHint=function(){
 if(!G.running||G.paused||G.modal)return;
 if(left()<=0){G.msg('Hai già usato i 2 suggerimenti di questo livello',2.5);return;}
 var txt=hintText();S.hints.used++;refresh();boost=12;
 G.say('Suggerimento ('+left()+' rimast'+(left()===1?'o':'i')+' in questo livello)',txt);};
bh.onclick=function(){G.useHint();};
addEventListener('keydown',function(e){if(e.code==='KeyH'&&G.running&&!G.paused&&!G.modal)G.useHint();});

// salvataggio dei suggerimenti usati
var bs=G.extraSave,bl=G.extraLoad,br=G.resetProgress;
G.extraSave=function(o){if(bs)bs(o);o.hints=S.hints;};
G.extraLoad=function(s){if(bl)bl(s);S.hints=s.hints&&typeof s.hints.lvl==='number'?s.hints:{lvl:lvl(),used:0};};
G.resetProgress=function(){if(br)br();S.hints={lvl:0,used:0};};

// ogni fotogramma (insieme all'HUD)
var bh2=G.updateHUD;
G.updateHUD=function(dt){bh2(dt);if(boost>0)boost-=dt;updMarker();refresh();};
})();
