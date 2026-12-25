# -*- coding: utf-8 -*-
"""Stüdyonun Evi: bütün çizimler (özgün SVG). build.py bunları index.html içine gömer."""

DEFS = '''
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<linearGradient id="g-duvar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="st-d1"/><stop offset="1" class="st-d2"/></linearGradient>
<linearGradient id="g-zemin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="st-z1"/><stop offset="1" class="st-z2"/></linearGradient>
<linearGradient id="g-gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="st-g1"/><stop offset=".6" class="st-g2"/><stop offset="1" class="st-g3"/></linearGradient>
<linearGradient id="g-isik" x1=".7" y1="0" x2=".2" y2="1"><stop offset="0" class="st-i" stop-opacity=".75"/><stop offset="1" class="st-i" stop-opacity="0"/></linearGradient>
<linearGradient id="g-tavan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a2a10" stop-opacity=".16"/><stop offset="1" stop-color="#5a2a10" stop-opacity="0"/></linearGradient>
<linearGradient id="g-dip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1608" stop-opacity=".34"/><stop offset="1" stop-color="#3a1608" stop-opacity="0"/></linearGradient>
<radialGradient id="g-golge" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#2a1006" stop-opacity=".5"/><stop offset=".6" stop-color="#2a1006" stop-opacity=".22"/><stop offset="1" stop-color="#2a1006" stop-opacity="0"/></radialGradient>
<radialGradient id="g-hale" cx="50%" cy="50%" r="50%"><stop offset="0" class="st-gunes" stop-opacity=".7"/><stop offset=".45" class="st-gunes" stop-opacity=".28"/><stop offset="1" class="st-gunes" stop-opacity="0"/></radialGradient>
<linearGradient id="g-perde" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B94E3C"/><stop offset=".3" stop-color="#E07F63"/><stop offset=".55" stop-color="#C95D47"/><stop offset=".8" stop-color="#E38A6C"/><stop offset="1" stop-color="#B4493A"/></linearGradient>
<linearGradient id="g-cerceve" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFDF6"/><stop offset="1" stop-color="#EAD9BD"/></linearGradient>
<linearGradient id="g-ahsap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E3AE74"/><stop offset="1" stop-color="#B9814C"/></linearGradient>
<linearGradient id="g-ahsap-ust" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F3CB94"/><stop offset=".5" stop-color="#E9B97E"/><stop offset="1" stop-color="#DBA568"/></linearGradient>
<linearGradient id="g-ahsap-k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A66C3E"/><stop offset="1" stop-color="#7A4A28"/></linearGradient>
<radialGradient id="g-kurk" cx="42%" cy="26%" r="80%"><stop offset="0" stop-color="#34343f"/><stop offset=".55" stop-color="#1c1c22"/><stop offset="1" stop-color="#121216"/></radialGradient>
<radialGradient id="g-govde" cx="36%" cy="14%" r="95%"><stop offset="0" stop-color="#30303b"/><stop offset=".5" stop-color="#1a1a20"/><stop offset="1" stop-color="#0f0f13"/></radialGradient>
<linearGradient id="g-kenar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9b0" stop-opacity=".55"/><stop offset=".5" stop-color="#ffd9b0" stop-opacity="0"/></linearGradient>
<radialGradient id="g-iris" cx="50%" cy="68%" r="72%"><stop offset="0" stop-color="#d2ff8a"/><stop offset=".42" stop-color="#4fe65a"/><stop offset="1" stop-color="#17a044"/></radialGradient>
<linearGradient id="g-kapak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#062a12" stop-opacity=".6"/><stop offset=".4" stop-color="#062a12" stop-opacity="0"/></linearGradient>
<radialGradient id="g-gozisik" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="#4fe65a" stop-opacity=".5"/><stop offset="1" stop-color="#4fe65a" stop-opacity="0"/></radialGradient>
<linearGradient id="g-kulak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3c4"/><stop offset="1" stop-color="#e0728e"/></linearGradient>
<radialGradient id="g-zil" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fff0a8"/><stop offset=".55" stop-color="#f5c033"/><stop offset="1" stop-color="#c98a12"/></radialGradient>
<radialGradient id="g-hali" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#E88D6E"/><stop offset="1" stop-color="#C4573F"/></radialGradient>
<radialGradient id="g-yumak" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#7FE0CC"/><stop offset=".6" stop-color="#2FA596"/><stop offset="1" stop-color="#1B7A70"/></radialGradient>
<linearGradient id="g-krem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFEFA"/><stop offset="1" stop-color="#EBDFCB"/></linearGradient>
<linearGradient id="g-kremyan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CDB999"/><stop offset="1" stop-color="#9C8566"/></linearGradient>
<linearGradient id="g-alan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07363B"/><stop offset=".25" stop-color="#0D4A4F"/><stop offset="1" stop-color="#14676A"/></linearGradient>
<linearGradient id="g-kraft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E3A873"/><stop offset="1" stop-color="#C4854F"/></linearGradient>
<linearGradient id="g-kraftyan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B97B4E"/><stop offset="1" stop-color="#9C623A"/></linearGradient>
<linearGradient id="g-kraftic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B3423"/><stop offset="1" stop-color="#8A5536"/></linearGradient>
<linearGradient id="g-zarf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBF1"/><stop offset="1" stop-color="#EEDFC5"/></linearGradient>
<radialGradient id="g-muhur" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#F0705C"/><stop offset=".6" stop-color="#C4382B"/><stop offset="1" stop-color="#8F2018"/></radialGradient>
<linearGradient id="g-mor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7B63E6"/><stop offset="1" stop-color="#4B35B8"/></linearGradient>
<linearGradient id="g-araba" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF6A52"/><stop offset=".55" stop-color="#DD3327"/><stop offset="1" stop-color="#A31A16"/></linearGradient>
<radialGradient id="g-kalkan" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#E2584A"/><stop offset=".7" stop-color="#A9281F"/><stop offset="1" stop-color="#7A1712"/></radialGradient>
<linearGradient id="g-bronz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3D9A4"/><stop offset=".5" stop-color="#C99A55"/><stop offset="1" stop-color="#8A6030"/></linearGradient>
<linearGradient id="g-celik" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F4F1EC"/><stop offset=".5" stop-color="#BDB6AE"/><stop offset="1" stop-color="#E6E1DA"/></linearGradient>
<linearGradient id="g-ahir" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D9483A"/><stop offset="1" stop-color="#A92A22"/></linearGradient>
<linearGradient id="g-bina" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3FA596"/><stop offset="1" stop-color="#1F756B"/></linearGradient>
<linearGradient id="g-saksi" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E08A66"/><stop offset="1" stop-color="#B95B3F"/></linearGradient>
<linearGradient id="g-abajur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0705C"/><stop offset="1" stop-color="#B8382B"/></linearGradient>
<linearGradient id="g-lamba" x1=".5" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#FFD9A0" stop-opacity=".85"/><stop offset="1" stop-color="#FFB870" stop-opacity="0"/></linearGradient>
<radialGradient id="g-ampul" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFF3D6"/><stop offset=".4" stop-color="#FFC987" stop-opacity=".8"/><stop offset="1" stop-color="#FFB060" stop-opacity="0"/></radialGradient>
<linearGradient id="g-cam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient>
<linearGradient id="g-puf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FB3A3"/><stop offset="1" stop-color="#22776C"/></linearGradient>
</defs></svg>
'''


def _f(v):
    return ('%.1f' % v).rstrip('0').rstrip('.')


