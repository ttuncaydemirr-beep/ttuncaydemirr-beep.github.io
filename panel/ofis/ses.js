/* Demir Games Studio Ofisi — ortam sesleri (isteğe bağlı, varsayılan KAPALI).
   Sesler: ofis uğultusu (kesintisiz döngü), ara ara Boğaz vapuru düdüğü, martılar. Kaynak: ElevenLabs ses efekti (7 Aralık 2026).
   Yalnız kullanıcı düğmeye bastıysa ve ofis ekranda görünürken çalar; sekme gizlenince, kart kapanınca veya ekran dışına çıkınca susar.
   Tercih tarayıcıda 'pp_ofis_ses' olarak saklanır. iPhone sesi yalnız bir dokunuştan sonra başlatır: tercih açıksa ilk dokunuşta açılır.
   API: OfisSes.acikMi(), OfisSes.degistir() → yeni durum, OfisSes.etkin(bool) (sahne görünür mü), OfisSes.vakit('gunduz'|'aksam'|'gece'). */
(function (g) {
  'use strict';
  var ANAHTAR = 'pp_ofis_ses';
  var YOL = (function () { try { var s = g.document && g.document.currentScript; if (s && s.src) return s.src.replace(/[^\/]*$/, '') + 'ses/'; } catch (e) { } return 'ofis/ses/'; })();
  var DOSYA = { ofis: 'ofis.mp3', vapur: 'vapur.mp3', marti: 'marti.mp3' };
  /* ses düzeyleri ve aralıklar (saniye) — vakte göre */
  var AYAR = {
    gunduz: { ofis: .32, vapur: .55, marti: .45, vAra: [50, 100], mAra: [18, 38] },
    aksam: { ofis: .26, vapur: .55, marti: .35, vAra: [55, 110], mAra: [28, 55] },
    gece: { ofis: .14, vapur: .45, marti: .18, vAra: [80, 150], mAra: [70, 140] }
  };
  var S = { acik: oku(), etkin: false, vakit: 'gunduz', ctx: null, ana: null, tampon: {}, yukleniyor: null, dongu: null, dGain: null, zV: 0, zM: 0, kilitli: true, dinleyici: null };

  function oku() { try { return g.localStorage.getItem(ANAHTAR) === '1'; } catch (e) { return false; } }
  function yaz(v) { try { g.localStorage.setItem(ANAHTAR, v ? '1' : '0'); } catch (e) { } }
  function ayar() { return AYAR[S.vakit] || AYAR.gunduz; }
  function rast(a) { return (a[0] + Math.random() * (a[1] - a[0])) * 1000; }

  function baglam() {
    if (S.ctx) return S.ctx;
    var C = g.AudioContext || g.webkitAudioContext; if (!C) return null;
    try { S.ctx = new C(); } catch (e) { return null; }
    S.ana = S.ctx.createGain(); S.ana.gain.value = 1; S.ana.connect(S.ctx.destination);
    return S.ctx;
  }
  function yukle() {
    if (S.yukleniyor) return S.yukleniyor;
    var ctx = S.ctx;
    S.yukleniyor = Promise.all(Object.keys(DOSYA).map(function (k) {
      return g.fetch(YOL + DOSYA[k]).then(function (r) { if (!r.ok) throw new Error('ses ' + r.status); return r.arrayBuffer(); })
        .then(function (b) { return new Promise(function (ok, red) { ctx.decodeAudioData(b, ok, red); }); })
        .then(function (t) { S.tampon[k] = t; });
    })).catch(function (e) { S.yukleniyor = null; throw e; });
    return S.yukleniyor;
  }

  function donguBaslat() {
    if (S.dongu || !S.tampon.ofis) return;
    var ctx = S.ctx, t = S.tampon.ofis, src = ctx.createBufferSource(), gn = ctx.createGain();
    src.buffer = t; src.loop = true;
    /* mp3 başı/sonundaki kodlayıcı boşluğu atlanır: döngü dikişsiz kalır */
    src.loopStart = Math.min(.06, t.duration / 4); src.loopEnd = Math.max(src.loopStart + 1, t.duration - .06);
    gn.gain.setValueAtTime(0, ctx.currentTime); gn.gain.linearRampToValueAtTime(ayar().ofis, ctx.currentTime + 1.5);
    src.connect(gn); gn.connect(S.ana); src.start(0, src.loopStart);
    S.dongu = src; S.dGain = gn;
  }
  function donguDurdur() {
    if (!S.dongu) return;
    var src = S.dongu, gn = S.dGain, ctx = S.ctx;
    try { gn.gain.cancelScheduledValues(ctx.currentTime); gn.gain.setValueAtTime(gn.gain.value, ctx.currentTime); gn.gain.linearRampToValueAtTime(0, ctx.currentTime + .4); src.stop(ctx.currentTime + .45); } catch (e) { }
    S.dongu = null; S.dGain = null;
  }
  function cal(k, duzey) {
    var t = S.tampon[k]; if (!t || !S.ctx) return;
    var ctx = S.ctx, src = ctx.createBufferSource(), gn = ctx.createGain(), son = gn;
    src.buffer = t; gn.gain.value = duzey;
    if (ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = (Math.random() * 1.2 - .6); gn.connect(p); son = p; }
    src.connect(gn); son.connect(S.ana); src.start();
  }
  function zamanla() {
    clearTimeout(S.zV); clearTimeout(S.zM);
    if (!calmali()) return;
    S.zV = setTimeout(function () { if (calmali()) { cal('vapur', ayar().vapur); } zamanla(); }, rast(ayar().vAra));
    S.zM = setTimeout(function m() { if (!calmali()) return; cal('marti', ayar().marti * (.6 + Math.random() * .4)); S.zM = setTimeout(m, rast(ayar().mAra)); }, rast(ayar().mAra));
  }

  function calmali() { return S.acik && S.etkin && !!S.ctx && S.ctx.state === 'running'; }

  /* durumu uygula: açık+etkin → çal; değilse sustur (bağlam askıya alınır, pil harcamaz) */
  function uygula(ilkSes) {
    if (!S.acik || !S.etkin) {
      donguDurdur(); clearTimeout(S.zV); clearTimeout(S.zM);
      if (S.ctx && S.ctx.state === 'running') { var c = S.ctx; setTimeout(function () { if (!(S.acik && S.etkin) && c.state === 'running') c.suspend(); }, 500); }
      return;
    }
    if (!baglam()) return;
    var dev = function () {
      if (!(S.acik && S.etkin)) return;
      donguBaslat(); zamanla();
      if (ilkSes) setTimeout(function () { if (calmali()) cal('vapur', ayar().vapur); }, 2500); /* açınca kısa süre sonra bir düdük: çalıştığı duyulsun */
    };
    var p = S.ctx.state === 'running' ? Promise.resolve() : S.ctx.resume();
    Promise.resolve(p).then(function () { if (S.ctx.state !== 'running') { kilitDinle(); return; } return yukle().then(dev); }).catch(function () { });
  }
  /* iPhone: bağlam dokunuş olmadan başlamaz; tercih açıksa ilk dokunuşta başlat */
  function kilitDinle() {
    if (S.dinleyici || !g.document) return;
    S.dinleyici = function () { g.document.removeEventListener('pointerdown', S.dinleyici, true); g.document.removeEventListener('keydown', S.dinleyici, true); S.dinleyici = null; if (S.acik) { baglam(); uygula(false); } };
    g.document.addEventListener('pointerdown', S.dinleyici, true); g.document.addEventListener('keydown', S.dinleyici, true);
  }

  g.OfisSes = {
    acikMi: function () { return S.acik; },
    /* düğmeden çağrılır (kullanıcı dokunuşu içinde: iPhone için bağlam burada açılır) */
    degistir: function () {
      S.acik = !S.acik; yaz(S.acik);
      if (S.acik) { baglam(); if (S.ctx && S.ctx.state !== 'running') { try { S.ctx.resume(); } catch (e) { } } }
      uygula(S.acik);
      return S.acik;
    },
    etkin: function (v) { v = !!v; if (v === S.etkin) return; S.etkin = v; if (v && S.acik && !S.ctx) { kilitDinle(); return; } uygula(false); },
    vakit: function (v) { if (!AYAR[v] || v === S.vakit) return; S.vakit = v; if (S.dGain && S.ctx) { try { S.dGain.gain.linearRampToValueAtTime(ayar().ofis, S.ctx.currentTime + 2); } catch (e) { } } },
    _durum: function () { return { acik: S.acik, etkin: S.etkin, vakit: S.vakit, ctx: S.ctx ? S.ctx.state : null, yuklu: Object.keys(S.tampon), dongu: !!S.dongu }; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
