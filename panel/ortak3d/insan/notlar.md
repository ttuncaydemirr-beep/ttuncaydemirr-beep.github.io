# Notlar — 3D ofis karakterleri, ikinci set (v2)

## Ne var?
10 kadın çalışan + CEO. Her karakter için iki dosya:
- `<ad>.glb` — tam sürüm (en çok 40 bin üçgen; yüz dokusu 2048, diğerleri 512–1024, webp)
- `<ad>-15k.glb` — telefon sürümü (en çok 15 bin üçgen; yüz dokusu 1024, diğerleri 256–512)

Görseller `onizleme/` klasöründe: `hepsi.png`, her karakter için `<ad>-tam.png` ve `<ad>-portre.png`.

| Ad | Saç | Kıyafet |
|---|---|---|
| selin | kestane, uzun dalgalı | krem saten V yaka bluz + siyah kalem mini etek, ince siyah çorap |
| aylin | bakır, küt (bob) | bordo blazer + krem iç bluz + siyah mini etek, ten rengi çorap |
| zara | koyu, şık topuz | zümrüt V yakalı kruvaze elbise, kuşak, yırtmaç |
| mei | siyah, düz parlak uzun | beyaz ipek gömlek + siyah deri mini etek, ince siyah çorap |
| elif | sarışın, yüksek at kuyruğu | pudra omzu açık bluz + krem yüksek bel pantolon |
| leyla | kumral, uzun dalgalı | şarap rengi dekolteli kalem elbise |
| nadia | siyah, yan örgü | krem V yakalı tulum + kemer |
| ece | kızıl, uzun dalgalı | mürdüm kolsuz saten mini elbise |
| hana | bal köpüğü, omuz hizası | deve tüyü kısa ceket + siyah mini elbise, ince siyah çorap |
| sofia | platin, düz uzun | beyaz V yaka bluz + bordo yırtmaçlı midi etek, ten rengi çorap |
| ceo | kısa koyu saç | koyu antrasit takım, beyaz gömlek, bordo kravat |

