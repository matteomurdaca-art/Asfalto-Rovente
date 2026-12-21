// Protagonista dettagliato (uomo o donna) e scelta del personaggio nel menù iniziale
(function(){
var $=function(i){return document.getElementById(i);};
// --- costruttore di superfici morbide: griglie con vertici condivisi, così le normali sono lisce (niente spigoli) ---
var QL=1; // qualità della geometria: 1 = protagonista, meno per i pedoni (meno poligoni)
function Mk(){this.p=[];this.c=[];this.i=[];}
// R righe dall'alto verso il basso, C colonne attorno; fn(u,v) restituisce il punto
Mk.prototype.grid=function(R,C,wrap,fn,hex){
 if(QL<1&&C>6)C=Math.max(6,Math.round(C*QL));
 var base=this.p.length/3,nc=wrap?C:C+1,cc=typeof hex==='number'?G.col(hex):hex,r,c,v;
 for(r=0;r<=R;r++)for(c=0;c<nc;c++){v=fn(r/R,c/C);this.p.push(v[0],v[1],v[2]);this.c.push(cc[0],cc[1],cc[2]);}
 for(r=0;r<R;r++)for(c=0;c<C;c++){var c1=(c+1)%nc,a=base+r*nc+c,b=base+r*nc+c1,d=base+(r+1)*nc+c,e=base+(r+1)*nc+c1;this.i.push(a,d,b,b,d,e);}};
// ellissoide (eventualmente solo una parte: p0..p1 dall'alto verso il basso, t0..t1 attorno partendo dal davanti)
Mk.prototype.ell=function(x,y,z,rx,ry,rz,hex,o){o=o||{};
 var p0=o.p0||0,p1=o.p1===undefined?Math.PI:o.p1,t0=o.t0||0,t1=o.t1===undefined?Math.PI*2:o.t1,full=t1-t0>6.28;
 this.grid(QL<1?Math.max(3,Math.round((o.R||8)*QL)):(o.R||8),o.C||12,full,function(u,v){var ph=p0+(p1-p0)*u,th=t0+(t1-t0)*v,s=Math.sin(ph);return[x+Math.sin(th)*s*rx,y+Math.cos(ph)*ry,z+Math.cos(th)*s*rz];},hex);};
// sezioni ellittiche impilate dall'alto verso il basso: {y,rx,rz,z,w} (w = ondulazione)
Mk.prototype.loft=function(rings,hex,o){o=o||{};var t0=o.t0||0,t1=o.t1===undefined?Math.PI*2:o.t1,full=t1-t0>6.28,cx=o.x||0;
 this.grid(rings.length-1,o.C||14,full,function(u,v){var k=Math.round(u*(rings.length-1)),q=rings[k],th=t0+(t1-t0)*v,w=1+(q.w||0)*Math.sin(th*9);
  return[cx+Math.sin(th)*q.rx*w,q.y,(q.z||0)+Math.cos(th)*q.rz*w];},hex);};
// tubo affusolato tra due punti
Mk.prototype.tube=function(a,b,ra,rb,hex,C){
 var dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)||1;dx/=L;dy/=L;dz/=L;
 var ux=1,uy=0,uz=0;if(Math.abs(dx)>0.9){ux=0;uz=1;}
 var k=ux*dx+uy*dy+uz*dz;ux-=dx*k;uy-=dy*k;uz-=dz*k;var ul=Math.hypot(ux,uy,uz);ux/=ul;uy/=ul;uz/=ul;
 var vx=uy*dz-uz*dy,vy=uz*dx-ux*dz,vz=ux*dy-uy*dx;
 this.grid(1,C||10,true,function(t,s){var r=ra+(rb-ra)*t,th=s*Math.PI*2,cs=Math.cos(th)*r,sn=Math.sin(th)*r;
  return[a[0]+dx*L*t+ux*cs+vx*sn,a[1]+dy*L*t+uy*cs+vy*sn,a[2]+dz*L*t+uz*cs+vz*sn];},hex);};
var _mat=null;function heroMat(){if(!_mat)_mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});return _mat;}
Mk.prototype.mesh=function(){var g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
 g.setIndex(this.i);g.computeVertexNormals();g.computeBoundingSphere();return new THREE.Mesh(g,heroMat());};
function dk(h,f){var c=G.col(h);return[Math.min(1,c[0]*f),Math.min(1,c[1]*f),Math.min(1,c[2]*f)];}
function lum(h){var c=G.col(h);return c[0]*.3+c[1]*.59+c[2]*.11;}
var _blobG=null,_blobM=null;
function blob(g){if(!_blobG){_blobG=new THREE.CircleGeometry(.5,20);_blobG.rotateX(-Math.PI/2);_blobM=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false});}
 var b=new THREE.Mesh(_blobG,_blobM);b.scale.set(.9,1,.75);b.position.y=.05;g.add(b);}

