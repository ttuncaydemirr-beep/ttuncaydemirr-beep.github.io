// Demir Games Studio — ortak 3D insan katmanı (K4 Ofis Sokağı + K6 Operasyon Merkezi)
// Three.js r160, ES module. Ayrıntı ve kullanım: BENIOKU.md
//
//   const insan = await insanKur(THREE, { kok: 'panel/ortak3d/insan/', kalite: 'orta', azami: 14 });
//   await insan.yukle();
//   const k = insan.olustur({ rol: 'calisan', hareket: 'yurume', konum: new THREE.Vector3(0,0,0), yon: 0 });
//   k.rotaVer([v1, v2, v3], 1.1, true);
//   // her karede: insan.guncelle(dt, kamera);

import * as OZ_THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from './vendor/jsm/utils/SkeletonUtils.js';
import { MeshoptDecoder } from './vendor/jsm/libs/meshopt_decoder.module.js';
import { modelAl } from './model-al.js';

export const KADINLAR = ['selin', 'aylin', 'zara', 'mei', 'elif', 'leyla', 'nadia', 'ece', 'hana', 'sofia'];
export const HAREKETLER = ['poz', 'yurume', 'bekleme', 'telefon', 'kahve', 'oturup_yazma'];
// v2 kombinleri: '<ad>-k2' / '<ad>-k3' (aynı iskelet ve klipler). Yüklenen her kombin ayrı model gibi kullanılabilir.
export const KOMBINLER = {
  selin: ['selin', 'selin-k2', 'selin-k3'], aylin: ['aylin', 'aylin-k2', 'aylin-k3'], zara: ['zara', 'zara-k2', 'zara-k3'],
  mei: ['mei', 'mei-k2', 'mei-k3'], elif: ['elif', 'elif-k2', 'elif-k3'], leyla: ['leyla', 'leyla-k2'], nadia: ['nadia-k2'], // 'nadia' ana kombini kullanımdan kalktı: kolları eksik
  ece: ['ece', 'ece-k2'], hana: ['hana', 'hana-k2'], sofia: ['sofia', 'sofia-k2'], ceo: ['ceo'],
};
// Pakette bulunan yakın plan modelleri (tam + '-15k'). Diğer kombinlerin yakın plan dosyaları sohbet/ofis-3d-insan dalında durur.
export const YAKIN = ['selin-k2', 'aylin', 'zara-k3', 'mei', 'elif-k3', 'leyla-k2', 'nadia-k2', 'ece-k2', 'hana', 'sofia-k2'];
// Uzaktan görünen kalabalık modelleri: her kombinin '<ad>-uzak' sürümü (tek çizim, ~6 bin üçgen, ~200 kB; bekleme/yurume/oturup_yazma)
export const UZAK = KADINLAR.flatMap((k) => KOMBINLER[k]).map((a) => `${a}-uzak`);
export const uzakMi = (ad) => /-uzak$/.test(ad);
/** Model adından kişi adı: 'selin-k2' -> 'selin', 'selin-k2-uzak' -> 'selin' */
export const kisiAdi = (ad) => String(ad).replace(/-uzak$/, '').replace(/-k\d+$/, '');

const VARIS_HAREKETLERI = ['bekleme', 'telefon', 'kahve', 'bekleme'];

