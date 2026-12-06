/* =====================================================================
   Yerleşke — TEMA (tek nesne)
   Renkler, ölçüler, süreler, gündüz/gece paletleri ve mevsim kancaları
   burada. Görünümü değiştirmek için çoğunlukla yalnızca bu dosya
   düzenlenir. Başka dosyalar renk/ölçü/süre sabiti içermemelidir.
   ===================================================================== */
(function (g) {
  'use strict';

  /* ---------- küçük renk yardımcıları ---------- */
  function hex2rgb(h) {
    h = String(h).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgb2hex(c) {
    return '#' + c.map(function (v) {
      v = Math.max(0, Math.min(255, Math.round(v)));
      return (v < 16 ? '0' : '') + v.toString(16);
    }).join('');
  }
  /* a rengini b rengine t oranında yaklaştırır (0..1) */
  function karistir(a, b, t) {
    var x = hex2rgb(a), y = hex2rgb(b);
    return rgb2hex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]);
  }
  var acik = function (h, t) { return karistir(h, '#ffffff', t); };
  /* koyulaştırma hedefi sıcak koyu kahve-bordo (lacivert değil): kırmızı/krem tonlar mora/maviye kaymaz */
  var koyu = function (h, t) { return karistir(h, '#2A1A1A', t); };

  /* Bir taban renkten 3 tonlu yüzey takımı: üst en açık, sol orta, sağ en koyu,
     kenar = aynı tonun koyusu. (siyah kontur yok) */
  function ton(h) {
    return { ust: acik(h, 0.16), sol: h, sag: koyu(h, 0.2), kenar: koyu(h, 0.34) };
  }

  var T = {
    surum: 1,

    /* ---------- izometrik ızgara ---------- */
    fayans: { w: 64, h: 32 },   // 2:1 fayans
    adim: 3.4,                  // iki fabrika yuvası arası (fayans): bina alanı + yol şeridi
    yolGenis: 0.7,              // yol şeridi genişliği (fayans)
    adaKenar: 0.9,              // son yuva yolundan ada kenarına boşluk (fayans)
    adaDerinlik: 20,            // adanın toprak kalınlığı (px)
    kenarKalin: 1.3,            // 3 tonlu yüzeylerin ince kenar çizgisi (px)

    /* ---------- temel renkler (gündüz) ---------- */
    renk: {
      cimA: '#6CBF73', cimB: '#4F9D5D',
      yol: '#C9B79C',
      toprak: '#9A7A56',
      /* HQ: krem duvar + Galatasaray kırmızısı çatı + altın süs. Lacivert/koyu mavi YOK. */
      hqDuvar: '#F4E3C1', hqCati: '#C8102E',
      /* fabrikalar: sıcak krem / açık kiremit / yumuşak taş duvarlar; kırmızı ailesi çatılar.
         Yuva sırasına göre döngüyle seçilir (komşular farklı görünür). */
      fabDuvar: '#EAD9BC', fabCati: '#B3102F',
      fabDuvarlar: ['#F3E3C3', '#EBC4A0', '#E2D5BE', '#EED2AE', '#DCCDB5', '#F0DCC0'],
      fabCatilar: ['#B3102F', '#C8102E', '#9E0E28', '#D2451E', '#B3102F', '#C23B22'],
      altin: '#FDB912',
      duman: '#EFE9E6',
      yesil: '#2ED3A0', sari: '#FFB020', kirmizi: '#FF5C6C', gri: '#9AA3B5',
      kapi: '#9C6B43',
      govdeAgac: '#8A5A3A',
      yaprakA: '#3FA35E', yaprakB: '#5CBB6C',
      cit: '#F1E6D0',
      lambaDirek: '#6B6264',
      cam: '#CFE8F7',
      cevre: '#F7F9FC',       // etiket yazısı
      etiketZemin: '#2A2526',
      metal: '#CFC6BC',
      kutu: '#D9A441',
      santiye: '#F2994A',
      kum: '#D8C08A',
      deriA: '#F3C9A0',
      pantolon: '#4A4244',    // işçi/tamirci pantolonu (sıcak koyu gri)
      plaza: '#E6D5B8', plazaB: '#D3BE9A',   // bayrak meydanı kaldırımı
      direk: '#E9E1D8',                      // bayrak direği
      isciRenkleri: ['#E4572E', '#D62839', '#2E9E6B', '#8E8A88', '#F08A24'],   // kırmızı/turuncu/yeşil/gri
      /* Matbaa (Zamanname): krem tuğla duvar + kırmızı çatı + altın süs; mürekkep sıcak koyu kahve (lacivert YOK) */
      matDuvar: '#EFD9B0', matCati: '#B3102F', kagit: '#FFF6E2', murekkep: '#3A2A24',
      /* Stüdyo (YouTube): sıcak krem hangar duvar + parlak kırmızı çatı/oynat düğmesi + altın süs. Lacivert/koyu mavi YOK. */
      stuDuvar: '#F2DEBB', stuCati: '#C8102E', stuOynat: '#D91E2E', stuRec: '#FF3B30', stuIsik: '#FFF1CF'
    },

    /* ---------- gökyüzü ve gündüz/gece ---------- */
    gunduz: { bas: 6, bit: 18 },    // 06–18 gündüz, aksi gece
    gece: {
      karisim: 0.52,                // gündüz renklerinin geceye karışma oranı
      renk: '#1A1424',              // gece tonu (derin mor-siyah)
      pencere: '#FFD36B',           // yanan pencere
      isik: '#FFE9A6',              // lamba ışığı (düz açık çokgen)
      isikOpaklik: 0.30
    },
    gok: {
      gunduz: { ust: '#9ED8F5', alt: '#D5F0FA', bulut: '#FFFFFF', gunes: '#FFE27A' },
      gece: { ust: '#1A1424', alt: '#1A1424', bulut: '#4B3E66', ay: '#F4F1D0', yildiz: '#FFF6C9' }
    },

    /* ---------- seviye (aktif cihaz → fabrika boyu) ---------- */
    seviye: {
      esikler: [10, 100, 1000],     // <10 → 1, <100 → 2, <1000 → 3, ≥1000 → 4
      /* fabrika ölçüleri: w,d = taban (fayans), h = duvar yüksekliği (px), cati = çatı yüksekliği */
      olcu: [
        null,
        { w: 1.0, d: 1.0, h: 20, cati: 14, baca: 1 },
        { w: 1.3, d: 1.3, h: 26, cati: 16, baca: 1 },
        { w: 1.65, d: 1.65, h: 33, cati: 18, baca: 2 },
        { w: 2.0, d: 2.0, h: 40, cati: 20, baca: 2 }
      ]
    },

    /* ---------- Matbaa (Zamanname sitesi) ----------
       Boy: son 28 günlük Google tıklaması. <30 → 1, <300 → 2, <3000 → 3, ≥3000 → 4.
       Duman: son 7 günlük tıklama. Kâğıt uçuşması: son veri gününde tıklama varsa. */
    matbaa: {
      ad: 'Zamanname',
      renk: '#C8102E',                 // inşaat panosundaki vurgu şeridi (kırmızı)
      esikler: [30, 300, 3000],
      olcu: [
        null,
        { w: 1.2, d: 1.2, h: 22, cati: 15, baca: 1 },
        { w: 1.5, d: 1.5, h: 27, cati: 17, baca: 1 },
        { w: 1.8, d: 1.8, h: 33, cati: 19, baca: 1 },
        { w: 2.05, d: 2.05, h: 40, cati: 21, baca: 1 }
      ],
      dumanEsik: [[1, 1], [20, 2], [100, 3], [500, 4]],   // [son 7 gün tıklama, parçacık]
      kagitSayi: 5                      // uçuşan kâğıt adedi (son veri gününde tıklama varsa)
    },

    /* ---------- Stüdyo (YouTube kanalı "Fındık'ın Masal Ormanı") ----------
       Boy: abone sayısı. <1 → inşaat panosu, 1–99 → seviye 1, 100–999 → 2, ≥1000 → 3 (1000 = YouTube ortaklık eşiği).
       Veri hiç yoksa (youtube dosyaları 404/boş) stüdyo çizilmez.
       Canlı: en yeni video son 'canliGun' gün içindeyse çatı ışıkları yanıp söner, ışık demetleri süpürür.
       Yeri: bayrak meydanından ayrı bir köşede (adanın ekrandaki SOL köşesi), ada o köşeye 'uzat' fayans büyür. */
    studyo: {
      ad: 'Fındık',
      renk: '#C8102E',
      esikler: [1, 100, 1000],
      olcu: [
        null,
        { w: 1.75, d: 1.4, h: 30, cati: 12 },
        { w: 2.0, d: 1.6, h: 35, cati: 13 },
        { w: 2.25, d: 1.8, h: 40, cati: 14 }
      ],
      canliGun: 2,                    // en yeni video bu kadar gün içindeyse "canlı yayın" ışıkları
      alan: { goster: true, kose: 'on', uzat: 2, boyut: 2.7, pay: 0.35 },
      isikOpaklik: { gece: 0.34, gunduz: 0.2 }
    },

    /* ---------- veri → görsel eşleme sabitleri ---------- */
    esle: {
      /* son 7 günlük günlük kurulum toplamı → duman parçacığı sayısı (en çok 4) */
      dumanEsik: [[1, 1], [3, 2], [10, 3], [30, 4]],   // [en az kurulum, parçacık]
      dumanEnFazla: 4,
      dumanSureYavas: 6.0,          // sn (az kurulum)
      dumanSureHizli: 2.4,          // sn (çok kurulum)
      dumanHizOlcek: 2.2,           // süre = yavaş − log10(1+kurulum)·bu
      /* işçi sayısı = round(sqrt(aktif cihaz) / bol), en çok enFazla */
      iscibol: 2.0, isciEnFazla: 5,
      /* kalite sınırları (Google kötü davranış eşikleri, %) */
      crashSinir: 1.09, anrSinir: 0.47, uyariOran: 0.75,
      konfetiGun: 3,                // en yeni sürüm bu kadar gün içinde göründüyse
      satisGun: 7                   // kamyon için satış penceresi (veri ekseninin son günleri)
    },

    /* ---------- süreler (sn) ve hızlar ---------- */
    zaman: {
      bantAkis: 1.1,                // konveyör dash döngüsü
      isciYuru: [5.5, 8.5],         // işçi bir yönde yürüme süresi aralığı
      kamyonHiz: 70,                // px/sn
      kamyonBekleme: [2.5, 7],
      tamirDongu: 6.5,
      kivilcim: 0.55,
      konfeti: 3.2,
      bayrak: 1.4,
      dalga: 2.8,
      dalgaSakin: 9,                // yarıda bayrak: çok hafif sallanma döngüsü
      /* meydandaki bayrakların dalgalanma döngüsü: dalga */
      isaretNabiz: 1.3,
      isaretSalinim: 2.8,
      vinc: 7,
      rec: 1.1,                     // stüdyo "REC" ışığı yanıp sönme döngüsü
      isikSavur: 4.2,               // stüdyo ışık demetlerinin süpürme döngüsü
      pres: 0.9,                    // matbaa baskı tablası döngüsü
      kagit: 3.4,                   // uçan kâğıt döngüsü
      bulut: [60, 110],
      yildiz: 3.5,
      gecisCrossfade: 0
    },

    /* ---------- yazı tipleri ---------- */
    yazi: {
      baslik: "'Fredoka','Nunito',system-ui,sans-serif",
      ui: "'Nunito','Plus Jakarta Sans',system-ui,sans-serif",
      /* Fredoka 600 harf genişlikleri (em). Çatı yazısının sığdırılması için; tarayıcı ölçümü gerekmez.
         Türkçe harfler taban harfin genişliğiyle (ğ→g, ş→s, İ→I …) hesaplanır; bilinmeyen harf = 0.56. */
      en: {"a":0.563,"b":0.563,"c":0.505,"d":0.565,"e":0.537,"f":0.405,"g":0.552,"h":0.554,"i":0.242,"j":0.236,"k":0.504,"l":0.301,"m":0.803,"n":0.563,"o":0.559,"p":0.552,"q":0.551,"r":0.423,"s":0.458,"t":0.411,"u":0.56,"v":0.564,"w":0.746,"x":0.523,"y":0.559,"z":0.54,"A":0.709,"B":0.619,"C":0.643,"D":0.667,"E":0.61,"F":0.619,"G":0.715,"H":0.662,"I":0.232,"J":0.536,"K":0.595,"L":0.565,"M":0.814,"N":0.683,"O":0.725,"P":0.597,"Q":0.792,"R":0.611,"S":0.546,"T":0.648,"U":0.688,"V":0.727,"W":0.953,"X":0.691,"Y":0.638,"Z":0.59,"0":0.572,"1":0.383,"2":0.577,"3":0.572,"4":0.549,"5":0.501,"6":0.526,"7":0.533,"8":0.547,"9":0.526," ":0.241,".":0.217,",":0.224,"-":0.411,"'":0.189,"&":0.702,"—":0.672,"ı":0.225,"ç":0.496,"Ç":0.643,"ö":0.559,"Ö":0.725,"ü":0.56,"Ü":0.688},
      enTaban: { 'ğ': 'g', 'Ğ': 'G', 'ş': 's', 'Ş': 'S', 'İ': 'I', 'â': 'a', 'î': 'i', 'û': 'u', '₺': '8' },
      enVarsayilan: 0.56
    },

    /* ---------- çatı yazısı (uygulama adı çatıya boyanır) ----------
       Kısa çatı adları: uzun ad burada kısaltılır (anahtar: panelde görünen ad, küçük harf).
       Listede olmayan ad aynen yazılır; sığmazsa yazı küçülür, alt sınırda kısaltılır (…). */
    catiAd: {
      'bereket çiftliği': 'Bereket', 'bereket ciftligi': 'Bereket',
      'mozaik mantık': 'Mozaik', 'mozaik mantik': 'Mozaik',
      'tidy nook': 'Tidy Nook', 'tidynook': 'Tidy Nook',
      'lid koçu': 'LiD Koçu', 'lid kocu': 'LiD Koçu'
    },
    cati: {
      yazi: '#FFF1CF',              // boyanmış krem harf (kırmızı çatıda)
      yaziGece: '#F6E6BE',          // gecede biraz kısık
      kenar: 0.5,                   // damla kenar: çatı renginin bu oranda koyusu (0..1)
      kenarKay: 0.9,                // damla kenar kayması (px, yazı düzleminde aşağı)
      cerceve: 0.16,                // dış çerçeve kalınlığı (harf boyunun oranı): harfin çevresi koyu hat → krem duvar/HQ üstünde de okunur
      cerceveKoyu: 0.62,            // çerçeve rengi: çatı renginin bu oranda koyusu
      enBuyuk: 15,                  // en büyük harf boyu (px)
      enKucuk: 5.5,                 // altına inmez → ad kısaltılır
      doluluk: 0.96,                // çatı genişliğinin yazıya ayrılan oranı
      harfAralik: 0.012,            // em
      altinYazi: '#FDB912'          // HQ çatısı: altın harf
    },
    plaket: {                       // küçük plaket (cihaz sayısı / hazine / inşaat tahtası)
      zemin: '#FFF1CF', kenar: '#7A0C20', yazi: '#6E0A1C', altin: '#FDB912',
      tahta: '#C79A66', tahtaYazi: '#3E2A18',
      boy: 12, yaziBoy: 9.5
    },

    /* ---------- mevsim kancaları ----------
       sezon: 'yaz' | 'ilkbahar' | 'sonbahar' | 'kis'
       Her mevsim yalnızca değişen renkleri yazar; palet() bunları taban renklerin üstüne bindirir. */
    sezon: 'yaz',
    sezonOtomatik: false,           // true: tarihe göre otomatik (gunSezon)
    sezonlar: {
      yaz: {},
      ilkbahar: { cimA: '#7CCB7D', cimB: '#5DB06A', yaprakA: '#4FB373', yaprakB: '#8AD48C', cicek: '#FF9DC6' },
      sonbahar: { cimA: '#A8B65A', cimB: '#8E9C48', yaprakA: '#E07A2F', yaprakB: '#F2A33C', cicek: '#E4572E' },
      kis: { cimA: '#EEF4F8', cimB: '#D8E5EE', yaprakA: '#3C7D59', yaprakB: '#EAF2F6', toprak: '#9A8F8A', cicek: '#FFFFFF', kar: true }
    },

    /* ---------- bayrak meydanı (köşede küçük kaldırımlı alan, üç direk) ----------
       kose: 'sag' | 'sol' | 'arka' | 'on'  (ekranda adanın hangi köşesi)
       uzat: ada o köşeye doğru bu kadar fayans büyür (tam sayı)
       boyut: meydan kenarı (fayans) · pay: ada kenarından boşluk
       direkler: direk sırası (meydanın içinde ekranda soldan sağa, ortadaki en öndedir);
                 tip: 'tr' Türk bayrağı | 'gs' sarı-kırmızı (yalnız renk, arma/yazı YOK) | 'dgs' stüdyo bayrağı
                 yuk: direk boyu (px) — Türk bayrağı en uzun direkte */
    bayrakAlani: {
      goster: true, kose: 'sag', uzat: 2, boyut: 2.3, pay: 0.35, aralik: 0.95,
      bayrakGenis: 34, bayrakYuk: 22.7,
      yariOran: 0.5,                // yarıya inmiş bayrak: bezin üstü direğin bu oranında (0.5 = orta)
      direkler: [{ tip: 'tr', yuk: 94 }, { tip: 'gs', yuk: 76 }, { tip: 'dgs', yuk: 58 }]
    },
    /* Yarıya indirilen günler (cihaz yerel tarihi, her yıl otomatik): ay 1–12, gün 1–31.
       10 Kasım = Atatürk'ü Anma Günü → üç bayrak da yarıya iner ve sakin durur. */
    yariya: [{ ay: 11, gun: 10 }],
    bayrakRenk: {
      trKirmizi: '#E30A17', trBeyaz: '#FFFFFF',
      gsSari: '#FDB912', gsKirmizi: '#A90432',
      dgsZemin: '#2A2526', dgsAltin: '#FDB912', dgsKirmizi: '#C8102E'
    },

    /* ---------- bayraklar / ayarlar ---------- */
    sahne: {
      darGenislik: 520,             // bu genişlikten dar kapta: yüksek kutu + başlangıç yakınlaştırması
      darOran: 0.78, darZoom: 1.3, genisZoom: 1.1,
      zoomMin: 0.8,                 // sığdırma ölçeğine göre
      zoomMax: 4,
      zoomAdim: 1.4,
      sinirPay: 34,                 // içerik sınırı etrafına boşluk (px)
      enBoyMin: 0.55,               // kutu yüksekliği = genişlik·oran (içeriğe göre sınırlanır)
      enBoyMax: 1.05,
      isciOlcek: 1.35,              // işçi/tamirci çizim ölçeği
      isaretOlcek: 1.4,             // durum işareti ölçeği (sallanan işaret)
      rozetOlcek: 1.15,             // çatı ucundaki durum rozeti ölçeği
      dokunMin: 80,                 // dokunma alanı en az (sahne birimi; ≈44 px'e denk, dar kapta ölçek ≈0,6)
      kamyonOlcek: 1.25
    },
    depolamaAnahtari: 'pp_yerleske_acik',

    /* ---------- yardımcılar (parcalar.js ve yerleske.js kullanır) ---------- */
    ton: ton, karistir: karistir, acik: acik, koyu: koyu,

    seviyeDe: function (n) {
      if (typeof n !== 'number' || !isFinite(n)) return 0;   // 0 = veri yok
      var e = T.seviye.esikler;
      return n < e[0] ? 1 : n < e[1] ? 2 : n < e[2] ? 3 : 4;
    },

    /* Stüdyo seviyesi: abone sayısı (0 = inşaat panosu) */
    studyoSeviye: function (n) {
      if (typeof n !== 'number' || !isFinite(n)) return 0;
      var e = T.studyo.esikler;
      return n < e[0] ? 0 : n < e[1] ? 1 : n < e[2] ? 2 : 3;
    },

    /* Matbaa seviyesi: son 28 günlük tıklama (0 = veri yok → inşaat alanı) */
    matbaaSeviye: function (n) {
      if (typeof n !== 'number' || !isFinite(n)) return 0;
      var e = T.matbaa.esikler;
      return n < e[0] ? 1 : n < e[1] ? 2 : n < e[2] ? 3 : 4;
    },

    /* Çatıya yazılacak kısa ad (catiAd tablosu; yoksa aynen) */
    catiAdi: function (ad) {
      var s = String(ad == null ? '' : ad).trim(), k = s.toLocaleLowerCase('tr-TR');
      return T.catiAd[k] || T.catiAd[s.toLowerCase()] || s;
    },
    /* Yazı genişliği (px) = harf genişlikleri toplamı × boy (+ harf aralığı) */
    yaziGenislik: function (s, boy) {
      var Y = T.yazi, w = 0, i, c;
      s = String(s);
      for (i = 0; i < s.length; i++) {
        c = s.charAt(i);
        w += Y.en[c] != null ? Y.en[c] : (Y.enTaban[c] && Y.en[Y.enTaban[c]] != null ? Y.en[Y.enTaban[c]] : Y.enVarsayilan);
        w += T.cati.harfAralik;
      }
      return w * boy;
    },

    gunduzMu: function (d) {
      var h = (d || new Date()).getHours();
      return h >= T.gunduz.bas && h < T.gunduz.bit;
    },

    gunSezon: function (d) {
      var m = (d || new Date()).getMonth();
      return m >= 2 && m <= 4 ? 'ilkbahar' : m >= 5 && m <= 7 ? 'yaz' : m >= 8 && m <= 10 ? 'sonbahar' : 'kis';
    },

    /* Çözülmüş palet: parcalar bunu alır. gece=true ise renkler geceye doğru kararır,
       durum renkleri (yeşil/amber/kırmızı) ve altın canlı kalır. */
    palet: function (gece, sezon, tarih) {
      var ad = sezon || (T.sezonOtomatik ? T.gunSezon(tarih) : T.sezon);
      var r = {}, k;
      for (k in T.renk) r[k] = T.renk[k];
      var s = T.sezonlar[ad] || {};
      for (k in s) r[k] = s[k];
      var canli = { bayrakRenk: 1, yesil: 1, sari: 1, kirmizi: 1, gri: 1, altin: 1, cevre: 1, etiketZemin: 1, isciRenkleri: 1, cicek: 1, kar: 1, stuRec: 1, stuIsik: 1, stuOynat: 1 };
      var C = { gece: !!gece, sezon: ad, kar: !!r.kar, tema: T };
      var mix = function (h) { return gece ? karistir(h, T.gece.renk, T.gece.karisim) : h; };
      for (k in r) {
        if (k === 'isciRenkleri') C[k] = r[k].map(function (x) { return gece ? karistir(x, T.gece.renk, 0.25) : x; });
        else if (k === 'fabDuvarlar' || k === 'fabCatilar') C[k] = r[k].map(mix);
        else if (typeof r[k] === 'string') C[k] = canli[k] ? r[k] : mix(r[k]);
        else C[k] = r[k];
      }
      /* hazır 3 tonlu takımlar */
      C.tCimA = ton(C.cimA); C.tCimB = ton(C.cimB);
      C.tHqDuvar = ton(C.hqDuvar); C.tHqCati = ton(C.hqCati);
      C.tFabDuvar = ton(C.fabDuvar); C.tFabCati = ton(C.fabCati);
      C.tFabDuvarlar = C.fabDuvarlar.map(ton); C.tFabCatilar = C.fabCatilar.map(ton);
      C.tPlaza = ton(C.plaza);
      C.tMatDuvar = ton(C.matDuvar); C.tMatCati = ton(C.matCati); C.tKagit = ton(C.kagit);
      C.tStuDuvar = ton(C.stuDuvar); C.tStuCati = ton(C.stuCati); C.tStuOynat = ton(C.stuOynat);
      C.tAltin = ton(C.altin); C.tKapi = ton(C.kapi); C.tMetal = ton(C.metal);
      C.tToprak = ton(C.toprak); C.tYol = ton(C.yol); C.tKutu = ton(C.kutu);
      C.pencere = gece ? T.gece.pencere : C.cam;
      C.pencereKenar = gece ? '#C99A2E' : '#8C8179';
      C.isik = T.gece.isik;
      C.gok = gece ? T.gok.gece : T.gok.gunduz;
      C.duman = gece ? karistir(T.renk.duman, T.gece.renk, 0.35) : T.renk.duman;
      return C;
    }
  };

  g.YerleskeTema = T;
  if (typeof module !== 'undefined' && module.exports) module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
