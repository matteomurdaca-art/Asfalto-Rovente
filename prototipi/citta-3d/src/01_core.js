var G={running:false,paused:false,t:0,keys:{},touch:{x:0,y:0},in:{fwd:0,right:0,run:0,brake:0}};
G.P=64;G.R=14;G.N=6;G.SPAN=G.P*G.N;G.HALF=G.SPAN/2;G.SW=3;G.LANE=3.5;G.HH=23.3;
G.LIM=G.HALF+G.R/2+G.SW; G.MH=G.LIM+10; G.GATE=7.5; // G.GATE = mezza larghezza del cancello est nelle mura
G.DX=[1,0,-1,0];G.DZ=[0,1,0,-1];G.DA=[Math.PI/2,0,-Math.PI/2,Math.PI];G.LO=[[0,1],[-1,0],[0,-1],[1,0]];
G.mulberry=function(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
G.rng=G.mulberry(20261218);
G.rr=function(a,b){return a+G.rng()*(b-a);};
G.pick=function(a){return a[Math.floor(G.rng()*a.length)];};
G.rrand=function(a,b){return a+Math.random()*(b-a);};
G.rpick=function(a){return a[Math.floor(Math.random()*a.length)];};
G.clamp=function(v,a,b){return v<a?a:(v>b?b:v);};
G.wrap=function(a){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
G.road=function(i){return i*G.P-G.HALF;};
G.blockC=function(i){return(i+.5)*G.P-G.HALF;};
G.col=function(h){return[((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255];};
G.solids=[];G.circles=[];
G.addSolid=function(cx,cz,w,d,h){G.solids.push({x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,h:h});};
G.addCircle=function(x,z,r){G.circles.push({x:x,z:z,r:r});};
// bordo del mondo: restituisce lo spostamento [px,pz] che riporta il cerchio (x,z,r) nell'area ammessa, oppure null.
// Qui c'è solo la città; 14_natura.js lo sostituisce con città + cancello + campagna, lago e mare.
G.wmode=0; // 0 mezzi di terra, 1 barca, 2 persona a nuoto
G.edgePush=function(x,z,r){var L=G.LIM-r,px=0,pz=0;if(x>L)px=L-x;else if(x<-L)px=-L-x;if(z>L)pz=L-z;else if(z<-L)pz=-L-z;return(px||pz)?[px,pz]:null;};
G.hitStatic=function(x,z,r){
 if(G.edgePush(x,z,r))return true;
 var i,s,dx,dz,c;
 for(i=0;i<G.solids.length;i++){s=G.solids[i];dx=x<s.x0?s.x0-x:(x>s.x1?x-s.x1:0);dz=z<s.z0?s.z0-z:(z>s.z1?z-s.z1:0);if(dx*dx+dz*dz<r*r)return true;}
 for(i=0;i<G.circles.length;i++){c=G.circles[i];dx=x-c.x;dz=z-c.z;if(dx*dx+dz*dz<(r+c.r)*(r+c.r))return true;}
 return false;};
G.hitCam=function(x,y,z){
 if(y<0.5)return true;
 var i,s;for(i=0;i<G.solids.length;i++){s=G.solids[i];if(y<s.h+0.4&&x>s.x0-.3&&x<s.x1+.3&&z>s.z0-.3&&z<s.z1+.3)return true;}
 return false;};
// Batch: geometria statica con colori per vertice
// cell>0: la geometria viene divisa in riquadri di cell x cell metri, così la camera disegna solo quelli inquadrati
function Batch(cell){this.chunks=[];this.cell=cell||0;this.cells={};}
Batch.prototype._get=function(x,z){
 var k=this.cell?Math.floor(x/this.cell)+','+Math.floor(z/this.cell):'0',ch=this.cells[k];
 if(!ch||ch.v>60000){ch={p:[],n:[],c:[],u:[],i:[],v:0};this.cells[k]=ch;this.chunks.push(ch);}return ch;};
Batch.prototype.quad=function(a,b,c,d,nx,ny,nz,col,u0,v0,u1,v1){
 var ch=this._get((a[0]+c[0])/2,(a[2]+c[2])/2);
 var k=ch.v;ch.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2]);
 for(var q=0;q<4;q++){ch.n.push(nx,ny,nz);ch.c.push(col[0],col[1],col[2]);}
 ch.u.push(u0,v0,u1,v0,u1,v1,u0,v1);ch.i.push(k,k+1,k+2,k,k+2,k+3);ch.v+=4;};
Batch.prototype.box=function(x,y0,z,w,h,d,hex,tw,th,uo,vo){
 var col=typeof hex==='number'?G.col(hex):hex;var x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y1=y0+h;
 var uw=tw?w/tw:0,ud=tw?d/tw:0,uh=th?h/th:0;uo=uo||0;vo=vo||0;
 this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],1,0,0,col,uo,vo,uo+ud,vo+uh);
 this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],-1,0,0,col,uo,vo,uo+ud,vo+uh);
 this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],0,0,1,col,uo,vo,uo+uw,vo+uh);
 this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],0,0,-1,col,uo,vo,uo+uw,vo+uh);
 this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],0,1,0,col,0.01,0.01,0.02,0.02);};
Batch.prototype.flat=function(x,y,z,w,d,hex){
 var c=G.col(hex);this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],0,1,0,c,0.01,0.01,0.02,0.02);};
