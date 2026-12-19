// Protagonista dettagliato (uomo o donna) e scelta del personaggio nel menù iniziale
(function(){
var $=function(i){return document.getElementById(i);};
// --- costruttore di superfici morbide: griglie con vertici condivisi, così le normali sono lisce (niente spigoli) ---
function Mk(){this.p=[];this.c=[];this.i=[];}
// R righe dall'alto verso il basso, C colonne attorno; fn(u,v) restituisce il punto
Mk.prototype.grid=function(R,C,wrap,fn,hex){
 var base=this.p.length/3,nc=wrap?C:C+1,cc=typeof hex==='number'?G.col(hex):hex,r,c,v;
 for(r=0;r<=R;r++)for(c=0;c<nc;c++){v=fn(r/R,c/C);this.p.push(v[0],v[1],v[2]);this.c.push(cc[0],cc[1],cc[2]);}
 for(r=0;r<R;r++)for(c=0;c<C;c++){var c1=(c+1)%nc,a=base+r*nc+c,b=base+r*nc+c1,d=base+(r+1)*nc+c,e=base+(r+1)*nc+c1;this.i.push(a,d,b,b,d,e);}};
// ellissoide (eventualmente solo una parte: p0..p1 dall'alto verso il basso, t0..t1 attorno partendo dal davanti)
Mk.prototype.ell=function(x,y,z,rx,ry,rz,hex,o){o=o||{};
 var p0=o.p0||0,p1=o.p1===undefined?Math.PI:o.p1,t0=o.t0||0,t1=o.t1===undefined?Math.PI*2:o.t1,full=t1-t0>6.28;
 this.grid(o.R||8,o.C||12,full,function(u,v){var ph=p0+(p1-p0)*u,th=t0+(t1-t0)*v,s=Math.sin(ph);return[x+Math.sin(th)*s*rx,y+Math.cos(ph)*ry,z+Math.cos(th)*s*rz];},hex);};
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
function dk(h,f){var c=G.col(h);return[c[0]*f,c[1]*f,c[2]*f];}
function lum(h){var c=G.col(h);return c[0]*.3+c[1]*.59+c[2]*.11;}
var _blobG=null,_blobM=null;
function blob(g){if(!_blobG){_blobG=new THREE.CircleGeometry(.5,20);_blobG.rotateX(-Math.PI/2);_blobM=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false});}
 var b=new THREE.Mesh(_blobG,_blobM);b.scale.set(.9,1,.75);b.position.y=.05;g.add(b);}

