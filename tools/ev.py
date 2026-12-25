# -*- coding: utf-8 -*-
"""Ana sayfa: "Stüdyonun Evi" (CEO seçimi, 25 Aralık 2026). build.py kullanır.
Çizimler ev_sanat.py, stiller src/ev/ev.css, etkileşim src/js/ev.js, 8 dil metin src/ev/metin.json."""
import re

import ev_sanat as S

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


def css(src):
    """Koyu tema bloğunu iki seçiciye açar (düğmeyle seçilen + telefonun ayarı), sahne yerleşimini ekler, sıkıştırır."""
    m = re.search(r'/\*KOYU\*/(.*?)/\*/KOYU\*/', src, re.S)
    koyu = m.group(1).strip()
    c = src.replace(m.group(0), ':root[data-theme=dark]{' + koyu + '}\n@media (prefers-color-scheme:dark){:root:not([data-theme=light]){' + koyu + '}}')
    c += '\n' + konum_css + '\n'
    c = re.sub(r'/\*.*?\*/', '', c, flags=re.S)
    c = re.sub(r'\n\s*', '\n', c)
    return re.sub(r'\s*([{};,])\s*', r'\1', c).replace(';}', '}')


POSTA = ('<svg viewBox="0 0 110 96" aria-hidden="true" focusable="false"><ellipse cx="55" cy="90" rx="40" ry="4.5" fill="#2a1006" opacity=".25"/>'
         '<rect x="50" y="50" width="9" height="40" rx="2" fill="url(#g-ahsap-k)"/>'
         '<path d="M14,34 a20,20 0 0 1 20,-20 H80 a18,18 0 0 1 18,18 V58 H14Z" fill="#2FA596"/><path d="M14,34 a20,20 0 0 1 40,0 V58 H14Z" fill="#1F756B"/>'
         '<path d="M22,34 a12,12 0 0 1 24,0 V52 H22Z" fill="#12403A"/><path d="M26,52 V40 l14,-5 v17Z" fill="#FBF3E4"/><path d="M28,44 l8,-3" stroke="#C4382B" stroke-width="2" stroke-linecap="round"/>'
         '<path d="M36,14 H80" stroke="#9FE3D5" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>'
         '<path d="M84,34 V8" stroke="#8A6A4A" stroke-width="3" stroke-linecap="round"/><path d="M84,8 h14 v11 h-14Z" fill="#E7735C"/></svg>')


_zd = S.zemin('zemin-d', DW, DH, DFY, (512, 44, 236, 232), mx=DMX, my=DMY, vx=660)
_zm = S.zemin('zemin-m', MW, MH, MFY, (30, 30, 122, 132), mx=MMX, my=MMY, vx=150, serit=44, tahta=52)


def kisa(h):
    return re.sub(r'(\d)\.(\d)00\b', r'\1.\2', h)   # 65.500 -> 65.5


def sahne(m, esc, live):
    """Odadaki nesneler; yayında olmayan uygulamanın nesnesi konmaz."""
    def d(slug, cls, ad, key, art, basili=False):
        if slug not in live:
            return ''
        return (f'<button class="nesne {cls}" type="button" data-app="{slug}"{" aria-pressed=false" if basili else ""} '
                f'aria-label="{esc(ad)}: {esc(m[key])}">{art}</button>')
    tahta = (f'<div class="nesne n-tahta" role="button" tabindex="0" data-app="arrowtile" aria-label="Arrowtile: {esc(m["a_arrow"])}">{S.TAHTA}</div>'
             if 'arrowtile' in live else '')
    return kisa(f'''<div class="sahne" dir="ltr">
{_zd}{_zm}
<div class="sus s-raf">{S.RAF}</div><div class="sus s-masa">{S.MASA}</div><div class="sus s-puf">{S.PUF}</div><div class="sus s-saksi">{S.SAKSI}</div>
{tahta}
{d("zarfla", "n-zarf", "Zarfla", "a_zarfla", S.ZARF, True)}
{d("lid-kocu", "n-soru", "LiD Koçu", "a_lid", S.SORU, True)}
{d("miyo", "n-kedi", "Miyo", "a_miyo", S.KEDI)}
{d("tidy-nook", "n-kutu", "Tidy Nook", "a_tidy", S.KUTU)}
{'<i class="toz"></i>' * 6}
<div class="gece"></div>
<span class="balon" aria-hidden="true">{esc(m["meow"])}</span>
</div>''')


def maket(slug):
    return S.maket(slug) if slug in S.MAKET else None
