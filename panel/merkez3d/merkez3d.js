/* =====================================================================
   K6 OPERASYON MERKEZİ — tam 3D (Three.js r160, MIT)
   Demir Games Studio · Play Paneli "Diğer" sekmesi
   Arayüz: window.Merkez3D.goster(kap, veri, ortak) → { yokEt(), guncelle(veri) }
   Bütün geometri ve dokular bu dosyada prosedürel olarak üretilir; dış model/doku yok.
   Kurallar: lacivert yok; CEO tek erkek; diğer herkes şık giyimli yetişkin kadın.
   ===================================================================== */
import * as T from '../ofis3d/vendor/three.module.min.js';

const FONT = "'Space Grotesk','Plus Jakarta Sans',system-ui,'Segoe UI',Roboto,sans-serif";
const FONT2 = "'Plus Jakarta Sans','Space Grotesk',system-ui,'Segoe UI',Roboto,sans-serif";

/* ---------- biçim yardımcıları (tr-TR) ---------- */
let NF = null;
const fN = v => { if (typeof v !== 'number' || !isFinite(v)) return '—'; NF = NF || new Intl.NumberFormat('tr-TR'); return NF.format(Math.round(v)); };
const fPara = v => { if (typeof v !== 'number' || !isFinite(v)) return '—'; try { return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(v); } catch (e) { return '₺' + fN(v); } };
const fKisa = v => { if (typeof v !== 'number' || !isFinite(v)) return '—'; const a = Math.abs(v), r = x => String(Math.round(x * 10) / 10).replace('.', ','); return a < 1000 ? String(Math.round(v)) : a < 1e6 ? r(v / 1e3) + 'B' : r(v / 1e6) + 'M'; };
const upTR = s => String(s || '').toLocaleUpperCase('tr-TR');

/* ---------- veri → canlılık (2D ofisle aynı eşikler: Yerleske.ESLE, yoksa aynı formüller) ---------- */
const ESIK = { crashSinir: 1.09, anrSinir: 0.47, uyariOran: 0.75, iscibol: 2, isciEnFazla: 5, konfetiGun: 3 };
function durumDe(a) {
  const Y = window.Yerleske; if (Y && Y.ESLE && Y.ESLE.durum) { try { return Y.ESLE.durum(a); } catch (e) { } }
  const c = a.crash, r = a.anr, cv = typeof c === 'number' && isFinite(c), rv = typeof r === 'number' && isFinite(r);
  if (!cv && !rv) return 'gri';
  if ((cv && c > ESIK.crashSinir) || (rv && r > ESIK.anrSinir)) return 'kirmizi';
  if ((cv && c >= ESIK.uyariOran * ESIK.crashSinir) || (rv && r >= ESIK.uyariOran * ESIK.anrSinir)) return 'sari';
  return 'yesil';
}
function canliDe(a) {
  const Y = window.Yerleske, E = Y && Y.ESLE; let isci = 0, kon = false, sat = false;
  try {
    if (E) { isci = E.isci(a); kon = E.konfeti(a); sat = E.kamyon(a); }
    else { isci = a.kurulu > 0 ? Math.min(ESIK.isciEnFazla, Math.round(Math.sqrt(a.kurulu) / ESIK.iscibol)) : 0; kon = typeof a.yeniSurumGun === 'number' && a.yeniSurumGun >= 0 && a.yeniSurumGun <= ESIK.konfetiGun; sat = !!a.satis7; }
  } catch (e) { }
  const d = durumDe(a);
  return { id: a.id, isci: isci | 0, kirmizi: d === 'kirmizi', durum: d, konfeti: !!kon, satis: !!sat };
}
function ozetle(veri) {
  veri = veri || {};
  const apps = (veri.apps || []).filter(a => a && a.id != null).map(a => Object.assign({}, a, { ad: String(a.ad || a.id) }));
  const dis = Array.isArray(veri.canli) ? Object.fromEntries(veri.canli.map(c => [c.id, c])) : {};
  apps.forEach(a => { const c = canliDe(a), d = dis[a.id]; a._c = d ? Object.assign(c, { isci: d.isci ?? c.isci, kirmizi: d.kirmizi ?? c.kirmizi, konfeti: d.konfeti ?? c.konfeti, satis: d.satis ?? c.satis }) : c; });
  let kur = 0, kurVar = false, k7 = 0;
  apps.forEach(a => { if (typeof a.kurulu === 'number' && isFinite(a.kurulu)) { kur += a.kurulu; kurVar = true; } if (typeof a.kurulum7 === 'number' && isFinite(a.kurulum7)) k7 += a.kurulum7; });
  const yeni = apps.filter(a => typeof a.yeniSurumGun === 'number' && a.yeniSurumGun >= 0).sort((x, y) => x.yeniSurumGun - y.yeniSurumGun)[0] || null;
  return {
    apps, kurulum: kurVar ? kur : null, kurulum7: k7, gelir: veri.hazine && typeof veri.hazine.tutar === 'number' ? veri.hazine.tutar : null,
    yeni, konfeti: apps.filter(a => a._c.konfeti), cokme: apps.filter(a => a._c.kirmizi), satis: apps.filter(a => a._c.satis),
    site: veri.site || null, yt: veri.yt || null, vakit: veri._v || null, yariZorla: veri._yari ?? null
  };
}

/* ---------- İstanbul saati ---------- */
function istanbul() {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    return { saat: +p.hour, dk: +p.minute, gun: +p.day, ay: +p.month };
  } catch (e) { const d = new Date(); return { saat: d.getHours(), dk: d.getMinutes(), gun: d.getDate(), ay: d.getMonth() + 1 }; }
}
const vakitDe = s => s >= 7 && s < 17 ? 'gunduz' : (s >= 17 && s < 21) || s === 6 ? 'aksam' : 'gece';

/* ---------- renk paleti (lacivert YOK) ---------- */
const P = {
  grafit: 0x2a2628, grafit2: 0x353033, grafitAcik: 0x4a4346, bordo: 0x6e1c2c, bordoKoyu: 0x4a1220, metal: 0x77716f, ahsap: 0x8a5a3c, ahsapAcik: 0xa8774f,
  krem: 0xf2e6d4, sicakBeyaz: 0xffe7c7, siyah: 0x161314, altin: 0xd8a640, yesil: 0x3fae6e, kirmizi: 0xd8323a, turuncu: 0xe8742a
};
const TEN = [0xf3cdb0, 0xe8b897, 0xd9a07c, 0xc08561, 0x9c6545, 0x74482f];
const SAC = { sarisin: 0xd8b26e, platin: 0xe9dfc9, bal: 0xb9874a, kumral: 0x7a5233, esmer: 0x4b3123, siyah: 0x1d1817, kizil: 0xa9431f, bakir: 0xb9632f, kul: 0x9b8c7c };
const SAC_LIST = ['sarisin', 'esmer', 'kizil', 'siyah', 'bal', 'kumral', 'platin', 'bakir', 'esmer', 'kul', 'siyah', 'kumral'];
const MODEL_LIST = ['uzun', 'topuz', 'kisa', 'atkuyrugu', 'dalgali', 'uzun', 'topuz', 'dalgali', 'kisa', 'atkuyrugu'];
const KIYAFET = [
  { tip: 'elbise', ust: 0x7a1f33 }, { tip: 'kalem', ust: 0x1e1b1c, alt: 0x1e1b1c, bluz: 0xefe6da }, { tip: 'tulum', ust: 0x1f5a4a },
  { tip: 'kalem', ust: 0xb08458, alt: 0x2b2627, bluz: 0xf4ede2 }, { tip: 'elbise', ust: 0x5a2a4a }, { tip: 'kalem', ust: 0xeeeae2, alt: 0x6e1c2c, bluz: 0x2a2526 },
  { tip: 'tulum', ust: 0x1c1919 }, { tip: 'elbise', ust: 0xd9a3a0 }, { tip: 'kalem', ust: 0x6b6668, alt: 0x6b6668, bluz: 0xe9dccb },
  { tip: 'elbise', ust: 0xa8462e }, { tip: 'tulum', ust: 0xc9b79e }, { tip: 'kalem', ust: 0x3e3a3b, alt: 0x8c2a3a, bluz: 0xf2e9dc },
  { tip: 'elbise', ust: 0x2c5a3f }, { tip: 'elbise', ust: 0x161314 }
];

/* ---------- ortak geometriler (düşük çokgen, indeksli) ---------- */
const G = {};
function geoHazirla() {
  if (G.ok) return; G.ok = 1;
  G.box = new T.BoxGeometry(1, 1, 1);
  G.sph = new T.SphereGeometry(1, 12, 9);
  G.sphL = new T.SphereGeometry(1, 7, 5);
  G.cyl = new T.CylinderGeometry(1, 1, 1, 12);
  G.limb = new T.CylinderGeometry(1, .78, 1, 8, 1, true);
  G.cap = new T.CapsuleGeometry(1, 1, 3, 8);
  G.kep = new T.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI * .56);
  G.kisa = new T.SphereGeometry(1, 14, 9, Math.PI / 2 + .85, Math.PI * 2 - 1.7, 0, Math.PI * .66);
  G.tor = new T.TorusGeometry(1, .12, 6, 18);
  G.cone = new T.ConeGeometry(1, 1, 14, 1, true);
  const L = pts => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 12);
  G.govdeK = L([[0, .84], [.135, .855], [.158, .92], [.118, 1.03], [.128, 1.13], [.137, 1.21], [.156, 1.29], [.15, 1.345], [.06, 1.405], [0, 1.41]]);
  G.govdeE = L([[0, .84], [.15, .86], [.158, 1.0], [.168, 1.15], [.192, 1.32], [.17, 1.39], [.06, 1.43], [0, 1.435]]);
  G.elbise = L([[0, .87], [.143, .875], [.162, .8], [.176, .64], [.188, .5], [.0, .5]]);
  G.kalem = L([[0, .9], [.15, .9], [.162, .8], [.15, .62], [.134, .5], [0, .5]]);
  G.ceket = L([[0, 1.02], [.128, 1.03], [.165, .92], [.168, .85], [0, .85]]);
  G.kucak = new T.CapsuleGeometry(1, 1, 3, 8);
}

/* ---------- malzemeler: düz renkli olanlar birleştirmede köşe rengine dönüşür ---------- */
class Malz {
  constructor() { this.cache = new Map(); this.vc = new Map(); this.tum = new Set(); }
  renk(hex, r = .72, m = 0) { const k = hex + '|' + r + '|' + m; let x = this.cache.get(k); if (!x) { x = new T.MeshStandardMaterial({ color: hex, roughness: r, metalness: m, side: T.DoubleSide }); x.userData.vc = { r, m }; this.cache.set(k, x); this.tum.add(x); } return x; }
  vcMat(r, m) { const k = r + '|' + m; let x = this.vc.get(k); if (!x) { x = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: r, metalness: m, side: T.DoubleSide }); x.userData.vcMerged = { r, m }; this.vc.set(k, x); this.tum.add(x); } return x; }
  ekle(x) { this.tum.add(x); return x; }
  temizle() { this.tum.forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); this.tum.clear(); this.cache.clear(); this.vc.clear(); }
}

/* ---------- geometri birleştirme (çizim çağrısını azaltır) ---------- */
const _v = new T.Vector3(), _n = new T.Vector3(), _nm = new T.Matrix3(), _c = new T.Color();
function birlestir(items, renkli, uvli) {
  let nv = 0, ni = 0;
  items.forEach(it => { const g = it.geo; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = renkli ? new Float32Array(nv * 3) : null, uv = uvli ? new Float32Array(nv * 2) : null;
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let ov = 0, oi = 0;
  for (const it of items) {
    const g = it.geo, pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv, M = it.matrix, cnt = pa.count;
    _nm.getNormalMatrix(M); const ca = it.colorAttr; if (renkli && !ca) _c.copy(it.color);
    for (let i = 0; i < cnt; i++) {
      _v.fromBufferAttribute(pa, i).applyMatrix4(M); pos[(ov + i) * 3] = _v.x; pos[(ov + i) * 3 + 1] = _v.y; pos[(ov + i) * 3 + 2] = _v.z;
      if (na) { _n.fromBufferAttribute(na, i).applyMatrix3(_nm).normalize(); nor[(ov + i) * 3] = _n.x; nor[(ov + i) * 3 + 1] = _n.y; nor[(ov + i) * 3 + 2] = _n.z; }
      if (renkli && ca) { col[(ov + i) * 3] = ca.getX(i); col[(ov + i) * 3 + 1] = ca.getY(i); col[(ov + i) * 3 + 2] = ca.getZ(i); }
      else if (renkli) { col[(ov + i) * 3] = _c.r; col[(ov + i) * 3 + 1] = _c.g; col[(ov + i) * 3 + 2] = _c.b; }
      if (uvli && ua) { uv[(ov + i) * 2] = ua.getX(i); uv[(ov + i) * 2 + 1] = ua.getY(i); }
    }
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[oi++] = a[i] + ov; }
    else for (let i = 0; i < cnt; i++) idx[oi++] = ov + i;
    ov += cnt;
  }
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3));
  if (renkli) out.setAttribute('color', new T.BufferAttribute(col, 3)); if (uvli) out.setAttribute('uv', new T.BufferAttribute(uv, 2));
  out.setIndex(new T.BufferAttribute(idx, 1)); out.computeBoundingSphere(); return out;
}
/* kök altındaki (dinamik alt ağaçlar hariç) birleştirilebilir örgüleri malzeme kovalarına göre birleştirir */
function kokBirlestir(kok, MZ, sadeceCocuk) {
  kok.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(kok.matrixWorld).invert(), kovalar = new Map(), sil = [];
  const gez = (o, ilk) => {
    if (!ilk && o.userData.dyn) return;
    if (o.isMesh && !o.isInstancedMesh && !o.userData.dyn) {
      const m = o.material, vc = m.userData && (m.userData.vc || m.userData.vcMerged);
      if (vc || (m.userData && m.userData.birles)) {
        const q = vc ? { r: vc.r < .45 ? .35 : vc.r < .75 ? .6 : .85, m: vc.m > .3 ? .6 : 0 } : null;
        const key = (q ? 'vc|' + q.r + '|' + q.m : 'u|' + m.uuid) + '|' + o.castShadow;
        if (!kovalar.has(key)) kovalar.set(key, { vc: q, m, cast: o.castShadow, items: [] });
        const mat = sadeceCocuk ? o.matrix.clone() : new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
        kovalar.get(key).items.push({ geo: o.geometry, matrix: mat, color: m.color, colorAttr: m.userData.vcMerged ? o.geometry.attributes.color : null });
        sil.push(o);
      }
    }
    if (sadeceCocuk && !ilk) return;
    o.children.forEach(c => gez(c, false));
  };
  gez(kok, true);
  sil.forEach(o => { o.removeFromParent(); });
  const yeni = [];
  for (const k of kovalar.values()) {
    const geo = birlestir(k.items, !!k.vc, !k.vc && k.items.every(i => i.geo.attributes.uv));
    const mesh = new T.Mesh(geo, k.vc ? MZ.vcMat(k.vc.r, k.vc.m) : k.m);
    mesh.castShadow = k.cast; mesh.receiveShadow = true; mesh.userData.birlesik = 1; kok.add(mesh); yeni.push(mesh);
  }
  sil.forEach(o => { if (o.userData.birlesik) o.geometry.dispose(); });
  return yeni;
}

