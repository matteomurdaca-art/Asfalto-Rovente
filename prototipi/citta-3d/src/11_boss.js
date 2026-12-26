// Briefing del boss a inizio livello: scena 2D a schermo pieno.
// Don Aurelio Ferrante (personaggio originale) in smoking, seduto in poltrona nel suo studio in penombra,
// gatto bianco in braccio, whisky in una mano e sigaro nell'altra; il testo scorre in una vignetta.
(function(){
var $=function(i){return document.getElementById(i);};
var B=G.brief={open:false,lines:[],i:0,shown:0,cb:null,raf:0,t0:0};
var cv=$('briefCv'),cx=cv.getContext('2d');
var W=0,H=0,DPR=1,L=null; // L = layout (origine e scala del personaggio)
var bgC=null,chC=null,grainC=null;

// ---------- utilità ----------
function mk(w,h){var c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c;}
function lg(c,x0,y0,x1,y1,st){var g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(function(s){g.addColorStop(s[0],s[1]);});return g;}
function rg(c,x,y,r0,r1,st,x2,y2){var g=c.createRadialGradient(x2==null?x:x2,y2==null?y:y2,r0,x,y,r1);st.forEach(function(s){g.addColorStop(s[0],s[1]);});return g;}
function ell(c,x,y,rx,ry,rot){c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),rot||0,0,6.2832);}
// percorso morbido per punti (Catmull-Rom), chiuso o aperto
function smooth(c,pts,closed){
 var n=pts.length;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
 for(var i=0;i<(closed?n:n-1);i++){
  var p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];
  if(!closed){if(i===0)p0=p1;if(i+2>=n)p3=p2;}
  c.bezierCurveTo(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1]);}
 if(closed)c.closePath();}
function soft(c,blur,fn){c.save();c.filter='blur('+blur+'px)';fn();c.restore();}
function rnd(seed){var s=seed;return function(){s=(s*16807)%2147483647;return(s-1)/2147483646;};}

// ---------- sfondo: studio in penombra (spazio schermo) ----------
function drawBg(c,w,h){
 var r=rnd(7);
 c.fillStyle=lg(c,0,0,0,h,[[0,'#120a07'],[.6,'#1d110b'],[1,'#0a0604']]);c.fillRect(0,0,w,h);
 // boiserie: pannelli di legno scuro
 var pw=Math.max(110,w/9),top=h*.08,bot=h*.62;
 for(var x=-pw*.3;x<w;x+=pw){
  c.fillStyle=lg(c,x,0,x+pw,0,[[0,'#21130c'],[.5,'#2a180f'],[1,'#1a0e08']]);c.fillRect(x+6,top,pw-12,bot-top);
  c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=3;c.strokeRect(x+14,top+12,pw-28,bot-top-24);
  c.strokeStyle='rgba(255,200,150,.05)';c.lineWidth=1;c.strokeRect(x+16,top+14,pw-32,bot-top-28);
  for(var k=0;k<14;k++){c.strokeStyle='rgba(0,0,0,'+(0.05+r()*.08)+')';c.beginPath();var yy=top+r()*(bot-top);c.moveTo(x+8,yy);c.bezierCurveTo(x+pw*.3,yy+r()*8-4,x+pw*.6,yy+r()*8-4,x+pw-8,yy);c.stroke();}}
 // zoccolo e pavimento
 c.fillStyle='#120905';c.fillRect(0,bot,w,h*.06);
 c.fillStyle=lg(c,0,bot+h*.06,0,h,[[0,'#160c08'],[1,'#080403']]);c.fillRect(0,bot+h*.06,w,h);
 // tappeto persiano scuro
 c.save();c.translate(w*.5,h*.9);c.scale(1,.18);ell(c,0,0,w*.5,h*.9);c.fillStyle='#3a0f0e';c.fill();
 c.lineWidth=h*.06;c.strokeStyle='rgba(120,70,30,.25)';ell(c,0,0,w*.45,h*.8);c.stroke();c.restore();
 // libreria a sinistra
 var bx=w*.02,bw=Math.min(w*.2,260),by=h*.1,bh=h*.52;
 c.fillStyle='#140b06';c.fillRect(bx,by,bw,bh);
 for(var s=0;s<5;s++){var sy=by+10+s*bh/5;c.fillStyle='#0c0604';c.fillRect(bx,sy+bh/5-12,bw,10);
  var xx=bx+8;while(xx<bx+bw-12){var bwid=8+r()*14,bht=bh/5-26-r()*18;var hue=['#4a1612','#1d2a1a','#2c2016','#3a2a12','#1a1a2a'][Math.floor(r()*5)];
   c.fillStyle=hue;c.fillRect(xx,sy+bh/5-12-bht,bwid,bht);c.fillStyle='rgba(210,170,90,.25)';c.fillRect(xx+1,sy+bh/5-12-bht+8,bwid-2,2);xx+=bwid+1;}}
 // quadro con cornice dorata
 var qx=w*.64,qy=h*.12,qw=Math.min(w*.14,190),qh=qw*1.25;
 c.fillStyle='#6b4a1c';c.fillRect(qx-10,qy-10,qw+20,qh+20);c.fillStyle='#1d1610';c.fillRect(qx,qy,qw,qh);
 c.fillStyle=rg(c,qx+qw*.5,qy+qh*.6,5,qw*.6,[[0,'rgba(90,70,40,.6)'],[1,'rgba(0,0,0,0)']]);c.fillRect(qx,qy,qw,qh);
 // finestra con veneziane e luna fredda
 var fx=w*.8,fy=h*.08,fw=Math.min(w*.17,240),fh=h*.42;
 c.fillStyle='#0b1322';c.fillRect(fx,fy,fw,fh);
 for(var y=fy+6;y<fy+fh;y+=11){c.fillStyle='rgba(140,170,215,.42)';c.fillRect(fx+3,y,fw-6,5);}
 c.strokeStyle='#1d120a';c.lineWidth=10;c.strokeRect(fx,fy,fw,fh);
 // fasci di luce lunare dalle veneziane
 c.save();c.globalCompositeOperation='lighter';
 for(var k2=0;k2<9;k2++){c.fillStyle='rgba(110,140,190,.035)';c.beginPath();var y0=fy+20+k2*fh/9;c.moveTo(fx,y0);c.lineTo(fx,y0+6);c.lineTo(w*.35,h*.7+k2*h*.03+14);c.lineTo(w*.35,h*.7+k2*h*.03);c.closePath();c.fill();}
 c.restore();
 // lampada da scrivania con paralume verde
 var lx=w*.9,ly=h*.6;
 c.fillStyle='#1a0f08';c.fillRect(lx-w*.08,ly,w*.2,h*.05);
 c.fillStyle='#b08a3a';c.fillRect(lx-3,ly-h*.08,6,h*.08);
 c.beginPath();c.moveTo(lx-48,ly-h*.08);c.quadraticCurveTo(lx,ly-h*.08-40,lx+48,ly-h*.08);c.closePath();c.fillStyle='#1f5a3a';c.fill();
 c.save();c.globalCompositeOperation='lighter';c.fillStyle=rg(c,lx,ly-h*.05,4,h*.3,[[0,'rgba(255,200,120,.35)'],[1,'rgba(255,200,120,0)']]);c.fillRect(0,0,w,h);c.restore();
 // luce dall'alto sul boss: cono caldo
 var L0=L;c.save();c.globalCompositeOperation='lighter';
 c.fillStyle=rg(c,L0.cx,L0.cy-L0.k*330,L0.k*40,L0.k*620,[[0,'rgba(255,205,150,.28)'],[.5,'rgba(255,180,120,.10)'],[1,'rgba(0,0,0,0)']]);c.fillRect(0,0,w,h);
 c.beginPath();c.moveTo(L0.cx-L0.k*90,0);c.lineTo(L0.cx+L0.k*90,0);c.lineTo(L0.cx+L0.k*420,L0.cy+L0.k*420);c.lineTo(L0.cx-L0.k*420,L0.cy+L0.k*420);c.closePath();
 c.fillStyle=lg(c,0,0,0,L0.cy+L0.k*420,[[0,'rgba(255,220,170,.10)'],[1,'rgba(255,220,170,0)']]);c.fill();
 c.restore();
}

