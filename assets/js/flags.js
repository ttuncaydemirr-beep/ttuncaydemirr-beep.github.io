/* Dalgalanan bayraklar. 10 Kasım'da (İstanbul saatiyle) bayraklar yarıya iner.
   Önizleme: adrese ?yarim=1 eklenirse yarıya inmiş hali görünür. */
(function () {
  "use strict";
  var RED = "#E30A17";

  // Türk Bayrağı Kanunu ölçüleri (G = yükseklik): uzunluk 1,5G; dış daire merkezi 0,5G, çapı 0,5G;
  // iç daire merkezi dış merkezden 1/16G ileride, çapı 0,4G; yıldız dairesi iç daireden 1/3G uzakta, çapı 0,25G.
  function drawTurkish(ctx, w, h) {
    var G = h;
    ctx.fillStyle = RED; ctx.fillRect(0, 0, w, h);
    var cy = G / 2, ox = 0.5 * G, ix = ox + G / 16;
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(ox, cy, 0.25 * G, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = RED;
    ctx.beginPath(); ctx.arc(ix, cy, 0.2 * G, 0, Math.PI * 2); ctx.fill();
    var sx = ix - 0.2 * G + G / 3 + 0.125 * G, R = 0.125 * G, r = R * 0.382;
    ctx.fillStyle = "#fff"; ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = Math.PI + i * Math.PI / 5;           // bir köşe göndere doğru
      var rr = i % 2 ? r : R;
      ctx.lineTo(sx + rr * Math.cos(a), cy + rr * Math.sin(a));
    }
    ctx.closePath(); ctx.fill();
  }

  function drawStudio(ctx, w, h) {
    var g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#5B3873"); g.addColorStop(1, "#3B2149");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // logo: D harfi ve ortasında nokta, bayrağın ortasında
    var s = h * 0.7, x = (w - s) / 2 - h * 0.04, y = (h - s) / 2;
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 64, s / 64);
    ctx.strokeStyle = "#F6F4F7"; ctx.lineWidth = 6; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(20, 16); ctx.lineTo(32, 16);
    ctx.bezierCurveTo(42, 16, 49, 22.6, 49, 32); ctx.bezierCurveTo(49, 41.4, 42, 48, 32, 48);
    ctx.lineTo(20, 48); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = "#C9A0E8"; ctx.beginPath(); ctx.arc(33, 32, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function isNov10() {
    if (/[?&]yarim=1/.test(location.search)) return true;
    try {
      var p = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", month: "2-digit", day: "2-digit" }).format(new Date());
      return p === "11-10";
    } catch (e) { var d = new Date(); return d.getMonth() === 10 && d.getDate() === 10; }
  }

  function Flag(canvas, painter, phase) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = canvas.clientWidth, H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    var ctx = canvas.getContext("2d"); ctx.scale(dpr, dpr);
    var fw = W * 0.86, fh = fw / 1.5;                 // dalga için kenarda boşluk
    var off = document.createElement("canvas"); off.width = fw * dpr; off.height = fh * dpr;
    var oc = off.getContext("2d"); oc.scale(dpr, dpr); painter(oc, fw, fh);
    var top = (H - fh) / 2, strip = 2;
    this.draw = function (t) {
      ctx.clearRect(0, 0, W, H);
      for (var x = 0; x < fw; x += strip) {
        var k = x / fw;                                // gönderden uzaklaştıkça dalga büyür
        var ang = k * 5.2 - t * 3.1 + phase;
        var dy = Math.sin(ang) * fh * 0.07 * k;
        var shade = Math.cos(ang) * 0.16 * Math.min(1, k * 3);
        ctx.drawImage(off, x * dpr, 0, strip * dpr, fh * dpr, x, top + dy, strip + 0.6, fh);
        if (shade > 0) { ctx.fillStyle = "rgba(255,255,255," + shade * 0.6 + ")"; }
        else { ctx.fillStyle = "rgba(0,0,0," + (-shade) + ")"; }
        ctx.fillRect(x, top + dy, strip + 0.6, fh);
      }
    };
  }

  function init() {
    var box = document.querySelector(".flags");
    if (!box) return;
    var half = isNov10();
    if (half) { box.classList.add("flags--half"); var n = document.querySelector(".nov10"); if (n) n.hidden = false; }
    var cans = box.querySelectorAll("canvas[data-flag]"), flags = [];
    cans.forEach(function (c, i) {
      flags.push(new Flag(c, c.dataset.flag === "tr" ? drawTurkish : drawStudio, i * 1.7));
    });
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { flags.forEach(function (f) { f.draw(0.6); }); return; }
    var visible = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(box);
    function loop(ms) { if (visible && !document.hidden) flags.forEach(function (f) { f.draw(ms / 1000); }); requestAnimationFrame(loop); }
    requestAnimationFrame(loop);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(init); else window.addEventListener("load", init);
})();
