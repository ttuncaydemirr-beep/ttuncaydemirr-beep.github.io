# Yerleşke — şirket kampüsü ekranı

Genel ekranın en üstündeki katlanır kart. Play Paneli'nin gerçek verisinden (kurulum, kalite, sürüm, gelir) beslenen izometrik, çizgi film tarzı bir kampüs çizer. Veri kodda **gömülü değildir**; panel yüklendikten sonra çalışma anında gelir.

## Dosyalar

| Dosya | Görevi |
|---|---|
| `tema.js` | **Tek nesne**: renkler, ölçüler, süreler, eşikler, gündüz/gece paletleri, mevsimler. Görünümü değiştirmek için çoğu zaman yalnızca burası düzenlenir. |
| `parcalar.js` | Her çizim parçası saf fonksiyondur: `(palet, seçenekler) → SVG metni` (zemin, yol, konveyör, HQ, kasa, fabrika 1–4, matbaa, stüdyo, inşaat alanı, baca/duman, durum işareti, işçi, kamyon, tamirci, kıvılcım, konfeti, ağaç, lamba, çit, bulut, çatı yazısı, plaket). |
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

## Matbaa (Zamanname sitesi)

Kampüsün özel binası: zamanname.com. Fabrika değil **matbaa** (kırmızı / krem / altın; lacivertin yanında sarı yok). Uygulama sırasının **sonuna** eklenir, `ozet.toplam` içinde sayılmaz.

- **Veri:** `veri.site = { var, tik7, tik28, tik1, adToplam, adPara }` (panelde `siteYerleske()` üretir; kaynak `data/site/*.json`). `var:false` ya da `site` yoksa **yapım aşaması tabelası** görünür.
- **Boyut:** son 28 gün Google tıklaması; eşikler `tema.matbaa.esikler` = `[30, 300, 3000]` (`tema.matbaaSeviye`, seviye 1–4; 4 = saat kulesi). Tıklama verisi yok ama AdSense varsa seviye 1.
- **Hareket:** `tik1 > 0` ise baskı makinesi çalışır ve havada kâğıt uçar (`ESLE.matbaa.kagit`, `tema.zaman.pres/kagit`); `prefers-reduced-motion` ve sabit modda durur. Baca dumanı 28 günlük tıklamayla artar.
- **Levha:** son 7 gün tıklaması. Çatıda "Zamanname" yazar. Dokununca `ayar.siteyeGit()` çağrılır (panelde Zamanname ekranı `#site`).
- **Hazine:** AdSense kazancı yalnızca para birimi **TRY** ise hazine toplamına eklenir; başka para birimi hiç toplanmaz.
- **Kod:** `parcalar.matbaa(C, o)` ve `parcalar.kagit(...)`; eşleme `ESLE.matbaa` / `esleMatbaa`; renkler `tema.renk.mat*`, `kagit`, `murekkep`.

## Stüdyo (YouTube kanalı "Fındık'ın Masal Ormanı")

Kampüsün ikinci özel binası: küçük çizgi film stüdyosu (krem hangar, kırmızı beşik çatı, sırtta kırmızı "oynat" tabelası, anten + REC ışığı, ön yüzde film şeridi + kayar kapı, yan yüzde klaket). Lacivert yok; altın yalnız kırmızı/krem yanında. Uygulama yuvalarına girmez, `ozet.toplam` içinde sayılmaz.

