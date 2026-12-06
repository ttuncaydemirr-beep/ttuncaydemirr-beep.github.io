/* Demir Apartmanı — sahne üretimi (saf: veri → {svg, görünüm kutusu, dokunma alanları, özet}).
   Kaynak: onaylı konsept (tasarim3/apartman.js) panele uyarlandı. Değişiklikler:
   - Kat/oda yuvası sistemi: bina yüksekliği oda sayısına göre uzar (aşağıda "KAT DİZİLİMİ").
   - Gündüz / akşam / gece paletleri (tema.js), filtre ve bulanıklık yok, doku yerine desen.
   - Yazı tipleri panelin yazı tipleri; tabela yazıları textLength ile her yazı tipinde sığar. */
(function (g0) {
  'use strict';
  var Pc = g0.ApartmanParcalar, Th = g0.ApartmanTema;
  var f = Pc.f, mix = Pc.mix, dk = Pc.dk, lt = Pc.lt, rnd = Pc.rnd, rc = Pc.rc, pa = Pc.pa, ci = Pc.ci, el = Pc.el, ln = Pc.ln, tx = Pc.tx, g = Pc.g, glow = Pc.glow, tex = Pc.tex, esc = Pc.esc,
    kisi = Pc.kisi, kedi = Pc.kedi, marti = Pc.marti, marti2 = Pc.marti2, bayrak = Pc.bayrak, TEN = Pc.TEN, SAC = Pc.SAC;
  var W = 1290, H = 2796;
  var GIY = ['#B5442E', '#2E7A70', '#D9A27A', '#7A2E3A', '#E9DCC4', '#5E7F4E', '#C8703A', '#8A5A7A', '#4A6A6A', '#D9B26A'];

  function hashS(s) { var h = 2166136261, i; s = String(s); for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  /* yazı genişliği tahmini (tabela için; Fredoka'ya yakın) */
  function yazW(s, size, cls) {
    var w = 0, i, c; s = String(s);
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      if (c === ' ') w += .28; else if ('iıl.,:;·\'’!|'.indexOf(c) >= 0) w += .27; else if ('mwMW'.indexOf(c) >= 0) w += .84;
      else if (c !== c.toLocaleLowerCase('tr-TR') || /[0-9₺—]/.test(c)) w += .64; else w += .52;
    }
    return w * size * (cls === 'sf' ? 1.04 : 1);
  }

  function sahne(veri, opt) {
    opt = opt || {}; veri = veri || {};
    var K = Th.palet(opt.vakit || 'aksam'); Pc.setGM(K.gm);
    var yariDirek = !!opt.yariDirek;
    var R = rnd(42);
    var pick = function (a) { return a[Math.floor(R() * a.length)]; };
    var P = function (o) { return Object.assign({ ust: pick(GIY), alt: pick(['#3A2E38', '#4A3A30', '#2E3A38', '#5A4A44']), ten: pick(TEN), sac: pick(SAC) }, o || {}); };

    /* ============ KAT DİZİLİMİ (oda yuvası sistemi) ============
       Uygulamalar tema.odaBul ile oda türüne eşlenir (paket/ad). Kanonik sıra (tema.SIRA) + eşlenemeyen "genel ofis" odaları
       iki iki katlara dizilir (tek kalan oda "Kiralık" boş odayla eşleşir). Fındık (YouTube verisi varsa) en üst kat,
       Zamanname (site verisi varsa) ortada tam genişlikte. Bereket çatı serasıdır (kat almaz).
       Bina yüksekliği = kat sayısı; en az tema.olcu.enAzKat (kalan katlar "Kiralık"). */
    var apps = veri.apps || [], harita = {}, genel = [], bereket = null;
    apps.forEach(function (a) { var k = Th.odaBul(a); if (k === 'bereket') { if (!bereket) bereket = a; else genel.push(a); } else if (k === 'genel' || harita[k]) genel.push(a); else harita[k] = a; });
    var birim = [];
    Th.SIRA.forEach(function (k) { if (harita[k]) birim.push({ k: k, a: harita[k] }); });
    genel.forEach(function (a) { birim.push({ k: 'genel', a: a }); });
    var satir = [], i0;
    for (i0 = 0; i0 < birim.length; i0 += 2) satir.push([birim[i0], birim[i0 + 1] || { k: 'kiralik' }]);
    var katlar = [];
    if (veri.yt) katlar.push({ tam: { k: 'findik' } });
    var zam = veri.site ? { tam: { k: 'zamanname' } } : null, zi = Math.min(2, satir.length);
    satir.forEach(function (r, i) { if (zam && i === zi) katlar.push(zam); katlar.push({ cift: r }); });
    if (zam && satir.length <= zi) katlar.push(zam);
    while (katlar.length < Th.olcu.enAzKat) katlar.push({ cift: [{ k: 'kiralik' }, { k: 'kiralik' }] });
    var nF = katlar.length, TOP = nF + 1;

    var BX0 = 170, BX1 = 1120, RX0 = 184, RX1 = 864, SX0 = 878, SX1 = 1106, FH = 215, YG = 1650, YB = 1885, YS = 2060, UST = 1870;
    var Y6 = YG - nF * FH, Y0 = Y6 - 575, T0 = Y6 - 20;
    var tL = Math.max(730, Y6 + 155), tR = Math.max(900, Y6 + 325);
    function kat(i) { return Y6 + (TOP - i) * FH; }
    function ki(i) { return Math.max(2, Math.min(TOP, i)); }
    var S = '';
    var hits = [];

    /* ===================== GÖK + UZAK ŞEHİR ===================== */
S += rc(0, Y0, W, 1300 - Y0, 'url(#apgok)');
if (K.yildiz > 0) for (let i = 0; i < 40; i++) S += ci(R() * W, Y0 + R() * 330, 0.7 + R() * 1.3, '#FFF1DE', ' opacity="' + f(Math.min(1, (0.2 + R() * 0.5) * K.yildiz)) + '"');
S += glow(1080, 690, 620, 360, 'w', K.ad === 'gunduz' ? 0.5 : 0.55);
[[260, 150, 520, 26, .32], [900, 250, 640, 22, .3], [520, 330, 420, 18, .28], [1120, 120, 300, 18, .25], [150, 420, 360, 16, .25]].forEach(c => { for (let k = 0; k < 3; k++) S += rc(c[0] - c[2] / 2 + k * 16, Y0 + c[1] - k * 3, c[2] - k * 32, c[3] + k * 6, K.bulut[0], ' rx="' + (c[3] / 2 + k * 3) + '" opacity="' + f(c[4] * (K.ad === 'gunduz' ? 1.3 : 0.5) * 0.36) + '"') + rc(c[0] - c[2] / 3, Y0 + c[1] + c[3] * 0.8, c[2] * 0.6, c[3] * 0.7, K.bulut[1], ' rx="9" opacity="' + f(c[4] * 0.3) + '"'); });
/* uzak siluet: tepe, kule, kubbe-minare */
let sil = 'M0 760';
for (let x = 0; x <= W; x += 30) sil += 'L' + x + ' ' + f(700 - Math.sin(x / 260) * 46 - R() * 26) + 'h18v' + f(-8 - R() * 30) + 'h12';
S += pa(sil + 'V1300H0Z', K.uzak[0], ' opacity=".7"');
S += g(120, 668, rc(-20, -150, 40, 150, K.uzak[1]) + pa('M-26 -150h52l-6 -14h-40Z', K.uzak[1]) + rc(-15, -196, 30, 34, K.uzak[1]) + pa('M-18 -196L0 -262L18 -196Z', K.uzak[1]) + [-120, -90, -60].map(y => rc(-4, y, 8, 12, K.uzakPen, ' opacity=".8"')).join(''), 1, ' opacity=".9"');
S += g(1150, 690, pa('M-110 0v-40h30v-22a60 60 0 0 1 120 0v22h30v40Z', K.uzak[1]) + ci(-20, -86, 14, K.uzak[1]) + ci(60, -78, 14, K.uzak[1]) + rc(-150, -190, 8, 190, K.uzak[1]) + pa('M-154 -190l8 -28l8 28Z', K.uzak[1]) + rc(118, -170, 8, 170, K.uzak[1]) + pa('M114 -170l8 -28l8 28Z', K.uzak[1]), 1, ' opacity=".85"');
/* orta plan çatılar */
let sil2 = 'M0 900';
for (let x = 0; x <= W; x += 46) { const h2 = 30 + R() * 110; sil2 += 'L' + x + ' ' + f(880 - h2) + 'l20 -14l22 14'; }
S += pa(sil2 + 'V1400H0Z', K.uzak[2]) + (() => { let w = ''; for (let i = 0; i < 90; i++) w += rc(R() * W, 790 + R() * 150, 5, 7, R() > 0.4 ? (K.ad === 'gunduz' ? K.uzak[0] : K.uzakPen) : '#3A2038', ' opacity="' + (K.ad === 'gunduz' ? '.35' : '.85') + '"'); return w; })();
for (let i = 0; i < 9; i++) S += marti(120 + R() * 1050, Y0 + 120 + R() * 380, 0.5 + R() * 0.7, '#F2DCD0');

    /* ===================== KOMŞU BİNALAR ===================== */
function komsu(x0, w, top, base, col, o) { o = o || {}; let s = rc(x0, top, w, base - top, col) + tex(x0, top, w, base - top, 'tPlaster', .8) + rc(x0, top, w, base - top, 'url(#apalac)');
  /* saçak */
  s += rc(x0 - 8, top - 16, w + 16, 18, dk(col, .2)) + rc(x0 - 8, top - 16, w + 16, 4, lt(col, .2)) + Array.from({ length: Math.floor(w / 14) }, (_, i) => rc(x0 + 2 + i * 14, top + 2, 7, 7, dk(col, .35))).join('');
  const fh = 172, n = Math.floor((base - top - 20) / fh), cols = o.cols || 2, cw = w / cols;
  for (let j = 0; j < n; j++) for (let i = 0; i < cols; i++) { const wx = x0 + i * cw + cw / 2, wy = top + 34 + j * fh, cumba = o.cumba === i, lit = R() < 0.55, ww = cumba ? 56 : 44, hh = 96;
    if (cumba) s += rc(wx - 42, wy - 18, 84, 150, lt(col, .12)) + tex(wx - 42, wy - 18, 84, 150, 'tPlaster', .6) + rc(wx - 46, wy - 24, 92, 8, dk(col, .25)) + pa('M' + (wx - 42) + ' ' + (wy + 132) + 'h84l-12 20h-60Z', dk(col, .3)) + rc(wx + 36, wy - 18, 6, 150, '#1E1218', ' opacity=".25"');
    s += rc(wx - ww / 2 - 5, wy - 5, ww + 10, hh + 10, lt(col, .3)) + rc(wx - ww / 2, wy, ww, hh, lit ? K.pLit : K.pOff);
    if (lit) s += rc(wx - ww / 2, wy, ww * .34, hh, pick(['#C8603A', '#E9DCC4', '#7A8A5A']), ' opacity=".8"') + glow(wx, wy + hh / 2, 70, 80, 'w', .5);
    s += pa('M' + wx + ' ' + wy + 'v' + hh + 'M' + (wx - ww / 2) + ' ' + (wy + 34) + 'h' + ww, null, ' stroke="' + lt(col, .3) + '" stroke-width="3"');
    if (!cumba) s += rc(wx - ww / 2 - 20, wy, 15, hh, o.pancur || '#4A6A5A') + rc(wx + ww / 2 + 5, wy, 15, hh, o.pancur || '#4A6A5A') + Array.from({ length: 9 }, (_, q) => ln(wx - ww / 2 - 20, wy + 6 + q * 10, wx - ww / 2 - 5, wy + 6 + q * 10, '#1E1218', 1, ' opacity=".35"') + ln(wx + ww / 2 + 5, wy + 6 + q * 10, wx + ww / 2 + 20, wy + 6 + q * 10, '#1E1218', 1, ' opacity=".35"')).join('');
    if ((i + j) % 3 === 1 && !cumba) s += rc(wx - 40, wy + hh + 6, 80, 5, '#2A2024') + Array.from({ length: 11 }, (_, q) => rc(wx - 38 + q * 7.6, wy + hh - 16, 1.6, 24, '#2A2024')).join('') + rc(wx - 40, wy + hh - 18, 80, 2.4, '#2A2024') + [-24, -6, 14].map(d => ci(wx + d, wy + hh - 20, 7, '#5E7F4E') + ci(wx + d + 3, wy + hh - 25, 3, '#D9483A')).join('');
    if ((i * 3 + j) % 4 === 2) s += rc(wx + ww / 2 + 2, wy + hh + 12, 30, 20, '#CFC8C0') + ci(wx + ww / 2 + 17, wy + hh + 22, 7, '#8A8480'); }
  return s; }

S += komsu(-30, 200, tL, UST, '#C98E84', { cumba: 1, pancur: '#4A6A5A' });
S += komsu(1120, 200, tR, UST, '#D9C2A0', { cumba: 0, pancur: '#7A3A34' });
S += g(0, tL - 730, pa('M-40 716L70 668L180 716Z', '#9A4A3A') + pa('M-40 716L70 668L180 716Z', 'url(#apkiremit)') + rc(96, 640, 22, 60, '#8A5A50') + g(40, 690, pa('M-16 0a16 16 0 0 1 32 -8Z', '#D9D2CA') + ln(0, 0, 4, 18, '#3A3034', 2))) + g(0, tR - 900, pa('M1110 886L1210 846L1310 886Z', '#8E4438') + pa('M1110 886L1210 846L1310 886Z', 'url(#apkiremit)') + rc(1236, 826, 20, 50, '#8A6A58') + marti2(1246, 826, 1)) + g(0, tL - 730, pa('M168 1010Q180 1030 186 1016', null, ' stroke="#E9DCC4" stroke-width="1.2"'));

    if (K.veil[1] > 0) S += rc(0, Y0, W, H - Y0, K.veil[0], ' opacity="' + K.veil[1] + '"');
S += rc(-30, UST - 150, 198, 150, '#5A3A40') + rc(-10, UST - 128, 166, 128, '#FFC47A') + glow(70, UST - 60, 150, 110, 'w', .7) + rc(-10, UST - 128, 166, 128, 'url(#apcam)') + Array.from({ length: 3 }, (_, j) => rc(0, UST - 100 + j * 34, 150, 4, '#7A5230') + Array.from({ length: 12 }, (_, i) => rc(4 + i * 12, UST - 100 + j * 34 - 14 - (i % 3) * 3, 8, 14 + (i % 3) * 3, pick(['#B5442E', '#5E7F4E', '#E9DCC4', '#C8703A', '#7A2E3A']))).join('')).join('') +
  pa('M-30 ' + (UST - 150) + 'h200l10 34h-220Z', '#B5442E') + Array.from({ length: 7 }, (_, i) => pa('M' + (-30 + i * 30) + ' ' + (UST - 150) + 'h15l1 34h-15Z', '#F2E6D0')).join('') + tx(70, UST - 160, 'BAKKAL', 22, '#F2E6D0', ' class="an" letter-spacing="3"');
S += rc(1120, UST - 150, 200, 150, '#4A3A44') + rc(1136, UST - 126, 140, 126, '#FFD9A0') + glow(1206, UST - 60, 140, 110, 'w', .7) + rc(1136, UST - 126, 140, 126, 'url(#apcam)') + g(1260, UST - 190, rc(-22, -22, 44, 44, '#F2E6D0', ' rx="4"') + pa('M-6 -16h12v10h10v12h-10v10h-12v-10h-10v-12h10Z', '#C8372D') + glow(0, 0, 50, 50, 'r', .5)) + tx(1196, UST - 136, 'ECZANE', 20, '#F2E6D0', ' class="an" letter-spacing="3"');

    /* ===================== ANA BİNA KABUĞU ===================== */
    var DUV = '#D9B8A0';
    S += rc(BX0, T0 - 15, BX1 - BX0, YS - T0 + 15, '#3A2A30');
function oda(x, y, w, h, o) { o = o || {}; const c = o.duvar || '#E6CDB0', fl = y + h; let s = rc(x, y, w, h, c) + tex(x, y, w, h, 'tPlaster', .45);
  if (o.lambri) s += rc(x, fl - 26 - 62, w, 62, o.lambri) + rc(x, fl - 26 - 64, w, 4, lt(o.lambri, .25)) + Array.from({ length: Math.floor(w / 44) }, (_, i) => rc(x + 8 + i * 44, fl - 80, 30, 46, dk(o.lambri, .12), ' rx="2"')).join('');
  s += rc(x, fl - 26, w, 26, o.zemin || '#8A5A3C') + (o.karo ? rc(x, fl - 26, w, 26, 'url(#apdama)') : rc(x, fl - 26, w, 26, 'url(#apparke)')) + rc(x, fl - 30, w, 5, dk(c, .25)) + rc(x, fl - 26, w, 3, '#FFF6E6', ' opacity=".18"');
  s += rc(x, y, w, 7, lt(c, .35)) + rc(x, y + 7, w, 3, dk(c, .3));
  return s; }
function odaSon(x, y, w, h, lamps) { let s = rc(x, y, w, h, 'url(#apkar)') + rc(x, y, w, h, 'url(#apkary)'); (lamps || []).forEach(l => { s += glow(l[0], l[1], l[2] || 150, l[3] || 120, l[4] || 'w', l[5] || .75); }); return s; }
function pencere(x, y, w, h, o) { o = o || {}; return rc(x - 6, y - 6, w + 12, h + 14, '#F2E6D0') + rc(x, y, w, h, 'url(#appgok)') + (o.sil !== false ? pa('M' + x + ' ' + (y + h) + 'v-' + f(h * .3) + 'l' + f(w * .2) + ' -8l' + f(w * .2) + ' 10l' + f(w * .25) + ' -16l' + f(w * .35) + ' 12V' + (y + h) + 'Z', '#5E3450', ' opacity=".8"') : '') + rc(x, y, w, h, 'url(#apcam)') + pa('M' + (x + w / 2) + ' ' + y + 'v' + h + 'M' + x + ' ' + (y + h * .38) + 'h' + w, null, ' stroke="#F2E6D0" stroke-width="4"') + (o.perde ? pa('M' + x + ' ' + y + 'h' + f(w * .3) + 'q-4 ' + f(h * .5) + ' -' + f(w * .22) + ' ' + h + 'h-' + f(w * .08) + 'Z', o.perde, ' opacity=".92"') + pa('M' + (x + w) + ' ' + y + 'h-' + f(w * .3) + 'q4 ' + f(h * .5) + ' ' + f(w * .22) + ' ' + h + 'h' + f(w * .08) + 'Z', o.perde, ' opacity=".92"') : '') + rc(x - 10, y + h + 6, w + 20, 6, '#E9DCC4'); }
function masa(x, fy, w, h, c) { c = c || '#7A4E32'; h = h || 46; return rc(x, fy - h, w, 6, lt(c, .15), ' rx="2"') + rc(x + 4, fy - h + 6, w - 8, 8, dk(c, .15)) + rc(x + 6, fy - h + 6, 5, h - 6, dk(c, .1)) + rc(x + w - 11, fy - h + 6, 5, h - 6, dk(c, .1)); }
function ekran(x, y, w, h, ic) { return rc(x + w / 2 - 3, y + h, 6, 10, '#2A2024') + rc(x + w / 2 - 12, y + h + 9, 24, 3, '#2A2024') + rc(x - 3, y - 3, w + 6, h + 6, '#2A2024', ' rx="3"') + rc(x, y, w, h, '#F6EAD6') + (ic || '') + glow(x + w / 2, y + h / 2, w * 1.1, h * 1.3, 'c', .5); }
function sandalye(x, fy, c, ters) { c = c || '#3A2E38'; return g(x, fy, rc(-10, -42, 22, 5, c, ' rx="2"') + rc(-12, -78, 5, 40, c, ' rx="2"') + rc(-9, -37, 3, 37, c) + rc(8, -37, 3, 37, c), ters ? [-1, 1] : 1); }
function raf(x, y, w, h, rows, pal, o) { o = o || {}; let s = rc(x, y, w, h, o.c || '#5A3A28') + rc(x + 3, y + 3, w - 6, h - 6, dk(o.c || '#5A3A28', .35)); const rh = (h - 6) / rows;
  for (let j = 0; j < rows; j++) { let cx = x + 5; const by = y + 3 + (j + 1) * rh; while (cx < x + w - 10) { const bw = o.kutu ? 20 + R() * 14 : 4 + R() * 5, bh = o.kutu ? rh * .62 : rh * (.6 + R() * .3); if (R() < (o.bos || .08)) { cx += bw + 4; continue; } s += rc(cx, by - bh - 3, bw, bh, pick(pal), o.kutu ? ' rx="3"' : ''); cx += bw + (o.kutu ? 6 : 1); } s += rc(x, by - 3, w, 3, lt(o.c || '#5A3A28', .15)); }
  return s; }
function saksi(x, fy, s2, c) { return g(x, fy, pa('M-9 0l-3 -18h24l-3 18Z', '#B5644A') + el(0, -34, 16, 20, c || '#4E7A4A') + el(-10, -28, 9, 14, dk(c || '#4E7A4A', .15)) + el(9, -40, 8, 13, lt(c || '#4E7A4A', .15)), s2 || 1); }
function sarkit(x, y, len, c, r2) { return ln(x, y, x, y + len, '#2A2024', 1.6) + pa('M' + (x - (r2 || 14)) + ' ' + (y + len + 12) + 'q' + (r2 || 14) + ' -26 ' + (r2 || 14) * 2 + ' 0Z', c || '#3A3034') + el(x, y + len + 12, (r2 || 14) - 2, 3, '#FFE2B0'); }
function tabela(x, y, s, size, o) { o = o || {}; const tw = yazW(s, size, o.cls), w = o.w || tw + size * 1.5, h = size * 1.7; return rc(x - w / 2, y - h / 2, w, h, o.bg || '#3A2428', ' rx="4"') + rc(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, 'none', ' rx="3" stroke="' + (o.cer || '#D9A64A') + '" stroke-width="1.5"') + tx(x, y + size * .36, s, size, o.fg || '#F2E6D0', ' class="' + (o.cls || 'an') + '" textLength="' + f(Math.min(tw, w - size)) + '" lengthAdjust="spacingAndGlyphs"'); }
const kapi = (x, fy, c) => rc(x - 4, fy - 144, 68, 144, '#F2E6D0') + rc(x, fy - 140, 60, 140, c || '#6A4030') + rc(x + 6, fy - 132, 48, 56, dk(c || '#6A4030', .15), ' rx="2"') + rc(x + 6, fy - 68, 48, 60, dk(c || '#6A4030', .15), ' rx="2"') + ci(x + 50, fy - 70, 3.4, '#D9A64A');
    function yapimKaplama(x, y, w, h, metin) {
      return pa('M' + x + ' ' + y + 'h' + w + 'v' + (h - 6) + 'q-10 -8 -20 0q-12 -10 -24 0q-12 -8 -26 0H' + x + 'Z', '#F6F2EA', ' opacity=".3"') +
        [.18, .42, .7, .9].map(function (t) { return ln(x + w * t, y + 4, x + w * t - 4, y + h - 14, '#fff', 1.4, ' opacity=".4"'); }).join('') +
        tabela(x + w / 2, y + h * .46, metin || 'Yapım aşamasında', 14, { bg: '#7A2E3A', fg: '#FFF6E6', cer: '#FFD9C0', cls: 'fr' });
    }

    /* ===================== ODALAR ===================== */
function odaFindik(x, y, w) { R = rnd(107);
const F = y + 191; let s = oda(x, y, w, 199, { duvar: '#5A4650', zemin: '#4A3A3E' });
  /* yeşil perde (sonsuz fon) */
  s += pa('M' + (x + 20) + ' ' + (y + 14) + 'h250v150q0 22 22 26h-294Z', '#4E9A62') + pa('M' + (x + 20) + ' ' + (y + 14) + 'h250v150q0 22 22 26h-294Z', 'url(#apkar)') + rc(x + 14, y + 10, 262, 6, '#2A2024');
  /* karton ağaçlar + mantar */
  [[x + 60, 1], [x + 228, .8]].forEach(q => { s += g(q[0], F - 6, rc(-7, -70, 14, 70, '#7A4E32') + ci(0, -92, 34, '#3E7A4A') + ci(-20, -74, 22, '#356A40') + ci(22, -76, 22, '#4A8A54') + pa('M-22 0h44l-6 -6h-32Z', '#5A3A28'), q[1]); });
  s += g(x + 196, F - 4, rc(-4, -16, 8, 16, '#F2E6D0') + pa('M-14 -14q14 -18 28 0Z', '#C8372D') + ci(-5, -19, 2, '#fff') + ci(5, -20, 2, '#fff'));
  /* kuklacı + sincap kuklası */
  s += g(x + 132, F - 4, rc(-26, -52, 52, 52, '#3A2E38') + rc(-30, -56, 60, 6, '#5A4650'));
  s += g(x + 132, F - 60, '<path d="M14 -6C40 -10 44 -52 22 -58C10 -60 6 -46 16 -44" stroke="#B5642E" stroke-width="13" fill="none" stroke-linecap="round"/>' + el(0, -16, 13, 17, '#C8783A') + el(0, -12, 7, 10, '#F2D2B0') + ci(-2, -38, 11, '#C8783A') + pa('M-10 -46l-1 -9l6 5ZM2 -48l5 -8l2 9Z', '#C8783A') + ci(-6, -39, 1.8, '#1E1218') + ci(2, -39, 1.8, '#1E1218') + el(-2, -33, 3, 2, '#3A2028') + el(-13, -18, 5, 4, '#8A5A30'), 1);
  s += kisi(x + 172, F, P({ poz: 'isaret', ters: 1, h: 108, ust: '#2A2024', sac: '#7A5A3A', uzun: 1 }));
  /* softbox'lar */
  [[x + 300, 0], [x + 30, 1]].forEach(q => { s += ln(q[0], F, q[0], y + 62, '#2A2024', 3) + pa('M' + (q[0] - 14) + ' ' + F + 'l14 -22l14 22', null, ' stroke="#2A2024" stroke-width="2.4"') + g(q[0], y + 54, pa('M-24 -22h48v44h-48Z', '#FFF6E6') + pa('M-24 -22h48v44h-48Z', null, ' stroke="#2A2024" stroke-width="4"'), 1, ' transform="rotate(' + (q[1] ? 14 : -14) + ')"') + glow(q[0], y + 54, 120, 110, 'c', .8); });
  /* kamera + operatör, yönetmen koltuğu */
  s += g(x + 372, F, pa('M0 -70L-22 0M0 -70L22 0M0 -70V0', null, ' stroke="#2A2024" stroke-width="3"') + rc(-26, -98, 46, 28, '#2A2024', ' rx="4"') + rc(-44, -92, 20, 16, '#3A3034', ' rx="2"') + ci(-46, -84, 7, '#6A5A54') + rc(4, -108, 20, 10, '#3A3034') + ci(16, -84, 3, '#FF4A3A') + glow(16, -84, 12, 12, 'r', .9));
  s += kisi(x + 410, F, P({ poz: 'isaret', ters: 1, h: 110, ust: '#7A2E3A', sapka: '#2A2024' }));
  s += ln(x + 430, y + 8, x + 300, y + 40, '#2A2024', 2.4) + el(x + 296, y + 42, 12, 5, '#5A5458', ' transform="rotate(14 ' + (x + 296) + ' ' + (y + 42) + ')"');
  /* kurgu masası */
  s += masa(x + 500, F, 150, 48) + ekran(x + 510, F - 108, 62, 40, rc(x + 512, F - 106, 58, 20, '#4E9A62') + ci(x + 541, F - 96, 6, '#C8783A') + [0, 1, 2].map(i => rc(x + 512, F - 84 + i * 5, 20 + i * 14, 3.4, ['#C8372D', '#D9A64A', '#2E7A70'][i])).join('')) + ekran(x + 580, F - 108, 62, 40, [0, 1, 2, 3, 4].map(i => rc(x + 583 + (i % 2) * 12, F - 104 + i * 7, 28 + (i * 7) % 20, 4.4, ['#C8372D', '#2E7A70', '#D9A64A', '#8A5A7A', '#C8703A'][i])).join(''));
  s += sandalye(x + 590, F, '#2A2024', 1) + kisi(x + 596, F, P({ poz: 'otur', ters: 1, h: 108, ust: '#D9A27A' }));
  /* afiş + YAYINDA + kapı */
  s += g(x + 462, y + 26, rc(-34, 0, 68, 92, '#F2E6D0') + rc(-30, 4, 60, 60, '#3E7A4A') + ci(0, 34, 16, '#C8783A') + pa('M-8 22l-1 -9l6 5ZM4 20l5 -8l2 9Z', '#C8783A') + tx(0, 76, 'FINDIK’IN', 9, '#3A2428', ' class="an"') + tx(0, 87, 'MASAL ORMANI', 8, '#3A2428', ' class="an"'));
  s += kapi(x + 606 + 0, F + 0, '#3A2E38').replace(/translate/g, 'translate');
  s = s.replace(kapi(x + 606, F, '#3A2E38'), '');
  s += tabela(x + 618, y + 30, 'YAYINDA', 17, { bg: '#C8372D', cer: '#FFD9C0', fg: '#FFF6E6' }) + glow(x + 618, y + 30, 90, 40, 'r', .8);
  s += raf(x + 666, y + 60, 12, 100, 1, ['#000'], { bos: 1 }) ;
  return s + odaSon(x, y, w, 199, [[x + 300, y + 60, 200, 150, 'c', .5], [x + 560, y + 80, 170, 130, 'w', .5]]) ; 
}

function odaArrowtile(x, y, w) { R = rnd(114);
const F = y + 191; let s = oda(x, y, w, 199, { duvar: '#E9DCC4', zemin: '#7A5238' });
  /* beyaz tahta: ok bulmacası */
  s += rc(x + 96, y + 24, 150, 100, '#8A8480', ' rx="3"') + rc(x + 100, y + 28, 142, 92, '#FBF6EC');
  const oc = ['#C8372D', '#D9A64A', '#2E7A70', '#C8703A', '#7A2E3A'];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const cx = x + 114 + i * 22, cy = y + 42 + j * 21; if ((i * 5 + j * 3) % 7 === 0) continue; s += rc(cx - 9, cy - 9, 18, 18, oc[(i * 2 + j * 3) % 5], ' rx="4"') + '<path transform="translate(' + cx + ',' + cy + ') rotate(' + [0, 90, 180, 270][(i + j * 3 + i * j) % 4] + ')" d="M0 -6L5.4 0H2.2V6H-2.2V0H-5.4Z" fill="#FFF6E6"/>'; }
  /* neon tabela + oyun makinesi */
  s += tabela(x + 288, y + 44, 'Arrowtile', 15, { bg: '#C8372D', fg: '#FFF6E6', cer: '#FFD9C0', cls: 'fr', ls: .5 }) + glow(x + 288, y + 44, 80, 30, 'r', .5);
  s += g(x + 40, F, rc(-24, -130, 48, 130, '#7A2E3A', ' rx="4"') + rc(-20, -122, 40, 20, '#D9A64A', ' rx="2"') + rc(-18, -96, 36, 34, '#2E7A70') + '<path transform="translate(0,-79)" d="M0 -10L9 0H3.6V10H-3.6V0H-9Z" fill="#FFF6E6"/>' + pa('M-24 -58h48l6 14h-60Z', '#5A2028') + ci(-8, -52, 4, '#C8372D') + ci(8, -52, 3, '#D9A64A') + glow(0, -80, 46, 40, 't', .5));
  s += kisi(x + 74, F, P({ poz: 'dur', ters: 1, h: 104, ust: '#2E7A70' }));
  /* geliştirici masaları */
  s += masa(x + 150, F, 170, 46) + ekran(x + 162, F - 100, 54, 36, [0, 1, 2].map(i => [0, 1, 2, 3].map(j2 => rc(x + 166 + j2 * 12, F - 96 + i * 11, 9, 8, oc[(i + j2) % 5], ' rx="2"')).join('')).join('')) + ekran(x + 252, F - 100, 54, 36, [0, 1, 2, 3, 4].map(i => rc(x + 256 + (i % 3) * 6, F - 96 + i * 6.4, 20 + (i * 9) % 22, 3.4, i % 2 ? '#8A8480' : '#C8703A')).join(''));
  s += sandalye(x + 200, F, '#3A2E38') + kisi(x + 190, F, P({ poz: 'otur', h: 106, ust: '#C8703A', uzun: 1 })) + sandalye(x + 292, F, '#3A2E38') + kisi(x + 282, F, P({ poz: 'otur', h: 108, ust: '#7A2E3A' }));
  s += sarkit(x + 170, y + 8, 22) + sarkit(x + 262, y + 8, 22) + saksi(x + 322, F, .8);
  return s + odaSon(x, y, w, 199, [[x + 170, y + 60, 150, 120], [x + 262, y + 60, 150, 120]]);
}

function odaMozaik(x, y, w, bitti) { R = rnd(121);
  const F = y + 191; let s = rc(x, y, w, 199, '#B8A898') + tex(x, y, w, 199, 'tStone', .9) + rc(x, F - 18, w, 26, '#8A8078') + rc(x, y + 60, 120, 40, 'url(#aptugla)', ' opacity=".55"') + rc(x + 230, y + 120, 90, 46, 'url(#aptugla)', ' opacity=".5"');
  /* duvarda yarım mozaik pano */
  const mc = ['#C8372D', '#D9A64A', '#2E7A70', '#C8703A', '#F2E6D0', '#7A2E3A', '#5E7F4E'];
  for (let j = 0; j < 9; j++) for (let i = 0; i < 12; i++) { if (!bitti && i + j * .7 > 7.5 + ((i * 7 + j * 3) % 3)) continue; s += rc(x + 110 + i * 12, y + 26 + j * 12, 10.6, 10.6, mc[(i * 5 + j * 3 + (i * j) % 4) % 7], ' rx="1.5"'); }
  s += rc(x + 106, y + 22, 152, 116, 'none', ' stroke="#F2E6D0" stroke-width="1.4" stroke-dasharray="5 5" opacity=".7"');
  /* merdiven + usta (bitmiş kat: yok) */
  if (!bitti) s += g(x + 232, F, pa('M-20 0L-6 -124M22 0L8 -124', null, ' stroke="#C9925A" stroke-width="5"') + [22, 46, 70, 94].map(d => ln(-17 + d * .11, -d, 19 - d * .11, -d, '#C9925A', 4)).join(''));
  if (!bitti) s += kisi(x + 226, F - 46, P({ poz: 'uzan', ters: 1, h: 104, ust: '#E9DCC4', alt: '#5A4E48', sapka: '#E9963A', golge: false }));
  /* naylon örtü, kovalar, koli, çıplak ampul, sehpa */
  if (!bitti) s += pa('M' + (x + 262) + ' ' + (y + 8) + 'h70v172q-10 -8 -20 0q-12 -10 -24 0q-12 -8 -26 0Z', '#F6F2EA', ' opacity=".4"') + [276, 296, 316].map(d => ln(x + d, y + 10, x + d - 4, y + 176, '#fff', 1.4, ' opacity=".5"')).join('');
  s += g(x + 30, F, pa('M-12 0l-2 -22h28l-2 22Z', '#C8372D') + el(0, -22, 14, 4, '#F2E6D0') + pa('M24 0l-2 -18h24l-2 18Z', '#2E7A70') + el(34, -18, 12, 3.4, '#BFE6DC')) + g(x + 78, F, rc(0, -34, 46, 34, '#C9925A') + ln(0, -17, 46, -17, '#8A6238', 1.4) + rc(8, -60, 36, 26, '#B8824A') + ln(23, -34, 23, 0, '#F2E6D0', 3, ' opacity=".5"'));
  s += ln(x + 170, y, x + 170, y + 34, '#2A2024', 1.6) + ci(x + 170, y + 40, 7, '#FFE9B8');
  s += g(x + 300, F, pa('M-26 0L-16 -86M26 0L16 -86', null, ' stroke="#8A6238" stroke-width="4"') + rc(-34, -110, 68, 46, '#F6F0E4') + tx(0, -92, 'Mozaik', 15, '#7A2E3A', ' class="fr"') + (bitti ? '' : tx(0, -76, 'çok yakında', 10, '#5A4A44', ' class="fr"')));
  if (bitti) s += g(x + 232, F, rc(-30, -34, 60, 34, '#8A5A3C', ' rx="3"') + rc(-26, -40, 52, 8, '#C9925A', ' rx="3"')) + kisi(x + 232, F - 34, P({ poz: 'dur', ters: 1, h: 100, ust: '#7A2E3A', golge: false }));
  s += kisi(x + 150, F, P({ poz: 'tasi', h: 104, ust: '#C8703A', alt: '#5A4E48', sapka: '#E9963A', kutu: '#8A8480' }));
  return s + odaSon(x, y, w, 199, [[x + 170, y + 44, 150, 130, 'w', .8]]); 
}

function odaTidy(x, y, w) { R = rnd(128);
const F = y + 191; let s = oda(x, y, w, 199, { duvar: '#CDD6BE', zemin: '#9A6A44', lambri: '#E9E0CC' });
  s += pencere(x + 26, y + 30, 62, 84, { perde: '#F2E6D0' });
  /* kusursuz düzenli raf duvarı */
  s += raf(x + 112, y + 22, 150, 132, 4, ['#E9DCC4', '#C8A27A', '#8AA08A', '#D9B8A0', '#B5644A', '#F2E6D0'], { kutu: 1, c: '#B88A5A', bos: 0 });
  s += [[x + 128, y + 22 + 30], [x + 220, y + 22 + 62]].map(q => g(q[0], q[1], el(0, -10, 8, 9, '#4E7A4A') + rc(-5, -4, 10, 6, '#F2E6D0'))).join('');
  s += kisi(x + 236, F, P({ poz: 'uzan', ters: 1, h: 106, ust: '#D9A27A', uzun: 1, sac: '#5A3424' })) + g(x + 205, F - 106, rc(0, 0, 22, 15, '#8AA08A', ' rx="3"'));
  /* kanepe, halı, lamba, sepet */
  s += el(x + 100, F + 2, 90, 7, '#C8A27A', ' opacity=".8"') + g(x + 60, F, rc(-44, -34, 96, 26, '#B5644A', ' rx="8"') + rc(-48, -60, 104, 34, '#C8755A', ' rx="10"') + rc(-52, -40, 14, 36, '#A8543E', ' rx="6"') + rc(46, -40, 14, 36, '#A8543E', ' rx="6"') + rc(-30, -50, 24, 20, '#F2E6D0', ' rx="5"') + rc(8, -50, 24, 20, '#8AA08A', ' rx="5"') + rc(-40, -8, 5, 8, '#3A2428') + rc(42, -8, 5, 8, '#3A2428'));
  s += kisi(x + 66, F - 2, P({ poz: 'otur', h: 100, ust: '#7A8A5A', golge: false }));
  s += g(x + 296, F, ln(0, 0, 0, -110, '#3A3034', 3) + pa('M-18 -106q18 -34 36 0Z', '#F2DCB8') + rc(-10, -3, 20, 3, '#3A3034')) + saksi(x + 322, F, .9, '#5E8A5A') + tabela(x + 288, y + 30, 'Tidy Nook', 13, { bg: '#F6F0E4', fg: '#5A6A4A', cer: '#8AA08A', cls: 'fr', ls: .5 });
  return s + odaSon(x, y, w, 199, [[x + 296, y + 80, 150, 130], [x + 150, y + 30, 170, 110, 'w', .45]]);
}

function odaMiyo(x, y, w) { R = rnd(135);
  const F = y + 191; let s = oda(x, y, w, 199, { duvar: '#F0C4A8', zemin: '#8A5A3C' });
  s += pencere(x + 232, y + 28, 70, 88, { perde: '#C8603A' }) + kedi(x + 268, y + 122, 1.1, '#3A3034', 'otur');
  /* kedi ağacı */
  s += g(x + 44, F, rc(-7, -150, 14, 150, '#C9A27A') + Array.from({ length: 16 }, (_, i) => ln(-7, -6 - i * 9, 7, -9 - i * 9, '#A8825A', 1.4)).join('') + rc(-30, -6, 60, 6, '#E9DCC4') + rc(-34, -84, 50, 8, '#E9DCC4', ' rx="3"') + rc(-22, -156, 56, 9, '#E9DCC4', ' rx="3"') + rc(6, -52, 40, 34, '#D9B8A0', ' rx="6"') + ci(26, -35, 11, '#5A3A28'));
  s += kedi(x + 50, F - 156, 1.15, '#D98A4A', 'uyu') + kedi(x + 28, F - 84, .9, '#E9DCC4', 'otur', 1);
  /* çocuğun kedi çizimi + fotoğraflar */
  s += g(x + 128, y + 30, rc(-30, 0, 60, 46, '#FBF6EC', ' transform="rotate(-4)"') + '<g transform="rotate(-4)" fill="none" stroke="#E9963A" stroke-width="2.4" stroke-linecap="round"><path d="M-12 30q-4 -18 8 -20q14 0 10 20Z"/><circle cx="-2" cy="12" r="6"/><path d="M-7 8l-1 -5l4 2M1 6l3 -4l1 5M8 28q10 0 8 -10"/></g>' + ci(0, 2, 2.4, '#C8372D') + tx(8, 42, 'Miyo', 9, '#C8372D', ' class="el" transform="rotate(-4)"'));
  s += [[x + 180, y + 34, 5], [x + 204, y + 50, -6]].map(q => g(q[0], q[1], rc(-11, -13, 22, 26, '#FBF6EC', ' transform="rotate(' + q[2] + ')"') + rc(-9, -11, 18, 17, '#D9A27A', ' transform="rotate(' + q[2] + ')"'))).join('');
  /* masa: uyuyan kedi + dizüstü + çalışan */
  s += masa(x + 110, F, 130, 46, '#A8724A') + g(x + 196, F - 46, rc(-22, -3, 44, 3, '#8A8480') + pa('M-18 -3l-4 -28h40l4 28Z', '#3A3034') + pa('M-15 -6l-3 -22h34l3 22Z', '#F6EAD6')) + glow(x + 196, F - 62, 46, 36, 'c', .5) + kedi(x + 140, F - 46, 1.05, '#8A8480', 'uyu', 1);
  s += sandalye(x + 232, F, '#7A4E32', 1) + kisi(x + 240, F, P({ poz: 'otur', ters: 1, h: 106, ust: '#7A2E3A', uzun: 1, sac: '#2A1A16' }));
  /* çocuk + olta oyuncak + kedi */
  s += kisi(x + 290, F, P({ poz: 'isaret', ters: 1, h: 78, ust: '#D9A64A', alt: '#7A2E3A', uzun: 1, sac: '#4A2E20' })) + pa('M' + (x + 267) + ' ' + (F - 62) + 'q-18 -6 -22 30', null, ' stroke="#3A2428" stroke-width="1"') + ci(x + 245, F - 30, 4, '#C8372D') + kedi(x + 232 - 150 + 150, F, 0, '#000', 'otur') + kedi(x + 318, F, .8, '#D98A4A', 'otur', 1);
  s += g(x + 96, F, el(0, -3, 11, 4, '#C8372D') + el(0, -5, 8, 2.4, '#8A5A3C')) + tabela(x + 150, y + 104, 'Miyo', 14, { bg: '#C8372D', fg: '#FFF6E6', cer: '#FFD9C0', cls: 'fr', ls: .5 }) + sarkit(x + 170, y + 8, 14, '#C8603A');
  return s + odaSon(x, y, w, 199, [[x + 170, y + 50, 170, 130]]); 
}

function odaZamanname(x, y, w) { R = rnd(142);
const F = y + 191; let s = oda(x, y, w, 199, { duvar: '#6A3A38', zemin: '#5A3624', lambri: '#4A2A22' });
  const kp = ['#7A2E3A', '#3E5A4A', '#B5644A', '#D9B26A', '#4A3A44', '#8A5A3C', '#E9DCC4', '#5A2028'];
  s += raf(x + 10, y + 14, 330, 160, 6, kp, { c: '#4A2A1E' });
  /* raf merdiveni + kitap uzanan kişi */
  s += g(x + 250, F, pa('M-16 0L-4 -168M18 0L6 -168', null, ' stroke="#B8824A" stroke-width="4.4"') + [24, 50, 76, 102, 128, 154].map(d => ln(-14 + d * .07, -d, 16 - d * .07, -d, '#B8824A', 3.4)).join(''));
  s += kisi(x + 246, F - 52, P({ poz: 'uzan', ters: 1, h: 104, ust: '#D9B26A', alt: '#4A3A30', golge: false, sac: '#B8B0A8' }));
  /* pirinç harfli isim */
  s += rc(x + 356, y + 16, 316, 30, '#3A2018') + tx(x + 514, y + 38, 'ZAMANNAME', 22, '#E9C27A', ' class="sf" letter-spacing="6"');
  /* eski baskı makinesi */
  s += g(x + 400, F, rc(-40, -12, 80, 12, '#2A2024') + rc(-34, -86, 9, 76, '#3A3034') + rc(25, -86, 9, 76, '#3A3034') + rc(-40, -98, 80, 14, '#2A2024', ' rx="3"') + rc(-4, -84, 8, 34, '#8A8480') + rc(-28, -52, 56, 9, '#5A5458') + rc(-30, -40, 60, 8, '#8A6238') + rc(-26, -43, 52, 4, '#FBF6EC') + ln(0, -98, 46, -120, '#3A3034', 5) + ci(48, -121, 6, '#D9A64A') + ci(0, -105, 12, '#3A3034') + ci(0, -105, 5, '#D9A64A'));
  s += g(x + 458, F, rc(0, -24, 34, 24, '#FBF6EC') + [1, 2, 3, 4, 5].map(i => ln(0, -i * 4, 34, -i * 4, '#C9B594', 1)).join('') + rc(13, -24, 8, 24, '#C8372D'));
  /* çerçeveli eski harita + küre */
  s += g(x + 400, y + 60, rc(-40, 0, 80, 54, '#8A6238') + rc(-36, 4, 72, 46, '#E9D2A8') + pa('M-26 34q6 -22 20 -16q8 -10 20 -2q12 2 10 16q-18 8 -30 2q-12 4 -20 0Z', '#B88A5A', ' opacity=".8"') + ln(-36, 27, 36, 27, '#8A6238', .8) + ln(0, 4, 0, 50, '#8A6238', .8));
  /* okuma masası: yeşil banker lambaları + okurlar */
  s += masa(x + 500, F, 172, 44, '#5A3220');
  [x + 540, x + 630].forEach(lx => { s += rc(lx - 2, F - 68, 4, 24, '#D9A64A') + rc(lx - 9, F - 47, 18, 3, '#D9A64A') + rc(lx - 18, F - 76, 36, 11, '#2E7A5E', ' rx="5.5"') + glow(lx, F - 56, 60, 34, 'w', .9); });
  s += g(x + 578, F - 44, pa('M-16 0l16 -4l16 4v-12l-16 -4l-16 4Z', '#FBF6EC') + ln(0, -4, 0, -16, '#C9B594', 1)) + g(x + 520, F - 44, rc(0, -5, 22, 5, '#7A2E3A') + rc(2, -10, 20, 5, '#3E5A4A'));
  s += sandalye(x + 520, F, '#4A2A1E') + kisi(x + 512, F, P({ poz: 'otur', h: 106, ust: '#4A6A6A', sac: '#B8B0A8' })) + sandalye(x + 600, F, '#4A2A1E') + kisi(x + 592, F, P({ poz: 'otur', h: 104, ust: '#B5644A', uzun: 1 })) + sandalye(x + 664, F, '#4A2A1E', 1) + kisi(x + 668, F, P({ poz: 'otur', ters: 1, h: 108, ust: '#E9DCC4' }));
  s += pencere(x + 496, y + 60, 56, 70, { perde: '#7A2E3A' }) + g(x + 600, y + 120, ci(0, 0, 15, '#4A8A7A') + pa('M-10 -6q8 -8 14 0q6 8 -4 12q-10 2 -10 -12Z', '#C9A86A') + ln(0, 15, 0, 24, '#8A6238', 3) + rc(-10, 23, 20, 3, '#8A6238'), 1) + rc(x + 580, y + 147, 44, 4, '#4A2A1E');
  s += kisi(x + 330, F, P({ poz: 'tasi', h: 106, ust: '#5E7F4E', kutu: '#7A2E3A' }));
  return s + odaSon(x, y, w, 199, [[x + 170, y + 20, 220, 90, 'w', .35], [x + 585, y + 130, 190, 90, 'w', .5]]); 
}

function odaLid(x, y, w) { R = rnd(149);
const F = y + 191; let s = oda(x, y, w, 199, { duvar: '#E6DCC0', zemin: '#8A5E3C', lambri: '#B89A6A' });
  /* kara tahta */
  s += rc(x + 18, y + 24, 150, 86, '#8A6238') + rc(x + 23, y + 29, 140, 76, '#2E4A3E') + tx(x + 93, y + 52, 'Sınav Hazırlık', 15, '#F2EEDC', ' class="el"') + tx(x + 93, y + 72, '33 soru · 60 dakika', 11, '#F2EEDC', ' class="el" opacity=".85"') + tx(x + 93, y + 92, 'der · die · das', 12, '#FFD98A', ' class="el"') + rc(x + 60, y + 106, 30, 4, '#F2EEDC');
  /* Almanya haritası + küçük bayrak */
  s += g(x + 218, y + 26, rc(-34, 0, 68, 84, '#FBF6EC') + pa('M-8 10l12 -4l10 6l4 10l-4 8l8 12l-6 10l-14 6l-12 -2l-6 -10l4 -10l-6 -8l6 -10l4 -10Z', '#C9B594', ' stroke="#8A6238" stroke-width="1.2"') + ci(8, 30, 2.4, '#C8372D') + rc(-28, 66, 22, 4.4, '#1E1A1A') + rc(-28, 70.4, 22, 4.4, '#D0162A') + rc(-28, 74.8, 22, 4.4, '#E9B44C') + tx(12, 78, 'Almanya', 8, '#5A4A44', ' class="fr"'));
  s += kisi(x + 180, F, P({ poz: 'isaret', ters: 1, h: 110, ust: '#7A2E3A', alt: '#3A2E38', sac: '#4A2E20' }));
  /* sıralar + öğrenciler (tahtaya bakar) */
  [x + 236, x + 292].forEach((dx, i) => { s += masa(dx - 30, F, 40, 40, '#B8824A') + g(dx - 20, F - 40, rc(-8, -3, 16, 3, '#FBF6EC')) + sandalye(dx + 14, F, '#5A3A28', 1) + kisi(dx + 20, F, P({ poz: 'otur', ters: 1, h: 100 + i * 4, uzun: i === 0 })); });
  s += pencere(x + 272, y + 28, 50, 70, {}) + rc(x + 24, y + 130, 50, 4, '#8A6238') + raf(x + 24, y + 134, 50, 30, 1, ['#C8372D', '#E9B44C', '#3E5A4A', '#1E1A1A']) + tabela(x + 300, y + 116, 'LiD Koçu', 12, { bg: '#3A2428', cls: 'fr', ls: .5 }) + sarkit(x + 130, y + 8, 10, '#E9DCC4', 18) + sarkit(x + 250, y + 8, 10, '#E9DCC4', 18);
  return s + odaSon(x, y, w, 199, [[x + 130, y + 40, 170, 130], [x + 250, y + 40, 150, 120]]);
}

function odaZarfla(x, y, w) { R = rnd(156);
  const F = y + 191; let s = oda(x, y, w, 199, { duvar: '#EAD6C6', zemin: '#7A5238' });
  /* ayırma gözleri */
  s += rc(x + 14, y + 22, 150, 110, '#8A5E3C');
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const gx = x + 18 + i * 20.6, gy = y + 26 + j * 21; s += rc(gx, gy, 18.6, 19, '#3A2418'); const n = Math.floor(R() * 4); for (let q = 0; q < n; q++) s += rc(gx + 2 + q * 4, gy + 5 + (q % 2) * 2, 3, 13 - (q % 2) * 2, pick(['#FBF6EC', '#F2D8C0', '#F6E6B8', '#E9C8C0'])); }
  /* ipe dizili davetiyeler */
  s += pa('M' + (x + 172) + ' ' + (y + 30) + 'Q' + (x + 250) + ' ' + (y + 52) + ' ' + (x + 330) + ' ' + (y + 28), null, ' stroke="#8A6238" stroke-width="1.4"') + [0, 1, 2, 3, 4, 5].map(i => { const t = (i + .5) / 6, px = x + 172 + 158 * t, py = y + 30 + 44 * t * (1 - t) * 2 - 2 * t; return g(px, py, rc(-11, 0, 22, 16, ['#FBF6EC', '#F6D8D0', '#F6E6B8'][i % 3], ' transform="rotate(' + (i % 2 ? 5 : -5) + ')"') + pa('M-11 0l11 9l11 -9', null, ' stroke="#C9A88A" stroke-width="1" transform="rotate(' + (i % 2 ? 5 : -5) + ')"') + ci(0, 9, 2.6, '#C8372D') + rc(-1.5, -4, 3, 6, '#8A6238')); }).join('');
  /* tezgâh: mühür basan görevli, terazi, koliler */
  s += rc(x + 150, F - 54, 150, 54, '#9A6A44') + rc(x + 146, F - 58, 158, 7, '#C9A27A', ' rx="2"') + rc(x + 158, F - 44, 60, 36, '#8A5A38', ' rx="2"') + rc(x + 228, F - 44, 60, 36, '#8A5A38', ' rx="2"');
  s += g(x + 190, F - 58, rc(-14, -9, 28, 9, '#FBF6EC') + ci(0, -5, 3, '#C8372D') + rc(18, -6, 26, 6, '#F6E6B8')) + g(x + 276, F - 58, rc(-12, -3, 24, 3, '#8A8480') + rc(-2, -20, 4, 18, '#8A8480') + pa('M-14 -20h28', null, ' stroke="#8A8480" stroke-width="2"') + el(-12, -16, 7, 2.4, '#D9A64A') + el(12, -16, 7, 2.4, '#D9A64A'));
  s += kisi(x + 224, F, P({ poz: 'otur', h: 124, ust: '#C8372D', golge: false, uzun: 1, sac: '#2A1A16' })).replace('scale(1.24,1.24)', 'scale(1.1,1.1)');
  s += g(x + 70, F, rc(-30, -30, 44, 30, '#C9925A') + ln(-30, -15, 14, -15, '#8A6238', 1.2) + rc(-20, -54, 36, 24, '#B8824A') + rc(18, -22, 30, 22, '#D9A66A') + ln(-8, -30, -8, 0, '#F2E6D0', 3, ' opacity=".5"'));
  s += kisi(x + 118, F, P({ poz: 'canta', ters: 1, h: 108, ust: '#D9A64A', alt: '#3A2E38', sapka: '#C8372D', kutu: '#C8372D' }));
  s += tabela(x + 250, y + 82, 'Zarfla', 15, { bg: '#C8372D', fg: '#FFF6E6', cer: '#FFD9C0', cls: 'fr', ls: .5 }) + g(x + 250, y + 124, tx(0, 0, 'Dijital Davetiye', 10, '#7A4A3A', ' class="fr"')) + sarkit(x + 100, y + 8, 12, '#C8603A') + sarkit(x + 240, y + 8, 12, '#C8603A') + saksi(x + 318, F, .8);
  return s + odaSon(x, y, w, 199, [[x + 100, y + 44, 150, 120], [x + 240, y + 44, 150, 120]]); 
}

function odaLobi(x, y, w) { R = rnd(163);
const F = y + 212, hh = 220; let s = oda(x, y, w, hh, { duvar: '#E9D8BC', zemin: '#D9C8B0', karo: 1, lambri: '#7A4E32' });
  /* giriş kapısı (arka duvarda, sokağa açılır) */
  s += rc(x + 26, F - 168, 104, 168, '#3A2428') + rc(x + 32, F - 162, 44, 162, 'url(#appgok)') + rc(x + 80, F - 162, 44, 162, 'url(#appgok)') + rc(x + 32, F - 162, 92, 162, 'url(#apcam)') + pa('M' + (x + 26) + ' ' + (F - 168) + 'a52 30 0 0 1 104 0Z', '#3A2428') + pa('M' + (x + 34) + ' ' + (F - 170) + 'a44 22 0 0 1 88 0Z', '#FFC98E', ' opacity=".7"') + [0, 1, 2, 3, 4].map(i => ln(x + 78, F - 170, x + 40 + i * 19, F - 190 + Math.abs(i - 2) * 6, '#3A2428', 2)).join('') + rc(x + 72, F - 90, 4, 30, '#D9A64A') + rc(x + 80, F - 90, 4, 30, '#D9A64A');
  
  /* pirinç posta kutuları + kapıcı masası + avize + palmiye */
  s += rc(x + 150, y + 54, 86, 60, '#8A6238') + Array.from({ length: 12 }, (_, i) => rc(x + 153 + (i % 4) * 20.4, y + 57 + Math.floor(i / 4) * 18.6, 18.6, 16.6, '#D9A64A', ' rx="1.5"') + rc(x + 157 + (i % 4) * 20.4, y + 62 + Math.floor(i / 4) * 18.6, 10, 2, '#5A3A18')).join('');
  s += rc(x + 160, F - 52, 96, 52, '#6A4030') + rc(x + 156, F - 56, 104, 7, '#8A5A3C', ' rx="2"') + rc(x + 170, F - 42, 76, 34, '#5A3424', ' rx="2"') + g(x + 236, F - 56, rc(-3, -22, 6, 22, '#D9A64A') + pa('M-12 -22q12 -18 24 0Z', '#2E7A5E') + glow(0, -14, 40, 26, 'w', .8)) + g(x + 190, F - 56, el(0, -4, 9, 4, '#D9A64A') + ci(0, -9, 3, '#D9A64A'));
  s += kisi(x + 206, F, P({ poz: 'dur', h: 110, ust: '#3A2E38', sapka: '#7A2E3A', golge: false })).replace(/<ellipse cx="-2"[^>]*>|<ellipse cx="7"[^>]*>/g, '');
  s += rc(x + 160, F - 52, 96, 52, '#6A4030', ' opacity=".0"');
  s += g(x + 142, y + 8, ln(0, 0, 0, 26, '#D9A64A', 2) + pa('M-30 34q30 22 60 0', null, ' stroke="#D9A64A" stroke-width="2.4"') + [-30, -15, 0, 15, 30].map(d => ci(d, 34 + (30 - Math.abs(d)) * .28, 5, '#FFF1D0') + glow(d, 36, 26, 26, 'w', .7)).join(''));
  s += saksi(x + 268, F, 1.5, '#4E7A4A') + kisi(x + 100, F, P({ poz: 'yuru', h: 112, ust: '#C8703A', uzun: 1 })) + kedi(x + 138, F, .9, '#E9DCC4', 'yuru');
  return s + odaSon(x, y, w, hh, [[x + 142, y + 46, 200, 150]]);
}

function odaKahve(x, y, w) { R = rnd(170);
  const F = y + 212, hh = 220; let s = oda(x, y, w, hh, { duvar: '#4E5A4A', zemin: '#7A5238' });
  s += pencere(x + 250, y + 40, 110, 120, { sil: true });
  /* bar arkası: raflar, espresso makinesi, menü tahtası */
  s += rc(x + 14, y + 26, 150, 5, '#8A6238') + rc(x + 14, y + 60, 150, 5, '#8A6238') + Array.from({ length: 11 }, (_, i) => rc(x + 20 + i * 13, y + 26 - 16 - (i % 3) * 3, 8, 16 + (i % 3) * 3, pick(['#F2E6D0', '#B5644A', '#D9A64A', '#7A8A5A']), ' rx="2"')).join('') + Array.from({ length: 9 }, (_, i) => rc(x + 22 + i * 15, y + 60 - 11, 10, 11, '#FBF6EC', ' rx="2"')).join('');
  s += rc(x + 178, y + 26, 60, 78, '#2A2024', ' rx="3"') + tx(x + 208, y + 44, 'MENÜ', 12, '#F2EEDC', ' class="an" letter-spacing="2"') + [['Kahve', '60 ₺'], ['Çay', '25 ₺'], ['Simit', '20 ₺'], ['Salep', '70 ₺']].map((q, i) => tx(x + 184, y + 60 + i * 12, q[0], 9, '#F2EEDC', ' class="el" text-anchor="start"') + tx(x + 232, y + 60 + i * 12, q[1], 9, '#FFD98A', ' class="el" text-anchor="end"')).join('');
  s += rc(x + 10, F - 62, 170, 62, '#3A2A24') + rc(x + 6, F - 66, 178, 8, '#C9A27A', ' rx="2"') + Array.from({ length: 8 }, (_, i) => rc(x + 16 + i * 20.5, F - 54, 16, 48, '#4A3A30', ' rx="2"')).join('');
  s += g(x + 60, F - 66, rc(-24, -34, 48, 34, '#C8372D', ' rx="5"') + rc(-28, -40, 56, 8, '#D9D2CA', ' rx="3"') + rc(-16, -22, 10, 14, '#2A2024') + rc(6, -22, 10, 14, '#2A2024') + ci(-11, -28, 2.4, '#FFF1D0') + ci(11, -28, 2.4, '#FFF1D0') + pa('M0 -40q-4 -10 2 -18q4 -8 -2 -16', null, ' stroke="#FFF6E6" stroke-width="3" opacity=".5" stroke-linecap="round"'));
  s += g(x + 130, F - 66, rc(-16, -22, 32, 22, '#FBF6EC', ' rx="3" opacity=".5"') + [-8, 0, 8].map(d => ci(d, -9, 5, 'none', ' stroke="#C9925A" stroke-width="3"')).join(''));
  s += kisi(x + 104, F, P({ poz: 'isaret', h: 132, ust: '#F2E6D0', alt: '#2A2024', golge: false, uzun: 1, sac: '#5A3424' })).replace('scale(1.32,1.32)', 'scale(1.12,1.12)') ;
  s += rc(x + 10, F - 62, 170, 62, '#3A2A24', ' opacity="0"');
  s += kisi(x + 196, F, P({ poz: 'dur', ters: 1, h: 110, ust: '#7A2E3A' }));
  /* masalar + müşteriler */
  [[x + 258, 0], [x + 330, 1]].forEach((q, i) => { s += g(q[0], F, rc(-2.5, -40, 5, 40, '#2A2024') + el(0, -1, 14, 3, '#2A2024') + el(0, -41, 24, 5, '#E9DCC4') + rc(-10, -50, 5, 8, '#B5442E', ' rx="2"') + rc(6, -49, 7, 7, '#FBF6EC', ' rx="2"')) + sandalye(q[0] - 30, F, '#8A5A3C') + kisi(q[0] - 38, F, P({ poz: 'otur', h: 104, uzun: i === 0 })) + (i ? '' : sandalye(q[0] + 30, F, '#8A5A3C', 1) + kisi(q[0] + 36, F, P({ poz: 'otur', ters: 1, h: 106 }))); });
  [x + 60, x + 130, x + 270, x + 330].forEach(lx => { s += sarkit(lx, y + 8, 26, '#B5644A', 13); });
  s += tabela(x + 300, y + 22, 'Lobi Kahvesi', 13, { bg: '#F6F0E4', fg: '#3A4A3A', cer: '#8AA08A', cls: 'sf', ls: .5 });
  return s + odaSon(x, y, w, hh, [[x + 60, y + 60, 130, 110], [x + 130, y + 60, 130, 110], [x + 270, y + 60, 130, 110], [x + 330, y + 60, 130, 110]]); 
}

function odaHazine(x, y, w, tutar) { R = rnd(177);
const hh = 165, F = y + 158; let s = rc(x, y, w, hh, '#7A6A62') + rc(x, y, w, hh, 'url(#aptas)') + tex(x, y, w, hh, 'tStone', .9) + rc(x, F - 12, w, 20, '#5A4E4A');
  /* tonoz kemerler */
  for (let i = 0; i < 3; i++) s += pa('M' + (x + i * 227) + ' ' + y + 'h227v34q-113 -52 -227 0Z', '#4A3E3C') + pa('M' + (x + i * 227) + ' ' + (y + 34) + 'q113 -52 227 0', null, ' stroke="#A89888" stroke-width="5"');
  /* raflar: külçeler + para keseleri */
  s += rc(x + 16, y + 44, 190, 106, '#3A3034') + [0, 1, 2].map(j => rc(x + 16, y + 76 + j * 36, 190, 4, '#8A8480') + Array.from({ length: j === 2 ? 3 : 7 }, (_, i) => pa('M' + (x + 24 + i * 26) + ' ' + (y + 76 + j * 36) + 'l3 -11h16l3 11Z', '#E9B44C') + pa('M' + (x + 27 + i * 26) + ' ' + (y + 65 + j * 36) + 'h16l-2 3h-12Z', '#FFE2A0')).join('')).join('') + glow(x + 110, y + 96, 150, 80, 'w', .45);
  [[x + 232, 1], [x + 262, .85], [x + 248, .7]].forEach((q, i) => { s += g(q[0], F - (i === 2 ? 30 : 0), pa('M-14 0q-6 -24 6 -30l-3 -7h22l-3 7q12 6 6 30Z', '#C9A27A') + ln(-2, -30, 14, -30, '#7A5230', 2.4) + tx(6, -8, '₺', 15, '#7A5230', ' class="an"'), q[1]); });
  /* yuvarlak çelik kasa kapısı (aralık) */
  s += g(x + 520, F - 68, ci(0, 0, 70, '#2A2024') + ci(0, 0, 62, '#3A2A20') + glow(0, 0, 60, 60, 'w', .5) + [0, 1].map(j => [0, 1, 2].map(i => pa('M' + (-28 + i * 20) + ' ' + (4 + j * 18) + 'l3 -9h13l3 9Z', '#E9B44C')).join('')).join(''));
  s += g(x + 604, F - 68, el(0, 0, 34, 72, '#8A8E92') + el(0, 0, 28, 64, '#A8ACB0') + el(-4, 0, 14, 30, '#6A6E72') + [0, 60, 120].map(a => '<path transform="rotate(' + a + ')" d="M-3 -26h6v52h-6Z" fill="#C9CDD0"/>').join('') + ci(0, 0, 6, '#D9A64A') + [-52, -26, 0, 26, 52].map(d => ci(22, d, 4, '#5A5E62')).join(''));
  /* sayım masası + veznedar + taşıyıcı */
  s += masa(x + 310, F, 120, 44, '#4A3226') + g(x + 400, F - 44, rc(-2, -30, 4, 30, '#2A2024') + pa('M-14 -30q14 -18 28 0Z', '#2E7A5E') + glow(0, -18, 60, 40, 'w', .9)) + [0, 1, 2, 3].map(i => rc(x + 322 + i * 14, F - 44 - 6 - i * 4, 11, 6 + i * 4, '#E9B44C', ' rx="1.5"')).join('') + g(x + 392, F - 44, rc(-22, -4, 30, 4, '#FBF6EC'));
  s += sandalye(x + 352, F, '#2A2024') + kisi(x + 344, F, P({ poz: 'otur', h: 106, ust: '#E9DCC4', alt: '#2A2024', sac: '#B8B0A8' })) + kisi(x + 464, F, P({ poz: 'tasi', h: 108, ust: '#7A2E3A', kutu: '#C9925A' }));
  s += tabela(x + 370, y + 58, 'HAZİNE', 17, { bg: '#2A2024' }) + (typeof tutar === 'number' && isFinite(tutar) ? tabela(x + 370, y + 88, '₺ ' + paraFmt(tutar), 12, { bg: '#2A2024', fg: '#F2E6D0', cls: 'fr' }) : '') + [x + 280, x + 470].map(lx => ln(lx, y + 26, lx, y + 44, '#2A2024', 2) + rc(lx - 7, y + 44, 14, 18, '#FFE2B0', ' rx="6" stroke="#2A2024" stroke-width="1.6"')).join('');
  s += pa('M' + x + ' ' + (y + 20) + 'h' + w, null, ' stroke="#8A5A4A" stroke-width="5"') + pa('M' + x + ' ' + (y + 28) + 'h' + w, null, ' stroke="#5A6A66" stroke-width="3"');
  return s + odaSon(x, y, w, hh, [[x + 280, y + 56, 140, 110], [x + 470, y + 56, 140, 110]]); 
}


    /* genel ofis odası: veride olup özel çizimi olmayan uygulamalar */
    function odaGenel(x, y, w, ad) { R = rnd(hashS(ad) + 3);
      var F = y + 191, h = hashS(ad), duv = ['#E3D2BA', '#D6DEC6', '#EAD0C4', '#D8D4E0', '#E8DCBE'][h % 5], zem = ['#8A5A3C', '#7A5238', '#9A6A44'][(h >> 3) % 3], ac = ['#C8372D', '#2E7A70', '#C8703A', '#7A2E3A', '#5E7F4E'][(h >> 5) % 5];
      var s = oda(x, y, w, 199, { duvar: duv, zemin: zem, lambri: lt(duv, .25) });
      s += pencere(x + 24, y + 30, 56, 80, { perde: ac }) + raf(x + 96, y + 26, 84, 74, 3, ['#E9DCC4', '#C8A27A', '#8AA08A', '#D9B8A0', ac], { kutu: 1, c: '#B88A5A' });
      s += rc(x + 200, y + 28, 100, 66, '#FBF6EC', ' rx="3"') + rc(x + 200, y + 28, 100, 66, 'none', ' rx="3" stroke="#8A8480" stroke-width="3"') + [0, 1, 2].map(function (i) { return rc(x + 210, y + 40 + i * 16, 36 + ((i * 17 + h) % 38), 5, i === 1 ? ac : '#8A8480', ' rx="2"'); }).join('');
      s += masa(x + 120, F, 200, 46) + ekran(x + 140, F - 100, 54, 36, [0, 1, 2, 3].map(function (i) { return rc(x + 144, F - 96 + i * 7.6, 24 + ((i * 13 + h) % 24), 4, i % 2 ? '#8A8480' : ac); }).join('')) + ekran(x + 238, F - 100, 54, 36, [0, 1, 2, 3, 4].map(function (i) { return rc(x + 242 + (i % 3) * 5, F - 96 + i * 6.4, 18 + ((i * 9 + h) % 22), 3.4, i % 2 ? ac : '#8A8480'); }).join(''));
      s += sandalye(x + 168, F, '#3A2E38') + kisi(x + 158, F, P({ poz: 'otur', h: 106, ust: ac })) + sandalye(x + 266, F, '#3A2E38') + kisi(x + 256, F, P({ poz: 'otur', h: 108, uzun: 1 }));
      s += saksi(x + 36, F, 1) + saksi(x + w - 18, F, .85) + sarkit(x + 160, y + 8, 22) + sarkit(x + 262, y + 8, 22);
      s += tabela(x + 56, y + 134, esc(ad), 13, { bg: ac, fg: '#FFF6E6', cer: '#FFE0D0', cls: 'fr', w: Math.min(w - 40, yazW(ad, 13, 'fr') + 22) });
      return s + odaSon(x, y, w, 199, [[x + 170, y + 60, 150, 120], [x + 262, y + 60, 150, 120]]);
    }
    /* boş daire: kiralık */
    function odaKiralik(x, y, w) { R = rnd(hashS('kiralik') + x);
      var F = y + 191, s = oda(x, y, w, 199, { duvar: '#E2D4C2', zemin: '#8A6444' });
      s += pencere(x + w * .5 - 36, y + 34, 72, 92, { perde: '#B8A898' }) + el(x + w * .5, F + 1, 90, 5, '#B8A090', ' opacity=".5"') +
        g(x + 40, F, rc(-20, -44, 40, 44, '#C9925A') + ln(-20, -22, 20, -22, '#8A6238', 1.2) + rc(-14, -70, 28, 26, '#B8824A')) +
        g(x + w - 54, F, pa('M-26 0L-16 -86M26 0L16 -86', null, ' stroke="#8A6238" stroke-width="4"') + [22, 46, 70].map(function (d) { return ln(-17 + d * .11, -d, 19 - d * .11, -d, '#C9925A', 4); }).join('')) +
        ln(x + w / 2, y + 10, x + w / 2, y + 44, '#2A2024', 1.6) + ci(x + w / 2, y + 50, 7, '#FFE9B8') +
        tabela(x + w / 2, y + 150, 'KİRALIK', 15, { bg: '#7A2E3A', fg: '#FFF6E6', cer: '#FFD9C0', cls: 'an' });
      return s + odaSon(x, y, w, 199, [[x + w / 2, y + 60, 110, 90, 'w', .5]]);
    }

    /* ===================== KATLARI ÇİZ ===================== */
    function odaCiz(u, x, y, w) {
      switch (u.k) {
        case 'findik': return odaFindik(x, y, w) + (veri.yt && veri.yt.var === false ? yapimKaplama(x, y, w, 199, 'Fındık · yapım aşamasında') : '');
        case 'zamanname': return odaZamanname(x, y, w) + (veri.site && veri.site.var === false ? yapimKaplama(x, y, w, 199, 'Zamanname · yapım aşamasında') : '');
        case 'arrowtile': return odaArrowtile(x, y, w);
        case 'mozaik': return odaMozaik(x, y, w, !!(u.a && u.a.kurulu != null));
        case 'tidy': return odaTidy(x, y, w);
        case 'miyo': return odaMiyo(x, y, w);
        case 'lid': return odaLid(x, y, w);
        case 'zarfla': return odaZarfla(x, y, w);
        case 'genel': return odaGenel(x, y, w, u.a.ad || u.a.id);
        default: return odaKiralik(x, y, w);
      }
    }
  /* hazine tutarı: 12.345 (tr-TR) */
    function paraFmt(v) { try { return new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(Math.round(v)); } catch (e) { return String(Math.round(v)); } }
    function hit(tip, id, ad, x, y, w, h) { hits.push({ tip: tip, id: id, ad: ad, x: x, y: y, w: w, h: h }); }
    katlar.forEach(function (kt, j) {
      var y = Y6 + j * FH;
      if (kt.tam) {
        S += odaCiz(kt.tam, RX0, y, RX1 - RX0);
        if (kt.tam.k === 'findik') hit('yt', 'yt', 'Fındık', RX0, y, RX1 - RX0, 199); else if (kt.tam.k === 'zamanname') hit('site', 'site', 'Zamanname', RX0, y, RX1 - RX0, 199);
      } else {
        var xs = [[RX0, 336], [RX0 + 350, RX1 - RX0 - 350]];
        kt.cift.forEach(function (u, q) {
          S += odaCiz(u, xs[q][0], y, xs[q][1]);
          if (u.a) hit('app', u.a.id, u.a.ad, xs[q][0], y, xs[q][1], 199);
        });
        S += rc(RX0 + 336, y, 14, 199, '#C9B098') + rc(RX0 + 336, y, 4, 199, '#FFF6E6', ' opacity=".25"');
      }
    });
    /* zemin kat: lobi + kahve */
    S += odaLobi(RX0, YG, 286) + odaKahve(RX0 + 300, YG, RX1 - RX0 - 300) + rc(RX0 + 286, YG, 14, 220, '#C9B098') + rc(RX0 + 286, YG, 4, 220, '#FFF6E6', ' opacity=".25"');
    /* bodrum: hazine */
    S += odaHazine(RX0, YB, RX1 - RX0, veri.hazine && veri.hazine.tutar);
    hit('hq', 'hq', 'Hazine', RX0, YB, RX1 - RX0, 165);

    /* ============ MERDİVEN BOŞLUĞU + KAFES ASANSÖR ============ */
    (function () {
      var x = SX0, w = SX1 - SX0, s = rc(x, Y6, w, YS - Y6, '#D9C8B0') + tex(x, Y6, w, YS - Y6, 'tPlaster', .5);
      var AX = x + 122, AW = 100, i; /* asansör kuyusu */
      var idx = []; for (i = TOP; i >= 0; i--) idx.push(i);
      var yOf = function (i) { return i >= 2 ? kat(i) : i === 1 ? YG : YB; }, hOf = function (i) { return i >= 2 ? 199 : i === 1 ? 220 : 165; };
      s += rc(AX, Y6, AW, YS - Y6 - 10, '#4A3A40');
      idx.forEach(function (i) {
        var y0 = yOf(i), hh = hOf(i), fl = y0 + hh;
        if (i > 0) s += pencere(x + 44, y0 + 36, 34, 60, { sil: false });
        s += ci(x + 20, y0 + 26, 5, '#FFE9B8') + glow(x + 20, y0 + 30, 60, 60, 'w', .6);
        var st = function (xa, ya, xb, yb, c) { var d = 'M' + xa + ' ' + ya, n = 7, dx = (xb - xa) / n, dy = (yb - ya) / n, k; for (k = 0; k < n; k++) d += 'v' + f(dy) + 'h' + f(dx); return pa(d + 'V' + (ya + 12) + 'Z', c) + pa(d, null, ' stroke="#FFF6E6" stroke-opacity=".35" stroke-width="1.4"'); };
        var top = fl - hh - 16;
        s += st(x + 108, fl - hh * .5 - 8, x + 14, top + 0, '#A8947E') + ln(x + 108, fl - hh * .5 - 44, x + 14, top - 36, '#2A2024', 2.4);
        s += rc(x + 100, fl - hh * .5 - 8, 22, 6, '#B8A48E');
        s += st(x + 8, fl, x + 104, fl - hh * .5 - 8, '#C2AE96') + ln(x + 8, fl - 36, x + 104, fl - hh * .5 - 44, '#2A2024', 2.6) + Array.from({ length: 7 }, function (_, k) { return ln(x + 14 + k * 13.6, fl - 6 - k * (hh * .5 - 8) / 7, x + 14 + k * 13.6, fl - 38 - k * (hh * .5 - 8) / 7, '#2A2024', 1.4); }).join('');
        if (i > 0) s += ci(x + 104, y0 + 22, 9, '#3A2428') + tx(x + 104, y0 + 26.4, String(i), 11, '#F2D9B0', ' class="an"');
      });
      s += kisi(x + 56, kat(ki(TOP - 1)) + 199 - 48, P({ poz: 'tasi', h: 96, ust: '#C8372D', sapka: '#C8372D', golge: false, kutu: '#C9925A' })) + kisi(x + 70, kat(ki(3)) + 199 - 60, P({ poz: 'yuru', ters: 1, h: 96, golge: false, uzun: 1 })) + kisi(x + 40, YG + 220 - 34, P({ poz: 'yuru', h: 98, ust: '#2E7A70', golge: false })) + kedi(x + 84, kat(ki(4)) + 199 - 76, .8, '#3A3034', 'otur') + kisi(x + 60, kat(2) + 199 - 54, P({ poz: 'yuru', h: 74, ust: '#D9A64A', golge: false, uzun: 1 }));
      s += kisi(x + 50, YB + 165 - 40, P({ poz: 'tasi', ters: 1, h: 94, ust: '#7A2E3A', golge: false, kutu: '#C9925A' }));
      var ck = kat(ki(3));
      s += ln(AX + AW / 2 - 6, Y6, AX + AW / 2 - 6, ck + 30, '#1E1218', 1.6) + ln(AX + AW / 2 + 6, Y6, AX + AW / 2 + 6, ck + 30, '#1E1218', 1.6) + rc(AX + AW - 16, kat(ki(TOP - 1)) + 60, 10, 90, '#5A5458');
      var cy = ck + 30;
      s += rc(AX + 8, cy, AW - 16, 162, '#7A4E32', ' rx="4"') + rc(AX + 13, cy + 6, AW - 26, 150, '#F2D8A8') + glow(AX + AW / 2, cy + 70, 90, 110, 'w', .8) + rc(AX + 13, cy + 6, AW - 26, 26, '#8A5E3C') + ci(AX + AW / 2, cy + 20, 6, '#FFF1D0') + kisi(AX + 36, cy + 154, P({ poz: 'dur', h: 104, ust: '#C8703A', golge: false, uzun: 1 })) + kisi(AX + 64, cy + 154, P({ poz: 'dur', ters: 1, h: 110, ust: '#3A2E38', golge: false })) + rc(AX + 8, cy + 156, AW - 16, 8, '#5A3624');
      s += rc(AX, Y6, AW, YS - Y6 - 10, 'url(#apkafes)', ' opacity=".8"');
      idx.forEach(function (i) { var y0 = yOf(i); s += rc(AX - 3, y0 - 16, AW + 6, 16, '#2A2024') + pa('M' + (AX + 10) + ' ' + (y0 + 26) + 'a40 26 0 0 1 80 0', null, ' stroke="#2A2024" stroke-width="3"') + ci(AX + AW / 2, y0 + 14, 3, '#D9A64A'); });
      s += rc(AX - 3, Y6, 4, YS - Y6 - 10, '#2A2024') + rc(AX + AW - 1, Y6, 4, YS - Y6 - 10, '#2A2024');
      S += s + rc(x, Y6, w, YS - Y6, 'url(#apkary)', ' opacity=".7"');
    })();

    /* ============ KESİT: DÖŞEMELER + DUVARLAR ============ */
    (function () {
      var s = '', i;
      var dos = function (y, h2) { return rc(BX0, y, BX1 - BX0, h2, '#B8A08A') + rc(BX0, y, BX1 - BX0, h2, 'url(#aptugla)', ' opacity=".25"') + rc(BX0 - 6, y, BX1 - BX0 + 12, 4, '#F2E0C8') + rc(BX0, y + h2 - 3, BX1 - BX0, 3, '#1E1218', ' opacity=".4"'); };
      for (i = TOP; i >= 2; i--) s += dos(kat(i) + 199, 16);
      s += dos(YG + 220, 15) + rc(BX0, YB + 165, BX1 - BX0, 10, '#4A3E3C');
      s += rc(BX0, T0, 14, YS - T0, 'url(#aptugla)') + rc(BX1 - 14, T0, 14, YS - T0, 'url(#aptugla)') + rc(RX1, Y6, 14, YS - Y6, '#C9B098') + rc(RX1, Y6, 4, YS - Y6, '#FFF6E6', ' opacity=".25"') + rc(BX0 + 12, T0, 3, YS - T0, '#1E1218', ' opacity=".3"');
      for (var y = Y6 + 25; y < YG; y += 44) s += rc(BX0 - 10, y, 22, 26, '#E0C8B0') + rc(BX1 - 12, y + 22, 22, 26, '#E0C8B0') + rc(BX0 - 10, y + 24, 22, 3, '#1E1218', ' opacity=".2"');
      s += rc(BX0 - 12, YG, 26, 235, '#A8988A') + rc(BX0 - 12, YG, 26, 235, 'url(#aptas)') + rc(BX1 - 14, YG, 26, 235, '#A8988A') + rc(BX1 - 14, YG, 26, 235, 'url(#aptas)');
      /* çiçeklikler: her ikinci katın altında */
      for (i = TOP; i >= 2; i--) if (i % 2 === 0) {
        [[RX0 + 60], [RX0 + 420], [RX0 + 600]].slice(0, i % 4 === 0 ? 2 : 3).forEach(function (q) {
          var yy = kat(i) + 199;
          s += rc(q[0], yy + 2, 70, 12, '#8A4E3A', ' rx="2"') + [8, 22, 36, 50, 62].map(function (d, k) { return ci(q[0] + d, yy - 2 - (k % 2) * 4, 7, '#4E7A4A') + ci(q[0] + d + 2, yy - 7 - (k % 2) * 4, 3, k % 2 ? '#F2E6D0' : '#D9483A'); }).join('');
        });
      }
      /* "yeni sürüm yayında" flaması: sürümü son 3 gün içinde ilk kez görülen uygulamanın odasının altında */
      var yeniler = [];
      katlar.forEach(function (kt, j) { if (kt.cift) kt.cift.forEach(function (u, q) { var a = u.a; if (a && typeof a.yeniSurumGun === 'number' && a.yeniSurumGun >= 0 && a.yeniSurumGun <= 3) yeniler.push({ j: j, q: q, u: u, gun: a.yeniSurumGun }); }); });
      yeniler.sort(function (m, n) { return m.gun - n.gun || m.j - n.j; }); yeniler = yeniler.slice(0, 2); /* en yeni en çok iki sürüm flaması */
      yeniler.forEach(function (yn) {
        var kt = katlar[yn.j];
        [yn.u].forEach(function (u) { var q = yn.q, j = yn.j, a = u.a;
          var bx = q === 0 ? RX0 + 60 : RX0 + 350 + 60, by = Y6 + j * FH + 199 + 4;
          s += g(bx, by, pa('M0 0h216v30l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7l-12 -7l-12 7Z', '#C8372D') + tx(108, 17, 'YENİ SÜRÜM YAYINDA', 13, '#FFF6E6', ' class="an" textLength="170" lengthAdjust="spacingAndGlyphs"'));
        });
      });
      S += s;
    })();

    /* ============ ÇATI: KORNİŞ, TERAS, BAYRAK KÖŞESİ, BEREKET SERASI ============ */
    S += (function () {
const T = Y6 - 20; let s = '';
  /* korniş + diş sırası + isim levhası */
  s += rc(BX0 - 22, T - 4, BX1 - BX0 + 44, 24, '#E6D0B8') + rc(BX0 - 22, T - 4, BX1 - BX0 + 44, 5, '#FFF2E0') + rc(BX0 - 14, T + 14, BX1 - BX0 + 28, 8, '#B89E88') + Array.from({ length: 60 }, (_, i) => rc(BX0 - 10 + i * 16.2, T + 20, 8, 8, '#D9C2AA')).join('') + rc(BX0 - 22, T + 18, BX1 - BX0 + 44, 3, '#1E1218', ' opacity=".3"');
  s += rc(BX0, T - 4, BX1 - BX0, 24, 'url(#apalac)');
  /* teras zemini ve korkuluk */
  s += rc(BX0 - 10, T - 44, BX1 - BX0 + 20, 8, '#E6D0B8') + Array.from({ length: 78 }, (_, i) => pa('M' + (BX0 - 4 + i * 12.4) + ' ' + (T - 4) + 'q-3 -16 0 -32h5q3 16 0 32Z', '#D9C2AA')).join('') + [BX0 - 12, 420, 880, BX1 - 14].map(px => rc(px, T - 54, 26, 50, '#E6D0B8') + rc(px - 3, T - 58, 32, 6, '#F2E0C8')).join('');
  /* Bereket serası */
  if (bereket) s += g(250, T - 48, glow(110, -60, 190, 120, 'w', .8) + rc(0, -84, 220, 84, '#FFE2B0', ' opacity=".55"') + pa('M-6 -84L110 -128L226 -84Z', '#FFE2B0', ' opacity=".5"') +
    [30, 64, 98, 132, 166, 200].map((d, i) => rc(d - 12, -22, 24, 22, '#8A5A3C') + el(d, -34, 14, 16, '#4E8A4A') + ci(d - 5, -36, 3.4, i % 2 ? '#D9483A' : '#E9963A') + ci(d + 6, -30, 3.4, '#D9483A')).join('') +
    '<g fill="none" stroke="#F6EEE0" stroke-width="3"><path d="M0 0V-84H220V0M-6 -84L110 -128L226 -84M55 0V-105M110 0V-128M165 0V-105M0 -42H220"/></g>' + rc(0, -84, 220, 84, 'url(#apcam)') + tabela(110, -144, 'Bereket Serası', 12, { bg: '#4E7A4A', fg: '#FFF6E6', cer: '#CDE6B8', cls: 'fr', ls: .5 }) + kisi(150, -2, P({ poz: 'isaret', ters: 1, h: 78, ust: '#C8703A', sapka: '#E9DCC4', golge: false })));
  if (!bereket) s += g(250, T - 48, rc(0, -18, 54, 18, '#8A5A3C') + [8, 20, 32, 44].map((d, i) => el(d, -24, 7, 9, '#5E8A4A') + ci(d, -27, 2.4, i % 2 ? '#F2E6D0' : '#D9483A')).join('')) + g(330, T - 48, rc(0, -18, 54, 18, '#8A5A3C') + [8, 20, 32, 44].map((d, i) => el(d, -24, 7, 9, '#5E8A4A') + ci(d, -27, 2.4, '#D9483A')).join(''));
  /* çatı bostanı kasaları */
  [[190, 0], [500, 1]].forEach(q => { s += g(q[0], T - 48, rc(0, -18, 54, 18, '#8A5A3C') + [8, 20, 32, 44].map((d, i) => el(d, -24, 7, 9, '#5E8A4A') + ci(d, -27, 2.4, i % 2 ? '#F2E6D0' : '#D9483A')).join('')); });
  /* çay köşesi + ışık dizisi */
  s += g(980, T - 48, rc(-3, -36, 6, 36, '#3A2428') + el(0, -37, 28, 5, '#E9DCC4') + rc(-12, -46, 5, 8, '#B5442E', ' rx="2"') + rc(6, -46, 5, 8, '#B5442E', ' rx="2"')) + kisi(944, T - 48, P({ poz: 'otur', h: 100, ust: '#7A2E3A', golge: false })) + kisi(1018, T - 48, P({ poz: 'otur', ters: 1, h: 100, ust: '#E9DCC4', golge: false, uzun: 1 })) + rc(930, T - 90, 22, 5, '#5A3A28') + rc(1012, T - 90, 22, 5, '#5A3A28');
  s += pa('M880 ' + (T - 150) + 'Q990 ' + (T - 110) + ' 1104 ' + (T - 150), null, ' stroke="#3A2428" stroke-width="1.4"') + Array.from({ length: 9 }, (_, i) => { const t = (i + .5) / 9, px = 880 + 224 * t, py = T - 150 + 80 * t * (1 - t); return ci(px, py + 4, 4, '#FFE2B0') + glow(px, py + 4, 22, 22, 'w', .8); }).join('') + rc(878, T - 156, 4, 110, '#3A2428') + rc(1102, T - 156, 4, 110, '#3A2428');
  /* su deposu, baca, çanak, güvercinler, kedi */
  s += g(1060, T - 48, '') + g(560, T - 48, rc(0, -70, 30, 70, '#9A6A58') + rc(-4, -76, 38, 8, '#7A4E40') + rc(50, -44, 60, 44, '#B8B0A8', ' rx="6"') + [0, 1, 2].map(i => rc(50, -36 + i * 12, 60, 2, '#8A8480')).join('') + rc(56, -8, 4, 8, '#5A5458') + rc(100, -8, 4, 8, '#5A5458'));
  s += g(840, T - 48, pa('M-22 -30a22 22 0 0 1 40 -12Z', '#E0D8D0') + ln(-2, -34, 8, 0, '#3A3034', 3) + ln(-2, -34, 12, -52, '#3A3034', 1.6)) + marti2(574, T - 124, 1) + marti2(1124, T - 106, .9) + kedi(876, T - 48, .9, '#D98A4A', 'otur');
  /* BAYRAK KÖŞESİ */
  const fx = 700, fy = T - 48;
  s += rc(fx - 150, fy - 12, 300, 12, '#E6D0B8') + rc(fx - 150, fy - 12, 300, 3, '#FFF2E0') + rc(fx - 150, fy - 2, 300, 2, '#C8372D');
  s += glow(fx, fy - 250, 320, 260, 'w', .25);
  s += bayrak('gs', fx - 112, fy - 12, 300, 132, { yari: yariDirek, kal: 3.2 }) + bayrak('dgs', fx + 104, fy - 12, 300, 132, { yari: yariDirek, kal: 3.2 }) + bayrak('tr', fx, fy - 12, 400, 168, { yari: yariDirek, kal: 4 });
  [fx - 112, fx, fx + 104].forEach(px => { s += rc(px - 10, fy - 26, 20, 14, '#B8A08A', ' rx="2"') + pa('M' + (px - 8) + ' ' + (fy - 30) + 'l8 -9l8 9Z', '#3A3034') + glow(px, fy - 40, 26, 30, 'c', .7); });
  s += kisi(fx + 190, fy, P({ poz: 'dur', ters: 1, h: 100, ust: '#3A2E38', golge: false }));
  return s;
    })();
    if (K.veil2) S += rc(BX0 - 60, Y0, BX1 - BX0 + 120, T0 + 40 - Y0, '#1E0F2A', ' opacity="' + K.veil2 + '"');
    if (bereket) hit('app', bereket.id, bereket.ad, 250 - 6, T0 - 48 - 190, 232, 190);

    /* ============ ÜST SOKAK (yanlar) + İSTİNAT DUVARI + MERDİVENLER ============ */
    S += (function () {
let s = '';
  /* yan kaldırımlar (üst kot) */
  s += rc(-10, UST, 180, 16, '#B8A898') + rc(1120, UST, 180, 16, '#B8A898');
  s += kisi(60, UST + 4, P({ poz: 'yuru', h: 104 })) + kisi(118, UST + 4, P({ poz: 'canta', ters: 1, h: 108, uzun: 1 })) + kedi(150, UST + 4, .9, '#3A3034', 'otur') + kisi(1180, UST + 4, P({ poz: 'yuru', ters: 1, h: 106, ust: '#E9DCC4' })) + kisi(1250, UST + 4, P({ poz: 'dur', h: 102, uzun: 1 }));
  /* istinat duvarı */
  [[-10, 180], [1120, 180]].forEach(q => { s += rc(q[0], UST + 16, q[1], YS - UST - 16, '#8A7A70') + rc(q[0], UST + 16, q[1], YS - UST - 16, 'url(#aptas)') + tex(q[0], UST + 16, q[1], YS - UST - 16, 'tStone', .9) + rc(q[0], UST + 16, q[1], YS - UST - 16, 'url(#apalac)'); });
  /* sol: aşağı inen taş merdiven */
  for (let i = 0; i < 9; i++) s += rc(20 + i * 15, UST + 16 + i * 19.4, 150 - i * 15, 20, i % 2 ? '#C2B2A2' : '#B2A292') + rc(20 + i * 15, UST + 16 + i * 19.4, 150 - i * 15, 3, '#FFF6E6', ' opacity=".2"');
  s += ln(20, UST - 30, 156, YS - 44, '#2A2024', 3) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ln(24 + i * 15, UST - 26 + i * 19.4, 24 + i * 15, UST + 16 + i * 19.4, '#2A2024', 1.6)).join('') + kisi(96, UST + 126, P({ poz: 'yuru', h: 100, golge: false, ust: '#C8372D', uzun: 1 }));
  /* sağ: tonoz içinde çay ocağı */
  s += pa('M1146 ' + YS + 'V' + (UST + 80) + 'a56 50 0 0 1 112 0V' + YS + 'Z', '#FFC47A') + glow(1202, YS - 70, 110, 100, 'w', .8) + pa('M1146 ' + YS + 'V' + (UST + 80) + 'a56 50 0 0 1 112 0V' + YS, null, ' stroke="#5A4A44" stroke-width="8"') + rc(1156, YS - 58, 92, 58, '#5A3A28') + rc(1152, YS - 62, 100, 6, '#C9A27A') + g(1180, YS - 62, rc(-9, -22, 18, 22, '#D9A64A', ' rx="4"') + rc(-6, -34, 12, 13, '#D9A64A', ' rx="3"') + pa('M0 -34q-3 -8 2 -14', null, ' stroke="#FFF6E6" stroke-width="2.4" opacity=".6"')) + [1210, 1222, 1234].map(d => rc(d, YS - 71, 5, 9, '#B5442E', ' rx="2"')).join('') + kisi(1214, YS - 4, P({ poz: 'dur', h: 92, ust: '#E9DCC4', golge: false })).replace(/<polyline[^>]*stroke-width="6.4"[^>]*>/g, '') + tabela(1202, UST + 46, 'ÇAY OCAĞI', 13, { bg: '#7A2E3A' });
  return s;
    })();

    /* ============ ALT SOKAK ============ */
    S += (function () {
let s = '';
  const KY = YS, RY = 2122, RB = 2336, QB = 2428;
  s += rc(0, KY, W, RY - KY, '#B2A292') + Array.from({ length: 44 }, (_, i) => ln(i * 30 + 6, KY, i * 30 - 4, RY, '#1E1218', 1, ' opacity=".18"')).join('') + ln(0, KY + 28, W, KY + 28, '#1E1218', 1, ' opacity=".18"') + rc(0, RY - 8, W, 8, '#8A7A70');
  s += rc(0, RY, W, RB - RY, '#4A4046') + tex(0, RY, W, RB - RY, 'tStone', .7);
  /* parke taşı izleri + raylar */
  for (let j = 0; j < 10; j++) s += ln(0, RY + 10 + j * 21, W, RY + 10 + j * 21, '#1E1218', 1, ' opacity=".18"');
  s += [2244, 2314].map(y => rc(0, y, W, 5, '#2A2226') + rc(0, y + 1, W, 2, '#C9C0C4', ' opacity=".8"')).join('');
  s += Array.from({ length: 11 }, (_, i) => rc(20 + i * 124, 2196, 62, 4, '#F2E6D0', ' opacity=".55"')).join('');
  /* sokak lambası ışık havuzları */
  [150, 610, 1020].forEach(lx => { s += glow(lx, RY + 30, 240, 90, 'w', .5); });
  /* katener teli direkleri */
  [330, 960].forEach(px => { s += rc(px - 4, KY - 250, 8, 300, '#2A2428') + rc(px - 4, KY - 250, 120, 5, '#2A2428') + ln(px + 40, KY - 250, px + 4, KY - 210, '#2A2428', 2); });
  s += ln(0, KY - 240, W, KY - 240, '#1E1218', 1.6, ' opacity=".8"');
  /* --- kaldırımdaki hayat --- */
  s += kisi(210, KY + 44, P({ poz: 'yuru', h: 104 })) + kisi(262, KY + 48, P({ poz: 'yuru', h: 76, ust: '#D9A64A', uzun: 1 })) + kisi(470, KY + 46, P({ poz: 'canta', ters: 1, h: 108, uzun: 1, ust: '#7A2E3A' })) + kisi(560, KY + 42, P({ poz: 'dur', h: 104, ust: '#2E7A70' })) + kisi(596, KY + 42, P({ poz: 'dur', ters: 1, h: 100, uzun: 1, ust: '#E9DCC4' })) + kisi(770, KY + 46, P({ poz: 'tasi', h: 106, ust: '#C8372D', sapka: '#C8372D', kutu: '#C9925A' })) + kisi(1090, KY + 46, P({ poz: 'yuru', ters: 1, h: 106 })) + kedi(690, KY + 40, .9, '#D98A4A', 'yuru') + kedi(430, KY + 34, .85, '#E9DCC4', 'otur');
  /* sokak lambaları */
  [150, 610, 1020].forEach(lx => { s += rc(lx - 3.5, KY - 150, 7, 196, '#2A2428') + rc(lx - 9, KY + 40, 18, 8, '#2A2428', ' rx="2"') + pa('M' + (lx - 14) + ' ' + (KY - 150) + 'h28l-6 -28h-16Z', '#FFE9B8', ' stroke="#2A2428" stroke-width="3"') + pa('M' + (lx - 18) + ' ' + (KY - 178) + 'h36l-18 -14Z', '#2A2428') + glow(lx, KY - 160, 110, 110, 'w', .9); });
  /* --- DOLMUŞ (uzak şerit) --- */
  s += g(700, 2228, el(175, 4, 190, 9, '#120A10', ' opacity=".4"') + pa('M10 -20V-110Q10 -138 40 -140H300Q334 -138 344 -104L352 -64V-20Z', '#F2E6D0') + pa('M10 -64H352V-20H10Z', '#D9C8B0') + rc(10, -70, 342, 7, '#C8372D') + [0, 1, 2, 3].map(i => rc(36 + i * 62, -126, 52, 46, '#FFD9A0', ' rx="5"') + rc(36 + i * 62, -126, 52, 46, 'url(#apcam)', ' rx="5"') + ci(56 + i * 62, -96, 9, '#3A2428') + rc(48 + i * 62, -88, 16, 12, pick(GIY))).join('') + pa('M286 -126H318Q330 -124 334 -104L338 -80H286Z', '#FFD9A0') + rc(84, -160, 110, 22, '#2A2024', ' rx="4"') + tx(139, -144, 'DOLMUŞ', 15, '#FFD98A', ' class="an" letter-spacing="2"') + tx(180, -40, 'Karaköy — Beşiktaş', 15, '#7A2E3A', ' class="sf"') + ci(74, -16, 22, '#1E1418') + ci(74, -16, 9, '#8A8480') + ci(290, -16, 22, '#1E1418') + ci(290, -16, 9, '#8A8480') + rc(344, -60, 10, 12, '#FFF1D0') + glow(370, -52, 90, 40, 'w', .8) + rc(8, -58, 6, 12, '#D9483A'));
  /* --- TAKSİ (yakın şerit, sağ) --- */
  s += g(1290, 2330, el(-150, 4, 160, 8, '#120A10', ' opacity=".4"') + pa('M-290 -18V-52Q-288 -66 -268 -68L-232 -108Q-224 -116 -208 -116H-110Q-96 -116 -86 -106L-56 -70Q-14 -66 -10 -44V-18Z', '#E9B23A') + pa('M-226 -106Q-222 -110 -208 -110H-166V-70H-256Z', '#FFE2B0') + pa('M-158 -110H-112Q-102 -110 -94 -102L-68 -70H-158Z', '#FFE2B0') + ci(-140, -88, 9, '#3A2428') + rc(-150, -80, 20, 12, '#7A2E3A') + Array.from({ length: 14 }, (_, i) => rc(-286 + i * 20, -50, 10, 8, i % 2 ? '#2A2024' : '#F2E6D0')).join('') + rc(-178, -130, 44, 15, '#2A2024', ' rx="3"') + tx(-156, -118.6, 'TAKSİ', 11, '#FFD98A', ' class="an" letter-spacing="1"') + ci(-232, -16, 20, '#1E1418') + ci(-232, -16, 8, '#8A8480') + ci(-66, -16, 20, '#1E1418') + ci(-66, -16, 8, '#8A8480') + rc(-294, -50, 8, 12, '#FFF1D0') + glow(-320, -42, 80, 36, 'w', .8), 1);
  /* --- NOSTALJİK TRAMVAY --- */
  s += g(60, 2318, el(280, 6, 310, 10, '#120A10', ' opacity=".45"') +
    rc(30, -40, 500, 30, '#3A2428', ' rx="4"') + [90, 140, 420, 470].map(d => ci(d, -14, 18, '#1E1418') + ci(d, -14, 7, '#8A8480')).join('') +
    pa('M0 -34V-150Q0 -176 26 -178H534Q560 -176 560 -150V-34Z', '#B82A2A') + pa('M0 -34V-150Q0 -176 26 -178H534Q560 -176 560 -150V-34Z', 'url(#apkar)', ' opacity=".5"') + rc(0, -98, 560, 12, '#F2E6D0') + rc(0, -44, 560, 6, '#7A1A1E') + rc(-8, -196, 576, 22, '#E9DCC4', ' rx="10"') + rc(-8, -180, 576, 6, '#B8A898') +
    Array.from({ length: 8 }, (_, i) => { const wx = 62 + i * 56; return rc(wx, -166, 46, 62, '#FFD9A0', ' rx="5"') + rc(wx, -166, 46, 62, 'url(#apcam)', ' rx="5"') + (i % 3 !== 1 ? ci(wx + 23, -128, 9.4, pick(TEN)) + pa('M' + (wx + 13) + ' ' + (-128) + 'a10 10 0 0 1 20 -3q-10 -4 -20 3Z', pick(SAC)) + rc(wx + 10, -119, 26, 16, pick(GIY), ' rx="4"') : '') + rc(wx - 2, -168, 50, 4, '#7A1A1E'); }).join('') +
    rc(8, -166, 44, 122, '#7A1A1E', ' rx="4"') + rc(14, -160, 32, 60, '#FFD9A0', ' rx="3"') + rc(510, -166, 44, 122, '#7A1A1E', ' rx="4"') + rc(516, -160, 32, 60, '#FFD9A0', ' rx="3"') + ci(530, -130, 9, TEN[1]) + rc(520, -121, 22, 20, '#3A2E38') +
    rc(200, -192, 160, 16, '#2A2024', ' rx="3"') + tx(280, -180, 'KARAKÖY — TÜNEL', 12, '#FFD98A', ' class="an" letter-spacing="2"') + tx(280, -66, 'Demir Games Studio', 17, '#F2E6D0', ' class="sf" font-style="italic"') + ci(564, -70, 9, '#FFF1D0') + glow(590, -66, 110, 50, 'w', .9) + pa('M250 -196L286 -270L322 -196', null, ' stroke="#2A2428" stroke-width="4"') + rc(270, -274, 32, 5, '#2A2428') + glow(280, -110, 340, 110, 'w', .28));
  /* --- RIHTIM KALDIRIMI --- */
  s += rc(0, RB, W, QB - RB, '#C2B2A0') + Array.from({ length: 44 }, (_, i) => ln(i * 30, RB, i * 30 + 8, QB, '#1E1218', 1, ' opacity=".16"')).join('') + ln(0, RB + 44, W, RB + 44, '#1E1218', 1, ' opacity=".16"') + rc(0, RB, W, 6, '#8A7A70') + rc(0, QB - 10, W, 14, '#7A6A62') + rc(0, QB + 4, W, 30, '#4A3E3C') + rc(0, QB + 4, W, 30, 'url(#aptas)');
  [80, 520, 900, 1200].forEach(lx => { s += glow(lx, RB + 50, 200, 60, 'w', .45); });
  /* büfe (gazete: Zamanname) */
  s += g(40, QB - 12, rc(0, -150, 170, 150, '#5A3A40') + rc(8, -110, 154, 70, '#FFC47A') + glow(85, -76, 130, 70, 'w', .7) + rc(-8, -164, 186, 20, '#C8372D', ' rx="4"') + tx(85, -148.6, 'BÜFE', 16, '#FFF6E6', ' class="an" letter-spacing="4"') + Array.from({ length: 6 }, (_, i) => rc(14 + i * 24.4, -104, 20, 26, ['#FBF6EC', '#F6E6B8', '#F2D8D0'][i % 3]) + rc(16 + i * 24.4, -100, 16, 4, '#2A2024') + ln(16 + i * 24.4, -92, 32 + i * 24.4, -92, '#8A8480', 1) + ln(16 + i * 24.4, -87, 32 + i * 24.4, -87, '#8A8480', 1)).join('') + Array.from({ length: 9 }, (_, i) => rc(14 + i * 16, -68, 11, 20, pick(GIY), ' rx="2"')).join('') + rc(8, -40, 154, 40, '#4A2E34') + tx(85, -15, 'Zamanname · Gazete', 11, '#F2E6D0', ' class="sf"') + ci(120, -84, 9, TEN[0]) + rc(110, -76, 20, 14, '#3A2E38'));
  s += kisi(236, QB - 14, P({ poz: 'dur', ters: 1, h: 108, ust: '#4A6A6A' }));
  /* simit arabası */
  s += g(640, QB - 14, rc(-50, -64, 100, 44, '#C8372D', ' rx="5"') + rc(-44, -114, 88, 50, '#FFE2B0', ' opacity=".45"') + pa('M-44 -64v-50h88v50', null, ' stroke="#F2E6D0" stroke-width="3"') + rc(-52, -124, 104, 12, '#C8372D', ' rx="4"') + tx(0, -37, 'SİMİT', 16, '#FFF6E6', ' class="an" letter-spacing="3"') + Array.from({ length: 8 }, (_, i) => ci(-32 + (i % 4) * 21, -78 - Math.floor(i / 4) * 16, 7, 'none', ' stroke="#C9823A" stroke-width="4.4"')).join('') + ci(-30, -8, 13, '#2A2024') + ci(-30, -8, 4, '#8A8480') + ci(30, -8, 13, '#2A2024') + ci(30, -8, 4, '#8A8480') + glow(0, -90, 80, 50, 'w', .7)) + kisi(718, QB - 14, P({ poz: 'isaret', ters: 1, h: 110, ust: '#F2E6D0', sapka: '#F2E6D0' })) + kisi(566, QB - 12, P({ poz: 'dur', h: 104, uzun: 1, ust: '#8A5A7A' }));
  /* yürüyenler, bank, balıkçılar, kediler, babalar */
  s += kisi(330, QB - 20, P({ poz: 'yuru', h: 112 })) + kisi(382, QB - 16, P({ poz: 'yuru', h: 110, uzun: 1, ust: '#E9DCC4', etek: '#7A2E3A' })) + kisi(470, QB - 24, P({ poz: 'canta', ters: 1, h: 108 })) + kisi(812, QB - 22, P({ poz: 'yuru', ters: 1, h: 112, ust: '#2E7A70' })) + kisi(866, QB - 18, P({ poz: 'yuru', ters: 1, h: 80, ust: '#C8372D', uzun: 1 }));
  s += g(950, QB - 12, rc(-50, -30, 100, 6, '#7A4E32', ' rx="2"') + rc(-50, -52, 100, 6, '#7A4E32', ' rx="2"') + rc(-42, -30, 5, 30, '#2A2428') + rc(37, -30, 5, 30, '#2A2428')) + kisi(930, QB - 10, P({ poz: 'otur', h: 104, ust: '#D9B26A', golge: false, sac: '#B8B0A8' })) + kedi(986, QB - 42, .9, '#3A3034', 'uyu');
  s += kisi(1090, QB - 6, P({ poz: 'olta', h: 110, ust: '#4A6A6A', sapka: '#3A2E38' })) + kisi(1176, QB - 6, P({ poz: 'olta', h: 106, ust: '#7A2E3A' })) + g(1136, QB - 8, pa('M-10 0l-2 -18h24l-2 18Z', '#2E7A70') + el(0, -18, 12, 3.4, '#BFE6DC')) + kedi(1228, QB - 8, .95, '#D98A4A', 'otur', 1);
  for (let i = 0; i < 9; i++) s += g(60 + i * 150, QB - 4, rc(-7, -22, 14, 22, '#2A2428', ' rx="5"') + rc(-10, -26, 20, 7, '#2A2428', ' rx="3"'));
  s += marti2(300, QB - 4, 1) + marti2(770, QB - 4, .9);
  return s;
    })();

    /* ============ DENİZ + İSKELE + VAPUR ============ */
    S += (function () {
const DY = 2462; let s = rc(0, DY, W, H - DY, 'url(#apsu)') + tex(0, DY, W, H - DY, 'tWater', .5) + rc(0, DY, W, 40, '#0E3034', ' opacity=".5"');
  /* ışık yansımaları */
  [80, 520, 900, 1200].forEach(lx => { for (let i = 0; i < 12; i++) s += rc(lx - 20 + (R() - .5) * 40, DY + 14 + i * 13, 26 + R() * 30, 3, '#FFC98E', ' rx="1.5" opacity="' + f(.5 - i * .035) + '"'); });
  for (let i = 0; i < 46; i++) s += rc(R() * W, DY + 30 + R() * (H - DY - 40), 30 + R() * 80, 2.4, '#9AE0D2', ' rx="1.2" opacity="' + f(.12 + R() * .2) + '"');
  /* vapur */
  s += g(330, 2700, glow(430, -90, 520, 130, 'w', .3) + pa('M-40 -50L10 40H830L930 -50Z', '#F2E8D8') + pa('M-40 -50L10 40H830L930 -50Z', 'url(#apkar)', ' opacity=".5"') + pa('M-12 0L10 40H830L874 0Z', '#B82A2A') + rc(-44, -58, 980, 12, '#3A2428', ' rx="4"') +
    rc(60, -128, 780, 72, '#F6EEDE', ' rx="6"') + Array.from({ length: 17 }, (_, i) => rc(78 + i * 44, -114, 32, 36, '#FFD9A0', ' rx="4"') + (i % 2 ? ci(94 + i * 44, -92, 8, pick(TEN)) + rc(84 + i * 44, -86, 20, 8, pick(GIY)) : '')).join('') + rc(50, -136, 800, 10, '#B82A2A', ' rx="4"') +
    rc(150, -196, 560, 62, '#F6EEDE', ' rx="6"') + Array.from({ length: 12 }, (_, i) => rc(166 + i * 44, -184, 32, 30, '#FFD9A0', ' rx="4"')).join('') + rc(140, -204, 580, 10, '#B82A2A', ' rx="4"') + Array.from({ length: 40 }, (_, i) => rc(60 + i * 20, -152, 2, 16, '#3A2428')).join('') + rc(56, -154, 800, 3, '#3A2428') +
    rc(560, -250, 110, 48, '#F6EEDE', ' rx="5"') + rc(570, -240, 90, 20, '#FFD9A0', ' rx="3"') +
    rc(330, -296, 70, 94, '#E9DCC4', ' rx="4"') + rc(330, -296, 70, 30, '#B82A2A') + rc(324, -302, 82, 9, '#2A2024', ' rx="4"') + [0, 1, 2, 3].map(i => ci(370 + i * 22, -326 - i * 30, 18 + i * 9, '#E9D2D8', ' opacity="' + f(.42 - i * .09) + '"')).join('') +
    rc(760, -120, 5, 66, '#3A2428') + [120, 300, 480, 660].map(d => ci(d, -30, 13, 'none', ' stroke="#D9483A" stroke-width="6"') + ci(d, -30, 13, 'none', ' stroke="#F6EEDE" stroke-width="6" stroke-dasharray="10 10.4"')).join('') + rc(-30, -36, 940, 5, '#D9C8B0') + tx(450, 26, 'KARAKÖY — KADIKÖY', 20, '#F2E6D0', ' class="an" letter-spacing="5"') +
    Array.from({ length: 12 }, (_, i) => kisi(80 + i * 62 + (i % 3) * 8, -58, P({ poz: i % 4 ? 'dur' : 'isaret', h: 62, golge: false, ters: i % 2, uzun: i % 3 === 0 }))).join('') +
    pa('M-70 42q26 -14 52 0t52 0M840 42q26 -14 52 0t52 0t52 0', null, ' stroke="#D8F0E8" stroke-width="5" opacity=".7"'));
  /* iskele binası + rampa */
  s += g(0, 2650, rc(-10, -6, 300, 26, '#6A5A52') + rc(-10, -6, 300, 6, '#8A7A70') + rc(10, -120, 240, 116, '#E6D0B8') + tex(10, -120, 240, 116, 'tPlaster', .6) + pa('M-4 -120L130 -168L264 -120Z', '#9A4A3A') + pa('M-4 -120L130 -168L264 -120Z', 'url(#apkiremit)') + rc(26, -118, 208, 26, '#3A2428') + tx(130, -99, 'KARAKÖY İSKELESİ', 16, '#F2E6D0', ' class="an" letter-spacing="2"') + [36, 96, 176].map(d => rc(d, -80, 44, 76, '#FFC47A') + rc(d, -80, 44, 76, 'url(#apcam)') + pa('M' + (d + 22) + ' -80v76', null, ' stroke="#3A2428" stroke-width="3"')).join('') + glow(130, -50, 220, 90, 'w', .6) + ci(130, -140, 13, '#F2E6D0', ' stroke="#3A2428" stroke-width="3"') + pa('M130 -140v-8M130 -140l5 3', null, ' stroke="#3A2428" stroke-width="2"') +
    kisi(70, 0, P({ poz: 'yuru', h: 100 })) + kisi(150, 0, P({ poz: 'canta', h: 104, uzun: 1 })) + kisi(214, 2, P({ poz: 'yuru', h: 76, ust: '#D9A64A' })) + pa('M290 4L360 40', null, ' stroke="#6A5A52" stroke-width="12"') + pa('M290 -26L360 10', null, ' stroke="#2A2428" stroke-width="2.4"'));
  [[250, 2476], [700, 2470], [1010, 2480], [1180, 2596]].forEach(q => { s += marti(q[0], q[1], .9); });
  return s;
    })();

    /* genel renk kaynaştırma + vinyet */
    S += rc(0, Y0, W, H - Y0, 'url(#apvin)');
    if (K.veil2) S += rc(0, UST, W, H - UST, '#1E0F2A', ' opacity="' + f(K.veil2 * .6) + '"');

    var hitSvg = hits.map(function (h) {
      var ar = h.tip === 'hq' ? 'Gelir ekranını aç' : h.tip === 'site' ? 'Zamanname sitesi ayrıntısını aç' : h.tip === 'yt' ? 'YouTube kanalı ayrıntısını aç' : h.ad + ' uygulama ayrıntısını aç';
      return '<rect data-yr="' + h.tip + '" data-id="' + esc(h.id) + '" role="button" tabindex="0" aria-label="' + esc(ar) + '" x="' + f(h.x) + '" y="' + f(h.y) + '" width="' + f(h.w) + '" height="' + f(h.h) + '" fill="transparent" pointer-events="all"/>';
    }).join('');
    var svg = '<defs>' + Th.defs(K) + '</defs>' + S + hitSvg;
    return { svg: svg, vb: { x: 0, y: Y0, w: W, h: H - Y0 }, hits: hits, kat: nF, oda: birim.length + (veri.yt ? 1 : 0) + (veri.site ? 1 : 0) + (bereket ? 1 : 0), vakit: K.ad, yari: yariDirek,
      gokUst: K.gok[0], gokAlt: K.gok[4], dugum: (svg.match(/<[a-z]/g) || []).length, odalar: katlar.map(function (k) { return k.tam ? k.tam.k : k.cift.map(function (u) { return u.k + (u.a ? ':' + u.a.id : ''); }); }) };
  }
  g0.ApartmanSahne = { sahne: sahne, yazW: yazW };
  if (typeof module !== 'undefined' && module.exports) module.exports = g0.ApartmanSahne;
})(typeof window !== 'undefined' ? window : globalThis);
