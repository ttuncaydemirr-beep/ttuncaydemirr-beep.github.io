/* =====================================================================
   K6 OPERASYON MERKEZİ — tam 3D, Kalite Çıtası v2 (Three.js r160, MIT)
   Demir Games Studio · Play Paneli "Diğer" sekmesi
   Arayüz: window.Merkez3D.goster(kap, veri, ortak) → { yokEt(), guncelle(veri) }
   Modüller: m3-ortak (yardımcılar) · m3-doku (dokular/CC0 varlıklar) · m3-insan (figürler) · m3-dunya (sahne)
   Kurallar: lacivert yok; CEO tek erkek; diğer herkes şık giyimli yetişkin kadın; yazılar Türkçe.
   ===================================================================== */
import * as T from '../ofis3d/vendor/three.module.min.js';
import { EffectComposer } from './vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from './vendor/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from './vendor/jsm/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from './vendor/jsm/postprocessing/GTAOPass.js';
import { SMAAPass } from './vendor/jsm/postprocessing/SMAAPass.js';
import { OutputPass } from './vendor/jsm/postprocessing/OutputPass.js';
import { Reflector } from './vendor/jsm/objects/Reflector.js';
import { FONT, FONT2, ozetle, istanbul, vakitDe, geoHazirla, Malz, G, hexCss } from './m3-ortak.js';
import { varlikYukle, dokuTuvalleri } from './m3-doku.js';
import { dunyaKur } from './m3-dunya.js';
import { insanMalzeme, yuzAtlasi, insanPoz, normalOrtalama, onbellekTemizle } from './m3-insan.js';

const TemizleShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
  fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D( tDiffuse, vUv ); if ( !( c.r >= 0.0 ) ) c.r = 0.0; if ( !( c.g >= 0.0 ) ) c.g = 0.0; if ( !( c.b >= 0.0 ) ) c.b = 0.0; gl_FragColor = vec4( min( c.rgb, vec3( 14.0 ) ), 1.0 ); }'
};
const VinyetShader = {
  uniforms: { tDiffuse: { value: null }, guc: { value: .34 }, ton: { value: new T.Vector3(1.02, 1.0, .985) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float guc; uniform vec3 ton; varying vec2 vUv; void main(){ vec4 c = texture2D( tDiffuse, vUv ); vec2 d = vUv - 0.5; float v = 1.0 - smoothstep( 0.12, 0.62, dot( d, d ) ); c.rgb *= ton * mix( 1.0 - guc, 1.0, v ); gl_FragColor = c; }'
};
const YansimaShader = {
  name: 'M3Yansima',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, guc: { value: .3 } },
  vertexShader: 'uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW; void main(){ vUv = textureMatrix * vec4( position, 1.0 ); vW = ( modelMatrix * vec4( position, 1.0 ) ).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
  fragmentShader: 'uniform vec3 color; uniform sampler2D tDiffuse; uniform float guc; varying vec4 vUv; varying vec3 vW; void main(){ vec3 r = texture2DProj( tDiffuse, vUv ).rgb; vec3 g = normalize( cameraPosition - vW ); float f = pow( 1.0 - clamp( g.y, 0.0, 1.0 ), 2.5 ); gl_FragColor = vec4( min( r, vec3( 6.0 ) ) * color, guc * ( 0.35 + 0.65 * f ) ); }'
};

function goster(kap, veri, ortak) {
  if (!kap) throw new Error('Merkez3D: kap yok');
  ortak = ortak || {};
  { const d = document.createElement('canvas'); if (!(d.getContext('webgl2') || d.getContext('webgl'))) throw new Error('Merkez3D: WebGL yok'); }
  geoHazirla();
  const Q = new URLSearchParams(location.search);
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
  const mobil = matchMedia('(pointer: coarse)').matches || Math.min(screen.width || 9999, screen.height || 9999) < 700;
  const kIstek = ortak.kalite || Q.get('kalite'), kilit = kIstek === 'yuksek' || kIstek === 'orta';
  let kalite = kilit ? kIstek : (mobil ? 'orta' : 'yuksek'), yukseltmeDenendi = false;
  const yakinNo = +(Q.get('yakin') || (ortak.yakin === true ? 1 : 0)) || 0, yakinMod = yakinNo > 0, girisIste = Q.get('giris') !== '0' && ortak.giris !== false && !yakinMod;
  let O = ozetle(veri), olcuW = 1, olcuH = 1, dikey = false, olu = false, hazir = false, V = null, W = null, kare = 0;

  const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.info.autoReset = false;
  const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const cv = renderer.domElement;
  cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;outline:none';
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Demir Games Studio Operasyon Merkezi — üç boyutlu canlı stüdyo sahnesi');
  if (getComputedStyle(kap).position === 'static') kap.style.position = 'relative';
  if (!kap.style.height && kap.clientHeight < 50) kap.style.height = (innerWidth < 700 ? 560 : 640) + 'px';
  kap.innerHTML = ''; kap.appendChild(cv);
  const katman = document.createElement('div'); katman.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;font:600 13px ' + FONT2 + ';color:#f4e8d4';
  kap.appendChild(katman);
  const yukleniyor = document.createElement('div'); yukleniyor.textContent = 'Operasyon Merkezi açılıyor…';
  yukleniyor.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,#3a1a22,#120e10 70%);letter-spacing:.08em;font:600 14px ' + FONT + ';transition:opacity .6s';
  katman.appendChild(yukleniyor);

  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scene = new T.Scene(); scene.background = new T.Color(0x0d0a0b); scene.fog = new T.Fog(0x0d0a0b, 46, 95);
  const cam = new T.PerspectiveCamera(40, 1, .2, 260);
  const MZ = new Malz(), texler = new Set();
  function tex(cnv, rep) { const t = new T.CanvasTexture(cnv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ANISO; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } texler.add(t); return t; }
  let DT = null, insanMat = null, yuzTex = null;

  /* =================== SON İŞLEM =================== */
  let composer = null, gtao = null, bloom = null, vinyet = null, smaa = null, yansima = null;
  function sonIslemKur() {
    if (composer) { composer.passes.forEach(p => p.dispose && p.dispose()); composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); }
    const yuksek = kalite === 'yuksek';
    composer = new EffectComposer(renderer, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType }));
    composer.addPass(new RenderPass(scene, cam));
    gtao = null;
    if (yuksek) {
      gtao = new GTAOPass(scene, cam, 4, 4);
      gtao.updateGtaoMaterial({ radius: .5, distanceExponent: 1.3, thickness: 1.2, scale: 1.2, samples: 8, distanceFallOff: 1, screenSpaceRadius: false });
      gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 8 }); gtao.blendIntensity = .9;
      const ov = gtao.overrideVisibility.bind(gtao);
      gtao.overrideVisibility = function () { ov(); if (W) for (const o of W.DYN.aoGizle) o.visible = false; if (yansima) yansima.visible = false; };
      composer.addPass(gtao);
    }
    composer.addPass(new ShaderPass(TemizleShader));
    bloom = new UnrealBloomPass(new T.Vector2(256, 256), yuksek ? .42 : .38, .55, .92); composer.addPass(bloom);
    vinyet = new ShaderPass(VinyetShader); composer.addPass(vinyet);
    composer.addPass(new OutputPass());
    smaa = new SMAAPass(4, 4); composer.addPass(smaa);
    const kapat = (Q.get('kapat') || '').split(','); if (kapat.includes('bloom')) bloom.enabled = false; if (kapat.includes('vinyet')) vinyet.enabled = false; if (kapat.includes('smaa')) smaa.enabled = false; if (kapat.includes('ao') && gtao) gtao.enabled = false;
    renderer.shadowMap.needsUpdate = true;
  }
  function yansimaKur() {
    if (yansima) { yansima.removeFromParent(); yansima.geometry.dispose(); yansima.material.dispose(); yansima.getRenderTarget().dispose(); yansima = null; }
    if (kalite !== 'yuksek' || !W) return;
    const z = W.DYN.zemin, b = Math.min(1024, Math.max(384, Math.round(Math.max(olcuW, olcuH) * dpr * .5)));
    yansima = new Reflector(new T.PlaneGeometry(z.x, z.z), { textureWidth: b, textureHeight: Math.round(b * Math.min(1, olcuH / olcuW * 1.2) + 64), clipBias: .003, multisample: 0, shader: YansimaShader, color: 0xffffff });
    yansima.material.transparent = true; yansima.material.depthWrite = false; yansima.material.uniforms.guc.value = .34;
    yansima.rotation.x = -Math.PI / 2; yansima.position.set(0, z.y, z.cz); yansima.renderOrder = 2;
    const ob = yansima.onBeforeRender; yansima.onBeforeRender = function (r, s, c) { if (s.overrideMaterial || c !== cam) return; const sm = r.shadowMap.needsUpdate; ob.call(this, r, s, c); r.shadowMap.needsUpdate = sm; };
    scene.add(yansima);
  }

  /* =================== KAMERA =================== */
  const K = { poz: new T.Vector3(), bak: new T.Vector3(), hPoz: new T.Vector3(), hBak: new T.Vector3(), yaw: 0, hYaw: 0, pitch: 0, hPitch: 0, zoom: 1, hZoom: 1, giris: 0, mod: 'ana', odak: null };
  const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _n = new T.Vector3(), YUKARI = new T.Vector3(0, 1, 0);
  function anaKamera(aninda) {
    const Y = W.YER; K.mod = 'ana'; K.odak = null; K.hPoz.set(...Y.poz); K.hBak.set(...Y.bak); K.hZoom = 1; K.hYaw = 0; K.hPitch = 0;
    if (aninda) { K.poz.copy(K.hPoz); K.bak.copy(K.hBak); K.yaw = K.pitch = 0; K.zoom = 1; }
  }
  function fovAyarla() {
    if (!W) return; const Y = W.YER, asp = olcuW / olcuH, D = _a.set(...Y.poz).distanceTo(_b.set(...Y.bak));
    const hw = dikey ? Y.genislik / 2 : (asp > 2.5 ? 11.5 : 14.7), hh = dikey ? 0 : 6.6;
    cam.aspect = asp; cam.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.max(hw / (D * asp), hh / D))); cam.updateProjectionMatrix(); K.fovAna = cam.fov;
  }
  function odakla(h) {
    const b = h.userData.bilgi; h.updateWorldMatrix(true, false);
    const mrk = _a.setFromMatrixPosition(h.matrixWorld), nrm = _n.set(0, 0, 1).transformDirection(h.matrixWorld);
    const sx = h.scale.x, sy = h.scale.y, sz = h.scale.z, tf = Math.tan(T.MathUtils.degToRad(cam.fov / 2)), asp = cam.aspect;
    const d = Math.max((sy * .5 + .35) / tf, (sx * .5 + .25) / (tf * asp)) + sz * .5;
    K.mod = 'odak'; K.odak = h; K.hBak.copy(mrk).addScaledVector(nrm, sz * .2); K.hBak.y -= sy * (dikey ? .3 : .04); K.hPoz.copy(mrk).addScaledVector(nrm, d); K.hPoz.y += .35; K.hYaw = 0; K.hPitch = 0; K.hZoom = 1; K.giris = 1;
    kartAc(b);
  }
  function geriDon() { if (!W) return; if (yakinMod) yakinKamera(false); else anaKamera(false); kartKapat(); }
  function yakinKamera(aninda) {
    const fl = W.DYN.yakinFigler || [], f = fl[(yakinNo - 1) % Math.max(1, fl.length)]; if (!f) return anaKamera(aninda); f.kok.updateWorldMatrix(true, false);
    const p = _a.setFromMatrixPosition(f.kok.matrixWorld), yon = _n.set(0, 0, 1).transformDirection(f.kok.matrixWorld);
    K.mod = 'yakin'; K.hBak.set(p.x, p.y + 1.36, p.z); K.hBak.y += .06; K.hPoz.copy(K.hBak).addScaledVector(yon, 1.42); K.hPoz.x += .18; K.hPoz.y += .04; K.hZoom = 1; K.hYaw = 0; K.hPitch = 0;
    if (aninda) { K.poz.copy(K.hPoz); K.bak.copy(K.hBak); K.giris = 1; }
  }
  function kameraGuncelle(dt, t) {
    const Y = W.YER;
    if (K.giris < 1 && K.mod === 'ana') {
      K.giris = Math.min(1, K.giris + dt / 2.9); const e = K.giris < .5 ? 4 * K.giris ** 3 : 1 - Math.pow(-2 * K.giris + 2, 3) / 2;
      K.poz.set(...Y.girisPoz).lerp(K.hPoz, e); K.bak.set(...Y.girisBak).lerp(K.hBak, e);
    } else { const a = 1 - Math.exp(-dt * 3.4); K.poz.lerp(K.hPoz, a); K.bak.lerp(K.hBak, a); }
    const a2 = 1 - Math.exp(-dt * 6); K.yaw += (K.hYaw - K.yaw) * a2; K.pitch += (K.hPitch - K.pitch) * a2; K.zoom += (K.hZoom - K.zoom) * a2;
    const sal = azHareket.matches ? 0 : 1, yaw = K.yaw + sal * Math.sin(t * .11) * (K.mod === 'ana' ? .03 : .012), pitch = K.pitch + sal * Math.sin(t * .16) * .006;
    _a.copy(K.poz).sub(K.bak).multiplyScalar(K.zoom); _a.applyAxisAngle(YUKARI, yaw); _b.crossVectors(YUKARI, _a).normalize(); _a.applyAxisAngle(_b, -pitch);
    cam.position.copy(K.bak).add(_a); if (cam.position.y < .5) cam.position.y = .5; cam.lookAt(K.bak);
    const hf = K.mod === 'yakin' ? 30 : K.fovAna; if (Math.abs(cam.fov - hf) > .05) { cam.fov += (hf - cam.fov) * a2; cam.updateProjectionMatrix(); }
  }

  /* =================== BİLGİ KARTI + ODA ŞERİDİ =================== */
  const kart = document.createElement('div'); kart.style.cssText = 'position:absolute;pointer-events:auto;display:none;background:rgba(22,15,17,.9);border:1px solid rgba(216,120,130,.55);border-radius:16px;padding:14px 16px 12px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 18px 50px rgba(0,0,0,.55);max-width:330px;min-width:230px;color:#f4e8d4;font:500 13px ' + FONT2;
  katman.appendChild(kart);
  const serit = document.createElement('div'); serit.style.cssText = 'position:absolute;left:0;right:0;bottom:0;display:none;gap:6px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));overflow-x:auto;pointer-events:auto;background:linear-gradient(180deg,rgba(13,10,11,0),rgba(13,10,11,.85));scrollbar-width:none;-webkit-overflow-scrolling:touch';
  katman.appendChild(serit);
  let kartAcik = null;
  function dugme(yazi, ana, fn) { const b = document.createElement('button'); b.type = 'button'; b.textContent = yazi; b.style.cssText = 'font:700 13px ' + FONT2 + ';padding:9px 14px;min-height:38px;border-radius:10px;cursor:pointer;border:1px solid ' + (ana ? '#f4e8d4' : 'rgba(244,232,212,.4)') + ';background:' + (ana ? '#f4e8d4' : 'transparent') + ';color:' + (ana ? '#6e1c2c' : '#f4e8d4'); b.onclick = e => { e.stopPropagation(); fn(); }; return b; }
  function kartAc(b) {
    kartAcik = b; kart.innerHTML = '';
    const ust = document.createElement('div'); ust.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:2px';
    const nokta = document.createElement('span'); const dr = b.durum; nokta.style.cssText = 'width:10px;height:10px;border-radius:50%;flex:none;background:' + (dr === 'kirmizi' ? '#ff4a4a' : dr === 'sari' ? '#f0b040' : dr === 'yesil' ? '#4fd08a' : (b.renk || '#c8546a'));
    const h = document.createElement('div'); h.textContent = b.baslik; h.style.cssText = 'font:700 18px ' + FONT + ';letter-spacing:.01em'; ust.append(nokta, h); kart.appendChild(ust);
    if (b.alt) { const a = document.createElement('div'); a.textContent = b.alt; a.style.cssText = 'color:#e7c6b4;font-size:12px;margin-bottom:8px'; kart.appendChild(a); }
    (b.satirlar || []).forEach(([e, d]) => { const r = document.createElement('div'); r.style.cssText = 'display:flex;justify-content:space-between;gap:14px;padding:4px 0;border-top:1px solid rgba(244,232,212,.12)'; const x = document.createElement('span'); x.textContent = e; x.style.color = '#d9bfb2'; const y = document.createElement('b'); y.textContent = d; y.style.cssText = 'text-align:right'; r.append(x, y); kart.appendChild(r); });
    const alt = document.createElement('div'); alt.style.cssText = 'display:flex;gap:8px;margin-top:11px;flex-wrap:wrap';
    if (b.git && b.dugme) alt.appendChild(dugme(b.dugme, true, () => { try { b.git(); } catch (x) { console.error(x); } }));
    alt.appendChild(dugme('Geri dön', false, geriDon)); kart.appendChild(alt);
    kart.style.display = 'block'; kartYerlestir();
  }
  function kartYerlestir() { if (dikey || olcuW < 560) { kart.style.left = '10px'; kart.style.right = '10px'; kart.style.maxWidth = 'none'; kart.style.top = 'auto'; kart.style.bottom = (serit.style.display === 'flex' ? 62 : 12) + 'px'; } else { kart.style.left = 'auto'; kart.style.right = '18px'; kart.style.maxWidth = '330px'; kart.style.bottom = 'auto'; kart.style.top = Math.max(60, olcuH * .16) + 'px'; } }
  function kartKapat() { kartAcik = null; kart.style.display = 'none'; }
  function seritKur() {
    serit.innerHTML = ''; if (!W || !dikey) { serit.style.display = 'none'; return; }
    serit.style.display = 'flex';
    W.hitler.filter(h => ['app', 'site', 'kanal', 'hazine'].includes(h.userData.bilgi.tur) && h.scale.z > 1).forEach(h => { const b = h.userData.bilgi, d = document.createElement('button'); d.type = 'button'; d.textContent = b.baslik; d.style.cssText = 'flex:none;font:600 12px ' + FONT2 + ';padding:8px 12px;min-height:36px;border-radius:999px;border:1px solid ' + (b.renk || 'rgba(216,120,130,.7)') + ';background:rgba(22,15,17,.85);color:#f4e8d4;cursor:pointer;white-space:nowrap'; d.onclick = e => { e.stopPropagation(); odakla(h); }; serit.appendChild(d); });
  }

  /* =================== DÜNYA KUR / TEMİZLE =================== */
  let vakit = null, sonImza = '';
  function dunyaTemizle() {
    if (!W) return;
    W.DYN.figur.forEach(f => f.iskelet.dispose());
    const ortakGeo = new Set(Object.values(G));
    W.dunya.traverse(o => { if ((o.isMesh || o.isPoints) && !o.isSkinnedMesh && o.geometry && !ortakGeo.has(o.geometry)) o.geometry.dispose(); });
    (W.DYN.ozelGeo || []).forEach(g => g.dispose());
    scene.remove(W.dunya); W = null; texler.forEach(t => t.dispose()); texler.clear(); MZ.temizle(); onbellekTemizle(); vakit = null; kartKapat();
  }
  const imza = o => o.apps.map(a => a.id + ':' + a.ad + ':' + a._c.isci + (a._c.kirmizi ? 'k' : '') + (a._c.konfeti ? 'y' : '') + (a._c.satis ? 's' : '') + ':' + a._c.durum + ':' + (a.tabela && a.tabela.y || '') + ':' + (a.renk || '') + ':' + a.kurulu + ':' + a.kurulum7).join('|') + '#' + !!o.site + !!o.yt + (o.yt && o.yt.yeniGun) + '#' + (o.site && o.site.tik7) + '#' + (o.yt && o.yt.abone) + '#' + o.yariZorla + '#' + o.gelir;
  function vakitUygula() {
    const v = O.vakit || ortak.vakit || vakitDe(istanbul().saat); if (v === vakit) return; vakit = v;
    renderer.toneMappingExposure = W.vakitUygula(v); renderer.shadowMap.needsUpdate = true;
    if (bloom) bloom.strength = (kalite === 'yuksek' ? .42 : .38) * (v === 'gunduz' ? .7 : 1);
  }
  function kur() {
    dunyaTemizle();
    W = dunyaKur({ scene, MZ, O, ortak, yuksek: kalite === 'yuksek', dikey, V, DT, tex, texKayit: t => texler.add(t), insanMat, yakin: yakinMod, ANISO, golgeBoy: kalite === 'yuksek' ? 2048 : 1024 });
    vakitUygula(); W.ekranCiz(); W.kpiCiz(); sonImza = imza(O);
    fovAyarla(); yansimaKur(); seritKur();
    if (yakinMod) yakinKamera(true); else { anaKamera(true); if (K.giris < 1) { K.poz.set(...W.YER.girisPoz); K.bak.set(...W.YER.girisBak); } }
    const od = Q.get('odak'); if (od) { const h = W.hitler.find(x => x.scale.z > 1 && (x.userData.bilgi.baslik || '').toLocaleLowerCase('tr-TR').includes(od.toLocaleLowerCase('tr-TR'))); if (h) { odakla(h); K.poz.copy(K.hPoz); K.bak.copy(K.hBak); } }
    { const gz = Q.get('gizle'); if (gz) W.dunya.traverse(o => { if (gz === 'figur' && o.isSkinnedMesh) o.visible = false; if (gz === 'cam' && o.isMesh && o.material.transparent) o.visible = false; if (gz === 'nokta' && o.isPoints) o.visible = false; if (gz === 'birlesik' && o.userData.birlesik) o.visible = false; if (gz === 'dyn' && o.isMesh && !o.userData.birlesik && !o.isSkinnedMesh) o.visible = false; }); }
    renderer.shadowMap.needsUpdate = true; iste();
  }
  function olcule() {
    const w = Math.max(1, kap.clientWidth), h = Math.max(1, kap.clientHeight); olcuW = w; olcuH = h;
    const yd = w / h < .8, degisti = yd !== dikey; dikey = yd;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    if (composer) { composer.setPixelRatio(dpr); composer.setSize(w, h); if (bloom) bloom.resolution.set(w * dpr * .5, h * dpr * .5); }
    if (!hazir) return;
    if (degisti || !W) kur(); else { fovAyarla(); yansimaKur(); seritKur(); }
    if (kartAcik) kartYerlestir();
    iste();
  }

  /* =================== DÖNGÜ =================== */
  let gorunur = true, sekmeAcik = !document.hidden, raf = 0, sonT = 0, sonCiz = 0, sim = 0, saatDk = -1, sonSaat = 0, istek = true, fps = 0;
  const pencere = [];
  function iste() { istek = true; if (!raf && !olu) raf = requestAnimationFrame(dongu); }
  const calisiyor = () => gorunur && sekmeAcik && !azHareket.matches;
  function dongu(t) {
    raf = 0; if (olu) return;
    if (!hazir || !W) { return; }
    const hedef = kalite === 'orta' && mobil ? 33 : 16;
    if (calisiyor() && t - sonCiz < hedef - 3) { raf = requestAnimationFrame(dongu); return; }
    const gercek = sonT ? (t - sonT) / 1000 : .016, dt = Math.min(.1, gercek); sonT = t;
    if (calisiyor()) { sim += dt; animasyon(dt); } else animasyon(0);
    kameraGuncelle(calisiyor() ? Math.min(.25, gercek) : 1, sim);
    if (t - sonSaat > 4000 || !sonSaat) { sonSaat = t; const ist = istanbul(); if (ist.dk !== saatDk) { saatDk = ist.dk; W.ekranCiz(); vakitUygula(); } }
    renderer.info.reset(); if (kalite === 'yuksek' || kare % 2 === 0 || !calisiyor()) renderer.shadowMap.needsUpdate = true;
    if (Q.get('sonislem') === '0') renderer.render(scene, cam); else composer.render(); kare++; sonCiz = t; istek = false;
    if (kare === 2) { yukleniyor.style.opacity = '0'; setTimeout(() => yukleniyor.remove(), 700); }
    if (calisiyor()) kaliteIzle(gercek);
    if (calisiyor() || istek || Math.abs(K.hPoz.distanceTo(K.poz)) > .01) raf = requestAnimationFrame(dongu);
  }
  /* FPS'e göre otomatik kalite: yüksek → orta → çözünürlük düşür; hızlı telefonda bir kez yükseğe çıkmayı dener */
  function kaliteIzle(dt) {
    pencere.push(dt); if (pencere.length < 50) return;
    const ort = pencere.reduce((a, b) => a + b, 0) / pencere.length; pencere.length = 0; fps = Math.round(1 / ort);
    if (kilit || kare < 60) return;
    if (ort > .042 && kalite === 'yuksek') { kalite = 'orta'; yukseltmeDenendi = true; sonIslemKur(); olcule(); kur(); }
    else if (ort > .048 && dpr > 1.5) { dpr = 1.5; olcule(); }
    else if (ort > .055 && dpr > 1) { dpr = Math.max(1, dpr - .25); olcule(); }
    else if (ort < .021 && kalite === 'orta' && !yukseltmeDenendi) { yukseltmeDenendi = true; kalite = 'yuksek'; sonIslemKur(); olcule(); kur(); }
  }
  function animasyon(dt) {
    const D = W.DYN, hareket = dt > 0;
    for (const y of D.yuruyen) {
      const a = y.yol[0], b = y.yol[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), f = y.f;
      y.t += dt * y.hiz / L; const ph = y.t % 2, don = .12, u = ph < 1 ? ph : 2 - ph, ileri = ph < 1;
      f.kok.position.set(a[0] + (b[0] - a[0]) * u, y.y, a[1] + (b[1] - a[1]) * u);
      const yon = Math.atan2(b[0] - a[0], b[1] - a[1]) + (ileri ? 0 : Math.PI); let fark = yon - (y.yon == null ? yon : y.yon); fark = Math.atan2(Math.sin(fark), Math.cos(fark)); y.yon = (y.yon == null ? yon : y.yon) + fark * Math.min(1, dt * 5 + (dt ? 0 : 1)); f.kok.rotation.y = y.yon; void don;
      f.adim = (f.adim || 0) + dt * y.hiz * 4.45;
    }
    const K2 = D.kurye;
    if (K2 && hareket) {
      K2.t += dt; const f = K2.f, ap = O.satis[K2.sira % O.satis.length], ix = O.apps.indexOf(ap), yan2 = ix % 2 ? 1 : -1;
      const yol = [[yan2 * 6.6, 1.5 + (ix % 3) * 1.6], [yan2 * 6.0, -2.9], [-6.2, -3.3], [-7.05, -5.1]], yolNokta = (p, u) => { const n = p.length - 1, q = u * n, i = Math.min(n - 1, Math.floor(q)), k = q - i; return [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k, Math.atan2(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1])]; };
      const T1 = 11, T2 = 3.2, T3 = 3, TOP = T1 + T2 + T3 + 1.6, KY = W.YER.KY; f.kok.visible = true; f.hal = 'kutu';
      if (K2.t < T1) { const [x, z, r] = yolNokta(yol, K2.t / T1); f.kok.position.set(x, 0, z); f.kok.rotation.y = r; f.adim = (f.adim || 0) + dt * 4.2; f.gen = 1; D.asansor.position.y = 0; }
      else if (K2.t < T1 + T2) { const u = (K2.t - T1) / T2, yk = KY * (u * u * (3 - 2 * u)); f.kok.position.set(-7.05, yk + .06, -5.1); f.kok.rotation.y = Math.PI; f.gen = 0; f.adim = 0; D.asansor.position.y = yk; }
      else if (K2.t < T1 + T2 + T3) { const u = (K2.t - T1 - T2) / T3, [x, z, r] = yolNokta([[-7.05, -5.9], [-6.3, -6.6], [-4.3, -6.9], [-3.9, -7.6]], u); f.kok.position.set(x, KY, z); f.kok.rotation.y = r; f.gen = 1; f.adim += dt * 4.2; D.hazineIsik.intensity = u > .8 ? (u - .8) * 60 : 0; }
      else { f.kok.visible = false; D.hazineIsik.intensity = Math.max(0, 12 - (K2.t - T1 - T2 - T3) * 8); D.asansor.position.y = Math.max(0, KY * (1 - (K2.t - T1 - T2 - T3) / 1.5)); }
      if (K2.t > TOP) { K2.t = 0; K2.sira++; }
    }
    if (insanMat) insanMat.userData.zaman.value = sim;
    const figs = D.figur, yari = kalite === 'orta';
    for (let i = 0; i < figs.length; i++) { const f = figs[i]; if (!f.kok.visible) continue; if (yari && hareket && f.hal.startsWith('otur') && (i + kare) % 2) continue; insanPoz(f, sim); }
    if (!hareket) return;
    for (const fl of D.bayrak) { const p = fl.geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = fl.arr[i * 3], y = fl.arr[i * 3 + 1]; p.setXYZ(i, x, y + Math.sin(sim * 2 + x * 6) * .012 * x, Math.sin(sim * 3.2 + x * 9 + fl.i) * .075 * (x / fl.fw) + Math.sin(sim * 5.1 + x * 17 + y * 6) * .012 * (x / fl.fw)); } p.needsUpdate = true; fl.geo.computeVertexNormals(); }
    for (const k of D.konfeti) { const p = k.geo.attributes.position; k.tohum.forEach((s, i) => { const y = (s[1] - sim * s[3]) % 2.6; p.setXYZ(i, s[0] + Math.sin(sim * 2 + i) * .08, y < 0 ? y + 2.6 : y, s[2] + Math.cos(sim * 1.7 + i) * .06); }); p.needsUpdate = true; }
    const yan = Math.sin(sim * 7) > 0; D.lamba.forEach(m => { m.emissiveIntensity = yan ? 3.4 : .15; });
    D.kayit.forEach(k => { k.m.emissiveIntensity = k.canli ? (Math.sin(sim * 4) > 0 ? 3 : .2) : .25; });
    D.tekn.forEach(f => { f.kok.rotation.y += Math.sin(sim * 1.3) * .0015; });
    D.sunucu.forEach(m => { m.color.setScalar(.82 + .18 * Math.sin(sim * 9) * Math.sin(sim * 2.3)); });
    if (D.ticker) D.ticker.offset.x = (sim * .03) % 1;
    if (D.toz) { const p = D.toz.geo.attributes.position; D.toz.tohum.forEach((s, i) => { let y = s[1] + sim * s[4] * .35; y = .4 + (y % 8.4); p.setXYZ(i, s[0] + Math.sin(sim * .3 + s[3]) * .35, y, s[2] + Math.cos(sim * .23 + s[3]) * .3); }); p.needsUpdate = true; }
    D.huzme.forEach((h, i) => { h.rotation.y = sim * .05 + i; });
    if (D.su) { D.su.tex.offset.set(sim * .012, -sim * .03); }
    if (D.vapur) { const v = D.vapur, u = ((sim * .012 + .35) % 1), x = -55 + u * 110, k = .55, z = -10.2 + (-59.5 + 10.2) * k; v.g.position.set(x, v.y0 + (v.yH - v.y0) * k - .1 + Math.sin(sim * .9) * .05, z); v.g.rotation.z = Math.sin(sim * .7) * .01; }
    D.marti.forEach(m => { const a = sim * .32 + m.f; m.m.position.set(Math.cos(a) * m.r, m.y + Math.sin(a * 2.3) * .3, m.z + Math.sin(a) * 2.5); m.m.rotation.y = -a; const kanat = Math.sin(sim * 6 + m.f) * .22, p = m.mg.attributes.position; p.setY(0, kanat); p.setY(3, kanat); p.needsUpdate = true; });
  }

  /* =================== DOKUNMA =================== */
  const ray = new T.Raycaster(), ptr = new T.Vector2(); const parmak = new Map(); let basla = null, tutam = 0, surukle = false;
  const tamEkran = () => kap.clientHeight >= innerHeight * .8;
  function hedefBul(e) { if (!W) return null; const r = cv.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam); const hs = ray.intersectObjects(W.hitler, false); return hs.length ? hs[0].object : null; }
  const onDown = e => { if (K.giris < 1 && K.mod === 'ana') { K.giris = 1; K.poz.copy(K.hPoz); K.bak.copy(K.hBak); } parmak.set(e.pointerId, [e.clientX, e.clientY]); if (parmak.size === 1) { basla = [e.clientX, e.clientY, K.hYaw, K.hPitch]; surukle = false; } else if (parmak.size === 2) { const p = [...parmak.values()]; tutam = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); basla = null; } iste(); };
  const onMove = e => {
    if (parmak.has(e.pointerId)) {
      parmak.set(e.pointerId, [e.clientX, e.clientY]);
      if (parmak.size === 2 && tutam) { const p = [...parmak.values()], d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); K.hZoom = T.MathUtils.clamp(K.hZoom * tutam / d, .62, 1.18); tutam = d; iste(); }
      else if (basla) { const dx = e.clientX - basla[0], dy = e.clientY - basla[1]; if (Math.hypot(dx, dy) > 8) surukle = true; if (surukle) { const sin = K.mod === 'ana' ? .42 : .3; K.hYaw = T.MathUtils.clamp(basla[2] - dx * .0035, -sin, sin); if (e.pointerType === 'mouse') K.hPitch = T.MathUtils.clamp(basla[3] + dy * .002, -.1, .14); iste(); } }
    } else if (e.pointerType === 'mouse') cv.style.cursor = hedefBul(e) ? 'pointer' : 'grab';
  };
  const onUp = e => {
    const vardi = parmak.delete(e.pointerId); if (parmak.size < 2) tutam = 0;
    if (!vardi || !basla || surukle || e.type === 'pointercancel') { if (!parmak.size) basla = null; return; } basla = null;
    const h = hedefBul(e);
    if (h) { if (K.odak !== h) odakla(h); } else if (K.mod === 'odak') geriDon();
    iste();
  };
  const onWheel = e => { if (!(e.ctrlKey || tamEkran())) return; e.preventDefault(); K.hZoom = T.MathUtils.clamp(K.hZoom * (1 + Math.sign(e.deltaY) * .07), .62, 1.18); iste(); };
  const onKey = e => { if (e.key === 'Escape' && K.mod === 'odak') geriDon(); };
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp); cv.addEventListener('wheel', onWheel, { passive: false }); window.addEventListener('keydown', onKey);

  /* =================== YAŞAM DÖNGÜSÜ =================== */
  const ro = new ResizeObserver(() => olcule()); ro.observe(kap);
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { gorunur = es.some(e => e.isIntersecting); if (gorunur) { sonT = 0; iste(); } }, { threshold: .01 }) : null; if (io) io.observe(kap);
  const onVis = () => { sekmeAcik = !document.hidden; if (sekmeAcik) { sonT = 0; iste(); } };
  document.addEventListener('visibilitychange', onVis);
  const onMotion = () => iste(); azHareket.addEventListener && azHareket.addEventListener('change', onMotion);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); olu = true; });
  sonIslemKur(); olcule();
  varlikYukle(renderer, ANISO).then(v => {
    if (olu) { v.temizle(); return; }
    V = v; scene.environment = V.env;
    const dc = dokuTuvalleri(); DT = {}; for (const k in dc) { const t = new T.CanvasTexture(dc[k]); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = ANISO; DT[k] = t; }
    yuzTex = yuzAtlasi(kalite === 'yuksek' || !mobil ? 512 : 256); const kn = V.n.kirisik.clone(); kn.repeat.set(.42, .42); kn.needsUpdate = true; V.kumasN = kn; insanMat = insanMalzeme(yuzTex, kn);
    const ob = kn.image && kn.image.width > 1 ? normalOrtalama(kn.image) : [0, 0]; insanMat.userData.bias.set(ob[0], ob[1]);
    hazir = true; K.giris = girisIste && !azHareket.matches ? 0 : 1;
    kur();
    if (document.fonts && document.fonts.status !== 'loaded' && document.fonts.ready) document.fonts.ready.then(() => { if (!olu && W) { kur(); } });
  }).catch(e => { console.error('Merkez3D:', e); yukleniyor.textContent = '3D sahne açılamadı'; });

  const ornek = {
    yokEt() {
      if (olu && !renderer) return; olu = true; cancelAnimationFrame(raf); ro.disconnect(); io && io.disconnect(); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('keydown', onKey);
      azHareket.removeEventListener && azHareket.removeEventListener('change', onMotion);
      cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp); cv.removeEventListener('wheel', onWheel);
      dunyaTemizle(); if (yansima) { yansima.removeFromParent(); yansima.geometry.dispose(); yansima.material.dispose(); yansima.getRenderTarget().dispose(); yansima = null; }
      if (composer) { composer.passes.forEach(p => p.dispose && p.dispose()); composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); }
      if (DT) Object.values(DT).forEach(t => t.dispose()); if (yuzTex) yuzTex.dispose(); if (insanMat) insanMat.dispose(); if (V) { V.kumasN && V.kumasN.dispose(); V.temizle(); }
      renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) { } kap.innerHTML = '';
    },
    guncelle(v) { if (olu) return; O = ozetle(v); if (!hazir || !W) return; if (imza(O) !== sonImza) kur(); else { vakit = O.vakit && O.vakit !== vakit ? null : vakit; vakitUygula(); W.ekranCiz(); W.kpiCiz(); iste(); } },
    /* geliştirme / önizleme için */
    get durum() { return { hazir: hazir && !!W, kare, kalite, dpr, fps, dikey, cagri: renderer.info.render.calls, ucgen: renderer.info.render.triangles, figur: W ? W.DYN.figur.length : 0, vakit, yariya: W ? !!W.DYN.yariya : false, kolon: W ? W.DYN.kolon : 0, mod: K.mod, varlikHata: V ? V.hata : null }; },
    vakit(v) { O.vakit = v; vakit = null; if (W) { vakitUygula(); iste(); } },
    odak(ad) { if (!W) return false; const h = W.hitler.find(x => (x.userData.bilgi.baslik || '').toLocaleLowerCase('tr-TR').includes(String(ad).toLocaleLowerCase('tr-TR'))); if (h) odakla(h); iste(); return !!h; },
    geri: geriDon,
    _kamera(p, l, fov) { K.mod = 'elle'; K.hPoz.set(...p); K.hBak.set(...l); K.poz.copy(K.hPoz); K.bak.copy(K.hBak); K.giris = 1; if (fov) { K.fovAna = fov; } iste(); }
  };
  return ornek;
}

window.Merkez3D = { goster };
export { goster };