Hepsi yetişkin (kadınlar yaklaşık 26–34, CEO 40'lı yaşlar). Lacivert yok; sarı ile lacivert yan yana değil.
Herkeste stiletto, küpe, saat; çoğunda kolye.

## Ek kombinler (26 Aralık) — toplam 25 kadın görünümü + CEO
Her kadının ana kombini `<ad>.glb`; ek kombinler `<ad>-k2.glb`, `<ad>-k3.glb` (hepsinin `-15k` sürümü de var).
İskelet, hareket adları ve yüz/saç aynı; yalnız kıyafet değişir. Toplu görsel: `onizleme/hepsi.png` (iki sıra).

| Dosya | Kombin |
|---|---|
| selin-k2 | şarap kadife dar midi elbise |
| selin-k3 | krem ipek bluz + siyah deri pantolon |
| aylin-k2 | zümrüt saten askılı elbise |
| aylin-k3 | siyah deri korse üst + krem yüksek bel pantolon |
| zara-k2 | beyaz derin V yakalı tulum + kemer |
| zara-k3 | kırmızı sırtı açık midi elbise |
| mei-k2 | kırmızı saten kruvaze mini elbise + siyah çorap |
| mei-k3 | siyah tül kollu bluz + pudra kalem etek |
| elif-k2 | siyah kısa blazer + beyaz mini etek |
| elif-k3 | şampanya payet omzu açık mini elbise |
| leyla-k2 | beyaz ipek bluz + siyah yüksek yırtmaçlı uzun etek |
| nadia-k2 | mürdüm kadife omzu açık mini elbise |
| ece-k2 | krem triko dar midi elbise + kemer |
| hana-k2 | petrol yeşili saten sırtı açık mini elbise |
| sofia-k2 | siyah payet askılı mini elbise + siyah çorap |

Kumaş artık vücuda oturuyor (dar kesim); yalnız göğüs ucu ayrıntısı gövdede düzlendi, kumaşta belirmiyor.
Ek kombinlerin tek tek portre/tam görseli yok; yalnız `hepsi.png` içinde görünüyorlar.
Tül kol kenarları ve bazı etek uçları yakından pürüzlü. Saçta tepe kabuğu ile uzunluklar arasında ton farkı var.


## Birinci sete göre ne değişti?
- **Yüz:** her kadına ayrı yüz ayarı (oval yüz, elmacık, çene, göz, burun, dudak), hafif gülümseme. Yüz artık ayrı,
  yüksek çözünürlüklü bir dokuda; makyaj (far, eyeliner, allık, ruj, aydınlatıcı) her kadında farklı tonda.
- **Saç:** hazır "kask" saçlar atıldı. Yeni saçlar şerit (kart) saç: kökten uca tel tel dokulu, omuzlara dökülüyor.
  8 renk, 6 model (uzun dalgalı, düz, küt, omuz hizası, at kuyruğu, topuz, yan örgü).
- **Kıyafet:** hazır elbiseler atıldı; hepsi stüdyoda gövdeye göre biçildi (blazer, tulum, kruvaze elbise vb.).
- **Ayakkabı:** ayak gerçek yüksek topuk duruşunda; herkeste ince topuklu sivri burun stiletto.
- **Duruş:** ağırlık tek bacakta, kalça hafif kaymış, eller doğal (`poz` hareketi). `bekleme` hareketi bu duruştan
  nefes alarak oynuyor.
- **Işık:** bordo stüdyo fonu, sıcak ana ışık, saç ve kenar ışıkları.

## Teknik
- Biçim: GLB (glTF 2.0), Khronos doğrulayıcıdan hatasız geçti (0 hata).
- İskelet: herkeste aynı 163 kemik (v1 ile aynı adlar). Kadınlarda ayak kemikleri topuklu duruşa göre.
- Hareketler (her dosyada 6 adet): `poz`, `bekleme`, `yurume`, `telefon`, `kahve`, `oturup_yazma`.
- Saç malzemesi GLB'de "alfa maske" olarak yazılır (telefonlarda sıralama hatası olmasın diye).
- Fincan ve telefon her dosyada var; yalnız `kahve` ve `telefon` hareketinde görünür.

## Dürüst değerlendirme — bilinen eksikler
- **Saç** hâlâ setin en zayıf yanı. Tepe kısmı artık tek parça yumuşak kabuk, uzunluklar ince şeritler ve ışığı
  yumuşak alıyor; ama yakın portrede şerit olduğu anlaşılıyor, tepe ile uzunluk arasında ton farkı kalabiliyor.
  Gerçek "oyun kapağı" saçı için elle modelleme ya da hazır profesyonel saç gerekir.
- **Kumaş:** dar kesim, vücuda oturuyor; göğüs ucu ayrıntısı kumaşta görünmüyor. Kumaşlarda gerçek kıvrım yok,
  etekler biraz kalıp gibi. Blazer yakasında küçük çentik kusurları var.
- **Ayakkabı:** herkes ince topuklu stiletto (ayak 37° topuk açısında). Ayakkabı biçimi sade/parametrik.
- Önizleme görselleri tam sürümden (40 bin üçgen) alındı. Görselde saç kenarı yumuşak; GLB'de saç "maske" olduğu
  için panelde daha keskin görünür. Ten parlaması (alt yüzey saçılma) ve saç parlaması yalnız görselde var.
- Hareketler panelde (three.js) **denenmedi**; dosyalar Blender'da üretildi ve Khronos doğrulayıcıdan hatasız geçti.
  `oturup_yazma` (etek/pantolon) ve `yurume` (topuk) panelde gözle kontrol edilmeli.
- 15k sürümlerin görseli alınmadı (yalnız üçgen sayısı ve doğrulama).
- Elif'in portresi, omzu açık bluz görünsün diye biraz daha geniş kadrajla alındı.
- Kaynak kaydı: `MANIFEST.json` (depo yolu, commit SHA, paket sha256, lisans alıntıları).

## Yeniden üretmek için
```bash
cd /tmp && python3 /home/claude/insan-uretim/v2/kur.py selin         # GLB'ler + blend
python3 /home/claude/insan-uretim/v2/render.py /home/claude/insan-uretim/v2/blend/selin.blend /home/claude/insan-cikti-v2/onizleme/selin ikisi 56 100
python3 /home/claude/insan-uretim/v2/hepsi.py /home/claude/insan-cikti-v2/onizleme/hepsi.png 40 100
cd /home/claude/insan-uretim/dogrula && node v2.mjs                   # glTF doğrulama
```
Tarifler: `/home/claude/insan-uretim/v2/tanim.py`. Betikler: `temel.py` (insan), `yuz.py` (ten/makyaj), `sac.py` (saç),
`giysi.py` (kıyafet/ayakkabı), `taki.py`, `hareket.py`, `disa.py` (GLB), `render.py`, `hepsi.py`.
