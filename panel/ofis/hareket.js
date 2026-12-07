/* Demir Games Studio Ofisi — hareket: koridor ağı (düğümler + kenarlar) ve yürüyen insanlar.
   Ağ: kat planındaki koridor kesişimleri, ekip bölümleri, proje odası kapıları, çay ocağı, CEO/GM kapıları, karşılama, balkon.
   Yürüyenler en kısa yolu (Dijkstra) izler; odalarda 2–6 sn bekler. Çizim: her yürüyen bir <g>; sahnenin derinlik kovalarından
   birine konur (u+v anahtarı), kova değişince taşınır → mobilyanın önünde/arkasında doğru görünür.
   Birim: fayans (u, v). Ekrana çevirme sahne.proj(u,v,z). */
(function (W) {
  'use strict';
  var PR = W.OfisParcalar, T = W.OfisTema, H = T.HAREKET;

  /* ---------- koridor ağı ---------- */
  var N = {
    /* sol koridor (u≈7.2) */
    a7: [7.2, 7.0], a9: [7.2, 9.0], a10: [7.2, 10.1], a12: [7.2, 12.15], a14: [7.2, 14.3], a15: [7.2, 15.0], a16: [7.2, 16.35], a18: [7.2, 18.4], a21: [7.2, 21.0], a22: [7.2, 22.1], a25: [7.2, 25.0], a27: [7.2, 27.0],
    /* orta-sol koridor */
    bu7: [13.95, 7.0], bu9: [13.95, 8.9], bu11: [13.95, 11.0], bu12: [13.95, 12.15], b13: [15.0, 13.2], b16: [15.0, 16.35], b18: [15.0, 18.4], b21: [15.0, 21.7], b238: [15.0, 23.8],
    /* üst koridor (v≈7) */
    arrc: [9.5, 7.0], tidyc: [15.4, 7.0], c7: [29.1, 7.0], gmh: [31.1, 7.0], d7: [35.35, 7.0], tpc: [36.7, 7.0], e7: [41.45, 7.0],
    /* CEO / sekreterya / GM */
    h89a: [18.5, 8.9], ceod: [23.0, 8.9], h89b: [27.2, 8.9], c8: [29.1, 8.9],
    h0a: [18.5, 11.0], sek: [23.2, 11.0], h0b: [27.4, 11.0], c11: [29.1, 11.0],
    ceo1: [22.9, 7.1], ceo2: [21.2, 6.0], ceo3: [26.0, 6.0], ceo4: [28.0, 5.7], gm1: [29.4, 5.6], gmm: [31.0, 5.6], gm2: [31.0, 4.5], gmd: [31.1, 6.5],
    /* sağ-orta koridorlar */
    c10: [29.1, 10.1], c12: [29.1, 12.15], c14: [29.1, 14.3], c16: [29.1, 16.35], c18: [29.1, 18.4], c21: [29.1, 21.0], c22: [29.1, 22.1], c238: [29.1, 23.8], c25: [29.1, 25.3], c28: [29.1, 28.8],
    d10: [35.35, 10.1], d12: [35.35, 12.15], d14: [35.35, 14.3], d16: [35.35, 16.35], d18: [35.35, 18.4], d238: [35.35, 23.8], d25: [35.35, 25.3], d27: [35.35, 27.0], lobb: [35.35, 28.8],
    e10: [41.45, 10.1], e12: [41.45, 12.15], e16: [41.45, 16.35], e18: [41.45, 18.4], e233: [41.45, 23.35],
    /* çay ocağı / dinlenme / yatay koridor v≈18.4 */
    cay: [19.5, 17.0], h3a: [19.5, 18.4], din: [25.0, 17.2], h3b: [25.0, 18.4], yaz: [15.0, 20.6],
    /* odalar */
    fk1: [6.6, 5.5], fkd: [6.0, 5.5], fki: [5.4, 3.7],
    zamd: [6.0, 9.0], zami: [4.6, 9.7], lidd: [6.0, 15.0], lidi: [4.9, 15.4], zard: [6.0, 21.0], zari: [4.8, 21.5], hazd: [6.0, 27.0], hazi: [4.9, 28.4],
    arri: [9.5, 4.9], tidyi: [15.4, 4.9],
    miyd: [42.0, 6.9], miyi: [44.2, 7.5], y1m: [45.0, 6.7], y1d: [45.0, 6.1], y1i: [45.0, 3.8],
    berd: [42.0, 16.0], beri: [43.7, 15.0], mozd: [42.0, 23.35], mozi: [43.8, 22.2],
    y2d: [15.0, 24.2], y2i: [15.0, 26.5], y3m: [21.0, 23.8], y3d: [21.0, 24.2], y3i: [21.0, 26.5], y3n: [24.5, 23.8],
    /* toplantı + balkon */
    tpd: [36.7, 6.2], tp1: [35.6, 4.9], tp2: [35.6, 0.9], tp3: [39.0, 0.9], bd: [39.0, -0.3], bal1: [39.0, -1.3], bal2: [40.5, -1.95], bal3: [41.9, -1.3],
    /* karşılama + giriş */
    ento: [31.0, 30.4], l31: [31.0, 28.8], recep: [41.2, 28.75], rc2: [43.4, 29.65]
  };
  var K = [ /* kenar zincirleri: düğümler sırayla bağlanır */
    ['a7', 'a9', 'a10', 'a12', 'a14', 'a15', 'a16', 'a18', 'a21', 'a22', 'a25', 'a27'],
    ['a7', 'arrc', 'bu7', 'tidyc'], ['bu7', 'bu9', 'bu11', 'bu12', 'b13', 'b16', 'b18', 'b21', 'b238', 'y2d', 'y2i'],
    ['a12', 'bu12'], ['a16', 'b16'],
    ['bu9', 'h89a', 'ceod', 'h89b', 'c8'], ['bu11', 'h0a', 'sek', 'h0b', 'c11'], ['h0a', 'h89a'],
    ['ceod', 'ceo1', 'ceo2'], ['ceo1', 'ceo3', 'ceo4', 'gm1', 'gmm', 'gm2'], ['gmd', 'gmm'], ['gmd', 'gmh'],
    ['c7', 'c8', 'c10', 'c11', 'c12', 'c14', 'c16', 'c18', 'c21', 'c22', 'c238', 'c25', 'c28'],
    ['c7', 'gmh', 'd7', 'tpc', 'e7'],
    ['d7', 'd10', 'd12', 'd14', 'd16', 'd18', 'd238', 'd25', 'd27', 'lobb'],
    ['e7', 'e10', 'e12', 'e16', 'e18', 'e233'],
    ['c12', 'd12', 'e12'], ['c16', 'd16', 'e16'],
    ['b18', 'h3a', 'h3b', 'c18'], ['h3a', 'cay'], ['h3b', 'din'], ['b21', 'yaz'],
    ['b238', 'y3m', 'y3n', 'c238'], ['y3m', 'y3d', 'y3i'],
    ['a7', 'fk1', 'fkd', 'fki'],
    ['a9', 'zamd', 'zami'], ['a15', 'lidd', 'lidi'], ['a21', 'zard', 'zari'], ['a27', 'hazd', 'hazi'],
    ['arrc', 'arri'], ['tidyc', 'tidyi'],
    ['e7', 'miyd', 'miyi', 'y1m', 'y1d', 'y1i'], ['e16', 'berd', 'beri'], ['e233', 'mozd', 'mozi'],
    ['tpc', 'tpd', 'tp1', 'tp2', 'tp3', 'bd', 'bal1', 'bal2', 'bal3'], ['bal1', 'bal3'],
    ['ento', 'l31', 'c28'], ['l31', 'lobb', 'recep', 'rc2']
  ];
  /* oda → varış düğümü */
  var ODA_DUGUM = { findik: 'fki', zamanname: 'zami', lid: 'lidi', zarfla: 'zari', hazine: 'hazi', arrowtile: 'arri', tidy: 'tidyi', miyo: 'miyi', bereket: 'beri', mozaik: 'mozi', slot0: 'y1i', slot1: 'y2i', slot2: 'y3i' };
  var EKIPLER = ['a10', 'a14', 'a18', 'a22', 'yaz', 'c10', 'c14', 'c18', 'c22', 'd10', 'd14', 'd18'];

  function agKur(kanat) {
    var nodes = {}, adj = {}, k;
    for (k in N) { nodes[k] = N[k]; adj[k] = []; }
    var ek = K.slice();
    if (kanat) { /* genişleme kanadı: karşılamadan kuzeye uzanan koridor + oda kapıları */
      nodes.wkb = [48.6, 29.65]; adj.wkb = []; ek.push(['rc2', 'wkb']);
      var prev = 'wkb', i; for (i = kanat - 1; i >= 0; i--) { var id = 'wk' + i, v = 6 * i + 3; nodes[id] = [48.6, v]; adj[id] = []; nodes['wi' + i] = [51.8, v + .2]; adj['wi' + i] = []; ek.push([prev, id], [id, 'wi' + i]); prev = id; }
    }
    ek.forEach(function (c) { for (var i = 0; i + 1 < c.length; i++) { var a = c[i], b = c[i + 1], d = Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]); adj[a].push([b, d]); adj[b].push([a, d]); } });
    return { nodes: nodes, adj: adj, yol: {} };
  }
  function yolBul(ag, a, b) {
    if (a === b) return [a];
    var key = a + '>' + b; if (ag.yol[key]) return ag.yol[key];
    var dist = {}, prev = {}, acik = [a], k; dist[a] = 0;
    while (acik.length) {
      var mi = 0, i; for (i = 1; i < acik.length; i++) if (dist[acik[i]] < dist[acik[mi]]) mi = i;
      var x = acik.splice(mi, 1)[0]; if (x === b) break;
      (ag.adj[x] || []).forEach(function (e) { var nd = dist[x] + e[1]; if (dist[e[0]] === undefined || nd < dist[e[0]]) { dist[e[0]] = nd; prev[e[0]] = x; if (acik.indexOf(e[0]) < 0) acik.push(e[0]); } });
    }
    if (dist[b] === undefined) return (ag.yol[key] = [a]);
    var p = [b]; k = b; while (prev[k] !== undefined) { k = prev[k]; p.unshift(k); }
    return (ag.yol[key] = p);
  }

  /* ---------- rastgele ---------- */
  function rnd(seed) { var s = seed | 0; return function () { s = (s * 1664525 + 1013904223) | 0; return ((s >>> 0) % 100000) / 100000; }; }

  /* ---------- yürüyen ---------- */
  function kur(sahne, bantlar, secenek) {
    secenek = secenek || {};
    var R = rnd(secenek.tohum || 7), P = sahne.proj, ag = agKur(sahne.kanat || 0), yurr = [], kur2 = secenek.telefon;
    var rs = function (a, b) { return a + R() * (b - a); };
    var pick = function (a) { return a[Math.floor(R() * a.length)]; };
    var giy = sahne.giy, TEN = sahne.ten, SAC = sahne.sac;
    /* ziyaret edilebilir proje odaları → düğüm */
    var odalar = sahne.ziyaret.map(function (o) { return /^kanat/.test(o) ? 'wi' + o.slice(5) : ODA_DUGUM[o]; }).filter(Boolean);
    var ilgi = ['cay', 'din', 'sek', 'tp1', 'bal2', 'yaz', 'ceo2', 'gm2', 'a27', 'c28', 'tpd', 'h3a'];
    var gezi = ['a7', 'a14', 'a25', 'bu11', 'b18', 'h3a', 'h3b', 'c14', 'c22', 'd14', 'd25', 'e12', 'e233', 'cay', 'din', 'l31'];

    function sprite(o) { /* kareler: 0 = dururken, 1..3 = yürüyüş evreleri */
      var fr = [], i, base = { ust: o.ust, alt: o.alt, ten: o.ten, sac: o.sac, h: o.h, uzun: o.uzun, sapka: o.sapka, kutu: o.kutu, etek: o.etek, kstil: o.kstil, ksac: o.ksac, erkek: o.erkek, golge: true };
      var yp = o.poz || 'yuru', idle = o.bos || 'dur';
      var mk = function (poz, faz) { return PR.kisi(0, 0, Object.assign({}, base, { poz: poz, faz: faz })); };
      fr.push(mk(idle, idle === 'tepsi' ? 1 : 0)); fr.push(mk(yp, 0)); fr.push(mk(yp, 1)); fr.push(mk(yp, 2));
      return fr;
    }
    function kediSprite(c) { var k = function (poz) { return PR.kedi(0, 0, .6, c, poz); }; return [k('otur'), k('yuru'), k('yuru'), k('yuru')]; }

    function Y(tip, o) {
      this.tip = tip; this.o = o; this.dugum = o.home; this.pts = null; this.pi = 0; this.t = 0; this.bekle = rs(0, 3); this.plan = []; this.ters = false; this.gizli = !!o.gizli; this.cx = 0; this.cy = 0; this.band = -1;
      this.hiz = (o.hiz || H.yuruyus) * rs(.88, 1.12); this.kare = 0; this.kt = 0; this.i = yurr.length; this.gor = false; this.gorsel = false;
      var fr = o.kedi ? kediSprite(o.renk) : sprite(o.giy);
      var s = '<g class="yw">'; fr.forEach(function (x, i) { s += '<g display="' + (i ? 'none' : 'inline') + '">' + x + '</g>'; });
      if (o.ek) s += o.ek; s += '</g>';
      this.ref = null; this.html = s; this.sure = o.sure;
      var n = ag.nodes[o.home]; this.u = n[0]; this.v = n[1];
    }
    Y.prototype.yeniPlan = function () { this.plan = this.o.plan.call(this, this); };
    Y.prototype.git = function (dugum) { this.pts = yolBul(ag, this.dugum, dugum).map(function (d) { return ag.nodes[d]; }); this.pi = 0; this.t = 0; this.hedef = dugum; };
    Y.prototype.adim = function (dt) {
      if (this.gizli) { this.bekle -= dt; if (this.bekle <= 0) { this.gizli = false; if (this.o.dogus) this.o.dogus.call(this, this); } return; }
      if (this.bekle > 0) { this.bekle -= dt; this.hareketli = false; return; }
      if (!this.pts) {
        if (!this.plan.length) this.yeniPlan();
        var st = this.plan.shift(); if (!st) { this.bekle = 1; return; }
        this.adimPlan = st; if (st.dugum === this.dugum) { this.bekle = rs(st.bekle[0], st.bekle[1]); if (st.bitti) st.bitti.call(this, this); return; }
        this.git(st.dugum);
      }
      var kalan = this.hiz * dt, p = this.pts;
      while (kalan > 0 && this.pi + 1 < p.length) {
        var a = p[this.pi], b = p[this.pi + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), left = L - this.t;
        if (kalan >= left) { kalan -= left; this.pi++; this.t = 0; this.u = b[0]; this.v = b[1]; }
        else { this.t += kalan; var f = this.t / L; this.u = a[0] + (b[0] - a[0]) * f; this.v = a[1] + (b[1] - a[1]) * f; kalan = 0; }
        var dx = (b[0] - a[0]) - (b[1] - a[1]); if (Math.abs(dx) > .01) this.ters = dx < 0;
      }
      this.hareketli = true;
      if (this.pi + 1 >= p.length) { /* vardı */
        this.dugum = this.hedef; this.pts = null; this.hareketli = false; var st2 = this.adimPlan;
        this.bekle = rs(st2.bekle[0], st2.bekle[1]); if (st2.bitti) st2.bitti.call(this, this);
      }
    };

    /* ---- kimlikler ---- */
    var giyim = function (kadin) { return { ust: pick(giy), alt: pick(['#3A2E38', '#4A3A30', '#2E3A38', '#5A4A44', '#6A5A50', '#2A2428']), ten: pick(TEN), sac: pick(SAC), h: rs(62, 70), uzun: kadin !== undefined ? kadin : R() < .38, sapka: R() < .05 ? '#7A2E3A' : null }; };
    var odaPlan = function (self) {
      var hedef = odalar.length ? pick(odalar) : self.o.home;
      return [{ dugum: hedef, bekle: H.bekle }, { dugum: self.o.home, bekle: H.masaBekle }];
    };
    var i;
    for (i = 0; i < 16; i++) (function (i) {
      var gy = giyim(); gy.kutu = i % 2 ? '#F6EEDE' : '#C9925A';
      yurr.push(new Y('takim', { home: EKIPLER[i % EKIPLER.length], giy: Object.assign(gy, { poz: i % 4 === 0 ? 'tasi' : i % 5 === 0 ? 'canta' : 'yuru' }), plan: odaPlan }));
    })(i);
    /* çaycı: çay ocağı → CEO → Genel Müdür → ekipler */
    yurr.push(new Y('cayci', { home: 'cay', hiz: 1.05, giy: { poz: 'tepsi', bos: 'tepsi', ust: '#F2E6D0', alt: '#2A2428', ten: TEN[1], sac: SAC[0], h: 66 },
      plan: function () { var e = EKIPLER.slice().sort(function () { return R() - .5; }).slice(0, 3); return [{ dugum: 'cay', bekle: [3, 5] }, { dugum: 'ceo2', bekle: [3, 5] }, { dugum: 'gm2', bekle: [3, 5] }].concat(e.map(function (d) { return { dugum: d, bekle: [2, 3.5] }; })); } }));
    /* temizlikçi arabalı */
    var arabaEk = '<g class="araba"><line x1="22" y1="-48" x2="32" y2="-2" stroke="#C9CDD0" stroke-width="2.4"/><ellipse cx="34" cy="0" rx="9" ry="3.6" fill="#8A8E92"/><rect x="26" y="-22" width="18" height="16" rx="2" fill="#E9963A"/><rect x="29" y="-30" width="10" height="9" rx="1.5" fill="#C9CDD0"/></g>';
    yurr.push(new Y('temizlik', { home: 'a18', hiz: .8, giy: { poz: 'yuru', ust: '#4A6A6A', alt: '#2E3A38', ten: TEN[2], sac: SAC[1], h: 64, sapka: '#4A6A6A', uzun: false }, ek: arabaEk,
      plan: function () { return [{ dugum: pick(gezi), bekle: [2, 4] }, { dugum: pick(gezi), bekle: [2, 4] }, { dugum: pick(gezi), bekle: [2, 4] }]; } }));
    /* ziyaretçiler: giriş → karşılama → sekreterya → çıkış */
    for (i = 0; i < 3; i++) (function (i) {
      var gy = giyim(i === 1); gy.poz = 'canta'; gy.kutu = '#8A5A3A';
      var y = new Y('ziyaretci', { home: 'ento', giy: gy, gizli: true,
        plan: function () { return [{ dugum: 'recep', bekle: [3.5, 6] }, { dugum: 'sek', bekle: [4, 7] }, { dugum: 'ento', bekle: [0, 0], bitti: function (s) { s.gizli = true; s.bekle = rs(8, 24); } }]; },
        dogus: function (s) { s.dugum = 'ento'; var n = ag.nodes.ento; s.u = n[0]; s.v = n[1]; s.pts = null; s.plan = []; s.solma = 0; } });
      y.bekle = 2 + i * 7 + rs(0, 4); yurr.push(y);
    })(i);
    /* balkona çıkanlar */
    for (i = 0; i < 2; i++) (function (i) { var gy = giyim(i === 1); yurr.push(new Y('balkon', { home: 'tp1', giy: Object.assign(gy, { poz: 'yuru' }), plan: function (s) { return [{ dugum: i ? 'bal3' : 'bal2', bekle: [7, 12] }, { dugum: 'tp1', bekle: [5, 10] }]; } })); })(i);
    /* Miyo'nun kedisi */
    yurr.push(new Y('kedi', { home: 'miyi', kedi: 1, renk: '#D98A4A', hiz: .6, plan: function () { return [{ dugum: pick(['e10', 'e12', 'e7', 'miyi', 'd7', 'e16', 'bal3']), bekle: [4, 9] }, { dugum: 'miyi', bekle: [6, 12] }]; } }));
    /* dolaşanlar */
    for (i = 0; i < 5; i++) (function (i) { var gy = giyim(); gy.poz = i % 2 ? 'yuru' : 'canta'; gy.kutu = '#C9925A'; yurr.push(new Y('gezgin', { home: pick(gezi), giy: gy, plan: function () { return [{ dugum: pick(ilgi), bekle: H.bekle }, { dugum: pick(gezi), bekle: [1, 3] }]; } })); })(i);

    /* ---- veriye bağlı canlılık (sahne.canli) ----
       Yukarıdaki yürüyenlerin rastgele sırası değişmesin diye hepsi en sonda eklenir. */
    var CN = (sahne.canli || []).map(function (c) { return Object.assign({ dugum: /^kanat/.test(c.oda) ? 'wi' + c.oda.slice(5) : ODA_DUGUM[c.oda] }, c); })
      .filter(function (c) { return c.dugum && ag.nodes[c.dugum]; });
    /* kurulum → odadaki kalabalık: her odaya isci kadar kişi (en çok 5), toplamda en çok H.kalabalikEnFazla */
    var topIsci = CN.reduce(function (t, c) { return t + c.isci; }, 0), olc = topIsci > H.kalabalikEnFazla ? H.kalabalikEnFazla / topIsci : 1;
    var kalSay = 0;
    CN.forEach(function (c) {
      var n = c.isci > 0 ? Math.max(1, Math.round(c.isci * olc)) : 0, j; n = Math.min(n, H.kalabalikEnFazla - kalSay); kalSay += n;
      for (j = 0; j < n; j++) (function (j) {
        var gy = giyim(); gy.poz = j % 3 === 2 ? 'canta' : 'yuru'; gy.kutu = '#C9925A';
        var gez = gezi.concat(['cay', 'din']);
        var y = new Y('kalabalik', { home: c.dugum, giy: gy, ofs: [rs(-.55, .55), rs(-.55, .55)],
          plan: function () { return R() < .7 ? [{ dugum: c.dugum, bekle: [5, 11] }, { dugum: pick(gez), bekle: [1, 3] }] : [{ dugum: c.dugum, bekle: [8, 14] }]; } });
        y.bekle = rs(0, 6); yurr.push(y);
      })(j);
    });
    /* ekip üyeleri kalabalık odalara daha sık uğrar */
    var agirlikli = []; CN.forEach(function (c) { for (var j = 0; j < c.isci; j++) agirlikli.push(c.dugum); });
    if (agirlikli.length) odalar = odalar.concat(agirlikli);
    /* çökme sınırı aşıldı → Teknik Destek'ten tamirci (baret + alet çantası) gelir, odada çalışır, döner */
    var anahtar = '<path d="M-10 -40l-6 9" stroke="#8A8E92" stroke-width="2.6" stroke-linecap="round"/><circle cx="-17" cy="-29" r="3.2" fill="none" stroke="#8A8E92" stroke-width="2"/>';
    CN.filter(function (c) { return c.kirmizi; }).slice(0, H.tamirciEnFazla).forEach(function (c, i) {
      var y = new Y('tamirci', { home: 'd18', hiz: 1.15, ek: anahtar,
        giy: { poz: 'tasi', bos: 'isaret', ust: '#E9963A', alt: '#4A3A30', ten: TEN[i % TEN.length], sac: SAC[0], h: 67, sapka: '#E9963A', kutu: '#B5341E', uzun: false },
        plan: function () { return [{ dugum: c.dugum, bekle: [9, 15] }, { dugum: 'd18', bekle: [3, 6] }]; } });
      y.bekle = rs(0, 3); yurr.push(y);
    });
    /* son 7 günde satış → kurye o odadan para çantasıyla Hazine'ye koşar */
    var cuval = '<g transform="translate(14,-44)"><path d="M-7 0q-3 -9 3 -12h8q6 3 3 12q-1 6 -7 6t-7 -6Z" fill="#C9963A" stroke="#7A5230" stroke-width="1.2"/><path d="M-4 -12l-2 -4h12l-2 4" fill="#B5841E"/><circle cx="0" cy="-3" r="3.4" fill="#F2D8A0"/></g>';
    CN.filter(function (c) { return c.satis; }).slice(0, H.kuryeEnFazla).forEach(function (c, i) {
      var y = new Y('kurye', { home: 'hazi', hiz: 1.7, ek: cuval,
        giy: { poz: 'yuru', ust: '#2E7A70', alt: '#2A2428', ten: TEN[(i + 1) % TEN.length], sac: SAC[1], h: 66, sapka: '#2E7A70', uzun: i % 2 === 1 },
        plan: function () { return [{ dugum: c.dugum, bekle: [2, 4] }, { dugum: 'hazi', bekle: [3, 6] }]; } });
      y.bekle = 1 + i * 4; yurr.push(y);
    });

    /* ---- DOM ---- */
    var NK = sahne.kovaAdet;
    yurr.forEach(function (y) {
      var tmp = document.createElementNS('http://www.w3.org/2000/svg', 'g'); tmp.innerHTML = y.html; var g = tmp.firstChild; tmp.removeChild(g);
      y.g = g; y.kareler = g.children; y.kareEk = y.o.kedi ? 0 : 0; g.setAttribute('display', 'none');
    });
    function yerles(y, ters) {
      var of = y.o.ofs, p = of ? P(y.u + of[0], y.v + of[1], 0) : P(y.u, y.v, 0), s ='translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ')' + (y.ters ? ' scale(-1,1)' : '');
      y.g.setAttribute('transform', s); y.cx = p[0]; y.cy = p[1];
      var kv = sahne.kova(y.u + y.v + .2); if (kv !== y.band) { y.band = kv; m.bant[kv].appendChild(y.g); }
    }
    var SEQ = [1, 2, 3, 2];
    function kareSec(y, dt, hareketli) {
      var idx;
      if (hareketli) { y.kt += dt * (y.hiz / H.yuruyus); if (y.kt >= H.adimSure) { y.kt = 0; y.kareNo = ((y.kareNo || 0) + 1) % 4; } idx = SEQ[y.kareNo || 0]; }
      else idx = 0;
      if (idx !== y.kare) { y.kareler[y.kare].setAttribute('display', 'none'); y.kareler[idx].setAttribute('display', 'inline'); y.kare = idx; }
    }

    /* çizim sırası: sınır (en çok N kişi) dolduğunda önce veriye bağlı kişiler (tamirci, kurye, kalabalık) görünsün */
    var ONCE = { tamirci: 1, kurye: 1, kalabalik: 1 };
    var SIRA = yurr.filter(function (y) { return ONCE[y.tip]; }).concat(yurr.filter(function (y) { return !ONCE[y.tip]; }));
    var m = {
      yurr: yurr, ag: ag, sayi: yurr.length, bant: bantlar,
      bantAta: function (b) { m.bant = b; yurr.forEach(function (y) { y.band = -1; y.gorsel = false; y.g.setAttribute('display', 'none'); }); },
      /* dt: sn; gor: {x0,y0,x1,y1, en} görünür dikdörtgen (viewBox) ve çizilecek en çok yürüyen; ciz=false → yalnız benzet */
      adim: function (dt, gor, ciz) {
        if (dt > .12) dt = .12; var gorulen = 0, i, y;
        for (i = 0; i < SIRA.length; i++) { y = SIRA[i]; y.adim(dt);
          if (ciz === false) continue;
          var vis = !y.gizli;
          if (vis && gor) { var p = P(y.u, y.v, 0); vis = p[0] > gor.x0 && p[0] < gor.x1 && p[1] > gor.y0 && p[1] < gor.y1; if (vis && gorulen >= gor.en) vis = false; if (vis) gorulen++; }
          if (!vis) { if (y.gorsel) { y.g.setAttribute('display', 'none'); y.gorsel = false; } continue; }
          if (!y.gorsel) { y.g.removeAttribute('display'); y.gorsel = true; }
          yerles(y); kareSec(y, dt, y.hareketli);
        }
        m.gorunen = gorulen;
      },
      /* başlangıçta herkes aynı yerde durmasın: sessizce ileri sar */
      sar: function (sn) { var t = 0; while (t < sn) { m.adim(.25, null, false); t += .25; } },
      ciz: function (gor) { m.adim(.0001, gor, true); }
    };
    return m;
  }

  W.OfisHareket = { kur: kur, N: N, K: K, agKur: agKur, yolBul: yolBul, ODA_DUGUM: ODA_DUGUM };
  if (typeof module !== 'undefined' && module.exports) module.exports = W.OfisHareket;
})(typeof window !== 'undefined' ? window : globalThis);