def pencere(x, y, w, h):
    """Perdeli pencere: gündüz gün batımı, gece ay (renkler CSS değişkeninden)."""
    cid = 'cp%d' % x
    s = '<g class="pencere">'
    # duvara düşen yumuşak gölge
    s += f'<rect x="{x-8}" y="{y-6}" width="{w+34}" height="{h+34}" rx="18" fill="#5a2a10" opacity=".10"/>'
    s += f'<rect x="{x-14}" y="{y-14}" width="{w+28}" height="{h+28}" rx="16" fill="url(#g-cerceve)"/>'
    s += f'<rect x="{x-14}" y="{y-14}" width="{w+28}" height="{h+28}" rx="16" fill="none" stroke="#C9B08A" stroke-opacity=".55" stroke-width="1.5"/>'
    s += f'<clipPath id="{cid}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6"/></clipPath><g clip-path="url(#{cid})">'
    s += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="url(#g-gok)"/>'
    sx, sy = x + w * .3, y + h * .34
    s += f'<circle cx="{_f(sx)}" cy="{_f(sy)}" r="{_f(w*.36)}" fill="url(#g-hale)"/><circle class="c-gunes" cx="{_f(sx)}" cy="{_f(sy)}" r="{_f(w*.13)}"/>'
    # ay kraterleri ve yıldızlar yalnız gece görünür
    s += f'<g class="gece-var"><circle cx="{_f(sx-w*.04)}" cy="{_f(sy-w*.03)}" r="{_f(w*.025)}" fill="#E4D2BC" opacity=".7"/><circle cx="{_f(sx+w*.05)}" cy="{_f(sy+w*.04)}" r="{_f(w*.018)}" fill="#E4D2BC" opacity=".7"/>'
    for (a, b, r) in [(.62, .14, 1.8), (.8, .3, 1.3), (.72, .46, 1.5), (.9, .12, 1.2), (.52, .28, 1.1), (.12, .1, 1.3), (.93, .5, 1.4), (.44, .08, 1.2)]:
        s += f'<circle class="yildiz" cx="{_f(x+w*a)}" cy="{_f(y+h*b)}" r="{r}" fill="#FFF6E6"/>'
    s += '</g>'
    # bulutlar (gündüz)
    s += f'<g class="gunduz-var" fill="#FFF8E6" opacity=".7"><path d="M{_f(x+w*.56)},{_f(y+h*.3)} q{_f(w*.02)},-{_f(h*.06)} {_f(w*.09)},-{_f(h*.04)} q{_f(w*.05)},-{_f(h*.07)} {_f(w*.13)},-{_f(h*.01)} q{_f(w*.08)},0 {_f(w*.08)},{_f(h*.05)}Z"/><path d="M{_f(x+w*.7)},{_f(y+h*.5)} q{_f(w*.03)},-{_f(h*.04)} {_f(w*.08)},-{_f(h*.02)} q{_f(w*.06)},-{_f(h*.03)} {_f(w*.1)},{_f(h*.02)}Z" opacity=".7"/></g>'
    # tepeler
    b = y + h
    s += f'<path class="c-tepe1" d="M{x-10},{_f(b)} V{_f(b-h*.22)} Q{_f(x+w*.24)},{_f(b-h*.44)} {_f(x+w*.5)},{_f(b-h*.25)} T{x+w+10},{_f(b-h*.34)} V{_f(b)}Z"/>'
    # uzak evler
    hx, hy = x + w * .66, b - h * .3
    s += f'<g class="c-ev"><rect x="{_f(hx)}" y="{_f(hy-10)}" width="16" height="12"/><path d="M{_f(hx-3)},{_f(hy-10)} l11,-9 l11,9Z"/><rect x="{_f(hx+20)}" y="{_f(hy-6)}" width="12" height="9"/><path d="M{_f(hx+18)},{_f(hy-6)} l8,-7 l8,7Z"/></g>'
    s += f'<rect class="c-ev-isik" x="{_f(hx+5)}" y="{_f(hy-6)}" width="5" height="5"/><rect class="c-ev-isik" x="{_f(hx+24)}" y="{_f(hy-3)}" width="4" height="4"/>'
    s += f'<path class="c-tepe2" d="M{x-10},{_f(b)} V{_f(b-h*.1)} Q{_f(x+w*.3)},{_f(b-h*.3)} {_f(x+w*.56)},{_f(b-h*.14)} T{x+w+10},{_f(b-h*.2)} V{_f(b)}Z"/>'
    # ağaç
    tx, ty = x + w * .2, b - h * .17
    s += f'<path d="M{_f(tx)},{_f(ty+12)} v-22" stroke="#6b4a32" stroke-width="3" stroke-linecap="round"/><ellipse class="c-agac" cx="{_f(tx)}" cy="{_f(ty-18)}" rx="12" ry="15"/><ellipse class="c-agac" cx="{_f(tx+8)}" cy="{_f(ty-8)}" rx="8" ry="9"/>'
    # cam parlaması
    s += f'<path d="M{_f(x+w*.08)},{y} L{_f(x+w*.3)},{y} L{_f(x-w*.02)},{_f(y+h*.5)} L{_f(x-w*.2)},{_f(y+h*.5)}Z" fill="#fff" opacity=".16"/><path d="M{_f(x+w*.72)},{_f(b)} L{_f(x+w*.86)},{_f(b)} L{_f(x+w*1.1)},{_f(y+h*.55)} L{_f(x+w*.98)},{_f(y+h*.55)}Z" fill="#fff" opacity=".10"/>'
    s += f'<rect x="{x}" y="{y}" width="{w}" height="14" fill="#3a1608" opacity=".12"/></g>'
    # çıtalar
    s += f'<path d="M{_f(x+w/2)},{y} V{y+h} M{x},{_f(y+h*.48)} H{x+w}" stroke="url(#g-cerceve)" stroke-width="{_f(max(7, w*.045))}"/>'
    s += f'<path d="M{_f(x+w/2+max(7,w*.045)/2)},{y} V{y+h}" stroke="#C9B08A" stroke-opacity=".5" stroke-width="1"/>'
    # denizlik
    s += f'<rect x="{x-30}" y="{y+h+10}" width="{w+60}" height="15" rx="6" fill="url(#g-cerceve)"/><rect x="{x-26}" y="{y+h+23}" width="{w+52}" height="5" rx="2.5" fill="#D9BE98"/>'
    s += f'<rect x="{x-22}" y="{y+h+28}" width="{w+44}" height="8" fill="#5a2a10" opacity=".08"/>'
    # denizlikte küçük sukulent
    px, py = x + w * .84, y + h + 10
    s += f'<g><path d="M{_f(px-11)},{_f(py-16)} h22 l-3,16 h-16Z" fill="url(#g-saksi)"/><rect x="{_f(px-13)}" y="{_f(py-19)}" width="26" height="5" rx="2" fill="#E99A78"/>'
    s += f'<path d="M{_f(px)},{_f(py-18)} c-10,-4 -14,-14 -12,-22 c6,2 11,9 12,16 c0,-9 2,-18 7,-24 c4,7 3,17 -3,26 c3,-6 9,-10 15,-10 c-1,8 -9,13 -19,14Z" fill="#5E9C6E"/><path d="M{_f(px)},{_f(py-18)} c0,-9 2,-18 7,-24 c1,3 1,6 0,9Z" fill="#86BD8A"/></g>'
    # perde kornişi
    ry = y - 34
    s += f'<rect x="{x-56}" y="{ry}" width="{w+112}" height="9" rx="4.5" fill="url(#g-ahsap-k)"/><circle cx="{x-58}" cy="{ry+4.5}" r="8" fill="#8A5630"/><circle cx="{x+w+58}" cy="{ry+4.5}" r="8" fill="#8A5630"/><circle cx="{x-60}" cy="{ry+2.5}" r="2.5" fill="#D9A777"/><circle cx="{x+w+56}" cy="{ry+2.5}" r="2.5" fill="#D9A777"/>'
    # perdeler: bağlı, kıvrımlı
    for side in (0, 1):
        ox = x - 46 if side == 0 else x + w + 46
        d = 1 if side == 0 else -1
        cw = w * .30
        top, tie, bot = ry + 6, y + h * .62, y + h + 46
        p = (f'M{_f(ox)},{top} h{_f(d*cw)} C{_f(ox+d*cw*1.02)},{_f(top+ (tie-top)*.5)} {_f(ox+d*cw*.72)},{_f(tie-20)} {_f(ox+d*cw*.42)},{_f(tie)} '
             f'C{_f(ox+d*cw*.62)},{_f(tie+30)} {_f(ox+d*cw*.74)},{_f(bot-30)} {_f(ox+d*cw*.7)},{bot} '
             f'q{_f(-d*cw*.18)},-7 {_f(-d*cw*.35)},0 q{_f(-d*cw*.18)},7 {_f(-d*cw*.35)},0 Z')
        s += f'<path d="{p}" fill="url(#g-perde)"/>'
        for k in (.22, .46, .7):
            s += f'<path d="M{_f(ox+d*cw*k)},{top+2} C{_f(ox+d*cw*(k+.06))},{_f(top+(tie-top)*.5)} {_f(ox+d*cw*(k*.6+.1))},{_f(tie-24)} {_f(ox+d*cw*(.14+k*.3))},{_f(tie-2)}" fill="none" stroke="#9E3F30" stroke-width="2.2" opacity=".5"/>'
            s += f'<path d="M{_f(ox+d*cw*(.14+k*.3))},{_f(tie+8)} C{_f(ox+d*cw*(.1+k*.5))},{_f(tie+50)} {_f(ox+d*cw*(k*.8))},{_f(bot-40)} {_f(ox+d*cw*(k*.86))},{bot-4}" fill="none" stroke="#9E3F30" stroke-width="2.2" opacity=".45"/>'
        s += f'<path d="M{_f(ox+d*2)},{top} C{_f(ox+d*5)},{_f(tie-40)} {_f(ox+d*5)},{_f(tie+40)} {_f(ox+d*2)},{bot-2}" fill="none" stroke="#FFD0B8" stroke-width="2" opacity=".5"/>'
        s += f'<path d="M{_f(ox-d*2)},{_f(tie-6)} q{_f(d*cw*.25)},9 {_f(d*cw*.5)},0 l{_f(d*1)},11 q{_f(-d*cw*.25)},9 {_f(-d*cw*.5)},0Z" fill="#F3E3C4"/><circle cx="{_f(ox+d*cw*.25)}" cy="{_f(tie+4)}" r="3.5" fill="#D9BE98"/>'
    s += '</g>'
    return s


