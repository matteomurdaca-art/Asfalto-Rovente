// Interni dei locali e rapine interattive.
// Entrando in un locale rapinabile (E nel cerchio) si passa a una stanza 3D con il cassiere.
// Il cassiere ha un carattere, come i passanti:
//  - remissivo: alza le mani e apre la cassa  -> basta prendere la refurtiva (pulsante apposito)
//  - scappa:    fugge dal retro e dà l'allarme -> la cassa resta incustodita, prendi la refurtiva
//  - reattivo:  scavalca il bancone e ti affronta: bisogna lottare. Se la salute finisce perdi una vita.
// Stanze diverse per market, gioielleria, banca, farmacia e tabaccheria.
(function(){
var $=function(i){return document.getElementById(i);};
var pl=G.pl,IN=null;G.inside=null;
var ROB={market:{min:150,max:400,w:2},gioielleria:{min:600,max:1000,w:3},banca:{min:2500,max:4000,w:4},farmacia:{min:250,max:550,w:2},tabacchi:{min:180,max:420,w:2},alimentari:{min:120,max:350,w:2}};
G.ROB=ROB;
// probabilità dei caratteri [remissivo, scappa, reattivo]
var ODDS={market:[.2,.25,.55],gioielleria:[.15,.25,.6],banca:[.1,.15,.75],farmacia:[.25,.3,.45],tabacchi:[.2,.25,.55],alimentari:[.2,.25,.55]};
var FOE={market:{hp:130,dmg:10,who:'Il cassiere'},gioielleria:{hp:140,dmg:12,who:'Il gioielliere'},banca:{hp:170,dmg:16,who:'La guardia'},farmacia:{hp:120,dmg:9,who:'Il farmacista'},tabacchi:{hp:140,dmg:11,who:'Il tabaccaio'},alimentari:{hp:120,dmg:10,who:'Il negoziante'}};
var PDMG={pugni:22,mazza:40,pistola:48,fucile:95};
var LINES={
 remissivo:['Ok, ok! Prendi tutto, non farmi male!','Calma... la cassa è aperta, prendi i soldi!','Non sparare! Ho famiglia!'],
 scappa:['Aiuto! Polizia!','No no no... io me ne vado!','Scappo dal retro, tienti tutto!'],
 reattivo:['Nel mio negozio? Non credo proprio.','Hai sbagliato posto, amico.','Vieni avanti, se hai coraggio!']};
function rnd(a){return a[Math.floor(Math.random()*a.length)];}

// ---------- texture disegnate al volo ----------
var TX={};
function canvasTex(key,w,h,draw,rx,ry){
 if(TX[key])return TX[key];var c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rx)t.repeat.set(rx,ry||rx);TX[key]=t;return t;}
function hex(c){return '#'+('000000'+c.toString(16)).slice(-6);}
function marble(base,vein){return function(x,w,h){x.fillStyle=base;x.fillRect(0,0,w,h);var R=G.mulberry(7);
 for(var k=0;k<26;k++){x.strokeStyle=vein;x.globalAlpha=.15+R()*.3;x.lineWidth=.6+R()*2;x.beginPath();var px=R()*w,py=R()*h;x.moveTo(px,py);
  for(var s=0;s<7;s++){px+=(R()-.5)*90;py+=(R()-.3)*60;x.lineTo(px,py);}x.stroke();}
 x.globalAlpha=1;x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=2;x.strokeRect(0,0,w,h);};}
function planks(a,b){return function(x,w,h){var R=G.mulberry(3),n=6;for(var i=0;i<n;i++){x.fillStyle=i%2?a:b;x.fillRect(0,i*h/n,w,h/n);
 for(var k=0;k<14;k++){x.strokeStyle='rgba(0,0,0,.12)';x.beginPath();var y=i*h/n+R()*h/n;x.moveTo(0,y);x.bezierCurveTo(w*.3,y+4,w*.6,y-4,w,y);x.stroke();}
 x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,i*h/n,w,2);x.fillRect(R()*w,i*h/n,2,h/n);}};}
function carpet(a,b){return function(x,w,h){x.fillStyle=a;x.fillRect(0,0,w,h);x.strokeStyle=b;x.lineWidth=3;
 for(var i=0;i<4;i++)for(var j=0;j<4;j++){var cx=(i+.5)*w/4,cy=(j+.5)*h/4;x.beginPath();x.moveTo(cx,cy-20);x.lineTo(cx+20,cy);x.lineTo(cx,cy+20);x.lineTo(cx-20,cy);x.closePath();x.stroke();}};}
// prodotti sugli scaffali: file di scatole, bottiglie, pacchetti
function goods(kind,seed){return function(x,w,h){var R=G.mulberry(seed||1),rows=4,rh=h/rows;
 x.fillStyle='#2a2a2e';x.fillRect(0,0,w,h);
 var pal={market:['#d62828','#f77f00','#fcbf49','#2a9d8f','#e9c46a','#264653','#f4f1de','#8ab17d','#e76f51','#4d908e','#577590','#c9184a'],
  farmacia:['#ffffff','#e8f5e9','#a5d6a7','#e3f2fd','#90caf9','#fff3e0','#ef9a9a','#f5f5f5'],
  tabacchi:['#f1f1f1','#c1121f','#1d3557','#ffd166','#2b2d42','#e5e5e5','#8d0801','#06d6a0'],
  gioielleria:['#d4af37','#f5f5f5','#b9f2ff','#e0115f','#50c878','#ffd700']}[kind]||['#888'];
 for(var r=0;r<rows;r++){var y0=r*rh;x.fillStyle='#9aa0a6';x.fillRect(0,y0+rh-6,w,6);var px=4;
  while(px<w-6){var bw=(kind==='tabacchi'?10:8)+R()*(kind==='market'?22:14),bh=rh*(.45+R()*.45),col=pal[Math.floor(R()*pal.length)];
   if(px+bw>w-4)break;var n=1+Math.floor(R()*3);
   for(var k=0;k<n&&px+bw<w-4;k++){
    if(kind==='market'&&R()<.3){ // bottiglia
     x.fillStyle=col;x.fillRect(px+bw*.2,y0+rh-6-bh,bw*.6,bh);x.fillRect(px+bw*.38,y0+rh-6-bh-8,bw*.24,10);
     x.fillStyle='rgba(255,255,255,.5)';x.fillRect(px+bw*.25,y0+rh-6-bh*.6,bw*.5,bh*.25);}
    else{x.fillStyle=col;x.fillRect(px,y0+rh-6-bh,bw-1,bh);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(px+bw-4,y0+rh-6-bh,3,bh);
     x.fillStyle='rgba(255,255,255,.55)';x.fillRect(px+2,y0+rh-6-bh*.7,bw-6,bh*.18);
     if(kind==='farmacia'){x.fillStyle='#2e7d32';x.fillRect(px+bw/2-3,y0+rh-6-bh*.4,5,2);x.fillRect(px+bw/2-1.5,y0+rh-6-bh*.4-2,2,6);}}
    px+=bw+1;}
   px+=2;}}
 x.fillStyle='rgba(0,0,0,.25)';for(r=0;r<rows;r++)x.fillRect(0,r*rh,w,4);};}
function signTx(key,text,bg,fg,glow){return canvasTex(key,512,128,function(x,w,h){x.fillStyle=bg;x.fillRect(0,0,w,h);
 x.font='bold 64px Arial';var f=64;while(x.measureText(text).width>w-30&&f>20){f-=4;x.font='bold '+f+'px Arial';}
 x.textAlign='center';x.textBaseline='middle';if(glow){x.shadowColor=fg;x.shadowBlur=18;}x.fillStyle=fg;x.fillText(text,w/2,h/2+3);});}

