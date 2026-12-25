/* Canlı afiş: oyuncaklar. Veri toplamaz, hiçbir şey kaydetmez. Metinler sayfadaki #w-metin içinden gelir.
   Ok tahtası, kedi, zarf, kutu ve soru kodu şimdiki worlds.js'ten uyarlanmıştır. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return document.querySelectorAll(s); }, NS = "http://www.w3.org/2000/svg";
  var tx = {}; try { tx = JSON.parse($("#w-metin").textContent); } catch (e) { return; }
  var az = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  var KONF = ["#FF9478", "#5FE0CC", "#F3A9C6", "#FBF5EA", "#9BE08A"];
  function el(n, o, p) { var e = document.createElementNS(NS, n); for (var k in o) e.setAttribute(k, o[k]); if (p) p.append(e); return e; }
  function tus(g, f) { g.addEventListener("click", f); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); }
  function yeniden(e, c) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }
  function konfeti(h) {
    if (az || !h.animate) return;
    for (var i = 0; i < 40; i++) (function (i) {
      var c = document.createElement("i"); c.className = "konfeti"; c.style.background = KONF[i % 5]; c.style.borderRadius = i % 2 ? "50%" : "3px"; h.append(c);
      var a = Math.random() * 6.3, u = 80 + Math.random() * 150, x = Math.cos(a) * u, y = Math.sin(a) * u;
      c.animate([{ transform: "none" }, { transform: "translate(" + x + "px," + y + "px) rotate(400deg)", opacity: 1, offset: .6 }, { transform: "translate(" + x + "px," + (y + 120) + "px) rotate(700deg)", opacity: 0 }],
        { duration: 1400, easing: "cubic-bezier(.1,.8,.4,1)" }).onfinish = function () { c.remove(); };
    })(i);
  }

  /* --- Afiş: harfler, top, kaçan ok, kutu --- */
  $$(".ad .h").forEach(function (h) { h.addEventListener("click", function () { yeniden(h, "zipla"); }); h.addEventListener("animationend", function () { h.classList.remove("zipla"); }); });
  var top = $(".top-nokta"), afisKedi = $(".k-afis");
  if (top) top.addEventListener("click", function () { yeniden(top, "zipla"); if (afisKedi) { yeniden(afisKedi, "pat"); } });
  (function () {
    var k = $(".kacak"); if (!k) return; var g = k.querySelector(".govde"), mesgul = false;
    k.addEventListener("click", function () {
      if (mesgul) return; if (az || !g.animate) { yeniden(k, "pat"); return; }
      mesgul = true; var w = window.innerWidth;
      g.animate([{ transform: "none" }, { transform: "translateX(-14px)", offset: .18 }, { transform: "translateX(" + (w + 200) + "px)" }], { duration: 620, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" }).onfinish = function () {
        g.animate([{ transform: "translateX(" + -(w + 200) + "px)" }, { transform: "translateX(10px)", offset: .85 }, { transform: "none" }], { duration: 700, delay: 450, easing: "cubic-bezier(.1,.7,.3,1)", fill: "backwards" }).onfinish = function () { g.getAnimations().forEach(function (a) { a.cancel(); }); mesgul = false; };
      };
    });
  })();
  (function () { var b = $(".o-kutu"); if (!b) return; b.addEventListener("click", function () { yeniden(b, "pat"); }); })();

  /* --- Arrowtile: son konan okun yolu her zaman açıktır, bu yüzden her tahta çözülür --- */
  (function () {
    var t = $("#tahta"); if (!t) return;
    var N = 6, B = 62, K = 24, YON = [[1, 0], [0, 1], [-1, 0], [0, -1]], oklar = [], kilit = false, kalan = $("#kalan");
    function son(h) { return h[h.length - 1]; }
    function rast(n) { return Math.floor(Math.random() * n); }
    function icinde(h, x, y) { return h.some(function (c) { return c[0] === x && c[1] === y; }); }
    function dolu(x, y, o) { return oklar.some(function (p) { return p !== o && !p.gitti && icinde(p.h, x, y); }); }
    function onu(o) { for (var x = son(o.h)[0], y = son(o.h)[1], n = 0; ; n++) { x += o.y[0]; y += o.y[1]; if (x < 0 || y < 0 || x >= N || y >= N) return { n: n, acik: true }; if (icinde(o.h, x, y) || dolu(x, y, o)) return { n: n, acik: false }; } }
    function kur() {
      oklar = []; var hucre = 0;
      for (var d = 0; d < 900 && hucre < 27; d++) {
        var h = [[rast(N), rast(N)]], uz = 2 + rast(4), y = null; if (dolu(h[0][0], h[0][1])) continue;
        while (h.length < uz) {
          var s = YON.filter(function (v) { var a = son(h)[0] + v[0], b = son(h)[1] + v[1]; return a >= 0 && b >= 0 && a < N && b < N && !dolu(a, b) && !icinde(h, a, b); });
          if (!s.length) break; y = s[rast(s.length)]; h.push([son(h)[0] + y[0], son(h)[1] + y[1]]);
        }
        if (h.length < 2) continue; var o = { h: h, y: y, gitti: false }; if (!onu(o).acik) continue; oklar.push(o); hucre += h.length;
      }
      ciz();
    }
    function say() { kalan.textContent = tx.left + " " + oklar.filter(function (o) { return !o.gitti; }).length; }
    function ciz() {
      t.replaceChildren();
      for (var i = 0; i < N * N; i++) el("circle", { cx: K + B / 2 + (i % N) * B, cy: K + B / 2 + Math.floor(i / N) * B, r: 4, fill: "#3FB0A8", opacity: .35 }, t);
      oklar.forEach(function (o, i) {
        var P = o.h.map(function (c) { return [K + B / 2 + c[0] * B, K + B / 2 + c[1] * B]; }), hx = son(P)[0], hy = son(P)[1], r = KONF[i % 5], uz = (o.h.length - 1) * B;
        var g = el("g", { "class": "ok", tabindex: 0, role: "button", "aria-label": tx.arrow + " " + (i + 1) }, t), d = "M" + P.map(function (p) { return p.join(" "); }).join("L"), dd = d + "L" + (hx + o.y[0] * 620) + " " + (hy + o.y[1] * 620);
        el("path", { d: d, stroke: "transparent", "stroke-width": 56 }, g);
        var gl = el("path", { d: dd, stroke: "#062C2E", "stroke-width": 25, "stroke-dasharray": uz + " 3000", transform: "translate(0 6)", opacity: .55 }, g), gv = el("path", { d: dd, stroke: r, "stroke-width": 21, "stroke-dasharray": uz + " 3000" }, g);
        el("path", { d: dd, stroke: "#fff", "stroke-width": 4, "stroke-dasharray": uz + " 3000", transform: "translate(-3 -4)", opacity: .38 }, g);
        var b = el("g", {}, g); el("path", { d: "M-2 -21L23 0L-2 21Z", transform: "translate(" + hx + " " + hy + ") rotate(" + Math.atan2(o.y[1], o.y[0]) * 180 / Math.PI + ")", style: "fill:" + r + ";stroke:" + r + ";stroke-width:9" }, b);
        var hi = g.children[3];
        function yuru(f, sure, geri, bitti) {
          var z = { duration: sure, easing: geri ? "ease-out" : "cubic-bezier(.5,0,.9,.6)", fill: geri ? "none" : "forwards" }, k = f.map(function (v) { return { strokeDashoffset: -v }; });
          gl.animate(k, z); gv.animate(k, z); hi.animate(k, z); b.animate(f.map(function (v) { return { transform: "translate(" + o.y[0] * v + "px," + o.y[1] * v + "px)" }; }), z).onfinish = bitti || null;
        }
        tus(g, function () {
          if (o.gitti || kilit) return; var s = onu(o);
          if (s.acik) { o.gitti = true; g.style.pointerEvents = "none"; yuru([0, 560 + uz], az ? 1 : 620, false, function () { g.remove(); }); say(); if (oklar.every(function (x) { return x.gitti; })) kazan(); }
          else yuru([0, s.n * B + 15, 0], az ? 1 : 300, true);
        });
      });
      say();
    }
    function kazan() { kilit = true; kalan.textContent = tx.win; konfeti($(".masa")); setTimeout(function () { kilit = false; kur(); }, 1900); }
    $("#yeni").addEventListener("click", function () { if (!kilit) kur(); }); kur();
  })();

  /* --- Kediler (afişteki ve Miyo kutusundaki): gözler imleci izler, dokununca miyavlar --- */
  $$(".kedi").forEach(function (k) {
    var gz = k.querySelectorAll(".bebek"), mz, gorunur = true, afis = k.classList.contains("k-afis");
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { gorunur = e[0].isIntersecting; }).observe(k);
    function bak(e) {
      if (!gorunur) return; var r = k.getBoundingClientRect(), cx = r.left + r.width * (afis ? .72 : .5), cy = r.top + r.height * (afis ? .3 : .42);
      var dx = e.clientX - cx, dy = e.clientY - cy, u = Math.hypot(dx, dy) || 1, m = Math.min(1, u / 160);
      gz.forEach(function (b) { b.style.transform = "translate(" + dx / u * 24 * m + "px," + dy / u * 20 * m + "px)"; });
    }
    addEventListener("pointermove", bak, { passive: true }); addEventListener("pointerdown", bak, { passive: true });
    k.addEventListener("click", function () { yeniden(k, "ses"); clearTimeout(mz); mz = setTimeout(function () { k.classList.remove("ses"); }, 1300); });
  });

  /* --- Zarflar --- */
  $$(".zarf").forEach(function (z) { z.addEventListener("click", function () { z.setAttribute("aria-expanded", z.classList.toggle("acik")); }); });

  /* --- Tidy Nook --- */
  (function () {
    var s = $("#esyalar"); if (!s) return; var sayi = $("#kutusay"), n = 0;
    var E = [
      [64, 96, -14, '<rect x="-15" y="-50" width="30" height="104" rx="7" fill="url(#tk3)"/><path d="M-15 -48L0 -86L15 -48Z" fill="#FBE3CE"/><path d="M-5 -73L0 -86L5 -73Z" fill="#3b2a22"/><rect x="-15" y="-50" width="30" height="12" fill="#D9D4CC"/><rect x="-10" y="-34" width="6" height="82" rx="3" fill="#fff" opacity=".4"/>'],
      [206, 62, 10, '<circle r="44" fill="url(#tk4)"/><circle r="18" fill="#2F7E6B"/><circle r="18" fill="none" stroke="#1E5C4D" stroke-width="3"/><path d="M-32 -16A36 36 0 0 1 -6 -35" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".65"/>'],
      [366, 104, 16, '<rect x="-33" y="-47" width="66" height="94" rx="9" fill="url(#tk5)"/><rect x="-33" y="-47" width="13" height="94" rx="6" fill="#8E3558" opacity=".55"/><rect x="-12" y="-28" width="36" height="14" rx="5" fill="#fff"/><path d="M-10 4h30M-10 16h20" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/>'],
      [128, 186, 8, '<path d="M38 -16a22 18 0 0 1 0 34" fill="none" stroke="#E6DAC6" stroke-width="11"/><path d="M-36 -30H36V14A36 27 0 0 1 -36 14Z" fill="url(#tk6)"/><ellipse cx="0" cy="-30" rx="36" ry="8" fill="#8A5A3C"/><ellipse cx="0" cy="-30" rx="36" ry="8" fill="none" stroke="#FFFDF7" stroke-width="4"/><path d="M-24 -12V10" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>'],
      [312, 196, -8, '<path d="M0 -46L13 -15L46 -13L20 9L29 42L0 23L-29 42L-20 9L-46 -13L-13 -15Z" fill="url(#tk7)" stroke="url(#tk7)" stroke-width="8" stroke-linejoin="round"/><path d="M-6 -30L-13 -12L-30 -10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>']];
    function yer(e) { return "translate(" + e[0] + "px," + e[1] + "px) rotate(" + e[2] + "deg)"; }
    function yaz() { sayi.textContent = n < 5 ? tx.tidied + " \u2066" + n + " / 5\u2069" : tx.clean; }
    E.forEach(function (e, i) {
      var g = el("g", { "class": "esya", tabindex: 0, role: "button", "aria-label": tx.item + " " + (i + 1) }, s), a = el("g", { "class": "sal" }, g); g.style.transform = yer(e); a.style.animationDelay = "-" + i * .7 + "s"; a.innerHTML = '<circle r="58" fill="transparent"/>' + e[3];
      tus(g, function () {
        if (g.classList.contains("oldu")) return; g.classList.add("oldu"); g.style.transform = "translate(" + (92 + i * 64) + "px,226px) rotate(0deg)"; n++; yaz();
        if (n === 5) { setTimeout(function () { konfeti($(".kutu")); }, 550); setTimeout(function () { n = 0; [].forEach.call(s.children, function (c, j) { c.classList.remove("oldu"); c.style.transform = yer(E[j]); }); yaz(); }, 3400); }
      });
    });
    yaz();
  })();

  /* --- LiD Koçu --- */
  $$(".soru button").forEach(function (b) {
    b.addEventListener("click", function () { var d = b.hasAttribute("data-d"); b.classList.add(d ? "dogru" : "yanlis"); $(".soru output").textContent = d ? tx.right : tx.wrong; if (d) konfeti($(".soru")); });
  });
})();