def zemin(cls, W, H, fy, win, mx=0, my=0, vx=None, serit=72, tahta=86, ekstra=''):
    """Oda arka planı. mx/my: sahnenin dışına taşan pay (yanlar ve üst)."""
    vx = W / 2 if vx is None else vx
    vy = fy - H * .46
    X0, X1 = -mx, W + mx
    s = f'<svg class="zemin {cls}" viewBox="{X0} {-my} {W+2*mx} {H+my}" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
    s += f'<rect x="{X0}" y="{-my}" width="{W+2*mx}" height="{fy+my}" class="c-duvarust"/>'
    s += f'<rect x="{X0}" y="0" width="{W+2*mx}" height="{fy}" fill="url(#g-duvar)"/>'
    s += '<g class="c-serit">' + ''.join(f'<rect x="{i}" y="{-my}" width="{serit//2}" height="{fy+my}"/>' for i in range(X0 - X0 % serit - serit, X1, serit)) + '</g>'
    # duvarın alt yarısında hafif koyulaşma
    s += f'<rect x="{X0}" y="{_f(fy*.62)}" width="{W+2*mx}" height="{_f(fy*.38)}" fill="url(#g-tavan)" transform="translate(0 {_f(fy*1.62)}) scale(1 -1)"/>'
    s += ekstra
    s += pencere(*win)
    # süpürgelik
    s += f'<rect x="{X0}" y="{fy-17}" width="{W+2*mx}" height="19" class="c-pervaz"/><rect x="{X0}" y="{fy-17}" width="{W+2*mx}" height="3" fill="#fff" opacity=".35"/><rect x="{X0}" y="{fy-3}" width="{W+2*mx}" height="5" fill="#5a2a10" opacity=".22"/>'
    # döşeme
    s += f'<rect x="{X0}" y="{fy}" width="{W+2*mx}" height="{H-fy}" fill="url(#g-zemin)"/>'

    def xa(x0, y):
        return vx + (x0 - vx) * (y - vy) / (fy - vy)
    xs = list(range(int(X0 - 600), int(X1 + 600), tahta))
    g = '<g class="c-zcizgi" fill="none" stroke-width="1.6" opacity=".55">'
    for x0 in xs:
        g += f'<path d="M{x0},{fy} L{_f(xa(x0, H))},{H}"/>'
    # tahta ek yerleri
    for i, x0 in enumerate(xs[:-1]):
        for t in ((.22, .7) if i % 2 else (.46,) if i % 3 else (.12, .58, .9)):
            y = fy + (H - fy) * t
            g += f'<path d="M{_f(xa(x0, y))},{_f(y)} L{_f(xa(xs[i+1], y))},{_f(y)}"/>'
    g += '</g>'
    s += g
    # tahta üstü açık çizgiler
    s += '<g stroke="#fff" stroke-width="1" opacity=".13" fill="none">' + ''.join(f'<path d="M{x0+2},{fy} L{_f(xa(x0, H)+3)},{H}"/>' for x0 in xs) + '</g>'
    s += f'<rect x="{X0}" y="{fy}" width="{W+2*mx}" height="30" fill="url(#g-dip)"/>'
    # pencereden düşen ışık
    x, y, w, h = win
    s += f'<path class="isin" d="M{x},{y} L{x+w},{y} L{_f(x+w*.9)},{fy} L{_f(x-w*.9)},{fy}Z" fill="url(#g-isik)"/>'
    s += f'<path class="isin-yer" d="M{_f(x-w*.9)},{fy} L{_f(x+w*.9)},{fy} L{_f(x+w*.62)},{H} L{_f(x-w*1.9)},{H}Z"/>'
    s += '</svg>'
    return s


# ---------- Miyo: oturan kara kedi (baş: kendi kedi.svg çizimimizden) ----------
def _goz(tx, rot):
    return (f'<g transform="translate({tx},8) rotate({rot})"><ellipse rx="96" ry="102" fill="url(#g-gozisik)"/><ellipse rx="67" ry="73" fill="#08080b"/>'
            '<ellipse rx="61" ry="67" fill="url(#g-iris)"/><ellipse rx="61" ry="67" fill="url(#g-kapak)"/>'
            '<g class="bebek"><path d="M0,-55 C19,-26 19,26 0,55 C-19,26 -19,-26 0,-55Z" fill="#07070a"/><ellipse cx="-24" cy="-28" rx="17" ry="19" fill="#fff"/><circle cx="25" cy="30" r="8" fill="#fff" opacity=".85"/></g>'
            '<ellipse class="kapak" rx="70" ry="76" fill="#1c1c22"/></g>')


def _kulak(sx):
    return (f'<g transform="scale({sx},1)" class="kulak"><path d="M-222,-50 L-196,-268 L-40,-160Z" fill="#1c1c22" stroke="#1c1c22" stroke-width="26" stroke-linejoin="round"/>'
            '<path d="M-190,-96 L-178,-226 L-92,-152Z" fill="url(#g-kulak)" stroke="url(#g-kulak)" stroke-width="20" stroke-linejoin="round"/>'
            '<path d="M-176,-120 L-168,-190" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".3"/></g>')


