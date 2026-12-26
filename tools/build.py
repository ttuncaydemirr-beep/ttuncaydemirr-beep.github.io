#!/usr/bin/env python3
"""Demir Games Studio sitesini üretir.

Girdiler (src/):
  content.json            uygulama kartları, stüdyo metinleri, arayüz metinleri (tr/en/de/ar)
  apps.json               uygulamaların yayın durumu ve sırası
  tokens.css              görsel kimlik (renkler, yazı tipleri)
  privacy/<slug>/<lang>.html   gizlilik politikası parçaları
  terms/<slug>/<lang>.html     kullanım koşulları parçaları (+ meta.json başlıkları) → terms/<slug>/index.html
  music/                  Zarfla davetiye müzikleri (manifest.json + <id>.mp3; .github/workflows/fetch-music.yml üretir)
Çıktılar depo köküne yazılır. Çalıştırma:  python3 tools/build.py
"""
import html
import json
import re
import shutil
from pathlib import Path

import ev  # ana sayfa: Stüdyonun Evi

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
SITE_URL = "https://ttuncaydemirr-beep.github.io"
LANGS = ["tr", "en", "de", "ar", "es", "pt", "ru", "id"]   # sitenin dilleri (Kasım 2026: 8 dil)
BASE_LANGS = ["tr", "en", "de", "ar"]   # her uygulama belgesinde zorunlu diller
LANG_NAMES = {"tr": "Türkçe", "en": "English", "de": "Deutsch", "ar": "العربية",
              "es": "Español", "pt": "Português", "ru": "Русский", "id": "Bahasa Indonesia"}
# Hukuki metinler (gizlilik / kullanım koşulları) için ek çeviri dilleri: stüdyo sitesinin kendisi 4 dilde kalır (LANGS);
# bu diller yalnız src/privacy|terms/<slug>/<dil>.html dosyası varsa o sayfada sekme olarak görünür. Çeviri bilgi amaçlıdır,
# çelişkide Türkçe/İngilizce sürüm geçerlidir (çeviri dosyalarının başında belirtilir).
DOC_LANGS = LANGS + ["fr", "it"]
LANG_NAMES.update({"fr": "Français", "it": "Italiano"})
# Ek diller için "stüdyoya dön" bağlantısı (stüdyo ana sayfası 4 dilde; bu diller İngilizce ana sayfaya gider).
BACK_LABELS = {"es": "Volver al estudio", "pt": "Voltar ao estúdio", "ru": "Вернуться в студию", "id": "Kembali ke studio"}
EMAIL = "destek@demirgamesstudio.com"

import hashlib
ASSET_V = hashlib.sha1(b"".join((SRC / f).read_bytes() for f in ("tokens.css", "site.css", "js/flags.js", "js/site.js", "worlds.css", "js/worlds.js", "ev/ev.css", "js/ev.js"))).hexdigest()[:8]

def fv(rel):
    """Görsel dosyasının içeriğine göre ?v= ekler; görsel değişince tarayıcı eskisini önbellekten göstermez."""
    f = SRC / rel
    return "?v=" + hashlib.sha1(f.read_bytes()).hexdigest()[:8] if f.exists() else ""
content = json.loads((SRC / "content.json").read_text(encoding="utf-8"))
apps_cfg = json.loads((SRC / "apps.json").read_text(encoding="utf-8"))
apps_by_slug = {a["slug"]: a for a in content["apps"]}

# Sahibin kuralı: sarı ile lacivert hiçbir yerde yan yana gelmez. Aşağıdaki ekran görüntülerinde lacivert zemin üstünde
# sarı öğe var; dosyalar silinmez ama sitede gösterilmez (uygulamanın kendi arayüzü düzeltilince listeden çıkarılır).
# Biçim: (slug, görüntü numarası) -> src/shots/<slug>/<dil>-<numara>.webp
SKIP_SHOTS = {("bereket-ciftligi", 1), ("bereket-ciftligi", 2)}

# Tema: kayıtlı seçim (ya da ?theme=dark|light) sayfa boyanmadan önce uygulanır.
THEME_BOOT = ('<script>try{var t=localStorage.getItem("dgs-theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}catch(e){}'
              'var m=/[?&]theme=(dark|light)/.exec(location.search);if(m)document.documentElement.setAttribute("data-theme",m[1]);</script>')
THEME_ICON = ('<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">'
              '<path class="sun" d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
              '<path class="moon" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>')


def esc(s):
    return html.escape(str(s), quote=True)


def ui(lang, key):
    return content["ui"].get(lang, {}).get(key) or content["ui"]["en"].get(key, key)


def doc_langs(d):
    """Bir belge klasöründe parçası bulunan diller (DOC_LANGS sırasıyla); tr ve en zorunludur."""
    langs = [l for l in DOC_LANGS if (d / f"{l}.html").is_file()]
    missing = [l for l in BASE_LANGS if l not in langs]
    if missing:
        raise SystemExit(f"{d}: eksik zorunlu dil dosyası: {missing}")
    return langs


def dir_of(lang):
    return "rtl" if lang == "ar" else "ltr"


# Paylaşım önizlemesi (WhatsApp, Instagram, X, Facebook) ve telefon ana ekranı simgesi (CEO kararı, 13 Aralık 2026).
OG_LOCALE = {"tr": "tr_TR", "en": "en_US", "de": "de_DE", "ar": "ar_AR",
             "es": "es_ES", "pt": "pt_BR", "ru": "ru_RU", "id": "id_ID"}
ICON_LINKS = ('<link rel="icon" href="/assets/img/icon-192.png" type="image/png" sizes="192x192">\n'
              '<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">\n'
              '<link rel="manifest" href="/assets/img/site.webmanifest">\n')


def full_sentence(d):
    """ "…sunuluyor:" gibi dil listesine bağlanan son cümleyi arama ve paylaşım açıklamasında atar."""
    d = (d or "").strip()
    if d.endswith(":"):
        cut = d.rfind(". ")
        d = d[:cut + 1] if cut > 0 else d.rstrip(":")
    return d


def social_meta(lang, title, description, path, og=None):
    img = f"{SITE_URL}{og[0]}" if og else f"{SITE_URL}/assets/img/og.jpg"
    og_h = og[1] if og else 630
    og_w = 1024 if og else 1200
    description = full_sentence(description)
    return (f'<meta property="og:type" content="website">\n'
            f'<meta property="og:site_name" content="Demir Games Studio">\n'
            f'<meta property="og:title" content="{esc(title)}">\n'
            + (f'<meta property="og:description" content="{esc(description)}">\n' if description else "")
            + f'<meta property="og:url" content="{SITE_URL}{esc(path)}">\n'
            f'<meta property="og:locale" content="{OG_LOCALE.get(lang, "en_US")}">\n'
            f'<meta property="og:image" content="{img}">\n'
            f'<meta property="og:image:type" content="image/jpeg">\n'
            f'<meta property="og:image:width" content="{og_w}">\n'
            f'<meta property="og:image:height" content="{og_h}">\n'
            f'<meta property="og:image:alt" content="Demir Games Studio">\n'
            f'<meta name="twitter:card" content="summary_large_image">\n')


