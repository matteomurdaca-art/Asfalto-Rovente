// Barra dei comandi in basso: tasti su PC, joystick e pulsanti su telefono e tablet.
// Ogni comando si illumina quando lo premi (o quando il gioco lo sta usando), con l'etichetta
// che cambia a seconda di cosa stai facendo (a piedi, in auto, in moto...).
(function(){
var $=function(i){return document.getElementById(i);};
var K=G.keys,bar=$('ctl'),state=$('ctlState'),touch=!!G.coarse,held={},items=[];
var ICON={
 hit:'<path d="M12 2l2.4 5.6 6-1.6-3.6 5 4.7 4.2-6.2.3L14 21.6l-2-5.4-3.4 5.2-.3-6.1L2.5 15l4.7-4-3.6-5 6 1.6z"/>',
 shoot:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
 brake:'<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8z"/><path d="M12 7v6M12 16.5v.5"/>',
 door:'<path d="M5 21V3h14v18M3 21h18"/><path d="M15 12h.01"/>',
 enter:'<path d="M14 3h6v18h-6M10 17l5-5-5-5M15 12H3"/>',
 exit:'<path d="M9 3H4v18h5M16 17l5-5-5-5M21 12H9"/>',
 swap:'<path d="M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3"/>',
 run:'<path d="M5 6l6 6-6 6M13 6l6 6-6 6"/>',
 up:'<path d="M12 20V5M5 11l7-7 7 7"/>',
 down:'<path d="M12 4v15M5 13l7 7 7-7"/>'};
function svg(n){return '<svg viewBox="0 0 24 24">'+ICON[n]+'</svg>';}
function pl(){return G.pl;}
function foot(){return pl().mode==='foot';}
function gun(){var w=pl().weapon;return w==='pistola'||w==='fucile'||w==='silenziata'||w==='cecchino';}
var VEH={moto:'moto',bici:'bici'};
function heli(){var p=pl();return p.mode==='car'&&p.car&&p.car.heli;}
function vehName(){var c=pl().car;if(!c)return 'veicolo';return VEH[c.kind]||(c.two?c.kind:'auto');}
function eLbl(){return G.eLabel?G.eLabel():'Entra';}
function eIcon(){if(!foot())return 'exit';return G.nearPoi?'door':'enter';}
function spaceLbl(){if(foot())return gun()?'Spara':'Colpisci';return pl().car&&pl().car.two?'Freno':'Freno a mano';}
function spaceIcon(){if(foot())return gun()?'shoot':'hit';return 'brake';}

// cosa fa ogni comando quando lo premi o lo lasci
function act(code,down){
 if(!G.running)return;
 if(code==='Escape'){if(down)G.togglePause();return;}
 if(G.paused)return;
 if(code==='KeyE'){if(down&&!G.modal)G.useE();return;}
 if(code==='KeyQ'){if(down&&!G.modal&&foot())G.cycleWeapon();return;}
 if(code==='Space'){K.Space=down;if(down&&foot()&&!G.modal)G.attack();return;}
 K[code]=down;}
function bind(el,code,hold){
 function on(e){e.preventDefault();e.stopPropagation();if(held[code])return;held[code]=true;el.classList.add('down');
  if(touch&&navigator.vibrate)try{navigator.vibrate(12);}catch(_){}
  act(code,true);}
 function off(e){if(!held[code])return;held[code]=false;el.classList.remove('down');if(hold)act(code,false);}
 el.addEventListener('touchstart',on,{passive:false});el.addEventListener('mousedown',on);
 el.addEventListener('touchend',off);el.addEventListener('touchcancel',off);el.addEventListener('mouseup',off);el.addEventListener('mouseleave',off);
 el.addEventListener('contextmenu',function(e){e.preventDefault();});}
function add(o){items.push(o);return o;}

if(touch){
 bar.classList.add('touch');
 var box=document.createElement('div');box.className='tbx';bar.appendChild(box);
 function tbtn(id,code,hold,cls){var b=document.createElement('button');b.className='tbtn'+(cls?' '+cls:'');b.id=id;box.appendChild(b);bind(b,code,hold);
  return add({el:b,code:code,ic:'',tx:'',set:function(ic,tx){if(ic!==this.ic){this.ic=ic;this.el.innerHTML=svg(ic)+'<span>'+tx+'</span>';this.tx=tx;}else if(tx!==this.tx){this.tx=tx;this.el.lastChild.textContent=tx;}}});}
 var bW=tbtn('bW','KeyQ',false),bR=tbtn('bR','ShiftLeft',true),bUp=tbtn('bUp','KeyR',true,'hel'),bDn=tbtn('bDn','KeyF',true,'hel'),bE=tbtn('bE','KeyE',false),bA=tbtn('bA','Space',true,'main');
 bUp.upd=function(){this.set('up','Su');this.el.classList.toggle('off',!heli());};
 bDn.upd=function(){this.set('down','Giù');this.el.classList.toggle('off',!heli());};
 bW.upd=function(){this.set('swap','Arma');this.el.classList.toggle('off',!foot());};
 bR.upd=function(){this.set('run','Corri');this.el.classList.toggle('off',!foot());this.el.classList.toggle('on',foot()&&G.in.run>0);};
 bE.upd=function(){this.set(eIcon(),eLbl());};
 bA.upd=function(){bar.classList.toggle('heli',!!heli());this.el.classList.toggle('off',!!heli());this.set(spaceIcon(),spaceLbl());this.el.classList.toggle('on',(G.in.brake>0)||(foot()&&(pl().punchT>0||pl().atkT>0)));};
 // il joystick resta visibile nel suo posto in basso a sinistra, così si sa dove mettere il pollice
 var home=$('stickHome'),stick=$('stick');
 G.stickRest=function(){var r=home.getBoundingClientRect();stick.style.left=r.left+'px';stick.style.top=r.top+'px';
  $('knob').style.transform='translate(0,0)';stick.classList.remove('on');stick.classList.add('rest');stick.style.display=bar.classList.contains('show')?'block':'none';};
}else{
 bar.classList.add('kb');
 function grp(keys,cls){var g=document.createElement('div');g.className='kg';var ks=document.createElement('div');ks.className='ks';g.appendChild(ks);
  var l=document.createElement('div');l.className='kl';g.appendChild(l);bar.appendChild(g);
  var o=add({el:g,lbl:l,caps:[],set:function(t){if(t!==this.t){this.t=t;this.lbl.textContent=t;}}});
  keys.forEach(function(k){var b=document.createElement(k.code?'button':'div');b.className='kc'+(k.wide?' wide':'')+(k.code?'':' mouse');b.textContent=k.t;ks.appendChild(b);
   if(k.code)bind(b,k.code,k.hold);o.caps.push({el:b,code:k.code,alt:k.alt});});
  return o;}
 var gMove=grp([{t:'W',code:'KeyW',alt:'ArrowUp',hold:1},{t:'A',code:'KeyA',alt:'ArrowLeft',hold:1},{t:'S',code:'KeyS',alt:'ArrowDown',hold:1},{t:'D',code:'KeyD',alt:'ArrowRight',hold:1}]);
 gMove.upd=function(){this.set(foot()?'Muoviti (o frecce)':heli()?'W avanti · S indietro · A/D girano':'W acceleri · S freni · A/D sterzi');};
 var gRun=grp([{t:'Maiusc',code:'ShiftLeft',alt:'ShiftRight',hold:1,wide:1}]);
 gRun.upd=function(){this.set('Corri');this.el.classList.toggle('off',!foot());};
 var gSp=grp([{t:'Spazio',code:'Space',hold:1,wide:1}]);
 gSp.upd=function(){this.set(spaceLbl());this.el.classList.toggle('off',!!heli());};
 var gE=grp([{t:'E',code:'KeyE'}]);gE.upd=function(){this.set(eLbl());};
 var gQ=grp([{t:'Q',code:'KeyQ'}]);gQ.upd=function(){this.set('Cambia arma');this.el.classList.toggle('off',!foot());};
 var gH=grp([{t:'R',code:'KeyR',alt:'PageUp',hold:1},{t:'F',code:'KeyF',alt:'PageDown',hold:1}]);gH.upd=function(){this.set('Quota: su · giù');this.el.classList.toggle('off',!heli());};
 var gM=grp([{t:'\u{1F5B1} trascina'}]);gM.upd=function(){this.set('Gira la camera');};
 var gEsc=grp([{t:'Esc',code:'Escape'}]);gEsc.upd=function(){this.set('Pausa');};
 gSp.lit=function(){return G.in.brake>0||(foot()&&(pl().punchT>0||pl().atkT>0));};
 gRun.lit=function(){return foot()&&G.in.run>0;};
}

// cosa stai facendo adesso, scritto sopra i comandi
function doing(){var p=pl(),I=G.in,mv=Math.hypot(I.fwd,I.right)>0.05;
 if(foot()){if(p.punchT>0||p.atkT>0)return gun()?'Spari':'Colpisci';if(!mv)return 'Fermo';return I.run?'Corri':'Cammini';}
 var v=vehName(),sp=Math.abs(p.car.sp);
 if(heli())return p.car.alt>1.5?'In volo':'Elicottero a terra';
 if(I.brake)return 'Freni ('+v+')';if(I.fwd<-0.1&&p.car.sp>0.5)return 'Freni ('+v+')';
 if(I.fwd<-0.1)return 'Retromarcia ('+v+')';if(I.fwd>0.1)return 'Acceleri ('+v+')';return sp>0.5?'Vai in '+v:'Fermo in '+v;}

var shown=null,lastTxt='';
function show(v){if(v===shown)return;shown=v;bar.classList.toggle('show',v);
 if(touch){$('stickHome').style.display=v?'block':'none';$('touchUI').style.display=v?'block':'none';G.stickRest();}
 if(!v){for(var c in held)if(held[c]){held[c]=false;act(c,false);}items.forEach(function(o){(o.caps||[o]).forEach(function(x){x.el.classList.remove('down');});});}
 layout();}
function layout(){document.documentElement.style.setProperty('--ctlH',shown?bar.offsetHeight+'px':'0px');if(touch&&shown)G.stickRest();}
addEventListener('resize',function(){setTimeout(layout,50);});
addEventListener('orientationchange',function(){setTimeout(layout,250);});

G.updateControls=function(){
 show(G.running&&!G.paused&&!G.modal);if(!shown)return;
 for(var i=0;i<items.length;i++){var o=items[i];o.upd();
  if(o.caps){var any=o.lit&&o.lit();for(var j=0;j<o.caps.length;j++){var c=o.caps[j];if(!c.code)continue;c.el.classList.toggle('on',!!(K[c.code]||(c.alt&&K[c.alt])||any));}}}
 if(touch)$('stickLbl').textContent=foot()?'Muoviti':heli()?'Vola':'Guida';
 var t=doing();if(t!==lastTxt){lastTxt=t;state.innerHTML='Ora: <b></b>';state.lastChild.textContent=t;}};
var hud=G.updateHUD;G.updateHUD=function(dt){hud(dt);G.updateControls();};
var sm=G.showMenu;G.showMenu=function(a,b){sm(a,b);show(false);};
})();
