# -*- coding: utf-8 -*-
"""index.html ve assets/css/ev.css üretir.  Çalıştır: python3 build.py"""
import json, os, re, html
import sanat as S

K = os.path.dirname(os.path.abspath(__file__))
PLAY = "https://play.google.com/store/apps/details?id=%s&amp;hl=tr&amp;referrer=utm_source=studyo-sitesi%%26utm_medium=anasayfa"

# ---- sahne yerleşimi (tasarım birimi) ----
DW, DH, DFY = 1440, 560, 392          # masaüstü sahnesi, döşeme çizgisi
MW, MH, MFY = 390, 390, 268           # telefon sahnesi
DMX, DMY, MMX, MMY = 300, 260, 130, 320
ORAN = {'kedi': 340 / 400, 'tahta': 240 / 300, 'kutu': 1, 'masa': 380 / 300, 'zarf': 130 / 110, 'soru': 110 / 130, 'puf': 220 / 150, 'raf': 340 / 130, 'saksi': 180 / 170}
D = {  # x, y, genişlik
    'masa': (1042, 238, 388), 'raf': (1078, 62, 322), 'puf': (236, 418, 200), 'saksi': (40, 396, 170),
    'tahta': (812, 26, 218), 'zarf': (1118, 268, 112), 'soru': (1236, 256, 90),
    'kedi': (503, 196, 300), 'kutu': (836, 364, 188), 'balon': (742, 196, 0),
}
M = {
    'masa': (196, 176, 200), 'raf': (0, 0, 0), 'puf': (0, 0, 0), 'saksi': (0, 0, 0),
    'tahta': (238, 8, 140), 'zarf': (232, 189, 62), 'soru': (296, 184, 50),
    'kedi': (4, 170, 180), 'kutu': (172, 272, 114), 'balon': (126, 166, 0),
}
LAMBA_D, LAMBA_M = (1042 + 300 * 388 / 380, 238 + 70 * 388 / 380), (196 + 300 * 200 / 380, 176 + 70 * 200 / 380)


def p(v):
    return ('%.3f' % v).rstrip('0').rstrip('.') + '%'


def konum(tab, W, H, x0=0):
    out = []
    for ad, (x, y, w) in tab.items():
        if ad in ('raf', 'puf', 'saksi') and w == 0:
            continue
        sel = '.balon' if ad == 'balon' else ('.s-' if ad in ('masa', 'raf', 'puf', 'saksi') else '.n-') + ad
        r = f'{sel}{{left:{p((x-x0)/W*100)};top:{p(y/H*100)}'
        if w:
            r += f';width:{p(w/W*100)}'
        out.append(r + '}')
    return ''.join(out)


def zemin_css(cls, W, H, mx, my, x0=0, gW=None):
    gW = gW or W
    return f'.{cls}{{left:{p(-(mx+x0)/W*100)};width:{p((gW+2*mx)/W*100)};top:{p(-my/H*100)};height:{p((H+my)/H*100)}}}'


def toz(tab, W, H, x0=0):
    s = ''
    for i, (x, y) in enumerate(tab):
        s += f'.toz:nth-of-type({i+1}){{left:{p((x-x0)/W*100)};top:{p(y/H*100)};animation-delay:-{i*1.7:.1f}s;animation-duration:{8+i%3*2}s}}'
    return s


TOZ_D = [(700, 90), (640, 130), (590, 60), (735, 150), (560, 110), (660, 180)]
TOZ_M = [(130, 60), (100, 90), (150, 120), (60, 70), (90, 140), (40, 110)]