KEDI = ('<svg viewBox="0 0 340 400" aria-hidden="true" focusable="false">'
        # halı
        '<ellipse cx="170" cy="372" rx="168" ry="27" fill="#8E3A2C"/><ellipse cx="170" cy="367" rx="168" ry="27" fill="url(#g-hali)"/>'
        '<ellipse cx="170" cy="367" rx="151" ry="22.5" fill="none" stroke="#FBE9D2" stroke-width="3" stroke-dasharray="11 9" opacity=".9"/>'
        '<ellipse cx="170" cy="367" rx="124" ry="17" fill="none" stroke="#FBE9D2" stroke-width="1.5" opacity=".5"/>'
        '<g fill="#FBE9D2" opacity=".75"><path d="M40,367 l7,-4 l7,4 l-7,4Z"/><path d="M286,367 l7,-4 l7,4 l-7,4Z"/><path d="M163,387 l7,-3 l7,3 l-7,3Z"/></g>'
        # yumak ve ipi
        '<path d="M318,352 C300,372 276,356 258,372 C246,382 226,378 214,384" fill="none" stroke="#2FA596" stroke-width="3" stroke-linecap="round"/>'
        '<ellipse cx="318" cy="365" rx="20" ry="5" fill="#2a1006" opacity=".3"/><circle cx="318" cy="346" r="19" fill="url(#g-yumak)"/>'
        '<g fill="none" stroke="#C9F5EA" stroke-width="1.6" opacity=".55"><path d="M302,340 Q318,326 335,340"/><path d="M300,348 Q318,336 337,349"/><path d="M308,330 Q322,346 318,365"/><path d="M324,328 Q312,346 322,364"/></g>'
        # gölge
        '<ellipse cx="176" cy="364" rx="104" ry="14" fill="url(#g-golge)"/>'
        # kuyruk
        '<g class="kuyruk"><path d="M226,344 C284,352 318,318 300,276 C291,256 266,258 264,278 C263,292 276,297 283,289" fill="none" stroke="#141418" stroke-width="27" stroke-linecap="round"/>'
        '<path d="M236,338 C282,342 306,316 292,282" fill="none" stroke="#3a3a48" stroke-width="5" stroke-linecap="round" opacity=".55"/></g>'
        # gövde
        '<path d="M170,200 C108,200 90,266 86,318 C84,348 98,364 124,364 H216 C242,364 256,348 254,318 C250,266 232,200 170,200Z" fill="url(#g-govde)"/>'
        '<path d="M96,290 C100,250 118,216 150,206" fill="none" stroke="#ffd9b0" stroke-width="3.5" stroke-linecap="round" opacity=".28"/>'
        '<ellipse cx="170" cy="286" rx="34" ry="52" fill="#3a3a46" opacity=".28"/>'
        '<path d="M147,268 V350 M193,268 V350" stroke="#08080b" stroke-width="3" stroke-linecap="round" opacity=".75"/>'
        '<ellipse cx="146" cy="357" rx="24" ry="12" fill="#22222a"/><ellipse cx="194" cy="357" rx="24" ry="12" fill="#22222a"/>'
        '<path d="M138,354 v8 M150,355 v8 M186,355 v8 M198,354 v8" stroke="#08080b" stroke-width="2" stroke-linecap="round" opacity=".7"/>'
        '<ellipse cx="140" cy="350" rx="9" ry="3" fill="#fff" opacity=".1"/><ellipse cx="188" cy="350" rx="9" ry="3" fill="#fff" opacity=".1"/>'
        # baş
        '<g transform="translate(170,142) scale(.52)" class="bas">'
        '<path d="M-158,172 Q0,236 158,172 L164,214 Q0,282 -164,214Z" fill="#e0524a"/><path d="M-158,172 Q0,236 158,172" fill="none" stroke="#ff8a7c" stroke-width="5" opacity=".7"/>'
        '<g class="zil"><circle cx="0" cy="268" r="34" fill="url(#g-zil)" stroke="#a8700c" stroke-width="4"/><path d="M-33,262 Q0,274 33,262" fill="none" stroke="#a8700c" stroke-width="4"/>'
        '<path d="M0,280 V297" stroke="#8a5a08" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="280" r="7" fill="#8a5a08"/><ellipse cx="-12" cy="250" rx="9" ry="6" fill="#fff" opacity=".7"/></g>'
        '<g class="biyik" stroke-width="5.5" stroke-linecap="round" fill="none"><g transform="scale(-1,1)"><path d="M190,62 Q250,48 300,30"/><path d="M196,84 Q258,84 310,82"/><path d="M188,106 Q246,118 294,134"/></g>'
        '<path d="M190,62 Q250,48 300,30"/><path d="M196,84 Q258,84 310,82"/><path d="M188,106 Q246,118 294,134"/></g>'
        + _kulak(-1) + _kulak(1) +
        '<path d="M0,-190 C150,-190 236,-110 236,6 C236,120 140,190 0,190 C-140,190 -236,120 -236,6 C-236,-110 -150,-190 0,-190Z" fill="url(#g-kurk)"/>'
        '<path d="M0,-187 C-148,-187 -233,-108 -233,6" fill="none" stroke="url(#g-kenar)" stroke-width="8" stroke-linecap="round"/>'
        '<path d="M0,-187 C148,-187 233,-108 233,6" fill="none" stroke="url(#g-kenar)" stroke-width="4" stroke-linecap="round" opacity=".6"/>'
        '<g stroke="#40404e" stroke-width="11" stroke-linecap="round" opacity=".75"><path d="M0,-168 V-126"/><path d="M-34,-160 L-28,-128"/><path d="M34,-160 L28,-128"/></g>'
        '<ellipse cx="-150" cy="92" rx="32" ry="17" fill="#ff7f9f" opacity=".34"/><ellipse cx="150" cy="92" rx="32" ry="17" fill="#ff7f9f" opacity=".34"/>'
        + _goz(-104, 5) + _goz(104, -5) +
        '<path d="M-17,78 Q0,72 17,78 Q12,96 0,100 Q-12,96 -17,78Z" fill="#f79ab0" stroke="#f79ab0" stroke-width="5" stroke-linejoin="round"/><ellipse cx="-5" cy="82" rx="6" ry="3" fill="#fff" opacity=".55"/>'
        '<path class="agiz" d="M0,102 V114 M0,114 Q-4,132 -30,128 M0,114 Q4,132 30,128" fill="none" stroke="#6a6a7e" stroke-width="6" stroke-linecap="round"/>'
        '</g>'
        # kalpler
        '<g class="kalpler" fill="#F0607E"><path d="M0,6 C-9,-3 -4,-10 0,-5 C4,-10 9,-3 0,6Z" transform="translate(300,74) scale(1.6)"/><path d="M0,6 C-9,-3 -4,-10 0,-5 C4,-10 9,-3 0,6Z" transform="translate(322,40) scale(1.1)"/><path d="M0,6 C-9,-3 -4,-10 0,-5 C4,-10 9,-3 0,6Z" transform="translate(34,62) scale(1.3)"/></g>'
        '</svg>')

# ---------- Arrowtile: duvarda asılı oynanır tahta ----------
TAHTA = ('<svg viewBox="0 0 240 300" aria-hidden="true" focusable="false">'
         '<path d="M120,14 L46,70 M120,14 L194,70" stroke="#8A6A4A" stroke-width="2.5" fill="none"/>'
         '<circle cx="120" cy="13" r="6.5" fill="#B9B2A8"/><circle cx="118" cy="11" r="2.4" fill="#fff" opacity=".8"/>'
         '<rect x="24" y="72" width="212" height="222" rx="26" fill="#5a2a10" opacity=".16"/>'
         '<g class="tahta-govde"><rect x="14" y="68" width="212" height="222" rx="26" fill="url(#g-kremyan)"/>'
         '<rect x="14" y="58" width="212" height="222" rx="26" fill="url(#g-krem)"/><path d="M38,65 H202" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".9"/>'
         '<rect x="29" y="74" width="182" height="182" rx="18" fill="url(#g-alan)"/><rect x="29" y="74" width="182" height="12" rx="6" fill="#021F23" opacity=".45"/><rect x="29" y="74" width="9" height="182" rx="4.5" fill="#021F23" opacity=".25"/>'
         '<svg id="tahta" x="31" y="76" width="178" height="178" viewBox="0 0 420 420"></svg>'
         '<g id="tahta-nokta" transform="translate(120,268)"></g></g>'
         '</svg>')

# ---------- Tidy Nook: kutu ve dağınık eşyalar ----------
KUTU = ('<svg viewBox="0 0 220 220" aria-hidden="true" focusable="false">'
        '<ellipse cx="112" cy="204" rx="98" ry="13" fill="url(#g-golge)"/>'
        # arka kapak ve iç
        '<path d="M52,112 L64,70 H158 L170,112Z" fill="#C98B58"/><path d="M52,112 L64,70 H158 L170,112Z" fill="#fff" opacity=".12"/>'
        '<path d="M48,112 H172 V140 H48Z" fill="url(#g-kraftic)"/>'
        # yan kapaklar
        '<path d="M48,112 L16,96 L26,126 L48,140Z" fill="#D49A68"/><path d="M172,112 L206,98 L196,128 L172,140Z" fill="#B97B4E"/>'
        '<g id="esyalar"></g>'
        # ön yüz
        '<path d="M46,124 H174 L168,198 A8,8 0 0 1 160,205 H60 A8,8 0 0 1 52,198Z" fill="url(#g-kraft)"/>'
        '<path d="M46,124 H174 L173,136 H47Z" fill="#fff" opacity=".2"/><path d="M152,124 H174 L168,198 A8,8 0 0 1 160,205 H148Z" fill="#8A5230" opacity=".22"/>'
        '<rect x="98" y="124" width="24" height="81" fill="#F6E3C6" opacity=".85"/><rect x="98" y="124" width="24" height="6" fill="#fff" opacity=".5"/>'
        '<g transform="translate(70,172) rotate(-6)"><rect x="-17" y="-13" width="34" height="26" rx="4" fill="#FBF3E4"/><path d="M0,7 C-10,-2 -5,-9 0,-4 C5,-9 10,-2 0,7Z" fill="#8A6BC9"/></g>'
        '<path d="M140,150 v34 M146,150 v34" stroke="#8A5230" stroke-width="2" stroke-linecap="round" opacity=".35"/>'
        '</svg>')

