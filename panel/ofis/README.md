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

Performans: yalnız görünen alandaki yürüyenler çizilir (masaüstü en çok 32, telefon 18, uzaklaşınca 14). Sekme gizliyken, kart ekran dışındayken, kart kapalıyken ve `prefers-reduced-motion` altında döngü durur. Ön katman derinlik dilimlerine bölünür; yürüyen kıpırdayınca yalnız kendi dilimi boyanır. Filtre, bulanıklık ve karışım kipi kullanılmaz.

Bayraklar 16 dikey şeritle dalgalanır (`parcalar.bayrak`, CSS `of-bz`): gönderden uzaklaştıkça genlik artar, gecikmeler 0,1 sn'nin katı olduğundan hepsi aynı anda değişir.

## Kurallar
Lacivert yok (gece gökyüzü patlıcan moru, su turkuaz); görünen metin Türkçe; 10 Kasım'da bayraklar yarıya iner.