function karistir(dizi, rnd) {
  const a = dizi.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function acıFarki(a, b) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export async function insanKur(THREE, ayar = {}) {
  if (THREE && THREE !== OZ_THREE && THREE.REVISION === OZ_THREE.REVISION && !ayar.sessiz) {
    console.warn('[insan3d] Sahne farklı bir three.js kopyası kullanıyor; tek kopya için panel/ortak3d/vendor/three.module.min.js içe aktarın.');
  }
  THREE = THREE || OZ_THREE;

  const kok = (ayar.kok || 'panel/ortak3d/insan/').replace(/\/?$/, '/');
  const kalite = ayar.kalite === 'yuksek' ? 'yuksek' : 'orta';
  let azami = ayar.azami ?? (kalite === 'yuksek' ? 30 : 14);
  let azamiUzak = ayar.azamiUzak ?? 60; // '-uzak' modeller ayrı sayılır
  const gölgeDüşür = ayar.golge ?? (kalite === 'yuksek');
  const temasGolgesi = ayar.temasGolgesi ?? true;
  // telefonda GPU belleği için: yüz/ten dokusu hariç dokular bu boyuta indirilir (0 = dokunma)
  const dokuSiniri = ayar.dokuSiniri ?? (kalite === 'yuksek' ? 0 : 512);
  const envYogunluk = ayar.envMapIntensity ?? 1.0;
  const malzemeAyar = ayar.malzemeAyar || null; // (malzeme, modelAdi) => void
  let tohum = ayar.tohum ?? Math.floor(Math.random() * 1e9);
  const rnd = () => { // mulberry32
    tohum |= 0; tohum = (tohum + 0x6D2B79F5) | 0;
    let t = Math.imul(tohum ^ (tohum >>> 15), 1 | tohum);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const modeller = new Map(); // ad -> { sahne, klipler: Map, yuruHiz, oturma }
  const karakterler = [];
  const yukleyici = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let kimlikSayac = 0;

  // ---- temas gölgesi (paylaşılan doku + geometri + malzeme)
  let temasGeo = null, temasMat = null;
  if (temasGolgesi) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(0,0,0,0.55)');
    grd.addColorStop(0.45, 'rgba(0,0,0,0.32)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    temasGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    temasMat = new THREE.MeshBasicMaterial({
      map: tx, transparent: true, depthWrite: false, toneMapped: false,
      opacity: gölgeDüşür ? 0.6 : 1.0, polygonOffset: true, polygonOffsetFactor: -2,
    });
  }

  // ---- dağıtıcı: kadınları karışık sırayla verir, tur bitince yeniden karıştırır (art arda aynı kişi gelmez)
  let sira = [], sonVerilen = null;
  function sıradakiKadin(konum) {
    const mevcut = KADINLAR.filter((a) => kombinleri(a).length);
    if (!mevcut.length) throw new Error('[insan3d] Yüklenmiş kadın modeli yok; önce yukle() çağırın.');
    if (!sira.length) {
      sira = karistir(mevcut, rnd);
      if (sira.length > 1 && sira[0] === sonVerilen) sira.push(sira.shift());
    }
    // yakında (6 m) aynı kişi varsa sıradaki uygun kişiyi seç
    let sec = 0;
    if (konum) {
      const yakin = new Set(karakterler.filter((k) => k.nesne.position.distanceToSquared(konum) < 36).map((k) => k.kisi));
      const i = sira.findIndex((a) => !yakin.has(a));
      if (i > 0) sec = i;
    }
    sonVerilen = sira.splice(sec, 1)[0];
    // kişinin yüklenmiş kombinlerinden, sahnede en az kullanılanı
    const ks = kombinleri(sonVerilen);
    const say = (a) => karakterler.filter((k) => k.ad === a).length;
    const enAz = Math.min(...ks.map(say));
    const aday = ks.filter((a) => say(a) === enAz);
    return aday[Math.floor(rnd() * aday.length)];
  }
  function kombinleri(kisi) { return (KOMBINLER[kisi] || [kisi]).filter((a) => modeller.has(a)); }

  function dokuKucult(tex, sinir) {
    const img = tex && tex.image;
    if (!img || !(img.width > sinir)) return;
    const o = sinir / Math.max(img.width, img.height);
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * o); c.height = Math.round(img.height * o);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    if (img.close) img.close(); // ImageBitmap belleğini bırak
    tex.image = c;
    tex.needsUpdate = true;
  }

  function modeliHazirla(ad, gltf) {
    const sahne = gltf.scene;
    const malzemeler = new Set();
    sahne.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = gölgeDüşür && !/aksesuar/.test(o.parent?.name || o.name);
      o.receiveShadow = false;
      if (o.isSkinnedMesh) o.frustumCulled = false; // görünürlüğü katman kendisi yönetir
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach((m) => malzemeler.add(m));
    });
    for (const m of malzemeler) {
      m.envMapIntensity = envYogunluk;
      // ten: biraz daha yumuşak yansıma (plastik görünmesin)
      if (/Human\.body/.test(m.name)) { m.roughness = Math.max(m.roughness, 0.55); }
      if (m.alphaMode === 'MASK' || m.alphaTest > 0) { m.alphaToCoverage = true; }
      if (dokuSiniri > 0 && !/Human\.body|ten_yuz|goz_|uzak_/.test(m.name)) {
        ['map', 'normalMap', 'roughnessMap', 'metalnessMap'].forEach((k) => m[k] && dokuKucult(m[k], dokuSiniri));
      }
      if (malzemeAyar) malzemeAyar(m, ad);
    }
    const klipler = new Map(gltf.animations.map((k) => [k.name, k]));
    const kayit = { ad, sahne, klipler, yuruHiz: 1.1, oturma: null, malzemeler };
    olcumYap(kayit);
    return kayit;
  }

  // Yerinde yürüme klibinden doğal yürüme hızını ve oturma kalça yerini ölç.
  function olcumYap(kayit) {
    try {
      const kopya = SkeletonUtils.clone(kayit.sahne);
      const mx = new THREE.AnimationMixer(kopya);
      // GLTFLoader düğüm adlarındaki noktayı siler: 'foot.L' -> 'footL'
      const bul = (a) => kopya.getObjectByName(a) || kopya.getObjectByName(a.replace(/\./g, ''));
      const ayakL = bul('foot.L');
      const ayakR = bul('foot.R');
      const kalca = kopya.getObjectByName('root');
      const v = new THREE.Vector3();
      const yk = kayit.klipler.get('yurume');
      if (yk && ayakL && ayakR) {
        const a = mx.clipAction(yk).play();
        let minL = 1e9, maxL = -1e9, minR = 1e9, maxR = -1e9;
        const N = 48;
        for (let i = 0; i < N; i++) {
          a.time = (i / N) * yk.duration; mx.update(0); kopya.updateMatrixWorld(true);
          ayakL.getWorldPosition(v); minL = Math.min(minL, v.z); maxL = Math.max(maxL, v.z);
          ayakR.getWorldPosition(v); minR = Math.min(minR, v.z); maxR = Math.max(maxR, v.z);
        }
        // durus (yere basma) evresinde ayak gövdeye göre adım boyu kadar geri kayar; yarım döngüde bir adım.
        const adim = ((maxL - minL) + (maxR - minR)) / 2;
        const hiz = adim / (yk.duration / 2);
        if (hiz > 0.4 && hiz < 2.5) kayit.yuruHiz = hiz;
        kayit.adimOlcum = { adim, hiz };
        a.stop();
      }
      const ok = kayit.klipler.get('oturup_yazma');
      if (ok && kalca) {
        const a = mx.clipAction(ok).play(); a.time = 0; mx.update(0); kopya.updateMatrixWorld(true);
        kalca.getWorldPosition(v);
        const kalcaPos = v.clone();
        let onAyak = 0;
        if (ayakL) { ayakL.getWorldPosition(v); onAyak = v.z; }
        kayit.oturma = { kalcaY: kalcaPos.y, kalcaZ: kalcaPos.z, ayakZ: onAyak };
        a.stop();
      }
      mx.uncacheRoot(kopya);
    } catch (e) { console.warn('[insan3d] ölçüm yapılamadı', kayit.ad, e); }
  }

  function dosyaAdi(ad) { return kok + (uzakMi(ad) ? `${ad}.glb` : kalite === 'yuksek' ? `${ad}.glb` : `${ad}-15k.glb`); }

  async function yukle(adlar = [...YAKIN, 'ceo'], { esZamanli = 2, ilerleme = null } = {}) {
    const bekleyen = adlar.filter((a) => !modeller.has(a));
    let biten = 0;
    const hatalar = [];
    const isci = async () => {
      while (bekleyen.length) {
        const ad = bekleyen.shift();
        try {
          const gltf = await yukleyici.parseAsync(await modelAl(dosyaAdi(ad)), kok);
          modeller.set(ad, modeliHazirla(ad, gltf));
        } catch (e) { hatalar.push(ad); console.warn('[insan3d] yüklenemedi:', ad, e); }
        biten++;
        if (ilerleme) ilerleme(biten, adlar.length, ad);
      }
    };
    await Promise.all(Array.from({ length: Math.max(1, esZamanli) }, isci));
    if (![...modeller.keys()].some((a) => KADINLAR.includes(kisiAdi(a)))) throw new Error('[insan3d] hiçbir karakter yüklenemedi');
    return { yuklenen: [...modeller.keys()], hatalar };
  }

  // ------------------------------------------------------------ Karakter
  function olustur({ ad, kombin, rol = 'calisan', hareket = 'bekleme', konum, yon = 0, olcek = 1, temasli = true } = {}) {
    if (!ad) ad = rol === 'ceo' ? 'ceo' : sıradakiKadin(konum);
    // 'selin' + kombin 2 -> 'selin-k2'; kişi adı verilip ana kombin yüklenmemişse yüklü ilk kombin
    if (kombin && kombin > 1) ad = `${kisiAdi(ad)}-k${kombin}`;
    if (!modeller.has(ad) && KOMBINLER[ad]) ad = kombinleri(ad)[0] || ad;
    const kayit = modeller.get(ad);
    if (!kayit) throw new Error(`[insan3d] "${ad}" yüklenmemiş`);

    const nesne = new THREE.Group();
    nesne.name = `insan_${ad}_${kimlikSayac}`;
    const govde = SkeletonUtils.clone(kayit.sahne);
    // aynı deriye bağlı parçalar tek iskeleti paylaşsın (parça başına ayrı kemik dokusu ve hesabı olmasın)
    const iskeletler = new Map();
    govde.traverse((o) => {
      if (!o.isSkinnedMesh) return;
      const v = iskeletler.get(o.skeleton.boneInverses);
      if (v) o.skeleton = v; else iskeletler.set(o.skeleton.boneInverses, o.skeleton);
    });
    govde.scale.setScalar(olcek);
    nesne.add(govde);
    let temas = null;
    if (temasMat && temasli) {
      temas = new THREE.Mesh(temasGeo, temasMat);
      temas.scale.set(0.75 * olcek, 1, 0.75 * olcek);
      temas.position.y = 0.004;
      temas.renderOrder = -1;
      nesne.add(temas);
    }
    if (konum) nesne.position.copy(konum);
    nesne.rotation.y = yon;

    const mixer = new THREE.AnimationMixer(govde);
    const eylemler = new Map();
    const eylem = (adi) => {
      if (!eylemler.has(adi)) {
        const k = kayit.klipler.get(adi);
        if (!k) return null;
        const a = mixer.clipAction(k);
        a.setLoop(THREE.LoopRepeat, Infinity);
        eylemler.set(adi, a);
      }
      return eylemler.get(adi);
    };

    const k = {
      kimlik: kimlikSayac++,
      ad, kisi: kisiAdi(ad), uzak: uzakMi(ad), rol, nesne, mixer,
      oncelik: rnd(),
      hareket: null,
      aktif: null,
      rota: null, rotaIdx: 0, hiz: 1.1, dongu: false, varinca: null,
      anlikHiz: 0, bekliyor: 0, yanKayma: 0,
      yonHedef: yon,
      birikim: 0, kare: Math.floor(rnd() * 4),
      gorunur: true, ilkPoz: true,
      oturma: kayit.oturma, yuruHiz: kayit.yuruHiz,

      hareketAyarla(adi, gecisSn = 0.35) {
        if (!HAREKETLER.includes(adi)) { console.warn('[insan3d] bilinmeyen hareket', adi); return this; }
        this.hareket = adi;
        this._oynat(adi, gecisSn);
        return this;
      },
      _oynat(adi, gecisSn) {
        const yeni = eylem(adi) || eylem('bekleme');
        if (!yeni || yeni === this.aktif) return;
        yeni.reset();
        yeni.time = rnd() * yeni.getClip().duration; // faz kayması
        yeni.timeScale = adi === 'yurume' ? this._yuruOlcek() : 0.92 + rnd() * 0.16;
        yeni.setEffectiveWeight(1);
        yeni.play();
        if (this.aktif && gecisSn > 0) this.aktif.crossFadeTo(yeni, gecisSn, false);
        else if (this.aktif) this.aktif.stop();
        this.aktif = yeni;
      },
      _yuruOlcek() {
        const s = (this.anlikHiz > 0.05 ? this.anlikHiz : this.hiz) / this.yuruHiz;
        return Math.min(1.6, Math.max(0.55, s));
      },
      rotaVer(noktalar, hiz = 1.1, dongu = false, secenek = {}) {
        if (!noktalar || noktalar.length < 1) return this;
        this.rota = noktalar.map((p) => new THREE.Vector3(p.x, p.y ?? 0, p.z));
        this.hiz = hiz;
        this.dongu = !!dongu;
        this.varinca = secenek.varinca || null; // 'bekleme'|'telefon'|'kahve'|... ya da fonksiyon(k)
        // en yakın noktadan başla
        let en = 0, d = Infinity;
        this.rota.forEach((p, i) => { const q = p.distanceToSquared(nesne.position); if (q < d) { d = q; en = i; } });
        this.rotaIdx = secenek.bastan ? 0 : en;
        if (this.rota.length > 1 && d < 0.04) this.rotaIdx = (en + 1) % this.rota.length;
        this.bekliyor = 0;
        this.hareketAyarla('yurume', 0.3);
        return this;
      },
      dur(adi = 'bekleme') {
        this.rota = null; this.anlikHiz = 0;
        this.hareketAyarla(adi, 0.4);
        return this;
      },
      yokEt() {
        mixer.stopAllAction();
        mixer.uncacheRoot(govde);
        iskeletler.forEach((s) => s.dispose());
        nesne.parent && nesne.parent.remove(nesne);
        const i = karakterler.indexOf(this);
        if (i >= 0) karakterler.splice(i, 1);
      },
    };
    k.hareketAyarla(hareket, 0);
    karakterler.push(k);
    return k;
  }

  // ------------------------------------------------------------ hareket + kaçınma
  const _v = new THREE.Vector3(), _ileri = new THREE.Vector3(), _fark = new THREE.Vector3();
  const YARICAP = 0.36;      // bir kişinin kapladığı yarıçap (m)
  const BAKIS = 1.3;         // önünü kontrol ettiği mesafe (m)
  const DONUS_HIZI = 3.2;    // rad/sn

  // konumlar yerel: yalnız aynı gruptaki ve aynı kattaki kişiler birbirine engel sayılır
  const ayniYer = (a, b) => a.nesne.parent === b.nesne.parent && Math.abs(a.nesne.position.y - b.nesne.position.y) < 1;
  function rotaAdimi(k, dt) {
    const p = k.nesne.position;
    const hedef = k.rota[k.rotaIdx];
    _fark.set(hedef.x - p.x, 0, hedef.z - p.z);
    const mesafe = _fark.length();
    const sonNokta = !k.dongu && k.rotaIdx === k.rota.length - 1;
    // köşeyi yumuşak almak için hedefe yaklaşınca sıradaki noktaya geç
    const esik = sonNokta ? 0.12 : Math.min(0.7, 0.25 + k.hiz * 0.35);
    if (mesafe < esik) {
      if (sonNokta) {
        const v = typeof k.varinca === 'function' ? k.varinca(k) : k.varinca;
        k.rota = null; k.anlikHiz = 0;
        if (v !== false) k.hareketAyarla(v || VARIS_HAREKETLERI[Math.floor(rnd() * VARIS_HAREKETLERI.length)], 0.45);
        return;
      }
      k.rotaIdx = (k.rotaIdx + 1) % k.rota.length;
      return rotaAdimi(k, dt);
    }
    let istenenYon = Math.atan2(_fark.x, _fark.z);

    // --- karşılıklı kaçınma
    _ileri.set(Math.sin(k.nesne.rotation.y), 0, Math.cos(k.nesne.rotation.y));
    let engel = null, engelOnde = Infinity, yanaKac = 0;
    for (const o of karakterler) {
      if (o === k || !o.nesne.parent || !ayniYer(o, k)) continue;
      _v.set(o.nesne.position.x - p.x, 0, o.nesne.position.z - p.z);
      const d2 = _v.lengthSq();
      if (d2 > BAKIS * BAKIS) continue;
      const onde = _v.dot(_ileri);
      const yan = _ileri.x * _v.z - _ileri.z * _v.x; // + : sağ tarafta
      if (onde > 0 && Math.abs(yan) < YARICAP * 2.1 && onde < engelOnde) {
        engel = o; engelOnde = onde; yanaKac = yan;
      }
    }
    let hizHedef = k.hiz;
    if (sonNokta) hizHedef = Math.min(hizHedef, 0.35 + mesafe * 1.2);
    k.yanKayma *= Math.pow(0.2, dt);
    if (engel) {
      const karsiYurur = !!engel.rota && engel.anlikHiz > 0.1;
      const c = Math.cos(engel.nesne.rotation.y - k.nesne.rotation.y);
      const ayniYon = karsiYurur && c > 0.3;      // öndeki aynı yöne gidiyor: arkasında yavaşla
      const capraz = karsiYurur && Math.abs(c) <= 0.3; // yolları kesişiyor: önceliği düşük olan bekler
      const yavasOnde = ayniYon && engel.anlikHiz < k.hiz * 0.85 && engelOnde > YARICAP * 2.2;
      if (ayniYon && !yavasOnde) {
        hizHedef = Math.min(hizHedef, engelOnde < YARICAP * 2.6 ? engel.anlikHiz * 0.6 : engel.anlikHiz);
        k.bekliyor = engelOnde < YARICAP * 2.3 ? k.bekliyor + dt : 0;
      } else if (capraz && engel.oncelik > k.oncelik && k.bekliyor < 4) {
        hizHedef = engelOnde < YARICAP * 3.2 ? 0 : hizHedef * 0.5;
        k.bekliyor += dt;
      } else {
        // karşıdan gelen, duran ya da yavaş öndeki (sollama): yana kay (karşıdan gelende ikisi de sağına)
        const taraf = (karsiYurur && c < -0.3) ? -1 : (yanaKac >= 0 ? 1 : -1); // + yön = sola dönüş
        const guc = 1 - Math.min(1, engelOnde / BAKIS);
        k.yanKayma = Math.max(-1.0, Math.min(1.0, k.yanKayma + taraf * guc * 3.0 * dt));
        hizHedef *= 0.6 + 0.4 * (1 - guc);
        k.bekliyor = Math.max(0, k.bekliyor - dt);
      }
    } else {
      k.bekliyor = Math.max(0, k.bekliyor - dt * 2);
    }
    istenenYon += k.yanKayma;

    // yumuşak dönüş
    const fark = acıFarki(k.nesne.rotation.y, istenenYon);
    const adim = Math.sign(fark) * Math.min(Math.abs(fark), DONUS_HIZI * dt);
    k.nesne.rotation.y += adim;
    // keskin dönüşte yavaşla
    hizHedef *= 1 - Math.min(0.6, Math.abs(fark) / Math.PI);
    k.anlikHiz += (hizHedef - k.anlikHiz) * Math.min(1, dt * 4);
    if (k.anlikHiz < 0.02 && hizHedef === 0) k.anlikHiz = 0;

    p.x += Math.sin(k.nesne.rotation.y) * k.anlikHiz * dt;
    p.z += Math.cos(k.nesne.rotation.y) * k.anlikHiz * dt;
    if (hedef.y !== undefined) p.y += (hedef.y - p.y) * Math.min(1, dt * 3);

    // animasyon: dururken bekleme, yürürken yürüme (adım hızına uygun)
    if (k.anlikHiz < 0.08 && k.bekliyor > 0.25) { if (k.aktif !== k._bekEylem()) k._oynat('bekleme', 0.3); }
    else if (k.anlikHiz > 0.12) {
      if (k.hareket !== 'yurume' || k.aktif !== k._yurEylem()) { k.hareket = 'yurume'; k._oynat('yurume', 0.3); }
      k.aktif.timeScale = k._yuruOlcek();
    }
  }

  // sert ayrılma: kimse kimsenin içinden geçmesin (yalnız yürüyenler itilir)
  function ayir() {
    const n = karakterler.length;
    for (let i = 0; i < n; i++) {
      const a = karakterler[i];
      if (!a.rota) continue;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const b = karakterler[j];
        if (!ayniYer(a, b)) continue;
        const dx = a.nesne.position.x - b.nesne.position.x, dz = a.nesne.position.z - b.nesne.position.z;
        const d2 = dx * dx + dz * dz, min = YARICAP * 2 * 0.85;
        if (d2 < min * min && d2 > 1e-8) {
          const d = Math.sqrt(d2), it = (min - d) * (b.rota ? 0.5 : 1);
          a.nesne.position.x += (dx / d) * it; a.nesne.position.z += (dz / d) * it;
        }
      }
    }
  }

  const frustum = new THREE.Frustum(), _m = new THREE.Matrix4(), _kure = new THREE.Sphere(), _kam = new THREE.Vector3();
  let kareNo = 0;
  const istatistik = { toplam: 0, gorunur: 0, guncellenen: 0 };

  function guncelle(dt, kamera) {
    dt = Math.min(Math.max(dt || 0, 0), 0.1);
    kareNo++;
    for (const k of karakterler) {
      // kısa eylem yardımcıları
      if (!k._bekEylem) {
        k._bekEylem = () => k.mixer.existingAction(modeller.get(k.ad).klipler.get('bekleme'));
        k._yurEylem = () => k.mixer.existingAction(modeller.get(k.ad).klipler.get('yurume'));
      }
      if (k.rota && dt > 0) rotaAdimi(k, dt);
    }
    if (dt > 0) ayir();

    // görünürlük: frustum + en yakın `azami` kişi
    let liste = karakterler;
    if (kamera) {
      kamera.updateMatrixWorld();
      _m.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(_m);
      kamera.getWorldPosition(_kam);
      for (const k of karakterler) {
        k.nesne.updateWorldMatrix(true, false);
        _kure.center.setFromMatrixPosition(k.nesne.matrixWorld); _kure.center.y += 0.9;
        _kure.radius = 1.1;
        k._kamUzak = _kure.center.distanceTo(_kam);
        k._icinde = frustum.intersectsSphere(_kure);
      }
      liste = karakterler.filter((k) => k._icinde).sort((a, b) => a._kamUzak - b._kamUzak);
      const izinli = new Set([...liste.filter((k) => !k.uzak).slice(0, azami), ...liste.filter((k) => k.uzak).slice(0, azamiUzak)]);
      for (const k of karakterler) k.gorunur = izinli.has(k);
    }
    istatistik.toplam = karakterler.length; istatistik.gorunur = 0; istatistik.guncellenen = 0;
    for (const k of karakterler) {
      k.nesne.visible = k.gorunur;
      if (!k.gorunur && !k.ilkPoz) continue; // görüş dışı: animasyon duraklar
      istatistik.gorunur += k.gorunur ? 1 : 0;
      k.birikim += dt;
      // uzaktakiler seyrek güncellenir
      const u = k._kamUzak ?? 0;
      const aralik = u < 9 ? 1 : u < 16 ? 2 : k.uzak && !k.rota ? 6 : u < 26 ? 3 : 5;
      if (k.ilkPoz || (kareNo + k.kare) % aralik === 0) {
        k.mixer.update(k.birikim);
        k.birikim = 0; k.ilkPoz = false;
        istatistik.guncellenen++;
      }
    }
  }

  function yokEt() {
    for (const k of karakterler.slice()) k.yokEt();
    for (const kayit of modeller.values()) {
      kayit.sahne.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
      for (const m of kayit.malzemeler) {
        for (const key of Object.keys(m)) { const t = m[key]; if (t && t.isTexture) t.dispose(); }
        m.dispose();
      }
    }
    modeller.clear();
    if (temasMat) { temasMat.map.dispose(); temasMat.dispose(); temasGeo.dispose(); }
  }

  return {
    kalite,
    yukle,
    olustur,
    guncelle,
    yokEt,
    get karakterler() { return karakterler.slice(); },
    get istatistik() { return { ...istatistik }; },
    set azami(n) { azami = n; },
    get azami() { return azami; },
    set azamiUzak(n) { azamiUzak = n; },
    get azamiUzak() { return azamiUzak; },
    /** Oturma ölçüsü: sandalye/masa yerleştirmek için (model köküne göre metre). */
    oturmaBilgisi(ad) {
      if (ad && modeller.get(ad)?.oturma) return modeller.get(ad).oturma;
      for (const m of modeller.values()) if (m.oturma && m.ad !== 'ceo') return m.oturma;
      return null;
    },
    yuklenenler() { return [...modeller.keys()]; },
  };
}