# ---------- Çalışma masası (lamba, kalemlik, kitaplar) ----------
MASA = ('<svg viewBox="0 0 380 300" aria-hidden="true" focusable="false">'
        '<ellipse cx="190" cy="286" rx="186" ry="13" fill="url(#g-golge)"/>'
        # ayaklar ve dolap
        '<rect x="22" y="136" width="20" height="150" rx="4" fill="url(#g-ahsap-k)"/><rect x="22" y="136" width="6" height="150" rx="3" fill="#fff" opacity=".12"/>'
        '<rect x="34" y="222" width="216" height="12" rx="4" fill="#8A5630"/>'
        '<rect x="232" y="136" width="126" height="150" rx="6" fill="url(#g-ahsap)"/><rect x="232" y="136" width="126" height="16" fill="#5a2a10" opacity=".18"/>'
        '<rect x="242" y="158" width="106" height="50" rx="5" fill="#F0C48F"/><rect x="242" y="216" width="106" height="60" rx="5" fill="#F0C48F"/>'
        '<rect x="242" y="158" width="106" height="5" rx="2.5" fill="#fff" opacity=".4"/><rect x="242" y="216" width="106" height="5" rx="2.5" fill="#fff" opacity=".4"/>'
        '<circle cx="295" cy="184" r="6" fill="#C4382B"/><circle cx="293" cy="182" r="2" fill="#fff" opacity=".6"/><circle cx="295" cy="246" r="6" fill="#2FA596"/><circle cx="293" cy="244" r="2" fill="#fff" opacity=".6"/>'
        # tabla
        '<path d="M14,110 H366 L374,124 H6Z" fill="url(#g-ahsap-ust)"/><rect x="6" y="124" width="368" height="15" rx="4" fill="url(#g-ahsap-k)"/><rect x="6" y="124" width="368" height="3" fill="#fff" opacity=".25"/>'
        '<rect x="20" y="139" width="340" height="7" fill="#3a1608" opacity=".2"/>'
        # kitaplar ve minik saksı (solda)
        '<g><rect x="16" y="98" width="62" height="13" rx="3" fill="#2FA596"/><rect x="20" y="101" width="8" height="7" fill="#C9F5EA" opacity=".7"/>'
        '<rect x="22" y="86" width="52" height="12" rx="3" fill="#E7735C"/><rect x="62" y="86" width="5" height="12" fill="#fff" opacity=".4"/>'
        '<rect x="26" y="75" width="44" height="11" rx="3" fill="#F3E3C4"/><rect x="30" y="78" width="14" height="3" fill="#B8A07C"/>'
        '<path d="M38,75 h20 l-3,-16 h-14Z" fill="url(#g-saksi)"/><rect x="36" y="56" width="24" height="5" rx="2" fill="#E99A78"/>'
        '<path d="M48,57 c-3,-12 -12,-18 -20,-18 c2,9 9,16 20,18Z M48,57 c1,-14 8,-22 17,-25 c1,10 -5,20 -17,25Z M48,57 c-1,-10 -1,-22 2,-30 c5,8 4,20 -2,30Z" fill="#5E9C6E"/>'
        '<path d="M48,57 c-1,-10 -1,-22 2,-30 c2,4 2,8 2,12Z" fill="#86BD8A"/></g>'
        # kalemlik
        '<g><path d="M262,60 l4,26 M270,54 l1,32 M279,58 l-3,28" stroke-width="5" stroke-linecap="round" fill="none" stroke="#E7735C"/><path d="M270,54 l1,32" stroke="#F3E3C4" stroke-width="5" stroke-linecap="round"/><path d="M279,58 l-3,28" stroke="#7B63E6" stroke-width="5" stroke-linecap="round"/>'
        '<path d="M260,56 l2,-7 l3,7Z" fill="#3a2a22"/><path d="M267.5,50 l2.5,-7 l2.5,7Z" fill="#3a2a22"/><circle cx="280" cy="56" r="4" fill="#F0607E"/>'
        '<path d="M256,80 h28 l-3,31 h-22Z" fill="url(#g-puf)"/><rect x="255" y="78" width="30" height="6" rx="3" fill="#6FCDBB"/><path d="M260,90 h20" stroke="#C9F5EA" stroke-width="2" opacity=".5"/></g>'
        # masa lambası
        '<g><path class="lamba-isik" d="M292,44 L334,26 L318,110 L226,110Z" fill="url(#g-lamba)"/>'
        '<ellipse cx="338" cy="109" rx="24" ry="5.5" fill="#3a2a22"/><rect x="330" y="100" width="16" height="9" rx="3" fill="#4a3a32"/>'
        '<path d="M338,102 L352,54 L318,26" fill="none" stroke="#4a3a32" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="352" cy="54" r="5" fill="#C99A55"/>'
        '<circle class="lamba-ampul" cx="310" cy="40" r="20" fill="url(#g-ampul)"/>'
        '<path d="M325,12 L337,25 L305,60 Q290,52 281,36Z" fill="url(#g-abajur)"/><path d="M325,12 L337,25" stroke="#7A1A12" stroke-width="5" stroke-linecap="round"/><path d="M287,36 L322,16" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".45"/>'
        '<ellipse cx="293" cy="48" rx="15.500" ry="5" transform="rotate(45 293 48)" fill="#8F2018"/><ellipse cx="293.500" cy="48.500" rx="12" ry="3.400" transform="rotate(45 293.500 48.500)" fill="#FFE9BE"/></g>'
        '</svg>')

# ---------- Zarfla: mühürlü zarf ----------
ZARF = ('<svg viewBox="0 0 130 110" aria-hidden="true" focusable="false">'
        '<ellipse cx="66" cy="104" rx="56" ry="5" fill="#2a1006" opacity=".28"/>'
        '<g transform="rotate(-5 65 70)">'
        '<path class="z-arka" d="M10,36 L65,-4 L120,36Z" fill="#E3D2B4"/>'
        '<rect x="10" y="36" width="110" height="66" rx="5" fill="#D9C6A6"/>'
        '<g class="z-kart"><rect x="20" y="30" width="90" height="64" rx="4" fill="#fff"/><rect x="24" y="34" width="82" height="56" rx="3" fill="none" stroke="#E7735C" stroke-width="1.5" opacity=".7"/>'
        '<g transform="translate(65,50)" fill="#2FA596"><circle cy="-6" r="4.5"/><circle cy="6" r="4.5"/><circle cx="-6" r="4.5"/><circle cx="6" r="4.5"/><circle r="3" fill="#E7735C"/></g>'
        '<path d="M40,66 H90 M48,74 H82" stroke="#C9B79A" stroke-width="3" stroke-linecap="round"/></g>'
        '<path d="M10,41 a5,5 0 0 1 5,-5 L65,74 L115,36 a5,5 0 0 1 5,5 V97 a5,5 0 0 1 -5,5 H15 a5,5 0 0 1 -5,-5Z" fill="url(#g-zarf)"/>'
        '<path d="M12,100 L52,66 M118,100 L78,66" stroke="#CDB999" stroke-width="1.5" fill="none"/>'
        '<g class="z-kapak"><path d="M11,37 L65,78 L119,37 a5,5 0 0 0 -4,-1 H15 a5,5 0 0 0 -4,1Z" fill="#FBF3E2"/><path d="M11,37 L65,78 L119,37" fill="none" stroke="#D9C6A6" stroke-width="1.5"/>'
        '<circle cx="65" cy="72" r="13" fill="url(#g-muhur)"/><circle cx="65" cy="72" r="13" fill="none" stroke="#8F2018" stroke-width="1" opacity=".6"/>'
        '<path d="M65,78 C58,71 61,65 65,69 C69,65 72,71 65,78Z" fill="#8F2018" opacity=".65"/><ellipse cx="60" cy="66" rx="4" ry="2.5" fill="#fff" opacity=".4" transform="rotate(-30 60 66)"/></g>'
        '</g></svg>')