def page(lang, title, body, *, path, alternates=None, noindex=False, description="", head_extra="", og=None, cls=""):
    """path: sitenin kökünden itibaren bu sayfanın adresi (ör. /tr/)."""
    alt = ""
    if alternates:
        for l, p in alternates.items():
            alt += f'<link rel="alternate" hreflang="{l}" href="{SITE_URL}{p}">\n'
        alt += f'<link rel="alternate" hreflang="x-default" href="{SITE_URL}{alternates.get("en", path)}">\n'
    robots = '<meta name="robots" content="noindex, nofollow">\n' if noindex else ""
    desc = f'<meta name="description" content="{esc(full_sentence(description))}">\n' if description else ""
    social = "" if noindex else social_meta(lang, title, description, path, og)
    lang_links = ""
    if alternates:
        items = []
        for l in LANGS:
            cur = ' aria-current="true"' if l == lang else ""
            items.append(f'<a href="{alternates[l]}" lang="{l}" hreflang="{l}"{cur}>{LANG_NAMES[l]}</a>')
        lang_links = (f'<details class="langs"><summary aria-label="{esc(ui(lang, "language"))}">'
                      f'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/>'
                      f'<path d="M3 12h18M12 3c2.6 2.6 4 5.6 4 9s-1.4 6.4-4 9c-2.6-2.6-4-5.6-4-9s1.4-6.4 4-9z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
                      f'<span>{LANG_NAMES[lang]}</span></summary>'
                      f'<nav aria-label="{esc(ui(lang, "language"))}">{"".join(items)}</nav></details>')
    menu = "".join(f'<a href="{h}">{esc(ui(lang, k))}</a>' for h, k in [
        (f"/{lang}/#apps", "nav_apps"), (f"/{lang}/#web", "web_projects"),
        (f"/{lang}/#support", "nav_support"), ("/privacy/", "nav_privacy")])
    return f"""<!DOCTYPE html>
<html lang="{lang}" dir="{dir_of(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
{desc}{robots}{alt}{THEME_BOOT}
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
{ICON_LINKS}{social}<link rel="preload" href="/assets/fonts/bricolage-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v={ASSET_V}">
<script src="/assets/js/flags.js?v={ASSET_V}" defer></script>
<script src="/assets/js/site.js?v={ASSET_V}" defer></script>
{head_extra}</head>
<body{f' class="{cls}"' if cls else ""}>
<a class="skip" href="#main">{esc(ui(lang, "skip_to_content"))}</a>
<header class="top">
  <div class="wrap top-in">
    <a class="brand" href="/{lang}/"><img src="/assets/img/logo.svg" alt="" width="32" height="32"><span>Demir Games Studio</span></a>
    <nav class="menu">{menu}</nav>
    <div class="top-end">
      <div class="flags">
        <div class="pole"><canvas data-flag="tr" role="img" aria-label="{esc(ui(lang, 'flag_tr'))}"></canvas></div>
        <img class="ataturk" src="/assets/photos/ataturk-192.webp" alt="Mustafa Kemal Atatürk" width="44" height="44">
      </div>
      {lang_links}
      <button class="theme-btn" type="button" aria-label="{esc(ui(lang, 'theme'))}" title="{esc(ui(lang, 'theme'))}">{THEME_ICON}</button>
    </div>
  </div>
</header>
<div class="strip" aria-hidden="true"></div>
<main id="main">
{body}
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <p><bdi>{esc(ui(lang, "footer"))}</bdi></p>
    <p><a href="mailto:{EMAIL}">{EMAIL}</a> · <a href="/privacy/">{esc(ui(lang, "nav_privacy"))}</a></p>
  </div>
</footer>
</body>
</html>
"""


def alternates_for(fmt):
    return {l: fmt.format(lang=l) for l in LANGS}


def status_label(lang, status):
    return ui(lang, {"live": "available", "testing": "in_testing", "soon": "coming_soon"}[status])


def app_langs_line(lang, slug):
    # Oyunun kendi dil listesi gizlilik sayfası dillerinden farklıysa (ör. Pistora: FR, IT) "game_langs" kullanılır.
    own = next((x.get("game_langs") for x in content["apps"] if x["slug"] == slug), None)
    if own:
        return (f'<p class="app-langs"><span>{esc(ui(lang, "app_languages"))}:</span> '
                f'<bdi>{" · ".join(l.upper() for l in own)}</bdi></p>')
    d = SRC / "privacy" / slug
    if not d.is_dir():
        planned = next((x.get("langs") for x in content["apps"] if x["slug"] == slug), None)
        if not planned:
            return ""
        codes = " · ".join(l.upper() for l in planned)
        return f'<p class="app-langs"><span>{esc(ui(lang, "app_languages"))}:</span> <bdi>{codes}</bdi></p>'
    codes = " · ".join(l.upper() for l in LANGS if (d / f"{l}.html").is_file())
    return f'<p class="app-langs"><span>{esc(ui(lang, "app_languages"))}:</span> <bdi>{codes}</bdi></p>'


def app_icon(a, size, eager=False):
    icon = Path(a["icon_192"]).name if a.get("icon_192") else None
    if not icon:
        return '<span class="app-icon app-icon--empty" aria-hidden="true"></span>'
    load = "" if eager else ' loading="lazy"'
    return f'<img class="app-icon" src="/assets/icons/{esc(icon)}{fv("icons/" + icon)}" alt="" width="{size}" height="{size}"{load} decoding="async">'


def app_shots(lang, a):
    """Kartta gösterilecek en çok 2 ekran görüntüsü: önce sayfanın dili, yoksa İngilizce; SKIP_SHOTS dışarıda kalır."""
    from PIL import Image
    sdir = SRC / "shots" / a["slug"]
    for l in (lang, "en"):
        files = [(n, f"{l}-{n}.webp") for n in (1, 2) if (sdir / f"{l}-{n}.webp").is_file()]
        if files:
            break
    files = [(n, f) for n, f in files if (a["slug"], n) not in SKIP_SHOTS]
    out = []
    for i, (n, f) in enumerate(files, 1):
        with Image.open(sdir / f) as im:
            w, h = im.size
        out.append(f'<figure class="phone"><img src="/assets/shots/{esc(a["slug"])}/{f}{fv("shots/" + a["slug"] + "/" + f)}" alt="{esc(a[lang]["name"])} – {i}" '
                   f'width="{w}" height="{h}" loading="lazy" decoding="async"></figure>')
    return "".join(out)


def play_url(lang, a, medium="anasayfa"):
    hl = "pt-BR" if lang == "pt" else lang
    return (f'https://play.google.com/store/apps/details?id={a["package"]}&hl={hl}'
            f'&referrer=utm_source=studyo-sitesi%26utm_medium={medium}')


def play_button(lang, a):
    # Yalnız yazılı düğme (Google Play logosu yok; sahibin isteği: logodaki sarı-mavi yan yana gelmesin).
    # Kaynak etiketi: Play Console'da stüdyo sitesinden gelen kurulumlar ayrı görünsün (CEO kararı, 13 Aralık 2026).
    url = play_url(lang, a)
    return (f'<a class="play" href="{esc(url)}" rel="noopener">'
            f'{esc(ui(lang, "get_on_google_play"))}</a>')


def privacy_link(lang, a):
    if not (SRC / "privacy" / a["slug"]).is_dir():  # gizlilik sayfası henüz yoksa kırık bağlantı gösterme
        return ""
    return f'<a class="link" href="/privacy/{esc(a["slug"])}/?lang={lang}">{esc(ui(lang, "privacy_policy"))}</a>'


def motif(name, cls=""):
    c = f' class="{cls}"' if cls else ""
    return f'<svg{c} aria-hidden="true" focusable="false"><use href="#m-{name}"/></svg>'


# Çini motifleri (lale, yıldız, dörtyaprak, gül); renkler tokens.css'teki --t1/--t2/--t3/--tbg değişkenlerinden.
SPRITE = """<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<symbol id="m-star" viewBox="0 0 100 100"><path d="M50 8l12 29 30 13-30 13-12 29-12-29L8 50l30-13z" fill="var(--t1)"/><path d="M50 22l20 8 8 20-8 20-20 8-20-8-8-20 8-20z" fill="none" stroke="var(--t3)" stroke-width="3"/><circle cx="50" cy="50" r="9" fill="var(--t2)"/></symbol>
<symbol id="m-tulip" viewBox="0 0 100 100"><path d="M50 88V52" stroke="var(--t3)" stroke-width="5" stroke-linecap="round"/><path d="M50 70c-10-12-22-12-28-8 8 1 18 6 28 18M50 66c10-12 22-12 28-8-8 1-18 6-28 18" fill="var(--t3)"/><path d="M50 56c-14 0-20-12-20-26 6 4 10 6 12 10 2-8 5-14 8-20 3 6 6 12 8 20 2-4 6-6 12-10 0 14-6 26-20 26z" fill="var(--t2)"/></symbol>
<symbol id="m-four" viewBox="0 0 100 100"><g fill="var(--t1)"><circle cx="50" cy="28" r="16"/><circle cx="50" cy="72" r="16"/><circle cx="28" cy="50" r="16"/><circle cx="72" cy="50" r="16"/></g><circle cx="50" cy="50" r="12" fill="var(--tbg)"/><circle cx="50" cy="50" r="6" fill="var(--t2)"/></symbol>
<symbol id="m-rose" viewBox="0 0 100 100"><g fill="var(--t2)"><ellipse cx="50" cy="24" rx="9" ry="16"/><ellipse cx="50" cy="76" rx="9" ry="16"/><ellipse cx="24" cy="50" rx="16" ry="9"/><ellipse cx="76" cy="50" rx="16" ry="9"/></g><g fill="var(--t1)" transform="rotate(45 50 50)"><ellipse cx="50" cy="26" rx="7" ry="13"/><ellipse cx="50" cy="74" rx="7" ry="13"/><ellipse cx="26" cy="50" rx="13" ry="7"/><ellipse cx="74" cy="50" rx="13" ry="7"/></g><circle cx="50" cy="50" r="10" fill="var(--tbg)" stroke="var(--t3)" stroke-width="3"/></symbol>
</svg>"""

# Yayındaki kartların simgelerinden alınan hafif zemin tonu (sarı ve lacivert bilerek yok).
TINTS = {"arrowtile": "#0E8A80", "lid-kocu": "#8A63D2", "miyo": "#D9753B", "tidy-nook": "#C2557A", "zarfla": "#1F6B50"}


