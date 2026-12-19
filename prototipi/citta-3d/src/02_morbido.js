// Forme morbide: con batch.soft=1 le scatole diventano scatole smussate con ombreggiatura liscia,
// i tronchi di piramide e le travi diventano forme arrotondate. Usato per personaggi, moto, bici, furgoni.
(function(){
var B=G.Batch.prototype,_box=B.box,_taper=B.taper,_beam=B.beam;
function C3(h){return typeof h==='number'?G.col(h):h;}
// aggiunge una mesh con normali per vertice: P,N array di [x,y,z]; I indici (triangoli); gli indici vengono girati verso l'esterno rispetto alle normali
B.raw=function(P,N,I,col,cx,cz){
 var ch=this._get(cx||P[0][0],cz||P[0][2]),k=ch.v,i,a,b,c,pa,pb,pc,ux,uy,uz,vx,vy,vz,gx,gy,gz,d;
 for(i=0;i<P.length;i++){ch.p.push(P[i][0],P[i][1],P[i][2]);ch.n.push(N[i][0],N[i][1],N[i][2]);ch.c.push(col[0],col[1],col[2]);ch.u.push(0.015,0.015);}
 for(i=0;i<I.length;i+=3){a=I[i];b=I[i+1];c=I[i+2];pa=P[a];pb=P[b];pc=P[c];
  ux=pb[0]-pa[0];uy=pb[1]-pa[1];uz=pb[2]-pa[2];vx=pc[0]-pa[0];vy=pc[1]-pa[1];vz=pc[2]-pa[2];
  gx=uy*vz-uz*vy;gy=uz*vx-ux*vz;gz=ux*vy-uy*vx;
  d=gx*(N[a][0]+N[b][0]+N[c][0])+gy*(N[a][1]+N[b][1]+N[c][1])+gz*(N[a][2]+N[b][2]+N[c][2]);
  if(d<0)ch.i.push(k+a,k+c,k+b);else ch.i.push(k+a,k+b,k+c);}
 ch.v+=P.length;};
// scatola smussata; r = raggio dello spigolo
B.rbox=function(x,y0,z,w,h,d,hex,r){
 var col=C3(hex),H=[w/2,h/2,d/2],Cc=[x,y0+h/2,z],mn=Math.min(H[0],H[1],H[2]),mx=Math.max(H[0],H[1],H[2]);
 // assi arrotondati: scatole lunghe e sottili (arti) vengono arrotondate solo attorno all'asse lungo -> meno poligoni
 var ra=[1,1,1],la=-1,k0;
 for(k0=0;k0<3;k0++)if(H[k0]===mx&&mx>mn*2.3)la=k0;
 if(la>=0)ra[la]=0;
 var mm=mn;if(la>=0){mm=1e9;for(k0=0;k0<3;k0++)if(ra[k0])mm=Math.min(mm,H[k0]);}
 if(r===undefined)r=(la>=0)?mm*0.8:Math.min(mn*0.42,0.03+mn*0.2);
 r=Math.min(r,mm*0.92);
 var P=[],N=[],I=[],a,sg,b,c,i,j,tb,tc,idx0;
 function ticks(ax){if(!ra[ax])return[-1,1];var m=r/H[ax];return[-1,-1+m,1-m,1];}
 for(a=0;a<3;a++)for(sg=-1;sg<=1;sg+=2){
  if(a===1&&sg===-1)continue;
  b=(a+1)%3;c=(a+2)%3;tb=ticks(b);tc=ticks(c);idx0=P.length;
  for(i=0;i<tb.length;i++)for(j=0;j<tc.length;j++){
   var s=[0,0,0];s[a]=sg;s[b]=tb[i];s[c]=tc[j];
   var p=[s[0]*H[0],s[1]*H[1],s[2]*H[2]],q=[0,0,0],n=[0,0,0],l;
   for(var k=0;k<3;k++){if(ra[k]){var lim=H[k]-r;q[k]=Math.max(-lim,Math.min(lim,p[k]));n[k]=p[k]-q[k];}else{q[k]=p[k];n[k]=0;}}
   if(!ra[a])n[a]=sg;
   l=Math.hypot(n[0],n[1],n[2])||1;n[0]/=l;n[1]/=l;n[2]/=l;
   var ex=ra[0]?r:0,ey=ra[1]?r:0,ez=ra[2]?r:0;
   P.push([Cc[0]+q[0]+n[0]*(ra[0]?r:0),Cc[1]+q[1]+n[1]*(ra[1]?r:0),Cc[2]+q[2]+n[2]*(ra[2]?r:0)]);N.push(n);}
  var nb=tb.length,nc=tc.length;
  for(i=0;i<nb-1;i++)for(j=0;j<nc-1;j++){var v0=idx0+i*nc+j;I.push(v0,v0+nc,v0+nc+1,v0,v0+nc+1,v0+1);}}
 this.raw(P,N,I,col,x,z);};
B.box=function(x,y0,z,w,h,d,hex,tw,th,uo,vo){
 if(this.soft&&!tw&&Math.min(w,h,d)>=0.09)return this.rbox(x,y0,z,w,h,d,hex);
 return _box.apply(this,arguments);};
// sezione rettangolare arrotondata: N punti con normali
function rrect(hw,hd,rc,seg){var out=[],corners=[[1,1],[-1,1],[-1,-1],[1,-1]],k,s,a0,a;
 for(k=0;k<4;k++){a0=k*Math.PI/2;for(s=0;s<=seg;s++){a=a0+s/seg*Math.PI/2;var nx=Math.cos(a),nz=Math.sin(a);
  out.push({x:corners[k][0]*0+Math.sign(nx||1)*0,nx:nx,nz:nz,cx:(nx>=0?1:-1)*(hw-rc),cz:(nz>=0?1:-1)*(hd-rc)});}}
 return out;}
B.taper=function(x,y0,z,w0,d0,w1,d1,h,hex,zo){
 if(!this.soft||w1<0.01||d1<0.01||Math.min(w0,d0,w1,d1)<0.05)return _taper.apply(this,arguments);
 var col=C3(hex);zo=zo||0;var seg=3,rr0=Math.min(w0,d0)*0.3,rr1=Math.min(w1,d1)*0.3;
 var s0=rrect(w0/2,d0/2,rr0,seg),s1=rrect(w1/2,d1/2,rr1,seg),n=s0.length,P=[],N=[],I=[],i,y1=y0+h;
 var sx=((w0-w1)/2)/h,sz=((d0-d1)/2)/h;
 function nrm(pt,k){var ny=Math.abs(pt.nx)*sx+Math.abs(pt.nz)*sz,l=Math.hypot(pt.nx,ny,pt.nz)||1;return[pt.nx/l,ny/l,pt.nz/l];}
 for(i=0;i<n;i++){var p0=s0[i];P.push([x+p0.cx+p0.nx*rr0,y0,z+p0.cz+p0.nz*rr0]);N.push(nrm(p0));}
 for(i=0;i<n;i++){var p1=s1[i];P.push([x+p1.cx+p1.nx*rr1,y1,z+zo+p1.cz+p1.nz*rr1]);var nn=nrm(p1);N.push([nn[0]*.8,nn[1]*.8+.6,nn[2]*.8]);}
 // anello superiore ridotto con normale verso l'alto (spalle morbide)
 for(i=0;i<n;i++){var p2=s1[i];P.push([x+(p2.cx+p2.nx*rr1)*0.8,y1+Math.min(0.04,h*0.08),z+zo+(p2.cz+p2.nz*rr1)*0.8]);N.push([0,1,0]);}
 for(i=0;i<n;i++){var j=(i+1)%n;I.push(i,i+n,j+n,i,j+n,j);I.push(n+i,2*n+i,2*n+j,n+i,2*n+j,n+j);}
 var ci=P.length;P.push([x,y1+Math.min(0.04,h*0.08),z+zo]);N.push([0,1,0]);
 for(i=0;i<n;i++)I.push(ci,2*n+i,2*n+(i+1)%n);
 this.raw(P,N,I,col,x,z);};
B.beam=function(a,b,t,hex,t2){
 if(!this.soft||Math.min(t,t2||t)<0.04)return _beam.apply(this,arguments);
 t2=t2||t;var col=C3(hex),dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)||1;dx/=L;dy/=L;dz/=L;
 var rx=0,ry=1,rz=0;if(Math.abs(dy)>0.9){rx=1;ry=0;}
 var ux=dy*rz-dz*ry,uy=dz*rx-dx*rz,uz=dx*ry-dy*rx,ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;
 var vx=uy*dz-uz*dy,vy=uz*dx-ux*dz,vz=ux*dy-uy*dx,P=[],N=[],I=[],S=8,i,k;
 for(k=0;k<2;k++){var o=k?b:a;for(i=0;i<S;i++){var an=i/S*Math.PI*2,c=Math.cos(an),s=Math.sin(an),
  px=o[0]+ux*c*t/2*1.1+vx*s*t2/2*1.1,py=o[1]+uy*c*t/2*1.1+vy*s*t2/2*1.1,pz=o[2]+uz*c*t/2*1.1+vz*s*t2/2*1.1;
  var nx=ux*c/(t/2)+vx*s/(t2/2),ny=uy*c/(t/2)+vy*s/(t2/2),nz=uz*c/(t/2)+vz*s/(t2/2),l=Math.hypot(nx,ny,nz)||1;
  P.push([px,py,pz]);N.push([nx/l,ny/l,nz/l]);}}
 for(i=0;i<S;i++){var j=(i+1)%S;I.push(i,i+S,j+S,i,j+S,j);}
 this.raw(P,N,I,col,(a[0]+b[0])/2,(a[2]+b[2])/2);};
})();
G.softBatch=function(){var b=new G.Batch();if(location.search.indexOf('hard')<0)b.soft=1;return b;};