// ---------- personaggio (spazio locale: x -390..390, y -565..455) ----------
var SK={mid:'#b98463',lo:'#7a4b34'};
function chair(c){
 smooth(c,[[-300,380],[-330,-120],[-300,-470],[-180,-545],[0,-560],[180,-545],[300,-470],[330,-120],[300,380]],false);c.closePath();
 c.fillStyle=lg(c,0,-560,0,380,[[0,'#6e1914'],[.45,'#4a0f0c'],[1,'#1f0605']]);c.fill();
 c.fillStyle=rg(c,0,-470,10,360,[[0,'rgba(255,140,110,.22)'],[1,'rgba(0,0,0,0)']]);c.fill();
 c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.6)';c.stroke();
 // capitonné
 for(var r=0;r<5;r++)for(var q=-3;q<=3;q++){var x=q*68+(r%2?34:0),y=-470+r*72;if(Math.abs(x)>250)continue;
  c.strokeStyle='rgba(20,0,0,.45)';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+34,y+36);c.moveTo(x,y);c.lineTo(x-34,y+36);c.stroke();
  ell(c,x,y,7,6);c.fillStyle=rg(c,x,y,1,8,[[0,'#8a2a22'],[1,'#200505']],x-2,y-2);c.fill();}
 // braccioli arrotolati con borchie
 [-1,1].forEach(function(s){
  smooth(c,[[s*230,-90],[s*345,-120],[s*372,-40],[s*355,330],[s*240,340],[s*215,0]],true);
  c.fillStyle=lg(c,s*360,0,s*220,0,[[0,'#2a0807'],[.5,'#5a1510'],[1,'#3a0b09']]);c.fill();c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=3;c.stroke();
  ell(c,s*292,-95,78,36);c.fillStyle=lg(c,0,-130,0,-60,[[0,'#7a2219'],[1,'#3a0b09']]);c.fill();c.stroke();
  ell(c,s*292,-100,40,14);c.fillStyle='rgba(255,170,140,.12)';c.fill();
  for(var i=0;i<14;i++){ell(c,s*(222+i*10),-70+(i%2)*3,2.4,2.4);c.fillStyle='#b08a3a';c.fill();}});
 c.fillStyle='#160403';c.fillRect(-240,330,480,40);
 c.fillStyle='#2a1508';c.fillRect(-300,370,30,60);c.fillRect(270,370,30,60);
}
function legs(c){
 [-1,1].forEach(function(s){
  smooth(c,[[s*25,60],[s*175,70],[s*185,180],[s*165,250],[s*155,400],[s*55,400],[s*50,250],[s*25,170]],true);
  c.fillStyle=lg(c,0,60,0,400,[[0,'#242428'],[.35,'#141416'],[1,'#0a0a0c']]);c.fill();
  c.strokeStyle='rgba(0,0,0,.8)';c.lineWidth=2;c.stroke();
  ell(c,s*112,190,62,34);c.fillStyle='rgba(255,220,190,.06)';c.fill();
  c.strokeStyle='rgba(200,200,215,.18)';c.lineWidth=4;c.beginPath();c.moveTo(s*168,250);c.lineTo(s*158,398);c.stroke();
  c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=2;c.beginPath();c.moveTo(s*105,240);c.lineTo(s*105,396);c.stroke();
  smooth(c,[[s*48,398],[s*165,398],[s*180,428],[s*150,446],[s*40,446],[s*30,426]],true);
  c.fillStyle=lg(c,0,396,0,446,[[0,'#202024'],[1,'#030303']]);c.fill();
  ell(c,s*110,412,30,5);c.fillStyle='rgba(255,255,255,.35)';c.fill();});
}
function torso(c){
 smooth(c,[[-55,-240],[-150,-225],[-205,-190],[-225,-110],[-215,10],[-190,90],[0,110],[190,90],[215,10],[225,-110],[205,-190],[150,-225],[55,-240]],true);
 c.fillStyle=lg(c,0,-250,0,110,[[0,'#2c2c31'],[.3,'#17171a'],[1,'#0b0b0d']]);c.fill();
 c.fillStyle=rg(c,0,-260,20,260,[[0,'rgba(255,225,190,.10)'],[1,'rgba(0,0,0,0)']]);c.fill();
 // camicia plissettata
 c.beginPath();c.moveTo(-58,-240);c.lineTo(58,-240);c.lineTo(22,-20);c.lineTo(-22,-20);c.closePath();
 c.fillStyle=lg(c,0,-240,0,-20,[[0,'#f4efe4'],[1,'#b9b2a4']]);c.fill();
 c.strokeStyle='rgba(120,110,100,.35)';c.lineWidth=1.3;for(var p=-20;p<=20;p+=8){c.beginPath();c.moveTo(p*1.6,-205);c.lineTo(p*.6,-30);c.stroke();}
 [-150,-110,-70].forEach(function(y){ell(c,0,y,4,4);c.fillStyle='#111';c.fill();ell(c,-1,y-1,1.4,1.4);c.fillStyle='#bbb';c.fill();});
 // revers a lancia in raso
 [-1,1].forEach(function(s){
  c.beginPath();c.moveTo(s*58,-240);c.quadraticCurveTo(s*80,-200,s*115,-178);c.lineTo(s*92,-150);c.lineTo(s*100,-132);c.quadraticCurveTo(s*55,-70,s*20,-20);c.lineTo(s*36,-200);c.closePath();
  c.fillStyle=lg(c,s*20,-240,s*110,-60,[[0,'#3c3c44'],[.4,'#121215'],[.7,'#2a2a30'],[1,'#0c0c0e']]);c.fill();
  c.strokeStyle='rgba(0,0,0,.9)';c.lineWidth=2;c.stroke();
  c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=2;c.beginPath();c.moveTo(s*62,-232);c.quadraticCurveTo(s*80,-200,s*108,-180);c.stroke();});
 ell(c,0,-8,9,9);c.fillStyle=rg(c,0,-8,1,10,[[0,'#444'],[1,'#050505']],-3,-11);c.fill();
 // colletto ad ali e papillon
 c.beginPath();c.moveTo(-46,-258);c.lineTo(-10,-236);c.lineTo(-38,-226);c.closePath();c.fillStyle='#efe9de';c.fill();
 c.beginPath();c.moveTo(46,-258);c.lineTo(10,-236);c.lineTo(38,-226);c.closePath();c.fill();
 c.beginPath();c.moveTo(-8,-238);c.lineTo(-48,-252);c.quadraticCurveTo(-56,-236,-48,-220);c.closePath();c.fillStyle='#0c0c0e';c.fill();
 c.beginPath();c.moveTo(8,-238);c.lineTo(48,-252);c.quadraticCurveTo(56,-236,48,-220);c.closePath();c.fill();
 c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.moveTo(-12,-240);c.lineTo(-44,-249);c.lineTo(-40,-244);c.closePath();c.fill();
 ell(c,0,-237,10,9);c.fillStyle='#1a1a1e';c.fill();
 // garofano rosso all'occhiello
 c.save();c.translate(98,-160);
 c.strokeStyle='#2f5a2a';c.lineWidth=3;c.beginPath();c.moveTo(0,8);c.lineTo(-6,30);c.stroke();
 ell(c,-10,24,9,3.5,-.6);c.fillStyle='#3d6e34';c.fill();
 var pr=rnd(3);for(var i=0;i<26;i++){var a=pr()*6.28,d=pr()*12;ell(c,Math.cos(a)*d,Math.sin(a)*d*.8,8-d*.3,5,a);
  c.fillStyle=['#b3121b','#8c0c14','#d4232c','#6e0810'][i%4];c.fill();}
 ell(c,-3,-4,5,3);c.fillStyle='rgba(255,140,140,.45)';c.fill();
 c.restore();
 // fazzoletto nel taschino
 c.beginPath();c.moveTo(-138,-108);c.lineTo(-128,-122);c.lineTo(-118,-112);c.lineTo(-108,-124);c.lineTo(-98,-110);c.lineTo(-100,-100);c.lineTo(-136,-98);c.closePath();c.fillStyle='#ece6da';c.fill();
 c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=1;c.stroke();
}
function head(c){
 c.beginPath();c.moveTo(-48,-300);c.lineTo(48,-300);c.lineTo(52,-238);c.lineTo(-52,-238);c.closePath();c.fillStyle=lg(c,0,-300,0,-238,[[0,'#3a2117'],[1,'#5a3624']]);c.fill();
 [-1,1].forEach(function(s){smooth(c,[[s*62,-360],[s*80,-372],[s*86,-340],[s*78,-310],[s*64,-312]],true);c.fillStyle=lg(c,s*60,0,s*86,0,[[0,'#6b3e2a'],[1,'#a06b4e']]);c.fill();
  c.strokeStyle='rgba(60,30,20,.6)';c.lineWidth=2;c.beginPath();c.moveTo(s*70,-355);c.quadraticCurveTo(s*80,-340,s*70,-322);c.stroke();});
 // viso: zigomi larghi, mascella pesante
 var face=[[0,-432],[44,-424],[64,-396],[70,-360],[72,-325],[70,-295],[60,-268],[40,-250],[0,-238],[-40,-250],[-60,-268],[-70,-295],[-72,-325],[-70,-360],[-64,-396],[-44,-424]];
 smooth(c,face,true);
 c.fillStyle=rg(c,0,-330,10,110,[[0,SK.mid],[.7,'#8f5a40'],[1,SK.lo]],0,-410);c.fill();
 c.save();smooth(c,face,true);c.clip();
 // luce dall'alto: fronte e zigomi chiari, orbite e mento in ombra
 c.fillStyle=rg(c,0,-420,5,90,[[0,'rgba(255,225,195,.75)'],[1,'rgba(255,225,195,0)']]);c.fillRect(-90,-450,180,120);
 soft(c,6,function(){ell(c,-28,-347,25,13);c.fillStyle='rgba(35,16,10,.85)';c.fill();ell(c,28,-347,25,13);c.fill();});
 soft(c,8,function(){ell(c,-46,-312,18,26);c.fillStyle='rgba(255,215,180,.28)';c.fill();ell(c,46,-312,18,26);c.fill();});
 soft(c,10,function(){ell(c,0,-246,70,20);c.fillStyle='rgba(30,14,9,.7)';c.fill();
  ell(c,-64,-300,14,40);c.fill();ell(c,64,-300,14,40);c.fill();});
 c.strokeStyle='rgba(90,50,35,.35)';c.lineWidth=1.6;[-404,-394,-385].forEach(function(y,i){c.beginPath();c.moveTo(-34+i*4,y);c.quadraticCurveTo(0,y-5,34-i*4,y);c.stroke();});
 c.restore();
 // capelli grigio ferro tirati indietro, stempiatura
 smooth(c,[[-72,-352],[-74,-398],[-56,-432],[-20,-446],[20,-446],[56,-432],[74,-398],[72,-352],[64,-386],[44,-404],[30,-414],[0,-418],[-30,-414],[-44,-404],[-64,-386]],true);
 c.fillStyle=lg(c,0,-448,0,-360,[[0,'#8d8f94'],[.4,'#55575c'],[1,'#26272a']]);c.fill();
 c.strokeStyle='rgba(230,232,236,.35)';c.lineWidth=1.4;
 for(var i=-60;i<=60;i+=7){c.beginPath();c.moveTo(i*.7,-418+Math.abs(i)*.2);c.quadraticCurveTo(i*.95,-438,i*1.1,-446+Math.abs(i)*.25);c.stroke();}
 [-1,1].forEach(function(s){ell(c,s*68,-372,6,18);c.fillStyle='rgba(200,200,205,.6)';c.fill();});
 // sopracciglia folte
 [-1,1].forEach(function(s){smooth(c,[[s*8,-358],[s*24,-368],[s*48,-366],[s*58,-358],[s*44,-360],[s*22,-361]],true);c.fillStyle='#2e2a28';c.fill();
  c.strokeStyle='rgba(150,150,150,.5)';c.lineWidth=1;for(var j=0;j<6;j++){c.beginPath();c.moveTo(s*(14+j*7),-361);c.lineTo(s*(18+j*7),-367);c.stroke();}});
 // occhi socchiusi nell'ombra
 [-1,1].forEach(function(s){
  smooth(c,[[s*12,-345],[s*28,-351],[s*44,-345],[s*28,-340]],true);c.fillStyle='#7a6a62';c.fill();
  ell(c,s*28,-345,5.5,5);c.fillStyle='#1a120e';c.fill();ell(c,s*27,-347,1.4,1.2);c.fillStyle='rgba(255,240,220,.9)';c.fill();
  c.strokeStyle='#2a1610';c.lineWidth=3;c.beginPath();c.moveTo(s*11,-346);c.quadraticCurveTo(s*28,-354,s*46,-345);c.stroke();
  c.strokeStyle='rgba(70,35,25,.55)';c.lineWidth=1.5;c.beginPath();c.moveTo(s*14,-334);c.quadraticCurveTo(s*28,-326,s*44,-336);c.stroke();
  c.beginPath();c.moveTo(s*18,-329);c.quadraticCurveTo(s*30,-320,s*46,-330);c.stroke();
  c.strokeStyle='rgba(70,35,25,.4)';for(var k=0;k<3;k++){c.beginPath();c.moveTo(s*50,-348+k*5);c.lineTo(s*60,-352+k*7);c.stroke();}});
 // naso aquilino
 smooth(c,[[-6,-348],[-9,-320],[-18,-298],[-14,-288],[0,-286],[14,-288],[18,-298],[9,-320],[6,-348]],true);
 c.fillStyle=lg(c,-18,0,18,0,[[0,'#8a573d'],[.45,'#d6a582'],[1,'#8a573d']]);c.fill();
 ell(c,-2,-300,6,4);c.fillStyle='rgba(255,230,205,.55)';c.fill();
 ell(c,-9,-290,5,3);c.fillStyle='#3a1d14';c.fill();ell(c,9,-290,5,3);c.fill();
 soft(c,3,function(){ell(c,0,-282,22,5);c.fillStyle='rgba(40,18,12,.55)';c.fill();});
 c.strokeStyle='rgba(70,35,24,.6)';c.lineWidth=2.4;[-1,1].forEach(function(s){c.beginPath();c.moveTo(s*20,-296);c.quadraticCurveTo(s*36,-275,s*34,-252);c.stroke();});
 // baffi sottili
 smooth(c,[[-30,-272],[-16,-281],[0,-278],[16,-281],[30,-272],[16,-275],[0,-272],[-16,-275]],true);c.fillStyle='#5c5a58';c.fill();
 c.strokeStyle='rgba(200,200,200,.35)';c.lineWidth=1;for(var m=-26;m<=26;m+=4){c.beginPath();c.moveTo(m,-279+Math.abs(m)*.12);c.lineTo(m*1.05,-273+Math.abs(m)*.08);c.stroke();}
 // bocca serrata
 c.strokeStyle='#4a2218';c.lineWidth=3;c.beginPath();c.moveTo(-24,-262);c.quadraticCurveTo(0,-266,24,-262);c.stroke();
 c.lineWidth=1.6;c.beginPath();c.moveTo(-24,-262);c.lineTo(-30,-257);c.moveTo(24,-262);c.lineTo(30,-257);c.stroke();
 ell(c,0,-256,14,3);c.fillStyle='rgba(200,130,105,.45)';c.fill();
 c.strokeStyle='rgba(70,35,24,.45)';c.lineWidth=1.6;c.beginPath();c.moveTo(-14,-244);c.quadraticCurveTo(0,-248,14,-244);c.stroke();
 // cicatrice sullo zigomo
 c.strokeStyle='rgba(150,80,65,.7)';c.lineWidth=2;c.beginPath();c.moveTo(48,-330);c.lineTo(56,-306);c.stroke();
}
function catBody(c){
 c.save();
 var body=[[-172,112],[-158,66],[-104,40],[-30,44],[50,32],[118,46],[160,92],[150,146],[84,170],[-30,166],[-122,160]];
 smooth(c,body,true);c.fillStyle=lg(c,0,30,0,175,[[0,'#fbf8f2'],[.6,'#e4dfd6'],[1,'#a9a6a8']]);c.fill();
 var r=rnd(11);c.lineCap='round';
 // bordo sfrangiato: ciuffi di pelo che escono dal contorno
 for(var e=0;e<body.length;e++){var a0=body[e],a1=body[(e+1)%body.length];for(var u=r()*.1;u<1;u+=.1+r()*.12){
  var ex=a0[0]+(a1[0]-a0[0])*u,ey=a0[1]+(a1[1]-a0[1])*u,nx=ex/170,ny=(ey-100)/70,nl=Math.hypot(nx,ny)||1;
  var ln=3+r()*6,tw=(r()-.5)*.8,dx=nx/nl,dy=ny/nl;c.strokeStyle=ey>140?'rgba(185,182,188,.55)':'rgba(250,248,244,.6)';c.lineWidth=2.5+r()*3;c.beginPath();c.moveTo(ex-dx*5,ey-dy*5);
  c.quadraticCurveTo(ex+dx*ln*.5+tw*4,ey+dy*ln*.5,ex+(dx+tw)*ln,ey+(dy-tw*.5)*ln+2);c.stroke();}}
 // ombra morbida sotto la testa e sul fianco
 soft(c,10,function(){ell(c,60,70,60,22);c.fillStyle='rgba(120,115,125,.35)';c.fill();});
 for(var i=0;i<520;i++){var px=-170+r()*330,py=40+r()*125;var a=-.2+r()*.5;
  c.strokeStyle=py>140?'rgba(150,148,155,.5)':(r()<.5?'rgba(255,255,255,.7)':'rgba(190,185,180,.45)');
  c.lineWidth=1+r()*1.4;c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+8,py+4*Math.sin(a),px+16,py+8*a+3);c.stroke();}
 smooth(c,[[100,140],[128,150],[132,200],[118,214],[98,206],[96,160]],true);c.fillStyle=lg(c,0,140,0,214,[[0,'#f2eee8'],[1,'#bdb8b4']]);c.fill();
 c.strokeStyle='rgba(120,115,120,.6)';c.lineWidth=1.2;[106,114,122].forEach(function(x){c.beginPath();c.moveTo(x,204);c.lineTo(x,212);c.stroke();});
 c.translate(118,18);
 [-1,1].forEach(function(s){smooth(c,[[s*18,-30],[s*42,-66],[s*52,-20]],true);c.fillStyle='#f4f0ea';c.fill();
  smooth(c,[[s*26,-30],[s*41,-54],[s*45,-26]],true);c.fillStyle='#e0a9a6';c.fill();
  c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1;for(var j=0;j<4;j++){c.beginPath();c.moveTo(s*(32+j*2),-30);c.lineTo(s*(36+j*2),-48);c.stroke();}});
 smooth(c,[[-60,-10],[-44,-36],[0,-46],[44,-36],[60,-10],[56,24],[30,46],[0,52],[-30,46],[-56,24]],true);
 c.fillStyle=rg(c,0,-10,5,64,[[0,'#ffffff'],[.75,'#ece8e2'],[1,'#b9b5b2']],0,-30);c.fill();
 for(var f=0;f<90;f++){var a2=r()*6.28,d2=40+r()*20;c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.2;c.beginPath();c.moveTo(Math.cos(a2)*d2*.9,Math.sin(a2)*d2*.8);c.lineTo(Math.cos(a2)*(d2+9),Math.sin(a2)*(d2+7));c.stroke();}
 c.beginPath();c.moveTo(-6,12);c.lineTo(6,12);c.lineTo(0,19);c.closePath();c.fillStyle='#d9848f';c.fill();
 c.strokeStyle='rgba(90,70,70,.7)';c.lineWidth=1.4;c.beginPath();c.moveTo(0,19);c.lineTo(0,25);c.moveTo(0,25);c.quadraticCurveTo(-7,30,-11,26);c.moveTo(0,25);c.quadraticCurveTo(7,30,11,26);c.stroke();
 c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1;[-1,1].forEach(function(s){for(var w=0;w<4;w++){c.beginPath();c.moveTo(s*14,20+w*2);c.quadraticCurveTo(s*40,14+w*4,s*70,10+w*8);c.stroke();}});
 c.restore();
}
function catEyes(c,t){
 var shut=(t%6.1)<.16;
 c.save();c.translate(118,18);
 [-1,1].forEach(function(s){
  if(shut){c.strokeStyle='#6a6060';c.lineWidth=2;c.beginPath();c.moveTo(s*9,-6);c.quadraticCurveTo(s*20,-2,s*31,-6);c.stroke();return;}
  ell(c,s*20,-6,11,9);c.fillStyle=rg(c,s*20,-6,1,11,[[0,'#b8f0e0'],[.6,'#3fb7c9'],[1,'#1f6f86']]);c.fill();
  ell(c,s*20,-6,2.2,7.5);c.fillStyle='#0b0b0b';c.fill();ell(c,s*17,-9,2,1.6);c.fillStyle='#fff';c.fill();
  c.strokeStyle='rgba(60,50,50,.8)';c.lineWidth=1.4;ell(c,s*20,-6,11,9);c.stroke();});
 c.restore();}
