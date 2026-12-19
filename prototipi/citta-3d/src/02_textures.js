// Texture disegnate al volo: città gotica di notte (finestre ad arco, vetrine, asfalto bagnato, luci)
G.makeTextures=function(){
 var R=G.mulberry(77031);
 function cv(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
 function tex(c,rep){var t=new THREE.CanvasTexture(c);if(rep!==false)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
 G.tex={};
 // pietra con conci (bianca: il colore del muro la tinge)
 function stone(x,w,h,blk){
  x.fillStyle='#fff';x.fillRect(0,0,w,h);
  for(var n=0;n<w*h/40;n++){x.fillStyle='rgba(0,0,0,'+(R()*.07)+')';x.fillRect(R()*w,R()*h,2,2);}
  x.fillStyle='rgba(0,0,0,.13)';
  for(var y=0;y<h;y+=blk){x.fillRect(0,y,w,1);var off=(y/blk)%2?blk:0;for(var xx=off;xx<w;xx+=blk*2)x.fillRect(xx,y,1,blk);}
  for(n=0;n<6;n++){var g=x.createLinearGradient(0,0,0,h);var sx=R()*w;g.addColorStop(0,'rgba(0,0,0,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(sx,0,2+R()*5,h*(.3+R()*.6));}}
 // finestra gotica ad arco acuto
 function archPath(x,l,t,w,h){var m=l+w/2,s=t+w*0.62;x.beginPath();x.moveTo(l,t+h);x.lineTo(l,s);x.quadraticCurveTo(l,t+w*0.12,m,t);x.quadraticCurveTo(l+w,t+w*0.12,l+w,s);x.lineTo(l+w,t+h);x.closePath();}
 function litGrad(x,t,h,kind){var g=x.createLinearGradient(0,t,0,t+h);
  if(kind===1){g.addColorStop(0,'#ffe3a0');g.addColorStop(1,'#e8973f');}
  else if(kind===2){g.addColorStop(0,'#ff6b55');g.addColorStop(1,'#9e1d1d');}
  else{g.addColorStop(0,'#cfe3ff');g.addColorStop(1,'#7b95c4');}return g;}
 // facciate: 256x256 = 4x4 finestre; l'emissiva ha solo le finestre accese
 function facade(arch,litP){
  var c=cv(256,256),x=c.getContext('2d'),e=cv(256,256),y=e.getContext('2d');
  stone(x,256,256,arch?16:32);y.fillStyle='#000';y.fillRect(0,0,256,256);
  for(var cy=0;cy<4;cy++)for(var cx=0;cx<4;cx++){
   var ox=cx*64,oy=cy*64,l=arch?19:14,t=arch?9:10,w=arch?26:36,h=arch?46:44,r=R();
   var lit=r<litP,kind=R()<.78?1:(R()<.6?2:3);
   // cornice in pietra e davanzale
   x.fillStyle='rgba(0,0,0,.35)';if(arch){archPath(x,l-3,t-3,w+6,h+3);x.fill();}else x.fillRect(l-3,t-3,w+6,h+3);
   x.fillStyle='rgba(0,0,0,.45)';x.fillRect(l-5,t+h,w+10,4);
   // vetro
   var g;if(lit)g=litGrad(x,t,h,kind);else{g=x.createLinearGradient(0,t,0,t+h);g.addColorStop(0,'#46536e');g.addColorStop(.5,'#232b3c');g.addColorStop(1,'#151a24');}
   x.fillStyle=g;if(arch){archPath(x,l,t,w,h);x.fill();}else x.fillRect(l,t,w,h);
   if(lit){y.fillStyle=litGrad(y,t,h,kind);if(arch){archPath(y,l,t,w,h);y.fill();}else y.fillRect(l,t,w,h);}
   // sagome dietro le tende, tapparelle
   if(lit&&R()<.25){var sx=l+4+R()*(w-14);[x,y].forEach(function(k){k.fillStyle='rgba(10,6,4,.85)';k.fillRect(sx,t+h-22,10,22);k.beginPath();k.arc(sx+5,t+h-26,5,0,6.283);k.fill();});}
   if(lit&&R()<.3){var bl=8+R()*(h*.5);[x,y].forEach(function(k){k.fillStyle='rgba(0,0,0,.55)';for(var q=0;q<bl;q+=4)k.fillRect(l,t+q+2,w,2);});}
   if(!lit&&R()<.5){x.fillStyle='rgba(150,170,210,.18)';x.beginPath();x.moveTo(l+3,t+h);x.lineTo(l+w*.5,t+8);x.lineTo(l+w*.5+5,t+8);x.lineTo(l+8,t+h);x.fill();}
   // montanti
   [x,y].forEach(function(k){k.fillStyle=k===x?'#1b1b1f':'#000';k.fillRect(l+w/2-1,t+4,2,h-4);k.fillRect(l,t+h*.55,w,2);});
   if(arch){x.fillStyle='#1b1b1f';x.beginPath();x.arc(l+w/2,t+w*.45,4,0,6.283);x.fill();}
  }
  return[tex(c),tex(e)];}
 var a=facade(true,.5);G.tex.win=a[0];G.tex.winE=a[1];
 var b=facade(false,.55);G.tex.tow=b[0];G.tex.towE=b[1];
 // vetrine al piano terra
 (function(){var c=cv(256,128),x=c.getContext('2d'),e=cv(256,128),y=e.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,256,128);y.fillStyle='#000';y.fillRect(0,0,256,128);
  x.fillStyle='#3a3a40';x.fillRect(0,0,256,14);
  for(var i=0;i<16;i++){x.fillStyle=i%2?'rgba(0,0,0,.55)':'rgba(255,255,255,.0)';x.fillRect(i*12,14,12,12);}
  x.fillStyle='rgba(0,0,0,.6)';x.fillRect(0,26,256,3);
  x.fillStyle='#2a2a30';x.fillRect(6,34,166,88);
  var lit=x.createLinearGradient(0,38,0,118);lit.addColorStop(0,'#ffe0a6');lit.addColorStop(1,'#c9772f');
  x.fillStyle=lit;x.fillRect(10,38,158,80);
  var le=y.createLinearGradient(0,38,0,118);le.addColorStop(0,'#c9a36a');le.addColorStop(1,'#7a4519');y.fillStyle=le;y.fillRect(10,38,158,80);
  [x,y].forEach(function(k){k.fillStyle='rgba(20,14,10,.75)';for(var q=0;q<5;q++){var h=14+((q*37)%24);k.fillRect(18+q*30,118-h,18,h);}
   k.fillStyle=k===x?'#2a2a30':'#000';for(var j=1;j<4;j++)k.fillRect(10+j*40,38,3,80);k.fillRect(10,72,158,2);});
  x.fillStyle='#24180f';x.fillRect(184,40,56,88);x.fillStyle='#3d2a1a';x.fillRect(188,44,48,84);
  x.fillStyle='#e7b46a';x.fillRect(196,52,32,30);y.fillStyle='#a77a3a';y.fillRect(196,52,32,30);
  x.fillStyle='#d4b45a';x.fillRect(228,92,4,4);
  G.tex.shop=tex(c);G.tex.shopE=tex(e);})();
 // asfalto bagnato con pozzanghere
 (function(){var c=cv(256,256),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,256);
  for(var n=0;n<5000;n++){var v=R();x.fillStyle=v<.5?'rgba(0,0,0,'+(R()*.18)+')':'rgba(255,255,255,'+(R()*.12)+')';x.fillRect(R()*256,R()*256,1+R()*2,1+R()*2);}
  for(n=0;n<7;n++){var px=R()*256,py=R()*256,rx=10+R()*26,ry=6+R()*14;var g=x.createRadialGradient(px,py,1,px,py,rx);
   g.addColorStop(0,'rgba(150,175,220,.55)');g.addColorStop(.7,'rgba(110,130,170,.35)');g.addColorStop(1,'rgba(255,255,255,0)');
   x.save();x.translate(px,py);x.scale(1,ry/rx);x.translate(-px,-py);x.fillStyle=g;x.beginPath();x.arc(px,py,rx,0,6.283);x.fill();x.restore();}
  x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1;for(n=0;n<9;n++){x.beginPath();var sx=R()*256,sy=R()*256;x.moveTo(sx,sy);for(var k=0;k<5;k++){sx+=R()*24-12;sy+=R()*24-12;x.lineTo(sx,sy);}x.stroke();}
  G.tex.asphalt=tex(c);})();
 // marciapiede a lastre / ciottoli
 (function(){var c=cv(128,128),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,128,128);
  for(var j=0;j<8;j++)for(var i=0;i<8;i++){var o=(j%2)*8;x.fillStyle='rgba(0,0,0,'+(.05+R()*.12)+')';x.fillRect(i*16+o+1,j*16+1,14,14);}
  x.fillStyle='rgba(0,0,0,.35)';for(j=0;j<=8;j++)x.fillRect(0,j*16,128,1);
  G.tex.pave=tex(c);})();
 // alone di luce (pozze dei lampioni)
 (function(){var c=cv(128,128),x=c.getContext('2d'),g=x.createRadialGradient(64,64,2,64,64,64);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(0,0,128,128);G.tex.glow=tex(c,false);})();
 // fascio dei fari (cono che sfuma)
 (function(){var c=cv(64,128),x=c.getContext('2d');
  for(var yy=0;yy<128;yy++){var f=yy/128,w=10+f*54,a=(1-f)*.9;var g=x.createLinearGradient(32-w/2,0,32+w/2,0);
   g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,'+a+')');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(32-w/2,yy,w,1);}
  G.tex.beam=tex(c,false);})();
};