def stat_line(lang, n_apps, n_sites, n_yt, n_langs):
    """Mozaikteki tam boy sayaç: "10 uygulama · 1 internet sitesi · 1 YouTube kanalı · 8 dil" (doğru çoğul ekleriyle)."""
    def ru(n, one, few, many):
        n10, n100 = n % 10, n % 100
        return one if n10 == 1 and n100 != 11 else few if 2 <= n10 <= 4 and not 12 <= n100 <= 14 else many
    def ar(n, one, few, many):
        return one if n <= 2 else few if 3 <= n % 100 <= 10 else many
    def en(n, one, other):
        return one if n == 1 else other
    W = {
        "tr": lambda k, n: {"a": "uygulama", "s": "internet sitesi", "y": "YouTube kanalı", "l": "dil"}[k],
        "en": lambda k, n: {"a": en(n, "app", "apps"), "s": en(n, "website", "websites"), "y": en(n, "YouTube channel", "YouTube channels"), "l": en(n, "language", "languages")}[k],
        "de": lambda k, n: {"a": en(n, "App", "Apps"), "s": en(n, "Website", "Websites"), "y": en(n, "YouTube-Kanal", "YouTube-Kanäle"), "l": en(n, "Sprache", "Sprachen")}[k],
        "ar": lambda k, n: {"a": ar(n, "تطبيق", "تطبيقات", "تطبيقًا"), "s": ar(n, "موقع", "مواقع", "موقعًا"), "y": ar(n, "قناة يوتيوب", "قنوات يوتيوب", "قناة يوتيوب"), "l": ar(n, "لغة", "لغات", "لغة")}[k],
        "es": lambda k, n: {"a": en(n, "app", "apps"), "s": en(n, "sitio web", "sitios web"), "y": en(n, "canal de YouTube", "canales de YouTube"), "l": en(n, "idioma", "idiomas")}[k],
        "pt": lambda k, n: {"a": en(n, "app", "apps"), "s": en(n, "site", "sites"), "y": en(n, "canal no YouTube", "canais no YouTube"), "l": en(n, "idioma", "idiomas")}[k],
        "ru": lambda k, n: {"a": ru(n, "приложение", "приложения", "приложений"), "s": ru(n, "сайт", "сайта", "сайтов"), "y": ru(n, "YouTube-канал", "YouTube-канала", "YouTube-каналов"), "l": ru(n, "язык", "языка", "языков")}[k],
        "id": lambda k, n: {"a": "aplikasi", "s": "situs web", "y": "kanal YouTube", "l": "bahasa"}[k],
    }[lang]
    items = [("a", n_apps), ("s", n_sites), ("y", n_yt), ("l", n_langs)]
    out = [f'<span class="stat"><strong>{n}</strong> {esc(W(k, n))}</span>' for k, n in items if n]
    dot = '<span class="dot" aria-hidden="true">·</span>'
    if len(out) <= 2:
        return f'<span class="line">{dot.join(out)}</span>'
    half = (len(out) + 1) // 2   # iki dengeli satır: noktalar satır sonunda kalmasın
    return f'<span class="line">{dot.join(out[:half])}</span><span class="line">{dot.join(out[half:])}</span>'


def by_status_of(*sts):
    return [apps_by_slug[c["slug"]] for c in apps_cfg["apps"] if c.get("status", "soon") in sts]


DOWN = ('<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 4v11m-5-4.5 5 5 5-5M5 20h14" fill="none" '
        'stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>')

# Küçük çizimli simgeler vitrinde biraz yakınlaştırılır (dosyalar değişmez).
ZOOM = {"lid-kocu": 1.55, "gladyator": 1.5, "zarfla": 1.22}


WT = json.loads((SRC / "worlds" / "metin.json").read_text(encoding="utf-8"))
WORLD_HEAD = f'<link rel="stylesheet" href="/assets/css/worlds.css?v={ASSET_V}">\n<script src="/assets/js/worlds.js?v={ASSET_V}" defer></script>\n'


def w(lang, key):
    return esc(WT[key][lang])


def world_text(lang):
    """Sahne oyuncaklarının (worlds.js) kullandığı metinler."""
    keys = ("left", "win", "arrow", "tidied", "clean", "item", "right", "wrong")
    js = json.dumps({k: WT[k][lang] for k in keys}, ensure_ascii=False).replace("<", "\\u003c")
    return f'<script type="application/json" id="w-metin">{js}</script>'


def dock(lang):
    """İlk sahnenin altındaki raf: yayındaki uygulamalar, dokununca doğrudan Google Play."""
    items = "".join(
        f'<li><a href="{esc(play_url(lang, a, "ilk-ekran"))}" rel="noopener" aria-label="{esc(a[lang]["name"])} – {esc(ui(lang, "get_on_google_play"))}">'
        f'<span class="v-ico"{f""" style="--z:{ZOOM[a["slug"]]}" """ if a["slug"] in ZOOM else ""}><span>{app_icon(a, 72, True)}</span><i>{DOWN}</i></span>'
        f'<span class="v-name">{esc(a[lang]["name"])}</span></a></li>' for a in by_status_of("live"))
    web = content.get("web") or []
    n_yt = sum(1 for x in web if x.get("kind") == "youtube")
    return (f'<section class="wrap dock" id="apps"><div class="v-group is-live"><p>{esc(ui(lang, "get_on_google_play"))}</p><ul>{items}</ul></div>'
            f'<div class="v-stat">{stat_line(lang, len(apps_cfg["apps"]), len(web) - n_yt, n_yt, len(LANGS))}</div></section>')


def w_links(lang, a):
    link = lambda href, key: f'<a class="w-bag" href="{href}">{esc(ui(lang, key))}</a>'
    play = (f'<a class="indir" href="{esc(play_url(lang, a))}" rel="noopener">{esc(ui(lang, "get_on_google_play"))}</a>'
            if a in by_status_of("live") else "")
    pg = link(f'/{lang}/{a["slug"]}/', "open_app_page") if has_page(a["slug"]) else ""
    priv = link(f'/privacy/{a["slug"]}/?lang={lang}', "privacy_policy") if (SRC / "privacy" / a["slug"]).is_dir() else ""
    return f'<div class="w-dugme">{play}{pg}{priv}</div>'


def w_more(lang, a):
    shots = app_shots(lang, a)
    return (f'<details class="w-ayr"><summary>{esc(ui(lang, "details"))}</summary><p>{esc(a[lang]["description"])}</p>'
            f'{f"""<div class="w-ekran">{shots}</div>""" if shots else ""}{app_langs_line(lang, a["slug"])}</details>')


def board(lang):
    return (f'<div class="masa"><svg id="tahta" viewBox="0 0 420 420" role="group" aria-label="{w(lang, "board")}"></svg>'
            f'<p class="durum"><span id="kalan" aria-live="polite"></span><button id="yeni" type="button">{w(lang, "new")}</button></p></div>')


def wimg(name):
    return f'/assets/worlds/{name}{fv("worlds/" + name)}'


def eyes():
    one = ('<g transform="translate({x},8) rotate({r})"><g class="bebek"><path d="M0,-55 C19,-26 19,26 0,55 C-19,26 -19,-26 0,-55Z" fill="#07070a"/>'
           '<ellipse cx="-24" cy="-28" rx="17" ry="19" fill="#fff"/><circle cx="25" cy="30" r="8" fill="#fff" opacity=".85"/></g>'
           '<ellipse class="kapak" rx="70" ry="76" fill="#1c1c22"/></g>')
    return ('<svg viewBox="90 120 850 904" aria-hidden="true"><g transform="translate(512,542.72) scale(1.26)">'
            + one.format(x=-104, r=5) + one.format(x=104, r=-5) + '</g></svg>')


def cat(lang):
    return (f'<button class="kedi" type="button" aria-label="{w(lang, "cat")}"><span class="miyav">{w(lang, "meow")}</span>'
            f'<img src="{wimg("kedi.svg")}" alt="" width="850" height="904">{eyes()}</button>')


TIDY_BOX = '<div class="kutu"><svg viewBox="0 0 440 440" id="esyalar"></svg><p class="kutusay" id="kutusay" aria-live="polite"></p></div>'

LIDQ = json.loads((SRC / "worlds" / "lid-sorular.json").read_text(encoding="utf-8"))   # uygulamanın kendi soruları, çevirileri ve ücretsiz açıklamaları
BAMF_KATALOG = "https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf"


