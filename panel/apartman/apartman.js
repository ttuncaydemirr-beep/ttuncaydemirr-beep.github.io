/* Demir Apartmanı — Genel ekranın ana sahnesi (Yerleşke kampüsünün yerine).
   API Yerleşke ile aynı biçimde: goster(kap, veri, ayar) → örnek; modeldenVeri(M, h) → nötr veri.
   Sahne çizimi sahne.js'te; burası veri eşleme, vakit (gündüz/akşam/gece, İstanbul saati), kaydırma/yakınlaştırma ve dokunma.
   Dikey sahne yerel kaydırma kutusunda durur (parmakla yukarı-aşağı), yakınlaştırma: + − ⌖ düğmeleri, iki parmak, Ctrl+tekerlek. */
(function (g) {
  'use strict';
  var T = g.ApartmanTema, SA = g.ApartmanSahne, P = g.ApartmanParcalar;
  var CSSID = 'ap-stil';

  /* ---------- veri ----------
     Yerleşke'nin nötr veri üreticisi varsa onu kullanır (aynı eşik/kurallar), yoksa en küçük yedek.
     app: {id (= paket adı), ad, kurulu, kurulum7, crash, anr, satis7, yeniSurumGun}; site / yt / hazine aynen geçer. */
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
    if (vakit === 'gunduz' || vakit === 'aksam' || vakit === 'gece') { } else vakit = T.vakitDe(ist);
    var yari;
    if (ayar && ayar.yariDirek != null) yari = !!ayar.yariDirek; else if (u.yari === '1') yari = true; else {
      var Y = g.Yerleske; /* yerleşkedeki 10 Kasım yardımcısı (günler tema.yariya); İstanbul duvar tarihiyle */
      yari = Y && Y.yariDirekMi ? Y.yariDirekMi(ist.tarih) : T.yariya.some(function (d) { return d.ay === ist.ay && d.gun === ist.gun; });
    }
    return { vakit: vakit, yari: yari, yariDirek: yari };
  }

  /* ---------- CSS ---------- */
  function stil() {
    var Y = T.yazi;
    return [
      '.ap{position:relative;max-width:560px;margin:0 auto;border-radius:14px;overflow:hidden;contain:layout paint;-webkit-tap-highlight-color:transparent}',
      '.ap-kay{height:min(68vh,760px);min-height:420px;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-x pan-y;scrollbar-width:none}',
      '.ap-kay::-webkit-scrollbar{display:none}',
      '.ap-ic{display:block;position:relative}',
      '.ap svg{display:block;width:100%;height:auto;-webkit-user-select:none;user-select:none}',
      '.ap text{font-family:' + Y.ui + ';font-weight:700}',
      '.ap .an{font-family:' + Y.ui + ';font-weight:700}',
      '.ap .fr{font-family:' + Y.ui + ';font-weight:600}',
      '.ap .el{font-family:\'Nunito\',' + Y.ui + ';font-weight:700}',
      '.ap .sf{font-family:' + Y.seri + ';font-weight:700}',
      '.ap [data-yr]{cursor:pointer;outline:none}',
      '.ap [data-yr]:active{fill:rgba(255,246,230,.14)}',
      '.ap [data-yr]:focus-visible{stroke:#FFF6E6;stroke-width:4;stroke-dasharray:10 7}',
      /* yakınlaştırma düğmeleri: krem zemin, bordo simge (lacivert-siyah değil) */
      '.ap-kontrol{position:absolute;right:10px;bottom:10px;display:flex;flex-direction:column;gap:8px;z-index:2}',
      '.ap-kontrol button{width:44px;height:44px;border-radius:12px;border:1px solid #D9C2A0;background:#F4E8D4;color:#7A1F3D;cursor:pointer;display:grid;place-items:center;padding:0;box-shadow:0 2px 8px rgba(40,10,24,.35)}',
      '.ap-kontrol button:active{background:#E9D6B8}',
      '.ap-kontrol button:focus-visible{outline:3px solid #7A1F3D;outline-offset:2px}',
      '.ap-kontrol svg{width:22px;height:22px;display:block}'
    ].join('\n');
  }
  function stilEkle(doc) {
    if (!doc || doc.getElementById(CSSID)) return;
    var s = doc.createElement('style'); s.id = CSSID; s.textContent = stil();
    (doc.head || doc.documentElement).appendChild(s);
  }
  var IKON = {
    '+': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    '-': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    '0': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'
  };

  function ozetMetni(s, veri) {
    var apps = (veri && veri.apps) || [];
    if (!apps.length && !s.oda) return 'henüz uygulama yok';
    var kir = 0, sar = 0, yes = 0, D = g.Yerleske && g.Yerleske.ESLE && g.Yerleske.ESLE.durum;
    if (D) apps.forEach(function (a) { var d = D(a); if (d === 'kirmizi') kir++; else if (d === 'sari') sar++; else if (d === 'yesil') yes++; });
    var t = apps.length + ' uygulama · ' + s.kat + ' kat';
    if (kir) t += ' · ' + kir + ' sorun'; else if (sar) t += ' · ' + sar + ' uyarı'; else if (yes) t += ' · durum iyi';
    return t;
  }

  function depoOku(def) { try { var v = g.localStorage.getItem(T.depolamaAnahtari); if (v === '1') return true; if (v === '0') return false; } catch (e) { } return def; }
  function depoYaz(v) { try { g.localStorage.setItem(T.depolamaAnahtari, v ? '1' : '0'); } catch (e) { } }

  function goster(kap, veri, ayar) {
    ayar = ayar || {};
    if (!kap) return null;
    var inst = kap.__ap;
    if (!inst) inst = kap.__ap = kur(kap, ayar);
    inst.ayar = ayar;
    return inst.guncelle(veri);
  }

  function kur(kap, ayar0) {
    var doc = kap.ownerDocument || g.document;
    var S = { ayar: ayar0, veri: null, imza: '', cizim: '', acik: true, sah: null, dom: false, z: 1, zMin: .5, zMax: 4, zaman: null };
    S.acik = ayar0.bas ? depoOku(ayar0.acik !== false) : ayar0.acik !== false;
    var inst = { ayar: ayar0 };

    function baslikBagla() {
      var b = S.ayar.bas; if (!b || b.__apBagli || !b.addEventListener) return;
      b.__apBagli = true;
      if (b.setAttribute) b.setAttribute('aria-expanded', String(S.acik));
      b.addEventListener('click', function () { ac(!S.acik, true); });
    }
    function ac(v, yaz) {
      S.acik = !!v;
      if (kap.hidden !== undefined) kap.hidden = !S.acik;
      var b = S.ayar.bas; if (b && b.setAttribute) b.setAttribute('aria-expanded', String(S.acik));
      if (yaz) depoYaz(S.acik);
      if (S.acik) cizSahne(false);
    }
    inst.ac = ac;

    function kurDom() {
      if (S.dom) return true;
      if (!doc || !kap.querySelector) return false;
      stilEkle(doc);
      kap.innerHTML = '<div class="ap" role="group" aria-label="Demir Apartmanı: uygulamaların bulunduğu apartman"><div class="ap-kay" tabindex="0"><div class="ap-ic"><svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMin meet" role="img" aria-label="Demir Apartmanı sahnesi"></svg></div></div>' +
        '<div class="ap-kontrol"><button type="button" data-zoom="+" aria-label="Yakınlaştır">' + IKON['+'] + '</button><button type="button" data-zoom="-" aria-label="Uzaklaştır">' + IKON['-'] + '</button><button type="button" data-zoom="0" aria-label="Binanın tamamını sığdır">' + IKON['0'] + '</button></div></div>';
      S.kok = kap.querySelector('.ap'); S.kay = kap.querySelector('.ap-kay'); S.ic = kap.querySelector('.ap-ic'); S.svg = kap.querySelector('svg');
      S.dom = true;
      etkilesim();
      return true;
    }

    /* ----- yakınlaştırma: iç kutunun genişliği = z × kutu genişliği; kaydırma konumu odak noktasında sabit ----- */
    function boyutlar() {
      var vw = S.kay.clientWidth || 1, vh = S.kay.clientHeight || 1, b = S.sah.vb, oran = b.h / b.w;
      /* sığdır: bina tamamı kutuya sığar (genişlik yetiyorsa 1) */
      S.zFit = Math.max(.35, Math.min(1, vh / (vw * oran)));
      S.zMin = Math.min(S.zFit, 1) * .95;
      return { vw: vw, vh: vh, oran: oran };
    }
    function zUygula(z, ox, oy) { /* ox, oy: kutu içi sabit kalacak nokta (px, kutu koordinatı) */
      var o = boyutlar(), k = S.kay;
      z = Math.max(S.zMin, Math.min(S.zMax, z));
      var eskiW = S.ic.offsetWidth || o.vw, eskiH = S.ic.offsetHeight || o.vh;
      if (ox == null) { ox = o.vw / 2; oy = o.vh / 2; }
      var fx = (k.scrollLeft + ox) / eskiW, fy = (k.scrollTop + oy) / eskiH;
      S.z = z;
      S.ic.style.width = (z * 100) + '%';
      S.ic.style.height = (o.vw * z * o.oran) + 'px';
      S.ic.style.margin = z < 1 ? '0 auto' : '0';
      var yw = S.ic.offsetWidth, yh = S.ic.offsetHeight;
      k.scrollLeft = Math.max(0, fx * yw - ox); k.scrollTop = Math.max(0, fy * yh - oy);
    }
    function sigdir() { zUygula(S.zFit); S.kay.scrollTop = 0; S.kay.scrollLeft = 0; }
    function baslangic() { zUygula(1); S.kay.scrollTop = 0; S.kay.scrollLeft = 0; }

    function etkilesim() {
      var kay = S.kay, svg = S.svg;
      function etkinlestir(el) {
        if (!el || !el.getAttribute) return;
        var t = el.getAttribute('data-yr'), id = el.getAttribute('data-id');
        try {
          if (t === 'hq') { if (S.ayar.gelireGit) S.ayar.gelireGit(); } else if (t === 'app') { if (S.ayar.uygulamayaGit) S.ayar.uygulamayaGit(id); }
          else if (t === 'site') { if (S.ayar.siteyeGit) S.ayar.siteyeGit(); } else if (t === 'yt') { if (S.ayar.kanalaGit) S.ayar.kanalaGit(); }
        } catch (e) { }
      }
      /* kaydırma kutusunda dokunma = click (kaydırma sırasında tarayıcı click üretmez) */
      svg.addEventListener('click', function (e) { var el = e.target && e.target.closest ? e.target.closest('[data-yr]') : null; etkinlestir(el); });
      svg.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && e.target.getAttribute('data-yr')) { e.preventDefault(); etkinlestir(e.target); } });
      S.kok.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-zoom]') : null; if (!b) return;
        var z = b.getAttribute('data-zoom');
        if (z === '0') sigdir(); else zUygula(S.z * (z === '+' ? 1.4 : 1 / 1.4));
      });
      /* iki parmakla yakınlaştırma (sayfa kaydırmasını ezmek için pasif değil) */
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
      /* fare ile sürükleyerek kaydırma (masaüstü; dokunmatikte yerel kaydırma çalışır) */
      var surukle = null, tasindi = false;
      kay.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; surukle = { x: e.clientX, y: e.clientY, sx: kay.scrollLeft, sy: kay.scrollTop }; tasindi = false; });
      g.addEventListener('pointermove', function (e) { if (!surukle) return; var dx = e.clientX - surukle.x, dy = e.clientY - surukle.y; if (Math.abs(dx) + Math.abs(dy) > 6) tasindi = true; if (tasindi) { kay.scrollLeft = surukle.sx - dx; kay.scrollTop = surukle.sy - dy; } });
      g.addEventListener('pointerup', function () { surukle = null; });
      kay.addEventListener('click', function (e) { if (tasindi) { e.stopPropagation(); e.preventDefault(); tasindi = false; } }, true);
      if (typeof g.ResizeObserver === 'function') { try { var son = 0; new g.ResizeObserver(function () { var w = kay.clientWidth; if (S.sah && w && w !== son) { son = w; zUygula(S.z); } }).observe(kay); } catch (e) { } }
    }

    function cizSahne(zorla) {
      if (!S.veri || !S.acik) return;
      if (!kurDom()) { try { S.sah = SA.sahne(S.veri, simdi(S.ayar)); } catch (e) { throw e; } return; }
      var zm = simdi(S.ayar), ims = S.imza + '|' + zm.vakit + '|' + (zm.yari ? 'y' : 'n');
      if (!zorla && S.cizim === ims) return;
      S.cizim = ims;
      var ilk = !S.sah;
      S.sah = SA.sahne(S.veri, zm);
      var b = S.sah.vb;
      S.svg.setAttribute('viewBox', b.x + ' ' + b.y + ' ' + b.w + ' ' + b.h);
      S.svg.innerHTML = S.sah.svg;
      S.kok.style.background = S.sah.gokAlt;
      S.kok.setAttribute('data-vakit', S.sah.vakit);
      var ky = S.kay.scrollTop, kx = S.kay.scrollLeft;
      if (ilk) baslangic(); else { zUygula(S.z); S.kay.scrollTop = ky; S.kay.scrollLeft = kx; }
      if (S.ayar.ozet) S.ayar.ozet.textContent = ozetMetni(S.sah, S.veri);
      /* vakit/tarih değişimini dakikada bir denetle */
      if (!S.zaman && typeof g.setInterval === 'function') S.zaman = g.setInterval(function () { if (S.acik) cizSahne(false); }, 60000);
    }

    inst.guncelle = function (veri) {
      baslikBagla();
      var ims; try { ims = JSON.stringify(veri); } catch (e) { ims = String(Math.random()); }
      var degisti = ims !== S.imza;
      S.veri = veri; S.imza = ims;
      if (kap.hidden !== undefined) kap.hidden = !S.acik;
      if (S.acik) cizSahne(degisti);
      else if (S.ayar.ozet) { try { S.ayar.ozet.textContent = ozetMetni(SA.sahne(veri, simdi(S.ayar)), veri); } catch (e) { } }
      return inst;
    };
    inst.sahne = function () { return S.sah; };
    inst.yokEt = function () { if (S.zaman) g.clearInterval(S.zaman); };
    return inst;
  }

  g.Apartman = { goster: goster, modeldenVeri: modeldenVeri, sahne: function (v, o) { return SA.sahne(v, o); }, stil: stil, ozetMetni: ozetMetni, simdi: simdi };
  if (typeof module !== 'undefined' && module.exports) module.exports = g.Apartman;
})(typeof window !== 'undefined' ? window : globalThis);