// ---------- costruzione della stanza ----------
function lam(o){return new THREE.MeshLambertMaterial(o);}
function bas(o){return new THREE.MeshBasicMaterial(o);}
function Room(def){
 this.def=def;this.sc=new THREE.Scene();this.b=new G.Batch();this.glow=new G.Batch();this.solids=[];
 var W=def.W,D=def.D,H=def.H,sc=this.sc;
 sc.background=new THREE.Color(0x050507);
 sc.add(new THREE.HemisphereLight(def.sky||0xfff4e0,0x2a2420,def.amb||0.7));
 var dl=new THREE.DirectionalLight(0xffffff,.25);dl.position.set(2,8,5);sc.add(dl);
 var side0=(W-2.2)/2;
 // pavimento e soffitto
 this.plane(W,D,lam({map:def.floor}),0,0.001,0,-Math.PI/2);
 this.plane(W,D,lam({color:def.ceil||0x2b2b30}),0,H,0,Math.PI/2);
 // pareti (quella d'ingresso ha la porta a vetri al centro)
 var wm=def.wallTex?lam({map:def.wallTex}):lam({color:def.wall});
 this.plane(W,H,wm,0,H/2,-D/2,0);
 this.plane(D,H,wm,-W/2,H/2,0,0,Math.PI/2);this.plane(D,H,wm,W/2,H/2,0,0,-Math.PI/2);
 var side=(W-2.2)/2;this.plane(side,H,wm,-W/2+side/2,H/2,D/2,0,Math.PI);this.plane(side,H,wm,W/2-side/2,H/2,D/2,0,Math.PI);
 this.plane(2.2,H-2.4,wm,0,2.4+(H-2.4)/2,D/2,0,Math.PI);
 // porta d'ingresso: vetro scuro con la strada notturna
 this.plane(2.2,2.4,bas({color:0x0d1424,transparent:true,opacity:.92}),0,1.2,D/2-.01,0,Math.PI);
 this.b.box(0,0,D/2-.03,2.3,.08,.08,0x777777);this.b.box(-1.12,0,D/2-.03,.07,2.42,.07,0x777777);this.b.box(1.12,0,D/2-.03,.07,2.42,.07,0x777777);this.b.box(0,2.38,D/2-.03,2.3,.07,.07,0x777777);
 // zoccolo lungo le pareti
 if(def.wainscot){var wc=def.wainscot;this.b.box(0,0,-D/2+.02,W,1.05,.03,wc);this.b.box(-W/2+.02,0,0,.03,1.05,D,wc);this.b.box(W/2-.02,0,0,.03,1.05,D,wc);this.b.box(-W/2+side0/2,0,D/2-.02,side0,1.05,.03,wc);this.b.box(W/2-side0/2,0,D/2-.02,side0,1.05,.03,wc);}
 var sk=def.skirt||0x222222;this.b.box(0,0,-D/2+.03,W,.14,.05,sk);this.b.box(-W/2+.03,0,0,.05,.14,D,sk);this.b.box(W/2-.03,0,0,.05,.14,D,sk);
 // porta sul retro
 var bx=def.backDoor;this.b.box(bx,0,-D/2+.04,1.1,2.2,.06,def.backDoorCol||0x5a5248);this.b.box(bx+.38,1.05,-D/2+.09,.12,.04,.06,0xc8c8c8);
 this.glow.box(bx,2.35,-D/2+.06,.5,.18,.03,0x1fd65f);
 // bancone
 var c=def.counter;this.box((c.x0+c.x1)/2,0,(c.z0+c.z1)/2,c.x1-c.x0,c.h||1.05,c.z1-c.z0,def.counterCol||0x6b4a2f,true);
 this.b.box((c.x0+c.x1)/2,(c.h||1.05),(c.z0+c.z1)/2,c.x1-c.x0+.1,.05,c.z1-c.z0+.1,def.topCol||0xd8d2c4);
 // registratore di cassa (il cassetto si apre quando il cassiere cede)
 var r=def.reg,g=new THREE.Group(),top=(c.h||1.05)+.05;g.position.set(r.x,top,(c.z0+c.z1)/2);
 var body=new THREE.Mesh(new THREE.BoxGeometry(.5,.22,.42),lam({color:0x2b2d33}));body.position.y=.15;g.add(body);
 var scr=new THREE.Mesh(new THREE.BoxGeometry(.3,.16,.04),bas({color:0x3cff9a}));scr.position.set(0,.4,-.1);scr.rotation.x=-.3;g.add(scr);
 var drawer=new THREE.Group(),dm=new THREE.Mesh(new THREE.BoxGeometry(.46,.08,.38),lam({color:0x3a3d44}));drawer.add(dm);
 [[-.15,0x6fbf73],[0,0x6fbf73],[.15,0x9be37c]].forEach(function(q){var bn=new THREE.Mesh(new THREE.BoxGeometry(.1,.03,.24),bas({color:q[1]}));bn.position.set(q[0],.045,0);drawer.add(bn);});
 drawer.position.set(0,.05,0);g.add(drawer);sc.add(g);this.drawer=drawer;this.reg=g;
 this.regPos={x:r.x,z:c.z1+.55};
 // anello giallo davanti alla cassa: si accende quando si può prendere la refurtiva
 var ring=new THREE.Mesh(new THREE.TorusGeometry(.55,.06,6,28),bas({color:0xffd23b}));ring.rotation.x=Math.PI/2;ring.position.set(r.x,.06,c.z1+.55);ring.visible=false;sc.add(ring);this.ring=ring;
 // luci al soffitto
 (def.lamps||[]).forEach(function(l){var pt=new THREE.PointLight(l.c||0xfff2d8,l.i||.9,l.r||12,1.6);pt.position.set(l.x,H-.35,l.z);sc.add(pt);},this);
}
Room.prototype.plane=function(w,h,mat,x,y,z,rx,ry){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;if(ry)m.rotation.y=ry;this.sc.add(m);return m;};
Room.prototype.box=function(x,y,z,w,h,d,col,solid){this.b.box(x,y,z,w,h,d,col);if(solid)this.solids.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});};
Room.prototype.solid=function(x,z,w,d){this.solids.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});};
// scaffale: struttura + merce su un lato o su due (dir: 'x' = lungo l'asse x)
Room.prototype.shelf=function(x,z,len,dir,h,tex,two,col){
 var dep=two?.9:.5,w=dir==='x'?len:dep,d=dir==='x'?dep:len;col=col||0xb8bcc2;
 this.box(x,0,z,w,.12,d,0x45474c,true);this.b.box(x,h-.04,z,w,.06,d,col);
 for(var k=1;k<4;k++)this.b.box(x,k*h/4-.03,z,w,.04,d,col);
 if(dir==='x'){this.b.box(x-len/2,0,z,.05,h,dep,col);this.b.box(x+len/2,0,z,.05,h,dep,col);this.b.box(x,0,z,len,h,.05,0x55585e);}
 else{this.b.box(x,0,z-len/2,dep,h,.05,col);this.b.box(x,0,z+len/2,dep,h,.05,col);this.b.box(x,0,z,.05,h,len,0x55585e);}
 var m=lam({map:tex}),o=dep/2-.06;
 if(dir==='x'){this.plane(len-.08,h-.12,m,x,h/2,z+o,0,0);if(two)this.plane(len-.08,h-.12,m,x,h/2,z-o,0,Math.PI);}
 else{var sg=(x>0&&!two)?-1:1;this.plane(len-.08,h-.12,m,x+o*sg,h/2,z,0,sg*Math.PI/2);if(two)this.plane(len-.08,h-.12,m,x-o,h/2,z,0,-Math.PI/2);}};
// tubo al neon sul soffitto
Room.prototype.neon=function(x,z,len,dir,col){var H=this.def.H;if(dir==='x')this.glow.box(x,H-.12,z,len,.07,.14,col||0xf4fbff);else this.glow.box(x,H-.12,z,.14,.07,len,col||0xf4fbff);};
// vetrina: base, vetro e gioielli che brillano
Room.prototype.vitrine=function(x,z,w,d,h,items){
 this.box(x,0,z,w,h-.35,d,0x3a2418,true);this.b.box(x,h-.36,z,w,.03,d,0x1a0a0a);
 var gl=new THREE.Mesh(new THREE.BoxGeometry(w,.35,d),new THREE.MeshLambertMaterial({color:0xbfe8ff,transparent:true,opacity:.22,depthWrite:false}));gl.position.set(x,h-.17,z);this.sc.add(gl);
 this.glow.box(x,h-.01,z,w+.02,.02,d+.02,0xfff6d8);
 var R=Math.random;for(var i=0;i<(items===undefined?6:items);i++){var px=x+(R()-.5)*(w-.25),pz=z+(R()-.5)*(d-.2),c=rnd([0xffd34d,0xffe680,0xf4f4f4,0x7fe7ff,0xff4f7a,0x6dff9c]);
  this.glow.box(px,h-.33,pz,.09,.05,.09,c);this.b.box(px,h-.34,pz,.16,.01,.16,0x2a0c10);}};
Room.prototype.finish=function(){var self=this;
 this.b.meshes(new THREE.MeshLambertMaterial({vertexColors:true})).forEach(function(m){self.sc.add(m);});
 this.glow.meshes(new THREE.MeshBasicMaterial({vertexColors:true})).forEach(function(m){self.sc.add(m);});};
Room.prototype.hit=function(x,z,r){var d=this.def;
 if(x<-d.W/2+r||x>d.W/2-r||z<-d.D/2+r||z>d.D/2-r)return true;
 for(var i=0;i<this.solids.length;i++){var s=this.solids[i],dx=x<s.x0?s.x0-x:(x>s.x1?x-s.x1:0),dz=z<s.z0?s.z0-z:(z>s.z1?z-s.z1:0);if(dx*dx+dz*dz<r*r)return true;}
 return false;};

// ---------- le stanze dei vari locali ----------
function seedOf(p){var s=0;for(var i=0;i<p.id.length;i++)s=s*31+p.id.charCodeAt(i);return Math.abs(s)%1000+1;}
// pavimenti (niente più quadrettoni)
function concrete(base){return function(x,w,h){x.fillStyle=base;x.fillRect(0,0,w,h);var R=G.mulberry(11),i;
 for(i=0;i<2600;i++){var v=R();x.fillStyle=v<.5?'rgba(0,0,0,'+(R()*.12)+')':'rgba(255,255,255,'+(R()*.1)+')';x.fillRect(R()*w,R()*h,1+R()*2,1+R()*2);}
 for(i=0;i<6;i++){x.fillStyle='rgba(0,0,0,.05)';x.beginPath();x.arc(R()*w,R()*h,20+R()*50,0,6.3);x.fill();}
 x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,0,w,2);x.fillRect(0,0,2,h);};}
function hexTiles(a,b,grout){return function(x,w,h){x.fillStyle=grout;x.fillRect(0,0,w,h);var r=w/8,R=G.mulberry(5),hh=r*Math.sqrt(3);
 for(var row=-1;row<h/hh*2+2;row++)for(var col=-1;col<w/(r*3)+2;col++){var cx=col*r*3+(row%2?r*1.5:0),cy=row*hh/2;
  x.fillStyle=R()<.25?b:a;x.beginPath();for(var k=0;k<6;k++){var an=k*Math.PI/3;x.lineTo(cx+Math.cos(an)*(r-2),cy+Math.sin(an)*(r-2));}x.closePath();x.fill();
  x.fillStyle='rgba(255,255,255,.06)';x.fill();}};}
function bigTiles(a,b,grout){return function(x,w,h){var R=G.mulberry(9),n=2,s=w/n;x.fillStyle=grout;x.fillRect(0,0,w,h);
 for(var i=0;i<n;i++)for(var j=0;j<n;j++){x.fillStyle=(i+j)%2?a:b;x.fillRect(i*s+2,j*s+2,s-4,s-4);
  for(var k=0;k<160;k++){x.fillStyle='rgba(0,0,0,'+(R()*.06)+')';x.fillRect(i*s+R()*s,j*s+R()*s,2+R()*6,1+R()*3);}
  var gr=x.createLinearGradient(i*s,j*s,i*s+s,j*s+s);gr.addColorStop(0,'rgba(255,255,255,.08)');gr.addColorStop(1,'rgba(0,0,0,.06)');x.fillStyle=gr;x.fillRect(i*s+2,j*s+2,s-4,s-4);}};}
function lino(base,stripe){return function(x,w,h){x.fillStyle=base;x.fillRect(0,0,w,h);var R=G.mulberry(4);
 for(var i=0;i<900;i++){x.fillStyle='rgba(255,255,255,'+(R()*.05)+')';x.fillRect(R()*w,R()*h,2,2);}
 x.fillStyle=stripe;x.fillRect(0,h*.47,w,h*.06);x.globalAlpha=.4;x.fillRect(0,h*.4,w,3);x.fillRect(0,h*.6-3,w,3);x.globalAlpha=1;};}
function terrazzo(base){return function(x,w,h){x.fillStyle=base;x.fillRect(0,0,w,h);var R=G.mulberry(8),c=['#9a9488','#c8b89a','#7d8a8a','#e6e0d2','#a07a5a'];
 for(var i=0;i<700;i++){x.fillStyle=c[Math.floor(R()*c.length)];x.beginPath();x.arc(R()*w,R()*h,1+R()*3.5,0,6.3);x.fill();}
 x.fillStyle='rgba(0,0,0,.2)';x.fillRect(0,0,w,2);x.fillRect(0,0,2,h);};}
