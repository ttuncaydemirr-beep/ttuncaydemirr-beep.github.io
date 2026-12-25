/* K6 Operasyon Merkezi — ortak yardımcılar (biçim, veri özeti, malzeme, geometri birleştirme, tuval çizimi) */
import * as T from '../ortak3d/vendor/three.module.min.js';

export const FONT = "'Space Grotesk','Plus Jakarta Sans',system-ui,'Segoe UI',Roboto,sans-serif";
export const FONT2 = "'Plus Jakarta Sans','Space Grotesk',system-ui,'Segoe UI',Roboto,sans-serif";

/* ---------- biçim yardımcıları (tr-TR) ---------- */
export let NF = null;
export const fN = v => { if (typeof v !== 'number' || !isFinite(v)) return '—'; NF = NF || new Intl.NumberFormat('tr-TR'); return NF.format(Math.round(v)); };
export const fPara = v => { if (typeof v !== 'number' || !isFinite(v)) return '—'; try { return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(v); } catch (e) { return '₺' + fN(v); } };
export const fKisa = v => { if (typeof v !== 'number' || !isFinite(v)) return '—'; const a = Math.abs(v), r = x => String(Math.round(x * 10) / 10).replace('.', ','); return a < 1000 ? String(Math.round(v)) : a < 1e6 ? r(v / 1e3) + 'B' : r(v / 1e6) + 'M'; };
export const upTR = s => String(s || '').toLocaleUpperCase('tr-TR');

/* ---------- veri → canlılık (2D ofisle aynı eşikler: Yerleske.ESLE, yoksa aynı formüller) ---------- */
export const ESIK = { crashSinir: 1.09, anrSinir: 0.47, uyariOran: 0.75, iscibol: 2, isciEnFazla: 5, konfetiGun: 3 };
export function durumDe(a) {
  const Y = window.Yerleske; if (Y && Y.ESLE && Y.ESLE.durum) { try { return Y.ESLE.durum(a); } catch (e) { } }
  const c = a.crash, r = a.anr, cv = typeof c === 'number' && isFinite(c), rv = typeof r === 'number' && isFinite(r);
  if (!cv && !rv) return 'gri';
  if ((cv && c > ESIK.crashSinir) || (rv && r > ESIK.anrSinir)) return 'kirmizi';
  if ((cv && c >= ESIK.uyariOran * ESIK.crashSinir) || (rv && r >= ESIK.uyariOran * ESIK.anrSinir)) return 'sari';
  return 'yesil';
}
export function canliDe(a) {
  const Y = window.Yerleske, E = Y && Y.ESLE; let isci = 0, kon = false, sat = false;
  try {
    if (E) { isci = E.isci(a); kon = E.konfeti(a); sat = E.kamyon(a); }
    else { isci = a.kurulu > 0 ? Math.min(ESIK.isciEnFazla, Math.round(Math.sqrt(a.kurulu) / ESIK.iscibol)) : 0; kon = typeof a.yeniSurumGun === 'number' && a.yeniSurumGun >= 0 && a.yeniSurumGun <= ESIK.konfetiGun; sat = !!a.satis7; }
  } catch (e) { }
  const d = durumDe(a);
  return { id: a.id, isci: isci | 0, kirmizi: d === 'kirmizi', durum: d, konfeti: !!kon, satis: !!sat };
}
export function ozetle(veri) {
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
export function istanbul() {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    return { saat: +p.hour, dk: +p.minute, gun: +p.day, ay: +p.month };
  } catch (e) { const d = new Date(); return { saat: d.getHours(), dk: d.getMinutes(), gun: d.getDate(), ay: d.getMonth() + 1 }; }
}
export const vakitDe = s => s >= 7 && s < 17 ? 'gunduz' : (s >= 17 && s < 21) || s === 6 ? 'aksam' : 'gece';

/* ---------- renk paleti (lacivert YOK) ---------- */
export const P = {
  grafit: 0x2a2628, grafit2: 0x353033, grafitAcik: 0x4a4346, bordo: 0x6e1c2c, bordoKoyu: 0x4a1220, metal: 0x77716f, ahsap: 0x8a5a3c, ahsapAcik: 0xa8774f,
  krem: 0xf2e6d4, sicakBeyaz: 0xffe7c7, siyah: 0x161314, altin: 0xd8a640, yesil: 0x3fae6e, kirmizi: 0xd8323a, turuncu: 0xe8742a
};

