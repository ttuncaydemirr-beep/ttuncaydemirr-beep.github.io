# K6 Operasyon Merkezi 3D — lisanslar

Ücretli ya da lisansı belirsiz hiçbir şey kullanılmadı. Dışarıdan gelen her dosya aşağıda; gerisi Demir Games Studio'nun kendi kodu.

| Parça | Dosya | Kaynak | Lisans |
|---|---|---|---|
| Three.js r160 çekirdek (ortak kopya) | `../ortak3d/vendor/three.module.min.js` | https://github.com/mrdoob/three.js | MIT — `../ofis3d/vendor/THREE-LICENSE.txt` |
| Three.js r160 eklentileri: EffectComposer, RenderPass, ShaderPass, MaskPass, Pass, UnrealBloomPass, GTAOPass, SMAAPass, OutputPass; CopyShader, LuminosityHighPassShader, GTAOShader, PoissonDenoiseShader, SMAAShader, OutputShader; EXRLoader; Reflector; RoomEnvironment; SimplexNoise | `vendor/jsm/...` | three.js `examples/jsm` (npm `three@0.160.0`) — yalnız `from 'three'` satırı ortak kopyaya çevrildi | MIT — `vendor/jsm/THREE-LICENSE.txt` |
| fflate 0.6.9 (EXR açmak için, three.js ile gelir) | `vendor/jsm/libs/fflate.module.js` | https://github.com/101arrowz/fflate | MIT (dosya başında) |
| Çevre ışığı (HDRI) "lobby" | `varlik/lobby.exr` | npm `@pmndrs/assets@1.7.0` → `hdri/lobby.exr` (https://github.com/pmndrs/assets) | CC0-1.0 |
| Normal haritaları 0004, 0007, 0014, 0015, 0021 | `varlik/normal-00xx.webp` | npm `@pmndrs/assets@1.7.0` → `normals/00xx.webp` | CC0-1.0 |

Kendi üretimimiz (kodla, dış dosya yok):
- **Bütün insan figürleri** (gövde, yüz, saç, kıyafet, takı, iskelet ve hareketler): `m3-insan.js`. Hazır insan modeli kullanılmadı.
- Salon, canlı ekran, masalar, köprü, proje odaları ve objeleri, vapur, martılar: `m3-dunya.js`.
- Dokular (ahşap, taş, halı, akustik panel, cam parıltısı, yüzler, ekran görüntüleri, tabelalar, afişler, Boğaz manzarası, bayraklar): tarayıcıda canvas ile çizilir.

Notlar:
- Yazı tipleri: panelin zaten yüklediği Space Grotesk / Plus Jakarta Sans (SIL OFL); yüklenmezse sistem yazı tipi.
- Bayraklar: Türk bayrağı, logosuz sarı-kırmızı iki renkli bayrak, Demir Games Studio bayrağı (DGS). Kulüp logosu yok.
- Dış varlıkların toplamı ≈ 0,43 MB (`varlik/`), eklentiler ≈ 0,38 MB (`vendor/jsm/`).
