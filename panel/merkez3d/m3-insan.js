/* Merkez3D — çalışanlar: gerçek 3D karakterler (panel/ortak3d/insan3d.js, v2 GLB modeller).
   m3-dunya.js sahneyi kurarken her figür için yalnız bir yer işareti (DYN.yer) bırakır; bu modül
   öne çıkan yerlere yakın plan modellerini (telefonda 6, masaüstünde 10) + CEO'yu, geri kalan
   masalara, odalara ve koridorlara hafif '-uzak' modelleri yerleştirir (salon ve odalar dolu görünür).
   Modeller bir kez yüklenir; dünya yeniden kurulunca yalnız karakterler yeniden oluşturulur. */
import * as T from '../ortak3d/vendor/three.module.min.js';
import { insanKur, YAKIN, UZAK } from '../ortak3d/insan3d.js';

const KOK = new URL('../ortak3d/insan/', import.meta.url).href;
const KADRO = YAKIN; // yakın plan: her kişiden bir kombin; telefonda ilk 6'sı
// telefonda inecek uzak modeller (saç ve kıyafet çeşitliliği gözetilerek); masaüstünde hepsi
const UZAK_TEL = ['sofia-uzak', 'ece-uzak', 'mei-k2-uzak', 'aylin-k2-uzak', 'hana-k2-uzak', 'selin-k3-uzak', 'nadia-k2-uzak', 'elif-k2-uzak', 'leyla-uzak', 'zara-uzak', 'ece-k2-uzak', 'hana-uzak'];
const HAL = { 'otur-yaz': 'oturup_yazma', 'otur-telefon': 'oturup_yazma', 'otur-kahve': 'oturup_yazma', otur: 'oturup_yazma', kahve: 'kahve', telefon: 'telefon', tablet: 'telefon', sohbet: 'bekleme', kolbagli: 'bekleme', camdan: 'bekleme', ayakta: 'bekleme' };

export function insanHazirla({ yuksek, mobil }) {
  const kalite = yuksek && !mobil ? 'yuksek' : 'orta';
  const S = { ins: null, hazir: false, malz: new Set(), kisiler: [], sayi: mobil ? 6 : 10, uzak: mobil ? UZAK_TEL : UZAK, odaEnCok: mobil ? 2 : 4, hata: null };
  S.soz = insanKur(T, {
    kok: KOK, kalite, azami: mobil ? 8 : 12, azamiUzak: mobil ? 60 : 110, golge: false, temasGolgesi: true, tohum: 2612,
    malzemeAyar: (m) => {
      S.malz.add(m);
      // son işlem zinciri (GTAO/bloom/SMAA) çoklu örneklemesiz hedefe çizer: alfa-kapsama işe yaramaz, saç kenarı parlar.
      // Saç/kirpik gibi kesik-alfa malzemeler: net alfa testi, mat yüzey.
      if (m.alphaToCoverage || m.transparent || m.alphaTest > 0) {
        m.alphaToCoverage = false; m.transparent = false; m.depthWrite = true; m.alphaTest = Math.max(m.alphaTest || 0, 0.5);
        m.roughness = Math.max(m.roughness ?? 0.6, 0.72); m.metalness = 0; m.envMapIntensity *= 0.6; // uzak model tek malzeme: saçla birlikte giysi/ten de bu ayarda
      }
    },
  }).then(async (ins) => {
    S.ins = ins;
    await ins.yukle([...S.uzak, ...KADRO.slice(0, S.sayi), 'ceo'], { esZamanli: 4 });
    S.hazir = true; return S;
  }).catch((e) => { S.hata = e; console.warn('Merkez3D insan:', e); return S; });
  return S;
}

