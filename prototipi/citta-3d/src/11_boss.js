// Briefing del boss a inizio livello: schermata 2D con Don Aurelio in poltrona,
// gatto in braccio, bicchiere in una mano e sigaro nell'altra; il testo scorre in una vignetta.
(function(){
var $=function(i){return document.getElementById(i);};
var B=G.brief={open:false,lines:[],i:0,shown:0,cb:null,title:'',raf:0,t0:0};
var cv=$('briefCv'),cx=cv.getContext('2d');

// ---- disegno (spazio logico 600x600) ----
function rr(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath();}
function ell(x,y,rx,ry,rot){cx.beginPath();cx.ellipse(x,y,rx,ry,rot||0,0,6.2832);}
function grad(x0,y0,x1,y1,stops){var g=cx.createLinearGradient(x0,y0,x1,y1);stops.forEach(function(s){g.addColorStop(s[0],s[1]);});return g;}
function rgrad(x,y,r0,r1,stops){var g=cx.createRadialGradient(x,y,r0,x,y,r1);stops.forEach(function(s){g.addColorStop(s[0],s[1]);});return g;}
var INK='#0b0a0c';
function stroke(w){cx.lineWidth=w||3;cx.strokeStyle=INK;cx.lineJoin='round';cx.lineCap='round';cx.stroke();}

function room(t){
 // parete con carta da parati a righe, luce calda di una lampada a sinistra
 cx.fillStyle='#24120f';cx.fillRect(0,0,600,600);
 for(var x=0;x<600;x+=30){cx.fillStyle=(x/30)%2?'#2b1612':'#21100d';cx.fillRect(x,0,30,430);}
 // finestra con veneziane e luce di luna (noir)
 cx.fillStyle='#0e1420';cx.fillRect(400,40,170,230);
 for(var y=48;y<268;y+=14){cx.fillStyle='rgba(150,175,215,.55)';cx.fillRect(404,y,162,6);}
 cx.strokeStyle='#3a2418';cx.lineWidth=8;cx.strokeRect(400,40,170,230);
 // fasci di luce delle veneziane sulla parete
 cx.save();cx.globalAlpha=.08;cx.fillStyle='#cfe0ff';
 for(var k=0;k<7;k++){cx.beginPath();cx.moveTo(400,60+k*30);cx.lineTo(400,68+k*30);cx.lineTo(150,250+k*40);cx.lineTo(150,232+k*40);cx.closePath();cx.fill();}
 cx.restore();
 // lampada
 cx.fillStyle=rgrad(70,170,10,260,[[0,'rgba(255,190,110,.42)'],[1,'rgba(255,190,110,0)']]);cx.fillRect(0,0,600,600);
 cx.fillStyle='#3a2a1a';cx.fillRect(66,190,8,240);
 cx.beginPath();cx.moveTo(30,190);cx.lineTo(110,190);cx.lineTo(92,130);cx.lineTo(48,130);cx.closePath();cx.fillStyle='#d8a25a';cx.fill();stroke(3);
 // pavimento e tappeto
 cx.fillStyle='#160c0a';cx.fillRect(0,430,600,170);
 ell(300,560,260,40);cx.fillStyle='#4a1414';cx.fill();
 // fumo della stanza (lento)
 cx.save();cx.globalAlpha=.06;for(var s=0;s<4;s++){ell(150+s*110+Math.sin(t*.2+s)*30,120+s*20,120,24);cx.fillStyle='#ddd';cx.fill();}cx.restore();
}
function chair(){
 // poltrona chesterfield rosso scuro con orecchie
 cx.fillStyle=grad(0,140,0,520,[[0,'#7a1a1a'],[1,'#3d0b0b']]);
 rr(130,140,340,330,70);cx.fill();stroke(4);
 // orecchie/braccioli
 rr(100,280,90,220,40);cx.fillStyle='#5c1212';cx.fill();stroke(4);
 rr(410,280,90,220,40);cx.fill();stroke(4);
 // bottoni capitonné
 cx.fillStyle='#2a0606';
 for(var r=0;r<3;r++)for(var c=0;c<5;c++){ell(175+c*62+(r%2)*31,180+r*45,4,4);cx.fill();}
 // gambe
 cx.fillStyle='#2a1810';cx.fillRect(130,495,22,30);cx.fillRect(448,495,22,30);
}
function boss(t){
 var br=Math.sin(t*1.6)*2; // respiro
 cx.save();cx.translate(0,br*.5);
 // gambe (pantaloni gessati) verso lo spettatore
 cx.fillStyle='#1b1d26';rr(205,400,90,120,20);cx.fill();stroke(3);rr(305,400,90,120,20);cx.fill();stroke(3);
 cx.strokeStyle='rgba(220,220,230,.18)';cx.lineWidth=1.5;for(var g=215;g<395;g+=12){if(g>292&&g<308)continue;cx.beginPath();cx.moveTo(g,405);cx.lineTo(g,515);cx.stroke();}
 // scarpe
 cx.fillStyle='#090909';ell(250,528,48,16);cx.fill();ell(350,528,48,16);cx.fill();
 // busto: giacca gessata, pancia
 cx.beginPath();cx.moveTo(185,255);cx.quadraticCurveTo(300,215,415,255);cx.lineTo(430,420);cx.quadraticCurveTo(300,455,170,420);cx.closePath();
 cx.fillStyle='#20232e';cx.fill();stroke(4);
 cx.save();cx.clip();cx.strokeStyle='rgba(220,220,230,.16)';cx.lineWidth=1.5;for(var x=180;x<430;x+=13){cx.beginPath();cx.moveTo(x,230);cx.lineTo(x,450);cx.stroke();}cx.restore();
 // camicia e cravatta
 cx.beginPath();cx.moveTo(262,240);cx.lineTo(338,240);cx.lineTo(312,340);cx.lineTo(288,340);cx.closePath();cx.fillStyle='#e9e4d8';cx.fill();
 cx.beginPath();cx.moveTo(292,250);cx.lineTo(308,250);cx.lineTo(316,330);cx.lineTo(300,348);cx.lineTo(284,330);cx.closePath();cx.fillStyle='#8f1018';cx.fill();stroke(2);
 // revers
 cx.beginPath();cx.moveTo(258,238);cx.lineTo(290,345);cx.lineTo(250,300);cx.closePath();cx.fillStyle='#161821';cx.fill();stroke(2.5);
 cx.beginPath();cx.moveTo(342,238);cx.lineTo(310,345);cx.lineTo(350,300);cx.closePath();cx.fill();stroke(2.5);
 // collo
 cx.fillStyle='#c48f6a';rr(272,205,56,40,14);cx.fill();
 // testa
 cx.save();cx.translate(300,165);cx.rotate(Math.sin(t*.7)*.02);
 ell(0,0,58,66);cx.fillStyle='#d19c75';cx.fill();stroke(4);
 ell(0,46,48,24);cx.fillStyle='#c48f6a';cx.fill(); // doppio mento
 ell(-58,4,10,16);cx.fillStyle='#c48f6a';cx.fill();stroke(2.5);ell(58,4,10,16);cx.fill();stroke(2.5);
 // capelli grigi impomatati all'indietro
 cx.beginPath();cx.moveTo(-58,-10);cx.quadraticCurveTo(-60,-70,0,-72);cx.quadraticCurveTo(60,-70,58,-10);cx.quadraticCurveTo(40,-48,0,-50);cx.quadraticCurveTo(-40,-48,-58,-10);cx.closePath();
 cx.fillStyle='#8d9096';cx.fill();stroke(3);
 cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=2;for(var h=-40;h<=40;h+=14){cx.beginPath();cx.moveTo(h,-50);cx.quadraticCurveTo(h*1.1,-66,h*.7,-70);cx.stroke();}
 // sopracciglia folte e occhi socchiusi
 cx.fillStyle='#3b3b40';rr(-40,-20,30,8,4);cx.fill();rr(10,-20,30,8,4);cx.fill();
 var blink=(t%4.2)<.12?1:0;
 cx.fillStyle='#111';if(blink){cx.fillRect(-36,-6,22,3);cx.fillRect(14,-6,22,3);}else{ell(-25,-5,9,4);cx.fill();ell(25,-5,9,4);cx.fill();}
 // borse sotto gli occhi
 cx.strokeStyle='rgba(90,50,40,.5)';cx.lineWidth=2;cx.beginPath();cx.arc(-25,2,10,.3,2.8);cx.stroke();cx.beginPath();cx.arc(25,2,10,.3,2.8);cx.stroke();
 // naso
 cx.beginPath();cx.moveTo(-4,-4);cx.quadraticCurveTo(-14,22,-2,26);cx.quadraticCurveTo(10,28,12,20);cx.strokeStyle=INK;cx.lineWidth=2.5;cx.stroke();
 // baffi sottili
 cx.beginPath();cx.moveTo(-26,36);cx.quadraticCurveTo(-12,28,0,33);cx.quadraticCurveTo(12,28,26,36);cx.quadraticCurveTo(12,34,0,37);cx.quadraticCurveTo(-12,34,-26,36);cx.fillStyle='#55565c';cx.fill();
 // bocca: mezzo sorriso
 cx.beginPath();cx.moveTo(-14,44);cx.quadraticCurveTo(2,50,18,41);cx.strokeStyle='#5a2a22';cx.lineWidth=3;cx.stroke();
 // anello al lobo? no: cicatrice sulla guancia
 cx.beginPath();cx.moveTo(34,8);cx.lineTo(42,26);cx.strokeStyle='rgba(120,50,40,.6)';cx.lineWidth=2;cx.stroke();
 cx.restore();
 cx.restore();
}
function cat(t){
 // gatto bianco a pelo lungo in braccio, occhi verdi
 var tail=Math.sin(t*2.3)*.35;
 cx.save();cx.translate(300,372);
 // coda
 cx.save();cx.translate(-80,20);cx.rotate(-.4+tail);ell(-34,0,40,13);cx.fillStyle='#eeeae2';cx.fill();stroke(3);cx.restore();
 // corpo
 ell(0,10,92,46);cx.fillStyle='#f3efe7';cx.fill();stroke(3.5);
 cx.strokeStyle='rgba(150,140,130,.45)';cx.lineWidth=2;for(var f=-60;f<=60;f+=20){cx.beginPath();cx.moveTo(f,0);cx.quadraticCurveTo(f+6,14,f,26);cx.stroke();}
 // testa
 cx.save();cx.translate(64,-26);cx.rotate(Math.sin(t*.9)*.05);
 cx.beginPath();cx.moveTo(-26,-18);cx.lineTo(-20,-46);cx.lineTo(-4,-26);cx.closePath();cx.fillStyle='#f3efe7';cx.fill();stroke(3);
 cx.beginPath();cx.moveTo(26,-18);cx.lineTo(20,-46);cx.lineTo(4,-26);cx.closePath();cx.fill();stroke(3);
 cx.beginPath();cx.moveTo(-18,-24);cx.lineTo(-17,-38);cx.lineTo(-8,-26);cx.closePath();cx.fillStyle='#e7a7a7';cx.fill();
 cx.beginPath();cx.moveTo(18,-24);cx.lineTo(17,-38);cx.lineTo(8,-26);cx.closePath();cx.fill();
 ell(0,0,34,30);cx.fillStyle='#f6f2ea';cx.fill();stroke(3.5);
 var ey=(t%5.3)<.15?1:6;
 cx.fillStyle='#4fc76a';ell(-13,-4,8,ey);cx.fill();ell(13,-4,8,ey);cx.fill();
 if(ey>2){cx.fillStyle='#111';ell(-13,-4,2,ey-1);cx.fill();ell(13,-4,2,ey-1);cx.fill();}
 cx.beginPath();cx.moveTo(-4,8);cx.lineTo(4,8);cx.lineTo(0,13);cx.closePath();cx.fillStyle='#e48a9a';cx.fill();
 cx.strokeStyle='rgba(40,40,40,.6)';cx.lineWidth=1.2;
 [[-1,4],[1,4]].forEach(function(s){for(var w=0;w<3;w++){cx.beginPath();cx.moveTo(s[0]*8,12+w*3);cx.lineTo(s[0]*40,6+w*7);cx.stroke();}});
 cx.restore();
 cx.restore();
}
function hands(t){
 var sip=Math.max(0,Math.sin(t*.5))*.0; // braccia ferme, fumo e ghiaccio si muovono
 // braccio sinistro (alla nostra sinistra): bicchiere di whisky
 cx.fillStyle='#20232e';cx.beginPath();cx.moveTo(190,265);cx.quadraticCurveTo(140,320,150,380);cx.lineTo(190,385);cx.quadraticCurveTo(195,330,222,300);cx.closePath();cx.fill();stroke(3.5);
 // polsino
 cx.fillStyle='#e9e4d8';rr(146,372,46,14,4);cx.fill();stroke(2);
 // bicchiere basso con liquore ambrato e ghiaccio
 cx.save();cx.translate(160,330+sip);
 cx.beginPath();cx.moveTo(-26,0);cx.lineTo(26,0);cx.lineTo(22,58);cx.lineTo(-22,58);cx.closePath();cx.fillStyle='rgba(210,225,235,.22)';cx.fill();
 cx.beginPath();cx.moveTo(-24,24);cx.lineTo(24,24);cx.lineTo(22,58);cx.lineTo(-22,58);cx.closePath();cx.fillStyle='rgba(196,118,30,.85)';cx.fill();
 cx.save();cx.translate(Math.sin(t*1.3)*3,0);cx.fillStyle='rgba(235,245,255,.75)';rr(-14,16,15,14,3);cx.fill();rr(2,20,13,12,3);cx.fill();cx.restore();
 cx.beginPath();cx.moveTo(-26,0);cx.lineTo(26,0);cx.lineTo(22,58);cx.lineTo(-22,58);cx.closePath();cx.lineWidth=2.5;cx.strokeStyle='rgba(230,240,250,.9)';cx.stroke();
 cx.fillStyle='rgba(255,255,255,.45)';cx.fillRect(-18,6,4,44);
 cx.restore();
 // la mano che stringe il bicchiere, con anello d'oro
 rr(142,360,44,26,12);cx.fillStyle='#d19c75';cx.fill();stroke(2.5);
 cx.strokeStyle='rgba(90,50,40,.55)';cx.lineWidth=1.5;for(var fi=0;fi<3;fi++){cx.beginPath();cx.moveTo(150+fi*10,362);cx.lineTo(150+fi*10,372);cx.stroke();}
 cx.fillStyle='#d9b23a';rr(158,360,8,10,2);cx.fill();
 // braccio destro (alla nostra destra): sigaro
 cx.fillStyle='#20232e';cx.beginPath();cx.moveTo(410,265);cx.quadraticCurveTo(470,320,458,372);cx.lineTo(418,378);cx.quadraticCurveTo(415,330,380,300);cx.closePath();cx.fill();stroke(3.5);
 cx.fillStyle='#e9e4d8';rr(414,366,46,14,4);cx.fill();stroke(2);
 ell(440,390,22,17);cx.fillStyle='#d19c75';cx.fill();stroke(3);
 // sigaro
 cx.save();cx.translate(452,378);cx.rotate(-.35);
 rr(0,-6,70,12,6);cx.fillStyle='#6b4423';cx.fill();stroke(2);
 cx.fillStyle='#b8862b';cx.fillRect(10,-6,9,12); // fascetta
 cx.fillStyle='#bdbdbd';rr(62,-6,8,12,3);cx.fill(); // cenere
 var glow=.6+.4*Math.sin(t*3);ell(71,0,5,6);cx.fillStyle='rgba(255,'+Math.round(90+60*glow)+',40,'+(.7+.3*glow)+')';cx.fill();
 cx.restore();
 // fumo del sigaro che sale
 var ox=520,oy=352;
 cx.save();cx.lineCap='round';
 for(var i=0;i<22;i++){var p=((t*.22+i/22)%1),y=oy-p*320,x=ox+Math.sin(p*5.5+t*.6)*28*p+Math.sin(i*2.7)*6*p-p*40;
  cx.globalAlpha=Math.sin(p*3.1416)*.16;cx.fillStyle='#d8d8de';ell(x,y,5+p*34,4+p*14,Math.sin(i+t*.3)*.6);cx.fill();}
 cx.restore();
}
function vignette(){
 cx.fillStyle=rgrad(300,320,180,460,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.75)']]);cx.fillRect(0,0,600,600);
}
function draw(t){
 cx.setTransform(cv.width/600,0,0,cv.height/600,0,0);
 room(t);chair();boss(t);cat(t);hands(t);vignette();
}
G.drawBoss=draw;

// ---- vignetta con testo che scorre ----
var SPEED=38; // caratteri al secondo
function cur(){return B.lines[B.i]||'';}
function render(){
 var txt=cur();$('briefTxt').textContent=txt.slice(0,Math.floor(B.shown));
 var done=B.shown>=txt.length,last=B.i>=B.lines.length-1;
 $('briefBtn').textContent=!done?'Salta \u25B6\u25B6':last?(B.accept||'Accetta il lavoro'):'Avanti \u25B6';
 $('briefBtn').classList.toggle('go',done&&last);}
function loop(now){
 if(!B.open)return;
 var dt=Math.min(.1,(now-(B.last||now))/1000);B.last=now;
 var txt=cur();if(B.shown<txt.length){B.shown=Math.min(txt.length,B.shown+dt*SPEED);render();}
 draw((now-B.t0)/1000);
 B.raf=requestAnimationFrame(loop);}
function fit(){var r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1),s=Math.round(Math.max(r.width,r.height)*d)||600;if(cv.width!==s){cv.width=s;cv.height=s;}}
function next(){
 if(!B.open||performance.now()-B.openT<300)return;
 var txt=cur();
 if(B.shown<txt.length){B.shown=txt.length;render();return;}
 if(B.i<B.lines.length-1){B.i++;B.shown=0;render();return;}
 close();}
function close(){B.open=false;cancelAnimationFrame(B.raf);$('brief').style.display='none';G.modal=false;var cb=B.cb;B.cb=null;if(cb)cb();}
G.showBrief=function(o,cb){
 B.lines=o.lines.map(function(s){return G.gtxt?G.gtxt(s):s;});B.i=0;B.shown=0;B.cb=cb;B.accept=o.accept;
 $('briefLvl').textContent=o.level||'';$('briefTitle').textContent=o.title||'';$('briefWho').textContent=o.who||'Don Aurelio Ferrante';
 G.modal=true;B.open=true;B.openT=performance.now();B.t0=B.openT;B.last=0;
 $('brief').style.display='flex';fit();render();B.raf=requestAnimationFrame(loop);};
$('briefBtn').onclick=function(e){e.stopPropagation();next();};
$('briefBubble').onclick=next;$('briefCv').onclick=next;
var tp=G.togglePause;G.togglePause=function(){if(B.open)return;tp();};
addEventListener('resize',function(){if(B.open)fit();});
addEventListener('keydown',function(e){if(B.open&&(e.code==='Space'||e.code==='Enter'||e.code==='KeyE')){e.preventDefault();next();}});
})();
