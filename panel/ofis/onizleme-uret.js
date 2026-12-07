#!/usr/bin/env node
/* Demir Games Studio Ofisi — tek dosyalık ÖNİZLEME üretici (geliştirme aracı; panel yüklemez).
   Kullanım:  node panel/ofis/onizleme-uret.js [çıktı.html]
   Yerleşke (eşikler için) + ofis dosyalarını ve ÖRNEK veriyi tek HTML'e gömer.
   Düğmeler: Yoğun gün / Sakin gün (veriye bağlı canlılığı karşılaştırmak için), Gündüz / Akşam / Gece. */
'use strict';
const fs = require('fs'), path = require('path');
const dir = __dirname, yr = path.join(dir, '..', 'yerleske');
const out = process.argv[2] || path.join(dir, 'ofis-onizleme.html');
const js = [path.join(yr, 'tema.js'), path.join(yr, 'parcalar.js'), path.join(yr, 'yerleske.js')]
  .concat(['parcalar.js', 'tema.js', 'sahne.js', 'hareket.js', 'ofis.js'].map(f => path.join(dir, f)))
  .map(f => fs.readFileSync(f, 'utf8')).join('\n;\n');

/* Yoğun gün: kalabalık odalar, iki yeni sürüm, iki sorunlu uygulama, üç satış */
const YOGUN = {
  apps: [
    { id: 'arrow', ad: 'Arrowtile', kurulu: 420, kurulum7: 38, crash: 0.62, anr: 0.12, satis7: true, yeniSurumGun: 1 },
    { id: 'bereket', ad: 'Bereket Çiftliği', kurulu: 64, kurulum7: 9, crash: 1.42, anr: 0.20, satis7: false, yeniSurumGun: null },
    { id: 'mozaik', ad: 'Mozaik Mantık', kurulu: null, kurulum7: null, crash: null, anr: null, satis7: false, yeniSurumGun: null },
    { id: 'zarfla', ad: 'Zarfla', kurulu: 37, kurulum7: 4, crash: 0.48, anr: 0.61, satis7: true, yeniSurumGun: null },
    { id: 'lid', ad: 'LiD Koçu', kurulu: 26, kurulum7: 12, crash: 0.31, anr: 0.09, satis7: true, yeniSurumGun: null },
    { id: 'miyo', ad: 'Miyo', kurulu: 9, kurulum7: 0, crash: 0.22, anr: 0.05, satis7: false, yeniSurumGun: 0 },
    { id: 'tidynook', ad: 'Tidy Nook', kurulu: 6, kurulum7: 2, crash: null, anr: null, satis7: false, yeniSurumGun: null }
  ],
  hazine: { tutar: 18450, para: 'TRY' },
  site: { var: true, tik7: 412, tik28: 1560, tik1: 63 },
  yt: { var: true, abone: 15, izlenme7: 2150, yeniGun: 1 }
};
/* Sakin gün: aynı uygulamalar, az kurulum, sorun/sürüm/satış yok */
const SAKIN = JSON.parse(JSON.stringify(YOGUN));
SAKIN.apps.forEach(a => { if (a.kurulu != null) a.kurulu = Math.min(a.kurulu, 3); a.crash = a.crash == null ? null : .2; a.anr = a.anr == null ? null : .05; a.satis7 = false; a.yeniSurumGun = null; });

