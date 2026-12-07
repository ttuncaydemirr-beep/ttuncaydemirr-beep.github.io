/* Demir Games Studio Ofisi — çizim parçaları (saf fonksiyonlar: parametre → SVG metni).
   Kaynak: onaylı ofis konsepti (ofis2.js) için kullanılan ortak çizim kitaplığının tarayıcı sürümü.
   Fark: filtre / karışım kipi yok (iPhone'da hareket akıcı kalsın diye); insan çizimine yürüyüş evresi (faz) eklendi. */
(function (W) {
  'use strict';
const f = n => Math.round(n * 10) / 10;
function hex(h) { h = h.replace('#', ''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function mix(a, b, t) { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
const dk = (h, t) => mix(h, '#1E1218', t), lt = (h, t) => mix(h, '#FFF6E6', t);
function rnd(seed) { let s = seed | 0; return () => { s = (s * 1664525 + 1013904223) | 0; return ((s >>> 0) % 100000) / 100000; }; }
const rc = (x, y, w, h, fill, ex) => '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" fill="' + fill + '"' + (ex || '') + '/>';
const pa = (d, fill, ex) => '<path d="' + d + '" fill="' + (fill || 'none') + '"' + (ex || '') + '/>';
const ci = (x, y, r, fill, ex) => '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + fill + '"' + (ex || '') + '/>';
const el = (x, y, rx, ry, fill, ex) => '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="' + fill + '"' + (ex || '') + '/>';
const ln = (x1, y1, x2, y2, st, w, ex) => '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" stroke="' + st + '" stroke-width="' + (w || 1) + '"' + (ex || '') + '/>';
const tx = (x, y, s, size, fill, ex) => '<text x="' + f(x) + '" y="' + f(y) + '" text-anchor="middle" font-size="' + size + '" fill="' + fill + '"' + (ex || '') + '>' + s + '</text>';
const g = (x, y, s, k, ex) => '<g transform="translate(' + f(x) + ',' + f(y) + ')' + (k != null && k !== 1 ? ' scale(' + (Array.isArray(k) ? k.join(',') : k) + ')' : '') + '"' + (ex || '') + '>' + s + '</g>';
const glow = (x, y, rx, ry, c, op) => '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(rx) + '" ry="' + f(ry || rx) + '" fill="url(#gl' + (c || 'w') + ')" opacity="' + (op == null ? 1 : op) + '"/>';

const GLOW_DEFS =
  '<radialGradient id="glw"><stop offset="0" stop-color="#FFD9A0" stop-opacity=".9"/><stop offset=".35" stop-color="#FFB870" stop-opacity=".38"/><stop offset="1" stop-color="#FF9A50" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="glr"><stop offset="0" stop-color="#FF6A5A" stop-opacity=".85"/><stop offset="1" stop-color="#FF4A3A" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="glt"><stop offset="0" stop-color="#BFF3E6" stop-opacity=".75"/><stop offset="1" stop-color="#7FE0D0" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="glc"><stop offset="0" stop-color="#FFF4E0" stop-opacity=".85"/><stop offset="1" stop-color="#FFE8C8" stop-opacity="0"/></radialGradient>';

/* ---- insan: yandan, doğal duruşlar. (x,y)=ayak; h=boy(px) ---- */
const TEN = ['#E8B892', '#D9A27A', '#F1C9A8', '#C68A62'], SAC = ['#2A1A16', '#4A2E20', '#1A1414', '#7A5A3A', '#B8B0A8', '#5A3424'];
function kisi(x, y, o) {
  o = o || {}; const k = (o.h || 100) / 100, p = o.poz || 'dur', sk = o.ten || TEN[0], sh = o.ust || '#B5442E', pn = o.alt || '#3A2E38', hr = o.sac || SAC[0];
  const L = (pts, w, c) => '<polyline points="' + pts.map(q => q.join(',')).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  let hip = -47, sho = -77, lean = 0, legs, armB, armF, extra = '', shoe = '#1E1418';
  if (p === 'dur') { legs = [[[-3, hip], [-4, -24], [-4, -1]], [[3, hip], [5, -24], [5, -1]]]; armB = [[-8, sho + 3], [-10, -58], [-8, -42]]; armF = [[8, sho + 3], [10, -58], [9, -42]]; }
  else if (p === 'yuru' || p === 'tasi' || p === 'tepsi' || p === 'hamal' || p === 'canta') { legs = [[[-2, hip], [-5, -23], [-15, -3]], [[2, hip], [10, -25], [12, -1]]]; armB = [[-7, sho + 3], [3, -60], [11, -48]]; armF = [[7, sho + 3], [2, -58], [-7, -46]];
    if (p === 'tasi') { armB = [[-6, sho + 3], [6, -62], [18, -60]]; armF = [[7, sho + 3], [12, -62], [20, -58]]; extra = '<rect x="12" y="-76" width="22" height="19" rx="2" fill="' + (o.kutu || '#C9925A') + '" stroke="#7A5230" stroke-width="1.5"/><path d="M12 -67h22" stroke="#7A5230" stroke-width="1.2"/>'; }
    if (p === 'tepsi') { armF = [[7, sho + 3], [15, -66], [24, -62]]; extra = '<path d="M24 -62L17 -40M24 -62L31 -40M24 -62L24 -40" stroke="#8A6A4A" stroke-width="1"/><ellipse cx="24" cy="-39" rx="11" ry="3" fill="#C9A06A" stroke="#7A5230" stroke-width="1"/>' + [-6, 0, 6].map(d => '<rect x="' + (24 + d - 2) + '" y="-47" width="4" height="7" rx="1.5" fill="#B5442E" opacity=".9"/>').join(''); }
    if (p === 'hamal') { lean = 28; extra = ''; }
    if (p === 'canta') extra = '<path d="M-6 -74L8 -50" stroke="#5A3A2A" stroke-width="2"/><rect x="2" y="-54" width="15" height="12" rx="2" fill="' + (o.kutu || '#8A5A3A') + '"/>'; }
  else if (p === 'otur') { hip = -40; sho = -69; legs = [[[0, hip], [19, hip + 1], [18, -1]], [[2, hip + 1], [22, hip + 2], [23, -1]]]; armB = [[-5, sho + 3], [6, -56], [18, -52]]; armF = [[6, sho + 3], [12, -55], [22, -50]]; }
  else if (p === 'uzan') { legs = [[[-3, hip], [-4, -24], [-4, -1]], [[3, hip], [5, -24], [6, -1]]]; armB = [[-8, sho + 3], [-10, -58], [-8, -42]]; armF = [[7, sho + 3], [15, -90], [19, -108]]; }
  else if (p === 'isaret') { legs = [[[-3, hip], [-4, -24], [-4, -1]], [[3, hip], [5, -24], [6, -1]]]; armB = [[-8, sho + 3], [-10, -58], [-8, -42]]; armF = [[7, sho + 3], [18, -74], [30, -78]]; }
  else if (p === 'olta') { legs = [[[-3, hip], [-4, -24], [-4, -1]], [[3, hip], [5, -24], [6, -1]]]; armB = [[-6, sho + 3], [6, -62], [16, -60]]; armF = [[7, sho + 3], [13, -62], [20, -62]]; extra = '<path d="M14 -58L70 -128" stroke="#3A2A24" stroke-width="1.6"/><path d="M70 -128Q84 -60 80 40" stroke="#FFF6E6" stroke-width=".6" opacity=".7" fill="none"/>'; }
  if (o.faz && (p === 'yuru' || p === 'tasi' || p === 'tepsi' || p === 'canta')) { /* yürüyüş evreleri: 1 ve 3 = bacaklar birleşik (sekme), 2 = bacaklar ters */
    if (o.faz === 2) { legs = [[[-2, hip], [8, -25], [14, -1]], [[2, hip], [-6, -23], [-14, -3]]]; if (p === 'yuru') { const t = armB; armB = armF.map(q => q.slice()); armF = t; armB[0] = [-7, sho + 3]; armF[0] = [7, sho + 3]; } }
    else { legs = [[[-2, hip], [-3, -24], [-3, -1]], [[2, hip], [3, -24], [4, -1]]]; if (p === 'yuru') { armB = [[-7, sho + 3], [-7, -58], [-6, -44]]; armF = [[7, sho + 3], [7, -58], [6, -44]]; } } }

  const torso = '<path d="M-8 ' + (sho) + 'Q0 ' + (sho - 4) + ' 8 ' + sho + 'L7.5 ' + (hip + 2) + 'Q0 ' + (hip + 5) + ' -7.5 ' + (hip + 2) + 'Z" fill="' + sh + '"/><path d="M-8 ' + sho + 'L-7.5 ' + (hip + 2) + 'Q-4 ' + (hip + 4) + ' -2 ' + (hip + 4) + 'L-3 ' + (sho - 1) + 'Z" fill="#1E1218" opacity=".22"/>';
  const head = '<rect x="-2.6" y="' + (sho - 6) + '" width="5.2" height="7" fill="' + dk(sk, 0.15) + '"/><circle cx="1" cy="' + (sho - 13) + '" r="8" fill="' + sk + '"/>' +
    (o.sapka ? '<path d="M-8 ' + (sho - 14) + 'a9 8.6 0 0 1 18 0h4v2.4h-22Z" fill="' + o.sapka + '"/>' : o.uzun ? '<path d="M-7.5 ' + (sho - 12) + 'a8.6 8.6 0 0 1 16 -4q-9 -1 -9 6q0 8 -3 14q-5 -4 -4 -16Z" fill="' + hr + '"/>' : '<path d="M-7 ' + (sho - 12) + 'a8.4 8.4 0 0 1 16.4 -2.6q-8 -3.4 -12 0.6q-2 3 -1.6 6Z" fill="' + hr + '"/>');
  const up = L(armB, 5.2, dk(sh, 0.25)) + (p === 'hamal' ? '<rect x="-30" y="' + (sho - 22) + '" width="26" height="32" rx="2" fill="' + (o.kutu || '#B88A54') + '" stroke="#6A4A2A" stroke-width="1.5"/><path d="M-30 ' + (sho - 8) + 'h26M-17 ' + (sho - 22) + 'v32" stroke="#6A4A2A" stroke-width="1.2"/>' : '') + torso + head + L(armF, 5.2, sh) + '<circle cx="' + armF[2][0] + '" cy="' + armF[2][1] + '" r="2.8" fill="' + sk + '"/>' + extra;
  const body = L(legs[0], 6.4, dk(pn, 0.25)) + L(legs[1], 6.4, pn) + '<ellipse cx="' + (legs[0][2][0] + 2) + '" cy="-1" rx="4.6" ry="2.4" fill="' + shoe + '"/><ellipse cx="' + (legs[1][2][0] + 2) + '" cy="-1" rx="4.6" ry="2.4" fill="' + shoe + '"/>' +
    (o.etek ? '<path d="M-8 ' + (hip - 2) + 'h16l5 26h-26Z" fill="' + o.etek + '"/>' : '') + (lean ? '<g transform="rotate(' + lean + ' 0 ' + hip + ')">' + up + '</g>' : up);
  const bob = (o.faz === 1 || o.faz === 3) ? -1.6 : 0;
  return '<g transform="translate(' + f(x) + ',' + f(y) + ') scale(' + f((o.ters ? -1 : 1) * k * 100) / 100 + ',' + f(k * 100) / 100 + ')">' + (o.golge === false ? '' : '<ellipse cx="2" cy="1" rx="15" ry="3.6" fill="#120A10" opacity=".32"/>') + (bob ? '<g transform="translate(0,' + bob + ')">' + body + '</g>' : body) + '</g>';
}
/* kedi: 'otur' | 'yuru' | 'uyu' */
function kedi(x, y, s, c, poz, ters) { c = c || '#D98A4A'; const d = dk(c, 0.3); let b;
  if (poz === 'uyu') b = '<ellipse cx="0" cy="-7" rx="17" ry="8" fill="' + c + '"/><circle cx="-13" cy="-8" r="6.4" fill="' + c + '"/><path d="M-18 -12l1 -6l4 4ZM-11 -14l3 -5l2 6Z" fill="' + c + '"/><path d="M16 -6q8 2 2 6q-10 3 -22 1" stroke="' + d + '" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M-6 -13q6 -3 12 0M-2 -14v6M5 -13v6" stroke="' + d + '" stroke-width="1.2" opacity=".6" fill="none"/>';
  else if (poz === 'yuru') b = '<path d="M14 -16q10 -12 6 -22" stroke="' + c + '" stroke-width="3.4" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-15" rx="16" ry="6.6" fill="' + c + '"/><path d="M-11 -12l-3 12M-6 -11l1 11M8 -11l-2 11M12 -12l3 12" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/><circle cx="-17" cy="-19" r="6" fill="' + c + '"/><path d="M-22 -23l0 -6l4 3ZM-15 -25l3 -5l2 6Z" fill="' + c + '"/>';
  else b = '<path d="M9 -2q12 0 10 -12" stroke="' + c + '" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M-8 0C-10 -14 -4 -22 2 -22C9 -22 12 -10 10 0Z" fill="' + c + '"/><circle cx="-1" cy="-26" r="6.6" fill="' + c + '"/><path d="M-7 -29l-1 -7l5 3ZM1 -32l4 -5l1 7Z" fill="' + c + '"/><path d="M-5 0v-9M2 0v-9" stroke="' + d + '" stroke-width="1.2" opacity=".5"/>';
  return '<g transform="translate(' + f(x) + ',' + f(y) + ') scale(' + (ters ? -s : s) + ',' + s + ')"><ellipse cx="0" cy="0.5" rx="16" ry="2.6" fill="#120A10" opacity=".3"/>' + b + '</g>'; }
function marti(x, y, s, c) { return '<path transform="translate(' + f(x) + ',' + f(y) + ') scale(' + s + ')" d="M-22 -4Q-12 -14 0 0Q12 -14 24 -6Q12 -9 2 5Q-2 7 -4 4Q-10 -8 -22 -4Z" fill="' + (c || '#F6EFE6') + '"/>'; }
function marti2(x, y, s) { return g(x, y, '<ellipse cx="0" cy="-8" rx="11" ry="6" fill="#F6EFE6"/><path d="M4 -10q10 -1 14 5q-8 0 -14 -1Z" fill="#B8B4B8"/><circle cx="-9" cy="-14" r="4.6" fill="#F6EFE6"/><path d="M-13 -14l-6 1.4l6 1Z" fill="#E9963A"/><path d="M-2 -2v4M3 -2v4" stroke="#E9963A" stroke-width="1.4"/>', s); }
function bez(tip, w, h) {
  if (tip === 'tr') { const r = h * 0.25, cx = w * 0.36, cy = h / 2; let st = ''; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5 + 0.31, R = h * 0.125; st += (i ? 'L' : 'M') + f(cx + h * 0.33 + Math.cos(a) * R) + ' ' + f(cy + Math.sin(a) * R); }
    return rc(0, 0, w, h, '#E30A17') + ci(cx, cy, r, '#fff') + ci(cx + h * 0.0625, cy, r * 0.8, '#E30A17') + pa(st + 'Z', '#fff'); }
  if (tip === 'gs') return rc(0, 0, w / 2, h, '#FDB912') + rc(w / 2, 0, w / 2, h, '#A90432');
  return rc(0, 0, w, h, '#2A2224') + rc(0, h * 0.84, w, h * 0.16, '#C8102E') + pa('M' + f(w / 2) + ' ' + f(h * 0.14) + 'L' + f(w * 0.74) + ' ' + f(h * 0.45) + 'L' + f(w / 2) + ' ' + f(h * 0.76) + 'L' + f(w * 0.26) + ' ' + f(h * 0.45) + 'Z', '#FDB912') + tx(w / 2, h * 0.52, 'DGS', f(h * 0.2), '#2A2224', ' class="fr"'); }
/* dalgalanan bayrak: bez dikey şeritlere bölünür; her şerit gönderden uzaklaştıkça artan genlikle, sırayla gecikmeli
   aşağı-yukarı salınır (kumaş dalgası) ve üstündeki gölge/ışık aynı dalgayla koyulaşıp açılır. Gecikmeler adım süresinin
   katı olduğundan tüm şeritler aynı anda yer değiştirir (az yeniden boyama). Gönder tarafı sabit kalır. */
function bayrak(tip, x, y, yuk, w, o) { o = o || {}; const h = w * 2 / 3, by = o.yari ? y - yuk * 0.52 - h / 2 : y - yuk + 5, id = 'bz' + tip + Math.round(x), n = 16, sw = w / n, kal = o.kal || 3;
  let s = '';
  for (let i = 0; i < n; i++) { const t = i / (n - 1), a = (h * 0.075 * Math.pow(t, 0.85) + 0.4).toFixed(2), d = -(i * 0.1).toFixed(1), x0 = i * sw;
    s += '<clipPath id="' + id + i + '"><rect x="' + f(x0 - 0.35) + '" y="-6" width="' + f(sw + 0.7) + '" height="' + f(h + 12) + '"/></clipPath>' +
      '<g class="bzs" style="--a:' + a + ';animation-delay:' + d + 's"><g clip-path="url(#' + id + i + ')">' + bez(tip, w, h) +
      '<rect class="bzg" x="' + f(x0 - 0.35) + '" y="0" width="' + f(sw + 0.7) + '" height="' + f(h) + '" fill="#000" style="animation-delay:' + (d - 0.4).toFixed(1) + 's"/>' +
      '<rect class="bzi" x="' + f(x0 - 0.35) + '" y="0" width="' + f(sw + 0.7) + '" height="' + f(h) + '" fill="#fff" style="animation-delay:' + (d - 1.2).toFixed(1) + 's"/></g></g>'; }
  return rc(x - kal, y - yuk, kal * 2, yuk, o.direk || '#E9E1D6') + rc(x - kal, y - yuk, kal * 0.8, yuk, '#1E1218', ' opacity=".25"') + ci(x, y - yuk - 4, kal * 1.9, '#D9A64A') +
    '<g transform="translate(' + f(x + 3) + ',' + f(by) + ')">' + s + '</g>'; }
  W.OfisParcalar = { f: f, mix: mix, dk: dk, lt: lt, rnd: rnd, rc: rc, pa: pa, ci: ci, el: el, ln: ln, tx: tx, g: g, glow: glow, kisi: kisi, kedi: kedi, marti: marti, marti2: marti2, bayrak: bayrak, bez: bez, TEN: TEN, SAC: SAC, GLOW_DEFS: GLOW_DEFS };
  if (typeof module !== 'undefined' && module.exports) module.exports = W.OfisParcalar;
})(typeof window !== 'undefined' ? window : globalThis);
