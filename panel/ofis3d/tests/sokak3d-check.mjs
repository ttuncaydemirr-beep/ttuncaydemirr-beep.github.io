import fs from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {ortamDokusu, yuzeyHaritalari, goruntuIsleme} from '../kalite3d.js';
const require=createRequire(import.meta.url);
const {createCanvas}=require(process.env.K4_CANVAS_MODULE||'@napi-rs/canvas');
let width=904,height=560,raf=null,resizeCB,interCB,visibilityCB,motionCB,renderer;
class E {constructor(){this.children=[];this.style={};this.dataset={};this.value=''}get clientWidth(){return width}get clientHeight(){return height}appendChild(x){this.children.push(x);x.parent=this;return x}remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}replaceChildren(...x){this.children=x}setAttribute(){}addEventListener(k,cb){this[k]=cb}removeEventListener(k){delete this[k]}}
globalThis.window=globalThis;
globalThis.document={hidden:false,createElement:t=>t==='canvas'?createCanvas(4,4):new E(),addEventListener:(k,cb)=>visibilityCB=cb,removeEventListener:()=>visibilityCB=null};
globalThis.matchMedia=()=>({matches:false,addEventListener:(k,cb)=>motionCB=cb,removeEventListener:()=>motionCB=null});
globalThis.devicePixelRatio=3;
globalThis.ResizeObserver=class{constructor(cb){resizeCB=cb}observe(){}disconnect(){resizeCB=null}};
globalThis.IntersectionObserver=class{constructor(cb){interCB=cb}observe(){}disconnect(){interCB=null}};
globalThis.requestAnimationFrame=cb=>{raf=cb;return 1};globalThis.cancelAnimationFrame=()=>raf=null;
globalThis.FakeRenderer=class{constructor(){renderer=this;this.domElement=new E();this.shadowMap={}}setSize(w,h){this.w=w;this.h=h}setPixelRatio(x){this.dpr=x}render(scene,camera){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);assert(camera.position.toArray().every(Number.isFinite));this.scene=scene;this.camera=camera}dispose(){this.disposed=true}};
const base=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const source=fs.readFileSync(base+'/sokak3d.js','utf8').replace('new T.WebGLRenderer(', 'new FakeRenderer(').replace(/from '\.\/([^']+)'/g,(_,name)=>'from '+JSON.stringify(pathToFileURL(base+'/'+name).href));
const m=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const v={apps:Array.from({length:12},(_,i)=>({id:'app'+i,ad:'Uygulama '+i,kurulu:i===0?100:0,yeniSurumGun:i===0?1:5,crash:i===0?1.2:0,anr:0,satis7:i===0?3:0}))};
const frozen=JSON.stringify(v);
assert.equal(m.planla(v).rooms.length,16);assert.equal(m.planla({}).teams.length,11);assert(m.planla({}).rows>=6);
assert.deepEqual(m.olaylar(v)[0],{id:'app0',isci:5,konfeti:true,kirmizi:true,satis:true});
assert.equal(m.olaylar({...v,canli:[]})[0].isci,0);
assert.equal(m.istanbul(new Date('2026-11-10T09:00:00Z')).half,true);assert.equal(m.istanbul(new Date('2026-12-25T01:00:00Z')).mode,'night');
const hdr=ortamDokusu();
assert.equal(hdr.type,T.HalfFloatType);
assert(Math.max(...hdr.image.data.map(x=>x))>T.DataUtils.toHalfFloat(1));
hdr.dispose();
for(const material of ['wood','stone','metal','cloth','leather']){
 const {normalMap,roughnessMap}=yuzeyHaritalari(material);
 assert(normalMap.image.data.some((x,i)=>i%4===0&&Math.abs(x-128)>4));
 assert(roughnessMap.image.data.some((x,i)=>i%4===1&&x!==roughnessMap.image.data[1]));
 normalMap.dispose();roughnessMap.dispose();
}
const surfaces=[],drawer={
 isWebGLRenderer:true,capabilities:{isWebGL2:true},extensions:{has:()=>true},
 setRenderTarget:t=>surfaces.push(t),render(){},
};
const post=goruntuIsleme(drawer);post.resize(430,900,2,false);post.draw(new T.Scene(),new T.PerspectiveCamera());
assert.equal(surfaces[0].width,581);assert.equal(surfaces[1],null);post.dispose();
let chosen;
const kap=new E(),api=window.Sokak3D.goster(kap,v,{uygulamayaGit:id=>chosen=id});
let t=100;function frames(n,step=40){for(let i=0;i<n;i++){t+=step;const cb=raf;assert(cb);cb(t)}}
frames(5);assert.equal(api.durum.rooms.length,16);assert.equal(api.durum.teams,11);assert(api.durum.frame>0);assert.equal(JSON.stringify(v),frozen);
assert(renderer.scene.getObjectByName('Tuncay Demir'));assert(renderer.scene.getObjectByName('Sarışın sekreter'));assert(renderer.scene.getObjectByName('Teknik destek'));assert(renderer.scene.getObjectByName('Satış kuryesi'));
const root=kap.children[0],select=root.children[1].children[0],roomCard=root.children[3];
select.value='app0';select.onchange();frames(5);assert.equal(api.durum.selected,'app0');
assert.equal(roomCard.hidden,false);assert.equal(chosen,undefined);
roomCard.children[1].onclick();assert.equal(chosen,'app0');
assert.equal(api.durum.kalite,'yuksek');
for(const name of ['Sarışın sekreter','Kumral sekreter']){
 const fig=renderer.scene.getObjectByName(name),bounds=new T.Box3().setFromObject(fig);
 assert(bounds.max.y>1.24&&bounds.max.y<1.33);
 let detailedMeshes=0;fig.traverse(o=>{if(o.isMesh&&o.geometry.attributes.position.count>200)detailedMeshes++});
 assert(detailedMeshes>=20);
}
api.gorunum('yakin-sarisin');frames(4);assert.equal(api.durum.selected,'yakin-sarisin');
for(const mode of ['day','evening','night']){api.vakit(mode);assert.equal(api.durum.mode,mode)}
width=430;height=932;resizeCB();frames(3);assert.equal(renderer.w,430);assert.equal(renderer.dpr,2);assert.equal(api.durum.kalite,'orta');assert(api.durum.visibleActors<=10);
frames(50,70);assert.equal(renderer.dpr,1.5);
width=932;height=430;resizeCB();frames(3);assert.equal(renderer.h,430);
interCB([{isIntersecting:false}]);assert.equal(raf,null);interCB([{isIntersecting:true}]);assert(raf);
document.hidden=true;visibilityCB();assert.equal(raf,null);document.hidden=false;visibilityCB();assert(raf);
motionCB({matches:true});frames(3);api.gorunum('__ceo');assert.equal(api.durum.selected,'__ceo');
api.guncelle({...v,apps:[...v.apps,{id:'new',ad:'Yeni proje'}]});frames(3);assert(api.durum.rooms.some(x=>x.id==='new'));assert.equal(api.durum.selected,'__ceo');
api.yokEt();assert.equal(kap.children.length,0);assert(renderer.disposed);assert.equal(raf,null);assert.equal(resizeCB,null);assert.equal(interCB,null);assert.equal(visibilityCB,null);
console.log('PASS: room data, 11 departments, 4 events, time, flags schedule, lifecycle, orientation, adaptive DPR, hidden pause, reduced motion, PBR/HDR data, quality preset, two detailed figures, room card/callback, update, destroy (mock renderer; real GPU not tested)');
