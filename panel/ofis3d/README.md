# K4 Ofis Sokağı · bağımsız 3D taslak

25 Aralık 2026 / GM-1311 (Claude GM, 01.00). Yalnızca `panel/ofis3d/` klasöründe; mevcut panel, canlı veri, Play ve yayın işlemleriyle bağlantısız. Konseptin seçilmesi veya ana dala alınması anlamına gelmez.

## Önizleme
Klasörde var olan bir yerel HTTP sunucu kullanın (örneğin izinli bulut/kişisel ortamda `python -m http.server 8393 --bind 127.0.0.1` ve `http://127.0.0.1:8393/`). Dosyaya çift tıklamak ESM güvenlik kısıtına takılabilir. Ağ servisi veya kurulum gerektirmez; tüm bağımlılıklar bu klasörde. Ürün main, ücretli render, Actions, yayın yok.

- Örnek 3 proje (Arrowtile, Miyo, Zarfla), CEO odası pencere yanında merkezde, bitişik GM, iki kadın sekreter (biri sarışın), Yakında modülü ve Hazine. Türk/sarı-kırmızı/DGS yazılı üç şematik bayrak. CEO dışındaki figürler kadın olarak modellenmiştir. Görseller basit stilize 3D geometridir; fotogerçek insan veya ışık haritası yoktur.
- Genel ve oda kamerası, oda adlarına dokunma veya oda menüsü, raycast ile seçilebilir oda objeleri, ileri/geri, genel görünüme dönme. Gündüz, akşam, gece; animasyonu duraklatma ve hareket azaltma tercihi. 10 Kasım bayrak yarıya indirme üretim özelliği henüz yok; resmî bayrak uygulaması teyit edilmelidir.
- Örnek sürüm pankartı/konfeti, satış kuryesi ve Hazine rotası, kurulum ziyaretçisi, çökme uyarısı/teknik destek çalışanı. Sayılar örnektir; yerel, oturum içi, sıfırlanabilir. Kuryenin kamerası rotayı takip eder; başka oda seçmek takip modunu bırakır.
- PBR malzemeler, prosedürel ahşap/traverten, metal/cam, pencereler, aydınlatma. Sabit geometriyi ortak malzeme ve şekle göre gruplayan instancing; kamera durakları, sınırlı figür/efekt. 3D açılamazsa HTML oda verileri ve olay düğmeleri çalışır.
- Mobil 430 px düzen ve dokunma hedefleri tasarlandı. Gerçek iPhone'da FPS, dokunma hissi, WebGL bellek, erişilebilirlik ve uzun çalışma testi bekliyor.

## Test durumu
`node --input-type=module --check < scene.js` geçti. `tests/model-check.mjs` mevcut Node ve mevcut @napi-rs/canvas ile, gerçek Three.js geometri/matris ve Canvas dokularını kullanır; DOM ve renderer simülasyonu içerir. İsteğe bağlı `K4_CANVAS_MODULE` ortam değişkeni mevcut kütüphane yolunu gösterebilir. Fiziksel WebGL çizimi/bellek/gerçek DOM testi yerine geçmez. Test çalıştırmak için yeni paket kurmayın; mevcut kütüphane yoksa Claude'un izinli tarayıcı ortamında gerçek önizleme yapılsın.

Kapsam: üç proje + yönetim ve Yakında/Hazine; 12 proje ve 11 ekip henüz üretilmedi (GM-1311 sınırı). K2 malzemeleri (sıcak ahşap, tuğla/taş vurgusu, bronz cam doğrama) K4'ün koridor modülleriyle birleştirilebilir. Sonraki adım, CEO'nun karşılaştırmalı görsel kararı ve gerçek iPhone Safari kabulü.

## GM-1314 görsel ve mobil düzeltme
K4 referansındaki cam çatıya yaklaşmak için opak koridor tavanı çıkarıldı; şeffaf, gölgeyi kesmeyen on cam panel, açık meşe kirişler ve yandaki sarkıtlar eklendi. Yönlü güneş ışığı kiriş gölgelerini oluşturur. CEO dışındaki figürlerin saçları uzun/topuz, kıyafetleri diz boyu etek; yaklaşık 1,69 m / 0,235 m baş oranı, daha ince eller ve yüz ayrıntıları kullanılır (stilize geometri; fotogerçek değil). Mobil breakpoint’te sahne başlık ve sayaç kartlarından önce, 64svh yüksekliğinde; üst marka ve ışık kontrolleri korunur. Yerel favicon.png açıkça tanımlandı; önceki Chrome 404’ünün kesin URL’si log olmadığı için doğrulanmadı. Gerçek tarayıcı görünümü ve iPhone performansı tekrar Claude GM tarafından kontrol edilmeli.

Tekrarlanabilir kaynak/HTTP kontrolü: `python tests/layout-assets-check.py` (standart kütüphane, geçici loopback sunucu; tüm tanımlı kaynaklar HTTP 200 ve içerik eşleşmesi, mobil CSS sırası). Bu kontrol eski konsol 404’ünün URL’sini veya gerçek tarayıcı yerleşimini ispatlamaz.

## GM-1316 son cila
Boğaz esintili gerçek geometri: düşük seviyede prosedürel su yüzeyi ve uzak, şematik kıyı silueti; birebir coğrafi model değildir. Türk, sarı-kırmızı ve geçici DGS bayrakları sekreterya sağ arkasında öne dönük ayrı kumaş ve direk olarak görünür. Akşam ve gecede dış gök/su/kıyı rengi değişir; sıcak iç ortam, iki gölgesiz nokta ışığı ve sarkıt ışığı artar. Üç kadın yürüyüş rotası, üçüncü kişi kısa arka-sol rotada. Gerçek iPhone FPS ve yeni tarayıcı ışık/görsel kabulü Claude GM tarafından kontrol edilir.