konum_css = (
    '@media (max-width:559.98px){.zemin-d{display:none}' + zemin_css('zemin-m', MW, MH, MMX, MMY) + konum(M, MW, MH) + toz(TOZ_M, MW, MH)
    + f'.gece{{--lx:{p(LAMBA_M[0]/MW*100)};--ly:{p(LAMBA_M[1]/MH*100)}}}' + '}'
    '@media (min-width:560px) and (max-width:899.98px){.zemin-m{display:none}' + zemin_css('zemin-d', 1000, DH, DMX, DMY, 440, DW) + konum(D, 1000, DH, 440) + toz(TOZ_D, 1000, DH, 440)
    + f'.gece{{--lx:{p((LAMBA_D[0]-440)/1000*100)};--ly:{p(LAMBA_D[1]/DH*100)}}}' + '.s-puf,.s-saksi{display:none}}'
    '@media (min-width:900px){.zemin-m{display:none}' + zemin_css('zemin-d', DW, DH, DMX, DMY) + konum(D, DW, DH) + toz(TOZ_D, DW, DH)
    + f'.gece{{--lx:{p(LAMBA_D[0]/DW*100)};--ly:{p(LAMBA_D[1]/DH*100)};left:-25%;right:-25%}}' + '}'
)

# ---- CSS: koyu tema bloğunu iki seçiciye aç ----
css = open(os.path.join(K, 'ev.src.css'), encoding='utf-8').read()
m = re.search(r'/\*KOYU\*/(.*?)/\*/KOYU\*/', css, re.S)
koyu = m.group(1).strip()
css = css.replace(m.group(0), ':root[data-theme=dark]{' + koyu + '}\n@media (prefers-color-scheme:dark){:root:not([data-theme=light]){' + koyu + '}}')
css += '\n/* sahne yerleşimi (build.py üretir) */\n' + konum_css + '\n'
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
css = re.sub(r'\n\s*', '\n', css)
css = re.sub(r'\s*([{};,])\s*', r'\1', css).replace(';}', '}')
open(os.path.join(K, 'assets/css/ev.css'), 'w', encoding='utf-8').write(css)

# ---- içerik ----
APPS = [
    dict(slug='miyo', ad='Miyo', tur='Oyun', pkg='com.nilkaren.miyo', sayfa='/tr/miyo/', soz='Kedi ol, evi karıştır, ay ışığında rüya gör.'),
    dict(slug='arrowtile', ad='Arrowtile', tur='Oyun', pkg='com.arrowtile.puzzle', sayfa='/tr/arrowtile/', soz='Dokun, ok kaçsın. Süre yok, acele yok.'),
    dict(slug='tidy-nook', ad='Tidy Nook', tur='Oyun', pkg='com.tidynook.game', sayfa=None, soz='Kutuyu aç, her şeye yer bul, rahatla.'),
    dict(slug='lid-kocu', ad='LiD Koçu', tur='Uygulama', pkg='com.lidkocu.app', sayfa=None, soz='Almanca soruları çalış, Türkçesini de gör.', nt='Resmî uygulama değildir, BAMF ile bağlantılı değildir.'),
    dict(slug='zarfla', ad='Zarfla', tur='Uygulama', pkg='com.demirgamesstudio.zarfla', sayfa=None, soz='Davetiyeni hazırla, tek bağlantıyla WhatsApp’tan gönder.'),
]
ATOLYE = [
    ('Testte', [('apex-12-racing', 'APEX / 12', 'Gerçekçi 3D araba yarışı'), ('bereket-ciftligi', 'Bereket Çiftliği', 'Çiftliğini yönet: tarlalar, hayvanlar, işçiler'),
                ('apartman-aidat-defteri', 'Aidat Kutusu', 'Apartman yöneticileri için aidat ve gider defteri'), ('pistora', 'Pistora', 'Atletizm kulübünü yönet, kadronu seç ve Pist Kupası için yarış.')]),
    ('Yakında', [('gladyator', 'Gladyatör', 'Arenada bire bir kılıç düellosu'), ('mozaik-mantik', 'Mozaik Mantık', 'Her satır, sütun ve bölgeye bir taş: sakin bir mantık bulmacası'),
                 ('zamanname-gunun-tarihi', 'Zamanname: Günün Tarihi', 'Her gün bir tarih sahnesi: hangi yıldı?'), ('vardiya-cebi', 'Kazanyol', 'Kuryeler ve sürücüler için kazanç ve gider defteri')]),
]
METIN = {"left": "Kalan ok:", "win": "Harika, tahta boş!", "tidied": "Yerleşen:", "clean": "Tertemiz oldu!", "right": "Doğru cevap!", "meow": "Miyav!"}