/* ---------- tuval dokusu ---------- */
function tuval(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function sigdir(c, txt, maxW, px, agirlik, aile) { let s = px; c.font = agirlik + ' ' + s + 'px ' + (aile || FONT); while (s > 10 && c.measureText(txt).width > maxW) { s -= 2; c.font = agirlik + ' ' + s + 'px ' + (aile || FONT); } return s; }

/* oyun görseli: proje adına göre prosedürel küçük afiş */
function oyunCiz(c, x, y, w, h, ad, renk) {
  const a = String(ad || '').toLocaleLowerCase('tr-TR');
  const g = c.createLinearGradient(x, y, x + w, y + h);
  const ana = renk || '#7a1f33';
  g.addColorStop(0, '#2a2027'); g.addColorStop(1, ana); c.fillStyle = g; rr(c, x, y, w, h, Math.min(w, h) * .08); c.fill();
  c.save(); rr(c, x, y, w, h, Math.min(w, h) * .08); c.clip();
  const cx = x + w / 2, cy = y + h * .46, s = Math.min(w, h);
  if (/arrow|ok/.test(a)) {
    const n = 3, cell = s * .2; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const px = cx + (i - 1) * cell * 1.15 - cell / 2, py = cy + (j - 1) * cell * 1.15 - cell / 2;
      c.fillStyle = (i + j) % 2 ? '#3fae6e' : '#e8742a'; rr(c, px, py, cell, cell, cell * .2); c.fill();
      c.fillStyle = '#fff6e8'; c.save(); c.translate(px + cell / 2, py + cell / 2); c.rotate(((i * 3 + j) % 4) * Math.PI / 2); c.beginPath(); c.moveTo(-cell * .28, cell * .1); c.lineTo(0, -cell * .3); c.lineTo(cell * .28, cell * .1); c.closePath(); c.fill(); c.fillRect(-cell * .08, 0, cell * .16, cell * .28); c.restore();
    }
  } else if (/miyo|kedi|mırnav/.test(a)) {
    c.fillStyle = '#f3e8f0'; c.beginPath(); c.arc(cx, cy + s * .04, s * .26, 0, 7); c.fill();
    c.beginPath(); c.moveTo(cx - s * .24, cy - s * .06); c.lineTo(cx - s * .2, cy - s * .34); c.lineTo(cx - s * .05, cy - s * .18); c.fill();
    c.beginPath(); c.moveTo(cx + s * .24, cy - s * .06); c.lineTo(cx + s * .2, cy - s * .34); c.lineTo(cx + s * .05, cy - s * .18); c.fill();
    c.fillStyle = '#3a2a33'; c.beginPath(); c.arc(cx - s * .09, cy + s * .02, s * .035, 0, 7); c.arc(cx + s * .09, cy + s * .02, s * .035, 0, 7); c.fill();
    c.fillStyle = '#e88aa0'; c.beginPath(); c.arc(cx, cy + s * .09, s * .022, 0, 7); c.fill();
  } else if (/apex|yarış|araba/.test(a)) {
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#111' : '#eee'; c.fillRect(x + i * w / 8, y + h * .06, w / 8, h * .08); }
    c.fillStyle = '#d8323a'; rr(c, cx - s * .3, cy, s * .6, s * .16, s * .05); c.fill(); rr(c, cx - s * .16, cy - s * .1, s * .3, s * .13, s * .05); c.fill();
    c.fillStyle = '#1a1617'; c.beginPath(); c.arc(cx - s * .17, cy + s * .17, s * .065, 0, 7); c.arc(cx + s * .17, cy + s * .17, s * .065, 0, 7); c.fill();
  } else if (/zarf/.test(a)) {
    c.fillStyle = '#f6ecdc'; c.fillRect(cx - s * .28, cy - s * .17, s * .56, s * .36); c.strokeStyle = '#a8462e'; c.lineWidth = s * .025; c.beginPath(); c.moveTo(cx - s * .28, cy - s * .17); c.lineTo(cx, cy + s * .06); c.lineTo(cx + s * .28, cy - s * .17); c.stroke();
    c.fillStyle = '#a8462e'; c.beginPath(); c.arc(cx, cy + s * .05, s * .05, 0, 7); c.fill();
  } else if (/bereket|çiftlik/.test(a)) {
    c.fillStyle = '#5f8a3e'; c.fillRect(x, cy + s * .08, w, h); c.fillStyle = '#b5442e'; c.fillRect(cx - s * .18, cy - s * .12, s * .36, s * .26); c.beginPath(); c.moveTo(cx - s * .24, cy - s * .1); c.lineTo(cx, cy - s * .3); c.lineTo(cx + s * .24, cy - s * .1); c.fill(); c.fillStyle = '#f2e6d0'; c.fillRect(cx - s * .05, cy, s * .1, s * .14);
  } else if (/tidy|nook|düzen/.test(a)) {
    const cols = ['#d98aa0', '#9ad0c8', '#e9c79e', '#b88ac8']; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.fillStyle = cols[(i + j * 2) % 4]; rr(c, cx - s * .27 + i * s * .19, cy - s * .27 + j * s * .19, s * .16, s * .16, s * .03); c.fill(); }
  } else if (/lid|koç|vatandaş/.test(a)) {
    c.fillStyle = '#f6ecdc'; rr(c, cx - s * .2, cy - s * .26, s * .4, s * .5, s * .03); c.fill(); c.fillStyle = '#3fae6e'; for (let i = 0; i < 4; i++) c.fillRect(cx - s * .14, cy - s * .18 + i * s * .1, s * .06, s * .06); c.fillStyle = '#8a7a70'; for (let i = 0; i < 4; i++) c.fillRect(cx - s * .04, cy - s * .16 + i * s * .1, s * .18, s * .02);
  } else if (/mozaik/.test(a)) {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = ['#d8a640', '#d8323a', '#3fae6e', '#f2e6d4'][(i * 7 + j * 3) % 4]; c.fillRect(cx - s * .26 + i * s * .13, cy - s * .26 + j * s * .13, s * .12, s * .12); }
  } else {
    c.fillStyle = 'rgba(255,240,225,.9)'; c.font = '700 ' + Math.round(s * .38) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(upTR(ad).slice(0, 2), cx, cy);
  }
  c.restore();
  c.fillStyle = '#fff3e6'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; sigdir(c, ad, w * .9, Math.round(h * .12), '700'); c.fillText(ad, cx, y + h * .93);
}
const hexCss = n => '#' + (n >>> 0).toString(16).padStart(6, '0');
const appRenk = a => (typeof a.renk === 'string' && /^#[0-9a-f]{3,8}$/i.test(a.renk)) ? a.renk : null;

/* =====================================================================
   SAHNE
   ===================================================================== */
function goster(kap, veri, ortak) {
  if (!kap) throw new Error('Merkez3D: kap yok');
  ortak = ortak || {};
  const deneme = document.createElement('canvas');
  const gl = deneme.getContext('webgl2') || deneme.getContext('webgl');
  if (!gl) throw new Error('Merkez3D: WebGL yok');
  geoHazirla();

  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
  let O = ozetle(veri), olcuW = 1, olcuH = 1, dikey = false, olu = false;
  const MZ = new Malz();
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false });
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.info.autoReset = false; renderer.shadowMap.autoUpdate = false;
  const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const cv = renderer.domElement;
  cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;outline:none';
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Demir Games Studio Operasyon Merkezi — üç boyutlu canlı stüdyo sahnesi');
  const kapStil = getComputedStyle(kap);
  if (kapStil.position === 'static') kap.style.position = 'relative';
  if (!kap.style.height && kap.clientHeight < 50) kap.style.height = (innerWidth < 700 ? 520 : 620) + 'px';
  kap.innerHTML = ''; kap.appendChild(cv);
  const katman = document.createElement('div'); katman.style.cssText = 'position:absolute;inset:0;pointer-events:none;font:600 11px ' + FONT2 + ';color:#f4e8d4;letter-spacing:.08em';
  kap.appendChild(katman);

  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scene = new T.Scene(); scene.background = new T.Color(0x120e10); scene.fog = new T.Fog(0x120e10, 40, 70);
  const camAna = new T.PerspectiveCamera(42, 1, .1, 120), camSol = new T.PerspectiveCamera(30, 1, .1, 60), camSag = new T.PerspectiveCamera(30, 1, .1, 60);
  camSol.layers.set(1); camSag.layers.set(2);
  const hitler = new T.Group(); // dokunma kutuları (çizilmez)
  let dunya = null, ISIK = {}, DYN = {};
  const texler = new Set();
  function tex(cnv, rep) { const t = new T.CanvasTexture(cnv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ANISO; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } texler.add(t); return t; }
  function tabelaTex(yazi, alt, opt = {}) {
    const w = opt.w || 1024, h = opt.h || 200, c = tuval(w, h), x = c.getContext('2d');
    x.fillStyle = opt.zemin || '#1b1618'; rr(x, 4, 4, w - 8, h - 8, 18); x.fill();
    x.strokeStyle = opt.kenar || 'rgba(216,120,130,.85)'; x.lineWidth = 6; x.stroke();
    x.fillStyle = opt.renk || '#fff1e2'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const s = sigdir(x, yazi, w - 70, opt.px || Math.round(h * (alt ? .4 : .52)), '700'); x.fillText(yazi, w / 2, alt ? h * .4 : h * .53);
    if (alt) { x.fillStyle = opt.altRenk || '#e7c6b4'; sigdir(x, alt, w - 80, Math.round(h * .2), '600', FONT2); x.fillText(alt, w / 2, h * .76); }
    return tex(c);
  }
  /* --- basit örgü yardımcıları --- */
  const M = (geo, mat, p, x, y, z, sx = 1, sy = 1, sz = 1, golge = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = golge; m.receiveShadow = true; p.add(m); return m; };
  const B = (p, x, y, z, w, h, d, mat, golge = true) => M(G.box, mat, p, x, y, z, w, h, d, golge);
  const S = (p, x, y, z, rx, ry, rz, mat, golge = true) => M(Math.max(rx, ry, rz) < .06 ? G.sphL : G.sph, mat, p, x, y, z, rx, ry, rz, golge);
  const C = (p, x, y, z, r, h, mat, golge = true) => M(G.cyl, mat, p, x, y, z, r, h, r, golge);
  const grup = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const duzlem = (p, w, h, t, x, y, z, ry = 0, opt = {}) => {
    const m = new T.MeshBasicMaterial({ map: t, transparent: !!opt.saydam, toneMapped: opt.ton !== false ? false : true, side: opt.cift ? T.DoubleSide : T.FrontSide, depthWrite: !opt.saydam, color: opt.renk || 0xffffff });
    if (opt.katki) { m.blending = T.AdditiveBlending; m.transparent = true; m.depthWrite = false; }
    MZ.ekle(m); const a = new T.Mesh(new T.PlaneGeometry(w, h), m); a.position.set(x, y, z); a.rotation.y = ry; p.add(a); a.userData.dyn = 1; return a;
  };
  const hit = (x, y, z, w, h, d, ry, git, katmanlar) => { const m = new T.Mesh(G.box, MZ.renk(0xffffff)); m.position.set(x, y, z); m.scale.set(w, h, d); m.rotation.y = ry || 0; m.userData.git = git; (katmanlar || []).forEach(l => m.layers.enable(l)); hitler.add(m); return m; };

  /* =================== FİGÜRLER =================== */
  let figSay = 0;
  function kadin(p, opt = {}) {
    const i = figSay++;
    const sac = SAC[opt.sac || SAC_LIST[i % SAC_LIST.length]], model = opt.model || MODEL_LIST[(i * 3 + 1) % MODEL_LIST.length];
    const kf = opt.kiyafet || KIYAFET[(i * 5 + 2) % KIYAFET.length], ten = opt.ten ?? TEN[(i * 7 + 1) % TEN.length];
    const oturan = !!opt.oturan;
    const g = grup(p, opt.x || 0, opt.y || 0, opt.z || 0); g.rotation.y = opt.ry || 0;
    const govde = grup(g, 0, oturan ? -.37 : 0, 0);
    const mTen = MZ.renk(ten, .62), mUst = MZ.renk(kf.ust, kf.tip === 'elbise' ? .55 : .7), mAlt = MZ.renk(kf.alt ?? kf.ust, .62), mSac = MZ.renk(sac, .5), mAyak = MZ.renk(opt.ayakkabi ?? [0x1a1516, 0x6e1c2c, 0xc9a27a, 0x1a1516][i % 4], .35, .1);
    const mTaki = MZ.renk(i % 3 === 0 ? 0xf2ede4 : P.altin, .3, i % 3 === 0 ? 0 : .8), mGoz = MZ.renk(0x2a1b18, .4), mDudak = MZ.renk(0xa84a52, .45);
    // gövde
    M(G.govdeK, kf.tip === 'kalem' ? mUst : mUst, govde, 0, 0, 0, 1, 1, .66);
    if (!oturan) {
      if (kf.tip === 'elbise') M(G.elbise, mUst, govde, 0, 0, 0, 1, 1, .72);
      else if (kf.tip === 'kalem') { M(G.kalem, mAlt, govde, 0, 0, 0, 1, 1, .72); }
    }
    if (kf.tip === 'kalem') { M(G.ceket, mUst, govde, 0, 0, 0, 1.04, 1, .72); B(govde, 0, 1.25, .087, .052, .15, .012, MZ.renk(kf.bluz, .6), false); }
    if (kf.tip === 'tulum' || kf.kemer) M(G.tor, MZ.renk(0x1a1516, .4, .2), govde, 0, .98, 0, .122, .122, .085).rotation.x = Math.PI / 2;
    if (kf.tip === 'elbise') M(G.tor, MZ.renk(kf.kemer || 0x241d1f, .4, .2), govde, 0, .99, 0, .121, .121, .082).rotation.x = Math.PI / 2;
    // boyun, baş, yüz
    C(govde, 0, 1.44, 0, .033, .1, mTen);
    S(govde, 0, 1.56, .004, .083, .108, .091, mTen);
    S(govde, 0, 1.53, .085, .014, .02, .016, mTen, false); // burun
    for (const s of [-1, 1]) { S(govde, s * .03, 1.572, .08, .012, .007, .006, mGoz, false); S(govde, s * .084, 1.512, .002, .008, .008, .008, mTaki, false); }
    B(govde, 0, 1.506, .081, .026, .007, .01, mDudak, false);
    // saç
    const kep = M(G.kep, mSac, govde, 0, 1.566, -.006, .093, .117, .1); kep.rotation.x = -.3;
    if (model === 'uzun' || model === 'dalgali') {
      M(G.cap, mSac, govde, 0, 1.44, -.066, .082, .085, .04);
      for (const s of [-1, 1]) { const l = M(G.cap, mSac, govde, s * .072, 1.47, -.012, .024, .06, .034); l.rotation.z = s * .08; }
      if (model === 'dalgali') for (let k = 0; k < 5; k++) S(govde, -.07 + k * .035, 1.3 + (k % 2) * .02, -.07, .03, .035, .03, mSac);
    } else if (model === 'topuz') { S(govde, 0, 1.645, -.08, .052, .05, .05, mSac); for (const s of [-1, 1]) S(govde, s * .074, 1.54, -.02, .022, .06, .03, mSac); }
    else if (model === 'atkuyrugu') { S(govde, 0, 1.6, -.095, .025, .025, .025, mSac); const at = M(G.cap, mSac, govde, 0, 1.47, -.12, .03, .085, .03); at.rotation.x = .22; at.userData.at = 1; }
    else if (model === 'kisa') { M(G.kisa, mSac, govde, 0, 1.545, -.004, .1, .128, .106); }
    // kolye
    const kol = M(G.tor, mTaki, govde, 0, 1.4, .012, .056, .056, .045, false); kol.rotation.x = Math.PI / 2 - .25;
    // kollar
    const kollar = [];
    for (const s of [-1, 1]) {
      const omuz = grup(govde, s * .158, 1.325, 0), dirsek = grup(omuz, 0, -.27, 0);
      M(G.limb, mUst, omuz, 0, -.135, 0, .043, .27, .042);
      M(G.limb, kf.kisaKol ? mTen : mUst, dirsek, 0, -.12, 0, .035, .24, .034);
      S(dirsek, 0, -.27, .005, .028, .048, .022, mTen);
      if (s > 0 && i % 2) C(dirsek, 0, -.215, 0, .03, .018, mTaki, false); // bilezik/saat
      omuz.rotation.z = s * .07; kollar.push({ omuz, dirsek });
    }
    // bacaklar (topuklu)
    const bacaklar = [], bacakRenk = kf.tip === 'tulum' ? mUst : mTen;
    for (const s of [-1, 1]) {
      const kalca = grup(govde, s * .072, .86, 0), diz = grup(kalca, 0, -.4, 0);
      const ustRenk = kf.tip === 'tulum' ? mUst : oturan ? (kf.tip === 'elbise' ? mUst : mAlt) : mTen;
      M(G.limb, ustRenk, kalca, 0, -.2, 0, kf.tip === 'tulum' ? .072 : oturan ? .074 : .064, .4, kf.tip === 'tulum' ? .072 : oturan ? .074 : .062);
      M(G.limb, bacakRenk, diz, 0, -.19, 0, kf.tip === 'tulum' ? .066 : .046, .38, kf.tip === 'tulum' ? .066 : .044);
      const ayak = B(diz, 0, -.4, .045, .062, .045, .17, mAyak); ayak.rotation.x = .28;
      C(diz, 0, -.425, -.025, .008, .07, mAyak);
      bacaklar.push({ kalca, diz });
    }
    if (oturan) {
      bacaklar.forEach(b => { b.kalca.rotation.x = -1.5; b.diz.rotation.x = 1.45; });
      kollar.forEach(k => { k.omuz.rotation.x = -.62; k.dirsek.rotation.x = -.95; });
    }
    if (opt.duruş === 'kollarBagli') kollar.forEach((k, j) => { k.omuz.rotation.x = -.35; k.dirsek.rotation.x = -1.5; k.dirsek.rotation.y = (j ? -1 : 1) * .5; });
    if (opt.duruş === 'tablet') { kollar[1].omuz.rotation.x = -.5; kollar[1].dirsek.rotation.x = -1.1; kollar[0].omuz.rotation.x = -.4; kollar[0].dirsek.rotation.x = -1.2; }
    if (opt.yelek) { const y = M(G.govdeK, MZ.renk(P.turuncu, .7), govde, 0, .02, 0, 1.08, .96, .74); y.userData.yelek = 1; B(govde, 0, 1.12, .1, .2, .025, .012, MZ.renk(0xf2f0e6, .3, .3), false); }
    if (opt.kutu) B(govde, 0, 1.05, .2, .3, .22, .24, MZ.renk(0xb07a45, .8));
    const rec = { g, govde, kollar, bacaklar, faz: Math.random() * 6 };
    [govde, ...kollar.flatMap(k => [k.omuz, k.dirsek]), ...bacaklar.flatMap(b => [b.kalca, b.diz])].forEach(j => kokBirlestir(j, MZ, true));
    if (opt.dyn) { g.userData.dyn = 1; g.traverse(o => { if (o.isMesh && o.parent !== govde) o.castShadow = false; }); }
    return rec;
  }
  function ceo(p, x, y, z, ry) {
    const g = grup(p, x, y, z); g.rotation.y = ry || 0; const s = grup(g); s.scale.setScalar(1.045);
    const mTakim = MZ.renk(0x262426, .55), mTen = MZ.renk(TEN[2], .62), mSac = MZ.renk(0x2a201b, .55), mGomlek = MZ.renk(0xf4efe6, .5), mKravat = MZ.renk(0x9a2a3c, .4), mAyak = MZ.renk(0x111, .3, .2);
    M(G.govdeE, mTakim, s, 0, 0, 0, 1, 1, .68);
    B(s, 0, 1.3, .104, .085, .16, .012, mGomlek, false); B(s, 0, 1.26, .113, .034, .2, .012, mKravat, false); for (const k of [-1, 1]) { const y = B(s, k * .05, 1.28, .11, .03, .2, .012, mTakim, false); y.rotation.z = k * .35; }
    B(s, 0, .9, 0, .3, .1, .19, mTakim);
    C(s, 0, 1.46, 0, .038, .1, mTen); S(s, 0, 1.585, .004, .088, .112, .095, mTen); S(s, 0, 1.56, .088, .015, .022, .017, mTen, false);
    for (const k of [-1, 1]) { S(s, k * .032, 1.598, .082, .011, .007, .006, MZ.renk(0x2a1b18), false); S(s, k * .087, 1.58, 0, .012, .022, .014, mTen, false); }
    const kep = M(G.kep, mSac, s, 0, 1.594, -.008, .097, .12, .104); kep.rotation.x = -.22;
    for (const k of [-1, 1]) {
      const omuz = grup(s, k * .185, 1.33, 0); M(G.limb, mTakim, omuz, 0, -.15, 0, .05, .3, .05); M(G.limb, mTakim, omuz, 0, -.42, 0, .042, .26, .042); S(omuz, 0, -.58, 0, .032, .05, .028, mTen); omuz.rotation.z = k * .06;
      const kalca = grup(s, k * .085, .88, 0); M(G.limb, mTakim, kalca, 0, -.22, 0, .072, .44, .07); M(G.limb, mTakim, kalca, 0, -.64, 0, .058, .4, .058); B(kalca, 0, -.86, .04, .085, .055, .24, mAyak);
    }
    s.children.filter(o => o.isGroup).forEach(j => kokBirlestir(j, MZ, true)); kokBirlestir(s, MZ, true);
    return g;
  }
  function pozYuru(f, t, gen = 1) {
    const s = Math.sin(t);
    f.bacaklar[0].kalca.rotation.x = s * .32 * gen; f.bacaklar[1].kalca.rotation.x = -s * .32 * gen;
    f.bacaklar[0].diz.rotation.x = Math.max(0, -Math.sin(t - .6)) * .5 * gen; f.bacaklar[1].diz.rotation.x = Math.max(0, Math.sin(t - .6)) * .5 * gen;
    f.kollar[0].omuz.rotation.x = -s * .28 * gen; f.kollar[1].omuz.rotation.x = s * .28 * gen;
    f.kollar[0].dirsek.rotation.x = -.18; f.kollar[1].dirsek.rotation.x = -.18;
    f.govde.position.y = Math.abs(Math.cos(t)) * .018;
  }

  /* =================== DÜNYA =================== */
  function dunyaKur() {
    figSay = 0;
    dunya = grup(scene); DYN = { yuruyen: [], konfeti: [], lamba: [], bayrak: [], kurye: null, asansor: null, tekn: [], kayit: [], ticker: null, ekranMat: null, hazineIsik: null };
    const salon = grup(dunya), kSol = grup(dunya), kSag = grup(dunya), kopru = grup(dunya);
    const mGrafit = MZ.renk(P.grafit, .82), mGrafit2 = MZ.renk(P.grafit2, .7), mBordo = MZ.renk(P.bordo, .9), mBordoK = MZ.renk(P.bordoKoyu, .9), mMetal = MZ.renk(P.metal, .45, .6), mMetalK = MZ.renk(0x3b3739, .4, .55);
    const mAhsap = MZ.renk(P.ahsap, .55), mAhsapA = MZ.renk(P.ahsapAcik, .55), mSiyah = MZ.renk(P.siyah, .5), mKrem = MZ.renk(P.krem, .7);
    const mCam = MZ.ekle(new T.MeshStandardMaterial({ color: 0xd9c8c2, transparent: true, opacity: .14, roughness: .08, metalness: .2, depthWrite: false, side: T.DoubleSide }));
    mCam.userData.birles = 1;
    const mLamba = MZ.ekle(new T.MeshStandardMaterial({ color: 0xfff2dd, emissive: 0xffd7a8, emissiveIntensity: 2.2, roughness: .4 })); mLamba.userData.birles = 1; ISIK.lambaMat = mLamba;
    const monT = (() => { const c = tuval(256, 160), x = c.getContext('2d'); x.fillStyle = '#1c1a22'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#6e1c2c'; x.fillRect(0, 0, 256, 18); x.fillStyle = '#2a2730'; x.fillRect(0, 18, 52, 142);
      const r = ['#e8742a', '#3fae6e', '#c8648a', '#d8a640']; for (let i = 0; i < 6; i++) { x.fillStyle = r[i % 4]; x.fillRect(64 + i * 30, 120 - (20 + (i * 37) % 70), 20, 20 + (i * 37) % 70); }
      x.strokeStyle = '#9ad0c8'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 8; i++) x.lineTo(64 + i * 26, 60 - Math.sin(i) * 18 - i * 3); x.stroke(); x.fillStyle = '#5a5560'; for (let i = 0; i < 6; i++) x.fillRect(8, 28 + i * 20, 36, 8); x.fillRect(64, 132, 170, 8); return tex(c); })();
    const mEkran = MZ.ekle(new T.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: monT, emissiveIntensity: .95, roughness: .3 })); mEkran.userData.birles = 1;

    /* ---- zemin, duvarlar, tavan ---- */
    const zeminTex = (() => { const c = tuval(512, 512), x = c.getContext('2d'); x.fillStyle = '#231e20'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 1600; i++) { x.fillStyle = Math.random() > .5 ? 'rgba(255,230,220,.025)' : 'rgba(0,0,0,.05)'; x.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 30, 1 + Math.random() * 2); } x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(512, i * 128); x.stroke(); } return tex(c, [8, 10]); })();
    const mZemin = MZ.ekle(new T.MeshStandardMaterial({ map: zeminTex, roughness: .32, metalness: .15 }));
    const zemin = M(G.box, mZemin, salon, 0, -.1, 2, 21, .2, 28, false); zemin.userData.dyn = 1;
    // ekran ışığının zemindeki parıltısı
    const parilti = (() => { const c = tuval(512, 256), x = c.getContext('2d'); const g = x.createRadialGradient(256, 40, 10, 256, 40, 250); g.addColorStop(0, 'rgba(255,200,205,.55)'); g.addColorStop(.4, 'rgba(220,120,140,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 256); return tex(c); })();
    const par = duzlem(salon, 14, 7, parilti, 0, .012, -1.4, 0, { katki: true }); par.rotation.x = -Math.PI / 2; DYN.parilti = par;
    // arka duvar (ekranın arkası) ve yan üst duvarlar, tavan
    B(salon, 0, 2.5, -6.3, 15.4, 5, .3, mGrafit);
    B(salon, 0, 9.4, 0, 22, .3, 30, mGrafit2, false);
    for (const s of [-1, 1]) { B(salon, s * 10.6, 4.7, 0, .3, 9.4, 30, mGrafit, false); }
    // tavan spotları + ışık huzmeleri
    const huzT = (() => { const c = tuval(4, 128), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#555'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 4, 128); return tex(c); })();
    const huzmeMat = MZ.ekle(new T.MeshBasicMaterial({ map: huzT, color: 0xffd9b0, transparent: true, opacity: .045, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); ISIK.huzme = huzmeMat;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = -5.4 + i * 3.6, z = -2 + j * 3.2; C(salon, x, 9.2, z, .16, .14, mLamba, false); C(salon, x, 9.28, z, .2, .1, mMetalK, false);
      if ((i + j) % 2 === 0 && j < 3) { const h = M(G.cone, huzmeMat, salon, x, 5.9, z, .9, 6.6, .9, false); h.userData.dyn = 1; }
    }
    // kolonlar (mat metal)
    for (const s of [-1, 1]) for (const z of [-6.2, 6.2]) { C(salon, s * 7.65, 4.6, z, .22, 9.2, mMetal); }

    /* ---- dev kavisli ekran ---- */
    const EW = 11, EH = 3.6, ER = 9, EY = 2.78;
    const ekranGeo = new T.PlaneGeometry(EW, EH, 40, 1);
    { const p = ekranGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, x * x / (2 * ER)); } ekranGeo.computeVertexNormals(); }
    const ekranCnv = tuval(2048, 672);
    const ekranT = tex(ekranCnv); ekranT.generateMipmaps = true;
    const ekranMat = MZ.ekle(new T.MeshBasicMaterial({ map: ekranT, toneMapped: false }));
    const ekran = new T.Mesh(ekranGeo, ekranMat); ekran.position.set(0, EY, -5.6); salon.add(ekran); ekran.userData.dyn = 1;
    DYN.ekranCnv = ekranCnv; DYN.ekranT = ekranT;
    // çerçeve: üst/alt kavisli şerit
    const cerGeo = new T.PlaneGeometry(EW + .3, .22, 40, 1); { const p = cerGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, x * x / (2 * ER) - .02); } cerGeo.computeVertexNormals(); }
    for (const y of [EY + EH / 2 + .1, EY - EH / 2 - .1]) { const m = new T.Mesh(cerGeo, mSiyah); m.position.set(0, y, -5.6); salon.add(m); }
    // akan yazı şeridi
    const tkCnv = tuval(2048, 64), tkT = tex(tkCnv); tkT.wrapS = T.RepeatWrapping;
    const tkGeo = new T.PlaneGeometry(EW, .26, 40, 1); { const p = tkGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, x * x / (2 * ER) + .01); } }
    const tk = new T.Mesh(tkGeo, MZ.ekle(new T.MeshBasicMaterial({ map: tkT, toneMapped: false }))); tk.position.set(0, EY - EH / 2 - .1, -5.6); salon.add(tk); tk.userData.dyn = 1;
    DYN.tkCnv = tkCnv; DYN.ticker = tkT;
    // ekran ışığı
    const ekIsik = new T.PointLight(0xffc6c8, 26, 22, 1.6); ekIsik.position.set(0, 3.2, -2.5); salon.add(ekIsik); ISIK.ekran = ekIsik;
    // ekranın iki yanında ışıklı oyun afişleri
    const afisApps = O.apps.length ? O.apps : [{ ad: 'Demir Games' }];
    for (const s of [-1, 1]) {
      const a = afisApps[s < 0 ? 0 : Math.min(1, afisApps.length - 1)] || afisApps[0];
      const c = tuval(320, 900), x = c.getContext('2d'); x.fillStyle = '#100c0e'; x.fillRect(0, 0, 320, 900); oyunCiz(x, 14, 14, 292, 872, a.ad, appRenk(a));
      B(salon, s * 6.55, 3.1, -4.75, .9, 3.0, .12, mSiyah);
      const af = duzlem(salon, .82, 2.86, tex(c), s * 6.55, 3.1, -4.68, 0); af.rotation.y = -s * .25; af.position.x += 0; af.parent.children.at(-2).rotation.y = -s * .25;
      if (a.id != null && ortak.uygulamayaGit) hit(s * 6.55, 3.1, -4.7, .9, 3, .3, -s * .25, () => ortak.uygulamayaGit(a.id));
    }
    // DEMİR GAMES STUDIO bandı (köprünün önü)
    const bandC = tuval(2048, 128), bx = bandC.getContext('2d'); { const g = bx.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#8a2536'); g.addColorStop(1, '#5a1524'); bx.fillStyle = g; bx.fillRect(0, 0, 2048, 128); bx.fillStyle = '#f7e4d6'; bx.font = '700 70px ' + FONT; bx.textAlign = 'center'; bx.textBaseline = 'middle'; const t = 'D E M İ R   G A M E S   S T U D I O'; bx.fillText(t, 1024, 68); bx.fillStyle = 'rgba(255,220,200,.35)'; bx.fillRect(0, 6, 2048, 3); bx.fillRect(0, 119, 2048, 3); }
    duzlem(kopru, 15.2, .5, tex(bandC), 0, 5.16, -5.98, 0, { ton: true });

    /* ---- amfi ekip masaları ---- */
    const bolumler = [['Araştırma', 'Tasarım', 'Yazılım', 'Test'], ['Finans', 'Sistem Güvenliği', 'Müşteri Hizmetleri', 'Teknik Destek'], ['Bilgi Teknolojileri', 'İnsan Kaynakları', 'Hukuk']];
    const cx0 = 0, cz0 = -5.6, yaricap = [6.4, 8.5, 10.6], aci = [.62, .52, .38];
    bolumler.forEach((sira, r) => {
      const R = yaricap[r], yk = r * .32, A = aci[r];
      if (yk > 0) { // kademe platformu
        const sh = new T.Shape(); const a0 = Math.PI / 2 - A - .09, a1 = Math.PI / 2 + A + .09, r0 = R - 1.05, r1 = R + 1.0;
        sh.absarc(0, 0, r1, a0, a1, false); sh.absarc(0, 0, r0, a1, a0, true);
        const eg = new T.ExtrudeGeometry(sh, { depth: yk, bevelEnabled: false, curveSegments: 24 }); eg.rotateX(Math.PI / 2); eg.translate(0, yk, 0); eg.scale(1, 1, 1);
        const pl = new T.Mesh(eg, mBordo); pl.position.set(cx0, 0, cz0); pl.receiveShadow = true; salon.add(pl);
      }
      const n = sira.length;
      sira.forEach((ad, k) => {
        const t = n === 1 ? 0 : -A + (2 * A) * (k / (n - 1)) * 1, th = Math.PI / 2 + t; // açı: ekrana bakan yay
        const ax = cx0 + Math.cos(th) * R * -1 * -1, az = cz0 + Math.sin(th) * R; // (cos ile x)
        const x = cx0 - Math.sin(t) * R, z = cz0 + Math.cos(t) * R; void ax; void az;
        const bg = grup(salon, x, yk, z); bg.rotation.y = -t; // yerel -z ekrana bakar
        const dw = Math.min(2.3, 2 * A * R / n - .35);
        B(bg, 0, .74, -.15, dw, .06, .7, mAhsap); B(bg, 0, .38, -.46, dw, .72, .06, mGrafit2);
        for (const s of [-1, 1]) B(bg, s * (dw / 2 - .05), .37, -.15, .05, .72, .62, mMetalK);
        const kisi = dw > 1.9 ? 3 : 2;
        for (let q = 0; q < kisi; q++) {
          const ox = (q - (kisi - 1) / 2) * (dw / kisi);
          // monitör (ekranı kameraya/oturana dönük)
          B(bg, ox, 1.03, -.32, .5, .3, .03, mSiyah); const mon = B(bg, ox, 1.03, -.3, .46, .26, .012, mEkran, false); mon.position.z = -.302 + .02;
          B(bg, ox, .86, -.34, .04, .14, .04, mMetalK);
          // sandalye
          C(bg, ox, .26, .42, .04, .4, mMetalK); B(bg, ox, .47, .42, .44, .07, .42, mSiyah); B(bg, ox, .78, .64, .42, .5, .06, mSiyah);
          kadin(bg, { oturan: true, x: ox, y: 0, z: .4, ry: Math.PI });
        }
        // ışıklı bölüm tabelası (kameraya dönük, sandalyelerin arkasında)
        const tb = tabelaTex(upTR(ad), null, { w: 1024, h: 180, zemin: '#191416', kenar: 'rgba(255,220,200,.45)' });
        const sw = Math.min(dw, 2.0) * .78;
        for (const s of [-1, 1]) C(bg, s * sw * .42, 1.22, -.52, .013, .5, mMetalK, false);
        B(bg, 0, 1.4, -.52, sw + .05, .27, .04, mSiyah, false);
        duzlem(bg, sw, .22, tb, 0, 1.4, -.495, 0);
      });
    });

    /* ---- köprü (CEO katı) ---- */
    const KY = 5.4;
    B(kopru, 0, KY - .2, -7.8, 15.3, .4, 3.6, mGrafit2);
    B(kopru, 0, KY + 3.05, -7.8, 15.3, .2, 3.6, mGrafit2, false);
    const kZem = B(kopru, 0, KY + .005, -7.8, 15.2, .02, 3.55, mAhsapA); kZem.receiveShadow = true;
    // ön cam korkuluk
    B(kopru, 0, KY + .5, -6.08, 15.2, 1.0, .03, mCam, false); B(kopru, 0, KY + 1.02, -6.08, 15.2, .05, .07, mMetal);
    // arka cam cephe + manzara
    const gokCnv = tuval(2048, 640), gokT = tex(gokCnv); DYN.gokCnv = gokCnv; DYN.gokT = gokT;
    duzlem(kopru, 60, 18.75, gokT, 0, KY + 4.5, -24, 0);
    for (let i = 0; i <= 10; i++) B(kopru, -7.6 + i * 1.52, KY + 1.5, -9.6, .07, 3.0, .07, mMetalK);
    B(kopru, 0, KY + .1, -9.6, 15.2, .2, .1, mMetalK);
    const odalar = [
      { ad: 'BALKON', x0: -7.6, x1: -5.2 }, { ad: 'HAZİNE', x0: -5.2, x1: -2.4, git: ortak.gelireGit }, { ad: 'CEO · TUNCAY DEMİR', x0: -2.4, x1: 2.4 },
      { ad: 'GENEL MÜDÜR', x0: 2.4, x1: 5.2 }, { ad: 'TOPLANTI', x0: 5.2, x1: 7.6 }
    ];
    odalar.forEach((o, k) => {
      const w = o.x1 - o.x0, cx = (o.x0 + o.x1) / 2;
      if (k > 0) { B(kopru, o.x0, KY + 1.5, -8.5, .06, 3, 2.2, mCam, false); B(kopru, o.x0, KY + 1.5, -7.4, .09, 3, .09, mAhsap); }
      if (o.ad !== 'BALKON') { B(kopru, cx, KY + 1.4, -7.42, w - .1, 2.8, .03, mCam, false); B(kopru, cx, KY + 2.85, -7.42, w, .08, .08, mAhsap); }
      const tb = tabelaTex(o.ad, null, { w: 1024, h: 150, zemin: '#1a1517', kenar: o.ad === 'HAZİNE' ? 'rgba(216,166,64,.9)' : 'rgba(255,220,200,.5)', renk: o.ad === 'HAZİNE' ? '#f3d58e' : '#fff1e2' });
      duzlem(kopru, Math.min(w - .2, 2.6), .38, tb, cx, KY + 2.6, -7.38, 0);
      if (o.git) hit(cx, KY + 1.4, -8.5, w, 2.8, 2.2, 0, o.git);
    });
    // CEO odası: ahşap masa, koltuk, CEO camın önünde ayakta (Boğaz'a bakarken bize dönük)
    B(kopru, 0, KY + .74, -8.6, 2.2, .07, .9, mAhsap); B(kopru, 0, KY + .37, -8.6, 2.1, .7, .8, mAhsap);
    B(kopru, -1.5, KY + .3, -8.9, .7, .6, .7, mBordo); B(kopru, -1.5, KY + .7, -9.18, .7, .5, .14, mBordo);
    ceo(kopru, .6, KY, -8.15, 0);
    S(kopru, -.7, KY + .9, -8.6, .07, .05, .07, mKrem);
    // GM odası
    B(kopru, 3.8, KY + .74, -8.7, 1.6, .07, .8, mAhsap); B(kopru, 3.8, KY + .37, -8.7, 1.5, .7, .7, mAhsap);
    kadin(kopru, { x: 4.3, y: KY, z: -8.2, ry: -.3, sac: 'esmer', model: 'topuz', kiyafet: { tip: 'kalem', ust: 0x1e1b1c, alt: 0x1e1b1c, bluz: 0xf3ebe0 }, duruş: 'kollarBagli' });
    // sekreterya: CEO odasının önünde iki masa (soldaki sarışın)
    for (const s of [-1, 1]) {
      const sg = grup(kopru, s * 1.25, KY, -6.75); sg.rotation.y = 0;
      B(sg, 0, .74, -.1, 1.25, .06, .55, mAhsapA); B(sg, 0, .37, .12, 1.25, .72, .05, mKrem);
      B(sg, 0, 1.0, -.25, .42, .26, .03, mSiyah); B(sg, 0, 1.0, -.235, .38, .22, .01, mEkran, false);
      B(sg, 0, .47, -.55, .42, .07, .4, mSiyah); B(sg, 0, .76, -.75, .4, .45, .06, mSiyah);
      kadin(sg, { oturan: true, x: 0, z: -.53, ry: 0, sac: s < 0 ? 'sarisin' : 'siyah', model: s < 0 ? 'dalgali' : 'atkuyrugu', kiyafet: s < 0 ? KIYAFET[7] : KIYAFET[4] });
    }
    const sekT = tabelaTex('SEKRETERYA', null, { w: 512, h: 96 }); duzlem(kopru, 1.1, .2, sekT, -1.25, KY + .5, -6.43, 0); duzlem(kopru, 1.1, .2, sekT, 1.25, KY + .5, -6.43, 0);
    // Hazine: kasa kapısı + altın külçeleri + tutar
    const mAltin = MZ.renk(P.altin, .28, .9);
    C(kopru, -3.8, KY + 1.2, -9.35, .75, .14, MZ.renk(0x7c7471, .3, .8)).rotation.x = Math.PI / 2;
    M(G.tor, mAltin, kopru, -3.8, KY + 1.2, -9.25, .38, .38, .38).rotation.x = 0;
    for (let k = 0; k < 9; k++) B(kopru, -4.6 + (k % 3) * .26 + (k > 5 ? .13 : 0), KY + .07 + Math.floor(k / 3) * .09, -8.3 + (k % 2) * .1, .22, .08, .11, mAltin);
    const hzCnv = tuval(512, 128), hzT = tex(hzCnv); DYN.hzCnv = hzCnv; DYN.hzT = hzT;
    duzlem(kopru, 1.6, .4, hzT, -3.8, KY + 2.05, -7.38, 0);
    const hzIsik = new T.PointLight(0xffc670, 0, 5, 2); hzIsik.position.set(-3.8, KY + 1.5, -8.2); kopru.add(hzIsik); DYN.hazineIsik = hzIsik;
    // toplantı odası: masa + iki kişi
    B(kopru, 6.4, KY + .74, -8.5, 1.5, .06, .9, mAhsap); C(kopru, 6.4, KY + .37, -8.5, .12, .72, mMetalK);
    kadin(kopru, { x: 6.0, y: KY, z: -8.0, ry: .6, duruş: 'tablet' }); kadin(kopru, { x: 6.9, y: KY, z: -8.9, ry: -2.4 });
    // balkon: bitki + korkuluk
    bitki(kopru, -6.9, KY, -9.0, 1.2); bitki(kopru, -5.7, KY, -8.9, .9); B(kopru, -6.4, KY + .5, -9.55, 2.4, 1, .03, mCam, false);
    // asansör (köprüye çıkış, kurye için)
    const asX = -7.05, asZ = -5.1;
    for (const a of [0, 1, 2, 3]) C(salon, asX + (a % 2 ? .45 : -.45), 4.1, asZ + (a > 1 ? .45 : -.45), .03, 8.2, mMetal);
    const kabin = grup(salon, asX, 0, asZ); kabin.userData.dyn = 1; B(kabin, 0, .03, 0, .95, .06, .95, mMetalK); B(kabin, 0, 2.3, 0, .95, .06, .95, mMetalK); B(kabin, 0, 1.15, -.46, .9, 2.25, .02, mCam, false);
    DYN.asansor = kabin;

    /* ---- proje kanatları ---- */
    const servis = [];
    if (O.site) servis.push({ tur: 'zamanname', ad: 'Zamanname', git: ortak.siteyeGit });
    if (O.yt) servis.push({ tur: 'findik', ad: 'Fındık Film Stüdyosu', git: ortak.kanalaGit });
    const odaListe = O.apps.map(a => ({ tur: 'app', ad: a.ad, a, git: ortak.uygulamayaGit ? () => ortak.uygulamayaGit(a.id) : null })).concat(servis);
    const sabit = [{ tur: 'cay', ad: 'Çay Ocağı' }, { tur: 'dinlenme', ad: 'Dinlenme Alanı' }, { tur: 'sunucu', ad: 'Sunucu Odası' }];
    const gereken = 1 /*teras*/ + odaListe.length + sabit.length + 2;
    const kolon = Math.max(3, Math.min(7, Math.ceil(gereken / 4)));
    const yuvaSay = kolon * 4;
    // yuvalar: arkadan öne, sol/sağ, üst/alt
    const yuvalar = [];
    for (let c = 0; c < kolon; c++) for (const s of [-1, 1]) for (const kat of [1, 0]) yuvalar.push({ c, s, kat });
    const terasY = yuvalar.find(y => y.c === 0 && y.s === 1 && y.kat === 1);
    const kalan = yuvalar.filter(y => y !== terasY);
    const atama = new Map(); atama.set(terasY, { tur: 'teras', ad: 'Teras' });
    const sirali = odaListe.concat(sabit); while (sirali.length < kalan.length) sirali.push({ tur: 'yakinda', ad: 'YAKINDA' });
    // sabitler en öne kalsın: oda listesi arkadan dolar, servisler ve YAKINDA önde
    kalan.forEach((y, k) => atama.set(y, sirali[k]));
    const OD = 3.0, z0 = -5.0, KAT = 3.05;
    DYN.kolon = kolon; DYN.kanatZ = [z0 - OD / 2, z0 + (kolon - .5) * OD];
    for (const [y, oda] of atama) odaKur(y.s < 0 ? kSol : kSag, y.s, z0 + y.c * OD, y.kat * KAT, oda, OD);
    // kanat koridor döşemesi (üst kat yürüyüş yolu) + korkuluk + kat ayırıcı
    for (const s of [-1, 1]) {
      const kk = s < 0 ? kSol : kSag, zm = z0 + (kolon - 1) * OD / 2, L = kolon * OD;
      B(salon, s * 7.25, KAT - .08, zm, .9, .16, L, mGrafit2); B(salon, s * 6.82, KAT + .5, zm, .03, 1.0, L, mCam, false); B(salon, s * 6.82, KAT + 1.02, zm, .05, .05, L, mMetal);
      B(kk, s * 9.0, 2 * KAT + .05, zm, 3.2, .12, L, mGrafit2);
      B(kk, s * 7.6, 2 * KAT + .35, zm, .08, .5, L, mBordoK);
      for (let c = 0; c <= kolon; c++) C(kk, s * 7.62, KAT, z0 - OD / 2 + c * OD, .07, 2 * KAT, mMetalK);
    }
    // bayraklar (teras) — 10 Kasım'da yarıya
    bayraklarKur(kSag, 9.0, KAT, z0);

    /* ---- yürüyenler (4–8) ---- */
    const yollar = [
      [[-5.4, -2.2], [5.4, -2.2]], [[5.6, -1.0], [-5.6, -1.0]],
      [[-6.6, .5], [-6.6, 8.5]], [[6.6, 8.0], [6.6, .2]],
      [[-2.0, 8.6], [2.0, 8.6]]
    ];
    yollar.forEach((yl, k) => { const f = kadin(salon, { x: yl[0][0], z: yl[0][1], dyn: true }); f.yol = yl; f.hiz = .55 + k * .07; f.t = k * .37; DYN.yuruyen.push(f); });
    { const f = kadin(kopru, { x: -1.6, y: KY, z: -7.0, dyn: true }); f.yol = [[-4.8, -7.0], [4.8, -7.0]]; f.hiz = .5; f.t = .2; f.yy = KY; DYN.yuruyen.push(f); }
    { const f = kadin(kSol, { x: -7.25, y: KAT, z: 0, dyn: true }); f.yol = [[-7.25, z0], [-7.25, z0 + (kolon - 1) * OD]]; f.hiz = .45; f.t = .6; f.yy = KAT; DYN.yuruyen.push(f); }
    if (O.apps.length > 4) { const f = kadin(kSag, { x: 7.25, y: KAT, z: 0, dyn: true }); f.yol = [[7.25, z0 + (kolon - 1) * OD], [7.25, z0 + OD]]; f.hiz = .4; f.t = .1; f.yy = KAT; DYN.yuruyen.push(f); }

    /* ---- satış kuryesi ---- */
    if (O.satis.length) {
      const f = kadin(salon, { x: 0, z: 0, dyn: true, kutu: true, sac: 'bakir', model: 'atkuyrugu', kiyafet: { tip: 'tulum', ust: 0x6e1c2c, kemer: 1 } });
      f.g.visible = false; DYN.kurye = { f, sira: 0, t: 0 };
    }

    /* ---- ışıklar ---- */
    const hemi = new T.HemisphereLight(0xffe6d6, 0x2a1c20, .9); scene.add(hemi);
    const gun = new T.DirectionalLight(0xffe0c0, 1.6); gun.position.set(-6, 16, 6); gun.target.position.set(0, 0, 0);
    gun.castShadow = true; const sm = olcuW < 700 ? 1024 : 2048; gun.shadow.mapSize.set(sm, sm);
    Object.assign(gun.shadow.camera, { left: -13, right: 13, top: 14, bottom: -14, near: 1, far: 40 }); gun.shadow.bias = -.0006; gun.shadow.normalBias = .03;
    scene.add(gun, gun.target);
    const kIsik = new T.PointLight(0xffd2a0, 14, 14, 1.6); kIsik.position.set(0, KY + 2.6, -7.8); scene.add(kIsik);
    const kanatIsik = [-1, 1].map(s => { const l = new T.PointLight(0xffe0c4, 10, 13, 1.4); l.position.set(s * 5.2, 3.6, z0 + (kolon - 1) * OD / 2); scene.add(l); return l; });
    ISIK.hemi = hemi; ISIK.gun = gun; ISIK.kopru = kIsik; ISIK.kanat = kanatIsik;
    [hemi, gun, kIsik, ekIsik, hzIsik, ...kanatIsik].forEach(l => { l.layers.enable(1); l.layers.enable(2); });
    dunya.userData.isiklar = [hemi, gun, gun.target, kIsik, ...kanatIsik];

    /* ---- birleştir + katmanlar ---- */
    [salon, kopru, kSol, kSag].forEach(z => kokBirlestir(z, MZ, false));
    [kopru, kSol, kSag].forEach(z => z.traverse(o => { if (o.isMesh) o.castShadow = false; }));
    kSol.traverse(o => o.layers.enable(1)); kSag.traverse(o => o.layers.enable(2));
    hitler.updateMatrixWorld(true);
  }

  function bitki(p, x, y, z, s = 1) {
    const g = grup(p, x, y, z); g.scale.setScalar(s);
    C(g, 0, .2, 0, .18, .4, MZ.renk(0x3b3335, .6)); const yap = [0x3f6b3e, 0x2f5a35, 0x557a42];
    for (let i = 0; i < 9; i++) { const a = i * 2.4, l = S(g, Math.cos(a) * .15, .55 + i * .06, Math.sin(a) * .15, .1, .22, .05, MZ.renk(yap[i % 3], .7)); l.rotation.set(Math.sin(a) * .6, a, Math.cos(a) * .5); }
    return g;
  }

  /* --- tek kanat odası --- */
  function odaKur(kanat, s, zc, y0, oda, OD) {
    const g = grup(kanat, s * 9.0, y0, zc); g.rotation.y = -s * Math.PI / 2; // yerel +z salona bakar
    const W = OD - .06, D = 2.8, H = 2.9, a = oda.a, c = a ? a._c : null;
    const vurgu = a && appRenk(a) ? new T.Color(appRenk(a)).getHex() : ({ zamanname: 0x8a5a3c, findik: 0x2f7a4a, cay: 0xa8462e, dinlenme: 0x6e1c2c, sunucu: 0x3b3739, teras: 0x5a2a4a, yakinda: 0x2c2729 })[oda.tur] || P.bordo;
    const loş = oda.tur === 'yakinda';
    const mDuvar = MZ.renk(loş ? 0x221d1f : 0x3a3335, .85), mZem = MZ.renk(loş ? 0x2a2426 : 0x5c3f30, .6), mVurgu = MZ.renk(vurgu, .8);
    B(g, 0, .02, 0, W, .04, D, mZem);
    if (oda.tur !== 'teras') { B(g, 0, H / 2, -D / 2, W, H, .08, mDuvar); }
    for (const k of [-1, 1]) B(g, k * W / 2, H / 2, 0, .06, H, D, MZ.renk(0x2e2829, .8));
    B(g, 0, H - .02, 0, W, .04, D, MZ.renk(0x1f1a1c, .9));
    if (!loş && oda.tur !== 'teras') { const pan = B(g, 0, H - .06, -.2, W * .6, .03, .5, ISIK.lambaMat, false); void pan; }
    // ön cam + kayıtlar
    if (oda.tur !== 'teras') { B(g, 0, 1.3, D / 2, W, 2.5, .03, dunyaCam(), false); for (const k of [-1, 0, 1]) B(g, k * W / 2 * (k ? .985 : 0), 1.3, D / 2, .05, 2.5, .05, MZ.renk(0x2a2527, .4, .5)); }
    B(g, 0, 2.7, D / 2 + .01, W, .38, .06, MZ.renk(0x161213, .6));
    // tabela + durum lambası
    const adY = upTR(oda.ad);
    const altY = a ? (a.tabela && a.tabela.y ? a.tabela.y : (typeof a.kurulu === 'number' ? fN(a.kurulu) + ' kurulum' : 'veri bekleniyor')) : oda.tur === 'yakinda' ? 'YENİ PROJE ALANI' : oda.tur === 'findik' ? (O.yt && O.yt.var && typeof O.yt.abone === 'number' ? fN(O.yt.abone) + ' abone' : 'YouTube kanalı') : oda.tur === 'zamanname' ? (O.site && typeof O.site.tik7 === 'number' ? 'son 7 gün ' + fN(O.site.tik7) + ' tık' : 'tarih sitesi') : '';
    const tb = tabelaTex(adY, altY || null, { w: 1024, h: 200, zemin: '#161213', kenar: hexCss(vurgu), renk: loş ? '#a89a92' : '#fff1e2' });
    duzlem(g, W - .5, .34, tb, -.15, 2.7, D / 2 + .075, 0);
    if (a) {
      const dr = c.durum, lr = dr === 'kirmizi' ? P.kirmizi : dr === 'sari' ? 0xe0a030 : dr === 'yesil' ? P.yesil : 0x6b6365;
      const lm = MZ.ekle(new T.MeshStandardMaterial({ color: lr, emissive: lr, emissiveIntensity: dr === 'gri' ? .2 : 1.6, roughness: .3 }));
      const l = S(g, W / 2 - .2, 2.7, D / 2 + .1, .07, .07, .07, lm, false); l.userData.dyn = 1;
      if (c.kirmizi) DYN.lamba.push(lm);
    }
    const ekranMat = (renk) => { const m = MZ.renk(0x111, .3); return MZ.ekle(Object.assign(new T.MeshStandardMaterial({ color: 0x141012, emissive: renk, emissiveIntensity: .9, roughness: .3 }), {})) || m; };
    const masa = (x, z, ry = 0, monRenk) => { const m = grup(g, x, 0, z); m.rotation.y = ry; B(m, 0, .74, 0, 1.2, .05, .6, MZ.renk(P.ahsap, .55)); for (const k of [-1, 1]) B(m, k * .55, .37, 0, .04, .72, .5, MZ.renk(0x2b2628, .4, .5)); B(m, 0, 1.0, -.2, .5, .3, .03, MZ.renk(P.siyah, .5)); const em = ekranMat(monRenk || 0xd8e6d0); em.userData.birles = 1; B(m, 0, 1.0, -.183, .46, .26, .006, em, false); B(m, 0, .45, .45, .42, .07, .4, MZ.renk(P.siyah, .5)); B(m, 0, .74, .64, .4, .5, .05, MZ.renk(P.siyah, .5)); return m; };
    if (oda.tur === 'app') {
      // arka duvarda oyun afişi
      const cnv = tuval(512, 340), x = cnv.getContext('2d'); x.fillStyle = '#100c0e'; x.fillRect(0, 0, 512, 340); oyunCiz(x, 8, 8, 496, 324, a.ad, appRenk(a));
      duzlem(g, 1.7, 1.13, tex(cnv), -.35, 1.65, -D / 2 + .05, 0);
      const m1 = masa(.55, -.25, Math.PI, c.kirmizi ? 0xff4a40 : vurgu);
      kadin(m1, { oturan: true, x: 0, z: .42, ry: Math.PI });
      bitki(g, W / 2 - .3, 0, -D / 2 + .35, .8);
      // kalabalık: kurulum arttıkça daha çok kişi
      const ek = Math.max(0, Math.min(5, c.isci));
      const yer = [[-.75, .55, .4], [-.25, .85, -2.6], [.15, .4, 2.2], [-1.05, -.2, 1.2], [.9, .75, -1.8]];
      for (let k = 0; k < ek; k++) { const p = yer[k]; kadin(g, { x: p[0], z: p[1], ry: p[2], duruş: k % 2 ? 'tablet' : (k === 2 ? 'kollarBagli' : null) }); }
      if (c.kirmizi) { // teknisyen + HATA ekranı
        const tf = kadin(g, { x: .55, z: .55, ry: Math.PI * .85, yelek: true, duruş: 'tablet', dyn: true, kiyafet: { tip: 'tulum', ust: 0x2b2627 }, sac: 'siyah', model: 'atkuyrugu' }); DYN.tekn.push(tf);
        const hc = tuval(256, 128), hx = hc.getContext('2d'); hx.fillStyle = '#3a0c10'; hx.fillRect(0, 0, 256, 128); hx.fillStyle = '#ff5a50'; hx.font = '700 54px ' + FONT; hx.textAlign = 'center'; hx.textBaseline = 'middle'; hx.fillText('! HATA', 128, 66);
        duzlem(g, .8, .4, tex(hc), .9, 1.9, -D / 2 + .06, 0);
      }
      if (c.konfeti) { // YENİ SÜRÜM pankartı + konfeti
        const pc = tuval(1024, 200), px = pc.getContext('2d'); px.fillStyle = '#1f7a4a'; rr(px, 0, 0, 1024, 200, 24); px.fill(); px.fillStyle = '#f6fff4'; px.textAlign = 'center'; px.textBaseline = 'middle'; px.font = '800 96px ' + FONT; px.fillText('★ YENİ SÜRÜM', 512, 104);
        duzlem(g, 1.9, .37, tex(pc), 0, 2.22, D / 2 + .05, 0);
        konfetiKur(g, W, D);
      }
    } else if (oda.tur === 'findik') {
      B(g, 0, 1.4, -D / 2 + .06, W - .2, 2.6, .04, MZ.renk(0x2fae4a, .9));
      B(g, 0, .03, -.6, W - .2, .02, 1.2, MZ.renk(0x2fae4a, .9));
      for (const k of [-1, 1]) { const sb = grup(g, k * 1.0, 0, .3); C(sb, 0, .8, 0, .02, 1.6, MZ.renk(0x222, .4, .6)); const kutu = B(sb, 0, 1.75, 0, .5, .5, .12, MZ.ekle(Object.assign(new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e6, emissiveIntensity: 1.6 }), { userData: { birles: 1 } })), false); kutu.rotation.y = -k * .5; }
      const kam = grup(g, 0, 0, .8); for (let k = 0; k < 3; k++) { const ay = C(kam, Math.cos(k * 2.1) * .12, .55, Math.sin(k * 2.1) * .12, .012, 1.1, MZ.renk(0x222, .4, .6)); ay.rotation.z = Math.cos(k * 2.1) * .2; }
      B(kam, 0, 1.15, 0, .2, .16, .3, MZ.renk(0x1a1617, .4, .3)); C(kam, 0, 1.15, -.2, .06, .14, MZ.renk(0x111, .3, .4)).rotation.x = Math.PI / 2;
      const kl = MZ.ekle(new T.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff2a2a, emissiveIntensity: 2 })); const kr = S(g, W / 2 - .45, 2.35, -D / 2 + .1, .06, .06, .06, kl, false); kr.userData.dyn = 1;
      const kc = tuval(256, 80), kx = kc.getContext('2d'); kx.fillStyle = '#2a0808'; kx.fillRect(0, 0, 256, 80); kx.fillStyle = '#ff5050'; kx.font = '700 46px ' + FONT; kx.textAlign = 'center'; kx.textBaseline = 'middle'; kx.fillText('KAYIT', 128, 42);
      duzlem(g, .5, .16, tex(kc), W / 2 - .9, 2.35, -D / 2 + .1, 0);
      const canli = O.yt && typeof O.yt.yeniGun === 'number' && O.yt.yeniGun >= -1 && O.yt.yeniGun <= 2; DYN.kayit.push({ m: kl, canli });
      kadin(g, { x: -.2, z: -.3, ry: .3, sac: 'kizil', model: 'dalgali', kiyafet: KIYAFET[12] }); kadin(g, { x: .35, z: .95, ry: Math.PI, duruş: 'tablet' });
    } else if (oda.tur === 'zamanname') {
      for (let k = 0; k < 3; k++) { B(g, -1.0 + k * .55, 1.1, -D / 2 + .22, .5, 2.1, .35, MZ.renk(0x4a3022, .7)); for (let r = 0; r < 5; r++) for (let b = 0; b < 5; b++) B(g, -1.18 + k * .55 + b * .085, .4 + r * .38, -D / 2 + .28, .06, .28, .22, MZ.renk([0x6e1c2c, 0xb08458, 0x2c5a3f, 0xe9dccb, 0x5a2a4a][(r + b + k) % 5], .8)); }
      const m1 = masa(.7, .3, Math.PI, 0xf0e0c0); kadin(m1, { oturan: true, z: .42, ry: Math.PI, sac: 'platin', model: 'kisa' });
    } else if (oda.tur === 'cay') {
      B(g, 0, .45, -D / 2 + .35, W - .3, .9, .6, MZ.renk(P.ahsap, .55)); B(g, 0, .92, -D / 2 + .35, W - .25, .04, .65, MZ.renk(0xe8e0d6, .3));
      C(g, -.5, 1.12, -D / 2 + .35, .13, .36, MZ.renk(0xc9c3bd, .25, .9)); C(g, -.5, 1.38, -D / 2 + .35, .08, .16, MZ.renk(0xc9c3bd, .25, .9));
      for (let k = 0; k < 6; k++) C(g, .1 + k * .13, .99, -D / 2 + .3, .025, .08, MZ.renk(0xa8462e, .2));
      kadin(g, { x: .2, z: .2, ry: Math.PI * .9, sac: 'bal', model: 'topuz' }); kadin(g, { x: -.6, z: .6, ry: Math.PI * 1.2 });
    } else if (oda.tur === 'dinlenme') {
      const mK = MZ.renk(P.bordo, .9); B(g, 0, .25, -.8, 2.0, .4, .8, mK); B(g, 0, .6, -1.15, 2.0, .5, .2, mK); for (const k of [-1, 1]) B(g, k * .95, .45, -.8, .16, .4, .8, mK);
      bitki(g, W / 2 - .3, 0, .6, 1.0); kadin(g, { oturan: true, x: -.4, z: -.7, ry: 0, sac: 'kizil' }); kadin(g, { x: .6, z: .3, ry: -2.6 });
    } else if (oda.tur === 'sunucu') {
      const ledC = tuval(64, 256), lx = ledC.getContext('2d'); lx.fillStyle = '#121012'; lx.fillRect(0, 0, 64, 256); for (let i = 0; i < 40; i++) { lx.fillStyle = Math.random() > .2 ? '#3fe08a' : '#ffb040'; lx.fillRect(6 + (i % 4) * 14, 8 + Math.floor(i / 4) * 24, 6, 4); }
      const ledT = tex(ledC);
      for (let k = 0; k < 4; k++) { B(g, -1.05 + k * .7, 1.05, -.6, .55, 2.1, .7, MZ.renk(0x1b1819, .5, .4)); duzlem(g, .45, 1.9, ledT, -1.05 + k * .7, 1.05, -.245, 0); }
      kadin(g, { x: .2, z: .7, ry: Math.PI, duruş: 'tablet', kiyafet: KIYAFET[6] });
    } else if (oda.tur === 'teras') {
      const tc = tuval(512, 256); DYN.terasCnv = tc; const tt = tex(tc); DYN.terasT = tt; duzlem(g, W, H, tt, 0, H / 2, -D / 2 + .02, 0);
      bitki(g, -1.1, 0, -.9, 1.1); bitki(g, 1.1, 0, .6, .9);
      B(g, 0, .5, D / 2, W, 1.0, .03, dunyaCam(), false);
      kadin(g, { x: -.9, z: .5, ry: .5, sac: 'platin', model: 'uzun', kiyafet: KIYAFET[5] });
    } else if (oda.tur === 'yakinda') {
      B(g, -.4, .35, -.6, .8, .7, .6, MZ.renk(0x4a4244, .9)); B(g, .5, .25, -.2, .6, .5, .6, MZ.renk(0x3e3739, .9));
    }
    if (oda.git) hit(s * 9.0, y0 + 1.4, zc, 2.8, 2.9, OD - .1, 0, oda.git, [s < 0 ? 1 : 2]);
  }
  let _cam = null; function dunyaCam() { if (!_cam) { _cam = MZ.ekle(new T.MeshStandardMaterial({ color: 0xe6d6d0, transparent: true, opacity: .1, roughness: .05, metalness: .3, depthWrite: false, side: T.DoubleSide })); _cam.userData.birles = 1; } return _cam; }

  function konfetiKur(g, W, D) {
    const N = 90, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), cs = [[.95, .3, .35], [.25, .75, .45], [.98, .8, .35], [.95, .93, .88], [.8, .45, .85]];
    const tohum = [];
    for (let i = 0; i < N; i++) { const c = cs[i % 5]; col.set(c, i * 3); tohum.push([(Math.random() - .5) * (W - .3), Math.random() * 2.6, (Math.random() - .5) * (D - .3), .3 + Math.random() * .5]); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const pm = MZ.ekle(new T.PointsMaterial({ size: .045, vertexColors: true, toneMapped: false }));
    const pts = new T.Points(geo, pm); pts.userData.dyn = 1; pts.frustumCulled = false; g.add(pts); DYN.konfeti.push({ geo, tohum });
  }
  function bayrakTex(i) {
    const c = tuval(384, 256), x = c.getContext('2d');
    if (i === 0) { x.fillStyle = '#e30a17'; x.fillRect(0, 0, 384, 256); x.fillStyle = '#fff'; x.beginPath(); x.arc(144, 128, 64, 0, 7); x.fill(); x.fillStyle = '#e30a17'; x.beginPath(); x.arc(160, 128, 51.2, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = Math.PI + k * Math.PI / 5, r = k % 2 ? 12.8 : 32; const px = 222 + Math.cos(a) * r, py = 128 + Math.sin(a) * r; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); x.fill(); }
    else if (i === 1) { x.fillStyle = '#f2b51a'; x.fillRect(0, 0, 192, 256); x.fillStyle = '#c8102e'; x.fillRect(192, 0, 192, 256); }
    else { x.fillStyle = '#6e1c2c'; x.fillRect(0, 0, 384, 256); x.fillStyle = '#f6e3d2'; x.textAlign = 'center'; x.font = '700 84px ' + FONT; x.fillText('DGS', 192, 128); x.font = '600 25px ' + FONT2; x.fillText('DEMİR GAMES STUDIO', 192, 176); }
    return tex(c);
  }
  function bayraklarKur(p, x, y, zc) {
    const ist = istanbul(), yari = O.yariZorla != null ? !!O.yariZorla : (ist.gun === 10 && ist.ay === 11); DYN.yariya = yari;
    const g = grup(p, x, y, zc); g.rotation.y = -Math.PI / 2;
    const mDir = MZ.renk(0xc9c2bc, .3, .8);
    for (let i = 0; i < 3; i++) {
      const px = -.95 + i * .95, h = 2.55;
      C(g, px, h / 2, -.2, .02, h, mDir); S(g, px, h + .02, -.2, .04, .04, .04, MZ.renk(P.altin, .3, .8));
      const fw = .72, fh = .48, geo = new T.PlaneGeometry(fw, fh, 14, 8); geo.translate(fw / 2, 0, 0);
      const arr = geo.attributes.position.array.slice();
      const m = MZ.ekle(new T.MeshStandardMaterial({ map: bayrakTex(i), side: T.DoubleSide, roughness: .85 }));
      const f = new T.Mesh(geo, m); f.position.set(px + .02, yari ? h * .55 : h - fh / 2 - .05, -.2); f.userData.dyn = 1; g.add(f);
      DYN.bayrak.push({ geo, arr, i, fw });
    }
  }

  /* =================== TUVAL ÇİZİMLERİ =================== */
  function gokCiz(v) {
    const c = DYN.gokCnv, x = c.getContext('2d'), W = c.width, H = c.height;
    const renk = { gunduz: ['#f6dcc4', '#f3c9a8', '#e9b996'], aksam: ['#4a2a4e', '#b5506a', '#f29a5c'], gece: ['#1a0f1c', '#2a1630', '#3d2236'] }[v];
    const g = x.createLinearGradient(0, 0, 0, H * .62); g.addColorStop(0, renk[0]); g.addColorStop(.6, renk[1]); g.addColorStop(1, renk[2]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (v === 'aksam') { const sg = x.createRadialGradient(W * .62, H * .56, 10, W * .62, H * .56, 220); sg.addColorStop(0, 'rgba(255,220,170,.95)'); sg.addColorStop(.25, 'rgba(255,170,110,.5)'); sg.addColorStop(1, 'rgba(255,120,90,0)'); x.fillStyle = sg; x.fillRect(0, 0, W, H); }
    if (v === 'gece') for (let i = 0; i < 160; i++) { x.fillStyle = 'rgba(255,240,230,' + (.3 + Math.random() * .6) + ')'; x.fillRect(Math.random() * W, Math.random() * H * .5, 2, 2); }
    // karşı kıyı tepeleri
    x.fillStyle = v === 'gece' ? '#1c1420' : v === 'aksam' ? '#4d2b3e' : '#a99486';
    x.beginPath(); x.moveTo(0, H * .62); for (let i = 0; i <= 20; i++) x.lineTo(i * W / 20, H * (.55 - Math.sin(i * .9) * .025 - Math.sin(i * 2.3) * .012)); x.lineTo(W, H * .64); x.lineTo(0, H * .64); x.fill();
    // kıyı ışıkları / pencereler
    for (let i = 0; i < 260; i++) { const px = Math.random() * W, py = H * (.56 + Math.random() * .07); x.fillStyle = v === 'gunduz' ? 'rgba(240,230,215,.5)' : 'rgba(255,' + (190 + Math.random() * 50 | 0) + ',130,' + (v === 'gece' ? .9 : .6) + ')'; x.fillRect(px, py, 3, 2); }
    // su
    const sg = x.createLinearGradient(0, H * .63, 0, H); sg.addColorStop(0, v === 'gunduz' ? '#c9a898' : v === 'aksam' ? '#7a3a52' : '#22141f'); sg.addColorStop(1, v === 'gunduz' ? '#a58376' : v === 'aksam' ? '#3e2034' : '#120a10'); x.fillStyle = sg; x.fillRect(0, H * .63, W, H);
    for (let i = 0; i < 300; i++) { x.fillStyle = v === 'gece' ? 'rgba(255,200,140,.25)' : 'rgba(255,225,200,.18)'; x.fillRect(Math.random() * W, H * (.64 + Math.random() * .36), 10 + Math.random() * 40, 1.5); }
    // Boğaz köprüsü silüeti
    const ky = H * .5, kx0 = W * .18, kx1 = W * .82; x.strokeStyle = v === 'gunduz' ? '#6e5a52' : '#241a22'; x.fillStyle = x.strokeStyle;
    x.fillRect(kx0 - 6, ky - 120, 12, 175); x.fillRect(kx1 - 6, ky - 120, 12, 175); x.fillRect(0, ky + 22, W, 9);
    x.lineWidth = 3; x.beginPath(); x.moveTo(0, ky - 20); x.quadraticCurveTo(kx0 / 2, ky - 40, kx0, ky - 118); x.quadraticCurveTo(W / 2, ky + 40, kx1, ky - 118); x.quadraticCurveTo((kx1 + W) / 2, ky - 40, W, ky - 20); x.stroke();
    x.lineWidth = 1; for (let i = 1; i < 30; i++) { const px = kx0 + (kx1 - kx0) * i / 30, t = i / 30, cy = (1 - t) * (1 - t) * (ky - 118) + 2 * (1 - t) * t * (ky + 40) + t * t * (ky - 118); x.beginPath(); x.moveTo(px, cy); x.lineTo(px, ky + 22); x.stroke(); }
    if (v !== 'gunduz') { x.fillStyle = 'rgba(255,120,200,.8)'; for (let i = 0; i < 40; i++) x.fillRect(kx0 + (kx1 - kx0) * i / 40, ky + 20, 4, 3); }
    // vapur
    x.fillStyle = v === 'gunduz' ? '#efe6dc' : '#d9cfc6'; x.fillRect(W * .34, H * .74, 120, 18); x.fillRect(W * .34 + 20, H * .74 - 14, 70, 14); x.fillStyle = '#2a2224'; x.fillRect(W * .34 + 45, H * .74 - 30, 10, 16);
    DYN.gokT.needsUpdate = true;
    if (DYN.terasCnv) { const t = DYN.terasCnv.getContext('2d'); t.drawImage(c, W * .1, 0, W * .5, H, 0, 0, DYN.terasCnv.width, DYN.terasCnv.height); DYN.terasT.needsUpdate = true; }
  }

  function ekranCiz() {
    const c = DYN.ekranCnv, x = c.getContext('2d'), W = c.width, H = c.height, dar = dikey;
    const ist = istanbul(), saat = String(ist.saat).padStart(2, '0') + ':' + String(ist.dk).padStart(2, '0');
    x.fillStyle = '#140f12'; x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(110,28,44,.35)'); g.addColorStop(1, 'rgba(20,15,18,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    // üst bar
    x.fillStyle = '#6e1c2c'; x.fillRect(0, 0, W, dar ? 74 : 62); x.fillStyle = '#fbeadc'; x.textBaseline = 'middle'; x.textAlign = 'left';
    x.font = '700 ' + (dar ? 40 : 34) + 'px ' + FONT; x.fillText(dar ? 'CANLI STÜDYO EKRANI' : 'DEMİR GAMES STUDIO  ·  CANLI STÜDYO EKRANI', 34, dar ? 38 : 32);
    x.textAlign = 'right'; x.font = '700 ' + (dar ? 44 : 36) + 'px ' + FONT; x.fillText(saat, W - 34, dar ? 38 : 32);
    x.fillStyle = '#ff5a5a'; x.beginPath(); x.arc(W - (dar ? 170 : 150), dar ? 38 : 32, 10, 0, 7); x.fill();
    const kart = (X, Y, w, h, r = 22, renk = 'rgba(255,240,230,.06)') => { x.fillStyle = renk; rr(x, X, Y, w, h, r); x.fill(); };
    const top = dar ? 96 : 82, alt = H - 18;
    // sol: kurulum + gelir
    const sw = dar ? 760 : 560;
    kart(24, top, sw, (alt - top) / 2 - 10); kart(24, top + (alt - top) / 2 + 4, sw, (alt - top) / 2 - 14);
    const h2 = (alt - top) / 2;
    x.textAlign = 'left'; x.fillStyle = '#e9c9b9'; x.font = '600 ' + (dar ? 40 : 30) + 'px ' + FONT2; x.fillText('TOPLAM KURULUM', 54, top + (dar ? 46 : 40));
    x.fillStyle = '#ffffff'; x.font = '700 ' + (dar ? 148 : 112) + 'px ' + FONT; x.fillText(fN(O.kurulum), 50, top + h2 * .58);
    x.fillStyle = '#7fe0a2'; x.font = '600 ' + (dar ? 40 : 30) + 'px ' + FONT2; x.fillText('▲ ' + fN(O.kurulum7) + ' son 7 gün', 54, top + h2 * .87);
    const gy = top + h2 + 4;
    x.fillStyle = '#e9c9b9'; x.font = '600 ' + (dar ? 40 : 30) + 'px ' + FONT2; x.fillText('GELİR · HAZİNE', 54, gy + (dar ? 46 : 40));
    x.fillStyle = '#f6d48f'; x.font = '700 ' + (dar ? 140 : 106) + 'px ' + FONT; sigdir(x, fPara(O.gelir), sw - 60, dar ? 140 : 106, '700'); x.fillText(fPara(O.gelir), 50, gy + h2 * .58);
    x.fillStyle = '#e9c9b9'; x.font = '600 ' + (dar ? 36 : 28) + 'px ' + FONT2; x.fillText(O.satis.length ? '₺ satış: ' + O.satis.map(a => a.ad).join(', ') : 'Son 7 günde satış yok', 54, gy + h2 * .86, sw - 60);
    // orta: şeritler + oyunlar
    const mx = 24 + sw + 24, mw = dar ? W - mx - 24 : 800;
    let yy = top;
    const serit = (renk, yazi, sag) => { const hh = dar ? 104 : 74; x.fillStyle = renk; rr(x, mx, yy, mw, hh, 16); x.fill(); x.fillStyle = '#ffffff'; x.textAlign = 'left'; sigdir(x, yazi, mw - (sag ? 360 : 40), dar ? 54 : 40, '700'); x.fillText(yazi, mx + 24, yy + hh / 2 + 2); if (sag) { x.textAlign = 'right'; x.font = '600 ' + (dar ? 34 : 26) + 'px ' + FONT2; x.fillText(sag, mx + mw - 22, yy + hh / 2 + 2); } yy += hh + 14; };
    if (O.konfeti.length) serit('#1f7a4a', '★ YENİ SÜRÜM: ' + O.konfeti.map(a => a.ad).join(', '), O.konfeti[0].yeniSurumGun === 0 ? 'bugün yayında' : O.konfeti[0].yeniSurumGun + ' gün önce');
    else if (O.yeni) serit('#2c4a3a', 'En yeni sürüm: ' + O.yeni.ad, O.yeni.yeniSurumGun + ' gün önce');
    if (O.cokme.length) serit('#a51f2a', '! ÇÖKME: ' + O.cokme.map(a => a.ad).join(', '), dar ? null : 'Teknik Destek yolda');
    else serit('#2b3a30', '✓ Çökme sınırını aşan uygulama yok', null);
    if (!dar) {
      // oyunlardan canlı görüntü
      const oy = O.apps.slice(0, 3), gh = alt - yy - 44, gw = (mw - 28) / 3;
      x.fillStyle = '#e9c9b9'; x.font = '600 24px ' + FONT2; x.textAlign = 'left'; x.fillText('OYUNLARDAN CANLI GÖRÜNTÜ', mx + 4, alt - 14);
      oy.forEach((a, k) => oyunCiz(x, mx + k * (gw + 14), yy, gw, gh, a.ad, appRenk(a)));
    } else {
      const oy = O.apps.slice(0, 3), gh = alt - yy, gw = (mw - 28) / 3;
      oy.forEach((a, k) => oyunCiz(x, mx + k * (gw + 14), yy, gw, gh, a.ad, appRenk(a)));
    }
    // sağ: proje kartları
    if (!dar) {
      const rx = mx + mw + 24, rw = W - rx - 24, liste = O.apps.slice(0, 10), n = Math.max(1, liste.length);
      const enCok = Math.max(1, ...liste.map(a => a.kurulu || 0));
      const kol = n > 5 ? 2 : 1, satir = Math.ceil(n / kol), ch = (alt - top - (satir - 1) * 10) / satir, cw = (rw - (kol - 1) * 12) / kol;
      liste.forEach((a, k) => {
        const X = rx + (k % kol) * (cw + 12), Y = top + Math.floor(k / kol) * (ch + 10); kart(X, Y, cw, ch, 14);
        const d = a._c.durum; x.fillStyle = d === 'kirmizi' ? '#ff4a4a' : d === 'sari' ? '#f0b040' : d === 'yesil' ? '#4fd08a' : '#857a7c'; x.beginPath(); x.arc(X + 22, Y + ch * .36, 9, 0, 7); x.fill();
        x.fillStyle = '#fff3ea'; x.textAlign = 'left'; sigdir(x, a.ad, cw - 140, Math.min(30, ch * .34), '700'); x.fillText(a.ad, X + 40, Y + ch * .36);
        x.textAlign = 'right'; x.fillStyle = '#e9c9b9'; x.font = '600 ' + Math.min(26, ch * .3) + 'px ' + FONT2; x.fillText(typeof a.kurulu === 'number' ? fKisa(a.kurulu) : '—', X + cw - 16, Y + ch * .36);
        const bw = cw - 56; x.fillStyle = 'rgba(255,255,255,.1)'; rr(x, X + 40, Y + ch * .66, bw, 8, 4); x.fill();
        x.fillStyle = appRenk(a) || '#c8546a'; rr(x, X + 40, Y + ch * .66, Math.max(6, bw * (a.kurulu || 0) / enCok), 8, 4); x.fill();
      });
      if (O.apps.length > 10) { x.fillStyle = '#e9c9b9'; x.textAlign = 'right'; x.font = '600 22px ' + FONT2; x.fillText('+' + (O.apps.length - 10) + ' proje', W - 30, alt - 6); }
    }
    DYN.ekranT.needsUpdate = true;
    // akan yazı
    const t = DYN.tkCnv.getContext('2d'); t.fillStyle = '#1b1416'; t.fillRect(0, 0, 2048, 64); t.fillStyle = '#f4dccd'; t.font = '600 32px ' + FONT2; t.textBaseline = 'middle'; t.textAlign = 'left';
    const parca = O.apps.map(a => a.ad + (typeof a.kurulu === 'number' ? ' · ' + fN(a.kurulu) + ' kurulum' : '') + (a.tabela && a.tabela.y ? ' · ' + a.tabela.y : '')).concat(O.yt && typeof O.yt.izlenme7 === 'number' ? ['Fındık\'ın Masal Ormanı · ' + fKisa(O.yt.izlenme7) + ' izlenme / 7 gün'] : []).concat(O.site && typeof O.site.tik7 === 'number' ? ['Zamanname · ' + fN(O.site.tik7) + ' tık / 7 gün'] : []);
    t.fillText(parca.join('   ◆   ') + '   ◆   ', 10, 34); DYN.tkCnv.dirty = 0; DYN.ticker.needsUpdate = true;
    // hazine tabelası
    const hz = DYN.hzCnv.getContext('2d'); hz.fillStyle = '#1a1416'; rr(hz, 2, 2, 508, 124, 16); hz.fill(); hz.strokeStyle = '#d8a640'; hz.lineWidth = 4; hz.stroke(); hz.fillStyle = '#f6d48f'; hz.textAlign = 'center'; hz.textBaseline = 'middle'; sigdir(hz, fPara(O.gelir), 470, 70, '700'); hz.fillText(fPara(O.gelir), 256, 66); DYN.hzT.needsUpdate = true;
  }

  /* =================== VAKİT =================== */
  let vakit = null;
  function vakitUygula() {
    const v = O.vakit || ortak.vakit || vakitDe(istanbul().saat); if (v === vakit && DYN.gokOk) return; vakit = v; DYN.gokOk = 1;
    gokCiz(v);
    const m = {
      gunduz: { hemi: 1.55, hc: 0xfff0e4, gun: 2.2, gc: 0xfff0dc, lamba: .7, ek: 16, kopru: 6, kanat: 8, ex: 1.12, huzme: .05 },
      aksam: { hemi: .95, hc: 0xffd9cf, gun: 1.25, gc: 0xffb68a, lamba: 2.2, ek: 26, kopru: 16, kanat: 12, ex: 1.12, huzme: .12 },
      gece: { hemi: .5, hc: 0xd8c4d8, gun: .35, gc: 0xc8b8d8, lamba: 1.6, ek: 30, kopru: 9, kanat: 9, ex: 1.18, huzme: .16 }
    }[v];
    ISIK.hemi.intensity = m.hemi; ISIK.hemi.color.set(m.hc); ISIK.gun.intensity = m.gun; ISIK.gun.color.set(m.gc);
    ISIK.lambaMat.emissiveIntensity = m.lamba; ISIK.ekran.intensity = m.ek; ISIK.kopru.intensity = m.kopru; ISIK.kanat.forEach(l => l.intensity = m.kanat); renderer.toneMappingExposure = m.ex; ISIK.huzme.opacity = m.huzme;
  }

  /* =================== YERLEŞİM / KAMERA =================== */
  const anaPoz = new T.Vector3(), anaBak = new T.Vector3();
  let VP = null; // görünüm alanları (CSS px, üstten): {ana, sol, sag} → [x, y, w, h]
  function kanatKam(cam, s, r) {
    const L = DYN.kanatZ || [-6.5, 6.5], zm = (L[0] + L[1]) / 2, len = L[1] - L[0], asp = r[2] / r[3], d = 9.2;
    cam.aspect = asp; const tanW = (len / 2 + .25) / d, tanV = 3.42 / d;
    cam.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.max(tanV, tanW / asp)));
    cam.position.set(s * (7.6 - d), 3.2, zm); cam.lookAt(s * 9, 3.2, zm); cam.updateProjectionMatrix();
  }
  function olcule() {
    const w = Math.max(1, kap.clientWidth), h = Math.max(1, kap.clientHeight); olcuW = w; olcuH = h;
    const yeniDikey = w / h < .8; const degisti = yeniDikey !== dikey; dikey = yeniDikey;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    if (dikey) { const ah = Math.round(h * .54), kh = Math.round((h - ah) / 2); VP = { ana: [0, 0, w, ah], sol: [0, ah, w, kh], sag: [0, ah + kh, w, h - ah - kh] }; }
    else { const ah = Math.round(h * (h < 560 ? .6 : .7)), kw = Math.round(w / 2); VP = { ana: [0, 0, w, ah], sol: [0, ah, kw, h - ah], sag: [kw, ah, w - kw, h - ah] }; }
    const A = VP.ana, asp = A[2] / A[3]; camAna.aspect = asp;
    if (dikey) { anaPoz.set(0, 5.4, 16.6); anaBak.set(0, 3.25, -5.5); }
    else if (asp > 2.6) { anaPoz.set(0, 7.0, 17.4); anaBak.set(0, 4.0, -5.5); }
    else { anaPoz.set(0, 8.7, 22.5); anaBak.set(0, 3.25, -4.6); }
    const dist = anaPoz.distanceTo(anaBak);
    const hw = dikey ? 6.4 : asp > 2.6 ? 6 : 9.6, vh = dikey ? 4.6 : asp > 2.6 ? 4.3 : 5.5;
    camAna.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.max(vh / dist, hw / dist / asp)));
    camAna.position.copy(anaPoz); camAna.lookAt(anaBak); camAna.updateProjectionMatrix();
    kanatKam(camSol, -1, VP.sol); kanatKam(camSag, 1, VP.sag);
    etiketler();
    if (degisti && DYN.ekranCnv) ekranCiz();
    iste();
  }
  function etiketler() {
    katman.innerHTML = '';
    const e = (r, yazi) => { const d = document.createElement('div'); d.textContent = yazi; d.style.cssText = 'position:absolute;left:' + (r[0] + 6) + 'px;top:' + (r[1] + r[3] - 24) + 'px;background:rgba(20,14,16,.82);border:1px solid rgba(216,120,130,.6);border-radius:999px;padding:2px 8px;font-size:10px'; katman.appendChild(d); };
    const cizgi = (r, dik) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + (dik ? 'top:' + r[1] + 'px;bottom:0;left:' + r[0] + 'px;width:2px' : 'left:' + r[0] + 'px;width:' + r[2] + 'px;top:' + r[1] + 'px;height:2px') + ';background:linear-gradient(90deg,#6e1c2c,#c8546a,#6e1c2c)'; katman.appendChild(d); };
    cizgi(VP.sol); cizgi(VP.sag, !dikey); if (dikey) cizgi(VP.sag);
    e(VP.sol, 'SOL KANAT'); e(VP.sag, 'SAĞ KANAT');
  }

  /* =================== DÖNGÜ =================== */
  let sonSaat = 0, gorunur = true, sekmeAcik = !document.hidden, raf = 0, sonT = 0, sonCiz = 0, sim = 0, saatDk = -1, istek = true;
  const pencere = [];
  function iste() { istek = true; if (!raf && !olu) raf = requestAnimationFrame(dongu); }
  function calisiyor() { return gorunur && sekmeAcik && !azHareket.matches; }
  function dongu(t) {
    raf = 0; if (olu) return;
    const hedef = olcuW < 700 ? 33 : 16;
    if (calisiyor() && t - sonCiz < hedef - 2) { raf = requestAnimationFrame(dongu); return; }
    const dt = Math.min(.1, sonT ? (t - sonT) / 1000 : .016); sonT = t;
    if (calisiyor()) { sim += dt; guncelleAnim(dt); }
    if (t - sonSaat > 4000 || !sonSaat) { sonSaat = t; const ist = istanbul(); if (ist.dk !== saatDk) { saatDk = ist.dk; ekranCiz(); vakitUygula(); } }
    ciz(); sonCiz = t; istek = false;
    // performans: çok yavaşsa çözünürlüğü düşür
    if (calisiyor()) { pencere.push(dt); if (pencere.length > 45) { const ort = pencere.reduce((a, b) => a + b, 0) / pencere.length; pencere.length = 0; if (ort > .05 && dpr > 1.5) { dpr = 1.5; olcule(); } else if (ort > .06 && dpr > 1.1) { dpr = Math.max(1, dpr - .25); olcule(); } } }
    if (calisiyor() || istek) raf = requestAnimationFrame(dongu);
  }
  let golgeSay = 0; const ISTAT = {};
  function ciz() {
    const h = olcuH, gor = (r, cam) => { const y = h - r[1] - r[3]; renderer.setViewport(r[0], y, r[2], r[3]); renderer.setScissor(r[0], y, r[2], r[3]); renderer.render(scene, cam); };
    renderer.info.reset(); golgeSay++; if (golgeSay % 2 === 1 || !calisiyor()) renderer.shadowMap.needsUpdate = true;
    renderer.setScissorTest(true); gor(VP.ana, camAna); const anaCagri = renderer.info.render.calls; ISTAT.ana = anaCagri; gor(VP.sol, camSol); gor(VP.sag, camSag); renderer.setScissorTest(false);
  }
  function yolNokta(yol, u) { const n = yol.length - 1, p = u * n, i = Math.min(n - 1, Math.floor(p)), f = p - i; return [yol[i][0] + (yol[i + 1][0] - yol[i][0]) * f, yol[i][1] + (yol[i + 1][1] - yol[i][1]) * f, Math.atan2(yol[i + 1][0] - yol[i][0], yol[i + 1][1] - yol[i][1])]; }
  function guncelleAnim(dt) {
    for (const f of DYN.yuruyen) {
      const a = f.yol[0], b = f.yol[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      f.t += dt * f.hiz / L; const ph = f.t % 2, u = ph < 1 ? ph : 2 - ph, ileri = ph < 1;
      f.g.position.set(a[0] + (b[0] - a[0]) * u, f.yy || 0, a[1] + (b[1] - a[1]) * u);
      f.g.rotation.y = Math.atan2((b[0] - a[0]) * (ileri ? 1 : -1), (b[1] - a[1]) * (ileri ? 1 : -1));
      pozYuru(f, sim * 6.2 * f.hiz + f.faz, 1);
    }
    for (const fl of DYN.bayrak) { const p = fl.geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = fl.arr[i * 3], y = fl.arr[i * 3 + 1]; p.setXYZ(i, x, y + Math.sin(sim * 2 + x * 6) * .01 * x, Math.sin(sim * 3.2 + x * 9 + fl.i) * .07 * (x / fl.fw)); } p.needsUpdate = true; }
    for (const k of DYN.konfeti) { const p = k.geo.attributes.position; k.tohum.forEach((s, i) => { const y = (s[1] - sim * s[3]) % 2.6; p.setXYZ(i, s[0] + Math.sin(sim * 2 + i) * .08, y < 0 ? y + 2.6 : y, s[2] + Math.cos(sim * 1.7 + i) * .06); }); p.needsUpdate = true; }
    const yan = Math.sin(sim * 7) > 0; DYN.lamba.forEach(m => { m.emissiveIntensity = yan ? 2.6 : .15; });
    DYN.kayit.forEach(k => { k.m.emissiveIntensity = k.canli ? (Math.sin(sim * 4) > 0 ? 2.4 : .2) : .25; });
    DYN.tekn.forEach(f => { f.govde.rotation.y = Math.sin(sim * 1.3) * .12; f.kollar[1].dirsek.rotation.x = -1.1 + Math.sin(sim * 5) * .08; });
    if (DYN.ticker) DYN.ticker.offset.x = (sim * .035) % 1;
    // kurye: satış yapan odadan Hazine'ye
    const K = DYN.kurye;
    if (K) {
      K.t += dt; const f = K.f, a = O.satis[K.sira % O.satis.length];
      const yan2 = (O.apps.indexOf(a) % 2) ? 1 : -1;
      const yol = [[yan2 * 6.9, 2.0 + (O.apps.indexOf(a) % 3) * 1.5], [yan2 * 5.9, -2.6], [-6.6, -3.2], [-7.05, -5.1]];
      const T1 = 9, T2 = 3.2, T3 = 2.6, TOP = T1 + T2 + T3 + 1.5; f.g.visible = true;
      if (K.t < T1) { const [x, z, r] = yolNokta(yol, K.t / T1); f.g.position.set(x, 0, z); f.g.rotation.y = r; pozYuru(f, sim * 6.5, 1); DYN.asansor.position.y = 0; }
      else if (K.t < T1 + T2) { const u = (K.t - T1) / T2, yk = 5.4 * (u * u * (3 - 2 * u)); f.g.position.set(-7.05, yk + .06, -5.1); f.g.rotation.y = Math.PI; pozYuru(f, 0, 0); DYN.asansor.position.y = yk; }
      else if (K.t < T1 + T2 + T3) { const u = (K.t - T1 - T2) / T3; const [x, z, r] = yolNokta([[-7.05, -5.9], [-6.2, -7.0], [-4.2, -7.0]], u); f.g.position.set(x, 5.4, z); f.g.rotation.y = r; pozYuru(f, sim * 6.5, 1); DYN.hazineIsik.intensity = u > .8 ? (u - .8) * 40 : 0; }
      else { f.g.visible = false; DYN.hazineIsik.intensity = Math.max(0, 8 - (K.t - T1 - T2 - T3) * 6); DYN.asansor.position.y = Math.max(0, 5.4 * (1 - (K.t - T1 - T2 - T3) / 1.5)); }
      if (K.t > TOP) { K.t = 0; K.sira++; }
    }
    // hafif kamera nefesi
    { camAna.position.set(anaPoz.x + Math.sin(sim * .12) * .35, anaPoz.y + Math.sin(sim * .17) * .06, anaPoz.z); camAna.lookAt(anaBak); }
  }

  /* =================== DOKUNMA =================== */
  const ray = new T.Raycaster(), ptr = new T.Vector2(); let basla = null;
  function hedefBul(e) {
    const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    const ic = q => px >= q[0] && px < q[0] + q[2] && py >= q[1] && py < q[1] + q[3];
    let cam = camAna, q = VP.ana, katmanNo = 0;
    if (ic(VP.sol)) { cam = camSol; q = VP.sol; katmanNo = 1; } else if (ic(VP.sag)) { cam = camSag; q = VP.sag; katmanNo = 2; }
    ptr.set((px - q[0]) / q[2] * 2 - 1, -((py - q[1]) / q[3]) * 2 + 1); ray.setFromCamera(ptr, cam); ray.layers.set(katmanNo);
    const hs = ray.intersectObjects(hitler.children.filter(m => m.userData.git && m.layers.test(ray.layers)), false);
    return hs.length ? hs[0].object.userData.git : null;
  }
  hitler.children.forEach(m => m.layers.enable(0));
  const onDown = e => { basla = [e.clientX, e.clientY, performance.now()]; };
  const onUp = e => { if (!basla) return; const d = Math.hypot(e.clientX - basla[0], e.clientY - basla[1]); basla = null; if (d > 12) return; const g = hedefBul(e); if (g) { try { g(); } catch (x) { console.error(x); } } };
  const onMove = e => { if (e.pointerType !== 'mouse') return; cv.style.cursor = hedefBul(e) ? 'pointer' : 'default'; };
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointermove', onMove);

  /* =================== YAŞAM DÖNGÜSÜ =================== */
  function dunyaTemizle() {
    if (!dunya) return;
    (dunya.userData.isiklar || []).forEach(l => scene.remove(l));
    dunya.traverse(o => { if (o.isMesh || o.isPoints) { if (o.userData.birlesik || o.isPoints || (o.geometry && !Object.values(G).includes(o.geometry))) o.geometry.dispose(); } });
    scene.remove(dunya); dunya = null; hitler.clear(); texler.forEach(t => t.dispose()); texler.clear(); MZ.temizle(); _cam = null; vakit = null;
  }
  function imza(o) { return o.apps.map(a => a.id + ':' + a.ad + ':' + a._c.isci + (a._c.kirmizi ? 'k' : '') + (a._c.konfeti ? 'y' : '') + (a._c.satis ? 's' : '') + ':' + a._c.durum + ':' + (a.tabela && a.tabela.y || '') + ':' + (a.renk || '')).join('|') + '#' + !!o.site + !!o.yt + (o.yt && o.yt.yeniGun) + '#' + (o.site && o.site.tik7) + '#' + (o.yt && o.yt.abone) + '#' + o.yariZorla; }
  let sonImza = '';
  function kur() { dunyaTemizle(); dunyaKur(); hitler.children.forEach(m => m.layers.enable(0)); vakitUygula(); olcule(); ekranCiz(); sonImza = imza(O); iste(); }
  kur();
  const ro = new ResizeObserver(() => olcule()); ro.observe(kap);
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { gorunur = es.some(e => e.isIntersecting); if (gorunur) { sonT = 0; iste(); } }, { threshold: .01 }) : null; if (io) io.observe(kap);
  const onVis = () => { sekmeAcik = !document.hidden; if (sekmeAcik) { sonT = 0; iste(); } };
  document.addEventListener('visibilitychange', onVis);
  const onMotion = () => iste(); azHareket.addEventListener && azHareket.addEventListener('change', onMotion);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); olu = true; });
  if (document.fonts && document.fonts.status !== 'loaded' && document.fonts.ready) document.fonts.ready.then(() => { if (!olu) { kur(); } });

  const ornek = {
    yokEt() {
      if (olu && !dunya) return; olu = true; cancelAnimationFrame(raf); ro.disconnect(); io && io.disconnect(); document.removeEventListener('visibilitychange', onVis);
      azHareket.removeEventListener && azHareket.removeEventListener('change', onMotion);
      cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointermove', onMove);
      dunyaTemizle(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) { } kap.innerHTML = '';
    },
    guncelle(v) { if (olu) return; O = ozetle(v); if (imza(O) !== sonImza) kur(); else { vakitUygula(); ekranCiz(); iste(); } },
    /* geliştirme için: durum bilgisi */
    get durum() { return { dikey, dpr, cagri: renderer.info.render.calls, anaCagri: ISTAT.ana, ucgen: renderer.info.render.triangles, figur: figSay, vakit, yariya: !!DYN.yariya, kolon: DYN.kolon }; },
    _say() { const r = {}; scene.traverse(o => { if (!o.isMesh && !o.isPoints) return; const k = o.userData.birlesik ? 'birlesik' : o.material.map ? 'dokulu' : o.material.userData.vcMerged ? 'figurEklem' : 'diger'; r[k] = (r[k] || 0) + 1; }); return r; },
    vakit(v) { O.vakit = v; vakit = null; vakitUygula(); iste(); },
    _kamera(p, l, fov) { anaPoz.set(...p); anaBak.set(...l); if (fov) camAna.fov = fov; camAna.position.copy(anaPoz); camAna.lookAt(anaBak); camAna.updateProjectionMatrix(); iste(); }
  };
  return ornek;
}

window.Merkez3D = { goster };
export { goster };
