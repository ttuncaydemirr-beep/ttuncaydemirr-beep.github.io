# K6 Operasyon Merkezi — tam 3D, Kalite Çıtası v2 (notlar)

CEO'nun 25 Aralık 2026 09.20 isteği ("Basit bir iş istemiyorum") üzerine ilk sürüm (5bc2dec) görsel olarak baştan yapıldı. Arayüz aynı: `window.Merkez3D.goster(kap, veri, ortak)` → `{ yokEt(), guncelle(veri) }`.

## Dosyalar
- `merkez3d.js` — giriş: çizici, son işlem, kamera, dokunma, bilgi kartı, kalite kademeleri.
- `m3-insan.js` — insan figürleri (iskelet + tek parça örgü + yüz atlası + hareketler).
- `m3-dunya.js` — sahne: salon, canlı ekran, ekip masaları, CEO köprüsü, proje odaları, Boğaz.
- `m3-ortak.js` — biçim/veri özeti, malzeme deposu, geometri birleştirme, tuval çizimleri.
- `m3-doku.js` — CC0 varlıkların yüklenmesi + prosedürel dokular.
- `varlik/` (HDRI + 5 normal haritası, CC0), `vendor/jsm/` (three.js eklentileri, MIT). Ayrıntı: `LISANSLAR.md`.
- `onizleme.html` — örnek veriyle tam ekran. `?kalite=yuksek|orta`, `?yakin=1` (yakın plan figür), `?vakit=gunduz|aksam|gece`, `?gun=sakin`, `?yari` (bayrak yarıya), `?giris=0` (açılış süzülmesini atla), `?odak=miyo` (bir odaya yaklaş), `?temiz` (düğmeleri gizle).

