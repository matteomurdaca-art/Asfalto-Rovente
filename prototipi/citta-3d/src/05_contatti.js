// Contatti morbidi tra persone, auto e ostacoli fissi (muri, pali, alberi, bordo mappa).
// Niente più blocchi: chi si tocca viene separato un po' alla volta e l'auto scivola lungo l'ostacolo.
//
// PUNTO DI AGGANCIO PER I DANNI: ogni urto di un mezzo passa da G.carImpact(c, info).
//   c    = il mezzo che ha urtato (c.driven = guidato dal giocatore)
//   info = {speed: velocità d'urto in m/s (solo la parte contro l'ostacolo, uno sfioramento vale poco),
//           kind: 'muro' | 'palo' | 'bordo' | 'auto', other: l'altro mezzo se kind==='auto',
//           x, z: punto di contatto, nx, nz: direzione dell'urto, t: G.t}
// L'ultimo urto resta anche in c.lastImpact. Per reagire: G.impactHooks.push(function(c,info){...});
// Un urto viene segnalato solo sopra IMPACT_MIN m/s e al massimo ogni IMPACT_GAP secondi per mezzo,
// così restare appoggiati a un muro non conta come tanti urti.
(function(){
var IMPACT_MIN=1.5,IMPACT_GAP=0.5;
G.impactHooks=G.impactHooks||[];
G.carImpact=function(c,info){
 if(info.speed<IMPACT_MIN||(c.impT>0&&G.t-c.impT<IMPACT_GAP))return;
 c.impT=G.t;info.t=G.t;c.lastImpact=info;
 for(var i=0;i<G.impactHooks.length;i++)G.impactHooks[i](c,info);};

// spinta minima per far uscire un cerchio (x,z,r) dagli ostacoli fissi; null se è libero
function staticPush(x,z,r){
 var px=0,pz=0,kind=null,i,s,c,dx,dz,d2,d,m,L=G.LIM-r;
 if(x>L){px+=L-x;kind='bordo';}else if(x<-L){px+=-L-x;kind='bordo';}
 if(z>L){pz+=L-z;kind='bordo';}else if(z<-L){pz+=-L-z;kind='bordo';}
 for(i=0;i<G.solids.length;i++){s=G.solids[i];
  if(x+r<=s.x0||x-r>=s.x1||z+r<=s.z0||z-r>=s.z1)continue;
  dx=x-G.clamp(x,s.x0,s.x1);dz=z-G.clamp(z,s.z0,s.z1);d2=dx*dx+dz*dz;
  if(d2>=r*r)continue;
  if(d2>1e-8){d=Math.sqrt(d2);px+=dx/d*(r-d);pz+=dz/d*(r-d);}
  else{ // centro dentro il blocco: esce dal lato più vicino
   var l=x-s.x0,rt=s.x1-x,b=z-s.z0,t=s.z1-z;m=Math.min(l,rt,b,t);
   if(m===l)px-=l+r;else if(m===rt)px+=rt+r;else if(m===b)pz-=b+r;else pz+=t+r;}
  if(kind!=='palo')kind='muro';}
 for(i=0;i<G.circles.length;i++){c=G.circles[i];dx=x-c.x;dz=z-c.z;m=r+c.r;d2=dx*dx+dz*dz;
  if(d2>=m*m)continue;d=Math.sqrt(d2);var ov=m-d;if(d<1e-4){dx=1;dz=0;d=1;}
  px+=dx/d*ov;pz+=dz/d*ov;kind='palo';}
 return kind?{x:px,z:pz,kind:kind}:null;}
G.staticPush=staticPush;

// Da chiamare dopo aver spostato un mezzo: lo toglie da muri e pali e lo fa scivolare lungo l'ostacolo
// invece di fermarlo di colpo. Restituisce l'urto ({speed,kind,...}) o null.
G.carSlide=function(c,dt){
 // scivolata laterale (dopo un urto di striscio l'auto si sposta anche di lato, poi le gomme fanno presa)
 if(c.slx||c.slz){c.x+=c.slx*dt;c.z+=c.slz*dt;var dec=Math.max(0,1-5*dt);c.slx*=dec;c.slz*=dec;if(c.slx*c.slx+c.slz*c.slz<0.01)c.slx=c.slz=0;}
 var s=Math.sin(c.a),co=Math.cos(c.a),tx=0,tz=0,kind=null,it,q,p;
 for(it=0;it<3;it++){var any=false;
  for(q=-1;q<=1;q+=2){p=staticPush(c.x+s*c.off*q,c.z+co*c.off*q,c.rad);
   if(p){c.x+=p.x;c.z+=p.z;tx+=p.x;tz+=p.z;if(kind!=='palo')kind=p.kind;any=true;}}
  if(!any)break;}
 if(!kind)return null;
 var l=Math.hypot(tx,tz);if(l<1e-6)return null;
 var nx=tx/l,nz=tz/l,vx=s*c.sp+(c.slx||0),vz=co*c.sp+(c.slz||0),vn=vx*nx+vz*nz;
 if(vn>=0)return null; // già in uscita: nessun urto
 var imp=-vn,e=imp>6?0.22:0.04,fr=Math.max(0.5,1-imp*0.035);
 var gx=vx-vn*nx,gz=vz-vn*nz; // parte che scorre lungo l'ostacolo
 vx=gx*fr-e*vn*nx;vz=gz*fr-e*vn*nz;
 c.sp=vx*s+vz*co;setSlip(c,vx-c.sp*s,vz-c.sp*co);
 // il muso segue l'ostacolo: se lo prendi di striscio l'auto si raddrizza e continua
 var gl=Math.hypot(gx,gz);
 if(gl>0.8&&imp<gl*1.5){var want=Math.atan2(c.sp>=0?gx:-gx,c.sp>=0?gz:-gz);c.a+=G.clamp(G.wrap(want-c.a),-2.2*dt,2.2*dt);}
 var info={speed:imp,kind:kind,other:null,x:c.x-nx*c.rad,z:c.z-nz*c.rad,nx:-nx,nz:-nz};
 G.carImpact(c,info);
 return info;};

function setSlip(c,x,z){var l=Math.hypot(x,z),mx=c.two?3:6;if(l>mx){x*=mx/l;z*=mx/l;}c.slx=x;c.slz=z;}
// ---------- auto contro auto ----------
var MASS={bici:.25,skate:.2,monopattino:.25,moto:.5,sedan:1,taxi:1,police:1.1,van:1.6,blindato:3};
function massOf(c){var m=MASS[c.kind]||1;return c.parked&&!c.driven?m*1.4:m;}
function carsPass(dt){
 var cs=G.cars,n=cs.length,pl=G.pl,i,j,a,b,p,q;
 for(i=0;i<n;i++){a=cs[i];
  var ax0=a.x-pl.x,az0=a.z-pl.z;if(ax0*ax0+az0*az0>200*200)continue;
  var sa=Math.sin(a.a),ca=Math.cos(a.a);
  for(j=i+1;j<n;j++){b=cs[j];
   var dx0=b.x-a.x,dz0=b.z-a.z,reach=a.off+b.off+a.rad+b.rad;if(dx0*dx0+dz0*dz0>reach*reach)continue;
   // le auto del traffico che si stanno "sbloccando" da sole passano oltre (come prima)
   if((a.ghost>0||b.ghost>0)&&!a.driven&&!b.driven)continue;
   var sb=Math.sin(b.a),cb=Math.cos(b.a),best=0,nx=0,nz=0,cx=0,cz=0;
   for(p=-1;p<=1;p+=2)for(q=-1;q<=1;q+=2){
    var px=a.x+sa*a.off*p,pz=a.z+ca*a.off*p,qx=b.x+sb*b.off*q,qz=b.z+cb*b.off*q;
    var dx=qx-px,dz=qz-pz,d=Math.hypot(dx,dz),m=a.rad+b.rad;
    if(d<m&&m-d>best){best=m-d;if(d<1e-4){dx=-ca;dz=sa;d=1;}nx=dx/d;nz=dz/d;cx=(px+qx)/2;cz=(pz+qz)/2;}}
   if(best<=0)continue;
   var ma=massOf(a),mb=massOf(b),wa=mb/(ma+mb),wb=ma/(ma+mb),k=Math.min(1,dt*18);
   // separazione morbida: si scostano in pochi fotogrammi invece di incastrarsi
   a.x-=nx*best*wa*k;a.z-=nz*best*wa*k;b.x+=nx*best*wb*k;b.z+=nz*best*wb*k;a.pushed=b.pushed=true;
   var vax=sa*a.sp,vaz=ca*a.sp,vbx=sb*b.sp,vbz=cb*b.sp,rel=(vbx-vax)*nx+(vbz-vaz)*nz;
   if(rel>=0)continue;
   var imp=-rel,J=(1.15*imp)/(1/ma+1/mb);
   vax-=nx*J/ma;vaz-=nz*J/ma;vbx+=nx*J/mb;vbz+=nz*J/mb;
   a.sp=(vax*sa+vaz*ca)*0.92;b.sp=(vbx*sb+vbz*cb)*0.92;
   setSlip(a,(a.slx||0)+(vax-a.sp*sa)*.6,(a.slz||0)+(vaz-a.sp*ca)*.6);setSlip(b,(b.slx||0)+(vbx-b.sp*sb)*.6,(b.slz||0)+(vbz-b.sp*cb)*.6);
   if(imp>3){if(!a.driven&&a.ai)a.shock=Math.max(a.shock||0,Math.min(1.5,imp*.12));if(!b.driven&&b.ai)b.shock=Math.max(b.shock||0,Math.min(1.5,imp*.12));}
   if(a.driven||b.driven){var me=a.driven?a:b;
    if(imp>10&&!(me.hitT>0)){G.hurt(G.crashDamage(imp));me.hitT=.5;}
    if(imp>5)G.scarePeds(me.x,me.z,12);}
   G.carImpact(a,{speed:imp,kind:'auto',other:b,x:cx,z:cz,nx:nx,nz:nz});
   G.carImpact(b,{speed:imp,kind:'auto',other:a,x:cx,z:cz,nx:-nx,nz:-nz});}}
 for(i=0;i<n;i++){a=cs[i];if(a.hitT>0)a.hitT-=dt;
  // i mezzi spinti o in movimento non restano dentro muri e pali (quello del giocatore lo fa già la guida)
  if(!a.driven&&(a.pushed||a.slx||Math.abs(a.sp)>.05)){var ddx=a.x-pl.x,ddz=a.z-pl.z;if(ddx*ddx+ddz*ddz<200*200)G.carSlide(a,dt);}
  if(a.pushed)G.setCarPose(a);a.pushed=false;}
 if(pl.mode==='car'&&pl.car){pl.x=pl.car.x;pl.z=pl.car.z;}}

// ---------- persone ----------
var PR=0.36; // raggio di una persona
function pedActive(p){return !(p.down>0)&&!p.gone;}
// sposta un pedone; se cammina lungo il marciapiede la spinta diventa uno scarto laterale sul suo percorso
function movePed(p,mx,mz){
 if(p.static)return false;
 var nx=p.x+mx,nz=p.z+mz;if(G.hitStatic(nx,nz,0.3))return false;
 p.x=nx;p.z=nz;
 // chi cammina sul marciapiede (non chi litiga o torna al suo percorso) si sposta di lato sul suo tragitto
 if(p.len&&p.dx!==undefined&&!(p.fight>0)&&!p.ret){if(p.off0===undefined)p.off0=p.off||0;
  p.off=G.clamp((p.off||0)+mx*-p.dz+mz*p.dx,-1.1,1.1);
  p.t=G.clamp(p.t+(mx*p.dx+mz*p.dz)/p.len,0,0.999);}
 if(p.p&&p.p.g)p.p.g.position.set(p.x,p.p.g.position.y,p.z);
 return true;}
// sposta il giocatore senza farlo entrare nei muri (se serve scivola lungo un solo asse)
function plPush(mx,mz){var pl=G.pl;
 if(!G.hitStatic(pl.x+mx,pl.z+mz,0.4)){pl.x+=mx;pl.z+=mz;return;}
 if(!G.hitStatic(pl.x+mx,pl.z,0.4))pl.x+=mx;else if(!G.hitStatic(pl.x,pl.z+mz,0.4))pl.z+=mz;}
function pedsPass(dt){
 var pl=G.pl,ps=G.peds,act=[],i,j,a,b,dx,dz,d2,d,m,k=Math.min(1,dt*14);
 for(i=0;i<ps.length;i++){a=ps[i];if(!pedActive(a))continue;dx=a.x-pl.x;dz=a.z-pl.z;if(dx*dx+dz*dz<70*70)act.push(a);
  // piano piano tornano sulla loro linea di cammino
  if(a.off0!==undefined&&!a.static)a.off+=(a.off0-a.off)*Math.min(1,dt*.25);}
 for(i=0;i<act.length;i++){a=act[i];
  for(j=i+1;j<act.length;j++){b=act[j];dx=b.x-a.x;dz=b.z-a.z;d2=dx*dx+dz*dz;
   if(d2>3.2)continue;d=Math.sqrt(d2)||1e-3;
   // si vengono incontro: ognuno si sposta un po' sulla sua destra, come per strada
   if(a.dx!==undefined&&b.dx!==undefined&&!a.static&&!b.static&&d>2*PR&&a.dx*b.dx+a.dz*b.dz<-0.3){
    var lat=Math.abs(dx*-a.dz+dz*a.dx);if(lat<0.9){var st=1.4*dt;movePed(a,-a.dz*st,a.dx*st);movePed(b,-b.dz*st,b.dx*st);}}
   m=2*PR;if(d>=m)continue;
   var ov=(m-d)*k;if(d<=1e-3){dx=1;dz=0;d=1;}var ux=dx/d,uz=dz/d,wa=a.static?0:(b.static?1:.5),wb=1-wa;
   movePed(a,-ux*ov*wa,-uz*ov*wa);movePed(b,ux*ov*wb,uz*ov*wb);}}
 if(pl.mode!=='foot'||!pl.model)return;
 for(i=0;i<act.length;i++){a=act[i];dx=a.x-pl.x;dz=a.z-pl.z;d2=dx*dx+dz*dz;if(d2>4)continue;d=Math.sqrt(d2);if(d<1e-3){d=1;dx=Math.sin(pl.a);dz=Math.cos(pl.a);}
  // il pedone che viene verso di te si scansa prima di toccarti
  if(a.dx!==undefined&&!a.static&&d>0.8&&dx*a.dx+dz*a.dz<0){var side=(dx*-a.dz+dz*a.dx)>=0?1:-1;movePed(a,-a.dz*side*1.6*dt,a.dx*side*1.6*dt);}
  m=PR+0.4;if(d>=m)continue;
  // il giocatore non attraversa le persone: le scansa o le aggira
  var ov2=m-d,ux2=dx/d,uz2=dz/d,wp=a.static?1:.3;
  if(wp<1&&!movePed(a,ux2*ov2*(1-wp),uz2*ov2*(1-wp)))wp=1; // se il pedone è contro il muro, ti fermi tu
  plPush(-ux2*ov2*wp,-uz2*ov2*wp);}
 // il giocatore a piedi non resta mai incastrato dentro un'auto (per esempio se gliela spingono addosso)
 for(i=0;i<G.cars.length;i++){var c=G.cars[i];if(c.driven)continue;dx=c.x-pl.x;dz=c.z-pl.z;if(dx*dx+dz*dz>16)continue;
  var s=Math.sin(c.a),co=Math.cos(c.a);
  for(var q=-1;q<=1;q+=2){var ex=pl.x-(c.x+s*c.off*q),ez=pl.z-(c.z+co*c.off*q),dd=Math.hypot(ex,ez),mm=c.rad+0.35;
   if(dd<mm){var ovc=mm-dd;if(dd<1e-3){ex=co;ez=-s;dd=1;}plPush(ex/dd*ovc,ez/dd*ovc);}}}
 pl.model.g.position.set(pl.x,0,pl.z);}

// passata unica a fine aggiornamento, dopo giocatore, auto e pedoni
G.updateContacts=function(dt){carsPass(dt);pedsPass(dt);};
})();