// faccia orientata verso l'esterno (c = centro del solido)
Batch.prototype.face=function(p0,p1,p2,p3,c,col,uv){
 var ax=p1[0]-p0[0],ay=p1[1]-p0[1],az=p1[2]-p0[2],bx=p2[0]-p0[0],by=p2[1]-p0[1],bz=p2[2]-p0[2];
 var nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=Math.hypot(nx,ny,nz);
 if(l<1e-9){bx=p3[0]-p0[0];by=p3[1]-p0[1];bz=p3[2]-p0[2];nx=ay*bz-az*by;ny=az*bx-ax*bz;nz=ax*by-ay*bx;l=Math.hypot(nx,ny,nz)||1;}
 nx/=l;ny/=l;nz/=l;
 var mx=(p0[0]+p1[0]+p2[0]+p3[0])/4-c[0],my=(p0[1]+p1[1]+p2[1]+p3[1])/4-c[1],mz=(p0[2]+p1[2]+p2[2]+p3[2])/4-c[2];
 uv=uv||[0.01,0.01,0.02,0.02];
 if(nx*mx+ny*my+nz*mz<0)this.quad(p3,p2,p1,p0,-nx,-ny,-nz,col,uv[0],uv[1],uv[2],uv[3]);
 else this.quad(p0,p1,p2,p3,nx,ny,nz,col,uv[0],uv[1],uv[2],uv[3]);};
// trave tra due punti (sezione t x t2)
Batch.prototype.beam=function(a,b,t,hex,t2){
 var col=typeof hex==='number'?G.col(hex):hex;t2=t2||t;
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)||1;dx/=L;dy/=L;dz/=L;
 var rx=0,ry=1,rz=0;if(Math.abs(dy)>0.9){rx=1;ry=0;}
 var ux=dy*rz-dz*ry,uy=dz*rx-dx*rz,uz=dx*ry-dy*rx,ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;
 var vx=uy*dz-uz*dy,vy=uz*dx-ux*dz,vz=ux*dy-uy*dx;
 var h=t/2,k=t2/2,P=[],i,j;
 [a,b].forEach(function(o){[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(s){P.push([o[0]+ux*h*s[0]+vx*k*s[1],o[1]+uy*h*s[0]+vy*k*s[1],o[2]+uz*h*s[0]+vz*k*s[1]]);});});
 var c=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
 for(i=0;i<4;i++){j=(i+1)%4;this.face(P[i],P[j],P[j+4],P[i+4],c,col);}
 this.face(P[0],P[1],P[2],P[3],c,col);this.face(P[4],P[5],P[6],P[7],c,col);};
// tronco di piramide: base w0 x d0 a y0, cima w1 x d1 (spostata di zo in z) a y0+h; con w1=d1=0 è una guglia
Batch.prototype.taper=function(x,y0,z,w0,d0,w1,d1,h,hex,zo){
 var col=typeof hex==='number'?G.col(hex):hex;zo=zo||0;var y1=y0+h,B=[],T=[],i,j;
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(s){B.push([x+s[0]*w0/2,y0,z+s[1]*d0/2]);T.push([x+s[0]*w1/2,y1,z+zo+s[1]*d1/2]);});
 var c=[x,y0+h*0.4,z+zo*0.4];
 for(i=0;i<4;i++){j=(i+1)%4;this.face(B[i],B[j],T[j],T[i],c,col);}
 if(w1>0.01&&d1>0.01)this.face(T[0],T[1],T[2],T[3],c,col);};
Batch.prototype.spire=function(x,y0,z,w,h,hex){this.taper(x,y0,z,w,w,0,0,h,hex);};
// cilindro lungo l'asse X (ruote)
Batch.prototype.cylX=function(x,y,z,r,len,seg,hex){
 var col=typeof hex==='number'?G.col(hex):hex,c=[x,y,z],i,a0,a1,x0=x-len/2,x1=x+len/2;
 for(i=0;i<seg;i++){a0=i/seg*6.2832;a1=(i+1)/seg*6.2832;
  var y0=y+Math.cos(a0)*r,z0=z+Math.sin(a0)*r,y1=y+Math.cos(a1)*r,z1=z+Math.sin(a1)*r;
  this.face([x0,y0,z0],[x1,y0,z0],[x1,y1,z1],[x0,y1,z1],c,col);
  this.face([x1,y,z],[x1,y0,z0],[x1,y1,z1],[x1,y,z],c,col);
  this.face([x0,y,z],[x0,y0,z0],[x0,y1,z1],[x0,y,z],c,col);}};
// anello sottile nel piano YZ (ruote di bici) con raggi
Batch.prototype.ringX=function(x,y,z,r,t,seg,hex,spokes,shex){
 var i,a0,a1;for(i=0;i<seg;i++){a0=i/seg*6.2832;a1=(i+1)/seg*6.2832;
  this.beam([x,y+Math.cos(a0)*r,z+Math.sin(a0)*r],[x,y+Math.cos(a1)*r,z+Math.sin(a1)*r],t,hex,t*1.6);}
 for(i=0;i<(spokes||0);i++){a0=i/spokes*3.1416;this.beam([x,y+Math.cos(a0)*r,z+Math.sin(a0)*r],[x,y-Math.cos(a0)*r,z-Math.sin(a0)*r],0.015,shex||0x9a9a9a);}};
// decalco piatto con texture completa (pozze di luce)
Batch.prototype.decal=function(x,y,z,w,d,hex){
 var c=typeof hex==='number'?G.col(hex):hex;this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],0,1,0,c,0,0,1,1);};
Batch.prototype.meshes=function(mat){
 var out=[],k,ch,g;
 for(k=0;k<this.chunks.length;k++){ch=this.chunks[k];if(!ch.v)continue;g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(ch.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(ch.n,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(ch.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(ch.u,2));
  g.setIndex(ch.i);g.computeBoundingSphere();out.push(new THREE.Mesh(g,mat));}
 return out;};
G.Batch=Batch;