function catTail(c,t){
 var sw=Math.sin(t*1.7)*18,sw2=Math.sin(t*1.7-0.8)*26;
 c.save();c.lineCap='round';
 var pts=[[-150,140],[-190,170+sw*.3],[-210+sw*.4,225],[-190+sw2*.6,270],[-160+sw2*.8,282]];
 for(var w=24;w>=4;w-=4){c.strokeStyle=w>18?'rgba(150,146,150,.9)':w>10?'#e6e1da':'#fbf8f3';c.lineWidth=w;smooth(c,pts,false);c.stroke();}
 c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1;for(var f=0;f<24;f++){var u=f/24,q=pts[Math.min(2,Math.floor(u*3))];c.beginPath();c.moveTo(q[0]+(f%2?-10:10),q[1]+u*40);c.lineTo(q[0]+(f%2?-16:16),q[1]+u*40+6);c.stroke();}
 c.restore();}
function glassArm(c){
 smooth(c,[[-160,-215],[-215,-170],[-262,-60],[-280,20],[-245,40],[-212,-30],[-185,-110],[-150,-160]],true);
 c.fillStyle=lg(c,-280,0,-150,0,[[0,'#08080a'],[.5,'#1d1d21'],[1,'#0e0e10']]);c.fill();c.strokeStyle='rgba(0,0,0,.8)';c.lineWidth=2;c.stroke();
 smooth(c,[[-284,14],[-242,30],[-246,48],[-288,32]],true);c.fillStyle='#e9e3d7';c.fill();ell(c,-266,32,4,4);c.fillStyle='#d4af37';c.fill();
}
function glass(c,t){
 // tumbler di cristallo con whisky e ghiaccio
 c.save();c.translate(-262,-12);
 c.beginPath();c.moveTo(-36,-58);c.lineTo(36,-58);c.lineTo(31,30);c.lineTo(-31,30);c.closePath();
 c.fillStyle='rgba(200,215,225,.14)';c.fill();
 c.save();c.clip();
 c.fillStyle=lg(c,0,-14,0,30,[[0,'rgba(214,138,40,.85)'],[1,'rgba(120,55,10,.95)']]);c.fillRect(-40,-14,80,50);
 var b=Math.sin(t*1.1)*2;
 [[-14,-26,20,18,.2],[8,-20,18,16,-.3]].forEach(function(q){c.save();c.translate(q[0],q[1]+b);c.rotate(q[4]);c.fillStyle='rgba(235,245,255,.55)';c.fillRect(-q[2]/2,-q[3]/2,q[2],q[3]);c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.2;c.strokeRect(-q[2]/2,-q[3]/2,q[2],q[3]);c.restore();});
 c.fillStyle='rgba(255,210,140,.5)';c.fillRect(-40,-15,80,2);
 c.restore();
 c.strokeStyle='rgba(235,245,255,.85)';c.lineWidth=2;c.beginPath();c.moveTo(-36,-58);c.lineTo(36,-58);c.lineTo(31,30);c.lineTo(-31,30);c.closePath();c.stroke();
 c.fillStyle='rgba(255,255,255,.55)';c.fillRect(-28,-52,4,76);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(20,-52,3,76);
 c.fillStyle='rgba(220,235,245,.35)';c.fillRect(-31,24,62,8);
 // mano che lo stringe: dita davanti, pollice, anello col sigillo
 smooth(c,[[30,-30],[44,-20],[46,10],[30,24],[10,26]],true);c.fillStyle=lg(c,10,0,46,0,[[0,'#8c5a40'],[1,'#c48f6c']]);c.fill();
 for(var i=0;i<4;i++){var y=-28+i*13;smooth(c,[[-30,y],[0,y-4],[30,y-2],[32,y+9],[0,y+9],[-30,y+10]],true);
  c.fillStyle=lg(c,0,y-4,0,y+10,[[0,'#d7a581'],[1,'#8c5a40']]);c.fill();c.strokeStyle='rgba(60,30,20,.5)';c.lineWidth=1.2;c.stroke();}
 smooth(c,[[-6,-38],[10,-44],[24,-36],[14,-28]],true);c.fillStyle='#c48f6c';c.fill();
 c.fillStyle=lg(c,0,-4,0,6,[[0,'#f4d36a'],[1,'#8a6a1a']]);c.fillRect(-4,-5,10,12);ell(c,1,1,5,4);c.fillStyle='#5a0d12';c.fill();
 c.restore();
}
function cigarArm(c){
 smooth(c,[[160,-215],[215,-170],[262,-80],[285,-30],[250,-10],[215,-60],[185,-120],[150,-160]],true);
 c.fillStyle=lg(c,150,0,285,0,[[0,'#0e0e10'],[.5,'#202024'],[1,'#08080a']]);c.fill();c.strokeStyle='rgba(0,0,0,.8)';c.lineWidth=2;c.stroke();
 smooth(c,[[246,-22],[290,-38],[296,-20],[252,-4]],true);c.fillStyle='#e9e3d7';c.fill();ell(c,272,-21,4,4);c.fillStyle='#d4af37';c.fill();
 c.save();c.translate(282,-48);c.rotate(-.25);
 smooth(c,[[-20,24],[-24,-4],[-6,-22],[22,-24],[36,-8],[32,20],[10,30]],true);c.fillStyle=rg(c,6,-6,4,40,[[0,'#d7a581'],[1,'#8c5a40']]);c.fill();c.strokeStyle='rgba(60,30,20,.5)';c.lineWidth=1.3;c.stroke();
 [[-2,-30],[14,-30]].forEach(function(f){smooth(c,[[f[0]-7,-18],[f[0]-6,-46],[f[0]+1,-52],[f[0]+7,-46],[f[0]+7,-18]],true);c.fillStyle=lg(c,f[0]-7,0,f[0]+7,0,[[0,'#9a6446'],[.5,'#d7a581'],[1,'#9a6446']]);c.fill();c.stroke();});
 c.restore();
}
function cigar(c){
 c.save();c.translate(282,-88);c.rotate(-.5);
 smooth(c,[[-30,-6],[70,-7],[78,0],[70,7],[-30,6],[-34,0]],true);c.fillStyle=lg(c,0,-7,0,7,[[0,'#8a5a30'],[.5,'#5a3418'],[1,'#2e1a0c']]);c.fill();
 c.fillStyle=lg(c,0,-7,0,7,[[0,'#e6c15a'],[1,'#8a6a1a']]);c.fillRect(-18,-7,10,14);c.fillStyle='#7a0f15';c.fillRect(-15,-3,4,6);
 c.fillStyle='#9a9a9a';c.fillRect(70,-6.5,9,13);
 c.restore();}
