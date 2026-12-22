G.buildCity=function(scene){
 var P=G.P,R=G.R,N=G.N,HALF=G.HALF,SW=G.SW;
 // D: dadi solo per i dettagli decorativi, così la pianta della città (G.rng) resta identica
 var D=G.mulberry(4242),dr=function(a,b){return a+D()*(b-a);},dp=function(a){return a[Math.floor(D()*a.length)];};
 var C=128,flat=new G.Batch(C),bld=new G.Batch(C),twr=new G.Batch(C),shopB=new G.Batch(C),glow=new G.Batch(C),mark=new G.Batch(C),pave=new G.Batch(C),pool=new G.Batch(C);
 var lampB={},lk=['x0','x1','x2','z0','z1','z2'];lk.forEach(function(k){lampB[k]=new G.Batch(C);});
 G.mapRects=[];
 // tavolozza notturna: pietra scura, mattoni bruciati, ferro
 var wallPal=[0x8a8279,0x6f6a66,0x9a8f84,0x5d5753,0x7d6b5e,0x6b6f78,0x8b7d70,0x56504c,0x7a746e,0x6e5a50];
 var glassPal=[0x55606e,0x4a5462,0x606a78];
 var shopPal=[0x8a2b2b,0x3d4a5c,0x5a4a3a,0x3a5242,0x2e2e34,0x6b3a2e,0x4a3b52];
 var neon=[0xff2a3c,0xff2a3c,0xf2f2f2,0x3bd1ff,0xff2a3c,0xffd23b,0xe04bff];
 var treePal=[[0x1f3a2b,0x2b4c36],[0x223428,0x2f4a39],[0x1b3326,0x29432f]];
 var SWC=0x6e6b66,IRON=0x1c1d21,STONE=0x4a4744,DARK=0x2b2a2c;
 var poolWarm=0xffb35c,poolCool=0x9fb8ff;
 // terreno e asfalto
 flat.box(0,-0.6,0,1800,0.58,1800,0x1a1c1a);
 flat.box(0,-0.1,0,G.SPAN+R,0.1,G.SPAN+R,0x2a2c31);
 var OL=G.SPAN+R+2*SW,OC=HALF+R/2+SW/2;
 flat.box(0,0,OC,OL,0.12,SW,SWC);flat.box(0,0,-OC,OL,0.12,SW,SWC);flat.box(OC,0,0,SW,0.12,G.SPAN+R,SWC);flat.box(-OC,0,0,SW,0.12,G.SPAN+R,SWC);
 function paveRect(cx,cz,w,d,y){pave.quad([cx-w/2,y,cz+d/2],[cx+w/2,y,cz+d/2],[cx+w/2,y,cz-d/2],[cx-w/2,y,cz-d/2],0,1,0,G.col(SWC),0,0,w/2.5,d/2.5);}
 paveRect(0,OC,OL,SW,0.125);paveRect(0,-OC,OL,SW,0.125);paveRect(OC,0,SW,G.SPAN+R,0.125);paveRect(-OC,0,SW,G.SPAN+R,0.125);
 // mura di cinta con contrafforti e merli
 var WL=G.LIM+1.2,WC=0x3a3836;
 flat.box(0,0,WL,OL+4,8,1.6,WC);flat.box(0,0,-WL,OL+4,8,1.6,WC);var GT=G.GATE,gl=(OL+4)/2-GT,gc=GT+gl/2; // il lato est ha un cancello al centro (la strada per la campagna)
 flat.box(WL,0,gc,1.6,8,gl,WC);flat.box(WL,0,-gc,1.6,8,gl,WC);flat.box(-WL,0,0,1.6,8,OL+4,WC);
 for(var wq=-OL/2;wq<=OL/2;wq+=12){[[wq,WL-0.9],[wq,-WL+0.9],[WL-0.9,wq],[-WL+0.9,wq]].forEach(function(p,ix){if(ix===2&&Math.abs(p[1])<G.GATE+1)return;flat.box(p[0],0,p[1],1.4,8.6,1.4,0x302e2d);flat.spire(p[0],8.6,p[1],1.4,1.6,0x302e2d);});}
 for(wq=-OL/2+3;wq<OL/2;wq+=3){flat.box(wq,8,WL,1.4,0.9,1.6,WC);flat.box(wq,8,-WL,1.4,0.9,1.6,WC);if(Math.abs(wq)>G.GATE+1)flat.box(WL,8,wq,1.6,0.9,1.4,WC);flat.box(-WL,8,wq,1.6,0.9,1.4,WC);}
 function treeOf(B,x,z,s){s=s||1;var p=dp(treePal);B.box(x,0.12,z,0.32*s,2.2*s,0.32*s,0x2e2118);
  B.box(x,0.12+1.9*s,z,2.6*s,1.5*s,2.6*s,p[0]);B.box(x,0.12+3.2*s,z,2.0*s,1.2*s,2.0*s,p[1]);B.box(x,0.12+4.2*s,z,1.2*s,0.9*s,1.2*s,p[1]);
  B.box(x+0.9*s,0.12+2.5*s,z+0.5*s,1.2*s,1.0*s,1.2*s,p[0]);G.addCircle(x,z,0.4);}
 function tree(x,z,s){G.rng();treeOf(flat,x,z,s);}
 // albero spoglio e contorto (stile gotico)
 function deadTree(x,z,s){G.rng();s=s||1;var c=0x241b16,b=[x,0.12,z],t=[x+0.2*s,3.2*s,z-0.1*s];flat.beam(b,t,0.34*s,c);
  for(var k=0;k<5;k++){var a=k*1.26+D(),l=dr(1.4,2.4)*s,e=[t[0]+Math.cos(a)*l,t[1]+dr(0.6,1.8)*s,t[2]+Math.sin(a)*l];flat.beam(t,e,0.14*s,c);
   flat.beam(e,[e[0]+Math.cos(a+0.8)*0.8*s,e[1]+0.7*s,e[2]+Math.sin(a+0.8)*0.8*s],0.07*s,c);}G.addCircle(x,z,0.4);}
 // lampione in ghisa con lanterna e pozza di luce
 function lamp(x,z,nx,nz){
  flat.box(x,0.12,z,0.5,0.5,0.5,IRON);flat.taper(x,0.62,z,0.42,0.42,0.2,0.2,0.5,IRON);
  flat.box(x,1.1,z,0.16,4.9,0.16,IRON);flat.box(x,2.6,z,0.24,0.14,0.24,IRON);flat.box(x,5.9,z,0.26,0.16,0.26,IRON);
  var hx=x+nx*1.3,hz=z+nz*1.3;
  flat.beam([x,6.0,z],[hx,6.15,hz],0.1,IRON);flat.beam([x,5.3,z],[x+nx*0.7,6.05,z+nz*0.7],0.06,IRON);
  flat.box(hx,6.1,hz,0.08,0.25,0.08,IRON);
  flat.taper(hx,5.55,hz,0.28,0.28,0.44,0.44,0.08,IRON);glow.taper(hx,5.63,hz,0.36,0.36,0.44,0.44,0.38,0xffd58a);
  flat.taper(hx,6.0,hz,0.5,0.5,0.06,0.06,0.32,IRON);
  pool.decal(hx-nx*0.3,0.135,hz-nz*0.3,9,9,poolWarm);
  G.addCircle(x,z,0.3);}
 function bin(x,z){G.rng();flat.box(x,0.12,z,0.55,0.9,0.55,dp([0x22302a,0x26282e]));flat.box(x,1.02,z,0.62,0.06,0.62,IRON);G.addCircle(x,z,0.4);}
 function bench(x,z,ax,y0){var c=0x3a2a20;
  if(ax){flat.box(x,y0+0.4,z,1.8,0.08,0.5,c);flat.box(x,y0+0.62,z-0.22,1.8,0.32,0.06,c);flat.box(x-.75,y0,z,.08,.85,.5,IRON);flat.box(x+.75,y0,z,.08,.85,.5,IRON);}
  else{flat.box(x,y0+0.4,z,0.5,0.08,1.8,c);flat.box(x-0.22,y0+0.62,z,0.06,0.32,1.8,c);flat.box(x,y0,z-.75,.5,.85,.08,IRON);flat.box(x,y0,z+.75,.5,.85,.08,IRON);}
  G.addCircle(x,z,0.8);}
 // cancellata in ferro battuto lungo un lato (con varco al centro)
 function fence(x0,z0,x1,z1,y,gap){var L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/1.8),k;
  for(k=0;k<=n;k++){var t=k/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;if(gap&&Math.abs(t-0.5)*L<2.2)continue;flat.box(x,y,z,0.07,1.3,0.07,IRON);flat.spire(x,y+1.3,z,0.12,0.22,IRON);}
  var h=L/2-2.2;if(!gap){flat.beam([x0,y+1.1,z0],[x1,y+1.1,z1],0.05,IRON);flat.beam([x0,y+0.25,z0],[x1,y+0.25,z1],0.05,IRON);return;}
  var mx=(x0+x1)/2,mz=(z0+z1)/2,ux=(x1-x0)/L,uz=(z1-z0)/L;
  [[x0,z0,mx-ux*2.2,mz-uz*2.2],[mx+ux*2.2,mz+uz*2.2,x1,z1]].forEach(function(s){flat.beam([s[0],y+1.1,s[1]],[s[2],y+1.1,s[3]],0.05,IRON);flat.beam([s[0],y+0.25,s[1]],[s[2],y+0.25,s[3]],0.05,IRON);});}
 // tetti: merli, pinnacoli, tetti a punta, cisterne, doccioni
 // consuma G.rng come il tetto originale, così la pianta resta quella di prima
 function burn(h){var n=G.pick([1,2,3]);for(var k=0;k<n*5;k++)G.rng();return h>30&&G.rng()<.6?G.rr(5,9):0;}
 function roof(x,z,w,d,yt,h,wall){
  var dk=0x2f2c2b,st=D(),ant=burn(h);
  flat.box(x,yt-0.6,z,w+0.9,0.6,d+0.9,0x3a3735);flat.box(x,yt,z,w+0.4,0.3,d+0.4,0x2c2a29);
  if(st<.3){ // merlature
   var k;for(k=-w/2+0.6;k<=w/2-0.6;k+=1.8){flat.box(x+k,yt+0.3,z+d/2,0.9,0.9,0.4,dk);flat.box(x+k,yt+0.3,z-d/2,0.9,0.9,0.4,dk);}
   for(k=-d/2+0.6;k<=d/2-0.6;k+=1.8){flat.box(x+w/2,yt+0.3,z+k,0.4,0.9,0.9,dk);flat.box(x-w/2,yt+0.3,z+k,0.4,0.9,0.9,dk);}}
  else if(st<.62){ // tetto a falde ripide con pinnacoli agli angoli
   var ax=w>d;flat.taper(x,yt+0.3,z,w,d,ax?w*0.85:0.2,ax?0.2:d*0.85,Math.min(w,d)*0.55,0x2a2b31);
   if(D()<.6)flat.spire(x+(ax?w*0.3:0),yt+0.3,z+(ax?0:d*0.3),1.6,Math.min(w,d)*0.55+3,0x2a2b31);}
  else{ // tetto piano con cisterna e comignoli
   var n=dp([1,2,3]);for(k=0;k<n;k++)flat.box(x+dr(-w*.3,w*.3),yt+0.3,z+dr(-d*.3,d*.3),dr(0.8,1.4),dr(1.2,2.4),dr(0.8,1.4),0x3d3a38);
   if(D()<.6){var tx=x+dr(-w*.25,w*.25),tz=z+dr(-d*.25,d*.25);
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(o){flat.box(tx+o[0]*1.1,yt+0.3,tz+o[1]*1.1,0.15,2.4,0.15,IRON);});
    flat.box(tx,yt+2.7,tz,2.8,2.6,2.8,0x4a3a2c);flat.box(tx,yt+3.6,tz,2.9,0.12,2.9,IRON);flat.spire(tx,yt+5.3,tz,3.0,1.3,0x2b2420);}}
  // pinnacoli e doccioni agli angoli
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(o){var px=x+o[0]*(w/2+0.1),pz=z+o[1]*(d/2+0.1);
   flat.box(px,yt,pz,0.9,1.4,0.9,dk);flat.spire(px,yt+1.4,pz,0.9,dr(1.8,3.2),dk);
   if(h>14&&D()<.7)flat.beam([px,yt-1.2,pz],[px+o[0]*1.0,yt-1.0,pz+o[1]*1.0],0.35,0x232224);});
  if(ant&&st>=.3&&st<.62)ant=0;
  if(ant){flat.box(x,yt+0.3,z,.3,ant,.3,0x2a2b2f);glow.box(x,yt+0.3+ant,z,.5,.5,.5,0xff2a2a);}}
 // scala antincendio in ferro su una facciata
 function fireEscape(x,z,w,d,y0,y1,side){
  var fx=side%2?0:1,fz=side%2?1:0,sg=side<2?1:-1,len=Math.min(8,(fx?w:d)*0.5);
  var ox=fz?x+sg*(w/2+0.7):x+dr(-w*.2,w*.2),oz=fx?z+sg*(d/2+0.7):z+dr(-d*.2,d*.2),lvl=0;
  for(var y=y0+3.4;y<y1-1;y+=3.4,lvl++){
   var pw=fx?len:1.3,pd=fx?1.3:len;flat.box(ox,y,oz,pw,0.08,pd,IRON);
   var rx=fz?ox+sg*0.62:ox,rz=fx?oz+sg*0.62:oz;flat.box(rx,y+0.9,rz,fx?len:0.05,0.05,fx?0.05:len,IRON);
   var s=lvl%2?1:-1,a=[ox+fx*s*len*0.42,y,oz+fz*s*len*0.42],b=[ox-fx*s*len*0.1,y+3.4,oz-fz*s*len*0.1];
   if(y+3.4<y1-1)flat.beam(a,b,0.5,IRON,0.06);}}
 // edificio: negozio al piano terra, fasce marcapiano, lesene, cornicione, tetto gotico
 function building(x,z,w,d,h,wall,noShop){
  var y0=0.12,sh=Math.min(4,h),sc=G.pick(shopPal);
  shopB.box(x,y0,z,w+0.3,sh,d+0.3,sc,8,4,G.rng(),0);
  flat.box(x,y0+sh,z,w+0.8,0.35,d+0.8,0x2e2c2b);
  if(h>sh+0.4){bld.box(x,y0+sh+0.35,z,w,h-sh-0.35,d,wall,16,14,G.rng(),0);
   var dk=G.col(wall).map(function(v){return v*0.62;});
   for(var yy=y0+sh+7.35;yy<y0+h-2;yy+=7)flat.box(x,yy,z,w+0.35,0.28,d+0.35,dk);
   [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(o){flat.box(x+o[0]*(w/2-0.2),y0+sh+0.35,z+o[1]*(d/2-0.2),0.9,h-sh-0.95,0.9,dk);});
   if(w>18&&d>18&&h>12&&h<40&&D()<.5)fireEscape(x,z,w,d,y0+sh,y0+h,Math.floor(D()*4));}
  roof(x,z,w,d,y0+h,h,wall);
  // pozza calda davanti alle vetrine
  [[0,d/2+1.4,w*0.8,2.6],[0,-d/2-1.4,w*0.8,2.6],[w/2+1.4,0,2.6,d*0.8],[-w/2-1.4,0,2.6,d*0.8]].forEach(function(q){pool.decal(x+q[0],0.13,z+q[1],q[2],q[3],0x6a4a22);});
  if(G.rng()<.75){var nc=G.pick(neon),side=Math.floor(G.rng()*4),sw=Math.min(w,d)*.5,ny=y0+2.9;
   // insegna al neon con cornice scura e riflesso a terra
   if(side===0){flat.box(x,ny-0.1,z+d/2+0.22,sw+0.3,1.2,0.12,DARK);glow.box(x,ny,z+d/2+0.3,sw,1.0,0.25,nc);pool.decal(x,0.14,z+d/2+2.6,sw*1.6,4.5,nc);}
   else if(side===1){flat.box(x,ny-0.1,z-d/2-0.22,sw+0.3,1.2,0.12,DARK);glow.box(x,ny,z-d/2-0.3,sw,1.0,0.25,nc);pool.decal(x,0.14,z-d/2-2.6,sw*1.6,4.5,nc);}
   else if(side===2){flat.box(x+w/2+0.22,ny-0.1,z,0.12,1.2,sw+0.3,DARK);glow.box(x+w/2+0.3,ny,z,0.25,1.0,sw,nc);pool.decal(x+w/2+2.6,0.14,z,4.5,sw*1.6,nc);}
   else{flat.box(x-w/2-0.22,ny-0.1,z,0.12,1.2,sw+0.3,DARK);glow.box(x-w/2-0.3,ny,z,0.25,1.0,sw,nc);pool.decal(x-w/2-2.6,0.14,z,4.5,sw*1.6,nc);}}
  G.addSolid(x,z,w+0.4,d+0.4,h);G.mapRects.push({x:x,z:z,w:w,d:d,c:'#5a5c63'});}
 // grattacielo neogotico a gradoni con guglia
 function tower(x,z,w,d,yb,h,wall){
  var h1=h*0.62,h2=h*0.28,h3=h-h1-h2,u=G.rng(),dk=0x2a2a30;burn(h);
  twr.box(x,yb,z,w,h1,d,wall,16,14,u,0);
  twr.box(x,yb+h1+0.5,z,w*0.74,h2-0.5,d*0.74,wall,16,14,u,0);
  twr.box(x,yb+h1+h2+0.5,z,w*0.5,h3-0.5,d*0.5,wall,16,14,u,0);
  flat.box(x,yb+h1,z,w+0.6,0.5,d+0.6,dk);flat.box(x,yb+h1+h2,z,w*0.74+0.6,0.5,d*0.74+0.6,dk);
  // costoloni verticali
  for(var k=-2;k<=2;k++){var o=k*w/5;flat.box(x+o,yb,z+d/2,0.45,h1,0.3,dk);flat.box(x+o,yb,z-d/2,0.45,h1,0.3,dk);flat.box(x+w/2,yb,z+o,0.3,h1,0.45,dk);flat.box(x-w/2,yb,z+o,0.3,h1,0.45,dk);}
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(o){
   flat.box(x+o[0]*w/2,yb+h1,z+o[1]*d/2,1.4,2.2,1.4,dk);flat.spire(x+o[0]*w/2,yb+h1+2.2,z+o[1]*d/2,1.4,4.5,dk);
   flat.box(x+o[0]*w*0.37,yb+h1+h2,z+o[1]*d*0.37,1.1,1.8,1.1,dk);flat.spire(x+o[0]*w*0.37,yb+h1+h2+1.8,z+o[1]*d*0.37,1.1,3.5,dk);});
  var top=yb+h;flat.box(x,top,z,w*0.5+0.5,0.6,d*0.5+0.5,dk);
  var sp=dr(10,22);flat.spire(x,top+0.6,z,w*0.36,sp,0x232328);glow.box(x,top+0.6+sp*0.55,z,0.35,0.35,0.35,0xff2a2a);
  glow.box(x,top+0.6+sp,z,.5,.5,.5,0xff2a2a);
  G.addSolid(x,z,w+0.4,d+0.4,yb+h);G.mapRects.push({x:x,z:z,w:w,d:d,c:'#4d5058'});}
 function park(cx,cz){
  flat.box(cx,0.12,cz,44,0.08,44,0x23392a);G.mapRects.push({x:cx,z:cz,w:44,d:44,c:'#2f4a36'});
  flat.box(cx,0.2,cz,3,0.03,44,0x6d675c);flat.box(cx,0.2,cz,44,0.035,3,0x6d675c);
  fence(cx-21.6,cz-21.6,cx+21.6,cz-21.6,0.2,true);fence(cx-21.6,cz+21.6,cx+21.6,cz+21.6,0.2,true);
  fence(cx-21.6,cz-21.6,cx-21.6,cz+21.6,0.2,true);fence(cx+21.6,cz-21.6,cx+21.6,cz+21.6,0.2,true);
  var px=0,pz=0,pond=G.rng()<.55;
  if(pond){px=G.pick([-10,10]);pz=G.pick([-10,10]);flat.box(cx+px,0.2,cz+pz,10.8,0.3,8.8,0x3a3836);flat.box(cx+px,0.22,cz+pz,10,0.3,8,0x10202e);
   pool.decal(cx+px,0.53,cz+pz,8,6,poolCool);G.mapRects.push({x:cx+px,z:cz+pz,w:10,d:8,c:'#22405a'});}
  var n=0,tries=0;while(n<12&&tries<80){tries++;var tx=G.rr(-19,19),tz=G.rr(-19,19);
   if(Math.abs(tx)<3.5||Math.abs(tz)<3.5)continue;if(pond&&Math.abs(tx-px)<7&&Math.abs(tz-pz)<6)continue;var ts=G.rr(.9,1.3);if(D()<.35)deadTree(cx+tx,cz+tz,ts);else tree(cx+tx,cz+tz,ts);n++;}
  bench(cx+4.5,cz+10,false,0.2);bench(cx-4.5,cz-10,false,0.2);bench(cx+10,cz-4.5,true,0.2);bench(cx-10,cz+4.5,true,0.2);
  [[3,3],[-3,-3]].forEach(function(o){lamp(cx+o[0],cz+o[1],0,o[1]>0?1:-1);});}
 // piazza con fontana scura e statua dell'angelo
 function plaza(cx,cz){
  flat.box(cx,0.12,cz,44,0.08,44,0x4f4b46);paveRect(cx,cz,44,44,0.205);G.mapRects.push({x:cx,z:cz,w:44,d:44,c:'#6a645a'});
  flat.box(cx,0.2,cz,8,0.8,8,0x3a3836);flat.box(cx,0.95,cz,6.4,0.05,6.4,0x0e1c28);pool.decal(cx,1.0,cz,6,6,poolCool);
  flat.box(cx,0.95,cz,1.6,1.6,1.6,0x3a3836);flat.taper(cx,2.55,cz,1.2,1.2,0.8,0.8,0.6,0x45423f);
  var S=0x2f3033;flat.box(cx-0.16,3.15,cz,0.22,0.9,0.26,S);flat.box(cx+0.16,3.15,cz,0.22,0.9,0.26,S);
  flat.taper(cx,3.9,cz,0.4,0.3,0.6,0.32,0.9,S);flat.box(cx,4.8,cz,0.26,0.28,0.26,S);
  flat.beam([cx,4.5,cz-0.15],[cx-1.3,5.6,cz-0.6],0.5,S,0.06);flat.beam([cx,4.5,cz-0.15],[cx+1.3,5.6,cz-0.6],0.5,S,0.06);
  flat.beam([cx-1.3,5.6,cz-0.6],[cx-0.9,3.8,cz-0.55],0.4,S,0.05);flat.beam([cx+1.3,5.6,cz-0.6],[cx+0.9,3.8,cz-0.55],0.4,S,0.05);
  flat.beam([cx+0.28,4.6,cz],[cx+0.5,5.5,cz+0.2],0.1,S);
  G.addSolid(cx,cz,8.4,8.4,1.2);
  [[-16,-16],[16,-16],[-16,16],[16,16]].forEach(function(o){flat.box(cx+o[0],0.2,cz+o[1],4,0.6,4,0x3f3c39);if(D()<.5)deadTree(cx+o[0],cz+o[1],1.0);else tree(cx+o[0],cz+o[1],1.1);G.addSolid(cx+o[0],cz+o[1],4,4,0.8);});
  bench(cx,cz+9,true,0.2);bench(cx,cz-9,true,0.2);bench(cx+9,cz,false,0.2);bench(cx-9,cz,false,0.2);
  [[-7,-7],[7,7]].forEach(function(o){lamp(cx+o[0],cz+o[1],o[0]>0?1:-1,0);});
  building(cx+16,cz,6,6,4.6,0x7a746e);}
 // blocchi
 for(var bi=0;bi<N;bi++)for(var bj=0;bj<N;bj++){
  var cx=G.blockC(bi),cz=G.blockC(bj);flat.box(cx,0,cz,P-R,0.12,P-R,SWC);paveRect(cx,cz,P-R,P-R,0.125);G.mapRects.push({x:cx,z:cz,w:P-R,d:P-R,c:'#6b6c70'});
  var d=Math.hypot(cx,cz)/HALF,f=Math.max(0,1-d*0.9),roll=G.rng(),type;
  if(d<0.45)type=roll<.45?'tower':roll<.8?'lots':roll<.9?'plaza':'park';
  else if(d<0.95)type=roll<.12?'park':roll<.22?'plaza':roll<.45?'strip':roll<.6?'tower':'lots';
  else type=roll<.18?'park':roll<.28?'plaza':roll<.62?'strip':'lots';
  function bh(){return Math.round(8+f*36*G.rng()+G.rng()*12);}
  function wc(h){return h>34&&G.rng()<.5?G.pick(glassPal):G.pick(wallPal);}
  if(type==='lots'){[[-11,-11],[11,-11],[-11,11],[11,11]].forEach(function(o){var h=bh();building(cx+o[0],cz+o[1],21,21,h,wc(h));});}
  else if(type==='strip'){var ax=G.rng()<.5;[-15,0,15].forEach(function(o){var h=G.rr(8,18);if(ax)building(cx,cz+o,44,14,h,wc(h));else building(cx+o,cz,14,44,h,wc(h));});}
  else if(type==='tower'){var hb=G.rr(10,14);building(cx,cz,44,44,hb,G.pick(wallPal));var ht=G.rr(30,70)*(0.5+f);tower(cx,cz,26,26,0.12+hb,ht,G.pick(glassPal));}
  else if(type==='park')park(cx,cz);else plaza(cx,cz);
  (G.blockType=G.blockType||{})[bi+','+bj]=type;
  // arredo marciapiede
  for(var s=0;s<4;s++){
   var nx=s===1?1:(s===3?-1:0),nz=s===0?-1:(s===2?1:0);
   function sp(t,off){return s===0?[cx+t,cz-off]:s===1?[cx+off,cz+t]:s===2?[cx+t,cz+off]:[cx-off,cz+t];}
   var p=sp(-14,24.5);lamp(p[0],p[1],nx,nz);p=sp(14,24.5);lamp(p[0],p[1],nx,nz);
   p=sp(-6,24.6);tree(p[0],p[1],0.9);p=sp(6,24.6);if(G.rng()<.7)tree(p[0],p[1],0.9);else bin(p[0],p[1]);
   p=sp(-1,24.6);if(G.rng()<.4)bin(p[0],p[1]);
   // tombino con vapore? solo il tombino
   p=sp(dr(-20,20),30.5);mark.decal(p[0],0.03,p[1],0.9,0.9,0x2a2a2a);}
 }
 // segnaletica (vernice consumata, smorzata per la notte)
 var MK=0xd2d2c8;
 function zebra(cx,cz,dx,dz){for(var k=-3.5;k<=3.5;k++){var o=k*1.6;if(dx)mark.flat(cx+dx*9,0.04,cz+o,3,0.8,MK);else mark.flat(cx+o,0.04,cz+dz*9,0.8,3,MK);}}
 var i,j,k;
 for(i=0;i<=N;i++)for(k=0;k<N;k++){
  var a0=G.road(k),a1=G.road(k+1),rc=G.road(i),mid=(a0+a1)/2;
  for(var x=a0+12.5;x<a1-12;x+=5.5){mark.flat(x,0.04,rc,2.5,0.2,MK);mark.flat(rc,0.04,x,0.2,2.5,MK);}
  mark.flat(mid,0.04,rc+6.8,P-22,0.15,MK);mark.flat(mid,0.04,rc-6.8,P-22,0.15,MK);
  mark.flat(rc+6.8,0.04,mid,0.15,P-22,MK);mark.flat(rc-6.8,0.04,mid,0.15,P-22,MK);}
 for(i=0;i<=N;i++)for(j=0;j<=N;j++){
  var ix=G.road(i),iz=G.road(j);
  if(i<N)zebra(ix,iz,1,0);if(i>0)zebra(ix,iz,-1,0);if(j<N)zebra(ix,iz,0,1);if(j>0)zebra(ix,iz,0,-1);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(c){
   var px=ix+c[0]*8.5,pz=iz+c[1]*8.5;flat.box(px,0.12,pz,0.32,0.4,0.32,IRON);flat.box(px,0.12,pz,0.2,5.8,0.2,0x202226);flat.box(px,4.4,pz,0.55,1.5,0.55,0x121315);
   flat.box(px+c[0]*0.36,4.4,pz,0.04,1.5,0.6,0x121315);flat.box(px,4.4,pz+c[1]*0.36,0.6,1.5,0.04,0x121315);G.addCircle(px,pz,0.3);
   [['x',5.55,0],['x',5.15,1],['x',4.75,2]].forEach(function(l){lampB['x'+l[2]].box(px+c[0]*0.3,l[1]-0.16,pz,0.12,0.32,0.32,0xffffff);});
   [['z',5.55,0],['z',5.15,1],['z',4.75,2]].forEach(function(l){lampB['z'+l[2]].box(px,l[1]-0.16,pz+c[1]*0.3,0.32,0.32,0.12,0xffffff);});
  });}
 // sfondo: skyline di sagome gotiche con finestre accese
 var grays=[0x3a3c44,0x34363d,0x2e3037,0x40424a];
 for(var q=0;q<110;q++){var an=G.rng()*6.283,rr=G.LIM+G.rr(50,230),w=G.rr(20,45),hh=G.rr(25,140),bx=Math.cos(an)*rr,bz=Math.sin(an)*rr,gc=G.pick(grays);
  var east=bx>G.LIM+15&&Math.abs(bz)<420,TW=east?new G.Batch():twr,FL=east?new G.Batch():flat; // a est c'è la campagna: sagome fuori mappa
  TW.box(bx,0,bz,w,hh,w,gc,16,14,G.rng(),0);
  var v=D();if(v<.35)FL.spire(bx,hh,bz,w*0.6,dr(15,40),0x15161a);
  else if(v<.6){TW.box(bx,hh,bz,w*0.6,hh*0.2,w*0.6,gc,16,14,D(),0);FL.spire(bx,hh*1.2,bz,w*0.3,dr(10,25),0x15161a);}}
 // mesh
 var mFlat=new THREE.MeshLambertMaterial({vertexColors:true});
 var mBld=new THREE.MeshLambertMaterial({vertexColors:true,map:G.tex.win,emissive:0xffffff,emissiveMap:G.tex.winE});
 var mTwr=new THREE.MeshLambertMaterial({vertexColors:true,map:G.tex.tow,emissive:0xffffff,emissiveMap:G.tex.towE});
 var mShop=new THREE.MeshLambertMaterial({vertexColors:true,map:G.tex.shop,emissive:0xffffff,emissiveMap:G.tex.shopE});
 var mGlow=new THREE.MeshBasicMaterial({vertexColors:true});
 var mMark=new THREE.MeshLambertMaterial({vertexColors:true});
 var mPave=new THREE.MeshLambertMaterial({vertexColors:true,map:G.tex.pave});
 var mPool=new THREE.MeshBasicMaterial({vertexColors:true,map:G.tex.glow,transparent:true,opacity:0.75,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 [[flat,mFlat],[bld,mBld],[twr,mTwr],[shopB,mShop],[glow,mGlow],[mark,mMark],[pave,mPave]].forEach(function(p){p[0].meshes(p[1]).forEach(function(m){scene.add(m);});});
 pool.meshes(mPool).forEach(function(m){m.renderOrder=2;scene.add(m);});
 G.mats={bld:mBld,twr:mTwr,shop:mShop,glow:mGlow,pool:mPool};
 // asfalto bagnato
 var as=new THREE.PlaneGeometry(G.SPAN+R,G.SPAN+R);as.rotateX(-Math.PI/2);var rep=(G.SPAN+R)/9;
 var uv=as.attributes.uv;for(i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*rep,uv.getY(i)*rep);
 var road=new THREE.Mesh(as,new THREE.MeshPhongMaterial({color:0x3a3d45,map:G.tex.asphalt,specular:0x445066,shininess:60}));road.position.y=0.005;scene.add(road);G.mats.road=road.material;
 G.lampMats={};
 lk.forEach(function(key){G.lampMats[key]=new THREE.MeshBasicMaterial({color:0x333333});lampB[key].meshes(G.lampMats[key]).forEach(function(m){scene.add(m);});});
 // minimappa
 var S=G.MH*2,cv=document.createElement('canvas');cv.width=cv.height=S;var cx2=cv.getContext('2d');
 cx2.fillStyle='#1c1e23';cx2.fillRect(0,0,S,S);
 G.mapRects.forEach(function(r){cx2.fillStyle=r.c;cx2.fillRect(r.x-r.w/2+G.MH,r.z-r.d/2+G.MH,r.w,r.d);});
 G.mapCanvas=cv;
};
// semafori: 0 rosso, 1 giallo, 2 verde per asse (0=est-ovest, 1=nord-sud)
G.lightState=function(axis,t){var c=(t+(axis?10:0))%20;return c<8?2:(c<10?1:0);};
G.updateLights=function(){
 for(var ax=0;ax<2;ax++){var s=G.lightState(ax,G.t),p=ax?'z':'x',M=G.lampMats;
  M[p+'0'].color.setHex(s===0?0xff2a2a:0x3a0f0f);M[p+'1'].color.setHex(s===1?0xffc21a:0x3a2f08);M[p+'2'].color.setHex(s===2?0x2aff6a:0x0b3a1c);}
};
