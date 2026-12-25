# Lisanslar ve kaynaklar — 3D ofis karakterleri (v2)

Bu klasördeki her `.glb` yalnız CC0 (kamu malı) parçalardan ve stüdyonun kendi üretiminden oluşur.
Mixamo, Ready Player Me, mağaza varlığı, NC/editorial ya da lisansı belirsiz hiçbir şey kullanılmadı.

## 1. Üretim araçları (panele KOPYALANMAZ)

| Araç | Kaynak | Lisans | Not |
|---|---|---|---|
| MPFB 2 (MakeHuman Blender eklentisi) | https://github.com/makehumancommunity/mpfb2 | Kod: GPL-3.0-or-later | Yalnız üretim makinesinde çalışır; çıktı dosyalarına kod girmez. |
| Blender 5.1.2 Python modülü (`bpy`) | PyPI `bpy` | GPL | Yalnız üretim/render aracı. |
| numpy, scipy, Pillow | PyPI | BSD / HPND | Yalnız üretim aracı (doku üretimi). |
| meshoptimizer çözücü (`vendor/jsm/libs/meshopt_decoder.module.js`) | three.js r160 paketi | MIT | Panelde GLB açmak için. |
| Üretim betikleri `/home/claude/insan-uretim/v2/*.py` | Demir Games Studio | Stüdyonun kendi kodu | Panele kopyalanmaz. |

## 2. Gövde, yüz şekilleri, iskelet (CC0)

| Parça | Kaynak | Yazar | Lisans |
|---|---|---|---|
| hm08 temel insan modeli, yaş/cinsiyet/kilo/boy ve yüz hedefleri, ifade hedefleri (hafif gülümseme) | MPFB2 deposu `src/mpfb/data` (`LICENSE.ASSETS.md`) | MakeHuman ekibi (Data Collection AB, Joel Palmius, Jonas Hauquier) | CC0 1.0 |
| "default" iskelet + ağırlıklar (163 kemik, tüm karakterlerde ortak) | MPFB2 deposu `data/rigs/standard` | MakeHuman ekibi | CC0 1.0 |

## 3. CC0 varlık paketleri

Tümü: https://github.com/Makehuman-2/MH2_Asset_Repository_CCO/releases/tag/CC0 (depo lisansı CC0 1.0; commit `201ff6409432de7eb67b1b834b668b423cd655ff`). Makinece okunur kayıt: `MANIFEST.json`.

| Paket | Kullanılan parçalar | Yazar | Lisans |
|---|---|---|---|
| `legacy-mh_system_CC0.zip` | Ten dokuları: young_caucasian_female, young_caucasian_female2, young_african_female, young_asian_female, middleage_caucasian_male · Göz ağı: high-poly · Göz dokuları: brown, green, brownlight · Kaşlar: eyebrow001/002/006/007/008/009/010 · Kirpik: eyelashes01 · CEO: male_elegantsuit01 (takım+gömlek+kravat), shoes04 | Data Collection AB, Joel Palmius, Jonas Hauquier | CC0 1.0 |
| `legacy-realistic_eyes_CC0.zip` | Göz dokuları: diffuse_hazel, diffuse_amber, diffuse_blue, diffuse_grey | Topluluk (paket README: CC0) | CC0 1.0 |
| `legacy-mh_system_poses_CC0.zip` | `walk_female.bvh`, `walk_normal.bvh` (yürüme hareketi) | MakeHuman Community | CC0 1.0 |

## 4. Işık ortamı (yalnız önizleme render'ında; GLB'ye girmez)

| Parça | Kaynak | Yazar | Lisans |
|---|---|---|---|
| `lobby.exr` HDRI (512×256) | npm `@pmndrs/assets` (paket lisansı CC0 1.0); özgün kaynak Poly Haven | Poly Haven | CC0 1.0 |

## 5. Stüdyonun kendi üretimi (Demir Games Studio)

Aşağıdakiler CC0 gövdeden betikle türetildi ya da sıfırdan üretildi; hiçbir üçüncü taraf dosya içermez:

- **Saçlar** (tüm modeller): kart saç üreteci (`sac.py`) + tel dokusu (numpy ile çizilir).
- **Kıyafetler**: blazer ve yaka devriği, saten/ipek bluzlar, kalem/deri/A kesim mini etekler, yırtmaçlı midi etek,
  kruvaze elbise, dekolteli kalem elbise, omzu açık bluz, yüksek bel pantolon, V yakalı tulum, kısa ceket, kemerler (`giysi.py`).
- **Stiletto ayakkabılar** (ayak ağından kalıp + ince topuk) ve yüksek topuk ayak duruşu.
- **Takılar**: kolye, küpe, saat (`taki.py`); fincan ve telefon aksesuarları (v1'den, stüdyo modeli).
- **Makyaj, fondöten, ince çorap, saç dibi gölgesi**: ten dokusuna betikle işlenir (`yuz.py`).
- **Kumaş normal haritaları**: numpy ile üretilir.
- **Hareketler**: `poz` (zarif duruş), `bekleme` (nefesli), `telefon`, `kahve`, `oturup_yazma` anahtar kareleri (`hareket.py`).
  `yurume` CC0 BVH'den yeniden hedeflendi.

## 6. Kullanılmayanlar

v1'deki topluluk saç paketleri, elbise paketi ve ayakkabı paketi v2'de kullanılmadı (hepsi yerine stüdyo üretimi geçti).

## 7. Kaynak kontrolü — 26 Aralık 2026

Üç paket kaynaktan yeniden alınıp SHA-256 değerleri `MANIFEST.json` ile karşılaştırıldı: üçü de aynı. Depo lisansı (201ff64) CC0 1.0. MPFB `LICENSE.md` C bölümü gövde, hedef, doku, kıyafet, iskelet ve pozları CC0 sayıyor. `@pmndrs/assets` CC0-1.0, three.js ve fflate MIT.
