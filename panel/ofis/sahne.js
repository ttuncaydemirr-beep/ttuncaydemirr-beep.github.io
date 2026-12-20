/* Demir Games Studio Ofisi — sahne üretimi (saf: veri → SVG parçaları).
   Kaynak: onaylı ofis konsepti (ofis2.js). Konseptten farklar: (1) koridorda duran insanlar, temizlikçi, çaycı, kedi çizilmez — hareket.js
   bunları yürütür (rastgele sayı sırası korunur, böylece görünüm konseptle aynı kalır); (2) filtre/bulanıklık/karışım kipi yok;
   (3) proje odaları veriden dolar (yuva sistemi); (4) çizim nesneleri derinlik "kovalarına" bölünür, yürüyenler kovalar arasında gezer.
   Birim: 1 fayans. P(u,v,z) → ekran. Nesneler (u+v) derinlik anahtarıyla sıralanır (ressam algoritması). */
(function (W) {
  'use strict';
  var PR = W.OfisParcalar, T = W.OfisTema;

  function fKisa(n) { if (typeof n !== 'number' || !isFinite(n)) return '—'; var a = Math.abs(n), r;
    if (a >= 1e6) r = (n / 1e6).toFixed(1).replace('.', ',').replace(/,0$/, '') + 'M'; else if (a >= 1e3) r = (n / 1e3).toFixed(a >= 1e4 ? 0 : 1).replace('.', ',').replace(/,0$/, '') + 'B'; else r = String(Math.round(n)); return r; }
  function fPara(v) { if (typeof v !== 'number' || !isFinite(v)) return '—'; try { return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(v); } catch (e) { return '₺' + Math.round(v); } }
  function fParaKisa(v) { if (typeof v !== 'number' || !isFinite(v)) return '—'; return '₺' + fKisa(v); }
  var DURUM_YAZI = { yesil: 'Durum iyi', sari: 'Sınıra yakın', kirmizi: 'Sorun var', gri: 'Veri bekleniyor' };
  function durumDe(a) {
    var Y = W.Yerleske; if (Y && Y.ESLE && Y.ESLE.durum) { try { return Y.ESLE.durum(a); } catch (e) { } }
    return 'gri';
  }
  /* veriye bağlı canlılık: kurulum → odadaki kalabalık, çökme → tamirci, yeni sürüm → pankart, satış → kasaya kurye.
     Eşikler yerleşkeyle aynı (Yerleske.ESLE); yoksa aynı formüller burada. */
  function canliDe(a) {
    var Y = W.Yerleske, E = Y && Y.ESLE, isci = 0, kon = false, sat = false, d = durumDe(a);
    try { if (E) { isci = E.isci(a); kon = E.konfeti(a); sat = E.kamyon(a); } else {
      isci = a.kurulu > 0 ? Math.min(5, Math.round(Math.sqrt(a.kurulu) / 2)) : 0;
      kon = typeof a.yeniSurumGun === 'number' && a.yeniSurumGun >= 0 && a.yeniSurumGun <= 3; sat = !!a.satis7; } } catch (e) { }
    return { id: a.id, ad: String(a.ad || ''), isci: isci | 0, kirmizi: d === 'kirmizi', konfeti: !!kon, yeniGun: kon ? a.yeniSurumGun : null, satis: !!sat };
  }

  function uret(veri, ayar) {
  veri = veri || {}; ayar = ayar || {};
  const { f, mix, dk, lt, rnd, rc, pa, ci, el, ln, tx, g, glow, kisi, kedi, marti, bayrak, TEN, SAC } = PR;
  const K = T.palet(ayar.vakit || 'aksam');
  const YARI = !!ayar.yari;
  let R = rnd(31);
  /* ---- veri → oda eşlemesi ---- */
  const apps = veri.apps || [], ODA = {}, GENEL = [];
  apps.forEach(function (a) { var o = T.odaBul(a); if (o !== 'genel' && !ODA[o]) ODA[o] = a; else GENEL.push(a); });
  const yt = veri.yt || null, st = veri.site || null;
  const FN = { var: !!yt, yayin: !!(yt && yt.var && yt.abone >= 1), canli: !!(yt && typeof yt.yeniGun === 'number' && yt.yeniGun >= -1 && yt.yeniGun <= 2),
    satir: yt && yt.var && typeof yt.abone === 'number' ? fKisa(yt.abone) + ' abone' + (typeof yt.izlenme7 === 'number' ? ' · ' + fKisa(yt.izlenme7) + ' izlenme' : '') : '' };
  const ZM = { var: !!(st && st.var), satir: st && st.var ? (typeof st.tik7 === 'number' ? 'son 7 gün ' + fKisa(st.tik7) + ' tık' : 'yayında') : 'yapım aşamasında' };
  const hz = veri.hazine && typeof veri.hazine.tutar === 'number' ? veri.hazine.tutar : null;
  const HZ = { yazi: fPara(hz), kisa: fParaKisa(hz) };
  const TAD = !(ODA.mozaik && ODA.mozaik.kurulu != null);
  const SLOT = T.PLAN.yuvalar, KANAT = T.PLAN.kanat;
  const HIT = [], ZIYARET = [], LAMBA = {}, CANLI = [];
  let PANK = '', pkN = 0;
  const hit = (tip, id, u, v, w, d, etiket) => { HIT.push({ tip: tip, id: id, u: u, v: v, w: w, d: d, etiket: etiket }); };
const pick = a => a[Math.floor(R() * a.length)];
const C = 32, ZS = 38, OX = 1040, OY = 330, U = 48, V = 30;
let ekn = 0; const EKR = ic => (ic === '#2A2428' || ic === '#2E3A38') ? '' : ' class="ekr e' + ((ekn++) % 4) + '"';
let ou = 0, ov = 0; const OFS = (a, b) => { ou = a || 0; ov = b || 0; };
const P = (u, v, z) => [OX + ((u + ou) - (v + ov)) * C, OY + ((u + ou) + (v + ov)) * C / 2 - (z || 0) * ZS];
const pp = a => a.map(p => f(p[0]) + ',' + f(p[1])).join(' ');
const q = (pts, fill, ex) => '<polygon points="' + pp(pts) + '" fill="' + fill + '"' + (ex || '') + '/>';
const fq = (u, v, w, d, fill, ex, z) => q([P(u, v, z), P(u + w, v, z), P(u + w, v + d, z), P(u, v + d, z)], fill, ex);
const GIY = ['#A85A6A', '#C8102E', '#6E1024', '#2E7A70', '#E9DCC4', '#8A5A7A', '#C8703A', '#D98AA0', '#5E7F4E', '#B5442E', '#F2E6D0', '#7A2E3A', '#4A6A6A', '#B88AC8', '#E9963A', '#3A4A44', '#9AD0C8', '#2A2428'];
const PK = o => Object.assign({ ust: pick(GIY), alt: pick(['#3A2E38', '#4A3A30', '#2E3A38', '#5A4A44', '#6A5A50', '#2A2428']), ten: pick(TEN), sac: pick(SAC), h: 62 + R() * 9, uzun: R() < .4, sapka: R() < .04 ? pick(['#3A2E38', '#7A2E3A']) : null }, o || {});
const KIR = '#C8102E', KREM = '#FFF3DC', BORDO = '#6E1024', MESE = '#B88A5A';

/* ---------------- sahne listeleri ---------------- */
let ZEM = '', GLG = '', ISK = ''; const OBJ = [];
const put = (k, s) => OBJ.push({ k: k + ou + ov, s, n: OBJ.length });
const golge = (u, v, w, d, o) => { GLG += q([P(u - .1, v - .1), P(u + w + .25, v - .1), P(u + w + .25, v + d + .25), P(u - .1, v + d + .25)], '#1A0E12', ' opacity="' + (o || .5) + '"'); };
function kutu(u, v, w, d, z, h, c, o) { o = o || {}; const t = o.t || lt(c, .16), l = o.l || c, r = o.r || dk(c, .2);
  return q([P(u, v + d, z), P(u + w, v + d, z), P(u + w, v + d, z + h), P(u, v + d, z + h)], l) + q([P(u, v + d, z), P(u + w, v + d, z), P(u + w, v + d, z + h), P(u, v + d, z + h)], 'url(#yz)') +
    q([P(u + w, v, z), P(u + w, v + d, z), P(u + w, v + d, z + h), P(u + w, v, z + h)], r) + q([P(u + w, v, z), P(u + w, v + d, z), P(u + w, v + d, z + h), P(u + w, v, z + h)], 'url(#yz)') + q([P(u, v, z + h), P(u + w, v, z + h), P(u + w, v + d, z + h), P(u, v + d, z + h)], t); }
const B = (u, v, w, d, z, h, c, o) => { if (!z) golge(u, v, w, d, o && o.g); put(u + v + (w + d) / 2, kutu(u, v, w, d, z, h, c, o)); };
/* duvarlar: 1 birimlik parçalar; yüz 'U' → u sabit (+u'ya bakar), 'V' → v sabit */
const WALLS = [], DEK = {}; let cid = 0;
const dek = (tip, c0, s) => { const k = tip + f(c0 + (tip === 'U' ? ou : ov)); (DEK[k] = DEK[k] || []).push(s); };
function duvar(tip, c0, a0, a1, h, mat, o) { const dc = tip === 'U' ? ou : ov, da = tip === 'U' ? ov : ou; WALLS.push([tip, c0 + dc, a0 + da, a1 + da, h, mat, o && o.kapi ? Object.assign({}, o, { kapi: [o.kapi[0] + da, o.kapi[1] + da] }) : o]); }
function duvarCiz(tip, c0, a0, a1, h, mat, o) { o = o || {}; const th = .14, dk2 = (DEK[tip + f(c0)] || []).join('');
  for (let a = a0; a < a1 - 1e-6; a += 1) { const b = Math.min(a + 1, a1); if (o.kapi && a >= o.kapi[0] && a < o.kapi[1]) continue; let s = '';
    const A = tip === 'U' ? [P(c0, a, 0), P(c0, b, 0), P(c0, b, h), P(c0, a, h)] : [P(a, c0, 0), P(b, c0, 0), P(b, c0, h), P(a, c0, h)];
    if (mat === 'cam') { s += q(A, '#CFEDEA', ' opacity="' + (o.op || .16) + '"') + q(A, 'url(#camg)', ' opacity=".5"') + '<polyline points="' + pp([A[3], A[2]]) + '" stroke="#E9E1D6" stroke-width="2.4"/><polyline points="' + pp([A[0], A[3]]) + '" stroke="#3A3034" stroke-width="1.6" opacity=".7"/>' + (o.bant ? q(tip === 'U' ? [P(c0, a, 1.0), P(c0, b, 1.0), P(c0, b, 1.25), P(c0, a, 1.25)] : [P(a, c0, 1.0), P(b, c0, 1.0), P(b, c0, 1.25), P(a, c0, 1.25)], '#FFF6E6', ' opacity=".35"') : ''); }
    else { const c = mat || '#EFE4D2';
      s += q(A, tip === 'U' ? dk(c, .1) : c) + q(A, 'url(#yz)') + (tip === 'U' ? q([P(c0 - th, a, h), P(c0, a, h), P(c0, b, h), P(c0 - th, b, h)], lt(c, .3)) : q([P(a, c0 - th, h), P(b, c0 - th, h), P(b, c0, h), P(a, c0, h)], lt(c, .3)));
      if (o.sup !== false) s += q(tip === 'U' ? [P(c0, a, 0), P(c0, b, 0), P(c0, b, .12), P(c0, a, .12)] : [P(a, c0, 0), P(b, c0, 0), P(b, c0, .12), P(a, c0, .12)], dk(c, .3)); }
    if (dk2 && mat !== 'cam') { const id = 'wc' + (cid++); s += '<clipPath id="' + id + '"><polygon points="' + pp([A[0], A[1], [A[2][0], A[2][1] - 4], [A[3][0], A[3][1] - 4]]) + '"/></clipPath><g clip-path="url(#' + id + ')">' + dk2 + '</g>'; }
    put(c0 + (a + b) / 2 - .35, s); } }
/* duvar yüzüne yazı / pano */
const yaziU = (u, v, z, t, size, fill, cls, ex) => { const p = P(u, v, z); return '<text transform="matrix(1,-.5,0,1,' + f(p[0]) + ',' + f(p[1]) + ')" text-anchor="middle" font-size="' + size + '" fill="' + fill + '" class="' + (cls || 'fr') + '"' + (ex || '') + '>' + t + '</text>'; };
const yaziV = (u, v, z, t, size, fill, cls, ex) => { const p = P(u, v, z); return '<text transform="matrix(1,.5,0,1,' + f(p[0]) + ',' + f(p[1]) + ')" text-anchor="middle" font-size="' + size + '" fill="' + fill + '" class="' + (cls || 'fr') + '"' + (ex || '') + '>' + t + '</text>'; };
const panoU = (u, v0, v1, z0, z1, fill, ex) => q([P(u, v0, z0), P(u, v1, z0), P(u, v1, z1), P(u, v0, z1)], fill, ex);
const panoV = (v, u0, u1, z0, z1, fill, ex) => q([P(u0, v, z0), P(u1, v, z0), P(u1, v, z1), P(u0, v, z1)], fill, ex);
const tabU = (u, v, z, t, o) => { o = o || {}; const w = (o.w || t.length * .2 + .5) * 1.3; return panoU(u + .02, v - w / 2, v + w / 2, z - .36, z + .4, o.bg || BORDO) + yaziU(u + .02, v, z - .16, t, (o.fs || 15) * 1.3, o.fg || KREM, o.cls); };
const tabV = (v, u, z, t, o) => { o = o || {}; const w = (o.w || t.length * .2 + .5) * 1.3; return panoV(v + .02, u - w / 2, u + w / 2, z - .36, z + .4, o.bg || BORDO) + yaziV(u, v + .02, z - .16, t, (o.fs || 15) * 1.3, o.fg || KREM, o.cls); };
const bh = (x, y, n) => '<path class="buhar b' + (n % 3) + '" d="M' + f(x) + ' ' + f(y) + 'q-3 -6 1 -11q3 -5 -1 -9" stroke="#FFF6E6" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/>';
/* insanlar */
let yazN = 0;
const insan = (u, v, o) => { const p = P(u, v, (o && o.z) || 0), pk = PK(o); if (o && o.hayalet) return; let t = kisi(p[0], p[1], pk); if (pk.poz === 'otur' && (yazN++ % 4 === 0)) t = '<g class="yaz y' + (yazN % 3) + '">' + t + '</g>'; put(u + v + .2, t); };
/* mobilya */
function masa(u, v, w, d, c, o) { o = o || {}; c = c || MESE; golge(u, v, w, d, .45); put(u + v + (w + d) / 2, kutu(u + .05, v + .05, .08, d - .1, 0, .7, dk(c, .3)) + kutu(u + w - .13, v + .05, .08, d - .1, 0, .7, dk(c, .3)) + kutu(u, v, w, d, .7, .06, c) + (o.ust || '')); }
function ekran(u, v, yon, ic) { /* yon 'V': ekran +v'ye bakar (u boyunca uzanır); 'U': +u'ya bakar */ const z = .76, s = yon === 'V'
  ? kutu(u + .2, v + .02, .1, .1, z, .12, '#2A2428') + q([P(u, v + .1, z + .1), P(u + .52, v + .1, z + .1), P(u + .52, v + .1, z + .46), P(u, v + .1, z + .46)], '#1E1A1E') + q([P(u + .03, v + .11, z + .13), P(u + .49, v + .11, z + .13), P(u + .49, v + .11, z + .43), P(u + .03, v + .11, z + .43)], ic || '#F6EAD6', EKR(ic || '#F6EAD6'))
  : kutu(u + .02, v + .2, .1, .1, z, .12, '#2A2428') + q([P(u + .1, v, z + .1), P(u + .1, v + .52, z + .1), P(u + .1, v + .52, z + .46), P(u + .1, v, z + .46)], '#1E1A1E') + q([P(u + .11, v + .03, z + .13), P(u + .11, v + .49, z + .13), P(u + .11, v + .49, z + .43), P(u + .11, v + .03, z + .43)], ic || '#F6EAD6', EKR(ic || '#F6EAD6'));
  const p = P(u + .3, v + .3, z + .3); return s + glow(p[0], p[1], 26, 20, 'c', .45); }
function sandalye(u, v, c) { c = c || '#3A3238'; golge(u, v, .45, .45, .35); put(u + v + .45, kutu(u + .18, v + .18, .09, .09, 0, .42, '#2A2428') + kutu(u, v, .45, .45, .42, .07, c) + kutu(u, v, .45, .07, .49, .42, c)); }
function saksi(u, v, s, c) { s = s || 1; c = c || '#4E7A4A'; golge(u - .2, v - .2, .4, .4, .4); const p = P(u, v, 0); put(u + v + .1, g(p[0], p[1], pa('M-8 0l-2 -14h20l-2 14Z', '#C9B8A0') + el(0, -14, 10, 3.4, '#8A6A4A') + el(0, -34, 13, 18, dk(c, .12)) + el(-8, -26, 8, 13, c) + el(8, -38, 7, 12, lt(c, .12)) + el(1, -46, 6, 10, c), s)); }
function kanepe(u, v, w, d, c, yon) { golge(u, v, w, d, .45); put(u + v + (w + d) / 2, kutu(u, v, w, d, 0, .4, c) + (yon === 'U' ? kutu(u, v, .22, d, .4, .38, dk(c, .08)) : kutu(u, v, w, .22, .4, .38, dk(c, .08))) + kutu(u, v, yon === 'U' ? w : .18, yon === 'U' ? .18 : d, .4, .2, dk(c, .12)) + kutu(yon === 'U' ? u : u + w - .18, yon === 'U' ? v + d - .18 : v, yon === 'U' ? w : .18, yon === 'U' ? .18 : d, .4, .2, dk(c, .12))); }
function raf(tip, c0, a0, a1, h, pal, o) { o = o || {}; const dpt = .34, c = o.c || '#7A5238'; golge(tip === 'U' ? c0 : a0, tip === 'U' ? a0 : c0, tip === 'U' ? dpt : a1 - a0, tip === 'U' ? a1 - a0 : dpt, .4);
  let s = tip === 'U' ? kutu(c0, a0, dpt, a1 - a0, 0, h, c) : kutu(a0, c0, a1 - a0, dpt, 0, h, c); const rows = Math.round(h / .42);
  for (let j = 0; j < rows; j++) { const z0 = .08 + j * (h - .1) / rows, zh = (h - .1) / rows - .08; s += tip === 'U' ? panoU(c0 + dpt + .01, a0 + .06, a1 - .06, z0, z0 + zh, dk(c, .45)) : panoV(c0 + dpt + .01, a0 + .06, a1 - .06, z0, z0 + zh, dk(c, .45));
    for (let a = a0 + .1; a < a1 - .14; ) { const bw = o.kutu ? .32 : .07 + R() * .06, bh = zh * (o.kutu ? .7 : .6 + R() * .35); if (R() < (o.bos || .1)) { a += bw + .05; continue; } s += tip === 'U' ? panoU(c0 + dpt + .02, a, a + bw, z0, z0 + bh, pick(pal)) : panoV(c0 + dpt + .02, a, a + bw, z0, z0 + bh, pick(pal)); a += bw + (o.kutu ? .08 : .015); } }
  put(c0 + (a0 + a1) / 2 + .1, s); }
const hali = (u, v, w, d, c, c2) => { ZEM += fq(u, v, w, d, c) + fq(u + .18, v + .18, w - .36, d - .36, 'none', ' stroke="' + (c2 || lt(c, .4)) + '" stroke-width="2"') + fq(u, v, w, d, 'url(#doku)', ' opacity=".5"'); };
const lamba = (u, v, r) => { const p = P(u, v, 0); ISK += glow(p[0], p[1], (r || 3) * C * 1.3, (r || 3) * C * .65, 'w', .5); };
function direkTabela(u, v, t, o) { o = o || {}; const p = P(u, v, 0), w = t.length * 11.4 + 30; put(u + v + .1, rc(p[0] - 1.5, p[1] - 84, 3, 84, '#3A3034') + el(p[0], p[1], 9, 4, '#3A3034') + rc(p[0] - w / 2, p[1] - 112, w, 32, o.bg || '#2A2226', ' rx="6"') + rc(p[0] - w / 2, p[1] - 112, 7, 32, o.c || KIR, ' rx="3"') + tx(p[0] + 3, p[1] - 89.5, t, 19, KREM, ' class="fr" letter-spacing=".6"')); }
/* masa kümesi: nu×2 karşılıklı sıra */
function kume(u, v, n, o) { o = o || {}; const icl = o.ekr || ['#F6EAD6', '#DCEFE8', '#F2DCD0'];
  const otr = (uu, vv) => { if (R() < .88) { const t = R() < .5; insan(uu, vv, { poz: 'otur', ters: t, h: 62, golge: false, uzun: R() < .45 }); if (o.kulak) { const p = P(uu, vv, 0), hx = p[0] + (t ? -.6 : .6), hy = p[1] - 51; put(uu + vv + .21, pa('M' + f(hx - 5.6) + ' ' + f(hy + 1) + 'a5.6 5.6 0 0 1 11.2 0', null, ' stroke="#2A2428" stroke-width="1.8"') + rc(hx - 7, hy, 3, 5, '#2A2428', ' rx="1"') + rc(hx + 4, hy, 3, 5, '#2A2428', ' rx="1"') + ln(hx + (t ? -6 : 6), hy + 4, hx + (t ? -9 : 9), hy + 8, '#2A2428', 1.2)); } } };
  for (let i = 0; i < n; i++) { const du = u + i * 1.5;
    masa(du, v, 1.4, .75); masa(du, v + .78, 1.4, .75);
    put(du + v + 1.2, ekran(du + .45, v + .5, 'V', pick(icl)).replace(/ $/, '')); put(du + v + 1.7, ekran(du + .45, v + .82, 'V', '#2A2428'));
    sandalye(du + .5, v - .5, o.sc); sandalye(du + .5, v + 1.6, o.sc);
    otr(du + .72, v - .12); otr(du + .72, v + 1.95); } }


/* ================= ZEMİN ================= */
ZEM += fq(0, -2.7, U, V + 2.7, '#C9BFB4');
ZEM += fq(0, 0, U, V, '#B8AEA4') + fq(0, 0, U, V, 'url(#beton)');
const parke = (u, v, w, d, t) => { ZEM += fq(u, v, w, d, t === 2 ? '#8E5E3C' : '#C29A6A') + fq(u, v, w, d, 'url(#parke)'); };
[[0, 6, 6, 18], [6, 0, 12, 6], [28, 0, 7, 6.5], [35, 0, 7, 6], [42, 6, 6, 12], [36, 26, 12, 4], [21.5, 12.5, 7, 5], [16.5, 20, 11.1, 3.2]].forEach(r => parke(r[0], r[1], r[2], r[3], 1)); parke(18, 0, 10, 8, 2);
[9.2, 13.4, 17.6, 21.2].forEach(v => { parke(8.3, v - .7, 5.1, 3.1, 1); parke(29.7, v - .7, 5.1, 3.1, 1); if (v < 21) parke(35.9, v - .7, 5.2, 3.1, 1); });
ZEM += fq(0, 0, 6, 6, '#8A8480') + fq(0, 0, 6, 6, 'url(#beton)') + fq(17.5, 12.5, 4, 5, '#E6DCCC') + fq(17.5, 12.5, 4, 5, 'url(#karo)') + fq(0, 24, 6, 6, '#7A726E') + fq(0, 24, 6, 6, 'url(#beton)') + fq(42, 18, 6, 6, '#A8A09A') + fq(42, 18, 6, 6, 'url(#beton)') + fq(36.2, 8.4, 2.8, 2.8, '#5A5458');
ZEM += fq(6, -2.7, U - 6, 2.7, '#A8825A') + fq(6, -2.7, U - 6, 2.7, 'url(#deck)');
for (let u = 6.5; u < U - 3; u += 3) ZEM += q([P(u, 0), P(u + 2.2, 0), P(u + 3.8, 5.4), P(u + 1.6, 5.4)], '#FFC890', ' opacity=".15"');
function yeniSlot(u, v, n) { ZEM += fq(u, v, 6, 6, '#E9DCC8') + fq(u + .4, v + .4, 5.2, 5.2, 'none', ' stroke="#B88A5A" stroke-width="2.4" stroke-dasharray="9 7"');
  masa(u + 2.2, v + 2.2, 1.6, .8, '#D9C8A8'); sandalye(u + 2.8, v + 3.1, '#8A8480'); saksi(u + .8, v + .8, 1.1); B(u + 4.5, v + .7, .8, .8, 0, .5, '#C9925A');
  const p = P(u + 3, v + 4.7, 0), w = 196; put(u + v + 7.8, rc(p[0] - 1.5, p[1] - 86, 3, 86, '#3A3034') + el(p[0], p[1], 10, 4.4, '#3A3034') + rc(p[0] - w / 2, p[1] - 136, w, 54, KREM, ' rx="9" stroke="' + KIR + '" stroke-width="3"') + tx(p[0], p[1] - 112, 'YAKINDA', 19, KIR, ' class="an" letter-spacing="3"') + tx(p[0], p[1] - 92, 'Yeni proje · ' + n + '. yer', 15, '#3A2428', ' class="fr"')); lamba(u + 3, v + 3, 2.2); }

/* ================= ÇEVRE DUVARLARI ================= */
duvar('U', 0, 0, V, 3, '#E9DDCB'); duvar('V', 0, 0, 6, 3, '#E9DDCB');
duvar('V', 0, 6, 18, 3, 'cam', { op: .1 }); duvar('V', 0, 18, 28, 3, 'cam', { op: .1, kapi: [24.8, 26.2] }); duvar('V', 0, 28, U, 3, 'cam', { op: .1, kapi: [38, 40] });
for (let u = 6; u <= U; u += 3) put(u - .3, kutu(u - .06, -.06, .12, .12, 0, 3, '#3A3034'));
put(-1, q([P(6, 0, 3), P(U, 0, 3), P(U, 0, 3.12), P(6, 0, 3.12)], '#3A3034'));
put(-9, q([P(6, -2.7, 0), P(U, -2.7, 0), P(U, -2.7, 1.05), P(6, -2.7, 1.05)], '#CFEDEA', ' opacity=".18"') + '<polyline points="' + pp([P(6, -2.7, 1.05), P(U, -2.7, 1.05)]) + '" stroke="#E9E1D6" stroke-width="3"/>' + Array.from({ length: (U - 6) / 3 + 1 }, (_, i) => { const a = P(6 + i * 3, -2.7, 0), b = P(6 + i * 3, -2.7, 1.05); return ln(a[0], a[1], b[0], b[1], '#E9E1D6', 2); }).join(''));
put(U - 2.7 + .1, q([P(U, -2.7, 0), P(U, 0, 0), P(U, 0, 1.05), P(U, -2.7, 1.05)], '#CFEDEA', ' opacity=".2"') + '<polyline points="' + pp([P(U, -2.7, 1.05), P(U, 0, 1.05)]) + '" stroke="#E9E1D6" stroke-width="3"/>');
duvar('V', V, 0, U, .16, '#D9CDBC', { kapi: [28, 34], sup: false }); duvar('U', U, 0, V, .16, '#D9CDBC', { sup: false });
duvar('U', 12, 24, 30, 1.5, '#EFE4D2'); duvar('U', 18, 24, 30, 1.5, '#EFE4D2'); duvar('U', 24, 24, 30, 1.5, '#EFE4D2');
duvar('V', 24, 12, 18, 2.2, 'cam', { kapi: [14.3, 15.7], bant: 1 }); duvar('V', 24, 18, 24, 2.2, 'cam', { kapi: [20.3, 21.7], bant: 1 });
slotCiz(1); slotCiz(2);

/* ================= SOL SIRA: Fındık, Zamanname, LiD Koçu, Zarfla, Hazine ================= */
[6, 12, 18, 24].forEach(v => duvar('V', v, 0, 6, 1.5, '#EFE4D2'));
[[0, 6, 2], [6, 12, 9], [12, 18, 15], [18, 24, 21], [24, 30, 27]].forEach((r, i) => { duvar('U', 6, r[0], r[1], .16, '#D9CDBC', { kapi: [r[2] - 1, r[2] + 1], sup: false }); });
OFS(0, 0); /* Fındık film stüdyosu */
(function () { dek('U', 0, panoU(.03, .4, 4.4, .1, 2.8, '#4E9A62') + panoU(.03, .4, 4.4, .1, 2.8, 'url(#yz)')); ZEM += fq(0, .4, 1.6, 4, '#4E9A62') + fq(0, .4, 1.6, 4, 'url(#yz)', ' opacity=".6"');
  dek('V', 0, tabV(0, 2.5, 2.55, FN.yayin ? 'YAYINDA' : 'YAPIMDA', { bg: FN.yayin ? KIR : '#8A5A2A', fs: 16, cls: 'an', w: 1.9 }) + yaziV(2.35, .03, 1.6, 'Fındık’ın', 14, BORDO, 'fr') + yaziV(2.2, .03, 1.28, 'Masal Ormanı', 14, BORDO, 'fr') + (FN.satir ? yaziV(1.85, .03, 1.0, FN.satir, 8.5, '#5A3A28', 'fr') : ''));
  [[.9, 1.2], [.7, 3.6]].forEach(a => { const p = P(a[0], a[1], 0); golge(a[0] - .3, a[1] - .3, .6, .6, .4); put(a[0] + a[1], g(p[0], p[1], rc(-3, -34, 6, 34, '#7A4E32') + ci(0, -48, 20, '#3E7A4A') + ci(-11, -38, 13, '#356A40') + ci(12, -40, 13, '#4A8A54'))); });
  B(1.3, 2.1, .7, .7, 0, .8, '#3A2E38'); const s = P(1.65, 2.45, .8); put(4.3, g(s[0], s[1], '<path d="M8 -4C24 -6 26 -32 14 -36C7 -37 5 -29 10 -27" stroke="#B5642E" stroke-width="8" fill="none" stroke-linecap="round"/>' + el(0, -10, 8, 11, '#C8783A') + el(0, -7, 4.4, 6, '#F2D2B0') + ci(-1, -24, 7, '#C8783A') + pa('M-6 -29l-1 -6l4 3ZM1 -31l3 -5l2 6Z', '#C8783A')));
  insan(1.9, 3.2, { poz: 'isaret', ters: 1, ust: '#2A2428', uzun: 1 });
  [[1.05, .95], [2.8, 4.4]].forEach(a => { const p = P(a[0], a[1], 0); golge(a[0] - .3, a[1] - .3, .6, .6, .4); put(a[0] + a[1], rc(p[0] - 1.5, p[1] - 76, 3, 76, '#2A2428') + pa('M' + f(p[0] - 10) + ' ' + f(p[1]) + 'l10 -14l10 14', null, ' stroke="#2A2428" stroke-width="2"') + rc(p[0] - 17, p[1] - 108, 34, 34, '#FFF6E6', ' stroke="#2A2428" stroke-width="3"') + glow(p[0], p[1] - 90, 70, 60, 'c', .8)); });
  const k = P(3.7, 2.7, 0); golge(3.4, 2.4, .6, .6, .4); put(6.4, g(k[0], k[1], pa('M0 -44L-14 0M0 -44L14 0M0 -44V0', null, ' stroke="#2A2428" stroke-width="2.4"') + rc(-18, -62, 32, 20, '#2A2428', ' rx="3"') + rc(-30, -58, 13, 12, '#3A3034') + ci(11, -52, 2.4, '#FF4A3A', FN.canli ? ' class="rec"' : ''))); insan(4.2, 2.9, { poz: 'isaret', ters: 1, sapka: '#2A2428', ust: '#7A2E3A' });
  masa(3.6, 4.6, 1.6, .8); put(9.6, ekran(3.8, 4.7, 'V', '#4E9A62') + ekran(4.5, 4.7, 'V', '#F2DCD0')); sandalye(4.2, 5.4); insan(4.4, 5.75, { poz: 'otur', ters: 1, golge: false, h: 62 }); lamba(3, 3, 3); })();
OFS(0, .5); /* Zamanname */
(function () { raf('U', .03, 6.3, 10.8, 2.3, ['#7A2E3A', '#3E5A4A', '#B5644A', '#D9B26A', '#4A3A44', '#E9DCC4']); dek('U', 0, yaziU(.04, 8.55, 2.55, 'ZAMANNAME', 20, '#3A2018', 'sf', ' letter-spacing="4"') + (ZM.satir ? yaziU(.04, 8.55, 2.3, ZM.satir, 9.5, '#5A3A28', 'fr') : ''));
  raf('V', 6.03, .6, 3.4, 1.3, ['#7A2E3A', '#3E5A4A', '#D9B26A', '#E9DCC4']);
  hali(1.4, 7.4, 3.8, 3, '#7A2E3A', '#D9B26A'); masa(2, 8.2, 2.4, 1, '#6A3E26'); [2.4, 3.6].forEach(u => { const p = P(u, 8.7, .76); put(u + 8.9, rc(p[0] - 1.5, p[1] - 14, 3, 14, '#D9A64A') + rc(p[0] - 11, p[1] - 20, 22, 7, '#2E7A5E', ' rx="3.5"') + glow(p[0], p[1] - 6, 30, 16, 'w', .9)); });
  sandalye(2.4, 7.6); sandalye(3.6, 7.6); sandalye(3, 9.3); insan(2.6, 7.95, { poz: 'otur', golge: false, h: 62, sac: '#B8B0A8' }); insan(3.8, 7.95, { poz: 'otur', ters: 1, golge: false, h: 62, uzun: 1 }); insan(3.2, 9.7, { poz: 'otur', golge: false, h: 62 });
  B(4.6, 6.5, .9, .7, 0, .9, '#2A2428'); B(4.75, 6.6, .6, .5, .9, .5, '#4A4448', { g: 0 }); B(5.0, 9.9, .6, .6, 0, .5, '#FBF6EC'); lamba(3, 8.5, 2.6); })();
OFS(0, 1.5); /* LiD Koçu */
(function () { dek('U', 0, panoU(.03, 12.15, 15.35, .9, 2.3, '#8A6238') + panoU(.04, 12.27, 15.23, 1.0, 2.2, '#2E4A3E') + yaziU(.05, 13.75, 1.75, 'Sınav Hazırlık', 14, '#F2EEDC', 'el') + yaziU(.05, 13.75, 1.38, '33 soru · 60 dakika', 9.5, '#FFD98A', 'el') + panoU(.04, 15.6, 16.3, 1.3, 2.1, '#FBF6EC') + panoU(.05, 15.7, 16.2, 1.84, 1.98, '#1E1A1A') + panoU(.05, 15.7, 16.2, 1.7, 1.84, '#D0162A') + panoU(.05, 15.7, 16.2, 1.56, 1.7, '#E9B44C') + yaziU(.05, 13.75, 2.58, 'LiD Koçu', 20, BORDO, 'fr'));
  insan(1.1, 12.2, { poz: 'isaret', ust: '#7A2E3A' });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const u = 2.4 + r * 1.5, v = 11.8 + c * 1.35; masa(u, v, .6, 1, '#C9A27A'); sandalye(u + .8, v + .28, '#5A4A44'); insan(u + 1.1, v + .6, { poz: 'otur', ters: 1, golge: false, h: 60, uzun: (r + c) % 2 }); }
  saksi(5.5, 15.5); lamba(3, 13.5, 2.6); })();
OFS(0, 2.5); /* Zarfla */
(function () { raf('U', .03, 16.4, 19.6, 2.1, ['#FBF6EC', '#F2D8C0', '#F6E6B8', '#E9C8C0'], { c: '#8A5E3C', bos: .25 }); dek('U', 0, yaziU(.04, 18, 2.5, 'Zarfla', 22, KIR, 'fr') + yaziU(.04, 20.2, 2.0, 'Dijital', 12, '#7A4A3A', 'fr') + yaziU(.04, 20.2, 1.75, 'Davetiye', 12, '#7A4A3A', 'fr'));
  B(2.2, 17, .8, 3, 0, .95, '#9A6A44'); put(21.3, [0, 1, 2, 3].map(i => fq(2.3, 17.2 + i * .68, .5, .36, ['#FBF6EC', '#F6E6B8', '#F2D8D0', '#FBF6EC'][i], '', .96) + (() => { const p = P(2.55, 17.38 + i * .68, .96); return ci(p[0], p[1], 2.4, KIR); })()).join(''));
  insan(1.6, 18.2, { poz: 'dur', ust: KIR, uzun: 1 }); insan(3.6, 19.2, { poz: 'canta', ters: 1, sapka: KIR, ust: '#D9A64A', kutu: KIR });
  B(4.6, 16.4, .9, .9, 0, .6, '#C9925A'); B(4.75, 16.5, .6, .6, .6, .45, '#B8824A', { g: 0 }); B(5.1, 17.6, .6, .6, 0, .5, '#D9A66A'); saksi(5.5, 20.4); lamba(3, 18.5, 2.6);
  const a = P(.1, 16.3, 2.9), b = P(5.6, 16.3, 1.45); put(22.4, pa('M' + f(a[0]) + ' ' + f(a[1]) + 'Q' + f((a[0] + b[0]) / 2) + ' ' + f((a[1] + b[1]) / 2 + 26) + ' ' + f(b[0]) + ' ' + f(b[1]), null, ' stroke="#8A6238" stroke-width="1.2"') + [.2, .35, .5, .65, .8].map((t, i) => { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + 52 * t * (1 - t); return rc(x - 8, y, 16, 11, ['#FBF6EC', '#F6D8D0', '#F6E6B8'][i % 3]) + ci(x, y + 6, 2, KIR); }).join('')); })();
OFS(0, 3.5); /* Hazine / Kasa */
(function () { const c = P(.03, 23.5, 1.25); dek('U', 0, panoU(.03, 21.3, 25.7, 0, 3, '#6A6468') + panoU(.03, 21.3, 25.7, 0, 3, 'url(#yz)') + '<g transform="matrix(1,-.5,0,1,' + f(c[0]) + ',' + f(c[1]) + ')">' + ci(0, 0, 44, '#2A2428') + ci(0, 0, 38, '#A8ACB0') + ci(0, 0, 26, '#8A8E92') + [0, 60, 120].map(a => '<rect x="-3" y="-22" width="6" height="44" fill="#D9DDE0" transform="rotate(' + a + ')"/>').join('') + ci(0, 0, 6, '#D9A64A') + '</g>' + yaziU(.05, 23.5, 2.5, 'HAZİNE', 22, '#F2E6D0', 'an', ' letter-spacing="4"') + yaziU(.05, 23.5, .14, HZ.yazi, 15, '#FFF1D0', 'fr'));
  raf('V', 21.03, .5, 3.6, 1.3, ['#E9B44C', '#D9A040', '#F2C868'], { c: '#3A3034', kutu: 1, bos: .1 });
  masa(2.6, 23.4, 1.6, .8, '#5A3A28'); put(26.6, ekran(2.9, 23.5, 'V', '#F6EAD6') + [0, 1, 2].map(i => kutu(3.7 + i * .1, 23.6, .08, .2, .76, .08 + i * .06, '#E9B44C')).join('')); sandalye(3.1, 24.2); insan(3.3, 24.55, { poz: 'otur', golge: false, h: 62, ust: '#E9DCC4', sac: '#B8B0A8' });
  B(4.6, 21.6, .8, .6, 0, .5, '#C9A27A'); B(4.7, 22.4, .6, .5, 0, .4, '#C9A27A'); insan(4.9, 24.4, { poz: 'tasi', ters: 1, ust: '#7A2E3A', kutu: '#C9925A' }); lamba(3, 23.5, 2.4); })();

/* ================= ÜST SIRA: Arrowtile, Tidy Nook, Çay Ocağı, Dinlenme, Toplantı ================= */
OFS(0, 0); [12, 42].forEach(u => duvar('U', u, 0, 6, 1.5, '#EFE4D2')); duvar('U', 35, 0, 6.5, 2.2, '#EFE4D2'); duvar('U', 6, 0, 6, 3, '#E9DDCB', { kapi: [5, 6] }); /* Fındık stüdyosu kapısı: Arrowtile odasının köşesinden koridora */
duvar('V', 6, 6, 18, .16, '#D9CDBC', { sup: false }); duvar('V', 6, 35, 42, 2.2, 'cam', { kapi: [36, 37.4], bant: 1 }); duvar('V', 6, 42, 48, 2.2, 'cam', { kapi: [44.3, 45.7], bant: 1 }); slotCiz(0);
duvar('V', 12.5, 17.5, 28.5, 1.5, '#EFE4D2'); duvar('U', 17.5, 12.5, 17.5, 1.5, '#EFE4D2'); duvar('U', 21.5, 12.5, 17.5, 1.5, '#EFE4D2');
OFS(0, .5); /* Arrowtile */
(function () { const oc = [KIR, '#D9A64A', '#2E7A70', '#C8703A', '#F2E6D0']; let s = panoU(6.03, .5, 3.9, .8, 2.7, '#3A2E34');
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { if ((i * 5 + j * 3) % 9 === 0) continue; const v = .68 + i * .46, z = .95 + j * .43, c = oc[(i * 2 + j * 3) % 5], p = P(6.04, v + .19, z + .19); s += panoU(6.04, v, v + .38, z, z + .38, c) + '<g transform="matrix(1,-.5,0,1,' + f(p[0]) + ',' + f(p[1]) + ') rotate(' + [0, 90, 180, 270][(i + j * 3 + i * j) % 4] + ')"><path d="M0 -5L4.6 0H1.8V5H-1.8V0H-4.6Z" fill="' + (c === '#F2E6D0' ? KIR : '#FFF6E6') + '"/></g>'; }
  dek('U', 6, s + yaziU(6.04, 2.25, 2.76, 'Arrowtile', 13, KIR, 'fr'));
  kume(7.6, 1.6, 2, { ekr: ['#F2DCD0', '#DCEFE8'] }); B(10.9, .5, .7, .7, 0, 1.7, '#7A2E3A'); const p = P(11.6, .85, 1.2); put(12.6, panoU(11.61, .58, 1.12, 1.0, 1.5, '#2E7A70') + glow(p[0], p[1], 26, 24, 't', .6)); insan(11.2, 1.7, { poz: 'dur', ters: 1, ust: '#2E7A70' }); saksi(11.4, 4.4); lamba(9, 2.5, 2.6); })();
OFS(0, .5); /* Tidy Nook */
(function () { raf('U', 12.03, .5, 3.2, 1.45, ['#E9DCC4', '#C8A27A', '#8AA08A', '#D9B8A0', '#B5644A', '#F2E6D0'], { kutu: 1, c: '#B88A5A', bos: 0 }); dek('U', 12, yaziU(12.04, 4.1, 1.05, 'Tidy Nook', 15, '#5A6A4A', 'fr'));
  hali(13.8, 1.4, 3.6, 2.8, '#CDD6BE', '#8AA08A'); kanepe(14.2, .5, 2.4, .9, '#C8755A'); insan(15.0, 1.6, { poz: 'otur', golge: false, h: 62, ust: '#7A8A5A' });
  B(14.9, 2.4, 1, .7, 0, .38, '#B88A5A'); masa(16.2, 3.2, 1.4, .8); put(20.5, ekran(16.6, 3.3, 'V', '#DCEFE8')); sandalye(16.7, 4); insan(16.9, 4.4, { poz: 'otur', ters: 1, golge: false, h: 62, uzun: 1 });
  insan(13.2, 3, { poz: 'uzan', ust: '#D9A27A', uzun: 1 }); saksi(17.5, .6, 1.2, '#5E8A5A'); saksi(13.4, 4.4); lamba(15, 2.5, 2.6); })();
OFS(-.5, 12.5); /* Çay Ocağı */
(function () { B(18.2, .4, .75, 3.6, 0, .95, '#5A3A28'); put(20.2, fq(18.16, .36, .83, 3.68, '#E6DACA', '', .96));
  const sm = P(18.55, 1.1, .97); put(20.6, g(sm[0], sm[1], rc(-9, -24, 18, 24, '#D9A64A', ' rx="4"') + rc(-9, -24, 6, 24, '#FFF1C0', ' rx="3" opacity=".5"') + rc(-6, -36, 12, 13, '#C9963A', ' rx="3"') + rc(-12, -10, 4, 4, '#8A6420') + pa('M0 -36q-4 -10 2 -18q4 -8 -1 -14', null, ' class="buhar b0" stroke="#FFF6E6" stroke-width="3" opacity=".55" stroke-linecap="round"')));
  const tp = P(18.55, 2.3, .97); put(21.2, el(tp[0], tp[1], 17, 8, '#C9CDD0') + [[-8, -1], [0, 2], [8, -1], [-3, -4], [5, -4]].map((d, di) => rc(tp[0] + d[0] - 2.2, tp[1] + d[1] - 9, 4.4, 9, '#B5341E', ' rx="2"') + rc(tp[0] + d[0] - 2.2, tp[1] + d[1] - 9, 4.4, 2, '#FFE9D0', ' opacity=".7"') + (di % 2 === 0 ? bh(tp[0] + d[0], tp[1] + d[1] - 10, di) : '')).join(''));
  put(21.9, kutu(18.3, 3.2, .5, .5, .97, .3, '#2A2428') + kutu(18.3, 4.1, .7, .7, 0, 1.6, '#D9D2CA')); golge(18.3, 4.1, .7, .7);
  dek('U', 18, tabU(18.03, 2.4, 1.15, 'ÇAY OCAĞI', { bg: '#7A2E3A', fs: 14, cls: 'an', w: 2.2 }));
  insan(19.3, 1.4, { poz: 'dur', ters: 1, ust: '#F2E6D0', alt: '#2A2428' }); [[20.4, 2.2], [20.6, 3.6]].forEach(a => { const p = P(a[0], a[1], 0); golge(a[0] - .3, a[1] - .3, .6, .6, .4); put(a[0] + a[1], rc(p[0] - 1.5, p[1] - 30, 3, 30, '#2A2428') + el(p[0], p[1], 9, 4, '#2A2428') + el(p[0], p[1] - 31, 18, 8, '#E9DCC4') + rc(p[0] - 6, p[1] - 41, 4, 8, '#B5341E', ' rx="2"') + rc(p[0] + 3, p[1] - 39, 4, 8, '#B5341E', ' rx="2"')); });
  insan(20.9, 2.6, { poz: 'dur', ters: 1, uzun: 1 }); insan(20.0, 3.9, { poz: 'dur' }); lamba(20, 2.5, 2.2); })();
OFS(-.5, 12.5); /* Dinlenme alanı */
(function () { hali(23, 1, 4, 3.2, '#2E7A70', '#BFE6DC'); kanepe(23.2, .5, 2.6, .9, '#B5644A'); kanepe(22.3, 1.6, .9, 2.2, '#D9B26A', 'U');
  B(24, 2, 1.1, .8, 0, .36, '#8A5A3C'); insan(24, 1.6, { poz: 'otur', golge: false, h: 62 }); insan(25.2, 1.6, { poz: 'otur', ters: 1, golge: false, h: 62, uzun: 1 });
  [[25.6, 3.2, '#C8372D'], [24.4, 3.6, '#E9DCC4']].forEach(a => { const p = P(a[0], a[1], 0); golge(a[0] - .4, a[1] - .4, .8, .8, .45); put(a[0] + a[1], el(p[0], p[1] - 9, 24, 15, dk(a[2], .12)) + el(p[0] - 3, p[1] - 14, 18, 10, a[2])); }); insan(25.7, 3.3, { poz: 'otur', golge: false, h: 60, z: .2, ust: '#4A6A6A' });
  /* langırt */
  golge(27, 1.4, 1.2, 2, .5); put(27 + 1.4 + 1.6, kutu(27.1, 1.5, .1, .1, 0, .7, '#3A3034') + kutu(28, 1.5, .1, .1, 0, .7, '#3A3034') + kutu(27.1, 3.2, .1, .1, 0, .7, '#3A3034') + kutu(28, 3.2, .1, .1, 0, .7, '#3A3034') + kutu(27, 1.4, 1.2, 2, .7, .22, '#7A4E32') + fq(27.1, 1.5, 1, 1.8, '#3E8A5A', '', .93) + [1.8, 2.2, 2.6, 3.0].map((v, i) => { const a = P(26.8, v, 1.0), b = P(28.4, v, 1.0); return ln(a[0], a[1], b[0], b[1], '#C9CDD0', 2) + [27.3, 27.6, 27.9].map(u => { const p = P(u, v, 1.0); return rc(p[0] - 2, p[1] - 3, 4, 9, i % 2 ? KIR : '#F2E6D0', ' rx="1.5"'); }).join(''); }).join(''));
  insan(26.6, 2.3, { poz: 'isaret', ust: '#C8703A' }); insan(28.7, 2.7, { poz: 'isaret', ters: 1, ust: '#7A2E3A', uzun: 1 });
  dek('U', 22, tabU(22.03, 3.15, 1.2, 'Dinlenme Alanı', { bg: '#2E5A54', fs: 12, w: 2.95 })); saksi(28.6, .6, 1.3); saksi(22.5, 4.5, 1.1, '#5E8A5A'); lamba(25, 2.5, 3); })();
OFS(6, 1); /* Toplantı odası */
(function () { golge(30.4, 1.6, 4.6, 1.5, .5); put(30.4 + 1.6 + 3, kutu(31, 2, .2, .7, 0, .7, '#3A3034') + kutu(34.2, 2, .2, .7, 0, .7, '#3A3034') + kutu(30.4, 1.6, 4.6, 1.5, .7, .07, '#7A5238'));
  for (let i = 0; i < 4; i++) { sandalye(30.8 + i * 1.1, 1.0); sandalye(30.8 + i * 1.1, 3.2); if (i !== 2) insan(31.0 + i * 1.1, 1.38, { poz: 'otur', golge: false, h: 62, ters: i % 2, uzun: i === 1 }); if (i !== 0) insan(31.0 + i * 1.1, 3.6, { poz: 'otur', golge: false, h: 62, ters: i % 2 }); }
  dek('U', 29, panoU(29.03, 1.5, 4.1, .7, 1.48, '#1E1A1E') + panoU(29.04, 1.6, 4.0, .78, 1.42, '#F6EAD6') + [0, 1, 2, 3].map(i => panoU(29.05, 1.8 + i * .5, 2.1 + i * .5, .85, .95 + ((i * 3) % 4) * .12, [KIR, '#2E7A70', '#D9A64A', '#C8703A'][i])).join('') + yaziU(29.05, 2.8, 1.26, 'Haftalık Rapor', 8.5, '#3A2428', 'fr'));
  put(29 + 5.1, yaziV(33.4, 5.02, 1.0, 'Toplantı Odası', 17, '#3A2428', 'fr')); insan(30.0, 2.6, { poz: 'isaret', ust: '#3A2E38' }); saksi(35.4, .6, 1.2); lamba(32.5, 2.5, 3); })();

/* ================= SAĞ SIRA: Miyo, Bereket, Mozaik ================= */
OFS(0, 0); duvar('U', 42, 6, 12, 1.5, '#EFE4D2', { kapi: [6.3, 7.5] }); duvar('U', 42, 12, 18, 1.5, '#EFE4D2', { kapi: [15.3, 16.7] }); duvar('U', 42, 18, 24, 1.5, '#EFE4D2', { kapi: [22.8, 23.9] }); [12, 18, 24].forEach(v => duvar('V', v, 42, 48, 1.5, '#EFE4D2'));
/* (kapı boşlukları: Bereket ve Mozaik) */
OFS(12, 1); (function () { /* Miyo */ dek('U', 30, tabU(30.03, 8.2, 1.05, 'Miyo', { bg: KIR, fs: 15, w: 1.3 }) + panoU(30.03, 9.5, 10.5, .5, 1.3, '#FBF6EC') + (() => { const p = P(30.04, 10, .9); return '<g transform="matrix(1,-.5,0,1,' + f(p[0]) + ',' + f(p[1]) + ')" fill="none" stroke="#E9963A" stroke-width="2" stroke-linecap="round"><path d="M-7 9q-3 -12 5 -13q9 0 7 13Z"/><circle cx="-1" cy="-7" r="4.4"/><path d="M-4 -10l-1 -4l3 2M1 -11l2 -3l1 4"/></g>'; })());
  const t = P(31, 6, 0); golge(30.6, 5.6, .9, .9); put(37.2, g(t[0], t[1], rc(-4, -84, 8, 84, '#C9A27A') + rc(-18, -4, 36, 5, '#E9DCC4') + rc(-20, -48, 30, 5, '#E9DCC4', ' rx="2"') + rc(-12, -88, 32, 6, '#E9DCC4', ' rx="2"') + kedi(4, -88, .62, '#D98A4A', 'uyu') + kedi(-8, -48, .5, '#E9DCC4', 'otur', 1)));
  hali(32, 6.4, 3, 3, '#F0C4A8', '#C8553A'); masa(32.6, 7.4, 1.6, .8); put(41.4, ekran(33, 7.5, 'V', '#F2DCD0')); const kd = P(33.8, 7.8, .77); put(41.9, kedi(kd[0], kd[1], .55, '#8A8480', 'uyu')); sandalye(33.1, 8.2); insan(33.3, 8.55, { poz: 'otur', golge: false, h: 62, uzun: 1, ust: '#7A2E3A' });
  const k2 = P(34.6, 9.6, 0), k3 = P(31.6, 9.8, 0); put(44.2, kedi(k2[0], k2[1], .6, '#3A3034', 'yuru')); put(41.4, kedi(k3[0], k3[1], .6, '#D98A4A', 'otur')); insan(35, 6.6, { poz: 'isaret', ters: 1, h: 48, ust: '#D9A64A', uzun: 1 }); saksi(35.4, 10.3); lamba(33, 8, 2.6); })();
(function () { /* Bereket */ dek('U', 30, tabU(30.03, 12.3, 1.05, 'Bereket', { bg: '#4E7A4A', fs: 14, w: 1.7 }));
  for (let i = 0; i < 3; i++) { const u = 31 + i * 1.6; golge(u, 11.5, 1.1, .6); put(u + 11.5 + .9, kutu(u, 11.5, 1.1, .6, 0, .12, '#8A5A3C') + [0, 1, 2].map(j => kutu(u, 11.5, 1.1, .6, .5 + j * .6, .1, '#E9DCC4') + Array.from({ length: 5 }, (_, q2) => { const p = P(u + .15 + q2 * .2, 11.8, .6 + j * .6); return el(p[0], p[1] - 6, 6, 8, pick(['#4E8A4A', '#5E9A54', '#3E7A44'])) + (q2 % 2 ? ci(p[0], p[1] - 9, 2, '#D9483A') : ''); }).join('')).join('') + kutu(u, 11.5, .06, .6, 0, 1.9, '#C9CDD0') + kutu(u + 1.04, 11.5, .06, .6, 0, 1.9, '#C9CDD0') + (() => { const p = P(u + .55, 11.8, 1.95); return glow(p[0], p[1] + 30, 40, 44, 'c', .35); })()); }
  B(31, 15.6, .8, .6, 0, .4, '#C9925A'); put(47.6, [0, 1, 2].map(i => { const p = P(31.2 + i * .2, 15.9, .42); return ci(p[0], p[1], 5, i % 2 ? '#D9483A' : '#E9963A'); }).join('')); B(32, 15.8, .7, .5, 0, .35, '#C9925A');
  masa(33.6, 14, 1.6, .8); put(48.2, ekran(34, 14.1, 'V', '#DCEFE8')); sandalye(34.1, 14.8); insan(34.3, 15.15, { poz: 'otur', golge: false, h: 62, ust: '#C8703A' }); insan(32.4, 13.2, { poz: 'isaret', sapka: '#E9DCC4', ust: '#5E7F4E' }); lamba(33, 14, 2.6); })();
(function () { /* Mozaik: tadilat */ const mc = [KIR, '#D9A64A', '#2E7A70', '#C8703A', '#F2E6D0', '#7A2E3A']; let s = '';
  for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { if (TAD && i + (4 - j) * 1.3 > 7 + ((i * 7 + j * 3) % 3)) continue; s += panoU(30.03, 17.5 + i * .3, 17.76 + i * .3, .2 + j * .26, .43 + j * .26, mc[(i * 5 + j * 3) % 6]); }
  dek('U', 30, s + tabU(30.03, 20.9, 1.05, 'Mozaik', { bg: '#8A5A2A', fs: 13, w: 1.5 }) + (TAD ? tabU(30.03, 23.05, 1.05, 'TADİLAT', { bg: KIR, fs: 10, w: 1.5 }) : ''));
  const l = P(31.3, 19.2, 0); if (TAD) golge(31, 18.9, .7, .7); if (TAD) put(50.6, g(l[0], l[1], pa('M-12 0L-4 -76M14 0L6 -76', null, ' stroke="#C9925A" stroke-width="3.4"') + [16, 32, 48, 64].map(d => ln(-10 + d * .1, -d, 12 - d * .1, -d, '#C9925A', 3)).join(''))); insan(31.6, 19.3, { hayalet: !TAD, poz: 'uzan', ters: 1, sapka: '#E9963A', ust: '#E9DCC4', z: .6, golge: false });
  put(30 + 21.5, q([P(33, 17.1, 0), P(35.6, 17.1, 0), P(35.6, 17.1, 2.2), P(33, 17.1, 2.2)], '#F6F2EA', ' opacity=".4"') + [33.6, 34.2, 34.8].map(u => { const a = P(u, 17.1, 2.2), b = P(u - .1, 17.1, 0); return ln(a[0], a[1], b[0], b[1], '#fff', 1.4, ' opacity=".5"'); }).join(''));
  B(33.2, 18.4, .8, .8, 0, .5, '#C9925A'); B(33.3, 18.5, .6, .6, .5, .4, '#B8824A', { g: 0 }); B(34.4, 20.2, 1, .6, 0, .3, '#D9D2CA'); if (TAD) [[32.4, 20.6, KIR], [32.9, 20.9, '#2E7A70']].forEach(a => { const p = P(a[0], a[1], 0); put(a[0] + a[1], pa('M' + f(p[0] - 7) + ' ' + f(p[1]) + 'l-1 -13h16l-1 13Z', a[2]) + el(p[0], p[1] - 13, 8, 3, '#F2E6D0')); });
  insan(34.6, 19, { hayalet: !TAD, poz: 'tasi', ters: 1, sapka: '#E9963A', ust: '#C8703A', kutu: '#8A8480' }); const tp = P(35.2, 21.2, 0); if (TAD) put(56.5, pa('M' + f(tp[0] - 7) + ' ' + f(tp[1]) + 'l7 -22l7 22Z', '#E9963A') + rc(tp[0] - 4, tp[1] - 12, 8, 3.4, '#F2E6D0')); lamba(33, 19.5, 2.2); })();

/* ================= KARŞILAMA (Demir Games Studio) ================= */
OFS(12, 4); duvar('V', 22, 24, 36, 2.9, '#3A2428', { kapi: [24, 25.6] }); duvar('U', 24, 22, 26, .16, '#D9CDBC', { sup: false });
(function () { const p = P(30.5, 22.03, 1.5); dek('V', 22, yaziV(31.6, 22.03, 2.1, 'DEMİR GAMES STUDIO', 20, '#E9C27A', 'sf', ' letter-spacing="3"') + '<g transform="matrix(1,.5,0,1,' + f(P(26.3, 22.03, 2.25)[0]) + ',' + f(P(26.3, 22.03, 2.25)[1]) + ')">' + pa('M0 -22L20 0L0 22L-20 0Z', '#FDB912') + pa('M0 -22L20 0L0 22L-20 0Z', null, ' stroke="#C8102E" stroke-width="3"') + '<text y="5" text-anchor="middle" font-size="12" fill="#2A2224" class="fr">DGS</text></g>' + yaziV(31.6, 22.03, 1.6, 'Hoş geldiniz', 16, '#F2E6D0', 'sf', ' font-style="italic"') + glow(p[0], p[1], 260, 80, 'w', .35));
  golge(28.2, 23.2, 3, .8); put(28.2 + 23.2 + 2, kutu(28.2, 23.2, 3, .8, 0, 1.0, '#7A5238') + fq(28.15, 23.15, 3.1, .9, '#E6DACA', '', 1.02) + panoV(24.01, 28.3, 31.1, .12, .9, '#5A3A28') + yaziV(29.7, 24.01, .42, 'Karşılama', 13, '#E9C27A', 'sf'));
  insan(29.2, 23.05, { poz: 'dur', ust: KIR, uzun: 1, golge: false }); insan(30.4, 23.05, { poz: 'dur', ust: '#3A2E38', golge: false });
  hali(32.4, 23, 3.2, 2.6, '#7A2E3A', '#E9C27A'); kanepe(32.6, 23.1, .9, 2.2, '#4A5A52', 'U'); insan(33.2, 23.9, { poz: 'otur', golge: false, h: 62, uzun: 1 }); insan(33.2, 24.8, { poz: 'otur', golge: false, h: 62 }); B(34.2, 23.8, .8, .8, 0, .36, '#8A5A3C');
  insan(29.8, 25.2, { poz: 'canta', ters: 1, ust: '#D9B26A' }); insan(30.9, 25.4, { poz: 'dur', ters: 1, ust: '#4A6A6A', uzun: 1 }); saksi(35.4, 22.6, 1.4); saksi(26.2, 22.6, 1.4); ZEM += fq(29, 25.2, 2, .8, '#3A2428'); lamba(30, 24, 3.4); })();

/* ================= MERKEZ: CEO + GENEL MÜDÜR ================= */
OFS(0, 0); duvar('U', 18, 0, 8, 2.4, '#8A5E3C'); duvar('V', 8, 18, 28, 2.4, 'cam', { bant: 1, kapi: [22.3, 23.7] }); duvar('U', 28, 0, 8, 2.4, 'cam', { bant: 1, kapi: [5, 6.4] }); duvar('V', 6.5, 28, 35, 2.4, 'cam', { bant: 1, kapi: [30.4, 31.8] }); OFS(4, -8.2);
(function () { /* CEO odası */
  /* ahşap duvar: çerçeveli sarı-kırmızı atkı + kitaplık + ödüller */
  const fr = P(14.03, 11.2, 1.55); dek('U', 14, panoU(14.03, 10.2, 12.2, 1.15, 1.95, '#2A2024') + panoU(14.04, 10.28, 12.12, 1.22, 1.88, '#F6EEDE') + panoU(14.05, 10.4, 12, 1.42, 1.56, '#A90432') + panoU(14.05, 10.4, 12, 1.56, 1.7, '#FDB912') + panoU(14.05, 10.4, 12, 1.28, 1.42, '#FDB912') + [10.4, 10.48, 11.92, 11.84].map(v => panoU(14.05, v, v + .05, 1.24, 1.74, '#F6EEDE')).join('') + glow(fr[0], fr[1], 70, 40, 'w', .35));
  raf('U', 14.03, 12.6, 14.7, 1.9, ['#7A2E3A', '#3E5A4A', '#D9B26A', '#E9DCC4', '#C8102E'], { c: '#6A4028' }); raf('U', 14.03, 9.3, 9.9, 1.1, ['#E9B44C', '#E9DCC4'], { c: '#6A4028', kutu: 1 });
  hali(15.2, 10, 4.2, 4.2, '#7A1A24', '#E9C27A');
  /* yönetici masası (L) */
  golge(15.6, 11.2, 3.4, 1.2, .55); put(16 + 11.2 + 2.2, kutu(15.7, 11.3, .12, 1, 0, .72, '#4A2A1E') + kutu(18.8, 11.3, .12, 1, 0, .72, '#4A2A1E') + panoV(12.25, 15.7, 18.9, .1, .72, '#5A3424') + kutu(15.6, 11.2, 3.4, 1.2, .72, .07, '#6E4028') +
    ekran(16.5, 11.3, 'V', '#F6EAD6') + ekran(17.2, 11.3, 'V', '#DCEFE8') +
    /* isimlik */ (() => { const a = P(17.3, 12.34, .8); return panoV(12.36, 15.75, 18.85, .8, 1.04, '#E9C27A') + panoV(12.37, 15.8, 18.8, .83, 1.01, '#2A2024') + yaziV(17.3, 12.38, .865, 'CEO · Tuncay Demir', 9.4, '#E9C27A', 'sf'); })() +
    /* çay bardağı + telefon + minik bayrak */ (() => { const p = P(18.2, 12, .8); return el(p[0], p[1], 7, 3.4, '#F6EEDE') + rc(p[0] - 2.4, p[1] - 9, 4.8, 9, '#B5341E', ' rx="2"') + bh(p[0], p[1] - 10, 1); })() + (() => { const p = P(16.25, 12.1, .8); return rc(p[0] - 1, p[1] - 22, 2, 22, '#D9C8A0') + rc(p[0] + 1, p[1] - 22, 13, 9, '#E30A17') + ci(p[0] + 6, p[1] - 17.5, 2.4, '#fff') + ci(p[0] + 6.8, p[1] - 17.5, 1.9, '#E30A17'); })());
  /* CEO: masasında, 3/4 arkadan */
  golge(16.9, 10.3, .8, .8, .4); put(17.3 + 10.7 + .2, kutu(17.0, 10.35, .75, .7, .42, .1, '#5A1E1A') + kutu(17.0, 10.25, .75, .12, .52, .95, '#5A1E1A'));
  insan(17.4, 11.0, { poz: 'otur', ters: 1, golge: false, h: 70, ust: '#2E2A30', alt: '#2A2428', sac: '#2A1A16', ten: TEN[1], erkek: 1 });
  /* misafir koltukları + sehpa */
  sandalye(16.6, 13); sandalye(17.8, 13); insan(18.05, 13.4, { poz: 'otur', golge: false, h: 62, ters: 1, uzun: 1, ust: '#C8703A' });
  saksi(19.4, 9.5, 1.3);
  if (0) put(15 + 15.4, yaziV(15.4, 15.02, 1.07, 'CEO', 13, '#3A2428', 'an', ' letter-spacing="2"')); lamba(17, 12, 3.2); })();
if (0) (function () { /* Genel Müdür odası */
  hali(20.8, 10.2, 3.6, 3.8, '#2E5A54', '#BFE6DC');
  golge(21.4, 11.2, 2.2, 1.1, .55); put(21.4 + 11.2 + 2, kutu(21.5, 11.3, .12, .9, 0, .72, '#5A3A28') + kutu(23.4, 11.3, .12, .9, 0, .72, '#5A3A28') + panoV(12.15, 21.5, 23.5, .1, .72, '#7A5238') + kutu(21.4, 11.2, 2.2, 1.1, .72, .07, '#B88A5A') + ekran(21.8, 11.3, 'V', '#F6EAD6') + ekran(22.5, 11.3, 'V', '#F2DCD0') + panoV(12.26, 21.5, 23.5, .8, 1.04, '#E9C27A') + panoV(12.27, 21.55, 23.45, .83, 1.01, '#2A2024') + yaziV(22.5, 12.28, .865, 'Genel Müdür', 9.4, '#E9C27A', 'sf'));
  golge(22.2, 10.3, .8, .8, .4); put(22.6 + 10.7 + .2, kutu(22.3, 10.4, .6, .6, .42, .08, '#3A3238') + kutu(22.3, 10.3, .6, .1, .5, .66, '#3A3238'));
  insan(22.6, 11.0, { poz: 'otur', golge: false, h: 68, ust: '#C8703A', alt: '#3A2E38', sac: '#5A3424', ten: TEN[2] });
  /* görev panosu (cam duvarda değil; ayaklı) */
  golge(24, 13, .2, 1.6, .4); put(24 + 13.8 + .3, kutu(24.2, 13, .06, 1.6, .5, 1.3, '#FBF6EC') + [0, 1, 2, 3, 4, 5].map(i => panoU(24.27, 13.12 + (i % 3) * .5, 13.5 + (i % 3) * .5, 1.25 - Math.floor(i / 3) * .42 + .05, 1.25 - Math.floor(i / 3) * .42 + .38, ['#F6D8D0', '#DCEFE8', '#F6E6B8', '#DCEFE8', '#F6E6B8', '#F6D8D0'][i])).join('') + kutu(24.2, 13.1, .06, .06, 0, .5, '#3A3034') + kutu(24.2, 14.4, .06, .06, 0, .5, '#3A3034'));
  sandalye(21.9, 12.9); insan(22.1, 13.3, { poz: 'otur', golge: false, h: 62, ters: 1, ust: '#2E7A70' }); saksi(24.5, 9.5, 1.2); saksi(20.6, 14.5, 1.0, '#5E8A5A');
  put(20 + 15.4 + 2.6, yaziV(22.4, 15.02, 1.07, 'Genel Müdür', 12, '#3A2428', 'fr')); lamba(22.5, 12, 2.8); })();

/* ================= EKİP BÖLGELERİ ================= */
OFS(1.2, 1.6); kume(7.4, 7.6, 3); direkTabela(7, 6.9, 'ARAŞTIRMA', { c: '#2E7A70' }); lamba(9.5, 8.5, 3); saksi(12.3, 6.9);
OFS(1.2, 0); kume(7.4, 13.4, 3, { ekr: ['#F2DCD0', '#F6D8D0', '#DCEFE8'] }); direkTabela(7, 12.7, 'TASARIM', { c: '#C8703A' }); lamba(9.5, 14.3, 3);
(function () { const p = P(12.3, 14.2, 0); golge(12, 13.6, .5, 1.2, .4); put(12.3 + 14.8, kutu(12.2, 13.6, .08, 1.3, .5, 1.3, '#FBF6EC') + [0, 1, 2, 3].map(i => panoU(12.29, 13.72 + (i % 2) * .6, 14.2 + (i % 2) * .6, 1.2 - Math.floor(i / 2) * .5, 1.6 - Math.floor(i / 2) * .5, [KIR, '#D9A64A', '#2E7A70', '#F0C4A8'][i])).join('')); insan(12.8, 14.6, { poz: 'isaret', ters: 1, uzun: 1, ust: '#C8703A' }); })();
OFS(2.6, 3.4); kume(14.2, 17.2, 7, { ekr: ['#2A2428', '#DCEFE8', '#F6EAD6', '#2E3A38'] }); direkTabela(13.7, 16.5, 'YAZILIM', { c: KIR }); lamba(17, 18, 3.4); lamba(22, 18, 3.4);
OFS(4, 2.2); kume(26, 7, 2); direkTabela(25.7, 6.4, 'SİSTEM GÜVENLİĞİ', { c: '#7A2E3A' }); lamba(27.5, 8, 2.4); B(29.1, 6.6, .6, .8, 0, 1.9, '#2A2428'); (function () { const p = P(29.72, 7, 1); put(36.9, [0, 1, 2, 3, 4].map(i => panoU(29.71, 6.7, 7.3, .3 + i * .3, .34 + i * .3, i % 2 ? '#7FE0D0' : '#E9963A', ' class="led l' + (i % 3) + '"')).join('') + glow(p[0], p[1], 20, 40, 't', .4)); })();
OFS(4, 1.4); kume(26, 12, 2, { ekr: ['#F6EAD6', '#DCEFE8'] }); direkTabela(25.7, 11.4, 'TEST', { c: '#D9A64A' }); lamba(27.5, 13, 2.4); if (0) (function () { masa(26.2, 14.6, 2.4, .7, '#C9A27A'); put(26.2 + 14.6 + 1.7, [0, 1, 2, 3, 4].map(i => { const p = P(26.5 + i * .44, 14.95, .78); return rc(p[0] - 5, p[1] - 14, 10, 16, '#2A2428', ' rx="2.4"') + rc(p[0] - 4, p[1] - 12.4, 8, 12, pick(['#F2DCD0', '#DCEFE8', '#F6E6B8']), ' rx="1"'); }).join('')); insan(27.4, 15.7, { poz: 'dur', ters: 1, ust: '#4A6A6A' }); })();
OFS(16.6, -1); kume(13.4, 22.2, 3, { ekr: ['#F6EAD6', '#F6E6B8'] }); direkTabela(13, 21.6, 'FİNANS', { c: '#D9A64A' }); lamba(15.5, 23, 3);
OFS(1.4, -1); kume(7.2, 22.2, 2, { ekr: ['#F2DCD0', '#F6EAD6'] }); direkTabela(6.9, 21.6, 'İNSAN KAYNAKLARI', { c: '#2E7A70' }); lamba(8.5, 23, 2.6); kanepe(10.6, 22.2, .9, 2, '#8AA08A', 'U'); insan(11.2, 23, { poz: 'otur', golge: false, h: 62, uzun: 1 }); insan(11.8, 23.6, { poz: 'otur', ters: 1, golge: false, h: 62 });
OFS(0, 0); if (0) raf('V', 20.9, 20.2, 23.4, 1.2, ['#E9DCC4', '#C8A27A', '#7A2E3A', '#3E5A4A', '#D9B26A'], { c: '#B88A5A' });
[[6.6, 6.7], [14.3, 12.6], [15.2, 23.4], [28.9, 9], [35.2, 7.4], [29, 23.6], [7, 23.4], [41.3, 24.7], [24.7, 24.7], [35.3, 29.3], [16.4, 16.8], [29.2, 18.8], [36.6, 21.6], [39.4, 22.6]].forEach((a, i) => saksi(a[0], a[1], 1.2 + (i % 2) * .2, i % 2 ? '#5E8A5A' : '#4E7A4A'));
/* yazıcı / su sebili / dolap adası */
OFS(-5.2, 2.9); B(19.4, 6.4, 1.2, .7, 0, .9, '#D9D2CA'); B(19.6, 6.5, .8, .5, .9, .25, '#B8B0A8', { g: 0 }); B(21, 6.4, .5, .5, 0, 1.2, '#CFEDEA'); B(22, 6.4, 2.4, .6, 0, 1.1, '#B88A5A');


/* ================= CEO ODASI EKLERİ (en gösterişli oda) ================= */
OFS(0, 0);
(function () { hali(24.1, .8, 3.6, 3.5, '#3A2A24', '#E9C27A');
  kanepe(24.5, 1, 2.8, 1, '#6E2A22'); put(24.5 + 1 + 1.95, Array.from({ length: 6 }, (_, i) => { const p = P(24.78 + i * .45, 1.23, .62); return ci(p[0], p[1], 1.5, '#3A1410'); }).join('') + Array.from({ length: 6 }, (_, i) => { const p = P(24.78 + i * .45, 1.23, .5); return ci(p[0], p[1], 1.5, '#3A1410'); }).join(''));
  B(25.2, 2.6, 1.4, .8, 0, .36, '#3A2420'); { const p = P(25.9, 3, .37); put(25.9 + 3 + .5, el(p[0], p[1], 7, 3.4, '#F6EEDE') + rc(p[0] - 2.4, p[1] - 9, 4.8, 9, '#B5341E', ' rx="2"') + el(p[0] + 16, p[1] + 3, 7, 3.4, '#F6EEDE') + rc(p[0] + 13.6, p[1] - 6, 4.8, 9, '#B5341E', ' rx="2"')); }
  insan(26.4, 2.1, { poz: 'otur', golge: false, h: 64, ters: 1, ust: '#3A4A44' });
  { const p = P(27.4, .8, 0); golge(27.2, .6, .4, .4, .4); put(27.4 + .8 + .1, rc(p[0] - 1.5, p[1] - 74, 3, 74, '#C9963A') + el(p[0], p[1], 9, 4, '#C9963A') + pa('M' + f(p[0] - 14) + ' ' + f(p[1] - 72) + 'l5 -22h18l5 22Z', '#F2DCB8') + glow(p[0], p[1] - 70, 70, 60, 'w', .8)); }
  B(27.1, 6.9, .6, .6, 0, 1.0, '#3A2420'); const cup = (p, k) => g(p[0], p[1], pa('M-6 -16h12v4a6 6 0 0 1 -12 0Z', '#E9B44C') + pa('M-6 -14h-3v4h3M6 -14h3v4h-3', null, ' stroke="#E9B44C" stroke-width="1.6"') + rc(-1.5, -6, 3, 4, '#E9B44C') + rc(-5, -2, 10, 2.6, '#C9963A'), k);
  put(27.4 + 7.2 + .5, cup(P(27.4, 7.2, 1.0), 1.3) + glow(P(27.4, 7.2, 1.3)[0], P(27.4, 7.2, 1.3)[1], 30, 30, 'w', .6));
  put(18 + .8 + .6, [0, 1, 2].map(i => cup(P(18.22, .62 + i * .22, 1.12), .8)).join(''));
  { const p = P(18.06, 3, 1.5); put(18 + 3 + .2, glow(p[0], p[1], 120, 70, 'w', .3)); }
  lamba(25.8, 2.6, 2.8); lamba(21, 6, 2.6);
  put(20 + 8 + 4, yaziV(19.9, 8.02, 1.0, 'CEO', 21, '#3A2428', 'an', ' letter-spacing="3"') + yaziV(25.8, 8.02, 1.0, 'Tuncay Demir', 15, '#3A2428', 'sf')); })();

/* ================= SEKRETERYA (CEO odasının önü) ================= */
(function () { const Wc = '#6A4028', SARISIN = '#E6C98A';
  [[20.4, 9.5], [22.3, 9.8], [24.2, 9.5]].forEach(a => { B(a[0], a[1], 1.9, .7, 0, .74, Wc); put(a[0] + a[1] + 1.36, fq(a[0] - .03, a[1] - .03, 1.96, .76, '#E6DACA', '', .76) + kutu(a[0], a[1] + .6, 1.9, .1, .76, .22, Wc) + ekran(a[0] + .65, a[1] + .05, 'V', '#2A2428') + kutu(a[0] + 1.4, a[1] + .2, .22, .28, .77, .06, '#2A2428')); });
  put(22.3 + 9.8 + 1.5, panoV(10.51, 22.25, 24.25, .14, .6, '#3A2420') + yaziV(23.25, 10.52, .28, 'Sekreterya', 12.5, '#E9C27A', 'sf'));
  const sus = (u, v, k, t, otur, hc) => { hc = hc || '#2A1A16'; const p = P(u, v, 0), d = t ? -1 : 1, top = otur ? 82 : 90; put(u + v + .22, ci(p[0] + d * k, p[1] - (top + 4) * k, 3.2 * k, hc) + ci(p[0] - d * 6.4 * k, p[1] - (top + 6) * k, 3.6 * k, hc) + pa('M' + f(p[0] - 3 * k) + ' ' + f(p[1] - (top - 13) * k) + 'l' + f(3.6 * k) + ' ' + f(6 * k) + 'l' + f(3.6 * k) + ' ' + f(-6 * k) + 'Z', '#FBF6EC') + ci(p[0] + .6 * k, p[1] - (top - 15) * k, 1.1 * k, '#E9C27A')); };
  insan(21.2, 9.25, { poz: 'otur', h: 66, ust: '#6E1024', etek: '#3A2430', alt: '#2A2428', sac: '#2A1A16', uzun: false, sapka: null, golge: false, ten: TEN[2] }); sus(21.2, 9.25, .66, 0, 1);
  insan(26.7, 10.1, { poz: 'tasi', ters: 1, h: 70, ust: '#F2E6D0', etek: '#3A2430', alt: '#C9A88A', sac: SARISIN, uzun: false, sapka: null, kutu: '#F6EEDE', ten: TEN[0] }); sus(26.7, 10.1, .7, 1, 0, SARISIN);
  sandalye(19.9, 11.2, '#6E2A22'); insan(20.15, 11.55, { poz: 'otur', golge: false, h: 62 }); sandalye(19.2, 11.2, '#6E2A22'); saksi(19.3, 9.9, 1.3); saksi(27.4, 9.2, 1.1, '#5E8A5A');
  direkTabela(19.7, 12.1, 'SEKRETERYA', { c: '#E9C27A' }); lamba(23.3, 10, 3); })();

/* ================= GENEL MÜDÜR ODASI (cam, CEO'nun hemen yanı, ara kapı açık) ================= */
(function () { const TR = '#C8755A';
  hali(29.4, 1.6, 3.9, 3.2, TR, '#F6EEDE');
  /* açık ara kapı kanadı */
  { const a = [P(28, 5, 0), P(29.2, 5.5, 0), P(29.2, 5.5, 2.1), P(28, 5, 2.1)]; put(28.6 + 5.3, q(a, '#CFEDEA', ' opacity=".3"') + q(a, 'none', ' stroke="#E9E1D6" stroke-width="2.4"') + ci((a[1][0] + a[2][0]) / 2, (a[1][1] + a[2][1]) / 2, 2.4, '#C9963A')); }
  /* ekran duvarı: canlı panel grafikleri */
  { let s2 = panoU(28.06, .45, 4.75, .8, 2.2, '#2A2226'); const tt = ['Kurulum', 'Gelir', 'Kalite', 'İzlenme'];
    for (let i = 0; i < 4; i++) { const v0 = .58 + i * 1.04, v1 = v0 + .94; s2 += panoU(28.07, v0, v1, .92, 2.08, '#FBF3E4') + yaziU(28.08, (v0 + v1) / 2, 1.9, tt[i], 6.4, '#6E1024', 'fr');
      if (i === 0) for (let b = 0; b < 6; b++) s2 += panoU(28.08, v1 - .12 - b * .13, v1 - .03 - b * .13, 1.0, 1.1 + [.2, .3, .25, .45, .5, .66][b], b === 5 ? KIR : '#E0A48A');
      if (i === 1) s2 += yaziU(28.08, (v0 + v1) / 2, 1.42, HZ.kisa, 9.5, '#3A2428', 'fr') + yaziU(28.08, (v0 + v1) / 2, 1.14, 'toplam', 5.6, '#2E7A70', 'fr');
      if (i === 2) { const c = P(28.08, (v0 + v1) / 2, 1.38); s2 += '<g transform="matrix(1,-.5,0,1,' + f(c[0]) + ',' + f(c[1]) + ')"><circle r="11" fill="none" stroke="#E6DACA" stroke-width="5"/><path d="M0 -11a11 11 0 1 1 -10.5 7.6" fill="none" stroke="#2E7A70" stroke-width="5"/><text y="3" text-anchor="middle" font-size="7" fill="#3A2428" class="fr">✓</text></g>'; }
      if (i === 3) s2 += '<polyline points="' + pp([0, 1, 2, 3, 4, 5, 6].map(b => P(28.08, v1 - .08 - b * .13, 1.08 + [.1, .22, .18, .36, .3, .52, .62][b]))) + '" fill="none" stroke="#C8703A" stroke-width="2.2"/>'; }
    const c2 = P(28.1, 2.6, 1.5); put(28 + 2.6, s2 + glow(c2[0], c2[1], 110, 60, 'c', .35)); }
  /* beyaz tahta: Bu Hafta */
  golge(28.5, .25, 3.1, .2, .4); { let s2 = kutu(28.6, .3, .06, .06, 0, .55, '#3A3034') + kutu(31.4, .3, .06, .06, 0, .55, '#3A3034') + kutu(28.5, .28, 3.1, .08, .55, 1.75, '#FBF6EC') + yaziV(29.3, .37, 2.06, 'Bu Hafta', 11, '#6E1024', 'el');
    const pj = ['Arrowtile', 'Miyo', 'Zarfla', 'LiD', 'Panel'], nc = ['#F6D8D0', '#DCEFE8', '#F6E6B8', '#F2DCC8'];
    pj.forEach((n, i) => { s2 += yaziV(28.85 + i * .6, .37, 1.84, n, 5.4, '#3A2428', 'fr'); for (let j = 0; j < 3; j++) if ((i + j) % 4 !== 3) s2 += panoV(.37, 28.62 + i * .6, 29.08 + i * .6, 1.42 - j * .38, 1.74 - j * .38, nc[(i + j) % 4]); });
    put(28.5 + .3 + 1.7, s2); }
  /* ekip şeması */
  golge(31.8, .25, 1.9, .2, .4); { let s2 = kutu(31.9, .3, .06, .06, 0, .55, '#3A3034') + kutu(33.5, .3, .06, .06, 0, .55, '#3A3034') + kutu(31.8, .28, 1.9, .08, .55, 1.75, '#FBF6EC') + yaziV(32.15, .37, 2.08, 'Ekip', 10, '#6E1024', 'el');
    const L = (a, b) => { const p0 = P(a[0], .37, a[1]), p1 = P(b[0], .37, b[1]); return ln(p0[0], p0[1], p1[0], p1[1], '#8A6A4A', 1.4); };
    s2 += L([32.75, 1.9], [32.75, 1.3]) + L([32.05, 1.12], [33.45, 1.12]) + [32.05, 32.5, 33.0, 33.45].map(u => L([u, 1.12], [u, .98])).join('') + panoV(.37, 32.45, 33.05, 1.86, 2.1, KIR) + yaziV(32.75, .375, 1.93, 'CEO', 5.6, KREM, 'fr') + panoV(.37, 32.3, 33.2, 1.36, 1.62, TR) + yaziV(32.75, .375, 1.44, 'Genel Müdür', 4.6, KREM, 'fr') + [32.05, 32.5, 33.0, 33.45].map((u, i) => panoV(.37, u - .19, u + .19, .74, .98, ['#2E7A70', '#D9A64A', '#8A5A7A', '#C8703A'][i])).join('');
    put(31.8 + .3 + 1.1, s2); }
  /* Kararlar dolabı */
  golge(33.9, .25, 1.0, .4, .4); { let s2 = kutu(33.9, .25, 1.0, .36, 0, 1.2, '#B88A5A') + panoV(.62, 33.96, 34.84, .1, .86, '#6A4028') + yaziV(34.4, .62, .96, 'Kararlar', 8.4, '#3A2428', 'fr');
    [['Banner', KIR], ['Görsel Kimlik', '#C8703A'], ['Güvenlik', '#2E7A70'], ['Ekip Yapısı', '#D9A64A']].forEach((b, i) => { const u0 = 33.99 + i * .21; s2 += panoV(.625, u0, u0 + .19, .12, .82, b[1]) + panoV(.627, u0 + .04, u0 + .15, .2, .7, '#FBF6EC'); const p = P(u0 + .125, .63, .22); s2 += '<text transform="matrix(1,.5,0,1,' + f(p[0]) + ',' + f(p[1]) + ') rotate(-90)" font-size="3.6" fill="#3A2428" class="fr">' + b[0] + '</text>'; });
    put(33.9 + .25 + .9, s2); }
  /* masa + isimlik + ince belli çay */
  golge(30, 2.5, 2.2, 1, .55); put(30 + 2.5 + 2, kutu(30.1, 2.6, .1, .8, 0, .72, '#8A5E3C') + kutu(32, 2.6, .1, .8, 0, .72, '#8A5E3C') + panoV(3.46, 30.1, 32.1, .1, .72, '#A8784A') + kutu(30, 2.5, 2.2, 1, .72, .07, '#C9A27A') + panoV(3.51, 30.2, 32, .8, 1.04, '#E9C27A') + panoV(3.52, 30.25, 31.95, .83, 1.01, '#3A2420') + yaziV(31.1, 3.53, .865, 'Genel Müdür', 9.4, '#F6EEDE', 'sf') + (() => { const p = P(31.9, 3.0, .8); return el(p[0], p[1], 7, 3.4, '#F6EEDE') + rc(p[0] - 2.4, p[1] - 9, 4.8, 9, '#B5341E', ' rx="2"') + bh(p[0], p[1] - 10, 2); })() + fq(30.5, 2.75, .6, .45, '#F6EEDE', '', .8) + fq(30.55, 2.8, .5, .12, TR, '', .8));
  sandalye(30.8, 1.75, '#B5644A'); insan(31.05, 2.15, { poz: 'otur', ters: 1, golge: false, h: 68, ust: TR, alt: '#3A2E38', sac: '#4A2E20', ten: TEN[2], uzun: false, sapka: null });
  /* yuvarlak toplantı masası */
  golge(32.7, 4, 1.2, 1.2, .5); { const p = P(33.3, 4.6, .72), b = P(33.3, 4.6, 0); put(33.3 + 4.6 + .4, rc(b[0] - 3, p[1], 6, b[1] - p[1], '#5A3A28') + el(b[0], b[1], 13, 6, '#5A3A28') + el(p[0], p[1] + 3, 30, 15, '#8A5E3C') + el(p[0], p[1], 30, 15, '#D9B88A') + rc(p[0] - 10, p[1] - 4, 12, 8, '#FBF6EC', ' transform="rotate(-20 ' + f(p[0]) + ' ' + f(p[1]) + ')"')); }
  sandalye(32.2, 4.3, '#B5644A'); sandalye(33.1, 3.5, '#B5644A'); sandalye(33.2, 5.4, '#B5644A'); insan(32.45, 4.7, { poz: 'otur', golge: false, h: 62 });
  insan(34.3, 4.7, { poz: 'isaret', ters: 1, uzun: 1, ust: '#2E7A70' }); insan(34.2, 5.7, { poz: 'tasi', ters: 1, kutu: '#F6EEDE', ust: '#D9A27A' });
  saksi(34.5, 1.4, 1.3); saksi(28.6, 6.0, 1.0, '#5E8A5A'); lamba(31.5, 3, 3);
  put(28 + 6.5 + 9, yaziV(33.3, 6.52, 1.0, 'Genel Müdür', 17, '#3A2428', 'fr')); })();

/* ================= YENİ BÖLÜMLER ================= */
kume(8.6, 17.6, 3, { ekr: ['#F6D8D0', '#F6E6B8', '#DCEFE8'] }); direkTabela(8.2, 16.9, 'PAZARLAMA', { c: '#C8703A' }); lamba(10.8, 18.5, 3);
(function () { kume(30, 17.6, 1); direkTabela(29.7, 16.9, 'TEKNİK DESTEK', { c: '#2E7A70' }); masa(31.8, 17.7, 2.6, .8, '#C9A27A');
  put(31.8 + 17.7 + 1.76, [0, 1, 2, 3, 4].map(i => { const p = P(32.05 + i * .5, 18.1, .78), tb = i % 2; return rc(p[0] - (tb ? 9 : 5), p[1] - (tb ? 12 : 14), tb ? 18 : 10, tb ? 13 : 16, '#2A2428', ' rx="2.4"') + rc(p[0] - (tb ? 7.6 : 4), p[1] - (tb ? 10.6 : 12.4), tb ? 15.2 : 8, tb ? 10 : 12, ['#F2DCD0', '#DCEFE8', '#F6E6B8'][i % 3], ' rx="1"') + pa('M' + f(p[0]) + ' ' + f(p[1] + 2) + 'q6 10 -8 12q-10 2 -4 10', null, ' stroke="#3A3034" stroke-width="1.3"'); }).join(''));
  insan(33, 18.95, { poz: 'dur', ters: 1, ust: '#4A6A6A' }); insan(32.3, 17.4, { poz: 'isaret', golge: false, ust: '#C8703A' }); lamba(32, 18.5, 2.6); })();
(function () { /* IT + cam sunucu odası */ duvar('V', 8.4, 36.2, 39, 2.3, 'cam', { op: .12 }); duvar('U', 36.2, 8.4, 11.2, 2.3, 'cam', { op: .12 }); duvar('U', 39, 8.4, 11.2, 2.3, 'cam', { kapi: [9.8, 10.9], op: .12 }); duvar('V', 11.2, 36.2, 39, 2.3, 'cam', { op: .12 });
  for (let i = 0; i < 3; i++) { const u = 36.5 + i * .8; B(u, 8.7, .6, .9, 0, 1.9, '#2A2428'); const c = P(u + .3, 9.61, 1); put(u + 8.7 + .8, Array.from({ length: 7 }, (_, j) => panoV(9.61, u + .08, u + .52, .2 + j * .24, .25 + j * .24, (i + j) % 3 ? '#7FE0D0' : '#E9963A', ' class="led l' + ((i + j) % 3) + '"')).join('') + glow(c[0], c[1], 22, 44, 't', .45)); }
  put(36.2 + 11.2 + 9, yaziV(37.6, 11.22, 1.0, 'Sunucu Odası', 13, '#3A2428', 'fr'));
  kume(39.5, 9.2, 1, { ekr: ['#2A2428', '#DCEFE8'] }); direkTabela(39.6, 12, 'IT', { c: '#2E7A70' }); lamba(38, 10, 3); })();
(function () { kume(36.2, 13.4, 3, { kulak: 1, ekr: ['#F6EAD6', '#DCEFE8'] }); direkTabela(36.6, 12.75, 'MÜŞTERİ HİZMETLERİ', { c: KIR });
  golge(40.9, 13.3, .2, 1.7, .4); put(40.9 + 14.1 + .3, kutu(40.9, 13.3, .06, 1.7, .5, 1.45, '#2A2226') + yaziU(40.97, 14.15, 1.72, 'Destek Talepleri', 6.6, KREM, 'fr') + [0, 1, 2, 3, 4].map(i => panoU(40.97, 13.42, 13.6, 1.5 - i * .19, 1.62 - i * .19, [KIR, '#D9A64A', '#2E7A70', '#2E7A70', '#D9A64A'][i]) + panoU(40.97, 13.66, 14.9 - (i % 3) * .2, 1.52 - i * .19, 1.6 - i * .19, '#E6DACA')).join('') + kutu(40.9, 13.4, .06, .06, 0, .5, '#3A3034') + kutu(40.9, 14.8, .06, .06, 0, .5, '#3A3034')); lamba(38.4, 14.4, 3); })();
kume(36.2, 17.6, 2, { ekr: ['#F6EAD6', '#F6E6B8'] }); direkTabela(35.9, 16.9, 'HUKUK', { c: '#7A2E3A' }); raf('U', 39.6, 17.4, 19.7, 1.3, ['#6E1024', '#E9DCC4', '#3E5A4A', '#D9B26A', '#4A3A44'], { c: '#6A4028' }); lamba(38, 18.5, 2.8);
kanepe(36.4, 21.4, 2.4, .9, '#8AA08A'); B(37, 22.6, 1, .7, 0, .36, '#8A5A3C'); insan(37.2, 22.5, { poz: 'otur', golge: false, h: 62 });
/* ================= KORİDORLARDA GİDİP GELENLER ================= */
OFS(0, 0); [[7, 9, 'yuru', 0], [6.9, 13.5, 'tasi', 1], [7.1, 17, 'yuru', 0], [7, 21.5, 'canta', 1], [14.6, 14.5, 'yuru', 0], [15.2, 18.2, 'dur', 1], [14.4, 21.5, 'yuru', 0], [15.6, 7.6, 'tasi', 1], [10, 6.9, 'yuru', 0], [18.6, 11.4, 'canta', 1], [29, 14, 'yuru', 0], [29.1, 20.6, 'dur', 1], [35.2, 10.6, 'yuru', 0], [35.3, 15, 'tasi', 1], [35.2, 19.6, 'yuru', 0], [35.3, 23, 'canta', 1], [41.4, 9.6, 'yuru', 0], [41.3, 15.6, 'dur', 1], [41.4, 21, 'yuru', 0], [19, 18.8, 'tasi', 1], [23, 19, 'yuru', 0], [26.6, 18.9, 'canta', 1], [26, 25.4, 'yuru', 0], [27.4, 28, 'dur', 1], [30, 26.6, 'yuru', 0], [33, 25, 'tasi', 1], [9, 26.4, 'yuru', 0], [10, 28.6, 'canta', 1], [32.5, 28.6, 'yuru', 0], [38, 24.6, 'dur', 1], [38.4, 22, 'yuru', 0]].forEach((a, i) => insan(a[0], a[1], { hayalet: 1, poz: a[2], ters: a[3], uzun: i % 3 === 0, kutu: i % 2 ? '#F6EEDE' : '#C9925A' }));
/* çaycı tepsiyle: CEO odasına doğru */
insan(27.7, 10.6, { hayalet: 1, poz: 'tepsi', ters: 0, ust: '#F2E6D0', alt: '#2A2428', sac: '#2A1A16' });
/* temizlik görevlisi + arabası */
OFS(2.7, 8.9); insan(25.3, 17.6, { hayalet: 1, poz: 'isaret', ust: '#4A6A6A', sapka: '#4A6A6A' });
/* iki kişi ayakta sohbet + kedi (Miyo'nun kedisi koridora kaçmış) */
OFS(12, 2.4); insan(29.2, 9.6, { hayalet: 1, poz: 'isaret', ters: 1, uzun: 1 });

/* ================= BALKON: bayrak köşesi, masalar, bitkiler ================= */
OFS(0, 0); (function () { const fl = [[20, 'gs', 200, 96], [21.4, 'tr', 268, 124], [22.8, 'dgs', 200, 96]];
  put(-8, fq(19, -2.3, 4.8, 1.5, '#E6DACA') + fq(19.2, -2.1, 4.4, 1.1, 'none', ' stroke="' + KIR + '" stroke-width="2"'));
  fl.forEach(a => { const p = P(a[0], -1.55, 0); put(a[0] - 1.5, el(p[0], p[1], 10, 5, '#B8A898') + bayrak(a[1], p[0], p[1], a[2], a[3], { yari: YARI, kal: 2.6 }) + glow(p[0], p[1] - 10, 30, 16, 'c', .6)); });
  [[8.5, -1.4], [13.5, -1.4], [30.5, -1.4], [34.5, -1.4], [43.5, -1.4]].forEach((a, i) => { const p = P(a[0], a[1], 0); put(a[0] + a[1], el(p[0] + 4, p[1] + 2, 22, 9, '#1A0E12', ' opacity=".3"') + rc(p[0] - 1.5, p[1] - 28, 3, 28, '#3A3034') + el(p[0], p[1] - 29, 18, 8, '#F2E6D0') + rc(p[0] - 6, p[1] - 38, 4, 8, '#B5341E', ' rx="2"') + rc(p[0] + 3, p[1] - 37, 4, 8, '#B5341E', ' rx="2"')); insan(a[0] - .7, a[1] + .1, { poz: i % 2 ? 'dur' : 'otur', h: 62, uzun: i % 2 === 0 }); insan(a[0] + .7, a[1] + .2, { poz: 'dur', ters: 1, h: 64 }); });
  [6.6, 11, 16, 18.4, 28.6, 33, 41, 47.2].forEach((u, i) => saksi(u, -2.2, 1.3, i % 2 ? '#5E8A5A' : '#4E7A4A')); insan(27, -1.2, { poz: 'dur', ters: 1 }); insan(45.6, -.9, { poz: 'yuru' }); })();

  /* ================= YUVA SİSTEMİ: genel proje odaları ================= */
  function durumLamba(u, v, d) { const p = P(u, v, 0), c = { kirmizi: '#E0483A', sari: '#EDB43A', yesil: '#4EAA6A', gri: '#9A9094' }[d] || '#9A9094';
    golge(u - .15, v - .15, .3, .3, .35);
    put(u + v + .1, rc(p[0] - 1, p[1] - 30, 2, 30, '#3A3034') + ci(p[0], p[1] - 34, 6.8, '#2A2226') + ci(p[0], p[1] - 34, 4.8, c) + (d === 'kirmizi' ? '<g class="alarm">' + glow(p[0], p[1] - 34, 30, 30, 'r', .9) + ci(p[0], p[1] - 34, 4.8, '#FF6A5A') + '</g>' : '') + tx(p[0], p[1] - 31.6, { kirmizi: '✕', sari: '!', yesil: '✓', gri: '…' }[d] || '…', 7.5, '#FFF6E6', ' class="fr"')); }
  function genelOda(u, v, a, k, w) {
    w = w || 6; const R0 = R; R = rnd(900 + k * 17); const d = durumDe(a), ad = String(a.ad || 'Proje'), kisa = ad.length > 17 ? ad.slice(0, 16) + '…' : ad;
    ZEM += fq(u, v, w, 6, '#D2AC7C') + fq(u, v, w, 6, 'url(#parke)'); hali(u + .9, v + 1.0, 3.2, 3, '#E9DCC8', '#C9A27A');
    masa(u + 1.3, v + 1.4, 1.6, .8); put(u + v + 3.2, ekran(u + 1.6, v + 1.5, 'V', '#F6EAD6')); sandalye(u + 1.9, v + 2.2); insan(u + 2.2, v + 2.55, { poz: 'otur', ters: 1, golge: false, h: 62 });
    masa(u + 3.5, v + 3.4, 1.6, .8); put(u + v + 7.6, ekran(u + 3.8, v + 3.5, 'V', '#DCEFE8')); sandalye(u + 4.1, v + 4.2); insan(u + 4.4, v + 4.55, { poz: 'otur', ters: 1, golge: false, h: 62, uzun: 1 });
    B(u + w - 1.2, v + .5, .8, .8, 0, 1.0, '#8A6A4A'); saksi(u + .7, v + .7, 1.1); saksi(u + w - .7, v + 5.2, 1.0, '#5E8A5A');
    const p = P(u + 2.9, v + 5.2, 0), bw = 196, kd = DURUM_YAZI[d] || '', cc = { kirmizi: '#E0483A', sari: '#EDB43A', yesil: '#4EAA6A', gri: '#9A9094' }[d];
    put(u + v + 8, rc(p[0] - 1.5, p[1] - 86, 3, 86, '#3A3034') + el(p[0], p[1], 10, 4.4, '#3A3034') + rc(p[0] - bw / 2, p[1] - 136, bw, 54, KREM, ' rx="9" stroke="' + BORDO + '" stroke-width="3"') + tx(p[0], p[1] - 112, kisa, kisa.length > 12 ? 15.5 : 19, BORDO, ' class="fr"') + ci(p[0] - 52, p[1] - 94, 5, cc) + (d === 'kirmizi' ? '<g class="alarm">' + glow(p[0] - 52, p[1] - 94, 22, 22, 'r', .9) + ci(p[0] - 52, p[1] - 94, 5, '#FF6A5A') + '</g>' : '') + tx(p[0] + 8, p[1] - 90, kd, 13.5, '#3A2428', ' class="fr"'));
    lamba(u + 3, v + 3, 2.4); R = R0; }
  /* yeni sürüm pankartı: odanın üstünde, balonlarla asılı, hafifçe sallanır; altında konfeti yağar (üst katmanda çizilir) */
  function pankart(u, v, w, c) {
    const p = P(u + w / 2, v + 3, 2.35), x = p[0], y = p[1], n = pkN++, ad = c.ad.length > 14 ? c.ad.slice(0, 13) + '…' : c.ad;
    const gun = c.yeniGun === 0 ? 'bugün yayında' : c.yeniGun === 1 ? 'dün yayında' : c.yeniGun + ' gün önce yayında';
    const BAL = [['#C8102E', -46, -92], ['#2E7A70', -28, -106], ['#FFF3DC', -58, -110], ['#C8102E', 50, -94], ['#FFF3DC', 32, -108], ['#C8703A', 62, -112]]; /* banner üstünde sıkı demet: komşu odanın tabelasını kapatmaz */
    let s = '<g transform="translate(' + f(x) + ',' + f(y) + ')"><g class="pk p' + (n % 2) + '">';
    BAL.forEach(b => { s += '<path d="M' + (b[1] < 0 ? -40 : 40) + ' -42Q' + f(b[1] * .9) + ' ' + f(b[2] * .55) + ' ' + b[1] + ' ' + (b[2] + 13) + '" stroke="#3A2428" stroke-width="1" fill="none" opacity=".7"/>' +
      '<ellipse cx="' + b[1] + '" cy="' + b[2] + '" rx="11" ry="13.5" fill="' + b[0] + '" stroke="#3A2428" stroke-width="1" stroke-opacity=".35"/><ellipse cx="' + (b[1] - 4) + '" cy="' + (b[2] - 5) + '" rx="3" ry="4.4" fill="#FFF" opacity=".45"/>'; });
    s += rc(-72, -44, 144, 50, KREM, ' rx="7" stroke="' + KIR + '" stroke-width="3"') + rc(-72, -44, 144, 13, KIR, ' rx="6"') +
      tx(0, -34.5, '★ YENİ SÜRÜM ★', 11.5, KREM, ' class="an" letter-spacing="1.6"') + tx(0, -14, ad, ad.length > 11 ? 15 : 17, BORDO, ' class="fr"') + tx(0, 1, gun, 10.5, '#5A3A28', ' class="fr"') + '</g></g>';
    const KR = [KIR, '#2E7A70', '#FFF3DC', '#C8703A', '#E06A8A'];
    for (let i = 0; i < 12; i++) { const kx = x - 90 + (i * 47) % 180, ky = y - 20 - (i * 29) % 40;
      s += '<rect class="kf k' + (i % 6) + '" x="' + f(kx) + '" y="' + f(ky) + '" width="' + (5 + i % 3) + '" height="' + (3 + i % 2) + '" fill="' + KR[i % 5] + '" transform="rotate(' + (i * 37 % 90) + ' ' + f(kx) + ' ' + f(ky) + ')"/>'; }
    PANK += s;
  }
  /* kapı tabelası: odanın arka sol köşesinde duvara asılı küçük levha (Projeler verisi: yayın durumu / kapalı test günü) */
  function kapiTabela(u, v, t) {
    if (!t || !t.y) return;
    const p = P(u + 0.75, v + 0.35, 1.85), y = String(t.y).slice(0, 22), w = Math.max(86, y.length * 7.4 + 22), r = /^#[0-9A-Fa-f]{6}$/.test(t.r || '') ? t.r : '#4E8A66';
    PANK += '<g transform="translate(' + f(p[0]) + ',' + f(p[1]) + ')">' + rc(-w / 2 + 2, 2, w, 24, '#000', ' rx="5" opacity=".18"') +
      rc(-w / 2, 0, w, 24, KREM, ' rx="5" stroke="' + r + '" stroke-width="2.4"') + rc(-w / 2, 0, 7, 24, r, ' rx="3"') +
      tx(3.5, 16.2, y, 11.5, r, ' class="an" letter-spacing="1"') + '</g>';
  }
  function canliEkle(oda, a, u, v, w) { const c = canliDe(a); c.oda = oda; CANLI.push(c); if (c.konfeti) pankart(u, v, w || 6, c); if (a && a.tabela) kapiTabela(u, v, a.tabela); }
  function slotCiz(i) { const s = SLOT[i], a = GENEL[i]; if (a) { genelOda(s[0], s[1], a, i); ZIYARET.push('slot' + i); hit('app', a.id, s[0], s[1], 6, 6, a.ad); canliEkle('slot' + i, a, s[0], s[1]); } else yeniSlot(s[0], s[1], i + 1); }
  /* genişleme kanadı: yuvalar bitince kalan genel projeler kanada geçer */
  const KANAT_ODA = GENEL.slice(SLOT.length, SLOT.length + KANAT.adet), TASMA = Math.max(0, GENEL.length - SLOT.length - KANAT.adet);
  const KU0 = KANAT.u + 1.2, KUH = KANAT.u + KANAT.genis;
  /* taşan projeler çizilmez ama tamirci/kurye yine gelir: son kanat odasına ("+N proje daha" tabelasının yanı) gider */
  if (TASMA) GENEL.slice(SLOT.length + KANAT.adet).forEach(function (a) { const c = canliDe(a); c.oda = 'kanat' + (KANAT.adet - 1); c.isci = 0; c.konfeti = false; CANLI.push(c); });
  OFS(0, 0);
  if (KANAT_ODA.length) {
    const H = KANAT_ODA.length * KANAT.yuk, e = (a, b, z) => P(a, b, z);
    ZEM += fq(KANAT.u, 0, KANAT.genis, H, '#B8AEA4') + fq(KANAT.u, 0, KANAT.genis, H, 'url(#beton)') + fq(KANAT.u, 0, 1.2, H, '#A8A09A');
    put(KUH + H / 2 - 3, q([e(KUH, 0, 0), e(KUH, H, 0), e(KUH, H, -.35), e(KUH, 0, -.35)], '#B8AC9C') + q([e(KANAT.u, H, 0), e(KUH, H, 0), e(KUH, H, -.35), e(KANAT.u, H, -.35)], '#D9CDBC'));
    KANAT_ODA.forEach(function (a, i) { const v0 = i * KANAT.yuk; genelOda(KU0, v0, a, 10 + i, KANAT.genis - 1.2); ZIYARET.push('kanat' + i); hit('app', a.id, KU0, v0, KANAT.genis - 1.2, KANAT.yuk, a.ad); canliEkle('kanat' + i, a, KU0, v0, KANAT.genis - 1.2); if (i) duvar('V', v0, KU0, KUH, 1.5, '#EFE4D2'); });
    duvar('U', KU0, 0, H, 1.5, '#EFE4D2', { kapi: KANAT_ODA.map((_, i) => i * KANAT.yuk + 2.5).length ? [2.5, 3.5] : null });
    duvar('U', KUH, 0, H, 1.0, 'cam', { op: .1 }); duvar('V', 0, KANAT.u, KUH, 1.0, 'cam', { op: .1 });
  }
  /* sabit odalar için tıklama alanları + durum lambaları */
  (function () { const S = T.PLAN.sabit;
    if (yt) hit('yt', 'yt', S.findik[0], S.findik[1], 6, 6, 'Fındık’ın Masal Ormanı kanalı');
    hit('site', 'site', S.zamanname[0], S.zamanname[1], 6, 6, 'Zamanname sitesi'); hit('hq', 'hq', S.hazine[0], S.hazine[1], 6, 6, 'Hazine: gelir ekranı');
    const L = { lid: [6.6, 13.9], zarfla: [6.6, 19.9], arrowtile: [11.7, 6.45], tidy: [17.65, 6.45], miyo: [41.85, 11.3], bereket: [41.85, 17.4], mozaik: [41.85, 18.7] };
    ['lid', 'zarfla', 'arrowtile', 'tidy', 'miyo', 'bereket', 'mozaik'].forEach(function (k) { const a = ODA[k]; ZIYARET.push(k);
      if (a) { hit('app', a.id, S[k][0], S[k][1], 6, 6, a.ad); durumLamba(L[k][0], L[k][1], durumDe(a)); canliEkle(k, a, S[k][0], S[k][1]); } else durumLamba(L[k][0], L[k][1], 'gri'); });
    ZIYARET.push('zamanname'); ZIYARET.push('hazine'); ZIYARET.push('findik'); durumLamba(6.6, 7.9, ZM.var ? 'yesil' : 'gri'); durumLamba(6.6, 25.8, hz == null ? 'gri' : 'yesil'); })();

  /* ================= BİRLEŞTİR ================= */
  OFS(0, 0); WALLS.forEach(w => duvarCiz.apply(null, w));
  OBJ.sort((a, b) => a.k - b.k || a.n - b.n);
  const NKOVA = 2 * (U + V + KANAT.genis + 8), kova = k => Math.max(0, Math.min(NKOVA - 1, Math.floor(k * 2)));
  const KOVALAR = Array.from({ length: NKOVA }, () => ''); OBJ.forEach(o => { KOVALAR[kova(o.k)] += o.s; });
  const vb = T.PLAN.vb, x0 = vb[0], y0 = vb[1], x1 = vb[0] + vb[2], y1 = vb[1] + vb[3], HZN = 250, w = x1 - x0;
  /* ---- gradyanlar ---- */
  const o5 = [0, .3, .55, .72, .8];
  const BGDEFS = '<linearGradient id="gok" x1="0" y1="0" x2="0" y2="1">' + K.gok.map((c, i) => '<stop offset="' + o5[i] + '" stop-color="' + c + '"/>').join('') + '</linearGradient>' +
    '<linearGradient id="su" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + K.su[0] + '"/><stop offset="1" stop-color="' + K.su[1] + '"/></linearGradient>' +
    '<radialGradient id="bulutg"><stop offset="0" stop-color="' + K.bulut + '" stop-opacity=".5"/><stop offset="1" stop-color="' + K.bulut + '" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="sis" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + K.sis + '" stop-opacity="0"/><stop offset="1" stop-color="' + K.sis + '"/></linearGradient>';
  const FGDEFS = PR.GLOW_DEFS + '<linearGradient id="yz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF2DC" stop-opacity=".14"/><stop offset="1" stop-color="#1A0E12" stop-opacity=".2"/></linearGradient>' +
  '<linearGradient id="camg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient>' +
  '<pattern id="parke" width="40" height="10" patternUnits="userSpaceOnUse" patternTransform="matrix(1,.5,-1,.5,0,0) scale(.9)"><path d="M0 0H40M0 5H40M12 0V5M30 5V10" stroke="#3A2014" stroke-opacity=".3" stroke-width=".9" fill="none"/><rect width="12" height="5" fill="#FFE8C8" fill-opacity=".1"/><rect x="30" y="5" width="10" height="5" fill="#3A2014" fill-opacity=".08"/></pattern>' +
  '<pattern id="deck" width="60" height="8" patternUnits="userSpaceOnUse" patternTransform="matrix(1,.5,-1,.5,0,0)"><path d="M0 0H60" stroke="#3A2014" stroke-opacity=".4" stroke-width="1.2"/></pattern>' +
  '<pattern id="beton" width="96" height="96" patternUnits="userSpaceOnUse" patternTransform="matrix(1,.5,-1,.5,0,0)"><path d="M0 0H96M0 0V96" stroke="#3A3034" stroke-opacity=".14" stroke-width="1"/></pattern>' +
  '<pattern id="karo" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="matrix(1,.5,-1,.5,0,0)"><rect width="10" height="10" fill="#7A2E3A" fill-opacity=".25"/><rect x="10" y="10" width="10" height="10" fill="#7A2E3A" fill-opacity=".25"/></pattern>' +
  '<pattern id="doku" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0L6 6M6 0L0 6" stroke="#1A0E12" stroke-opacity=".12" stroke-width=".6"/></pattern>' +
  '<clipPath id="zc"><polygon points="' + pp([P(0, -2.7), P(U, -2.7), P(U, V), P(0, V)]) + '"/></clipPath>';

  /* ================= ARKA PLAN: alacakaranlık Boğaz + alt katlar ================= */
  let bg = rc(x0, y0, w, HZN - y0 + 120, 'url(#gok)');
  for (let i = 0; i < 70; i++) { const sx = x0 + R() * w, sy = y0 + R() * (HZN - y0) * .5, sr = .8 + R() * 1.4, so = .2 + R() * .5; if (K.yildiz) bg += ci(sx, sy, sr, '#FFF1DE', ' opacity="' + f(Math.min(.95, so * K.yildiz)) + '"'); }
  bg += glow(x0 + w * .72, HZN - 10, 620, 300, 'w', K.gunes);
  for (let i = 0; i < 7; i++) { const cx = x0 + R() * w, cy = y0 + (HZN - y0) * (.35 + R() * .5), cw = 300 + R() * 400; bg += '<ellipse cx="' + f(cx) + '" cy="' + f(cy + 9) + '" rx="' + f(cw / 2) + '" ry="22" fill="url(#bulutg)"/>'; }
  let sil = 'M' + x0 + ' ' + HZN; for (let x = x0; x <= x1; x += 36) sil += 'L' + x + ' ' + f(HZN - 30 - Math.sin(x / 330) * 24 - R() * 20) + 'h22v' + f(-6 - R() * 22) + 'h10';
  bg += pa(sil + 'V' + (HZN + 40) + 'H' + x0 + 'Z', K.siluet);
  [[x0 + w * .2, 1], [x0 + w * .58, .7]].forEach(c => { bg += g(c[0], HZN - 34, pa('M-90 0v-34h26v-20a50 46 0 0 1 100 0v20h26v34Z', K.siluet) + [-128, 120].map(d => rc(d, -170, 7, 170, K.siluet) + pa('M' + (d - 3) + ' -170l6.5 -26l6.5 26Z', K.siluet)).join(''), c[1]); });
  bg += g(x0 + w * .86, HZN - 30, rc(-14, -110, 28, 110, K.siluet) + pa('M-18 -110h36l-18 -46Z', K.siluet));
  for (let i = 0; i < 80; i++) { const wx = x0 + R() * w, wy = HZN - 40 + R() * 34; bg += rc(wx, wy, 4, 5, K.pen[0], ' opacity="' + f(.8 * (K.pen[1] > 1 ? 1 : K.pen[1])) + '"'); }
  /* boyalı Boğaz manzarası (7 Aralık 2026, ElevenLabs/Seedream): o vaktin görseli varsa çizilmiş gökyüzü ve karşı kıyının üstüne serilir.
     Görselde kıyı çizgisi yüksekliğin %94,7'sinde; ufka (HZN) oturur. Gündüz ve gece görselleri akşamdan türetildi, kıyı aynı yerde. Görsel yoksa çizim olduğu gibi kalır. */
  { const MZ = W.OFIS_MANZARA || { gunduz: 'ofis/manzara/gunduz.jpg', aksam: 'ofis/manzara/aksam.jpg', gece: 'ofis/manzara/gece.jpg' }, src = MZ[K.ad];
    if (src) { const ih = w * 456 / 2400; bg += '<image href="' + src + '" x="' + f(x0) + '" y="' + f(HZN - .947 * ih) + '" width="' + f(w) + '" height="' + f(ih) + '" preserveAspectRatio="none"/>'; } }
  bg += rc(x0, HZN, w, y1 - HZN, 'url(#su)');
  for (let i = 0; i < 90; i++) { const wx = x0 + R() * w, wy = HZN + 10 + R() * 700; bg += rc(wx, wy, 30 + R() * 90, 2, '#D8F6EC', ' rx="1" opacity="' + f(.07 + R() * .08) + '"'); }
  for (let i = 0; i < 26; i++) { const yy = HZN + 6 + i * 9; bg += rc(x0 + w * .72 - 60 - i * 5 + (R() - .5) * 40, yy, 120 + i * 10, 3, '#FFD9A0', ' rx="1.5" opacity="' + f((.5 - i * .016) * K.yans) + '"'); }
  const vapurIc = () => pa('M-90 0L-74 22H80L100 0Z', '#F2E8D8') + pa('M-80 14L-74 22H80L88 14Z', '#B82A2A') + rc(-60, -24, 130, 24, '#F6EEDE', ' rx="3"') + Array.from({ length: 9 }, (_, i) => rc(-54 + i * 14, -19, 9, 11, K.pen[1] < 1 ? '#CFC6B4' : '#FFD9A0', ' rx="1.5"')).join('') + rc(-40, -42, 90, 18, '#F6EEDE', ' rx="3"') + rc(-4, -62, 18, 22, '#B82A2A') + rc(-64, -27, 138, 3, '#B82A2A') + pa('M-110 22q14 -8 28 0M96 22q14 -8 28 0t28 0', null, ' stroke="#D8F0E8" stroke-width="3" opacity=".7"');
  const FERI = [[w * .3, HZN + 70, 1.1, 0, 4.2], [w * .64, HZN + 150, 1.5, 1, 3.1], [w * .9, HZN + 40, .7, 0, 5.4]].map(a => ({ x: x0 + a[0], y: a[1], k: a[2], ters: a[3], hiz: a[4] }));
  const BG_A = bg; bg = '';
  /* ---- parıldayan su (7 Aralık 2026): kayan dalga şeritleri + güneş/ay yolunda ve suyun her yerinde göz kırpan ışıltılar.
     Yalnız CSS opaklık/kaydırma animasyonu (filtre yok); 'prefers-reduced-motion' altında durur. ---- */
  { const gece = K.ad === 'gece', aks = K.ad === 'aksam', pc = gece ? '#FFF1DE' : aks ? '#FFE2B8' : '#FFFFFF', sy = Math.max(.5, K.yans || 1);
    let su = '';
    for (let j = 0; j < 4; j++) { let s2 = ''; for (let i = 0; i < 16; i++) { const wx = x0 + R() * w, wy = HZN + 18 + R() * 360, ln = 40 + R() * 90; s2 += pa('M' + f(wx) + ' ' + f(wy) + 'q' + f(ln / 4) + ' -3 ' + f(ln / 2) + ' 0t' + f(ln / 2) + ' 0', null, ' stroke="#E6FBF4" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="' + f(.18 + R() * .16) + '"'); }
      su += '<g class="sd sd' + j + '">' + s2 + '</g>'; }
    const yild = (x, y, r, k) => '<path class="pr p' + k + '" d="M' + f(x - r) + ' ' + f(y) + 'Q' + f(x) + ' ' + f(y) + ' ' + f(x) + ' ' + f(y - r * .55) + 'Q' + f(x) + ' ' + f(y) + ' ' + f(x + r) + ' ' + f(y) + 'Q' + f(x) + ' ' + f(y) + ' ' + f(x) + ' ' + f(y + r * .55) + 'Q' + f(x) + ' ' + f(y) + ' ' + f(x - r) + ' ' + f(y) + 'Z" fill="' + pc + '"/>';
    /* güneş/ay yolu: yansımanın üstünde yoğun ışıltı */
    for (let i = 0; i < 54; i++) { const t = R(), yy = HZN + 8 + t * 280, xx = x0 + w * .72 + (R() - .5) * (90 + t * 320); su += yild(xx, yy, (6 + R() * 7) * (1 + t * .5), i % 6); }
    /* suyun geri kalanında seyrek ışıltı */
    for (let i = 0; i < (gece ? 22 : 40); i++) su += yild(x0 + R() * w, HZN + 20 + R() * 320, 4.5 + R() * 5.5, (i + 3) % 6);
    bg += '<g class="parilti" opacity="' + f(Math.min(1, .55 + .3 * sy)) + '">' + su + '</g>'; }
  FERI.forEach((a, i) => { bg += '<g class="vapur" data-i="' + i + '" transform="translate(' + f(a.x) + ',' + f(a.y) + ') scale(' + (a.ters ? -a.k : a.k) + ',' + a.k + ')">' + vapurIc() + '</g>'; });
  const MARTI = []; for (let i = 0; i < 9; i++) { const m = { x: x0 + R() * w, y: y0 + 60 + R() * 260, s: .5 + R() * .7 }; MARTI.push(m); bg += '<g class="marti" data-i="' + i + '" transform="translate(' + f(m.x) + ',' + f(m.y) + ')"><g class="kanat k' + (i % 3) + '">' + marti(0, 0, m.s, '#F2DCD0') + '</g></g>'; }
  const AM = bg; bg = '';
  /* kule gövdesi (alt katlar) */
  { const a = P(0, V, 0), b = P(U, V, 0), c = P(U, -2.7, 0), dep = 900;
    bg += q([a, b, [b[0], b[1] + dep], [a[0], a[1] + dep]], K.kule[0]) + q([b, c, [c[0], c[1] + dep], [b[0], b[1] + dep]], K.kule[1]);
    for (let k2 = 1; k2 < 12; k2++) { const yy = k2 * 74; bg += '<polyline points="' + pp([[a[0], a[1] + yy], [b[0], b[1] + yy], [c[0], c[1] + yy]]) + '" fill="none" stroke="#2A1E28" stroke-width="5" opacity=".7"/>';
      for (let i = 0; i < 18; i++) { const t = (i + .2) / 18, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + yy - 60; if (R() < .45) bg += q([[x, y], [x + 38, y + 19], [x + 38, y + 59], [x, y + 40]], K.pen[0], ' opacity="' + f(Math.min(.95, (.35 + R() * .4) * K.pen[1])) + '"'); }
      for (let i = 0; i < 14; i++) { const t = (i + .2) / 14, x = b[0] + (c[0] - b[0]) * t, y = b[1] + (c[1] - b[1]) * t + yy - 60; if (R() < .4) bg += q([[x, y], [x + 40, y - 20], [x + 40, y + 20], [x, y + 40]], K.pen[0], ' opacity="' + f(Math.min(.95, (.3 + R() * .35) * K.pen[1])) + '"'); } }
    bg += rc(x0, P(U, V, 0)[1] + 60, x1 - x0, 520, 'url(#sis)') + rc(x0, P(U, V, 0)[1] + 578, x1 - x0, 2000, K.sis); }

  /* ================= ÖN KAT: döşeme kenarı, zemin, gölgeler, ışıklar, nesne kovaları ================= */
  let taban = '';
  { const a = P(0, V, 0), b = P(U, V, 0), c = P(U, -2.7, 0);
    taban += q([a, b, [b[0], b[1] + 20], [a[0], a[1] + 20]], '#D9CDBC') + q([b, c, [c[0], c[1] + 20], [b[0], b[1] + 20]], '#B8AC9C') + q([[a[0], a[1] + 20], [b[0], b[1] + 20], [b[0], b[1] + 30], [a[0], a[1] + 30]], '#3A2C38') + q([[b[0], b[1] + 20], [c[0], c[1] + 20], [c[0], c[1] + 30], [b[0], b[1] + 30]], '#2A1E28');
    const w0 = P(U, 0), w1 = P(U + 7, 0), w2 = P(U + 7, V), w3 = P(U, V);
    taban += q([w0, w1, w2, w3], '#FFF6E6', ' opacity=".12"') + q([w0, w1, w2, w3], 'none', ' stroke="#FFF3DC" stroke-width="3.4" stroke-dasharray="16 11" opacity=".9"') + [6, 12, 18, 24].map(v => { const a2 = P(U, v), b2 = P(U + 7, v); return ln(a2[0], a2[1], b2[0], b2[1], '#FFF3DC', 2.4, ' stroke-dasharray="10 9" opacity=".7"'); }).join('') + [3, 9, 15, 21, 27].map(v => { const c2 = P(U + 3.5, v); return tx(c2[0], c2[1] + 12, '+', 40, '#FFF3DC', ' class="fr" opacity=".8"'); }).join(''); }
  taban += ZEM + '<g opacity=".72">' + GLG + '</g>' + '<g clip-path="url(#zc)" opacity="' + f(Math.min(1, K.isik)) + '">' + ISK + '</g>';
  let ust = PANK;
  if (!KANAT_ODA.length) { const c2 = P(U + 4.4, 9, 0); ust += rc(c2[0] - 200, c2[1] - 144, 400, 78, '#2A2226', ' rx="12" opacity=".92"') + rc(c2[0] - 200, c2[1] - 144, 9, 78, KIR, ' rx="4"') + tx(c2[0] + 4, c2[1] - 110, 'GENİŞLEME KANADI', 25, KREM, ' class="an" letter-spacing="3"') + tx(c2[0] + 4, c2[1] - 83, 'ileride yeni proje odaları buraya eklenir', 16.5, '#FFE2B0', ' class="fr"') + ln(c2[0], c2[1] - 66, c2[0], c2[1] - 6, KREM, 2.4, ' stroke-dasharray="6 5"'); }
  if (TASMA) { const c2 = P(KUH + 1, 15, 0); ust += rc(c2[0] - 120, c2[1] - 40, 240, 40, '#2A2226', ' rx="10" opacity=".92"') + tx(c2[0], c2[1] - 14, '+' + TASMA + ' proje daha', 19, KREM, ' class="fr"'); }
  /* tıklama alanları: fayans zeminine şeffaf çokgen */
  const hitSvg = HIT.map(h => '<polygon data-yr="' + h.tip + '"' + (h.tip === 'app' ? ' data-id="' + String(h.id).replace(/"/g, '') + '"' : '') + ' tabindex="0" role="button" aria-label="' + String(h.etiket || '').replace(/"/g, '') + '" points="' + pp([P(h.u, h.v, 0), P(h.u + h.w, h.v, 0), P(h.u + h.w, h.v + h.d, 0), P(h.u, h.v + h.d, 0)]) + '" fill="rgba(255,246,230,0)"/>').join('');
  const pre = s => s.replace(/ id="([^"]+)"/g, ' id="of-$1"').replace(/url\(#([^)]+)\)/g, 'url(#of-$1)');
  return {
    vb: { x: vb[0], y: vb[1], w: vb[2], h: vb[3] }, vakit: K.ad, palet: K, yari: YARI,
    bg: pre('<defs>' + BGDEFS + '</defs>' + BG_A), am: pre(AM), bg2: pre(bg), fgDefs: pre(FGDEFS), taban: pre(taban), kovalar: KOVALAR.map(pre), ust: pre(ust), hitSvg: pre(hitSvg),
    kovaAdet: NKOVA, kova: kova, hit: HIT, ziyaret: ZIYARET, odalar: ODA, genel: GENEL, tasma: TASMA, kanat: KANAT_ODA.length, tad: TAD, feri: FERI, marti: MARTI,
    proj: P, giy: GIY, ten: TEN, sac: SAC, hazine: hz, fn: FN, zm: ZM, ekranRenk: K.ort,
    canli: CANLI, canliImza: CANLI.map(c => c.oda + ':' + c.isci + (c.kirmizi ? 'k' : '') + (c.satis ? 's' : '')).join(',')
  };
  }

  W.OfisSahne = { uret: uret, fKisa: fKisa, fPara: fPara, DURUM_YAZI: DURUM_YAZI };
  if (typeof module !== 'undefined' && module.exports) module.exports = W.OfisSahne;
})(typeof window !== 'undefined' ? window : globalThis);