# ---------- LiD Koçu: soru kartı ----------
SORU = ('<svg viewBox="0 0 110 130" aria-hidden="true" focusable="false">'
        '<ellipse cx="56" cy="125" rx="44" ry="4.5" fill="#2a1006" opacity=".28"/>'
        '<rect x="20" y="14" width="76" height="106" rx="9" fill="#B9A8F2" transform="rotate(9 58 67)"/>'
        '<rect x="18" y="14" width="76" height="106" rx="9" fill="#D9CFFA" transform="rotate(4 56 67)"/>'
        '<g class="s-kart"><rect x="15" y="12" width="78" height="108" rx="9" fill="#fff"/>'
        '<path d="M15,21 a9,9 0 0 1 9,-9 H84 a9,9 0 0 1 9,9 V50 H15Z" fill="url(#g-mor)"/>'
        '<g class="s-soru" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M46,27 a8.5,8.5 0 1 1 12,8 q-4,2.4 -4,6.5"/><path d="M54,47.6 v.1" stroke-width="6"/></g>'
        '<path class="s-tik" d="M43,32 l8,8 l15,-16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
        '<g><rect x="23" y="58" width="62" height="15" rx="7.5" fill="#EFEBFB"/><circle cx="31" cy="65.500" r="3.5" fill="#B9A8F2"/><rect x="39" y="63.500" width="30" height="4" rx="2" fill="#B9A8F2"/></g>'
        '<g class="s-dogru"><rect class="s-sik" x="23" y="78" width="62" height="15" rx="7.500" fill="#EFEBFB"/><circle class="s-nokta" cx="31" cy="85.500" r="3.5" fill="#B9A8F2"/><rect class="s-cizgi" x="39" y="83.500" width="38" height="4" rx="2" fill="#B9A8F2"/>'
        '<path class="s-kucuktik" d="M28,85.500 l2.500,2.500 l4.500,-5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>'
        '<g><rect x="23" y="98" width="62" height="15" rx="7.500" fill="#EFEBFB"/><circle cx="31" cy="105.500" r="3.5" fill="#B9A8F2"/><rect x="39" y="103.500" width="24" height="4" rx="2" fill="#B9A8F2"/></g>'
        '</g></svg>')

# ---------- Süs: yer minderi ve oyun kolu ----------
PUF = ('<svg viewBox="0 0 220 150" aria-hidden="true" focusable="false">'
       '<ellipse cx="110" cy="134" rx="104" ry="13" fill="url(#g-golge)"/>'
       '<path d="M14,92 C14,58 56,46 110,46 C164,46 206,58 206,92 C206,122 164,136 110,136 C56,136 14,122 14,92Z" fill="url(#g-puf)"/>'
       '<path d="M22,78 C40,58 76,52 110,52 C144,52 180,58 198,78" fill="none" stroke="#9FE3D5" stroke-width="3" stroke-linecap="round" opacity=".55"/>'
       '<g fill="none" stroke="#165E55" stroke-width="2" opacity=".5"><path d="M52,56 C44,84 46,112 58,130"/><path d="M92,50 C88,80 88,110 94,136"/><path d="M130,50 C134,80 134,110 128,136"/><path d="M168,56 C176,84 174,112 162,130"/></g>'
       '<ellipse cx="110" cy="58" rx="58" ry="9" fill="#165E55" opacity=".25"/>'
       # oyun kolu (özgün, markasız)
       '<g transform="translate(112,44) rotate(-7)"><path d="M-44,-4 C-44,-18 -32,-22 -20,-22 H20 C32,-22 44,-18 44,-4 C46,10 44,20 34,20 C26,20 22,10 14,10 H-14 C-22,10 -26,20 -34,20 C-44,20 -46,10 -44,-4Z" fill="#FBF3E4"/>'
       '<path d="M-44,-4 C-44,-18 -32,-22 -20,-22 H20 C32,-22 44,-18 44,-4" fill="none" stroke="#fff" stroke-width="2"/>'
       '<path d="M-34,20 C-44,20 -46,10 -44,-4 M34,20 C44,20 46,10 44,-4" fill="none" stroke="#C9B79A" stroke-width="2" opacity=".7"/>'
       '<path d="M-27,-12 v14 M-34,-5 h14" stroke="#3a2a22" stroke-width="5" stroke-linecap="round"/>'
       '<circle cx="22" cy="-10" r="4.5" fill="#E7735C"/><circle cx="31" cy="-2" r="4.5" fill="#2FA596"/><circle cx="13" cy="-2" r="4.5" fill="#8A6BC9"/><circle cx="22" cy="6" r="4.5" fill="#F0607E"/>'
       '<rect x="-5" y="-9" width="10" height="4" rx="2" fill="#C9B79A"/></g>'
       '</svg>')

# ---------- Süs: duvar rafı (kitaplar, çini vazo, çerçeve) ----------
RAF = ('<svg viewBox="0 0 340 130" aria-hidden="true" focusable="false">'
       '<rect x="10" y="112" width="326" height="12" rx="3" fill="#5a2a10" opacity=".12"/>'
       '<path d="M40,106 v20 l22,-20Z M300,106 v20 l-22,-20Z" fill="#8A5630"/>'
       '<rect x="6" y="98" width="328" height="11" rx="3" fill="url(#g-ahsap-k)"/><rect x="6" y="98" width="328" height="3" rx="1.5" fill="#fff" opacity=".3"/>'
       # kitaplar
       '<g><rect x="24" y="40" width="14" height="58" rx="2" fill="#E7735C"/><rect x="24" y="48" width="14" height="5" fill="#fff" opacity=".45"/>'
       '<rect x="38" y="48" width="12" height="50" rx="2" fill="#2FA596"/><rect x="38" y="84" width="12" height="4" fill="#C9F5EA" opacity=".6"/>'
       '<rect x="50" y="36" width="16" height="62" rx="2" fill="#F3E3C4"/><rect x="50" y="44" width="16" height="3" fill="#B8A07C"/><rect x="50" y="50" width="16" height="3" fill="#B8A07C"/>'
       '<rect x="66" y="52" width="11" height="46" rx="2" fill="#8A6BC9"/>'
       '<rect x="78" y="44" width="13" height="55" rx="2" fill="#C4573F" transform="rotate(12 84 98)"/></g>'
       # çerçeveli küçük resim: gülümseyen ok (özgün)
       '<g><rect x="118" y="34" width="62" height="64" rx="5" fill="#8A5630"/><rect x="124" y="40" width="50" height="52" rx="3" fill="#0D4A4F"/>'
       '<path d="M136,78 H150 V58" fill="none" stroke="#FF9478" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M141,60 L150,49 L159,60Z" fill="#FF9478" stroke="#FF9478" stroke-width="4" stroke-linejoin="round"/>'
       '<path d="M158,80 h8" stroke="#5FE0CC" stroke-width="6" stroke-linecap="round"/><rect x="124" y="40" width="50" height="8" fill="#000" opacity=".2"/></g>'
       # çini vazo ve dal
       '<g><path d="M222,98 c-12,0 -16,-10 -16,-20 c0,-10 8,-14 10,-22 h12 c2,8 10,12 10,22 c0,10 -4,20 -16,20Z" fill="#FBF8F2"/>'
       '<path d="M208,76 q14,8 28,0" fill="none" stroke="#0E8A80" stroke-width="3"/><circle cx="222" cy="86" r="4" fill="#BF3A29"/><path d="M214,62 h16" stroke="#0E8A80" stroke-width="2"/>'
       '<path d="M210,70 c0,-6 3,-9 5,-12" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>'
       '<path d="M222,56 C220,40 214,28 204,20 M222,56 C224,38 230,26 242,18 M222,56 V30" fill="none" stroke="#4E8A5E" stroke-width="2.5" stroke-linecap="round"/>'
       '<g fill="#5E9C6E"><ellipse cx="204" cy="20" rx="8" ry="4.5" transform="rotate(-40 204 20)"/><ellipse cx="242" cy="18" rx="8" ry="4.5" transform="rotate(40 242 18)"/><ellipse cx="222" cy="27" rx="4.5" ry="8"/><ellipse cx="211" cy="34" rx="7" ry="4" transform="rotate(-30 211 34)"/><ellipse cx="234" cy="32" rx="7" ry="4" transform="rotate(30 234 32)"/></g></g>'
       # kupa (çay bardağı değil, kalem bardağı) ve küp zar
       '<g><rect x="268" y="74" width="26" height="24" rx="5" fill="#FBF3E4"/><rect x="268" y="74" width="26" height="6" rx="3" fill="#fff"/><g fill="#C4573F"><circle cx="275" cy="84" r="2.3"/><circle cx="287" cy="92" r="2.3"/><circle cx="281" cy="88" r="2.3"/></g>'
       '<rect x="296" y="82" width="18" height="16" rx="4" fill="#2FA596" transform="rotate(8 305 90)"/><g fill="#fff"><circle cx="302" cy="88" r="1.8"/><circle cx="309" cy="94" r="1.8"/></g></g>'
       '</svg>')

