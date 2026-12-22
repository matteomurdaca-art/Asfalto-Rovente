// Fuori dalle mura: dal cancello est parte la strada per la campagna, il Lago Nero e il mare aperto.
// Qui ci sono il terreno, l'acqua, il pontile, le cascine, i confini del mondo (G.edgePush) e la minimappa della zona.
// Per le barche vedi 14_barche.js, i coccodrilli 14_coccodrilli.js, la missione in mare 15_mare.js.
(function(){
var LIM=G.LIM,XC0=LIM+2.2,GH=G.GATE||7.5,XW=1005,ZW=335,XMAXL=1030,ZMAXL=355,SWIM=32;
var NAT=G.NAT={XC0:XC0,XW:XW,ZW:ZW,SWIM:SWIM};
var R0=G.mulberry(7771),rr=function(a,b){return a+R0()*(b-a);},rp=function(a){return a[Math.floor(R0()*a.length)];};
function shoreX(z){return 360+10*Math.sin(z*0.021)+6*Math.sin(z*0.055+1.3);}
NAT.shoreX=shoreX;
var piers=[],islands=[];
NAT.addPier=function(x0,x1,z0,z1){piers.push({x0:x0,x1:x1,z0:z0,z1:z1});};
NAT.addIsland=function(x,z,r){islands.push({x:x,z:z,r:r});};
function boxD(x,z,b){var dx=Math.max(b.x0-x,x-b.x1),dz=Math.max(b.z0-z,z-b.z1);return(dx>0||dz>0)?Math.hypot(Math.max(dx,0),Math.max(dz,0)):Math.max(dx,dz);}
// distanza con segno dall'acqua: negativa dentro l'acqua, positiva a terra
function dWater(x,z){
 var d=Math.max(shoreX(z)-x,x-XW,Math.abs(z)-ZW),i;
 if(d>40)return d;
 for(i=0;i<piers.length;i++)d=Math.max(d,-boxD(x,z,piers[i]));
 for(i=0;i<islands.length;i++){var s=islands[i];d=Math.max(d,-(Math.hypot(x-s.x,z-s.z)-s.r));}
 return d;}
NAT.dWater=dWater;
G.inWater=function(x,z){return x>XC0&&dWater(x,z)<0;};
function grad(x,z){var e=0.7,gx=(dWater(x+e,z)-dWater(x-e,z))/(2*e),gz=(dWater(x,z+e)-dWater(x,z-e))/(2*e),l=Math.hypot(gx,gz);
 if(l<0.05)return[1,0];return[gx/l,gz/l];}
// ostacoli fissi della campagna (alberi, casse, container...) in una griglia da 16 m
var CELL=16,grid={};
NAT.addCircle=function(x,z,r){var k=Math.floor(x/CELL)+','+Math.floor(z/CELL);(grid[k]=grid[k]||[]).push({x:x,z:z,r:r});};
NAT.addBox=function(cx,cz,w,d){var o={x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,box:1},ix0=Math.floor(o.x0/CELL),ix1=Math.floor(o.x1/CELL),iz0=Math.floor(o.z0/CELL),iz1=Math.floor(o.z1/CELL);
 for(var i=ix0;i<=ix1;i++)for(var j=iz0;j<=iz1;j++){var k=i+','+j;(grid[k]=grid[k]||[]).push(o);}};
function colliders(x,z,r,out){
 var ix=Math.floor(x/CELL),iz=Math.floor(z/CELL),i,j,k,a,o,dx,dz,d2,d,m;
 for(i=ix-1;i<=ix+1;i++)for(j=iz-1;j<=iz+1;j++){a=grid[i+','+j];if(!a)continue;
  for(k=0;k<a.length;k++){o=a[k];
   if(o.box){if(x+r<=o.x0||x-r>=o.x1||z+r<=o.z0||z-r>=o.z1)continue;
    dx=x-G.clamp(x,o.x0,o.x1);dz=z-G.clamp(z,o.z0,o.z1);d2=dx*dx+dz*dz;if(d2>=r*r)continue;
    if(d2>1e-8){d=Math.sqrt(d2);out[0]+=dx/d*(r-d);out[1]+=dz/d*(r-d);}
    else{var l=x-o.x0,rt=o.x1-x,b=z-o.z0,t=o.z1-z;m=Math.min(l,rt,b,t);if(m===l)out[0]-=l+r;else if(m===rt)out[0]+=rt+r;else if(m===b)out[1]-=b+r;else out[1]+=t+r;}
   }else{dx=x-o.x;dz=z-o.z;m=r+o.r;d2=dx*dx+dz*dz;if(d2>=m*m)continue;d=Math.sqrt(d2);if(d<1e-4){dx=1;dz=0;d=1;}
    out[0]+=dx/d*(m-d);out[1]+=dz/d*(m-d);}}}}
// bordo del mondo: città (con il cancello est), campagna, e le regole dell'acqua per ogni tipo di mezzo
G.edgePush=function(x,z,r){
 var Lc=LIM-r;
 if(x<=Lc&&x>=-Lc&&z<=Lc&&z>=-Lc)return null; // caso più comune: dentro la città
 var best=null,bm=1e18,inside=false;
 function tryBox(x0,x1,z0,z1){
  if(x>=x0&&x<=x1&&z>=z0&&z<=z1){inside=true;return;}
  var cx=G.clamp(x,x0,x1),cz=G.clamp(z,z0,z1),dx=cx-x,dz=cz-z,mm=dx*dx+dz*dz;if(mm<bm){bm=mm;best=[dx,dz];}}
 tryBox(-Lc,Lc,-Lc,Lc);if(!inside)tryBox(Lc,XC0+r,-(GH-r),GH-r);if(!inside)tryBox(XC0+r,XMAXL-r,-(ZMAXL-r),ZMAXL-r);
 if(!inside)return best;
 if(x<XC0-2)return null;
 var out=[0,0],mode=G.wmode|0,g,d;
 if(r>=0.1){ // i proiettili (r piccolo) passano sopra l'acqua
  d=dWater(x,z);
  if(mode===1){if(d>-r){g=grad(x,z);out[0]-=g[0]*(d+r);out[1]-=g[1]*(d+r);}}
  else if(mode===2){if(d<-SWIM){g=grad(x,z);out[0]+=g[0]*(-d-SWIM);out[1]+=g[1]*(-d-SWIM);}}
  else if(d<r){g=grad(x,z);out[0]+=g[0]*(r-d);out[1]+=g[1]*(r-d);}}
 colliders(x,z,r,out);
 return(out[0]||out[1])?out:null;};

// ------------------------------------------------------------------ costruzione
var Cc=128;
function sign(text,col,w,h){var c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);var x=c.getContext('2d'),hx='#'+('000000'+col.toString(16)).slice(-6);
 x.fillStyle='#16161c';x.fillRect(0,0,c.width,c.height);x.fillStyle=hx;x.fillRect(0,0,c.width,12);x.fillRect(0,c.height-12,c.width,12);
 x.fillStyle='#fff';var f=Math.round(c.height*0.4);x.font='bold '+f+'px Arial';x.textAlign='center';x.textBaseline='middle';
 while(x.measureText(text).width>c.width-30&&f>14){f-=3;x.font='bold '+f+'px Arial';}x.fillText(text,c.width/2,c.height/2+2);
 return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide}));}
