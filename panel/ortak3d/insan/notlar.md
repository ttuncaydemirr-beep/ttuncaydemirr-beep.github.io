# 3D ofis karakterleri — notlar (sade Türkçe)

## Ne yapıldı
- Açık kaynak MakeHuman/MPFB2 (Blender eklentisi) ile **10 yetişkin kadın + 1 erkek CEO** üretildi.
  Kodla çizilmiş figür değil; gerçek insan anatomisine sahip, iskeletli (rig'li), dokulu 3D modeller.
- Tüm varlıklar CC0 (kamu malı) ya da stüdyonun kendi işi. Ayrıntı: `LISANSLAR.md`.
- Her karakter iki sürüm: `<ad>.glb` (≤ 30 bin üçgen) ve `<ad>-15k.glb` (≤ 15 bin üçgen, zayıf telefonlar için).
- Önizlemeler `onizleme/` içinde: `<ad>-tam.png`, `<ad>-yuz.png`, hepsi yan yana `hepsi.png`,
  hareket örnekleri `hareketler.png`. Görüntüler doğrudan GLB dosyalarından Cycles (CPU) ile çekildi,
  yani panelde görünecek olanın aynısı (ışık hariç).

## Karakterler
| Dosya | Görünüş | Kıyafet |
|---|---|---|
| selin | açık ten, uzun kestane saç, yeşil göz | fildişi saten bluz + siyah mini etek, siyah topuklu |
| aylin | Akdenizli buğday ten, siyah küt kakül | kırmızı payetli kalem/mini elbise, siyah topuklu |
| zara | koyu ten, kısa afro | zümrüt yeşili V yaka askılı elbise, ten rengi topuklu |
| mei | Doğu Asyalı, düz siyah saç kakül | beyaz mini shift elbise, siyah topuklu |
| elif | açık ten, sarı at kuyruğu, mavi göz | pudra pembe bluz + antrasit mini etek, ten rengi topuklu |
| leyla | Orta Doğulu, koyu kahve topuz | bordo derin V yaka kalem elbise, siyah topuklu |
| nadia | esmer ten, siyah örgü | krem rengi bluz + dar pantolon takım, siyah topuklu |
| ece | açık ten, kızıl kısa bob | siyah anahtar delikli mini elbise, siyah stiletto bot |
| hana | Asyalı, koyu kahve ters bob | deve tüyü uzun kollu, bel dekupeli mini elbise, siyah stiletto bot |
| sofia | buğday ten, kumral dalgalı saç | şarap kırmızısı elbise, ten rengi topuklu |
| ceo | erkek, ~45 yaş | antrasit takım elbise, beyaz gömlek, bordo çizgili kravat, siyah ayakkabı |

Hepsi açıkça yetişkin (yaş ayarı 25–35, CEO ~45). Kıyafetlerde lacivert yok; sarı-lacivert yan yana yok.
Kadınlarda hafif makyaj (ruj + göz farı) var.

## Hareketler (her GLB'de aynı adlarla, 24 kare/sn)
| Ad | Ne | Kaynak |
|---|---|---|
| `yurume` | yerinde yürüme döngüsü (kadınlarda podyum yürüyüşü) | MakeHuman CC0 BVH |
| `bekleme` | ayakta nefes alıp hafif kıpırdanma, döngü | MakeHuman CC0 BVH |
| `telefon` | sağ elde telefon kulakta | elle (IK), stüdyo |
| `kahve` | fincanı bel hizasında tutup ara ara içme | elle (IK), stüdyo |
| `oturup_yazma` | sandalyede oturup klavyede yazma | elle, stüdyo |

- Telefon ve fincan GLB'nin içinde `aksesuar_telefon` / `aksesuar_fincan` düğümleri olarak var; **yalnız kendi
  animasyonunda görünür** (diğerlerinde ölçeği 0). three.js'de `AnimationMixer` ile ilgili klibi oynatmak yeterli.
- Yürüme yerinde; karakteri ileri götürmeyi panel kodu yapmalı (~1,1 m/sn uygun).
- Oturma: kalça eklemi yerden ~0,64–0,75 m (topuk ve boya göre). Sandalye oturağı ~0,50–0,55 m alınmalı,
  karakterin önüne masa konmalı (mini eteklerin oturuşta alt kısmını masa kapatır).
- Ölçü birimi metre, Y yukarı (glTF standardı). Ayakkabı tabanı y=0'da.
- İskelet: hepsinde aynı 163 kemikli MakeHuman "default" iskeleti (aynı kemik adları) → animasyonlar karakterler
  arasında paylaşılabilir.

## Telefon uygunluğu
- Üçgen: 30k sürüm 25.072–29.947, 15k sürüm 12.791–14.814 (aksesuarlar dahil).
- Doku: en çok 1024×1024, WebP (kalite 82). Karakter başına 7–9 doku.
- Dosya: 30k sürüm 2,2–2,6 MB; 15k sürüm 1,7–2,1 MB. 11 karakterin hepsi ~26 MB (30k) — panel ilk açılışta hepsini
  birden yüklememeli; telefonda 15k sürümü kullanmak ve sırayla yüklemek önerilir.
- Khronos glTF doğrulayıcısı: 22 dosyada **0 hata**; yalnız zararsız uyarılar (deri ağının kök düğümde olmaması,
  teğet uzayının yükleyicide üretilmesi).

## Kalite değerlendirmesi (dürüst)
- İyi: gerçek insan oranları ve yüzleri, düzgün iskelet ve doğal BVH hareketleri, çeşitli ten/saç/yüz, kıyafetler
  vücuda oturuyor ve hareketle birlikte bükülüyor. Kodla yapılmış figürlerden çok ileride.
- Sınır: Bu MakeHuman seviyesidir — iyi bir mobil oyun NPC'si gibi; fotoğraf gerçekliğinde veya AAA kalitesinde değil.
  - Saçlar az çokgenli "şerit/kask" tipi; bazılarında (Mei, Aylin, CEO) plastik/kask görünümü var.
  - Gözler basit (iris dokusu); göz kırpma ve yüz ifadesi animasyonu yok.
  - Kadınlar için CC0 blazer ceket bulunamadı; "blazer" yerine bluz + etek kullanıldı. Gerçek tulum da yok
    (Nadia'da bluz + pantolon aynı renkte).
  - Etekler kısaltılarak mini yapıldı; yürürken ve otururken yer yer küçük deri/kumaş geçişleri olabilir,
    oturunca etek uyluktan biraz ayrık durur.
  - Topuklularda ayak tabanı düz; ayakkabı topuğu biraz yer altına taşmasın diye karakter ~7 cm yükseltildi.
  - Kadın yürüyüşünde adımlar çapraz (podyum tarzı); bazı karelerde ayak yerden hafif kalkık görünebilir.
  - 163 kemiğin bir kısmı yüz kemiği; ileride hafiflik için 53 kemikli "game_engine" iskeletine geçilebilir.

## Olmayanlar / sıradakiler
- Daha gerçekçi saç (yoğun saç kartları + alfa), daha iyi göz (kornea + yansıma), yüz ifadeleri, göz kırpma.
- Kadın blazer ve tulum modellenmesi (Blender'da elle).
- Oturma/telefon/kahve için doğal mocap (lisansı doğrulanmış CC0 kaynak bulunursa).
- Devralan sanatçı için kurulum ve betikler: `/home/claude/insan-uretim/NASIL.md`.