function bricks(a,mortar){return function(x,w,h){x.fillStyle=mortar;x.fillRect(0,0,w,h);var R=G.mulberry(2),bh=h/8,bw=w/4;
 for(var r=0;r<8;r++)for(var c=-1;c<5;c++){var v=.85+R()*.3;x.fillStyle=a;x.globalAlpha=v;x.fillRect(c*bw+(r%2?bw/2:0)+2,r*bh+2,bw-4,bh-4);}x.globalAlpha=1;};}
var MKSTYLE={
 // ALFA: discount, cemento grigio, giallo e rosso, scaffali di metallo, scatoloni sui bancali
 m1:{floor:function(){return canvasTex('fl_conc',256,256,concrete('#8d8f8f'),5,6);},wall:0xdedfe0,wains:0xffc400,ceil:0xb9bcbf,amb:.8,sky:0xf4f8ff,door:0x6a6d70,skirt:0x333333,
  counter:0xffc400,top:0x2b2b2b,shelf:0x9aa0a6,sh:2.1,fridge:0xd4d8dc,fglow:0xdff4ff,signBg:0xc62828,back:0x3a3a3a,nameBg:'#ffc400',nameFg:'#c62828',li:.75,lc:0xf4f8ff,
  extra:function(rm,X){ // bancali con scatoloni
   [[-3.2,2.6],[-3.2,5]].forEach(function(q){rm.box(X(q[0]),0,q[1],1.3,.14,1.1,0xa47a46,true);
    for(var a=0;a<2;a++)for(var b=0;b<2;b++)for(var h=0;h<(a+b)%2+1;h++)rm.b.box(X(q[0])-.3+a*.6,.14+h*.45,q[1]-.25+b*.5,.55,.44,.46,h?0xc4935a:0xb98550);});
   rm.plane(1.6,.5,bas({map:signTx('sc1','SCONTI -50%','#ffc400','#c62828')}),X(-3.2),1.55,2.03,0,0);},
  lights:function(rm,X){for(var i=0;i<3;i++){rm.neon(X(-3.5+i*3.5),-3,2.4,'x');rm.neon(X(-3.5+i*3.5),2.5,2.4,'x');rm.neon(X(-3.5+i*3.5),5.5,2.4,'x');}}},
 // BETA: bio, parquet chiaro, verde salvia e legno, luci calde, cassette di frutta
 m2:{flip:1,floor:function(){return canvasTex('fl_wood',256,256,planks('#b58a5a','#a87e50'),4,5);},wall:0x9db59a,wains:0x7a5232,ceil:0xe8dcc6,amb:.7,sky:0xfff0d6,door:0x6b4a2f,skirt:0x4a3220,
  counter:0x8a5a33,top:0xe9dcc0,shelf:0x9a6a3e,sh:1.8,fridge:0xb8a58a,fglow:0xfff2d0,signBg:0x3f6b3a,fridgeTxt:'LATTE E FORMAGGI',back:0x5a3a22,nameBg:'#3f6b3a',nameFg:'#f6eed8',li:.95,lc:0xffd9a0,goods:'market',
  extra:function(rm,X,RY,sd){ // cassette di frutta e verdura e piante
   for(var i=0;i<3;i++){var z=1.8+i*1.4;rm.box(X(-3.2),0,z,1.4,.55,1,0x8a5a33,true);
    rm.plane(1.25,.85,lam({map:canvasTex('fruit'+i,256,128,goods('market',300+i*7))}),X(-3.2),.56,z,-Math.PI/2);rm.b.box(X(-3.2),.55,z+.48,1.4,.08,.04,0x6b4a2f);}
   [[-5.5,6.3],[5.4,6.3]].forEach(function(q){rm.box(X(q[0]),0,q[1],.5,.5,.5,0x6b4a2f,true);rm.b.taper(X(q[0]),.5,q[1],.8,.8,.1,.1,1.3,0x2f6f3a);});
   rm.plane(2.4,.45,bas({map:signTx('bio','FRUTTA DI STAGIONE','#7a5232','#f6eed8')}),X(-3.2),1.6,1.0,0,0);},
  lights:function(rm,X){[-3.5,0,3.5].forEach(function(x){[-3,1,4.5].forEach(function(z){rm.b.box(X(x),3.0,z,.04,.4,.04,0x222222);rm.glow.box(X(x),2.85,z,.32,.16,.32,0xffd38a);});});}},
 // GAMMA: aperto 24 ore, linoleum blu notte, pareti scure, neon magenta e azzurri
 m3:{floor:function(){return canvasTex('fl_lino',256,256,lino('#1f2538','#35d0ff'),3,4);},wall:0x262a3d,wains:0x14172a,ceil:0x15161f,amb:.45,sky:0xc8b8ff,door:0x2a2a38,skirt:0x0c0c14,
  counter:0x14141c,top:0xff3bd1,shelf:0x2a2d38,sh:2,fridge:0x2a2d38,fglow:0x35d0ff,signBg:0x5a1a8a,fridgeTxt:'ENERGY DRINK',back:0x111118,nameBg:'#0b0b14',nameFg:'#ff3bd1',nameGlow:1,li:.8,lc:0xc0b0ff,
  extra:function(rm,X,RY){ // insegna 24H, arcade, strisce luminose a terra
   rm.plane(1.6,.6,bas({map:signTx('24h','APERTO 24H','#0b0b14','#35d0ff',1)}),X(-5.97),2.6,-1.5,0,-RY);
   rm.box(X(-3.3),0,3,.9,1.8,.7,0x111111,true);rm.plane(.7,.55,bas({map:signTx('arc','GIOCA','#2a0a4a','#ffd23b',1)}),X(-3.3),1.25,3.36,0,0);rm.glow.box(X(-3.3),1.8,3,.9,.08,.7,0x35d0ff);
   rm.glow.box(X(-5.95),.15,0,.03,.05,14,0xff3bd1);rm.glow.box(X(5.95),.15,0,.03,.05,14,0x35d0ff);rm.glow.box(0,.15,-6.95,12,.05,.03,0xff3bd1);},
  lights:function(rm,X){for(var i=0;i<3;i++){rm.neon(X(-3.5+i*3.5),-3,2.4,'x',i%2?0xff3bd1:0x35d0ff);rm.neon(X(-3.5+i*3.5),2.5,2.4,'x',i%2?0x35d0ff:0xff3bd1);}}},
 // DELTA: alimentari d'altri tempi, esagonette in cotto, crema e verde bottiglia, banco salumi
 m4:{flip:1,layout:'rows',floor:function(){return canvasTex('fl_hex',256,256,hexTiles('#b4643c','#9a5232','#e2d6c0'),4,5);},wall:0xefe3c8,wains:0x1f4a35,ceil:0xd8cbb0,amb:.7,sky:0xffe8c4,door:0x1f4a35,skirt:0x123022,
  counter:0x1f4a35,top:0xe9e4dc,shelf:0x6b4a2f,sh:2.2,signBg:0x1f4a35,back:0x4a3020,nameBg:'#1f4a35',nameFg:'#e8c46a',li:.9,lc:0xffd9a8,goods:'market',
  extra:function(rm,X,RY){ // banco dei salumi e formaggi con vetro, lavagna, sacchi
   rm.vitrine(X(-3.6),-1.3,2.4,.8,1.2,0);
   for(var i=0;i<7;i++)rm.b.box(X(-4.6+i*.33),.88,-1.3,.26,.12,.3,[0xf2d38a,0xc0392b,0xe8c66e,0xd4a24a,0xb03a2e,0xf5e6b0,0x8e2a20][i]);
   rm.plane(1.2,.8,bas({map:signTx('lav','SALUMI · FORMAGGI · PANE','#1d1d1d','#f4f1e6')}),X(-5.96),1.9,-1.3,0,-RY);
   for(i=0;i<3;i++)rm.box(X(-1.8),0,2+i*.8,.6,.55,.5,0xc8b27a,true);},
  lights:function(rm,X){[-3,0,3].forEach(function(x){[-3,0.5,4].forEach(function(z){rm.b.box(X(x),2.9,z,.02,.5,.02,0x111111);var s=new THREE.Mesh(new THREE.ConeGeometry(.28,.25,14,1,true),new THREE.MeshLambertMaterial({color:0x1f4a35,side:THREE.DoubleSide}));s.position.set(X(x),2.68,z);rm.sc.add(s);rm.glow.box(X(x),2.56,z,.14,.06,.14,0xffe2a8);});});}},
 // OMEGA: moderno e caro, grandi lastre grigie, pareti antracite, scaffali bianchi, led bianchi
 m5:{layout:'rows',floor:function(){return canvasTex('fl_big',256,256,bigTiles('#5e6266','#686c70','#3a3c3e'),5,6);},wall:0x2e3136,wains:0x1e2024,ceil:0x202226,amb:.6,sky:0xf0f4ff,door:0x18191c,skirt:0x0e0e10,
  counter:0xf2f2f2,top:0x111111,shelf:0xf0f0f0,sh:2.2,signBg:0x111111,back:0x1a1a1a,nameBg:'#111111',nameFg:'#ffffff',li:.95,lc:0xf4f8ff,goods:'market',
  extra:function(rm,X){ // parete dei vini e isola centrale
   rm.shelf(X(-5.7),-1.8,3,'z',2.4,canvasTex('wine',512,256,goods('market',512)),false,0x1a1a1a);
   rm.box(X(-3),0,3.3,1.6,.9,1,0xf2f2f2,true);rm.b.box(X(-3),.9,3.3,1.7,.05,1.1,0x111111);rm.plane(1.5,.9,lam({map:canvasTex('isl',256,128,goods('market',612))}),X(-3),.96,3.3,-Math.PI/2);
   rm.glow.box(X(-3),.05,3.3,1.7,.03,1.1,0xffffff);
   rm.glow.box(X(-5.96),2.2,0,.02,.03,14,0xffffff);rm.glow.box(X(5.96),2.2,0,.02,.03,14,0xffffff);},
  lights:function(rm,X){for(var i=0;i<4;i++)rm.glow.box(0,3.3,-5+i*3.2,9,.05,.08,0xffffff);}}};