# ---------- Atölye maketleri (yayınlanmamış projeler), her biri 120x96, taban y=90 ----------
MAKET = {
'apex-12-racing': (
    '<ellipse cx="60" cy="90" rx="54" ry="4.5" fill="#2a1006" opacity=".3"/>'
    '<path d="M6,74 C6,63 12,60 26,57 L42,45 C49,39 60,37 72,38 C85,39 93,45 101,55 C110,57 115,62 115,70 V75 C115,78 113,80 110,80 H11 C8,80 6,78 6,74Z" fill="url(#g-araba)"/>'
    '<path d="M47,48 C52,43 61,42 70,42 C80,42 87,47 93,55 L44,57Z" fill="#2A2230"/><path d="M52,46 C56,44 62,43.500 68,43.500 L62,56 L47,56.500Z" fill="#fff" opacity=".22"/><path d="M71,42 V56" stroke="#DD3327" stroke-width="2.5"/>'
    '<path d="M10,76 H112 V80 H10Z" fill="#6E1010"/><path d="M28,57 L43,46 C50,40 60,38.500 72,39.500" fill="none" stroke="#FFB29E" stroke-width="2" stroke-linecap="round" opacity=".8"/>'
    '<path d="M56,60 l8,0 l-9,17 l-8,0Z" fill="#FBF3E4"/><path d="M68,60 l4,0 l-9,17 l-4,0Z" fill="#FBF3E4" opacity=".8"/>'
    '<path d="M113,64 q-7,-1 -9,4 h10Z" fill="#FFE9BE"/><rect x="6" y="64" width="6" height="5" rx="2" fill="#6E1010"/><path d="M4,58 h14 v3 h-14Z" fill="#6E1010"/>'
    '<circle cx="30" cy="79" r="12" fill="#1d1b22"/><circle cx="30" cy="79" r="6.5" fill="#CFC9D4"/><circle cx="30" cy="79" r="2.2" fill="#1d1b22"/>'
    '<circle cx="92" cy="79" r="12" fill="#1d1b22"/><circle cx="92" cy="79" r="6.5" fill="#CFC9D4"/><circle cx="92" cy="79" r="2.2" fill="#1d1b22"/>'),
'bereket-ciftligi': (
    '<ellipse cx="60" cy="90" rx="56" ry="4.5" fill="#2a1006" opacity=".3"/><path d="M4,90 q56,-9 112,0Z" fill="#7FB36A"/>'
    '<rect x="94" y="46" width="16" height="44" rx="2" fill="#E6DFD2"/><path d="M94,48 q8,-14 16,0Z" fill="#B8AFA0"/><path d="M94,60 h16 M94,72 h16" stroke="#B8AFA0" stroke-width="1.5"/><rect x="104" y="46" width="6" height="44" fill="#000" opacity=".1"/>'
    '<path d="M24,90 V54 L34,38 L48,28 H72 L86,38 L96,54 V90Z" fill="url(#g-ahir)"/>'
    '<path d="M19,57 L31,35 L47,23 H73 L89,35 L101,57 L95,57 L85,39 L71,29 H49 L35,39 L25,57Z" fill="#FBF3E4"/>'
    '<rect x="53" y="36" width="14" height="12" rx="1.5" fill="#FBF3E4"/><path d="M60,36 v12 M53,42 h14" stroke="#A92A22" stroke-width="1.5"/>'
    '<rect x="46" y="60" width="28" height="30" fill="#8F1F1A"/><path d="M46,60 h28 v30 h-28Z M46,60 l28,30 M74,60 l-28,30" fill="none" stroke="#FBF3E4" stroke-width="2.2"/>'
    '<path d="M24,90 V54 L34,38" fill="none" stroke="#fff" stroke-width="1.5" opacity=".3"/>'
    '<rect x="4" y="74" width="19" height="16" rx="5" fill="#E2B866"/><path d="M8,74 v16 M14,74 v16 M19,76 v13" stroke="#B98A3A" stroke-width="1.2"/>'),
'apartman-aidat-defteri': (
    '<ellipse cx="60" cy="90" rx="46" ry="4.5" fill="#2a1006" opacity=".3"/>'
    '<circle cx="24" cy="76" r="13" fill="#5E9C6E"/><circle cx="18" cy="70" r="6" fill="#86BD8A" opacity=".7"/><rect x="22" y="80" width="4" height="10" fill="#6b4a32"/>'
    '<rect x="32" y="26" width="56" height="64" rx="4" fill="url(#g-bina)"/><rect x="72" y="26" width="16" height="64" rx="4" fill="#000" opacity=".12"/>'
    '<rect x="28" y="20" width="64" height="9" rx="3" fill="#FBF3E4"/><rect x="50" y="22.500" width="20" height="4" rx="2" fill="#2A2230"/>'
    '<g class="jeton"><ellipse cx="60" cy="13" rx="5" ry="9.500" fill="#B4472F"/><ellipse cx="58.500" cy="13" rx="5" ry="9.500" fill="#F0A58E"/><ellipse cx="58.500" cy="13" rx="2.800" ry="6" fill="none" stroke="#B4472F" stroke-width="1.2"/></g>'
    + ''.join(f'<rect x="{38+c*16}" y="{35+r*14}" width="10" height="9" rx="1.5" fill="{"#FFE9BE" if (r*3+c) in (1,3,5,6) else "#C9F5EA"}" opacity="{".95" if (r*3+c) in (1,3,5,6) else ".55"}"/>' for r in range(3) for c in range(3)) +
    '<rect x="53" y="76" width="14" height="14" rx="2" fill="#FBF3E4"/><circle cx="64" cy="84" r="1.2" fill="#1F756B"/>'),
'pistora': (
    '<ellipse cx="60" cy="90" rx="56" ry="4.5" fill="#2a1006" opacity=".3"/>'
    '<ellipse cx="60" cy="74" rx="55" ry="17" fill="#B4472F"/><ellipse cx="60" cy="71" rx="55" ry="17" fill="#DD6B4E"/>'
    '<ellipse cx="60" cy="71" rx="47" ry="13.500" fill="none" stroke="#FBF3E4" stroke-width="1.2" opacity=".85"/><ellipse cx="60" cy="71" rx="39" ry="10.500" fill="none" stroke="#FBF3E4" stroke-width="1.2" opacity=".85"/>'
    '<ellipse cx="60" cy="71" rx="31" ry="7.500" fill="#5FAF6E"/><ellipse cx="60" cy="70" rx="31" ry="7.500" fill="#7FCB84"/><path d="M60,63 v15" stroke="#fff" stroke-width="1" opacity=".5"/>'
    # engel
    '<g><path d="M30,84 V60 M56,88 V64" stroke="#FBF3E4" stroke-width="3" stroke-linecap="round"/><path d="M28,58 L58,62 v7 L28,65Z" fill="#FBF3E4"/><path d="M34,58.800 l6,.8 v7 l-6,-.8Z M46,60.400 l6,.8 v7 l-6,-.8Z" fill="#2A2230"/><path d="M26,86 h9 M52,90 h9" stroke="#C9B79A" stroke-width="3" stroke-linecap="round"/></g>'
    # bayrak
    '<path d="M88,70 V22" stroke="#8A6A4A" stroke-width="2.5" stroke-linecap="round"/><path class="flama" d="M88,23 L110,30 L88,38Z" fill="#7FCB84"/><circle cx="88" cy="21" r="2.5" fill="#C99A55"/>'),
'gladyator': (
    '<ellipse cx="60" cy="90" rx="44" ry="4.5" fill="#2a1006" opacity=".3"/>'
    '<g transform="rotate(38 60 50)"><rect x="56.500" y="-2" width="7" height="66" rx="2" fill="url(#g-celik)"/><path d="M56.500,0 L60,-10 L63.500,0Z" fill="#E6E1DA"/><path d="M60,-6 V62" stroke="#8E877E" stroke-width="1" opacity=".6"/>'
    '<rect x="47" y="62" width="26" height="6" rx="3" fill="url(#g-bronz)"/><rect x="57" y="68" width="6" height="16" rx="2" fill="#6b3a26"/><circle cx="60" cy="87" r="5" fill="url(#g-bronz)"/></g>'
    '<circle cx="58" cy="54" r="35" fill="#6b4420"/><circle cx="58" cy="52" r="35" fill="url(#g-bronz)"/><circle cx="58" cy="52" r="29" fill="url(#g-kalkan)"/>'
    '<g stroke="#F3D9A4" stroke-width="2" opacity=".75" stroke-linecap="round"><path d="M58,26 v12 M58,66 v12 M32,52 h12 M72,52 h12 M39.600,33.600 l8.500,8.500 M67.900,61.900 l8.500,8.500 M39.600,70.400 l8.500,-8.500 M67.900,42.100 l8.500,-8.500"/></g>'
    '<circle cx="58" cy="52" r="10" fill="url(#g-bronz)"/><circle cx="55" cy="49" r="3" fill="#fff" opacity=".6"/>'
    + ''.join(f'<circle cx="{58+32*__import__("math").cos(a*0.5236):.1f}" cy="{52+32*__import__("math").sin(a*0.5236):.1f}" r="1.6" fill="#6b4420"/>' for a in range(12)) +
    '<path d="M34,34 A33,33 0 0 1 70,21" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>'),
'mozaik-mantik': (
    '<ellipse cx="60" cy="90" rx="52" ry="4.5" fill="#2a1006" opacity=".3"/>'
    '<path d="M16,84 L26,30 H98 L108,84Z" fill="#8A5630"/><path d="M16,84 L26,30 H98 L108,84Z" fill="none" stroke="#B9814C" stroke-width="2"/><rect x="14" y="83" width="96" height="7" rx="2" fill="#6b4420"/>'
    + ''.join(
        (lambda x0, x1, y0, y1, col, gem: f'<path d="M{x0:.1f},{y0} H{x1:.1f} L{x1+ (x1-62)*.11:.1f},{y1} H{x0+(x0-62)*.11:.1f}Z" fill="{col}"/>' + (f'<path d="M{(x0+x1)/2:.1f},{y0+2.500} l4,4 l-4,4 l-4,-4Z" fill="#FBF8F2" stroke="#12302D" stroke-opacity=".25" stroke-width=".8"/>' if gem else ''))(
            30 + c * 16.5 + (30 + c * 16.5 - 62) * .11 * r * .98, 30 + (c + 1) * 16.5 - 1.5 + (30 + (c + 1) * 16.5 - 62) * .11 * r * .98, 34 + r * 12, 34 + r * 12 + 10.5,
            ['#2FA596', '#E7735C', '#F3E3C4', '#7FB58E', '#C4573F', '#6FCDBB', '#F0A58E', '#4E8A7A'][(r * 3 + c * 5) % 8], (r, c) in ((0, 1), (1, 3), (2, 0), (3, 2)))
        for r in range(4) for c in range(4)) +
    '<path d="M26,30 H98" stroke="#fff" stroke-width="1.5" opacity=".3"/>'),
'zamanname-gunun-tarihi': (
    '<ellipse cx="60" cy="90" rx="48" ry="4.5" fill="#2a1006" opacity=".3"/>'
    # takvim yaprağı
    '<g transform="rotate(7 92 68)"><rect x="74" y="44" width="36" height="44" rx="4" fill="#FBF8F2"/><path d="M74,48 a4,4 0 0 1 4,-4 h28 a4,4 0 0 1 4,4 v8 h-36Z" fill="#BF3A29"/><circle cx="83" cy="44" r="2.5" fill="#8A6A4A"/><circle cx="101" cy="44" r="2.5" fill="#8A6A4A"/>'
    '<path d="M80,64 h24 M80,71 h24 M80,78 h14" stroke="#C9B79A" stroke-width="2.5" stroke-linecap="round"/></g>'
    # kum saati
    '<rect x="20" y="14" width="46" height="8" rx="3" fill="url(#g-ahsap-k)"/><rect x="20" y="82" width="46" height="8" rx="3" fill="url(#g-ahsap-k)"/>'
    '<path d="M25,22 v60 M61,22 v60" stroke="#A66C3E" stroke-width="3.5" stroke-linecap="round"/>'
    '<path d="M30,22 H56 C56,38 46,44 44.500,52 C46,60 56,66 56,82 H30 C30,66 40,60 41.500,52 C40,44 30,38 30,22Z" fill="#E9F5F1" opacity=".75"/>'
    '<path d="M33,30 H53 C52,39 46,44 43,50 C40,44 34,39 33,30Z" fill="#E7A56C"/><path d="M43,50 V74" stroke="#E7A56C" stroke-width="1.6" stroke-dasharray="2 2" class="kum"/><path d="M32,82 C33,74 39,70 43,68 C47,70 53,74 54,82Z" fill="#E7A56C"/>'
    '<path d="M33,25 C33,36 38,41 40,45" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>'),
'vardiya-cebi': (
    '<ellipse cx="60" cy="90" rx="54" ry="4.5" fill="#2a1006" opacity=".3"/>'
    '<circle cx="26" cy="78" r="12" fill="#1d1b22"/><circle cx="26" cy="78" r="5.500" fill="#CFC9D4"/><circle cx="94" cy="78" r="12" fill="#1d1b22"/><circle cx="94" cy="78" r="5.500" fill="#CFC9D4"/>'
    '<path d="M10,70 a16,16 0 0 1 32,0Z" fill="#1F756B"/>'
    '<path d="M30,74 H74 C78,60 84,54 96,54 L88,26 H80" fill="none" stroke="#2FA596" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'
    '<path d="M32,71 H72" stroke="#9FE3D5" stroke-width="2" stroke-linecap="round" opacity=".6"/>'
    '<path d="M76,24 h14" stroke="#2A2230" stroke-width="4" stroke-linecap="round"/><circle cx="94" cy="38" r="5" fill="#FFE9BE" stroke="#1F756B" stroke-width="1.5"/>'
    '<rect x="24" y="50" width="34" height="9" rx="4.500" fill="#2A2230"/><path d="M34,59 v10 M50,59 v10" stroke="#1F756B" stroke-width="4"/>'
    '<rect x="4" y="24" width="30" height="27" rx="4" fill="#E7735C"/><rect x="4" y="24" width="30" height="7" rx="3.500" fill="#F0A58E"/><path d="M8,40 h22" stroke="#FBF3E4" stroke-width="3"/><rect x="28" y="24" width="6" height="27" rx="3" fill="#000" opacity=".12"/>'),
}