// --- il protagonista: o.gender 'm' o 'f', o.shirt (colore della giacca/cappotto), o.pants ---
G.makeHero=function(o){
 var F=o.gender==='f',g=new THREE.Group(),lL=new THREE.Group(),lR=new THREE.Group(),aL=new THREE.Group(),aR=new THREE.Group();
 var sk=o.skin||(F?0xe3b08c:0xd9a37c),jac=o.shirt||0xc1121f,pa=o.pants||0x1b1b1b,ha=o.hair||(F?0x4a1a12:0x15110e);
 var inner=lum(jac)>.55?0x15151a:0xeeeae0,dark=dk(jac,.6),PI=Math.PI;
 var hx=F?.105:.105,sx=F?.245:.285;
 lL.position.set(-hx,.75,0);lR.position.set(hx,.75,0);aL.position.set(-sx,1.39,0);aR.position.set(sx,1.39,0);
 // gambe
 [lL,lR].forEach(function(l){var m=new Mk();
  if(F){var st=0x2a2024,heel=0x8a1020;
   m.tube([0,.05,0],[0,-.36,.01],.085,.06,st);m.ell(0,-.36,.01,.06,.06,.06,st,{R:5,C:8});m.tube([0,-.36,.01],[0,-.66,-.01],.06,.04,st);
   m.ell(0,-.68,.035,.045,.04,.105,heel);m.tube([0,-.69,-.045],[0,-.75,-.055],.018,.012,heel,6);m.tube([0,-.70,.06],[0,-.745,.1],.03,.02,heel,6);}
  else{m.tube([0,-.02,0],[0,-.37,.01],.088,.076,pa);m.ell(0,-.37,.01,.078,.07,.08,pa,{R:5,C:8});m.tube([0,-.37,.01],[0,-.66,0],.078,.068,pa);
   m.ell(0,-.7,.04,.062,.05,.135,0x121010);m.ell(0,-.735,.04,.064,.018,.14,0x050505,{R:4});m.ell(0,-.685,.11,.045,.03,.05,0x2a2522,{R:5,C:8});}
  l.add(m.mesh());});
 // braccia (la mano è a -0.62 dalla spalla, dove le armi la cercano)
 [aL,aR].forEach(function(a,i){var m=new Mk(),f=F?.84:1,sd=i?1:-1;
  m.ell(0,-.01,0,.07*f,.075*f,.078*f,jac,{R:6,C:10});
  m.tube([0,0,0],[0,-.3,0],.074*f,.062*f,jac);m.ell(0,-.3,0,.062*f,.06*f,.063*f,jac,{R:5,C:8});
  m.tube([0,-.3,0],[0,-.54,.03],.062*f,.052*f,jac);m.tube([0,-.47,.022],[0,-.54,.03],.066*f,.058*f,dark);
  if(F)m.tube([0,-.545,.03],[0,-.565,.031],.04,.04,0xd4a640,8);else m.tube([0,-.53,.03],[0,-.565,.032],.047,.046,inner,8);
  m.ell(0,-.615,.035,.036*f,.06*f,.048*f,sk,{R:6,C:10});m.ell(-sd*.03*f,-.595,.06,.016,.03,.018,sk,{R:4,C:6});
  a.add(m.mesh());});
 // corpo
 var b=new Mk();
 if(F){
  b.loft([{y:1.44,rx:.06,rz:.055},{y:1.42,rx:.15,rz:.085},{y:1.39,rx:.215,rz:.1},{y:1.32,rx:.215,rz:.11},{y:1.2,rx:.18,rz:.122},{y:1.12,rx:.16,rz:.112},{y:1.06,rx:.145,rz:.1},{y:.96,rx:.135,rz:.095},{y:.88,rx:.16,rz:.11},{y:.8,rx:.175,rz:.12}],jac);
  b.loft([{y:.97,rx:.142,rz:.103},{y:.92,rx:.145,rz:.106}],0x161214,{C:16});b.ell(0,.945,.107,.026,.026,.01,0xd4a640,{R:4,C:8});
  b.loft([{y:.9,rx:.16,rz:.113,w:.02},{y:.75,rx:.19,rz:.135,w:.03},{y:.6,rx:.215,rz:.16,w:.04},{y:.48,rx:.235,rz:.18,w:.05}],pa,{C:18});
  b.ell(0,1.32,.096,.045,.09,.018,inner,{R:5,C:8});
  [-1,1].forEach(function(s){b.tube([s*.085,1.4,.085],[s*.02,1.16,.115],.02,.012,dark,6);b.ell(s*.045,1.06,.1,.011,.011,.008,0x111111,{R:3,C:6});b.ell(s*.045,1.0,.097,.011,.011,.008,0x111111,{R:3,C:6});});}
 else{
  b.loft([{y:1.46,rx:.08,rz:.07},{y:1.44,rx:.17,rz:.1},{y:1.41,rx:.25,rz:.115},{y:1.34,rx:.27,rz:.13},{y:1.22,rx:.245,rz:.135},{y:1.08,rx:.215,rz:.13},{y:.92,rx:.2,rz:.127},{y:.74,rx:.205,rz:.13},{y:.64,rx:.21,rz:.133}],jac);
  b.loft([{y:.7,rx:.175,rz:.11},{y:.6,rx:.17,rz:.108}],pa);
  [-1,1].forEach(function(s){   b.tube([s*.115,1.42,.1],[s*.03,1.12,.138],.024,.014,dark,6);b.ell(s*.13,.9,.12,.06,.012,.02,dark,{R:3,C:8});});
  b.ell(0,1.31,.127,.062,.14,.018,inner,{R:6,C:8});
  b.ell(0,1.25,.147,.024,.15,.006,o.tie||0x6e1b1b,{R:6,C:8});b.ell(0,1.42,.12,.022,.02,.018,o.tie||0x6e1b1b,{R:4,C:6});
  b.ell(0,1.07,.139,.012,.012,.008,0x111111,{R:3,C:6});b.ell(0,.97,.136,.012,.012,.008,0x111111,{R:3,C:6});
  b.ell(.13,1.25,.135,.03,.012,.01,0xeeeae0,{R:3,C:6});
  b.loft([{y:1.5,rx:.068,rz:.064},{y:1.43,rx:.085,rz:.078}],inner,{C:12});}
 // collo e testa
 var hr=F?[.104,.127,.116]:[.115,.135,.125],hy=1.64;
 b.tube([0,1.42,0],[0,1.56,.0],F?.05:.058,F?.046:.054,sk);
 b.ell(0,hy,0,hr[0],hr[1],hr[2],sk,{R:10,C:16});
 b.ell(0,1.575,.015,F?.075:.09,F?.055:.066,F?.09:.1,sk,{R:6,C:12});
 b.ell(-hr[0]+.003,1.645,-.005,.018,.034,.026,dk(sk,.9),{R:4,C:6});b.ell(hr[0]-.003,1.645,-.005,.018,.034,.026,dk(sk,.9),{R:4,C:6});
 var ez=hr[2]-.013;
 [-1,1].forEach(function(s){b.ell(s*.04,1.662,ez,.022,.013,.012,0xf0ece2,{R:4,C:8});b.ell(s*.04,1.662,ez+.011,.0105,.0115,.004,F?0x2a3a24:0x1e140e,{R:3,C:8});
  b.tube([s*.068,1.69,ez+.002],[s*.018,1.695,ez+.012],.008,.007,ha,5);
  if(F)b.tube([s*.062,1.675,ez+.008],[s*.018,1.676,ez+.014],.005,.004,0x0a0606,5);
  else b.ell(s*.1,1.615,.03,.012,.035,.025,ha,{R:4,C:6});});
 b.ell(0,1.63,hr[2]-.002,F?.015:.019,F?.028:.033,F?.02:.024,dk(sk,.93),{R:5,C:8});
 if(F){b.ell(0,1.583,.098,.03,.009,.016,0xa3142a,{R:4,C:8});b.ell(-.104,1.595,0,.011,.011,.011,0xd4a640,{R:3,C:6});b.ell(.104,1.595,0,.011,.011,.011,0xd4a640,{R:3,C:6});}
 else b.ell(0,1.584,.108,.03,.006,.012,dk(sk,.55),{R:3,C:8});
 // capelli e cappello
 if(F){
  b.ell(0,1.68,-.008,.118,.108,.128,ha,{R:8,C:14,p1:PI*.62});
  b.ell(-.03,1.735,.065,.085,.035,.07,ha,{R:5,C:10});
  b.loft([{y:1.7,rx:.124,rz:.13,z:-.008,w:.01},{y:1.6,rx:.132,rz:.13,z:-.02,w:.02},{y:1.5,rx:.14,rz:.12,z:-.035,w:.035},{y:1.42,rx:.135,rz:.1,z:-.045,w:.04},{y:1.39,rx:.1,rz:.07,z:-.05,w:.03}],ha,{t0:PI*.33,t1:PI*1.67,C:16});}
 else{
  b.ell(0,1.675,-.012,.121,.1,.129,ha,{R:8,C:14,p1:PI*.6});b.ell(0,1.645,-.012,.119,.11,.128,ha,{R:6,C:12,p0:PI*.3,p1:PI*.75,t0:PI*.6,t1:PI*1.4});
  var hc=o.hatCol||0x17171a,bd=o.band||0x9e1b1b;
  b.ell(0,1.765,0,.215,.012,.2,hc,{R:4,C:20});
  b.loft([{y:1.893,rx:0,rz:0},{y:1.895,rx:.05,rz:.045},{y:1.885,rx:.105,rz:.095},{y:1.86,rx:.12,rz:.113},{y:1.76,rx:.128,rz:.122}],hc,{C:16});
  b.loft([{y:1.815,rx:.129,rz:.123},{y:1.775,rx:.133,rz:.127}],bd,{C:16});}
 g.add(b.mesh());g.add(lL,lR,aL,aR);blob(g);
 return{g:g,legL:lL,legR:lR,armL:aL,armR:aR,ph:0,hero:true};};