var BUILD={
 market:function(p){
  // ogni market ha il suo stile: colori, pavimento, scaffali, luci e disposizione (alcuni sono a specchio)
  var ST=MKSTYLE[p.id]||MKSTYLE[['m1','m2','m3','m4','m5'][seedOf(p)%5]],sd=seedOf(p),F=ST.flip?-1:1,X=function(x){return x*F;},RY=-F*Math.PI/2;
  var c0=ST.flip?{x0:.9,x1:5.4}:{x0:-5.4,x1:-.9};
  var def={W:12,D:14,H:ST.H||3.4,wall:ST.wall,wallTex:ST.wallTex&&ST.wallTex(),ceil:ST.ceil,amb:ST.amb,sky:ST.sky,backDoor:X(-4.6),backDoorCol:ST.door,skirt:ST.skirt,
   floor:ST.floor(),wainscot:ST.wains,gapLeft:!!ST.flip,
   counter:{x0:c0.x0,x1:c0.x1,z0:-4.9,z1:-4.1},reg:{x:X(-2.3)},counterCol:ST.counter,topCol:ST.top,
   lamps:[{x:X(-3),z:-3,i:ST.li,c:ST.lc},{x:X(2.5),z:-1,i:ST.li*.9,c:ST.lc},{x:0,z:4,i:ST.li*.9,c:ST.lc}]};
  var rm=new Room(def),g1=canvasTex('mk_g1'+p.id,512,256,goods(ST.goods||'market',sd)),g2=canvasTex('mk_g2'+p.id,512,256,goods(ST.goods||'market',sd+5)),i;
  if(ST.layout==='rows'){ // file di scaffali di traverso sul lato opposto al bancone
   rm.shelf(X(3.1),-1.6,4,'x',ST.sh,g1,true,ST.shelf);rm.shelf(X(3.1),1.2,4,'x',ST.sh,g2,true,ST.shelf);rm.shelf(X(3.1),4,4,'x',ST.sh,g1,true,ST.shelf);}
  else{rm.shelf(X(1.4),-.2,6,'z',ST.sh,g1,true,ST.shelf);rm.shelf(X(3.6),-.2,6,'z',ST.sh,g2,true,ST.shelf);}
  rm.shelf(X(-5.7),2.2,5,'z',ST.sh+.2,canvasTex('mk_g3'+p.id,512,256,goods(ST.goods||'market',sd+9)),false,ST.shelf);
  if(ST.layout!=='rows'){ // frigoriferi luminosi sulla parete laterale
   for(i=0;i<4;i++){var fz=-4.5+i*1.5;rm.box(X(5.62),0,fz,.75,2.2,1.4,ST.fridge,true);
    rm.plane(1.25,1.7,bas({map:canvasTex('mk_fridge'+p.id,256,256,goods('market',sd+77))}),X(5.235),1.15,fz,0,RY);
    rm.glow.box(X(5.24),2.08,fz,.02,.1,1.3,ST.fglow);}
   rm.glow.box(X(5.25),2.6,-2.25,.02,.5,4,ST.signBg);
   rm.plane(3.6,.45,bas({map:signTx('fr'+p.id,ST.fridgeTxt||'BEVANDE FRESCHE',hex(ST.signBg),'#ffffff')}),X(5.23),2.62,-2.25,0,RY);}
  ST.extra(rm,X,RY,sd);
  // retro del bancone: sigarette e gratta e vinci
  rm.box(X(-3.2),1.2,-6.8,3.6,1.3,.35,ST.back,false);rm.plane(3.4,1.15,lam({map:canvasTex('mk_cig'+p.id,512,192,goods('tabacchi',sd))}),X(-3.2),1.85,-6.61,0,0);
  rm.plane(4,.55,bas({map:signTx('mk'+p.id,p.name,ST.nameBg,ST.nameFg,ST.nameGlow)}),X(-3),2.85,-6.98,0,0);
  ST.lights(rm,X);
  rm.box(X(5.5),3.05,-6.6,.25,.18,.35,0xe0e0e0);rm.glow.box(X(5.5),3.1,-6.42,.04,.04,.02,0xff2020);
  return rm;},
 gioielleria:function(p){
  var def={W:10,D:11,H:3.3,wallTex:canvasTex('gw',256,256,planks('#3b2216','#45291b'),2,1),ceil:0x1a1210,amb:.55,sky:0xffe6c0,backDoor:3.6,backDoorCol:0x2a1810,
   floor:canvasTex('gf',256,256,carpet('#5a0f17','#7c1e27'),3,3),skirt:0x1a0c06,
   counter:{x0:-4.2,x1:2.2,z0:-3.6,z1:-2.9},reg:{x:-.8},counterCol:0x2a160e,topCol:0x111111,
   lamps:[{x:0,z:-1,i:1.1,c:0xffe2b0},{x:-2.5,z:2.5,i:.7,c:0xffe2b0},{x:2.5,z:2.5,i:.7,c:0xffe2b0}]};
  var rm=new Room(def);
  rm.vitrine(-2.6,1.2,1.6,.8,1.1,8);rm.vitrine(2.6,1.2,1.6,.8,1.1,8);rm.vitrine(-4.5,-.5,.8,2.2,1.1,9);rm.vitrine(4.5,-.5,.8,2.2,1.1,9);
  // vetrina sul bancone
  rm.vitrine(1.1,-3.25,1.6,.6,1.45,6);
  // cassaforte e specchio sul retro
  rm.box(-3,0,-5.1,1.2,1.6,.7,0x50555c,false);rm.solid(-3,-5.1,1.2,.7);var dial=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.05,18),lam({color:0xc9b26b}));dial.rotation.x=Math.PI/2;dial.position.set(-3,1,-4.72);rm.sc.add(dial);
  rm.b.box(-3.35,.95,-4.73,.06,.4,.04,0xb8b8b8);
  rm.plane(1.4,1.7,bas({color:0x7d8a99}),0,1.5,-5.46,0,0);rm.b.box(0,.6,-5.49,1.55,1.85,.02,0xc9a227);
  rm.plane(4,.5,bas({map:signTx('gn',p.name,'#120806','#e8c46a',1)}),0,2.92,-5.48,0,0);
  // lampadario
  var ch=new THREE.Group();ch.position.set(0,2.9,-.5);for(var i=0;i<10;i++){var a=i/10*6.283,cr=new THREE.Mesh(new THREE.OctahedronGeometry(.07),bas({color:0xfff3c4}));cr.position.set(Math.cos(a)*.45,-.1-(i%2)*.12,Math.sin(a)*.45);ch.add(cr);}
  var rg=new THREE.Mesh(new THREE.TorusGeometry(.45,.025,6,24),lam({color:0xd4af37}));rg.rotation.x=Math.PI/2;ch.add(rg);rm.sc.add(ch);rm.spin=ch;
  rm.glow.box(-4.97,2.6,0,.02,.06,10,0xffd88a);rm.glow.box(4.97,2.6,0,.02,.06,10,0xffd88a);
  // pianta e poltroncina
  rm.box(3.9,0,4.6,.5,.5,.5,0x2b2b2b,true);rm.b.taper(3.9,.5,4.6,.7,.7,.1,.1,1.2,0x1f5f2f);
  rm.box(-3.9,0,4.4,.8,.45,.8,0x7a1e2a,true);rm.b.box(-3.9,.45,4.75,.8,.6,.12,0x7a1e2a);
  return rm;},
 banca:function(p){
  var def={W:15,D:15,H:4.6,floor:canvasTex('bf',256,256,marble('#e6e1d6','#7d776c'),5,5),wallTex:canvasTex('bw',256,256,marble('#d8d0bf','#9a8f7a'),3,1.4),
   ceil:0xcac2b0,amb:.8,sky:0xfff8e8,backDoor:-6,backDoorCol:0x3a3a40,skirt:0x4a4038,
   counter:{x0:-6.8,x1:3,z0:-4.6,z1:-3.8},reg:{x:-1.2},counter_h:1.15,counterCol:0x5b3a24,topCol:0x2a2420,
   lamps:[{x:-3,z:-3,i:.8},{x:3,z:-1,i:.8},{x:0,z:4,i:.8}]};
  def.counter.h=1.15;
  var rm=new Room(def);
  // vetri degli sportelli sopra il bancone
  var glass=new THREE.MeshLambertMaterial({color:0xcfe9ff,transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide});
  for(var i=0;i<4;i++){var gx=-5.6+i*2.6;var gp=new THREE.Mesh(new THREE.PlaneGeometry(2.3,1.3),glass);gp.position.set(gx,1.85,-4.2);rm.sc.add(gp);
   rm.b.box(gx-1.18,1.2,-4.2,.08,1.35,.08,0xb08d57);rm.plane(.7,.25,bas({map:signTx('sp'+i,'SPORTELLO '+(i+1),'#1d2b3a','#ffffff')}),gx,2.7,-4.15,0,0);}
  rm.b.box(-1.9,2.5,-4.2,9.8,.08,.12,0xb08d57);
  // colonne
  [[-5,0],[5,0],[-5,4.5],[5,4.5]].forEach(function(q){rm.box(q[0],0,q[1],.8,.35,.8,0xb7ad98,true);rm.b.box(q[0],.35,q[1],.6,3.9,.6,0xe8e1d0);rm.b.box(q[0],4.25,q[1],.85,.35,.85,0xb7ad98);});
  // caveau rotondo
  var vd=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,.35,32),lam({color:0x8a9099}));vd.rotation.x=Math.PI/2;vd.position.set(5.6,1.8,-7.3);rm.sc.add(vd);
  var hub=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.2,16),lam({color:0xc0c6cf}));hub.rotation.x=Math.PI/2;hub.position.set(5.6,1.8,-7.05);rm.sc.add(hub);
  for(i=0;i<3;i++){var sp=new THREE.Mesh(new THREE.BoxGeometry(1.5,.08,.08),lam({color:0xd8dde4}));sp.position.set(5.6,1.8,-7);sp.rotation.z=i*1.047;rm.sc.add(sp);}
  rm.solid(5.6,-7.2,3.2,.6);
  // corde per la fila
  for(i=0;i<5;i++){var px=-4+i*1.6;rm.box(px,0,-1.6,.3,.05,.3,0xc9a227,false);rm.b.box(px,0,-1.6,.07,.95,.07,0xc9a227);rm.glow.box(px,.95,-1.6,.12,.08,.12,0xe8c45a);
   if(i<4)rm.b.beam([px,.85,-1.6],[px+1.6,.85,-1.6],.05,0x8a1020);}
  // panche e orologio, logo
  rm.box(-6.6,0,3,.6,.45,2.4,0x5b3a24,true);rm.box(6.6,0,3,.6,.45,2.4,0x5b3a24,true);
  var clk=new THREE.Mesh(new THREE.CircleGeometry(.5,24),bas({color:0xf6f1e4}));clk.position.set(-2,3.6,-7.45);rm.sc.add(clk);
  rm.b.box(-2,3.6,-7.42,.04,.35,.02,0x111111);rm.b.box(-1.88,3.6,-7.42,.25,.04,.02,0x111111);
  rm.plane(5,.7,bas({map:signTx('bn',p.name,'#14263d','#e8c46a',1)}),1,3.7,-7.47,0,0);
  rm.b.box(0,4.45,0,15,.1,.3,0xb7ad98);
  [-4,0,4].forEach(function(x){rm.glow.box(x,4.5,-1,1.2,.06,1.2,0xfff6df);rm.glow.box(x,4.5,3.5,1.2,.06,1.2,0xfff6df);});
  return rm;},
 farmacia:function(p){
  var def={W:10,D:11,H:3.2,floor:canvasTex('ff',256,256,terrazzo('#ece9e1'),4,4),wall:0xf2f5f2,ceil:0xf0f0f0,amb:.85,sky:0xf4fff6,backDoor:3.8,
   counter:{x0:-3.6,x1:2.6,z0:-3.4,z1:-2.7},reg:{x:-1},counterCol:0xffffff,topCol:0x2e7d32,
   lamps:[{x:0,z:-1,i:.8},{x:0,z:3,i:.7}]};
  var rm=new Room(def),tx=canvasTex('fg',512,256,goods('farmacia',4));
  rm.shelf(-4.7,1.5,6,'z',2.3,tx);rm.shelf(4.7,1.5,6,'z',2.3,canvasTex('fg2',512,256,goods('farmacia',9)));
  rm.shelf(0,-5.2,7,'x',2.4,canvasTex('fg3',512,256,goods('farmacia',13)));rm.solids.pop();
  rm.box(-2.2,0,1.6,1.6,1.2,.8,0xe8f5e9,true);rm.plane(1.5,.7,lam({map:canvasTex('fg4',512,256,goods('farmacia',21))}),-2.2,.8,2.01,0,0);
  // croce verde al neon
  rm.glow.box(0,2.55,-5.42,.9,.28,.04,0x23d160);rm.glow.box(0,2.55,-5.42,.28,.9,.04,0x23d160);
  rm.plane(3,.45,bas({map:signTx('fn',p.name,'#ffffff','#1b7a3a')}),2.8,2.7,-5.45,0,0);
  rm.b.box(1.7,1.12,-3.05,.35,.12,.3,0xd0d0d0);rm.glow.box(1.7,1.2,-3.05,.2,.02,.15,0x9fffb5);
  rm.box(3.9,0,4.5,.6,1.6,.6,0x2e7d32,true);rm.glow.box(3.9,1.62,4.5,.4,.02,.4,0xc8ffd4);
  for(var i=-1;i<=1;i++){rm.neon(i*3,0,2,'z');}
  return rm;},
 tabacchi:function(p){
  var def={W:8,D:9,H:3,floor:canvasTex('tf',256,256,planks('#6b4a2f','#5d3f27'),3,3),wall:0x8a2a22,ceil:0x2a2220,amb:.65,sky:0xffeed8,backDoor:2.8,backDoorCol:0x3a2a1a,
   counter:{x0:-3.6,x1:.8,z0:-2.6,z1:-1.9},reg:{x:-1.6},counterCol:0x4a2f1c,topCol:0x1c1410,
   lamps:[{x:-1,z:-1,i:.9,c:0xffd9a8},{x:1,z:2.5,i:.7,c:0xffd9a8}]};
  var rm=new Room(def);
  rm.box(-1.4,.9,-4.3,4.6,1.8,.35,0x2a1c12,false);rm.plane(4.4,1.65,lam({map:canvasTex('tc',512,256,goods('tabacchi',3))}),-1.4,1.8,-4.11,0,0);
  rm.plane(3.4,.45,bas({map:signTx('tn',p.name,'#1d3557','#ffffff')}),-1.4,2.75,-4.48,0,0);
  rm.glow.box(-1.4,2.75,-4.47,3.5,.02,.02,0x5fa8ff);
  // espositore riviste e lotteria
  rm.shelf(3.6,1,3,'z',1.6,canvasTex('tm',512,256,goods('market',41)));
  rm.box(2.6,0,-3.9,.9,1.7,.7,0x111111,true);rm.plane(.7,.55,bas({map:signTx('sl','777','#3a0060','#ffd23b',1)}),2.6,1.25,-3.54,0,0);
  rm.glow.box(2.6,1.7,-3.9,.9,.1,.7,0xff3bd1);rm.glow.box(2.6,.62,-3.53,.6,.05,.02,0x3bffef);
  rm.plane(1.3,.7,bas({map:signTx('lt','LOTTO · 6 NUMERI','#0d3b2e','#9be37c')}),-3.97,1.9,-.5,0,Math.PI/2);
  rm.neon(-1.4,0,2.5,'x',0xffe6c4);rm.neon(1.4,2.5,2,'x',0xffe6c4);
  return rm;}};
