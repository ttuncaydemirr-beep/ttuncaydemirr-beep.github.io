# K4 Ofis Sokağı — Varlık ve lisans kaydı

| Varlık | Kaynak | Lisans / kısıt |
|---|---|---|
| Three.js r160, build/three.module.min.js | https://github.com/mrdoob/three.js/blob/r160/build/three.module.min.js | MIT; üstbilgi ve vendor/THREE-LICENSE.txt aynen korundu. Git blob 9807b610d02fd0a1833fa7ceae44239652c78f3c. |
| Three.js lisans metni | https://github.com/mrdoob/three.js/blob/r160/LICENSE | MIT, © 2010–2023 three.js authors. |
| Mimari, zemin, cam, ahşap/doku, mobilyalar, insan figürleri, yer isimleri, olay işaretleri, bayrak çizimleri, Boğaz esintili su/kıyı geometrisi | Bu prototipin scene.js içindeki geometrileri ve prosedürel Canvas dokuları; dış model, resim, ses, font yok | Proje için özgün taslak; Türk bayrağı çizimi şematiktir. Sarı-kırmızı bayrakta kulüp arması kullanılmaz. DGS bayrağı geçici yazı işareti; onaylı logo ve bayrak uygulaması sonraki aşamada. |
| favicon.png | Bu taslaktaki DG yazılı marka işaretinden yerel Canvas ile oluşturuldu. | Özgün geçici işaret; dış görsel veya ücret yok. |
| Örnek ticari olay verisi | scene.js, kurgusal | Gerçek Play/AdMob verisi, bağlantı anahtarı, kişisel veri yok; canlı veriye bağlanmaz. |
| Node model testi | tests/model-check.mjs, isteğe bağlı mevcut @napi-rs/canvas | Sadece geliştirme kontrolü, dağıtılan web sayfasında kullanılmaz, yeni kurulum yapılmadı. |

Hiçbir dış CDN, varlık satın alımı, kullanıcı takibi, oyun müziği veya ağ üzerinden çalışma zamanı bağımlılığı yok. Poly Haven veya diğer varlık kütüphanelerinden model kullanılmadı. MIT kütüphanesi yerel dosyadan çağrılır.
