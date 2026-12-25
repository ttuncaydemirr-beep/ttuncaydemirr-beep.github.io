# Ortak 3D insan katmanı (`panel/ortak3d/`)

K4 Ofis Sokağı ve K6 Operasyon Merkezi sahnelerinin **ikisinin de kullandığı** gerçekçi karakter katmanı.
Sahne kendi odasını, ışığını, kamerasını kurar; insanları bu katman yükler, giydirir, yürütür ve oynatır.

## Klasör

| Dosya | Ne |
|---|---|
| `insan3d.js` | Katmanın kendisi (ES module, dışa aktarım `insanKur`) |
| `insan/` | Karakter GLB'leri: 10 kadın + CEO, her biri `<ad>.glb` (tam) ve `<ad>-15k.glb` (hafif) + `LISANSLAR.md` (hepsi CC0 / stüdyonun kendi işi) |
| `vendor/` | Three.js r160 (MIT, `THREE-LICENSE`) + GLTFLoader, SkeletonUtils, BufferGeometryUtils, RoomEnvironment (içe aktarımlar göreli yola çevrildi, import map gerekmez) |
| `ornek.html` | Örnek sahne: 12 kadın + CEO (6 yürüyen, 3 masada yazan, 2 telefonda, 1 kahveli) |
| `ornek-*.png` | Kontrol ekran görüntüleri (masaüstü, telefon, yakın plan, yüksek kalite) |

Örneği açmak: depo kökünde `python3 -m http.server 8790` → `http://127.0.0.1:8790/panel/ortak3d/ornek.html`
Seçenekler: `?kalite=orta|yuksek`, `?kamera=genel|yakin|masa`, `?azami=6`.

## API

```js
import * as THREE from '../ortak3d/vendor/three.module.min.js';   // TEK three kopyası: bunu kullanın
import { insanKur } from '../ortak3d/insan3d.js';

const insan = await insanKur(THREE, {
  kok: 'panel/ortak3d/insan/',  // GLB klasörü. Yeni set gelince yalnız bu değişir (ör. 'panel/ortak3d/insan-v2/')
  kalite: 'orta',               // 'orta' → -15k modeller + dokular 512 (ten/göz hariç) | 'yuksek' → tam modeller + gölge düşürme
  azami: 14,                    // aynı anda çizilecek en çok karakter (telefonda 14). Kameraya en yakınlar seçilir.
  // isteğe bağlı: golge (true/false), temasGolgesi (true), dokuSiniri (512/0), envMapIntensity (1),
  //               malzemeAyar: (malzeme, modelAdi) => {...}, tohum (sabit dağıtım için sayı)
});
await insan.yukle();            // hepsi; ya da insan.yukle(['selin','aylin','ceo'], { ilerleme:(i,n)=>... })

const k = insan.olustur({
  ad: undefined,                // boş bırakılırsa dağıtıcı seçer (10 kadın karışık sırayla, yakında aynı kişi olmaz)
  rol: 'calisan',               // 'calisan' | 'ceo'
  hareket: 'bekleme',           // 'yurume' | 'bekleme' | 'telefon' | 'kahve' | 'oturup_yazma'
  konum: new THREE.Vector3(2, 0, 1),  // ayak tabanı = konum.y (zemin)
  yon: 0,                       // radyan; 0 = +Z yönüne bakar
});
sahne.add(k.nesne);

k.hareketAyarla('telefon', 0.4);                          // yumuşak geçişle başka harekete
k.rotaVer([v1, v2, v3, v4], 1.0, true);                   // noktalar, hız m/sn, döngü
k.rotaVer([v1, v2], 1.1, false, { varinca: 'kahve' });    // varınca kahveye geçer (boşsa rastgele bekleme/telefon/kahve)
k.dur();                                                   // rotayı bırakır, beklemeye geçer
k.yokEt();

// her karede (sahnenin kendi döngüsünde):
insan.guncelle(dt, kamera);

// sahne kapanırken:
insan.yokEt();                  // tüm karakterler + geometri/malzeme/doku belleği
```