// armeria: le armi sono esposte in 3D sulla parete dietro al venditore
BUILD.armeria=function(p){
 var def={W:10,D:10,H:3.2,floor:canvasTex('ar_f',256,256,concrete('#4a4642'),4,4),wallTex:canvasTex('ar_w',256,256,bricks('#6e3b2a','#2a2420'),3,1.2),ceil:0x1c1a18,amb:.6,sky:0xffe6c8,
  backDoor:3.9,backDoorCol:0x2a2a2a,skirt:0x111111,counter:{x0:-3.8,x1:2.4,z0:-2.6,z1:-1.9},reg:{x:2},counterCol:0x2b2b2b,topCol:0x5a4632,
  lamps:[{x:0,z:-3.4,i:1.1,c:0xffe2b8},{x:0,z:2,i:.7,c:0xffe2b8}]};
 var rm=new Room(def),D=def.D,zb=-D/2+.08;
 // pannello forato verde scuro e faretti
 rm.b.box(-.6,.85,zb,7.6,2.05,.06,0x1f3326);rm.glow.box(-.6,2.98,zb+.15,7.6,.05,.08,0xfff0d0);
 rm.plane(3.2,.45,bas({map:signTx('ar'+p.id,p.name,'#1a0a08','#ff4a3b',1)}),-.6,2.95,zb+.05,0,0);
 // vetrina con coltelli, casse di munizioni, bersaglio
 rm.vitrine(-3.9,.6,.9,2,1.1,0);for(var i=0;i<5;i++){rm.glow.box(-3.9,.77,-.2+i*.4,.04,.03,.3,0xdfe6ee);rm.b.box(-3.9,.77,-.4+i*.4,.07,.04,.12,0x3b2416);}
 [[3.8,1.5],[3.8,2.4],[3.3,4]].forEach(function(q,i){rm.box(q[0],0,q[1],.9,.6,.7,0x4b5d3a,true);rm.b.box(q[0],.6,q[1],.92,.05,.72,0x3b4a2c);if(i<2)rm.b.box(q[0],.65,q[1],.9,.5,.7,0x4b5d3a);});
 var tg=new THREE.Mesh(new THREE.CircleGeometry(.5,24),bas({map:canvasTex('tgt',128,128,function(x,w,h){for(var r=6;r>0;r--){x.fillStyle=r%2?'#f4f1e6':'#c62828';x.beginPath();x.arc(64,64,r*10,0,6.3);x.fill();}x.fillStyle='#111';x.beginPath();x.arc(64,64,5,0,6.3);x.fill();})}));
 tg.position.set(-4.97,1.8,2.5);tg.rotation.y=Math.PI/2;rm.sc.add(tg);
 return rm;};
function armModel(i){var g=new THREE.Group(),L=function(c){return lam({color:c});},B=function(w,h,d,c,x,y,z,rz){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),L(c));m.position.set(x||0,y||0,z||0);if(rz)m.rotation.z=rz;g.add(m);return m;};
 if(i===0){var bt=new THREE.Mesh(new THREE.CylinderGeometry(.045,.022,.95,12),L(0x9a6a36));bt.rotation.z=Math.PI/2;g.add(bt);B(.08,.05,.05,0x222222,-.46,0,0);}
 else if(i===1){B(.34,.1,.06,0x1b1b1f,0,.04,0);B(.09,.2,.055,0x2a2a2f,-.1,-.08,0,.25);B(.06,.04,.05,0x111111,.02,-.04,0);}
 else if(i===2){B(1.15,.08,.06,0x2a2a2f,.05,0,0);B(.35,.12,.065,0x6b4a2f,-.6,-.04,0,.12);B(.4,.06,.07,0x6b4a2f,.25,-.06,0);}
 else if(i===3||i===4){for(var k=0;k<3;k++)B(.22,.13,.14,i===3?0x8a7a3a:0x8a2a1a,-.25+k*.25,0,0);B(.7,.02,.15,0x111111,0,-.075,0);}
 else{B(.4,.28,.12,0xf2f2f2);B(.16,.05,.13,0xc62828);B(.05,.16,.13,0xc62828);B(.14,.04,.05,0x333333,0,.16,0);}
 return g;}
var SLOT=[[-3.2,2.25],[-1.6,2.25],[.6,2.3],[-1.6,1.35],[.6,1.35],[2.2,1.5]];
var shopP=null,shopSel=-1,ray=new THREE.Raycaster(),pv=new THREE.Vector2();
function shopUI(){if(shopP)return shopP;shopP=el('armP');shopP.innerHTML='<div class="h"></div><div class="l"></div><div class="d"></div><button class="buy"></button>';
 shopP.querySelector('.buy').addEventListener('click',function(e){e.stopPropagation();buySel();});return shopP;}
function shopItems(){return G.armoryItems?G.armoryItems():[];}
function shopRender(){var S=IN,P=shopUI(),it=shopItems(),l=P.querySelector('.l');P.querySelector('.h').textContent=S.p.name+' · $ '+pl.money;l.innerHTML='';
 it.forEach(function(o,i){var b=document.createElement('button');b.className='it'+(i===shopSel?' sel':'')+(o.off?' off':'');b.textContent=o.label+(o.price?'  ·  $'+o.price:'');
  b.addEventListener('click',function(e){e.stopPropagation();shopPick(i);});l.appendChild(b);});
 var o=it[shopSel],d=P.querySelector('.d'),bb=P.querySelector('.buy');
 if(!o){d.textContent='Tocca un\'arma sulla parete o nell\'elenco per vederla da vicino.';bb.style.display='none';return;}
 d.textContent=o.off?'Ce l\'hai già.':(o.price&&pl.money<o.price?'Ti mancano $'+(o.price-pl.money)+'.':'Pronta per te.');
 bb.style.display=o.off?'none':'block';bb.textContent='Compra'+(o.price?' · $'+o.price:'');bb.disabled=!!(o.price&&pl.money<o.price);}
