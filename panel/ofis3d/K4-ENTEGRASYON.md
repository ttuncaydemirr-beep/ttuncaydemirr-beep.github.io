# K4 — tam 3D modül / ara teslim
GM-1320–1321 • 25 Aralık 2026

- `sokak3d.js`: mevcut yerel MIT Three.js r160 ile ESM. `window.Sokak3D.goster(kap,veri,ortak)` → `guncelle(veri)`, `yokEt()`. Panel kodu değişmedi.
- `onizleme.html`: yalnız sentetik veri; 12 örnek proje, iki medya odası ve YAKINDA; panel veya dış ağ bağlantısı yok. Önceki `index.html`/sahne.js korunuyor.
- Gerçek giriş: `veri.apps` kimlikleri, kurulum, sürüm, kalite ve satış; varsa `veri.canli` öncelikli, yoksa Yerleske.ESLE veya aynı eşikler. Zamanname, kanal, Hazine; 11 üst galeri ekip alanı. Ek kayıtlar için opsiyonel `veri.projeler` (id, ad); üye projesi kimlikleri mevcut apps ile eşleşmeli. Panelin güncel modeldenVeri() yalnız M.apps döndürdüğü için paket dışı proje listesinin Claude entegrasyonunda sağlanması gerekiyor; uydurma canlı odalar eklenmedi.
- Görsel: cam çatı, ahşap/taş, Boğaz yüzeyi, CEO/GM, iki sekreter, üç bayrak, çay/dinlenme/balkon. 12 temel yetişkin figür, mobil 8; ek olay figürleri sınırlandırıldı. Tüm CEO dışı figürler kadın. İstanbul zaman dilimi, 10 Kasım yarıya indirme.
- Entegrasyon örneği:
  ```js
  await import('./ofis3d/sokak3d.js');
  try { ornek=window.Sokak3D.goster(kap,veri,ortak); }
  catch(e) { /* mevcut 2D sahneye dön */ }
  ```
- Test: `node --check sokak3d.js`; `node tests/sokak3d-check.mjs` (önceden mevcut @napi-rs/canvas, gerçek Three.js geometrisi, sahte WebGL renderer) geçti. Dinamik odalar, 11 ekip, dört olay, zaman, yön değişimi, DPR 2→1.5, sekme/ekran dışı duraklama, azaltılmış hareket, veri güncelleme, yaşam döngüsü doğrulandı.
- **Ara teslim, nihai kabul değil.** Gerçek GPU/Chrome/iPhone Safari görsel netliği, FPS, dokunma erişilebilirliği ve kamera kompozisyonu cihazda henüz doğrulanmadı. Claude ekran görüntüsü ve entegrasyon denetimi; bunlardan sonra görsel düzeltme ve final. Ücret/Actions/derleme/yayın/main değişikliği yok.
