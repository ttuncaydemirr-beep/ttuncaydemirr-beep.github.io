# İnsan modelleri — rig ve dosya sözleşmesi (ilk set, MakeHuman/MPFB2, CC0)

- Biçim: glTF 2.0 ikili (GLB). Birim: metre, Y yukarı, model +Z yönüne bakar (glTF varsayılanı), ayaklar y=0.
- Ortak iskelet: 163 kemik (MPFB "default" rig); tüm karakterlerde aynı kemik adları ve sırası.
- Klipler (her dosyada): yurume, bekleme, telefon, kahve, oturup_yazma.
- Sürümler: `<ad>.glb` (tam) ve `<ad>-15k.glb` (telefon). Dokular WebP ≤ 1024 px.
- Lisans: LISANSLAR.md (MPFB2 verisi CC0, MH2_Asset_Repository_CCO paketleri CC0, telefon/fincan modelleri stüdyo yapımı).
- Güzelleştirilmiş v2 set aynı adlar, aynı iskelet ve aynı kliplerle bu klasörün yerine gelecek (yalnız dosya değişir, sözleşme değişmez).

| Dosya | Boyut (MB) | Üçgen | Kemik | Doku | Klipler |
|---|---|---|---|---|---|
| aylin-15k.glb | 1.98 | 14776 | 163 | 9 | 5 |
| aylin.glb | 2.50 | 29911 | 163 | 9 | 5 |
| ceo-15k.glb | 1.82 | 14618 | 163 | 8 | 5 |
| ceo.glb | 2.33 | 29676 | 163 | 8 | 5 |
| ece-15k.glb | 1.93 | 13059 | 163 | 9 | 5 |
| ece.glb | 2.35 | 25691 | 163 | 9 | 5 |
| elif-15k.glb | 1.95 | 14708 | 163 | 9 | 5 |
| elif.glb | 2.48 | 29749 | 163 | 9 | 5 |
| hana-15k.glb | 1.90 | 12791 | 163 | 9 | 5 |
| hana.glb | 2.32 | 25072 | 163 | 9 | 5 |
| leyla-15k.glb | 1.72 | 14747 | 163 | 7 | 5 |
| leyla.glb | 2.27 | 29860 | 163 | 7 | 5 |
| mei-15k.glb | 1.77 | 14732 | 163 | 8 | 5 |
| mei.glb | 2.28 | 29839 | 163 | 8 | 5 |
| nadia-15k.glb | 1.70 | 14698 | 163 | 8 | 5 |
| nadia.glb | 2.24 | 29726 | 163 | 8 | 5 |
| selin-15k.glb | 1.79 | 14723 | 163 | 9 | 5 |
| selin.glb | 2.32 | 29763 | 163 | 9 | 5 |
| sofia-15k.glb | 1.96 | 14758 | 163 | 8 | 5 |
| sofia.glb | 2.48 | 29933 | 163 | 8 | 5 |
| zara-15k.glb | 2.06 | 14814 | 163 | 7 | 5 |
| zara.glb | 2.57 | 29947 | 163 | 7 | 5 |

## Kemik adları

```
root
pelvis.L
upperleg01.L
upperleg02.L
lowerleg01.L
lowerleg02.L
foot.L
toe1-1.L
toe1-2.L
toe2-1.L
toe2-2.L
toe2-3.L
toe3-1.L
toe3-2.L
toe3-3.L
toe4-1.L
toe4-2.L
toe4-3.L
toe5-1.L
toe5-2.L
toe5-3.L
pelvis.R
upperleg01.R
upperleg02.R
lowerleg01.R
lowerleg02.R
foot.R
toe1-1.R
toe1-2.R
toe2-1.R
toe2-2.R
toe2-3.R
toe3-1.R
toe3-2.R
toe3-3.R
toe4-1.R
toe4-2.R
toe4-3.R
toe5-1.R
toe5-2.R
toe5-3.R
spine05
spine04
spine03
spine02
breast.L
breast.R
spine01
clavicle.L
shoulder01.L
upperarm01.L
upperarm02.L
lowerarm01.L
lowerarm02.L
wrist.L
finger1-1.L
finger1-2.L
finger1-3.L
metacarpal1.L
finger2-1.L
finger2-2.L
finger2-3.L
metacarpal2.L
finger3-1.L
finger3-2.L
finger3-3.L
metacarpal3.L
finger4-1.L
finger4-2.L
finger4-3.L
metacarpal4.L
finger5-1.L
finger5-2.L
finger5-3.L
clavicle.R
shoulder01.R
upperarm01.R
upperarm02.R
lowerarm01.R
lowerarm02.R
wrist.R
finger1-1.R
finger1-2.R
finger1-3.R
metacarpal1.R
finger2-1.R
finger2-2.R
finger2-3.R
metacarpal2.R
finger3-1.R
finger3-2.R
finger3-3.R
metacarpal3.R
finger4-1.R
finger4-2.R
finger4-3.R
metacarpal4.R
finger5-1.R
finger5-2.R
finger5-3.R
neck01
neck02
neck03
head
jaw
special04
oris02
oris01
oris06.L
oris07.L
oris06.R
oris07.R
tongue00
tongue01
tongue02
tongue03
tongue04
tongue07.L
tongue07.R
tongue06.L
tongue06.R
tongue05.L
tongue05.R
levator02.L
levator03.L
levator04.L
levator05.L
levator02.R
levator03.R
levator04.R
levator05.R
special01
oris04.L
oris03.L
oris04.R
oris03.R
oris06
oris05
special03
levator06.L
levator06.R
special06.L
special05.L
eye.L
orbicularis03.L
orbicularis04.L
special06.R
special05.R
eye.R
orbicularis03.R
orbicularis04.R
temporalis01.L
oculi02.L
oculi01.L
temporalis01.R
oculi02.R
oculi01.R
temporalis02.L
risorius02.L
risorius03.L
temporalis02.R
risorius02.R
risorius03.R
```
