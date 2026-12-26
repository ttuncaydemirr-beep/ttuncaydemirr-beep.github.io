# Demir Games Studio sitesi

Yayın adresi: https://ttuncaydemirr-beep.github.io

- Metinler, uygulama kartları ve gizlilik politikaları `src/` klasöründe.
- Site `python3 tools/build.py` ile üretilir; çıktı depo köküne yazılır.
- Uygulama durumu (test / yayında / yakında) `src/apps.json` içinde. "live" yapılınca kartta Google Play bağlantısı çıkar.
- `app-ads.txt` AdMob yayıncı kimliğini içerir; silinmemeli.
- `/davetiye/` artık YALNIZ YÖNLENDİRMEDİR: davetli sayfası Firebase Hosting'e taşındı (`https://zarfla-37da9.web.app/davetiye/`;
  kaynak Zarfla uygulama deposu: `assets/invite/invite.html` + `hosting-src/` + `tools/build_hosting.py`). Eski bağlantılar
  (`…github.io/davetiye/?id=…&g=…`) sonsuza dek çalışmalı: sayfa sorgu dizesini ve `#` parçasını koruyarak `location.replace`
  ile yeni adrese gider (betik yoksa meta yenileme + görünür bağlantı). Paylaşım önizlemesi (OG, `src/invite/og.png`) burada kalır.
  Bu sayfayı silmeyin. Yeniden üretmek için `python3 tools/make_invite_og.py` (Chrome + playwright gerekir).
- `/music/` ve `src/music/`: Zarfla müziklerinin lisanslı KAYNAĞI (fetch-music.yml). Davetli sayfası müziği Firebase Hosting'den
  sunar (build_hosting.py dosyaları buradan sha256 doğrulayarak alır). `/music/` eski uygulama sürümlerinin editör önizlemesi için
  bir süre daha yayında kalır.
- `/.well-known/assetlinks.json` davetiye uygulaması hazır olunca doldurulacak.
- Görünüm "Çini Bahçesi" (Kasım 2026): renkler ve yazı tipleri `src/tokens.css`, yerleşim `src/site.css`. Kural: sarı ile lacivert
  hiçbir yerde yan yana kullanılmaz. Üst bilgide yalnız Türk bayrağı (10 Kasım'da yarıya iner, `?yarim=1` önizleme), Atatürk
  portresi, dil menüsü ve açık/koyu tema düğmesi (`src/js/site.js`; `?theme=dark` önizleme) var. Google Play düğmesi logosuz, yazılı.
- Kurala uymayan ekran görüntüleri silinmez, `tools/build.py` içindeki `SKIP_SHOTS` listesiyle gizlenir.

## Güncel Bilgi İlkesi (Zarfla, 26 Aralık 2026)
`src/pages/zarfla/content.json` içindeki sayılar çıplak yazılmaz; `{{zf.counts.themes}}` gibi yer tutucular derlemede
`src/pages/zarfla/facts.json` dosyasından doldurulur. Bu dosya Zarfla deposundaki `facts/zarfla.json`'ın kopyasıdır; elle değiştirilmez.
Sayılar değişince derleme durur ve metinlerin 8 dilde gözden geçirilmesini ister (çoğul ekleri, yazıyla geçen sayılar);
gözden geçirdikten sonra derlemenin verdiği özet `facts_reviewed.txt` dosyasına yazılır. Fiyat, Zarfla deposunda doğrulanıp onaylanmadan yazılmaz.