def lid_quiz(lang):
    """LiD Koçu sayfasındaki deneme kartı: Almanca soru, altında seçilen dilde çeviri (uygulamadaki dört dil düğmesiyle aynı)."""
    dil = lang if lang in ("tr", "en", "de", "ar") else "en"
    q, t = LIDQ[0], LIDQ[0]["t"][dil]
    tabs = "".join(f'<button type="button" class="ld" data-l="{l}" lang="{l}" aria-pressed="{"true" if l == dil else "false"}">{n}</button>'
                   for l, n in (("tr", "TR"), ("en", "EN"), ("de", "DE"), ("ar", "عر")))
    opts = "".join(f'<button type="button" class="sik"><b lang="de" dir="ltr">{esc(o)}</b><small lang="{dil}" dir="auto">{esc(c)}</small></button>' for o, c in zip(q["o"], t.get("o", [""] * 4)))
    veri = json.dumps({"q": LIDQ}, ensure_ascii=False).replace("<", "\\u003c")
    return (f'<div class="lidk" id="lidk"><div class="ust"><span class="say" dir="ltr">1 / {len(LIDQ)}</span>'
            f'<div class="dil" role="group" aria-label="{w(lang, "lid_lang")}">{tabs}</div></div>'
            f'<h2 lang="de" dir="ltr">{esc(q["de"])}</h2><p class="cev" lang="{dil}" dir="auto">{esc(t.get("q", ""))}</p><div class="siklar">{opts}</div>'
            f'<output></output><button type="button" class="ileri">{w(lang, "lid_next")}</button>'
            f'<script type="application/json" id="lid-veri">{veri}</script></div>')


ZTUR = json.loads((SRC / "worlds" / "zarfla-turler.json").read_text(encoding="utf-8"))
# "official" metninin yanındaki bağlantı: LiD Koçu'da soruların kaynağı, Zarfla'da satış ve iade koşulları.
NOTE_LINKS = {"lid-kocu": lambda lang: BAMF_KATALOG,
              "zarfla": lambda lang: f'/terms/zarfla-satis/?lang={lang if lang in ("tr", "en", "de", "ar") else "en"}'}
APP_CATEGORY = {"lid-kocu": "EducationalApplication", "zarfla": "LifestyleApplication"}


def zarf(lang):
    """Zarfla sayfasındaki oyuncak: seçilen etkinliğe göre renk değiştiren, dokununca açılan zarf (örnek davetiye)."""
    tur, ad = ZTUR["tur"][lang], ZTUR["ad"][lang]
    ids = ("dugun", "nisan", "kina", "dogum")
    sus = "".join(f'<img class="sus s-{t}" src="{wimg(f"zarf-{t}.svg")}" alt="" width="60" height="60">' for t in ids)
    dug = "".join(f'<button type="button" class="tur" data-t="{t}" data-ad="{esc(ad[1] if t == "dogum" else ad[0])}" '
                  f'aria-pressed="{"true" if t == "dugun" else "false"}">{esc(tur[i])}</button>' for i, t in enumerate(ids))
    return (f'<div class="zarfk t-dugun"><button class="zarf" type="button" aria-label="{w(lang, "env")}" aria-expanded="false"><span class="arka"></span>'
            f'<span class="kart">{sus}<i>{w(lang, "invited")}</i><b><bdi>{esc(ad[0])}</bdi></b><i class="ad-tur">{esc(tur[0])}</i></span>'
            f'<span class="on"></span><span class="kpk"></span><span class="muhur"></span></button>'
            f'<p class="ornek">{w(lang, "sample")}</p><div class="turler" role="group" aria-label="{w(lang, "zarf_tur")}">{dug}</div></div>')


# Uygulama sayfasının üst sahnesi: (sınıf, zemin, oyuncak). Listede olmayan uygulama için sayfa üretilmez, hata verir.
PAGE_SCENES = {
    "arrowtile": ("w-ok", lambda lang: "", lambda lang: f'<div>{board(lang)}<div class="w-altyazi"><p>{w(lang, "hint")}</p></div></div>'),
    "miyo": ("w-miyo", lambda lang: f'<img class="oda" src="{wimg("oda.svg")}" alt="">', cat),
    "tidy-nook": ("w-tidy", lambda lang: "", lambda lang: TIDY_BOX),
    "lid-kocu": ("w-lid", lambda lang: "", lid_quiz),
    "zarfla": ("w-zarfla", lambda lang: "", zarf),
}


def world(lang, a):
    """Yayındaki uygulamanın sahnesi; sahnesi olmayan yeni uygulama eski kartla (app_feature) gösterilir."""
    slug, name = a["slug"], esc(a[lang]["name"])
    head = lambda cls, key, h=None, note="": (
        f'<div class="w-yazi gel"><h2>{h or f"<bdi>{name}</bdi>"}</h2><p class="w-alt">{w(lang, key)}</p>{w_links(lang, a)}{note}{w_more(lang, a)}</div>')
    if slug == "miyo":
        return f"""<section class="sahne w-miyo" id="miyo"><img class="oda" src="{wimg("oda.svg")}" alt="" loading="lazy"><div class="w-ic">
{head("", "miyo", f'<img src="{wimg("miyo-yazi.svg")}" alt="{name}" width="380" height="190">')}
{cat(lang)}</div></section>"""
    if slug == "zarfla":
        return f"""<section class="sahne w-zarfla" id="zarfla"><div class="w-ic w-ters">{head("", "zarfla")}
<button class="zarf" type="button" aria-label="{w(lang, "env")}" aria-expanded="false"><span class="arka"></span><span class="kart"><i>{w(lang, "invited")}</i><b><bdi>Elif &amp; Kerem</bdi></b><i>{w(lang, "sample")}</i></span><span class="on"></span><span class="kpk"></span><span class="muhur"></span></button></div></section>"""
    if slug == "tidy-nook":
        return f"""<section class="sahne w-tidy" id="tidy-nook"><div class="w-ic">{head("", "tidy")}
{TIDY_BOX}</div></section>"""
    if slug == "lid-kocu":
        q = f'<p>{w(lang, "q")}</p>' if WT["q"][lang] else "<p></p>"
        opts = "".join(f'<button type="button"{" data-d" if n == 16 else ""}>{n}</button>' for n in (14, 15, 16, 17))
        note = f'<p class="w-not">{w(lang, "official")}</p>'
        return f"""<section class="sahne w-lid" id="lid-kocu"><div class="w-ic w-ters">{head("", "lid", None, note)}
<div class="soru"><h3 lang="de" dir="ltr">Wie viele Bundesländer hat die Bundesrepublik Deutschland?</h3>{q}{opts}<output></output></div></div></section>"""
    return f'<div class="wrap">{app_feature(lang, a)}</div>'


# Yayında olmayan ama güçlü görseli olan oyunlar: film afişi gibi tam ekran sahne.
FILMS = {"apex-12-racing": "".join(f'<i class="hiz" style="top:{y}%;animation-delay:{d}s"></i>' for y, d in ((18, 0), (34, .35), (52, .6))),
         "gladyator": "".join(f'<i class="toz" style="left:{x}%;animation-delay:{d}s"></i>' for x, d in ((12, 0), (33, 2), (58, 4), (81, 1), (70, 5.5)))}
WORLD_ORDER = ["miyo", "zarfla", "tidy-nook", "lid-kocu"]


def film(lang, a, status):
    f = f'shots/{a["slug"]}/feature.webp'
    return f"""<section class="film" id="{esc(a["slug"])}"><img src="/assets/{f}{fv(f)}" alt="" loading="lazy" decoding="async">{FILMS[a["slug"]]}
<div class="w-ic"><span class="durumu">{esc(status_label(lang, status))}</span><h2><bdi>{esc(a[lang]["name"])}</bdi></h2><p class="w-alt">{esc(a[lang]["tagline"])}</p>{w_links(lang, a)}{w_more(lang, a)}</div></section>"""


def page_link(lang, a):
    return f'<a class="link" href="/{lang}/{esc(a["slug"])}/">{esc(ui(lang, "open_app_page"))}</a>' if has_page(a["slug"]) else ""


def app_feature(lang, a):
    t = a[lang]
    return f"""<article class="feature" id="{esc(a['slug'])}" style="--tint:{TINTS.get(a['slug'], '#0E8A80')}">
  <div>
    <div class="feature-head">{app_icon(a, 88, True)}<div><span class="live">{esc(status_label(lang, 'live'))}</span><h3>{esc(t['name'])}</h3></div></div>
    <p class="tagline">{esc(t['tagline'])}</p>
    <p class="desc">{esc(t['description'])}</p>
    {app_langs_line(lang, a['slug'])}
    <p class="actions">{play_button(lang, a)}{page_link(lang, a)}{privacy_link(lang, a)}</p>
  </div>
  <div class="phones">{app_shots(lang, a)}</div>
</article>"""


def more(lang, inner):
    return f'<details class="more"><summary>{esc(ui(lang, "details"))}</summary>{inner}</details>'


