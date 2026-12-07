/* =====================================================================
   Yerleşke — SAHNE MOTORU
   1) ESLE: veri → görsel eşleme (TEK yerde, tablo + fonksiyon)
   2) modeldenVeri: panelin modeli (M) → nötr "veri" nesnesi
   3) yerlestir / sahne: ızgara yerleşimi, derinlik sırası, SVG üretimi
   4) goster: DOM, animasyon duraklatma, dokunma, kaydırma/yakınlaştırma
   Renk/ölçü/süre sabiti yoktur → tema.js ; çizim parçaları → parcalar.js
   ===================================================================== */
(function (g) {
  'use strict';
  var T = g.YerleskeTema, P = g.YerleskeParcalar;

  /* ===================================================================
     1) VERİ → GÖRSEL EŞLEME
     "app" nötr nesnesi (modeldenVeri üretir):
       {id, ad, renk, kurulu, kurulum7, crash, anr, satis7, yeniSurumGun}
         kurulu       : güncel aktif cihaz kurulumu (sayı) | null = hiç veri yok
         kurulum7     : son 7 günlük günlük kurulum toplamı | null
         crash, anr   : kalite oranı (%) | null
         satis7       : son 7 günde satış var mı (bool)
         yeniSurumGun : en yeni sürümün ilk görüldüğü günden bu yana gün | null
     Her satır tek bir görsel özelliği belirler; ince ayar için burası.

     "site" nötr nesnesi (Zamanname → Matbaa; veri.site, yoksa Matbaa çizilmez):
       {var, tik7, tik28, tik1}
         var   : arama/AdSense verisinden en az biri var mı (false → inşaat panosu)
         tik28 : son 28 günlük Google tıklaması (seviye) | null
         tik7  : son 7 günlük tıklama (plaket + baca dumanı) | null
         tik1  : son veri gününün tıklaması (>0 ise baskı makinesi çalışır, kâğıtlar uçar)
       veri.site.adToplam / adPara: AdSense toplam kazancı (hazineye yalnız adPara==='TRY' ise eklenir)

     "yt" nötr nesnesi (YouTube kanalı → Stüdyo; veri.yt, yoksa/null ise Stüdyo çizilmez):
       {var, abone, izlenme7, yeniGun}
         var      : kanal verisi var mı (false → inşaat panosu)
         abone    : güncel abone sayısı (seviye: tema.studyo.esikler = 1 / 100 / 1000; <1 → inşaat panosu)
         izlenme7 : son 7 günün izlenmesi (ön plaket, kısa sayı) | null
         yeniGun  : en yeni videonun yayın gününden bu yana gün | null (≤ tema.studyo.canliGun → REC ışığı yanıp söner)
     =================================================================== */
  var ESLE = {
    /* 0 = inşaat alanı (veri yok), 1..4 = fabrika seviyesi (tema.seviye.esikler) */
    seviye: function (a) { return a.kurulu == null ? 0 : T.seviyeDe(a.kurulu); },

    /* baca dumanı: {n parçacık, sure sn} | null (kurulum yoksa duman yok) */
    duman: function (a) {
      var e = T.esle, s = a.kurulum7;
      if (!(s > 0)) return null;
      var n = 0, i;
      for (i = 0; i < e.dumanEsik.length; i++) if (s >= e.dumanEsik[i][0]) n = e.dumanEsik[i][1];
      n = Math.min(n, e.dumanEnFazla);
      var sure = Math.max(e.dumanSureHizli, Math.min(e.dumanSureYavas, e.dumanSureYavas - Math.log(1 + s) / Math.LN10 * e.dumanHizOlcek));
      return n ? { n: n, sure: sure } : null;
    },

    /* durum işareti: 'kirmizi' | 'sari' | 'yesil' | 'gri' */
    durum: function (a) {
      var e = T.esle, c = a.crash, r = a.anr;
      var cv = typeof c === 'number' && isFinite(c), rv = typeof r === 'number' && isFinite(r);
      if (!cv && !rv) return 'gri';
      if ((cv && c > e.crashSinir) || (rv && r > e.anrSinir)) return 'kirmizi';
      if ((cv && c >= e.uyariOran * e.crashSinir) || (rv && r >= e.uyariOran * e.anrSinir)) return 'sari';
      return 'yesil';
    },

    /* işçi sayısı = round(sqrt(aktif cihaz)/bol) en çok isciEnFazla */
    isci: function (a) {
      if (!(a.kurulu > 0)) return 0;
      return Math.min(T.esle.isciEnFazla, Math.round(Math.sqrt(a.kurulu) / T.esle.iscibol));
    },

    kamyon: function (a) { return !!a.satis7; },
    konfeti: function (a) { return typeof a.yeniSurumGun === 'number' && a.yeniSurumGun >= 0 && a.yeniSurumGun <= T.esle.konfetiGun; }
  };

  /* Matbaa (site): tema.matbaa eşikleri */
  ESLE.matbaa = {
    seviye: function (sv) { return !(sv && sv.var) ? 0 : Math.max(1, T.matbaaSeviye(typeof sv.tik28 === 'number' ? sv.tik28 : 0)); },
    duman: function (sv) {
      var s = sv && sv.tik7, l = T.matbaa.dumanEsik, n = 0, i;
      if (!(s > 0)) return null;
      for (i = 0; i < l.length; i++) if (s >= l[i][0]) n = l[i][1];
      var e = T.esle, sure = Math.max(e.dumanSureHizli, Math.min(e.dumanSureYavas, e.dumanSureYavas - Math.log(1 + s) / Math.LN10 * e.dumanHizOlcek));
      return n ? { n: Math.min(n, e.dumanEnFazla), sure: sure } : null;
    },
    kagit: function (sv) { return !!(sv && sv.tik1 > 0); }
  };
  function esleMatbaa(sv) {
    var sev = ESLE.matbaa.seviye(sv);
    return { insaat: sev === 0, seviye: sev === 0 ? 1 : sev, duman: sev === 0 ? null : ESLE.matbaa.duman(sv), durum: null,
      tamirci: false, isci: 0, kamyon: false, konfeti: false, ozel: 'matbaa', kagit: sev !== 0 && ESLE.matbaa.kagit(sv) };
  }

  /* Stüdyo (YouTube): tema.studyo eşikleri */
  ESLE.studyo = {
    seviye: function (yt) { return !(yt && yt.var) ? 0 : T.studyoSeviye(typeof yt.abone === 'number' ? yt.abone : 0); },
    canli: function (yt) { return !!yt && typeof yt.yeniGun === 'number' && yt.yeniGun >= -1 && yt.yeniGun <= T.studyo.canliGun; }
  };
  function esleStudyo(yt) {
    var sev = ESLE.studyo.seviye(yt);
    return { insaat: sev === 0, seviye: sev === 0 ? 1 : sev, canli: sev !== 0 && ESLE.studyo.canli(yt) };
  }

  function esle(a) {
    if (a && a.ozel === 'matbaa') return esleMatbaa(a.site);
    var sev = ESLE.seviye(a), d = ESLE.durum(a);
    return {
      insaat: sev === 0,
      seviye: sev === 0 ? 1 : sev,
      duman: sev === 0 ? null : ESLE.duman(a),
      durum: sev === 0 ? null : d,
      tamirci: sev !== 0 && d === 'kirmizi',
      isci: sev === 0 ? 0 : ESLE.isci(a),
      kamyon: sev !== 0 && ESLE.kamyon(a),
      konfeti: sev !== 0 && ESLE.konfeti(a)
    };
  }

  /* ===================================================================
     2) PANEL MODELİ → NÖTR VERİ
     h = {qual, short} (index.html'deki yardımcılar). M'nin iç yapısını
     bilen tek yer burası.
     =================================================================== */
  function modeldenVeri(M, h) {
    var todayN = Math.floor(Date.now() / 864e5), N = M.N, apps = [];
    var son7 = function (arr) { var t = 0, i; for (i = Math.max(0, N - 7); i < N; i++) { var v = arr[i]; if (v === v) t += v; } return t; };
    var gunFark = function (iso) {
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); if (!m) return null;
      return todayN - Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5);
    };
    M.apps.forEach(function (a) {
      var all = a.x.all, kurulu = null, k7 = null, q = { crash: null, anr: null }, i;
      if (all.has.act && N > 0) { var v = all.act[N - 1]; kurulu = (v === v && isFinite(v)) ? v : null; }
      if (all.has.inst) k7 = son7(all.inst);
      try { q = h.qual([a], 'all', 28) || q; } catch (e) { }
      var satis = false;
      (M.sales || []).forEach(function (r) { if (r.pk === a.pkg && r.n > 0 && r.i >= N - T.esle.satisGun && r.i < N) satis = true; });
      var yeni = null, best = null;
      (a.hist || []).forEach(function (r) {
        var c = +r.code; if (!isFinite(c)) c = -1;
        if (best === null || c > best.c || (c === best.c && String(r.first) > String(best.first))) best = { c: c, first: r.first };
      });
      if (best) yeni = gunFark(best.first);
      apps.push({ id: a.id, ad: h.short(a), renk: a.color, kurulu: kurulu, kurulum7: k7, crash: q.crash, anr: q.anr, satis7: satis, yeniSurumGun: yeni });
    });
    /* hazine: toplam net gelir (TRY) — aylık kesin kazanç; yoksa satış günlüğü */
    var tutar = null, any = false, t = 0;
    (M.aylik || []).forEach(function (r) { if (r.cur === 'TRY' && isFinite(r.net)) { t += r.net; any = true; } });
    if (!any) (M.sales || []).forEach(function (r) { if (r.cur === 'TRY') { t += r.gross + r.ref; any = true; } });
    if (any) tutar = t;
    /* Zamanname AdSense: yalnız para birimi TRY ise hazineye eklenir (farklı para birimleri asla toplanmaz) */
    var st = h.site || null;
    if (st && st.adPara === 'TRY' && typeof st.adToplam === 'number' && isFinite(st.adToplam)) tutar = (tutar || 0) + st.adToplam;
    return { apps: apps, hazine: { tutar: tutar, para: 'TRY' }, site: st, yt: h.yt || null };
  }

  /* ===================================================================
     3) YERLEŞİM
     Yuva (i,j) merkezi = (adim·i, adim·j); HQ (0,0). Yollar yuvaların
     arasındaki koridorlarda (x = adim·(a+.5) …). Konveyörler koridor
     ağında en kısa yoldan hazineye (HQ önündeki kasaya) akar.
     =================================================================== */
  var NF = null;
  function fN(v) { try { NF = NF || new Intl.NumberFormat('tr-TR'); return NF.format(Math.round(v)); } catch (e) { return String(Math.round(v)); } }
  function para(v) {
    if (typeof v !== 'number' || !isFinite(v)) return '—';
    try { return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(v); } catch (e) { return '₺' + fN(v); }
  }
  /* kısa sayı (plaket): 842 → "842", 2150 → "2,1B", 1.2 milyon → "1,2M" */
  function fKisa(v) {
    if (typeof v !== 'number' || !isFinite(v)) return '—';
    var a = Math.abs(v), r = function (x) { return String(Math.round(x * 10) / 10).replace('.', ','); };
    return a < 1000 ? String(Math.round(v)) : a < 1e6 ? r(v / 1e3) + 'B' : r(v / 1e6) + 'M';
  }
  function kisalt(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }

  function hash(a, b, c) {
    var h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  /* halka sırası: iç halka önce; halka içinde arkadan başlayıp saat yönünde */
  function yuvaSirasi(n) {
    var r = 1; while ((2 * r + 1) * (2 * r + 1) - 1 < n) r++;
    var out = [], k, i, j;
    for (k = 1; k <= r; k++) {
      var halka = [];
      for (i = -k; i <= k; i++) for (j = -k; j <= k; j++) if (Math.max(Math.abs(i), Math.abs(j)) === k) halka.push([i, j]);
      halka.sort(function (a, b) { return Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]); });
      /* arka köşeden (-k,-k) başlat */
      var st = 0; for (i = 0; i < halka.length; i++) if (halka[i][0] === -k && halka[i][1] === -k) st = i;
      out = out.concat(halka.slice(st).concat(halka.slice(0, st)));
    }
    return { r: r, slots: out };
  }

  /* koridor ağı + Dijkstra (kök = HQ önündeki kasa) */
  function agKur(r, A) {
    var nodes = {}, adj = {};
    function C(a, b) { return 'C' + a + ',' + b; }
    function V(a, j) { return 'V' + a + ',' + j; }
    function H(i, b) { return 'H' + i + ',' + b; }
    function add(id, x, y) { nodes[id] = [x, y]; adj[id] = adj[id] || []; }
    function link(p, q) { var d = Math.abs(nodes[p][0] - nodes[q][0]) + Math.abs(nodes[p][1] - nodes[q][1]); adj[p].push([q, d]); adj[q].push([p, d]); }
    var a, b;
    for (a = -r - 1; a <= r; a++) for (b = -r - 1; b <= r; b++) add(C(a, b), A * (a + 0.5), A * (b + 0.5));
    for (a = -r - 1; a <= r; a++) for (b = -r; b <= r; b++) { add(V(a, b), A * (a + 0.5), A * b); link(C(a, b - 1), V(a, b)); link(V(a, b), C(a, b)); }
    for (a = -r; a <= r; a++) for (b = -r - 1; b <= r; b++) { add(H(a, b), A * a, A * (b + 0.5)); link(C(a - 1, b), H(a, b)); link(H(a, b), C(a, b)); }
    var root = H(0, 0), dist = {}, par = {}, done = {}, ids = Object.keys(nodes);
    ids.forEach(function (k) { dist[k] = Infinity; });
    dist[root] = 0;
    for (;;) {
      var u = null, i;
      for (i = 0; i < ids.length; i++) if (!done[ids[i]] && (u === null || dist[ids[i]] < dist[u])) u = ids[i];
      if (u === null || dist[u] === Infinity) break;
      done[u] = 1;
      adj[u].forEach(function (e) { if (dist[u] + e[1] < dist[e[0]] - 1e-9) { dist[e[0]] = dist[u] + e[1]; par[e[0]] = u; } });
    }
    return { nodes: nodes, dist: dist, par: par, root: root, ids: { C: C, V: V, H: H } };
  }

  /* yuvalara dizilecekler: uygulamalar + (varsa) Zamanname matbaası (en sonda) */
  function girdiler(veri) {
    var apps = (veri.apps || []).slice();
    if (veri.site) apps.push({ ozel: 'matbaa', id: 'site', ad: T.matbaa.ad, renk: T.matbaa.renk, site: veri.site });
    return apps;
  }

  function yerlestir(veri) {
    var A = T.adim, apps = girdiler(veri), sira = yuvaSirasi(Math.max(1, apps.length)), r = sira.r;
    var ag = agKur(r, A), slots = [], k;
    for (k = 0; k < sira.slots.length; k++) {
      var s = sira.slots[k];
      slots.push({ n: k, i: s[0], j: s[1], gx: A * s[0], gy: A * s[1], app: apps[k] || null });
    }
    var yar = Math.ceil(A * (r + 0.5) + T.adaKenar);
    var ada = { u0: -yar, v0: -yar, u1: yar, v1: yar }, B = T.bayrakAlani, SA = T.studyo.alan;
    /* bayrak meydanı ve stüdyo köşeleri için ada o yöne doğru uzar (tam sayı fayans) */
    function uzat(kose, uz) {
      uz = Math.round(uz || 0);
      if (kose === 'sag') { ada.u1 += uz; ada.v0 -= uz; }
      else if (kose === 'sol') { ada.u0 -= uz; ada.v1 += uz; }
      else if (kose === 'arka') { ada.u0 -= uz; ada.v0 -= uz; }
      else { ada.u1 += uz; ada.v1 += uz; }
    }
    if (B && B.goster) uzat(B.kose, B.uzat);
    if (veri.yt && SA && SA.goster) uzat(SA.kose, SA.uzat);
    return { r: r, A: A, ag: ag, slots: slots, ada: ada };
  }

  /* ===================================================================
     SAHNE ÜRETİMİ (saf: veri → {svg, sinir, hitler, ozet})
     =================================================================== */
  var CSSID = 'yr-stil';

  /* Yarıya indirilen gün mü? (tarih verilmezse cihaz yerel tarihi; günler tema.yariya) */
  function yariDirekMi(tarih) {
    var d = tarih || new Date(), ay = d.getMonth() + 1, gun = d.getDate(), l = T.yariya || [], i;
    for (i = 0; i < l.length; i++) if (l[i].ay === ay && l[i].gun === gun) return true;
    return false;
  }

  function sahne(veri, secenek) {
    secenek = secenek || {};
    var yari = secenek.yariDirek == null ? yariDirekMi(secenek.tarih) : !!secenek.yariDirek;
    var gece = secenek.gece == null ? !T.gunduzMu(secenek.tarih) : !!secenek.gece;
    var C = T.palet(gece, secenek.sezon, secenek.tarih);
    var L = yerlestir(veri), A = L.A, ag = L.ag, X = P.X, Y = P.Y, pt = P.pt, f = P.f;
    var statik = [];            // {k: derinlik, s: svg}
    var ust = [];               // üst katman parçaları (işaret, konfeti, etiket)
    var late = [];              // geç katman: çatı adları + plaketler (önlerindeki baca/lamba/kule/ağaç kapatamaz)
    var hits = [];              // dokunma alanları
    var yollar = [], bantlar = [];
    var kutular = [];           // dolu alanlar [x0,y0,x1,y1] (grid) — çevre yerleşimi için
    var minY = Infinity, maxY = -Infinity, minX = Infinity, maxX = -Infinity;
    var ozet = { toplam: veri.apps.length, kirmizi: 0, sari: 0, yesil: 0 };
    function say(x, y) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    function put(k, s) { statik.push({ k: k, n: statik.length, s: s }); }
    function seg(a, b, w) {   // koridor şeridi (grid, eksen hizalı)
      var h = w / 2, x0 = Math.min(a[0], b[0]) - h, x1 = Math.max(a[0], b[0]) + h, y0 = Math.min(a[1], b[1]) - h, y1 = Math.max(a[1], b[1]) + h;
      yollar.push(P.poly([pt(x0, y0), pt(x1, y0), pt(x1, y1), pt(x0, y1)], C.yol, null));
    }
    function gp(id) { return ag.nodes[id]; }

    /* --- HQ, kasa ve plaza --- */
    var hqS = P.hq(C, { cx: 0, cy: 0 });
    put(0, hqS.svg);
    kutular.push([-1.3, -1.3, 1.3, 1.3]);
    var kasaP = { cx: 0, cy: A / 2 + 0.02 };
    var hazine = para(veri.hazine && veri.hazine.tutar);
    var ks = P.kasa(C, kasaP, hazine);
    put(kasaP.cx + kasaP.cy, ks.svg);
    if (ks.late) late.push({ k: kasaP.cx + kasaP.cy, s: ks.late });
    kutular.push([-0.55, A / 2 - 0.4, 0.55, A / 2 + 0.45]);

    /* --- fabrikalar / inşaat alanları --- */
    var zincir = {}, rotalar = [];
    L.slots.forEach(function (sl) {
      if (!sl.app) return;
      var e = esle(sl.app);
      sl.e = e;
      var ids = ag.ids, cand = [
        ['sag', ids.V(sl.i, sl.j), 1, 0], ['alt', ids.H(sl.i, sl.j), 0, 1],
        ['sol', ids.V(sl.i - 1, sl.j), -1, 0], ['ust', ids.H(sl.i, sl.j - 1), 0, -1]
      ], best = null;
      cand.forEach(function (c) { if (ag.dist[c[1]] != null && (best === null || ag.dist[c[1]] < ag.dist[best[1]] - 1e-9)) best = c; });
      sl.cikis = best;
    });

    /* --- yerleşim: yuva içi çizim --- */
    L.slots.forEach(function (sl) {
      if (!sl.app) return;
      var a = sl.app, e = sl.e, cx = sl.gx, cy = sl.gy, bina, w, d, key = cx + cy;
      if (e.insaat) {
        bina = P.santiye(C, { cx: cx, cy: cy, aksan: a.renk, ad: T.catiAdi(a.ad) });
        w = bina.olcu.w; d = bina.olcu.d;
      } else if (e.ozel === 'matbaa') {
        bina = P.matbaa(C, { cx: cx, cy: cy, seviye: e.seviye, ad: T.catiAdi(a.ad), kagit: e.kagit,
          sayi: typeof a.site.tik7 === 'number' && isFinite(a.site.tik7) ? fN(a.site.tik7) : '—' });
        w = bina.olcu.w; d = bina.olcu.d;
      } else {
        bina = P.fabrika(C, { cx: cx, cy: cy, seviye: e.seviye, aksan: a.renk, varyant: sl.n, ad: T.catiAdi(a.ad), sayi: fN(a.kurulu) });
        w = bina.olcu.w; d = bina.olcu.d;
      }
      sl.w = w; sl.d = d; sl.bina = bina;
      kutular.push([cx - w / 2 - 0.2, cy - d / 2 - 0.2, cx + w / 2 + 0.2, cy + d / 2 + 0.2]);
      var grp = bina.svg;
      /* matbaa: son veri gününde tıklama varsa pencereden kâğıtlar uçar */
      if (e.ozel && e.kagit && bina.kagitNokta) {
        grp += P.kagit(C, { x: bina.kagitNokta[0], y: bina.kagitNokta[1], n: T.matbaa.kagitSayi, sure: T.zaman.kagit });
        say(bina.kagitNokta[0] + 40, bina.kagitNokta[1] - 56);
      }

      /* duman (baca ağızları) */
      if (e.duman && bina.bacalar) {
        var per = Math.max(1, Math.round(e.duman.n / bina.bacalar.length)), pk = 0;
        bina.bacalar.forEach(function (b, bi) {
          var n = Math.min(per, e.duman.n - pk); if (bi === bina.bacalar.length - 1) n = Math.max(n, 1);
          pk += n; grp += P.duman(C, { x: b.x, y: b.y, n: n, sure: e.duman.sure * (1 + bi * 0.12) });
          say(b.x, b.y - 50);
        });
      }

      /* işçiler (ön şeritlerde gidip gelir) */
      var half = w / 2, aci = 0;
      for (aci = 0; aci < e.isci; aci++) {
        var lane = aci % 2, jj = Math.floor(aci / 2), dl = 0.85 + hash(sl.i, sl.j, aci) * 0.4;
        var sx, sy, dx, dy;
        if (lane === 0) { sx = cx + half + 0.42 + (jj % 2) * 0.22; sy = cy - half * 0.7 + jj * 0.55; var p0 = pt(sx, sy, 0); dx = -T.fayans.w / 2 * dl; dy = T.fayans.h / 2 * dl; sx = p0[0]; sy = p0[1]; }
        else { sx = cx - half * 0.7 + jj * 0.55; sy = cy + half + 0.42 + (jj % 2) * 0.22; var p1 = pt(sx, sy, 0); dx = T.fayans.w / 2 * dl; dy = T.fayans.h / 2 * dl; sx = p1[0]; sy = p1[1]; }
        var zr = T.zaman.isciYuru, sure = zr[0] + hash(sl.i + 3, sl.j, aci) * (zr[1] - zr[0]);
        grp += P.isci(C, { x: sx, y: sy, renk: C.isciRenkleri[(aci + sl.i + 2 * sl.j + 10) % C.isciRenkleri.length], tasi: aci % 2 === 0, zip: 0.5 + hash(aci, sl.j, 7) * 0.2, yuru: { dx: dx, dy: dy, sure: sure, gec: -hash(aci, sl.i, 9) * sure * 2 } });
      }
      put(key + 0.001, grp);
      if (bina.late) late.push({ k: key, s: bina.late });

      /* tamirci (kırmızı durum): ön duvara koşar, çekiçler, kıvılcım */
      if (e.tamirci) {
        var spot = pt(cx + half + 0.32, cy + half * 0.15, 0), far = pt(cx + half + 1.25, cy + half + 0.75, 0);
        var wall = pt(cx + half, cy + half * 0.15, 12);
        var tm = '<g transform="translate(' + f(spot[0]) + ',' + f(spot[1]) + ')"><g class="yr-tamir" style="--fx:' + f(far[0] - spot[0]) + 'px;--fy:' + f(far[1] - spot[1]) + 'px;animation-duration:' + T.zaman.tamirDongu + 's">' +
          '<g class="yr-tamirflip" style="animation-duration:' + T.zaman.tamirDongu + 's"><g transform="scale(' + T.sahne.isciOlcek + ')">' + P.tamirci(C) + '</g></g></g></g>';
        tm += '<g class="yr-tamirkv" style="animation-duration:' + T.zaman.tamirDongu + 's">' + P.kivilcim(C, { x: wall[0] + 3, y: wall[1] - 1 }) + '</g>';
        put(key + 0.002, tm);
      }

      /* spur + zincir: kapıdan koridora, oradan kasaya */
      var cik = sl.cikis;
      if (cik) {
        var mid = gp(cik[1]), wallP = [cx + cik[2] * (half + 0.08), cy + cik[3] * (half + 0.08)];
        var chain = [], n = cik[1];
        while (n && n !== ag.root) { chain.push(n); n = ag.par[n]; }
        chain.forEach(function (c) { zincir[c] = true; });
        if (cik[1] === ag.root) { /* doğrudan kasaya */ }
        seg(wallP, mid, 0.5);
        bantlar.push({ pts: [wallP, mid] });
        var rota = [wallP];
        n = cik[1];
        while (n) { rota.push(gp(n)); if (n === ag.root) break; n = ag.par[n]; }
        rotalar.push({ sl: sl, rota: rota });
      }

      /* üst katman: durum rozeti (çatı ucunda), konfeti, dokunma alanı */
      var ay = bina.ayak, topY = bina.ust[1] - 18;
      if (!e.insaat && !e.ozel) {
        if (e.durum === 'kirmizi') ozet.kirmizi++; else if (e.durum === 'sari') ozet.sari++; else if (e.durum === 'yesil') ozet.yesil++;
        var rz = bina.rozet;
        ust.push({ k: key + 0.5, s: P.isaret(C, { durum: e.durum, x: rz[0], y: rz[1], olcek: T.sahne.rozetOlcek, direk: 'sabit' }) });
        topY = Math.min(topY, rz[1] - 20 * T.sahne.rozetOlcek - 14);
      }
      if (e.konfeti) {
        var kb = pt(cx, cy, bina.olcu ? bina.olcu.h + bina.olcu.cati : 60);
        var q1 = pt(cx - half, cy + half, bina.olcu.h + 2), q2 = pt(cx + half, cy - half + 0.2, bina.olcu.h + 2);
        /* bayraklar + konfeti binanın üstünde ama geç katmanın (çatı adı) ALTINDA: yazıyı kapatmasın */
        put(key + 0.003, P.bayrakCifti(C, { x1: q1[0] + 6, y1: q1[1] - 4, x2: q2[0] - 2, y2: q2[1] - 4, renk: a.renk }) + P.konfeti(C, { x: kb[0], y: kb[1] - 30, n: 14 }));
        topY -= 14;
      }
      /* dokunma alanı: bina + rozet; en az HIT_MIN (≈44 px'e karşılık gelen sahne birimi) */
      var hcx = P.X(cx, cy), hw = Math.max((w + d) * 16 + 20, T.sahne.dokunMin / 2), yAlt = ay[1] + 6, yUst = topY;
      if (yAlt - yUst < T.sahne.dokunMin) { var mid = (yAlt + yUst) / 2; yUst = mid - T.sahne.dokunMin / 2; yAlt = mid + T.sahne.dokunMin / 2; }
      hits.push({ k: key, tip: e.ozel ? 'site' : 'app', id: a.id, ad: a.ad, x: hcx - hw, y: yUst, w: hw * 2, h: yAlt - yUst });
      say(hcx - hw, yUst); say(hcx + hw, yAlt);
    });

    /* --- konveyörler (ağaç kenarları, çocuk → ebeveyn = kasaya doğru) --- */
    Object.keys(zincir).forEach(function (n) {
      var p = ag.par[n]; if (!p) return;
      seg(gp(n), gp(p), 0.7);
      bantlar.push({ pts: [gp(n), gp(p)] });
    });
    var bantSvg = bantlar.map(function (b) { return P.bant(C, b.pts, T.zaman.bantAkis); }).join('');

    /* --- kamyonlar --- */
    var kamyonlar = [];
    rotalar.forEach(function (rt, idx) {
      if (!rt.sl.e.kamyon) return;
      var pts = rt.rota, scr = pts.map(function (q) { return pt(q[0], q[1], 0); }), cum = [0], i;
      for (i = 1; i < scr.length; i++) cum.push(cum[i - 1] + Math.hypot(scr[i][0] - scr[i - 1][0], scr[i][1] - scr[i - 1][1]));
      var tot = cum[cum.length - 1], drive = tot / T.zaman.kamyonHiz, bk = T.zaman.kamyonBekleme;
      var bek = bk[0] + hash(rt.sl.i, rt.sl.j, 21) * (bk[1] - bk[0]), cyc = drive + bek, off = -hash(rt.sl.j, rt.sl.i, 5) * cyc;
      for (i = 1; i < scr.length; i++) {
        var t0 = cum[i - 1] / T.zaman.kamyonHiz / cyc * 100, t1 = cum[i] / T.zaman.kamyonHiz / cyc * 100;
        var a0 = scr[i - 1], a1 = scr[i], yon = (a1[0] - a0[0]) >= 0 ? 1 : -1, nm = 'yr-k' + idx + '-' + i;
        var tr0 = 'transform:translate(' + f(a0[0]) + 'px,' + f(a0[1]) + 'px)', tr1 = 'transform:translate(' + f(a1[0]) + 'px,' + f(a1[1]) + 'px)';
        var kf = '@keyframes ' + nm + '{';
        if (t0 > 0.03) kf += '0%,' + f(t0 - 0.02) + '%{opacity:0;' + tr0 + '}';
        kf += f(t0) + '%{opacity:1;' + tr0 + '}' + f(t1) + '%{opacity:1;' + tr1 + '}' + f(t1 + 0.02) + '%,100%{opacity:0;' + tr1 + '}}';
        kamyonlar.push({ kf: kf });
        var mk = (rt.rota[i - 1][0] + rt.rota[i][0]) / 2 + (rt.rota[i - 1][1] + rt.rota[i][1]) / 2;
        put(mk + 0.6, '<g class="yr-kmy" style="animation-name:' + nm + ';animation-duration:' + f(cyc) + 's;animation-delay:' + f(off) + 's;opacity:0"><g transform="scale(' + (yon * T.sahne.kamyonOlcek) + ',' + T.sahne.kamyonOlcek + ')">' + P.kamyon(C, { yon: 1 }) + '</g></g>');
      }
    });

    /* --- çevre: boş yuvalar (park), ağaçlar, lambalar, çit --- */
    var ada = L.ada;
    function bos(x, y, m) {
      var i; for (i = 0; i < kutular.length; i++) { var k = kutular[i]; if (x > k[0] - m && x < k[2] + m && y > k[1] - m && y < k[3] + m) return false; }
      return true;
    }
    var props = [], pk;
    L.slots.forEach(function (sl) {
      var cx = sl.gx, cy = sl.gy, half = sl.app ? sl.w / 2 : 0;
      if (!sl.app) {
        /* park: göletçik + ağaç/çiçek */
        put(cx + cy - 0.3, P.golet(C, { gx: cx - 0.2, gy: cy - 0.4, w: 1.3, d: 0.9 }));
        kutular.push([cx - 0.35, cy - 0.55, cx + 1.25, cy + 0.65]);
        [[-1.0, -1.0, 0], [1.0, -1.05, 1], [-1.05, 0.5, 2], [0.2, 1.0, 3], [1.05, 0.7, 0], [-0.4, 1.05, 3], [0.9, -0.1, 2]].forEach(function (c, ii) {
          props.push({ gx: cx + c[0], gy: cy + c[1], tip: c[2], boy: 1 + hash(sl.i, sl.j, ii) * 0.2 });
        });
        return;
      }
      var cand = [[-1.1, -1.05], [-1.15, 0.0], [0.0, -1.15], [-1.1, 1.0], [1.0, -1.1], [-0.6, -1.2], [-1.2, -0.6], [-0.55, 1.2]];
      var start = Math.floor(hash(sl.i, sl.j, 31) * cand.length), used = 0, want = 2 + Math.floor(hash(sl.i, sl.j, 33) * 2);
      for (pk = 0; pk < cand.length && used < want; pk++) {
        var c = cand[(start + pk) % cand.length], dx = c[0], dy = c[1];
        if (Math.abs(dx) < half + 0.32 && Math.abs(dy) < half + 0.32) continue;
        if (dx > half - 0.15 || dy > half - 0.15) { if (!(dx < -half - 0.3 || dy < -half - 0.3)) continue; }
        var tp = Math.floor(hash(sl.i + 5, sl.j, pk) * 4);
        props.push({ gx: cx + dx, gy: cy + dy, tip: tp, boy: 0.9 + hash(pk, sl.j, sl.i) * 0.25 });
        used++;
      }
    });
    /* ada kenar kuşağı: ağaçlar */
    var u, v, lim = A * (L.r + 0.5) + 0.35;
    for (v = ada.v0 + 0.6; v < ada.v1 - 0.3; v += 0.95) for (u = ada.u0 + 0.6; u < ada.u1 - 0.3; u += 0.95) {
      if (Math.abs(u) < lim - 0.1 && Math.abs(v) < lim - 0.1) continue;
      var hv = hash(Math.round(u * 10), Math.round(v * 10), 77);
      if (hv > 0.62) continue;
      var ox = (hash(Math.round(u * 7), Math.round(v * 3), 5) - 0.5) * 0.4, oy = (hash(Math.round(u * 3), Math.round(v * 7), 6) - 0.5) * 0.4;
      props.push({ gx: u + ox, gy: v + oy, tip: Math.floor(hash(Math.round(u * 5), Math.round(v * 5), 9) * 4), boy: 1 + hash(Math.round(u), Math.round(v), 4) * 0.35 });
    }
    /* --- bayrak meydanı (köşe): kaldırım + 3 direk, derinliğe göre sıralı --- */
    var BA = T.bayrakAlani, plazaK = null, plazalar = [];
    if (BA && BA.goster) {
      var S = BA.boyut, pay = BA.pay, px0, py0;
      if (BA.kose === 'sag') { px0 = ada.u1 - pay - S; py0 = ada.v0 + pay; }
      else if (BA.kose === 'sol') { px0 = ada.u0 + pay; py0 = ada.v1 - pay - S; }
      else if (BA.kose === 'arka') { px0 = ada.u0 + pay; py0 = ada.v0 + pay; }
      else { px0 = ada.u1 - pay - S; py0 = ada.v1 - pay - S; }
      plazaK = [px0, py0, px0 + S, py0 + S];
      plazalar.push(plazaK);
      kutular.push([px0 - 0.2, py0 - 0.2, px0 + S + 0.2, py0 + S + 0.2]);
      put(px0 + py0 + 0.2, P.plaza(C, { gx: px0, gy: py0, w: S, d: S }));
      var nd = BA.direkler.length, mx = px0 + S / 2, my = py0 + S / 2;
      BA.direkler.forEach(function (dk, di) {
        /* direkler meydanın v ekseni boyunca dizilir; bez sağa doğru uçar */
        var gy2 = my + (di - (nd - 1) / 2) * BA.aralik, bp = pt(mx, gy2, 3);
        put(mx + gy2 + 0.3, P.bayrak(dk.tip, C, { x: bp[0], y: bp[1], yuk: dk.yuk, gec: -di * 0.7, yari: yari }));
        say(bp[0] - 6, bp[1] - dk.yuk - 8); say(bp[0] + BA.bayrakGenis + 8, bp[1] + 6);
      });
    }
    /* --- Stüdyo (YouTube kanalı "Fındık'ın Masal Ormanı"): ayrı köşede kaldırımlı alan + stüdyo / inşaat alanı --- */
    var SA = T.studyo.alan, studyoBina = null;
    if (veri.yt && SA && SA.goster) {
      var yt = veri.yt, ey = esleStudyo(yt), SS = SA.boyut, sp = SA.pay, sx0, sy0;
      if (SA.kose === 'sag') { sx0 = ada.u1 - sp - SS; sy0 = ada.v0 + sp; }
      else if (SA.kose === 'sol') { sx0 = ada.u0 + sp; sy0 = ada.v1 - sp - SS; }
      else if (SA.kose === 'arka') { sx0 = ada.u0 + sp; sy0 = ada.v0 + sp; }
      else { sx0 = ada.u1 - sp - SS; sy0 = ada.v1 - sp - SS; }
      var scx = sx0 + SS / 2, scy = sy0 + SS / 2, skey = scx + scy;
      plazalar.push([sx0, sy0, sx0 + SS, sy0 + SS]);
      kutular.push([sx0 - 0.2, sy0 - 0.2, sx0 + SS + 0.2, sy0 + SS + 0.2]);
      put(sx0 + sy0 + 0.2, P.plaza(C, { gx: sx0, gy: sy0, w: SS, d: SS }));
      if (ey.insaat) studyoBina = P.santiye(C, { cx: scx, cy: scy, aksan: T.studyo.renk, ad: T.studyo.ad });
      else studyoBina = P.studyo(C, { cx: scx, cy: scy, seviye: ey.seviye, ad: T.studyo.ad, canli: ey.canli, sayi: fKisa(yt.izlenme7) });
      var sg = studyoBina.svg;
      put(skey + 0.001, sg);
      if (studyoBina.late) late.push({ k: skey, s: studyoBina.late });
      var sw = studyoBina.olcu.w, sd = studyoBina.olcu.d, shcx = P.X(scx, scy), shw = Math.max((sw + sd) * 16 + 20, T.sahne.dokunMin / 2);
      var syAlt = studyoBina.ayak[1] + 6, syUst = studyoBina.ust[1] - 18;
      if (syAlt - syUst < T.sahne.dokunMin) { var smid = (syAlt + syUst) / 2; syUst = smid - T.sahne.dokunMin / 2; syAlt = smid + T.sahne.dokunMin / 2; }
      hits.push({ k: skey, tip: 'yt', id: 'yt', ad: "Fındık'ın Masal Ormanı", x: shcx - shw, y: syUst - (ey.canli ? 40 : 0), w: shw * 2, h: syAlt - syUst + (ey.canli ? 40 : 0) });
      say(shcx - shw, syUst - (ey.canli ? 56 : 0)); say(shcx + shw, syAlt);
      /* ışıldak kuleleri ve ışık demetleri yanlara taşabilir */
      say(shcx - shw - 14, syAlt); say(shcx + shw + 14, syAlt);
    }
    props.forEach(function (p) {
      if (!bos(p.gx, p.gy, 0.15)) return;
      if (p.gx > ada.u1 - 0.4 || p.gy > ada.v1 - 0.45) return;
      put(p.gx + p.gy, P.agac(C, p));
    });
    /* lambalar: kavşak köşeleri */
    var a2, b2;
    for (a2 = -L.r - 1; a2 <= L.r; a2++) for (b2 = -L.r - 1; b2 <= L.r; b2++) {
      var lx = A * (a2 + 0.5), ly = A * (b2 + 0.5), offs = [[0.5, 0.5], [-0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]], oi, tried = 0;
      for (oi = 0; oi < 4 && tried < 1; oi++) {
        var o2 = offs[(oi + Math.floor(hash(a2, b2, 3) * 4)) % 4];
        if (bos(lx + o2[0], ly + o2[1], 0.12)) { put(lx + o2[0] + ly + o2[1], P.lamba(C, { gx: lx + o2[0], gy: ly + o2[1] })); tried++; }
      }
    }
    /* çit: ada ön kenarları */
    var fz;
    for (fz = ada.u0 + 0.5; fz < ada.u1 - 1; fz += 2.4) {
      var e1 = Math.min(fz + 2.4, ada.u1 - 0.45);
      if (plazalar.some(function (pk) { return fz + 2.4 > pk[0] - 0.2 && fz < pk[2] + 0.2 && ada.v1 - 0.4 < pk[3] + 0.9 && ada.v1 - 0.4 > pk[1] - 0.9; })) continue;
      put(fz + 1.2 + ada.v1 - 0.4, P.cit(C, { gx0: fz, gy0: ada.v1 - 0.4, gx1: e1, gy1: ada.v1 - 0.4 }));
    }
    for (fz = ada.v0 + 0.5; fz < ada.v1 - 1; fz += 2.4) {
      var e2 = Math.min(fz + 2.4, ada.v1 - 0.45);
      if (plazalar.some(function (pk) { return fz + 2.4 > pk[1] - 0.2 && fz < pk[3] + 0.2 && ada.u1 - 0.4 < pk[2] + 0.9 && ada.u1 - 0.4 > pk[0] - 0.9; })) continue;
      put(fz + 1.2 + ada.u1 - 0.4, P.cit(C, { gx0: ada.u1 - 0.4, gy0: fz, gx1: ada.u1 - 0.4, gy1: e2 }));
    }

    /* --- HQ / kasa dokunma alanı --- */
    var hx = 130;
    hits.unshift({ k: -1, tip: 'hq', id: 'hq', ad: 'Demir Games Studio hazinesi', x: hqS.ust[0] - hx, y: hqS.ust[1] - 8, w: hx * 2, h: ks.ayak[1] + 14 - hqS.ust[1] + 8 });
    say(hqS.ust[0], hqS.ust[1] - 8);

    /* --- ada çizimi, sınırlar --- */
    var adaS = P.ada(C, { u0: ada.u0, v0: ada.v0, u1: ada.u1, v1: ada.v1, derinlik: T.adaDerinlik });
    say(X(ada.u0, ada.v1), Y(ada.u0, ada.v1)); say(X(ada.u1, ada.v0), Y(ada.u1, ada.v0));
    say(X(ada.u1, ada.v1), Y(ada.u1, ada.v1) + T.adaDerinlik); say(X(ada.u0, ada.v0), Y(ada.u0, ada.v0));
    var pay = T.sahne.sinirPay;
    var sinir = { x: minX - pay, y: minY - pay * 0.6, w: (maxX - minX) + pay * 2, h: (maxY - minY) + pay * 1.4 };

    /* --- gökyüzü --- */
    var sky = '<rect x="-6000" y="-6000" width="12000" height="12000" fill="' + C.gok.ust + '"/>';
    sky += P.gunesAy(C, { x: sinir.x + sinir.w - 80, y: sinir.y + 60 });
    var ci, cl = T.zaman.bulut;
    for (ci = 0; ci < 5; ci++) {
      var cxx = sinir.x + sinir.w * (0.05 + hash(ci, 2, 1) * 0.9), cyy = sinir.y + 26 + hash(ci, 3, 2) * sinir.h * 0.3;
      sky += P.bulut(C, { x: cxx, y: cyy, olcek: 1 + hash(ci, 4, 3) * 0.8, sure: cl[0] + hash(ci, 5, 4) * (cl[1] - cl[0]), gec: -hash(ci, 6, 5) * 60, yol: 140 });
    }
    if (gece) for (ci = 0; ci < 22; ci++) sky += P.yildiz(C, { x: sinir.x + hash(ci, 7, 1) * sinir.w, y: sinir.y + hash(ci, 8, 2) * sinir.h * 0.42, sure: T.zaman.yildiz * (0.7 + hash(ci, 9, 3)), gec: -hash(ci, 10, 4) * 4 });

    /* --- derinlik sırası --- */
    statik.sort(function (p, q) { return p.k - q.k || p.n - q.n; });
    ust.sort(function (p, q) { return p.k - q.k; });
    late.sort(function (p, q) { return p.k - q.k; });
    var body = sky + adaS + yollar.join('') + bantSvg +
      statik.map(function (x) { return x.s; }).join('') +
      late.map(function (x) { return x.s; }).join('') +
      ust.map(function (x) { return x.s; }).join('') +
      hits.map(function (h) {
        return '<rect data-yr="' + h.tip + '" data-id="' + P.esc(h.id) + '" role="button" tabindex="0" aria-label="' + P.esc(h.tip === 'hq' ? 'Gelir ekranını aç' : h.tip === 'site' ? 'Zamanname sitesi ayrıntısını aç' : h.tip === 'yt' ? 'YouTube kanalı ayrıntısını aç' : h.ad + ' uygulama ayrıntısını aç') + '" x="' + f(h.x) + '" y="' + f(h.y) + '" width="' + f(h.w) + '" height="' + f(h.h) + '" rx="10" fill="transparent" pointer-events="all"/>';
      }).join('');
    return { svg: body, sinir: sinir, studyo: studyoBina ? { x: P.X(scx, scy), y: studyoBina.ayak[1] } : null, keyframes: kamyonlar.map(function (k) { return k.kf; }).join('\n'), ozet: ozet, gece: gece, gokAlt: C.gok.alt, gokUst: C.gok.ust, slots: L.slots, esleme: L.slots.map(function (s) { return s.app ? { id: s.app.id, e: s.e } : null; }) };
  }

  /* ===================================================================
     CSS (zamanlamalar tema.js'ten)
     =================================================================== */
  function stil() {
    var z = T.zaman;
    return [
      '.yr{position:relative;border-radius:14px;overflow:hidden;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;contain:layout paint}',
      '.yr.yr-zoom{touch-action:none}',
      '.yr svg{display:block;width:100%;height:100%}',
      '.yr [data-yr]{cursor:pointer;outline:none}',
      '.yr [data-yr]:focus-visible{stroke:#fff;stroke-width:3;stroke-dasharray:8 6}',
      '.yr-kontrol{position:absolute;right:8px;bottom:8px;display:flex;flex-direction:row;gap:6px;z-index:2}',
      '.yr-kontrol button{width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.35);background:rgba(14,19,32,.72);color:#fff;font:700 22px/1 ' + T.yazi.ui + ';cursor:pointer;display:grid;place-items:center;padding:0}',
      '.yr-kontrol button:active{background:rgba(14,19,32,.92)}',
      '.yr-rozet{position:absolute;left:8px;top:8px;z-index:2;background:rgba(14,19,32,.72);color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:5px 11px;font:700 11px/1 ' + T.yazi.ui + ';pointer-events:none}',
      '.yr-bant{animation:yr-akis ' + z.bantAkis + 's linear infinite}',
      '@keyframes yr-akis{to{stroke-dashoffset:-12}}',
      '.yr-puf{animation:yr-duman 4s linear infinite;opacity:0}',
      '@keyframes yr-duman{0%{transform:translate(0,0) scale(.45);opacity:0}14%{opacity:.92}100%{transform:translate(var(--sx,6px),-46px) scale(1.7);opacity:0}}',
      '.yr-yuru{animation:yr-yuru 10s ease-in-out infinite}',
      '@keyframes yr-yuru{0%{transform:translate(0,0)}50%{transform:translate(var(--dx),var(--dy))}100%{transform:translate(0,0)}}',
      '.yr-cevir{animation:yr-cevir 10s steps(1,end) infinite}',
      '@keyframes yr-cevir{0%{transform:scaleX(1)}50%{transform:scaleX(-1)}100%{transform:scaleX(1)}}',
      '.yr-zipla{animation:yr-zipla .5s ease-in-out infinite alternate}',
      '@keyframes yr-zipla{from{transform:translateY(0)}to{transform:translateY(-1.8px)}}',
      '.yr-nabiz{animation:yr-nabiz 1.3s ease-out infinite}',
      '@keyframes yr-nabiz{0%{transform:scale(1);opacity:.75}100%{transform:scale(2);opacity:0}}',
      '.yr-salin{animation:yr-salin 2.8s ease-in-out infinite}',
      '@keyframes yr-salin{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}',
      '.yr-bayrak{animation:yr-bayrak ' + z.bayrak + 's ease-in-out infinite}',
      '@keyframes yr-bayrak{0%,100%{transform:scaleX(1) skewY(0)}50%{transform:scaleX(.78) skewY(7deg)}}',
      '.yr-dalga{animation:yr-dalga ' + z.dalga + 's ease-in-out infinite}',
      '@keyframes yr-dalga{0%,100%{transform:scaleX(1) skewY(0)}30%{transform:scaleX(.88) skewY(-3.5deg)}65%{transform:scaleX(.95) skewY(4.5deg)}}',
      '.yr-sakin{animation:yr-sakin ' + z.dalgaSakin + 's ease-in-out infinite;transform:scaleX(.94) skewY(2deg)}',
      '@keyframes yr-sakin{0%,100%{transform:scaleX(.94) skewY(2deg)}50%{transform:scaleX(.92) skewY(2.8deg)}}',
      '.yr-konfeti{animation:yr-konfeti 3s linear infinite}',
      '@keyframes yr-konfeti{0%{transform:translate(0,-6px) rotate(0);opacity:0}10%{opacity:1}100%{transform:translate(var(--kx),44px) rotate(var(--kr));opacity:0}}',
      '.yr-kv{animation:yr-kv .55s ease-out infinite;opacity:0}',
      '@keyframes yr-kv{0%{transform:scale(0);opacity:0}30%{transform:scale(1.2);opacity:1}100%{transform:scale(.2);opacity:0}}',
      '.yr-cekic{animation:yr-cekic .45s ease-in-out infinite alternate}',
      '@keyframes yr-cekic{from{transform:rotate(-34deg)}to{transform:rotate(26deg)}}',
      '.yr-tamir{animation:yr-tamir 6.5s ease-in-out infinite}',
      '@keyframes yr-tamir{0%{transform:translate(var(--fx),var(--fy))}28%{transform:translate(0,0)}78%{transform:translate(0,0)}100%{transform:translate(var(--fx),var(--fy))}}',
      '.yr-tamirflip{animation:yr-tamirflip 6.5s steps(1,end) infinite}',
      '@keyframes yr-tamirflip{0%{transform:scaleX(-1)}78%{transform:scaleX(1)}100%{transform:scaleX(-1)}}',
      '.yr-tamirkv{animation:yr-tamirkv 6.5s steps(1,end) infinite;opacity:0}',
      '@keyframes yr-tamirkv{0%{opacity:0}30%{opacity:1}76%{opacity:0}100%{opacity:0}}',
      '.yr-kmy{animation-timing-function:linear;animation-iteration-count:infinite}',
      '.yr-vinc{animation:yr-vinc ' + z.vinc + 's ease-in-out infinite}',
      '@keyframes yr-vinc{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}}',
      '.yr-parilti{animation:yr-parilti 2.4s ease-in-out infinite}',
      '@keyframes yr-parilti{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.6px)}}',
      '.yr-bulut{animation:yr-bulut 80s linear infinite}',
      '@keyframes yr-bulut{0%{transform:translateX(0);opacity:0}10%,90%{opacity:1}100%{transform:translateX(var(--bx));opacity:0}}',
      '.yr-yildiz{animation:yr-yildiz 3.5s ease-in-out infinite}',
      '@keyframes yr-yildiz{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:1;transform:scale(1)}}',
      '.yr-pres{animation:yr-pres ' + z.pres + 's ease-in-out infinite alternate}',
      '@keyframes yr-pres{from{transform:translateY(0)}to{transform:translateY(-9px)}}',
      '.yr-kagit{animation:yr-kagit 3.4s ease-out infinite;opacity:0}',
      '@keyframes yr-kagit{0%{transform:translate(0,0) rotate(0) scale(.5);opacity:0}12%{opacity:1}55%{transform:translate(calc(var(--kx)*.55),calc(var(--ky)*.95)) rotate(calc(var(--kr)*.5)) scale(1)}100%{transform:translate(var(--kx),var(--ky)) rotate(var(--kr)) scale(.9);opacity:0}}',
      '.yr-rec{animation:yr-rec ' + z.rec + 's ease-in-out infinite alternate}',
      '@keyframes yr-rec{from{opacity:.12}to{opacity:1}}',
      '.yr-savur{animation:yr-savur ' + z.isikSavur + 's ease-in-out infinite alternate}',
      '@keyframes yr-savur{from{transform:rotate(-20deg)}to{transform:rotate(20deg)}}',
      '.yr-dur *{animation-play-state:paused!important}',
      '.yr-sabit *{animation:none!important}',
      '.yr-sabit .yr-puf,.yr-sabit .yr-kmy,.yr-sabit .yr-konfeti{opacity:.85!important}',
      '.yr-sabit .yr-kmy,.yr-sabit .yr-tamirkv,.yr-sabit .yr-kagit{opacity:0!important}',
      '@media (prefers-reduced-motion:reduce){.yr *{animation:none!important}.yr .yr-kmy,.yr .yr-tamirkv,.yr .yr-kagit{opacity:0!important}}'
    ].join('\n');
  }
  function stilEkle(doc) {
    if (!doc || doc.getElementById(CSSID)) return;
    var s = doc.createElement('style'); s.id = CSSID; s.textContent = stil();
    (doc.head || doc.documentElement).appendChild(s);
  }

  /* ===================================================================
     4) DOM: goster(kap, veri, ayar)
     ayar: {uygulamayaGit(id), gelireGit(), siteyeGit() (Matbaa/Zamanname dokunusu), kanalaGit() (Stüdyo/YouTube dokunusu), bas (başlık düğmesi), ozet (özet metin öğesi),
            gece (null|true|false), rozet (metin), acik (varsayılan açık mı)}
     =================================================================== */
  function depoOku(def) { try { var v = localStorage.getItem(T.depolamaAnahtari); if (v === '1') return true; if (v === '0') return false; } catch (e) { } return def; }
  function depoYaz(v) { try { localStorage.setItem(T.depolamaAnahtari, v ? '1' : '0'); } catch (e) { } }
  function imza(veri) { try { return JSON.stringify(veri); } catch (e) { return String(Math.random()); } }
  function ozetMetni(oz) {
    if (!oz.toplam) return 'henüz uygulama yok';
    var s = oz.toplam + ' uygulama';
    if (oz.kirmizi) s += ' · ' + oz.kirmizi + ' sorun';
    if (oz.sari) s += ' · ' + oz.sari + ' uyarı';
    if (!oz.kirmizi && !oz.sari) s += oz.yesil ? ' · durum iyi' : ' · kalite verisi bekleniyor';
    return s;
  }

  function goster(kap, veri, ayar) {
    ayar = ayar || {};
    if (!kap) return null;
    var inst = kap.__yr;
    if (!inst) inst = kap.__yr = kur(kap, ayar);
    inst.ayar = ayar;
    return inst.guncelle(veri);
  }

  function kur(kap, ayar0) {
    var doc = kap.ownerDocument || (typeof document !== 'undefined' ? document : null);
    var S = { ayar: ayar0, veri: null, imza: '', gece: null, acik: true, sah: null, view: null, fit: null, dom: false, svg: null, kok: null, st: null, zaman: null, sonGecePlan: null, gorunur: true, sekme: true };
    S.acik = ayar0.bas ? depoOku(ayar0.acik !== false) : ayar0.acik !== false;

    var inst = { ayar: ayar0 };

    function cizilebilir() { return !!(kap.querySelector && doc && doc.createElement); }

    function baslikBagla() {
      var b = S.ayar.bas; if (!b || b.__yrBagli || !b.addEventListener) return;
      b.__yrBagli = true;
      if (b.setAttribute) b.setAttribute('aria-expanded', String(S.acik));
      b.addEventListener('click', function () { ac(!S.acik, true); });
    }
    function ac(v, yaz) {
      S.acik = !!v;
      if (kap.hidden !== undefined) kap.hidden = !S.acik;
      var b = S.ayar.bas; if (b && b.setAttribute) b.setAttribute('aria-expanded', String(S.acik));
      if (yaz) depoYaz(S.acik);
      if (S.acik) { cizSahne(true); }
      duraklat();
    }
    inst.ac = ac;

    function duraklat() {
      if (!S.kok || !S.kok.classList) return;
      var dur = !S.acik || !S.gorunur || !S.sekme;
      S.kok.classList.toggle('yr-dur', dur);
    }

    function kurDom() {
      if (S.dom) return true;
      if (!cizilebilir()) return false;
      stilEkle(doc);
      kap.innerHTML = '<div class="yr" role="group" aria-label="Yerleşke: uygulamaların şirket kampüsü"><svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Yerleşke sahnesi"></svg>' +
        '<div class="yr-kontrol"><button type="button" data-zoom="+" aria-label="Yakınlaştır">+</button><button type="button" data-zoom="-" aria-label="Uzaklaştır">−</button><button type="button" data-zoom="0" aria-label="Sığdır" style="font-size:18px">⌖</button></div>' +
        (S.ayar.rozet ? '<div class="yr-rozet">' + P.esc(S.ayar.rozet) + '</div>' : '') + '</div>';
      S.kok = kap.querySelector('.yr'); S.svg = kap.querySelector('svg');
      S.st = doc.createElement('style'); S.st.id = 'yr-kf'; S.kok.appendChild(S.st);
      S.dom = true;
      etkilesim();
      return true;
    }

    function olc() { var r = S.kok.getBoundingClientRect(); return { w: r.width || 1, h: r.height || 1, l: r.left, t: r.top }; }

    function sigdir(reset) {
      var b = S.sah.sinir, o = olc();
      if (o.w < 8 || o.h < 8) return;
      var ar = o.h / o.w, w = b.w, h = w * ar;
      if (h < b.h) { h = b.h; w = h / ar; }
      var fit = { x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - h / 2, w: w, h: h };
      S.fit = fit;
      if (reset || !S.view) {
        var z0 = o.w < T.sahne.darGenislik ? T.sahne.darZoom : T.sahne.genisZoom;
        S.view = { x: fit.x + fit.w / 2 - fit.w / z0 / 2, y: fit.y + fit.h / 2 - fit.h / z0 / 2, w: fit.w / z0, h: fit.h / z0 };
      }
      else { var z = fit.w / S.view.w; void z; S.view.h = S.view.w * ar; }
      uygula();
    }
    function uygula() {
      var v = S.view, F = S.fit, Z = T.sahne;
      v.w = Math.max(F.w / Z.zoomMax, Math.min(F.w / Z.zoomMin, v.w));
      v.h = v.w * F.h / F.w;
      var b = S.sah.sinir, cx = v.x + v.w / 2, cy = v.y + v.h / 2;
      cx = Math.max(b.x, Math.min(b.x + b.w, cx)); cy = Math.max(b.y, Math.min(b.y + b.h, cy));
      v.x = cx - v.w / 2; v.y = cy - v.h / 2;
      S.svg.setAttribute('viewBox', P.f(v.x) + ' ' + P.f(v.y) + ' ' + P.f(v.w) + ' ' + P.f(v.h));
      if (S.kok.classList) S.kok.classList.toggle('yr-zoom', v.w < F.w * 0.97);
    }
    function yakin(carpan, ax, ay) {   // ax,ay: svg koordinatı (sabit kalan nokta)
      var v = S.view, nw = v.w / carpan; if (ax == null) { ax = v.x + v.w / 2; ay = v.y + v.h / 2; }
      var k = nw / v.w; v.x = ax - (ax - v.x) * k; v.y = ay - (ay - v.y) * k; v.w = nw; uygula();
    }
    function istemciSvg(cx, cy) { var o = olc(), v = S.view; return [v.x + (cx - o.l) / o.w * v.w, v.y + (cy - o.t) / o.h * v.h]; }

    function cizSahne(zorla) {
      if (!S.veri || !S.acik) { return; }
      if (!kurDom()) {
        /* DOM yoksa (test ortamı) yalnızca saf üretimi dene */
        try { S.sah = sahne(S.veri, { gece: S.gece, yariDirek: S.ayar.yariDirek }); } catch (e) { throw e; }
        return;
      }
      var gece = S.gece == null ? !T.gunduzMu() : S.gece, ims = S.imza + '|' + (gece ? 'g' : 'd') + (S.yari == null ? '' : S.yari ? 'y' : 'n');
      if (!zorla && S.cizim === ims) return;
      S.cizim = ims;
      S.sah = sahne(S.veri, { gece: gece, yariDirek: S.yari });
      var ilk = !S.view;
      S.svg.innerHTML = S.sah.svg;
      S.st.textContent = S.sah.keyframes;
      var b = S.sah.sinir, ar = Math.max(T.sahne.enBoyMin, Math.min(T.sahne.enBoyMax, b.h / b.w));
      var kw = S.kok.getBoundingClientRect().width || kap.clientWidth || 600;
      if (kw < T.sahne.darGenislik) ar = T.sahne.darOran;
      S.kok.style.aspectRatio = '1 / ' + ar.toFixed(3);
      S.kok.style.background = S.sah.gokAlt;
      sigdir(ilk);
      if (S.ayar.ozet) S.ayar.ozet.textContent = ozetMetni(S.sah.ozet);
      /* hatırlatıcı gece/gündüz denetimi */
      if (!S.zaman && typeof setInterval === 'function' && S.ayar.gece == null) S.zaman = setInterval(function () { if (S.acik && S.gece == null) cizSahne(false); }, 60000);
      duraklat();
    }

    function etkilesim() {
      var kok = S.kok, svg = S.svg;
      var downX = 0, downY = 0, downT = 0, sur = false, ptr = null, hareket = false, pin = null;
      function etkinlestir(el) {
        if (!el || !el.getAttribute) return;
        var t = el.getAttribute('data-yr'), id = el.getAttribute('data-id');
        try { if (t === 'hq') { if (S.ayar.gelireGit) S.ayar.gelireGit(); } else if (t === 'app') { if (S.ayar.uygulamayaGit) S.ayar.uygulamayaGit(id); } else if (t === 'site') { if (S.ayar.siteyeGit) S.ayar.siteyeGit(); } else if (t === 'yt') { if (S.ayar.kanalaGit) S.ayar.kanalaGit(); } } catch (e) { }
      }
      svg.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'touch' && !kok.classList.contains('yr-zoom')) { ptr = { x: e.clientX, y: e.clientY }; downX = e.clientX; downY = e.clientY; downT = Date.now(); hareket = false; sur = false; return; }
        if (e.button != null && e.button > 0) return;
        sur = true; hareket = false; downX = e.clientX; downY = e.clientY; downT = Date.now(); ptr = { x: e.clientX, y: e.clientY };
        try { svg.setPointerCapture(e.pointerId); } catch (x) { }
      });
      svg.addEventListener('pointermove', function (e) {
        if (!sur || !ptr || pin) return;
        var dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
        if (Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 7) hareket = true;
        if (!hareket) return;
        var o = olc(), v = S.view; v.x -= dx / o.w * v.w; v.y -= dy / o.h * v.h; ptr = { x: e.clientX, y: e.clientY }; uygula();
      });
      function bit(e) {
        var tap = !hareket && Date.now() - downT < 700 && ptr;
        sur = false; ptr = null;
        if (e.type === 'pointerup' && tap) {
          var el = e.target && e.target.closest ? e.target.closest('[data-yr]') : null;
          if (!el && doc.elementFromPoint) { var q = doc.elementFromPoint(e.clientX, e.clientY); el = q && q.closest ? q.closest('[data-yr]') : null; }
          etkinlestir(el);
        }
      }
      svg.addEventListener('pointerup', bit); svg.addEventListener('pointercancel', bit);
      svg.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && e.target.getAttribute('data-yr')) { e.preventDefault(); etkinlestir(e.target); } });
      /* iki parmakla büyütme: dokunma olayları (sayfa kaydırmasını ezmek için pasif değil) */
      function mesafe(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
      svg.addEventListener('touchstart', function (e) {
        if (e.touches.length === 2) { pin = { d: mesafe(e.touches), w: S.view.w, mx: (e.touches[0].clientX + e.touches[1].clientX) / 2, my: (e.touches[0].clientY + e.touches[1].clientY) / 2 }; hareket = true; sur = false; }
      }, { passive: true });
      svg.addEventListener('touchmove', function (e) {
        if (!pin || e.touches.length !== 2) return;
        if (e.cancelable) e.preventDefault();
        var d = mesafe(e.touches), a = istemciSvg(pin.mx, pin.my), carpan = (d / pin.d) * (pin.w / S.view.w);
        yakin(carpan, a[0], a[1]);
      }, { passive: false });
      svg.addEventListener('touchend', function (e) { if (e.touches.length < 2) pin = null; }, { passive: true });
      svg.addEventListener('wheel', function (e) {
        if (!(e.ctrlKey || e.metaKey)) return;
        e.preventDefault(); var a = istemciSvg(e.clientX, e.clientY); yakin(e.deltaY < 0 ? 1.15 : 1 / 1.15, a[0], a[1]);
      }, { passive: false });
      kok.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-zoom]') : null; if (!b) return;
        var z = b.getAttribute('data-zoom');
        if (z === '0') { sigdir(true); }
        else yakin(z === '+' ? T.sahne.zoomAdim : 1 / T.sahne.zoomAdim);
      });
      /* sekme gizlenince / ekran dışında duraklat */
      if (doc.addEventListener) doc.addEventListener('visibilitychange', function () { S.sekme = !doc.hidden; duraklat(); });
      if (typeof IntersectionObserver === 'function') { try { new IntersectionObserver(function (en) { S.gorunur = en[en.length - 1].isIntersecting; duraklat(); }).observe(kok); } catch (e) { } }
      if (typeof ResizeObserver === 'function') { try { new ResizeObserver(function () { if (S.sah) sigdir(!S.view); }).observe(kok); } catch (e) { } }
      try { if (g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches) kok.classList.add('yr-sabit'); } catch (e) { }
    }

    inst.guncelle = function (veri) {
      baslikBagla();
      var ims = imza(veri);
      var degisti = ims !== S.imza;
      S.veri = veri; S.imza = ims;
      if (S.ayar.gece !== undefined && S.ayar.gece !== null) S.gece = S.ayar.gece;
      if (kap.hidden !== undefined) kap.hidden = !S.acik;
      if (S.acik) cizSahne(degisti);
      else if (S.ayar.ozet) { /* kapalıyken de özet metni güncel kalsın */
        try { var oz = sahne(veri, { gece: false }).ozet; S.ayar.ozet.textContent = ozetMetni(oz); } catch (e) { }
      }
      return inst;
    };
    S.yari = ayar0.yariDirek == null ? null : !!ayar0.yariDirek;
    inst.gece = function (v) { S.gece = v; cizSahne(true); };
    inst.yariDirek = function (v) { S.yari = v == null ? null : !!v; cizSahne(true); };
    inst.sahne = function () { return S.sah; };
    inst.yokEt = function () { if (S.zaman) clearInterval(S.zaman); };
    return inst;
  }

  g.Yerleske = {
    esle: esle, ESLE: ESLE, modeldenVeri: modeldenVeri, yerlestir: yerlestir, sahne: sahne,
    girdiler: girdiler, goster: goster, yariDirekMi: yariDirekMi, stil: stil, para: para, ozetMetni: ozetMetni
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = g.Yerleske;
})(typeof window !== 'undefined' ? window : globalThis);
