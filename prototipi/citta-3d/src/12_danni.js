// Danni alle auto: ogni urto, in base alla velocità e a cosa si colpisce, lascia il segno.
// La rottura è graduale, un colpo alla volta (anche un urto violentissimo conta un solo colpo):
// 1° colpo forte: la carrozzeria si accartoccia, l'auto funziona ancora.
// 2° colpo: si accartoccia di più e diventa difficile da manovrare.
// 3° colpo: esce un po' di fumo bianco, sterza ancora peggio e va più piano.
// 4° colpo: fumo nero, "Auto inutilizzabile": non va più e bisogna scendere. Gli urti arrivano da G.carImpact (05_contatti.js), che dice
// la velocità d'urto e cosa si è colpito (muro, palo, bordo, altra auto); qui si conta solo il danno.
(function(){
var CAR={sedan:1,taxi:1,police:1,van:1,blindato:1};
var TH=6,HEAVY=17,COOL=0.8,MAXL=4;
G.DAMAGE={TH:TH,HEAVY:HEAVY};
function model(c){return (c.g&&c.g.userData.model)||c.kind;}
function sturdy(c){return c.armored?0.45:c.kind==='blindato'?0.45:c.kind==='van'?0.85:model(c)==='suv'?0.85:1;}
function mass(c){return c.armored?3:c.kind==='blindato'?3:model(c)==='limousine'?1.6:c.kind==='van'?1.6:model(c)==='suv'?1.4:c.two?0.3:1;}
// quanto pesa l'ostacolo: un palo concentra l'urto, un'auto più pesante fa più male
function factor(c,info){
 if(info.kind==='palo')return 1.15;
 if(info.kind==='auto'&&info.other)return G.clamp(mass(info.other)/mass(c),0.6,1.5);
 return 1;}
// ammaccatura: la carrozzeria rientra attorno al punto d'urto, la vernice si scurisce, il faro si rompe
// (dx,dz) = direzione, dal centro dell'auto, del lato colpito
function dent(c,dx,dz,sev){
 var a=c.a,l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
 var lx=dx*Math.cos(a)-dz*Math.sin(a),lz=dx*Math.sin(a)+dz*Math.cos(a);
 var t=Math.min(c.W/2/Math.max(0.01,Math.abs(lx)),c.L/2/Math.max(0.01,Math.abs(lz)));
 var px=lx*t,pz=lz*t,py=c.kind==='van'||c.kind==='blindato'?0.9:0.62,k=Math.min(1,sev/HEAVY);
 var R=0.85+0.3*k,depth=0.16+0.12*k;
 c.g.children.forEach(function(m){var ge=m.geometry;if(!m.isMesh||!ge||!ge.attributes.color||m===c.beam)return;
  var P=ge.attributes.position,C=ge.attributes.color,lit=m===c.lights,touched=false;
  for(var i=0;i<P.count;i++){var x=P.getX(i),y=P.getY(i),z=P.getZ(i),ex=x-px,ey=(y-py)*0.8,ez=z-pz,d=Math.sqrt(ex*ex+ey*ey+ez*ez);
   if(d>=R)continue;var f=(1-d/R);f*=f;touched=true;
   var j=Math.sin(x*12.9+y*37.7+z*78.2)*0.45+0.55;
   P.setXYZ(i,x-lx*depth*f*j,y-depth*f*0.25*j,z-lz*depth*f*j);
   var dk=lit?1-Math.min(0.85,f*2):1-0.45*f;C.setXYZ(i,C.getX(i)*dk,C.getY(i)*dk,C.getZ(i)*dk);}
  if(touched){P.needsUpdate=true;C.needsUpdate=true;ge.computeVertexNormals();}});
 return[c.x+(px*Math.cos(a)+pz*Math.sin(a)),py,c.z+(-px*Math.sin(a)+pz*Math.cos(a))];}
G.dentCar=dent;
// fumo: un'unica nuvola di particelle disegnata in una volta sola
var NP=360,PS=null,parts=[],pGeo,pPos,pA,pS,pG;
function initSmoke(){
 pGeo=new THREE.BufferGeometry();pPos=new Float32Array(NP*3);pA=new Float32Array(NP);pS=new Float32Array(NP);pG=new Float32Array(NP);
 pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('aA',new THREE.BufferAttribute(pA,1));
 pGeo.setAttribute('aS',new THREE.BufferAttribute(pS,1));pGeo.setAttribute('aG',new THREE.BufferAttribute(pG,1));
 var mat=new THREE.ShaderMaterial({uniforms:{uH:{value:600}},transparent:true,depthWrite:false,
  vertexShader:'attribute float aA;attribute float aS;attribute float aG;uniform float uH;varying float vA;varying float vG;'+
   'void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=min(256.0,aS*uH*projectionMatrix[1][1]*0.5/max(0.2,-mv.z));vA=aA;vG=aG;}',
  fragmentShader:'varying float vA;varying float vG;void main(){vec2 p=gl_PointCoord-0.5;float d=dot(p,p)*4.0;if(d>1.0)discard;float q=1.0-d;gl_FragColor=vec4(vec3(vG),vA*q*q);}'});
 PS=new THREE.Points(pGeo,mat);PS.frustumCulled=false;PS.renderOrder=4;G.scene.add(PS);
 for(var i=0;i<NP;i++)parts.push({life:0});}
var pi=0;
function puff(x,y,z,vx,vy,vz,life,s0,s1,gray,alpha){
 var p=parts[pi];pi=(pi+1)%NP;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.life=p.max=life;p.s0=s0;p.s1=s1;p.g=gray;p.al=alpha;}
function updateSmoke(dt){
 if(!PS)initSmoke();
 var pl=G.pl,i,c;
 for(i=0;i<G.cars.length;i++){c=G.cars[i];var lv=c.dmg||0;if(lv<3||!c.g.visible)continue;
  if(Math.hypot(c.x-pl.x,c.z-pl.z)>90)continue;
  var rate=lv>=4?18:8;c._sm=(c._sm||0)+dt*rate;
  var h=c.g.userData.hood||[0,1.25,c.L/2-0.6],sa=Math.sin(c.a),ca=Math.cos(c.a);
  while(c._sm>=1){c._sm-=1;var hx=c.x+ca*h[0]+sa*h[2]+(Math.random()-0.5)*0.5,hz=c.z-sa*h[0]+ca*h[2]+(Math.random()-0.5)*0.5;
   puff(hx,h[1],hz,(Math.random()-0.5)*0.6,1.1+Math.random()*0.8,(Math.random()-0.5)*0.6,1.6+Math.random()*1.2,0.5,lv>=4?3.2:2.0,lv>=4?0.12:0.8,lv>=4?0.85:0.4);}}
 for(i=0;i<NP;i++){var p=parts[i];
  if(p.life<=0){pA[i]=0;pS[i]=0;continue;}
  p.life-=dt;var u=1-Math.max(0,p.life)/p.max;
  p.x+=(p.vx+0.5)*dt;p.y+=p.vy*dt;p.z+=(p.vz+0.25)*dt;p.vy*=1-0.4*dt;
  pPos[i*3]=p.x;pPos[i*3+1]=p.y;pPos[i*3+2]=p.z;pA[i]=p.al*Math.min(1,u*6)*(1-u);pS[i]=p.s0+(p.s1-p.s0)*u;pG[i]=p.g;}
 pGeo.attributes.position.needsUpdate=true;pGeo.attributes.aA.needsUpdate=true;pGeo.attributes.aS.needsUpdate=true;pGeo.attributes.aG.needsUpdate=true;
 PS.material.uniforms.uH.value=G.renderer.domElement.height;}
// polvere e pezzi al momento dell'urto
function burst(p,n){for(var i=0;i<n;i++)puff(p[0],p[1],p[2],(Math.random()-0.5)*4,0.6+Math.random()*1.6,(Math.random()-0.5)*4,0.5+Math.random()*0.4,0.25,1.2,0.5,0.6);}
var NAMES=['','Carrozzeria accartocciata!','Auto ancora più accartocciata: sterza male','Esce fumo bianco: sterza peggio e va più piano','AUTO INUTILIZZABILE: non va più. Scendi (E) e trovane un\'altra.'];
function hit(c,sev,ob,dx,dz){
 var old=c.dmg||0,lv=Math.min(MAXL,old+1);c.dmg=lv;
 burst(dent(c,dx,dz,sev*(1+0.25*(lv-1))),sev>=HEAVY?14:7); // ogni colpo accartoccia un po' di più
 if(lv>=MAXL&&c.kind!=='blindato'&&!c.wreck){c.wreck=true;c.wreckT=G.t;}
 if(G.pl.mode==='car'&&G.pl.car===c&&lv>old)G.msg(NAMES[c.wreck?MAXL:Math.min(MAXL-1,lv)],lv>=MAXL?4:2.5);
 if(G.onCarDamage)G.onCarDamage(c,lv,ob);}
G.impactHooks=G.impactHooks||[];
G.impactHooks.push(function(c,info){
 if(!CAR[c.kind])return;
 if(c._dmgT&&G.t-c._dmgT<COOL)return; // un solo colpo per urto, anche se rimbalza
 var sev=info.speed*factor(c,info)*sturdy(c);if(sev<TH)return;
 c._dmgT=G.t;hit(c,sev,info,info.nx,info.nz);});
var offMat=null;
var upCars=G.updateCars;
G.updateCars=function(dt){
 var i,c;
 for(i=0;i<G.cars.length;i++){c=G.cars[i];if(c.wreck&&!c.driven){c.ai=false;c.chase=false;}}
 upCars(dt);
 if(dt<=0)return;
 var pl=G.pl;
 for(i=G.cars.length-1;i>=0;i--){c=G.cars[i];
  if(c.wreck){
   // motore spento: luci spente; i relitti lontani vengono portati via dopo un po'
   if(c.beam)c.beam.visible=false;if(c.lights){if(!offMat)offMat=G.carKit.carMat();c.lights.material=offMat;}
   if(!c.driven&&G.t-c.wreckT>45&&Math.hypot(c.x-pl.x,c.z-pl.z)>140)G.removeCar(c);}}
 updateSmoke(dt);
 updateHud();};
// guidare un'auto danneggiata: dal 2° colpo sterza male (risponde meno e tira da un lato),
// dal 3° anche più lenta; al 4° non riparte
var upPl=G.updatePlayer,lastCar=null,noStartT=0;
G.updatePlayer=function(dt){
 var pl=G.pl,I=G.in,c=pl.mode==='car'?pl.car:null,f=I.fwd;
 if(c&&c!==lastCar&&c.wreck)G.msg('Auto inutilizzabile: non riparte',2.5);lastCar=c;
 if(c&&c.wreck){if(Math.abs(f)>0.3&&G.t>noStartT){noStartT=G.t+3;G.msg('Il motore non parte...',1.5);}I.fwd=0;}
 var r=I.right,lv=c&&!c.wreck?(c.dmg||0):0;
 if(lv>=2){if(c._pull===undefined)c._pull=Math.random()<0.5?-1:1;
  var sp=Math.abs(c.sp);
  // sterzo più duro e l'auto tira da un lato, più forte se vai veloce
  I.right=G.clamp(r*(lv>=3?0.55:0.72)+c._pull*(lv>=3?0.16:0.09)*Math.min(1,sp/8)+Math.sin(G.t*(lv>=3?7:5))*(lv>=3?0.1:0.05)*Math.min(1,sp/8),-1,1);}
 if(lv>=3&&f>0)I.fwd=f*0.6;
 try{upPl(dt);}finally{I.fwd=f;I.right=r;}
 if(c&&lv>=3&&c.sp>13)c.sp=13;};
// indicatore dello stato dell'auto sotto la salute
var hudEl=null,hudTxt='';
var HUD=[['Auto integra','#9be37c'],['Auto accartocciata','#ffd166'],['Sterza male','#ffb347'],['Fumo bianco','#ff8c42'],['Auto inutilizzabile','#ff4d4d']];
function updateHud(){
 if(!hudEl){var hud=document.getElementById('hud');if(!hud)return;hudEl=document.createElement('div');hudEl.id='cardmg';
  hudEl.style.cssText='font-size:13px;font-weight:bold;margin-top:2px';hud.appendChild(hudEl);}
 var pl=G.pl,c=pl.mode==='car'?pl.car:null,txt='';
 if(c&&CAR[c.kind]){var lv=c.wreck?MAXL:Math.min(MAXL-1,c.dmg||0),dots='';for(var i=1;i<=MAXL;i++)dots+=i<=lv?'●':'○';txt=HUD[lv][0]+' '+dots;hudEl.style.color=HUD[lv][1];}
 if(txt!==hudTxt){hudTxt=txt;hudEl.textContent=txt;hudEl.style.display=txt?'block':'none';}}
})();