function ember(c,t){
 c.save();c.translate(282,-88);c.rotate(-.5);
 var gl=.55+.45*Math.sin(t*2.7)*Math.sin(t*1.3+1);
 c.globalCompositeOperation='lighter';
 ell(c,80,0,14+gl*8,14+gl*8);c.fillStyle=rg(c,80,0,1,22,[[0,'rgba(255,140,40,'+(.45*gl)+')'],[1,'rgba(255,80,20,0)']]);c.fill();
 ell(c,80,0,3,6);c.fillStyle='rgba(255,'+Math.round(120+80*gl)+',60,'+(.6+.4*gl)+')';c.fill();
 c.restore();}
function smoke(c,t){
 var ox=282+Math.cos(-.5)*80,oy=-88+Math.sin(-.5)*80;
 c.save();c.globalCompositeOperation='screen';
 for(var i=0;i<34;i++){var p=((t*.12+i/34)%1);
  var y=oy-p*700,x=ox+Math.sin(p*6+t*.5+i*.4)*60*p+Math.sin(p*13+i)*8*p-p*90;
  var a=Math.sin(Math.PI*Math.min(1,p*1.6))*.11*(1-p*.6);
  ell(c,x,y,10+p*90,5+p*30,Math.sin(i*1.7+t*.2)*.8);c.fillStyle='rgba(205,208,215,'+a+')';c.fill();}
 c.restore();}
