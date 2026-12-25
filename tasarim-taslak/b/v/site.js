/* Tema düğmesi (açık/koyu; seçim tarayıcıda "dgs-theme" adıyla saklanır; ilk açılışta sistem ayarı izlenir)
   ve dil menüsünü dışarı tıklayınca kapatma. Sayfa başındaki küçük betik kayıtlı temayı boyamadan önce uygular. */
(function () {
  var r = document.documentElement;
  function cur() { return r.getAttribute("data-theme") || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); }
  document.querySelectorAll(".theme-btn").forEach(function (b) {
    b.setAttribute("aria-pressed", cur() === "dark" ? "true" : "false");
    b.addEventListener("click", function () {
      var nx = cur() === "dark" ? "light" : "dark";
      r.setAttribute("data-theme", nx);
      b.setAttribute("aria-pressed", nx === "dark" ? "true" : "false");
      try { localStorage.setItem("dgs-theme", nx); } catch (e) {}
    });
  });
  document.addEventListener("click", function (e) {
    document.querySelectorAll("details.langs[open]").forEach(function (d) { if (!d.contains(e.target)) d.removeAttribute("open"); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") document.querySelectorAll("details.langs[open]").forEach(function (d) { d.removeAttribute("open"); });
  });
})();
