import * as T from './vendor/three.module.min.js';
import {goruntuIsleme, ortamDokusu, yuzeyHaritalari} from './kalite3d.js';
import {kadinFiguru, SAC_RENKLERI, SAC_BICIMLERI, PAYLASILAN_FIGUR_GEOMETRILERI} from './figur3d.js';

// Panel contract: no account/network access, no mutation of incoming data.
export const EKIPLER=['Araştırma','Tasarım','Yazılım','Test','Finans','Hukuk','Sistem Güvenliği','Müşteri Hizmetleri','Teknik Destek','Bilgi Teknolojileri','İnsan Kaynakları'];
const ACCENTS=[0xa97047,0x799077,0x9f5963,0x98785f,0x8c8071,0x71554a,0x53766d,0xa67e57];
const fmt=n=>Number.isFinite(n)?new Intl.NumberFormat('tr-TR',{maximumFractionDigits:0}).format(n):'—';
export function planla(veri={}){
 const a=[],ids=new Set();
 for(const p of [...(Array.isArray(veri.apps)?veri.apps:[]),...(Array.isArray(veri.projeler)?veri.projeler:[])]){
  if(!p||p.arsiv)continue;const id=String(p.id||p.paket||'');if(!id||ids.has(id))continue;ids.add(id);
  a.push({id,ad:String(p.ad||p.name||id),kind:'app',p});
 }
 a.push({id:'__site',ad:'Zamanname',kind:'site',p:veri.site||{}},{id:'__yt',ad:'Fındık’ın Masal Ormanı',kind:'channel',p:veri.yt||{}});
 const extras=Math.max(2+(a.length%2),2*Math.ceil(EKIPLER.length/2)-a.length);for(let i=0;i<extras;i++)a.push({id:'__soon'+i,ad:'YAKINDA',kind:'soon',p:{}});
 const rows=Math.ceil(a.length/2),step=4.9,front=step*(rows-1)/2,back=-front-5.6;
 const rooms=a.map((r,i)=>({...r,x:i%2?5.05:-5.05,z:front-Math.floor(i/2)*step,accent:ACCENTS[i%ACCENTS.length]}));
 return {rooms,rows,step,front,back,teams:EKIPLER.map((ad,i)=>({id:'__team'+i,ad,x:i%2?5.05:-5.05,z:front-Math.floor(i/2)*step}))};
}
export function olaylar(veri={}){
 const supplied=Array.isArray(veri.canli)?veri.canli:null;
 const es=globalThis.Yerleske?.ESLE;
 return (Array.isArray(veri.apps)?veri.apps:[]).map(a=>{
  const x=supplied?.find(c=>String(c.id)===String(a.id));
  if(supplied)return {id:String(a.id),isci:Math.max(0,Math.min(5,Number(x?.isci)||0)),konfeti:!!x?.konfeti,kirmizi:!!x?.kirmizi,satis:!!x?.satis};
  return {id:String(a.id),isci:es?.isci?es.isci(a):a.kurulu>0?Math.min(5,Math.round(Math.sqrt(a.kurulu)/2)):0,
  konfeti:es?.konfeti?!!es.konfeti(a):Number.isFinite(a.yeniSurumGun)&&a.yeniSurumGun>=0&&a.yeniSurumGun<=3,
  kirmizi:es?.durum?es.durum(a)==='kirmizi':(Number.isFinite(a.crash)&&a.crash>1.09)||(Number.isFinite(a.anr)&&a.anr>.47),satis:es?.kamyon?!!es.kamyon(a):!!a.satis7};
 });
}
export function istanbul(date=new Date()){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(date).map(x=>[x.type,+x.value]));
 const s=p.hour+p.minute/60,doy=(Date.UTC(p.year,p.month-1,p.day)-Date.UTC(p.year,0,0))/864e5,yg=6.2+1.3*Math.cos(2*Math.PI*(doy-172)/365),d=13.08-yg,b=13.08+yg;
 return {mode:s<d-.6||s>=b+.7?'night':s<d+.4||s>=b-.5?'evening':'day',half:p.month===11&&p.day===10};
}
export function goster(kap,veri={},ortak={}){
 if(!kap||typeof kap.appendChild!=='function')throw new TypeError('3D sahne kabı gerekli');
 if(kap.__sokak3d)kap.__sokak3d.yokEt();
 const root=document.createElement('div');root.className='sokak3d-kap';root.style.cssText='position:relative;width:100%;height:100%;min-height:280px;overflow:hidden;background:#b7bcb0;isolation:isolate;';
 const fail=(e)=>{root.remove();throw e};
 let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});}catch(e){return fail(e)}
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const qualityQuery=new URLSearchParams(globalThis.location?.search||'').get('kalite');
 const forcedQuality=['yuksek','orta'].includes(qualityQuery)?qualityQuery:null;
 let high=true,introUntil=0,firstFrame=true;
 const post=goruntuIsleme(renderer);
 let hdr=null,environment=null;
 if(renderer.isWebGLRenderer&&renderer.capabilities.isWebGL2){
   const generator=new T.PMREMGenerator(renderer);
   hdr=ortamDokusu();
   try{environment=generator.fromEquirectangular(hdr)}
   catch(e){console.warn('K4 ortam ışığı hazırlanamadı',e)}
   finally{generator.dispose();hdr.dispose()}
 }
 renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y;';renderer.domElement.setAttribute('aria-label','Demir Games Studio üç boyutlu ofisi');
 root.appendChild(renderer.domElement);kap.appendChild(root);
 let scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.08,190),world,actors=[],flags=[],pickTargets=[],lighting={},effects=[],allTex=new Set(),allGeo=new Set(),allMat=new Set();
 let data=veri,plan=planla(data),visible=true,disposed=false,motion=matchMedia('(prefers-reduced-motion: reduce)'),reduced=motion.matches,raf=0,last=0,sim=0,lastDraw=0,lastTime=0,modeOverride=null,selected='genel',cursor=0,frame=0,stats={fps:0,dpr:1},cameraTarget=new T.Vector3(),lookTarget=new T.Vector3(),look=new T.Vector3();