function blink(c,t){
 if((t%4.7)>.14)return;
 [-1,1].forEach(function(s){smooth(c,[[s*10,-352],[s*28,-356],[s*47,-350],[s*44,-340],[s*28,-338],[s*12,-341]],true);c.fillStyle='#8a5a40';c.fill();
  c.strokeStyle='#2a1610';c.lineWidth=2;c.beginPath();c.moveTo(s*12,-341);c.quadraticCurveTo(s*28,-336,s*44,-341);c.stroke();});}
function drawChar(c){
 chair(c);
 soft(c,18,function(){ell(c,0,-120,220,260);c.fillStyle='rgba(0,0,0,.5)';c.fill();});
 legs(c);torso(c);c.save();c.translate(0,-240);c.scale(1.2,1.2);c.translate(0,240);head(c);c.restore();glassArm(c);cigarArm(c);catBody(c);cigar(c);
}

// ---------- composizione ----------
function layout(){
 var por=H>W*1.05;
 var k=por?Math.min(H*.62/1000,W*.98/760):Math.min(H*.93/1000,W*.62/760);
 var cxp=por?W*.5:W*.33,cyp=por?H*.08+600*k:H*.02+600*k;
 return{k:k,cx:cxp,cy:cyp,por:por};}
function build(){
 var r=cv.getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);
 W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));
 cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);
 L=layout();
 bgC=mk(W*DPR,H*DPR);var b=bgC.getContext('2d');b.scale(DPR,DPR);drawBg(b,W,H);
 chC=mk(780*L.k*DPR,1020*L.k*DPR);var c=chC.getContext('2d');c.scale(DPR*L.k,DPR*L.k);c.translate(390,565);drawChar(c);
 grainC=mk(256,256);var gx=grainC.getContext('2d'),id=gx.createImageData(256,256),rr=rnd(5);
 for(var i=0;i<id.data.length;i+=4){var v=rr()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=18;}gx.putImageData(id,0,0);
 $('brief').classList.toggle('por',L.por);}