// --- stili di partenza: per ognuno l'aspetto di lui (m) e di lei (f) ---
G.STYLES=[
 {id:'mala',n:'Malavita anni \'20',d:'Completo gessato e cappello d\'epoca',
  m:{top:'jacket',topCol:0x26262c,pin:0x8a8a92,inner:0xeeeae0,tie:0x6e1b1b,legs:'suit',pantsCol:0x26262c,shoes:'oxford',hair:'slick',hairCol:0x0c0a09,hat:'fedora',hatCol:0x17171a,band:0x9e1b1b,mustache:1},
  f:{top:'jacket',topCol:0x26262c,pin:0x8a8a92,inner:0xeeeae0,belt:1,legs:'skirt',pantsCol:0x26262c,shoes:'heel',shoeCol:0x8a1020,hair:'bob',hairCol:0x0c0a09,hat:'cloche',hatCol:0x5a1018,pearls:1}},
 {id:'rapper',n:'Rapper anni \'90',d:'Canotta bianca, catena d\'oro, jeans larghi',
  m:{top:'tank',topCol:0xf4f2ec,trim:0x5b2a86,arms:'bare',legs:'baggy',pantsCol:0x3d5f94,shoes:'sneaker',hair:'short',hairCol:0x14100c,hat:'capback',hatCol:0x5b2a86,chain:1},
  f:{top:'tank',topCol:0xf4f2ec,trim:0x5b2a86,arms:'bare',legs:'baggy',pantsCol:0x3d5f94,shoes:'sneaker',hair:'ponyhigh',hairCol:0x1a1210,hoops:1,chain:1}},
 {id:'pusher',n:'Pusher',d:'Felpa col cappuccio e pantaloni della tuta',
  m:{top:'hoodie',topCol:0x2e3138,legs:'track',pantsCol:0x16171b,stripe:0xeeeeee,shoes:'sneaker',hair:'short',hairCol:0x14100c,hat:'hood'},
  f:{top:'hoodie',topCol:0x3a3440,legs:'track',pantsCol:0x16171b,stripe:0xeeeeee,shoes:'sneaker',hair:'long',hairCol:0x2a1a12,hat:'hood'}},
 {id:'broker',n:'Broker',d:'Completo chiaro, cravatta, capelli corti',
  m:{top:'jacket',topCol:0xc9c2b0,inner:0xf4f2ec,tie:0x1d3e78,legs:'suit',pantsCol:0xc9c2b0,shoes:'oxford',shoeCol:0x4a2c1a,hair:'short',hairCol:0x4a3020},
  f:{top:'jacket',topCol:0xc9c2b0,inner:0xf4f2ec,belt:0,legs:'skirt',pantsCol:0xc9c2b0,shoes:'heel',shoeCol:0x15110f,hair:'bun',hairCol:0xa8844a}},
 {id:'fuggitivo',n:'Fuggitivo',d:'Tutto arancione, braccia muscolose e tatuate',
  m:{top:'tank',topCol:0xe8681c,legs:'jump',pantsCol:0xe8681c,shoes:'boot',hair:'shaved',arms:'bare',muscle:1,tattoo:1},
  f:{top:'tank',topCol:0xe8681c,legs:'jump',pantsCol:0xe8681c,shoes:'boot',hair:'pony',hairCol:0x2a1a12,arms:'bare',muscle:1,tattoo:1}}];