/* ---------- ortak geometriler ---------- */
export const G = {};
export function geoHazirla() {
  if (G.ok) return; G.ok = 1;
  G.box = new T.BoxGeometry(1, 1, 1);
  G.sph = new T.SphereGeometry(1, 16, 12);
  G.sphL = new T.SphereGeometry(1, 8, 6);
  G.cyl = new T.CylinderGeometry(1, 1, 1, 20);
  G.cylL = new T.CylinderGeometry(1, 1, 1, 8);
  G.tor = new T.TorusGeometry(1, .12, 8, 24);
  G.cone = new T.ConeGeometry(1, 1, 20, 1, true);
  G.yaprak = (() => { const g = new T.PlaneGeometry(1, 1, 2, 4); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + .5; p.setXYZ(i, x * Math.sin(Math.min(1, y * 1.15) * Math.PI) * .9, y, -Math.abs(x) * .5 + y * y * .35); } g.computeVertexNormals(); return g; })();
}

/* ---------- malzemeler ---------- */
export class Malz {
  constructor() { this.cache = new Map(); this.vc = new Map(); this.tum = new Set(); this.doku = new Map(); }
  renk(hex, r = .72, m = 0) { const k = hex + '|' + r + '|' + m; let x = this.cache.get(k); if (!x) { x = new T.MeshStandardMaterial({ color: hex, roughness: r, metalness: m, side: T.DoubleSide }); x.userData.vc = { r, m }; this.cache.set(k, x); this.tum.add(x); } return x; }
  vcMat(r, m) { const k = r + '|' + m; let x = this.vc.get(k); if (!x) { x = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: r, metalness: m, side: T.DoubleSide }); x.userData.vcMerged = { r, m }; this.vc.set(k, x); this.tum.add(x); } return x; }
  /* dokulu PBR malzeme: birleştirmede köşe rengi (ton) + dünya-uzayı UV */
  dokuTanim(ad, mat, olcek) { mat.vertexColors = true; mat.userData.dokuAna = 1; mat.userData.olcek = olcek; this.doku.set(ad, { mat, klon: new Map() }); this.tum.add(mat); return mat; }
  dk(ad, hex = 0xffffff) { const d = this.doku.get(ad); if (!d) return this.renk(hex); let k = d.klon.get(hex); if (!k) { k = d.mat.clone(); k.vertexColors = false; k.color.setHex(hex); k.userData = { dokuRef: d.mat, olcek: d.mat.userData.olcek }; d.klon.set(hex, k); this.tum.add(k); } return k; }
  ekle(x) { this.tum.add(x); return x; }
  hepsi(fn) { this.tum.forEach(fn); }
  temizle() { this.tum.forEach(x => { x.dispose(); }); this.tum.clear(); this.cache.clear(); this.vc.clear(); this.doku.clear(); }
}

