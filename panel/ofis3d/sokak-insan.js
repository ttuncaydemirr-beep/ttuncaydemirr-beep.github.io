/* Ofis Sokağı — çalışanlar: gerçek 3D modeller (panel/ortak3d/insan3d.js).
   sokak3d.js sahneyi kurarken yer işareti bırakır: { p: grup, x, y, z, ry, hal, yakin?, ceo?, ad?, rota?, hiz? }.
   'yakin' yerler ayrıntılı modeli, gerisi hafif '-uzak' modeli alır. */
import * as T from '../ortak3d/vendor/three.module.min.js';
import { insanKur, UZAK } from '../ortak3d/insan3d.js';
import { onIndir } from '../ortak3d/model-al.js';
const KOK = new URL('../ortak3d/insan/', import.meta.url).href;
const YAKIN_SIRA = ['sofia-k2', 'aylin', 'zara-k3', 'selin-k2', 'mei', 'elif-k3', 'leyla-k2', 'hana', 'nadia-k2', 'ece-k2'];
const UZAK_TEL = ['ece-uzak', 'mei-k2-uzak', 'aylin-k2-uzak', 'hana-k2-uzak', 'selin-k3-uzak', 'nadia-k2-uzak', 'elif-k2-uzak', 'leyla-uzak', 'zara-uzak', 'sofia-uzak'];

const kadro = (mobil) => ({ uzak: mobil ? UZAK_TEL : UZAK, yakin: YAKIN_SIRA.slice(0, mobil ? 6 : 10) });
/* Panel verisi beklenirken model dosyalarını indirmeye başlar (sahne kurulunca hazır olsunlar) */
export function insanOnYukle({ yuksek, mobil }) {
  const { uzak, yakin } = kadro(mobil), ek = yuksek && !mobil ? '' : '-15k';
  const sira = [...uzak, ...[...yakin, 'ceo'].map((a) => a + ek)].map((a) => new URL(`${a}.glb`, KOK).href);
  const isci = async () => { while (sira.length) { try { await onIndir(sira.shift()); } catch (e) { } } };
  for (let i = 0; i < 6; i++) isci();
}
export function insanYukle({ yuksek, mobil, ilerleme }) {
  const S = { ins: null, hazir: false, hata: null, malz: new Set(), kisiler: [], env: 1 };
  const { uzak, yakin } = kadro(mobil);
  S.soz = insanKur(T, { kok: KOK, kalite: yuksek && !mobil ? 'yuksek' : 'orta', azami: mobil ? 8 : 14, azamiUzak: mobil ? 44 : 90, golge: false, tohum: 1599,
    malzemeAyar: (m) => {
      if (m.alphaToCoverage || m.transparent || m.alphaTest > 0) { m.alphaToCoverage = false; m.transparent = false; m.depthWrite = true; m.alphaTest = Math.max(m.alphaTest || 0, .5); m.roughness = Math.max(m.roughness ?? .6, .72); m.metalness = 0; }
      m.userData.envBaz = m.envMapIntensity; S.malz.add(m);
    } })
    .then(async (ins) => { S.ins = ins; await ins.yukle([...uzak, ...yakin, 'ceo'], { esZamanli: 4, ilerleme }); S.uzak = uzak; S.yakin = yakin; S.hazir = true; return S; })
    .catch((e) => { S.hata = e; console.warn('Sokak3D insan:', e); return S; });
  return S;
}
export function insanYerlestir(S, yerler) {
  insanKaldir(S); if (!S.hazir) return 0;
  const var_ = new Set(S.ins.yuklenenler()), uz = S.uzak.filter((a) => var_.has(a)), ya = S.yakin.filter((a) => var_.has(a)), kalcaZ = S.ins.oturmaBilgisi()?.kalcaZ ?? -.15;
  let iy = 0, iu = 0;
  for (const y of yerler) {
    let ad; if (y.ceo) { if (!var_.has('ceo')) continue; ad = 'ceo'; } else if (y.ad && var_.has(y.ad)) ad = y.ad; else if (y.yakin && ya.length) { do ad = ya[iy++ % ya.length]; while (yerler.some((q) => q.ad === ad) && iy < 40); } else ad = uz.length ? uz[(iu * 7 + Math.floor(iu++ / uz.length)) % uz.length] : ya[iy++ % ya.length];
    const otur = y.hal === 'oturup_yazma', k = S.ins.olustur({ ad, rol: y.ceo ? 'ceo' : 'calisan', hareket: y.rota ? 'yurume' : y.hal || 'bekleme', temasli: !otur });
    k.nesne.position.set(y.x || 0, y.y || 0, y.z || 0); k.nesne.rotation.y = y.ry || 0;
    if (otur) k.nesne.translateZ(-(kalcaZ) - .02);
    y.p.add(k.nesne);
    if (y.rota) { k.rotaVer(y.rota.map((q) => new T.Vector3(q[0], y.y || 0, q[1])), y.hiz || .95, true); k.rotaIdx = y.idx || 0; const h = k.rota[k.rotaIdx]; k.nesne.rotation.y = Math.atan2(h.x - k.nesne.position.x, h.z - k.nesne.position.z); }
    S.kisiler.push(k);
  }
  insanIsik(S, S.env); return S.kisiler.length;
}
export function insanIsik(S, env) { S.env = env; for (const m of S.malz) m.envMapIntensity = m.userData.envBaz * env; }
export function insanGuncelle(S, dt, cam) { if (S.ins && S.kisiler.length) S.ins.guncelle(dt, cam); }
export function insanKaldir(S) { S.kisiler.forEach((k) => k.yokEt()); S.kisiler = []; }
export function insanYokEt(S) { S.iptal = true; insanKaldir(S); S.ins?.yokEt(); S.ins = null; S.hazir = false; }