def kart(a):
    ad = f'<h3>{a["ad"]}</h3>'
    ad = f'<a class="k-ad" href="{a["sayfa"]}" lang="en">{ad}</a>' if a['sayfa'] else f'<span class="k-ad" lang="en">{ad}</span>'
    if a['slug'] in ('lid-kocu', 'zarfla'):
        ad = ad.replace(' lang="en"', '')
    nt = f'<p class="k-not">{a["nt"]}</p>' if a.get('nt') else ''
    img = f'<img src="assets/icons/{a["slug"]}-192.webp" alt="" width="52" height="52" decoding="async">'
    ikon = f'<a class="k-ikon" href="{a["sayfa"]}" tabindex="-1" aria-hidden="true">{img}</a>' if a['sayfa'] else f'<span class="k-ikon">{img}</span>'
    return (f'<li class="kart" data-app="{a["slug"]}">{ikon}'
            f'<div class="k-bas">{ad}<span class="k-tur">{a["tur"]}</span></div><p class="k-soz">{a["soz"]}</p>{nt}'
            f'<a class="indir" href="{PLAY % a["pkg"]}" rel="noopener" aria-label="{a["ad"]}: Google Play&#x27;den indir">Google Play&#x27;den indir</a></li>')


def raf_grup(bas, ogeler):
    li = ''.join(f'<li class="mk"><div class="mk-cizim" aria-hidden="true">{S.maket(s)}</div><h3>{html.escape(ad)}</h3><p>{html.escape(soz)}</p></li>' for s, ad, soz in ogeler)
    return f'<div class="raf-grup"><h3 class="etiket">{bas}</h3><ul>{li}</ul></div>'


POSTA = ('<svg viewBox="0 0 110 96" aria-hidden="true" focusable="false"><ellipse cx="55" cy="90" rx="40" ry="4.5" fill="#2a1006" opacity=".25"/>'
         '<rect x="50" y="50" width="9" height="40" rx="2" fill="url(#g-ahsap-k)"/>'
         '<path d="M14,34 a20,20 0 0 1 20,-20 H80 a18,18 0 0 1 18,18 V58 H14Z" fill="#2FA596"/><path d="M14,34 a20,20 0 0 1 40,0 V58 H14Z" fill="#1F756B"/>'
         '<path d="M22,34 a12,12 0 0 1 24,0 V52 H22Z" fill="#12403A"/><path d="M26,52 V40 l14,-5 v17Z" fill="#FBF3E4"/><path d="M28,44 l8,-3" stroke="#C4382B" stroke-width="2" stroke-linecap="round"/>'
         '<path d="M36,14 H80" stroke="#9FE3D5" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>'
         '<path d="M84,34 V8" stroke="#8A6A4A" stroke-width="3" stroke-linecap="round"/><path d="M84,8 h14 v11 h-14Z" fill="#E7735C"/></svg>')

