# Lisanslar ve kaynaklar — 3D ofis karakterleri

Bu klasördeki her `.glb` dosyası aşağıdaki serbest lisanslı parçalardan üretildi. Panele kopyalanan her şey
CC0 (kamu malı) ya da stüdyonun kendi işidir. Mixamo, Ready Player Me, mağaza varlığı, NC/editorial ya da
lisansı belirsiz hiçbir şey kullanılmadı.

## 1. Üretim araçları (panele KOPYALANMADI)

| Araç | Kaynak | Lisans | Not |
|---|---|---|---|
| MPFB 2.0.18 (MakeHuman Blender eklentisi) | https://github.com/makehumancommunity/mpfb2 | Kod: GPL-3.0-or-later | Yalnız üretim makinesinde çalıştı; kodu çıktıya girmez. |
| Blender 5.1.2 Python modülü (`bpy`) | PyPI `bpy` | GPL | Yalnız üretim aracı. |
| Üretim betikleri (`/home/claude/insan-uretim/araclar/*.py`) | Demir Games Studio | Stüdyonun kendi kodu | Panele kopyalanmadı. |

GLB dosyaları bu araçların *çıktısıdır*; GPL çıktı dosyalarına geçmez. MPFB'nin kendisi de MakeHuman ile üretilen
karakterlerin CC0 olduğunu belirtir.

## 2. Karakter gövdesi, yüz şekilleri ve iskelet

| Parça | Kaynak | Yazar | Lisans |
|---|---|---|---|
| hm08 temel insan modeli (`base.obj`) | MPFB2 deposu `src/mpfb/data/3dobjs` | MakeHuman ekibi (Data Collection AB, Joel Palmius, Jonas Hauquier) | CC0 1.0 (`LICENSE.ASSETS.md`) |
| Yaş/cinsiyet/kilo/boy ve yüz hedefleri (`targets/*`) | MPFB2 deposu `src/mpfb/data/targets` | MakeHuman ekibi | CC0 1.0 |
| "default" iskelet ve ağırlıklar (`rig.default.json`, `weights.default.json`) — 163 kemik, tüm karakterlerde ortak | MPFB2 deposu `src/mpfb/data/rigs/standard` | MakeHuman ekibi | CC0 1.0 |
| Makyaj maskeleri (`mpfb_lips.jpg`, `mpfb_eyelids.jpg`) — ruj/far bölgesi için | MPFB2 deposu `src/mpfb/data/textures` | MakeHuman ekibi | CC0 1.0 |

## 3. Ten, göz, kaş, kirpik, saç, kıyafet, ayakkabı

Tümü şu depodan, `CC0` etiketli sürüm paketleri olarak indirildi:
https://github.com/Makehuman-2/MH2_Asset_Repository_CCO/releases/tag/CC0 (depo lisansı: CC0 1.0; her paketin README'si de CC0 diyor)

| Paket (zip) | Kullanılan parçalar | Yazar (dosya başlığı / manifest) | Lisans |
|---|---|---|---|
| `legacy-mh_system_CC0.zip` (MakeHuman sistem varlıkları) | Tenler: young_caucasian_female, young_caucasian_female2, young_african_female, young_asian_female, middleage_caucasian_female, middleage_caucasian_male · Göz: low-poly + göz dokuları (green, blue, bluegreen, brown, brownlight) · Kaşlar: eyebrow001/002/006/007/008/009/010 · Kirpik: eyelashes01 · Saç: long01, afro01, ponytail01, braid01, short02 · Kıyafet: female_elegantsuit01, female_casualsuit01, male_elegantsuit01, shoes04 | Data Collection AB, Joel Palmius, Jonas Hauquier ("explicitly released as CC0 in september 2020") | CC0 1.0 |
| `legacy-dresses_pk1_CC0.zip` | dress_knee_halter, dress_shift, dress_midi_halter, dress_keyhole_neck, dress_cut_outs (yazar MRT); sequend_bodikon (Cortu Johnstone); BlackDress (yazar "unknown", dosyada ve manifestte CC0) | MRT, Cortu Johnstone, bilinmeyen topluluk üyesi | CC0 1.0 |
| `legacy-CC0_Footwear_pk1.zip` | peeptoepumps, booties_stiletto | MRT | CC0 1.0 |
| `legacy-community_hair_pack1_CC0.zip` | bob_blunt_bangs, bob_curled_under, bob_inverted (MRT); straight_bangs, strawberry_cloud (Cortu Johnstone); Messy_Bun (Rehman) | MRT, Cortu Johnstone, Rehman | CC0 1.0 |

Not: Tüm kıyafet/saç dokuları stüdyoda yeniden renklendirildi (desen kaldırma, renk değiştirme), etekler kısaltıldı
ve ağlar azaltıldı. CC0 buna izin verir; atıf zorunlu değildir ama yukarıda kayıt için tutuldu.

## 4. Hareketler (animasyonlar)

| Animasyon | Kaynak | Yazar | Lisans |
|---|---|---|---|
| `yurume` (kadınlar: walk_female.bvh, CEO: walk_normal.bvh) | `legacy-mh_system_poses_CC0.zip`, aynı CC0 depo | MakeHuman Community (README: "punkduck's idles & walks" dahil) | CC0 1.0 |
| `bekleme` (idle1.bvh, döngü dikişi yumuşatıldı) | `legacy-mh_system_poses_CC0.zip` | MakeHuman Community | CC0 1.0 |
| `telefon`, `kahve` | bekleme hareketinin üstüne iskelette elle anahtar kare / 2 kemikli IK | Demir Games Studio | Stüdyonun kendi işi |
| `oturup_yazma` | Sıfırdan iskelette elle kurulan oturma pozu + klavye el hareketi | Demir Games Studio | Stüdyonun kendi işi |

Mixamo ya da CMU ham verisi kullanılmadı.

## 5. Aksesuarlar

| Parça | Kaynak | Lisans |
|---|---|---|
| `aksesuar_fincan` (kahve fincanı), `aksesuar_telefon` (akıllı telefon) — her GLB'nin içinde, yalnız ilgili animasyonda görünür | Blender'da stüdyo tarafından modellendi | Stüdyonun kendi işi |