G.styleById=function(id){for(var i=0;i<G.STYLES.length;i++)if(G.STYLES[i].id===id)return G.STYLES[i];return G.STYLES[0];};
// anelli del busto: rx/rz crescono di "bulk", tagliati tra yTop e yBot
var RM=[[1.46,.08,.07],[1.44,.17,.1],[1.41,.25,.115],[1.34,.27,.13],[1.22,.245,.135],[1.08,.215,.13],[.92,.2,.127],[.74,.205,.13],[.6,.21,.133]];
var RF=[[1.44,.06,.055],[1.42,.15,.085],[1.39,.215,.1],[1.32,.215,.11],[1.2,.18,.122],[1.12,.16,.112],[1.06,.145,.1],[.96,.135,.095],[.88,.16,.11],[.8,.175,.12],[.7,.18,.122]];
function rings(F,top,bot,bulk,w){var R=F?RF:RM,out=[],i;
 function at(y){for(var k=0;k<R.length-1;k++){var a=R[k],b=R[k+1];if(y<=a[0]&&y>=b[0]){var t=(a[0]-y)/(a[0]-b[0]);return[y,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}}var l=y>R[0][0]?R[0]:R[R.length-1];return[y,l[1],l[2]];}
 var pts=[at(top)];for(i=0;i<R.length;i++)if(R[i][0]<top-.005&&R[i][0]>bot+.005)pts.push(R[i]);pts.push(at(bot));
 for(i=0;i<pts.length;i++)out.push({y:pts[i][0],rx:pts[i][1]+bulk,rz:pts[i][2]+bulk*.8,w:w||0});return out;}
// righe verticali (gessato) che seguono la forma degli anelli
function pinstripes(m,rs,n,col,from,to){for(var k=0;k<n;k++){var th=from+(to-from)*(k+.5)/n;
 for(var i=0;i<rs.length-1;i++){var a=rs[i],b=rs[i+1];m.tube([Math.sin(th)*a.rx*1.012,a.y,Math.cos(th)*a.rz*1.012],[Math.sin(th)*b.rx*1.012,b.y,Math.cos(th)*b.rz*1.012],.0032,.0032,col,4);}}}
function loop(m,pts,r,col,closed){for(var i=0;i<pts.length-(closed?0:1);i++)m.tube(pts[i],pts[(i+1)%pts.length],r,r,col,5);}

// --- il protagonista: o.gender 'm'/'f', o.style (id), o.shirt e o.pants (colori dei vestiti comprati, facoltativi) ---
G.people=[];
G.makeHero=function(o){
 var F=o.gender==='f',st=G.styleById(o.style),S=o.spec||(F?st.f:st.m),PI=Math.PI;QL=o.q||1;
 var g=new THREE.Group(),lL=new THREE.Group(),lR=new THREE.Group(),aL=new THREE.Group(),aR=new THREE.Group();
 var sk=o.skin||(F?0xe3b08c:0xd9a37c),jac=o.shirt||S.topCol,pa=o.pants||S.pantsCol,ha=S.hairCol||0x15110e;
 var inner=S.inner||(lum(jac)>.55?0x15151a:0xeeeae0),dark=dk(jac,.6),ink=0x1c3236,gold=0xd9a838;
 var bulk={jersey:.05,puffer:.045,hoodie:.02,tank:S.muscle?.012:0}[S.top]||0;
 var hx=.105,sx=(F?.245:.285)+bulk*.9;
 lL.position.set(-hx,.75,0);lR.position.set(hx,.75,0);aL.position.set(-sx,1.39,0);aR.position.set(sx,1.39,0);
 // gambe: coscia (m) e stinco con piede (n, incernierato al ginocchio)
 var KY=-.37,EY=-.3;
 [lL,lR].forEach(function(l,i){var m=new Mk(),n=new Mk(),sd=i?1:-1,L=S.legs,f=F?.9:1,r0=.088*f,r1=.076*f,r2=.068*f;
  if(L==='skirt'){var stc=0x2a2024;m.tube([0,.05,0],[0,-.36,.01],.085,.06,stc);m.ell(0,-.36,.01,.06,.06,.06,stc,{R:5,C:8});n.tube([0,-.36,.01],[0,-.66,-.01],.06,.04,stc);}
  else{if(L==='baggy'){r0=.1*f;r1=.1*f;r2=.098*f;}else if(L==='track'){r0=.084*f;r1=.068*f;r2=.056*f;}
   m.tube([0,-.02,0],[0,-.37,.01],r0,r1,pa);m.ell(0,-.37,.01,r1,r1*.9,r1*1.02,pa,{R:5,C:8});n.tube([0,-.37,.01],[0,-.64,0],r1,r2,pa);
   if(L==='baggy'){n.ell(0,-.62,.01,r2*1.05,.035,r2*1.08,dk(pa,.85),{R:4,C:10});}
   if(L==='track'){n.tube([0,-.6,0],[0,-.65,0],r2*.85,r2*.8,dk(pa,.8),8);
    [-.018,.018].forEach(function(dz){m.tube([sd*(r0+.002),-.02,dz],[sd*(r1+.002),-.37,.01+dz],.006,.006,S.stripe,4);n.tube([sd*(r1+.002),-.37,.01+dz],[sd*(r2*.9+.002),-.6,dz],.006,.006,S.stripe,4);});}
   if(S.pin){var rs=[{y:-.02,rx:r0,rz:r0},{y:-.37,rx:r1,rz:r1},{y:-.64,rx:r2,rz:r2}];pinstripes(m,[rs[0],rs[1]],7,S.pin,0,PI*2);pinstripes(n,[rs[1],rs[2]],7,S.pin,0,PI*2);}}
  var sh=S.shoes,sc=S.shoeCol;
  if(sh==='heel'){sc=sc||0x8a1020;n.ell(0,-.68,.035,.045,.04,.105,sc);n.tube([0,-.69,-.045],[0,-.75,-.055],.018,.012,sc,6);n.tube([0,-.70,.06],[0,-.745,.1],.03,.02,sc,6);}
  else if(sh==='sneaker'){n.ell(0,-.695,.045,.075,.058,.15,0xf2f2f0);n.ell(0,-.735,.045,.078,.02,.155,dk(0xf2f2f0,.75),{R:4});n.ell(sd*.05,-.69,.05,.03,.03,.08,S.trim||S.stripe||0x222,{R:4,C:6});n.ell(0,-.66,-.02,.06,.04,.06,0xf2f2f0,{R:4,C:8});}
  else if(sh==='boot'){n.tube([0,-.6,0],[0,-.7,.01],.07,.072,0x2a2018,10);n.ell(0,-.7,.045,.07,.05,.14,0x2a2018);n.ell(0,-.737,.045,.072,.018,.145,0x0c0a08,{R:4});}
  else{sc=sc||0x121010;n.ell(0,-.7,.04,.062,.05,.135,sc);n.ell(0,-.735,.04,.064,.018,.14,0x050505,{R:4});n.ell(0,-.685,.11,.045,.03,.05,dk(sc,1.6),{R:5,C:8});}
  l.add(m.mesh());var kn=new THREE.Group();kn.position.set(0,KY,0);var nm=n.mesh();nm.position.y=-KY;kn.add(nm);l.add(kn);l.userData.joint=kn;});
 // braccia (la mano è a -0.62 dalla spalla, dove le armi la cercano): braccio (m) e avambraccio con mano (n, incernierato al gomito)
 [aL,aR].forEach(function(a,i){var m=new Mk(),n=new Mk(),f=F?.84:1,sd=i?1:-1,A=S.arms||'sleeve';
  if(S.muscle)f*=F?1.08:1.18;
  var up=A==='bare'?sk:jac,lo=(A==='bare'||A==='tee')?sk:jac,wide=(S.top==='jersey'||S.top==='puffer')?1.3:S.top==='hoodie'?1.1:1;
  m.ell(0,-.01,0,.07*f*wide,.075*f,.078*f*wide,up,{R:6,C:10});
  m.tube([0,0,0],[0,-.3,0],.074*f*wide,.062*f*wide,up);
  if(S.muscle)m.ell(0,-.17,.02,.06*f,.085,.065*f,sk,{R:6,C:10});
  m.ell(0,-.3,0,.062*f,.06*f,.063*f,lo,{R:5,C:8});
  if(A==='tee'){m.tube([0,-.27,0],[0,-.31,0],.08*f*wide,.085*f*wide,S.trim||dark,10);}
  n.tube([0,-.3,0],[0,-.54,.03],.062*f,.05*f,lo);
  if(A==='sleeve'){var cf=S.top==='hoodie'||S.top==='puffer'?dk(jac,.75):dark;n.tube([0,-.47,.022],[0,-.54,.03],.066*f,.058*f,cf);
   if(S.top==='jacket'&&!F)n.tube([0,-.53,.03],[0,-.565,.032],.047,.046,inner,8);
   if(S.pin)pinstripes(m,[{y:0,rx:.074*f,rz:.074*f},{y:-.3,rx:.062*f,rz:.062*f}],6,S.pin,0,PI*2);}
  if(S.tattoo){[[-.08],[-.12]].forEach(function(y){m.tube([0,y[0],0],[0,y[0]-.02,0],.077*f,.076*f,ink,10);});
   m.ell(sd*.05*f,-.2,.035,.02,.04,.03,ink,{R:4,C:6});n.ell(sd*.03,-.4,.045,.025,.05,.02,ink,{R:4,C:6});n.ell(-sd*.035,-.45,.03,.018,.035,.02,ink,{R:4,C:6});
   n.tube([0,-.5,.025],[0,-.52,.028],.055*f,.054*f,ink,10);}
  if(S.chain||st.id==='broker')n.tube([0,-.545,.03],[0,-.57,.031],(F?.042:.05)*(S.muscle?1.1:1),.045,st.id==='broker'?0x9a9aa2:gold,8);
  n.ell(0,-.615,.035,.036*f,.06*Math.min(f,1),.048*f,sk,{R:6,C:10});n.ell(-sd*.03*f,-.595,.06,.016,.03,.018,sk,{R:4,C:6});
  a.add(m.mesh());var el=new THREE.Group();el.position.set(0,EY,0);var nm=n.mesh();nm.position.y=-EY;el.add(nm);a.add(el);a.userData.joint=el;});
 // busto
 var b=new Mk(),T=S.top,yb=F?.8:.64;
 if(T==='jacket'){
  var rj=rings(F,F?1.44:1.46,F?.78:.6,0);b.loft(rj,jac);if(S.pin)pinstripes(b,rj,26,S.pin,PI*.12,PI*1.88);
  if(F){if(S.belt){b.loft([{y:.97,rx:.142,rz:.103},{y:.92,rx:.145,rz:.106}],0x161214,{C:16});b.ell(0,.945,.107,.026,.026,.01,gold,{R:4,C:8});}
   b.ell(0,1.32,.096,.045,.09,.018,inner,{R:5,C:8});
   [-1,1].forEach(function(s){b.tube([s*.085,1.4,.085],[s*.02,1.16,.115],.02,.012,dark,6);b.ell(s*.045,1.06,.1,.011,.011,.008,0x111111,{R:3,C:6});b.ell(s*.045,1.0,.097,.011,.011,.008,0x111111,{R:3,C:6});});}
  else{[-1,1].forEach(function(s){b.tube([s*.115,1.42,.1],[s*.03,1.12,.138],.024,.014,dark,6);b.ell(s*.13,.9,.12,.06,.012,.02,dark,{R:3,C:8});});
   b.ell(0,1.31,.127,.062,.14,.018,inner,{R:6,C:8});
   if(S.tie){b.ell(0,1.25,.147,.024,.15,.006,S.tie,{R:6,C:8});b.ell(0,1.42,.12,.022,.02,.018,S.tie,{R:4,C:6});}
   b.ell(0,1.07,.139,.012,.012,.008,0x111111,{R:3,C:6});b.ell(0,.97,.136,.012,.012,.008,0x111111,{R:3,C:6});
   b.ell(.13,1.25,.135,.03,.012,.01,0xeeeae0,{R:3,C:6});
   b.loft([{y:1.5,rx:.068,rz:.064},{y:1.43,rx:.085,rz:.078}],inner,{C:12});}}
 else if(T==='hoodie'){var rh=rings(F,F?1.44:1.46,F?.72:.62,bulk);b.loft(rh,jac);var hb=rh[rh.length-1];
  b.loft([{y:hb.y+.05,rx:hb.rx+.004,rz:hb.rz+.004},{y:hb.y,rx:hb.rx+.002,rz:hb.rz+.002}],dk(jac,.75),{C:16});
  b.ell(0,F?.86:.8,(F?.12:.15)+bulk*.8-.01,F?.11:.13,.07,.02,dk(jac,.88),{R:5,C:10});
  [-1,1].forEach(function(s){b.tube([s*.04,1.46,F?.09:.1],[s*.045,1.27,(F?.12:.15)+bulk*.8],.006,.006,0xe8e8e8,4);});}
 else if(T==='jersey'||T==='puffer'){var rp=rings(F,F?1.44:1.46,F?.74:.52,bulk,T==='puffer'?0:.006);b.loft(rp,jac);
  for(var q=1;q<rp.length-1;q++)if(T==='puffer'||q%3===0)b.loft([{y:rp[q].y+.008,rx:rp[q].rx+.004,rz:rp[q].rz+.004},{y:rp[q].y-.008,rx:rp[q].rx+.004,rz:rp[q].rz+.004}],T==='puffer'?dk(jac,.78):S.trim,{C:18});
  var rl=rp[rp.length-1];b.loft([{y:rl.y+.04,rx:rl.rx+.003,rz:rl.rz+.003},{y:rl.y,rx:rl.rx+.002,rz:rl.rz+.002}],S.trim,{C:18});
  if(T==='puffer')b.loft([{y:1.53,rx:.085,rz:.08},{y:1.41,rx:.13,rz:.11}],jac,{C:14});
  else b.loft([{y:1.47,rx:.09,rz:.085},{y:1.42,rx:.11,rz:.1}],S.trim,{C:14});}
 else if(T==='tee'||T==='shirt'){var rs2=rings(F,F?1.44:1.46,F?.72:.62,bulk);b.loft(rs2,jac);
  b.loft([{y:1.5,rx:.07,rz:.066},{y:1.452,rx:.088,rz:.08}],dk(jac,.8),{C:12});
  if(T==='shirt'&&!F){for(var k2=0;k2<3;k2++)b.ell(0,1.3-k2*.14,.131+k2*.001,.01,.01,.008,dk(jac,.6),{R:3,C:6});}}
 else if(T==='tank'){var top=rings(F,F?1.44:1.46,F?1.3:1.32,0);b.loft(top,sk);
  var J=S.legs==='jump',rt=rings(F,F?1.37:1.39,J?(F?.92:.94):(F?.76:.62),J?bulk:bulk+.015);rt[0].rx*=.62;b.loft(rt,jac);
  [-1,1].forEach(function(s){b.tube([s*(F?.07:.09),1.37,.06],[s*(F?.1:.12),1.44,0],.022,.02,jac,5);b.tube([s*(F?.07:.09),1.37,-.06],[s*(F?.1:.12),1.44,0],.022,.02,jac,5);});
  if(J){var rj2=rings(F,.97,yb-.04,bulk+.008);b.loft(rj2,pa);
  // maniche della tuta legate in vita
  var wr=rj2[0].rx+.02,wz=rj2[0].rz+.02,wy=rj2[0].y-.03,pts=[];for(var k=0;k<16;k++){var th=k/16*PI*2;pts.push([Math.sin(th)*wr,wy,Math.cos(th)*wz]);}
  loop(b,pts,.035,dk(pa,.9),true);b.ell(0,wy-.01,wz+.01,.05,.04,.035,dk(pa,.85),{R:5,C:8});
  [-1,1].forEach(function(s){b.tube([s*.03,wy-.02,wz],[s*.07,wy-.24,wz+.02],.035,.03,dk(pa,.9),8);});}}
 // fianchi e gonna
 if(S.legs==='skirt')b.loft([{y:.9,rx:.16,rz:.113,w:.02},{y:.75,rx:.19,rz:.135,w:.03},{y:.6,rx:.215,rz:.16,w:.04},{y:.48,rx:.235,rz:.18,w:.05}],pa,{C:18});
 else if(S.legs!=='jump'){var hp=S.legs==='baggy'?.03:0;b.loft([{y:T==='tank'?(F?.74:.66):yb+.08,rx:(F?.16:.175)+hp,rz:(F?.11:.11)+hp},{y:.6,rx:(F?.17:.17)+hp,rz:.108+hp}],pa);}
 if(S.pin&&S.legs==='skirt')pinstripes(b,[{y:.9,rx:.16,rz:.113},{y:.75,rx:.19,rz:.135},{y:.6,rx:.215,rz:.16},{y:.48,rx:.235,rz:.18}],22,S.pin,0,PI*2);
 // collo e testa
 var hr=F?[.104,.127,.116]:[.115,.135,.125],hy=1.64;
 b.tube([0,1.42,0],[0,1.56,.0],(F?.05:.058)*(S.muscle?1.15:1),F?.046:.054,sk);
 b.ell(0,hy,0,hr[0],hr[1],hr[2],sk,{R:10,C:16});
 b.ell(0,1.575,.015,F?.075:.09,F?.055:.066,F?.09:.1,sk,{R:6,C:12});
 b.ell(-hr[0]+.003,1.645,-.005,.018,.034,.026,dk(sk,.9),{R:4,C:6});b.ell(hr[0]-.003,1.645,-.005,.018,.034,.026,dk(sk,.9),{R:4,C:6});
 var ez=hr[2]-.013;
 [-1,1].forEach(function(s){b.ell(s*.04,1.662,ez,.022,.013,.012,0xf0ece2,{R:4,C:8});b.ell(s*.04,1.662,ez+.011,.0105,.0115,.004,F?0x2a3a24:0x1e140e,{R:3,C:8});
  b.tube([s*.068,1.69,ez+.002],[s*.018,1.695,ez+.012],.008,.007,S.hair==='shaved'?0x2a1e16:ha,5);
  if(F)b.tube([s*.062,1.675,ez+.008],[s*.018,1.676,ez+.014],.005,.004,0x0a0606,5);
  else if(S.hair!=='shaved')b.ell(s*.1,1.615,.03,.012,.035,.025,ha,{R:4,C:6});});
 b.ell(0,1.63,hr[2]-.002,F?.015:.019,F?.028:.033,F?.02:.024,dk(sk,.93),{R:5,C:8});
 if(F)b.ell(0,1.583,.098,.03,.009,.016,0xa3142a,{R:4,C:8});else b.ell(0,1.584,.108,.03,.006,.012,dk(sk,.55),{R:3,C:8});
 if(S.mustache){b.tube([-.04,1.598,.112],[0,1.606,.122],.009,.007,ha,6);b.tube([.04,1.598,.112],[0,1.606,.122],.009,.007,ha,6);}
 if(F&&!S.hoops){b.ell(-.104,1.595,0,.011,.011,.011,S.pearls?0xf0ece0:gold,{R:3,C:6});b.ell(.104,1.595,0,.011,.011,.011,S.pearls?0xf0ece0:gold,{R:3,C:6});}
 if(S.hoops)[-1,1].forEach(function(s){var p=[];for(var k=0;k<10;k++){var t=k/10*PI*2;p.push([s*.108,1.56+Math.cos(t)*.035,Math.sin(t)*.035]);}loop(b,p,.005,gold,true);});
 if(S.pearls){var pp=[];for(var k=0;k<18;k++){var t=k/18*PI*2,fr=Math.max(0,Math.cos(t));b.ell(Math.sin(t)*.085,1.43-.05*fr*fr,Math.cos(t)*(.075+.03*fr),.012,.012,.012,0xf0ece0,{R:3,C:6});}}
 if(S.chain){var cp=[];for(var k=0;k<22;k++){var t=k/22*PI*2,fr=Math.max(0,Math.cos(t));cp.push([Math.sin(t)*(F?.1:.12),1.45-(F?.12:.17)*fr*fr,Math.cos(t)*((F?.09:.11)+(F?.07:.09)*fr)]);}
  loop(b,cp,.011,gold,true);b.ell(0,F?1.3:1.25,F?.17:.215,.035,.04,.012,gold,{R:5,C:8});}
 // capelli
 var H=S.hair;
 if(H==='shaved')b.ell(0,1.66,-.005,hr[0]+.003,hr[1]*.82,hr[2]+.003,dk(sk,.72),{R:8,C:14,p1:PI*.58});
 else if(H==='long'||H==='bob'){b.ell(0,1.68,-.008,.118,.108,.128,ha,{R:8,C:14,p1:PI*.62});b.ell(-.03,1.735,.065,.085,.035,.07,ha,{R:5,C:10});
  if(H==='long')b.loft([{y:1.7,rx:.124,rz:.13,z:-.008,w:.01},{y:1.6,rx:.132,rz:.13,z:-.02,w:.02},{y:1.5,rx:.14,rz:.12,z:-.035,w:.035},{y:1.42,rx:.135,rz:.1,z:-.045,w:.04},{y:1.39,rx:.1,rz:.07,z:-.05,w:.03}],ha,{t0:PI*.33,t1:PI*1.67,C:16});
  else{b.loft([{y:1.7,rx:.124,rz:.13,z:-.008},{y:1.6,rx:.13,rz:.128,z:-.015},{y:1.56,rx:.12,rz:.115,z:-.02}],ha,{t0:PI*.3,t1:PI*1.7,C:16});b.ell(.02,1.725,.08,.09,.03,.05,dk(ha,3.5),{R:4,C:8});}}
 else if(F){b.ell(0,1.68,-.008,.118,.108,.128,ha,{R:8,C:14,p1:PI*.62});b.ell(-.03,1.735,.065,.085,.03,.07,ha,{R:5,C:10});
  if(H==='bun')b.ell(0,1.68,-.14,.06,.055,.05,ha,{R:6,C:10});
  if(H==='pony'){b.ell(0,1.66,-.13,.03,.03,.03,0x222,{R:4,C:6});b.tube([0,1.66,-.14],[0,1.42,-.18],.04,.018,ha,8);}
  if(H==='ponyhigh'){b.ell(0,1.78,-.06,.035,.03,.035,gold,{R:4,C:6});b.tube([0,1.79,-.07],[0,1.55,-.2],.045,.02,ha,8);}}
 else{b.ell(0,1.675,-.012,.121,.1,.129,ha,{R:8,C:14,p1:PI*.6});b.ell(0,1.645,-.012,.119,.11,.128,ha,{R:6,C:12,p0:PI*.3,p1:PI*.75,t0:PI*.6,t1:PI*1.4});
  if(H==='slick'){b.ell(.01,1.745,.01,.09,.03,.1,dk(0xffffff,.35),{R:4,C:8});b.tube([-.04,1.77,.1],[-.05,1.77,-.08],.004,.004,0x000000,4);}}
 // cappelli
 var hc=S.hatCol||0x17171a,ht=o.noHat?null:S.hat;
 if(ht==='fedora'){b.ell(0,1.765,0,.215,.012,.2,hc,{R:4,C:20});
  b.loft([{y:1.893,rx:0,rz:0},{y:1.895,rx:.05,rz:.045},{y:1.885,rx:.105,rz:.095},{y:1.86,rx:.12,rz:.113},{y:1.76,rx:.128,rz:.122}],hc,{C:16});
  b.loft([{y:1.815,rx:.129,rz:.123},{y:1.775,rx:.133,rz:.127}],S.band||0x9e1b1b,{C:16});}
 else if(ht==='cloche'){b.ell(0,1.695,-.005,.128,.12,.138,hc,{R:8,C:16,p1:PI*.56});
  b.loft([{y:1.69,rx:.13,rz:.14},{y:1.66,rx:.155,rz:.16}],hc,{C:18});b.loft([{y:1.735,rx:.124,rz:.134},{y:1.71,rx:.127,rz:.137}],0x111111,{C:16});b.ell(.1,1.72,.06,.025,.03,.01,0xd9c9a0,{R:4,C:6});}
 else if(ht==='cap'){b.ell(0,1.7,-.005,.125,.11,.135,hc,{R:7,C:14,p1:PI*.55});b.ell(0,1.725,.16,.085,.008,.07,hc,{R:3,C:12});}
 else if(ht==='capback'){b.ell(0,1.7,-.005,.125,.11,.135,hc,{R:7,C:14,p1:PI*.55});b.ell(0,1.72,-.17,.085,.008,.07,hc,{R:3,C:12});b.ell(0,1.818,-.005,.015,.01,.015,S.trim||0x111,{R:3,C:6});}
 else if(ht==='hood'){var hk=[hr[0]*1.38,hr[1]*1.3,hr[2]*1.35];
  b.ell(0,1.665,-.025,hk[0],hk[1],hk[2],jac,{R:9,C:16,p1:PI*.9,t0:PI*.3,t1:PI*1.7});
  b.loft([{y:1.56,rx:.15,rz:.14,z:-.02},{y:1.42,rx:F?.17:.2,rz:.13,z:-.01}],jac,{t0:PI*.25,t1:PI*1.75,C:14});}
 var tm=b.mesh(),tg=new THREE.Group();tg.position.y=.78;tm.position.y=-.78;tg.add(tm);g.add(tg);g.add(lL,lR,aL,aR);blob(g);QL=1;
 var P={g:g,legL:lL,legR:lR,armL:aL,armR:aR,kneeL:lL.userData.joint,kneeR:lR.userData.joint,elbL:aL.userData.joint,elbR:aR.userData.joint,torso:tg,ph:Math.random()*6.28,hero:true,idleT:Math.random()*10,baseAy:1.39};
 G.people.push(P);return P;};

// testi della storia al maschile o al femminile: "{o|a}" diventa "o" per lui, "a" per lei
G.gtxt=function(s){var f=G.pl.gender==='f';return String(s).replace(/\{([^|{}]*)\|([^|{}]*)\}/g,function(_,m,w){return f?w:m;});};
G.pl.gender='m';G.pl.style='mala';

// --- scelta del personaggio: uomo o donna, poi lo stile ---
var css=document.createElement('style');
css.textContent='#pick{position:fixed;inset:0;background:rgba(6,6,10,.94);display:none;flex-direction:column;align-items:center;justify-content:safe center;gap:10px;z-index:12;padding:10px;box-sizing:border-box;text-align:center;overflow-y:auto;touch-action:pan-y}'+
 '#pick h2{margin:0;font-size:22px;letter-spacing:1px}#pickSex{display:flex;gap:0;border:2px solid #666;border-radius:12px;overflow:hidden;flex:none}'+
 '#pickSex button{border-radius:0;background:#26262e;min-width:120px;font-size:18px;padding:9px 16px}#pickSex button.on{background:#e63946}'+
 '#pickRow{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;max-width:980px;flex:none}'+
 '#pick .pc{background:#1b1b22;border:2px solid #444;border-radius:12px;padding:5px 5px 7px;width:min(30vw,17.5vw + 40px,170px);display:flex;flex-direction:column;align-items:center;gap:3px;color:#fff}'+
 '#pick .pc img{width:100%;aspect-ratio:3/4;object-fit:contain;background:radial-gradient(ellipse at 50% 40%,#3a3440,#121216 75%);border-radius:8px}'+
 '#pick .pc b{font-size:15px}#pick .pc small{font-size:11px;opacity:.75;line-height:1.2}'+
 '#pick .pc.on{border-color:#e63946;background:#2a1a1e}#pickBtns{display:flex;gap:10px;flex:none}#pickGo{min-width:170px;font-size:19px}#pickBack{background:#444}'+
 '@media (max-height:500px){#pick .pc{width:min(17vw,140px)}#pick .pc small{display:none}#pick h2{display:none}}';
document.head.appendChild(css);
var pk=document.createElement('div');pk.id='pick';
pk.innerHTML='<h2>Scegli il personaggio</h2><div id="pickSex"><button id="pickM">Uomo</button><button id="pickF">Donna</button></div><div id="pickRow"></div>'+
 '<div id="pickBtns"><button id="pickBack">Indietro</button><button id="pickGo">Inizia &#9654;</button></div>';
document.body.appendChild(pk);
var row=pk.querySelector('#pickRow'),cards={};
G.STYLES.forEach(function(s){var c=document.createElement('button');c.className='pc';c.innerHTML='<img alt=""><b></b><small></small>';
 c.querySelector('b').textContent=s.n;c.querySelector('small').textContent=s.d;c.onclick=function(){sel.style=s.id;refresh();};row.appendChild(c);cards[s.id]=c;});
// ritratto del personaggio disegnato una volta con il motore 3D
var shots={};
function portrait(gender,style,k,yaw){k=k||1;var key=gender+style+k+(yaw||'');
 if(shots[key])return shots[key];
 var R=G.renderer;if(!R)return '';
 var W=180*k,H=240*k,sc=new THREE.Scene();
 sc.add(new THREE.HemisphereLight(0xbfc6d8,0x2a2226,.75));
 var d1=new THREE.DirectionalLight(0xffe2b8,.9);d1.position.set(2,3,4);sc.add(d1);
 var d2=new THREE.DirectionalLight(0x6a7cff,.45);d2.position.set(-3,1.5,-2);sc.add(d2);
 var p=G.makeHero({gender:gender,style:style});p.g.rotation.y=yaw===undefined?-.35:yaw;p.armL.rotation.x=.12;p.armR.rotation.x=-.1;p.legL.rotation.x=.12;p.legR.rotation.x=-.1;sc.add(p.g);
 var cam=new THREE.PerspectiveCamera(30,W/H,.1,50);cam.position.set(0,1.15,4.3);cam.lookAt(0,.98,0);
 var rt=new THREE.WebGLRenderTarget(W,H),buf=new Uint8Array(W*H*4),oc=new THREE.Color(),oa=R.getClearAlpha();R.getClearColor(oc);
 try{R.setRenderTarget(rt);R.setClearColor(0x000000,0);R.clear();R.render(sc,cam);R.readRenderTargetPixels(rt,0,0,W,H,buf);}
 finally{R.setRenderTarget(null);R.setClearColor(oc,oa);rt.dispose();}
 var cv=document.createElement('canvas');cv.width=W;cv.height=H;var cx=cv.getContext('2d'),im=cx.createImageData(W,H);
 for(var y=0;y<H;y++)im.data.set(buf.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);
 cx.putImageData(im,0,0);shots[key]=cv.toDataURL();return shots[key];}
G.heroPortrait=portrait;
var sel={gender:'m',style:'mala'};
function refresh(){$('pickM').className=sel.gender==='m'?'on':'';$('pickF').className=sel.gender==='f'?'on':'';
 G.STYLES.forEach(function(s){var c=cards[s.id];c.className='pc'+(sel.style===s.id?' on':'');try{c.querySelector('img').src=portrait(sel.gender,s.id);}catch(e){}});}
function showPick(){sel.gender=G.pl.gender||'m';sel.style=G.pl.style||'mala';pk.style.display='flex';refresh();$('pickGo').focus();}
$('pickM').onclick=function(){sel.gender='m';refresh();};$('pickF').onclick=function(){sel.gender='f';refresh();};
$('pickGo').onclick=function(){pk.style.display='none';G.pl.gender=sel.gender;G.pl.style=sel.style;G.startGame(false);};
$('pickBack').onclick=function(){pk.style.display='none';};
// "Nuova partita" apre la scelta; "Riprova" dopo l'arresto riparte con lo stesso personaggio
var _show=G.showMenu;G.showMenu=function(mode,extra){G.menuMode=mode;pk.style.display='none';return _show.apply(this,arguments);};
$('bNew').onclick=function(){if(G.menuMode==='dead')G.startGame(false);else showPick();};
// sui mezzi a due ruote e sulle tavole il guidatore resta il protagonista, con genere e stile scelti
function limbs(gr){return gr.children.filter(function(c){return c.type==='Group';});}
function dressRider(c){
 if(!c||!c.rider||c._origRider)return;
 var old=c.rider,par=old.parent;if(!par)return;
 var pl=G.pl,o=G.OUTFITS&&G.OUTFITS[pl.outfit]||{},helmet=c.kind==='moto';
 var h=G.makeHero({gender:pl.gender,style:pl.style,shirt:o.shirt,pants:o.pants,noHat:helmet});
 h.g.position.copy(old.position);h.g.rotation.copy(old.rotation);h.g.visible=old.visible;
 var op=c.riderP,ol=op&&op.legL?[op.legL,op.legR,op.armL,op.armR]:limbs(old),nl=[h.legL,h.legR,h.armL,h.armR];
 for(var i=0;i<4&&i<ol.length;i++){nl[i].rotation.copy(ol[i].rotation);}
 // il casco della moto: le parti aggiunte dopo l'ombra del pedone
 var kids=old.children,bi=-1;for(i=0;i<kids.length;i++)if(kids[i].material&&kids[i].material.transparent){bi=i;break;}
 if(bi>=0)for(i=bi+1;i<kids.length;i++)if(kids[i].type==='Mesh')h.g.add(kids[i].clone());
 par.remove(old);par.add(h.g);
 c._origRider={g:old,p:c.riderP};c.rider=h.g;c.riderP=h;}
function undressRider(c){
 if(!c||!c._origRider)return;var o=c._origRider,par=c.rider.parent;
 if(par){par.remove(c.rider);o.g.visible=c.rider.visible;par.add(o.g);}
 c.rider=o.g;c.riderP=o.p;c._origRider=null;}
var _toggle=G.toggleCar;
G.toggleCar=function(){var pl=G.pl,before=pl.car;var r=_toggle.apply(this,arguments);
 if(before&&pl.car!==before)undressRider(before);
 if(pl.mode==='car'&&pl.car&&pl.car!==before)dressRider(pl.car);
 return r;};
G.dressRider=dressRider;G.undressRider=undressRider;

// ---------- persone comuni (pedoni, poliziotti, negozianti): stessa anatomia del protagonista, meno poligoni ----------
var HAIR_M=['short','short','short','short','short','slick','shaved'],HAIR_F=['long','long','bob','pony','bun','ponyhigh'];
function pick(a){return a[Math.floor(Math.random()*a.length)];}
G.makePerson=function(o){
 var F=!!o.female,coat=o.coat,sh=o.shirt||0x555555,pa=o.pants||0x222222,ha=o.hair||0x161412,r=Math.random();
 var S={hairCol:ha,legs:'suit',pantsCol:pa,shoes:'oxford',shoeCol:o.shoes,hair:F?pick(HAIR_F):pick(HAIR_M)};
 if(coat){S.top='jacket';S.topCol=coat;S.inner=sh;}
 else{S.top=r<.62?'shirt':'tee';S.topCol=sh;S.arms=S.top==='tee'?'tee':'sleeve';}
 if(F&&!coat&&Math.random()<.35)S.legs='skirt';
 if(!F&&Math.random()<.1)S.mustache=1;
 if(o.hat){S.hat=o.hat;S.hatCol=o.hatCol;S.band=o.band;}
 return G.makeHero({gender:F?'f':'m',style:'mala',skin:o.skin,spec:S,q:o.q||.65});};

// ---------- movimento naturale ----------
function clamp(v,a,b){return v<a?a:v>b?b:v;}
G.animPerson=function(p,spd,dt,punch){
 var mv=clamp(spd/2,0,1),run=clamp((spd-2.4)/3.6,0,1),PI=Math.PI;
 p.ph+=spd*dt*2.2;p.idleT=(p.idleT||0)+dt;
 var ph=p.ph,sn=Math.sin(ph),cs=Math.cos(ph),amp=(.8+.35*run)*mv,s=sn*amp,t=p.idleT;
 var br=Math.sin(t*1.7)*.012*(1-mv);                       // respiro da fermo
 var sw=Math.sin(t*.6)*.02*(1-mv);                 // piccolo dondolio da fermo
 p.legL.rotation.x=s;p.legR.rotation.x=-s;
 if(p.kneeL){
  var kl=Math.max(0,-cs)*(.75+.55*run)*mv+.07+.12*run*mv,kr=Math.max(0,cs)*(.75+.55*run)*mv+.07+.12*run*mv;
  p.kneeL.rotation.x=kl;p.kneeR.rotation.x=kr;}
 var aa=.72+.25*run;
 p.armL.rotation.x=-s*aa*(mv>0?1:0)+br*2+.04;p.armR.rotation.x=s*aa*(mv>0?1:0)+br*2+.04;
 p.armL.rotation.z=-.05-sw*.6-(1-mv)*.02;p.armR.rotation.z=.05+sw*.6+(1-mv)*.02;
 if(p.elbL){
  var base=.16+.55*run*mv+.25*mv*(1-run),ef=.4+.5*run;
  p.elbL.rotation.x=base+mv*ef*Math.max(0,sn)*.8;p.elbR.rotation.x=base+mv*ef*Math.max(0,-sn)*.8;
  if(p===G.pl.model&&p.armR.children.some(function(c){return c.userData&&c.userData.wpn;}))p.elbR.rotation.x=0;}
 var tw=p.torso;
 if(tw){
  tw.rotation.y=s*.16+sw;tw.rotation.z=sn*.03*mv+sw*.3;tw.rotation.x=.14*run+br*.8;
  tw.position.y=.78-Math.abs(sn)*.035*mv*(1+run)+br*.4;}
 if(p.armL.position)p.armL.position.y=p.armR.position.y=(p.baseAy||1.39)+(tw?tw.position.y-.78:0);
 if(punch>0){var q=Math.sin((1-punch/0.3)*PI);p.armR.rotation.x=-q*1.9;p.armR.rotation.z=.05;
  if(p.elbR)p.elbR.rotation.x=.15+(1-q)*1.1;if(tw)tw.rotation.y=-q*.4;}
 p._s=[p.armL.rotation.x,p.armR.rotation.x,p.legL.rotation.x,p.legR.rotation.x];};

// gomiti e ginocchia seguono le pose date da altri sistemi (sedute, guardia, mani alzate...)
G.bendAll=function(){
 var L=G.people,i,k,p,cur,th,b;
 for(i=L.length-1;i>=0;i--){p=L[i];
  if(!p.g.parent){p._dead=(p._dead||0)+1;if(p._dead>900)L.splice(i,1);continue;}p._dead=0;
  if(!p.g.visible)continue;
  var limbs=[p.armL,p.armR,p.legL,p.legR],joints=[p.elbL,p.elbR,p.kneeL,p.kneeR];
  for(k=0;k<4;k++){if(!joints[k])continue;cur=limbs[k].rotation.x;
   if(p._s&&Math.abs(cur-p._s[k])<1e-6)continue; // lo gestisce animPerson
   if(k<2){th=cur;
    if(k===1&&limbs[1].children.some(function(c){return c.userData&&c.userData.wpn;}))b=0;
    else b=th<-.25?Math.min(1.35,.2+(-th)*.38):.16;}
   else{th=cur;b=th<-.3?Math.min(1.45,-th*.92):.07;}
   joints[k].rotation.x=b;}}};
var _hud=G.updateHUD;G.updateHUD=function(){if(G.bendAll)G.bendAll();return _hud.apply(this,arguments);};
})();
