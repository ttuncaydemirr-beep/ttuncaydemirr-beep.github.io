/* Oyun dünyaları: her sahnenin oyuncağı. Veri toplamaz, hiçbir şey kaydetmez. Metinler sayfadaki #w-metin içinden gelir. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); }, NS = "http://www.w3.org/2000/svg";
  var tx = {}; try { tx = JSON.parse($("#w-metin").textContent); } catch (e) { return; }
  var az = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
  var KONF = ["#FF9478", "#5FE0CC", "#F3A9C6", "#FBF5EA", "#9BE08A"];
  function el(n, o, p) { var e = document.createElementNS(NS, n); for (var k in o) e.setAttribute(k, o[k]); if (p) p.append(e); return e; }
  function tus(g, f) { g.addEventListener("click", f); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); }
  function konfeti(h) {
    if (az || !h.animate) return;
    for (var i = 0; i < 46; i++) (function (i) {
      var c = document.createElement("i"); c.className = "konfeti"; c.style.background = KONF[i % 5]; c.style.borderRadius = i % 2 ? "50%" : "3px"; h.append(c);
      var a = Math.random() * 6.3, u = 110 + Math.random() * 190, x = Math.cos(a) * u, y = Math.sin(a) * u;
      c.animate([{ transform: "none" }, { transform: "translate(" + x + "px," + y + "px) rotate(400deg)", opacity: 1, offset: .6 }, { transform: "translate(" + x + "px," + (y + 170) + "px) rotate(700deg)", opacity: 0 }],
        { duration: 1500, easing: "cubic-bezier(.1,.8,.4,1)" }).onfinish = function () { c.remove(); };
    })(i);
  }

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
        var b = el("g", {}, g); el("path", { d: "M-2 -21L23 0L-2 21Z", transform: "translate(" + hx + " " + hy + ") rotate(" + Math.atan2(o.y[1], o.y[0]) * 180 / Math.PI + ")", style: "fill:" + r + ";stroke:" + r + ";stroke-width:9" }, b);
        function yuru(f, sure, geri, bitti) {
          var z = { duration: sure, easing: geri ? "ease-out" : "cubic-bezier(.5,0,.9,.6)", fill: geri ? "none" : "forwards" }, k = f.map(function (v) { return { strokeDashoffset: -v }; });
          gl.animate(k, z); gv.animate(k, z); b.animate(f.map(function (v) { return { transform: "translate(" + o.y[0] * v + "px," + o.y[1] * v + "px)" }; }), z).onfinish = bitti || null;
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

  /* --- Miyo --- */
  (function () {
    var k = $(".kedi"); if (!k) return; var gz = document.querySelectorAll(".bebek"), mz, gorunur = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { gorunur = e[0].isIntersecting; }).observe(k);
    function bak(e) {
      if (!gorunur) return; var r = k.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .42), u = Math.hypot(dx, dy) || 1, m = Math.min(1, u / 160);
      gz.forEach(function (b) { b.style.transform = "translate(" + dx / u * 24 * m + "px," + dy / u * 20 * m + "px)"; });
    }
    addEventListener("pointermove", bak, { passive: true }); addEventListener("pointerdown", bak, { passive: true });
    k.addEventListener("click", function () { k.classList.remove("ses"); void k.offsetWidth; k.classList.add("ses"); clearTimeout(mz); mz = setTimeout(function () { k.classList.remove("ses"); }, 1300); });
  })();

  /* --- Zarfla --- */
  (function () {
    var z = $(".zarf"); if (!z) return; var k = $(".zarfk"), t;
    function ac(a) { z.classList.toggle("acik", a); z.setAttribute("aria-expanded", a); }
    z.addEventListener("click", function () { clearTimeout(t); ac(!z.classList.contains("acik")); });
    if (!k) return;
    k.querySelectorAll(".tur").forEach(function (b) { b.addEventListener("click", function () {
      var bekle = z.classList.contains("acik") && !az ? 900 : 0; clearTimeout(t); ac(false);
      k.querySelectorAll(".tur").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      t = setTimeout(function () {
        k.className = "zarfk t-" + b.dataset.t; z.querySelector("bdi").textContent = b.dataset.ad; z.querySelector(".ad-tur").textContent = b.textContent;
        t = setTimeout(function () { ac(true); }, az ? 0 : 420);
      }, bekle);
    }); });
  })();

  /* --- Tidy Nook --- */
  (function () {
    var s = $("#esyalar"); if (!s) return; var sayi = $("#kutusay"), n = 0;
    var E = [[70, 95, -14, '<rect x="-15" y="-52" width="30" height="104" rx="8" fill="#F2785C"/><path d="M-15 -52L0 -84L15 -52Z" fill="#FBE3CE"/>'], [215, 58, 10, '<circle r="42" fill="#7FD1B9"/><circle r="17" fill="#5FAF98"/>'],
      [362, 100, 16, '<rect x="-32" y="-46" width="64" height="92" rx="9" fill="#C2557A"/><rect x="-19" y="-28" width="38" height="13" rx="5" fill="#fff"/>'], [130, 190, 8, '<path d="M-35 -30H35V16A35 26 0 0 1 -35 16Z" fill="#FBF5EA"/><path d="M35 -18a21 17 0 0 1 0 34" fill="none" stroke="#FBF5EA" stroke-width="10"/>'],
      [310, 195, -8, '<path d="M0 -46L13 -15L46 -13L20 9L29 42L0 23L-29 42L-20 9L-46 -13L-13 -15Z" fill="#FFB9A3"/>']];
    function yer(e) { return "translate(" + e[0] + "px," + e[1] + "px) rotate(" + e[2] + "deg)"; }
    function yaz() { sayi.textContent = n < 5 ? tx.tidied + " \u2066" + n + " / 5\u2069" : tx.clean; }
    el("path", { d: "M50 250H390L372 400A16 16 0 0 1 356 414H84A16 16 0 0 1 68 400Z", fill: "#7B4A33" }, s); var kt = el("g", {}, s);
    E.forEach(function (e, i) {
      var g = el("g", { "class": "esya", tabindex: 0, role: "button", "aria-label": tx.item + " " + (i + 1) }, kt), a = el("g", { "class": "sal" }, g); g.style.transform = yer(e); a.style.animationDelay = "-" + i * .7 + "s"; a.innerHTML = '<circle r="58" fill="transparent"/>' + e[3];
      tus(g, function () {
        if (g.classList.contains("oldu")) return; g.classList.add("oldu"); g.style.transform = "translate(" + (92 + i * 64) + "px,252px) rotate(0deg)"; n++; yaz();
        if (n === 5) { setTimeout(function () { konfeti($(".kutu")); }, 550); setTimeout(function () { n = 0; [].forEach.call(kt.children, function (c, j) { c.classList.remove("oldu"); c.style.transform = yer(E[j]); }); yaz(); }, 3400); }
      });
    });
    el("path", { d: "M40 272H400L380 408A18 18 0 0 1 362 424H78A18 18 0 0 1 60 408Z", fill: "#D79A6B" }, s); el("rect", { x: 196, y: 272, width: 48, height: 152, fill: "#FBE3CE" }, s); el("rect", { x: 28, y: 258, width: 384, height: 32, rx: 10, fill: "#E8B084" }, s); yaz();
  })();

  /* --- LiD Koçu: Almanca soru, seçilen dilde çeviri; doğru cevapta uygulamadaki ücretsiz açıklama görünür --- */
  (function () {
    var k = $("#lidk"); if (!k) return;
    var V = JSON.parse($("#lid-veri").textContent), n = 0, bitti = false, dil = k.querySelector('.ld[aria-pressed="true"]').dataset.l;
    var bas = k.querySelector("h2"), cev = k.querySelector(".cev"), sik = k.querySelectorAll(".sik"), out = k.querySelector("output"), ileri = k.querySelector(".ileri");
    function acikla() { out.lang = dil; out.dir = "auto"; out.textContent = V.q[n].t[dil].x; }
    function yaz() {
      var q = V.q[n], t = q.t[dil];
      k.querySelector(".say").textContent = (n + 1) + " / " + V.q.length; bas.textContent = q.de; cev.textContent = t.q || ""; cev.lang = dil;
      sik.forEach(function (b, i) { b.firstChild.textContent = q.o[i]; var c = b.lastChild; c.textContent = t.o && t.o[i] !== q.o[i] ? t.o[i] : ""; c.lang = dil; c.dir = "auto"; });
      if (bitti) acikla();
    }
    k.querySelectorAll(".ld").forEach(function (b) { b.addEventListener("click", function () {
      dil = b.dataset.l; k.querySelectorAll(".ld").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); if (!bitti) out.textContent = ""; yaz(); }); });
    sik.forEach(function (b, i) { b.addEventListener("click", function () {
      if (bitti) return;
      if (i === V.q[n].c) { bitti = true; b.classList.add("dogru"); acikla(); konfeti(k); }
      else { b.classList.add("yanlis"); out.removeAttribute("lang"); out.textContent = tx.wrong; }
    }); });
    ileri.addEventListener("click", function () {
      n = (n + 1) % V.q.length; bitti = false; out.textContent = ""; sik.forEach(function (b) { b.classList.remove("dogru", "yanlis"); }); yaz(); sik[0].focus({ preventScroll: true });
    });
    yaz();
  })();
})();
