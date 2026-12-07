#!/usr/bin/env node
/* Yerleşke — tek dosyalık ÖNİZLEME üretici (geliştirme aracı; panel yüklemez).
   Kullanım:  node panel/yerleske/onizleme-uret.js [çıktı.html]
   tema.js + parcalar.js + yerleske.js dosyalarını ve ÖRNEK veriyi tek HTML'e gömer. */
'use strict';
const fs = require('fs'), path = require('path');
const dir = __dirname;
const out = process.argv[2] || path.join(dir, 'yerleske-onizleme.html');
const js = ['tema.js', 'parcalar.js', 'yerleske.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n;\n');

/* Örnek veri: 7 uygulama; seviye/durum/kamyon/konfeti çeşitliliği için elle seçildi */
const ORNEK = {
  apps: [
    { id: 'arrow', ad: 'Arrowtile', renk: '#3DD9B4', kurulu: 420, kurulum7: 38, crash: 0.62, anr: 0.12, satis7: true, yeniSurumGun: null },
    { id: 'bereket', ad: 'Bereket Çiftliği', renk: '#7AA2FF', kurulu: 64, kurulum7: 9, crash: 0.93, anr: 0.20, satis7: false, yeniSurumGun: 1 },
    { id: 'mozaik', ad: 'Mozaik Mantık', renk: '#FFB547', kurulu: null, kurulum7: null, crash: null, anr: null, satis7: false, yeniSurumGun: null },
    { id: 'zarfla', ad: 'Zarfla', renk: '#F27BBD', kurulu: 37, kurulum7: 4, crash: 0.48, anr: 0.61, satis7: false, yeniSurumGun: null },
    { id: 'lid', ad: 'LiD Koçu', renk: '#B49BFF', kurulu: 26, kurulum7: 12, crash: 0.31, anr: 0.09, satis7: true, yeniSurumGun: null },
    { id: 'miyo', ad: 'Miyo', renk: '#FF9A5C', kurulu: 9, kurulum7: 0, crash: 0.22, anr: 0.05, satis7: false, yeniSurumGun: null },
    { id: 'tidy', ad: 'Tidy Nook', renk: '#5CD6FF', kurulu: 6, kurulum7: 2, crash: null, anr: null, satis7: false, yeniSurumGun: null }
  ],
  hazine: { tutar: 18450, para: 'TRY' },
  /* Zamanname (Matbaa): tik28 -> bina seviyesi (30/300/3000), tik1>0 -> baski makinesi + ucan kagit */
  site: { var: true, tik7: 412, tik28: 1560, tik1: 63, adToplam: 0, adPara: null },
  /* YouTube (Stüdyo): abone -> seviye (1 / 100 / 1000), izlenme7 -> plaket, yeniGun<=2 -> REC ışığı yanıp söner.
     Önizlemede adres parçasıyla değişir: #abone=150  #yeni=9 (canlı değil)  #insaat (abone 0)  #ytyok (stüdyo çizilmez) */
  yt: { var: true, abone: 15, izlenme7: 2150, yeniGun: 1 }
};

