# Demir Games Studio Ofisi (panel/ofis)

Genel ekranındaki sahne: izometrik ofis katı. Yerleşke (kampüs) sahnesinin yerini alır; `#yerleske=eski` ile eski kampüse dönülür, ofis hata verirse otomatik olarak kampüse düşülür.

## Dosyalar
- `tema.js`: plan (ızgara, sabit oda yuvaları, genişleme kanadı), İstanbul saatine göre akşam/gece/gündüz paletleri, uygulama-oda eşleştirme, hareket ayarları.
- `parcalar.js`: çizim parçaları (kişi, kedi, martı, bayrak, cam, mobilya yardımcıları).
- `sahne.js`: statik sahneyi SVG metni olarak üretir (`OfisSahne.uret`). Nesneler derinlik kovalarına ayrılır.
- `hareket.js`: koridor grafiği, en kısa yol, yürüyen durum makinesi (29 kişi).
- `ofis.js`: DOM, kaydırma/yakınlaştırma, hareket döngüsü, `Ofis.goster(kap, veri, geriCagrilar)`.

## Oda yuvaları
Fındık stüdyosunun kapısı Arrowtile odasının alt köşesindedir (koridor düğümleri `fk1 → fkd → fki`); ekip üyeleri oraya da uğrar. Gerçek uygulamalar paket/ada göre sabit yuvalara yerleşir (Arrowtile, Tidy Nook, Bereket, Miyo, Zarfla, LiD Koçu, Mozaik, Zamanname, Fındık). Bilinmeyen uygulama genel bir odada adıyla görünür. Boş yuvalar "YAKINDA · Yeni proje" der; yuva kalmazsa genişleme kanadı kullanılır. Oda dokunuşu geri çağrılara gider (uygulama ekranı, kanal, site); Hazine gelire gider.

## Hareket
Koridorlar adlandırılmış düğümlerle bir grafik oluşturur. Ekip üyeleri bölümden proje odasına gidip döner, çaycı ve temizlikçi döngü yapar, ziyaretçiler karşılamadan Sekreterya'ya gider, balkon ziyaretçileri ve Miyo kedisi dolaşır. Yürüyenler derinlik kovasına eklenerek mobilyanın önünde/arkasında doğru sıralanır.

Performans: yalnız görünen alandaki yürüyenler çizilir (masaüstü en çok 40, telefon 18, uzaklaşınca 14). Sekme gizliyken, kart ekran dışındayken, kart kapalıyken ve `prefers-reduced-motion` altında döngü durur. Ön katman derinlik dilimlerine bölünür; yürüyen kıpırdayınca yalnız kendi dilimi boyanır. Filtre, bulanıklık ve karışım kipi kullanılmaz.

Bayraklar 16 dikey şeritle dalgalanır (`parcalar.bayrak`, CSS `of-bz`): gönderden uzaklaştıkça genlik artar, gecikmeler 0,1 sn'nin katı olduğundan hepsi aynı anda değişir.

## Veriye bağlı canlılık (7 Aralık 2026)
Eşikler yerleşkeyle aynıdır (`Yerleske.ESLE`); sahne her oda için `canli` listesi üretir, hareket.js buna göre kişi ekler:
- **Kalabalık:** kurulum arttıkça odada dolaşan kişi (oda başına en çok 5, toplam `HAREKET.kalabalikEnFazla` = 14). Ekip üyeleri de kalabalık odalara daha sık uğrar.
- **Yeni sürüm:** en yeni sürüm son 3 günde görüldüyse odanın üstünde balonlu, sallanan pankart + konfeti (`.pk`, `.kf`).
- **Tamirci:** çökme/ANR sınırı aşıldıysa Teknik Destek'ten (düğüm `d18`) baretli tamirci gelir; durum lambası yanıp söner (`.alarm`). En çok 3.
- **Kurye:** son 7 günde satış varsa kurye para çantasıyla odadan Hazine'ye (`hazi`) gider. En çok 4.
Çizim sınırı dolunca önce bu kişiler çizilir. Örnek veriyle deneme: `node panel/ofis/onizleme-uret.js çıktı.html` (Yoğun gün / Sakin gün düğmeleri).

## Kurallar
Lacivert yok (gece gökyüzü patlıcan moru, su turkuaz); görünen metin Türkçe; 10 Kasım'da bayraklar yarıya iner.

## Çalışanlar (7 Aralık 2026, CEO kararı)
Ofisteki herkes kadındır; yalnız CEO figürü (Tuncay Demir) `erkek: 1` ile erkek çizilir. `parcalar.kisi` kıyafeti (elbise, etek, blazer, ceketli etek, tulum) ve saç modelini (uzun, dalgalı, at kuyruğu, topuz, kısa küt) kişinin renklerinden türetir; böylece aynı kişinin tüm yürüyüş kareleri aynı kalır. `kstil` / `ksac` ile elle seçilebilir. Saç renkleri `SAC` listesinde: sarışın, bal, platin, esmer, siyah, kumral, kızıl, bakır.

## Sesler (7 Aralık 2026)
`ses.js` + `ses/` (ofis.mp3 kesintisiz döngü, vapur.mp3, marti.mp3; ElevenLabs ses efekti). Varsayılan kapalı; ofisin sağ altındaki hoparlör düğmesiyle açılır, tercih `pp_ofis_ses` olarak saklanır. Yalnız ofis ekranda görünürken çalar; vakte göre (gece) kısılır. iPhone için tercih açıksa ilk dokunuşta başlar.

## Parıldayan su (7 Aralık 2026)
`sahne.js` arka planda (`am` katmanı) güneş/ay yolunda yoğun, suyun geri kalanında seyrek göz kırpan ışıltılar (`.pr .p0–p5`) ve kayan dalga şeritleri (`.sd0–sd3`) üretir; animasyonlar `ofis.js` CSS'inde (`of-pr`, `of-sd`). Renk vakte göre (gündüz beyaz, akşam altın, gece ay ışığı). Filtre yok; hareket azaltılınca durur.

## Boğaz manzarası (7 Aralık 2026)
`manzara/gunduz.jpg`, `aksam.jpg`, `gece.jpg`: ElevenLabs/Seedream 5.5 ile boyanmış panoramalar (gündüz ve gece akşamdan türetildi, kıyı aynı yerde). `sahne.js` vaktin görselini çizilmiş gökyüzü/karşı kıyının üstüne serer; kıyı görsel yüksekliğinin %94,7'sinde ve ufka (HZN) oturur. `window.OFIS_MANZARA` ile yollar değiştirilebilir (önizlemede data URI). Görsel yüklenmezse çizim görünür.