## Ne değişti (v1 → v2)
- **Işık ve görüntü:** HDRI çevre ışığı (PMREM) + ACES Filmic; PBR malzemeler (damarlı ahşap, cilalı taş, halı, kumaş, deri, fırçalanmış metal — renk + pürüz + normal haritası); yumuşak gölge (PCFSoft, 2048); son işlem: GTAO (ortam gölgesi), bloom, vinyet, SMAA. Cilalı zeminde gerçek yansıma (Reflector), yarı saydam çevre yansımalı cam, tavan spotlarından ışık huzmeleri ve uçuşan toz.
- **İnsanlar:** kapsül/blok yok. Her figür 18 kemikli iskelete bağlı tek örgü (tek çizim çağrısı): omuz-bel-kalça hatlı gövde, boyun, parmaklı eller, topuklu ayakkabı; yüz (göz, kirpik, kaş, burun, dudak, allık, far — 15 kadın + 1 erkek yüzü, 6 ten tonu) burun/dudak/göz çukuru kabartmalı baş üstünde; hacimli saç 10 renk × 8 model (uzun, dalgalı, topuz, at kuyruğu, küt, örgü, omuz hizası, kâküllü); 16 şık kombin (saten elbise, kalem etek + ipek bluz, blazer + pantolon, tulum, triko + midi etek…), kumaş kırışığı, kemer, kolye, küpe, bilezik, oje. Yaka ve klapa kenarları gölgelendiricide çizildiği için yakından da keskin. CEO: koyu takım, beyaz gömlek, bordo kravat — tek erkek.
- **Hareket:** doğal yürüyüş (kalça salınımı, kol sallama, diz bükülmesi, saç salınımı), oturup yazma, telefonla konuşma, kahve yudumlama, sohbet (el hareketi, baş sallama), tablet, kolları bağlı duruş, bacak bacak üstüne oturma, nefes ve ağırlık aktarma.
- **Mekân:** çift monitörlü masalar (kod/grafik/oyun/tasarım ekranları), ergonomik koltuklar, yapraklı bitkiler, kitaplıklar, kanepe + sehpa, ödül vitrini, tavanda kirişler/kablo kanalları/ray spotlar, önde gösterge konsolu. Her proje odasının kendi objesi: Arrowtile ok karoları, Miyo kedi peluşu, Bereket tohum kasaları ve çuvalı, Zarfla zarfları, LiD Koçu test panosu, Mozaik Mantık mozaik panosu, Tidy Nook düzenli rafı, Zamanname kum saati + küre + kitaplık, Fındık yeşil perde + kamera + ışık kutuları + fındık, Çay Ocağı semaver/espresso/ince belli bardaklar, Sunucu Odası yanıp sönen kabinler, Teras 3 bayrak.
- **Dış dünya:** CEO katının arkasında Boğaz — hareketli su, geçen vapur, martılar, karşı kıyı ışıkları ve köprü silüeti; gündüz/akşam/gece.
- **Kamera ve etkileşim:** açılışta ~3 sn sinematik süzülme (dokununca atlanır); boşta hafif kayma; yatay sürükleyince sınırlı döndürme, iki parmak / Ctrl+tekerlek ile sınırlı yakınlaştırma. Odaya (ya da Hazine'ye, afişe) dokununca kamera yaklaşır, **bilgi kartı** açılır; karttaki düğme `ortak.uygulamayaGit(id)` / `gelireGit()` / `siteyeGit()` / `kanalaGit()` çağırır; "Geri dön", boş yere dokunma ya da Esc geri götürür.
- **Yerleşim:** yatay/masaüstünde onaylı konsept (iki yanda 3 katlı açılı kanatlar). Dikey telefonda odalar ekranın üstünde kameraya dönük "kule" olur (bütün oda adları okunur) ve altta dokunulabilir oda şeridi çıkar. Odalar yine veriden dizilir; proje çoğalınca sütun/kat eklenir.
- **Kalite kademeleri:** `yuksek` (GTAO + zemin yansıması + 2048 gölge + ayrıntılı figür) / `orta` (GTAO ve gerçek yansıma kapalı, bloom + SMAA açık, 1024 gölge, sade figür örgüsü). Seçim otomatik: masaüstü yüksek, telefon orta başlar; kare süresi 42 ms'yi aşarsa yüksek → orta, sonra çözünürlük 2 → 1,5 → 1'e iner; çok hızlı telefonda bir kez yükseğe çıkmayı dener. `?kalite=` ya da `ortak.kalite` ile sabitlenir.
- Korunanlar: veri bağlantısı ve eşikler (`Yerleske.ESLE` varsa o), 4 olay (kalabalık, yeni sürüm pankartı + konfeti, çökme lambası + turuncu yelekli teknisyen + "! HATA", satış kuryesi → asansör → Hazine), İstanbul saatine göre vakit, 10 Kasım'da bayrakların yarıya inmesi, ekran dışında/sekme gizliyken durma, "hareketi azalt" desteği, WebGL yoksa hata fırlatıp 2D'ye dönüş.

## Güzellik ve kıyafet turu (CEO 25 Aralık 11.09)
- Yüz: daha büyük badem göz, uzun kirpik + eyeliner, şekilli kaş, dolgun dudak, elmacık ışığı, ruj tonuna uyumlu allık; hafif gülümseme; **göz kırpma** (gölgelendiricide, her figür ayrı zamanda); tende sıcak alt yüzey saçılma hissi.
- Saç: uzun modellerde iki katman + düzensiz uçlar, öne düşen ince tutamlar (şerit yerine 3'er tel grubu), parlak saç yansıması; topuzda yana taranmış perçem, daha alçak saç çizgisi.
- Vücut: daha ince bel, biraz daha uzun ve ince siluet, omuzlar geride duruş.
- Kıyafet: **30 kombin** (her figüre sırayla farklısı): blazer + mini etek, saten bluz + kalem mini etek, deri mini etek + ipek gömlek, kruvaze elbise, dekolteli kalem elbise, omuzları açık bluz + yüksek bel pantolon, yırtmaçlı midi etek, V yakalı tulum, kısa ceket + mini elbise, kolsuz saten elbise, kare yaka elbise…; ince çorap (siyah / ten), çanta, kemer, kolye, küpe, bilezik. Yeni yaka biçimleri (derin V, kruvaze, kare, omuz açık) ve yırtmaç gölgelendiricide keskin çizilir.
- Ölçü: iş ortamı şıklığı; pozlar aynı doğal ofis hareketleri, kamera yüz/üst gövde portresinde. Herkes yetişkin.
- `?yakin=1|2|3` üç farklı kadının yakın planını açar; `yakin-figurler.png` bu üçünün yan yana hâli.

## Ekran görüntüleri (örnek veri, yoğun gün)
`masaustu.png` (1280×800, akşam, yüksek) · `masaustu-gece.png` (gece, yüksek) · `telefon.png` (430×900, orta) · `telefon-yatay.png` (900×430, orta) · `yakin-figur.png` (yakın plan: yüz, saç, kıyafet; yüksek).
Görüntüler yazılımsal WebGL ile, cihaz piksel oranı 1'de alındı; gerçek ekranda (oran 2) yazılar ve kenarlar daha keskindir. Yazı tipi bu ortamda indirilemediği için görüntülerde sistem yazı tipi var.

## Ölçümler (yazılımsal ortamda sayım; hız ölçümü değildir)
- Yüksek: kare başına ≈ 940 çizim çağrısı, ≈ 2,2 milyon üçgen (gölge + yansıma + ana + GTAO geçişleri toplamı), 93 figür.
- Orta (telefon): ≈ 290–340 çizim çağrısı, ≈ 290–480 bin üçgen (gölge + ana), 78–87 figür.

## Denenmeyenler / bilinen eksikler
- **Gerçek telefonda ve gerçek ekran kartında denenmedi.** FPS hedefleri (telefon 30, masaüstü 60) ölçülmedi; yalnız otomatik düşürme mantığının çalıştığı görüldü. iPhone Safari'de ısınma ve bellek ayrıca denenmeli.
- Figürler **fotoğraf gerçekliğinde değil**: iyi bir oyun içi karakter düzeyi (stilize-gerçekçi). Yüz ifadesi sabit (göz kırpma/dudak hareketi yok), saç tutamları şerit gibi, kumaş gerçek zamanlı dökülmüyor (kırışık normal haritası), parmaklar tek tek oynamıyor.
- Yürüyenler birbirinin ve mobilyanın içinden geçebilir (çarpışma yok); kurye köprüye çıkarken cam korkuluğun içinden geçer.
- Alan derinliği (isteğe bağlıydı) eklenmedi. Gölge tek ana ışıktan; oda içleri ortam gölgesi + sahte duvar yıkama ışığıyla aydınlanıyor.
- Dikeyde oda yazıları 430 piksel genişlikte küçük kalıyor; oda şeridi ve yaklaşma bunu telafi ediyor.
- İlk açılışta ≈ 0,8 MB ek dosya (HDRI, normal haritaları, eklentiler) iner; yüklenirken "Operasyon Merkezi açılıyor…" yazısı görünür. Bir varlık inmezse sahne yedek ışıkla yine açılır.
- Panele bağlanmadı (index.html'e dokunulmadı; bağlama `sohbet/ofis-3d` dalında). Sahne kalite/yakın plan parametrelerini sayfa adresinden okur (`kalite`, `yakin`, `giris`, `odak`); panel adresinde aynı adlı parametre varsa `ortak.kalite` ile geçilmeli.

## C1 — gerçek 3D çalışanlar (26 Aralık 2026)
- Prosedürel figürler kaldırıldı. m3-dunya.js artık yalnız yer işareti bırakır (DYN.yer); m3-insan.js bu işaretlere
  panel/ortak3d/insan3d.js ile v2 GLB kadın çalışanları (masaüstü 10, telefon 8, kombinler çeşitli) + CEO'yu yerleştirir.
- Sekreterya ve amfide oturup yazan, ön planda ayakta telefon/kahve/bekleme, salonda 2 yürüyen; CEO kendi odasında.
- three tek kopya: tüm importlar panel/ortak3d/vendor/three.module.min.js. Telefon/orta: -15k modeller, azami çizim 9.
- Satış kuryesi ve oda içi ek figürler şimdilik boş (modeli yok/yürüme hızı kayma yapar).

## Dolu salon ve küçük dosya (26 Aralık 2026, gece)
- Bütün masa, oda ve koridor yerlerinde çalışan var: telefon dikeyde 63, telefon yatayda 72, masaüstünde 87 kişi. Öne çıkan yerlerde yakın plan modeli, gerisinde `-uzak` modeli.
- Dikey telefonda kamera yükseltildi (12,5 m), amfi sıraları yaklaştırıldı; salonun üç sırası da oda şeridinin üstünde görünür. Oda katı sayısı artınca kadraj kendini ayarlar.
- Çok yavaş cihazda kalabalık 24 kişiye iner. İnen model boyutu: telefon ~6,7 MB (önce ~13), masaüstü ~19 MB (önce ~29).
- `kart.jpg` gerçek sahneden (örnek rakam görünmeyen açı). Gerçek telefonda hız ölçülmedi.
