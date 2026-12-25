/* K6 Operasyon Merkezi — dokular ve dış varlıklar (CC0: @pmndrs/assets) */
import * as T from '../ortak3d/vendor/three.module.min.js';
import { EXRLoader } from './vendor/jsm/loaders/EXRLoader.js';
import { RoomEnvironment } from './vendor/jsm/environments/RoomEnvironment.js';
import { tuval } from './m3-ortak.js';

const yol = ad => new URL('./varlik/' + ad, import.meta.url).href;
function duzNormal() { const t = new T.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); t.needsUpdate = true; return t; }

/* çevre ışığı (HDRI) + normal haritaları; biri yüklenemezse sahne yine açılır */
export async function varlikYukle(renderer, aniso) {
  const pm = new T.PMREMGenerator(renderer), V = { n: {}, hata: [] };
  const nYukle = async (ad, dosya) => {
    try { const t = await new T.TextureLoader().loadAsync(yol(dosya)); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniso; V.n[ad] = t; }
    catch (e) { V.n[ad] = duzNormal(); V.hata.push(dosya); }
  };
  const envYukle = async () => {
    try { const ex = await new EXRLoader().loadAsync(yol('lobby.exr')); ex.mapping = T.EquirectangularReflectionMapping; V.env = pm.fromEquirectangular(ex).texture; ex.dispose(); }
    catch (e) { V.env = pm.fromScene(new RoomEnvironment(), .04).texture; V.hata.push('lobby.exr'); }
  };
  await Promise.all([envYukle(), nYukle('kumas', 'normal-0021.webp'), nYukle('kirisik', 'normal-0014.webp'), nYukle('cizgi', 'normal-0004.webp'), nYukle('puruz', 'normal-0015.webp'), nYukle('su', 'normal-0007.webp')]);
  pm.dispose();
  V.temizle = () => { V.env && V.env.dispose(); Object.values(V.n).forEach(t => t.dispose()); };
  return V;
}

const rnd = (() => { let s = 1234567; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();

/* prosedürel renk dokuları (tuval) — tonlanabilir açık tabanlı */
export function dokuTuvalleri() {
  const D = {};
  { // ahşap damarı
    const c = tuval(512, 512), x = c.getContext('2d'); x.fillStyle = '#e6d5bd'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) { const y = rnd() * 512, l = 60 + rnd() * 400, x0 = rnd() * 512, a = .03 + rnd() * .1; x.strokeStyle = rnd() > .3 ? 'rgba(120,80,45,' + a + ')' : 'rgba(255,245,225,' + a + ')'; x.lineWidth = .6 + rnd() * 2.2; x.beginPath(); x.moveTo(x0, y); x.bezierCurveTo(x0 + l * .3, y + (rnd() - .5) * 7, x0 + l * .7, y + (rnd() - .5) * 7, x0 + l, y + (rnd() - .5) * 4); x.stroke(); }
    for (let i = 0; i < 5; i++) { const y = (i + rnd() * .3) * 104; x.strokeStyle = 'rgba(70,45,25,.28)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, y); x.lineTo(512, y); x.stroke(); }
    D.ahsap = c;
  }
  { // cilalı koyu taş karolar (damarlı)
    const c = tuval(1024, 1024), x = c.getContext('2d'); x.fillStyle = '#b9b1ae'; x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 220; i++) { const g = x.createRadialGradient(rnd() * 1024, rnd() * 1024, 0, rnd() * 1024, rnd() * 1024, 80 + rnd() * 260); g.addColorStop(0, rnd() > .5 ? 'rgba(255,250,245,.07)' : 'rgba(40,30,32,.09)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); }
    for (let i = 0; i < 46; i++) { let px = rnd() * 1024, py = rnd() * 1024, a = rnd() * 6.28; x.strokeStyle = 'rgba(255,244,236,' + (.08 + rnd() * .22) + ')'; x.lineWidth = .7 + rnd() * 2; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 14; k++) { a += (rnd() - .5) * .9; px += Math.cos(a) * 48; py += Math.sin(a) * 48; x.lineTo(px, py); } x.stroke(); }
    x.strokeStyle = 'rgba(20,14,16,.55)'; x.lineWidth = 3; for (let i = 0; i <= 2; i++) { x.beginPath(); x.moveTo(i * 512, 0); x.lineTo(i * 512, 1024); x.stroke(); x.beginPath(); x.moveTo(0, i * 512); x.lineTo(1024, i * 512); x.stroke(); }
    D.tas = c;
  }
  { // halı / dokuma gürültüsü
    const c = tuval(256, 256), x = c.getContext('2d'), id = x.createImageData(256, 256);
    for (let i = 0; i < id.data.length; i += 4) { const v = 196 + rnd() * 59; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } x.putImageData(id, 0, 0);
    D.hali = c;
  }
  { // çıtalı akustik panel
    const c = tuval(256, 256), x = c.getContext('2d'); x.fillStyle = '#141011'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) { const g = x.createLinearGradient(i * 32 + 3, 0, i * 32 + 27, 0); g.addColorStop(0, '#8d8581'); g.addColorStop(.25, '#eae2dc'); g.addColorStop(.8, '#c9c0ba'); g.addColorStop(1, '#6d6562'); x.fillStyle = g; x.fillRect(i * 32 + 3, 0, 24, 256); }
    D.cita = c;
  }
  { // cam parıltısı (çapraz ışık çizgileri)
    const c = tuval(256, 256), x = c.getContext('2d'); x.fillStyle = 'rgb(46,44,44)'; x.fillRect(0, 0, 256, 256);
    const g = x.createLinearGradient(0, 256, 256, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.3, 'rgba(255,255,255,0)'); g.addColorStop(.36, 'rgba(255,255,255,.55)'); g.addColorStop(.44, 'rgba(255,255,255,.08)'); g.addColorStop(.5, 'rgba(255,255,255,.4)'); g.addColorStop(.56, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    D.cam = c;
  }
  return D;
}