- **Veri:** `veri.yt = { var, abone, izlenme7, yeniGun }` (panelde `ytYerleske()` üretir; kaynak `data/youtube/ozet.json` + `gunluk.json`). YouTube verisi hiç yoksa (404/boş) `veri.yt = null` → **stüdyo çizilmez** ve ada o köşeye büyümez. `var:false` ya da abone 0 → **inşaat panosu** ("Fındık").
- **Boy (abone):** `tema.studyo.esikler = [1, 100, 1000]` → 1–99 seviye 1, 100–999 seviye 2 (+1 ışıldak kulesi, tabela altın çerçeve), ≥1000 seviye 3 (+2 ışıldak, altın oynat düğmesi anıtı; 1000 = YouTube ortaklık eşiği). Boyutlar `tema.studyo.olcu`.
- **Canlı:** en yeni video (en_iyi listelerindeki en büyük `tarih`) son `tema.studyo.canliGun` (2) gün içindeyse anten ucu ve kapı üstündeki REC ışığı yanıp söner, ışıldak demetleri süpürür (CSS `yr-rec`, `yr-savur`; durağan modda durur). Listede tarih yoksa yedek: son veri günü ≤1 gün önceyse ve izlenme varsa canlı.
- **Plaket:** son 7 günün izlenmesi, kısa sayı (`fKisa`: 2150 → 2,2B).
- **Çatı yazısı:** "Fındık". Dokununca `ayar.kanalaGit()` (panelde `go('kanal')`).
- **Yeri:** adanın ekrandaki ÖN köşesi (`tema.studyo.alan`: `kose`, `uzat`, `boyut`, `pay`); ada o köşeye 2 fayans büyür, kaldırımlı alan üstüne oturur. Bayrak köşesine (sağ) dokunmaz. Yuvalar (3x3 halka) 8 bina ile dolu olduğu için ayrı alan kullanıldı.
- **Kod:** `parcalar.studyo(C, o)`; eşleme `ESLE.studyo` / `esleStudyo`; renkler `tema.renk.stu*`. Önizlemede adres parçası: `#abone=150`, `#yeni=9` (canlı değil), `#insaat`, `#ytyok`, `#arrow=1500` (Arrowtile seviyesi).

## Yazı okunurluğu (geç katman)

Çatı adları ve duvar plaketleri (cihaz sayısı, hazine, izlenme) `bina.late` olarak ayrı döner ve `sahne()` içinde **tüm yapı/çevre parçalarından sonra** (yalnız durum rozeti ve ışıklardan önce) çizilir: baca, lamba, kule, ağaç, işçi, konfeti bayrakları yazıyı kapatamaz. Harfin çevresinde koyu çerçeve hattı vardır (`tema.cati.cerceve`, `cerceveKoyu`); krem duvar/HQ üstüne taşsa da okunur. Yazı çatıya göre otomatik sığar (`doluluk` 0,96). İnşaat panosunda gece yazı krem olur.

## Kurallar

## Renkler ve bayraklar

**Renk kuralı (kesin):** binalarda ve çevre parçalarında lacivert / koyu mavi YOK; sarı hiçbir zaman lacivertin yanında kullanılmaz. Sarı/altın yalnızca kırmızının yanında (aksan) durur.