function shopPick(i){shopSel=shopSel===i?-1:i;shopRender();}
function buySel(){var o=shopItems()[shopSel];if(!o||o.off)return;if(o.price&&pl.money<o.price){G.msg('Non hai abbastanza soldi',1.5);return;}
 if(o.price)pl.money-=o.price;o.act();G.sfx&&G.sfx('hit');G.msg('Comprato: '+o.label.replace(/ \(.*\)/,''),2);shopRender();}
function shopTap(e){var S=IN;if(!S||!S.shop||!S.near)return;var t=e.touches?e.touches[0]:e;
 pv.set(t.clientX/innerWidth*2-1,-(t.clientY/innerHeight)*2+1);ray.setFromCamera(pv,cam);
 var hit=ray.intersectObjects(S.rack.map(function(r){return r.g;}),true)[0];if(!hit)return;
 for(var i=0;i<S.rack.length;i++){var o=hit.object;while(o&&o!==S.rack[i].g)o=o.parent;if(o){shopPick(i);return;}}}
addEventListener('mousedown',shopTap);addEventListener('touchstart',shopTap,{passive:true});
function shopSetup(S){var d=S.rm.def,zb=-d.D/2+.2;S.shop=true;S.rack=[];shopSel=-1;
 SLOT.forEach(function(q,i){var g=armModel(i);g.position.set(q[0],q[1],zb);S.rm.sc.add(g);
  var pad=new THREE.Mesh(new THREE.PlaneGeometry(1.35,.7),bas({color:0x2c4a36}));pad.position.set(q[0],q[1],zb-.1);S.rm.sc.add(pad);
  var hl=new THREE.Mesh(new THREE.PlaneGeometry(1.45,.8),bas({color:0xffd23b,transparent:true,opacity:0}));hl.position.set(q[0],q[1],zb-.11);S.rm.sc.add(hl);
  S.rack.push({g:g,hl:hl,x:q[0],y:q[1],z:zb});});}
function shopUpdate(dt){var S=IN,c=S.rm.def.counter,P=shopUI();
 S.near=S.z<c.z1+2.4&&S.x>c.x0-1&&S.x<c.x1+1;
 if(S.near!==S.wasNear){S.wasNear=S.near;P.style.display=S.near?'block':'none';if(S.near){shopRender();say(rnd(['Benvenut'+(pl.gender==='f'?'a':'o')+'. Guarda pure, tutto in regola... più o meno.','Cerchi qualcosa di serio? Sei nel posto giusto.','Tocca quello che ti interessa, te lo faccio vedere.']),false,3);}else shopSel=-1;}
 if(S.near&&(S.hdrT=(S.hdrT||0)-dt)<=0){S.hdrT=.5;P.querySelector('.h').textContent=S.p.name+' · $ '+pl.money;}
 S.rack.forEach(function(r,i){var sel=i===shopSel,k=Math.min(1,dt*8);r.g.scale.setScalar(r.g.scale.x+((sel?1.35:1)-r.g.scale.x)*k);
  r.g.rotation.y=sel?Math.sin(G.t*1.6)*.6:r.g.rotation.y*(1-k);r.g.position.z=r.z+(sel?.25:0);r.hl.material.opacity=sel?.55+Math.sin(G.t*6)*.2:0;});
 hint(S.near?(G.coarse?'Tocca un\'arma o scegli dall\'elenco':'Clicca un\'arma o scegli dall\'elenco'):'Vai al bancone per vedere le armi');}
var css2=document.createElement('style');document.head.appendChild(css2);css2.textContent='#armP{position:fixed;right:8px;top:96px;width:min(300px,56vw);max-height:calc(100vh - var(--ctlH) - 120px);overflow:auto;display:none;z-index:6;background:rgba(20,18,16,.9);border:1px solid #8a6a4a;border-radius:12px;padding:10px;box-sizing:border-box;font-size:14px}'+
 '#armP .h{color:#ff7a5a;font-weight:bold;margin-bottom:6px}#armP .it{display:block;width:100%;margin:4px 0;text-align:left;background:#2c2a26;font-size:14px;padding:8px 10px}#armP .it.sel{background:#5a4a1a;outline:2px solid #ffd23b}#armP .it.off{opacity:.5}'+
 '#armP .d{margin:6px 0;color:#ddd}#armP .buy{width:100%;background:#e63946;font-weight:bold}#armP .buy:disabled{background:#555}@media (max-width:520px){#armP{font-size:12px;padding:7px}#armP .it{font-size:12px;padding:6px 8px;margin:3px 0}}';
// cassiere: aspetto in base al locale
BUILD.alimentari=BUILD.market;
var LOOK={armeria:{shirt:0x4b5d3a,pants:0x2a2a2a,coat:0x3b2f22,hat:'cap',hatCol:0x3b4a2c},market:{shirt:0x2e7d32,pants:0x2a2a30,coat:null},gioielleria:{shirt:0xf1f1f1,pants:0x15151a,coat:0x15151a},
 banca:{shirt:0xdfe6ee,pants:0x1c2433,coat:0x1c2433,hat:'cap',hatCol:0x1c2433},farmacia:{shirt:0xbfe3c6,pants:0x3a3a42,coat:0xf3f3f3},tabacchi:{shirt:0x6b4a2f,pants:0x2a2a2a,coat:0x4a3a2a}};
var SKIN=[0xf1c8a5,0xd9a37c,0xa87550,0x7a5236],HAIR=[0x161412,0x4a2e1e,0x777777,0xb89058];

// ---------- interfaccia ----------
var css=document.createElement('style');css.textContent=
 '#inFade{position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:9;transition:opacity .35s}'+
 '#inTitle{position:fixed;left:50%;top:46px;transform:translateX(-50%);font:bold 13px Arial;letter-spacing:3px;color:#e8c46a;text-shadow:0 1px 3px #000;display:none;z-index:4;pointer-events:none;white-space:nowrap}'+
 '#inBub{position:fixed;left:0;top:0;display:none;z-index:4;pointer-events:none;background:#fffdf3;color:#141414;border:3px solid #000;border-radius:16px;padding:6px 11px;font:bold 15px "Comic Sans MS","Trebuchet MS",Arial,sans-serif;max-width:220px;transform:translate(-50%,-100%);box-shadow:3px 3px 0 rgba(0,0,0,.5)}'+
 '#inBub:after{content:"";position:absolute;left:50%;bottom:-14px;margin-left:-8px;border:8px solid transparent;border-top:12px solid #000}'+
 '#inBub.r{background:#ffe3e3;border-color:#b3000c}'+
 '#inFoe{position:fixed;left:50%;top:78px;transform:translateX(-50%);width:min(320px,60vw);display:none;z-index:4;pointer-events:none;text-align:center;font:bold 13px Arial;text-shadow:0 1px 2px #000}'+
 '#inFoe .bar{height:12px;background:rgba(0,0,0,.6);border:2px solid #fff;border-radius:6px;overflow:hidden;margin-top:3px}#inFoe .in{height:100%;width:100%;background:linear-gradient(#ff5a5a,#b3000c);transition:width .15s}'+
 '#inLoot{position:fixed;left:50%;bottom:calc(var(--ctlH) + 58px);transform:translateX(-50%);display:none;z-index:6;font-size:19px;font-weight:bold;padding:14px 22px;border-radius:14px;background:#ffd23b;color:#111;border:3px solid #fff;box-shadow:0 0 22px rgba(255,210,59,.85);animation:inPulse .8s ease-in-out infinite alternate;white-space:nowrap}'+
 '#inLoot .k{display:inline-block;margin-left:8px;background:#111;color:#ffd23b;border-radius:6px;padding:0 7px;font-size:14px}'+
 '#inLoot.busy{animation:none;background:#9be37c}'+
 '@keyframes inPulse{to{box-shadow:0 0 36px rgba(255,210,59,1);transform:translateX(-50%) scale(1.05)}}'+
 '#inHurt{position:fixed;inset:0;pointer-events:none;z-index:2;box-shadow:inset 0 0 120px rgba(200,0,0,.0);transition:box-shadow .15s}'+
 'body.inside #mini,body.inside #tgtMk,body.inside #vignette{display:none!important}body.inside #hint{bottom:calc(var(--ctlH) + 36px)}'+
 '@media (pointer:coarse){#inLoot{bottom:calc(var(--ctlH) + 20px);font-size:18px;padding:16px 22px}#inLoot .k{display:none}}'+
 '@media (pointer:coarse) and (orientation:landscape){#inLoot{bottom:calc(18px + env(safe-area-inset-bottom))}}'+
 '@media (max-width:620px){#inTitle{display:none!important}}';
document.head.appendChild(css);
function el(id,tag){var e=document.createElement(tag||'div');e.id=id;document.body.appendChild(e);return e;}
var fade=el('inFade'),title=el('inTitle'),bub=el('inBub'),foeUI=el('inFoe'),hurtUI=el('inHurt'),lootB=el('inLoot','button');
foeUI.innerHTML='<span></span><div class="bar"><div class="in"></div></div>';
function setLoot(t,busy){lootB.innerHTML='\u{1F4B0} '+t+(busy?'':'<span class="k">F</span>');lootB.classList.toggle('busy',!!busy);}
function lootPress(e){if(e){e.preventDefault();e.stopPropagation();}if(IN)grab();}
lootB.addEventListener('touchstart',lootPress,{passive:false});lootB.addEventListener('mousedown',lootPress);
addEventListener('keydown',function(e){if(IN&&e.code==='KeyF'&&!G.paused)grab();});
var cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,80);
addEventListener('resize',function(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();});