ust = '''<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="/tr/"><img src="assets/img/logo.svg" alt="" width="32" height="32"><span>Demir Games Studio</span></a>
    <nav class="menu"><a href="#apps">Uygulamalar</a><a href="#web">Web ve video</a><a href="#support">Destek</a><a href="/privacy/">Gizlilik</a></nav>
    <div class="top-end">
      <div class="flags">
        <div class="pole"><canvas data-flag="tr" role="img" aria-label="Türk bayrağı"></canvas></div>
        <img class="ataturk" src="assets/photos/ataturk-192.webp" alt="Mustafa Kemal Atatürk" width="44" height="44">
      </div>
      <details class="langs"><summary aria-label="Dil"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 12h18M12 3c2.6 2.6 4 5.6 4 9s-1.400 6.400-4 9c-2.600-2.600-4-5.600-4-9s1.400-6.400 4-9z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><span>Türkçe</span></summary><nav aria-label="Dil"><a href="/tr/" lang="tr" hreflang="tr" aria-current="true">Türkçe</a><a href="/en/" lang="en" hreflang="en">English</a><a href="/de/" lang="de" hreflang="de">Deutsch</a><a href="/ar/" lang="ar" hreflang="ar">العربية</a><a href="/es/" lang="es" hreflang="es">Español</a><a href="/pt/" lang="pt" hreflang="pt">Português</a><a href="/ru/" lang="ru" hreflang="ru">Русский</a><a href="/id/" lang="id" hreflang="id">Bahasa Indonesia</a></nav></details>
      <button class="theme-btn" type="button" aria-label="Açık/koyu tema" title="Açık/koyu tema"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path class="sun" d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5v3m0 14v3M2 12h3m14 0h3M4.900 4.900 7 7m10 10 2.100 2.100M4.900 19.100 7 17M17 7l2.100-2.100" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="moon" d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>
    </div>
  </div>
</header>'''

zd = S.zemin('zemin-d', DW, DH, DFY, (512, 44, 236, 232), mx=DMX, my=DMY, vx=660)
zm = S.zemin('zemin-m', MW, MH, MFY, (30, 30, 122, 132), mx=MMX, my=MMY, vx=150, serit=44, tahta=52)

sahne = f'''<div class="sahne">
{zd}{zm}
<div class="sus s-raf">{S.RAF}</div><div class="sus s-masa">{S.MASA}</div><div class="sus s-puf">{S.PUF}</div><div class="sus s-saksi">{S.SAKSI}</div>
<div class="nesne n-tahta" role="button" tabindex="0" data-app="arrowtile" aria-label="Arrowtile: tahtadan bir ok çıkar">{S.TAHTA}</div>
<button class="nesne n-zarf" type="button" data-app="zarfla" aria-pressed="false" aria-label="Zarfla: zarfı aç veya kapat">{S.ZARF}</button>
<button class="nesne n-soru" type="button" data-app="lid-kocu" aria-pressed="false" aria-label="LiD Koçu: soruyu cevapla">{S.SORU}</button>
<button class="nesne n-kedi" type="button" data-app="miyo" aria-label="Miyo: kediyi miyavlat">{S.KEDI}</button>
<button class="nesne n-kutu" type="button" data-app="tidy-nook" aria-label="Tidy Nook: bir eşyayı kutuya yerleştir">{S.KUTU}</button>
<i class="toz"></i><i class="toz"></i><i class="toz"></i><i class="toz"></i><i class="toz"></i><i class="toz"></i>
<div class="gece"></div>
<span class="balon" aria-hidden="true">Miyav!</span>
</div>'''

