G.makeTextures=function(){
 function mk(w,h,fn){var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');fn(x);var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
 G.tex={};
 G.tex.win=mk(128,128,function(x){
  x.fillStyle='#fff';x.fillRect(0,0,128,128);
  for(var n=0;n<260;n++){x.fillStyle='rgba(0,0,0,'+(Math.random()*.05)+')';x.fillRect(Math.random()*128,Math.random()*128,2,2);}
  for(var cy=0;cy<2;cy++)for(var cx=0;cx<2;cx++){var ox=cx*64,oy=cy*64,lit=Math.random()<.22;
   x.fillStyle='#8c9298';x.fillRect(ox+9,oy+9,46,46);
   var g=x.createLinearGradient(0,oy+12,0,oy+52);
   if(lit){g.addColorStop(0,'#f3d98a');g.addColorStop(1,'#d9a85a');}else{g.addColorStop(0,'#35506b');g.addColorStop(1,'#7ea0bb');}
   x.fillStyle=g;x.fillRect(ox+12,oy+12,40,40);
   x.fillStyle='#8c9298';x.fillRect(ox+31,oy+12,3,40);x.fillRect(ox+12,oy+30,40,2);
   x.fillStyle='rgba(0,0,0,.18)';x.fillRect(ox+8,oy+56,48,3);}
 });
 G.tex.shop=mk(128,64,function(x){
  x.fillStyle='#fff';x.fillRect(0,0,128,64);
  x.fillStyle='#8c9298';x.fillRect(4,8,86,48);
  var g=x.createLinearGradient(0,8,0,56);g.addColorStop(0,'#41697f');g.addColorStop(1,'#a9d0dc');
  x.fillStyle=g;x.fillRect(7,11,80,42);
  x.fillStyle='#8c9298';for(var i=1;i<4;i++)x.fillRect(7+i*20,11,2,42);
  x.fillStyle='#5a4636';x.fillRect(96,18,28,46);x.fillStyle='#9fcad6';x.fillRect(100,22,20,18);x.fillStyle='#d4b45a';x.fillRect(118,44,3,3);
 });
};
