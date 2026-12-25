// AUDIO: musica di sottofondo e suoni, tutti sintetizzati dal browser (nessun file, nessun diritto d'autore)
(function(){
var AC=null,master,musicBus,sfxBus,engBus,noiseBuf,comp;
var musicOn=true,sfxOn=true,started=false;
try{var sv=localStorage.getItem('ar-audio');if(sv){var o=JSON.parse(sv);musicOn=o.m!==false;sfxOn=o.s!==false;}}catch(e){}
function saveAudio(){try{localStorage.setItem('ar-audio',JSON.stringify({m:musicOn,s:sfxOn}));}catch(e){}}
function ensure(){
 if(AC)return true;
 var A=window.AudioContext||window.webkitAudioContext;if(!A)return false;
 try{AC=new A();}catch(e){AC=null;return false;}
 G.ac=AC;
 comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=6;comp.attack.value=0.004;comp.release.value=0.2;
 master=AC.createGain();master.gain.value=0.9;master.connect(comp);comp.connect(AC.destination);
 musicBus=AC.createGain();musicBus.gain.value=0;musicBus.connect(master);
 sfxBus=AC.createGain();sfxBus.gain.value=sfxOn?1.0:0;sfxBus.connect(master);
 engBus=AC.createGain();engBus.gain.value=sfxOn?0.5:0;engBus.connect(master);
 noiseBuf=AC.createBuffer(1,AC.sampleRate*1.5,AC.sampleRate);
 var d=noiseBuf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 return true;}
function resume(){if(!ensure())return;if(AC.state==='suspended'&&AC.resume)AC.resume();
 if(!started){started=true;engineInit();setInterval(musicTick,90);setInterval(tick,50);}}
['pointerdown','keydown','touchstart'].forEach(function(ev){addEventListener(ev,resume,{passive:true});});
document.addEventListener('visibilitychange',function(){if(!AC)return;if(document.hidden){AC.suspend&&AC.suspend();}else if(AC.resume)AC.resume();});

// ---------- strumenti di base
function now(){return AC.currentTime;}
function noise(t,dur,type,f,q,vol,bus,fEnd){
 var s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;
 var fl=AC.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(fEnd)fl.frequency.exponentialRampToValueAtTime(fEnd,t+dur);fl.Q.value=q||0.7;
 var g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 s.connect(fl);fl.connect(g);g.connect(bus||sfxBus);s.start(t,Math.random()*0.5);s.stop(t+dur+0.02);}
function tone(t,dur,type,f0,f1,vol,bus,att){
 var o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+(att||0.004));g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.connect(g);g.connect(bus||sfxBus);o.start(t);o.stop(t+dur+0.03);}

// ---------- effetti
var FX={
 shot:function(t){ // pistola: schiocco secco + corpo + coda
  noise(t,0.14,'highpass',1500,0.5,1.8);noise(t,0.07,'bandpass',3200,1.2,1.2);
  tone(t,0.12,'sine',220,55,1.4);noise(t+0.02,0.35,'lowpass',900,0.5,0.22,null,200);},
 boom:function(t){ // fucile a pompa: botto grosso
  noise(t,0.2,'highpass',700,0.4,1.0);noise(t,0.45,'lowpass',2400,0.6,0.9,null,150);
  tone(t,0.35,'sine',130,28,1.0);tone(t,0.2,'sawtooth',90,30,0.35);noise(t+0.05,0.8,'lowpass',500,0.5,0.28,null,120);
  noise(t+0.28,0.12,'bandpass',2000,2,0.3);},
 hit:function(t){tone(t,0.12,'sine',170,50,1.6);noise(t,0.07,'lowpass',1600,0.8,1.0);},
 swing:function(t){noise(t,0.18,'bandpass',500,1.5,3,null,2600);},
 bite:function(t){noise(t,0.2,'lowpass',900,1.2,1.8);tone(t,0.28,'sawtooth',110,55,0.8);noise(t+0.1,0.12,'bandpass',2600,3,0.8);},
 splash:function(t){noise(t,0.5,'bandpass',900,0.9,1.6,null,2500);noise(t+0.05,0.35,'lowpass',400,0.7,1.0);},
 door:function(t){tone(t,0.09,'square',140,60,0.5);noise(t,0.05,'bandpass',1800,2,0.45);noise(t+0.06,0.04,'highpass',2500,1,0.3);},
 crash:function(t){noise(t,0.5,'lowpass',2200,0.7,0.95,null,200);tone(t,0.3,'sawtooth',90,30,0.7);noise(t+0.02,0.22,'highpass',3000,0.7,0.5);},
 cash:function(t){tone(t,0.35,'triangle',1318,1318,0.4);tone(t+0.09,0.5,'triangle',1760,1760,0.4);},
 click:function(t){noise(t,0.025,'highpass',3000,1,0.4);},
 chop:function(t){noise(t,0.11,'lowpass',320,0.8,0.7,null,110);tone(t,0.09,'sine',68,42,0.6);},
 sil:function(t){noise(t,0.07,'bandpass',2600,1.6,0.55);tone(t,0.05,'sine',260,110,0.45);noise(t+0.02,0.12,'lowpass',700,0.6,0.12,null,200);},
 alarm:function(t){for(var i=0;i<4;i++){tone(t+i*0.36,0.16,'square',920,920,0.35);tone(t+i*0.36+0.18,0.16,'square',690,690,0.35);}}
};
G.sfx=function(k){if(!sfxOn||!AC||AC.state!=='running')return;if(G.paused&&k!=='click')return;var f=FX[k];if(f)f(now());};

// ---------- motori (suono continuo del mezzo guidato)
var E={};
function engineInit(){
 function osc(type){var o=AC.createOscillator();o.type=type;o.start();return o;}
 E.o1=osc('sawtooth');E.o2=osc('square');E.o3=osc('sawtooth');
 E.lp=AC.createBiquadFilter();E.lp.type='lowpass';E.lp.frequency.value=400;E.lp.Q.value=2;
 E.g=AC.createGain();E.g.gain.value=0;
 E.o1.connect(E.lp);E.o2.connect(E.lp);E.o3.connect(E.lp);E.lp.connect(E.g);E.g.connect(engBus);
 // rumore di ruote/acqua
 var s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;E.bp=AC.createBiquadFilter();E.bp.type='bandpass';E.bp.frequency.value=600;E.bp.Q.value=0.8;
 E.ng=AC.createGain();E.ng.gain.value=0;s.connect(E.bp);E.bp.connect(E.ng);E.ng.connect(engBus);s.start();
 // sirena
 E.si=AC.createOscillator();E.si.type='sawtooth';E.si.frequency.value=700;E.sf=AC.createBiquadFilter();E.sf.type='bandpass';E.sf.frequency.value=900;E.sf.Q.value=1.2;
 E.sg=AC.createGain();E.sg.gain.value=0;E.si.connect(E.sf);E.sf.connect(E.sg);E.sg.connect(engBus);E.si.start();}
function setP(p,v,t){p.setTargetAtTime(v,now(),t||0.06);}
function engineUpdate(){
 var pl=G.pl,active=G.running&&!G.paused&&!G.modal&&!G.inside&&sfxOn;
 var c=pl&&pl.mode==='car'?pl.car:null;
 var sp=c?Math.abs(c.sp||0):0,k=c?c.kind:'';
 var tone1=0,noiseG=0,cut=400,f=50,nf=600,eng=0;
 if(active&&c){
  var thr=G.keys&&(G.keys.KeyW||G.keys.ArrowUp)?1:0;
  if(k==='elicottero'){noiseG=0;tone1=0;}
  else if(k==='bici'){noiseG=Math.min(0.10,sp*0.01);nf=1200+sp*40;}
  else if(k==='skate'){noiseG=Math.min(0.2,sp*0.02);nf=400+sp*60;}
  else if(k==='monopattino'){tone1=0.03;f=180+sp*14;cut=2500;noiseG=Math.min(0.06,sp*0.006);nf=900;eng='e';}
  else if(k==='barca'){f=34+sp*1.9+thr*4;tone1=0.12+Math.min(0.1,sp*0.008);cut=260+sp*18;noiseG=Math.min(0.5,0.05+sp*0.03);nf=500+sp*35;eng='boat';}
  else if(k==='moto'){f=78+(sp%7)*13+sp*4;tone1=0.07+Math.min(0.09,sp*0.007)+thr*0.02;cut=900+sp*60;noiseG=Math.min(0.08,sp*0.004);nf=800;eng='moto';}
  else{ // auto, volante, blindato
   f=42+(sp%9)*6.2+sp*1.9;tone1=0.07+Math.min(0.08,sp*0.005)+thr*0.03;cut=320+sp*35;noiseG=Math.min(0.12,sp*0.006);nf=700+sp*20;eng='car';}
 }
 E.o1.frequency.setTargetAtTime(f,now(),0.05);
 E.o2.frequency.setTargetAtTime(f*0.5,now(),0.05);
 E.o3.frequency.setTargetAtTime(f*1.012,now(),0.05);
 E.lp.frequency.setTargetAtTime(cut,now(),0.08);
 setP(E.g.gain,tone1,0.08);setP(E.ng.gain,noiseG,0.1);E.bp.frequency.setTargetAtTime(nf,now(),0.1);
 // sirena: volante in inseguimento vicina
 var sirenV=0;
 if(active&&pl.wanted>0&&G.cars){
  var best=1e9;for(var i=0;i<G.cars.length;i++){var q=G.cars[i];if(q.police&&!q.dead&&(q.chase||q.ai)){var d=Math.hypot(q.x-pl.x,q.z-pl.z);if(d<best)best=d;}}
  if(best<140)sirenV=Math.min(0.09,0.09*(1-best/140));}
 var ph=(now()%1.3)/1.3,fr=ph<0.5?620+ph*2*520:1140-(ph-0.5)*2*520;
 E.si.frequency.setTargetAtTime(fr,now(),0.03);setP(E.sg.gain,sirenV,0.2);}

// ---------- eventi rilevati dallo stato di gioco
var last={mode:null,swim:false,sp:0,money:0,wanted:0};
function tick(){
 if(!AC||!G.pl)return;
 var pl=G.pl,run=G.running&&!G.paused;
 if(run){
  var mode=pl.mode,swim=!!pl.swim;
  var sp=pl.mode==='car'&&pl.car?Math.abs(pl.car.sp||0):0;
  if(last.mode&&mode!==last.mode)G.sfx('door');
  if(swim&&!last.swim)G.sfx('splash');
  if(last.sp>7&&sp<last.sp*0.45&&mode==='car'&&pl.car&&pl.car.kind!=='bici'&&pl.car.kind!=='skate'&&pl.car.kind!=='monopattino')G.sfx('crash');
  if(pl.money-last.money>=50)G.sfx('cash');
  last.mode=mode;last.swim=swim;last.sp=sp;last.money=pl.money;
 }
 try{engineUpdate();}catch(e){}
}

// ---------- musica: boom-bap/trap scuro, La minore, 88 bpm
var BPM=88,STEP=60/BPM/4,nextT=0,step=0;
var KICK=[[0,7,10],[0,6,10,15],[0,7,10],[0,5,10,13]];
var BASS=[[[0,55,3],[6,55,2],[10,65.4,3],[14,55,2]],[[0,55,3],[7,55,2],[10,82.4,3],[13,73.4,2]],[[0,43.65,3],[6,43.65,2],[10,49,3],[14,43.65,2]],[[0,41.2,4],[8,41.2,2],[11,49,2],[14,51.9,2]]];
var CHORD=[[220,261.6,329.6],[220,261.6,329.6,392],[174.6,220,261.6,329.6],[164.8,207.7,246.9,329.6]];
var LEAD=[[],[[4,659.3,3],[7,587.3,2],[10,523.3,4]],[],[[2,493.9,2],[6,523.3,3],[10,659.3,2],[12,622.3,5]]];
function mTone(t,dur,type,f0,f1,vol,cut){
 var o=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 fl.type='lowpass';fl.frequency.value=cut||2000;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.connect(fl);fl.connect(g);g.connect(musicBus);o.start(t);o.stop(t+dur+0.05);}
function mNoise(t,dur,type,f,vol,q){noise(t,dur,type,f,q||0.8,vol,musicBus);}
function scheduleStep(t,s){
 var bar=Math.floor(s/16)%4,st=s%16;
 // cassa
 if(KICK[bar].indexOf(st)>=0){mTone(t,0.22,'sine',130,42,0.95,400);}
 // rullante
 if(st===4||st===12){mNoise(t,0.2,'bandpass',1900,0.5,0.9);mTone(t,0.12,'triangle',210,120,0.45,1800);}
 // hi-hat
 if(st%2===0){mNoise(t,0.04,'highpass',7000,st%4===0?0.2:0.12,0.7);}
 else if((bar===1||bar===3)&&(st===13||st===15)){mNoise(t,0.03,'highpass',7500,0.11,0.7);}
 if(st===10&&bar===3){mNoise(t,0.12,'highpass',6500,0.12,0.7);}
 // basso 808
 BASS[bar].forEach(function(n){if(n[0]===st){mTone(t,STEP*n[2]*1.05,'sine',n[1]*1.04,n[1],0.7,300);mTone(t,STEP*n[2],'triangle',n[1]*2,n[1]*2,0.08,500);}});
 // accordi scuri (piano elettrico in La minore)
 if(st===0||(st===8&&bar%2===1)){CHORD[bar].forEach(function(f,i){mTone(t+i*0.012,STEP*(st===0?7:5),'triangle',f,f*0.998,0.055,1400);mTone(t+i*0.012,STEP*(st===0?7:5),'sine',f*2,f*2,0.02,2000);});}
 // melodia rada
 LEAD[bar].forEach(function(n){if(n[0]===st){mTone(t,STEP*n[2],'square',n[1],n[1]*0.997,0.03,1500);mTone(t+STEP*0.75,STEP*n[2],'square',n[1],n[1]*0.997,0.012,1200);}});
 // fruscio a inizio frase
 if(s%64===0)mNoise(t,1.2,'highpass',3500,0.025,0.5);}
function musicTick(){
 if(!AC||AC.state!=='running')return;
 var want=musicOn&&G.running&&!G.inside?(G.paused?0.1:0.3):(musicOn&&G.running&&G.inside?0.12:0);
 if(!G.running&&musicOn)want=0.18; // menu: musica più bassa
 musicBus.gain.setTargetAtTime(want,now(),0.4);
 if(!musicOn)return;
 if(nextT<now()-0.5)nextT=now()+0.05;
 while(nextT<now()+0.35){scheduleStep(nextT,step);nextT+=STEP*(step%2===0?1.06:0.94); step++;} // leggero swing
}

// ---------- tasti per attivare/disattivare
function refreshBtns(){
 var b=document.getElementById('bSnd'),m=document.getElementById('bSndM');
 var txt=musicOn&&sfxOn?'Audio: tutto':(musicOn?'Audio: solo musica':(sfxOn?'Audio: solo suoni':'Audio: muto'));
 if(b){b.textContent=musicOn||sfxOn?'\uD83D\uDD0A':'\uD83D\uDD07';b.title=txt;}
 if(m)m.textContent=txt+' (tocca per cambiare)';}
function cycle(){
 // tutto -> solo suoni -> muto -> solo musica -> tutto
 if(musicOn&&sfxOn){musicOn=false;}else if(!musicOn&&sfxOn){sfxOn=false;}else if(!musicOn&&!sfxOn){musicOn=true;}else{sfxOn=true;}
 saveAudio();if(AC){sfxBus.gain.value=sfxOn?1.0:0;engBus.gain.value=sfxOn?0.5:0;if(!musicOn)musicBus.gain.setTargetAtTime(0,now(),0.1);}
 refreshBtns();}
function wire(){
 var b=document.getElementById('bSnd'),m=document.getElementById('bSndM');
 [b,m].forEach(function(x){if(x)x.addEventListener('click',function(e){resume();cycle();e.stopPropagation();});});
 refreshBtns();}
addEventListener('keydown',function(e){if(e.code==='KeyM'&&G.running&&!G.modal){resume();cycle();}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
// suono del colpo a vuoto/mazza
var _pu=G.punch;G.punch=function(){var pl=G.pl,had=pl.punchT>0;_pu.apply(this,arguments);if(!had&&pl.punchT>0)G.sfx('swing');};
var _at=G.attack;G.attack=function(){var pl=G.pl,w=pl.weapon,ready=pl.atkT<=0;_at.apply(this,arguments);if(ready&&w==='mazza'&&pl.atkT>0)G.sfx('swing');};
var an=null,buf=null;
G.audio={node:function(){return comp;},level:function(){if(!AC)return -1;if(!an){an=AC.createAnalyser();an.fftSize=2048;comp.connect(an);buf=new Float32Array(an.fftSize);}an.getFloatTimeDomainData(buf);var m=0;for(var i=0;i<buf.length;i++)m=Math.max(m,Math.abs(buf[i]));return m;},cycle:cycle,state:function(){return {music:musicOn,sfx:sfxOn,ctx:AC&&AC.state};}};
})();
