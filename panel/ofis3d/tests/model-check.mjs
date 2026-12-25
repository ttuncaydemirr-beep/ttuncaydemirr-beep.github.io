import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
const require=createRequire(import.meta.url);
const {createCanvas}=require(process.env.K4_CANVAS_MODULE || '@napi-rs/canvas');
const assert=(v,msg)=>{if(!v)throw Error(msg)};
class E{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.dataset={};this.attrs={};this.style={};this.clientWidth=904;this.clientHeight=560;this.classList={toggle(){}};this.hidden=false;this.textContent='';}
 append(...nodes){this.children.push(...nodes)} appendChild(n){this.append(n);return n} insertBefore(n){this.append(n)} replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attrs[k]=v} getAttribute(k){return this.attrs[k]} addEventListener(n,cb){this['on'+n]=cb}
}
const ids=['scene','fallback','fallback-text','labels','scene-status','motion','back-view','home-view','next-view','all-installs','all-sales','room-title','room-desc','metrics','feed','camera-name','reset'];
const map=Object.fromEntries(ids.map(id=>['#'+id,new E()]));
const rooms=['overview','arrowtile','miyo','zarfla','ceo','gm','secretary','soon','treasury'].map(room=>Object.assign(new E('button'),{dataset:{room}}));
const events=['release','sale','install','crash'].map(event=>Object.assign(new E('button'),{dataset:{event}}));
const lights=['day','evening','night'].map(light=>Object.assign(new E('button'),{dataset:{light}}));
globalThis.document={hidden:false,querySelector:s=>map[s],querySelectorAll:s=>s==='[data-room]'?rooms:s==='[data-event]'?events:s==='[data-light]'?lights:[],createElement:t=>t==='canvas'?createCanvas(10,10):new E(t),createTextNode:s=>s,addEventListener(){}};
globalThis.window=globalThis;globalThis.devicePixelRatio=1;globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
let resizeCB;globalThis.ResizeObserver=class{constructor(cb){resizeCB=cb}observe(){}};
let raf;globalThis.requestAnimationFrame=cb=>{raf=cb};
globalThis.FakeRenderer=class{
 constructor(){this.domElement=new E('canvas');this.shadowMap={};this.info={render:{calls:0,triangles:0}};}
 setSize(){}setPixelRatio(){}render(scene,camera){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);let calls=0,triangles=0;scene.traverseVisible(o=>{if(o.isMesh){calls++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});this.info.render={calls,triangles};}
};
const base=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let source=fs.readFileSync(base+'/scene.js','utf8').replace('new T.WebGLRenderer(', 'new FakeRenderer(').replace('./vendor/three.module.min.js',pathToFileURL(base+'/vendor/three.module.min.js').href);
source+='\nexport { scene,camera,world,look,byId,rooms,actors,flags,labels,releaseSign,warningSign,courier,visitor,technician,resize,selectRoom,lighting };';
const mod=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));const api=globalThis.__officePreview;
assert(api.state.ready&&!api.state.failed,'setup failed');
let t=performance.now();function frames(n){for(let i=0;i<n;i++){t+=100;let cb=raf;cb(t)}}
frames(20);console.log('Initial scene',JSON.stringify(api.state));
assert(api.state.revision==='160','revision');assert(api.state.frame>0,'frame loop');
assert(api.state.staticBatches>0&&api.state.staticInstances>100,'batch');
assert(mod.actors.filter(a=>a.role==='ceo').length===1,'exactly one CEO figure');
const women=mod.actors.filter(a=>a.role!=='ceo');
assert(women.every(a=>a.wardrobe==='skirt'&&['long','bun'].includes(a.hairStyle)),'all non-CEO figures have skirt + long hair or bun');
assert(mod.actors.every(a=>a.height/a.headHeight>6.8&&a.height/a.headHeight<7.4),'adult height/head ratio');
const {Box3,Vector3,Raycaster}=await import(pathToFileURL(base+'/vendor/three.module.min.js').href);
for(const a of mod.actors){const bounds=new Box3().setFromObject(a.object),size=bounds.getSize(new Vector3());assert(size.y>1.55&&size.y<1.80,'physical adult mesh height '+a.object.name+': '+size.y);}
assert(mod.actors.find(a=>a.object.name==='Koridor çalışanı 2')?.hairStyle==='long','green corridor figure long hair');
const roof=mod.world.getObjectByName('Cam çatı ve açık meşe kirişler');
assert(roof,'roof group');
const roofPanes=roof.children.filter(o=>o.name==='Cam çatı paneli');
assert(roofPanes.length===10&&roofPanes.every(o=>o.material.transparent&&!o.castShadow),'ten transparent roof panels');
assert(mod.camera.position.toArray().every(Number.isFinite),'finite camera after roof changes');
assert(mod.actors.some(a=>a.object.name==='Sarışın sekreter'),'blonde secretary');
assert(mod.flags.length===3,'flags');
assert(mod.actors.filter(a=>a.walk).length===3&&mod.actors.filter(a=>a.walk).every(a=>a.role==='woman'),'three women walkers');
assert(mod.flags.every(f=>f.object.rotation.y===0&&f.width>=.60),'three front-facing enlarged flags');
function projectFlagCenters(){
  mod.camera.updateMatrixWorld(true);mod.world.updateMatrixWorld(true);
  const centers=mod.flags.map(f=>f.object.getWorldPosition(new Vector3()).project(mod.camera));
  assert(centers.every(p=>Math.abs(p.x)<1&&Math.abs(p.y)<1&&p.z>-1&&p.z<1),'all flags in overview frustum');
  assert(centers[0].x<centers[1].x&&centers[1].x<centers[2].x,'flags ordered side by side');
  return centers.map(p=>p.x.toFixed(3)).join(', ');
}
console.log('Flag centers desktop:',projectFlagCenters());
const sea=mod.world.getObjectByName('Boğaz su yüzeyi');
assert(sea&&sea.position.z<-12&&sea.material.map,'procedural sea behind window');
api.selectRoom('ceo',true);frames(2);
const ray=new Raycaster(), origin=mod.camera.position.clone();
function isShown(o){for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
let visibleWaterRays=0;
for(const z of [-19,-24,-30,-35])for(const x of [-8,-6,-4,-2,0,2,4,6,8]){
  const point=new Vector3(x,-.77,z),ndc=point.clone().project(mod.camera);
  if(Math.abs(ndc.x)>.98||Math.abs(ndc.y)>.98)continue;
  ray.set(origin,point.clone().sub(origin).normalize());
  const first=ray.intersectObject(mod.world,true).find(h=>isShown(h.object)&&!h.object.material?.transparent);
  if(first?.object===sea)visibleWaterRays++;
}
console.log('CEO camera unoccluded water samples:',visibleWaterRays);
assert(visibleWaterRays>=2,'CEO water visible through unblocked glass directions');
api.selectRoom('overview',true);frames(2);
assert(mod.rooms.length===8,'required scope');
assert(api.state.totals.installs===1324,'baseline installs');
for(const r of rooms){r.onclick();frames(12);assert(api.state.selected===r.dataset.room,'room '+r.dataset.room);assert(mod.camera.position.toArray().every(Number.isFinite),'camera finite');}
api.selectRoom('overview',true);frames(2);
const lightProfiles=[];
for(const l of lights){
 l.onclick();assert(api.state.lightMode===l.dataset.light,'light '+l.dataset.light);
 lightProfiles.push({sun:mod.lighting.sun.intensity,hemi:mod.lighting.hemi.intensity,fill:mod.lighting.fill.intensity,pool:mod.lighting.interiorLights[0].intensity,lamp:mod.lighting.lampMat.emissiveIntensity,sky:mod.scene.background.getHex(),water:mod.lighting.water.color.getHex(),shore:mod.lighting.shoreWindows.emissiveIntensity});
}
const [day,evening,night]=lightProfiles;
assert(day.sun>evening.sun&&evening.sun>night.sun&&night.hemi>=1&&night.fill>=1,'day to night exterior reduction and interior fill');
assert(day.pool===0&&evening.pool>0&&night.pool>evening.pool&&night.lamp>evening.lamp&&night.shore>evening.shore,'night interior and coast lamps');
assert(new Set(lightProfiles.map(p=>p.sky)).size===3&&new Set(lightProfiles.map(p=>p.water)).size===3,'sky and water colors change');
console.log('Light profiles:',JSON.stringify(lightProfiles));
lights[0].onclick();
events[0].onclick();assert(api.state.data.miyo.releases===2&&mod.releaseSign.visible,'release');frames(80);assert(!api.state.activeEvents.includes('release')&&!mod.releaseSign.visible,'release completion');
events[1].onclick();assert(api.state.data.zarfla.sales===3&&mod.courier.object.visible,'sale');frames(90);assert(!mod.courier.object.visible&&api.state.selected==='treasury'&&!api.state.activeEvents.includes('sale'),'sale finish');
events[2].onclick();assert(api.state.data.arrowtile.installs===749&&api.state.activeEvents.includes('install'),'install');frames(60);assert(!mod.visitor.object.visible,'visitor finish');
events[3].onclick();assert(api.state.data.zarfla.crashes===1&&mod.warningSign.visible,'crash');frames(70);assert(!mod.warningSign.visible&&!mod.technician.object.visible,'crash finish');
map['#reset'].onclick();frames(8);assert(api.state.totals.installs===1324&&api.state.totals.sales===8&&api.state.totals.crashes===0,'reset');assert(api.state.activeEvents.length===0,'reset events');
map['#scene'].clientWidth=408;map['#scene'].clientHeight=576;resizeCB();api.selectRoom('overview',true);frames(2);assert(mod.camera.aspect===408/576,'mobile aspect');assert(mod.camera.fov===76,'mobile fov');console.log('Flag centers mobile:',projectFlagCenters());
map['#motion'].onclick();assert(api.state.paused,'pause');api.selectRoom('miyo');assert(api.state.selected==='miyo','pause room');map['#motion'].onclick();assert(!api.state.paused,'resume');api.selectRoom('overview',true);frames(2);
console.log('PASS: required rooms; human role, adult proportion, wardrobe and roof panes; flags; eight room selection; 3 light modes with sky/water/lamps; CEO water line of sight; 3 walkers; all 4 event counts and completion; reset; mobile camera; pause/resume; instancing. Real WebGL rendering and browser UI not tested.');
console.log('Geometry counts, simulated renderer only',JSON.stringify(api.state));