const html = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#2A2526">
<title>Ofis — veriye bağlı canlılık (önizleme)</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Anton&family=Crimson+Text:wght@700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#2A2526;color:#F4E8D4;font-family:'Fredoka','Nunito',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
body{padding:14px max(12px,env(safe-area-inset-right)) 28px max(12px,env(safe-area-inset-left))}
.w{max-width:1200px;margin:0 auto}
h1{font-size:18px;margin:2px 0 4px}
.rz{display:inline-block;font-size:12px;background:#7A1F3D;color:#F4E8D4;border-radius:999px;padding:2px 10px;margin-left:6px;vertical-align:2px}
.alt{font-size:13px;opacity:.85;margin-bottom:10px}
.bar{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}
.seg{display:inline-flex;border:1px solid #6A4A50;border-radius:12px;overflow:hidden}
.seg button{font:inherit;font-size:14px;padding:9px 14px;min-height:44px;background:#3A2E30;color:#F4E8D4;border:0;cursor:pointer}
.seg button.on{background:#F4E8D4;color:#7A1F3D;font-weight:700}
.lej{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;margin-top:12px;font-size:13.5px}
.lej div{background:#3A2E30;border-radius:10px;padding:9px 11px;line-height:1.35}
.lej b{color:#FFD9A0}
.msg{margin-top:10px;font-size:13px;min-height:18px;color:#FFD9A0}
</style></head><body><div class="w">
<h1>Demir Games Studio Ofisi <span class="rz">Örnek veri — önizleme</span></h1>
<p class="alt">Ofis artık uygulamaların verisine göre canlanıyor. Düğmelerle "yoğun" ve "sakin" bir günü karşılaştırın.</p>
<div class="bar">
  <div class="seg" role="group" aria-label="Örnek gün"><button id="dy" class="on" type="button">Yoğun gün</button><button id="ds" type="button">Sakin gün</button></div>
  <div class="seg" role="group" aria-label="Vakit"><button data-v="gunduz" type="button">Gündüz</button><button data-v="aksam" type="button">Akşam</button><button data-v="gece" type="button">Gece</button></div>
</div>
<div id="kap"></div>
<div class="lej">
  <div><b>Kalabalık</b> — kurulum arttıkça o odada dolaşan kişi artar (Arrowtile en kalabalık).</div>
  <div><b>Yeni sürüm</b> — son 3 günde sürüm çıktıysa odanın üstünde balonlu pankart ve konfeti (Arrowtile, Miyo).</div>
  <div><b>Tamirci</b> — çökme sınırı aşılınca Teknik Destek'ten baretli tamirci gelir, lamba yanıp söner (Bereket, Zarfla).</div>
  <div><b>Kurye</b> — son 7 günde satış olduysa kurye para çantasıyla Hazine'ye koşar (Arrowtile, Zarfla, LiD Koçu).</div>
</div>
<div class="msg" id="msg"></div>
</div>
<script>
${js}
;(function(){
  var V={yogun:${JSON.stringify(YOGUN)},sakin:${JSON.stringify(SAKIN)}};
  var kap=document.getElementById('kap'),msg=document.getElementById('msg'),gun='yogun',vakit=null;
  var ayar={
    uygulamayaGit:function(id){msg.textContent='Dokunuldu: '+id+' → panelde o uygulamanın sayfası açılır.'},
    siteyeGit:function(){msg.textContent='Dokunuldu: Zamanname → site sayfası açılır.'},
    kanalaGit:function(){msg.textContent='Dokunuldu: Fındık → YouTube kanalı sayfası açılır.'},
    gelireGit:function(){msg.textContent='Dokunuldu: Hazine → gelir sayfası açılır.'}
  };
  function ciz(){var v=JSON.parse(JSON.stringify(V[gun]));v._v=vakit;ayar.vakit=vakit||undefined;Ofis.goster(kap,v,ayar);}
  document.getElementById('dy').onclick=function(){gun='yogun';this.classList.add('on');document.getElementById('ds').classList.remove('on');ciz()};
  document.getElementById('ds').onclick=function(){gun='sakin';this.classList.add('on');document.getElementById('dy').classList.remove('on');ciz()};
  var vb=document.querySelectorAll('[data-v]');
  function vsec(x){vakit=x;for(var i=0;i<vb.length;i++)vb[i].classList.toggle('on',vb[i].getAttribute('data-v')===x);ciz()}
  for(var i=0;i<vb.length;i++)vb[i].onclick=function(){vsec(this.getAttribute('data-v'))};
  var m=/vakit=(gunduz|aksam|gece)/.exec(location.search+location.hash);
  if(/sakin/.test(location.hash)){gun='sakin';document.getElementById('ds').classList.add('on');document.getElementById('dy').classList.remove('on')}
  vsec(m?m[1]:Ofis.simdi({}).vakit);
  window.__kap=kap;
})();
</script></body></html>`;
fs.writeFileSync(out, html);
console.log('yazıldı:', out, Math.round(html.length / 1024) + ' KB');