// ---------- entrare e uscire ----------
G.enterLocale=function(p){
 if(IN)return;var type=p.type,mk=BUILD[type];if(!mk)return;
 fade.style.opacity=1;
 setTimeout(function(){
  var rm=mk(p);rm.finish();var d=rm.def,c=d.counter;
  // il carattere del cassiere resta lo stesso finché il locale non è stato rapinato
  if(type==='armeria')p.cassiere='shop';
  if(!p.cassiere){var o=ODDS[type]||ODDS.market,r=Math.random();p.cassiere=r<o[0]?'remissivo':r<o[0]+o[1]?'scappa':'reattivo';}
  var lk=LOOK[type]||LOOK.market,look={skin:rnd(SKIN),shirt:lk.shirt,pants:lk.pants,hair:rnd(HAIR)};if(lk.coat)look.coat=lk.coat;if(lk.hat){look.hat=lk.hat;look.hatCol=lk.hatCol;}
  var pm=G.makePerson(look),wrap=new THREE.Group();wrap.add(pm.g);rm.sc.add(wrap);
  var foe={p:pm,g:wrap,x:d.reg.x,z:c.z0-.85,a:0,tipo:p.cassiere,st:'idle',hp:(FOE[type]||FOE.market).hp,max:(FOE[type]||FOE.market).hp,
   dmg:(FOE[type]||FOE.market).dmg,who:(FOE[type]||FOE.market).who,t:0,atk:0,wind:0,stun:0,pT:0,fall:0,said:0};
  if(p.cassiere==='reattivo'&&type!=='armeria'){
   var w=new THREE.Mesh(new THREE.BoxGeometry(.08,type==='banca'?.6:.9,.08),lam({color:type==='banca'?0x111111:0x8b5a2b}));w.position.set(0,-.45,.1);w.rotation.x=-.5;w.visible=false;pm.armR.add(w);foe.club=w;}
  // il protagonista entra nella stanza
  G.scene.remove(pl.model.g);rm.sc.add(pl.model.g);
  IN={p:p,type:type,rm:rm,foe:foe,x:0,z:d.D/2-1.1,a:Math.PI,vx:0,vz:0,loot:0,grabT:0,taken:false,fought:false,alarm:false,deadT:0,camX:0,camZ:d.D/2,
   hpIn:pl.hp,cool:0};
  if(type==='armeria'){foe.st='shop';shopSetup(IN);}
  G.inside=IN;document.body.classList.add('inside');
  title.textContent=p.name;title.style.display='block';
  if(pl.vx!==undefined){pl.vx=pl.vz=0;}
  hint('Avvicinati alla cassa');
  G.msg(p.name+': avvicinati al bancone',2.5);
  fade.style.opacity=0;},250);};
function leave(){
 if(!IN)return;var S=IN,p=S.p,r=ROB[S.type]||ROB.market;
 fade.style.opacity=1;IN=null;
 setTimeout(function(){
  S.rm.sc.remove(pl.model.g);G.scene.add(pl.model.g);pl.model.g.rotation.x=0;pl.model.g.position.y=0;pl.model.g.visible=true;
  pl.model.g.position.set(pl.x,0,pl.z);
  S.rm.sc.traverse(function(o){if(o.geometry)o.geometry.dispose();});
  if(shopP)shopP.style.display='none';
  G.inside=null;document.body.classList.remove('inside');title.style.display='none';bub.style.display='none';foeUI.style.display='none';lootB.style.display='none';hurtUI.style.boxShadow='';$('hint').style.display='none';
  fade.style.opacity=0;
  if(S.dead){G.die('fight');return;}
  if(S.taken){p.cool=G.t+300;p.cassiere=null;pl.crimeCool=0;
   G.crime(r.w+(S.alarm?1:0),'Colpo riuscito! +$'+S.loot+'. Scappa!'+(S.alarm?' Hanno dato l\'allarme.':''));
   G.scarePeds(p.x,p.z,50);if(G.onRob)G.onRob(p,S.loot);}
  else if(S.fought||S.alarm){pl.crimeCool=0;G.crime(S.alarm?2:1,S.alarm?'Il cassiere ha chiamato la polizia!':'Aggressione nel locale! La polizia è stata avvisata');G.scarePeds(p.x,p.z,30);}
  else if(!S.shop)G.msg('Sei uscito senza prendere niente',2);},250);}
G.leaveLocale=leave;
G.enterArmory=function(p){G.enterLocale(p);};
function hint(t){var h=$('hint');if(!t){h.style.display='none';return;}h.style.display='block';if(h.textContent!==t)h.textContent=t;}

// ---------- prendere la refurtiva ----------
function canLoot(){var S=IN;if(!S||S.taken||S.dead)return false;var f=S.foe;
 if(!(f.st==='surrender'||f.st==='gone'||f.st==='flee'||f.st==='down'))return false;
 return Math.hypot(S.x-S.rm.regPos.x,S.z-S.rm.regPos.z)<1.9;}
function grab(){var S=IN;if(!S||S.grabT>0||!canLoot())return;S.grabT=1.3;setLoot('Prendo i soldi...',true);}

// ---------- combattimento ----------
function foeHit(dmg){var S=IN,f=S.foe;if(f.st==='down'||f.st==='gone'||f.st==='shop')return;
 // il reattivo para qualche colpo dato a mani nude o con la mazza
 if(f.st==='fight'&&f.wind<=0&&f.stun<=0&&pl.weapon!=='pistola'&&pl.weapon!=='fucile'&&pl.weapon!=='silenziata'&&pl.weapon!=='cecchino'&&Math.random()<(pl.weapon==='pugni'?.35:.2)){say('Parato!',true,.8);G.sfx&&G.sfx('hit');return;}
 f.hp-=dmg;S.fought=true;if(f.wind<=0||Math.random()<.4){f.stun=.3;f.wind=0;f.atk=Math.min(f.atk,.35);}G.sfx&&G.sfx('hit');
 if(f.st!=='fight'&&f.hp>0){ // chi viene colpito senza motivo reagisce comunque o scappa
  if(f.tipo==='reattivo'||f.st==='idle'){f.tipo='reattivo';startFight();}}
 if(f.hp<=0){f.hp=0;f.st='down';f.fall=0;say('',0);foeUI.style.display='none';G.msg(f.who+' è a terra. Prendi la refurtiva!',2.5);}}
function startFight(){var S=IN,f=S.foe;if(f.st==='fight')return;f.st='fight';f.atk=.6;if(f.club)f.club.visible=true;
 foeUI.style.display='block';foeUI.firstChild.textContent=f.who;say(rnd(LINES.reattivo),true,2.2);}
function inAttack(){
 var S=IN;if(!S||S.dead||pl.atkT>0||pl.punchT>0||S.grabT>0)return;var f=S.foe,w=pl.weapon,gun=w==='pistola'||w==='fucile'||w==='silenziata'||w==='cecchino';
 if(gun&&!(pl.ammo[w]>0)){G.msg('Senza munizioni!',1.5);return;}
 var dx=f.x-S.x,dz=f.z-S.z,d=Math.hypot(dx,dz),ang=Math.atan2(dx,dz),off=Math.abs(G.wrap(ang-S.a));
 // si gira da solo verso il cassiere se è davanti
 if(off<1.2&&f.st!=='gone'&&f.st!=='down')S.a=ang;off=Math.abs(G.wrap(ang-S.a));
 if(gun){pl.ammo[w]--;pl.atkT=w==='fucile'?.9:.32;G.sfx&&G.sfx(w==='fucile'?'boom':'shot');S.fought=true;flash();
  if(f.st!=='gone'&&f.st!=='down'&&off<.5&&d<14)foeHit(PDMG[w]);else if(f.st==='idle'){f.tipo=f.tipo==='reattivo'?'reattivo':'remissivo';reveal();}}
 else{pl.punchT=.3;pl.atkT=w==='mazza'?.5:.42;
  if(f.st!=='gone'&&f.st!=='down'&&d<(w==='mazza'?2.2:1.8)&&off<.9&&!behindCounter(f,S))foeHit(PDMG[w]||20);}}
function behindCounter(f,S){var c=S.rm.def.counter;return f.z<c.z0+.05&&S.z>c.z1-.05&&f.x>c.x0-.2&&f.x<c.x1+.2;}
var fl=null;function flash(){var S=IN;if(!fl){fl=new THREE.PointLight(0xffd27a,3,6);}if(fl.parent!==S.rm.sc)S.rm.sc.add(fl);fl.position.set(S.x+Math.sin(S.a)*.8,1.4,S.z+Math.cos(S.a)*.8);fl.intensity=3;}
var bubT=0;
function say(t,red,s){if(!t){bub.style.display='none';bubT=0;return;}bub.textContent=t;bub.classList.toggle('r',!!red);bub.style.display='block';bubT=s||2.5;}
function reveal(){var S=IN,f=S.foe;if(f.st!=='idle')return;
 if(f.tipo==='remissivo'){f.st='surrender';say(rnd(LINES.remissivo),false,3);
  if(Math.random()<0.4){S.alarm=true;G.msg(f.who+' si arrende, ma ha premuto il pulsante antirapina! Fai in fretta',3.5);}
  else G.msg(f.who+' si arrende: prendi la refurtiva dalla cassa',3);}
 else if(f.tipo==='scappa'){f.st='flee';f.t=0;S.alarm=true;say(rnd(LINES.scappa),false,2.2);G.msg(f.who+' scappa dal retro! Svelto, prendi la cassa',3);}
 else startFight();}