// testi della storia al maschile o al femminile: "{o|a}" diventa "o" per lui, "a" per lei
G.gtxt=function(s){var f=G.pl.gender==='f';return String(s).replace(/\{([^|{}]*)\|([^|{}]*)\}/g,function(_,m,w){return f?w:m;});};
G.pl.gender='m';

// --- scelta del personaggio ---
var css=document.createElement('style');
css.textContent='#pick{position:fixed;inset:0;background:rgba(6,6,10,.92);display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;z-index:12;padding:12px;box-sizing:border-box;text-align:center}'+
 '#pick h2{margin:0;font-size:24px;letter-spacing:1px}#pickRow{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}'+
 '#pick .pc{background:#1b1b22;border:2px solid #555;border-radius:14px;padding:8px 8px 10px;width:min(40vw,190px);display:flex;flex-direction:column;align-items:center;gap:6px;font-size:20px;color:#fff}'+
 '#pick .pc img{width:100%;aspect-ratio:3/4;object-fit:contain;background:radial-gradient(ellipse at 50% 40%,#3a3440,#121216 75%);border-radius:10px}'+
 '#pick .pc:hover,#pick .pc:focus{border-color:#e63946}#pickBack{background:#444;min-width:160px}'+
 '@media (max-height:480px){#pick .pc{width:min(28vw,150px)}#pick h2{font-size:19px}}';
