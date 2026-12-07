/* Demir Games Studio Ofisi — tema: ölçüler, vakit (gündüz / akşam / gece) paletleri, İstanbul saati, uygulama→oda eşleme, hareket ayarları.
   Görünümü ya da hareketi değiştirmek için çoğu zaman yalnızca burası düzenlenir.
   KESİN RENK KURALI: sarı/altın hiçbir yerde lacivert/koyu mavinin yanında olmaz; lacivert hiç kullanılmaz.
   Gece göğü patlıcan moru, su turkuaz. */
(function (g) {
  'use strict';

  /* ---------- İstanbul saati ----------
     Cihaz saat dilimi ne olursa olsun İstanbul duvar saati alınır. "tarih" nesnesinin YEREL alanları İstanbul duvar saatidir
     (yerleşkedeki yariDirekMi(tarih) doğrudan kullanılabilsin diye). */
  function istanbul(simdi) {
    var d = simdi || new Date(), y = d.getFullYear(), mo = d.getMonth() + 1, da = d.getDate(), h = d.getHours(), mi = d.getMinutes();
    try {
      var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d), o = {};
      p.forEach(function (q) { if (q.type !== 'literal') o[q.type] = +q.value; });
      if (o.year) { y = o.year; mo = o.month; da = o.day; h = o.hour % 24; mi = o.minute; }
    } catch (e) { }
    return { y: y, ay: mo, gun: da, saat: h + mi / 60, tarih: new Date(y, mo - 1, da, h, mi) };
  }
  /* gün doğumu/batımı (İstanbul): öğle ≈ 13:05, yarım gün uzunluğu mevsime göre 4,9 sa (Aralık) – 7,5 sa (Haziran) */
  function vakitDe(ist) {
    var t0 = Date.UTC(ist.y, 0, 0), doy = Math.round((Date.UTC(ist.y, ist.ay - 1, ist.gun) - t0) / 864e5);
    var yg = 6.2 + 1.3 * Math.cos(2 * Math.PI * (doy - 172) / 365), dogus = 13.08 - yg, batis = 13.08 + yg, s = ist.saat;
    if (s < dogus - 0.6 || s >= batis + 0.7) return 'gece';
    if (s < dogus + 0.4 || s >= batis - 0.5) return 'aksam';
    return 'gunduz';
  }

  /* ---------- Paletler ----------
     gok: 5 durak (gokDur ile); su: 2 durak; siluet: karşı kıyı; kule: alt katların iki yüzü; pen: kule pencere rengi ve çokluğu;
     yildiz: yıldız opaklığı çarpanı; isik: lamba/ekran ışığı çarpanı; ort: sahnenin üstüne binen renk örtüsü [renk, alfa]. */
  var PALET = {
    aksam: { ad: 'aksam', gok: ['#2E1C36', '#5E3254', '#B25A6A', '#F0966E', '#FFC98E'], su: ['#3A8A80', '#14484A'], siluet: '#6E3E5C', kule: ['#4A3A46', '#3A2C38'], pen: ['#FFC27A', 1], yildiz: 1, isik: 1, ort: ['#FF9A6A', .05], bulut: '#F2A68A', sis: '#2A1A2C', yans: 1, gunes: .6 },
    gece: { ad: 'gece', gok: ['#1B1022', '#2E1A38', '#47264A', '#6E3A56', '#9A5266'], su: ['#1F5F5C', '#0F3436'], siluet: '#4A2842', kule: ['#3A2C3A', '#2A1E2C'], pen: ['#FFC27A', 1.15], yildiz: 1.7, isik: 1.35, ort: ['#2A1238', .2], bulut: '#8A4A6A', sis: '#1E1220', yans: .55, gunes: .12 },
    gunduz: { ad: 'gunduz', gok: ['#86B6C2', '#A9CAC9', '#D6D8CC', '#F0D9BF', '#F7DEC0'], su: ['#4FA39A', '#2A6C6A'], siluet: '#B58E96', kule: ['#8A7A84', '#6E6070'], pen: ['#E6DECC', .5], yildiz: 0, isik: .3, ort: ['#FFF6E6', .06], bulut: '#FFF3E4', sis: '#7A6A78', yans: .25, gunes: .25 }
  };
  function palet(v) { return PALET[v] || PALET.aksam; }

  /* ---------- Uygulama → oda eşleme ----------
     Anahtar paket adı VEYA ad içinde geçen parça (küçük harf, Türkçe duyarsız). Listede olmayan uygulama → genel proje odası. */
  var ODALAR = [
    { oda: 'arrowtile', ara: ['arrowtile', 'ok bulmacası', 'ok kaçış'] },
    { oda: 'tidy', ara: ['tidynook', 'tidy nook'] },
    { oda: 'bereket', ara: ['bereket'] },
    { oda: 'miyo', ara: ['miyo', 'mırnav', 'mirnav'] },
    { oda: 'zarfla', ara: ['zarfla'] },
    { oda: 'lid', ara: ['lidkocu', 'lid koçu', 'lid kocu', 'lidkoçu'] },
    { oda: 'mozaik', ara: ['mozaik'] }
  ];
  function ascii(s) { return String(s || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').replace(/ç/g, 'c').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/â/g, 'a'); }
  function odaBul(app) {
    var hay = ascii((app.id || app.pkg || '') + ' ' + (app.ad || '')), i, j;
    for (i = 0; i < ODALAR.length; i++) for (j = 0; j < ODALAR[i].ara.length; j++) if (hay.indexOf(ascii(ODALAR[i].ara[j])) >= 0) return ODALAR[i].oda;
    return 'genel';
  }

  /* ---------- Kat planı (birim = fayans; u sağ-aşağı, v sol-aşağı) ----------
     Sabit proje odaları (6×6): ad → [u, v]. Boş yuvalar sırayla genel projelere verilir; yetmezse genişleme kanadı kullanılır. */
  var PLAN = {
    U: 48, V: 30, C: 32, ZS: 38, OX: 1040, OY: 330,
    sabit: { findik: [0, 0], zamanname: [0, 6], lid: [0, 12], zarfla: [0, 18], hazine: [0, 24], arrowtile: [6, 0], tidy: [12, 0], miyo: [42, 6], bereket: [42, 12], mozaik: [42, 18] },
    yuvalar: [[42, 0], [12, 24], [18, 24]],            /* boş yuvalar (sırayla) */
    kanat: { u: 48, genis: 7, yuk: 6, adet: 5 },       /* genişleme kanadı: 5 oda daha */
    vb: [30, -170, 2910, 1892]                         /* sahnenin görünür dikdörtgeni (viewBox) */
  };

  /* ---------- Hareket ayarları ---------- */
  var HAREKET = {
    yuruyus: 1.25,          /* birim/sn (koridor hızı) */
    adimSure: .17,          /* yürüyüş evresi değişim süresi (sn) */
    bekle: [2, 6],          /* odalarda bekleme (sn) */
    masaBekle: [3, 8],      /* bölümünde bekleme (sn) */
    enFazlaMasaustu: 40,    /* aynı anda çizilen en çok yürüyen */
    enFazlaTelefon: 18,
    yaziSure: .55,          /* oturanların tuş vuruşu */
    /* veriye bağlı canlılık */
    kalabalikEnFazla: 14,   /* kurulumdan gelen ek kişi (toplam) */
    tamirciEnFazla: 3,      /* çökmesi sınırı aşan oda başına bir tamirci */
    kuryeEnFazla: 4         /* son 7 günde satışı olan oda başına bir kurye */
  };

  g.OfisTema = {
    istanbul: istanbul, vakitDe: vakitDe, palet: palet, PALET: PALET, odaBul: odaBul, ODALAR: ODALAR, PLAN: PLAN, HAREKET: HAREKET,
    yariya: [{ ay: 11, gun: 10 }],
    yazi: { ui: "'Fredoka','Nunito','Plus Jakarta Sans',system-ui,sans-serif", seri: "'Crimson Text',Georgia,'Times New Roman',serif", baslik: "'Anton','Archivo Black','Fredoka',sans-serif", el: "'Comic Relief','Fredoka',cursive" },
    depolamaAnahtari: 'pp_yerleske_acik',
    renk: { krem: '#F4E8D4', bordo: '#7A1F3D' }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = g.OfisTema;
})(typeof window !== 'undefined' ? window : globalThis);