Ek: `insan.istatistik` → `{toplam, gorunur, guncellenen}`; `insan.azami = 8` (FPS düşerse anında azaltılabilir);
`insan.oturmaBilgisi()` → `{kalcaY, kalcaZ}` sandalye/masa yerleştirmek için; `k.ad`, `k.rota`, `k.anlikHiz`.

## Katman ne yapar

- Her GLB **bir kez** yüklenir, her kişi `SkeletonUtils.clone` ile çoğaltılır: aynı modelin kopyaları geometri, malzeme ve
  dokuyu paylaşır (13 kişi ≈ 160 geometri / 190 doku; 40 kişi olsa da aynı).
- Hareketler `AnimationMixer` ile; geçişler `crossFade`; her kişide rastgele faz ve ±%8 hız farkı (hepsi aynı anda adım atmaz).
- Yürüme klibi yerinde oynar; katman kişiyi ileri taşır ve adım hızını yürüme hızına göre ayarlar (her modelin doğal
  adımı yüklemede ölçülür, ~0,75–0,86 m/sn), böylece ayak kayması azalır.
- Rota: köşeleri erken alıp yumuşak döner, keskin dönüşte yavaşlar, son noktada yavaşlayıp varış hareketine geçer.
- Kaçınma: karşıdan gelenle ikisi de sağına kayar; duran ya da yavaş öndekinin yanından dolanır (sollar);
  aynı yöndeki öndekinin arkasında yavaşlar; yolu kesişende önceliği düşük olan bekler. Son güvence olarak
  kimse kimsenin 0,6 m yakınına giremez (120 sn'lik denemede en yakın geçiş 0,58 m, kilitlenme yok).
- Performans: kamera dışındakiler gizlenir ve animasyonları durur; en yakın `azami` kişi çizilir; uzaktakilerin
  animasyonu seyrek güncellenir (9 m'ye kadar her kare, 16 m'ye kadar 2 karede bir, 26 m'ye kadar 3'te bir, ötesi 5'te bir).
- Gölge: `yuksek`te karakterler gölge düşürür (sahnede `renderer.shadowMap` ve ışıkta `castShadow` açık olmalı);
  her iki kalitede ayak altında yumuşak temas gölgesi.
- Malzemeler GLB'deki gibi kalır (sRGB dokular GLTFLoader'da doğru işaretli). Kıyafet renklerine dokunulmaz
  (lacivert yok, sarı-lacivert yan yana yok kuralı modellerde zaten sağlanmış). Ten pürüzlülüğü en az 0,55 yapılır (plastik
  görünmesin); daha fazlası için `malzemeAyar`.

## K4 / K6'ya takma

1. Sahne dosyasında three'yi **`panel/ortak3d/vendor/three.module.min.js`** yolundan içe aktarın (K4 bugün
   `panel/ofis3d/vendor/` kopyasını kullanıyor; iki kopya olursa three iki kez yüklenir, konsolda uyarı çıkar).
2. `goster(kap, veri, ortak)` içinde, sahne kurulduktan sonra:

```js
const kalite = telefonMu ? 'orta' : 'yuksek';
const insan = await insanKur(THREE, { kok: 'panel/ortak3d/insan/', kalite, azami: telefonMu ? 14 : 30 });
await insan.yukle(['ceo', 'selin', 'aylin', 'zara']);       // önce birkaçı: ilk açılış hızlı
// ...odalar kurulurken kalanlar arka planda:
insan.yukle().then(() => calisanlariYerlestir());

// her odada: 1–2 masada oturan, kapı önünde telefonla konuşan, koridorda yürüyenler
const ot = insan.oturmaBilgisi();
const k = insan.olustur({ hareket: 'oturup_yazma', konum: sandalyeOnu, yon: masayaBakis });
// sandalye oturağı: konum + yön boyunca ot.kalcaZ, yükseklik ~0,50 m; masa tablası ~0,74 m, kalçadan ~0,6 m önde
sahne.add(k.nesne);

// CEO odası
insan.olustur({ rol: 'ceo', hareket: 'bekleme', konum: ceoNoktasi, yon: pencereyeBakis });

// döngüde
insan.guncelle(dt, kamera);
// prefers-reduced-motion: insan.guncelle(0, kamera) çağırın (poz uygulanır, hareket olmaz)
// yokEt(): insan.yokEt()
```