* Fabrika duvarları: sıcak krem / açık kiremit / yumuşak taş tonları (`renk.fabDuvarlar`), çatılar Galatasaray kırmızısı ailesi + sıcak turuncu-kırmızı (`renk.fabCatilar`: #B3102F, #C8102E, #9E0E28 …; 3 tonlu gölgeleme). Yuva sırasına göre döngüyle seçilir, komşular farklı görünür.
* HQ: krem duvar, #C8102E çatı, altın süs; levha koyu bordo + altın yazı. Kamyon kırmızı, yükü altın; işçiler kırmızı/turuncu/yeşil/gri.
* Uygulamanın vurgu rengi büyük yüzeyde kullanılmaz: yalnızca duvarda ince tabela şeridi (mavi olsa bile küçük).
* Gece gökyüzü derin mor-siyah `#1A1424`. Gölgeler/koyulaştırma hedefi sıcak koyu kahve (lacivert değil). Gölet açık mavi kalır, yanında sarı yok.

**Bayrak meydanı:** adanın bir köşesinde kaldırımlı küçük meydan, üç direk. Yeri/boyutu/direk sırası `tema.js` → `bayrakAlani` (`kose: 'sag'|'sol'|'arka'|'on'`, `uzat`, `boyut`, `direkler`). Parça: `parcalar.js` → `bayrak(tip, C, {x,y,yuk})` ve `plaza()`; derinlik `gx+gy` ile sıralanır. Dalgalanma yalnızca CSS `transform` (`yr-dalga`).

| Direk | Bayrak |
|---|---|
| `tr` (en uzun) | Türk bayrağı: 3:2, kırmızı #E30A17, beyaz hilal ve beş köşeli yıldız (resmî orana yakın, 1200×800 birim) |
| `gs` | Sarı #FDB912 ve kırmızı #A90432 dikey ikiye bölünmüş; yalnız renk, arma/yazı yok |
| `dgs` | Demir Games Studio: sıcak koyu zemin, altın baklava + "DGS", altın çerçeve, alt kırmızı şerit |

**10 Kasım (Atatürk'ü Anma Günü):** her yıl cihazın yerel tarihi 10 Kasım ise üç bayrak da direğin ortasına iner (`bayrakAlani.yariOran`) ve çok daha sakin durur (`yr-sakin`). Günler `tema.js` → `yariya: [{ ay: 11, gun: 10 }]` (başka gün eklenebilir); kontrol `yerleske.js` → `yariDirekMi(tarih)`, otomatik. Önizlemede `#10kasim` adresi veya "10 Kas." düğmesi bu durumu gösterir.

## Yazılar (etiketler)

Havada asılı etiket **yok**; adlar binanın üstüne yazılır.

* **Çatı yazısı:** uygulama adı, çatının izometrik düzlemine SVG `matrix` ile izdüşürülür (yazının x ekseni saçak, y ekseni yamaç yönündedir; harfler çatıyla birlikte eğik durur). Boyalı görünüm: krem harf + çatı renginin koyusundan damla kenar (filtre yok), yazı tipi Fredoka. HQ çatısında altın harfle "Demir Games Studio". Parça: `parcalar.js` → `catiYazi()`.
* **Kısa çatı adı:** `tema.js` → `catiAd` tablosu (ör. "Bereket Çiftliği" → "Bereket", "Mozaik Mantık" → "Mozaik"; listede olmayan ad aynen yazılır). Yeni uzun ad için tabloya bir satır eklemek yeter.
* **Otomatik sığdırma:** harf boyu çatı yüzünün genişliğine ve yüksekliğine göre küçülür (Fredoka harf genişlik tablosu `tema.js` → `yazi.en`; `tema.cati` → en büyük/en küçük boy, doluluk). Gerekirse iki satıra bölünür; en küçük boyda hâlâ sığmıyorsa "…" ile kısalır. Yazı çatıdan taşmaz. Seviye 1 yarım kalça (yamuk), 2–3 beşik çatı, 4'te tamamı görünen ön kanat çatısı kullanılır.
* **Cihaz sayısı:** ön duvarda küçük plaket (telefon simgesi + sayı); yer dar ise simge düşer, sayı küçülür. Hazine tutarı kasanın ön yüzünde para simgeli plaket. `tema.js` → `plaket`.
* **Durum rozeti:** çatı sırtının ucuna saplı kısa direkte küçük rozet (✓ / ! / ✕ / …; şekil + simge, asla yalnız renk). Kırmızı/sarı rozet nabız atar.
* **İnşaat alanı:** ad, ön tarafta direkli ahşap şantiye panosuna yazılır.
* **Dokunma:** görünmez alan bina + rozeti kapsar, en az `tema.sahne.dokunMin` (≈44 px). Dar kapta başlangıç yakınlaştırması `darZoom` 1,3'tür (yazılar okunsun diye); kaydırma/yakınlaştırma açıktır.

## Kurallar

* Siyah kontur yok; her yüzey 3 ton (üst açık, sol orta, sağ koyu) + aynı tonun koyusu ince kenar. Gradyan, bulanıklık, SVG filtresi yok.
* Durum asla yalnız renkle verilmez (şekil + simge).
* Animasyonlar CSS; kart kapalıyken, sekme gizliyken ve ekran dışındayken duraklar; `prefers-reduced-motion` ise sahne durağandır.
* Dokunma alanları ≥44 px; fabrika → Uygulamalar (o uygulama seçili), HQ/kasa → Gelir.
* Yeni dış adres yok (yalnızca Google Fonts: Fredoka + Nunito).
