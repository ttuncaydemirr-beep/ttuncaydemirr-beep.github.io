# Yerleşke — şirket kampüsü ekranı

Genel ekranın en üstündeki katlanır kart. Play Paneli'nin gerçek verisinden (kurulum, kalite, sürüm, gelir) beslenen izometrik, çizgi film tarzı bir kampüs çizer. Veri kodda **gömülü değildir**; panel yüklendikten sonra çalışma anında gelir.

## Dosyalar

| Dosya | Görevi |
|---|---|
| `tema.js` | **Tek nesne**: renkler, ölçüler, süreler, eşikler, gündüz/gece paletleri, mevsimler. Görünümü değiştirmek için çoğu zaman yalnızca burası düzenlenir. |
| `parcalar.js` | Her çizim parçası saf fonksiyondur: `(palet, seçenekler) → SVG metni` (zemin, yol, konveyör, HQ, kasa, fabrika 1–4, inşaat alanı, baca/duman, durum işareti, işçi, kamyon, tamirci, kıvılcım, konfeti, ağaç, lamba, çit, bulut, etiket). |
| `yerleske.js` | Motor: **veri→görsel eşleme tablosu (`ESLE`)**, ızgara yerleşimi, yol ağı, derinlik sıralaması, dokunma, kaydırma/yakınlaştırma, duraklatma. |
| `onizleme-uret.js` | Geliştirme aracı: `node panel/yerleske/onizleme-uret.js çıktı.html` → tek dosyalık, örnek veriyle önizleme. Panel bunu yüklemez. |

`index.html` yalnızca kartı, üç `<script src>` satırını ve `renderYerleske()` çağrısını içerir.

## Veri nasıl görsele dönüşür? (hepsi `yerleske.js` başındaki `ESLE`)

* Fabrika boyu: aktif cihaz sayısı. `<10` seviye 1, `<100` 2, `<1000` 3, `≥1000` 4 (`tema.seviye.esikler`). Hiç veri yoksa inşaat alanı.
* Baca dumanı: son 7 günlük kurulum toplamı. 0 ise duman yok; parçacık sayısı `tema.esle.dumanEsik`, hız `dumanSure*`.
* Durum işareti: çökme >%1,09 veya ANR >%0,47 kırmızı kare ✕ (+ tamirci ve kıvılcım); sınırın %75'i ve üstü sarı üçgen !; altı yeşil daire ✓; veri yok gri ….
* İşçi sayısı: `round(sqrt(aktif cihaz)/2)`, en çok 5.
* Kamyon: veri ekseninin son 7 gününde satış varsa.
* Konfeti ve bayrak: en yeni sürüm son 3 gün içinde ilk kez göründüyse.
* Hazine: toplam net gelir (TRY), yoksa "—".
* Gündüz 06–18, aksi gece (cihaz saati).

## Nasıl eklenir?

**Yeni bina seviyesi (ör. 5):** `tema.js` → `seviye.olcu` dizisine bir satır ve `seviye.esikler`'e yeni eşik. `parcalar.js` → `fabrika()` içindeki `if (L === 1) … else` zincirine yeni bir dal ekle (`kutu`, `catiBesik`, `baca`, `pencere` parçalarını kullan; `bacalar` ve `ust` değerlerini döndür). Başka dosya gerekmez.

**Yeni çevre parçası (prop):** `parcalar.js` → yeni fonksiyon (ör. `bank(C,o)`), dışa açılan nesneye ekle. `yerleske.js` → "çevre" bölümünde (`props` / `put(derinlik, svg)`) çağır. Derinlik anahtarı `gx+gy` olmalı.

**Yeni mevsim:** `tema.js` → `sezonlar` içine `{ cimA, cimB, yaprakA, yaprakB, cicek, toprak }` gibi yalnızca değişen renkleri yaz; `sezon: 'adi'` yap. Tarihe göre otomatik için `sezonOtomatik: true`. Kar için `kar: true` (ağaç tepelerine kar eklenir).

