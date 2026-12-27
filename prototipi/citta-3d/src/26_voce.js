// Voce del Padrino (Don Aurelio): sintesi vocale italiana, bassa e lenta. Gratis: usa la voce del dispositivo.
(function(){
var SS=window.speechSynthesis,ok=!!(SS&&window.SpeechSynthesisUtterance);
var on=true;try{on=localStorage.getItem('ar_voce')!=='0';}catch(e){}
var voice=null,list=[],vi=-1;
function score(v){var n=v.name||'',sc=0;
 if(/natural|neural|premium|enhanced|siri|online/i.test(n))sc+=6;
 if(/google/i.test(n))sc+=3;
 if(/luca|cosimo|diego|marco|giorgio|male|uomo|paolo/i.test(n))sc+=4;
 if(/elsa|alice|federica|isabella|female|donna|paola|google italiano/i.test(n)&&!/luca|cosimo|diego/i.test(n))sc-=1;
 if(v.localService===false)sc+=1;return sc;}
function pick(){
 if(!ok)return;var vs=SS.getVoices()||[];if(!vs.length)return;
 list=vs.filter(function(v){return /^it/i.test(v.lang);}).sort(function(a,b){return score(b)-score(a);});
 var saved=null;try{saved=localStorage.getItem('ar_voce_n');}catch(e){}
 var k=saved?list.map(function(v){return v.name;}).indexOf(saved):-1;
 vi=k>=0?k:0;voice=list[vi]||null;}
if(ok){pick();if(SS.onvoiceschanged!==undefined)SS.onvoiceschanged=pick;}
G.voiceStop=function(){if(ok){try{SS.cancel();}catch(e){}}};
G.voice=function(txt){
 if(!ok||!on||!txt)return;
 try{SS.cancel();
  var t=String(G.gtxt?G.gtxt(txt):txt).replace(/[\u{1F300}-\u{1FAFF}]/gu,'').replace(/\s+/g,' ');
  var u=new SpeechSynthesisUtterance(t);u.lang='it-IT';if(!voice)pick();if(voice)u.voice=voice;
  u.pitch=0.8;u.rate=0.92;u.volume=1;SS.speak(u);}catch(e){}};
// dialoghi di Don Aurelio
var _say=G.say;G.say=function(who,txt,cb){if(/Aurelio/.test(who||''))G.voice(txt);else G.voiceStop();return _say.apply(this,arguments);};
// ferma la voce quando il dialogo o il briefing si chiudono
var dlg=document.getElementById('dlg'),brf=document.getElementById('brief');
var _um=G.updateMission;G.updateMission=function(){
 if(ok&&SS.speaking&&dlg&&brf&&dlg.style.display==='none'&&brf.style.display==='none')G.voiceStop();
 return _um.apply(this,arguments);};
// pulsante nella barra in alto
var tb=document.getElementById('topbtn');
if(tb&&ok){var b=document.createElement('button');b.id='bVoce';b.title='Voce del Padrino';
 var ref=function(){b.textContent=on?'\uD83D\uDDE3':'\uD83E\uDD10';b.style.opacity=on?1:.6;};ref();
 b.addEventListener('click',function(e){e.stopPropagation();on=!on;try{localStorage.setItem('ar_voce',on?'1':'0');}catch(x){}if(!on)G.voiceStop();ref();});
 tb.insertBefore(b,tb.firstChild);
 var n=document.createElement('button');n.id='bVoceN';n.title='Cambia voce';n.textContent='Voce \u25B6';
 n.addEventListener('click',function(e){e.stopPropagation();pick();if(!list.length){G.msg('Nessuna voce italiana trovata su questo dispositivo',3);return;}
  vi=(vi+1)%list.length;voice=list[vi];try{localStorage.setItem('ar_voce_n',voice.name);}catch(x){}
  on=true;try{localStorage.setItem('ar_voce','1');}catch(x){}ref();
  G.msg('Voce '+(vi+1)+'/'+list.length+': '+voice.name,2.5);G.voice('Capisci a me? In questa citt\u00E0 il rispetto si guadagna, non si chiede.');});
 tb.insertBefore(n,b.nextSibling);}
})();
