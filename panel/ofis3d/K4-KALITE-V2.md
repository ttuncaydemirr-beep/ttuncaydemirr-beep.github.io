# K4 Kalite Çıtası v2 — GM-1332 ara teslim

25 Aralık 2026 · `codex/ofis-3d-k4/panel/ofis3d/`

| Ölçüt | Bu teslimde | Açık |
|---|---|---|
| Malzeme ve ışık | Meşe, taş, metal, kumaş ve deri için özgün normal/pürüzlülük haritaları. Doğrusal HDR ortam dokusu ve PMREM, ACES/sRGB, PCFSoft, temas gölgesi, çevre yansımalı cam/zemin. | WebGL çıktı doğrulaması, fiziksel ışık kalibrasyonu, düzlem yansıması ve ışık huzmesi. |
| Görüntü işleme | WebGL2 ve gereken renk tamponu desteğinde derinlik örneklemeli ortam gölgelemesi, bloom, kenar yumuşatma, vinyet. Orta seviyede ortam gölgelemesi kapalı. | GPU doğrulaması, kare hızı ve ek görsel ayar. |
| Figür | İki sekreterde ayrı yüz, göz/kaş/dudak, katmanlı saç, kıyafet, takı, eller, eklemli oturma ve yazma hareketi. | Prosedürel figürler hâlâ stilize. Tüm ekibe yüksek detay, doğal yürüyüş/diğer animasyonlar ve gerçekçilik kabulü bekliyor. |
| Mekân | Mevcut dinamik odalar korundu. Arrowtile, Miyo, Zarfla, Bereket ve Fındık için özgün küçük objeler, diğerleri için mobilya/raf çeşitlemesi eklendi. | Tüm proje odalarında özgün dekor ve hareketli dış dünya. |
| Kamera ve cihaz | Giriş süzülmesi, dokununca atlama, oda kartı ile gezinme, iki figür yakın planı ve `?kalite=yuksek\|orta`. Panele çağrı sözleşmesi korundu. | Gerçek masaüstü / dikey ve yatay telefon görüntüleri, dokunma, 30/60 FPS ölçümü. |

**Görsel kanıt:** [İki figürün yakın planı](K4-v2-figur-yakin-plan.jpg), 960×640. Önizlemenin ürettiği Three.js ağları mevcut Blender ile ayrı ışık düzeninde render edildi. Saç, yüz ve kıyafet gözle kontrol edildi. Görüntü WebGL ekran görüntüsü veya performans kanıtı olarak kullanılamaz.

**Doğrulama:** JS sözdizimi ve iki model testi geçti. Model testi gerçek Three.js geometrisi, simüle çizici ile oda/veri/olaylar, dokular, kalite seçimi, yerleşim ve oda kartı yönlendirmesini kapsar. Yerel Chromium kurulumunda çalıştırılabilir dosya bulunamadı. Tarayıcı doğrulaması için `onizleme.html` bağımsız HTTP ortamında 1280×800, 430×900 ve 900×430 boyutlarında açılmalı. İki kalite kademesinde konsol, oda dokunması, gece görünümü ve FPS ölçülmeli.

Bu sürüm ara teslimdir. 18.00 tam sahne hedefi için önce gerçek WebGL ve mobil kabulü, sonra figür ve dış dünya ayrıntıları önceliklidir.