**Yeni animasyon:** `yerleske.js` → `stil()` içine `@keyframes` + sınıf ekle (yalnızca `transform` / `opacity`; konveyör istisnadır), süreyi `tema.zaman`'a yaz; `parcalar.js`'de ilgili SVG grubuna sınıfı ver. Hareketli grupta iç içe `<g>` kullan: dışta `transform` özniteliği (konum), içte CSS animasyonu.

**Eşik/eşleme değişikliği:** sayılar `tema.esle`, kurallar `ESLE`.

## Kurallar

## Renkler ve bayraklar

**Renk kuralı (kesin):** binalarda ve çevre parçalarında lacivert / koyu mavi YOK; sarı hiçbir zaman lacivertin yanında kullanılmaz. Sarı/altın yalnızca kırmızının yanında (aksan) durur.

* Fabrika duvarları: sıcak krem / açık kiremit / yumuşak taş tonları (`renk.fabDuvarlar`), çatılar Galatasaray kırmızısı ailesi + sıcak turuncu-kırmızı (`renk.fabCatilar`: #B3102F, #C8102E, #9E0E28 …; 3 tonlu gölgeleme). Yuva sırasına göre döngüyle seçilir, komşular farklı görünür.
* HQ: krem duvar, #C8102E çatı, altın süs; levha koyu bordo + altın yazı. Kamyon kırmızı, yükü altın; işçiler kırmızı/turuncu/yeşil/gri.
* Uygulamanın vurgu rengi büyük yüzeyde kullanılmaz: yalnızca duvarda ince tabela şeridi ve etiket çerçevesi (mavi olsa bile küçük).
* Etiket zemini koyu sıcak gri `#2A2526`. Gece gökyüzü derin mor-siyah `#1A1424`. Gölgeler/koyulaştırma hedefi sıcak koyu kahve (lacivert değil). Gölet açık mavi kalır, yanında sarı yok.

**Bayrak meydanı:** adanın bir köşesinde kaldırımlı küçük meydan, üç direk. Yeri/boyutu/direk sırası `tema.js` → `bayrakAlani` (`kose: 'sag'|'sol'|'arka'|'on'`, `uzat`, `boyut`, `direkler`). Parça: `parcalar.js` → `bayrak(tip, C, {x,y,yuk})` ve `plaza()`; derinlik `gx+gy` ile sıralanır. Dalgalanma yalnızca CSS `transform` (`yr-dalga`).

| Direk | Bayrak |
|---|---|
| `tr` (en uzun) | Türk bayrağı: 3:2, kırmızı #E30A17, beyaz hilal ve beş köşeli yıldız (resmî orana yakın, 1200×800 birim) |
| `gs` | Sarı #FDB912 ve kırmızı #A90432 dikey ikiye bölünmüş; yalnız renk, arma/yazı yok |
| `dgs` | Demir Games Studio: sıcak koyu zemin, altın baklava + "DGS", altın çerçeve, alt kırmızı şerit |

**10 Kasım (Atatürk'ü Anma Günü):** her yıl cihazın yerel tarihi 10 Kasım ise üç bayrak da direğin ortasına iner (`bayrakAlani.yariOran`) ve çok daha sakin durur (`yr-sakin`). Günler `tema.js` → `yariya: [{ ay: 11, gun: 10 }]` (başka gün eklenebilir); kontrol `yerleske.js` → `yariDirekMi(tarih)`, otomatik. Önizlemede `#10kasim` adresi veya "10 Kas." düğmesi bu durumu gösterir.

## Kurallar

* Siyah kontur yok; her yüzey 3 ton (üst açık, sol orta, sağ koyu) + aynı tonun koyusu ince kenar. Gradyan, bulanıklık, SVG filtresi yok.
* Durum asla yalnız renkle verilmez (şekil + simge).
* Animasyonlar CSS; kart kapalıyken, sekme gizliyken ve ekran dışındayken duraklar; `prefers-reduced-motion` ise sahne durağandır.
* Dokunma alanları ≥44 px; fabrika → Uygulamalar (o uygulama seçili), HQ/kasa → Gelir.
* Yeni dış adres yok (yalnızca Google Fonts: Fredoka + Nunito).