/* Yakın plan yerleri: ön plan (3) → sekreterya (2) → Genel Müdür → salonda yürüyen (2) → amfide kameraya yakın oturanlar. */
function sec(W, sayi) {
  const D = W.DYN, yer = D.yer, kullan = new Set(), liste = [];
  const al = (f, tur, y) => { if (f && !kullan.has(f) && liste.length < sayi) { kullan.add(f); liste.push({ f, tur, y }); } };
  (D.yakinFigler || []).forEach((f) => al(f, 'dur'));
  yer.filter((f) => f.o.etiket === 'sekreter').forEach((f) => al(f, 'otur'));
  yer.filter((f) => f.hal === 'kolbagli').forEach((f) => al(f, 'dur'));
  D.yuruyen.filter((y) => y.f.o.etiket === 'salonYuru').slice(0, 2).forEach((y) => al(y.f, 'yuru', y));
  const wp = new T.Vector3(), amfi = yer.filter((f) => f.o.etiket === 'amfi');
  amfi.forEach((f) => { f.kok.updateWorldMatrix(true, false); wp.setFromMatrixPosition(f.kok.matrixWorld); f._z = wp.z; f._x = wp.x; });
  const secilen = [];
  for (const f of amfi.sort((a, b) => b._z - a._z)) if (secilen.every((g) => Math.hypot(g._x - f._x, g._z - f._z) > 1.6)) { secilen.push(f); al(f, 'otur'); }
  return { liste, kullan };
}
/* Kalabalık: yakın plan verilmeyen bütün yerler. Oda başına üst sınır var; amfide her 8 koltuktan biri boş (doğal dursun). */
function kalabalik(W, kullan, odaEnCok) {
  const D = W.DYN, yuru = new Map(D.yuruyen.map((y) => [y.f, y])), oda = new Map(), liste = []; let a = 0;
  for (const f of D.yer) {
    if (kullan.has(f) || f.ceo || f.hal === 'kutu') continue; // kurye: modeli yok
    if (yuru.has(f)) { liste.push({ f, tur: 'yuru', y: yuru.get(f) }); continue; }
    if (f.o.etiket === 'amfi') { if (a++ % 8 === 5) continue; }
    else if (!f.o.etiket && !f.o.detay) { let g = f.ebeveyn; while (g.parent && g.parent.parent && g.parent.parent !== W.dunya) g = g.parent; const n = oda.get(g) || 0; if (n >= odaEnCok && !f.o.yelek) continue; oda.set(g, n + 1); }
    liste.push({ f, tur: /^otur/.test(f.hal) ? 'otur' : 'dur' });
  }
  return liste;
}

export function insanYerlestir(S, W, cam) {
  if (!S.hazir || !S.ins || !W) return 0;
  insanTemizle(S);
  const ins = S.ins, ot = ins.oturmaBilgisi() || { kalcaZ: -0.15 }, var_ = new Set(ins.yuklenenler());
  const yakin = KADRO.filter((a) => var_.has(a)), uzak = S.uzak.filter((a) => var_.has(a));
  const koy = ({ f, tur, y }, ad, i) => {
    const otur = tur === 'otur', k = ins.olustur({ ad, hareket: tur === 'yuru' ? 'yurume' : otur ? 'oturup_yazma' : HAL[f.hal] || 'bekleme', temasli: !otur });
    if (tur === 'yuru') {
      const a = new T.Vector3(y.yol[0][0], y.y, y.yol[0][1]), b = new T.Vector3(y.yol[1][0], y.y, y.yol[1][1]);
      k.nesne.position.copy(a).lerp(b, 0.2 + 0.6 * ((i * 0.37) % 1)); k.nesne.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
      f.ebeveyn.add(k.nesne); k.rotaVer([a, b], Math.min(1.05, y.hiz + 0.1), true);
    } else if (otur) {
      // kalça koltuk oturağının ortasına (işaret koltuğun 2 cm önünde)
      k.nesne.position.set(0, 0, -0.02 - (ot.kalcaZ || 0)); f.kok.add(k.nesne);
    } else { // ayakta: işaretin üstü; aynı gruba eklenir ki yürüyenler çevresinden dolaşsın
      k.nesne.position.copy(f.kok.position); k.nesne.rotation.y = f.kok.rotation.y; f.ebeveyn.add(k.nesne);
    }
    S.kisiler.push(k);
  };
  const { liste, kullan } = sec(W, yakin.length);
  liste.forEach((x, i) => koy(x, yakin[i], i));
  if (uzak.length) kalabalik(W, kullan, S.odaEnCok).forEach((x, i) => koy(x, uzak[(i * 5 + Math.floor(i / uzak.length)) % uzak.length], i));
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
