/* Stüdyonun Evi: odadaki nesnelerin tepkileri. Veri toplamaz, hiçbir şey kaydetmez. Metinler sayfadaki #ev-metin içinden gelir. */
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); }, $$ = function (s, k) { return [].slice.call((k || document).querySelectorAll(s)); };
  var NS = "http://www.w3.org/2000/svg", sahne = $(".sahne"); if (!sahne) return;
  var tx = {}; try { tx = JSON.parse($("#ev-metin").textContent); } catch (e) {}
  var az = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  var KONF = ["#FF9478", "#5FE0CC", "#F3A9C6", "#FBF5EA", "#9BE08A"];
  function el(n, o, p) { var e = document.createElementNS(NS, n); for (var k in o) e.setAttribute(k, o[k]); if (p) p.appendChild(e); return e; }
  function konfeti(nesne) {
    if (az || !sahne.animate) return;
    var s = sahne.getBoundingClientRect(), r = nesne.getBoundingClientRect(), cx = r.left + r.width / 2 - s.left, cy = r.top + r.height * .45 - s.top;
    for (var i = 0; i < 34; i++) (function (i) {
      var c = document.createElement("i"); c.className = "konfeti"; c.style.cssText = "left:" + cx + "px;top:" + cy + "px;background:" + KONF[i % 5] + ";border-radius:" + (i % 2 ? "50%" : "3px"); sahne.appendChild(c);
      var a = Math.random() * 6.3, u = 60 + Math.random() * 120, x = Math.cos(a) * u, y = Math.sin(a) * u - 30;
      c.animate([{ transform: "none" }, { transform: "translate(" + x + "px," + y + "px) rotate(400deg)", opacity: 1, offset: .6 }, { transform: "translate(" + x + "px," + (y + 110) + "px) rotate(700deg)", opacity: 0 }],
        { duration: 1300, easing: "cubic-bezier(.1,.8,.4,1)" }).onfinish = function () { c.remove(); };
    })(i);
  }
  function soyle(m) { var o = $("#ev-durum"); if (o) o.textContent = m; }

  /* --- seçim: nesne <-> vitrindeki kart --- */
  var kartlar = $$(".kart[data-app]"), nesneler = $$(".nesne[data-app]"), genis = window.matchMedia ? matchMedia("(min-width:900px)") : { matches: true };
  function sec(app, kullanici) {
    kartlar.forEach(function (k) {
      var b = k.getAttribute("data-app") === app, once = k.classList.contains("secili"); k.classList.toggle("secili", b);
      if (b && kullanici) {
        if (!once) { k.classList.remove("geldi"); void k.offsetWidth; k.classList.add("geldi"); }
        var r = k.getBoundingClientRect();
        if (r.bottom > innerHeight - 8 && k.scrollIntoView) { try { k.scrollIntoView({ block: "nearest", behavior: az ? "auto" : "smooth" }); } catch (e) { k.scrollIntoView(false); } }
      }
    });
  }
  function parla(app) { nesneler.forEach(function (n) { if (n.getAttribute("data-app") === app) { n.classList.remove("parla"); void n.offsetWidth; n.classList.add("parla"); } }); }
  kartlar.forEach(function (k) {
    k.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { sec(k.getAttribute("data-app")); parla(k.getAttribute("data-app")); } });
    k.addEventListener("focusin", function () { if (genis.matches) sec(k.getAttribute("data-app")); });
  });
  sec("miyo");
  function tikla(n, f) {
    n.addEventListener("click", function (e) { sec(n.getAttribute("data-app"), true); f(e); });
    if (n.tagName !== "BUTTON") n.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sec(n.getAttribute("data-app"), true); f(e); } });
  }

  /* --- Miyo --- */
  (function () {
    var k = $(".n-kedi"); if (!k) return; var gz = $$(".bebek", k), balon = $(".balon"), z;
    function bak(e) {
      var r = k.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .36), u = Math.hypot(dx, dy) || 1, m = Math.min(1, u / 180);
      gz.forEach(function (b) { b.style.transform = "translate(" + (dx / u * 24 * m).toFixed(1) + "px," + (dy / u * 20 * m).toFixed(1) + "px)"; });
    }
    addEventListener("pointermove", bak, { passive: true }); addEventListener("pointerdown", bak, { passive: true });
    tikla(k, function () {
      k.classList.remove("ses"); void k.offsetWidth; k.classList.add("ses"); if (balon) balon.classList.add("acik"); soyle(tx.meow || "");
      clearTimeout(z); z = setTimeout(function () { k.classList.remove("ses"); if (balon) balon.classList.remove("acik"); }, 1400);
    });
  })();

  /* --- Arrowtile: son konan okun yolu her zaman açıktır, bu yüzden her tahta çözülür --- */
  (function () {
    var kap = $(".n-tahta"), t = $("#tahta"); if (!t) return;
    var N = 5, B = 74, K = 25, YON = [[1, 0], [0, 1], [-1, 0], [0, -1]], oklar = [], kilit = false;
    function son(h) { return h[h.length - 1]; }
    function rast(n) { return Math.floor(Math.random() * n); }
    function icinde(h, x, y) { return h.some(function (c) { return c[0] === x && c[1] === y; }); }
    function dolu(x, y, o) { return oklar.some(function (p) { return p !== o && !p.gitti && icinde(p.h, x, y); }); }
    function onu(o) { for (var x = son(o.h)[0], y = son(o.h)[1], n = 0; ; n++) { x += o.y[0]; y += o.y[1]; if (x < 0 || y < 0 || x >= N || y >= N) return { n: n, acik: true }; if (icinde(o.h, x, y) || dolu(x, y, o)) return { n: n, acik: false }; } }
    function kalan() { return oklar.filter(function (o) { return !o.gitti; }).length; }
    function kur() {
      oklar = []; var hucre = 0;
      for (var d = 0; d < 900 && hucre < 19; d++) {
        var h = [[rast(N), rast(N)]], uz = 2 + rast(3), y = null; if (dolu(h[0][0], h[0][1])) continue;
        while (h.length < uz) {
          var s = YON.filter(function (v) { var a = son(h)[0] + v[0], b = son(h)[1] + v[1]; return a >= 0 && b >= 0 && a < N && b < N && !dolu(a, b) && !icinde(h, a, b); });
          if (!s.length) break; y = s[rast(s.length)]; h.push([son(h)[0] + y[0], son(h)[1] + y[1]]);
        }
        if (h.length < 2) continue; var o = { h: h, y: y, gitti: false }; if (!onu(o).acik) continue; oklar.push(o); hucre += h.length;
      }
      ciz();
    }
    function ciz() {
      while (t.firstChild) t.removeChild(t.firstChild);
      for (var i = 0; i < N * N; i++) el("circle", { cx: K + B / 2 + (i % N) * B, cy: K + B / 2 + Math.floor(i / N) * B, r: 5, fill: "#3FB0A8", opacity: .35 }, t);
      oklar.forEach(function (o, i) {
        var P = o.h.map(function (c) { return [K + B / 2 + c[0] * B, K + B / 2 + c[1] * B]; }), hx = son(P)[0], hy = son(P)[1], r = KONF[i % 5], uz = (o.h.length - 1) * B;
        var g = el("g", { "class": "ok" }, t), d = "M" + P.map(function (p) { return p.join(" "); }).join("L"), dd = d + "L" + (hx + o.y[0] * 620) + " " + (hy + o.y[1] * 620);
        el("path", { d: d, stroke: "transparent", "stroke-width": 62 }, g);
        var gl = el("path", { d: dd, stroke: "#062C2E", "stroke-width": 30, "stroke-dasharray": uz + " 3000", transform: "translate(0 7)", opacity: .55 }, g), gv = el("path", { d: dd, stroke: r, "stroke-width": 26, "stroke-dasharray": uz + " 3000" }, g);
        el("path", { d: dd, stroke: "#fff", "stroke-width": 5, "stroke-dasharray": uz + " 3000", transform: "translate(-4 -6)", opacity: .35 }, g);
        var b = el("g", {}, g); el("path", { d: "M-2 -25L27 0L-2 25Z", transform: "translate(" + hx + " " + hy + ") rotate(" + Math.atan2(o.y[1], o.y[0]) * 180 / Math.PI + ")", style: "fill:" + r + ";stroke:" + r + ";stroke-width:10" }, b);
        o.yuru = function (f, sure, geri, bitti) {
          if (!g.animate) { if (bitti) bitti(); return; }
          var z = { duration: sure, easing: geri ? "ease-out" : "cubic-bezier(.5,0,.9,.6)", fill: geri ? "none" : "forwards" }, k = f.map(function (v) { return { strokeDashoffset: -v }; });
          $$("path", g).slice(1, 4).forEach(function (p) { p.animate(k, z); }); b.animate(f.map(function (v) { return { transform: "translate(" + o.y[0] * v + "px," + o.y[1] * v + "px)" }; }), z).onfinish = bitti || null;
        };
        o.g = g; o.uz = uz;
      });
    }
    function dene(o) {
      if (!o || o.gitti || kilit) return; var s = onu(o);
      if (s.acik) { o.gitti = true; o.g.style.pointerEvents = "none"; o.yuru([0, 560 + o.uz], az ? 1 : 600, false, function () { if (o.g.parentNode) o.g.parentNode.removeChild(o.g); }); soyle((tx.left || "") + " " + kalan()); if (!kalan()) kazan(); }
      else o.yuru([0, s.n * B + 15, 0], az ? 1 : 300, true);
    }
    function kazan() { kilit = true; soyle(tx.win || ""); konfeti(kap); setTimeout(function () { kilit = false; kur(); }, 1700); }
    tikla(kap, function (e) {
      var g = e.target && e.target.closest ? e.target.closest(".ok") : null, o = null;
      if (g) oklar.forEach(function (p) { if (p.g === g) o = p; });
      if (!o || !onu(o).acik && e.type === "keydown") o = oklar.filter(function (p) { return !p.gitti && onu(p).acik; })[0];
      /* küçük ekranda (parmak) tek tek oku tutturmak zor: her dokunuş çıkabilen bir oku gönderir */
      if (o && !onu(o).acik && kap.getBoundingClientRect().width < 190) o = oklar.filter(function (p) { return !p.gitti && onu(p).acik; })[0];
      if (!g || e.type === "keydown") { kap.classList.remove("sallan"); void kap.offsetWidth; kap.classList.add("sallan"); }
      dene(o);
    });
    kur();
  })();

  /* --- Tidy Nook --- */
  (function () {
    var kap = $(".n-kutu"), s = $("#esyalar"); if (!s) return; var n = 0, z;
    var E = [[20, 152, -10, '<rect x="-13" y="-22" width="26" height="44" rx="4" fill="#C2557A"/><rect x="-8" y="-14" width="16" height="6" rx="3" fill="#fff" opacity=".9"/><rect x="-13" y="-22" width="5" height="44" rx="2.5" fill="#8E3558"/>'],
      [200, 116, 14, '<path d="M0 -17L5 -6L17 -5L8 3L11 15L0 9L-11 15L-8 3L-17 -5L-5 -6Z" fill="#FFB9A3" stroke="#FFB9A3" stroke-width="5" stroke-linejoin="round"/><circle cx="-4" cy="-2" r="1.6" fill="#7A3A2A"/><circle cx="4" cy="-2" r="1.6" fill="#7A3A2A"/>'],
      [26, 198, 78, '<rect x="-5" y="-24" width="10" height="42" rx="2.5" fill="#F2785C"/><path d="M-5 -24L0 -35L5 -24Z" fill="#FBE3CE"/><path d="M-1.6 -31L0 -35L1.6 -31Z" fill="#3a2a22"/><rect x="-5" y="12" width="10" height="6" rx="2.5" fill="#F3A9C6"/>'],
      [198, 160, 0, '<path d="M-13 -11H13V6A13 10 0 0 1 -13 6Z" fill="#FBF5EA"/><path d="M13 -6a8 7 0 0 1 0 13" fill="none" stroke="#FBF5EA" stroke-width="4.5"/><rect x="-13" y="-11" width="26" height="4" rx="2" fill="#7FD1B9"/>'],
      [194, 197, 0, '<ellipse rx="15" ry="9" fill="#5FAF98"/><ellipse cy="-3" rx="15" ry="9" fill="#7FD1B9"/><ellipse cy="-3" rx="6.5" ry="3.6" fill="#3F8F7A"/>']];
    function yer(e) { return "translate(" + e[0] + "px," + e[1] + "px) rotate(" + e[2] + "deg) scale(1.18)"; }
    var gs = E.map(function (e, i) { var g = el("g", { "class": "esya" }, s), a = el("g", { "class": "sal" }, g); g.style.transform = yer(e); a.style.animationDelay = "-" + i * .7 + "s"; a.innerHTML = e[3]; return g; });
    tikla(kap, function () {
      if (n >= 5) return; var g = gs[n]; g.classList.add("oldu"); g.style.transform = "translate(" + (64 + n * 23) + "px," + (112 + (n % 2) * 5) + "px) rotate(" + (n * 9 - 18) + "deg) scale(.82)"; n++;
      soyle(n < 5 ? (tx.tidied || "") + " " + n + " / 5" : (tx.clean || ""));
      if (n === 5) { setTimeout(function () { konfeti(kap); }, 500); clearTimeout(z); z = setTimeout(function () { n = 0; gs.forEach(function (c, j) { c.classList.remove("oldu"); c.style.transform = yer(E[j]); }); }, 2800); }
    });
  })();

  /* --- Zarfla ve LiD Koçu --- */
  (function () {
    var zf = $(".n-zarf"); if (zf) tikla(zf, function () { var a = zf.classList.toggle("acik"); zf.setAttribute("aria-pressed", a); });
    var so = $(".n-soru"); if (so) tikla(so, function () { var a = so.classList.toggle("oldu"); so.setAttribute("aria-pressed", a); if (a) { soyle(tx.right || ""); konfeti(so); } });
  })();

  /* --- atölye maketleri: dokununca sallanır (süs) --- */
  $$(".mk-cizim").forEach(function (m) { m.addEventListener("click", function () { m.classList.remove("salla"); void m.offsetWidth; m.classList.add("salla"); }); });

  /* --- fareyle hafif derinlik (paralaks); dokunmatikte ve az hareket ayarında kapalı --- */
  if (!az && window.matchMedia && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    var pz = 0;
    sahne.addEventListener("pointermove", function (e) {
      if (pz) return; pz = requestAnimationFrame(function () { pz = 0; var r = sahne.getBoundingClientRect(); sahne.style.setProperty("--px", ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3)); });
    }, { passive: true });
    sahne.addEventListener("pointerleave", function () { sahne.style.setProperty("--px", 0); });
  }

  /* --- sahne görünmezken canlandırmaları durdur; açılışta nesneler birer kez zıplar --- */
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { sahne.classList.toggle("dur", !e[0].isIntersecting); }).observe(sahne);
  if (!az) { sahne.classList.add("canli"); setTimeout(function () { sahne.classList.remove("canli"); }, 2200); }
})();
