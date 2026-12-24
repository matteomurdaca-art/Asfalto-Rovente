// Auto con forme arrotondate: berlina, station wagon, SUV e decappottabile (anche taxi e polizia, sulla base della berlina)
// La carrozzeria è una superficie liscia (vertici condivisi, normali morbide); ruote e dettagli piccoli restano a blocchi.
(function(){
function se(v,n){return (v<0?-1:1)*Math.pow(Math.abs(v),2/n);}
function lerp(a,b,t){return a+(b-a)*t;}
function C3(h){return typeof h==='number'?G.col(h):h;}
// --- superfici lisce ---
function Sm(){this.p=[];this.c=[];this.i=[];}
// R+1 righe e C colonne (chiuse ad anello se wrap): fn(r,c) -> [x,y,z], col(r,c,punto) -> colore
// i triangoli vengono girati verso l'esterno rispetto al centro ctr
Sm.prototype.grid=function(R,C,wrap,fn,col,ctr){
 var base=this.p.length/3,nc=wrap?C:C+1,r,c,v,k;
 for(r=0;r<=R;r++)for(c=0;c<nc;c++){v=fn(r,c);this.p.push(v[0],v[1],v[2]);k=C3(col(r,c,v));this.c.push(k[0],k[1],k[2]);}
 for(r=0;r<R;r++)for(c=0;c<C;c++){var c1=(c+1)%nc,a=base+r*nc+c,b=base+r*nc+c1,d=base+(r+1)*nc+c,e=base+(r+1)*nc+c1;this.tri(a,d,b,ctr);this.tri(b,d,e,ctr);}};
Sm.prototype.tri=function(a,b,c,ctr){var P=this.p;
 var ax=P[b*3]-P[a*3],ay=P[b*3+1]-P[a*3+1],az=P[b*3+2]-P[a*3+2],bx=P[c*3]-P[a*3],by=P[c*3+1]-P[a*3+1],bz=P[c*3+2]-P[a*3+2];
 var nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;if(nx*nx+ny*ny+nz*nz<1e-14)return;
 var mx=(P[a*3]+P[b*3]+P[c*3])/3-ctr[0],my=(P[a*3+1]+P[b*3+1]+P[c*3+1])/3-ctr[1],mz=(P[a*3+2]+P[b*3+2]+P[c*3+2])/3-ctr[2];
 if(nx*mx+ny*my+nz*mz<0)this.i.push(a,c,b);else this.i.push(a,b,c);};
Sm.prototype.ell=function(x,y,z,rx,ry,rz,hex,R,C){
 this.grid(R||6,C||12,true,function(r,c){var ph=r/(R||6)*Math.PI,th=c/(C||12)*Math.PI*2,s=Math.sin(ph);
  return[x+Math.cos(th)*s*rx,y+Math.cos(ph)*ry,z+Math.sin(th)*s*rz];},function(){return hex;},[x,y,z]);};
// cilindro lungo l'asse Z (ruota di scorta)
Sm.prototype.cylZ=function(x,y,z,r,len,hex,cap){
 var C=16,self=this;
 this.grid(3,C,true,function(rr,c){var th=c/C*Math.PI*2,rad=rr===0||rr===3?r*0.55:r,zz=z+(rr<2?len/2:-len/2);return[x+Math.cos(th)*rad,y+Math.sin(th)*rad,zz];},
  function(rr){return rr===0||rr===3?cap:hex;},[x,y,z]);};
Sm.prototype.mesh=function(mat){var g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
 g.setIndex(this.i);g.computeVertexNormals();g.computeBoundingSphere();return new THREE.Mesh(g,mat);};

// --- i quattro modelli ---
// top: profilo laterale [zn, altezza] dal muso (zn=1) alla coda (zn=-1)
// cab: abitacolo (yB linea di cintura, yR tetto, wB/wR mezze larghezze, zfB/zrB davanti e dietro alla cintura, zfR/zrR al tetto)
var MODELS={
 berlina:{L:4.5,W:1.9,yb:0.3,n:3.2,pp:3.2,ps:5,wr:0.37,wz:1.42,top:[[1,0.82],[0.75,0.9],[0.35,0.95],[-0.4,0.96],[-0.8,0.97],[-1,0.9]],
  cab:{yB:0.95,yR:1.47,wB:0.86,wR:0.7,zfB:0.68,zrB:-1.02,zfR:0.02,zrR:-0.68,m:3.4},pil:[0.62,Math.PI/2,Math.PI-0.75]},
 station:{L:4.65,W:1.9,yb:0.3,n:3.3,pp:3.6,ps:5,wr:0.37,wz:1.46,top:[[1,0.82],[0.75,0.9],[0.35,0.95],[-0.6,0.97],[-1,0.94]],
  cab:{yB:0.95,yR:1.5,wB:0.86,wR:0.72,zfB:0.72,zrB:-2.12,zfR:0.04,zrR:-1.98,m:4.6},pil:[0.6,1.75,2.55]},
 suv:{L:4.7,W:2.0,yb:0.5,n:4.6,pp:4.4,ps:5,wr:0.46,wz:1.5,top:[[1,1.02],[0.75,1.15],[0.35,1.2],[-0.6,1.22],[-1,1.18]],
  cab:{yB:1.2,yR:1.95,wB:0.92,wR:0.82,zfB:0.92,zrB:-2.15,zfR:0.25,zrR:-2.0,m:5.2},pil:[0.55,1.6,2.5]},
 sportiva:{L:4.5,W:1.95,yb:0.2,n:3.0,pp:3.0,ps:5,wr:0.35,wz:1.4,top:[[1,0.58],[0.75,0.66],[0.35,0.76],[-0.4,0.8],[-0.8,0.78],[-1,0.7]],
  cab:{yB:0.76,yR:1.18,wB:0.86,wR:0.6,zfB:0.5,zrB:-1.15,zfR:-0.1,zrR:-0.85,m:3.4},pil:[0.62,Math.PI/2,Math.PI-0.75]},
 limousine:{L:6.3,W:1.95,yb:0.3,n:3.2,pp:3.2,ps:5,wr:0.37,wz:2.0,top:[[1,0.84],[0.8,0.92],[0.5,0.97],[-0.6,0.98],[-1,0.92]],
  cab:{yB:0.97,yR:1.5,wB:0.88,wR:0.74,zfB:0.95,zrB:-2.9,zfR:0.35,zrR:-2.65,m:4.4},pil:[0.6,1.5,2.4]},
 cabrio:{L:4.3,W:1.86,yb:0.28,n:3.0,pp:3.0,ps:5,wr:0.36,wz:1.36,top:[[1,0.78],[0.75,0.86],[0.3,0.9],[-0.6,0.9],[-1,0.84]],cab:null}};
G.CAR_MODELS=MODELS;
function prof(arr,zn){for(var i=0;i<arr.length-1;i++){var a=arr[i],b=arr[i+1];if(zn<=a[0]&&zn>=b[0])return lerp(a[1],b[1],(a[0]-zn)/(a[0]-b[0]));}return arr[zn>0?0:arr.length-1][1];}
// sezione della carrozzeria a una certa posizione lungo l'auto
function sec(M,zn){var a=Math.abs(zn),hw=M.W/2*Math.pow(Math.max(0,1-Math.pow(a,M.pp)),1/M.pp),top=prof(M.top,zn),
 hh=(top-M.yb)/2*Math.pow(Math.max(0,1-Math.pow(a,M.ps)),1/M.ps);return{hw:hw,yc:(top+M.yb)/2,hh:hh,top:top};}
// mezza larghezza della carrozzeria all'altezza y
function halfX(M,zn,y){var s=sec(M,zn);if(s.hh<=0)return 0;var q=Math.abs(y-s.yc)/s.hh;return q>=1?0:s.hw*Math.pow(1-Math.pow(q,M.n),1/M.n);}
// posizione z della superficie davanti (dir=1) o dietro (dir=-1) nel punto (x,y)
function endZ(M,x,y,dir){for(var zn=1;zn>0;zn-=0.004)if(halfX(M,zn*dir,y)>=Math.abs(x))return zn*dir*M.L/2;return 0;}

function pickModel(){var r=Math.random();return r<0.34?'berlina':r<0.58?'station':r<0.8?'suv':'cabrio';}
G.makeRoundCar=function(kind,color,model){
 var K=G.carKit,dk=K.dk,CH=K.CHROME,GL=K.GLASS;
 model=model||G._forceModel||(kind==='police'||kind==='taxi'?'berlina':pickModel());
 var M=MODELS[model],L=M.L,W=M.W,g=new THREE.Group(),out={},sm=new Sm(),lsm=new Sm(),b=new G.Batch(),lt=new G.Batch();
 if(kind==='police')color=0x15161a;
 var body=color,dark=dk(body,0.45),under=0x0c0c0d,arch=0x070707,police=kind==='police',suv=model==='suv';
 var N=40,Cn=28,R=M.wr+0.1;
 // carrozzeria inferiore: anelli lungo l'auto, più fitti verso muso e coda
 function zOf(k){var u=-1+2*k/N;return Math.sin(u*Math.PI/2)*0.62+u*0.38;}
 sm.grid(N,Cn,true,function(k,j){var zn=zOf(k),s=sec(M,zn),t=j/Cn*Math.PI*2,x=s.hw*se(Math.cos(t),M.n),y=s.yc+s.hh*se(Math.sin(t),M.n),z=zn*L/2;
  // passaruota: la fiancata rientra attorno alla ruota
  for(var q=-1;q<=1;q+=2){var dz=z-q*M.wz,dy=y-M.wr;if(dz*dz+dy*dy<R*R&&Math.abs(x)>W*0.3)x=(x<0?-1:1)*Math.min(Math.abs(x),W/2-0.32);}
  return[x,y,z];},
  function(k,j,v){var zn=zOf(k),inArch=false;
   for(var q=-1;q<=1;q+=2){var dz=v[2]-q*M.wz,dy=v[1]-M.wr;if(dz*dz+dy*dy<(R+0.02)*(R+0.02)&&Math.abs(v[0])>W*0.28)inArch=true;}
   if(inArch)return arch;
   if(v[1]<M.yb+0.07)return under;
   if(suv&&v[1]<M.yb+0.24)return 0x232325;
   if(police&&Math.abs(zn)<0.36&&v[1]<M.top[2][1]-0.12&&Math.abs(v[0])>W*0.3)return 0xe8e8e8;
   return body;},[0,(M.yb+M.top[2][1])/2,0]);
 var belt=M.top[2][1];
 // abitacolo: anelli in pianta (rettangoli arrotondati) dalla cintura al tetto
 var c=M.cab,glassLo=GL,glassHi=0x2a3850;
 if(c){var rows=[],m=c.m;
  function row(t,y,col,sh){var w=lerp(c.wB,c.wR,t),zf=lerp(c.zfB,c.zfR,t),zr=lerp(c.zrB,c.zrR,t),zc=(zf+zr)/2;sh=sh===undefined?1:sh;
   rows.push({y:y,w:w*sh,zc:zc,h:(zf-zr)/2*sh,col:col});}
  row(-0.25,c.yB-0.13,body);row(0,c.yB+0.02,body);row(0,c.yB+0.02,glassLo);row(0.5,lerp(c.yB,c.yR,0.5),glassLo);
  row(0.88,c.yR-0.07,glassHi);row(0.88,c.yR-0.07,body);row(0.97,c.yR-0.02,body,0.97);row(1,c.yR,body,0.86);row(1,c.yR+0.012,body,0.5);row(1,c.yR+0.014,body,0);
  var Cc=36;
  sm.grid(rows.length-1,Cc,true,function(r,j){var o=rows[r],ph=j/Cc*Math.PI*2;return[o.w*se(Math.sin(ph),m),o.y,o.zc+o.h*se(Math.cos(ph),m)];},
   function(r){return rows[r].col;},[0,(c.yB+c.yR)/2,(c.zfB+c.zrB)/2]);
  // montanti (A, B, C) tra i vetri
  function cabPt(t,ph,push){var w=lerp(c.wB,c.wR,t),zf=lerp(c.zfB,c.zfR,t),zr=lerp(c.zrB,c.zrR,t),y=lerp(c.yB+0.02,c.yR-0.07,t);
   var x=w*se(Math.sin(ph),m),z=(zf+zr)/2+(zf-zr)/2*se(Math.cos(ph),m),l=Math.hypot(x,z-(zf+zr)/2)||1;return[x+x/l*push,y,z+(z-(zf+zr)/2)/l*push];}
  [-1,1].forEach(function(s){M.pil.forEach(function(ph,i){b.beam(cabPt(-0.02,s*ph,0.012),cabPt(1.02,s*ph,0.012),i===1?0.07:0.1,body,0.05);});
   b.beam(cabPt(0,s*0.35,0.012),cabPt(0,s*(Math.PI-0.35),0.012),0.035,CH,0.03);});
  // tergicristalli e specchietti
  b.beam([-0.55,c.yB+0.04,c.zfB-0.02],[-0.05,c.yB+0.12,c.zfB-0.12],0.025,0x111);b.beam([0.05,c.yB+0.04,c.zfB-0.02],[0.55,c.yB+0.12,c.zfB-0.12],0.025,0x111);
  [-1,1].forEach(function(s){sm.ell(s*(c.wB+0.09),c.yB+0.1,c.zfB-0.12,0.09,0.065,0.05,body,4,8);b.beam([s*(c.wB-0.02),c.yB+0.06,c.zfB-0.1],[s*(c.wB+0.05),c.yB+0.1,c.zfB-0.12],0.03,0x111);});
  if(suv){[-1,1].forEach(function(s){b.beam([s*(c.wR-0.12),c.yR+0.08,c.zfR-0.05],[s*(c.wR-0.12),c.yR+0.08,c.zrR+0.1],0.05,0x1a1a1a);
    b.beam([s*(c.wR-0.12),c.yR,c.zfR+0.1],[s*(c.wR-0.12),c.yR+0.08,c.zfR-0.05],0.04,0x1a1a1a);b.beam([s*(c.wR-0.12),c.yR,c.zrR-0.05],[s*(c.wR-0.12),c.yR+0.08,c.zrR+0.1],0.04,0x1a1a1a);});}
 }else{
  // decappottabile: parabrezza basso, interno in pelle, capote ripiegata
  var zw=0.55,yw=belt;
  sm.grid(1,10,false,function(r,j){var x=-0.78+1.56*j/10,bend=0.18*Math.pow(x/0.78,2);return r===0?[x,yw-0.02,zw-bend]:[x*0.95,yw+0.42,zw-0.3-bend];},function(){return GL;},[0,yw,-1]);
  b.beam([-0.8,yw,zw-0.18],[-0.75,yw+0.43,zw-0.48],0.04,CH);b.beam([0.8,yw,zw-0.18],[0.75,yw+0.43,zw-0.48],0.04,CH);b.beam([-0.75,yw+0.43,zw-0.48],[0.75,yw+0.43,zw-0.48],0.035,CH);
  sm.ell(0,yw+0.005,-0.45,W/2-0.24,0.03,1.15,0x161210,4,16);
  var lea=0x8a5a3a;
  [-0.4,0.4].forEach(function(x){sm.ell(x,yw+0.06,-0.1,0.22,0.09,0.24,lea,4,10);sm.ell(x,yw+0.28,-0.36,0.21,0.27,0.08,lea,5,10);});
  sm.ell(0,yw+0.06,-1.1,0.62,0.09,0.24,lea,4,12);sm.ell(0,yw+0.24,-1.3,0.62,0.22,0.08,lea,5,12);
  b.cylX(-0.4,yw+0.3,0.22,0.17,0.04,12,0x111);b.beam([-0.4,yw+0.3,0.22],[-0.4,yw+0.05,0.4],0.05,0x222);
  sm.ell(0,yw+0.12,-1.62,W/2-0.25,0.13,0.26,0x1b1a1c,5,14);
 }
 // linea cromata lungo la fiancata
 [-1,1].forEach(function(s){var yl=belt-0.17,prev=null;for(var zn=0.68;zn>=-0.76;zn-=0.12){var x=halfX(M,zn,yl);var p=[s*(x+0.008),yl,zn*L/2];if(prev)b.beam(prev,p,0.025,CH,0.03);prev=p;}
  // maniglie
  [0.15,-0.55].forEach(function(z){if(model==='cabrio'&&z<0)return;var x=halfX(M,z/(L/2),belt-0.09);b.box(s*(x+0.01),belt-0.11,z,0.02,0.04,0.16,CH);});});
 // muso: fari tondi, calandra, paraurti
 var yh=M.yb+(belt-M.yb)*0.62,xh=W/2-0.33;
 [-1,1].forEach(function(s){var zf=endZ(M,s*xh,yh,1);
  sm.ell(s*xh,yh,zf-0.04,0.17,0.17,0.08,CH,5,12);lsm.ell(s*xh,yh,zf+0.005,0.14,0.14,0.05,0xfff4cc,4,12);
  var zr=endZ(M,s*(W/2-0.25),yh,-1);lsm.ell(s*(W/2-0.25),yh,zr-0.005,0.2,0.08,0.05,0xff1a1a,4,12);
});
 var zg=endZ(M,0,M.yb+0.28,1);
 sm.ell(0,M.yb+0.28,zg-0.03,W*0.2,0.12,0.06,0x101010,4,12);for(var sl=0;sl<3;sl++)b.box(0,M.yb+0.2+sl*0.07,zg+0.01,W*0.36-sl*0.06,0.022,0.03,CH);
 var zbF=endZ(M,0,M.yb+0.1,1),zbR=endZ(M,0,M.yb+0.1,-1),bc=suv?0x2a2a2c:CH;
 sm.ell(0,M.yb+0.1,zbF-0.02,W/2-0.06,0.09,0.12,bc,4,16);sm.ell(0,M.yb+0.1,zbR+0.02,W/2-0.06,0.09,0.12,bc,4,16);
 b.box(0,M.yb+0.2,zbR-0.07,0.42,0.11,0.01,0xd8d4c0);
 // ruote e scarico
 [-1,1].forEach(function(s){K.wheel(b,s*(W/2-0.16),M.wr,M.wz,M.wr,suv?0.3:0.26,s);K.wheel(b,s*(W/2-0.16),M.wr,-M.wz,M.wr,suv?0.3:0.26,s);});
 b.beam([0.5,M.yb+0.02,zbR+0.4],[0.5,M.yb+0.02,zbR-0.08],0.08,0x333);
 if(suv)sm.cylZ(0,M.top[4][1]-0.2,endZ(M,0,M.top[4][1]-0.2,-1)-0.13,0.4,0.24,0x0d0d0d,0x5a5d62);
 // taxi: insegna sul tetto e scacchi sulla fiancata; polizia: barra luci e paraurti spingi-auto
 var yR=c?c.yR:belt;
 if(kind==='taxi'){b.box(0,yR,-0.33,0.7,0.05,0.28,0x111);lt.box(0,yR+0.05,-0.33,0.62,0.2,0.24,0xffd23b);
  [-1,1].forEach(function(s){for(var t=-9;t<=9;t+=2){var z=t*0.17,x=halfX(M,z/(L/2),belt-0.27);b.box(s*(x+0.006),belt-0.31,z,0.012,0.08,0.17,0x111);}});}
 if(police){b.box(0,yR,-0.33,1.3,0.07,0.35,0x1a1a1a);
  b.box(0,M.yb-0.05,zbF+0.18,W*0.6,0.5,0.06,0x111);b.box(-0.45,M.yb-0.05,zbF+0.08,0.06,0.5,0.2,0x111);b.box(0.45,M.yb-0.05,zbF+0.08,0.06,0.5,0.2,0x111);}
 // assemblaggio
 g.add(sm.mesh(K.carMat()));K.addB(g,b);
 var lm=lsm.mesh(K.litMat());g.add(lm);out.lights=lm;
 if(lt.chunks.length){var extra=K.addB(g,lt,K.litMat());out.lights2=extra;}
 K.blob(g,W+0.6,L+0.6);K.addBeam(g,out,5,11,L/2);
 if(police){var unit=new THREE.BoxGeometry(1,1,1);out.lL=new THREE.Mesh(unit,new THREE.MeshBasicMaterial({color:0x440000}));out.lR=new THREE.Mesh(unit,new THREE.MeshBasicMaterial({color:0x000044}));
  [out.lL,out.lR].forEach(function(mm,i){mm.scale.set(0.55,0.16,0.3);mm.position.set(i?0.32:-0.32,yR+0.15,-0.33);g.add(mm);});}
 g.userData.model=model;g.userData.hood=[0,prof(M.top,0.6)+0.04,0.6*L/2];
 out.g=g;out.L=L;out.W=W;out.model=model;return out;};
})();
