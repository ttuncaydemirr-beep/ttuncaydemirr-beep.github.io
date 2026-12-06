/* Demir Apartmanı — tema: vakit (gündüz/akşam/gece) paletleri, İstanbul saati, oda eşleme tablosu.
   Görünümü değiştirmek için çoğu zaman yalnızca burası düzenlenir.
   Renk kuralı (kesin): sarı/altın hiçbir yerde lacivert/koyu mavinin yanında olmaz. Gece göğü patlıcan moru, su turkuaz. */
(function (g) {
  'use strict';

  /* ---------- İstanbul saati ----------
     Cihaz saat dilimi ne olursa olsun İstanbul duvar saati alınır. Döndürülen "tarih" nesnesinin YEREL alanları
     İstanbul duvar saatidir (yerleşkedeki yariDirekMi(tarih) doğrudan kullanılabilsin diye). */
  function istanbul(simdi) {
    var d = simdi || new Date(), y = d.getFullYear(), mo = d.getMonth() + 1, da = d.getDate(), h = d.getHours(), mi = d.getMinutes();
    try {
      var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d), o = {};
      p.forEach(function (q) { if (q.type !== 'literal') o[q.type] = +q.value; });
      if (o.year) { y = o.year; mo = o.month; da = o.day; h = o.hour % 24; mi = o.minute; }
    } catch (e) { }
    return { y: y, ay: mo, gun: da, saat: h + mi / 60, tarih: new Date(y, mo - 1, da, h, mi) };
  }

  /* Gün doğumu/batımı (İstanbul, UTC+3 sabit): öğle ≈ 13:05, yarım gün uzunluğu mevsime göre 4,9 sa (Aralık) – 7,5 sa (Haziran) */
  function vakitDe(ist) {
    var t0 = Date.UTC(ist.y, 0, 0), doy = Math.round((Date.UTC(ist.y, ist.ay - 1, ist.gun) - t0) / 864e5);
    var yg = 6.2 + 1.3 * Math.cos(2 * Math.PI * (doy - 172) / 365), dogus = 13.08 - yg, batis = 13.08 + yg, s = ist.saat;
    if (s < dogus - 0.6 || s >= batis + 0.7) return 'gece';
    if (s < dogus + 0.4 || s >= batis - 0.5) return 'aksam';
    return 'gunduz';
  }

  /* ---------- Paletler ----------
     gok: 5 durak [0, .3, .55, .78, 1]; pen: pencere manzarası 3 durak [0, .6, 1]; su: 3 durak.
     gm: ışık havuzu çarpanı; yildiz: yıldız opaklığı çarpanı; orta/uzak: uzak siluet renkleri;
     pLit/pOff: komşu pencereleri (yanık/sönük); veil: üst örtü [renk, alfa] (kaynaştırma); vin: köşe kararması;
     alac: komşu bina üstü gölge [renk, alfa üst, alfa alt]. */
  var PALET = {
    aksam: {
      ad: 'aksam', gok: ['#2E1C36', '#5A3052', '#A8546A', '#E88C6E', '#FFC98E'], pen: ['#6A3A5E', '#D9786A', '#FFC08A'], su: ['#2F7F78', '#1F5F5E', '#123F42'],
      gm: 1, yildiz: 1, uzak: ['#8A4A66', '#74405E', '#5E3450'], uzakPen: '#FFC98E', bulut: ['#F2A68A', '#D9788A'],
      pLit: '#FFC47A', pOff: '#3A2438', veil: ['#1E0F2A', 0], vin: .62, alac: ['#4A2A4A', .5, .25], parilti: .6
    },
    gece: {
      ad: 'gece', gok: ['#1B1022', '#2E1A38', '#47264A', '#6E3A56', '#9A5266'], pen: ['#2A1A36', '#5A3050', '#8A4A60'], su: ['#1F5F5C', '#174B4B', '#0F3436'],
      gm: 1.25, yildiz: 1.6, uzak: ['#5A3050', '#4A2842', '#3A1E36'], uzakPen: '#FFC98E', bulut: ['#8A4A6A', '#6A3A5A'],
      pLit: '#FFC47A', pOff: '#3A2438', veil: ['#1E0F2A', .2], vin: .6, alac: ['#2A1A3A', .5, .3], parilti: .9
    },
    gunduz: {
      ad: 'gunduz', gok: ['#86B6C2', '#A9CAC9', '#D6D8CC', '#F0D9BF', '#F7DEC0'], pen: ['#9CC4CC', '#D8D4C0', '#F1D9BF'], su: ['#4FA39A', '#3A8C86', '#2A6C6A'],
      gm: .18, yildiz: 0, uzak: ['#C4A2A6', '#B58E96', '#9E7A86'], uzakPen: '#F6E4CC', bulut: ['#FFF3E4', '#F6DCCB'],
      pLit: '#E6DECC', pOff: '#7D8A8A', veil: ['#FFF6E6', .1], vin: .22, alac: ['#8A6A74', .12, .06], parilti: 0
    }
  };
  function palet(v) { return PALET[v] || PALET.aksam; }

  /* ---------- SVG tanımları (filtre yok; yalnız gradyan + desen) ---------- */
  function lg(id, x2, y2, stops) { return '<linearGradient id="ap' + id + '" x1="0" y1="0" x2="' + x2 + '" y2="' + y2 + '">' + stops + '</linearGradient>'; }
  function st(o, c, a) { return '<stop offset="' + o + '" stop-color="' + c + '"' + (a == null ? '' : ' stop-opacity="' + a + '"') + '/>'; }
  function defs(K) {
    var o = [0, .3, .55, .78, 1], s = '';
    s += '<radialGradient id="apglw"><stop offset="0" stop-color="#FFD9A0" stop-opacity=".95"/><stop offset=".35" stop-color="#FFB870" stop-opacity=".4"/><stop offset="1" stop-color="#FF9A50" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="apglr"><stop offset="0" stop-color="#FF6A5A" stop-opacity=".9"/><stop offset="1" stop-color="#FF4A3A" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="apglt"><stop offset="0" stop-color="#BFF3E6" stop-opacity=".8"/><stop offset="1" stop-color="#7FE0D0" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="apglc"><stop offset="0" stop-color="#FFF4E0" stop-opacity=".9"/><stop offset="1" stop-color="#FFE8C8" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="apshd"><stop offset="0" stop-color="#120A10" stop-opacity=".55"/><stop offset="1" stop-color="#120A10" stop-opacity="0"/></radialGradient>';
    s += lg('gok', 0, 1, K.gok.map(function (c, i) { return st(o[i], c); }).join(''));
    s += lg('pgok', 0, 1, [0, .6, 1].map(function (p, i) { return st(p, K.pen[i]); }).join(''));
    s += lg('su', 0, 1, [0, .4, 1].map(function (p, i) { return st(p, K.su[i]); }).join(''));
    s += lg('kar', 0, 1, st(0, '#1E1218', .55) + st(.3, '#1E1218', 0) + st(1, '#1E1218', .2));
    s += lg('kary', 1, 0, st(0, '#1E1218', .5) + st(.12, '#1E1218', 0) + st(.88, '#1E1218', 0) + st(1, '#1E1218', .5));
    s += lg('alac', 0, 1, st(0, K.alac[0], K.alac[1]) + st(1, K.alac[0], K.alac[2]));
    s += lg('cam', 1, 1, st(0, '#FFF6E6', .35) + st(.5, '#FFF6E6', .05) + st(1, '#FFF6E6', .2));
    s += '<radialGradient id="apvin" cx=".5" cy=".46" r=".8"><stop offset=".55" stop-color="#1A0E18" stop-opacity="0"/><stop offset="1" stop-color="#1A0E18" stop-opacity="' + K.vin + '"/></radialGradient>';
    s += '<pattern id="aptugla" width="18" height="10" patternUnits="userSpaceOnUse"><rect width="18" height="10" fill="#9A5A48"/><path d="M0 0H18M0 5H18M5 0V5M14 5V10" stroke="#5A3028" stroke-width="1"/></pattern>' +
      '<pattern id="aptas" width="64" height="30" patternUnits="userSpaceOnUse"><path d="M0 0H64M0 15H64M20 0V15M50 15V30" stroke="#2A1A20" stroke-opacity=".4" stroke-width="2" fill="none"/><path d="M0 1.5H64M0 16.5H64" stroke="#FFE8D0" stroke-opacity=".12" stroke-width="1.5"/></pattern>' +
      '<pattern id="apparke" width="46" height="8" patternUnits="userSpaceOnUse"><path d="M0 0H46M14 0V8" stroke="#2A1A14" stroke-opacity=".35" stroke-width="1"/></pattern>' +
      '<pattern id="apdama" width="28" height="12" patternUnits="userSpaceOnUse"><rect width="14" height="6" fill="#1E1218" fill-opacity=".28"/><rect x="14" y="6" width="14" height="6" fill="#1E1218" fill-opacity=".28"/></pattern>' +
      '<pattern id="apkafes" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 0L12 12M12 0L0 12" stroke="#2A2024" stroke-width="1.3"/></pattern>' +
      '<pattern id="apkiremit" width="16" height="10" patternUnits="userSpaceOnUse"><path d="M0 10Q4 2 8 10Q12 2 16 10" fill="none" stroke="#3A1A1A" stroke-opacity=".5" stroke-width="1.4"/></pattern>' +
      /* doku desenleri (eski feTurbulence filtrelerinin yerine; bir kez rasterlenir) */
      '<pattern id="aptPlaster" width="150" height="130" patternUnits="userSpaceOnUse"><ellipse cx="30" cy="24" rx="34" ry="16" fill="#3A2420" fill-opacity=".07"/><ellipse cx="108" cy="52" rx="28" ry="22" fill="#FFF2E0" fill-opacity=".06"/><ellipse cx="66" cy="102" rx="40" ry="14" fill="#3A2420" fill-opacity=".06"/><ellipse cx="132" cy="112" rx="14" ry="10" fill="#3A2420" fill-opacity=".07"/><circle cx="12" cy="84" r="9" fill="#FFF2E0" fill-opacity=".05"/></pattern>' +
      '<pattern id="aptStone" width="90" height="70" patternUnits="userSpaceOnUse"><rect x="4" y="6" width="38" height="24" rx="4" fill="#2A1A20" fill-opacity=".1"/><rect x="50" y="34" width="34" height="26" rx="4" fill="#FFF2E0" fill-opacity=".07"/><rect x="8" y="42" width="26" height="20" rx="4" fill="#2A1A20" fill-opacity=".08"/><circle cx="66" cy="14" r="6" fill="#2A1A20" fill-opacity=".1"/></pattern>';
    return s;
  }

  /* ---------- Uygulama → oda eşleme ----------
     Anahtar paket adı VEYA ad (küçük harf, Türkçe duyarsız) içinde geçen parçadır. Listede olmayan uygulama → genel ofis odası. */
  var ODALAR = [
    { oda: 'arrowtile', ara: ['arrowtile', 'ok bulmacası', 'ok kaçış'] },
    { oda: 'mozaik', ara: ['mozaik'] },
    { oda: 'tidy', ara: ['tidynook', 'tidy nook'] },
    { oda: 'miyo', ara: ['miyo', 'mırnav', 'mirnav'] },
    { oda: 'lid', ara: ['lidkocu', 'lid koçu', 'lid kocu', 'lidkoçu'] },
    { oda: 'zarfla', ara: ['zarfla'] },
    { oda: 'bereket', ara: ['bereket'] }
  ];
  function ascii(s) { return String(s || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').replace(/ç/g, 'c').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/â/g, 'a'); }
  function odaBul(app) {
    var hay = ascii((app.pkg || app.id || '') + ' ' + (app.ad || '')), i, j;
    for (i = 0; i < ODALAR.length; i++) for (j = 0; j < ODALAR[i].ara.length; j++) if (hay.indexOf(ascii(ODALAR[i].ara[j])) >= 0) return ODALAR[i].oda;
    return 'genel';
  }

  /* kat dizilimi: yarım odalar sırayla ikişer ikişer (kanonik sıra, sonra genel odalar); Fındık en üst, Zamanname ortaya */
  var SIRA = ['arrowtile', 'mozaik', 'tidy', 'miyo', 'lid', 'zarfla'];

  g.ApartmanTema = {
    istanbul: istanbul, vakitDe: vakitDe, palet: palet, PALET: PALET, defs: defs, odaBul: odaBul, ODALAR: ODALAR, SIRA: SIRA,
    olcu: { W: 1290, KAT: 215, enAzKat: 3, enCokKat: 14 },
    yariya: [{ ay: 11, gun: 10 }],
    yazi: { ui: "'Fredoka','Nunito','Plus Jakarta Sans',system-ui,sans-serif", seri: "Georgia,'Times New Roman',serif" },
    depolamaAnahtari: 'pp_yerleske_acik'
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = g.ApartmanTema;
})(typeof window !== 'undefined' ? window : globalThis);