function stripeTex(a,b,c2){var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d');
 x.fillStyle=a;x.fillRect(0,0,64,64);for(var i=0;i<8;i++){x.fillStyle=i%2?b:c2;x.fillRect(i*8,0,4,64);}
 for(i=0;i<60;i++){x.fillStyle='rgba(0,0,0,.08)';x.fillRect(Math.random()*64,Math.random()*64,2,2);}
 var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function lay(tex,off,col){return new THREE.MeshLambertMaterial({vertexColors:true,map:tex||null,polygonOffset:true,polygonOffsetFactor:-off,polygonOffsetUnits:-off});}

G.buildNature=function(scene){
 var flat=new G.Batch(Cc),glow=new G.Batch(Cc),gr=new G.Batch(Cc),dirt=new G.Batch(Cc),road=new G.Batch(Cc),mark=new G.Batch(Cc),sand=new G.Batch(Cc),pool=new G.Batch(Cc);
 var fW=new G.Batch(Cc),fC=new G.Batch(Cc),fP=new G.Batch(Cc);
 var occ=[]; // zone occupate (niente alberi qui)
 function occupy(x0,x1,z0,z1){occ.push([x0,x1,z0,z1]);}
 function free(x,z,p){for(var i=0;i<occ.length;i++){var o=occ[i];if(x>o[0]-p&&x<o[1]+p&&z>o[2]-p&&z<o[3]+p)return false;}return true;}
 function quadY(B,x0,z0,x1,z1,col,tile){ // rettangolo orizzontale a y=0.03
  var c=G.col(col),y=0.03;B.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],0,1,0,c,0,0,tile?(x1-x0)/tile:0.01,tile?(z1-z0)/tile:0.01);}
 // ---- prato, strada, cancello
 quadY(gr,XC0-1,-ZMAXL,430,ZMAXL,0x24402a);
 quadY(road,XC0-6,-4.6,372,4.6,0x2c2d33);   // strada del lago
 quadY(road,338,-15,368,15,0x2c2d33);      // piazzale davanti al pontile
 for(var mx=XC0+4;mx<352;mx+=9)quadY(mark,mx,-0.12,mx+4.5,0.12,0xd2d2c8);
 quadY(mark,XC0-6,4.1,368,4.3,0xb8b8ae);quadY(mark,XC0-6,-4.3,368,-4.1,0xb8b8ae);
 quadY(dirt,282,-340,288,340,0x3b3126);     // sterrata nord-sud
 // ---- sabbia lungo la riva
 for(var zs=-ZW;zs<ZW;zs+=8){var za=zs,zb=zs+8;sand.quad([shoreX(za)-7,0.03,zb],[shoreX(za)+1.2,0.03,zb],[shoreX(zb)+1.2,0.03,za],[shoreX(zb)-7,0.03,za],0,1,0,G.col(0x4d4733),0,0,1,1);}
 // ---- campi
 var fields=[[215,20,275,70,'W'],[215,-70,275,-20,'C'],[295,20,352,80,'P'],[295,-90,352,-20,'W'],[215,112,266,182,'C'],[215,-192,266,-122,'P'],[298,135,352,215,'W'],[298,-250,352,-132,'C'],[215,200,275,330,'W'],[215,-340,275,-215,'C']];
 fields.forEach(function(f){var B=f[4]==='W'?fW:f[4]==='C'?fC:fP;quadY(B,f[0],f[1],f[2],f[3],0xffffff,9);occupy(f[0],f[2],f[1],f[3]);});
 occupy(XC0-8,372,-7,7);occupy(279,291,-345,345);occupy(336,372,-18,18);
 // ---- alberi
 var treeCols=[[0x1c3a26,0x264a30,0x2c5636],[0x1a3424,0x22402d,0x2a4d33],[0x243e22,0x2f5029,0x3a6030]];
 function tree(x,z,s,solid){var c=rp(treeCols);flat.box(x,0.03,z,0.38*s,2.3*s,0.38*s,0x2e2118);
  flat.box(x,0.03+1.8*s,z,2.8*s,1.6*s,2.8*s,c[0]);flat.box(x,0.03+3.1*s,z,2.1*s,1.3*s,2.1*s,c[1]);flat.box(x,0.03+4.2*s,z,1.3*s,1.0*s,1.3*s,c[2]);
  if(solid!==false)NAT.addCircle(x,z,0.45*s);}
 NAT.tree=tree;
 var n=0,tr=0;
 while(n<150&&tr<2500){tr++;var tx=rr(XC0+8,426),tz=rr(-ZMAXL+5,ZMAXL-5);
  if(tx>shoreX(tz)-9)continue;if(!free(tx,tz,3))continue;
  // più fitti ai margini nord e sud
  if(Math.abs(tz)<220&&R0()<0.55)continue;
  tree(tx,tz,rr(0.9,1.5));n++;}
 // ---- lampioni lungo la strada del lago
 function lamp(x,z,side){flat.box(x,0.03,z,0.3,0.3,0.3,0x1c1d21);flat.box(x,0.2,z,0.14,5.2,0.14,0x1c1d21);
  flat.beam([x,5.3,z],[x,5.45,z+side*1.3],0.1,0x1c1d21);flat.taper(x,5.0,z+side*1.3,0.4,0.4,0.28,0.28,0.1,0x1c1d21);
  glow.taper(x,5.04,z+side*1.3,0.34,0.34,0.4,0.4,0.34,0xffd58a);pool.decal(x,0.05,z+side*0.6,9,9,0xffb35c);NAT.addCircle(x,z,0.3);}
 for(var lx=XC0+14,li=0;lx<352;lx+=34,li++){var sd=li%2?1:-1;lamp(lx,sd*5.6,-sd);}
 // ---- cancello nelle mura: pilastri, architrave con insegna
 var WL=LIM+1.2,pz=GH+1.4;
 [-1,1].forEach(function(s){flat.box(WL,0,s*pz,3.2,11,2.6,0x2e2c2b);flat.spire(WL,11,s*pz,2.6,3.2,0x252423);glow.box(WL-1.7,9.0,s*pz,0.14,0.5,0.5,0xffc66e);glow.box(WL+1.7,9.0,s*pz,0.14,0.5,0.5,0xffc66e);});
 flat.box(WL,8.6,0,3,2.4,2*pz+2.4,0x2a2928);
 var sg=sign('STRADA DEL LAGO',0x3bd1ff,11,2.0);sg.position.set(WL+1.55,9.8,0);sg.rotation.y=Math.PI/2;scene.add(sg);
 var sg2=sign('CITTA\u0027 ASFALTO ROVENTE',0xff8a3b,11,2.0);sg2.position.set(WL-1.55,9.8,0);sg2.rotation.y=-Math.PI/2;scene.add(sg2);
 // ---- cascine
 function farm(cx,cz,flip){
  var hx=cx,hz=cz,wall=0x7a6a56,roof=0x5a2e24;
  flat.box(hx,0.03,hz,10,5,8,wall);flat.taper(hx,5.03,hz,10.8,8.8,9.7,0.3,2.8,roof);flat.box(hx+3,5.03,hz,1,3.2,1,0x3d3a38);
  flat.box(hx,0.03,hz+4.02,1.6,2.5,0.1,0x3a2a1e);
  [-3,3].forEach(function(o){glow.box(hx+o,1.5,hz+4.05,1.1,1.1,0.1,rp([0xffc66e,0xffc66e,0x3a3220]));glow.box(hx+o,1.5,hz-4.05,1.1,1.1,0.1,rp([0xffc66e,0x3a3220]));});
  NAT.addBox(hx,hz,10.4,8.4);occupy(hx-7,hx+7,hz-6,hz+6);
  var bx=cx+(flip?-24:24),bz=cz+2;
  flat.box(bx,0.03,bz,14,6,10,0x6b3a2a);flat.taper(bx,6.03,bz,14.8,10.8,13.6,0.3,3.2,0x40302a);flat.box(bx,0.03,bz+5.02,5,4.6,0.1,0x2a1b14);
  glow.box(bx,5.2,bz+5.05,1.2,0.6,0.1,0xffc66e);NAT.addBox(bx,bz,14.4,10.4);occupy(bx-9,bx+9,bz-7,bz+7);
  var sx=bx+(flip?-11:11),sz=bz-3;flat.box(sx,0.03,sz,3.6,9,3.6,0x8d9298);flat.taper(sx,9.03,sz,3.9,3.9,0.4,0.4,1.8,0x6e7378);NAT.addBox(sx,sz,4,4);occupy(sx-4,sx+4,sz-4,sz+4);
  for(var k=0;k<4;k++){flat.box(bx+(flip?-1:1)*(8+k%2*1.7),0.03,bz+8+Math.floor(k/2)*1.5,1.6,1.2,1.3,0x9a8440);NAT.addCircle(bx+(flip?-1:1)*(8+k%2*1.7),bz+8+Math.floor(k/2)*1.5,0.9);}
  occupy(bx-12,bx+12,bz+6,bz+12);
  quadY(dirt,hx-3,hz+4,hx+3,hz+8,0x3b3126);
  // lampada sul palo davanti alla casa
  flat.box(hx+6,0.03,hz+6,0.14,3.4,0.14,0x1c1d21);glow.box(hx+6,3.4,hz+6,0.3,0.3,0.3,0xffd58a);pool.decal(hx+6,0.05,hz+6,8,8,0xffb35c);}
 farm(232,92,false);farm(232,-95,false);farm(312,-110,true);farm(312,114,true);
 // trattore abbandonato davanti a una cascina
 flat.box(258,0.5,70,1.7,1.0,2.6,0xa63a1c);flat.box(258,1.4,69.4,1.5,1.1,1.2,0x2a2f36);flat.box(257.1,0.03,70.6,0.5,1.2,1.4,0x111);flat.box(258.9,0.03,70.6,0.5,1.2,1.4,0x111);NAT.addCircle(258,70,1.4);
 // recinti in legno lungo la sterrata
 function fenceRun(x0,z0,x1,z1){var L=Math.hypot(x1-x0,z1-z0),nn=Math.round(L/3.2),k;
  for(k=0;k<=nn;k++){var t=k/nn;flat.box(x0+(x1-x0)*t,0.03,z0+(z1-z0)*t,0.14,1.2,0.14,0x4a3624);}
  flat.beam([x0,0.95,z0],[x1,0.95,z1],0.09,0x5a4630);flat.beam([x0,0.5,z0],[x1,0.5,z1],0.09,0x5a4630);}
 [[-330,-200],[-120,-30],[30,120],[200,330]].forEach(function(r){fenceRun(280.5,r[0],280.5,r[1]);fenceRun(289.5,r[0],289.5,r[1]);});
 // ---- il pontile e la capanna
 var pb=[shoreX(0)-4,398,-2.3,2.3];NAT.addPier(pb[0],pb[1],pb[2],pb[3]);
 for(var px=pb[0];px<pb[1];px+=1.1)flat.box(px+0.55,0.0,0,1.0,0.12,4.6,(px*3|0)%2?0x6b4f33:0x5d4429);
 for(px=pb[0]+2;px<pb[1];px+=6){[-2.2,2.2].forEach(function(zz){flat.box(px,-0.4,zz,0.28,1.6,0.28,0x3a2a1c);});}
 [-2.2,2.2].forEach(function(zz){flat.box((pb[0]+pb[1])/2,0.9,zz,pb[1]-pb[0],0.08,0.08,0x3a2a1c);});
 for(px=pb[0]+8;px<pb[1];px+=9){[-2.2,2.2].forEach(function(zz){flat.box(px,0.1,zz,0.16,2.6,0.16,0x1c1d21);glow.box(px,2.7,zz,0.34,0.3,0.34,0xffd58a);});pool.decal(px,0.15,0,10,10,0xffb35c);}
 flat.box(396,0.0,0,3,0.5,6,0x5d4429);
 var ps=sign('PORTO DEL LAGO NERO',0x3bd1ff,6.5,1.5);ps.position.set(shoreX(0)+1,4.8,-5.5);scene.add(ps);flat.box(shoreX(0)+1,0.03,-5.5-0.05,0.2,4.2,0.2,0x2a2f36);
 [[366,44],[366,-44]].forEach(function(p){var w=sign('PERICOLO COCCODRILLI',0xff3b3b,5.5,1.4);w.position.set(shoreX(p[1])-3,2.7,p[1]);w.rotation.y=-Math.PI/2;scene.add(w);flat.box(shoreX(p[1])-3.05,0.03,p[1],0.2,2.3,0.2,0x2a2f36);NAT.addCircle(shoreX(p[1])-3,p[1],0.3);});
 var hu=[352,-15];flat.box(hu[0],0.03,hu[1],9,4.6,6.5,0x5b4a3a);flat.taper(hu[0],4.63,hu[1],9.8,7.2,8.6,0.3,2.2,0x32302e);glow.box(hu[0]+4.55,1.8,hu[1]-1.5,0.1,1.0,1.0,0xffc66e);NAT.addBox(hu[0],hu[1],9.4,6.9);
 // reti e barili davanti alla capanna
 [[347,-9],[349,-9.5],[347,-10.5]].forEach(function(p){flat.box(p[0],0.03,p[1],0.8,1.0,0.8,0x2f3a44);NAT.addCircle(p[0],p[1],0.5);});
 // ---- canneto e acque basse (laguna a sud-ovest)
 var rc=[0x4a5a2a,0x6a5a30,0x3a4a24];
 for(n=0;n<150;n++){var rx=rr(shoreX(0)+3,490),rz=rr(46,300);if(dWater(rx,rz)>-1)continue;
  for(var q=0;q<5;q++)flat.box(rx+rr(-1,1),0.06,rz+rr(-1,1),0.09,rr(1.2,2.4),0.09,rp(rc));}
 for(n=0;n<70;n++){var rz2=rr(-ZW+4,ZW-4),rx2=shoreX(rz2)+rr(0.5,4);for(q=0;q<4;q++)flat.box(rx2+rr(-.8,.8),0.06,rz2+rr(-.8,.8),0.09,rr(1.0,2.0),0.09,rp(rc));}
 // alberi secchi e tronchi nella palude
 for(n=0;n<9;n++){var dx2=rr(375,480),dz2=rr(70,290);if(dWater(dx2,dz2)>-2)continue;
  var b0=[dx2,0.06,dz2],t0=[dx2+0.2,rr(2.6,4),dz2];flat.beam(b0,t0,0.3,0x2a2018);
  for(q=0;q<4;q++){var an=q*1.6+n,ll=rr(1,2);flat.beam(t0,[t0[0]+Math.cos(an)*ll,t0[1]+rr(0.4,1.2),t0[2]+Math.sin(an)*ll],0.1,0x2a2018);}NAT.addCircle(dx2,dz2,0.5);}
 // ---- isole, scogli e sagome della costa lontana
 [[560,-120,15],[640,150,28],[705,-215,19],[900,150,16],[950,-170,22]].forEach(function(s){NAT.addIsland(s[0],s[1],s[2]);
  var im=new THREE.Mesh(new THREE.CylinderGeometry(s[2],s[2]*1.05,0.5,28),new THREE.MeshLambertMaterial({color:0x3b4a2c}));im.position.set(s[0],0.1,s[1]);scene.add(im);
  var n2=Math.round(s[2]/4);for(var k=0;k<n2;k++){var a=R0()*6.283,d=R0()*s[2]*0.6,x=s[0]+Math.cos(a)*d,z=s[1]+Math.sin(a)*d;tree(x,z,rr(.8,1.2));}
  for(k=0;k<8;k++){var a2=R0()*6.283,x2=s[0]+Math.cos(a2)*s[2]*0.9,z2=s[1]+Math.sin(a2)*s[2]*0.9;flat.box(x2,0,z2,rr(1.5,3),rr(0.8,2),rr(1.5,3),0x3a3d40);}});
 // costa lontana: sagome scure oltre il bordo est e ai lati
 for(n=0;n<24;n++){var ang=n*0.6,rx3=XW-4+(n%3),rz3=-ZW+n*28;flat.box(1008+(n%4)*3,0,-ZW+n*29,rr(14,30),rr(6,22),rr(14,30),0x181d1b);}
 for(n=0;n<14;n++){flat.box(500+n*36,0,ZW+3,rr(16,30),rr(6,16),rr(10,20),0x181d1b);flat.box(500+n*36,0,-ZW-3,rr(16,30),rr(6,16),rr(10,20),0x181d1b);}
 // boe luminose lungo la rotta verso i container
 NAT.buoys=[];for(var bx2=430;bx2<800;bx2+=62){var bz2=-36+Math.sin(bx2*0.03)*14;NAT.buoys.push([bx2,bz2]);
  glow.box(bx2,0.5,bz2,0.5,0.5,0.5,0xff3b3b);flat.box(bx2,0.0,bz2,0.9,0.6,0.9,0xe8e8e8);}
 // ---- mesh
 var mFlat=new THREE.MeshLambertMaterial({vertexColors:true}),mGlow=new THREE.MeshBasicMaterial({vertexColors:true});
 var mPool=new THREE.MeshBasicMaterial({vertexColors:true,map:G.tex.glow,transparent:true,opacity:0.75,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});
 G.mats=G.mats||{};G.mats.natPool=mPool;
 [[flat,mFlat],[glow,mGlow],[gr,lay(null,1)],[dirt,lay(null,3)],[road,lay(null,4)],[mark,lay(null,5)],[sand,lay(null,3)],
  [fW,lay(stripeTex('#6a5a22','#8a7430','#5a4a1c'),2)],[fC,lay(stripeTex('#2c4a24','#3c6430','#24401e'),2)],[fP,lay(stripeTex('#3a2c20','#4a3828','#2e2218'),2)]
 ].forEach(function(p){p[0].meshes(p[1]).forEach(function(m){scene.add(m);});});
 pool.meshes(mPool).forEach(function(m){m.renderOrder=2;scene.add(m);});
 // ---- acqua (riva irregolare), con ondine che scorrono
 var wc=document.createElement('canvas');wc.width=wc.height=128;var wx=wc.getContext('2d');wx.fillStyle='#c9d6e4';wx.fillRect(0,0,128,128);
 for(n=0;n<90;n++){wx.strokeStyle=n%3?'rgba(255,255,255,.35)':'rgba(40,70,100,.35)';wx.lineWidth=1+R0()*1.5;var ax=R0()*128,ay=R0()*128;wx.beginPath();wx.moveTo(ax,ay);wx.quadraticCurveTo(ax+10,ay-3,ax+22,ay);wx.stroke();}
 var wt=new THREE.CanvasTexture(wc);wt.wrapS=wt.wrapT=THREE.RepeatWrapping;
 var P=[],U=[],I=[],zi=0,steps=Math.round(2*ZW/8);
 for(var s=0;s<=steps;s++){var z=-ZW+s*8,xl=shoreX(z);P.push(xl,0.06,z,XW,0.06,z);U.push(xl/16,z/16,XW/16,z/16);if(s>0){var a=(s-1)*2;I.push(a,a+1,a+3,a,a+3,a+2);}}
 // verso dei triangoli: normale verso l'alto
 var wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));wg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
 var nn=[];for(var i2=0;i2<P.length/3;i2++)nn.push(0,1,0);wg.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));
 // l'ordine (a,a+1,a+3) guarda verso il basso con z crescente: li giro
 for(i2=0;i2<I.length;i2+=3){var t=I[i2+1];I[i2+1]=I[i2+2];I[i2+2]=t;}
 wg.setIndex(I);wg.computeBoundingSphere();
 var wm=new THREE.MeshPhongMaterial({color:0x1b3b55,specular:0x8fb0e0,shininess:70,map:wt});
 var wmesh=new THREE.Mesh(wg,wm);wmesh.frustumCulled=false;scene.add(wmesh);NAT.water=wmesh;NAT.waterTex=wt;
};
// onde che scorrono
G.updateNature=function(dt){if(NAT.waterTex){NAT.waterTex.offset.x+=dt*0.012;NAT.waterTex.offset.y+=dt*0.007;}};