function frame(t){
 var c=cx;c.setTransform(DPR,0,0,DPR,0,0);
 c.drawImage(bgC,0,0,W,H);
 // pulviscolo nella luce
 c.save();c.globalCompositeOperation='lighter';var r=rnd(9);
 for(var i=0;i<40;i++){var px=L.cx+(r()-.5)*L.k*700,py=((r()*H+t*(6+r()*10))%H),a=.25*r()*(1-Math.abs(px-L.cx)/(L.k*400));if(a<=0)continue;
  c.fillStyle='rgba(255,220,170,'+a+')';c.fillRect(px+Math.sin(t*.7+i)*6,py,1.6,1.6);}
 c.restore();
 // personaggio, con respiro lento
 var br=1+Math.sin(t*1.25)*.006,fy=L.cy+L.k*440;
 c.save();c.translate(L.cx,fy);c.scale(1,br);c.translate(-L.cx,-fy);
 c.drawImage(chC,L.cx-390*L.k,L.cy-565*L.k,780*L.k,1020*L.k);
 c.translate(L.cx,L.cy);c.scale(L.k,L.k);
 c.save();c.translate(0,-240);c.scale(1.2,1.2);c.translate(0,240);blink(c,t);c.restore();catEyes(c,t);catTail(c,t);glass(c,t);ember(c,t);smoke(c,t);
 c.restore();
 // vignettatura e grana da pellicola
 c.fillStyle=rg(c,L.cx,L.cy-L.k*200,Math.min(W,H)*.25,Math.max(W,H)*.8,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.8)']]);c.fillRect(0,0,W,H);
 c.save();c.globalAlpha=.5;c.translate(-Math.floor(Math.random()*256),-Math.floor(Math.random()*256));c.fillStyle=c.createPattern(grainC,'repeat');c.fillRect(0,0,W+256,H+256);c.restore();
}