const html = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#2A2526">
<title>Yerleşke — önizleme</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@600;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#2A2526;color:#E9EDF5;font-family:'Nunito',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
body{padding:16px max(16px,env(safe-area-inset-right)) 28px max(16px,env(safe-area-inset-left))}
.w{max-width:760px;margin:0 auto}
h1{font:600 20px 'Fredoka','Nunito',sans-serif;margin:4px 0 4px}
.sub{font-size:12px;color:#A39A96;font-weight:600;margin-bottom:12px;line-height:1.45}
.rozet{display:inline-block;background:#FFB020;color:#2A1B00;font-weight:800;font-size:12px;padding:4px 10px;border-radius:999px;margin-bottom:10px}
.card{background:#352F30;border:1px solid #4A4244;border-radius:16px;padding:12px;margin-bottom:12px}
.bas{display:flex;align-items:center;gap:8px;justify-content:space-between;margin-bottom:10px}
.bas b{font:600 16px 'Fredoka','Nunito',sans-serif}
.bas small{color:#A39A96;font-size:12px;font-weight:600}
.seg{display:flex;background:#2A2526;border:1px solid #4A4244;border-radius:10px;padding:3px}
.seg button{white-space:nowrap;border:0;background:none;color:#A39A96;font:700 13px 'Nunito',sans-serif;padding:7px 9px;border-radius:7px;cursor:pointer;min-height:36px}
.seg button.on{background:#3A3335;color:#E9EDF5}
.lej{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12px;font-weight:700;color:#A39A96;margin-top:10px}
.lej span b{margin-right:4px}
.msg{font-size:12px;color:#A39A96;margin-top:8px;min-height:16px;font-weight:600}
</style></head><body><div class="w">
<span class="rozet">Örnek veri — önizleme</span>
<h1>Yerleşke</h1>
<p class="sub">Panelin Genel ekranının en üstünde görünecek kampüs. Aşağıdaki veriler uydurmadır; gerçek panelde veriler günlük olarak otomatik gelir. Fabrikaya dokununca ilgili uygulama, merkeze dokununca Gelir ekranı açılır (önizlemede yalnızca mesaj gösterilir).</p>
<div class="card">
  <div class="bas"><div><b>Yerleşke</b> <small id="ozet"></small></div>
  <div class="seg" role="group" aria-label="Gündüz veya gece"><button id="bg" class="on" type="button">Gündüz</button><button id="bn" type="button">Gece</button><button id="by" type="button" title="Önizleme: 10 Kasım yarıya inmiş bayrak">10 Kas.</button></div></div>
  <div id="kap"></div>
  <div class="lej"><span><b style="color:#2ED3A0">●✓</b>iyi</span><span><b style="color:#FFB020">▲!</b>sınıra yakın</span><span><b style="color:#FF5C6C">■✕</b>sorun (tamirci çalışıyor)</span><span><b style="color:#9AA3B5">●…</b>veri yok</span><span>🏗 yapım aşaması = henüz veri yok</span></div>
  <div class="msg" id="msg"></div>
</div></div>
<script>
${js}
;(function(){
  var veri=${JSON.stringify(ORNEK)};
  (function(){var h=location.hash||'',m;
    if((m=/abone=(\\d+)/.exec(h)))veri.yt.abone=+m[1];
    if((m=/yeni=(\\d+)/.exec(h)))veri.yt.yeniGun=+m[1];
    if(/insaat/.test(h))veri.yt.abone=0;
    if(/ytyok/.test(h))veri.yt=null;
    if(/sitesiz/.test(h))veri.site=null;
    if((m=/arrow=(\\d+)/.exec(h)))veri.apps[0].kurulu=+m[1];   // Arrowtile bina seviyesini denemek için
  })();
  var kap=document.getElementById('kap'),msg=document.getElementById('msg'),ozet=document.getElementById('ozet');
  var saat=new Date().getHours();
  var inst=Yerleske.goster(kap,veri,{
    ozet:ozet,rozet:'Örnek veri — önizleme',gece:(saat<6||saat>=18),
    uygulamayaGit:function(id){msg.textContent='Dokunuldu: '+id+' → Uygulamalar ekranı açılacak.'},
    siteyeGit:function(){msg.textContent='Dokunuldu: Matbaa → Zamanname (site) ekranı açılacak.'},
    kanalaGit:function(){msg.textContent='Dokunuldu: Stüdyo → YouTube kanalı ekranı açılacak.'},
    gelireGit:function(){msg.textContent='Dokunuldu: Hazine → Gelir ekranı açılacak.'}
  });
  function sec(g){document.getElementById('bg').classList.toggle('on',!g);document.getElementById('bn').classList.toggle('on',g);inst.gece(g)}
  document.getElementById('bg').onclick=function(){sec(false)};
  document.getElementById('bn').onclick=function(){sec(true)};
  sec(saat<6||saat>=18);
  var yari=/10kasim/i.test(location.hash||'');
  function yarisec(v){yari=v;document.getElementById('by').classList.toggle('on',v);inst.yariDirek(v?true:null)}
  document.getElementById('by').onclick=function(){yarisec(!yari)};
  if(yari)yarisec(true);
  window.__inst=inst;
})();
</script></body></html>`;
fs.writeFileSync(out, html);
console.log('yazıldı:', out, Math.round(html.length / 1024) + ' KB');
