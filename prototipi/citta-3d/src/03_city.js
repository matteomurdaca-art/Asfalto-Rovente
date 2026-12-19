G.buildCity=function(scene){
 var P=G.P,R=G.R,N=G.N,HALF=G.HALF,SW=G.SW;
 var flat=new G.Batch(),bld=new G.Batch(),shopB=new G.Batch(),glow=new G.Batch(),mark=new G.Batch();
 var lampB={},lk=['x0','x1','x2','z0','z1','z2'];lk.forEach(function(k){lampB[k]=new G.Batch();});
 G.mapRects=[];
 var wallPal=[0xd9cbb3,0xb8c0c8,0xc98f6b,0xa7b39b,0xe8d8c0,0x9aa5b1,0xcfa88a,0xe3e0da,0x8c9aa8,0xb86b50];
 var glassPal=[0x7fa3bf,0x6f93ad,0x8fb4c8];
 var shopPal=[0xd1495b,0x2e86ab,0xedae49,0x66a182,0x8d5a97,0xe07a5f,0x3d405b];
 var neon=[0xff3b6b,0x3bd1ff,0xffd23b,0x7dff6b,0xff8a3b,0xc86bff];
 var treePal=[[0x3f8a3f,0x58a850],[0x2f7a3a,0x479c52],[0x4a9a45,0x66b85a]];
 var SWC=0x8c8b85;
 // terreno e asfalto
 flat.box(0,-0.6,0,1800,0.58,1800,0x4e5650);
 flat.box(0,-0.1,0,G.SPAN+R,0.1,G.SPAN+R,0x3a3d42);
 var OL=G.SPAN+R+2*SW,OC=HALF+R/2+SW/2;
 flat.box(0,0,OC,OL,0.12,SW,SWC);flat.box(0,0,-OC,OL,0.12,SW,SWC);flat.box(OC,0,0,SW,0.12,G.SPAN+R,SWC);flat.box(-OC,0,0,SW,0.12,G.SPAN+R,SWC);
 var WL=G.LIM+1.2;
 flat.box(0,0,WL,OL+4,8,1.6,0x7b7f86);flat.box(0,0,-WL,OL+4,8,1.6,0x7b7f86);flat.box(WL,0,0,1.6,8,OL+4,0x7b7f86);flat.box(-WL,0,0,1.6,8,OL+4,0x7b7f86);
 function tree(x,z,s){s=s||1;var p=G.pick(treePal);flat.box(x,0.12,z,0.35*s,2.3*s,0.35*s,0x6b4a2f);
  flat.box(x,0.12+2.0*s,z,2.6*s,1.9*s,2.6*s,p[0]);flat.box(x,0.12+3.7*s,z,1.7*s,1.3*s,1.7*s,p[1]);G.addCircle(x,z,0.4);}
 function lamp(x,z,nx,nz){flat.box(x,0.12,z,0.18,6.2,0.18,0x4a4d52);
  flat.box(x+nx*0.7,6.1,z+nz*0.7,nx?1.4:0.14,0.14,nz?1.4:0.14,0x4a4d52);
  glow.box(x+nx*1.4,5.95,z+nz*1.4,0.5,0.18,0.5,0xfff0b8);G.addCircle(x,z,0.3);}
 function bin(x,z){flat.box(x,0.12,z,0.55,0.9,0.55,G.pick([0x2f5d3a,0x3b3f46]));G.addCircle(x,z,0.4);}
 function bench(x,z,ax,y0){var c=0x8a5a33;
  if(ax){flat.box(x,y0+0.4,z,1.8,0.12,0.5,c);flat.box(x,y0+0.7,z-0.22,1.8,0.45,0.08,c);flat.box(x-.7,y0,z,.12,.4,.4,0x333);flat.box(x+.7,y0,z,.12,.4,.4,0x333);}
  else{flat.box(x,y0+0.4,z,0.5,0.12,1.8,c);flat.box(x-0.22,y0+0.7,z,0.08,0.45,1.8,c);flat.box(x,y0,z-.7,.4,.4,.12,0x333);flat.box(x,y0,z+.7,.4,.4,.12,0x333);}
  G.addCircle(x,z,0.8);}
 function roof(x,z,w,d,yt,h){
  flat.box(x,yt,z,w+0.5,0.5,d+0.5,0x6d7076);
  var n=G.pick([1,2,3]);for(var k=0;k<n;k++)flat.box(x+G.rr(-w*.3,w*.3),yt+0.5,z+G.rr(-d*.3,d*.3),G.rr(1.5,3),G.rr(.8,1.6),G.rr(1.5,3),0x9aa0a8);
  if(h>30&&G.rng()<.6){flat.box(x,yt+0.5,z,.3,G.rr(5,9),.3,0x555a60);glow.box(x,yt+9.6,z,.5,.5,.5,0xff2a2a);}}
 function building(x,z,w,d,h,wall,noShop){
  var y0=0.12,sh=Math.min(4,h),sc=G.pick(shopPal);
  shopB.box(x,y0,z,w+0.3,sh,d+0.3,sc,8,4,G.rng(),0);
  flat.box(x,y0+sh,z,w+0.8,0.35,d+0.8,0xe8e4da);
  if(h>sh+0.4)bld.box(x,y0+sh+0.35,z,w,h-sh-0.35,d,wall,8,7,G.rng(),0);
  roof(x,z,w,d,y0+h,h);
  if(G.rng()<.75){var nc=G.pick(neon),side=Math.floor(G.rng()*4),sw=Math.min(w,d)*.5;
   if(side===0)glow.box(x,y0+2.9,z+d/2+0.3,sw,1.0,0.25,nc);else if(side===1)glow.box(x,y0+2.9,z-d/2-0.3,sw,1.0,0.25,nc);
   else if(side===2)glow.box(x+w/2+0.3,y0+2.9,z,0.25,1.0,sw,nc);else glow.box(x-w/2-0.3,y0+2.9,z,0.25,1.0,sw,nc);}
  G.addSolid(x,z,w+0.4,d+0.4,h);G.mapRects.push({x:x,z:z,w:w,d:d,c:'#6a6e75'});}
 function tower(x,z,w,d,yb,h,wall){
  bld.box(x,yb,z,w,h,d,wall,8,7,G.rng(),0);roof(x,z,w,d,yb+h,h);G.addSolid(x,z,w+0.4,d+0.4,yb+h);G.mapRects.push({x:x,z:z,w:w,d:d,c:'#5d6168'});}
 function park(cx,cz){
  flat.box(cx,0.12,cz,44,0.08,44,0x5c9a4c);G.mapRects.push({x:cx,z:cz,w:44,d:44,c:'#4f8f4a'});
  flat.box(cx,0.2,cz,3,0.03,44,0xd6cdb8);flat.box(cx,0.2,cz,44,0.035,3,0xd6cdb8);
  var px=0,pz=0,pond=G.rng()<.55;
  if(pond){px=G.pick([-10,10]);pz=G.pick([-10,10]);flat.box(cx+px,0.2,cz+pz,10,0.04,8,0x4a8fc2);G.mapRects.push({x:cx+px,z:cz+pz,w:10,d:8,c:'#4a8fc2'});}
  var n=0,tries=0;while(n<12&&tries<80){tries++;var tx=G.rr(-19,19),tz=G.rr(-19,19);
   if(Math.abs(tx)<3.5||Math.abs(tz)<3.5)continue;if(pond&&Math.abs(tx-px)<7&&Math.abs(tz-pz)<6)continue;tree(cx+tx,cz+tz,G.rr(.9,1.3));n++;}
  bench(cx+4.5,cz+10,false,0.2);bench(cx-4.5,cz-10,false,0.2);bench(cx+10,cz-4.5,true,0.2);bench(cx-10,cz+4.5,true,0.2);}
 function plaza(cx,cz){
  flat.box(cx,0.12,cz,44,0.08,44,0xd3cbb8);G.mapRects.push({x:cx,z:cz,w:44,d:44,c:'#b7ad98'});
  flat.box(cx,0.2,cz,8,0.8,8,0xa8a8a0);flat.box(cx,0.95,cz,6.4,0.05,6.4,0x4a8fc2);flat.box(cx,0.95,cz,1.2,2.5,1.2,0xc4c4bc);flat.box(cx,3.45,cz,2.4,0.3,2.4,0xc4c4bc);
  G.addSolid(cx,cz,8.4,8.4,1.2);
  [[-16,-16],[16,-16],[-16,16],[16,16]].forEach(function(o){flat.box(cx+o[0],0.2,cz+o[1],4,0.6,4,0x8a8d90);tree(cx+o[0],cz+o[1],1.1);G.addSolid(cx+o[0],cz+o[1],4,4,0.8);});
  bench(cx,cz+9,true,0.2);bench(cx,cz-9,true,0.2);bench(cx+9,cz,false,0.2);bench(cx-9,cz,false,0.2);
  building(cx+16,cz,6,6,4.6,0xe3e0da);}
 // blocchi
 for(var bi=0;bi<N;bi++)for(var bj=0;bj<N;bj++){
  var cx=G.blockC(bi),cz=G.blockC(bj);flat.box(cx,0,cz,P-R,0.12,P-R,SWC);G.mapRects.push({x:cx,z:cz,w:P-R,d:P-R,c:'#8b8d92'});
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
  // arredo marciapiede
  for(var s=0;s<4;s++){
   var nx=s===1?1:(s===3?-1:0),nz=s===0?-1:(s===2?1:0);
   function sp(t,off){return s===0?[cx+t,cz-off]:s===1?[cx+off,cz+t]:s===2?[cx+t,cz+off]:[cx-off,cz+t];}
   var p=sp(-14,24.5);lamp(p[0],p[1],nx,nz);p=sp(14,24.5);lamp(p[0],p[1],nx,nz);
   p=sp(-6,24.6);tree(p[0],p[1],0.9);p=sp(6,24.6);if(G.rng()<.7)tree(p[0],p[1],0.9);else bin(p[0],p[1]);
   p=sp(-1,24.6);if(G.rng()<.4)bin(p[0],p[1]);}
 }
 // segnaletica
 function zebra(cx,cz,dx,dz){for(var k=-3.5;k<=3.5;k++){var o=k*1.6;if(dx)mark.flat(cx+dx*9,0.04,cz+o,3,0.8,0xf2f2f2);else mark.flat(cx+o,0.04,cz+dz*9,0.8,3,0xf2f2f2);}}
 var i,j,k;
 for(i=0;i<=N;i++)for(k=0;k<N;k++){
  var a0=G.road(k),a1=G.road(k+1),rc=G.road(i),mid=(a0+a1)/2;
  for(var x=a0+12.5;x<a1-12;x+=5.5){mark.flat(x,0.04,rc,2.5,0.2,0xf2f2f2);mark.flat(rc,0.04,x,0.2,2.5,0xf2f2f2);}
  mark.flat(mid,0.04,rc+6.8,P-22,0.15,0xf2f2f2);mark.flat(mid,0.04,rc-6.8,P-22,0.15,0xf2f2f2);
  mark.flat(rc+6.8,0.04,mid,0.15,P-22,0xf2f2f2);mark.flat(rc-6.8,0.04,mid,0.15,P-22,0xf2f2f2);}
 for(i=0;i<=N;i++)for(j=0;j<=N;j++){
  var ix=G.road(i),iz=G.road(j);
  if(i<N)zebra(ix,iz,1,0);if(i>0)zebra(ix,iz,-1,0);if(j<N)zebra(ix,iz,0,1);if(j>0)zebra(ix,iz,0,-1);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(c){
   var px=ix+c[0]*8.5,pz=iz+c[1]*8.5;flat.box(px,0.12,pz,0.2,5.8,0.2,0x2f3236);flat.box(px,4.4,pz,0.55,1.5,0.55,0x1c1e20);G.addCircle(px,pz,0.3);
   [['x',5.55,0],['x',5.15,1],['x',4.75,2]].forEach(function(l){lampB['x'+l[2]].box(px+c[0]*0.3,l[1]-0.16,pz,0.12,0.32,0.32,0xffffff);});
   [['z',5.55,0],['z',5.15,1],['z',4.75,2]].forEach(function(l){lampB['z'+l[2]].box(px,l[1]-0.16,pz+c[1]*0.3,0.32,0.32,0.12,0xffffff);});
  });}
 // sfondo: skyline lontano
 var grays=[0x9aa5b1,0xb8c0c8,0xa7a39a,0x8c9aa8];
 for(var q=0;q<110;q++){var an=G.rng()*6.283,rr=G.LIM+G.rr(50,230),w=G.rr(20,45);bld.box(Math.cos(an)*rr,0,Math.sin(an)*rr,w,G.rr(25,140),w,G.pick(grays),8,7,G.rng(),0);}
 // mesh
 var mFlat=new THREE.MeshLambertMaterial({vertexColors:true});
 var mBld=new THREE.MeshLambertMaterial({vertexColors:true,map:G.tex.win});
 var mShop=new THREE.MeshLambertMaterial({vertexColors:true,map:G.tex.shop});
 var mGlow=new THREE.MeshBasicMaterial({vertexColors:true});
 var mMark=new THREE.MeshBasicMaterial({vertexColors:true});
 [[flat,mFlat],[bld,mBld],[shopB,mShop],[glow,mGlow],[mark,mMark]].forEach(function(p){p[0].meshes(p[1]).forEach(function(m){scene.add(m);});});
 G.lampMats={};
 lk.forEach(function(key){G.lampMats[key]=new THREE.MeshBasicMaterial({color:0x333333});lampB[key].meshes(G.lampMats[key]).forEach(function(m){scene.add(m);});});
 // minimappa
 var S=G.MH*2,cv=document.createElement('canvas');cv.width=cv.height=S;var cx2=cv.getContext('2d');
 cx2.fillStyle='#2b2e33';cx2.fillRect(0,0,S,S);
 G.mapRects.forEach(function(r){cx2.fillStyle=r.c;cx2.fillRect(r.x-r.w/2+G.MH,r.z-r.d/2+G.MH,r.w,r.d);});
 G.mapCanvas=cv;
};
// semafori: 0 rosso, 1 giallo, 2 verde per asse (0=est-ovest, 1=nord-sud)
G.lightState=function(axis,t){var c=(t+(axis?10:0))%20;return c<8?2:(c<10?1:0);};
G.updateLights=function(){
 for(var ax=0;ax<2;ax++){var s=G.lightState(ax,G.t),p=ax?'z':'x',M=G.lampMats;
  M[p+'0'].color.setHex(s===0?0xff2a2a:0x3a0f0f);M[p+'1'].color.setHex(s===1?0xffc21a:0x3a2f08);M[p+'2'].color.setHex(s===2?0x2aff6a:0x0b3a1c);}
};