def app_card(lang, a, status):
    t = a[lang]
    shots = app_shots(lang, a)
    gal = "" if shots else app_gallery(lang, a)      # yatay oyunlarda telefon yerine tanıtım görseli
    wide, scenes = "", ""
    if gal:
        imgs = re.findall(r"<img[^>]*>", gal)
        wide = "".join(i for i in imgs if 'class="wide"' in i)
        rest = "".join(i for i in imgs if 'class="scene"' in i)
        scenes = f'<div class="gallery">{rest}</div>' if rest else ""
    visual = f'<div class="card-shots">{shots}</div>' if shots else f'<div class="card-wide">{wide}</div>' if wide else ""
    return f"""<article class="card" id="{esc(a['slug'])}">
  <div class="card-head">{app_icon(a, 64)}<div><h3>{esc(t['name'])}</h3><p class="tagline">{esc(t['tagline'])}</p></div></div>
  {visual}
  <div class="card-body">{more(lang, f'<p class="desc">{esc(t["description"])}</p>{scenes}{app_langs_line(lang, a["slug"])}')}{privacy_link(lang, a)}</div>
</article>"""


def app_gallery(lang, a):
    """Çok yakında kartı için isteğe bağlı görseller: shots/<slug>/feature.webp (geniş tanıtım) ve scene-1..3.webp (yatay oyun görüntüleri)."""
    from PIL import Image
    sdir = SRC / "shots" / a["slug"]
    files = [f for f in ["feature.webp"] + [f"scene-{n}.webp" for n in (1, 2, 3)] if (sdir / f).is_file()]
    if not files:
        return ""
    out = []
    for i, f in enumerate(files, 1):
        with Image.open(sdir / f) as im:
            w, h = im.size
        cls = "wide" if f == "feature.webp" else "scene"
        out.append(f'<img class="{cls}" src="/assets/shots/{esc(a["slug"])}/{f}{fv("shots/" + a["slug"] + "/" + f)}" '
                   f'alt="{esc(a[lang]["name"])} – {i}" width="{w}" height="{h}" loading="lazy" decoding="async">')
    return f'<div class="gallery">{"".join(out)}</div>'


def app_mini(lang, a, status):
    t = a[lang]
    return f"""<article class="mini" id="{esc(a['slug'])}">{app_icon(a, 60)}
  <div><h3>{esc(t['name'])}</h3><p class="tagline">{esc(t['tagline'])}</p>
  <div class="card-body">{more(lang, f'<p class="desc">{esc(t["description"])}</p>{app_gallery(lang, a)}{app_langs_line(lang, a["slug"])}')}{privacy_link(lang, a)}</div></div>
</article>"""


HOURGLASS = ('<svg class="web-mark" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#F7F3EA"/>'
             '<path d="M20 12h24M20 52h24M23 12c0 12 18 14 18 20s-18 8-18 20M41 12c0 12-18 14-18 20s18 8 18 20" fill="none" stroke="#745510" '
             'stroke-width="3" stroke-linecap="round"/><path d="M27 47c2-4 8-4 10 0z" fill="#745510"/></svg>')


def web_card(lang, w):
    t = w[lang]
    topics = "".join(f"<li>{esc(x)}</li>" for x in t["topics"])
    web_langs = (f'<p class="app-langs"><span>{esc(ui(lang, "app_languages"))}:</span> <bdi>{" · ".join(x.upper() for x in w["langs"])}</bdi></p>'
                 if w.get("langs") else "")
    if w.get("status") == "live" and w.get("url"):
        act = f'<a class="play" href="{esc(w["url"])}" rel="noopener">{esc(ui(lang, w.get("action", "visit_site")))} <span aria-hidden="true">↗</span></a>'
        badge = ""
    else:
        act = ""
        badge = f'<span class="badge">{esc(ui(lang, "coming_soon"))}</span>'
    mark = (f'<img class="web-mark" src="/assets/photos/{esc(w["logo"])}" alt="" width="84" height="84" loading="lazy">'
            if w.get("logo") else HOURGLASS)
    return f"""<article class="web-card" id="{esc(w['slug'])}">
  {mark}
  <div class="web-body">
    <h3>{esc(t['name'])} {badge}</h3>
    <p class="tagline">{esc(t['tagline'])}</p>
    <p class="desc">{esc(t['description'])}</p>
    <ul class="web-topics">{topics}</ul>
    {web_langs}
    <p class="actions">{act}</p>
  </div>
</article>"""


MAIL_ICON = ('<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 6h18v12H3z M3 7l9 6 9-6" fill="none" '
             'stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>')


def web_section(lang):
    items = content.get("web") or []
    if not items:
        return ""
    cards = "\n".join(web_card(lang, w) for w in items)
    return f"""<section class="wrap" id="web" aria-labelledby="web-h">
  <div class="sec-h">{motif('tulip')}<h2 id="web-h">{esc(ui(lang, 'web_projects'))}</h2></div>
  <div class="webs">{cards}</div>
</section>"""


EV_TEXT = json.loads((SRC / "ev" / "metin.json").read_text(encoding="utf-8"))
EV_ORDER = ["miyo", "arrowtile", "tidy-nook", "lid-kocu", "zarfla"]
EV_KEY = {"miyo": "miyo", "arrowtile": "arrow", "tidy-nook": "tidy", "lid-kocu": "lid", "zarfla": "zarfla"}
EV_HEAD = f'<link rel="stylesheet" href="/assets/css/ev.css?v={ASSET_V}">\n<script src="/assets/js/ev.js?v={ASSET_V}" defer></script>\n'


def is_game(a):
    return a.get("category", "").split(" ")[0] in ("Game", "Racing", "Sports", "Action")


def ev_card(lang, a):
    """Yayındaki uygulamanın kartı. Yeni yayına çıkan uygulama kendiliğinden eklenir (cümlesi content.json tagline)."""
    m, slug, name = EV_TEXT[lang], a["slug"], esc(a[lang]["name"])
    line = m[EV_KEY[slug]] if slug in EV_KEY else a[lang]["tagline"]
    note = f'<p class="k-not">{w(lang, "official")}</p>' if slug == "lid-kocu" else ""
    ic = f'icons/{slug}-192.webp'
    img = f'<img src="/assets/{ic}{fv(ic)}" alt="" width="52" height="52" decoding="async">'
    h = f"/{lang}/{slug}/" if has_page(slug) else None
    head = f'<a class="k-ad" href="{h}"><h3><bdi>{name}</bdi></h3></a>' if h else f'<span class="k-ad"><h3><bdi>{name}</bdi></h3></span>'
    icon = f'<a class="k-ikon" href="{h}" tabindex="-1" aria-hidden="true">{img}</a>' if h else f'<span class="k-ikon">{img}</span>'
    get = esc(ui(lang, "get_on_google_play"))
    return (f'<li class="kart" id="{esc(slug)}" data-app="{esc(slug)}">{icon}<div class="k-bas">{head}<span class="k-tur">{esc(m["game" if is_game(a) else "app"])}</span></div>'
            f'<p class="k-soz">{esc(line)}</p>{note}<a class="indir" href="{esc(play_url(lang, a))}" rel="noopener" aria-label="{name}: {get}">{get}</a></li>')


def ev_shelf(lang, title, apps):
    if not apps:
        return ""
    li = "".join(f'<li class="mk" id="{esc(a["slug"])}"><div class="mk-cizim" aria-hidden="true">{ev.maket(a["slug"]) or app_icon(a, 72)}</div>'
                 f'<h3><bdi>{esc(a[lang]["name"])}</bdi></h3><p>{esc(a[lang]["tagline"])}</p></li>' for a in apps)
    # Sütun sayısı uygulama sayısına uyar; kalabalıkta iki dengeli satıra bölünür.
    n = len(apps)
    return f'<div class="raf-grup" style="--k:{max(2, n if n <= 5 else -(-n // 2))}"><h3 class="etiket">{esc(title)}</h3><ul>{li}</ul></div>'


def raf_oran(a, b):
    """Geniş ekranda iki raf yan yana: genişlikler uygulama sayısıyla orantılı. 8'den fazlaysa veya biri boşsa alt alta."""
    if not a or not b or len(a) + len(b) > 8 or max(len(a), len(b)) > 5:
        return '<div class="raflar alt-alta">'
    return f'<div class="raflar" style="--a:{max(2, len(a))}fr;--b:{max(2, len(b))}fr">'


