import * as T from '../ortak3d/vendor/three.module.min.js';
import {goruntuIsleme, ortamDokusu, yuzeyHaritalari} from './kalite3d.js';
import {insanYukle, insanOnYukle, insanYerlestir, insanIsik, insanGuncelle, insanKaldir, insanYokEt} from './sokak-insan.js';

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
const kaliteIste=()=>new URLSearchParams(globalThis.location?.search||'').get('kalite');
/* Panel verisi gelmeden önce çağrılır: model dosyaları arkadan inmeye başlar */
export function onYukle(){insanOnYukle({yuksek:kaliteIste()!=='orta',mobil:innerWidth<600||matchMedia('(pointer: coarse)').matches})}
/* ortak.ilerleme(biten,toplam): çalışan modelleri; ortak.hazirOlunca(): çalışanlar yerleşip ekrana çizildi */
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
 let scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.08,190),world,yerler=[],flags=[],pickTargets=[],lighting={},effects=[],allTex=new Set(),allGeo=new Set(),allMat=new Set();
 const kucuk=()=>(root.clientWidth||kap.clientWidth||innerWidth)<600||matchMedia('(pointer: coarse)').matches;
 renderer.shadowMap.autoUpdate=false;
 let imza=JSON.stringify(veri),durdu=false;const INS=insanYukle({yuksek:forcedQuality!=='orta',mobil:kucuk(),ilerleme:(b,t)=>{try{ortak.ilerleme?.(b,t)}catch(e){}}});let hazirKare=-1;const ilkAn=performance.now();
 INS.soz.then(()=>{if(INS.iptal||disposed){insanYokEt(INS);return}insanYerlestir(INS,yerler);if(reduced)insanGuncelle(INS,.02,camera);hazirKare=2;schedule()});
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
 return new T.MeshStandardMaterial({map,roughness,...(map.repeat.x===2.4?{}:detail(kind,[5,8])),normalScale:new T.Vector2(.45,.45),metalness:kind==='stone'?.09:0,envMapIntensity:kind==='stone'?.83:.36});
}
function facePlane(x,y,z,w,h,t,p=world,rot=0){const m=new T.MeshBasicMaterial({map:t,alphaTest:.5,side:T.FrontSide});const a=mesh(new T.PlaneGeometry(w,h),m,x,y,z,1,1,1,p,false);a.rotation.y=rot;return a}
function sign(txt,sub,zemin='#2b211c',oran=2.67){return texture(1024,Math.round(1024/oran),(c,w,h)=>{c.clearRect(0,0,w,h);const k=h/384;c.fillStyle=zemin;c.beginPath();c.roundRect(6,6,w-12,h-12,26*k);c.fill();c.strokeStyle='#d0ae7f';c.lineWidth=7;c.stroke();c.fillStyle='#fbf0e0';c.font='700 '+Math.round((sub?138:190)*k)+'px "Space Grotesk",system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,sub?148*k:h/2+6*k,w-60);if(sub){c.fillStyle='#dcc3a6';c.font='600 '+Math.round(66*k)+'px "Plus Jakarta Sans",system-ui';c.fillText(sub,w/2,276*k,w-60)}})}
function slatTexture(){return texture(512,512,(c,w,h)=>{for(let i=0;i<32;i++){const l=122+rng()*26;c.fillStyle='rgb('+Math.floor(l+30)+','+Math.floor(l-2)+','+Math.floor(l-40)+')';c.fillRect(i*16,0,16,h);const g=c.createLinearGradient(i*16,0,i*16+16,0);g.addColorStop(0,'rgba(30,18,10,.75)');g.addColorStop(.22,'rgba(255,225,185,.16)');g.addColorStop(.7,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(30,18,10,.75)');c.fillStyle=g;c.fillRect(i*16,0,16,h);for(let j=0;j<5;j++){c.fillStyle='rgba(60,35,18,.10)';c.fillRect(i*16+3+rng()*9,0,1,h)}}},[2.4,1])}
let wood,stone,frameMat,glass,cream,dark,brass,cloth,rug;
function plant(x,z,size=1,p=world){const g=group(x,0,z,p);g.scale.setScalar(size);cyl(0,.23,0,.22,.46,mat(0xa88569),g);cyl(0,.465,0,.23,.04,mat(0x473d32),g);cyl(0,.8,0,.018,.7,mat(0x795839),g);for(let i=0;i<7;i++){const a=i*2.399,leaf=sphere(Math.cos(a)*.18,.72+i*.075,Math.sin(a)*.18,.13,.24,.075,mat([0x75835b,0x456342,0x596e43][i%3]),g);leaf.rotation.z=Math.sin(a)*.7;leaf.rotation.y=a}}
function chair(x,z,rot=0,color=0x746356,p=world){const g=group(x,0,z,p);g.rotation.y=rot;cyl(0,.27,0,.05,.35,dark,g);for(let i=0;i<4;i++){const a=i*Math.PI/2;const b=box(Math.sin(a)*.115,.09,Math.cos(a)*.115,.035,.035,.25,frameMat,g);b.rotation.y=a;cyl(Math.sin(a)*.24,.065,Math.cos(a)*.24,.04,.06,dark,g)}box(0,.48,0,.48,.12,.45,mat(color,.63,0,'leather'),g);box(0,.79,.20,.47,.47,.10,mat(color,.63,0,'leather'),g);return g}
function monitor(x,y,z,p){box(x,y,z,.58,.35,.035,dark,p);box(x,y,z+.021,.535,.30,.014,mat(0x53594e,.42),p,false);box(x-.095,y+.07,z+.031,.25,.025,.008,mat(0xd3ae76),p,false);box(x-.035,y-.015,z+.033,.36,.018,.008,mat(0xa7b398),p,false);box(x,y-.24,z,.04,.15,.04,frameMat,p);box(x,y-.31,z,.27,.025,.17,frameMat,p)}
function desk(x,z,rot=0,wide=1.5,p=world){const g=group(x,0,z,p);g.rotation.y=rot;box(0,.77,0,wide,.075,.77,wood,g);for(const k of [-1,1])box(k*(wide/2-.09),.385,0,.067,.75,.58,frameMat,g);box(0,.12,-.2,wide-.15,.06,.06,frameMat,g);monitor(-wide*.16,1.11,-.18,g);box(.22,.82,.06,.38,.018,.16,dark,g);box(.50,.82,.10,.10,.02,.14,cream,g);cyl(.44,.91,-.20,.055,.19,mat(0xb7a695),g);chair(0,.65,0,0x807467,g);return g}
function sofa(x,z,rot=0,p=world){const g=group(x,0,z,p);g.rotation.y=rot;const m=mat(0x9c8773,.87,0,'cloth');box(0,.29,0,1.55,.32,.63,m,g);box(0,.70,-.25,1.55,.56,.19,m,g);for(const k of [-1,1]){box(k*.72,.55,0,.16,.38,.65,m,g);box(k*.38,.49,.015,.67,.14,.48,mat(0xb29c85),g);box(k*.62,.10,.20,.07,.17,.08,dark,g)}}
function glassPanel(x,y,z,w,h,orientation='z',p=world){const g=group(x,y,z,p);if(orientation==='x')g.rotation.y=Math.PI/2;const a=box(0,0,0,w,h,.027,glass,g,false);box(-w/2,0,0,.055,h+.06,.075,frameMat,g);box(w/2,0,0,.055,h+.06,.075,frameMat,g);box(0,-h/2,0,w,.075,.075,frameMat,g);box(0,h/2,0,w,.075,.075,frameMat,g);return a}
function makeFlag(type){return texture(384,256,(c,w,h)=>{c.fillStyle=type===0?'#bd292e':type===1?'#bd3432':'#46352e';c.fillRect(0,0,w,h);
 if(type===0){c.fillStyle='#fff';c.beginPath();c.arc(150,128,63,0,Math.PI*2);c.fill();c.fillStyle='#bd292e';c.beginPath();c.arc(170,128,52,0,Math.PI*2);c.fill();c.fillStyle='#fff';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?17:38;const x=242+Math.cos(a)*r,y=128+Math.sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.fill()}
 if(type===1){c.fillStyle='#e8b741';c.fillRect(0,0,w/2,h)}
 if(type===2){c.fillStyle='#e9c79e';c.font='bold 70px system-ui';c.textAlign='center';c.fillText('DGS',w/2,119);c.font='bold 23px system-ui';c.fillText('DEMİR GAMES STUDIO',w/2,166)}
 })}
 const toolbar=document.createElement('div');toolbar.style.cssText='position:absolute;left:8px;right:8px;bottom:8px;display:flex;gap:6px;align-items:center;z-index:2;pointer-events:none';
 const button=(label,fn,container=toolbar)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='pointer-events:auto;min-height:44px;padding:7px 11px;border:1px solid #fff4;border-radius:9px;background:#372a24e8;color:#fff;font:600 12px system-ui;cursor:pointer';b.onclick=fn;container.appendChild(b);return b};
 const sel=document.createElement('select');sel.setAttribute('aria-label','Kamera durağı');sel.style.cssText='min-width:0;max-width:min(60%,300px);flex:1;pointer-events:auto;min-height:44px;border-radius:9px;border:1px solid #fff4;background:#372a24ed;color:#fff;padding:6px;font:600 12px system-ui';toolbar.appendChild(sel);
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
 function setStop(id,instant=false){const s=stops.find(x=>x.id===id)||stops[0];selected=s.id;yawH=0;bilgi.hidden=true;selectedRoom=null;cursor=stops.indexOf(s);sel.value=s.id;status.textContent=s.ad;const [p,l]=s.pose;cameraTarget.set(...p);lookTarget.set(...l);if(instant||reduced){camera.position.copy(cameraTarget);look.copy(lookTarget);camera.lookAt(look)}}
 sel.onchange=()=>{setStop(sel.value);const r=plan.rooms.find(x=>x.id===selected);if(r)odaKarti(r);};
 function navigate(r){if(r.kind==='app')ortak.uygulamayaGit?.(r.id);else if(r.kind==='site')ortak.siteyeGit?.();else if(r.kind==='channel')ortak.kanalaGit?.();else if(r.kind==='treasury')ortak.gelireGit?.();}
 function hit(o,r){o.userData.target=r;pickTargets.push(o);return o}
 function plaque(x,y,z,w,h,ad,sub,r,rot=0,p=world,zemin){
  const o=facePlane(x,y,z,w,h,sign(ad,sub,zemin,w/h),p,rot);if(r)hit(o,r);return o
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
  const {front:F,back:B,step,rooms:rs,teams}=plan,edge=F+step/2+1,far=B-2.7,mid=(edge+far)/2,len=edge-far,oak=mat(0xc7a77f),wall=surface(slatTexture(),.62,'wood'),lightwood=mat(0xd4b995);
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
   for(const y of [0,3.6]){box(side*7.95,y+.40,mid,.12,.80,len,oak);box(side*7.95,y+.83,mid,.24,.05,len,wood);box(side*7.95,y+3.0,mid,.10,.10,len,frameMat)}
   for(let z=edge;z>=far;z-=step/2)box(side*7.95,3.3,z,.09,6.5,.09,frameMat);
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
   plaque(cx-side*.09,3.02,z+.06,1.79,.56,r.ad,r.p.tabela?.y|| (r.kind==='soon'?'YENİ PROJE':r.kind==='app'?(Number.isFinite(r.p.kurulu)?fmt(r.p.kurulu)+' KURULUM':'PROJE'):r.kind==='site'?'İNTERNET SİTESİ':'YOUTUBE'),r,side>0?-Math.PI/2:Math.PI/2);
   box(x,1.45,z-step/2+.08,2.7,1.95,.06,mat(r.accent,.8,0,'cloth'));
   box(x,2.62,z-step/2+.12,2.9,.035,.05,pendant,world,false);
   if(r.kind!=='soon'){box(x,3.36,z,2.6,.03,.5,pendant,world,false);box(x+side*.2,.05,z+.4,3.0,.02,2.6,mat(r.accent,.95,0,'cloth'),world,false);}
   plaque(x,1.65,z-step/2+.16,2.0,.72,r.ad,r.kind==='app'?(Number.isFinite(r.p.kurulu)?fmt(r.p.kurulu)+' YÜKLÜ':'VERİ BEKLENİYOR'):r.kind==='site'?fmt(r.p.tik7)+' TIKLAMA':r.kind==='channel'?fmt(r.p.abone)+' ABONE':'YENİ ALAN',r);
   if(r.kind==='soon'){plant(x+side*1.25,z-.8,.85);sofa(x,z+.3,Math.PI/2*side)}
   else {yerler.push({p:desk(x,z+.55,side*Math.PI/2,1.65),x:0,z:.65,ry:Math.PI,hal:'oturup_yazma'});plant(x+side*1.50,z-1.25,.72);odaEsya(r,side);}

  }
  // Gallery departments: independent upper-floor geometry with corridor railing.
  for(const t of teams){const side=Math.sign(t.x),g=group(t.x,3.61,t.z);box(0,1.35,-step/2+.05,5.04,2.7,.09,wall,g);box(0,2.62,-step/2+.12,3.2,.035,.05,pendant,g,false);box(-side*2.2,.02,0,.05,.03,step,pendant,g,false);yerler.push({p:desk(.6,.1,side*Math.PI/2,1.45,g),x:0,z:.65,ry:Math.PI,hal:'oturup_yazma'});if(!kucuk())yerler.push({p:g,x:-side*1.75,z:-.9,ry:-side*1.2,hal:'bekleme'});plaque(-side*2.59,2.38,0,1.8,.52,t.ad,'EKİP',null,side>0?-Math.PI/2:Math.PI/2,g);plaque(-side*.75,2.32,-step/2+.14,2.1,.5,t.ad,'',null,0,g)}
  // Back executive suite against waterfront; reception between corridor and CEO.
  const management=[{id:'__ceo',ad:'CEO',kind:'ceo',x:0},{id:'__gm',ad:'Genel Müdür',kind:'gm',x:5.35},{id:'__treasury',ad:'Hazine',kind:'treasury',x:-5.35}];
  for(const r of management){const x=r.x;hit(box(x,.016,B,5.0,.052,4.9,wood),r);
   for(const side of [-1,1])box(x+side*2.54,1.73,B,.10,3.46,4.95,wall);
   glassPanel(x-1.75,1.7,B+2.43,1.52,3.35);glassPanel(x+1.75,1.7,B+2.43,1.52,3.35);
   box(x,3.08,B+2.43,1.88,.52,.1,frameMat);plaque(x,3.08,B+2.50,1.8,.47,r.ad,r.kind==='ceo'?'TUNCAY DEMİR':r.kind==='treasury'?fmt(data.hazine?.tutar)+' '+(data.hazine?.para||'TRY'):'YÖNETİM',r);
   if(r.kind==='treasury'){hit(box(x,1.03,B-.70,1.65,2.06,.9,mat(0x746453)),r);box(x,1.08,B-.22,1.42,1.78,.05,mat(0xb0a389,.42,.3));mesh(torusGeo,brass,x,1.1,B-.18,.25,.25,.25);const alt=mat(0xd9a441,.28,.85);for(let k=0;k<2;k++)for(let i=0;i<9-k*3;i++)box(x+(k?1.42:-1.45)+((i%3)-1)*.23,.10+Math.floor(i/3)*.09,B-.1+(i%2)*.02,.20,.08,.42,alt,world);box(x,.75,B+.02,.9,.05,.05,alt,world,false)}
   else{desk(x,B-.8,Math.PI,2.1);sofa(x-1.2,B+1.05,Math.PI/2);plant(x-2.1,B-1.9,1.14)}
  }
  const rz=B+4.0,rec=group(0,0,rz);box(0,.36,0,2.9,.72,.62,wood,rec);box(0,.74,0,3.05,.05,.74,cream,rec);box(0,.05,.33,2.86,.03,.02,pendant,rec,false);plaque(0,.40,.325,1.5,.36,'SEKRETERYA','',null,0,rec);for(const k of [-1,1]){const mg=group(k*1.16,-.24,-.05,rec);mg.rotation.y=Math.PI+k*.5;monitor(0,1.31,0,mg);box(k*.55,.775,-.16,.36,.015,.13,dark,rec,false)}
  // Tea, rest and balcony are visible dedicated bays, no external assets.
  const amenity=group(0,0,edge-1.45);
  for(const side of [-1,1]){const x=side*5.10;box(x,.03,0,5.10,.08,2.6,wood,amenity);plaque(x,2.75,.6,2.05,.56,side<0?'Çay Ocağı':'Dinlenme Alanı','',null,0,amenity);if(side<0){box(x,.62,-.2,2.3,1.24,.62,wood,amenity);cyl(x-.45,1.40,-.2,.14,.33,brass,amenity);cyl(x+.45,1.40,-.2,.10,.25,cream,amenity)}else{sofa(x,-.2,0,amenity);plant(x+1.6,.1,.8,amenity)}}
  const bal=group(0,3.62,edge-1.2);box(0,0,0,4.40,.16,2.2,wood,bal);glassPanel(0,.58,.99,4.4,1.1,'z',bal);plaque(0,1.35,.98,1.85,.50,'Balkon','',null,0,bal);plant(-1.5,0,.75,bal);plant(1.5,0,.75,bal);
  for(let i=0;i<8;i++)glassPanel(-7.2+i*2.06,1.72,far+.06,2.06,3.40);
  for(let i=0;i<8;i++)glassPanel(-7.2+i*2.06,5.02,far+.06,2.06,2.74);
  const seaMat=new T.MeshStandardMaterial({color:0x5d9290,roughness:.34,metalness:.1,envMapIntensity:.55,...detail('stone',[14,10]),normalScale:new T.Vector2(1.1,1.1),emissive:0x1f4943,emissiveIntensity:.03});lighting.water=seaMat;box(0,-.82,far-14,75,.12,28,seaMat,world,false);
  box(0,-.26,far-31,74,.70,5,mat(0x968b75),world,false);
  const pen=c2=>texture(128,128,(c,w,h)=>{c.fillStyle=c2;c.fillRect(0,0,w,h);for(let i=0;i<7;i++)for(let j=0;j<8;j++){const v=rng();c.fillStyle=c2==='#000'?(v>.45?'rgb(255,'+Math.floor(180+v*50)+',120)':'#000'):'#6f6558';c.fillRect(6+i*17,6+j*15,9,8)}});
  const evler=['#c4b6a2','#ab9e8c','#cdb096'].map(c=>new T.MeshStandardMaterial({map:pen(c),emissiveMap:pen('#000'),emissive:0xffffff,emissiveIntensity:0,roughness:.9}));lighting.evler=evler;
  for(let i=0;i<24;i++){const h=1.3+rng()*2.8;box((i-11.5)*2.7,h/2,far-33-(i%3)*2,1.7,h,1.6,evler[i%3],world,false)}
  const fc=group(0,0,rz-.52);for(let i=0;i<3;i++){const x=.70+i*.60;const h=3.02;cyl(x,h/2,0,.017,h,brass,fc);cyl(x,.06,0,.13,.12,brass,fc);const geo=new T.PlaneGeometry(.58,.39,12,7);const f=mesh(geo,new T.MeshStandardMaterial({map:makeFlag(i),side:T.DoubleSide}),x+.29,h-.28,0,1,1,1,fc,false);flags.push({object:f,geo,base:h-.28,arr:geo.attributes.position.array.slice()})}
  // ---- çalışanların yer işaretleri (modelleri sokak-insan.js yerleştirir)
  const mobil=kucuk(),yer=o=>yerler.push(o);
  yer({p:world,ceo:true,x:.95,z:B+.45,ry:.05,hal:'bekleme'});
  yer({p:world,yakin:true,x:6.2,z:B+.5,ry:-.35,hal:'bekleme'});
  for(const [s,ad] of [[-1,'elif-k3'],[1,'mei']]){chair(s*.57,rz-.74,Math.PI,0x71594c);yer({p:world,ad,x:s*.57,z:rz-.74,ry:-s*.08,hal:'oturup_yazma'});}
  // koridor: sağdan akan tek yönlü tur (kimse karşı karşıya gelmez)
  {const z0=edge-3.4,z1=rz+1.9,X=.95,tur=[[-X,z0],[-X,z1],[X,z1],[X,z0]],n=mobil?6:10,L=z0-z1,top=2*L+4*X;
   for(let i=0;i<n;i++){let q=((i+.35)/n)*top,x,z,idx;if(q<L){x=-X;z=z0-q;idx=1}else if((q-=L)<2*X){x=-X+q;z=z1;idx=2}else if((q-=2*X)<L){x=X;z=z1+q;idx=3}else{q-=L;x=X-q;z=z0;idx=0}
    yer({p:world,yakin:z>edge-13,x,z,rota:tur,idx,hiz:.86+i%3*.05});}}
  // koridorda ayaküstü sohbet edenler
  rs.slice(2,mobil?6:10).forEach((r,i)=>{const s=Math.sign(r.x);if(i%2===(i>>1)%2)return;const z=r.z-1.45;yer({p:world,yakin:i<3,x:s*1.95,z:z+.42,ry:Math.PI-s*.35,hal:i%2?'kahve':'telefon'});yer({p:world,x:s*1.9,z:z-.42,ry:-s*.35,hal:'bekleme'});});
  // Veriye bağlı canlılık: kurulum → odada kalabalık, sürüm → pankart + konfeti, çökme → uyarı + teknik destek, satış → Hazine'ye yürüyen
  const events=olaylar(data),effectById=new Map(events.map(x=>[x.id,x]));let kurye=0;
  for(const r of rs){const e=effectById.get(r.id),side=Math.sign(r.x),g=group(0,0,r.z);g.name='Canlılık '+r.id;let ky=2.28;
   const asma=(ad,renk,w=.86)=>{plaque(side*1.72,ky,-step/2+.55,w,.25,ad,'',r,0,g,renk);ky-=.29};
   if(r.kind!=='soon')plaque(side*1.72,2.62,-step/2+.55,.86,.33,r.kind==='channel'?'Fındık':r.ad,'',r,0,g);
   if(!e)continue;
   if(e.konfeti){asma('★ YENİ SÜRÜM','#2c7a4c');for(let j=0;j<10;j++){const o=box(side*(1.5+(j%3)*.3),2.2+j%4*.13,(j-4.5)*.16-1.2,.04,.06,.02,mat([0xd3a45d,0xb45555,0xf0ddc0][j%3]),g,false);effects.push({kind:'confetti',o,base:o.position.y,phase:j*.6})}}
   if(e.kirmizi){asma('! HATA','#b3262a');const m=new T.MeshStandardMaterial({color:0xe4463d,emissive:0xb91e20,emissiveIntensity:1});const o=sphere(side*1.72,2.86,-step/2+.55,.045,.045,.045,m,g,false);effects.push({kind:'alert',o,m});yer({p:g,x:side*4.05,z:-.4,ry:side*1.1,hal:'bekleme'});}
   if(e.satis){asma('₺ SATIŞ','#8a6420');if(kurye<(mobil?1:3)){const x=-1.62-.0*kurye,z1=B+3.02;kurye++;yer({p:world,x:side*1.6,z:r.z,rota:[[side*1.6,r.z],[-1.62,rz+1.6],[x,z1],[-5.2,z1],[x,z1],[-1.62,rz+1.6]],idx:1,hiz:1.05});}}
   const kal=[[3.5,-1.25,.5],[4.45,-1.4,-.4],[5.7,-1.2,-.9],[2.95,-.75,.9],[6.7,-.7,-1.2]];
   for(let j=0;j<Math.min(mobil?2:5,e.isci);j++){const [kx,kz,kr]=kal[j];yer({p:g,x:side*kx,z:kz,ry:side*kr-side*.6,hal:'bekleme'});}
  }
  // Navigation stops are camera-only; taps on room meshes navigate to real panel sections.
  stops=[{id:'genel',ad:'Genel görünüm',pose:[[0,3.05,edge-2.5],[0,2.35,B+2.8]]},{id:'galeri',ad:'Üst galeri',pose:[[0,5.5,edge-2],[0,4.72,B+3]]},...rs.filter(r=>r.kind!=='soon').map(r=>({id:r.id,ad:r.ad,pose:[[Math.sign(r.x)*2.75,1.85,r.z+2.0],[r.x+Math.sign(r.x)*.7,1.2,r.z-.7]]})),{id:'yakin-sarisin',ad:'Sekreterya · Yakın plan 1',pose:[[-1.15,1.42,rz+.95],[-.55,1.06,rz-.7]]},
  {id:'yakin-kumral',ad:'Sekreterya · Yakın plan 2',pose:[[1.15,1.42,rz+.95],[.55,1.06,rz-.7]]},...management.map(r=>({id:r.id,ad:r.ad,pose:[[r.x,2.35,B+2.60],[r.x,1.52,B-.55]]})),{id:'sekreterya',ad:'Sekreterya',pose:[[0,2.05,rz+3.7],[0,1.62,rz]]},{id:'balkon',ad:'Balkon',pose:[[0,5.5,edge-3],[0,4.8,edge-.2]]}];
  sel.replaceChildren(...stops.map(s=>{const o=document.createElement('option');o.value=s.id;o.textContent=s.ad;return o}));
  // Batch repeated static meshes, keeping interaction targets and moving bodies intact.
  world.updateMatrixWorld(true);const excluded=new Set([...pickTargets,...flags.map(f=>f.object),...effects.map(e=>e.o)]);
  const bins=new Map();world.traverse(o=>{if(!o.isMesh||o.material.transparent)return;for(let q=o;q&&q!==world;q=q.parent)if(excluded.has(q))return;const k=o.geometry.uuid+'|'+o.material.uuid+'|'+o.castShadow;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o)});
  for(const list of bins.values()){if(list.length<4)continue;const a=list[0],b=new T.InstancedMesh(a.geometry,a.material,list.length);b.castShadow=a.castShadow;b.receiveShadow=a.receiveShadow;list.forEach((o,i)=>{b.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});b.instanceMatrix.needsUpdate=true;b.computeBoundingSphere();world.add(b)}
  const hemi=new T.HemisphereLight(0xffebd5,0x776458,1.8),sun=new T.DirectionalLight(0xffe0af,2.3),fill=new T.DirectionalLight(0xf0dfc0,.85);
  sun.position.set(-6,13,mid-9);sun.target.position.set(0,0,mid+3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-13;sun.shadow.camera.right=13;sun.shadow.camera.top=len*.65;sun.shadow.camera.bottom=-len*.65;sun.shadow.camera.far=85;sun.shadow.normalBias=.04;fill.position.set(0,7,edge);scene.add(hemi,sun,sun.target,fill);lighting={...lighting,hemi,sun,fill,pools:[edge-5,mid,far+7].map(z=>{const l=new T.PointLight(0xffcb87,0,13,2);l.position.set(0,4.8,z);scene.add(l);return l})};
  const wanted=stops.some(x=>x.id===selected)?selected:'genel';setStop(wanted,true);applyTime(true);
  if(firstFrame&&wanted==='genel'&&!reduced){camera.position.z+=2.2;camera.position.y+=.39;introUntil=2.45;}
  firstFrame=false;
  if(INS.hazir)insanYerlestir(INS,yerler);renderer.shadowMap.needsUpdate=true;
 }
 function applyTime(force=false){
  const t=istanbul(),m=modeOverride||t.mode;if(!force&&m===lighting.mode&&t.half===lighting.half)return;
  const p={day:[0xcfe0e2,2.6,.55,.35,.5,0,.95,0x78a5a0,.42],evening:[0xe0a27a,1.7,.34,.30,1.6,7,1.0,0xa08a70,.30],night:[0x1c2724,.10,.16,.12,2.6,13,1.05,0x2c4a45,.16]}[m];
  scene.background=new T.Color(p[0]);scene.fog=new T.Fog(p[0],32,145);lighting.sun.intensity=p[1];lighting.hemi.intensity=p[2];lighting.fill.intensity=p[3];lighting.lamp.emissiveIntensity=p[4];lighting.evler.forEach(q=>{q.emissiveIntensity=m==='night'?1.3:m==='evening'?.7:0});lighting.pools.forEach(l=>l.intensity=p[5]);renderer.toneMappingExposure=p[6];lighting.water.color.set(p[7]);
  world.traverse(o=>{const q=o.material;if(q&&q.isMeshStandardMaterial){q.userData.env0??=q.envMapIntensity;q.envMapIntensity=q.userData.env0*p[8]}else if(q&&q.isMeshBasicMaterial&&q.map&&!q.polygonOffset)q.color.setScalar(m==='night'?.8:.95)});insanIsik(INS,p[8]*1.7);flags.forEach(f=>{f.object.position.y=f.base-(t.half?1.02:0)});lighting.mode=m;lighting.half=t.half;
 }
 function resize(){if(disposed)return;const w=Math.max(1,root.clientWidth||kap.clientWidth||1),h=Math.max(1,root.clientHeight||kap.clientHeight||1),mobile=w<600;if(w!==viewW||h!==viewH){adaptive=false;slowFrames=0;viewW=w;viewH=h}high=forcedQuality?forcedQuality==='yuksek':!mobile&&!adaptive;
  stats.dpr=Math.min(devicePixelRatio||1,adaptive?1.5:mobile?2:1.75);renderer.setPixelRatio(stats.dpr);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=mobile?72:55;camera.updateProjectionMatrix();post?.resize(w,h,stats.dpr,high);schedule()}
 const YUKARI=new T.Vector3(0,1,0),ray=new T.Raycaster(),ptr=new T.Vector2();
 let bas=null,yaw=0,yawH=0;
 const down=e=>{bas={x:e.clientX,y:e.clientY,yaw:yawH}},surukle=e=>{if(bas)yawH=Math.max(-.7,Math.min(.7,bas.yaw+(e.clientX-bas.x)*.004))},birak=()=>{bas=null};
 renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',surukle);renderer.domElement.addEventListener('pointercancel',birak);
 const tap=e=>{const b=bas;bas=null;if(b&&Math.hypot(e.clientX-b.x,e.clientY-b.y)>9)return;if(introUntil>sim){introUntil=0;camera.position.copy(cameraTarget);return}const r=renderer.domElement.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,camera);for(const h of ray.intersectObjects(pickTargets,true)){let o=h.object;while(o&&!o.userData.target)o=o.parent;if(o?.userData.target){
   const room=o.userData.target;
   if(stops.some(s=>s.id===room.id))setStop(room.id);
   odaKarti(room);return;
  }}};
 renderer.domElement.addEventListener('pointerup',tap);
 function animate(dt){sim+=dt;insanGuncelle(INS,dt,camera);
  for(const f of flags){const p=f.geo.attributes.position;for(let i=0;i<p.count;i++){const x=f.arr[i*3],y=f.arr[i*3+1];p.setXYZ(i,x,y,(x+.29)*.10*Math.sin(sim*3+x*12))}p.needsUpdate=true}
  for(const e of effects){if(e.kind==='confetti'){e.o.position.y=e.base-.6*((sim*.45+e.phase)%1);e.o.rotation.z=sim*1.8+e.phase}else e.m.emissiveIntensity=.6+.5*(1+Math.sin(sim*4))}
 }
 function schedule(){if(!disposed&&!raf&&visible&&!document.hidden)raf=requestAnimationFrame(tick)}
 function tick(t){raf=0;if(disposed||!visible||document.hidden)return;const dt=last?Math.min(.1,(t-last)/1000):.016;last=t;if(dt>.05)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);if(slowFrames>=45&&!adaptive&&(high||stats.dpr>1.5)){adaptive=true;resize()}if(t-lastTime>30000){applyTime();lastTime=t}
  if(!reduced){animate(dt);const k=1-Math.exp(-dt*(sim<introUntil?1.65:5));camera.position.lerp(cameraTarget,k);look.lerp(lookTarget,k)}else{camera.position.copy(cameraTarget);look.copy(lookTarget)}
  camera.lookAt(look);yaw+=(yawH-yaw)*.18;if(Math.abs(yaw)>.001)camera.rotateOnWorldAxis(YUKARI,yaw);const perdeAltinda=ortak.hazirOlunca&&hazirKare<0&&frame>0&&t-ilkAn<20000;/* perde varken boşa çizme, modeller daha çabuk hazırlansın */if(!perdeAltinda&&t-lastDraw>=(high?15:31)){
   if(post)post.draw(scene,camera);else renderer.render(scene,camera);
   stats.fps=lastDraw?1000/(t-lastDraw):0;lastDraw=t;frame++;if(hazirKare>0&&--hazirKare===0){introUntil=reduced?0:sim+2.45;try{ortak.hazirOlunca?.()}catch(e){}}
  }schedule()
 }
 let gorunur=true;
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
 const resizeObs=new ResizeObserver(resize),interObs=typeof IntersectionObserver==='function'?new IntersectionObserver(es=>{gorunur=es[0]?.isIntersecting!==false;visible=gorunur&&!durdu;if(visible)schedule();else stop()}):null;
 const visibility=()=>{if(document.hidden)stop();else schedule()};const motionChange=e=>{reduced=e.matches;schedule()};document.addEventListener('visibilitychange',visibility);motion.addEventListener?.('change',motionChange);
 function cleanScene(){insanKaldir(INS);const geos=new Set(),mats=new Set(),tex=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material]){mats.add(m);if(m.map)tex.add(m.map)}});for(const m of materials.values())mats.add(m);for(const t of allTex)tex.add(t);for(const t of tex)t.dispose();for(const m of mats)m.dispose();for(const g of geos)if(![boxGeo,sphereGeo,cylGeo,coneGeo,torusGeo].includes(g))g.dispose();scene.clear();materials.clear();allTex.clear();yerler=[];flags=[];effects=[];pickTargets=[];lighting={};}
 const api={yokEt(){if(disposed)return;disposed=true;stop();resizeObs.disconnect();interObs?.disconnect();document.removeEventListener('visibilitychange',visibility);motion.removeEventListener?.('change',motionChange);renderer.domElement.removeEventListener('pointerup',tap);cleanScene();insanYokEt(INS);for(const g of [boxGeo,sphereGeo,cylGeo,coneGeo,torusGeo])g.dispose();for(const maps of surfaceMaps.values())for(const t of Object.values(maps))t.dispose();surfaceMaps.clear();post?.dispose();environment?.dispose();renderer.dispose();root.remove();if(kap.__sokak3d===api)delete kap.__sokak3d},
 guncelle(next={}){const im=JSON.stringify(next);if(im===imza)return;imza=im;data=next;plan=planla(data);cleanScene();build();resize()},
 duraklat(on){durdu=!!on;visible=gorunur&&!durdu;if(visible)schedule();else stop()},
 // Preview tools, not required for panel integration.
 vakit(mode){modeOverride=['day','evening','night'].includes(mode)?mode:null;applyTime(true);schedule()},gorunum(id){setStop(id)},get durum(){return {rooms:plan.rooms.map(({id,ad,kind})=>({id,ad,kind})),teams:plan.teams.length,kisi:INS.kisiler.length,insanHata:INS.hata?String(INS.hata):null,cagri:renderer.info.render.calls,ucgen:renderer.info.render.triangles,events:olaylar(data),mode:lighting.mode,half:lighting.half,selected,frame,dpr:stats.dpr,kalite:high?'yuksek':'orta',sonIslem:!!post,fps:stats.fps,disposed}}};
 try{build();resize();resizeObs.observe(root);interObs?.observe(root);kap.__sokak3d=api;schedule();return api}catch(e){api.yokEt();throw e}
}
if(typeof window!=='undefined')window.Sokak3D={goster,onYukle,istanbul};
