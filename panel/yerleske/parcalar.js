/* =====================================================================
   Yerleşke — PARÇALAR
   Her parça SAF bir fonksiyondur: (palet C, seçenekler o) → SVG metni.
   Renk/ölçü/süre sabiti içermez; hepsi tema.js'ten (YerleskeTema) gelir.
   Koordinatlar fayans (ızgara) birimindedir; ekrana X()/Y() ile çevrilir.
   ===================================================================== */
(function (g) {
  'use strict';
  var T = g.YerleskeTema;
  var TW = T.fayans.w, TH = T.fayans.h, EW = T.kenarKalin;

  /* ---------- izometrik yardımcılar ---------- */
  function X(gx, gy) { return (gx - gy) * TW / 2; }
  function Y(gx, gy, z) { return (gx + gy) * TH / 2 - (z || 0); }
  function pt(gx, gy, z) { return [X(gx, gy), Y(gx, gy, z)]; }
  function f(n) { return Math.round(n * 10) / 10; }
  function pts(a) { return a.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' '); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function poly(a, fill, kenar, ex) {
    return '<polygon points="' + pts(a) + '" fill="' + fill + '"' +
      (kenar ? ' stroke="' + kenar + '" stroke-width="' + EW + '" stroke-linejoin="round"' : '') + (ex || '') + '/>';
  }
  function dolu(fill, ex) { return ' fill="' + fill + '"' + (ex || ''); }

  /* dışbükey zarf (gölge çokgeni için) */
  function zarf(p) {
    p = p.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); };
    var lo = [], up = [], i;
    for (i = 0; i < p.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p[i]) <= 0) lo.pop(); lo.push(p[i]); }
    for (i = p.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p[i]) <= 0) up.pop(); up.push(p[i]); }
    up.pop(); lo.pop();
    return lo.concat(up);
  }

  /* ---------- temel geometri parçaları ---------- */

  /* Düz çatılı kutu: 3 tonlu (sol orta, sağ koyu, üst açık) */
  function kutu(x, y, w, d, zb, h, t) {
    var z1 = zb + h;
    return poly([pt(x, y + d, zb), pt(x + w, y + d, zb), pt(x + w, y + d, z1), pt(x, y + d, z1)], t.sol, t.kenar) +
      poly([pt(x + w, y + d, zb), pt(x + w, y, zb), pt(x + w, y, z1), pt(x + w, y + d, z1)], t.sag, t.kenar) +
      poly([pt(x, y, z1), pt(x + w, y, z1), pt(x + w, y + d, z1), pt(x, y + d, z1)], t.ust, t.kenar);
  }

  /* Yer gölgesi: yarı saydam, ışık sol-üstten → gölge sağ-alta düşer */
  function golge(C, x, y, w, d, h) {
    var sx = h * 0.55, sy = h * 0.2, a = [], k, c = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
    for (k = 0; k < 4; k++) { var p = pt(c[k][0], c[k][1], 0); a.push(p); a.push([p[0] + sx, p[1] + sy]); }
    return poly(zarf(a), '#1A1012', null, ' fill-opacity="' + (C.gece ? 0.22 : 0.17) + '"');
  }

  /* kutu yüzeylerinde parametrik dörtgenler (u,v ∈ 0..1) */
  function yuzSol(x, y, w, d, zb, h, u0, u1, v0, v1) {
    return [pt(x + u0 * w, y + d, zb + v0 * h), pt(x + u1 * w, y + d, zb + v0 * h), pt(x + u1 * w, y + d, zb + v1 * h), pt(x + u0 * w, y + d, zb + v1 * h)];
  }
  function yuzSag(x, y, w, d, zb, h, u0, u1, v0, v1) {
    return [pt(x + w, y + d - u0 * d, zb + v0 * h), pt(x + w, y + d - u1 * d, zb + v0 * h), pt(x + w, y + d - u1 * d, zb + v1 * h), pt(x + w, y + d - u0 * d, zb + v1 * h)];
  }
  /* yüze eğik yazı: sol yüz → matrix(1,.5,0,1) , sağ yüz → matrix(1,-.5,0,1) */
  function yuzYazi(C, p, taraf, satirlar, boy, renk) {
    var cx = (p[0][0] + p[1][0]) / 2, cy = (p[0][1] + p[3][1]) / 2 + (p[1][1] - p[0][1]) / 2;
    var m = taraf === 'sol' ? 0.5 : -0.5;
    var s = '<g transform="matrix(1,' + m + ',0,1,' + f(cx) + ',' + f(cy) + ')" style="font-family:' + T.yazi.baslik + ';font-weight:600" fill="' + renk + '" text-anchor="middle">';
    var n = satirlar.length, i;
    for (i = 0; i < n; i++) s += '<text x="0" y="' + f((i - (n - 1) / 2) * boy * 1.05 + boy * 0.34) + '" font-size="' + boy + '">' + esc(satirlar[i]) + '</text>';
    return s + '</g>';
  }

  /* ---------- çatı yazısı: ad, çatı düzlemine izdüşürülmüş boyalı harfler ----------
     G = çatı ön yüzü (sırt gx boyunca, yüz izleyiciye bakar):
       {xl, xr: saçak uçları (gx), yb: saçak (gy), ym: sırt (gy), zb: saçak yüksekliği, rh: çatı yüksekliği,
        kn: sırt/saçak oranı (1 beşik, <1 yarım kalça yamuğu)}
     Yazı düzlemi: x ekseni saçak yönü (gx), y ekseni yamaç aşağı yönü; ikisi de birim uzunlukta →
     SVG matrix(a,b,c,d,e,f). Harf boyu çatı genişliğine göre küçülür; sığmazsa ad … ile kısalır.
     Döndürür {svg, fs, satir} */
  function catiYazi(C, G, ad, o) {
    o = o || {};
    var th = T.cati, e1 = Math.sqrt(TW * TW / 4 + TH * TH / 4), run = G.yb - G.ym;
    var sx = -TW / 2, sy = TH / 2 + G.rh / run, l2 = Math.sqrt(sx * sx + sy * sy);
    var s0 = o.s0 != null ? o.s0 : 0, s1 = o.s1 != null ? o.s1 : 1;   // saçak boyunca kullanılacak aralık (0..1)
    var Wp = (G.xr - G.xl) * e1 * (s1 - s0), Lp = run * l2, kn = G.kn == null ? 1 : G.kn;
    var t0 = o.t0 != null ? o.t0 : 0.16, t1 = o.t1 != null ? o.t1 : 0.84;
    function genis(t) { return Wp * (1 - t * (1 - kn)) * th.doluluk; }          // t yüksekliğinde kullanılabilir genişlik
    function sigar(satirlar, fs) {   // bu boyda sığar mı? → dikey yer (t) döndürür, sığmazsa null
      var n = satirlar.length, hb = fs * (0.95 + (n - 1) * 1.02), tt = t0 + hb / Lp, i, wmax = 0;
      if (tt > t1) return null;
      for (i = 0; i < n; i++) wmax = Math.max(wmax, T.yaziGenislik(satirlar[i], fs));
      return wmax <= genis(tt) ? { hb: hb, tt: tt } : null;
    }
    function enIyi(satirlar) {
      var fs;
      for (fs = th.enBuyuk; fs >= th.enKucuk - 1e-6; fs -= 0.25) { var r = sigar(satirlar, fs); if (r) return { fs: fs, r: r, s: satirlar }; }
      return null;
    }
    var metin = String(ad || ''), best = enIyi([metin]);
    /* iki satır daha büyük harf veriyorsa böl (boşlukta, dengeli) */
    var sp = metin.split(' ');
    if (sp.length > 1) {
      var bi = 1, bd = 1e9, k, w1, w2;
      for (k = 1; k < sp.length; k++) {
        w1 = T.yaziGenislik(sp.slice(0, k).join(' '), 10); w2 = T.yaziGenislik(sp.slice(k).join(' '), 10);
        if (Math.abs(w1 - w2) < bd) { bd = Math.abs(w1 - w2); bi = k; }
      }
      var iki = enIyi([sp.slice(0, bi).join(' '), sp.slice(bi).join(' ')]);
      if (iki && (!best || iki.fs > best.fs * 1.18)) best = iki;
    }
    var kes = metin;
    while (!best && kes.length > 1) {   // alt sınırda hâlâ sığmıyor → kısalt
      kes = kes.slice(0, -1).replace(/\s+$/, '');
      best = enIyi([kes + '…']);
    }
    if (!best) return { svg: '', fs: 0, satir: [] };
    var fs = best.fs, n = best.s.length, rr = best.r;
    /* dikey: kutunun alt kenarı t0 + boş payın bir kısmı (aşağı eğilimli) */
    var slack = Math.max(0, (t1 - t0) - rr.hb / Lp), tb = t0 + slack * 0.3;
    var E = pt(G.xl + (G.xr - G.xl) * (s0 + s1) / 2, G.yb, G.zb);
    var m = [f((TW / 2) / e1), f((TH / 2) / e1), f(sx / l2), f(sy / l2)];
    var dolgu = o.renk || (C.gece ? th.yaziGece : th.yazi), kenar = o.kenar || T.koyu(o.cati || C.fabCati, th.kenar);
    var ls = ' style="font-family:' + T.yazi.baslik + ';font-weight:600;letter-spacing:' + f(fs * th.harfAralik) + 'px"';
    var tx = '', i;
    /* okunurluk: harfin çevresinde koyu çerçeve hattı (çatı dışına/krem duvara/HQ'ya taşsa da harf kaybolmaz) */
    var cerceve = T.koyu(o.cati || C.fabCati, th.cerceveKoyu), cw = f(Math.max(1.4, fs * th.cerceve));
    for (i = 0; i < n; i++) {
      var yb = -tb * Lp - (n - 1 - i) * fs * 1.02 - fs * 0.2;      // taban çizgisi (yerel y, yukarı negatif)
      tx += '<text x="0" y="' + f(yb + th.kenarKay) + '" font-size="' + f(fs) + '" fill="' + kenar + '" stroke="' + kenar + '" stroke-width="' + cw + '" stroke-linejoin="round">' + esc(best.s[i]) + '</text>';
    }
    for (i = 0; i < n; i++) {
      var yb3 = -tb * Lp - (n - 1 - i) * fs * 1.02 - fs * 0.2;
      tx += '<text x="0" y="' + f(yb3) + '" font-size="' + f(fs) + '" fill="' + cerceve + '" stroke="' + cerceve + '" stroke-width="' + cw + '" stroke-linejoin="round">' + esc(best.s[i]) + '</text>';
    }
    for (i = 0; i < n; i++) {
      var yb2 = -tb * Lp - (n - 1 - i) * fs * 1.02 - fs * 0.2;
      tx += '<text x="0" y="' + f(yb2) + '" font-size="' + f(fs) + '" fill="' + dolgu + '">' + esc(best.s[i]) + '</text>';
    }
    return {
      svg: '<g aria-hidden="true" transform="matrix(' + m.join(',') + ',' + f(E[0]) + ',' + f(E[1]) + ')" text-anchor="middle"' + ls + '>' + tx + '</g>',
      fs: fs, satir: best.s
    };
  }

  /* ---------- küçük plaket (cihaz sayısı / hazine): duvara asılı, duvar düzlemine eğik ----------
     o: {x, y: plaket merkezi (ekran), metin, ikon: 'tel'|'para', yon: 'sol'|'sag'|'yok', maxW} */
  function plaket(C, o) {
    var pk = T.plaket, fs = pk.yaziBoy, h = pk.boy, metin = String(o.metin), tw = T.yaziGenislik(metin, fs);
    var ikonW = o.ikon ? 7.5 : 0, w = tw + ikonW + 6;
    if (o.maxW && w > o.maxW && o.ikon) { ikonW = 0; w = tw + 6; o = { x: o.x, y: o.y, metin: o.metin, yon: o.yon }; }   // yer dar: simge düşer
    if (o.maxW && w > o.maxW) { fs = Math.max(7, fs * o.maxW / w); tw = T.yaziGenislik(metin, fs); w = tw + ikonW + 6; }  // hâlâ dar: yazı küçülür
    var m = o.yon === 'sag' ? -0.5 : o.yon === 'yok' ? 0 : 0.5, x0 = -w / 2, y0 = -h / 2, ik = '';
    if (o.ikon === 'tel') {
      ik = '<rect x="' + f(x0 + 3.2) + '" y="-3.4" width="3.6" height="6.8" rx="1" fill="none" stroke="' + pk.yazi + '" stroke-width="1"/>' +
        '<circle cx="' + f(x0 + 5) + '" cy="2" r=".6" fill="' + pk.yazi + '"/>';
    } else if (o.ikon === 'gazete') {
      ik = '<rect x="' + f(x0 + 2.4) + '" y="-3.4" width="5.2" height="6.8" rx=".9" fill="' + pk.zemin + '" stroke="' + pk.yazi + '" stroke-width="1"/>' +
        '<polyline points="' + f(x0 + 3.5) + ',-1.6 ' + f(x0 + 6.5) + ',-1.6" stroke="' + pk.yazi + '" stroke-width=".8" fill="none"/>' +
        '<polyline points="' + f(x0 + 3.5) + ',.2 ' + f(x0 + 6.5) + ',.2" stroke="' + pk.yazi + '" stroke-width=".8" fill="none"/>' +
        '<polyline points="' + f(x0 + 3.5) + ',1.9 ' + f(x0 + 5.4) + ',1.9" stroke="' + pk.yazi + '" stroke-width=".8" fill="none"/>';
    } else if (o.ikon === 'oynat') {
      ik = '<rect x="' + f(x0 + 1.8) + '" y="-3.5" width="7.2" height="7" rx="2" fill="' + C.stuOynat + '" stroke="' + pk.kenar + '" stroke-width=".8"/>' +
        '<polygon points="' + f(x0 + 4.3) + ',-1.8 ' + f(x0 + 4.3) + ',1.8 ' + f(x0 + 7) + ',0" fill="' + pk.zemin + '"/>';
    } else if (o.ikon === 'para') {
      ik = '<circle cx="' + f(x0 + 6.4) + '" cy="0" r="3.6" fill="' + pk.altin + '" stroke="' + pk.kenar + '" stroke-width=".9"/>' +
        '<polyline points="' + f(x0 + 6.4) + ',-1.8 ' + f(x0 + 6.4) + ',1.8" stroke="' + pk.kenar + '" stroke-width=".9"/>';
    }
    var s = '<g transform="matrix(1,' + m + ',0,1,' + f(o.x) + ',' + f(o.y) + ')">' +
      '<rect x="' + f(x0 + 1) + '" y="' + f(y0 + 1.4) + '" width="' + f(w) + '" height="' + h + '" rx="2.4" fill="#2A1A1A" fill-opacity=".28"/>' +
      '<rect x="' + f(x0) + '" y="' + f(y0) + '" width="' + f(w) + '" height="' + h + '" rx="2.4" fill="' + pk.zemin + '" stroke="' + pk.kenar + '" stroke-width="1"/>' + ik +
      '<text x="' + f(x0 + ikonW + 3 + tw / 2) + '" y="' + f(fs * 0.35) + '" text-anchor="middle" font-size="' + fs + '" style="font-family:' + T.yazi.baslik + ';font-weight:600" fill="' + pk.yazi + '">' + esc(metin) + '</text></g>';
    return { svg: s, w: w, h: h };
  }

  /* pencere (cam + çapraz çıta) */
  function pencere(C, q) {
    var mx = (q[0][0] + q[2][0]) / 2, my = (q[0][1] + q[2][1]) / 2;
    return poly(q, C.pencere, C.pencereKenar) +
      '<polyline points="' + pts([[(q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2], [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2]]) + '" stroke="' + C.pencereKenar + '" stroke-width="1" fill="none"/>' +
      (C.gece ? '' : '<polygon points="' + pts([q[3], [q[3][0] + (q[2][0] - q[3][0]) * 0.4, q[3][1] + (q[2][1] - q[3][1]) * 0.4], [mx - (q[2][0] - q[3][0]) * 0.06, my - (q[2][1] - q[3][1]) * 0.06 + 4]]) + '" fill="#fff" fill-opacity=".28"/>');
  }

  /* kalçalı çatı; kn=0 → piramit, kn>0 → yarım kalça (sırt uzunluğu = kn × saçak boyu): ön yüz yamuk olur,
     çatı yazısı için uygundur. roof = 3 tonlu takım, acc = ince saçak şeridi (serit = çatı payı) */
  function catiKalca(x, y, w, d, zb, rh, ov, roof, acc, serit, kn) {
    var xl = x - ov, xr = x + w + ov, yt = y - ov, yb = y + d + ov, xm = x + w / 2, ym = y + d / 2;
    kn = kn || 0;
    var hh = kn * (xr - xl) / 2, A0 = pt(xm - hh, ym, zb + rh), A1 = pt(xm + hh, ym, zb + rh);
    var s = poly([pt(xl, yb, zb), pt(xr, yb, zb), A1, A0], roof.sol, roof.kenar) +
      poly([pt(xr, yb, zb), pt(xr, yt, zb), A1], roof.sag, roof.kenar);
    if (acc && serit) {
      var t = serit, lerp = function (p, q, k) { return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
      var a1 = pt(xl, yb, zb), a2 = pt(xr, yb, zb), a3 = pt(xr, yt, zb);
      s += poly([a1, a2, lerp(a2, A1, t), lerp(a1, A0, t)], acc.sol, acc.kenar) +
        poly([a2, a3, lerp(a3, A1, t), lerp(a2, A1, t)], acc.sag, acc.kenar);
    }
    if (kn > 0) s += '<polyline points="' + pts([A0, A1]) + '" stroke="' + roof.ust + '" stroke-width="2" stroke-linecap="round" fill="none"/>';
    return s;
  }

  /* beşik çatı (sırt gx ekseninde) */
  function catiBesik(x, y, w, d, zb, rh, ov, roof, acc, serit) {
    var xl = x - ov, xr = x + w + ov, yt = y - ov, yb = y + d + ov, ym = y + d / 2;
    var R0 = pt(xl, ym, zb + rh), R1 = pt(xr, ym, zb + rh);
    var s = poly([pt(xr, yb, zb), pt(xr, yt, zb), R1], roof.sag, roof.kenar) +   // alın (sağ)
      poly([pt(xl, yb, zb), pt(xr, yb, zb), R1, R0], roof.sol, roof.kenar);       // ön yamaç
    if (acc && serit) {
      var k = serit, ys = yb + (ym - yb) * k, zs = zb + rh * k;
      s += poly([pt(xl, yb, zb), pt(xr, yb, zb), pt(xr, ys, zs), pt(xl, ys, zs)], acc.sol, acc.kenar);
    }
    s += '<polyline points="' + pts([R0, R1]) + '" stroke="' + roof.ust + '" stroke-width="2.2" stroke-linecap="round" fill="none"/>';
    return s;
  }

  /* baca: tuğla gövde + bant + ağız; ayrıca duman çıkış noktasını döndürür */
  function baca(C, x, y, zb, ws, hh) {
    var t = T.ton(C.gece ? T.karistir('#C8573B', T.gece.renk, 0.5) : '#C8573B');
    var band = T.ton(C.gece ? T.karistir('#F4E3C1', T.gece.renk, 0.5) : '#F4E3C1');
    var s = kutu(x, y, ws, ws, zb, hh, t);
    s += kutu(x - 0.02, y - 0.02, ws + 0.04, ws + 0.04, zb + hh * 0.72, hh * 0.1, band);
    s += kutu(x - 0.05, y - 0.05, ws + 0.1, ws + 0.1, zb + hh - 3.5, 3.5, T.ton(C.gece ? '#3E3436' : '#6B6264'));
    var top = pt(x + ws / 2, y + ws / 2, zb + hh);
    return { svg: s, x: top[0], y: top[1] - 2 };
  }

  /* ---------- zemin ---------- */

  /* Ada: yeşil çim (iki ton dama) + yan toprak yüzleri. tile(u,v) true ise çim */
  function ada(C, o) {
    var u0 = o.u0, v0 = o.v0, u1 = o.u1, v1 = o.v1, D = o.derinlik, a = '', b = '', u, v;
    for (v = v0; v < v1; v++) for (u = u0; u < u1; u++) {
      var q = 'M' + f(X(u, v)) + ' ' + f(Y(u, v)) + 'L' + f(X(u + 1, v)) + ' ' + f(Y(u + 1, v)) + 'L' + f(X(u + 1, v + 1)) + ' ' + f(Y(u + 1, v + 1)) + 'L' + f(X(u, v + 1)) + ' ' + f(Y(u, v + 1)) + 'Z';
      if (((u + v) & 1) === 0) a += q; else b += q;
    }
    var tp = C.tToprak;
    var s = poly([pt(u0, v1, 0), pt(u1, v1, 0), pt(u1, v1, -D), pt(u0, v1, -D)], tp.sol, tp.kenar) +
      poly([pt(u1, v1, 0), pt(u1, v0, 0), pt(u1, v0, -D), pt(u1, v1, -D)], tp.sag, tp.kenar);
    /* toprak katmanı çizgileri */
    var k, ln = '';
    for (k = 1; k <= 2; k++) {
      var z = -D * (0.38 * k);
      ln += '<polyline points="' + pts([pt(u0, v1, z), pt(u1, v1, z)]) + '" stroke="' + tp.kenar + '" stroke-opacity=".45" stroke-width="1.2" fill="none"/>' +
        '<polyline points="' + pts([pt(u1, v1, z), pt(u1, v0, z)]) + '" stroke="' + tp.kenar + '" stroke-opacity=".45" stroke-width="1.2" fill="none"/>';
    }
    /* çim saçağı (kenarda koyu şerit) */
    var fr = poly([pt(u0, v1, 0), pt(u1, v1, 0), pt(u1, v1, -4), pt(u0, v1, -4)], C.tCimB.sag, null) +
      poly([pt(u1, v1, 0), pt(u1, v0, 0), pt(u1, v0, -4), pt(u1, v1, -4)], C.tCimB.kenar, null);
    return s + ln + fr + '<path d="' + a + '" fill="' + C.cimA + '"/><path d="' + b + '" fill="' + C.cimB + '"/>';
  }

  /* yol fayansları (liste: [[u,v],…]) */
  function yolFayans(C, liste) {
    var d = '', i;
    for (i = 0; i < liste.length; i++) {
      var u = liste[i][0], v = liste[i][1];
      d += 'M' + f(X(u, v)) + ' ' + f(Y(u, v)) + 'L' + f(X(u + 1, v)) + ' ' + f(Y(u + 1, v)) + 'L' + f(X(u + 1, v + 1)) + ' ' + f(Y(u + 1, v + 1)) + 'L' + f(X(u, v + 1)) + ' ' + f(Y(u, v + 1)) + 'Z';
    }
    return '<path d="' + d + '" fill="' + C.yol + '" stroke="' + C.tYol.kenar + '" stroke-opacity=".35" stroke-width="1" stroke-linejoin="round"/>';
  }

  /* konveyör: kenar ray + akan çizgiler. noktalar = [[gx,gy],…] (başlangıçtan HQ'ya) */
  function bant(C, noktalar, sure) {
    var p = noktalar.map(function (n) { return pt(n[0], n[1], 0); }), l = pts(p);
    return '<polyline points="' + l + '" fill="none" stroke="' + C.tYol.kenar + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<polyline points="' + l + '" fill="none" stroke="' + T.koyu(C.yol, 0.12) + '" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<polyline class="yr-bant" points="' + l + '" fill="none" stroke="' + T.acik(C.yol, 0.62) + '" stroke-width="3.2" stroke-linejoin="round" stroke-dasharray="5 7"' + (sure ? ' style="animation-duration:' + sure + 's"' : '') + '/>';
  }

  /* ---------- binalar ---------- */

  function kapiSag(C, B, u0, u1, v1, rulo) {
    var q = yuzSag(B.x, B.y, B.w, B.d, B.zb, B.h, u0, u1, 0, v1);
    var s = poly(q, rulo ? C.tMetal.sol : C.kapi, rulo ? C.tMetal.kenar : C.tKapi.kenar);
    if (rulo) {
      var k;
      for (k = 1; k < 4; k++) {
        var vv = v1 * k / 4, a = yuzSag(B.x, B.y, B.w, B.d, B.zb, B.h, u0, u1, vv, vv);
        s += '<polyline points="' + pts([a[0], a[1]]) + '" stroke="' + C.tMetal.kenar + '" stroke-width="1" fill="none"/>';
      }
    }
    return s;
  }

  /* kasa-üstü kutu yığını (paket) */
  function paket(C, x, y, zb, n) {
    var s = kutu(x, y, 0.34, 0.34, zb, 8, C.tKutu);
    if (n > 1) s += kutu(x + 0.34, y + 0.06, 0.3, 0.3, zb, 7, C.tKutu);
    if (n > 2) s += kutu(x + 0.07, y + 0.05, 0.26, 0.26, zb + 8, 7, T.ton(C.kutu));
    return s;
  }

  /* Fabrika: seviye 1–4. Döndürür: {svg, ust:[x,y], bacalar:[{x,y}], ayakucu:[x,y]} */
  function fabrika(C, o) {
    var L = o.seviye, m = T.seviye.olcu[L], cx = o.cx, cy = o.cy, w = m.w, d = m.d, h = m.h, rh = m.cati;
    var x = cx - w / 2, y = cy - d / 2;
    var vy = Math.abs(o.varyant | 0);
    var wall = C.tFabDuvarlar[vy % C.tFabDuvarlar.length], roof = C.tFabCatilar[(vy * 5 + Math.floor(vy / 3)) % C.tFabCatilar.length];
    var acc = C.tAltin;                       // çatı şeridi: kırmızı yanında altın (sarı+kırmızı)
    var aksanRenk = C.gece ? T.karistir(o.aksan, T.gece.renk, 0.2) : o.aksan;
    var s = '', late = '', bacalar = [], B, ust, yuz = null, rozet = null, pkM = o.sayi != null ? String(o.sayi) : '';
    /* cihaz sayısı plaketi: ön (sol) duvarda, penceresiz sağ yarıda; duvar düzlemine eğik */
    function duvarPlaket(Bx, u) {
      if (!pkM) return '';
      var p = pt(Bx.x + u * Bx.w, Bx.y + Bx.d, Bx.zb + T.plaket.boy / 2 + 0.6);
      late += plaket(C, { x: p[0], y: p[1], metin: pkM, ikon: 'tel', yon: 'sol', maxW: Bx.w * TW / 2 * 0.62 }).svg;   // plaket + çatı adı sahnenin geç katmanında (önündeki parçalar kapatamaz)
      return '';
    }
    /* çatı adı (boyalı) */
    function catiAdi(G, t0, t1, s0, s1) {
      if (o.ad) late += catiYazi(C, G, o.ad, { cati: roof.sol, t0: t0, t1: t1, s0: s0, s1: s1 }).svg;
      return '';
    }
    /* uygulamanın vurgu rengi yalnızca duvarda ince bir tabela şeridi (büyük yüzeyde kullanılmaz) */
    function tabela(Bx) {
      var q = yuzSol(Bx.x, Bx.y, Bx.w, Bx.d, Bx.zb, Bx.h, 0.1, 0.9, 0.86, 0.95);
      return poly(q, aksanRenk, T.koyu(aksanRenk, 0.4));
    }

    s += golge(C, x - 0.05, y - 0.05, w + 0.1, d + 0.1, h + rh * 0.6);
    /* temel (taş kaide) */
    s += kutu(x - 0.1, y - 0.1, w + 0.2, d + 0.2, 0, 4, T.ton(C.gece ? '#5A4F55' : '#CBBFAE'));

    if (L === 1) {
      B = { x: x, y: y, w: w, d: d, zb: 4, h: h - 4 };
      s += kutu(B.x, B.y, B.w, B.d, B.zb, B.h, wall);
      s += tabela(B);
      s += kapiSag(C, B, 0.3, 0.62, 0.6, false);
      s += pencere(C, yuzSol(B.x, B.y, B.w, B.d, B.zb, B.h, 0.08, 0.34, 0.36, 0.8));
      s += duvarPlaket(B, 0.7);
      s += catiKalca(x, y, w, d, h, rh, 0.14, roof, acc, 0.1, 0.7);
      yuz = { xl: x - 0.14, xr: x + w + 0.14, yb: y + d + 0.14, ym: cy, zb: h, rh: rh, kn: 0.7 };
      s += catiAdi(yuz);
      var b1 = baca(C, cx + 0.2, cy - 0.3, h + rh * 0.45, 0.26, 22);
      s += b1.svg; bacalar.push({ x: b1.x, y: b1.y });
      rozet = pt(x + w + 0.14 - 0.08 - w * 0.15, cy, h + rh);
      ust = pt(cx, cy, h + rh);
    } else if (L === 2) {
      B = { x: x, y: y, w: w, d: d, zb: 4, h: h - 4 };
      s += kutu(B.x, B.y, B.w, B.d, B.zb, B.h, wall);
      s += tabela(B);
      s += kapiSag(C, B, 0.2, 0.56, 0.62, true);
      s += pencere(C, yuzSol(B.x, B.y, B.w, B.d, B.zb, B.h, 0.07, 0.31, 0.36, 0.8));
      s += duvarPlaket(B, 0.7);
      s += catiBesik(x, y, w, d, h, rh, 0.14, roof, acc, 0.09);
      yuz = { xl: x - 0.14, xr: x + w + 0.14, yb: y + d + 0.14, ym: y + d / 2, zb: h, rh: rh, kn: 1 };
      s += catiAdi(yuz);
      var b2 = baca(C, x + w * 0.74, cy - 0.15, h + rh * 0.78, 0.3, 26);
      s += b2.svg; bacalar.push({ x: b2.x, y: b2.y });
      s += paket(C, x + w + 0.08, y + d - 0.5, 0, 2);
      rozet = pt(x - 0.14 + 0.1, cy, h + rh);
      ust = pt(cx, cy, h + rh);
    } else if (L === 3) {
      /* ana blok (arka) + ön ek bina */
      var by = y, bd = d * 0.62;
      B = { x: x, y: by, w: w, d: bd, zb: 4, h: h - 4 };
      s += kutu(B.x, B.y, B.w, B.d, B.zb, B.h, wall);
      s += catiBesik(x, by, w, bd, h, rh, 0.12, roof, acc, 0.09);
      yuz = { xl: x - 0.12, xr: x + w + 0.12, yb: by + bd + 0.12, ym: by + bd / 2, zb: h, rh: rh, kn: 1 };
      s += catiAdi(yuz, 0.4, 0.84);
      var A = { x: x - 0.04, y: by + bd, w: w * 0.62, d: d - bd, zb: 4, h: 24 };
      s += kutu(A.x, A.y, A.w, A.d, A.zb, A.h, wall);
      s += tabela(A);
      s += catiKalca(A.x, A.y, A.w, A.d, 28, 11, 0.1, roof, acc, 0.14);
      s += pencere(C, yuzSol(A.x, A.y, A.w, A.d, A.zb, A.h, 0.08, 0.34, 0.3, 0.8));
      s += duvarPlaket(A, 0.7);
      var Bd = { x: x, y: by, w: w, d: bd, zb: 4, h: h - 4 };
      s += kapiSag(C, Bd, 0.2, 0.62, 0.6, true);
      s += pencere(C, yuzSag(Bd.x, Bd.y, Bd.w, Bd.d, Bd.zb, Bd.h, 0.15, 0.4, 0.62, 0.86));
      var b3a = baca(C, x + w * 0.18, by + bd / 2 - 0.15, h + rh * 0.78, 0.3, 28);
      var b3b = baca(C, x + w * 0.58, by + bd / 2 - 0.15, h + rh * 0.78, 0.3, 36);
      s += b3a.svg + b3b.svg; bacalar.push({ x: b3a.x, y: b3a.y }, { x: b3b.x, y: b3b.y });
      s += paket(C, x + w + 0.06, y + d - 0.45, 0, 3);
      rozet = pt(x + w + 0.02, by + bd / 2, h + rh);
      ust = pt(cx, by + bd / 2, h + rh + 18);
    } else {
      /* seviye 4: iki kanat + kule + depo tankı */
      var hy = y, hd = d * 0.55;
      B = { x: x, y: hy, w: w, d: hd, zb: 4, h: h - 4 };
      s += kutu(B.x, B.y, B.w, B.d, B.zb, B.h, wall);
      s += catiBesik(x, hy, w, hd, h, rh, 0.12, roof, acc, 0.09);
      s += kapiSag(C, B, 0.18, 0.6, 0.6, true);
      s += pencere(C, yuzSag(B.x, B.y, B.w, B.d, B.zb, B.h, 0.1, 0.34, 0.66, 0.9));
      var fy = hy + hd, fd = d - hd, fw = w * 0.56;
      var F = { x: x - 0.05, y: fy, w: fw, d: fd, zb: 4, h: 32 };
      s += kutu(F.x, F.y, F.w, F.d, F.zb, F.h, wall);
      s += tabela(F);
      s += catiBesik(F.x, F.y, F.w, F.d, 36, 14, 0.1, roof, acc, 0.1);
      /* ana çatının önünü kule/ön kanat kapatır → ad, tamamı görünen ön kanat çatısına */
      yuz = { xl: F.x - 0.1, xr: F.x + F.w + 0.1, yb: F.y + F.d + 0.1, ym: F.y + F.d / 2, zb: 36, rh: 14, kn: 1 };
      s += catiAdi(yuz, 0.14, 0.86);
      s += pencere(C, yuzSol(F.x, F.y, F.w, F.d, F.zb, F.h, 0.07, 0.3, 0.35, 0.8));
      s += duvarPlaket(F, 0.68);
      /* kule */
      var K = { x: x + w - 0.62, y: hy + hd - 0.05, w: 0.62, d: 0.62, zb: 4, h: 54 };
      s += kutu(K.x, K.y, K.w, K.d, K.zb, K.h, wall);
      s += pencere(C, yuzSol(K.x, K.y, K.w, K.d, K.zb, K.h, 0.2, 0.8, 0.68, 0.9));
      s += catiKalca(K.x, K.y, K.w, K.d, 58, 20, 0.08, T.ton(C.altin), null);
      /* tank */
      var tk = pt(x + w + 0.05, y + d - 0.5, 0);
      s += '<ellipse cx="' + f(tk[0]) + '" cy="' + f(tk[1]) + '" rx="9" ry="4.5" fill="' + C.tMetal.sag + '"/>' +
        '<rect x="' + f(tk[0] - 9) + '" y="' + f(tk[1] - 22) + '" width="18" height="22" fill="' + C.tMetal.sol + '"/>' +
        '<rect x="' + f(tk[0] + 2) + '" y="' + f(tk[1] - 22) + '" width="7" height="22" fill="' + C.tMetal.sag + '"/>' +
        '<ellipse cx="' + f(tk[0]) + '" cy="' + f(tk[1] - 22) + '" rx="9" ry="4.5" fill="' + C.tMetal.ust + '" stroke="' + C.tMetal.kenar + '" stroke-width="1.2"/>';
      var b4a = baca(C, x + w * 0.16, hy + hd / 2 - 0.17, h + rh * 0.78, 0.34, 34);
      var b4b = baca(C, x + w * 0.5, hy + hd / 2 - 0.17, h + rh * 0.78, 0.34, 44);
      s += b4a.svg + b4b.svg; bacalar.push({ x: b4a.x, y: b4a.y }, { x: b4b.x, y: b4b.y });
      s += paket(C, x + w * 0.05, y + d + 0.05, 0, 3);
      rozet = pt(K.x + K.w / 2, K.y + K.d / 2, 58 + 20);
      ust = pt(x + w - 0.3, hy + hd + 0.25, 82);
    }
    return { svg: s, late: late, ust: ust, bacalar: bacalar, ayak: pt(cx + w / 2, cy + d / 2, 0), olcu: m, rozet: rozet || ust, yuz: yuz };
  }

  /* Merkez bina (HQ) — çatıda "Demir Games Studio" yazısı, saat kulesi ve bayrak */
  function hq(C, o) {
    var cx = o.cx, cy = o.cy, w = 2.1, d = 2.1, h = 48, rh = 28, x = cx - w / 2, y = cy - d / 2;
    var wall = C.tHqDuvar, roof = C.tHqCati, s = '';
    s += golge(C, x - 0.1, y - 0.1, w + 0.2, d + 0.2, h + rh);
    s += kutu(x - 0.12, y - 0.12, w + 0.24, d + 0.24, 0, 4, T.ton(C.gece ? '#5A5470' : '#CDBFA4'));
    var B = { x: x, y: y, w: w, d: d, zb: 4, h: h - 4 };
    s += kutu(B.x, B.y, B.w, B.d, B.zb, B.h, wall);
    /* pencereler */
    var r, c;
    for (r = 0; r < 2; r++) for (c = 0; c < 3; c++) {
      var u0 = 0.09 + c * 0.3, v0 = 0.12 + r * 0.3;
      s += pencere(C, yuzSol(B.x, B.y, B.w, B.d, B.zb, B.h, u0, u0 + 0.2, v0, v0 + 0.22));
    }
    for (c = 0; c < 2; c++) s += pencere(C, yuzSag(B.x, B.y, B.w, B.d, B.zb, B.h, 0.1 + c * 0.38, 0.34 + c * 0.38, 0.42, 0.72));
    /* kapı (sağ yüz) + saçak */
    s += kapiSag(C, B, 0.36, 0.64, 0.5, false);
    var aw = yuzSag(B.x + 0.18, B.y, B.w, B.d, B.zb, B.h, 0.3, 0.7, 0.48, 0.58);
    s += poly([aw[0], aw[1], [aw[1][0] + 7, aw[1][1] + 4], [aw[0][0] + 7, aw[0][1] + 4]], C.hqCati, T.koyu(C.hqCati, 0.3));
    /* çatı: yarım kalça (ön yüz yamuk) + üstünde altın boyalı "Demir Games Studio" */
    s += catiKalca(x, y, w, d, h, rh, 0.16, roof, T.ton(C.altin), 0.12, 0.6);
    s += catiYazi(C, { xl: x - 0.16, xr: x + w + 0.16, yb: y + d + 0.16, ym: cy, zb: h, rh: rh, kn: 0.6 }, 'Demir Games Studio', { renk: C.altin, cati: roof.sol, t0: 0.2, t1: 0.66, kenar: T.koyu(roof.sol, 0.55) }).svg;
    /* saat kulesi */
    var K = { x: cx - 0.36, y: cy - 0.36, w: 0.72, d: 0.72, zb: h + rh * 0.62, h: 26 };
    s += kutu(K.x, K.y, K.w, K.d, K.zb, K.h, wall);
    var sc = pt(K.x + K.w, K.y + K.d / 2, K.zb + K.h * 0.55);
    var sc2 = pt(K.x + K.w / 2, K.y + K.d, K.zb + K.h * 0.55);
    [sc, sc2].forEach(function (q) { s += '<circle cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" r="5" fill="#fff" stroke="' + T.koyu(C.hqDuvar, 0.5) + '" stroke-width="1.2"/><polyline points="' + f(q[0]) + ',' + f(q[1] - 3.2) + ' ' + f(q[0]) + ',' + f(q[1]) + ' ' + f(q[0] + 2.4) + ',' + f(q[1] + 1) + '" stroke="#2A2526" stroke-width="1.1" fill="none"/>'; });
    s += catiKalca(K.x, K.y, K.w, K.d, K.zb + K.h, 17, 0.08, T.ton(C.altin), null);
    var tip = pt(cx, cy, K.zb + K.h + 17);
    /* bayrak direği */
    s += '<line x1="' + f(tip[0]) + '" y1="' + f(tip[1]) + '" x2="' + f(tip[0]) + '" y2="' + f(tip[1] - 24) + '" stroke="' + C.lambaDirek + '" stroke-width="1.8"/>' +
      '<g transform="translate(' + f(tip[0]) + ',' + f(tip[1] - 24) + ')"><g class="yr-bayrak"><polygon points="0,0 17,4 0,9" fill="' + C.hqCati + '" stroke="' + T.koyu(C.hqCati, 0.3) + '" stroke-width="1"/></g></g>' +
      '<circle cx="' + f(tip[0]) + '" cy="' + f(tip[1] - 25) + '" r="1.9" fill="' + C.altin + '"/>';
    return { svg: s, ust: [tip[0], tip[1] - 28], ayak: pt(cx + w / 2, cy + d / 2, 0) };
  }

  /* Hazine kasası: çelik kasa + altın yuvarlak kapak + altın külçe/madeni para yığını */
  function kasa(C, o, metin) {
    var cx = o.cx, cy = o.cy, w = 0.9, d = 0.7, h = 17, x = cx - w / 2, y = cy - d / 2, s = '';
    s += golge(C, x, y, w, d, h + 6);
    s += kutu(x, y, w, d, 0, h, C.tMetal);
    var q = yuzSol(x, y, w, d, 0, h, 0.2, 0.8, 0.14, 0.9), mx = (q[0][0] + q[1][0]) / 2, my = (q[0][1] + q[2][1]) / 2 - 1.8;
    s += '<ellipse cx="' + f(mx) + '" cy="' + f(my) + '" rx="5.4" ry="4.9" fill="' + C.altin + '" stroke="' + T.koyu(C.altin, 0.34) + '" stroke-width="1.3"/>' +
      '<circle cx="' + f(mx) + '" cy="' + f(my) + '" r="2.2" fill="' + T.koyu(C.altin, 0.28) + '"/>' +
      '<polyline points="' + f(mx - 4.4) + ',' + f(my) + ' ' + f(mx + 4.4) + ',' + f(my) + '" stroke="' + T.koyu(C.altin, 0.34) + '" stroke-width="1"/>';
    /* üstte altın yığını */
    var tp = pt(cx, cy, h);
    s += '<g class="yr-parilti">' +
      '<ellipse cx="' + f(tp[0] - 2.5) + '" cy="' + f(tp[1] - 2) + '" rx="5.2" ry="2.6" fill="' + C.tAltin.sag + '"/>' +
      '<ellipse cx="' + f(tp[0] - 2.5) + '" cy="' + f(tp[1] - 4) + '" rx="5.2" ry="2.6" fill="' + C.altin + '" stroke="' + C.tAltin.kenar + '" stroke-width="1"/>' +
      '<ellipse cx="' + f(tp[0] + 3.2) + '" cy="' + f(tp[1] - 5.8) + '" rx="4.4" ry="2.2" fill="' + C.tAltin.ust + '" stroke="' + C.tAltin.kenar + '" stroke-width="1"/></g>';
    /* hazine plaketi: kasanın ön yüzünde, tabana yaslı küçük pirinç plaka (sayı + altın para simgesi) */
    var late = '';
    if (metin != null) {
      var pp = pt(x + w * 0.5, y + d, T.plaket.boy / 2 - 1.6);
      late = plaket(C, { x: pp[0], y: pp[1], metin: metin, ikon: 'para', yon: 'sol' }).svg;
    }
    return { svg: s, late: late, ust: [tp[0], tp[1] - 10], ayak: pt(cx + w / 2, cy + d / 2, 0) };
  }

  /* İnşaat alanı: kum zemin, iskele, yarım bina, vinç (sallanır), koniler, vurgu bayrağı */
  function santiye(C, o) {
    var cx = o.cx, cy = o.cy, w = 1.7, d = 1.7, x = cx - w / 2, y = cy - d / 2, s = '';
    var acc = C.gece ? T.karistir(o.aksan, T.gece.renk, 0.2) : o.aksan;
    s += poly([pt(x - 0.25, y - 0.25, 0), pt(x + w + 0.25, y - 0.25, 0), pt(x + w + 0.25, y + d + 0.25, 0), pt(x - 0.25, y + d + 0.25, 0)], C.kum, T.koyu(C.kum, 0.2), ' fill-opacity=".95"');
    s += golge(C, x, y, w, d, 22);
    s += kutu(x + 0.15, y + 0.15, w - 0.3, d - 0.3, 0, 13, C.tFabDuvar);
    /* iskele direkleri + çaprazlar */
    var P = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]], H1 = 34, i;
    var kol = C.gece ? '#7A6A6A' : '#F2994A';
    s += '<g stroke="' + kol + '" stroke-width="2" stroke-linecap="round" fill="none">';
    for (i = 0; i < 4; i++) { var a = pt(P[i][0], P[i][1], 0), b = pt(P[i][0], P[i][1], H1); s += '<line x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) + '"/>'; }
    s += '<polyline points="' + pts([pt(x, y + d, H1), pt(x + w, y + d, H1), pt(x + w, y, H1)]) + '"/>' +
      '<polyline points="' + pts([pt(x, y + d, 17), pt(x + w, y + d, 17), pt(x + w, y, 17)]) + '"/>' +
      '<polyline points="' + pts([pt(x, y + d, 0), pt(x + w, y + d, H1)]) + '" stroke-width="1.4"/>' +
      '<polyline points="' + pts([pt(x + w, y + d, 0), pt(x + w, y, H1)]) + '" stroke-width="1.4"/></g>';
    /* tahta şantiye panosu: iki direk üstünde, ad boyalı; önde (sol yüz düzleminde) */
    var by0 = y + d + 0.2, bx0 = x + 0.12, bx1 = x + w - 0.12, bz0 = 7, bz1 = 21, tp = T.ton(C.gece ? '#6B5A4A' : T.plaket.tahta);
    [bx0 + 0.1, bx1 - 0.1].forEach(function (px) { s += poly([pt(px - 0.04, by0, 0), pt(px + 0.04, by0, 0), pt(px + 0.04, by0, bz0 + 2), pt(px - 0.04, by0, bz0 + 2)], tp.sag, tp.kenar); });
    s += poly([pt(bx0, by0, bz0), pt(bx1, by0, bz0), pt(bx1, by0, bz1), pt(bx0, by0, bz1)], tp.sol, tp.kenar) +
      poly([pt(bx0, by0, bz1 - 2.6), pt(bx1, by0, bz1 - 2.6), pt(bx1, by0, bz1), pt(bx0, by0, bz1)], C.santiye, T.koyu(C.santiye, 0.35));
    if (o.ad) {
      var bw = (bx1 - bx0) * TW / 2 * 0.86, bh = (bz1 - bz0 - 2.6) * 0.82, fsb = Math.min(T.cati.enBuyuk, bh / 0.95), bad = String(o.ad);
      while (T.yaziGenislik(bad, fsb) > bw && fsb > T.cati.enKucuk) fsb -= 0.25;
      while (T.yaziGenislik(bad, fsb) > bw && bad.length > 1) bad = bad.slice(0, -2) + '…';
      var bc = pt((bx0 + bx1) / 2, by0, (bz0 + bz1 - 2.6) / 2 - fsb * 0.3);
      var tsty = ' text-anchor="middle" font-size="' + f(fsb) + '" style="font-family:' + T.yazi.baslik + ';font-weight:600"';
      s += '<g aria-hidden="true" transform="matrix(1,.5,0,1,' + f(bc[0]) + ',' + f(bc[1]) + ')">' +
        '<text x="0" y="' + f(T.cati.kenarKay * 0.8) + '"' + tsty + ' fill="' + tp.kenar + '">' + esc(bad) + '</text>' +
        '<text x="0" y="0"' + tsty + ' fill="' + (C.gece ? T.cati.yaziGece : T.plaket.tahtaYazi) + '">' + esc(bad) + '</text></g>';
    }
    /* vinç */
    var vx = x + w + 0.05, vy = y - 0.05, base = pt(vx, vy, 0), top = pt(vx, vy, 74);
    var vc = C.hqCati, vk = T.koyu(C.hqCati, 0.34);    // vinç kırmızı (altın yalnız küçük süs)
    s += '<line x1="' + f(base[0]) + '" y1="' + f(base[1]) + '" x2="' + f(top[0]) + '" y2="' + f(top[1]) + '" stroke="' + vc + '" stroke-width="3.6" stroke-linecap="round"/>' +
      '<line x1="' + f(base[0]) + '" y1="' + f(base[1]) + '" x2="' + f(top[0]) + '" y2="' + f(top[1]) + '" stroke="' + vk + '" stroke-width="1" stroke-dasharray="3 3"/>';
    s += '<g transform="translate(' + f(top[0]) + ',' + f(top[1]) + ')"><g class="yr-vinc">' +
      '<polygon points="-30,-2 18,-2 18,2 -30,2" fill="' + vc + '" stroke="' + vk + '" stroke-width="1.2"/>' +
      '<polygon points="-6,-2 0,-12 6,-2" fill="' + vc + '" stroke="' + vk + '" stroke-width="1.2"/>' +
      '<rect x="14" y="-2" width="9" height="6" fill="' + C.tMetal.sag + '"/>' +
      '<line x1="-24" y1="2" x2="-24" y2="14" stroke="' + C.lambaDirek + '" stroke-width="1.2"/>' +
      '<polygon points="-27,14 -21,14 -21,19 -27,19" fill="' + C.altin + '" stroke="' + C.tAltin.kenar + '" stroke-width="1"/>' +
      '</g></g>';
    /* vurgu bayrağı kule ucunda */
    s += '<line x1="' + f(top[0]) + '" y1="' + f(top[1] - 12) + '" x2="' + f(top[0]) + '" y2="' + f(top[1] - 24) + '" stroke="' + C.lambaDirek + '" stroke-width="1.4"/>' +
      '<g transform="translate(' + f(top[0]) + ',' + f(top[1] - 24) + ')"><g class="yr-bayrak"><polygon points="0,0 12,3 0,7" fill="' + C.altin + '" stroke="' + C.tAltin.kenar + '" stroke-width=".8"/></g></g>';
    /* uygulama vurgu rengi: yalnızca kum zemin üstünde küçük tabela şeridi */
    s += poly([pt(x + 0.05, y + d + 0.3, 0), pt(x + w - 0.05, y + d + 0.3, 0), pt(x + w - 0.05, y + d + 0.3, 4), pt(x + 0.05, y + d + 0.3, 4)], acc, T.koyu(acc, 0.4));
    /* koniler */
    [[x - 0.1, y + d + 0.12], [x + w + 0.18, y + d + 0.05], [x - 0.15, y + 0.4]].forEach(function (c) {
      var q = pt(c[0], c[1], 0);
      s += '<polygon points="' + f(q[0] - 4) + ',' + f(q[1]) + ' ' + f(q[0] + 4) + ',' + f(q[1]) + ' ' + f(q[0] + 1.6) + ',' + f(q[1] - 9) + ' ' + f(q[0] - 1.6) + ',' + f(q[1] - 9) + '" fill="' + C.santiye + '" stroke="' + T.koyu(C.santiye, 0.35) + '" stroke-width="1"/>' +
        '<polygon points="' + f(q[0] - 2.8) + ',' + f(q[1] - 4) + ' ' + f(q[0] + 2.8) + ',' + f(q[1] - 4) + ' ' + f(q[0] + 2.2) + ',' + f(q[1] - 6) + ' ' + f(q[0] - 2.2) + ',' + f(q[1] - 6) + '" fill="#fff"/>';
    });
    return { svg: s, ust: [top[0], top[1] - 28], ayak: pt(cx + w / 2, cy + d / 2, 0), olcu: { w: w, d: d, h: 40, cati: 34 } };
  }


  /* ---------- Matbaa (Zamanname sitesi) ----------
     Krem tuğla duvar, kırmızı beşik çatı (üstünde boyalı "Zamanname"), altın korniş, ön duvarda
     baskı makinesi görünen büyük kemerli pencere, baca, ön köşede gazete balyaları.
     o: {cx, cy, seviye 1–4, ad, sayi (plaket metni), kagit (bool: son veri gününde tıklama → baskı + uçan kâğıt)}
     Döndürür {svg, ust, bacalar, ayak, olcu, rozet, yuz, kagitNokta} */
  function matbaa(C, o) {
    var L = o.seviye, m = T.matbaa.olcu[L], cx = o.cx, cy = o.cy, w = m.w, d = m.d, h = m.h, rh = m.cati;
    var x = cx - w / 2, y = cy - d / 2, wall = C.tMatDuvar, roof = C.tMatCati, acc = C.tAltin, s = '', late = '', bacalar = [];
    var ink = C.murekkep, B = { x: x, y: y, w: w, d: d, zb: 4, h: h - 4 };
    function pf(u, v) { return pt(B.x + u * B.w, B.y + B.d, B.zb + v * B.h); }   // ön (sol) yüz: u yatay, v dikey (0..1)
    s += golge(C, x - 0.05, y - 0.05, w + 0.1, d + 0.1, h + rh * 0.6);
    s += kutu(x - 0.1, y - 0.1, w + 0.2, d + 0.2, 0, 4, T.ton(C.gece ? '#5A4F55' : '#CBBFAE'));
    s += kutu(B.x, B.y, B.w, B.d, B.zb, B.h, wall);
    /* kırmızı alt şerit + altın korniş (kırmızının yanında altın) */
    s += kutu(x - 0.03, y - 0.03, w + 0.06, d + 0.06, 4, 3, roof);
    s += kutu(x - 0.05, y - 0.05, w + 0.1, d + 0.1, h - 3.6, 3.6, C.tAltin);
    /* ön yüz: kemerli baskı penceresi (iç mürekkep kahvesi; silindirler + baskı tablası) */
    var u0 = 0.08, u1 = 0.52, v0 = 0.12, v1 = 0.74, uc = (u0 + u1) / 2, ru = (u1 - u0) / 2, rv = 0.17, k, ark = [], a;
    ark.push(pf(u0, v0)); ark.push(pf(u1, v0));
    for (k = 0; k <= 8; k++) { a = Math.PI * k / 8; ark.push(pf(uc + ru * Math.cos(a), v1 - rv + rv * Math.sin(a))); }
    s += poly(ark, T.koyu(wall.sol, 0.1), T.koyu(wall.sol, 0.45));                       // pervaz
    var ic = [pf(u0 + 0.025, v0 + 0.02), pf(u1 - 0.025, v0 + 0.02)];
    for (k = 0; k <= 8; k++) { a = Math.PI * k / 8; ic.push(pf(uc + (ru - 0.025) * Math.cos(a), v1 - rv + (rv - 0.03) * Math.sin(a))); }
    s += poly(ic, ink, null);
    /* iç: iki silindir (krem) + hareketli tabla (kırmızı) + kâğıt şeridi */
    var r1 = [pf(u0 + 0.06, v0 + 0.5), pf(u1 - 0.06, v0 + 0.5), pf(u1 - 0.06, v0 + 0.5 + 0.08), pf(u0 + 0.06, v0 + 0.5 + 0.08)];
    var r2 = [pf(u0 + 0.06, v0 + 0.36), pf(u1 - 0.06, v0 + 0.36), pf(u1 - 0.06, v0 + 0.36 + 0.08), pf(u0 + 0.06, v0 + 0.36 + 0.08)];
    s += poly(r1, C.kagit, T.koyu(C.kagit, 0.4)) + poly(r2, C.tAltin.sol, C.tAltin.kenar);
    var pl = [pf(u0 + 0.05, v0 + 0.08), pf(u1 - 0.05, v0 + 0.08), pf(u1 - 0.05, v0 + 0.2), pf(u0 + 0.05, v0 + 0.2)];
    s += '<g class="' + (o.kagit ? 'yr-pres' : '') + '" style="animation-duration:' + T.zaman.pres + 's">' + poly(pl, roof.sol, roof.kenar) + '</g>';
    s += '<polyline points="' + pts([pf(uc, v0 + 0.5 + 0.08), pf(uc, v0 + 0.2)]) + '" stroke="' + C.kagit + '" stroke-width="2.2" fill="none"/>';
    /* küçük pencere (sağ yüz) */
    s += pencere(C, yuzSag(B.x, B.y, B.w, B.d, B.zb, B.h, 0.18, 0.44, 0.4, 0.78));
    if (L >= 2) s += pencere(C, yuzSag(B.x, B.y, B.w, B.d, B.zb, B.h, 0.56, 0.82, 0.4, 0.78));
    s += kapiSag(C, B, 0.44, 0.56, 0.2, false);
    /* cihaz sayısı yerine: son 7 gün tıklama plaketi (gazete simgesi), ön duvarda sağ yarı */
    if (o.sayi != null) {
      var pp = pt(B.x + 0.76 * B.w, B.y + B.d, B.zb + T.plaket.boy / 2 + 0.6);
      late += plaket(C, { x: pp[0], y: pp[1], metin: String(o.sayi), ikon: 'gazete', yon: 'sol', maxW: B.w * TW / 2 * 0.5 }).svg;
    }
    /* çatı: kırmızı beşik + altın saçak şeridi + boyalı ad */
    s += catiBesik(x, y, w, d, h, rh, 0.14, roof, acc, 0.09);
    var yuz = { xl: x - 0.14, xr: x + w + 0.14, yb: y + d + 0.14, ym: y + d / 2, zb: h, rh: rh, kn: 1 };
    if (o.ad) late += catiYazi(C, yuz, o.ad, { cati: roof.sol, t0: 0.14, t1: 0.86 }).svg;
    /* baca */
    var b1 = baca(C, x + w * 0.72, cy - 0.15, h + rh * 0.78, 0.26, 24);
    s += b1.svg; bacalar.push({ x: b1.x, y: b1.y });
    var top = pt(cx, cy, h + rh);
    /* sırt fenerleri (seviye 3+) */
    if (L >= 3) {
      s += kutu(x + w * 0.12, cy - 0.12, 0.5, 0.24, h + rh - 2, 5, wall);
      s += catiBesik(x + w * 0.12, cy - 0.12, 0.5, 0.24, h + rh + 3, 4, 0.05, roof, null);
    }
    /* seviye 4: ön köşede saat kulesi, altın çatılı */
    var rz = pt(x + w + 0.14 - 0.1 - w * 0.12, cy, h + rh);
    if (L >= 4) {
      var K = { x: x + w - 0.5, y: y + d - 0.3, w: 0.56, d: 0.56, zb: 4, h: 54 };
      s += kutu(K.x, K.y, K.w, K.d, K.zb, K.h, wall);
      var sc = pt(K.x + K.w, K.y + K.d / 2, K.zb + K.h * 0.72), sc2 = pt(K.x + K.w / 2, K.y + K.d, K.zb + K.h * 0.72);
      [sc, sc2].forEach(function (q) { s += '<circle cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" r="4.4" fill="#fff" stroke="' + T.koyu(C.matDuvar, 0.5) + '" stroke-width="1.1"/><polyline points="' + f(q[0]) + ',' + f(q[1] - 2.8) + ' ' + f(q[0]) + ',' + f(q[1]) + ' ' + f(q[0] + 2.1) + ',' + f(q[1] + 0.9) + '" stroke="' + ink + '" stroke-width="1" fill="none"/>'; });
      s += pencere(C, yuzSol(K.x, K.y, K.w, K.d, K.zb, K.h, 0.22, 0.78, 0.2, 0.46));
      s += catiKalca(K.x, K.y, K.w, K.d, K.zb + K.h, 17, 0.06, roof, C.tAltin, 0.12);
      var kt = pt(K.x + K.w / 2, K.y + K.d / 2, K.zb + K.h + 17);
      top = [kt[0], kt[1] - 4];
      rz = [kt[0], kt[1] - 2];
    }
    /* gazete balyaları (ön sağ köşe) */
    var bx = x + w + 0.06, by = y + d - 0.46;
    function bale(gx, gy, zb, ww, hh) {
      return kutu(gx, gy, ww, 0.3, zb, hh, C.tKagit) + kutu(gx + ww * 0.42, gy - 0.01, ww * 0.16, 0.32, zb, hh, roof);
    }
    s += golge(C, bx, by, 0.7, 0.4, 12);
    s += bale(bx, by, 0, 0.36, 7) + bale(bx + 0.36, by + 0.04, 0, 0.32, 6) + bale(bx + 0.04, by + 0.02, 7, 0.3, 6);
    /* sırtta küçük altın flama */
    var fl = pt(x + w * 0.2, cy, h + rh);
    s += '<line x1="' + f(fl[0]) + '" y1="' + f(fl[1]) + '" x2="' + f(fl[0]) + '" y2="' + f(fl[1] - 15) + '" stroke="' + C.lambaDirek + '" stroke-width="1.4"/>' +
      '<g transform="translate(' + f(fl[0]) + ',' + f(fl[1] - 15) + ')"><g class="yr-bayrak"><polygon points="0,0 11,2.8 0,6.2" fill="' + roof.sol + '" stroke="' + roof.kenar + '" stroke-width=".8"/></g></g>';
    return { svg: s, late: late, ust: [top[0], top[1] - 6], bacalar: bacalar, ayak: pt(cx + w / 2, cy + d / 2, 0), olcu: m, rozet: rz, yuz: yuz,
      kagitNokta: pf(u1, v0 + 0.45) };
  }


  /* ---------- Stüdyo (YouTube kanalı "Fındık'ın Masal Ormanı") ----------
     Küçük çizgi film hangarı: krem duvar, kırmızı beşik çatı (üstünde boyalı ad), sırtta kırmızı "oynat" tabelası,
     antenin ucunda REC ışığı, ön yüzde film şeridi + kayar kapı + son 7 gün izlenme plaketi, yan yüzde klaket,
     zeminde ışıldak kuleleri (seviye 2: 1, seviye 3: 2) ve seviye 3'te altın oynat düğmesi anıtı.
     o: {cx, cy, seviye 1–3, ad, sayi (plaket metni), canli (bool: en yeni video yeni → REC yanıp söner, ışıklar süpürür), gece}
     Lacivert/koyu mavi YOK; altın yalnızca kırmızının/kremin yanında.
     Döndürür {svg, late, ust, bacalar, ayak, olcu, rozet, yuz, ... } */
  function studyo(C, o) {
    var L = o.seviye, m = T.studyo.olcu[L], cx = o.cx, cy = o.cy, w = m.w, d = m.d, h = m.h, rh = m.cati;
    var x = cx - w / 2, y = cy - d / 2, wall = C.tStuDuvar, roof = C.tStuCati, acc = C.tAltin, ink = C.murekkep;
    var s = '', late = '', canli = !!o.canli, B = { x: x, y: y, w: w, d: d, zb: 4, h: h - 4 }, ym = y + d / 2, k, q;
    function pf(u, v) { return pt(B.x + u * B.w, B.y + B.d, B.zb + v * B.h); }              // ön (sol) yüz
    function ps(u, v) { return pt(B.x + B.w, B.y + B.d - u * B.d, B.zb + v * B.h); }        // yan (sağ) yüz
    var koyuInk = T.koyu(ink, 0.2);
    s += golge(C, x - 0.05, y - 0.05, w + 0.1, d + 0.1, h + rh * 0.6);
    s += kutu(x - 0.1, y - 0.1, w + 0.2, d + 0.2, 0, 4, T.ton(C.gece ? '#5A4F55' : '#CBBFAE'));
    s += kutu(B.x, B.y, B.w, B.d, B.zb, B.h, wall);
    /* kırmızı alt şerit: yalnız iki yan yüz (üst yüz duvarın önünü kapatır) */
    var xs = x - 0.03, ys = y - 0.03, ws = w + 0.06, ds = d + 0.06;
    s += poly([pt(xs, ys + ds, 4), pt(xs + ws, ys + ds, 4), pt(xs + ws, ys + ds, 7), pt(xs, ys + ds, 7)], roof.sol, roof.kenar) +
      poly([pt(xs + ws, ys + ds, 4), pt(xs + ws, ys, 4), pt(xs + ws, ys, 7), pt(xs + ws, ys + ds, 7)], roof.sag, roof.kenar);
    s += kutu(x - 0.05, y - 0.05, w + 0.1, d + 0.1, h - 3.6, 3.6, { sol: acc.sol, sag: acc.sag, ust: roof.sag, kenar: acc.kenar });   // altın korniş (üstü çatı kırmızısı: arkadan altın levha görünmez)

    /* ön yüz: film şeridi (kahve bant + krem delikler) */
    s += poly([pf(0.03, 0.74), pf(0.97, 0.74), pf(0.97, 0.9), pf(0.03, 0.9)], ink, koyuInk);
    var nh = Math.max(6, Math.round(w * 6)), uw = 0.88 / nh;
    for (k = 0; k < nh; k++) {
      var uu = 0.06 + k * uw + uw * 0.18;
      s += poly([pf(uu, 0.78), pf(uu + uw * 0.6, 0.78), pf(uu + uw * 0.6, 0.86), pf(uu, 0.86)], C.kagit, null);
    }
    /* kayar stüdyo kapısı (kahve + ince nervürler) + üstünde "ON AIR" lambası */
    s += poly([pf(0.08, 0), pf(0.42, 0), pf(0.42, 0.48), pf(0.08, 0.48)], ink, koyuInk);
    for (k = 1; k < 4; k++) {
      var vr = 0.48 * k / 4;
      s += '<polyline points="' + pts([pf(0.1, vr), pf(0.4, vr)]) + '" stroke="' + T.acik(ink, 0.28) + '" stroke-width="1" fill="none"/>';
    }
    var lm = pf(0.25, 0.6);
    s += '<circle cx="' + f(lm[0]) + '" cy="' + f(lm[1]) + '" r="2" fill="' + (canli ? C.stuRec : T.karistir(C.stuRec, '#2A1A1A', 0.55)) + '" stroke="' + T.koyu(C.stuRec, 0.5) + '" stroke-width=".8"/>';
    if (canli) s += '<circle class="yr-rec" cx="' + f(lm[0]) + '" cy="' + f(lm[1]) + '" r="4.6" fill="' + C.stuRec + '" fill-opacity=".38" style="animation-duration:' + T.zaman.rec + 's"/>';
    /* son 7 gün izlenme plaketi */
    if (o.sayi != null) {
      var pp = pt(B.x + 0.74 * B.w, B.y + B.d, B.zb + T.plaket.boy / 2 + 0.6);
      late += plaket(C, { x: pp[0], y: pp[1], metin: String(o.sayi), ikon: 'oynat', yon: 'sol', maxW: B.w * TW / 2 * 0.52 }).svg;
    }
    /* yan yüz: klaket (kahve gövde, kırmızı-krem çizgili kapak) + küçük pencere */
    s += poly([ps(0.2, 0.14), ps(0.8, 0.14), ps(0.8, 0.5), ps(0.2, 0.5)], ink, koyuInk);
    s += '<polyline points="' + pts([ps(0.25, 0.38), ps(0.75, 0.38)]) + '" stroke="' + C.kagit + '" stroke-width="1" fill="none"/>' +
      '<polyline points="' + pts([ps(0.25, 0.25), ps(0.6, 0.25)]) + '" stroke="' + C.kagit + '" stroke-width="1" fill="none"/>';
    for (k = 0; k < 6; k++) {
      var ua = 0.16 + k * 0.1, ub = ua + 0.1;
      s += poly([ps(ua, 0.5), ps(ub, 0.5), ps(ub + 0.05, 0.68), ps(ua + 0.05, 0.68)], k % 2 ? C.kagit : C.stuOynat, T.koyu(C.stuOynat, 0.45));
    }

    /* çatı: kırmızı beşik + altın saçak + boyalı ad (sol bölüm); sağ bölümde tabela */
    s += catiBesik(x, y, w, d, h, rh, 0.14, roof, acc, 0.09);
    var yuz = { xl: x - 0.14, xr: x + w + 0.14, yb: y + d + 0.14, ym: ym, zb: h, rh: rh, kn: 1 };
    if (o.ad) late += catiYazi(C, yuz, o.ad, { cati: roof.sol, t0: 0.1, t1: 0.9, s0: 0.02, s1: 0.66 }).svg;
    /* sırt tabelası: kırmızı yuvarlak dikdörtgen + krem üçgen (oynat düğmesi) */
    var sx0 = x + w * 0.5, sx1 = x + w * 0.97, zs0 = h + rh + 3.5, sh = 14 + L * 1.5;
    function pr(u, v, dy) { return pt(sx0 + u * (sx1 - sx0), ym + (dy || 0), zs0 + v * sh); }
    function rr(dy) {
      var a = [], r = 0.22, rv = 0.26, i, ang;
      var cc = [[1 - r, rv, -90, 0], [1 - r, 1 - rv, 0, 90], [r, 1 - rv, 90, 180], [r, rv, 180, 270]];
      cc.forEach(function (e) { for (i = 0; i <= 3; i++) { ang = (e[2] + (e[3] - e[2]) * i / 3) * Math.PI / 180; a.push(pr(e[0] + r * Math.cos(ang), e[1] + rv * Math.sin(ang), dy)); } });
      return a;
    }
    [0.25, 0.75].forEach(function (u) {
      var a = pt(sx0 + u * (sx1 - sx0), ym, h + rh - 0.5), b = pt(sx0 + u * (sx1 - sx0), ym, zs0 + 1);
      s += '<line x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) + '" stroke="' + C.lambaDirek + '" stroke-width="1.8"/>';
    });
    s += poly(rr(-0.07), C.tStuOynat.sag, null);                                              // tabela kalınlığı
    s += poly(rr(0), C.stuOynat, L >= 2 ? C.altin : T.koyu(C.stuOynat, 0.4));
    s += poly([pr(0.4, 0.25), pr(0.4, 0.75), pr(0.7, 0.5)], C.stuIsik, T.koyu(C.stuOynat, 0.3));
    if (L >= 3) [0.16, 0.84].forEach(function (u) { var b2 = pr(u, 1.12); s += '<circle cx="' + f(b2[0]) + '" cy="' + f(b2[1]) + '" r="1.5" fill="' + C.altin + '"/>'; });

    /* anten + REC ışığı */
    var ax = x + w * 0.16, a0 = pt(ax, ym, h + rh - 1), a1 = pt(ax, ym, h + rh + 17);
    s += '<line x1="' + f(a0[0]) + '" y1="' + f(a0[1]) + '" x2="' + f(a1[0]) + '" y2="' + f(a1[1]) + '" stroke="' + C.lambaDirek + '" stroke-width="1.6" stroke-linecap="round"/>';
    [[12, 5], [8, 3.6]].forEach(function (e) { var c = pt(ax, ym, h + rh + e[0]); s += '<polyline points="' + f(c[0] - e[1]) + ',' + f(c[1] + 1) + ' ' + f(c[0] + e[1]) + ',' + f(c[1] - 1) + '" stroke="' + C.lambaDirek + '" stroke-width="1.2" stroke-linecap="round" fill="none"/>'; });
    s += '<circle cx="' + f(a1[0]) + '" cy="' + f(a1[1] - 1.5) + '" r="2" fill="' + (canli ? C.stuRec : T.karistir(C.stuRec, '#2A1A1A', 0.55)) + '" stroke="' + T.koyu(C.stuRec, 0.5) + '" stroke-width=".8"/>';
    if (canli) s += '<circle class="yr-rec" cx="' + f(a1[0]) + '" cy="' + f(a1[1] - 1.5) + '" r="5.5" fill="' + C.stuRec + '" fill-opacity=".4" style="animation-duration:' + T.zaman.rec + 's"/>';

    /* zemin ışıldakları (kule + lamba başlığı; canlıyken ışık demeti süpürür) */
    var kuleler = L >= 3 ? [[x - 0.3, y + d + 0.12, -1], [x + w + 0.42, y + 0.25, 1]] : L === 2 ? [[x - 0.3, y + d + 0.12, -1]] : [];
    var op = C.gece ? T.studyo.isikOpaklik.gece : T.studyo.isikOpaklik.gunduz;
    kuleler.forEach(function (kt, i) {
      var b0 = pt(kt[0], kt[1], 0), b1 = pt(kt[0], kt[1], 30), dir = kt[2];
      s += gol(C, b0[0] + 2, b0[1] + 1, 4.4, 1.8, 0.2);
      s += '<line x1="' + f(b0[0]) + '" y1="' + f(b0[1]) + '" x2="' + f(b1[0]) + '" y2="' + f(b1[1]) + '" stroke="' + C.lambaDirek + '" stroke-width="2" stroke-linecap="round"/>';
      if (canli) {
        s += '<g transform="translate(' + f(b1[0]) + ',' + f(b1[1] - 3) + ')"><g class="yr-savur" style="animation-duration:' + f(T.zaman.isikSavur * (1 + i * 0.25)) + 's;animation-direction:' + (i % 2 ? 'alternate-reverse' : 'alternate') + '">' +
          '<polygon points="0,0 ' + (-11) + ',-52 ' + 11 + ',-52" fill="' + C.stuIsik + '" fill-opacity="' + op + '"/></g></g>';
      }
      s += '<rect x="' + f(b1[0] - 4) + '" y="' + f(b1[1] - 6.4) + '" width="8" height="6" rx="1.8" fill="' + (canli ? C.stuIsik : T.karistir(C.stuIsik, '#2A1A1A', 0.45)) + '" stroke="' + T.koyu(C.lambaDirek, 0.3) + '" stroke-width="1.1"/>';
    });

    /* seviye 3: altın oynat düğmesi anıtı (taş kaide üstünde) */
    if (L >= 3) {
      var mx = x + w + 0.36, my = y + d - 0.12;
      s += kutu(mx - 0.2, my - 0.2, 0.4, 0.4, 0, 5, T.ton(C.gece ? '#5A4F55' : '#CBBFAE'));
      var tc = pt(mx, my, 12);
      s += '<rect x="' + f(tc[0] - 7) + '" y="' + f(tc[1] - 5.2) + '" width="14" height="10.4" rx="3.2" fill="' + C.altin + '" stroke="' + C.tAltin.kenar + '" stroke-width="1.1"/>' +
        '<polygon points="' + f(tc[0] - 1.8) + ',' + f(tc[1] - 2.6) + ' ' + f(tc[0] - 1.8) + ',' + f(tc[1] + 2.6) + ' ' + f(tc[0] + 3.2) + ',' + f(tc[1]) + '" fill="' + C.stuOynat + '"/>';
    }
    var top = pt(cx, cy, h + rh + 18);
    return { svg: s, late: late, ust: [top[0], top[1] - 6], bacalar: [], ayak: pt(cx + w / 2, cy + d / 2, 0), olcu: m, rozet: top, yuz: yuz };
  }

  /* Uçan kâğıtlar: (x,y) pencere kenarı (ekran). n yaprak, sure sn. Yalnızca transform/opacity. */
  function kagit(C, o) {
    var s = '', i, n = o.n, sure = o.sure;
    for (i = 0; i < n; i++) {
      var gec = -(sure * i / n), kx = 16 + (i * 11) % 22, ky = -(24 + (i * 7) % 20), kr = ((i * 53) % 120) - 40;
      s += '<g transform="translate(' + f(o.x) + ',' + f(o.y) + ')"><g class="yr-kagit" style="animation-duration:' + f(sure) + 's;animation-delay:' + f(gec) + 's;--kx:' + kx + 'px;--ky:' + ky + 'px;--kr:' + kr + 'deg">' +
        '<rect x="-3.4" y="-2.4" width="6.8" height="4.8" rx=".6" fill="' + C.kagit + '" stroke="' + T.koyu(C.kagit, 0.45) + '" stroke-width=".8"/>' +
        '<polyline points="-2.2,-.9 2.2,-.9 -2.2,.5 1,.5" stroke="' + C.murekkep + '" stroke-width=".7" fill="none"/></g></g>';
    }
    return s;
  }

  /* ---------- hareketli / küçük parçalar ---------- */

  /* Duman: n parçacık, süre sn; (x,y) ekran koordinatı (baca ağzı) */
  function duman(C, o) {
    var s = '', i, n = o.n, sure = o.sure;
    for (i = 0; i < n; i++) {
      var gec = -(sure * i / n), sx = ((i % 2) ? 1 : -1) * (3 + (i * 2) % 4) + 4;
      s += '<g transform="translate(' + f(o.x) + ',' + f(o.y) + ')"><g class="yr-puf" style="animation-duration:' + f(sure) + 's;animation-delay:' + f(gec) + 's;--sx:' + sx + 'px">' +
        '<circle cx="0" cy="0" r="' + (4.6 + (i % 2)) + '" fill="' + C.duman + '" stroke="' + T.koyu(C.duman, 0.1) + '" stroke-opacity=".5" stroke-width="1"/></g></g>';
    }
    return s;
  }

  /* Durum işareti (asla yalnız renk değil: şekil + simge) */
  function isaret(C, o) {
    var d = o.durum, x = o.x, y = o.y, s = '', sure = T.zaman.isaretNabiz;
    var col = d === 'kirmizi' ? C.kirmizi : d === 'sari' ? C.sari : d === 'yesil' ? C.yesil : C.gri;
    var ed = T.koyu(col, 0.38), shape, glyph;
    if (d === 'kirmizi') {
      shape = '<rect x="-9" y="-9" width="18" height="18" rx="3.5" fill="' + col + '" stroke="' + ed + '" stroke-width="1.6"/>';
      glyph = '<path d="M-4 -4L4 4M4 -4L-4 4" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>';
    } else if (d === 'sari') {
      shape = '<polygon points="0,-11 10.5,8 -10.5,8" fill="' + col + '" stroke="' + ed + '" stroke-width="1.6" stroke-linejoin="round"/>';
      glyph = '<rect x="-1.3" y="-5" width="2.6" height="6.8" rx="1.1" fill="#3A2600"/><circle cx="0" cy="4.7" r="1.5" fill="#3A2600"/>';
    } else if (d === 'yesil') {
      shape = '<circle cx="0" cy="0" r="9.5" fill="' + col + '" stroke="' + ed + '" stroke-width="1.6"/>';
      glyph = '<path d="M-4.6 .2L-1.4 3.4L4.8 -3.4" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
    } else {
      shape = '<circle cx="0" cy="0" r="9" fill="' + col + '" stroke="' + ed + '" stroke-width="1.6"/>';
      glyph = '<circle cx="-4" cy="0" r="1.5" fill="#fff"/><circle cx="0" cy="0" r="1.5" fill="#fff"/><circle cx="4" cy="0" r="1.5" fill="#fff"/>';
    }
    var halo = '';
    if (d === 'kirmizi' || d === 'sari') halo = '<g class="yr-nabiz" style="animation-duration:' + sure + 's">' + shape.replace(/stroke-width="1.6"/, 'stroke-width="0"').replace(/fill="[^"]+"/, 'fill="' + col + '" fill-opacity=".55"') + '</g>';
    /* direk: undefined → sallanan işaret · false → direksiz (rozet) · 'sabit' → ucu (x,y) noktasına saplı kısa direk, sallanmaz */
    var sabit = o.direk === 'sabit', ol = o.olcek || T.sahne.isaretOlcek;
    s += '<g transform="translate(' + f(x) + ',' + f(sabit ? y - 20 * ol : y) + ') scale(' + ol + ')"><g' + (o.direk === false || sabit ? '' : ' class="yr-salin" style="animation-duration:' + T.zaman.isaretSalinim + 's"') + '>' +
      (o.direk === false ? '' : '<line x1="0" y1="10" x2="0" y2="20" stroke="' + C.lambaDirek + '" stroke-width="1.6" stroke-linecap="round"/>') +
      halo + shape + glyph + '</g></g>';
    return s;
  }

  /* İşçi: ayak (0,0). yuru: {dx,dy,sure,gec}. kutuTasi: omuzda paket */
  function isci(C, o) {
    var col = o.renk, tasi = o.tasi;
    var body = '<ellipse cx="0" cy="0.6" rx="4.4" ry="1.6" fill="#1A1012" fill-opacity=".2"/>' +
      '<rect x="-2.6" y="-4.6" width="2" height="4.6" rx=".8" fill="' + (C.gece ? '#2F282A' : C.pantolon) + '"/>' +
      '<rect x=".6" y="-4.6" width="2" height="4.6" rx=".8" fill="' + (C.gece ? '#2F282A' : C.pantolon) + '"/>' +
      '<rect x="-3.6" y="-10.6" width="7.2" height="6.8" rx="2.4" fill="' + col + '" stroke="' + T.koyu(col, 0.35) + '" stroke-width="1"/>' +
      '<circle cx="0" cy="-13.6" r="3.2" fill="' + C.deriA + '" stroke="' + T.koyu(C.deriA, 0.3) + '" stroke-width=".9"/>' +
      '<path d="M-3.5 -14.2A3.5 3.2 0 0 1 3.5 -14.2Z" fill="#FFC857" stroke="' + T.koyu('#FFC857', 0.35) + '" stroke-width=".9"/>';
    if (tasi) body += '<rect x="-3" y="-17.4" width="6.2" height="5" rx=".8" fill="' + C.kutu + '" stroke="' + T.koyu(C.kutu, 0.35) + '" stroke-width="1" transform="translate(5.2,6.6)"/>';
    var inner = '<g class="yr-zipla" style="animation-duration:' + f(o.zip || 0.5) + 's"><g transform="scale(' + T.sahne.isciOlcek + ')">' + body + '</g></g>';
    if (!o.yuru) return '<g transform="translate(' + f(o.x) + ',' + f(o.y) + ')">' + inner + '</g>';
    var y = o.yuru;
    return '<g transform="translate(' + f(o.x) + ',' + f(o.y) + ')"><g class="yr-yuru" style="--dx:' + f(y.dx) + 'px;--dy:' + f(y.dy) + 'px;animation-duration:' + f(y.sure * 2) + 's;animation-delay:' + f(y.gec) + 's">' +
      '<g class="yr-cevir" style="animation-duration:' + f(y.sure * 2) + 's;animation-delay:' + f(y.gec) + 's">' + inner + '</g></g></g>';
  }

  /* Kamyon (yandan, sağa bakar): altın yüklü. yon=-1 → sola bakar. */
  function kamyon(C, o) {
    var sc = o.yon < 0 ? ' transform="scale(-1,1)"' : '';
    return '<g' + sc + '>' +
      '<ellipse cx="0" cy="1.4" rx="13" ry="3" fill="#1A1012" fill-opacity=".2"/>' +
      '<rect x="-12" y="-11" width="15" height="9" rx="1.6" fill="' + C.tHqCati.sag + '" stroke="' + C.tHqCati.kenar + '" stroke-width="1.1"/>' +
      '<g fill="' + C.altin + '" stroke="' + C.tAltin.kenar + '" stroke-width=".9"><rect x="-10.4" y="-13.6" width="5.2" height="3.2" rx=".8"/><rect x="-4.6" y="-13.6" width="5.2" height="3.2" rx=".8"/><rect x="-7.6" y="-16.4" width="5.4" height="3.2" rx=".8"/></g>' +
      '<path d="M3.5 -10H9L12.8 -5.6V-1.8H3.5Z" fill="' + C.hqCati + '" stroke="' + T.koyu(C.hqCati, 0.32) + '" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<path d="M5.4 -8.4H8.4L10.6 -5.8H5.4Z" fill="' + C.pencere + '" stroke="' + C.pencereKenar + '" stroke-width=".8"/>' +
      '<circle cx="-7" cy="-.6" r="2.6" fill="#2A2526" stroke="#1A1415" stroke-width="1"/><circle cx="8.4" cy="-.6" r="2.6" fill="#2A2526" stroke="#1A1415" stroke-width="1"/>' +
      '<circle cx="-7" cy="-.6" r="1" fill="#D8D0C8"/><circle cx="8.4" cy="-.6" r="1" fill="#D8D0C8"/></g>';
  }

  /* Tamirci: çekiçle vurur; ayak (0,0). Kıvılcım ayrı çizilir (kivilcim). */
  function tamirci(C) {
    var col = '#FF8A3D';
    return '<ellipse cx="0" cy="0.6" rx="4.6" ry="1.6" fill="#1A1012" fill-opacity=".2"/>' +
      '<rect x="-2.6" y="-4.6" width="2" height="4.6" rx=".8" fill="' + C.pantolon + '"/><rect x=".6" y="-4.6" width="2" height="4.6" rx=".8" fill="' + C.pantolon + '"/>' +
      '<rect x="-3.6" y="-10.8" width="7.2" height="7" rx="2.4" fill="' + col + '" stroke="' + T.koyu(col, 0.35) + '" stroke-width="1"/>' +
      '<circle cx="0" cy="-13.8" r="3.2" fill="' + C.deriA + '" stroke="' + T.koyu(C.deriA, 0.3) + '" stroke-width=".9"/>' +
      '<path d="M-3.5 -14.4A3.5 3.2 0 0 1 3.5 -14.4Z" fill="#E4572E" stroke="#8C2A12" stroke-width=".9"/>' +
      '<g transform="translate(3.2,-8.4)"><g class="yr-cekic">' +
      '<line x1="0" y1="0" x2="6.4" y2="-3.4" stroke="#8A5A3A" stroke-width="1.6" stroke-linecap="round"/>' +
      '<rect x="4.4" y="-7.4" width="5" height="3.4" rx=".7" fill="#B8C4D6" stroke="#6B768C" stroke-width=".9" transform="rotate(-24 6.9 -5.7)"/></g></g>';
  }

  function kivilcim(C, o) {
    var s = '', i, rr = [[-3, -3], [5, -7], [8, -1]];
    for (i = 0; i < rr.length; i++) {
      var r = rr[i];
      s += '<g transform="translate(' + f(o.x + r[0]) + ',' + f(o.y + r[1]) + ')"><g class="yr-kv" style="animation-delay:' + f(i * 0.17) + 's;animation-duration:' + T.zaman.kivilcim + 's">' +
        '<polygon points="0,-3.4 1,-1 3.4,0 1,1 0,3.4 -1,1 -3.4,0 -1,-1" fill="' + (i % 2 ? '#FFFFFF' : C.altin) + '" stroke="#FF8A3D" stroke-width=".7"/></g></g>';
    }
    return s;
  }

  /* Konfeti + bayraklar (çatı köşeleri) */
  function konfeti(C, o) {
    var cols = [C.altin, '#E30A17', '#FFFFFF', '#2ED3A0', '#F08A24', '#C8102E'], s = '', i, n = o.n || 12;
    for (i = 0; i < n; i++) {
      var dx = ((i * 37) % 60) - 30, dr = ((i * 53) % 360) - 180, gec = -(T.zaman.konfeti * ((i * 29) % 100) / 100);
      s += '<g transform="translate(' + f(o.x + dx) + ',' + f(o.y) + ')"><g class="yr-konfeti" style="animation-duration:' + T.zaman.konfeti + 's;animation-delay:' + f(gec) + 's;--kx:' + (((i * 17) % 14) - 7) + 'px;--kr:' + dr + 'deg">' +
        '<rect x="-2" y="-1.2" width="' + (i % 3 ? 4 : 5.4) + '" height="' + (i % 3 ? 2.6 : 2) + '" fill="' + cols[i % cols.length] + '"/></g></g>';
    }
    return s;
  }
  function bayrakCifti(C, o) {
    var s = '';
    [[o.x1, o.y1, C.hqCati], [o.x2, o.y2, C.altin]].forEach(function (b, i) {
      s += '<line x1="' + f(b[0]) + '" y1="' + f(b[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1] - 20) + '" stroke="' + C.lambaDirek + '" stroke-width="1.6" stroke-linecap="round"/>' +
        '<g transform="translate(' + f(b[0]) + ',' + f(b[1] - 20) + ')"><g class="yr-bayrak" style="animation-delay:' + (i * 0.3) + 's"><polygon points="0,0 13,3.4 0,7.4" fill="' + b[2] + '" stroke="' + T.koyu(b[2], 0.32) + '" stroke-width="1"/></g></g>';
    });
    return s;
  }

  /* ---------- çevre: ağaç, çalı, çiçek, lamba, çit, sandık ---------- */

  function gol(C, x, y, rx, ry, a) {
    return '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + rx + '" ry="' + ry + '" fill="#1A1012" fill-opacity="' + (a || 0.16) + '"/>';
  }
  function kar(C, x, y, r) { return C.kar ? '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + r + '" ry="' + f(r * 0.55) + '" fill="#fff"/>' : ''; }

  function agac(C, o) {
    var p = pt(o.gx, o.gy, 0), x = p[0], y = p[1], s = '', k = o.boy || 1, tip = o.tip || 0;
    if (tip === 1) {   // çam
      s += gol(C, x + 3, y + 1, 9 * k, 3.6 * k, 0.17) + '<rect x="' + f(x - 1.8 * k) + '" y="' + f(y - 7 * k) + '" width="' + f(3.6 * k) + '" height="' + f(7 * k) + '" fill="' + C.govdeAgac + '"/>';
      var c = [C.yaprakA, T.koyu(C.yaprakA, 0.1), T.koyu(C.yaprakA, 0.2)], i;
      for (i = 0; i < 3; i++) {
        var by = y - (6 + i * 9) * k, wd = (11 - i * 2.4) * k;
        s += '<polygon points="' + f(x - wd) + ',' + f(by) + ' ' + f(x + wd) + ',' + f(by) + ' ' + f(x) + ',' + f(by - 14 * k) + '" fill="' + c[i] + '" stroke="' + T.koyu(C.yaprakA, 0.35) + '" stroke-width="1" stroke-linejoin="round"/>' +
          '<polygon points="' + f(x) + ',' + f(by) + ' ' + f(x + wd) + ',' + f(by) + ' ' + f(x) + ',' + f(by - 14 * k) + '" fill="' + T.koyu(C.yaprakA, 0.22) + '"/>';
      }
      return s + kar(C, x, y - 27 * k, 5 * k);
    }
    if (tip === 2) {   // çalı
      return gol(C, x + 2, y + 1, 8 * k, 3 * k) +
        '<circle cx="' + f(x - 3.4 * k) + '" cy="' + f(y - 4 * k) + '" r="' + f(5 * k) + '" fill="' + C.yaprakA + '" stroke="' + T.koyu(C.yaprakA, 0.35) + '" stroke-width="1"/>' +
        '<circle cx="' + f(x + 3.2 * k) + '" cy="' + f(y - 4.4 * k) + '" r="' + f(5.6 * k) + '" fill="' + C.yaprakB + '" stroke="' + T.koyu(C.yaprakB, 0.35) + '" stroke-width="1"/>' + kar(C, x, y - 9 * k, 4 * k);
    }
    if (tip === 3) {   // çiçek öbeği
      var cc = C.cicek || '#FF9DC6';
      return [[-4, 0], [3, -1.5], [0, 2.4], [6, 1.8]].map(function (q) {
        return '<line x1="' + f(x + q[0]) + '" y1="' + f(y + q[1]) + '" x2="' + f(x + q[0]) + '" y2="' + f(y + q[1] - 4) + '" stroke="' + C.yaprakA + '" stroke-width="1.2"/>' +
          '<circle cx="' + f(x + q[0]) + '" cy="' + f(y + q[1] - 5) + '" r="2.4" fill="' + cc + '" stroke="' + T.koyu(cc, 0.3) + '" stroke-width=".8"/><circle cx="' + f(x + q[0]) + '" cy="' + f(y + q[1] - 5) + '" r=".9" fill="#FFFFFF"/>';
      }).join('');
    }
    /* yuvarlak ağaç */
    s += gol(C, x + 4, y + 1, 11 * k, 4 * k, 0.17) +
      '<rect x="' + f(x - 2.2 * k) + '" y="' + f(y - 10 * k) + '" width="' + f(4.4 * k) + '" height="' + f(10 * k) + '" rx="1" fill="' + C.govdeAgac + '" stroke="' + T.koyu(C.govdeAgac, 0.35) + '" stroke-width="1"/>' +
      '<circle cx="' + f(x) + '" cy="' + f(y - 20 * k) + '" r="' + f(12.5 * k) + '" fill="' + C.yaprakA + '" stroke="' + T.koyu(C.yaprakA, 0.35) + '" stroke-width="1.2"/>' +
      '<circle cx="' + f(x + 4.4 * k) + '" cy="' + f(y - 17 * k) + '" r="' + f(8.4 * k) + '" fill="' + T.koyu(C.yaprakA, 0.14) + '"/>' +
      '<circle cx="' + f(x - 4.5 * k) + '" cy="' + f(y - 24 * k) + '" r="' + f(6.2 * k) + '" fill="' + C.yaprakB + '"/>';
    return s + kar(C, x, y - 31 * k, 8 * k);
  }

  function lamba(C, o) {
    var p = pt(o.gx, o.gy, 0), x = p[0], y = p[1], s = '';
    if (C.gece) {
      s += '<polygon points="' + f(x) + ',' + f(y - 6) + ' ' + f(x + 32) + ',' + f(y + 10) + ' ' + f(x) + ',' + f(y + 26) + ' ' + f(x - 32) + ',' + f(y + 10) + '" fill="' + C.isik + '" fill-opacity="' + T.gece.isikOpaklik * 0.8 + '"/>' +
        '<polygon points="' + f(x) + ',' + f(y + 1) + ' ' + f(x + 16) + ',' + f(y + 9) + ' ' + f(x) + ',' + f(y + 17) + ' ' + f(x - 16) + ',' + f(y + 9) + '" fill="' + C.isik + '" fill-opacity="' + T.gece.isikOpaklik + '"/>';
    }
    s += gol(C, x + 2, y + 1, 4.4, 1.8, 0.2) +
      '<line x1="' + f(x) + '" y1="' + f(y) + '" x2="' + f(x) + '" y2="' + f(y - 24) + '" stroke="' + C.lambaDirek + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '<rect x="' + f(x - 3.4) + '" y="' + f(y - 30) + '" width="6.8" height="7.6" rx="2" fill="' + (C.gece ? C.pencere : '#FFF4C9') + '" stroke="' + T.koyu(C.lambaDirek, 0.3) + '" stroke-width="1.2"/>';
    if (C.gece) s += '<circle cx="' + f(x) + '" cy="' + f(y - 26) + '" r="12" fill="' + C.isik + '" fill-opacity=".16"/><circle cx="' + f(x) + '" cy="' + f(y - 26) + '" r="7" fill="' + C.isik + '" fill-opacity=".22"/>';
    return s;
  }

  /* çit: (gx0,gy0)→(gx1,gy1) doğrusu boyunca direk + 2 ray */
  function cit(C, o) {
    var n = Math.max(2, Math.round(Math.hypot(o.gx1 - o.gx0, o.gy1 - o.gy0) / 0.6)), i, s = '', a = [], b = [];
    for (i = 0; i <= n; i++) {
      var gx = o.gx0 + (o.gx1 - o.gx0) * i / n, gy = o.gy0 + (o.gy1 - o.gy0) * i / n;
      var p0 = pt(gx, gy, 0), p1 = pt(gx, gy, 9);
      a.push(pt(gx, gy, 3.4)); b.push(pt(gx, gy, 7));
      s += '<line x1="' + f(p0[0]) + '" y1="' + f(p0[1]) + '" x2="' + f(p1[0]) + '" y2="' + f(p1[1]) + '" stroke="' + C.cit + '" stroke-width="2.2" stroke-linecap="round"/>';
    }
    var ln = T.koyu(C.cit, 0.2);
    return '<polyline points="' + pts(a) + '" fill="none" stroke="' + ln + '" stroke-width="1.8"/><polyline points="' + pts(b) + '" fill="none" stroke="' + ln + '" stroke-width="1.8"/>' + s;
  }

  function sandik(C, o) {
    var x = o.gx, y = o.gy;
    return golge(C, x, y, 0.4, 0.4, 8) + kutu(x, y, 0.4, 0.4, 0, 9, C.tKutu) + (o.cift ? kutu(x + 0.4, y + 0.05, 0.34, 0.34, 0, 7, C.tKutu) : '');
  }
  function varil(C, o) {
    var p = pt(o.gx, o.gy, 0), col = C.santiye;
    return gol(C, p[0] + 2, p[1] + 1, 6, 2.4) + '<rect x="' + f(p[0] - 4.4) + '" y="' + f(p[1] - 10) + '" width="8.8" height="10" rx="2" fill="' + col + '" stroke="' + T.koyu(col, 0.35) + '" stroke-width="1"/>' +
      '<rect x="' + f(p[0] - 4.4) + '" y="' + f(p[1] - 6.6) + '" width="8.8" height="1.6" fill="' + T.koyu(col, 0.2) + '"/>';
  }

  /* göletçik (boş yuva = park) */
  function golet(C, o) {
    var x = o.gx, y = o.gy, w = o.w, d = o.d, su = C.gece ? '#3F5C86' : '#7CC8E8';
    return poly([pt(x - 0.12, y - 0.12, 0), pt(x + w + 0.12, y - 0.12, 0), pt(x + w + 0.12, y + d + 0.12, 0), pt(x - 0.12, y + d + 0.12, 0)], C.tToprak.ust, null) +
      poly([pt(x, y, 0), pt(x + w, y, 0), pt(x + w, y + d, 0), pt(x, y + d, 0)], su, T.koyu(su, 0.3)) +
      '<polyline points="' + pts([pt(x + w * 0.2, y + d * 0.35, 0), pt(x + w * 0.45, y + d * 0.35, 0)]) + '" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/>' +
      '<ellipse cx="' + f(pt(x + w * 0.7, y + d * 0.62, 0)[0]) + '" cy="' + f(pt(x + w * 0.7, y + d * 0.62, 0)[1]) + '" rx="5" ry="2.4" fill="' + C.yaprakB + '"/>';
  }

  /* ---------- bayrak meydanı ---------- */

  /* Kaldırımlı meydan: alçak taş kaide + 0.5 fayanslık dama kaldırım + ince altın kenar şeridi */
  function plaza(C, o) {
    var x = o.gx, y = o.gy, w = o.w, d = o.d, t = C.tPlaza, s = '', u, v, a = '', n = 0.5, zt = 3;
    s += golge(C, x, y, w, d, 4);
    s += kutu(x, y, w, d, 0, zt, t);
    for (v = 0; v < d - 1e-6; v += n) for (u = 0; u < w - 1e-6; u += n) {
      if ((Math.round(u / n) + Math.round(v / n)) & 1) continue;
      var un = Math.min(n, w - u), vn = Math.min(n, d - v);
      var q = [pt(x + u, y + v, zt), pt(x + u + un, y + v, zt), pt(x + u + un, y + v + vn, zt), pt(x + u, y + v + vn, zt)];
      a += 'M' + pts(q).replace(/ /g, 'L').replace(/,/g, ' ') + 'Z';
    }
    s += '<path d="' + a + '" fill="' + C.plazaB + '"/>';
    /* altın iç çerçeve */
    var m = 0.12, zz = zt;
    s += '<polygon points="' + pts([pt(x + m, y + m, zz), pt(x + w - m, y + m, zz), pt(x + w - m, y + d - m, zz), pt(x + m, y + d - m, zz)]) + '" fill="none" stroke="' + C.altin + '" stroke-width="1.2" stroke-opacity=".9" stroke-linejoin="round"/>';
    return s;
  }

  /* yıldız (5 köşeli) yolu: merkez (cx,cy), dış yarıçap R, birinci köşe 'ac' derece */
  function yildizYol(cx, cy, R, ac) {
    var i, p = [], k = [0, 2, 4, 1, 3];
    for (i = 0; i < 5; i++) {
      var a = (ac + 72 * k[i]) * Math.PI / 180;
      p.push(f(cx + R * Math.cos(a)) + ' ' + f(cy + R * Math.sin(a)));
    }
    return 'M' + p.join('L') + 'Z';
  }

  /* Bayrak bezi (0,0 sol-üst; W×H). tip: 'tr' | 'gs' | 'dgs' */
  function bez(C, tip, W, H) {
    var R = T.bayrakRenk, gec = function (h) { return C.gece ? T.karistir(h, T.gece.renk, 0.16) : h; };
    var s = '', k = W / 1200;
    if (tip === 'tr') {
      /* Türk bayrağı: 3:2, kırmızı #E30A17; hilal: dış daire r=H/4 (merkez x=425), iç daire r=0.2H·… (merkez x=475);
         yıldız: bir köşesi hilale (sola) bakar, çevre çemberi r≈H/8. 1200×800 birimlik resmî oran çizimi */
      s += '<g transform="scale(' + f(k * 1000) / 1000 + ')">' +
        '<rect width="1200" height="800" fill="' + gec(R.trKirmizi) + '"/>' +
        '<circle cx="425" cy="400" r="200" fill="' + gec(R.trBeyaz) + '"/>' +
        '<circle cx="475" cy="400" r="160" fill="' + gec(R.trKirmizi) + '"/>' +
        '<path d="' + yildizYol(683, 400, 100, 180) + '" fill="' + gec(R.trBeyaz) + '"/></g>';
    } else if (tip === 'gs') {
      /* yalnız renk: dikey ikiye bölünmüş sarı | kırmızı (arma/yazı yok) */
      s += '<rect x="0" y="0" width="' + W / 2 + '" height="' + H + '" fill="' + gec(R.gsSari) + '"/>' +
        '<rect x="' + W / 2 + '" y="0" width="' + W / 2 + '" height="' + H + '" fill="' + gec(R.gsKirmizi) + '"/>';
    } else {
      /* Demir Games Studio: sıcak koyu zemin, altın baklava + DGS, altın çerçeve, alt kırmızı şerit */
      var cx = W / 2, cy = H * 0.46, r = H * 0.34;
      s += '<rect width="' + W + '" height="' + H + '" fill="' + gec(R.dgsZemin) + '"/>' +
        '<rect x="1.2" y="1.2" width="' + f(W - 2.4) + '" height="' + f(H - 2.4) + '" fill="none" stroke="' + gec(R.dgsAltin) + '" stroke-width=".8" stroke-opacity=".85"/>' +
        '<polygon points="' + f(cx) + ',' + f(cy - r) + ' ' + f(cx + r * 1.15) + ',' + f(cy) + ' ' + f(cx) + ',' + f(cy + r) + ' ' + f(cx - r * 1.15) + ',' + f(cy) + '" fill="' + gec(R.dgsAltin) + '"/>' +
        '<text x="' + f(cx) + '" y="' + f(cy + 2.3) + '" text-anchor="middle" font-size="6.6" style="font-family:' + T.yazi.baslik + ';font-weight:700" fill="' + gec(R.dgsZemin) + '">DGS</text>' +
        '<rect x="1.2" y="' + f(H - 3.8) + '" width="' + f(W - 2.4) + '" height="2.6" fill="' + gec(R.dgsKirmizi) + '"/>';
    }
    /* kumaş kıvrım gölgeleri (düz yarı saydam şeritler) */
    s += '<rect x="' + f(W * 0.3) + '" y="0" width="' + f(W * 0.16) + '" height="' + H + '" fill="#1A1012" fill-opacity=".07"/>' +
      '<rect x="' + f(W * 0.62) + '" y="0" width="' + f(W * 0.16) + '" height="' + H + '" fill="#1A1012" fill-opacity=".07"/>';
    return s;
  }

  /* Bayrak direği + dalgalanan bez. (x,y) = direk dibi (ekran), yuk = direk boyu (px).
     Animasyon yalnız CSS transform (yr-dalga); dışta konum, içte animasyon. */
  function bayrak(tip, C, o) {
    var W = o.w || T.bayrakAlani.bayrakGenis, H = o.h || T.bayrakAlani.bayrakYuk, x = o.x, y = o.y, yuk = o.yuk, top = y - yuk;
    var s = gol(C, x + 4, y + 0.5, 6.5, 2.4, 0.2) +
      '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="4.4" ry="2" fill="' + C.tMetal.sag + '" stroke="' + C.tMetal.kenar + '" stroke-width="1"/>' +
      '<line x1="' + f(x) + '" y1="' + f(y) + '" x2="' + f(x) + '" y2="' + f(top) + '" stroke="' + C.tMetal.kenar + '" stroke-width="3" stroke-linecap="round"/>' +
      '<line x1="' + f(x - 0.4) + '" y1="' + f(y - 1) + '" x2="' + f(x - 0.4) + '" y2="' + f(top) + '" stroke="' + C.direk + '" stroke-width="1.7" stroke-linecap="round"/>' +
      '<circle cx="' + f(x) + '" cy="' + f(top - 1.8) + '" r="2.7" fill="' + C.altin + '" stroke="' + C.tAltin.kenar + '" stroke-width="1"/>';
    /* yarıya inen bayrak: bez direğin ortasına iner, daha sakin sallanır (yr-sakin) */
    var yari = !!o.yari, bezY = yari ? y - yuk * T.bayrakAlani.yariOran - H / 2 : top + 2;
    s += '<g transform="translate(' + f(x + 0.8) + ',' + f(bezY) + ')"><g class="' + (yari ? 'yr-sakin' : 'yr-dalga') + '" style="animation-duration:' + (yari ? T.zaman.dalgaSakin : (o.sure || T.zaman.dalga)) + 's;animation-delay:' + f(o.gec || 0) + 's">' +
      bez(C, tip, W, H) +
      '<rect width="' + W + '" height="' + H + '" fill="none" stroke="' + T.koyu(C.cit, 0.55) + '" stroke-opacity=".35" stroke-width=".7"/></g></g>';
    return s;
  }

  /* ---------- gökyüzü ---------- */
  function bulut(C, o) {
    var c = C.gok.bulut, op = C.gece ? 0.55 : 0.95;
    return '<g transform="translate(' + f(o.x) + ',' + f(o.y) + ')" fill="' + c + '" fill-opacity="' + op + '"><g class="yr-bulut" style="animation-duration:' + f(o.sure) + 's;animation-delay:' + f(o.gec) + 's;--bx:' + f(o.yol) + 'px">' +
      '<circle cx="0" cy="0" r="' + 16 * o.olcek + '"/><circle cx="' + 18 * o.olcek + '" cy="' + 4 * o.olcek + '" r="' + 12 * o.olcek + '"/><circle cx="' + -18 * o.olcek + '" cy="' + 5 * o.olcek + '" r="' + 11 * o.olcek + '"/>' +
      '<rect x="' + -28 * o.olcek + '" y="' + 3 * o.olcek + '" width="' + 58 * o.olcek + '" height="' + 13 * o.olcek + '" rx="' + 6.5 * o.olcek + '"/></g></g>';
  }
  function yildiz(C, o) {
    return '<g transform="translate(' + f(o.x) + ',' + f(o.y) + ')"><g class="yr-yildiz" style="animation-duration:' + f(o.sure) + 's;animation-delay:' + f(o.gec) + 's"><polygon points="0,-3.2 .9,-.9 3.2,0 .9,.9 0,3.2 -.9,.9 -3.2,0 -.9,-.9" fill="' + C.gok.yildiz + '"/></g></g>';
  }
  function gunesAy(C, o) {
    if (C.gece) return '<circle cx="' + f(o.x) + '" cy="' + f(o.y) + '" r="15" fill="' + C.gok.ay + '"/><circle cx="' + f(o.x + 6) + '" cy="' + f(o.y - 3) + '" r="12.5" fill="' + C.gok.alt + '"/>';
    return '<circle cx="' + f(o.x) + '" cy="' + f(o.y) + '" r="19" fill="' + C.gok.gunes + '" fill-opacity=".35"/><circle cx="' + f(o.x) + '" cy="' + f(o.y) + '" r="13" fill="' + C.gok.gunes + '"/>';
  }

  g.YerleskeParcalar = {
    X: X, Y: Y, pt: pt, pts: pts, poly: poly, kutu: kutu, golge: golge, esc: esc, f: f,
    ada: ada, yolFayans: yolFayans, bant: bant,
    fabrika: fabrika, hq: hq, kasa: kasa, santiye: santiye, matbaa: matbaa, studyo: studyo, kagit: kagit,
    baca: baca, duman: duman, isaret: isaret, isci: isci, kamyon: kamyon, tamirci: tamirci, kivilcim: kivilcim,
    konfeti: konfeti, bayrakCifti: bayrakCifti,
    agac: agac, golet: golet, lamba: lamba, cit: cit, sandik: sandik, varil: varil,
    plaza: plaza, bayrak: bayrak, bulut: bulut, yildiz: yildiz, gunesAy: gunesAy, plaket: plaket, catiYazi: catiYazi
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = g.YerleskeParcalar;
})(typeof window !== 'undefined' ? window : globalThis);
