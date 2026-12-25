# K4 Ofis Sokağı — gerçek karakterli sürüm (GM-1599, 26 Aralık 2026)

Başlangıç: ChatGPT `codex/ofis-3d-k4` 16ddf6d. Bu dal: `sohbet/ofis-3d-k4` (Claude).
- `sokak3d.js` sahne, `sokak-insan.js` çalışanlar (ortak3d/insan3d), `kalite3d.js` ışık ve görüntü işleme. Tek three kopyası: `../ortak3d/vendor`.
- Arayüz: `window.Sokak3D.goster(kap, veri, ortak)` → `guncelle(veri)`, `yokEt()`, `duraklat(on)`, `vakit()`, `gorunum(id)`, `durum`.
- İnsanlar: 12 örnek projeyle masaüstü 71, telefon 48 kişi; CEO tek erkek, iki sekreter (biri sarışın), Genel Müdür, koridorda tek yönlü yürüyüş turu, sohbet edenler, oda ve galeri çalışanları.
- Veri: kurulum → odada kalabalık, yeni sürüm → pankart + konfeti, çökme → "! HATA" + teknik destek, satış → "₺ SATIŞ" + Hazine'ye yürüyen. 10 Kasım'da bayraklar yarıya iner.
- Panel: Genel'de önce 2D ofis görünür, 3D arkadan yüklenip yerine geçer; açılamazsa 2D kalır. Kapatma: `#sokak=kapali`, açma: `#sokak=acik`.
- Denendi (Chromium, yazılımsal WebGL): telefon ve masaüstü boyutu, sekme değişince durma, K6 aç/kapat, oda kartından uygulamaya geçiş.
- **Denenmedi:** gerçek iPhone hızı (FPS), ısınma, dokunma hissi. Karakterlerin üçüncü taraf paket lisans manifesti bağımsız doğrulanmadı. Bu yüzden nihai kabul değil.
- Bilinen: hızlı satış yürüyüşünde ayak hafif kayabilir; geçici DGS bayrağı.
