// Voce del Padrino (Don Aurelio): sintesi vocale italiana, bassa e lenta. Gratis: usa la voce del dispositivo.
(function(){
var SS=window.speechSynthesis,ok=!!(SS&&window.SpeechSynthesisUtterance);
var on=true;try{on=localStorage.getItem('ar_voce')!=='0';}catch(e){}
var voice=null;
function pick(){
 if(!ok)return;var vs=SS.getVoices()||[];if(!vs.length)return;
 var it=vs.filter(function(v){return /^it/i.test(v.lang);});
 voice=it.filter(function(v){return /luca|cosimo|diego|marco|male|uomo|giorgio/i.test(v.name);})[0]||it[0]||null;}
if(ok){pick();if(SS.onvoiceschanged!==undefined)SS.onvoiceschanged=pick;}
G.voiceStop=function(){if(ok){try{SS.cancel();}catch(e){}}};
G.voice=function(txt){
 if(!ok||!on||!txt)return;
 try{SS.cancel();
  var t=String(G.gtxt?G.gtxt(txt):txt).replace(/[\u{1F300}-\u{1FAFF}]/gu,'').replace(/\s+/g,' ');
  var u=new SpeechSynthesisUtterance(t);u.lang='it-IT';if(!voice)pick();if(voice)u.voice=voice;
  u.pitch=0.35;u.rate=0.8;u.volume=1;SS.speak(u);}catch(e){}};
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
 tb.insertBefore(b,tb.firstChild);}
})();