const rng=(seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296})(983);
const materials=new Map(),surfaceMaps=new Map(); const palette={wall:0xd8cabe,stone:0xb9b1a0,metal:0x423730,brass:0xb48b54,wood:0x83593c,white:0xf3e8d4,stoneDark:0x56504a};
function detail(kind,repeat=[1,1]){
 const key=kind+repeat.join(',');
 if(!surfaceMaps.has(key))surfaceMaps.set(key,yuzeyHaritalari(kind,repeat));
 return surfaceMaps.get(key);
}
function mat(c,roughness=.75,metalness=0,kind){
 const k=[c,roughness,metalness,kind].join();
 if(!materials.has(k)){
  const maps=kind?detail(kind,[2,2]):{};
  materials.set(k,new T.MeshStandardMaterial({color:c,roughness,metalness,...maps,normalScale:new T.Vector2(.45,.45)}));
 }
 return materials.get(k);
}
const boxGeo=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,14,10),cylGeo=new T.CylinderGeometry(1,1,1,12),coneGeo=new T.ConeGeometry(1,1,10),torusGeo=new T.TorusGeometry(1,.1,8,24);
function mesh(geo,m,x,y,z,sx=1,sy=1,sz=1,parent=world,shadow=true){const a=new T.Mesh(geo,m);a.position.set(x,y,z);a.scale.set(sx,sy,sz);a.castShadow=shadow;a.receiveShadow=true;parent.add(a);return a}
const box=(x,y,z,w,h,d,m,p=world,shadow=true)=>mesh(boxGeo,m,x,y,z,w,h,d,p,shadow);
const sphere=(x,y,z,rx,ry,rz,m,p=world,shadow=true)=>mesh(sphereGeo,m,x,y,z,rx,ry,rz,p,shadow);
const cyl=(x,y,z,r,h,m,p=world,shadow=true)=>mesh(cylGeo,m,x,y,z,r,h,r,p,shadow);
function group(x=0,y=0,z=0,p=world){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function texture(w,h,draw,repeat=[1,1]){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');draw(c,w,h);const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=4;allTex.add(t);return t}
function woodTexture(){return texture(512,512,(c,w,h)=>{c.fillStyle='#a17651';c.fillRect(0,0,w,h);for(let i=0;i<8;i++){const x=i*64;const l=113+rng()*32;c.fillStyle='rgb('+Math.floor(l+28)+','+Math.floor(l)+','+Math.floor(l-33)+')';c.fillRect(x,0,64,h);c.strokeStyle='#49352188';c.lineWidth=1;c.strokeRect(x,0,64,h);c.beginPath();c.moveTo(x,80+(i%3)*140);c.lineTo(x+64,80+(i%3)*140);c.stroke();for(let j=0;j<24;j++){c.strokeStyle=rng()>.5?'#f7d9ad24':'#38251715';const x0=x+rng()*64;c.beginPath();c.moveTo(x0,0);c.bezierCurveTo(x0+rng()*9,170,x0-rng()*8,350,x0+2,512);c.stroke()}}},[1.5,3])}
function stoneTexture(){return texture(512,512,(c,w,h)=>{c.fillStyle='#cac1ae';c.fillRect(0,0,w,h);for(let i=0;i<3000;i++){c.fillStyle=rng()>.5?'#fff4d31c':'#5a504012';const x=rng()*w,y=rng()*h;c.fillRect(x,y,1+rng()*9,.6+rng()*2)}c.strokeStyle='#756b5c55';c.lineWidth=2;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*w/4,0);c.lineTo(i*w/4,h);c.stroke();c.beginPath();c.moveTo(0,i*h/4);c.lineTo(w,i*h/4);c.stroke()}},[2,5])}
function surface(map,roughness,kind){
 return new T.MeshStandardMaterial({map,roughness,...detail(kind,[5,8]),normalScale:new T.Vector2(.45,.45),metalness:kind==='stone'?.09:0,envMapIntensity:kind==='stone'?.83:.36});
}
function facePlane(x,y,z,w,h,t,p=world,rot=0){const m=new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false});const a=mesh(new T.PlaneGeometry(w,h),m,x,y,z,1,1,1,p,false);a.rotation.y=rot;return a}
function sign(txt,sub,accent=0x794e3d){return texture(1024,384,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#3f3029';c.roundRect(6,6,w-12,h-12,26);c.fill();c.strokeStyle='#c4a57b';c.lineWidth=6;c.stroke();c.fillStyle='#f7eada';c.font='bold 98px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,sub?142:192,w-26);if(sub){c.fillStyle='#d5bba3';c.font='46px system-ui';c.fillText(sub,w/2,260,w-60)}})}
function graphicTex(r){return texture(384,256,(c,w,h)=>{const hex='#'+r.accent.toString(16).padStart(6,'0');const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#302820');g.addColorStop(1,hex);c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff2d7';c.textAlign='center';c.font='bold 55px system-ui';let sym={arrow:'→',cat:'◉',envelope:'✉',plus:'+',ceo:'DGS',gm:'GM',secretary:'●',treasury:'₺'}[r.symbol];c.fillText(sym,w/2,108);c.font='bold 30px system-ui';c.fillText(r.name,w/2,173,w-16);c.font='16px system-ui';c.fillStyle='#ead7c4';c.fillText(r.id==='soon'?'YENİ PROJE ALANI':'DEMİR GAMES STUDIO',w/2,217)})}
let wood,stone,frameMat,glass,cream,dark,brass,cloth,rug;
function plant(x,z,size=1,p=world){const g=group(x,0,z,p);g.scale.setScalar(size);cyl(0,.23,0,.22,.46,mat(0xa88569),g);cyl(0,.465,0,.23,.04,mat(0x473d32),g);cyl(0,.8,0,.018,.7,mat(0x795839),g);for(let i=0;i<7;i++){const a=i*2.399,leaf=sphere(Math.cos(a)*.18,.72+i*.075,Math.sin(a)*.18,.13,.24,.075,mat([0x75835b,0x456342,0x596e43][i%3]),g);leaf.rotation.z=Math.sin(a)*.7;leaf.rotation.y=a}}
function chair(x,z,rot=0,color=0x746356,p=world){const g=group(x,0,z,p);g.rotation.y=rot;cyl(0,.27,0,.05,.35,dark,g);for(let i=0;i<4;i++){const a=i*Math.PI/2;const b=box(Math.sin(a)*.115,.09,Math.cos(a)*.115,.035,.035,.25,frameMat,g);b.rotation.y=a;cyl(Math.sin(a)*.24,.065,Math.cos(a)*.24,.04,.06,dark,g)}box(0,.48,0,.48,.12,.45,mat(color,.63,0,'leather'),g);box(0,.79,.20,.47,.47,.10,mat(color,.63,0,'leather'),g);return g}
function monitor(x,y,z,p){box(x,y,z,.58,.35,.035,dark,p);box(x,y,z+.021,.535,.30,.014,mat(0x53594e,.42),p,false);box(x-.095,y+.07,z+.031,.25,.025,.008,mat(0xd3ae76),p,false);box(x-.035,y-.015,z+.033,.36,.018,.008,mat(0xa7b398),p,false);box(x,y-.24,z,.04,.15,.04,frameMat,p);box(x,y-.31,z,.27,.025,.17,frameMat,p)}
function desk(x,z,rot=0,wide=1.5,p=world){const g=group(x,0,z,p);g.rotation.y=rot;box(0,.77,0,wide,.075,.77,wood,g);for(const k of [-1,1])box(k*(wide/2-.09),.385,0,.067,.75,.58,frameMat,g);box(0,.12,-.2,wide-.15,.06,.06,frameMat,g);monitor(-wide*.16,1.11,-.18,g);box(.22,.82,.06,.38,.018,.16,dark,g);box(.50,.82,.10,.10,.02,.14,cream,g);cyl(.44,.91,-.20,.055,.19,mat(0xb7a695),g);chair(0,.65,0,0x807467,g);return g}
function sofa(x,z,rot=0,p=world){const g=group(x,0,z,p);g.rotation.y=rot;const m=mat(0x9c8773,.87,0,'cloth');box(0,.29,0,1.55,.32,.63,m,g);box(0,.70,-.25,1.55,.56,.19,m,g);for(const k of [-1,1]){box(k*.72,.55,0,.16,.38,.65,m,g);box(k*.38,.49,.015,.67,.14,.48,mat(0xb29c85),g);box(k*.62,.10,.20,.07,.17,.08,dark,g)}}
// Approximate adult proportions in metres; keep the single CEO figure distinct.
const adultProfile=Object.freeze({height:1.69,headHeight:.226,shoulderY:1.30,hipY:.86});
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
 const g=group(x,0,z,p);g.name=name;const woman=role!=='ceo',hairStyle=woman?(appearance.hairStyle||(['long','bun','bob','pony','wave'][actors.length%5])):'short';
 const mSkin=mat(skin,.81),mCoat=mat(coat),mHair=mat(hair),mSkirt=mat(appearance.skirtColor??0x554c48),mLeg=woman&&appearance.wardrobe!=='tulum'?mSkin:mat(appearance.skirtColor??0x34322e),mShoe=mat(0x39302c),mEye=mat(0x422c29);
 // Narrow oval head: ~1/7 of adult body height, lightly indicated facial features.
 const head=sphere(0,1.555,0,.080,.109,.076,mSkin,g);head.name='Yetişkin baş oranı';
 sphere(0,1.627,-.016,.088,.063,.087,mHair,g);sphere(0,1.554,-.054,.085,.105,.042,mHair,g);
 for(const side of [-1,1]){sphere(side*.077,1.55,-.002,.013,.025,.014,mSkin,g);sphere(side*.029,1.568,.072,.009,.006,.004,mEye,g)}
 sphere(0,1.548,.076,.013,.019,.014,mSkin,g);sphere(0,1.519,.068,.019,.004,.006,mat(0x965e57),g,false);
 if(woman){
   if(hairStyle==='long'||hairStyle==='wave'||hairStyle==='pony'){
     const back=sphere(0,1.438,-.072,.094,.213,.064,mHair,g);back.name='Omuz altı saç';
     for(const side of [-1,1]){const lock=sphere(side*.076,1.445,-.013,.025,.165,.040,mHair,g);lock.rotation.z=side*.06}
   }else if(hairStyle==='bob'){sphere(0,1.49,-.055,.092,.12,.056,mHair,g);for(const side of [-1,1])sphere(side*.078,1.51,-.019,.026,.09,.043,mHair,g)}else{const bun=sphere(0,1.615,-.101,.061,.057,.058,mHair,g);bun.name='Topuz';for(const side of [-1,1])sphere(side*.076,1.535,-.024,.025,.091,.035,mHair,g)}
 }
 cyl(0,1.416,0,.040,.087,mSkin,g);
 sphere(0,1.135,0,woman?.153:.174,.248,.085,mCoat,g);
 sphere(0,.978,0,woman?.115:.145,.13,.076,mCoat,g);
 if(woman){for(const side of [-1,1])sphere(side*.084,1.532,.016,.009,.012,.009,brass,g,false);}
 if(woman&&appearance.wardrobe!=='tulum'){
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
 const rec={object:g,legL,legR,armL,armR,baseX:x,baseZ:z,role,hairStyle,wardrobe:woman?(appearance.wardrobe||'skirt'):'trousers',headHeight:adultProfile.headHeight,height:adultProfile.height};
 [g,legL,legR,armL,armR].forEach(batchActorParts);actors.push(rec);return rec;
}
function poseWalk(a,phase,amp=1){const stride=a.wardrobe==='skirt'?.18:.34;a.legL.rotation.x=Math.sin(phase)*stride*amp;a.legR.rotation.x=-Math.sin(phase)*stride*amp;a.armL.rotation.x=-Math.sin(phase)*.23*amp;a.armR.rotation.x=Math.sin(phase)*.23*amp}
function markRoom(o,id){o.userData.room=id;pickTargets.push(o);return o}
function glassPanel(x,y,z,w,h,orientation='z',p=world){const g=group(x,y,z,p);if(orientation==='x')g.rotation.y=Math.PI/2;const a=box(0,0,0,w,h,.027,glass,g,false);box(-w/2,0,0,.055,h+.06,.075,frameMat,g);box(w/2,0,0,.055,h+.06,.075,frameMat,g);box(0,-h/2,0,w,.075,.075,frameMat,g);box(0,h/2,0,w,.075,.075,frameMat,g);return a}
function makeFlag(type){return texture(384,256,(c,w,h)=>{c.fillStyle=type===0?'#bd292e':type===1?'#bd3432':'#46352e';c.fillRect(0,0,w,h);
 if(type===0){c.fillStyle='#fff';c.beginPath();c.arc(150,128,63,0,Math.PI*2);c.fill();c.fillStyle='#bd292e';c.beginPath();c.arc(170,128,52,0,Math.PI*2);c.fill();c.fillStyle='#fff';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?17:38;const x=242+Math.cos(a)*r,y=128+Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.fill()}
 if(type===1){c.fillStyle='#e8b741';c.fillRect(0,0,w/2,h)}
 if(type===2){c.fillStyle='#e9c79e';c.font='bold 70px system-ui';c.textAlign='center';c.fillText('DGS',w/2,119);c.font='bold 23px system-ui';c.fillText('DEMİR GAMES STUDIO',w/2,166)}
 })}
 const toolbar=document.createElement('div');toolbar.style.cssText='position:absolute;left:8px;right:8px;bottom:8px;display:flex;gap:6px;align-items:center;z-index:2;pointer-events:none';
 const button=(label,fn,container=toolbar)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='pointer-events:auto;min-height:44px;padding:7px 11px;border:1px solid #fff4;border-radius:9px;background:#372a24e8;color:#fff;font:600 12px system-ui;cursor:pointer';b.onclick=fn;container.appendChild(b);return b};
 const sel=document.createElement('select');sel.setAttribute('aria-label','Kamera durağı');sel.style.cssText='min-width:0;max-width:60%;flex:1;pointer-events:auto;min-height:44px;border-radius:9px;border:1px solid #fff4;background:#372a24ed;color:#fff;padding:6px;font:600 12px system-ui';toolbar.appendChild(sel);
 button('‹',()=>move(-1));button('›',()=>move(1));button('Tam ekran',()=>{if(typeof ortak.tamEkran==='function')ortak.tamEkran(kap);else if(root.requestFullscreen&&!document.fullscreenElement)root.requestFullscreen().catch(()=>expand());else if(document.fullscreenElement)document.exitFullscreen?.();else expand()});root.appendChild(toolbar);
 function expand(){const on=root.dataset.expanded==='1';root.dataset.expanded=on?'0':'1';Object.assign(root.style,on?{position:'relative',inset:'',height:'100%',zIndex:''}:{position:'fixed',inset:'0',height:'100dvh',zIndex:'2147483000'});resize()}
 const status=document.createElement('div');status.style.cssText='position:absolute;top:8px;left:8px;max-width:calc(100% - 16px);pointer-events:none;padding:6px 10px;border-radius:8px;background:#372a24d9;color:#fff;font:600 11px system-ui';root.appendChild(status);
 const bilgi=document.createElement('div');bilgi.hidden=true;
 bilgi.style.cssText='position:absolute;right:8px;top:8px;max-width:50%;padding:8px;border-radius:9px;background:#372a24ee;color:#fff;font:600 12px system-ui;z-index:3;';
 const bilgiAd=document.createElement('div');bilgi.appendChild(bilgiAd);
 let selectedRoom=null;
 const git=button('Uygulamaya git',()=>{if(selectedRoom)navigate(selectedRoom)},bilgi);
 root.appendChild(bilgi);
 function odaKarti(r){
  selectedRoom=r;bilgi.hidden=false;bilgiAd.textContent=r.ad;
  const acts={app:'Uygulamaya git',site:'Siteye git',channel:'Kanala git',treasury:'Gelire git'};
  git.hidden=!acts[r.kind];if(acts[r.kind])git.textContent=acts[r.kind];
 }
 let stops=[],slowFrames=0,adaptive=false,viewW=0,viewH=0;
 function move(n){cursor=(cursor+n+stops.length)%stops.length;setStop(stops[cursor].id)}
 function setStop(id,instant=false){const s=stops.find(x=>x.id===id)||stops[0];selected=s.id;bilgi.hidden=true;selectedRoom=null;cursor=stops.indexOf(s);sel.value=s.id;status.textContent=s.ad;const [p,l]=s.pose;cameraTarget.set(...p);lookTarget.set(...l);if(instant||reduced){camera.position.copy(cameraTarget);look.copy(lookTarget);camera.lookAt(look)}}
 sel.onchange=()=>{setStop(sel.value);const r=plan.rooms.find(x=>x.id===selected);if(r)odaKarti(r);};
 function navigate(r){if(r.kind==='app')ortak.uygulamayaGit?.(r.id);else if(r.kind==='site')ortak.siteyeGit?.();else if(r.kind==='channel')ortak.kanalaGit?.();else if(r.kind==='treasury')ortak.gelireGit?.();}
 function hit(o,r){o.userData.target=r;pickTargets.push(o);return o}
 function plaque(x,y,z,w,h,ad,sub,r,rot=0,p=world){
  const o=facePlane(x,y,z,w,h,sign(ad,sub),p,rot);if(r)hit(o,r);return o
 }
 function odaEsya(room,side){
  const a=group(room.x+side*1.48,0,room.z+.83), id=room.ad.toLocaleLowerCase('tr');
  const accent=mat(room.accent,.65), pale=mat(0xe7d4aa,.60), shelf=mat(0x856247,.57,0,'wood');
  box(0,.52,0,1.22,1.04,.44,shelf,a);box(0,1.06,0,1.31,.07,.52,wood,a);
  if(id.includes('arrowtile')){
   for(let i=0;i<4;i++){const q=box(-.43+i*.28,1.11,0,.24,.08,.22,i%2?accent:pale,a);q.rotation.y=.13*i;
    box(-.43+i*.28,1.16,0,.10,.02,.039,dark,a);mesh(coneGeo,dark,-.36+i*.28,1.16,0,.035,.05,.035,a).rotation.z=-Math.PI/2;}
  }else if(id.includes('miyo')){
   sphere(0,1.27,0,.15,.19,.11,accent,a);sphere(0,1.46,.024,.13,.12,.10,accent,a);
   for(const s of [-1,1]){mesh(coneGeo,accent,s*.072,1.558,.024,.048,.10,.048,a);sphere(s*.044,1.475,.118,.011,.012,.005,dark,a);}
  }else if(id.includes('zarfla')){
   for(let i=0;i<4;i++){const z=.17-i*.09;box(-.38+i*.25,1.11,z,.26,.045,.17,pale,a);box(-.37+i*.25,1.14,z,.048,.01,.044,accent,a);}
  }else if(id.includes('bereket')){
   for(let i=0;i<2;i++){const dx=-.28+i*.56;box(dx,1.15,0,.38,.15,.31,shelf,a);for(let j=0;j<5;j++)sphere(dx-.12+j*.055,1.23,-.016,.024,.046,.028,accent,a);}
  }else if(room.kind==='channel'){
   box(0,1.47,-.18,.95,.68,.055,mat(0x448466),a);
   box(.0,1.25,.15,.25,.18,.18,dark,a);cyl(0,1.26,.24,.072,.10,frameMat,a).rotation.x=Math.PI/2;
  }else{
   for(let i=0;i<5;i++){const b=box(-.39+i*.16,1.19,0,.10,.20+i%3*.035,.23,i%2?accent:pale,a);b.rotation.z=(i-2)*.06;}
  }
 }
 function build(){
  world=group(0,0,0,scene);scene.environment=environment?.texture??null;wood=surface(woodTexture(),.57,'wood');stone=surface(stoneTexture(),.32,'stone');frameMat=mat(0x554135,.45,.40,'metal');
  glass=new T.MeshPhysicalMaterial({envMap:environment?.texture??null,envMapIntensity:.85,color:0xd9e1d5,transparent:true,opacity:.14,roughness:.22,metalness:.23,clearcoat:.62,depthWrite:false,side:T.DoubleSide});cream=mat(0xe8ddcc);dark=mat(0x42372e);brass=mat(0xc9a56d,.38,.55);
  const {front:F,back:B,step,rooms:rs,teams}=plan,edge=F+step/2+1,far=B-2.7,mid=(edge+far)/2,len=edge-far,oak=mat(0xc7a77f),wall=mat(0xdad0bf),lightwood=mat(0xd4b995);
  box(0,-.10,mid,16.5,.20,len,stone);box(0,.03,mid,4.6,.035,len,stone);
  // Short warm pools model the polished floor's broad light reflections on both tiers.
  const sheen=new T.MeshStandardMaterial({color:0xb79c81,roughness:.27,metalness:.14,envMapIntensity:.92,...detail('stone',[4,6])});
  box(0,.052,mid,3.99,.007,len-.25,sheen,world,false);
  const aoTexture=texture(64,64,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
   g.addColorStop(0,'#201b1792');g.addColorStop(.5,'#201b173d');g.addColorStop(1,'#201b1700');c.fillStyle=g;c.fillRect(0,0,w,h);});
  const ambientShadow=new T.MeshBasicMaterial({map:aoTexture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
  const shadowGeo=new T.PlaneGeometry(1,1);
  function contact(x,z,w,d,y=.055){const o=mesh(shadowGeo,ambientShadow,x,y,z,w,d,1,world,false);o.rotation.x=-Math.PI/2;}
  for(const r of rs)contact(r.x,r.z+.56,2.65,1.65,.046);
  for(const side of [-1,1]){
   box(side*2.36,.06,mid,.045,.03,len,brass,world,false);
   box(side*5.25,3.5,mid,6.0,.20,len,wood);
   box(side*2.30,4.13,mid,.13,1.04,len,glass,world,false);
   box(side*2.30,4.68,mid,.13,.10,len,oak);
   box(side*2.30,6.55,mid,.23,.22,len,oak);
   box(side*8.1,6.55,mid,.26,.22,len,oak);
  }
  const roof=new T.MeshStandardMaterial({color:0xc9dddf,opacity:.14,transparent:true,side:T.DoubleSide,depthWrite:false,roughness:.23});
  lighting.roof=roof;
  const count=Math.ceil(len/2.55);
  for(let i=0;i<count;i++){const z=edge-(i+.5)*len/count;box(0,6.68,z,4.78,.035,len/count-.14,roof,world,false);box(0,6.55,z+len/count/2,4.84,.20,.16,oak);for(const side of [-1,1])box(side*5.2,6.55,z,5.7,.10,.12,lightwood)}
  const pendant=new T.MeshStandardMaterial({color:0xffebcb,emissive:0xffc88a,emissiveIntensity:.6});lighting.lamp=pendant;
  for(let i=0;i<count;i+=2){const z=edge-(i+.5)*len/count;for(const side of [-1,1]){box(side*1.72,6.1,z,.024,.85,.024,frameMat,world,false);sphere(side*1.72,5.65,z,.13,.13,.13,pendant,world,false)}}
  for(const r of rs){
   const side=Math.sign(r.x),z=r.z,x=r.x,cx=side*2.42;
   hit(box(x,.015,z,5.15,.055,step-.12,wood),r);
   box(x,1.7,z-step/2,5.3,3.4,.09,wall);
   box(x,1.7,z+step/2,5.3,3.4,.09,wall);
   glassPanel(cx,1.58,z-1.36,2.06,3.12,'x');glassPanel(cx,1.58,z+1.78,1.25,3.12,'x');
   box(cx,3.02,z+.06,.15,.64,1.88,mat(0x5b493c));
   plaque(cx-side*.09,3.02,z+.06,1.79,.56,r.ad,r.p.tabela?.y|| (r.kind==='soon'?'YENİ PROJE':r.kind==='app'?'PROJE':r.kind==='site'?'İNTERNET SİTESİ':'YOUTUBE'),r,side>0?-Math.PI/2:Math.PI/2);
   box(x,1.28,z-step/2+.10,3.4,2.30,.07,mat(r.accent));
   plaque(x,1.65,z-step/2+.16,2.0,.72,r.ad,r.kind==='app'?(Number.isFinite(r.p.kurulu)?fmt(r.p.kurulu)+' YÜKLÜ':'VERİ BEKLENİYOR'):r.kind==='site'?fmt(r.p.tik7)+' TIKLAMA':r.kind==='channel'?fmt(r.p.abone)+' ABONE':'YENİ ALAN',r);
   if(r.kind==='soon'){plant(x+side*1.25,z-.8,.85);sofa(x,z+.3,Math.PI/2*side)}
   else {desk(x,z+.55,side*Math.PI/2,1.65);plant(x+side*1.50,z-1.25,.72);odaEsya(r,side);}

  }
  // Gallery departments: independent upper-floor geometry with corridor railing.
  for(const t of teams){const side=Math.sign(t.x),g=group(t.x,3.61,t.z);box(0,1.35,-step/2+.05,5.04,2.7,.09,wall,g);box(0,1.3,0,.06,2.55,.15,frameMat,g);desk(.6,.1,side*Math.PI/2,1.45,g);plaque(-side*2.59,2.38,0,1.8,.52,t.ad,'EKİP',null,side>0?-Math.PI/2:Math.PI/2,g);plaque(0,1.92,-step/2+.14,2.25,.61,t.ad,'EKİP',null,0,g)}
  // Back executive suite against waterfront; reception between corridor and CEO.
  const management=[{id:'__ceo',ad:'CEO',kind:'ceo',x:0},{id:'__gm',ad:'Genel Müdür',kind:'gm',x:5.35},{id:'__treasury',ad:'Hazine',kind:'treasury',x:-5.35}];
  for(const r of management){const x=r.x;hit(box(x,.016,B,5.0,.052,4.9,wood),r);
   for(const side of [-1,1])box(x+side*2.54,1.73,B,.10,3.46,4.95,wall);
   glassPanel(x-1.75,1.7,B+2.43,1.52,3.35);glassPanel(x+1.75,1.7,B+2.43,1.52,3.35);
   box(x,3.08,B+2.43,1.88,.52,.1,frameMat);plaque(x,3.08,B+2.50,1.8,.47,r.ad,r.kind==='ceo'?'TUNCAY DEMİR':r.kind==='treasury'?fmt(data.hazine?.tutar)+' '+(data.hazine?.para||'TRY'):'YÖNETİM',r);
   if(r.kind==='treasury'){hit(box(x,1.03,B-.70,1.65,2.06,.9,mat(0x746453)),r);box(x,1.08,B-.22,1.42,1.78,.05,mat(0xb0a389,.42,.3));mesh(torusGeo,brass,x,1.1,B-.18,.25,.25,.25)}
   else{desk(x,B-.8,Math.PI,2.1);sofa(x-1.2,B+1.05,Math.PI/2);plant(x+1.75,B-1.4,1.14)}
  }
  const rz=B+4.0,rec=group(0,0,rz);box(0,.54,0,2.45,1.07,.68,wood,rec);box(0,1.08,0,2.58,.07,.78,cream,rec);plaque(0,.62,.37,1.70,.48,'Sekreterya','',null,0,rec);monitor(-.55,1.25,-.2,rec);monitor(.55,1.25,-.2,rec);
  // Tea, rest and balcony are visible dedicated bays, no external assets.
  const amenity=group(0,0,edge-1.45);
  for(const side of [-1,1]){const x=side*5.10;box(x,.03,0,5.10,.08,2.6,wood,amenity);plaque(x,2.75,.6,2.05,.56,side<0?'Çay Ocağı':'Dinlenme Alanı','',null,0,amenity);if(side<0){box(x,.62,-.2,2.3,1.24,.62,wood,amenity);cyl(x-.45,1.40,-.2,.14,.33,brass,amenity);cyl(x+.45,1.40,-.2,.10,.25,cream,amenity)}else{sofa(x,-.2,0,amenity);plant(x+1.6,.1,.8,amenity)}}
  const bal=group(0,3.62,edge-1.2);box(0,0,0,4.40,.16,2.2,wood,bal);glassPanel(0,.58,.99,4.4,1.1,'z',bal);plaque(0,1.35,.98,1.85,.50,'Balkon','',null,0,bal);plant(-1.5,0,.75,bal);plant(1.5,0,.75,bal);
  for(let i=0;i<8;i++)glassPanel(-7.2+i*2.06,1.72,far+.06,2.06,3.40);
  for(let i=0;i<8;i++)glassPanel(-7.2+i*2.06,5.02,far+.06,2.06,2.74);
  const seaMat=new T.MeshStandardMaterial({color:0x5d9290,roughness:.5,emissive:0x1f4943,emissiveIntensity:.03});lighting.water=seaMat;box(0,-.82,far-14,75,.12,28,seaMat,world,false);
  box(0,-.26,far-31,74,.70,5,mat(0x968b75),world,false);
  for(let i=0;i<24;i++){const h=1.3+rng()*2.8;box((i-11.5)*2.7,h/2,far-33-(i%3)*2,1.7,h,1.6,mat([0xbdb09b,0xa69d8a,0xc3a895][i%3]),world,false)}
  const fc=group(0,0,rz-.52);for(let i=0;i<3;i++){const x=.70+i*.60;const h=3.02;cyl(x,h/2,0,.017,h,brass,fc);cyl(x,.06,0,.13,.12,brass,fc);const geo=new T.PlaneGeometry(.58,.39,12,7);const f=mesh(geo,new T.MeshStandardMaterial({map:makeFlag(i),side:T.DoubleSide}),x+.29,h-.28,0,1,1,1,fc,false);flags.push({object:f,geo,base:h-.28,arr:geo.attributes.position.array.slice()})}
  const hairs=SAC_RENKLERI;
  const coats=[0x9a5c60,0x6e846e,0xcbb8a5,0x795752,0x827262,0x967b69,0x886c83,0x545d55];
  function staff(name,x,z,i,opts={},p=world){
   const coat=coats[i%coats.length],skin=[0xcb9a7c,0xa46c54,0xd3a68e,0xad795c][i%4],hair=hairs[i%hairs.length];
   const appearance={hairStyle:SAC_BICIMLERI[i%SAC_BICIMLERI.length],skirtColor:[0x643d40,0x495d4f,0x88715d,0x534b48][i%4],wardrobe:i%4===3?'tulum':'skirt',...opts};
   if(!appearance.detail)return person(name,x,z,'woman',hair,coat,skin,p,appearance);
   const a=kadinFiguru(p,{name,hair,coat,skin,...appearance},mat);
   a.object.position.set(x,0,z);a.baseX=x;a.baseZ=z;actors.push(a);
   return a;
  }
  person('Tuncay Demir',.81,B-.16,'ceo',0x46372c,0x514136,0xbf9478);
  staff('Genel Müdür',5.9,B-.35,1);
  const left=staff('Sarışın sekreter',-.57,rz-.62,0,{detail:true,wardrobe:'dress',iris:0x687a54});
  const right=staff('Kumral sekreter',.57,rz-.62,2,{detail:true,hairStyle:'braid',iris:0x513a2a});
  for(const [a,s] of [[left,-1],[right,1]]){
   a.object.rotation.y=-s*.12;
   a.pose='typing';
   a.object.position.y=-.38;
   a.legL.rotation.x=a.legR.rotation.x=-1.35;
   a.knees.forEach(k=>{k.rotation.x=1.48});
   a.armL.rotation.x=a.armR.rotation.x=-.64;
   a.elbows.forEach(el=>{el.rotation.x=-.66});
   chair(a.baseX,a.baseZ,Math.PI,0x71594c);
  }
  for(let i=0;i<8;i++){const r=rs[i%rs.length],z=r.z+.8,x=(i%2?1:-1)*(.83+(i%3)*.19),a=staff('Çalışan '+(i+1),x,z,i+2);a.walk={x,z,range:1.05+i%3*.17,phase:i*.79};a.mobileHide=i>=4;}
  // Data-driven effects: every room gets persistent visual marker, bounded moving staff.
  const events=olaylar(data),effectById=new Map(events.map(x=>[x.id,x]));
  let extraActors=0,mobileCouriers=0;for(const r of rs){const e=effectById.get(r.id);if(!e)continue;const side=Math.sign(r.x),g=group(side*2.31,0,r.z);g.name='Canlılık '+r.id;
   if(e.konfeti){plaque(0,2.52,0,1.5,.42,'YENİ SÜRÜM','',null,side>0?-Math.PI/2:Math.PI/2,g);for(let j=0;j<8;j++){const o=box((j%3)*.12,2.2+j%4*.13,(j-3.5)*.13,.05,.08,.03,mat([0xd3a45d,0xb45555,0xf0ddc0][j%3]),g,false);effects.push({kind:'confetti',o,base:o.position.y,phase:j*.6})}}
   if(e.kirmizi){const m=new T.MeshStandardMaterial({color:0xe4463d,emissive:0xb91e20,emissiveIntensity:1});const o=sphere(0,2.20,.36,.10,.10,.10,m,g,false);effects.push({kind:'alert',o,m});if(extraActors<16){extraActors++;const a=staff('Teknik destek',side*2.02,r.z+.48,5);a.event={kind:'tech',r};a.mobileHide=true}}
   if(e.satis){plaque(0,2.02,-.45,1.15,.35,'SATIŞ','',null,side>0?-Math.PI/2:Math.PI/2,g);if(extraActors<16){extraActors++;const a=staff('Satış kuryesi',side*1.70,r.z,3);box(.20,.74,.08,.19,.25,.18,brass,a.object);a.event={kind:'sale',r,phase:rs.indexOf(r)*.63};a.mobileHide=mobileCouriers++>=2}}
   if(e.isci)plaque(0,1.62,.52,1.10,.35,'KURULUM ×'+e.isci,'',null,side>0?-Math.PI/2:Math.PI/2,g);
   for(let j=0;j<Math.min(2,e.isci)&&extraActors<16;j++){extraActors++;const a=staff('Kurulum ziyaretçisi',side*(3.0+(j%2)*.63),r.z-.9+Math.floor(j/2)*.63,j+4);a.mobileHide=true;a.event={kind:'crowd',r,phase:j*.7}}
  }
  // Navigation stops are camera-only; taps on room meshes navigate to real panel sections.
  stops=[{id:'genel',ad:'Genel görünüm',pose:[[0,2.57,edge-.3],[0,2.48,B+2.8]]},{id:'galeri',ad:'Üst galeri',pose:[[0,5.5,edge-2],[0,4.72,B+3]]},...rs.filter(r=>r.kind!=='soon').map(r=>({id:r.id,ad:r.ad,pose:[[Math.sign(r.x)*.45,2.4,r.z+1.25],[r.x,1.48,r.z-.2]]})),{id:'yakin-sarisin',ad:'Sekreterya · Yakın plan 1',pose:[[-1.42,1.40,rz+1.01],[-.53,1.12,rz-.61]]},
  {id:'yakin-kumral',ad:'Sekreterya · Yakın plan 2',pose:[[1.42,1.40,rz+1.01],[.53,1.12,rz-.61]]},...management.map(r=>({id:r.id,ad:r.ad,pose:[[r.x,2.35,B+2.60],[r.x,1.52,B-.55]]})),{id:'sekreterya',ad:'Sekreterya',pose:[[0,2.5,rz+2.7],[0,1.50,rz]]},{id:'balkon',ad:'Balkon',pose:[[0,5.5,edge-3],[0,4.8,edge-.2]]}];
  sel.replaceChildren(...stops.map(s=>{const o=document.createElement('option');o.value=s.id;o.textContent=s.ad;return o}));
  // Batch repeated static meshes, keeping interaction targets and moving bodies intact.
  world.updateMatrixWorld(true);const excluded=new Set([...pickTargets,...actors.map(a=>a.object),...flags.map(f=>f.object),...effects.map(e=>e.o)]);
  const bins=new Map();world.traverse(o=>{if(!o.isMesh||o.material.transparent)return;for(let q=o;q&&q!==world;q=q.parent)if(excluded.has(q))return;const k=o.geometry.uuid+'|'+o.material.uuid+'|'+o.castShadow;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o)});
  for(const list of bins.values()){if(list.length<4)continue;const a=list[0],b=new T.InstancedMesh(a.geometry,a.material,list.length);b.castShadow=a.castShadow;b.receiveShadow=a.receiveShadow;list.forEach((o,i)=>{b.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});b.instanceMatrix.needsUpdate=true;b.computeBoundingSphere();world.add(b)}
  const hemi=new T.HemisphereLight(0xffebd5,0x776458,1.8),sun=new T.DirectionalLight(0xffe0af,2.3),fill=new T.DirectionalLight(0xf0dfc0,.85);
  sun.position.set(-6,13,mid-9);sun.target.position.set(0,0,mid+3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-13;sun.shadow.camera.right=13;sun.shadow.camera.top=len*.65;sun.shadow.camera.bottom=-len*.65;sun.shadow.camera.far=85;sun.shadow.normalBias=.04;fill.position.set(0,7,edge);scene.add(hemi,sun,sun.target,fill);lighting={...lighting,hemi,sun,fill,pools:[edge-5,mid,far+7].map(z=>{const l=new T.PointLight(0xffcb87,0,13,2);l.position.set(0,4.8,z);scene.add(l);return l})};
  const wanted=stops.some(x=>x.id===selected)?selected:'genel';setStop(wanted,true);applyTime(true);
  if(firstFrame&&wanted==='genel'&&!reduced){camera.position.z+=2.2;camera.position.y+=.39;introUntil=2.45;}
  firstFrame=false;
 }
 function applyTime(force=false){
  const t=istanbul(),m=modeOverride||t.mode;if(!force&&m===lighting.mode&&t.half===lighting.half)return;
  const p={day:[0xd4e0db,2.4,1.85,.85,.65,0,1.1,0x78a5a0],evening:[0xc2967e,1.22,1.12,.66,1.55,6,1.10,0x9a8f78],night:[0x24312d,.07,.48,.36,2.4,13,1.06,0x31534e]}[m];
  scene.background=new T.Color(p[0]);scene.fog=new T.Fog(p[0],32,145);lighting.sun.intensity=p[1];lighting.hemi.intensity=p[2];lighting.fill.intensity=p[3];lighting.lamp.emissiveIntensity=p[4];lighting.pools.forEach(l=>l.intensity=p[5]);renderer.toneMappingExposure=p[6];lighting.water.color.set(p[7]);
  glass.envMapIntensity=m==='night'?.30:.85;stone.envMapIntensity=m==='night'?.26:.83;
  const envPower=m==='night'?.32:m==='evening'?.61:1;
  for(const [key,material] of materials)if(key.includes('metal')||key.includes('leather'))material.envMapIntensity=envPower;flags.forEach(f=>{f.object.position.y=f.base-(t.half?1.02:0)});lighting.mode=m;lighting.half=t.half;
 }
 function resize(){if(disposed)return;const w=Math.max(1,root.clientWidth||kap.clientWidth||1),h=Math.max(1,root.clientHeight||kap.clientHeight||1),mobile=w<600;if(w!==viewW||h!==viewH){adaptive=false;slowFrames=0;viewW=w;viewH=h}high=forcedQuality?forcedQuality==='yuksek':!mobile&&!adaptive;
  stats.dpr=Math.min(devicePixelRatio||1,adaptive?1.5:mobile?2:1.75);renderer.setPixelRatio(stats.dpr);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=mobile?75:64;camera.updateProjectionMatrix();post?.resize(w,h,stats.dpr,high);for(const a of actors)a.object.visible=!(mobile&&a.mobileHide);schedule()}
 const ray=new T.Raycaster(),ptr=new T.Vector2();
 const tap=e=>{if(introUntil>sim){introUntil=0;camera.position.copy(cameraTarget);return}const r=renderer.domElement.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,camera);for(const h of ray.intersectObjects(pickTargets,true)){let o=h.object;while(o&&!o.userData.target)o=o.parent;if(o?.userData.target){
   const room=o.userData.target;
   if(stops.some(s=>s.id===room.id))setStop(room.id);
   odaKarti(room);return;
  }}};
 renderer.domElement.addEventListener('pointerup',tap);
 function animate(dt){sim+=dt;for(const a of actors){
  if(a.pose==='typing'){
    a.body.position.y=.005*Math.sin(sim*2.1);a.head.rotation.y=.07*Math.sin(sim*.53+a.baseX);
    a.elbows.forEach((el,i)=>{el.rotation.x=-.66+.045*Math.sin(sim*(5.2+i)+i)});
  }
  if(a.walk){const w=a.walk,t=sim*.46+w.phase;a.object.position.z=w.z+Math.sin(t)*w.range;a.object.rotation.y=Math.cos(t)>0?0:Math.PI;poseWalk(a,sim*4.8+w.phase)}else if(a.event){const {kind,r,phase=0}=a.event;if(kind==='sale'){const z0=r.z,z1=plan.back+2.6,t=((sim*.075+phase)%1+1)%1;a.object.position.set(Math.sign(r.x)*(1.4*(1-t))-(t>.7?((t-.7)/.3)*4.8:0),0,z0+(z1-z0)*t);a.object.rotation.y=Math.PI;poseWalk(a,sim*5.2)}else if(kind==='tech'){a.object.position.z=r.z+Math.sin(sim*.6)*.40;poseWalk(a,sim*4.1,.35)}else{a.object.position.z=r.z-.8+Math.sin(sim*.45+phase)*.68;poseWalk(a,sim*4.4+phase,.6)}}}
  for(const f of flags){const p=f.geo.attributes.position;for(let i=0;i<p.count;i++){const x=f.arr[i*3],y=f.arr[i*3+1];p.setXYZ(i,x,y,(x+.29)*.10*Math.sin(sim*3+x*12))}p.needsUpdate=true}
  for(const e of effects){if(e.kind==='confetti'){e.o.position.y=e.base-.6*((sim*.45+e.phase)%1);e.o.rotation.z=sim*1.8+e.phase}else e.m.emissiveIntensity=.6+.5*(1+Math.sin(sim*4))}
 }
 function schedule(){if(!disposed&&!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick)}
 function tick(t){raf=0;if(disposed||!visible||document.hidden)return;const dt=last?Math.min(.1,(t-last)/1000):.016;last=t;if(dt>.05)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);if(slowFrames>=45&&!adaptive&&(high||stats.dpr>1.5)){adaptive=true;resize()}if(t-lastTime>30000){applyTime();lastTime=t}
  if(!reduced){animate(dt);const k=1-Math.exp(-dt*(sim<introUntil?1.65:5));camera.position.lerp(cameraTarget,k);look.lerp(lookTarget,k)}else{camera.position.copy(cameraTarget);look.copy(lookTarget)}
  camera.lookAt(look);if(t-lastDraw>=(high?15:31)){
   if(post)post.draw(scene,camera);else renderer.render(scene,camera);
   stats.fps=lastDraw?1000/(t-lastDraw):0;lastDraw=t;frame++;
  }schedule()
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
 const resizeObs=new ResizeObserver(resize),interObs=typeof IntersectionObserver==='function'?new IntersectionObserver(es=>{visible=es[0]?.isIntersecting!==false;if(visible)schedule();else stop()}):null;
 const visibility=()=>{if(document.hidden)stop();else schedule()};const motionChange=e=>{reduced=e.matches;schedule()};document.addEventListener('visibilitychange',visibility);motion.addEventListener?.('change',motionChange);
 function cleanScene(){const geos=new Set(),mats=new Set(),tex=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material]){mats.add(m);if(m.map)tex.add(m.map)}});for(const m of materials.values())mats.add(m);for(const t of allTex)tex.add(t);for(const t of tex)t.dispose();for(const m of mats)m.dispose();for(const g of geos)if(!PAYLASILAN_FIGUR_GEOMETRILERI.has(g)&&![boxGeo,sphereGeo,cylGeo,coneGeo,torusGeo,skirtGeo,taperedLimbGeo,upperLimbGeo].includes(g))g.dispose();scene.clear();materials.clear();allTex.clear();actors=[];flags=[];effects=[];pickTargets=[];lighting={};}
 const api={yokEt(){if(disposed)return;disposed=true;stop();resizeObs.disconnect();interObs?.disconnect();document.removeEventListener('visibilitychange',visibility);motion.removeEventListener?.('change',motionChange);renderer.domElement.removeEventListener('pointerup',tap);cleanScene();for(const g of [boxGeo,sphereGeo,cylGeo,coneGeo,torusGeo,skirtGeo,taperedLimbGeo,upperLimbGeo])g.dispose();for(const maps of surfaceMaps.values())for(const t of Object.values(maps))t.dispose();surfaceMaps.clear();post?.dispose();environment?.dispose();renderer.dispose();root.remove();if(kap.__sokak3d===api)delete kap.__sokak3d},
 guncelle(next={}){data=next;plan=planla(data);cleanScene();build();resize()},
 // Preview tools, not required for panel integration.
 vakit(mode){modeOverride=['day','evening','night'].includes(mode)?mode:null;applyTime(true);schedule()},gorunum(id){setStop(id)},get durum(){return {rooms:plan.rooms.map(({id,ad,kind})=>({id,ad,kind})),teams:plan.teams.length,actors:actors.length,visibleActors:actors.filter(a=>a.object.visible).length,events:olaylar(data),mode:lighting.mode,half:lighting.half,selected,frame,dpr:stats.dpr,kalite:high?'yuksek':'orta',sonIslem:!!post,fps:stats.fps,disposed}}};
 try{build();resize();resizeObs.observe(root);interObs?.observe(root);kap.__sokak3d=api;schedule();return api}catch(e){api.yokEt();throw e}
}
if(typeof window!=='undefined')window.Sokak3D={goster};
