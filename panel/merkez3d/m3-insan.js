/* Merkez3D — çalışanlar: gerçek 3D karakterler (panel/ortak3d/insan3d.js, v2 GLB modeller).
   m3-dunya.js sahneyi kurarken her figür için yalnız bir yer işareti (DYN.yer) bırakır; bu modül
   o işaretlerden sahneye uygun 8–10 kadın çalışanı + CEO'yu seçip karakterleri yerleştirir.
   Modeller bir kez yüklenir; dünya yeniden kurulunca yalnız karakterler yeniden oluşturulur. */
import * as T from '../ortak3d/vendor/three.module.min.js';
import { insanKur } from '../ortak3d/insan3d.js';

const KOK = new URL('../ortak3d/insan/', import.meta.url).href;
// sahnede kullanılacak kombinler (her kişiden bir tane, çeşitli): ilk 8'i telefonda
const KADRO = ['selin-k2', 'aylin', 'zara-k3', 'mei', 'elif-k3', 'leyla-k2', 'nadia', 'ece-k2', 'hana', 'sofia-k2'];
const HAL = { 'otur-yaz': 'oturup_yazma', 'otur-telefon': 'oturup_yazma', 'otur-kahve': 'oturup_yazma', otur: 'oturup_yazma', kahve: 'kahve', telefon: 'telefon', tablet: 'telefon', sohbet: 'bekleme', kolbagli: 'bekleme', camdan: 'bekleme', ayakta: 'bekleme' };

export function insanHazirla({ yuksek, mobil }) {
  const kalite = yuksek && !mobil ? 'yuksek' : 'orta';
  const S = { ins: null, hazir: false, malz: new Set(), kisiler: [], sayi: mobil ? 8 : 10, hata: null };
  S.soz = insanKur(T, {
    kok: KOK, kalite, azami: mobil ? 9 : 12, golge: false, temasGolgesi: true, tohum: 2612,
    malzemeAyar: (m) => {
      S.malz.add(m);
      // son işlem zinciri (GTAO/bloom/SMAA) çoklu örneklemesiz hedefe çizer: alfa-kapsama işe yaramaz, saç kenarı parlar.
      // Saç/kirpik gibi kesik-alfa malzemeler: net alfa testi, mat yüzey.
      if (m.alphaToCoverage || m.transparent || m.alphaTest > 0) {
        m.alphaToCoverage = false; m.transparent = false; m.depthWrite = true; m.alphaTest = Math.max(m.alphaTest || 0, 0.5);
        m.roughness = Math.max(m.roughness ?? 0.6, 0.72); m.metalness = 0; m.envMapIntensity *= 0.6;
      }
    },
  }).then(async (ins) => {
    S.ins = ins;
    await ins.yukle([...KADRO.slice(0, S.sayi), 'ceo'], { esZamanli: mobil ? 2 : 3 });
    S.hazir = true; return S;
  }).catch((e) => { S.hata = e; console.warn('Merkez3D insan:', e); return S; });
  return S;
}

/* Yer işaretlerinden seçim: yakın plan adayları (3) → sekreterya (2) → salonda yürüyen (2) → amfide oturan → oda masaları. */
function sec(W, sayi) {
  const D = W.DYN, yer = D.yer, kullan = new Set(), liste = [];
  const al = (f, tur) => { if (f && !kullan.has(f) && liste.length < sayi) { kullan.add(f); liste.push({ f, tur }); } };
  (D.yakinFigler || []).forEach((f) => al(f, 'dur'));
  yer.filter((f) => f.o.etiket === 'sekreter').slice(0, 2).forEach((f) => al(f, 'otur'));
  const salonYuru = D.yuruyen.filter((y) => y.f.o.etiket === 'salonYuru');
  salonYuru.slice(0, 2).forEach((y) => { if (liste.length < sayi && !kullan.has(y.f)) { kullan.add(y.f); liste.push({ f: y.f, tur: 'yuru', y }); } });
  // amfide oturanlar: kameraya en yakın (z büyük) olanlardan, birbirinden aralıklı
  const amfi = yer.filter((f) => f.o.etiket === 'amfi' && !kullan.has(f));
  const wp = new T.Vector3();
  amfi.forEach((f) => { f.kok.updateWorldMatrix(true, false); wp.setFromMatrixPosition(f.kok.matrixWorld); f._z = wp.z; f._x = wp.x; });
  amfi.sort((a, b) => b._z - a._z);
  const secilen = [];
  for (const f of amfi) { if (liste.length >= sayi) break; if (secilen.every((g) => Math.hypot(g._x - f._x, g._z - f._z) > 1.6)) { secilen.push(f); al(f, 'otur'); } }
  return liste;
}

export function insanYerlestir(S, W, cam) {
  if (!S.hazir || !S.ins || !W) return 0;
  insanTemizle(S);
  const ins = S.ins, ot = ins.oturmaBilgisi() || { kalcaZ: -0.15 };
  const sira = KADRO.filter((a) => ins.yuklenenler().includes(a));
  let i = 0;
  const yeni = (hareket) => ins.olustur({ ad: sira[i++ % sira.length], hareket });
  for (const { f, tur, y } of sec(W, sira.length)) {
    if (tur === 'yuru') {
      const k = yeni('yurume'), p = f.ebeveyn;
      const a = new T.Vector3(y.yol[0][0], y.y, y.yol[0][1]), b = new T.Vector3(y.yol[1][0], y.y, y.yol[1][1]);
      k.nesne.position.copy(a).lerp(b, 0.35 + 0.3 * (i % 2)); k.nesne.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
      p.add(k.nesne); k.rotaVer([a, b], Math.min(1.05, y.hiz + 0.1), true);
      S.kisiler.push(k); continue;
    }
    const otur = tur === 'otur', k = yeni(otur ? 'oturup_yazma' : HAL[f.hal] || 'bekleme');
    // oturan: kalça koltuk oturağının ortasına (işaret koltuğun 2 cm önünde), ayakta: işaretin üstü
    if (otur) k.nesne.position.set(0, 0, -0.02 - (ot.kalcaZ || 0));
    f.kok.add(k.nesne); S.kisiler.push(k);
  }
  const ceo = W.DYN.yer.find((f) => f.ceo);
  if (ceo && ins.yuklenenler().includes('ceo')) { const k = ins.olustur({ ad: 'ceo', rol: 'ceo', hareket: 'bekleme' }); ceo.kok.add(k.nesne); S.kisiler.push(k); }
  // vakit (gündüz/akşam/gece) ortam ışığı çarpanı
  W.DYN.insanMalz = [...S.malz];
  const c = W.DYN.envCarpan ?? 1;
  for (const m of S.malz) { if (m.userData.envBaz == null) m.userData.envBaz = m.envMapIntensity; m.envMapIntensity = m.userData.envBaz * c; }
  ins.guncelle(0, cam);
  return S.kisiler.length;
}

export function insanGuncelle(S, dt, cam) { if (S.ins && S.kisiler.length) S.ins.guncelle(dt, cam); }
export function insanTemizle(S) { S.kisiler.forEach((k) => k.yokEt()); S.kisiler = []; }
export function insanYokEt(S) { insanTemizle(S); if (S.ins) S.ins.yokEt(); S.ins = null; S.hazir = false; }