def build_home(lang):
    st, m = content["studio"][lang], EV_TEXT[lang]
    by = {k: [apps_by_slug[c["slug"]] for c in apps_cfg["apps"] if c.get("status", "soon") == k] for k in ("live", "testing", "soon")}
    live = sorted(by["live"], key=lambda a: EV_ORDER.index(a["slug"]) if a["slug"] in EV_ORDER else 99)
    first, rest = m["h1a"].split("|")
    webs = {x["slug"]: x for x in content.get("web") or []}

    def oi(slug, cls, hgt, key):
        x = webs.get(slug)
        if not x or not x.get("url"):
            return ""
        t = x[lang]
        ph = f'photos/{x["logo"]}'
        return (f'<article class="oi" id="{esc(slug)}"><div class="{cls}"><img src="/assets/{ph}{fv(ph)}" alt="" width="86" height="{hgt}" loading="lazy" decoding="async"></div>'
                f'<div><h3>{esc(t["name"])}</h3><p>{esc(t["tagline"])}</p><a class="dugme2" href="{esc(x["url"])}" rel="noopener">{esc(m[key])}</a></div></article>')

    def group(cls, key, apps):
        return f'<div class="grup {cls}"><h2 class="etiket">{esc(m[key])}</h2><ul>{"".join(ev_card(lang, a) for a in apps)}</ul></div>' if apps else ""

    tx = json.dumps({k: m[k] for k in ("left", "win", "tidied", "clean", "right", "meow")}, ensure_ascii=False)
    body = f"""{ev.S.DEFS}
<section class="ev-kok" id="apps" aria-labelledby="baslik">
<div class="ev-ic">
<div class="giris"><h1 id="baslik">{esc(first)}<br> {esc(rest)} <em>{esc(m["h1b"])}</em></h1><p>{esc(m["intro"])}</p></div>
{ev.sahne(m, esc, {a["slug"] for a in live})}
</div>
<p class="sr-only" id="ev-durum" role="status" aria-live="polite"></p>
</section>
<section class="sergi" aria-label="{esc(m["live_label"])}"><div class="sergi-ic">
{group("g-oyna", "play", [a for a in live if is_game(a)])}
{group("g-is", "work", [a for a in live if not is_game(a)])}
</div></section>
<div class="kiris" aria-hidden="true"></div>
<section class="atolye" id="atolye" aria-labelledby="atolye-bas"><div class="kat-ic">
<div class="kat-bas"><h2 id="atolye-bas">{esc(m["shelf"])}</h2><p>{esc(m["shelf_p"])}</p></div>
{raf_oran(by["testing"], by["soon"])}{ev_shelf(lang, m["test"], by["testing"])}{ev_shelf(lang, m["soon"], by["soon"])}</div>
</div></section>
<div class="kiris" aria-hidden="true"></div>
<section class="kat3" id="web" aria-labelledby="web-bas"><div class="kat-ic">
<div class="kat-bas"><h2 id="web-bas">{esc(m["web"])}</h2></div>
<div class="oiler">
{oi("zamanname", "oi-kitap", 104, "read")}
{oi("findik-masal-ormani", "oi-tv", 68, "watch")}
<article class="oi destek" id="support"><div class="oi-posta">{ev.POSTA}</div><div><h3>{esc(ui(lang, "nav_support"))}</h3><p>{esc(m["support_p"])}</p><a class="dugme2" href="mailto:{EMAIL}">{EMAIL}</a></div></article>
</div>
</div></section>
<section class="soz" aria-label="Mustafa Kemal Atatürk"><div class="soz-ic">
<div class="soz-cerceve"><img src="/assets/photos/ataturk-192.webp" alt="Mustafa Kemal Atatürk" width="90" height="110" loading="lazy" decoding="async"></div>
<figure><blockquote><p>{esc(ui(lang, "ataturk_quote"))}</p></blockquote><figcaption><bdi>Mustafa Kemal Atatürk</bdi></figcaption>
<p class="nov10" hidden>{esc(ui(lang, "nov10"))}</p></figure>
</div></section>
<script type="application/json" id="ev-metin">{tx.replace("</", "<" + chr(92) + "/")}</script>"""
    out = ROOT / lang / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    org = {"@context": "https://schema.org", "@type": "Organization", "name": "Demir Games Studio",
           "url": SITE_URL + "/", "logo": f"{SITE_URL}/assets/img/icon-192.png", "email": EMAIL}
    extra = (f'<link rel="canonical" href="{SITE_URL}/{lang}/">\n'
             f'<script type="application/ld+json">{json.dumps(org, ensure_ascii=False)}</script>\n' + EV_HEAD)
    out.write_text(page(lang, f"Demir Games Studio – {ui(lang, 'hero_kicker')}", body, path=f"/{lang}/",
                        alternates=alternates_for("/{lang}/"), description=st["intro"], head_extra=extra, cls="home ev"), encoding="utf-8")


def has_page(slug):
    return (SRC / "pages" / slug / "content.json").is_file()


def load_page_content(slug):
    """src/pages/<slug>/content.json; facts.json varsa {{zf.a.b}} yer tutucuları ondan doldurulur (Güncel Bilgi İlkesi).
    facts.json'daki sayılar, metinlerin son gözden geçirildiği hâlden (facts_reviewed.txt) farklıysa derleme durur:
    sayı değişince 8 dildeki metin (çoğul ekleri, "iki kez" gibi yazıyla geçen sayılar) elle gözden geçirilmelidir."""
    import hashlib, re as _re
    pdir = SRC / "pages" / slug
    raw = (pdir / "content.json").read_text(encoding="utf-8")
    fpath = pdir / "facts.json"
    if not fpath.is_file():
        if "{{zf." in raw:
            raise SystemExit(f"{slug}: yer tutucu var ama facts.json yok")
        return json.loads(raw)
    facts = json.loads(fpath.read_text(encoding="utf-8"))
    core = json.dumps({"counts": facts.get("counts", {}), "plans": facts.get("plans", {})}, sort_keys=True, ensure_ascii=False)
    digest = hashlib.sha256(core.encode("utf-8")).hexdigest()
    rev = pdir / "facts_reviewed.txt"
    if not rev.is_file() or rev.read_text(encoding="utf-8").strip() != digest:
        raise SystemExit(f"{slug}: facts.json değişti; content.json metinlerini 8 dilde gözden geçirip "
                         f"facts_reviewed.txt dosyasına şunu yazın: {digest}")
    def val(m):
        cur = facts
        for k in m.group(1).split("."):
            if not isinstance(cur, dict) or k not in cur:
                raise SystemExit(f"{slug}: bilinmeyen yer tutucu {{{{zf.{m.group(1)}}}}}")
            cur = cur[k]
        if isinstance(cur, (dict, list)) or cur is None:
            raise SystemExit(f"{slug}: yer tutucu sayı değil: zf.{m.group(1)}")
        return str(cur)
    def fill(o):
        if isinstance(o, dict): return {k: fill(v) for k, v in o.items()}
        if isinstance(o, list): return [fill(v) for v in o]
        if isinstance(o, str): return _re.sub(r"\{\{zf\.([a-z_.]+)\}\}", val, o)
        return o
    data = fill(json.loads(raw))
    left = _re.search(r"\{\{zf\.", json.dumps(data, ensure_ascii=False))
    if left:
        raise SystemExit(f"{slug}: doldurulamayan yer tutucu kaldı")
    return data