// ------------------------------------------------------------------ minimappa della campagna
var baseMini=G.drawMiniExtra;
G.drawMiniExtra=function(mx,S,pl){
 if(pl.x>LIM-70){
  mx.save();mx.fillStyle='#1d2c22';mx.fillRect(XC0,-ZMAXL,430-XC0,2*ZMAXL);
  mx.fillStyle='#24241f';mx.fillRect(XC0-4,-4.5,372-XC0+4,9);mx.fillStyle='#3b3126';mx.fillRect(282,-340,6,680);
  mx.fillStyle='#15405e';mx.beginPath();var z;mx.moveTo(shoreX(-ZW),-ZW);for(z=-ZW;z<=ZW;z+=10)mx.lineTo(shoreX(z),z);mx.lineTo(XW,ZW);mx.lineTo(XW,-ZW);mx.closePath();mx.fill();
  mx.fillStyle='#3a4a2a';islands.forEach(function(s){mx.beginPath();mx.arc(s.x,s.z,s.r,0,6.283);mx.fill();});
  mx.fillStyle='#8a6a3a';piers.forEach(function(p){mx.fillRect(p.x0,p.z0,p.x1-p.x0,p.z1-p.z0);});
  mx.fillStyle='#6a5a40';[[232,92],[232,-95],[312,-110],[312,114]].forEach(function(f){mx.fillRect(f[0]-5,f[1]-4,10,8);});
  mx.restore();}
 if(baseMini)baseMini(mx,S,pl);};
})();