/* ---------- geometri birleştirme (çizim çağrısını azaltır) ---------- */
const _v = new T.Vector3(), _n = new T.Vector3(), _nm = new T.Matrix3(), _c = new T.Color();
export function birlestir(items, renkli, uvMod) {
  let nv = 0, ni = 0;
  items.forEach(it => { const g = it.geo; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = renkli ? new Float32Array(nv * 3) : null, uv = uvMod ? new Float32Array(nv * 2) : null;
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let ov = 0, oi = 0;
  for (const it of items) {
    const g = it.geo, pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv, M = it.matrix, cnt = pa.count, s = it.olcek || 1;
    _nm.getNormalMatrix(M); const ca = it.colorAttr; if (renkli && !ca) _c.copy(it.color);
    for (let i = 0; i < cnt; i++) {
      _v.fromBufferAttribute(pa, i).applyMatrix4(M); pos[(ov + i) * 3] = _v.x; pos[(ov + i) * 3 + 1] = _v.y; pos[(ov + i) * 3 + 2] = _v.z;
      if (na) { _n.fromBufferAttribute(na, i).applyMatrix3(_nm).normalize(); nor[(ov + i) * 3] = _n.x; nor[(ov + i) * 3 + 1] = _n.y; nor[(ov + i) * 3 + 2] = _n.z; }
      if (renkli && ca) { col[(ov + i) * 3] = ca.getX(i); col[(ov + i) * 3 + 1] = ca.getY(i); col[(ov + i) * 3 + 2] = ca.getZ(i); }
      else if (renkli) { col[(ov + i) * 3] = _c.r; col[(ov + i) * 3 + 1] = _c.g; col[(ov + i) * 3 + 2] = _c.b; }
      if (uvMod === 1 && ua) { uv[(ov + i) * 2] = ua.getX(i); uv[(ov + i) * 2 + 1] = ua.getY(i); }
      else if (uvMod === 2) { const ax = Math.abs(_n.x), ay = Math.abs(_n.y), az = Math.abs(_n.z); if (ay >= ax && ay >= az) { uv[(ov + i) * 2] = _v.x * s; uv[(ov + i) * 2 + 1] = _v.z * s; } else if (ax >= az) { uv[(ov + i) * 2] = _v.z * s; uv[(ov + i) * 2 + 1] = _v.y * s; } else { uv[(ov + i) * 2] = _v.x * s; uv[(ov + i) * 2 + 1] = _v.y * s; } }
    }
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[oi++] = a[i] + ov; }
    else for (let i = 0; i < cnt; i++) idx[oi++] = ov + i;
    ov += cnt;
  }
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3));
  if (renkli) out.setAttribute('color', new T.BufferAttribute(col, 3)); if (uvMod) out.setAttribute('uv', new T.BufferAttribute(uv, 2));
  out.setIndex(new T.BufferAttribute(idx, 1)); out.computeBoundingSphere(); return out;
}
const kova = r => r < .28 ? .2 : r < .45 ? .36 : r < .62 ? .55 : r < .8 ? .7 : .9;
/* kök altındaki (dinamik alt ağaçlar hariç) birleştirilebilir örgüleri malzeme kovalarına göre birleştirir */
export function kokBirlestir(kok, MZ) {
  kok.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(kok.matrixWorld).invert(), kovalar = new Map(), sil = [];
  const gez = (o, ilk) => {
    if (!ilk && o.userData.dyn) return;
    if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.userData.dyn) {
      const m = o.material, ud = m.userData || {}, vc = ud.vc;
      if (vc || ud.birles || ud.dokuRef) {
        const q = vc ? { r: kova(vc.r), m: vc.m > .75 ? 1 : vc.m > .3 ? .6 : 0 } : null, alici = o.receiveShadow;
        const key = (q ? 'vc|' + q.r + '|' + q.m : ud.dokuRef ? 'd|' + ud.dokuRef.uuid : 'u|' + m.uuid) + '|' + o.castShadow + '|' + alici;
        if (!kovalar.has(key)) kovalar.set(key, { vc: q, m, doku: ud.dokuRef, cast: o.castShadow, alici, items: [] });
        kovalar.get(key).items.push({ geo: o.geometry, matrix: new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), color: m.color, olcek: ud.olcek });
        sil.push(o);
      }
    }
    for (let i = o.children.length - 1; i >= 0; i--) gez(o.children[i], false);
  };
  gez(kok, true);
  sil.forEach(o => { o.removeFromParent(); });
  const yeni = [];
  for (const k of kovalar.values()) {
    const geo = birlestir(k.items, !!(k.vc || k.doku), k.doku ? 2 : k.vc ? 0 : (k.items.every(i => i.geo.attributes.uv) ? 1 : 0));
    const mesh = new T.Mesh(geo, k.vc ? MZ.vcMat(k.vc.r, k.vc.m) : k.doku ? k.doku : k.m);
    mesh.castShadow = k.cast; mesh.receiveShadow = k.alici; mesh.userData.birlesik = 1; if (k.m.transparent) mesh.renderOrder = 5; kok.add(mesh); yeni.push(mesh);
  }
  return yeni;
}

/* ---------- tuval dokusu ---------- */
export function tuval(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export function sigdir(c, txt, maxW, px, agirlik, aile) { let s = px; c.font = agirlik + ' ' + s + 'px ' + (aile || FONT); while (s > 10 && c.measureText(txt).width > maxW) { s -= 2; c.font = agirlik + ' ' + s + 'px ' + (aile || FONT); } return s; }

/* oyun görseli: proje adına göre prosedürel küçük afiş */
export function oyunCiz(c, x, y, w, h, ad, renk) {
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
export const hexCss = n => '#' + (n >>> 0).toString(16).padStart(6, '0');
export const appRenk = a => (typeof a.renk === 'string' && /^#[0-9a-f]{3,8}$/i.test(a.renk)) ? a.renk : null;