def build_app_pages():
    """/<dil>/<uygulama>/: tanıtım sayfası. Metin ve görseller uygulamanın onaylı Google Play mağaza metinlerinden gelir
    (src/pages/<slug>/content.json); puan, yorum veya indirme sayısı uydurulmaz."""
    from PIL import Image
    for a in by_status_of("live"):
        slug = a["slug"]
        if not has_page(slug):
            continue
        data = load_page_content(slug)
        for lang in LANGS:
            d, name = data[lang], a[lang]["name"]
            sub = d["title"].split(":", 1)[-1].strip()
            pdir = SRC / "pages" / slug
            il = lang if (pdir / f"{lang}-1.webp").is_file() else "en"     # oyunun bu dili yoksa İngilizce ekranlar
            og = f"{lang}-og.jpg" if (pdir / f"{lang}-og.jpg").is_file() else "og.jpg"
            iw, ih = Image.open(pdir / f"{il}-1.webp").size
            wide = " is-wide" if iw > ih else f" is-{len(d['shots'])}" if len(d["shots"]) in (4, 5) else ""
            sc_cls, sc_bg, sc_toy = PAGE_SCENES[slug]
            img = lambda n: f'/assets/pages/{slug}/{il}-{n}.webp{fv(f"pages/{slug}/{il}-{n}.webp")}'
            play = (f'<a class="play" href="{esc(play_url(lang, a, "uygulama-sayfasi"))}" rel="noopener">'
                    f'{esc(ui(lang, "get_on_google_play"))}</a>')
            phone = lambda n, lazy: (f'<span class="phone"><img src="{img(n)}" alt="{esc(d["shots"][n - 1]["h"])}" width="{iw}" height="{ih}"'
                                     f'{" loading=lazy" if lazy else ""} decoding="async"></span>')
            shots = "".join(f'<li><figure>{phone(n, True)}<figcaption><b>{esc(s["h"])}</b>{esc(s["s"])}</figcaption></figure></li>'
                            for n, s in enumerate(d["shots"], 1))
            groups = "".join(f'<section><h2>{esc(g["h"])}</h2><ul>{"".join(f"<li>{esc(i)}</li>" for i in g["items"])}</ul></section>'
                             for g in d["groups"])
            others = "".join(
                f'<li><a href="/{lang}/{esc(o["slug"]) + "/" if has_page(o["slug"]) else "#" + esc(o["slug"])}"><span class="v-ico"{f""" style="--z:{ZOOM[o["slug"]]}" """ if o["slug"] in ZOOM else ""}>'
                f'<span>{app_icon(o, 72)}</span></span><span class="v-name">{esc(o[lang]["name"])}</span></a></li>'
                for o in by_status_of("live") if o["slug"] != slug)
            # Yasal not ve bağlantısı indirme düğmesinin hemen altında durur.
            official = (f'<p class="w-not">{esc(d["official"])} <a href="{NOTE_LINKS[slug](lang)}" rel="noopener">{esc(d["source"])}</a></p>'
                        if "official" in d else "")
            body = f"""<section class="sahne {sc_cls} ap-sahne">{sc_bg(lang)}<div class="w-ic">
  <div class="ap-yazi">
    <p class="back"><a href="/{lang}/">{esc(ui(lang, "back_to_studio"))}</a></p>
    <div class="ap-name"><img src="/assets/pages/{slug}/icon.webp{fv(f"pages/{slug}/icon.webp")}" alt="" width="104" height="104"><h1><bdi>{esc(name)}</bdi><small>{esc(sub)}</small></h1></div>
    <p class="ap-q">{esc(d["question"])}</p>
    <p class="w-alt">{esc(d["how"])}</p>
    <div class="w-dugme">{play.replace('class="play"', 'class="indir"')}<a class="w-bag" href="/privacy/{slug}/?lang={lang}">{esc(ui(lang, "privacy_policy"))}</a></div>
    {app_langs_line(lang, slug)}{official}
  </div>
  {sc_toy(lang)}
</div></section>
<div class="wrap app-page">
<ul class="ap-shots{wide}">{shots}</ul>
<div class="ap-groups">{groups}</div>
<div class="ap-two">
  <section><h2>{esc(d["rank"]["h"])}</h2><p>{esc(d["rank"]["p"])}</p><p>{esc(d["rank"]["note"])}</p></section>
  <section><h2>{esc(d["ads"]["h"])}</h2>{"".join(f"<p>{esc(x)}</p>" for x in d["ads"]["p"])}</section>
</div>
<section class="ap-end"><p>{esc(d["short"])}</p>{play}</section>
<section class="ap-others v-group"><h2>{esc(ui(lang, "nav_apps"))}</h2><ul>{others}</ul></section>
</div>
{world_text(lang)}"""
            path = f"/{lang}/{slug}/"
            ld = {"@context": "https://schema.org", "@type": "MobileApplication", "name": name, "operatingSystem": "Android",
                  "applicationCategory": APP_CATEGORY.get(slug, "GameApplication"), "description": d["short"], "inLanguage": lang,
                  "url": SITE_URL + path, "image": f"{SITE_URL}/assets/pages/{slug}/icon.webp",
                  "installUrl": f'https://play.google.com/store/apps/details?id={a["package"]}',
                  "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
                  "author": {"@type": "Organization", "name": "Demir Games Studio", "url": SITE_URL + "/"}}
            extra = (f'<link rel="canonical" href="{SITE_URL}{path}">\n'
                     f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n' + WORLD_HEAD)
            out = ROOT / lang / slug / "index.html"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(page(lang, f'{d["title"]} | Demir Games Studio', body, path=path, alternates=alternates_for("/{lang}/" + slug + "/"),
                                description=d["short"], head_extra=extra, og=(f"/assets/pages/{slug}/{og}", 500)), encoding="utf-8")


LANG_PICK_JS = """<script>
(function(){
  var L=__LANGS__, q=new URLSearchParams(location.search).get("lang");
  var pick=L.indexOf(q)>=0?q:null;
  if(!pick){var n=(navigator.languages||[navigator.language||"en"]);
    for(var i=0;i<n.length&&!pick;i++){var c=(n[i]||"").slice(0,2).toLowerCase();if(L.indexOf(c)>=0)pick=c;}}
  var want=q||((navigator.languages||[navigator.language||""])[0]||"").slice(0,2).toLowerCase();
  pick=pick||"en";
  document.documentElement.setAttribute("data-lang",pick); document.documentElement.classList.add("js");
  document.addEventListener("DOMContentLoaded",function(){
    function show(l){
      document.querySelectorAll("[data-panel]").forEach(function(p){p.hidden=p.getAttribute("data-panel")!==l;});
      document.querySelectorAll("[data-tab]").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-tab")===l?"true":"false");});
      document.documentElement.lang=l; document.documentElement.dir=(l==="ar")?"rtl":"ltr";
      var t=document.querySelector('[data-panel="'+l+'"]'); if(t&&t.dataset.title) document.title=t.dataset.title;
    }
    document.querySelectorAll("[data-tab]").forEach(function(b){b.addEventListener("click",function(){
      var l=b.getAttribute("data-tab"); show(l);
      try{history.replaceState(null,"","?lang="+l);}catch(e){}
    });});
    show(pick);
    var ln=document.querySelector(".langnote");
    if(ln&&want&&want!==pick&&ln.getAttribute("data-note-"+want)){ln.textContent=ln.getAttribute("data-note-"+want);ln.lang=want;ln.hidden=false;}
  });
})();
</script>
"""


def multilang_page(title_by_lang, panels_by_lang, *, back_label_key="back_to_studio", noindex=False, canonical=None):
    """Tek adreste birden çok dil (en az tr/en/de/ar; hukuki metinlerde es/pt/id de olabilir); dil tarayıcıdan ya da
    ?lang= ile seçilir. JS yoksa tüm diller alt alta görünür."""
    langs = [l for l in DOC_LANGS if l in panels_by_lang]
    tabs = "".join(
        f'<button type="button" data-tab="{l}" lang="{l}" aria-pressed="false">{LANG_NAMES[l]}</button>'
        for l in langs)

    def back(l):
        # Belgeye özel dillerde dil seçimi için stüdyo köküne dön.
        if l in ("fr", "it"):
            return ("/", {"fr": "Retour au site du studio", "it": "Torna al sito dello studio"}[l])
        return (f'/{l}/', ui(l, back_label_key))

    panels = "\n".join(
        f'<section data-panel="{l}" lang="{l}" dir="{dir_of(l)}" data-title="{esc(title_by_lang[l])}">'
        f'<p class="back"><a href="{back(l)[0]}">{esc(back(l)[1])}</a></p>\n{panels_by_lang[l]}\n</section>'
        for l in langs)
    tab_label = "Language / Dil / Sprache / اللغة / Idioma / Язык / Bahasa"
    if "fr" in langs:
        tab_label += " / Langue"
    if "it" in langs:
        tab_label += " / Lingua"
    notes = "".join(f' data-note-{l}="{esc(ui(l, "doc_lang_note"))}"' for l in LANGS)
    body = f"""<div class="wrap doc">
  <div class="tabs" role="group" aria-label="{esc(tab_label)}">{tabs}</div>
  <p class="langnote" hidden{notes}></p>
{panels}
</div>"""
    pick_js = LANG_PICK_JS.replace("__LANGS__", json.dumps(langs, separators=(",", ":")))
    extra = (f'<link rel="canonical" href="{SITE_URL}{canonical}">\n' if canonical else "") + pick_js
    html_out = page("en", title_by_lang["en"], body, path="", noindex=noindex, head_extra=extra,
                    description=title_by_lang["en"])
    # Üst bilgi ve alt bilgi tek dilde olmasın: marka ve e-posta dilden bağımsız.
    return html_out.replace(f'<a class="brand" href="/en/">', '<a class="brand" href="/">')


def build_privacy():
    pdir = SRC / "privacy"
    index_items = {l: [] for l in LANGS}
    for cfg in apps_cfg["apps"] + apps_cfg.get("privacy_only", []):  # privacy_only: kartı olmayan, yalnız gizlilik sayfası
        slug = cfg["slug"]
        d = pdir / slug
        if not d.is_dir():
            print(f"UYARI: {slug} için gizlilik politikası yok, atlandı")
            continue
        meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
        dl = doc_langs(d)
        panels = {l: (d / f"{l}.html").read_text(encoding="utf-8") for l in dl}
        titles = {l: f'{meta["titles"][l]} · Demir Games Studio' for l in dl}
        out = ROOT / "privacy" / slug / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(multilang_page(titles, panels, canonical=f"/privacy/{slug}/"), encoding="utf-8", newline="\n")
        for l in LANGS:
            index_items[l].append(f'<li><a href="/privacy/{slug}/?lang={l}">{esc(meta["titles"].get(l) or meta["titles"]["en"])}</a></li>')
    panels = {l: f'<h1>{esc(ui(l, "nav_privacy"))}</h1>\n<ul class="plist">{"".join(index_items[l])}</ul>' for l in LANGS}
    titles = {l: f'{ui(l, "nav_privacy")} · Demir Games Studio' for l in LANGS}
    out = ROOT / "privacy" / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(multilang_page(titles, panels), encoding="utf-8")


def build_terms():
    """Kullanım koşulları: src/terms/<slug>/{tr,en,de,ar}.html + meta.json → terms/<slug>/index.html (gizlilikle aynı düzen)."""
    tdir = SRC / "terms"
    if not tdir.is_dir():
        return
    for d in sorted(p for p in tdir.iterdir() if p.is_dir()):
        meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
        dl = doc_langs(d)
        panels = {l: (d / f"{l}.html").read_text(encoding="utf-8") for l in dl}
        titles = {l: f'{meta["titles"][l]} · Demir Games Studio' for l in dl}
        out = ROOT / "terms" / d.name / "index.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(multilang_page(titles, panels, canonical=f"/terms/{d.name}/"), encoding="utf-8")


INVITE_HOST = "https://zarfla-37da9.web.app"
INVITE_TITLE = "Davetiye \u00b7 Zarfla"
INVITE_DESC = "Size \u00f6zel bir davetiye var."
REDIRECT_CSP = ("default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self'; "
                "base-uri 'none'; form-action 'none'")


def build_invite():
    """/davetiye/: YALNIZ YÖNLENDİRME. Davetli sayfası Firebase Hosting'e taşındı (https://zarfla-37da9.web.app/davetiye/;
    kaynak: Zarfla uygulama deposu, tools/build_hosting.py). Eski bağlantılar (…github.io/davetiye/?id=…&g=…) SONSUZA DEK
    çalışmalı: sorgu dizesi ve # parçası olduğu gibi yeni adrese taşınır. Paylaşım önizlemesi (OG) burada kalır, çünkü
    WhatsApp vb. önizleyiciler betik çalıştırmaz. Bu sayfayı kaldırmayın."""
    target = f"{INVITE_HOST}/davetiye/"
    og = f"{SITE_URL}/davetiye/og.png"
    page_html = f"""<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="{REDIRECT_CSP}">
<meta name="robots" content="noindex,nofollow">
<meta name="referrer" content="no-referrer">
<title>{INVITE_TITLE}</title>
<meta name="description" content="{INVITE_DESC}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Zarfla">
<meta property="og:title" content="{INVITE_TITLE}">
<meta property="og:description" content="{INVITE_DESC}">
<meta property="og:image" content="{og}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../assets/icons/zarfla-192.png" type="image/png">
<script>
(function(){{
  var u="{target}"+location.search+location.hash;
  try{{location.replace(u)}}catch(e){{location.href=u}}
  document.addEventListener("DOMContentLoaded",function(){{var a=document.getElementById("go");if(a)a.href=u}});
}})();
</script>
<noscript><meta http-equiv="refresh" content="0;url={target}"></noscript>
<style>
html,body{{margin:0;background:#F7F1E8;color:#1F3D36;font:16px/1.6 system-ui,-apple-system,"Segoe UI","Noto Sans Arabic",sans-serif}}
main{{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:24px;box-sizing:border-box;text-align:center}}
a{{color:#1F3D36;text-underline-offset:3px;font-weight:600}}
a:focus-visible{{outline:3px solid #AD7F2E;outline-offset:3px}}
p{{margin:2px 0}}
</style>
</head>
<body>
<main>
<p lang="tr">Davetiyeniz açılıyor…</p>
<p lang="en">Opening your invitation…</p>
<p lang="de">Ihre Einladung wird geöffnet …</p>
<p lang="ar" dir="rtl">جارٍ فتح دعوتك…</p>
<p style="margin-top:18px"><a id="go" href="{target}">Davetiyeyi aç · Open invitation · Einladung öffnen · افتح الدعوة</a></p>
</main>
</body>
</html>
"""
    out = ROOT / "davetiye"
    out.mkdir(parents=True, exist_ok=True)
    (out / "index.html").write_text(page_html, encoding="utf-8")
    shutil.copyfile(SRC / "invite" / "og.png", out / "og.png")


def build_root_and_404():
    links = " · ".join(f'<a href="/{l}/" lang="{l}">{LANG_NAMES[l]}</a>' for l in LANGS)
    root = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Demir Games Studio</title>
<meta name="description" content="{esc(content['studio']['en']['intro'])}">
{''.join(f'<link rel="alternate" hreflang="{l}" href="{SITE_URL}/{l}/">' for l in LANGS)}
<link rel="alternate" hreflang="x-default" href="{SITE_URL}/en/">
{THEME_BOOT}
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
{ICON_LINKS}{social_meta("en", "Demir Games Studio", content['studio']['en']['intro'], "/")}<link rel="stylesheet" href="/assets/css/site.css?v={ASSET_V}">
<script>
(function(){{var L=["tr","en","de","ar","es","pt","ru","id"],n=navigator.languages||[navigator.language||"en"],p="en";
for(var i=0;i<n.length;i++){{var c=(n[i]||"").slice(0,2).toLowerCase();if(L.indexOf(c)>=0){{p=c;break;}}}}
location.replace("/"+p+"/");}})();
</script>
</head>
<body><main class="wrap doc"><h1>Demir Games Studio</h1><p>{links}</p></main></body>
</html>
"""
    (ROOT / "index.html").write_text(root, encoding="utf-8")
    panels = {l: f'<h1>404</h1>\n<p>{esc(ui(l, "not_found_text"))}</p>' for l in LANGS}
    titles = {l: "404 · Demir Games Studio" for l in LANGS}
    (ROOT / "404.html").write_text(multilang_page(titles, panels, noindex=True), encoding="utf-8")


def copy_assets():
    for sub in ("icons", "fonts", "shots", "js", "photos", "pages", "worlds"):
        s = SRC / sub
        if s.is_dir():
            dst = ROOT / "assets" / sub
            if dst.exists():
                shutil.rmtree(dst)
            shutil.copytree(s, dst)
    css = (SRC / "tokens.css").read_text(encoding="utf-8") + "\n" + (SRC / "site.css").read_text(encoding="utf-8")
    out = ROOT / "assets" / "css" / "site.css"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(css, encoding="utf-8")
    shutil.copy(SRC / "worlds.css", ROOT / "assets" / "css" / "worlds.css")
    (ROOT / "assets" / "css" / "ev.css").write_text(ev.css((SRC / "ev" / "ev.css").read_text(encoding="utf-8")), encoding="utf-8")


def build_music():
    """/music/: Zarfla davetiye müzikleri. YALNIZ manifest.json'da listelenen (telif kaydı onaylı) mp3'ler
    kopyalanır; listede olmayan dosya yayımlanmaz. Davetli sayfası https://…/music/<id>.mp3 adresini kullanır."""
    src = SRC / "music"
    dst = ROOT / "music"
    mf = src / "manifest.json"
    if not mf.is_file():
        return
    manifest = json.loads(mf.read_text(encoding="utf-8"))
    if dst.exists():
        shutil.rmtree(dst)
    dst.mkdir(parents=True)
    n = 0
    for t in manifest["tracks"]:
        f = src / t["file"]
        if f.is_file():
            shutil.copyfile(f, dst / t["file"])
            n += 1
    # Kamuya açık künye (uygulama ve davetli sayfası atıf metinlerini buradan da doğrulayabilir)
    credits = [{k: t[k] for k in ("id", "title", "composer", "performer", "credit", "license", "license_url", "source_page")}
               for t in manifest["tracks"]]
    (dst / "credits.json").write_text(json.dumps(credits, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    if n < len(manifest["tracks"]):
        print(f"UYARI: müzik {n}/{len(manifest['tracks'])} dosya hazır (fetch-music iş akışını çalıştırın)")


def build_sitemap():
    urls = [f"{SITE_URL}/{l}/" for l in LANGS] + [f"{SITE_URL}/privacy/"]
    urls += [f"{SITE_URL}/privacy/{c['slug']}/" for c in apps_cfg["apps"] + apps_cfg.get("privacy_only", []) if (SRC / "privacy" / c["slug"]).is_dir()]
    urls += [f"{SITE_URL}/{l}/{a['slug']}/" for a in by_status_of("live") if has_page(a["slug"]) for l in LANGS]
    if (SRC / "terms").is_dir():
        urls += [f"{SITE_URL}/terms/{d.name}/" for d in sorted((SRC / "terms").iterdir()) if d.is_dir()]
    body = "".join(f"<url><loc>{u}</loc></url>" for u in urls)
    (ROOT / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{body}</urlset>\n',
        encoding="utf-8")


if __name__ == "__main__":
    copy_assets()
    for l in LANGS:
        build_home(l)
    build_app_pages()
    build_privacy()
    build_terms()
    build_invite()
    build_music()
    build_root_and_404()
    build_sitemap()
    print("Site üretildi.")