// ---------- vignetta con testo che scorre ----------
var SPEED=40; // caratteri al secondo
function cur(){return B.lines[B.i]||'';}
function render(){
 var txt=cur();if(B._v!==B.i||B._vo!==B.openT){B._v=B.i;B._vo=B.openT;if(G.voice&&(!B.who||/Aurelio/.test(B.who)))G.voice(txt);}$('briefTxt').textContent=txt.slice(0,Math.floor(B.shown));
 var done=B.shown>=txt.length,last=B.i>=B.lines.length-1;
 $('briefBtn').textContent=!done?'Salta \u25B6\u25B6':last?(B.accept||'Accetta il lavoro'):'Avanti \u25B6';
 $('briefBtn').classList.toggle('go',done&&last);
 $('briefPg').textContent=(B.i+1)+' / '+B.lines.length;}
function loop(now){
 if(!B.open)return;
 var dt=Math.min(.1,(now-(B.last||now))/1000);B.last=now;
 var txt=cur();if(B.shown<txt.length){B.shown=Math.min(txt.length,B.shown+dt*SPEED);render();}
 frame((now-B.t0)/1000);
 B.raf=requestAnimationFrame(loop);}
function next(){
 if(!B.open||performance.now()-B.openT<300)return;
 var txt=cur();
 if(B.shown<txt.length){B.shown=txt.length;render();return;}
 if(B.i<B.lines.length-1){B.i++;B.shown=0;render();return;}
 close();}
