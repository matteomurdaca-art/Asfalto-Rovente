var G={running:false,paused:false,t:0,keys:{},touch:{x:0,y:0},in:{fwd:0,right:0,run:0,brake:0}};
G.P=64;G.R=14;G.N=6;G.SPAN=G.P*G.N;G.HALF=G.SPAN/2;G.SW=3;G.LANE=3.5;G.HH=23.3;
G.LIM=G.HALF+G.R/2+G.SW; G.MH=G.LIM+10;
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
G.hitStatic=function(x,z,r){
 if(x>G.LIM-r||x<-G.LIM+r||z>G.LIM-r||z<-G.LIM+r)return true;
 var i,s,dx,dz,c;
 for(i=0;i<G.solids.length;i++){s=G.solids[i];dx=x<s.x0?s.x0-x:(x>s.x1?x-s.x1:0);dz=z<s.z0?s.z0-z:(z>s.z1?z-s.z1:0);if(dx*dx+dz*dz<r*r)return true;}
 for(i=0;i<G.circles.length;i++){c=G.circles[i];dx=x-c.x;dz=z-c.z;if(dx*dx+dz*dz<(r+c.r)*(r+c.r))return true;}
 return false;};
G.hitCam=function(x,y,z){
 if(y<0.5)return true;
 var i,s;for(i=0;i<G.solids.length;i++){s=G.solids[i];if(y<s.h+0.4&&x>s.x0-.3&&x<s.x1+.3&&z>s.z0-.3&&z<s.z1+.3)return true;}
 return false;};
// Batch: geometria statica con colori per vertice
function Batch(){this.chunks=[];this._n();}
Batch.prototype._n=function(){this.cur={p:[],n:[],c:[],u:[],i:[],v:0};this.chunks.push(this.cur);};
Batch.prototype.quad=function(a,b,c,d,nx,ny,nz,col,u0,v0,u1,v1){
 var ch=this.cur;if(ch.v>60000){this._n();ch=this.cur;}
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
Batch.prototype.meshes=function(mat){
 var out=[],k,ch,g;
 for(k=0;k<this.chunks.length;k++){ch=this.chunks[k];if(!ch.v)continue;g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(ch.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(ch.n,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(ch.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(ch.u,2));
  g.setIndex(ch.i);g.computeBoundingSphere();out.push(new THREE.Mesh(g,mat));}
 return out;};
G.Batch=Batch;