sayfa = f'''<!DOCTYPE html>
<html lang="tr" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Demir Games Studio – Mobil oyunlar ve uygulamalar</title>
<meta name="description" content="Türkiye&#x27;den küçük, bağımsız bir aile stüdyosuyuz; mobil oyunlar ve uygulamalar yapıyoruz.">
<script>try{{var t=localStorage.getItem("dgs-theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}}catch(e){{}}var m=/[?&]theme=(dark|light)/.exec(location.search);if(m)document.documentElement.setAttribute("data-theme",m[1]);</script>
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/bricolage-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/site.css">
<link rel="stylesheet" href="assets/css/ev.css">
<script src="assets/js/flags.js" defer></script>
<script src="assets/js/site.js" defer></script>
<script src="assets/js/ev.js" defer></script>
</head>
<body class="home ev">
<a class="skip" href="#main">İçeriğe geç</a>
{ust}
<main id="main">
{S.DEFS}
<section class="ev-kok" id="apps" aria-labelledby="baslik">
<div class="ev-ic">
<div class="giris"><h1 id="baslik">Dokun.<br> Bir şeyler <em>olacak.</em></h1><p>Oyun ve uygulama yapan küçük bir aile stüdyosuyuz.</p></div>
{sahne}
</div>
<p class="sr-only" id="ev-durum" role="status" aria-live="polite"></p>
</section>
<section class="sergi" aria-label="Yayındaki uygulamalar"><div class="sergi-ic">
<div class="grup g-oyna"><h2 class="etiket">Oyna</h2><ul>{''.join(kart(a) for a in APPS[:3])}</ul></div>
<div class="grup g-is"><h2 class="etiket">İşini gör</h2><ul>{''.join(kart(a) for a in APPS[3:])}</ul></div>
</div></section>
<div class="kiris" aria-hidden="true"></div>
<section class="atolye" id="atolye" aria-labelledby="atolye-bas"><div class="kat-ic">
<div class="kat-bas"><h2 id="atolye-bas">Atölyede</h2><p>Henüz bitmeyenler rafta, maket hâlinde bekliyor.</p></div>
<div class="raflar">{''.join(raf_grup(b, o) for b, o in ATOLYE)}</div>
</div></section>
<div class="kiris" aria-hidden="true"></div>
<section class="kat3" id="web" aria-labelledby="web-bas"><div class="kat-ic">
<div class="kat-bas"><h2 id="web-bas">Oku ve izle</h2></div>
<div class="oiler">
<article class="oi"><div class="oi-kitap"><img src="assets/photos/zamanname-192.webp" alt="" width="86" height="104" loading="lazy" decoding="async"></div><div><h3>Zamanname</h3><p>Tarih, hikâye gibi.</p><a class="dugme2" href="https://zamanname.com/" rel="noopener">Hikâye oku</a></div></article>
<article class="oi"><div class="oi-tv"><img src="assets/photos/findik-192.webp" alt="" width="86" height="68" loading="lazy" decoding="async"></div><div><h3>Fındık’ın Masal Ormanı</h3><p>Fındık ve arkadaşlarıyla masal zamanı.</p><a class="dugme2" href="https://www.youtube.com/channel/UCI_Xm6-cKgaYXUtGaHE9k2w" rel="noopener">Masal izle</a></div></article>
<article class="oi destek" id="support"><div class="oi-posta">{POSTA}</div><div><h3>Destek</h3><p>Yardım, hata bildirimi ya da veri silme talebi için bize yaz.</p><a class="dugme2" href="mailto:destek@demirgamesstudio.com">destek@demirgamesstudio.com</a></div></article>
</div>
</div></section>
<section class="soz" aria-label="Atatürk"><div class="soz-ic">
<div class="soz-cerceve"><img src="assets/photos/ataturk-192.webp" alt="Mustafa Kemal Atatürk" width="90" height="110" loading="lazy" decoding="async"></div>
<figure><blockquote><p>“Egemenlik kayıtsız şartsız milletindir.”</p></blockquote><figcaption><bdi>Mustafa Kemal Atatürk</bdi></figcaption>
<p class="nov10" hidden>10 Kasım 1938&#x27;de aramızdan ayrılan Gazi Mustafa Kemal Atatürk&#x27;ü saygı ve özlemle anıyoruz.</p></figure>
</div></section>
</main>
<footer class="foot"><div class="wrap foot-in"><p>© 2026 Demir Games Studio</p><p><a href="/privacy/">Gizlilik</a></p></div></footer>
<script type="application/json" id="ev-metin">{json.dumps(METIN, ensure_ascii=False)}</script>
</body>
</html>
'''
sayfa = re.sub(r'(\d)\.(\d)00\b', r'\1.\2', sayfa)   # 65.500 -> 65.5
open(os.path.join(K, 'index.html'), 'w', encoding='utf-8').write(sayfa)
print('index.html', len(sayfa.encode()), 'ev.css', len(css.encode()))