function close(){if(G.voiceStop)G.voiceStop();B.open=false;cancelAnimationFrame(B.raf);$('brief').style.display='none';G.modal=false;var cb=B.cb;B.cb=null;if(cb)cb();}
G.showBrief=function(o,cb){
 B.lines=o.lines.map(function(s){return G.gtxt?G.gtxt(s):s;});B.i=0;B.shown=0;B.cb=cb;B.accept=o.accept;
 $('briefLvl').textContent=o.level||'';$('briefTitle').textContent=o.title||'';$('briefWhoN').textContent=o.who||'Don Aurelio Ferrante';
 G.modal=true;B.open=true;B.openT=performance.now();B.t0=B.openT;B.last=0;
 $('brief').style.display='block';build();render();B.raf=requestAnimationFrame(loop);};
$('briefBtn').onclick=function(e){e.stopPropagation();next();};
$('briefBubble').onclick=next;$('briefCv').onclick=next;
var tp=G.togglePause;G.togglePause=function(){if(B.open)return;tp();};
var rsT=0;addEventListener('resize',function(){if(!B.open)return;clearTimeout(rsT);rsT=setTimeout(build,120);});
addEventListener('keydown',function(e){if(B.open&&(e.code==='Space'||e.code==='Enter'||e.code==='KeyE')){e.preventDefault();next();}});
})();
