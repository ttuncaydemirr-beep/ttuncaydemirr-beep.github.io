# Demir Apartmanı — Genel ekranın ana sahnesi

Genel ekrandaki kart artık izometrik "Yerleşke" kampüsünü değil, ön duvarı kaldırılmış 1930'lar İstanbul apartmanını çizer: ürünler katlardaki odalardır, çatıda bayrak köşesi ve Bereket serası, bodrumda hazine; aşağıda Karaköy sokağı (tramvay, dolmuş, taksi, simitçi, büfe) ve iskelede vapur. Onaylı konsept: `konsept-apartman.png`. Veri kodda gömülü değildir; panel yüklendikten sonra çalışma anında gelir.

**Faz 1 = durağan sahne.** Araçlar, insanlar, bayrak dalgası henüz hareket etmez; durum rozetleri / sayılar / oda içi veri görselleri Faz 2.

## Dosyalar

| Dosya | Görevi |
|---|---|
| `tema.js` | Gündüz / akşam / gece paletleri, İstanbul saati ve gün doğumu-batımı, SVG tanımları (gradyan + desen), **uygulama → oda eşleme tablosu** (`ODALAR`), kat sırası (`SIRA`). |
| `parcalar.js` | Saf çizim kitaplığı: dikdörtgen/yol/daire yardımcıları, insan (`kisi`), kedi, martı, bayrak, ışık havuzu. |
| `sahne.js` | `sahne(veri, {vakit, yariDirek})` → `{svg, vb, hits, kat, oda, dugum}`. Kat/oda yuvaları, her odanın çizimi, çatı, sokak, deniz. |
| `apartman.js` | `Apartman.goster(kap, veri, ayar)` (Yerleşke ile aynı biçim), kaydırma/yakınlaştırma, dokunma, vakit denetimi. |

`index.html`: dört `<script>`, kart ve `renderYerleske()`. Eski kampüs kodu (`panel/yerleske/`) silinmedi.

## Eski kampüse dönüş

Adrese `#yerleske=eski` (ya da `?yerleske=eski`) ekle: seçim cihazda saklanır (`localStorage.pp_sahne`). Yeniye dönmek: `#yerleske=yeni`. Apartman hata verirse kart kendiliğinden kampüse düşer.

## Kat / oda yuvası sistemi

1. Her uygulama `tema.odaBul(app)` ile (paket adı veya ad içinde geçen parça) bir oda türüne eşlenir: arrowtile, mozaik, tidy, miyo, lid, zarfla, bereket; eşleşmeyen = **genel ofis odası** (adı tabelada, rengi addan türetilir).
2. Katlar yukarıdan aşağı: **Fındık** (yalnız `veri.yt` varsa; tam genişlik), sonra yarım odalar ikişer ikişer (`SIRA` + genel odalar), **Zamanname** (yalnız `veri.site` varsa; tam genişlik) iki yarım kat sonrasına, kalan yarım odalar. Tek kalan oda **KİRALIK** boş daireyle eşleşir. En az 3 kat (eksik katlar Kiralık).
3. Zemin: lobi + Lobi Kahvesi; bodrum: hazine (tutar `veri.hazine.tutar`). **Bereket** kat almaz: çatıdaki sera (uygulama yoksa yerine bostan kasaları).
4. Bina yüksekliği = kat sayısı; gökyüzü ve komşu binalar yüksekliğe göre kayar, alttaki sokak/deniz sabit. Uygulama eklenir/çıkarılırsa sahne bozulmaz.
5. Veri durumları: Mozaik uygulaması var ama kurulum verisi yok → tadilat odası; veri varsa bitmiş oda. Fındık/Zamanname verisi `var:false` ise oda plastik örtü + "yapım aşamasında" tabelasıyla çizilir. Sürümü son 3 gün içinde çıkan en çok 2 uygulamanın odasının altına "YENİ SÜRÜM YAYINDA" flaması asılır.

Tıklama: oda → `uygulamayaGit(id)`, Fındık → `kanalaGit()`, Zamanname → `siteyeGit()`, hazine → `gelireGit()` (Yerleşke ile aynı geri çağrılar).

## Vakit ve bayraklar

* Vakit İstanbul duvar saatinden (cihaz saat dilimi ne olursa olsun): gece / akşam (gün batımı −0,5 sa … +0,7 sa, gün doğumu −0,6 … +0,4 sa) / gündüz. Dakikada bir denetlenir. Geliştirme için `?vakit=gece|aksam|gunduz` ve `?yari=1`.
* Bayraklar: Türk (en uzun, ortada), Galatasaray, DGS. **10 Kasım** (İstanbul tarihi; günler `tema.yariya`, kontrol Yerleşke'nin `Yerleske.yariDirekMi`) hepsi yarıya iner.
* Renk kuralı: sarı/altın lacivert-koyu mavinin yanında yok; gece göğü patlıcan moru, su turkuaz, yazılar Türkçe.

## Telefon

Sahne dikey; kart içinde yerel kaydırma kutusu (yüksekliği `min(68vh, 760px)`). Başlangıç: genişliğe sığdırılmış, en üstten (bayraklar). Yakınlaştırma: `+`, `−`, sığdır düğmeleri (krem zemin, bordo simge), iki parmak, Ctrl+tekerlek; yakınlaşınca yatay kaydırma da açılır. Masaüstünde sahne en çok 560 px genişliğinde ortalanır, fare ile sürüklenebilir.

## Başarım

Filtre / bulanıklık / `mix-blend-mode` yok; dokular tekrar eden küçük desenlerle (bir kez rasterlenir). Örnek veride ≈ 4.900 SVG düğümü (konseptte ≈ 5.100 + 41 filtre). Her yeniden çizim yalnız veri/vakit/10 Kasım değişince.

## Yeni oda eklemek

`sahne.js` → `odaXxx(x, y, w)` (yarım oda w≈336/330, tam 680; zemin y+191) yaz, `odaCiz` içindeki `switch`'e ekle; `tema.js` → `ODALAR` ve (yarım oda ise) `SIRA`'ya yaz. Yardımcılar: `oda`, `masa`, `ekran`, `sandalye`, `raf`, `saksi`, `sarkit`, `tabela`, `kisi`, `kedi`.
