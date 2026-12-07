/* Demir Games Studio Ofisi — Genel ekranın ana sahnesi (Yerleşke kampüsünün yerine).
   API Yerleşke ile aynı biçimde: goster(kap, veri, ayar) → örnek; modeldenVeri(M, h) → nötr veri.
   Sahne çizimi sahne.js, yürüyen insanlar hareket.js; burası veri eşleme, vakit (gündüz/akşam/gece, İstanbul saati),
   kaydırma/yakınlaştırma, dokunma ve hareket döngüsü (requestAnimationFrame).
   Hareket: sekme gizliyse, kart kapalıysa ya da sahne ekran dışındaysa durur; "hareketi azalt" ayarında durağandır. */
(function (g) {
  'use strict';
  var T = g.OfisTema, SA = g.OfisSahne, HR = g.OfisHareket, CSSID = 'of-stil';
  var OFIS_DILIM = 8;

  /* ---------- veri (Yerleşke'nin nötr veri üreticisi varsa o; aynı eşik/kurallar) ---------- */
  function modeldenVeri(M, h) {
    var Y = g.Yerleske;
    if (Y && Y.modeldenVeri) return Y.modeldenVeri(M, h);
    return {
      apps: (M && M.apps || []).map(function (a) { return { id: a.id || a.pkg, ad: h && h.short ? h.short(a) : String(a.name || a.pkg), kurulu: null, crash: null, anr: null, yeniSurumGun: null }; }),
      hazine: { tutar: null, para: 'TRY' }, site: h && h.site || null, yt: h && h.yt || null
    };
  }

  /* ---------- vakit ---------- */
  function urlAyar() {
    var o = {};
    try { var q = String(g.location && g.location.search || '').replace(/^\?/, '').split('&'); q.forEach(function (p) { var k = p.split('='); if (k[0] === 'vakit' || k[0] === 'yari') o[k[0]] = decodeURIComponent(k[1] || ''); }); } catch (e) { }
    return o;
  }
  function simdi(ayar) {
    var ist = T.istanbul(), u = urlAyar();
    var vakit = (ayar && ayar.vakit) || u.vakit || T.vakitDe(ist);
    if (vakit !== 'gunduz' && vakit !== 'aksam' && vakit !== 'gece') vakit = T.vakitDe(ist);
    var yari;
    if (ayar && ayar.yariDirek != null) yari = !!ayar.yariDirek; else if (u.yari === '1') yari = true; else {
      var Y = g.Yerleske; /* yerleşkedeki 10 Kasım yardımcısı (günler tema.yariya); İstanbul duvar tarihiyle */
      yari = Y && Y.yariDirekMi ? Y.yariDirekMi(ist.tarih) : T.yariya.some(function (d) { return d.ay === ist.ay && d.gun === ist.gun; });
    }
    return { vakit: vakit, yari: yari };
  }

  /* ---------- CSS ---------- */
  function stil() {
    var Y = T.yazi;
    return [
      '.of{position:relative;margin:0 auto;border-radius:14px;overflow:hidden;contain:layout paint;-webkit-tap-highlight-color:transparent}',
      '.of-kay{height:min(74vh,880px);min-height:420px;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;scrollbar-width:none;overscroll-behavior:contain}',
      '.of-kay::-webkit-scrollbar{display:none}',
      '.of-ic{position:relative;display:block}',
      '.of-ic svg.of-px{pointer-events:none}',
      '.of-ic svg{position:absolute;left:0;top:0;width:100%;height:100%;display:block;-webkit-user-select:none;user-select:none}',
      '.of-ort{position:absolute;inset:0;pointer-events:none}',
      '.of text{font-family:' + Y.ui + ';font-weight:700}',
      '.of .an{font-family:' + Y.baslik + ';font-weight:400}',
      '.of .fr{font-family:' + Y.ui + ';font-weight:600}',
      '.of .el{font-family:' + Y.el + ';font-weight:700}',
      '.of .sf{font-family:' + Y.seri + ';font-weight:700}',
      '.of [data-yr]{cursor:pointer;outline:none}',
      '.of [data-yr]:active{fill:rgba(255,246,230,.2)}',
      '.of [data-yr]:focus-visible{stroke:#FFF6E6;stroke-width:4;stroke-dasharray:10 7}',
      /* ortam hareketleri: yalnız opaklık/dönüşüm, adımlı (az yeniden boyama) */
      '.of .ekr{animation:of-ekr 3.6s steps(1) infinite}.of .e1{animation-delay:-.9s}.of .e2{animation-delay:-1.8s}.of .e3{animation-delay:-2.7s}',
      '@keyframes of-ekr{0%{opacity:1}30%{opacity:.78}52%{opacity:.95}78%{opacity:.68}}',
      '.of .led{animation:of-led 1.6s steps(1) infinite}.of .l1{animation-delay:-.5s}.of .l2{animation-delay:-1.1s}',
      '@keyframes of-led{0%{opacity:1}50%{opacity:.18}}',
      /* parıldayan su: ışıltılar sırayla göz kırpar (6 gruba bölünmüş gecikme), dalga şeritleri yavaşça kayar */
      '.of .pr{opacity:0;transform-box:fill-box;transform-origin:center;animation:of-pr 3.2s steps(8) infinite}',
      '.of .p1{animation-delay:-.55s;animation-duration:2.7s}.of .p2{animation-delay:-1.1s;animation-duration:3.6s}.of .p3{animation-delay:-1.6s;animation-duration:2.9s}.of .p4{animation-delay:-2.2s;animation-duration:3.9s}.of .p5{animation-delay:-2.7s;animation-duration:3.3s}',
      '@keyframes of-pr{0%{opacity:0;transform:scale(.4)}14%{opacity:1;transform:scale(1.15)}30%{opacity:.7;transform:scale(.9)}44%{opacity:0;transform:scale(.5)}100%{opacity:0;transform:scale(.4)}}',
      '.of .sd{animation:of-sd 9s ease-in-out infinite alternate}.of .sd1{animation-duration:12s;animation-delay:-3s}.of .sd2{animation-duration:7.5s;animation-delay:-5s}.of .sd3{animation-duration:14s;animation-delay:-8s}',
      '@keyframes of-sd{0%{transform:translateX(-22px)}100%{transform:translateX(22px)}}',
      '.of .buhar{animation:of-buhar 2.6s steps(7) infinite}.of .b1{animation-delay:-.9s}.of .b2{animation-delay:-1.7s}',
      '@keyframes of-buhar{0%{transform:translateY(0);opacity:.65}100%{transform:translateY(-6px);opacity:0}}',
      '.of .yaz{animation:of-yaz .55s steps(1) infinite}.of .y1{animation-delay:-.2s}.of .y2{animation-delay:-.38s}',
      '@keyframes of-yaz{0%{transform:translateY(0)}50%{transform:translateY(-1.3px)}}',
      '.of .rec{animation:of-rec 1.3s steps(1) infinite}@keyframes of-rec{0%{opacity:1}50%{opacity:.15}}',
      /* bayrak dalgası: 1,6 sn'lik sinüs 8 noktayla, her aralık 2 adım → 0,1 sn'de bir; şerit gecikmeleri 0,1 sn'nin katı */
      '.of .bzs{animation:of-bz 1.6s steps(2) infinite}',
      '@keyframes of-bz{0%{transform:translateY(calc(var(--a) * -1px))}12.5%{transform:translateY(calc(var(--a) * -.71px))}25%{transform:translateY(0)}37.5%{transform:translateY(calc(var(--a) * .71px))}50%{transform:translateY(calc(var(--a) * 1px))}62.5%{transform:translateY(calc(var(--a) * .71px))}75%{transform:translateY(0)}87.5%{transform:translateY(calc(var(--a) * -.71px))}100%{transform:translateY(calc(var(--a) * -1px))}}',
      '.of .bzg{opacity:0;animation:of-bzg 1.6s steps(2) infinite}.of .bzi{opacity:0;animation:of-bzi 1.6s steps(2) infinite}',
      '@keyframes of-bzg{0%{opacity:0}25%{opacity:.1}50%{opacity:.2}75%{opacity:.1}100%{opacity:0}}',
      '@keyframes of-bzi{0%{opacity:0}25%{opacity:.06}50%{opacity:.13}75%{opacity:.06}100%{opacity:0}}',
      /* veriye bağlı canlılık: sorunlu odanın lambası yanıp söner, yeni sürüm pankartı sallanır, konfeti yağar */
      '.of .alarm{animation:of-alarm 1s steps(1) infinite}@keyframes of-alarm{0%{opacity:1}50%{opacity:0}}',
      '.of .pk{transform-box:fill-box;transform-origin:50% 0;animation:of-pk 3.2s steps(8) infinite}.of .pk.p1{animation-delay:-1.6s}',
      '@keyframes of-pk{0%{transform:rotate(-2.2deg)}50%{transform:rotate(2.2deg)}100%{transform:rotate(-2.2deg)}}',
      '.of .kf{transform-box:fill-box;animation:of-kf 2.4s steps(12) infinite;opacity:0}',
      '.of .k1{animation-delay:-.4s}.of .k2{animation-delay:-.8s}.of .k3{animation-delay:-1.2s}.of .k4{animation-delay:-1.6s}.of .k5{animation-delay:-2s}',
      '@keyframes of-kf{0%{opacity:0;translate:0 -10px}12%{opacity:1}80%{opacity:.9}100%{opacity:0;translate:8px 70px}}',
      '@media (prefers-reduced-motion:reduce){.of *{animation:none!important}}',
      /* yakınlaştırma düğmeleri: krem zemin, bordo simge */
      '.of-kontrol{position:absolute;right:10px;bottom:10px;display:flex;flex-direction:column;gap:8px;z-index:2}',
      '.of-kontrol button{width:44px;height:44px;border-radius:12px;border:1px solid #D9C2A0;background:#F4E8D4;color:#7A1F3D;cursor:pointer;display:grid;place-items:center;padding:0;box-shadow:0 2px 8px rgba(40,10,24,.35)}',
      '.of-kontrol button:active{background:#E9D6B8}',
      '.of-kontrol button:focus-visible{outline:3px solid #7A1F3D;outline-offset:2px}',
      '.of-kontrol svg{width:22px;height:22px;display:block}'
    ].join('\n');
  }
  function stilEkle(doc) { if (!doc || doc.getElementById(CSSID)) return; var s = doc.createElement('style'); s.id = CSSID; s.textContent = stil(); (doc.head || doc.documentElement).appendChild(s); }
  var IKON = {
    '+': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    '-': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    'ses1': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    'ses0': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h4l5 4V6L8 10z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
    '0': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'
  };

  function ozetMetni(s, veri) {
    var apps = (veri && veri.apps) || [];
    if (!apps.length) return 'henüz uygulama yok';
    var kir = 0, sar = 0, yes = 0, D = g.Yerleske && g.Yerleske.ESLE && g.Yerleske.ESLE.durum;
    if (D) apps.forEach(function (a) { var d = D(a); if (d === 'kirmizi') kir++; else if (d === 'sari') sar++; else if (d === 'yesil') yes++; });
    var t = apps.length + ' uygulama';
    if (kir) t += ' · ' + kir + ' sorun'; else if (sar) t += ' · ' + sar + ' uyarı'; else if (yes) t += ' · durum iyi';
    return t;
  }
  function hex2rgba(h, a) { var n = parseInt(h.replace('#', ''), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function depoOku(def) { try { var v = g.localStorage.getItem(T.depolamaAnahtari); if (v === '1') return true; if (v === '0') return false; } catch (e) { } return def; }
  function depoYaz(v) { try { g.localStorage.setItem(T.depolamaAnahtari, v ? '1' : '0'); } catch (e) { } }
  var AZALT = function () { try { return !!(g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } };

  function goster(kap, veri, ayar) {
    ayar = ayar || {};
    if (!kap) return null;
    var inst = kap.__of;
    if (!inst) inst = kap.__of = kur(kap, ayar);
    inst.ayar = ayar;
    return inst.guncelle(veri);
  }

  function kur(kap, ayar0) {
    var doc = kap.ownerDocument || g.document;
    var S = { ayar: ayar0, veri: null, imza: '', cizim: '', acik: true, sah: null, dom: false, z: 1, zMin: .5, zMax: 6, zaman: null, motor: null, motorImza: '', raf: 0, son: 0, calis: false, gorunur: true, sayfa: true, ambSon: 0, t0: 0,
      st: { kare: 0, topSure: 0, jsSure: 0, enKotu: 0 }, azalt: AZALT() };
    S.acik = ayar0.bas ? depoOku(ayar0.acik !== false) : ayar0.acik !== false;
    var inst = { ayar: ayar0 };

    function baslikBagla() {
      var b = S.ayar.bas; if (!b || b.__ofBagli || !b.addEventListener) return;
      b.__ofBagli = true; if (b.setAttribute) b.setAttribute('aria-expanded', String(S.acik));
      b.addEventListener('click', function () { if (kap.__of !== inst) return; ac(!S.acik, true); });
    }
    function ac(v, yaz) {
      S.acik = !!v; if (kap.hidden !== undefined) kap.hidden = !S.acik;
      var b = S.ayar.bas; if (b && b.setAttribute) b.setAttribute('aria-expanded', String(S.acik));
      if (yaz) depoYaz(S.acik);
      if (S.acik) { cizSahne(false); gorunumHesapla(); } durumGuncelle();
    }
    inst.ac = ac;

    function kurDom() {
      if (S.dom) return true;
      if (!doc || !kap.querySelector) return false;
      stilEkle(doc);
      kap.innerHTML = '<div class="of" role="group" aria-label="Demir Games Studio Ofisi: uygulamaların bulunduğu ofis katı"><div class="of-kay" tabindex="0"><div class="of-ic"><svg class="of-bg" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin meet" aria-hidden="true"></svg><svg class="of-fl" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin meet" aria-hidden="true"></svg><svg class="of-fg" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin meet" role="img" aria-label="Demir Games Studio Ofisi sahnesi"></svg><div class="of-ort"></div></div></div>' +
        '<div class="of-kontrol">' + (g.OfisSes ? '<button type="button" class="of-ses" data-ses="1"></button>' : '') + '<button type="button" data-zoom="+" aria-label="Yakınlaştır">' + IKON['+'] + '</button><button type="button" data-zoom="-" aria-label="Uzaklaştır">' + IKON['-'] + '</button><button type="button" data-zoom="0" aria-label="Ofis katının tamamını sığdır">' + IKON['0'] + '</button></div></div>';
      S.am = null; S.bg2 = null; S.fgx = [];
      S.kok = kap.querySelector('.of'); S.kay = kap.querySelector('.of-kay'); S.ic = kap.querySelector('.of-ic'); S.bg = kap.querySelector('.of-bg'); S.fl = kap.querySelector('.of-fl'); S.fg = kap.querySelector('.of-fg'); S.ort = kap.querySelector('.of-ort');
      S.dom = true; etkilesim(); izleyiciler(); sesDugme();
      return true;
    }

    /* ----- yakınlaştırma: iç kutunun genişliği = z × kutu genişliği; kaydırma konumu odak noktasında sabit ----- */
    function boyutlar() {
      S.kay.style.height = ''; S.kay.style.minHeight = '';
      var vw = S.kay.clientWidth || 1, vh = S.kay.clientHeight || 1, b = S.sah.vb, oran = b.h / b.w;
      S.zFit = Math.max(.3, Math.min(1, vh / (vw * oran)));
      S.zMin = S.zFit * .96;
      return { vw: vw, vh: vh, oran: oran };
    }
    function zUygula(z, ox, oy) { /* ox, oy: kutu içi sabit kalacak nokta (px) */
      var o = boyutlar(), k = S.kay;
      z = Math.max(S.zMin, Math.min(S.zMax, z));
      var eskiW = S.ic.offsetWidth || o.vw, eskiH = S.ic.offsetHeight || o.vh;
      if (ox == null) { ox = o.vw / 2; oy = o.vh / 2; }
      var fx = (k.scrollLeft + ox) / eskiW, fy = (k.scrollTop + oy) / eskiH, ek = parseFloat(S.ic.style.marginTop) || 0; fy = (k.scrollTop + oy - ek) / eskiH;
      S.z = z;
      var iw = o.vw * z, ih = iw * o.oran;
      S.ic.style.width = iw + 'px'; S.ic.style.height = ih + 'px';
      var mt = 0; if (ih < o.vh - 2) { S.kay.style.height = Math.ceil(ih) + 'px'; S.kay.style.minHeight = '0'; } S.ic.style.marginTop = '0px'; S.ic.style.marginLeft = '0';
      k.scrollLeft = Math.max(0, fx * iw - ox); k.scrollTop = Math.max(0, fy * ih + mt - oy);
      gorunumHesapla();
    }
    function sigdir() { zUygula(S.zFit); S.kay.scrollTop = 0; S.kay.scrollLeft = 0; gorunumHesapla(); }
    /* telefonda ilk görünüm: CEO + Genel Müdür bölgesi okunur boyda; masaüstünde tüm kat */
    function baslangic() {
      var o = boyutlar(), b = S.sah.vb;
      if (o.vw < 700) {
        var zv = Math.min(S.zMax, Math.max(S.zFit, b.w / 900)); S.z = zv; zUygula(zv, 0, 0);
        var iw = S.ic.offsetWidth, ih = S.ic.offsetHeight, cx = (1760 - b.x) / b.w * iw, cy = (790 - b.y) / b.h * ih;
        S.kay.scrollLeft = Math.max(0, cx - o.vw / 2); S.kay.scrollTop = Math.max(0, cy - o.vh / 2);
      } else { zUygula(S.zFit); S.kay.scrollLeft = 0; S.kay.scrollTop = 0; }
      gorunumHesapla();
    }

    /* görünür dikdörtgen (viewBox birimi) → yürüyenler yalnız bunun içinde çizilir */
    function gorunumHesapla() {
      if (!S.sah || !S.kay) return;
      var b = S.sah.vb, iw = S.ic.offsetWidth || 1, sc = b.w / iw, k = S.kay, ek = parseFloat(S.ic.style.marginTop) || 0, mg = 90;
      var vw = k.clientWidth, tel = vw < 700, zo = iw / vw;
      var en = tel ? T.HAREKET.enFazlaTelefon : T.HAREKET.enFazlaMasaustu; if (tel && zo < 2) en = Math.min(en, 14);
      S.gor = { x0: b.x + k.scrollLeft * sc - mg, y0: b.y + (k.scrollTop - ek) * sc - mg, x1: b.x + (k.scrollLeft + vw) * sc + mg, y1: b.y + (k.scrollTop - ek + k.clientHeight) * sc + mg, en: en };
    }

    function etkilesim() {
      var kay = S.kay, fg = S.ic;
      function etkinlestir(el) {
        if (!el || !el.getAttribute) return;
        var t = el.getAttribute('data-yr'), id = el.getAttribute('data-id');
        try {
          if (t === 'hq') { if (S.ayar.gelireGit) S.ayar.gelireGit(); } else if (t === 'app') { if (S.ayar.uygulamayaGit) S.ayar.uygulamayaGit(id); }
          else if (t === 'site') { if (S.ayar.siteyeGit) S.ayar.siteyeGit(); } else if (t === 'yt') { if (S.ayar.kanalaGit) S.ayar.kanalaGit(); }
        } catch (e) { }
      }
      fg.addEventListener('click', function (e) { var el = e.target && e.target.closest ? e.target.closest('[data-yr]') : null; etkinlestir(el); });
      fg.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && e.target.getAttribute('data-yr')) { e.preventDefault(); etkinlestir(e.target); } });
      S.kok.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-zoom]') : null; if (!b) return;
        var z = b.getAttribute('data-zoom');
        if (z === '0') sigdir(); else zUygula(S.z * (z === '+' ? 1.4 : 1 / 1.4));
      });
      var pin = null;
      function mesafe(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
      kay.addEventListener('touchstart', function (e) { if (e.touches.length === 2) pin = { d: mesafe(e.touches), z: S.z }; }, { passive: true });
      kay.addEventListener('touchmove', function (e) {
        if (!pin || e.touches.length !== 2) return;
        if (e.cancelable) e.preventDefault();
        var r = kay.getBoundingClientRect();
        zUygula(pin.z * mesafe(e.touches) / pin.d, (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top);
      }, { passive: false });
      kay.addEventListener('touchend', function (e) { if (e.touches.length < 2) pin = null; }, { passive: true });
      kay.addEventListener('wheel', function (e) {
        if (!(e.ctrlKey || e.metaKey)) return;
        e.preventDefault(); var r = kay.getBoundingClientRect();
        zUygula(S.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - r.left, e.clientY - r.top);
      }, { passive: false });
      var surukle = null, tasindi = false;
      kay.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; surukle = { x: e.clientX, y: e.clientY, sx: kay.scrollLeft, sy: kay.scrollTop }; tasindi = false; });
      g.addEventListener('pointermove', function (e) { if (!surukle) return; var dx = e.clientX - surukle.x, dy = e.clientY - surukle.y; if (Math.abs(dx) + Math.abs(dy) > 6) tasindi = true; if (tasindi) { kay.scrollLeft = surukle.sx - dx; kay.scrollTop = surukle.sy - dy; } });
      g.addEventListener('pointerup', function () { surukle = null; });
      kay.addEventListener('click', function (e) { if (tasindi) { e.stopPropagation(); e.preventDefault(); tasindi = false; } }, true);
      kay.addEventListener('scroll', function () { gorunumHesapla(); if (!S.calis) motorCiz(); }, { passive: true });
      if (typeof g.ResizeObserver === 'function') { try { var son = 0; new g.ResizeObserver(function () { var w = kay.clientWidth; if (S.sah && w && w !== son) { son = w; zUygula(S.z); } }).observe(kay); } catch (e) { } }
    }
    /* sekme gizli / sahne ekran dışı → hareket durur */
    function izleyiciler() {
      if (g.document && g.document.addEventListener) g.document.addEventListener('visibilitychange', function () { S.sayfa = !g.document.hidden; durumGuncelle(); });
      if (typeof g.IntersectionObserver === 'function') { try { new g.IntersectionObserver(function (l) { S.gorunur = l[l.length - 1].isIntersecting; durumGuncelle(); }, { threshold: 0 }).observe(S.kok); } catch (e) { } }
      try { var mq = g.matchMedia('(prefers-reduced-motion: reduce)'); var f = function () { S.azalt = mq.matches; durumGuncelle(); }; if (mq.addEventListener) mq.addEventListener('change', f); else if (mq.addListener) mq.addListener(f); } catch (e) { }
    }

    /* ----- ortam sesleri (ses.js): düğme + görünürlük ----- */
    function sesDugme() {
      var b = kap.querySelector('.of-ses'); if (!b || !g.OfisSes) return;
      var boya = function () { var a = g.OfisSes.acikMi(); b.innerHTML = IKON[a ? 'ses1' : 'ses0']; b.setAttribute('aria-label', a ? 'Ofis seslerini kapat' : 'Ofis seslerini aç'); b.setAttribute('aria-pressed', String(a)); b.title = a ? 'Ses açık' : 'Ses kapalı'; };
      boya();
      b.addEventListener('click', function (e) { e.stopPropagation(); g.OfisSes.degistir(); boya(); });
    }
    function sesGuncelle() { if (g.OfisSes) { try { g.OfisSes.etkin(S.acik && S.gorunur && S.sayfa && S.dom); } catch (e) { } } }

    /* ----- hareket döngüsü ----- */
    function durumGuncelle() {
      sesGuncelle();
      var ister = S.acik && S.gorunur && S.sayfa && !S.azalt && !!S.motor;
      if (ister && !S.calis) { S.calis = true; S.son = 0; S.raf = g.requestAnimationFrame(kare); }
      else if (!ister && S.calis) { S.calis = false; if (S.raf) g.cancelAnimationFrame(S.raf); }
    }
    function motorCiz() { if (S.motor && S.gor && S.acik) { try { S.motor.ciz(S.gor); } catch (e) { } } }
    function kare(ts) {
      if (!S.calis) return;
      S.raf = g.requestAnimationFrame(kare);
      /* hareket 30 kareye sabitlenir: yürüyüş döngüsü zaten düşük hızlı, telefonda işlem yükü yarıya iner */
      if (S.son && ts - S.son < 28) return;
      var dt = S.son ? Math.min((ts - S.son) / 1000, .1) : .016; var fark = S.son ? ts - S.son : 16; S.son = ts;
      var j0 = g.performance.now();
      S.motor.adim(dt, S.gor, true);
      if (ts - S.ambSon > 90) { ortam((ts - S.ambSon) / 1000, ts / 1000); S.ambSon = ts; }
      var js = g.performance.now() - j0;
      var st = S.st; st.kare++; st.topSure += fark; st.jsSure += js; if (fark > st.enKotu) st.enKotu = fark;
    }
    /* vapurlar yavaşça geçer, martılar süzülür ve kanat çırpar */
    function ortam(dt, t) {
      var sh = S.sah; if (!sh) return; var vb = sh.vb, i, e;
      var vp = S.am.querySelectorAll('.vapur');
      for (i = 0; i < vp.length; i++) { var f = sh.feri[i]; f.x += (f.ters ? -1 : 1) * f.hiz * 3.2 * dt; if (f.x > vb.x + vb.w + 260) f.x = vb.x - 260; if (f.x < vb.x - 260) f.x = vb.x + vb.w + 260;
        vp[i].setAttribute('transform', 'translate(' + f.x.toFixed(1) + ',' + (f.y + Math.sin(t * .6 + i) * 1.5).toFixed(1) + ') scale(' + (f.ters ? -f.k : f.k) + ',' + f.k + ')'); }
      var mt = S.am.querySelectorAll('.marti');
      for (i = 0; i < mt.length; i++) { var m = sh.marti[i]; m.x += (7 + (i % 4) * 3) * dt; if (m.x > vb.x + vb.w + 40) m.x = vb.x - 40;
        mt[i].setAttribute('transform', 'translate(' + m.x.toFixed(1) + ',' + (m.y + Math.sin(t * .9 + i * 2) * 9).toFixed(1) + ')');
        e = mt[i].firstChild; if (e) e.setAttribute('transform', 'scale(1,' + (.5 + .5 * Math.abs(Math.sin(t * (3 + (i % 3)) + i))).toFixed(2) + ')'); }
    }

    function cizSahne(zorla) {
      if (!S.veri || !S.acik) return;
      var zm = simdi(S.ayar), ims = S.imza + '|' + zm.vakit + '|' + (zm.yari ? 'y' : 'n');
      if (!zorla && S.cizim === ims && S.dom) return;
      if (!kurDom()) { S.sah = SA.uret(S.veri, zm); return; }
      S.cizim = ims;
      var ilk = !S.sah, t0 = g.performance.now();
      S.sah = SA.uret(S.veri, zm);
      var sh = S.sah, b = sh.vb, vbs = b.x + ' ' + b.y + ' ' + b.w + ' ' + b.h;
      S.bg.setAttribute('viewBox', vbs); S.fl.setAttribute('viewBox', vbs); S.fg.setAttribute('viewBox', vbs);
      S.bg.innerHTML = sh.bg;
      if (!S.am) { S.am = g.document.createElementNS('http://www.w3.org/2000/svg', 'svg'); S.bg2 = g.document.createElementNS('http://www.w3.org/2000/svg', 'svg'); [S.am, S.bg2].forEach(function (sv) { sv.setAttribute('class', 'of-px'); sv.setAttribute('preserveAspectRatio', 'xMidYMin meet'); sv.setAttribute('aria-hidden', 'true'); }); S.bg.parentNode.insertBefore(S.am, S.fl); S.bg.parentNode.insertBefore(S.bg2, S.fl); }
      S.am.setAttribute('viewBox', vbs); S.bg2.setAttribute('viewBox', vbs); S.am.innerHTML = sh.am; S.bg2.innerHTML = sh.bg2;
      S.fl.innerHTML = sh.taban;
      /* ön katman, derinlik dilimlerine bölünür: bir yürüyen kıpırdayınca yalnız kendi dilimi yeniden boyanır */
      (S.fgx || []).forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); }); S.fgx = [];
      var tl = 0, nk = sh.kovalar.length, i, dil = [], cur = [], cl = 0, hedef;
      for (i = 0; i < nk; i++) tl += sh.kovalar[i].length + 20;
      hedef = tl / OFIS_DILIM;
      for (i = 0; i < nk; i++) { cur.push('<g>' + sh.kovalar[i] + '</g>'); cl += sh.kovalar[i].length + 20; if (cl >= hedef && dil.length < OFIS_DILIM - 1) { dil.push(cur); cur = []; cl = 0; } }
      dil.push(cur);
      dil.forEach(function (gr, di) {
        var sv = di === 0 ? S.fg : g.document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        if (di > 0) { sv.setAttribute('class', 'of-px'); sv.setAttribute('preserveAspectRatio', 'xMidYMin meet'); sv.setAttribute('aria-hidden', 'true'); sv.setAttribute('viewBox', vbs); S.ort.parentNode.insertBefore(sv, S.ort); S.fgx.push(sv); }
        else sv.classList.add('of-px');
        sv.innerHTML = (di === 0 ? '<defs>' + sh.fgDefs + '</defs>' : '') + '<g class="kovalar">' + gr.join('') + '</g>' + (di === dil.length - 1 ? sh.ust + sh.hitSvg : '');
        if (di === dil.length - 1) sv.classList.remove('of-px');
      });
      var K = sh.palet;
      S.kay.style.background = 'linear-gradient(' + K.gok[0] + ' 0%,' + K.gok[0] + ' 30%,' + K.su[0] + ' 60%,' + K.sis + ' 100%)';
      S.ort.style.background = 'radial-gradient(ellipse at 50% 46%,rgba(26,14,24,0) 60%,rgba(26,14,24,.5) 100%),linear-gradient(' + hex2rgba(K.ort[0], K.ort[1]) + ',' + hex2rgba(K.ort[0], K.ort[1]) + ')';
      S.kok.setAttribute('data-vakit', sh.vakit);
      if (g.OfisSes) { try { g.OfisSes.vakit(sh.vakit); } catch (e) { } }
      S.sahneMs = g.performance.now() - t0;
      /* yürüyenler */
      var bantlar = Array.prototype.slice.call(S.ic.querySelectorAll('.kovalar > g')), msig = sh.ziyaret.join(',') + '|' + sh.kanat + '|' + (sh.canliImza || '');
      if (!S.motor || S.motorImza !== msig) {
        S.motor = HR.kur(sh, bantlar, { telefon: S.kay.clientWidth < 700, tohum: 11 }); S.motorImza = msig; S.motor.sar(40);
      } else S.motor.bantAta(bantlar);
      var ky = S.kay.scrollTop, kx = S.kay.scrollLeft;
      if (ilk) baslangic(); else { zUygula(S.z); S.kay.scrollTop = ky; S.kay.scrollLeft = kx; }
      gorunumHesapla(); motorCiz(); durumGuncelle();
      if (S.ayar.ozet) S.ayar.ozet.textContent = ozetMetni(sh, S.veri);
      if (!S.zaman && typeof g.setInterval === 'function') S.zaman = g.setInterval(function () { if (S.acik) cizSahne(false); }, 60000);
    }

    inst.guncelle = function (veri) {
      baslikBagla();
      var ims; try { ims = JSON.stringify(veri); } catch (e) { ims = String(Math.random()); }
      var degisti = ims !== S.imza;
      S.veri = veri; S.imza = ims;
      if (kap.hidden !== undefined) kap.hidden = !S.acik;
      if (S.acik) cizSahne(degisti);
      else if (S.ayar.ozet) { try { S.ayar.ozet.textContent = ozetMetni(null, veri); } catch (e) { } }
      return inst;
    };
    inst.sahne = function () { return S.sah; };
    inst.motor = function () { return S.motor; };
    inst.yokEt = function () { S.calis = false; if (S.raf) g.cancelAnimationFrame(S.raf); if (S.zaman) g.clearInterval(S.zaman); };
    inst.istatistik = function () { var s = S.st; return { kare: s.kare, ortKareMs: s.kare ? s.topSure / s.kare : 0, ortJsMs: s.kare ? s.jsSure / s.kare : 0, enKotuMs: s.enKotu, yurur: S.motor ? S.motor.gorunen : 0, toplam: S.motor ? S.motor.sayi : 0, sahneMs: S.sahneMs, calisiyor: S.calis }; };
    inst.istatistikSifirla = function () { S.st = { kare: 0, topSure: 0, jsSure: 0, enKotu: 0 }; };
    inst.durumDe = function () { return { z: S.z, zFit: S.zFit, calis: S.calis, gor: S.gor }; };
    return inst;
  }

  g.Ofis = { goster: goster, modeldenVeri: modeldenVeri, sahne: function (v, o) { return SA.uret(v, o); }, stil: stil, ozetMetni: ozetMetni, simdi: simdi };
  if (typeof module !== 'undefined' && module.exports) module.exports = g.Ofis;
})(typeof window !== 'undefined' ? window : globalThis);
