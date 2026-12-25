import * as T from './vendor/three.module.min.js';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const host=$('#scene'), fallback=$('#fallback'), labelLayer=$('#labels');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const dataDefaults={arrowtile:{installs:724,sales:3,releases:0,crashes:0},miyo:{installs:409,sales:3,releases:1,crashes:0},zarfla:{installs:191,sales:2,releases:0,crashes:0}};
let data=structuredClone(dataDefaults),selected='overview',lightMode='day',paused=reduced.matches,renderer=null,scene=null,camera=null,frame=0,ready=false,failed=false,followCourier=false,staticInstances=0,staticBatches=0;
const rooms=[
{id:'arrowtile',name:'Arrowtile',x:-5.2,z:3.7,accent:0xb87b45,desc:'Bulmaca geliştirme ve kullanıcı edinimi.',symbol:'arrow'},
{id:'zarfla',name:'Zarfla',x:5.2,z:3.7,accent:0x788b65,desc:'Dijital davetiye stüdyosu.',symbol:'envelope'},
{id:'miyo',name:'Miyo',x:-5.2,z:-3.1,accent:0xb66b73,desc:'Çocuk oyunu tasarım ve geliştirme.',symbol:'cat'},
{id:'soon',name:'Yakında',x:5.2,z:-3.1,accent:0x927c65,desc:'Yeni projeler için ayrılmış genişleme modülü.',symbol:'plus'},
{id:'ceo',name:'CEO',x:0,z:-9.4,accent:0x955544,desc:'Tuncay Demir · pencereli yönetim odası.',symbol:'ceo'},
{id:'gm',name:'Genel Müdür',x:5.45,z:-9.4,accent:0x9b886e,desc:'CEO odasının hemen yanındaki genel müdür odası.',symbol:'gm'},
{id:'secretary',name:'Sekreterya',x:0,z:-6.1,accent:0xad8772,desc:'Yönetim odasının önündeki iki sekreter.',symbol:'secretary'},
{id:'treasury',name:'Hazine',x:-5.45,z:-9.4,accent:0xb68b49,desc:'Örnek satış olayları Hazine’ye ulaşır.',symbol:'treasury'}];
const byId=Object.fromEntries(rooms.map(r=>[r.id,r]));
const order=['overview','arrowtile','miyo','zarfla','soon','ceo','gm','secretary','treasury'];
const money=n=>n.toLocaleString('tr-TR');
function totals(){return Object.values(data).reduce((s,r)=>({installs:s.installs+r.installs,sales:s.sales+r.sales,releases:s.releases+r.releases,crashes:s.crashes+r.crashes}),{installs:0,sales:0,releases:0,crashes:0})}
function metrics(items){$('#metrics').replaceChildren(...items.map(([k,v])=>{const d=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=money(v);d.append(dt,dd);return d}))}
function refresh(){const total=totals();$('#all-installs').textContent=money(total.installs);$('#all-sales').textContent=money(total.sales);
  const r=byId[selected];$('#room-title').textContent=r?r.name:'Stüdyo geneli';$('#room-desc').textContent=r?r.desc:'Canlı veriye bağlanmamış örnek ofis. Odaları seçerek içeri gir.';
  if(data[selected]){const d=data[selected];metrics([['Kurulum',d.installs],['Satış',d.sales],['Çökme',d.crashes]])}
  else if(selected==='treasury')metrics([['Satış',total.sales],['Proje',3],['Yeni sürüm',total.releases]]);
  else if(selected==='soon')metrics([['Boş oda',1],['Proje',0],['Çalışan',0]]);
  else metrics([['Projeler',3],['Yeni sürüm',total.releases],['Çökme',total.crashes]]);
}
function announce(s){const feed=$('#feed');feed.replaceChildren(Object.assign(document.createElement('span'),{className:'feed-dot'}),document.createTextNode(' '+s))}
const targetPos=new T.Vector3(),targetLook=new T.Vector3(),look=new T.Vector3(),pointer=new T.Vector2();
function cameraPose(id){const compact=host.clientWidth<550;
 if(id==='overview')return [[0,compact?2.58:2.64,6.50],[0,1.88,-5.6],compact?76:71];
 const r=byId[id];
 if(id==='secretary')return [[0,2.25,-1.8],[0,1.45,-6.05],compact?65:55];
 if(id==='ceo')return [[0,2.35,-6.7],[0,1.45,-10.4],compact?65:55];
 if(id==='gm'||id==='treasury')return [[r.x*0.52,2.5,-6.0],[r.x,1.5,-10.2],compact?68:57];
 return [[Math.sign(r.x)*1.0,2.3,r.z+2.35],[r.x,1.4,r.z-.3],compact?70:60];
}
function selectRoom(id,immediate=false){if(!order.includes(id))return;followCourier=false;selected=id;for(const b of $$('[data-room]'))b.setAttribute('aria-pressed',String(b.dataset.room===id));$('#camera-name').textContent=byId[id]?.name||'Genel görünüm';if(camera){const [p,l,fov]=cameraPose(id);targetPos.set(...p);targetLook.set(...l);camera.fov=fov;camera.updateProjectionMatrix();if(immediate||paused){camera.position.copy(targetPos);look.copy(targetLook);camera.lookAt(look)}}refresh();}
function step(n){selectRoom(order[(order.indexOf(selected)+n+order.length)%order.length])}
$$('[data-room]').forEach(b=>b.addEventListener('click',()=>selectRoom(b.dataset.room)));
$('#home-view').onclick=()=>selectRoom('overview');$('#back-view').onclick=()=>step(-1);$('#next-view').onclick=()=>step(1);
function toggleMotion(){paused=!paused;$('#motion').textContent=paused?'▶':'Ⅱ';$('#motion').setAttribute('aria-pressed',String(paused));if(paused&&camera){camera.position.copy(targetPos);look.copy(targetLook);camera.lookAt(look)}}
$('#motion').onclick=toggleMotion;if(paused){$('#motion').textContent='▶';$('#motion').setAttribute('aria-pressed','true')}
reduced.addEventListener?.('change',e=>{if(e.matches&&!paused)toggleMotion()});
let actors=[],animations=[],confetti=[],flags=[],labels=[],pickTargets=[],lighting={},world=null,releaseSign=null,warningSign=null,visitor=null,courier=null,technician=null;
let sim=0,last=performance.now(),lastDraw=0,frameCount=0,actualDraws=0,actualTriangles=0,hidden=document.hidden;
document.addEventListener('visibilitychange',()=>{hidden=document.hidden;last=performance.now()});
const rng=(seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296})(983);
const geoCache=new Map(),materials=new Map(); const palette={wall:0xd8cabe,stone:0xb9b1a0,metal:0x423730,brass:0xb48b54,wood:0x83593c,white:0xf3e8d4,stoneDark:0x56504a};
function mat(c,roughness=.75,metalness=0){const k=[c,roughness,metalness].join();if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({color:c,roughness,metalness}));return materials.get(k)}
const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,14,10),cylGeo=new T.CylinderGeometry(1,1,1,12),coneGeo=new T.ConeGeometry(1,1,10),torusGeo=new T.TorusGeometry(1,.1,8,24);
function mesh(geo,m,x,y,z,sx=1,sy=1,sz=1,parent=world,shadow=true){const a=new T.Mesh(geo,m);a.position.set(x,y,z);a.scale.set(sx,sy,sz);a.castShadow=shadow;a.receiveShadow=true;parent.add(a);return a}
const box=(x,y,z,w,h,d,m,p=world,shadow=true)=>mesh(boxGeo,m,x,y,z,w,h,d,p,shadow);
const sphere=(x,y,z,rx,ry,rz,m,p=world,shadow=true)=>mesh(sphereGeo,m,x,y,z,rx,ry,rz,p,shadow);
const cyl=(x,y,z,r,h,m,p=world,shadow=true)=>mesh(cylGeo,m,x,y,z,r,h,r,p,shadow);
function group(x=0,y=0,z=0,p=world){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function texture(w,h,draw,repeat=[1,1]){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');draw(c,w,h);const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=4;return t}
function woodTexture(){return texture(512,512,(c,w,h)=>{c.fillStyle='#a17651';c.fillRect(0,0,w,h);for(let i=0;i<8;i++){const x=i*64;const l=113+rng()*32;c.fillStyle='rgb('+Math.floor(l+28)+','+Math.floor(l)+','+Math.floor(l-33)+')';c.fillRect(x,0,64,h);c.strokeStyle='#49352188';c.lineWidth=1;c.strokeRect(x,0,64,h);c.beginPath();c.moveTo(x,80+(i%3)*140);c.lineTo(x+64,80+(i%3)*140);c.stroke();for(let j=0;j<24;j++){c.strokeStyle=rng()>.5?'#f7d9ad24':'#38251715';const x0=x+rng()*64;c.beginPath();c.moveTo(x0,0);c.bezierCurveTo(x0+rng()*9,170,x0-rng()*8,350,x0+2,512);c.stroke()}}},[1.5,3])}
function stoneTexture(){return texture(512,512,(c,w,h)=>{c.fillStyle='#cac1ae';c.fillRect(0,0,w,h);for(let i=0;i<3000;i++){c.fillStyle=rng()>.5?'#fff4d31c':'#5a504012';const x=rng()*w,y=rng()*h;c.fillRect(x,y,1+rng()*9,.6+rng()*2)}c.strokeStyle='#756b5c55';c.lineWidth=2;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*w/4,0);c.lineTo(i*w/4,h);c.stroke();c.beginPath();c.moveTo(0,i*h/4);c.lineTo(w,i*h/4);c.stroke()}},[2,5])}
function surface(map,rough=.7){return new T.MeshStandardMaterial({map,roughness:rough})}
function facePlane(x,y,z,w,h,t,p=world,rot=0){const m=new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false});const a=mesh(new T.PlaneGeometry(w,h),m,x,y,z,1,1,1,p,false);a.rotation.y=rot;return a}
function sign(txt,sub,accent=0x794e3d){return texture(512,192,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#3f3029';c.roundRect(3,3,w-6,h-6,13);c.fill();c.strokeStyle='#c4a57b';c.lineWidth=3;c.stroke();c.fillStyle='#f7eada';c.font='bold 49px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,sub?71:96,w-26);if(sub){c.fillStyle='#d5bba3';c.font='23px system-ui';c.fillText(sub,w/2,130,w-30)}})}
function graphicTex(r){return texture(384,256,(c,w,h)=>{const hex='#'+r.accent.toString(16).padStart(6,'0');const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#302820');g.addColorStop(1,hex);c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff2d7';c.textAlign='center';c.font='bold 55px system-ui';let sym={arrow:'→',cat:'◉',envelope:'✉',plus:'+',ceo:'DGS',gm:'GM',secretary:'●',treasury:'₺'}[r.symbol];c.fillText(sym,w/2,108);c.font='bold 30px system-ui';c.fillText(r.name,w/2,173,w-16);c.font='16px system-ui';c.fillStyle='#ead7c4';c.fillText(r.id==='soon'?'YENİ PROJE ALANI':'DEMİR GAMES STUDIO',w/2,217)})}
let wood,stone,frameMat,glass,cream,dark,brass,cloth,rug;
function plant(x,z,size=1,p=world){const g=group(x,0,z,p);g.scale.setScalar(size);cyl(0,.23,0,.22,.46,mat(0xa88569),g);cyl(0,.465,0,.23,.04,mat(0x473d32),g);cyl(0,.8,0,.018,.7,mat(0x795839),g);for(let i=0;i<7;i++){const a=i*2.399,leaf=sphere(Math.cos(a)*.18,.72+i*.075,Math.sin(a)*.18,.13,.24,.075,mat([0x75835b,0x456342,0x596e43][i%3]),g);leaf.rotation.z=Math.sin(a)*.7;leaf.rotation.y=a}}
function chair(x,z,rot=0,color=0x746356,p=world){const g=group(x,0,z,p);g.rotation.y=rot;cyl(0,.27,0,.05,.35,dark,g);for(let i=0;i<4;i++){const a=i*Math.PI/2;const b=box(Math.sin(a)*.115,.09,Math.cos(a)*.115,.035,.035,.25,frameMat,g);b.rotation.y=a;cyl(Math.sin(a)*.24,.065,Math.cos(a)*.24,.04,.06,dark,g)}box(0,.48,0,.48,.12,.45,mat(color),g);box(0,.79,.20,.47,.47,.10,mat(color),g);return g}
function monitor(x,y,z,p){box(x,y,z,.58,.35,.035,dark,p);box(x,y,z+.021,.535,.30,.014,mat(0x53594e,.42),p,false);box(x-.095,y+.07,z+.031,.25,.025,.008,mat(0xd3ae76),p,false);box(x-.035,y-.015,z+.033,.36,.018,.008,mat(0xa7b398),p,false);box(x,y-.24,z,.04,.15,.04,frameMat,p);box(x,y-.31,z,.27,.025,.17,frameMat,p)}
function desk(x,z,rot=0,wide=1.5,p=world){const g=group(x,0,z,p);g.rotation.y=rot;box(0,.77,0,wide,.075,.77,wood,g);for(const k of [-1,1])box(k*(wide/2-.09),.385,0,.067,.75,.58,frameMat,g);box(0,.12,-.2,wide-.15,.06,.06,frameMat,g);monitor(-wide*.16,1.11,-.18,g);box(.22,.82,.06,.38,.018,.16,dark,g);box(.50,.82,.10,.10,.02,.14,cream,g);cyl(.44,.91,-.20,.055,.19,mat(0xb7a695),g);chair(0,.65,0,0x807467,g);return g}
function sofa(x,z,rot=0,p=world){const g=group(x,0,z,p);g.rotation.y=rot;const m=mat(0x9c8773);box(0,.29,0,1.55,.32,.63,m,g);box(0,.70,-.25,1.55,.56,.19,m,g);for(const k of [-1,1]){box(k*.72,.55,0,.16,.38,.65,m,g);box(k*.38,.49,.015,.67,.14,.48,mat(0xb29c85),g);box(k*.62,.10,.20,.07,.17,.08,dark,g)}}
// Approximate adult proportions in metres; keep the single CEO figure distinct.
const adultProfile=Object.freeze({height:1.69,headHeight:.235,shoulderY:1.30,hipY:.86});
const skirtGeo=new T.CylinderGeometry(.108,.168,1,16,1,false);
const taperedLimbGeo=new T.CylinderGeometry(.045,.035,1,12);
const upperLimbGeo=new T.CylinderGeometry(.052,.042,1,12);
// Reduce character draw calls without freezing animated limbs: only merge repeated
// meshes within a single joint, never across separately animated groups.
function batchActorParts(joint){
 const bins=new Map();
 for(const o of joint.children){if(!o.isMesh||o.material.transparent)continue;
  const key=o.geometry.uuid+'|'+o.material.uuid+'|'+o.castShadow+'|'+o.receiveShadow;
  if(!bins.has(key))bins.set(key,[]);bins.get(key).push(o)}
 for(const list of bins.values()){
  if(list.length<2)continue;
  const sample=list[0],inst=new T.InstancedMesh(sample.geometry,sample.material,list.length);
  inst.castShadow=sample.castShadow;inst.receiveShadow=sample.receiveShadow;inst.name=list.map(o=>o.name).filter(Boolean).join(' · ')||'Figür parçaları';
  list.forEach((o,i)=>{o.updateMatrix();inst.setMatrixAt(i,o.matrix);o.removeFromParent()});
  inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();joint.add(inst);
 }
}
function person(name,x,z,role='woman',hair=0x3f281e,coat=0x65504d,skin=0xc48f76,p=world,appearance={}){
 const g=group(x,0,z,p);g.name=name;const woman=role!=='ceo',hairStyle=woman?(appearance.hairStyle||(['long','bun','long'][actors.length%3])):'short';
 const mSkin=mat(skin,.81),mCoat=mat(coat),mHair=mat(hair),mSkirt=mat(appearance.skirtColor??0x554c48),mLeg=woman?mSkin:mat(0x34322e),mShoe=mat(0x39302c),mEye=mat(0x422c29);
 // Narrow oval head: ~1/7 of adult body height, lightly indicated facial features.
 const head=sphere(0,1.555,0,.083,.113,.078,mSkin,g);head.name='Yetişkin baş oranı';
 sphere(0,1.627,-.016,.088,.063,.087,mHair,g);sphere(0,1.554,-.054,.085,.105,.042,mHair,g);
 for(const side of [-1,1]){sphere(side*.077,1.55,-.002,.013,.025,.014,mSkin,g);sphere(side*.029,1.568,.072,.009,.006,.004,mEye,g)}
 sphere(0,1.548,.076,.013,.019,.014,mSkin,g);sphere(0,1.519,.068,.019,.004,.006,mat(0x965e57),g,false);
 if(woman){
   if(hairStyle==='long'){
     const back=sphere(0,1.438,-.072,.094,.213,.064,mHair,g);back.name='Omuz altı saç';
     for(const side of [-1,1]){const lock=sphere(side*.076,1.445,-.013,.025,.165,.040,mHair,g);lock.rotation.z=side*.06}
   }else{const bun=sphere(0,1.615,-.101,.061,.057,.058,mHair,g);bun.name='Topuz';for(const side of [-1,1])sphere(side*.076,1.535,-.024,.025,.091,.035,mHair,g)}
 }
 cyl(0,1.416,0,.040,.087,mSkin,g);
 sphere(0,1.135,0,woman?.153:.174,.248,.085,mCoat,g);
 sphere(0,.978,0,woman?.115:.145,.13,.076,mCoat,g);
 if(woman){
   // Knee-length tailored skirt/dress and slim calves; visible at distance too.
   const skirt=mesh(skirtGeo,mSkirt,0,.743,0,1,.43,.80,g);skirt.name='Diz boyu etek';
   box(0,.964,0,.221,.035,.151,mat(0x594a41),g,false);
 }else sphere(0,.883,0,.149,.098,.082,mLeg,g);
 // Collar, not a large badge. Slimmer shoulders and hands.
 const collar=box(0,1.296,.071,.079,.064,.012,cream,g,false);collar.rotation.z=.07;
 const legL=group(-.069,.86,0,g),legR=group(.069,.86,0,g);
 for(const leg of [legL,legR]){
   mesh(upperLimbGeo,mLeg,0,-.207,0,1,.414,1,leg);
   sphere(0,-.415,0,.043,.057,.042,mLeg,leg);
   mesh(taperedLimbGeo,mLeg,0,-.610,0,1,.385,1,leg);
   sphere(0,-.807,.033,.050,.044,.102,mShoe,leg);
 }
 const armL=group(woman?-.164:-.185,1.30,0,g),armR=group(woman?.164:.185,1.30,0,g);
 for(const arm of [armL,armR]){
   mesh(upperLimbGeo,mCoat,0,-.133,0,.85,.263,.84,arm);
   sphere(0,-.264,0,.036,.051,.036,mCoat,arm);
   mesh(taperedLimbGeo,mCoat,0,-.385,0,.80,.242,.82,arm);
   sphere(0,-.534,.004,.027,.049,.025,mSkin,arm);
 }
 armL.rotation.z=-.10;armR.rotation.z=.10;
 const rec={object:g,legL,legR,armL,armR,baseX:x,baseZ:z,role,hairStyle,wardrobe:woman?'skirt':'trousers',headHeight:adultProfile.headHeight,height:adultProfile.height};
 [g,legL,legR,armL,armR].forEach(batchActorParts);actors.push(rec);return rec;
}
function poseWalk(a,phase,amp=1){const stride=a.wardrobe==='skirt'?.18:.34;a.legL.rotation.x=Math.sin(phase)*stride*amp;a.legR.rotation.x=-Math.sin(phase)*stride*amp;a.armL.rotation.x=-Math.sin(phase)*.23*amp;a.armR.rotation.x=Math.sin(phase)*.23*amp}
function markRoom(o,id){o.userData.room=id;pickTargets.push(o);return o}
function glassPanel(x,y,z,w,h,orientation='z',p=world){const g=group(x,y,z,p);if(orientation==='x')g.rotation.y=Math.PI/2;const a=box(0,0,0,w,h,.027,glass,g,false);box(-w/2,0,0,.055,h+.06,.075,frameMat,g);box(w/2,0,0,.055,h+.06,.075,frameMat,g);box(0,-h/2,0,w,.075,.075,frameMat,g);box(0,h/2,0,w,.075,.075,frameMat,g);return a}
function roomFloor(r){const isBack=['ceo','gm','treasury'].includes(r.id),w=isBack?5.05:5.5,d=isBack?4.65:6.35;markRoom(box(r.x,.015,r.z,w,.045,d,wood),r.id)}
function roomDecor(r){roomFloor(r);const side=Math.sign(r.x)||1;
 if(['arrowtile','miyo','zarfla','soon'].includes(r.id)){
  // Rear and side window framing; corridor side uses large panes with an open passage.
  box(r.x,1.78,r.z-3.18,5.54,3.56,.12,mat(0xe2d3c2));
  box(r.x,1.78,r.z+3.18,5.54,3.56,.12,mat(0xcfc1ad));
  box(r.x,1.38,r.z-3.10,3.4,2.48,.07,mat(r.accent));
  const wallArt=facePlane(r.x,1.69,r.z-3.045,2.3,1.54,graphicTex(r));
  markRoom(wallArt,r.id);
  const cx=side*2.42;glassPanel(cx,1.80,r.z-1.91,2.30,3.52,'x');glassPanel(cx,1.80,r.z+2.16,1.72,3.52,'x');
  box(cx,3.19,r.z+.12,.118,.68,1.65,mat(0x5b493c));
  const s=facePlane(cx-side*.07,3.19,r.z+.12,1.55,.57,sign(r.name,'PROJE'),world,side===1?-Math.PI/2:Math.PI/2);markRoom(s,r.id);
  if(r.id!=='soon'){const d1=desk(r.x-side*1.02,r.z+.65,side===1?-Math.PI/2:Math.PI/2);markRoom(d1,r.id);desk(r.x+side*1.03,r.z-1.05,side===1?-Math.PI/2:Math.PI/2);sofa(r.x+side*1.35,r.z+2.3,Math.PI/2*side);plant(r.x+side*2.05,r.z-2.3,1.04);const a=person(r.name+' çalışanı',r.x-side*.25,r.z-.30,'woman',r.id==='miyo'?0x9f472b:r.id==='zarfla'?0x402a23:0xb99255,r.id==='miyo'?0x986255:r.id==='zarfla'?0x6f795d:0x675044);a.object.rotation.y=side*Math.PI/2;
  }else{box(r.x, .45,r.z-.7,1.4,.9,.82,mat(0xbba58b));box(r.x+1,.35,r.z+.2,.7,.7,.8,mat(0xa58a6e));plant(r.x+1.7,r.z-2.2,1.0);facePlane(r.x,1.6,r.z+3.10,2.0,.75,sign('YAKINDA','YENİ PROJE'),world,Math.PI)}
 }else if(r.id==='ceo'||r.id==='gm'||r.id==='treasury'){
  const pos=r.x;for(const off of [-2.52,2.52])box(pos+off,1.8,r.z,.10,3.6,4.64,mat(0x9a856e));
  glassPanel(pos-1.70,1.8,r.z+2.30,1.63,3.5);glassPanel(pos+1.70,1.80,r.z+2.30,1.63,3.5);
  box(pos,3.21,r.z+2.3,1.7,.68,.10,mat(0x5b493c));markRoom(facePlane(pos,3.21,r.z+2.365,1.65,.60,sign(r.name,r.id==='ceo'?'TUNCAY DEMİR':'YÖNETİM')),r.id);
  if(r.id==='ceo'){desk(pos,r.z-.9,Math.PI,2.3);sofa(pos-1.45,r.z+1.12,Math.PI/2);plant(pos+1.85,r.z-1.45,1.3);const ceo=person('Tuncay Demir',pos+.8,r.z-.36,'ceo',0x46372c,0x514136,0xbf9478);ceo.object.rotation.y=0}
  if(r.id==='gm'){desk(pos,r.z-.95,Math.PI,1.85);sofa(pos-1.35,r.z+1.10,Math.PI/2);plant(pos+1.85,r.z-1.45,1.2);person('Genel müdür',pos+.7,r.z-.4,'woman',0x31231c,0x826e68)}
  if(r.id==='treasury'){box(pos,1.1,r.z-.65,1.65,2.2,1.0,mat(0x645b4d));box(pos,1.1,r.z-.13,1.45,1.85,.07,mat(0x9e9075,.45,.45));const wheel=mesh(torusGeo,brass,pos,1.19,r.z-.08,.26,.26,.26);box(pos+1.4,.74,r.z+.7,1.2,.08,.65,wood);box(pos+1.4,.36,r.z+.7,.08,.7,.55,frameMat);plant(pos-1.9,r.z-1.1,.95)}
 }
}
function makeFlag(type){return texture(384,256,(c,w,h)=>{c.fillStyle=type===0?'#bd292e':type===1?'#bd3432':'#46352e';c.fillRect(0,0,w,h);
 if(type===0){c.fillStyle='#fff';c.beginPath();c.arc(150,128,63,0,Math.PI*2);c.fill();c.fillStyle='#bd292e';c.beginPath();c.arc(170,128,52,0,Math.PI*2);c.fill();c.fillStyle='#fff';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?17:38;const x=242+Math.cos(a)*r,y=128+Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.fill()}
 if(type===1){c.fillStyle='#e8b741';c.fillRect(0,0,w/2,h)}
 if(type===2){c.fillStyle='#e9c79e';c.font='bold 70px system-ui';c.textAlign='center';c.fillText('DGS',w/2,119);c.font='bold 23px system-ui';c.fillText('DEMİR GAMES STUDIO',w/2,166)}
 })}
function createFlags(){
 // Three separate front-facing fabrics grouped to the right of reception, behind
 // the pedestrian lane. The poles remain independent for a future half-mast mode.
 const corner=group(0,0,-5.92);corner.name='Dalgalanan üç bayrak';
 const width=.61,height=.407;
 for(let i=0;i<3;i++){
  const x=.68+i*.61,poleHeight=i===0?3.03:2.94;
  cyl(x,.07,0,.14,.14,brass,corner);cyl(x,poleHeight/2,0,.018,poleHeight,brass,corner);sphere(x,poleHeight,.0,.039,.039,.039,brass,corner);
  const geo=new T.PlaneGeometry(width,height,15,8),arr=geo.attributes.position.array.slice();
  const flag=mesh(geo,new T.MeshStandardMaterial({map:makeFlag(i),side:T.DoubleSide,roughness:.82}),x+width/2,poleHeight-.29,0,1,1,1,corner,false);
  flag.name=['Türk bayrağı','Sarı-kırmızı bayrak','DGS bayrağı'][i];flags.push({geo,arr,i,width,object:flag});
 }
}
function waterTexture(){
 return texture(512,256,(c,w,h)=>{
  c.fillStyle='#538d8e';c.fillRect(0,0,w,h);
  for(let i=0;i<520;i++){const x=rng()*w,y=rng()*h,len=8+rng()*43;c.strokeStyle=i%3===0?'#c7dfcf55':i%3===1?'#315f6555':'#7bb1b077';c.lineWidth=.6+rng()*1.25;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len*.5,y-1.0,x+len,y+.4);c.stroke()}
 },[5,2]);
}
function skyline(){
 // Stylised Bosphorus panorama, not a geographic reconstruction. The near
 // waterfront starts outside the back glazing; the opposite shore is distant.
 const view=group();view.name='Boğaz manzarası';
 const seaMat=new T.MeshStandardMaterial({map:waterTexture(),color:0xffffff,roughness:.46,metalness:.05,emissive:0x254844,emissiveIntensity:.03});
 const sea=box(0,-.84,-25.4,72,.14,26.4,seaMat,view,false);sea.name='Boğaz su yüzeyi';sea.receiveShadow=false;
 box(0,-.32,-40.5,72,.78,5.1,mat(0x9b927b),view,false);
 box(0,-.65,-48,72,1.0,15,mat(0x758579),view,false);
 for(let i=0;i<7;i++)sphere(-28+i*9.2,1.1,-48.8-(i%2)*2,7.8,1.1+(i%3)*.60,5.0,mat([0x84958a,0x909d8e,0x788e87][i%3]),view,false);
 const farWindow=new T.MeshStandardMaterial({color:0x8a806d,emissive:0xffd59c,emissiveIntensity:0,roughness:.9});
 for(let i=0;i<25;i++){
  const x=(i%13-6)*3.1+(i>=13?1.1:0),z=-39.0-Math.floor(i/13)*4.6-rng()*1.4,h=1.15+rng()*2.55,w=1.45+rng()*.60;
  const m=mat([0xcbb9a3,0xc1a28b,0xa79e87,0xc5b8aa][i%4]);box(x,h*.5-.03,z,w,h,1.7,m,view,false);
  box(x,h-.03,z,w+.08,.09,1.78,mat(0x876f60),view,false);
  for(let j=0;j<Math.min(3,Math.floor(h/.7));j++)for(let k=0;k<2;k++)
   box(x+(k-.5)*.68,.38+j*.7,z+.862,.25,.28,.018,farWindow,view,false);
 }
 lighting.water=seaMat;lighting.shoreWindows=farWindow;
}
// Batch only static opaque meshes with identical geometry and material. Keep interactive
// room objects, animated characters, flag fabric, signage and translucent glass independent.
function batchStatic(){
 world.updateMatrixWorld(true);const excluded=new Set([...pickTargets,...actors.map(a=>a.object),...flags.map(f=>f.geo),...confetti.map(c=>c.p),releaseSign,warningSign]);
 const buckets=new Map();const inside=o=>{for(let q=o;q&&q!==world;q=q.parent)if(excluded.has(q))return true;return false};
 world.traverse(o=>{if(!o.isMesh||o.material.transparent||inside(o)||excluded.has(o.geometry)||Array.isArray(o.material))return;
 const key=o.geometry.uuid+'|'+o.material.uuid+'|'+o.castShadow+'|'+o.receiveShadow;
 if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(o)});
 for(const list of buckets.values()){if(list.length<4)continue;const sample=list[0],batch=new T.InstancedMesh(sample.geometry,sample.material,list.length);batch.castShadow=sample.castShadow;batch.receiveShadow=sample.receiveShadow;
 const inv=world.matrixWorld.clone().invert();list.forEach((o,i)=>{batch.setMatrixAt(i,inv.clone().multiply(o.matrixWorld));o.removeFromParent()});batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();world.add(batch);staticInstances+=list.length;staticBatches++}
}
function setup(){
 scene=new T.Scene();scene.background=new T.Color(0xd3deda);scene.fog=new T.Fog(0xd3deda,26,68);
 camera=new T.PerspectiveCamera(65,1,.07,120);
 renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,host.clientWidth<550?1.2:1.4));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;
 host.insertBefore(renderer.domElement,labelLayer);renderer.domElement.setAttribute('aria-label','Etkileşimli 3D ofis sahnesi');renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('3D bağlantısı kesildi. Oda seçimi kullanılabilir.')});renderer.domElement.addEventListener('pointerup',clickScene);
 world=group(0,0,0,scene);wood=surface(woodTexture(),.56);stone=surface(stoneTexture(),.66);frameMat=mat(0x554135,.52,.34);glass=new T.MeshStandardMaterial({color:0xbecfc1,transparent:true,opacity:.13,roughness:.18,metalness:.1,depthWrite:false,side:T.DoubleSide});cream=mat(0xe8ddcc);dark=mat(0x42372e);brass=mat(0xc9a56d,.38,.65);
 const hemi=new T.HemisphereLight(0xffecd4,0x776255,2.05);scene.add(hemi);const sun=new T.DirectionalLight(0xffe4b6,2.65);sun.position.set(-4.2,12,-6);sun.target.position.set(0,0,2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-14;sun.shadow.camera.right=14;sun.shadow.camera.top=13;sun.shadow.camera.bottom=-13;sun.shadow.camera.near=.5;sun.shadow.camera.far=44;sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;scene.add(sun,sun.target);const fill=new T.DirectionalLight(0xf0d8bb,1.05);fill.position.set(0,5,12);scene.add(fill);lighting={hemi,sun,fill};
 box(0,-.12,0,16.7,.22,25.1,stone);
 box(0,.005,0,4.68,.04,24.9,stone);
 for(const x of [-2.27,2.27])box(x,.035,0,.045,.024,24.8,brass,world,false);
 // Panoramic window wall on three sides, warm bronze frames.
 for(let i=0;i<8;i++){const x=-7.25+i*2.07;glassPanel(x,1.79,-11.85,2.06,3.55);box(x,.15,-11.85,2.06,.25,.15,mat(0x9e8872))}
 for(const side of [-1,1])for(let i=0;i<9;i++){const z=-10.5+i*2.64;glassPanel(side*8.25,1.8,z,2.62,3.54,'x');box(side*8.25,.16,z,.16,.29,2.66,mat(0x97816b))}
 // Glass atrium instead of the opaque corridor slab. Light oak framing casts
 // real directional shadows; glazing itself remains non-shadow-casting.
 const oakBeam=mat(0xc7a77f,.65),oakSlat=mat(0xd3b88f,.68);
 const roofGlass=new T.MeshStandardMaterial({color:0xc9dddf,opacity:.16,transparent:true,side:T.DoubleSide,metalness:.05,roughness:.22,depthWrite:false});
 const roofGroup=group();roofGroup.name='Cam çatı ve açık meşe kirişler';
 for(const side of [-1,1]){
   box(side*2.44,3.75,0,.24,.25,24.4,oakBeam,roofGroup);
   box(side*8.1,3.68,0,.28,.24,24.4,oakBeam,roofGroup);
   box(side*.79,3.91,0,.045,.08,24.0,frameMat,roofGroup);
   for(let j=0;j<9;j++)box(side*5.28,3.72,-10+j*2.85,5.6,.12,.15,oakSlat,roofGroup);
 }
 const roofPaneGeo=new T.PlaneGeometry(4.55,2.30);
 for(let i=0;i<10;i++){
   const z=10.8-i*2.4;
   const pane=mesh(roofPaneGeo,roofGlass,0,3.97,z,1,1,1,roofGroup,false);pane.rotation.x=-Math.PI/2;pane.name='Cam çatı paneli';
   box(0,3.83,z+1.2,4.79,.19,.16,oakBeam,roofGroup);
 }
 box(0,3.83,-12,4.79,.19,.16,oakBeam,roofGroup);
 // Narrow pendants at the sides keep the central daylight opening unobstructed.
 const lampMat=new T.MeshStandardMaterial({color:0xffebcb,emissive:0xffd199,emissiveIntensity:.8,roughness:.34});
 lighting.lampMat=lampMat;lighting.roofGlass=roofGlass;
 // Two shadow-free warm pools add evening mood without extra shadow maps.
 lighting.interiorLights=[3.1,-4.0].map(z=>{const l=new T.PointLight(0xffd4a2,0,12,2);l.position.set(0,3.38,z);scene.add(l);return l});
 for(let i=0;i<6;i++){const z=9.6-i*3.85;for(const side of [-1,1]){box(side*1.75,3.63,z,.023,.35,.024,frameMat,roofGroup,false);sphere(side*1.75,3.43,z,.095,.095,.095,lampMat,roofGroup,false)}}
 for(const r of rooms.filter(r=>r.id!=='secretary'))roomDecor(r);
 // Reception in front of CEO, two distinct women.
 const rec=group(0,0,-5.40);box(0,.53,0,2.5,1.06,.63,wood,rec);box(0,1.08,0,2.64,.085,.74,mat(0xf0e0ca,.36),rec);box(0,.59,.331,1.86,.47,.025,mat(0xa99172),rec);facePlane(0,.62,.352,1.64,.47,sign('SEKRETERYA',''),rec);for(let i=0;i<2;i++){monitor((i-.5)*1.2,1.26,-.17,rec);const a=person(i===0?'Sarışın sekreter':'Kumral sekreter',(i-.5)*1.13,-6.0,'woman',i===0?0xc5a06a:0x654434,i===0?0x8a5a53:0x6f7c60);a.object.rotation.y=0}
 plant(-1.77,7.7,1.15);plant(1.77,7.7,1.15);plant(-1.78,-6.48,1.0);plant(1.78,-6.48,1.0);
 createFlags();skyline();
 // Freestanding framed studio name at the entry, not a third-party logo.
 facePlane(0,3.18,-5.75,2.35,.48,sign('DEMİR GAMES STUDIO','OFİS SOKAĞI'));
 const walker1=person('Koridor çalışanı 1',-1.12,2.3,'woman',0x4c2a20,0x9a655a,0xc48f76,world,{hairStyle:'bun',skirtColor:0x6a4948});const walker2=person('Koridor çalışanı 2',1.15,-1.4,'woman',0xc6a779,0x687d63,0xd1a18c,world,{hairStyle:'long',skirtColor:0x485c48});walker1.walk={x:-1.08,z:2.0,range:2.7,speed:.55};walker2.walk={x:1.13,z:-1.6,range:2.5,speed:.44};
 const walker3=person('Koridor çalışanı 3',-1.10,-3.1,'woman',0x8c4a30,0xb89b82,0xc68f71,world,{hairStyle:'long',skirtColor:0x794849});walker3.walk={x:-1.10,z:-3.0,range:1.15,speed:.46,phase:.75};
 courier=person('Satış kuryesi',1.24,4,'woman',0x5b3629,0x81704c);box(.24,.75,.04,.15,.28,.27,mat(0xb68850),courier.object);courier.object.visible=false;
 visitor=person('Ziyaretçi',-1.1,6.1,'woman',0x9a622e,0x9c6a68);visitor.object.visible=false;technician=person('Teknik destek uzmanı',1.0,6.5,'woman',0x312c23,0x7e6e55);box(.24,.82,.03,.16,.24,.23,mat(0x483b2f),technician.object);technician.object.visible=false;
 releaseSign=facePlane(-2.53,2.66,-3.12,1.75,.65,sign('YENİ SÜRÜM','MİYO'),world,Math.PI/2);releaseSign.visible=false;
 warningSign=facePlane(2.51,2.60,3.7,1.67,.61,sign('TEKNİK DESTEK','ZARFLA'),world,-Math.PI/2);warningSign.visible=false;
 const cgeo=new T.BoxGeometry(.04,.08,.014);const cols=[0xe7bc6c,0xa94b47,0xf6e6cf,0xa78e72];for(let i=0;i<28;i++){const p=mesh(cgeo,mat(cols[i%4]),0,0,0,1,1,1,world,false);p.visible=false;confetti.push({p,dx:rng()*1.8-.9,dz:rng()*2.2-1.1,dy:rng()*2.2,phase:rng()*6.28})}
 batchStatic();buildLabels();resize();new ResizeObserver(resize).observe(host);selectRoom('overview',true);setLight('day');fallback.hidden=true;ready=true;$('#scene-status').textContent='3D · Canlı örnek';requestAnimationFrame(tick);
}
function fail(message){failed=true;ready=false;fallback.hidden=false;$('#fallback-text').textContent=message;$('#scene-status').textContent='Sade görünüm';if(renderer)renderer.domElement.style.display='none';labelLayer.innerHTML=''}
function resize(){if(!renderer||failed)return;const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=cameraPose(selected)[2];camera.updateProjectionMatrix();if(selected==='overview'){const [p,l]=cameraPose(selected);targetPos.set(...p);targetLook.set(...l);if(frame===0||paused){camera.position.copy(targetPos);look.copy(targetLook);camera.lookAt(look)}}}
function setLight(mode){
 const modes={
  day:{bg:0xd3deda,sun:0xffe4b6,si:2.65,sky:0xffecd4,ground:0x776255,hi:2.05,fill:0xf0d8bb,fi:1.05,ex:1.14,lamp:.8,pool:0,water:0xffffff,waterGlow:.03,shore:0,glass:0xc9dddf},
  evening:{bg:0xcba28b,sun:0xffb36f,si:1.45,sky:0xffe1ca,ground:0x776051,hi:1.55,fill:0xffddba,fi:1.15,ex:1.18,lamp:1.55,pool:5.5,water:0xe9ccb3,waterGlow:.06,shore:.45,glass:0xe4c3ab},
  night:{bg:0x35433e,sun:0xc3d6cf,si:.15,sky:0xe8e8dc,ground:0x6b6055,hi:1.25,fill:0xffe0bc,fi:1.42,ex:1.22,lamp:2.15,pool:10,water:0x687f77,waterGlow:.10,shore:1.15,glass:0x80948c}
 };
 const m=modes[mode];if(!m)return;lightMode=mode;$$('[data-light]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.light===mode)));if(!scene)return;
 scene.background.set(m.bg);scene.fog.color.set(m.bg);lighting.sun.color.set(m.sun);lighting.sun.intensity=m.si;
 lighting.hemi.color.set(m.sky);lighting.hemi.groundColor.set(m.ground);lighting.hemi.intensity=m.hi;
 lighting.fill.color.set(m.fill);lighting.fill.intensity=m.fi;renderer.toneMappingExposure=m.ex;
 lighting.lampMat.emissiveIntensity=m.lamp;lighting.interiorLights.forEach(l=>{l.intensity=m.pool});
 lighting.water.color.set(m.water);lighting.water.emissiveIntensity=m.waterGlow;
 lighting.shoreWindows.emissiveIntensity=m.shore;lighting.roofGlass.color.set(m.glass);
}
$$('[data-light]').forEach(b=>b.onclick=()=>setLight(b.dataset.light));
function buildLabels(){const coords={arrowtile:[-2.37,2.77,4.2],zarfla:[2.37,2.77,4.2],miyo:[-2.37,2.77,-2.6],soon:[2.37,2.77,-2.6],ceo:[0,3.10,-7.05],gm:[4.7,2.85,-7.04],treasury:[-4.7,2.85,-7.04],secretary:[0,1.13,-5.1]};for(const r of rooms){const b=document.createElement('button');b.textContent=r.name;b.type='button';b.setAttribute('aria-label',r.name+' odasına git');b.onclick=()=>selectRoom(r.id);labelLayer.append(b);labels.push({id:r.id,button:b,pos:new T.Vector3(...coords[r.id])})}}
function updateLabels(){const w=host.clientWidth,h=host.clientHeight,occupied=[];for(const l of labels){l.button.hidden=true;if(selected!=='overview'&&selected!==l.id)continue;const p=l.pos.clone().project(camera),x=(p.x+1)*w/2,y=(1-p.y)*h/2;if(p.z< -1||p.z>1||x<38||x>w-38||y<52||y>h-68)continue;if(occupied.some(q=>Math.abs(q.x-x)<((w<550)?75:95)&&Math.abs(q.y-y)<38))continue;l.button.style.left=x+'px';l.button.style.top=y+'px';l.button.classList.toggle('selected',selected===l.id);l.button.hidden=false;occupied.push({x,y})}}
function clickScene(e){if(!ready)return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);const ray=new T.Raycaster();ray.setFromCamera(pointer,camera);const hits=ray.intersectObjects(pickTargets,true);for(const hit of hits){let o=hit.object;while(o&&!o.userData.room)o=o.parent;if(o?.userData.room){selectRoom(o.userData.room);break}}}
function path(a,points,t){const total=points.length-1,p=Math.max(0,Math.min(total-.00001,t*total)),i=Math.floor(p),f=p-i,from=points[i],to=points[i+1];a.object.position.set(T.MathUtils.lerp(from[0],to[0],f),0,T.MathUtils.lerp(from[1],to[1],f));a.object.rotation.y=Math.atan2(to[0]-from[0],to[1]-from[1]);poseWalk(a,t*34,1)}
function activate(type){const now=sim;switch(type){
 case'release':data.miyo.releases++;announce('Miyo · Yeni sürüm kutlaması başladı.');selectRoom('miyo');if(ready){animations=animations.filter(a=>a.type!=='release');animations.push({type,start:now,duration:7.0});releaseSign.visible=true;for(const c of confetti)c.p.visible=true}break;
 case'sale':data.zarfla.sales++;announce('Zarfla · Satış kuryesi Hazine’ye gidiyor.');selectRoom('treasury');if(ready){followCourier=!paused;animations=animations.filter(a=>a.type!=='sale');animations.push({type,start:now,duration:8.5});courier.object.visible=true;path(courier,[[1.2,3.7],[1.2,-4.6],[-3.6,-6.8],[-5.45,-8.6]],0)}break;
 case'install':data.arrowtile.installs+=25;announce('Arrowtile · 25 örnek kurulum ve yeni ziyaretçi.');selectRoom('arrowtile');if(ready){animations=animations.filter(a=>a.type!=='install');animations.push({type,start:now,duration:5.5});visitor.object.visible=true}break;
 case'crash':data.zarfla.crashes++;announce('Zarfla · Teknik destek uzmanı odaya yönlendirildi.');selectRoom('zarfla');if(ready){animations=animations.filter(a=>a.type!=='crash');animations.push({type,start:now,duration:6.5});warningSign.visible=true;technician.object.visible=true}break;
 }refresh()}
$$('[data-event]').forEach(b=>b.onclick=()=>activate(b.dataset.event));
$('#reset').onclick=()=>{data=structuredClone(dataDefaults);animations=[];if(ready){for(const a of [courier,visitor,technician])a.object.visible=false;releaseSign.visible=warningSign.visible=false;for(const c of confetti)c.p.visible=false}announce('Örnek veri sıfırlandı.');selectRoom('overview');};
function updateAnimations(dt){for(const a of actors){if(a.walk){const w=a.walk,phase=w.phase||0,t=sim*w.speed+phase,z=w.z+Math.sin(t)*w.range;a.object.position.set(w.x,0,z);a.object.rotation.y=Math.cos(t)>=0?0:Math.PI;poseWalk(a,sim*4.8+phase,1)}}for(const flag of flags){const p=flag.geo.attributes.position;for(let i=0;i<p.count;i++){const x=flag.arr[i*3],y=flag.arr[i*3+1],wave=(x+flag.width/2)*.15*Math.sin(sim*3+x*13+flag.i);p.setXYZ(i,x,y,wave)}p.needsUpdate=true}
 for(const a of animations){const progress=Math.max(0,Math.min(1,(sim-a.start)/a.duration));if(a.type==='release'){releaseSign.visible=progress<1;for(const c of confetti){c.p.visible=progress<1;const t=(progress*3+c.phase)%1;c.p.position.set(-3.05+c.dx,2.9-t*1.8,-3.1+c.dz);c.p.rotation.set(t*6,c.phase+t*7,t*4)}}
 if(a.type==='sale'){path(courier,[[1.2,3.7],[1.2,-4.6],[-3.6,-6.8],[-5.45,-8.6]],progress);courier.object.visible=progress<1;if(followCourier&&progress<1){const x=courier.object.position.x,z=courier.object.position.z;targetPos.set(T.MathUtils.clamp(x*.5,-2.1,1.3),2.5,Math.min(10.5,z+3.1));targetLook.set(x,1.1,z-.5)}if(progress>=1){if(followCourier)selectRoom('treasury');announce('Zarfla · Örnek satış Hazine’ye ulaştı.')}}
 if(a.type==='install'){path(visitor,[[-1.1,6.1],[-1.1,3.85],[-4.2,3.85]],progress);visitor.object.visible=progress<1}
 if(a.type==='crash'){path(technician,[[1,6.5],[1,3.85],[4.1,3.85]],progress);warningSign.visible=progress<1;technician.object.visible=progress<1}
 }animations=animations.filter(a=>(sim-a.start)<a.duration)}
function tick(t){if(!ready||failed)return;requestAnimationFrame(tick);if(hidden){last=t;return}const dt=Math.min(.1,(t-last)/1000);last=t;if(!paused){sim+=dt;updateAnimations(dt);const k=1-Math.exp(-dt*5);camera.position.lerp(targetPos,k);look.lerp(targetLook,k)}else{camera.position.copy(targetPos);look.copy(targetLook)}
 camera.lookAt(look);
 // Limit render cadence, keep interactions available while paused; desktop/mobile real device performance not assumed.
 if(t-lastDraw<30)return;lastDraw=t;camera.updateMatrixWorld();renderer.render(scene,camera);updateLabels();frame++;frameCount++;actualDraws=renderer.info.render.calls;actualTriangles=renderer.info.render.triangles;
}
window.__officePreview={get state(){return {ready,failed,selected,lightMode,paused,frame,totals:totals(),data:structuredClone(data),objectCount:world?.children.length??0,drawCalls:actualDraws,triangles:actualTriangles,staticInstances,staticBatches,activeEvents:animations.map(a=>a.type),revision:T.REVISION,externalAssets:0}},selectRoom,activate};
try{setup()}catch(err){console.error('3D ofis başlatılamadı',err);fail('3D görüntü açılamadı. Oda detayları ve örnek olaylar kullanılabilir.');refresh()}