3. Canlılık olayları için: kalabalık → birkaç kişiyi `rotaVer([...kapıya], 1.1, false, { varinca: 'bekleme' })`;
   satış/kurye → bir kişi Hazine'ye rota; çökme → teknisyen yerine bir çalışan `telefon` hareketiyle.
4. Yeni karakter seti (`insan-cikti-v2`) hazır olunca `insan/` klasörünü değiştirmek ya da `kok`u yeni klasöre çevirmek yeterli
   (aynı adlar, aynı iskelet, aynı klip adları).

## Bilinen eksikler

- Yürüme sırasında hafif ayak kayması kalabilir (adım ölçümü yaklaşık); çok keskin köşede gövde dönerken ayaklar biraz kayar.
- Kaçınma basit kurallıdır; dar koridorda 4+ kişi karşı karşıya gelirse kısa süre birbirine 0,6 m'ye kadar yaklaşabilir.
- Oturma tek pozda (sandalye boyu modele göre ±5 cm oynayabilir); sohbet eden çift, göz kırpma, bakış çevirme klibi yok
  (GLB'lerde yok; yeni klip gelince `HAREKETLER` listesine eklemek yeterli).
- Örnek sahne yazılımsal WebGL ile denendi (~10 FPS); gerçek telefonda FPS ölçümü yapılmadı.

## v2 kombinleri ve `poz` klibi (26 Aralık 2026)

- Modeller v2 (CEO onaylı). Her kadının ana kombini `<ad>.glb`; bazılarında ek kombinler `<ad>-k2.glb`, `<ad>-k3.glb` (liste: `KOMBINLER`).
  Telefon/orta kalitede `-15k` sürümü, yüksek kalitede tam sürüm otomatik seçilir.
- Kombin yüklemek için adını verin: `await insan.yukle(['selin-k2', 'zara-k3', 'mei', 'ceo'])`.
- `olustur({ ad: 'selin-k2' })` ya da `olustur({ ad: 'selin', kombin: 2 })`. Ad verilmezse dağıtıcı yüklenmiş kişiler arasından
  seçer; aynı kişinin birden çok kombini yüklüyse sahnede en az kullanılanı verir. `k.kisi` kişi adını ('selin') verir.
- `HAREKETLER` artık `poz` (vitrin duruşu) içerir: `k.hareketAyarla('poz')`.
- `oturmaBilgisi(ad?)`: ad verilmezse yüklü ilk kadın modelinin ölçüsü.

## Küçültülmüş paket ve kalabalık modelleri (26 Aralık 2026)

- Paket ~110 MB → ~26 MB. GLB'ler meshopt ile sıkıştırıldı (`EXT_meshopt_compression`); `insan3d.js` çözücüyü kendisi bağlar.
  Başka bir yükleyici kullanacaksanız `GLTFLoader.setMeshoptDecoder(MeshoptDecoder)` gerekir (`vendor/jsm/libs/meshopt_decoder.module.js`, MIT).
- Pakette **yakın plan** için 10 kadın (`YAKIN`) + CEO var. Öteki kombinlerin özgün dosyaları `sohbet/ofis-3d-insan` dalında (85e4b51) durur.
  `yukle()` ad verilmezse `YAKIN` + CEO'yu indirir. `nadia` ana kombini kaldırıldı (kolları eksikti); yerine `nadia-k2`.
- **Kalabalık** için `<ad>-uzak` (24 görünüm, `UZAK`): tek örgü, tek malzeme, ~6 bin üçgen, ~200 kB; klipler `bekleme`, `yurume`, `oturup_yazma`.
  Parmak ve yüz kemikleri yoktur (40 kemik). `olustur({ ad: 'mei-k2-uzak', temasli: false })`. Ayrı üst sınır: `azamiUzak` (varsayılan 60).
- Bir kişinin bütün parçaları artık tek iskeleti paylaşır (parça başına ayrı kemik hesabı yok).
- Yürüyenler yalnız **aynı gruptaki** (aynı ebeveyn) ve aynı kattaki kişilerden kaçınır.
- Üretim betikleri: gizli veri deposu `play-paneli-veri/scripts/ofis3d/` (`sikistir.mjs`, `uzak.mjs`).