document.head.appendChild(css);
var pk=document.createElement('div');pk.id='pick';
pk.innerHTML='<h2>Scegli il personaggio</h2><div id="pickRow"><button class="pc" id="pickM"><img alt=""><span>Uomo</span></button><button class="pc" id="pickF"><img alt=""><span>Donna</span></button></div><button id="pickBack">Indietro</button>';
document.body.appendChild(pk);
// ritratto del personaggio disegnato una volta con il motore 3D
var shots={};
function portrait(gender,k,yaw){k=k||1;var key=gender+k+(yaw||'');
 if(shots[key])return shots[key];
 var R=G.renderer;if(!R)return '';
 var W=240*k,H=320*k,sc=new THREE.Scene();
 sc.add(new THREE.HemisphereLight(0xbfc6d8,0x2a2226,.75));
 var d1=new THREE.DirectionalLight(0xffe2b8,.9);d1.position.set(2,3,4);sc.add(d1);
 var d2=new THREE.DirectionalLight(0x6a7cff,.45);d2.position.set(-3,1.5,-2);sc.add(d2);
 var p=G.makeHero({gender:gender,shirt:0xc1121f,pants:0x1b1b1b});p.g.rotation.y=yaw===undefined?-.35:yaw;p.armL.rotation.x=.12;p.armR.rotation.x=-.1;p.legL.rotation.x=.12;p.legR.rotation.x=-.1;sc.add(p.g);
 var cam=new THREE.PerspectiveCamera(30,W/H,.1,50);cam.position.set(0,1.15,4.3);cam.lookAt(0,.98,0);
 var rt=new THREE.WebGLRenderTarget(W,H),buf=new Uint8Array(W*H*4),oc=new THREE.Color(),oa=R.getClearAlpha();R.getClearColor(oc);
 try{R.setRenderTarget(rt);R.setClearColor(0x000000,0);R.clear();R.render(sc,cam);R.readRenderTargetPixels(rt,0,0,W,H,buf);}
 finally{R.setRenderTarget(null);R.setClearColor(oc,oa);rt.dispose();}
 var cv=document.createElement('canvas');cv.width=W;cv.height=H;var cx=cv.getContext('2d'),im=cx.createImageData(W,H);
 for(var y=0;y<H;y++)im.data.set(buf.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);
 cx.putImageData(im,0,0);shots[key]=cv.toDataURL();return shots[key];}
G.heroPortrait=portrait;
function showPick(){try{pk.querySelector('#pickM img').src=portrait('m');pk.querySelector('#pickF img').src=portrait('f');}catch(e){}
 pk.style.display='flex';$('pickM').focus();}
function choose(gd){pk.style.display='none';G.pl.gender=gd;G.startGame(false);}
$('pickM').onclick=function(){choose('m');};$('pickF').onclick=function(){choose('f');};
$('pickBack').onclick=function(){pk.style.display='none';};
// "Nuova partita" apre la scelta; "Riprova" dopo l'arresto riparte con lo stesso personaggio
var _show=G.showMenu;G.showMenu=function(mode,extra){G.menuMode=mode;pk.style.display='none';return _show.apply(this,arguments);};
$('bNew').onclick=function(){if(G.menuMode==='dead')G.startGame(false);else showPick();};
})();