def maket(slug):
    return f'<svg viewBox="0 0 120 96" aria-hidden="true" focusable="false">{MAKET[slug]}</svg>'


# ---------- Süs: yer saksısı ----------
def _yaprak(x, y, rot, k, c1, c2):
    return (f'<g transform="translate({x},{y}) rotate({rot}) scale({k})"><path d="M0,0 C-26,-14 -34,-52 0,-84 C34,-52 26,-14 0,0Z" fill="{c1}"/>'
            f'<path d="M0,0 C10,-20 12,-52 0,-84 C34,-52 26,-14 0,0Z" fill="{c2}"/><path d="M0,-4 V-74 M0,-26 l-12,-10 M0,-26 l12,-10 M0,-46 l-11,-9 M0,-46 l11,-9" fill="none" stroke="#2F6B4A" stroke-width="1.6" stroke-linecap="round" opacity=".55"/></g>')


SAKSI = ('<svg viewBox="0 0 180 170" aria-hidden="true" focusable="false">'
         '<ellipse cx="92" cy="160" rx="70" ry="9" fill="url(#g-golge)"/>'
         + _yaprak(84, 104, -62, .86, '#4E8A5E', '#3F7A52') + _yaprak(98, 104, 60, .9, '#4E8A5E', '#3F7A52')
         + _yaprak(86, 100, -30, 1, '#5E9C6E', '#4E8A5E') + _yaprak(96, 100, 32, .96, '#6FAE7A', '#5E9C6E') + _yaprak(90, 98, 0, 1.08, '#7CBB84', '#5E9C6E') +
         '<path d="M52,104 H130 L122,154 A8,8 0 0 1 114,160 H68 A8,8 0 0 1 60,154Z" fill="url(#g-saksi)"/>'
         '<rect x="46" y="96" width="90" height="14" rx="6" fill="#E99A78"/><rect x="46" y="96" width="90" height="4" rx="2" fill="#fff" opacity=".35"/>'
         '<path d="M58,120 q33,8 66,0" fill="none" stroke="#FBE9D2" stroke-width="2.5" stroke-dasharray="6 6" opacity=".7"/>'
         '<path d="M112,110 L122,154 A8,8 0 0 1 114,160 H104Z" fill="#8E3A2C" opacity=".25"/></svg>')