// ---------- aggiornamento ----------
var mv=new THREE.Vector3();
G.updateInterior=function(dt){
 var S=IN;if(!S)return;var rm=S.rm,d=rm.def,f=S.foe,I=G.in;
 if(pl.punchT>0)pl.punchT-=dt;if(pl.atkT>0)pl.atkT-=dt;if(pl.hurtT>0)pl.hurtT-=dt;
 if(fl&&fl.intensity>0)fl.intensity=Math.max(0,fl.intensity-dt*25);
 if(rm.spin)rm.spin.rotation.y+=dt*.3;
 // protagonista: la camera guarda verso il fondo del locale, quindi avanti = verso il bancone
 var m=pl.model,spd=0;
 if(S.dead){S.deadT-=dt;m.g.rotation.x=Math.max(-1.5,m.g.rotation.x-dt*4);m.g.position.y=.12;if(S.deadT<=0)leave();updateCam(dt);return;}
 var mag=Math.min(1,Math.hypot(I.fwd,I.right)),tvx=0,tvz=0;
 if(mag>.05&&S.grabT<=0){var sp=(I.run?5.2:3.4)*Math.min(1,mag*1.15),l=Math.hypot(I.fwd,I.right)||1;tvx=I.right/l*sp;tvz=-I.fwd/l*sp;}
 S.vx+=(tvx-S.vx)*Math.min(1,dt*10);S.vz+=(tvz-S.vz)*Math.min(1,dt*10);
 var nx=S.x+S.vx*dt,nz=S.z+S.vz*dt;if(!rm.hit(nx,S.z,.35)&&!near(nx,S.z))S.x=nx;if(!rm.hit(S.x,nz,.35)&&!near(S.x,nz))S.z=nz;
 spd=Math.hypot(S.vx,S.vz);if(spd>.4)S.a+=G.wrap(Math.atan2(S.vx,S.vz)-S.a)*Math.min(1,dt*12);
 m.g.position.set(S.x,0,S.z);m.g.rotation.y=S.a;G.animPerson(m,spd,dt,pl.punchT);
 if((pl.weapon==='pistola'||pl.weapon==='fucile'||pl.weapon==='silenziata'||pl.weapon==='cecchino')&&pl.punchT<=0)m.armR.rotation.x=-1.45;
 if(S.grabT>0){S.grabT-=dt;m.armL.rotation.x=-1.2+Math.sin(G.t*18)*.3;m.armR.rotation.x=-1.2-Math.sin(G.t*18)*.3;S.a+=G.wrap(Math.PI-S.a)*Math.min(1,dt*10);
  if(S.grabT<=0){var r=ROB[S.type]||ROB.market,amt=Math.round(G.rrand(r.min,r.max)/10)*10;S.loot=amt;S.taken=true;pl.money+=amt;
   rm.drawer.children.forEach(function(c,i){if(i>0)c.visible=false;});G.sfx&&G.sfx('hit');
   G.msg('Hai preso $'+amt+'! Ora esci (E) e scappa',3.5);}}
 // cassiere
 var dx=S.x-f.x,dz=S.z-f.z,dist=Math.hypot(dx,dz),fs=0,c=d.counter;
 if(f.stun>0)f.stun-=dt;f.t+=dt;
 if(f.st==='idle'){f.a=Math.atan2(dx,dz);if(S.z<c.z1+3.2||dist<4)reveal();}
 else if(f.st==='surrender'){f.a+=G.wrap(Math.atan2(dx,dz)-f.a)*Math.min(1,dt*6);
  rm.drawer.position.z=Math.min(.32,rm.drawer.position.z+dt*.8);}
 else if(f.st==='flee'){ // corre verso la porta sul retro e sparisce
  var tx=d.backDoor,tz=-d.D/2+.45,ex=tx-f.x,ez=tz-f.z,ed=Math.hypot(ex,ez);rm.drawer.position.z=Math.min(.32,rm.drawer.position.z+dt*.5);
  if(ed<.35||f.t>6){f.st='gone';f.g.visible=false;}else{var v=4.2;f.x+=ex/ed*v*dt;f.z+=ez/ed*v*dt;f.a=Math.atan2(ex,ez);fs=v;}}
 else if(f.st==='fight'){
  // gira attorno al bancone se il giocatore è dall'altra parte
  var L=d.gapLeft,gx=L?c.x0-.65:c.x1+.65,tgx=S.x,tgz=S.z;
  if(f.z<c.z0&&S.z>c.z0){if(L?f.x>gx+.2:f.x<gx-.2){tgx=gx;tgz=Math.min(f.z,c.z0-.5);}else{tgx=gx;tgz=c.z1+.9;}}
  var hx=tgx-f.x,hz=tgz-f.z,hd=Math.hypot(hx,hz);f.a+=G.wrap(Math.atan2(dx,dz)-f.a)*Math.min(1,dt*7);
  if(f.stun>0){f.x-=dx/(dist||1)*dt*1.2;f.z-=dz/(dist||1)*dt*1.2;}
  else if(f.wind>0){f.wind-=dt;if(f.wind<=0){f.pT=.3;f.atk=.6+Math.random()*.6;
    if(dist<1.9&&Math.abs(G.wrap(Math.atan2(dx,dz)-f.a))<1){var dm=f.dmg*(f.club?1.25:1);G.hurt(dm);S.fought=true;hurtUI.style.boxShadow='inset 0 0 140px rgba(220,0,0,.75)';setTimeout(function(){hurtUI.style.boxShadow='';},180);G.sfx&&G.sfx('hit');
     if(pl.hp<=0){pl.hp=0;S.dead=true;S.deadT=1.4;say('E non tornare!',true,2);G.msg('Sei finito a terra!',2);}}}}
  else if(dist>1.35&&hd>.05){var v2=2.9,ox=f.x+hx/hd*v2*dt,oz=f.z+hz/hd*v2*dt;if(!rm.hit(ox,f.z,.3))f.x=ox;if(!rm.hit(f.x,oz,.3))f.z=oz;fs=v2;}
  if(f.wind<=0&&f.stun<=0){f.atk-=dt;if(f.atk<=0&&dist<1.7){f.wind=.5;say('',0);}}
  foeUI.lastChild.firstChild.style.width=Math.max(0,f.hp/f.max*100)+'%';}
 else if(f.st==='shop'){f.a+=G.wrap(Math.atan2(dx,dz)-f.a)*Math.min(1,dt*4);}
 else if(f.st==='down'){f.fall=Math.min(1,f.fall+dt*3);f.p.g.rotation.x=-1.45*f.fall;f.p.g.position.y=.12*f.fall;}
 // pose del cassiere
 f.g.position.set(f.x,0,f.z);f.g.rotation.y=f.a;if(f.pT>0)f.pT-=dt;
 if(f.st!=='down')G.animPerson(f.p,fs,dt,f.pT);
 var A=f.p;
 if(f.st==='surrender'||f.st==='flee'){var wv=Math.sin(G.t*12)*.2;A.armL.rotation.x=-2.75+wv;A.armR.rotation.x=-2.75-wv;A.armL.rotation.z=-.3;A.armR.rotation.z=.3;}
 else if(f.st==='fight'){A.armL.rotation.z=0;A.armR.rotation.z=0;if(f.wind>0){A.armR.rotation.x=-2.6;A.armL.rotation.x=-1;}else if(f.pT<=0){A.armL.rotation.x=-1.1;A.armR.rotation.x=-1.3;}}
 // fumetto sopra la testa
 if(bubT>0){bubT-=dt;if(bubT<=0)bub.style.display='none';else{mv.set(f.x,2.15,f.z).project(cam);if(mv.z<1){bub.style.left=((mv.x+1)/2*innerWidth)+'px';bub.style.top=((1-mv.y)/2*innerHeight)+'px';}}}
 if(f.st==='fight'&&f.wind>0){bub.textContent='!';bub.className='r';bub.style.display='block';bubT=Math.max(bubT,.1);}
 // pulsanti e suggerimenti
 var can=canLoot(),open=!S.taken&&!S.dead&&(f.st==='surrender'||f.st==='flee'||f.st==='gone'||f.st==='down');
 rm.ring.visible=open;if(open){rm.ring.rotation.z+=dt*2;rm.ring.scale.setScalar(1+Math.sin(G.t*6)*.08);}
 if(S.grabT>0){lootB.style.display='block';}
 else if(can){lootB.style.display='block';setLoot('Prendi la refurtiva');}
 else lootB.style.display='none';
 if(S.shop)shopUpdate(dt);
 else if(S.taken)hint('Refurtiva presa: esci dal locale (E) e scappa!');
 else if(f.st==='fight')hint('Lotta! Colpisci ('+(G.coarse?'pulsante rosso':'Spazio')+'), spostati per schivare quando compare il "!"');
 else if(f.st==='idle')hint('Avvicinati alla cassa');
 else if(!can)hint('Vai alla cassa sul bancone per prendere la refurtiva');
 else hint('');
 updateCam(dt);};
function near(x,z){var f=IN.foe;if(f.st==='gone'||f.st==='down')return false;return Math.hypot(x-f.x,z-f.z)<.75;}
function updateCam(dt){var S=IN,d=S.rm.def;
 if(S.shop&&S.near){var r=S.rack[shopSel],k2=Math.min(1,dt*3.5),cx,cy,cz,lx,ly;
  // con un'arma scelta la camera va da vicino sulla parete (il protagonista sparisce per non coprirla)
  var por=innerWidth<innerHeight;if(r){cx=r.x+.2;cy=r.y+.3;cz=r.z+(por?3.4:1.9);lx=r.x+(por?0:.45);ly=r.y+(por?.55:.1);}else{cx=S.x+1.3;cy=2.3;cz=Math.min(d.D/2-.3,d.counter.z1+3.2);lx=-.6;ly=1.6;}
  pl.model.g.visible=!r;S.camX+=(cx-S.camX)*k2;S.camZ+=(cz-S.camZ)*k2;S.camY=(S.camY||2.3)+(cy-(S.camY||2.3))*k2;
  if(S.lookX===undefined){S.lookX=lx;S.lookY=ly;}S.lookX+=(lx-S.lookX)*k2;S.lookY+=(ly-S.lookY)*k2;
  cam.position.set(S.camX,S.camY,S.camZ);cam.lookAt(S.lookX,S.lookY,-d.D/2);return;}
 pl.model.g.visible=true;
 var tx=S.x*.55,tz=Math.min(d.D/2-.3,S.z+4.2),k=Math.min(1,dt*4);S.camX+=(tx-S.camX)*k;S.camZ+=(tz-S.camZ)*k;
 cam.position.set(S.camX,Math.min(d.H-.35,2.9),S.camZ);cam.lookAt(S.x*.8+S.foe.x*.2,1.1,Math.min(S.z,S.foe.z+1)-1.5);}
G.renderInterior=function(r){if(IN)r.render(IN.rm.sc,cam);};

// ---------- collegamenti con il resto del gioco ----------
var baseAttack=G.attack;G.attack=function(){if(G.inside){if(!G.modal&&!G.paused)inAttack();return;}return baseAttack.apply(this,arguments);};
var baseUseE=G.useE;G.useE=function(){if(G.inside){if(IN&&!IN.dead&&IN.grabT<=0)leave();return;}return baseUseE.apply(this,arguments);};
var baseLbl=G.eLabel;G.eLabel=function(){if(G.inside)return 'Esci';return baseLbl.apply(this,arguments);};
var baseExit=G.exitToMenu;G.exitToMenu=function(){if(IN){var S=IN;IN=null;S.rm.sc.remove(pl.model.g);G.scene.add(pl.model.g);pl.model.g.rotation.x=0;pl.model.g.visible=true;G.inside=null;document.body.classList.remove('inside');
 title.style.display='none';bub.style.display='none';foeUI.style.display='none';lootB.style.display='none';fade.style.opacity=0;if(shopP)shopP.style.display='none';}return baseExit.apply(this,arguments);};
})();
