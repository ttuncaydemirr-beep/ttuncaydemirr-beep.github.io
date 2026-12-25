# K6 Operasyon Merkezi — tam 3D (notlar)

## Ne yapıldı
- `merkez3d.js`: Three.js ile tam 3D sahne. `window.Merkez3D.goster(kap, veri, ortak)` → `{ yokEt(), guncelle(veri) }`. WebGL yoksa hata fırlatır (panel 2D ofise döner).
- Sahne: grafit salon, bordo halı ve marka bandı, mat metal kolonlar, ahşap masalar, sıcak tavan spotları ve ışık huzmeleri.
  - Ortada dev **kavisli canlı ekran** (gerçek veriden): toplam kurulum + son 7 gün, gelir (₺, tr-TR), yeni sürüm şeridi (yoksa "en yeni sürüm"), çökme sınırını aşan uygulamalar, satış yapanlar, oyun görselleri, proje kartları (durum noktası + kurulum çubuğu), saat (İstanbul), akan yazı. Veri değişince ve her dakika yeniden çizilir.
  - Önünde **amfi düzeninde 11 ekip masası** (3 kademe), her bölümün ışıklı tabelası, oturan kadın çalışanlar.
  - Üstte **CEO köprüsü**: Balkon, Hazine (kasa kapısı, altınlar, tutar), CEO · Tuncay Demir (tek erkek, koyu gri takım, bordo kravat, camın önünde ayakta), Genel Müdür (yanında), Toplantı; CEO odasının önünde iki sekreter (soldaki sarışın). Arkada Boğaz manzarası (köprü, karşı kıyı ışıkları, vapur).
  - İki yanda **camlı proje kanatları** (2 kat): veriden dizilir — tüm uygulamalar + Zamanname (site verisi varsa) + Fındık Film Stüdyosu (kanal verisi varsa) + Çay Ocağı, Dinlenme Alanı, Sunucu Odası, Teras + en az 2 **YAKINDA**. Proje çoğalınca kanada sütun eklenir, odalar küçülmez.
  - **Terasta 3 bayrak** (Türk, sarı-kırmızı logosuz, DGS), dalgalanır; 10 Kasım'da (İstanbul tarihi) yarıya iner.
- Görünüm düzeni (CEO'nun "tam sayfa, net" kararı): sahne kabın tamamını doldurur, kap boyutu değişince kendini yeniden ayarlar.
  - Dikey (telefon): üstte salon (ekran + köprü + masalar), altta **SOL KANAT** ve **SAĞ KANAT** karşıdan, odaların adları okunur.
  - Yatay / masaüstü: üstte geniş salon, altta iki kanat yan yana.
- Dokunma: odaya → `ortak.uygulamayaGit(id)`, Hazine → `gelireGit()`, Zamanname → `siteyeGit()`, Fındık → `kanalaGit()`, ekran yanındaki afişler → o uygulama. Masaüstünde fare üstündeyken el imleci.
- Canlılık (2D ofisle aynı eşikler, `Yerleske.ESLE` varsa onu kullanır; `veri.canli` gelirse onu esas alır):
  - Kalabalık: kurulum arttıkça odadaki kişi sayısı artar (en çok +5).
  - Yeni sürüm: odanın camında yeşil "★ YENİ SÜRÜM" pankartı + konfeti; ekranda yeşil şerit.
  - Çökme: tabelada yanıp sönen kırmızı lamba, turuncu yelekli kadın teknisyen, "! HATA" ekranı; ekranda kırmızı şerit.
  - Satış: kutulu kurye salondan cam asansörle köprüye çıkar, Hazine'ye girer, Hazine parlar; sırayla satış yapan her uygulama için.
- Figürler: CEO tek erkek; diğer herkes kadın ve şık (elbise + kemer, kalem etek + blazer, tulum; topuklu; küpe, kolye, bilezik); saç rengi 9 çeşit, model 5 çeşit (uzun, dalgalı, topuz, at kuyruğu, kısa küt). Yetişkin oranı (~1,70 m, baş ~0,22 m). Masalarda oturanlar + 7–8 yürüyen (salonda, köprüde, kanat koridorlarında).
- Vakit: İstanbul saatine göre gündüz (07–17) / akşam (17–21, 06) / gece; gökyüzü, ışık ve lambalar değişir. `veri._v` veya `ortak.vakit` ('gunduz' | 'aksam' | 'gece') ile zorlanabilir.
- Performans: DPR en çok 2 (yavaşlarsa kendiliğinden 1,5'e, gerekirse daha aşağı iner); telefonda 30 FPS sınırı; gölge tek ışıktan, iki karede bir güncellenir, yalnız salon gölge atar; aynı malzemeli parçalar birleştirilir (kare başına ~270 çizim, ~300 bin üçgen — üç görünüm toplamı). Ekran dışında / sekme gizliyken döngü durur; "hareketi azalt" açıksa hiçbir şey hareket etmez, yalnız gerektiğinde bir kez çizilir.
- `onizleme.html`: örnek veriyle tam ekran (Yoğun/Sakin gün, Şimdi/Gündüz/Akşam/Gece). `?temiz` düğmeleri gizler, `?vakit=aksam`, `?gun=sakin`, `?yari` (bayrak yarıya testi).

## Ekran görüntüleri (akşam, yoğun gün)
`masaustu.png` (1280×800), `telefon.png` (430×900), `telefon-yatay.png` (900×430), `masaustu-gece.png`.

## Ne denenmedi / bilinen eksikler
- **Gerçek telefonda denenmedi** (yalnız yazılımsal WebGL ile ekran görüntüsü alındı). iPhone Safari'de FPS ve ısınma ölçülmeli; yavaşsa kanat görünümlerini her karede değil 2 karede bir çizmek eklenebilir.
- Panele bağlanmadı (index.html'e dokunulmadı; bağlama işi `sohbet/ofis-3d` dalında).
- Figürler prosedürel ve yarı gerçekçi: yüz ayrıntısı az, saç basit şekillerden; fotoğraf gerçekliğinde değil.
- Masaüstünde ana salonda kanat odaları açılı görünür; okunaklı hâli alttaki kanat şeritlerindedir.
- Yazı tipleri bu ortamda indirilemedi (ağ engeli); ekran görüntülerinde sistem yazı tipi var, panelde Space Grotesk ile görünür.
- 10 Kasım yarıya indirme yalnız `?yari` ile görsel olarak denendi; tarih koşulu kodda (İstanbul tarihi 10.11).
