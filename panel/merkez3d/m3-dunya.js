/* =====================================================================
   K6 Operasyon Merkezi — DÜNYA (salon, canlı ekran, ekip masaları, CEO köprüsü,
   proje odaları, Boğaz). Odalar veriden dizilir; yatay ve dikey yerleşim ayrı.
   ===================================================================== */
import * as T from '../ortak3d/vendor/three.module.min.js';
import { FONT, FONT2, fN, fPara, fKisa, upTR, istanbul, P, G, kokBirlestir, tuval, rr, sigdir, oyunCiz, hexCss, appRenk } from './m3-ortak.js';

const OTUR_K = [1, 2, 8, 11, 12, 14, 15, 3, 13, 21, 23, 16, 17, 18, 5, 24, 26];

export function dunyaKur(ctx) {
  const { scene, MZ, O, ortak, yuksek, dikey, V, DT, tex, insanMat, yakin, ANISO } = ctx;
  const dunya = new T.Group(); scene.add(dunya);
  const DYN = { yer: [], figur: [], yuruyen: [], konfeti: [], lamba: [], bayrak: [], kurye: null, asansor: null, tekn: [], kayit: [], ticker: null, huzme: [], aoGizle: [], marti: [], sunucu: [] };
  const ISIK = {}, hitler = [], ledOn = new Map();
  let figSay = 0;

  /* --- örgü yardımcıları --- */
  const M = (geo, mat, p, x, y, z, sx = 1, sy = 1, sz = 1, golge = true) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = golge; m.receiveShadow = true; p.add(m); return m; };
  const B = (p, x, y, z, w, h, d, mat, golge = true) => M(G.box, mat, p, x, y, z, w, h, d, golge);
  const S = (p, x, y, z, rx, ry, rz, mat, golge = true) => M(Math.max(rx, ry, rz) < .07 ? G.sphL : G.sph, mat, p, x, y, z, rx, ry, rz, golge);
  const C = (p, x, y, z, r, h, mat, golge = true) => M(r < .06 ? G.cylL : G.cyl, mat, p, x, y, z, r, h, r, golge);
  const grup = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const duzlem = (p, w, h, t, x, y, z, ry = 0, opt = {}) => {
    const m = new T.MeshBasicMaterial({ map: t, transparent: !!opt.saydam, side: opt.cift ? T.DoubleSide : T.FrontSide, depthWrite: !opt.saydam, color: opt.renk || 0xffffff });
    if (opt.katki) { m.blending = T.AdditiveBlending; m.transparent = true; m.depthWrite = false; }
    MZ.ekle(m); const a = new T.Mesh(new T.PlaneGeometry(w, h), m); a.position.set(x, y, z); a.rotation.y = ry; p.add(a); a.userData.dyn = 1; a.userData.kendiGeo = 1; if (opt.katki || opt.saydam) DYN.aoGizle.push(a); return a;
  };
  const hit = (p, x, y, z, w, h, d, bilgi) => { const m = new T.Mesh(G.box, hitMat); m.position.set(x, y, z); m.scale.set(w, h, d); m.visible = false; m.userData.dyn = 1; m.userData.bilgi = bilgi; p.add(m); hitler.push(m); return m; };
  const hitMat = MZ.ekle(new T.MeshBasicMaterial());
  function tabelaTex(yazi, alt, opt = {}) {
    const w = opt.w || 1024, h = opt.h || 200, c = tuval(w, h), x = c.getContext('2d');
    x.fillStyle = opt.zemin || '#1b1618'; rr(x, 4, 4, w - 8, h - 8, 18); x.fill();
    x.strokeStyle = opt.kenar || 'rgba(216,120,130,.85)'; x.lineWidth = 6; x.stroke();
    x.fillStyle = opt.renk || '#fff1e2'; x.textAlign = 'center'; x.textBaseline = 'middle';
    sigdir(x, yazi, w - 70, opt.px || Math.round(h * (alt ? .4 : .52)), '700'); x.fillText(yazi, w / 2, alt ? h * .4 : h * .53);
    if (alt) { x.fillStyle = opt.altRenk || '#e7c6b4'; sigdir(x, alt, w - 80, Math.round(h * .2), '600', FONT2); x.fillText(alt, w / 2, h * .76); }
    return tex(c);
  }

  /* --- malzemeler --- */
  const tanim = (ad, o, olcek) => MZ.dokuTanim(ad, new T.MeshStandardMaterial(Object.assign({ side: T.DoubleSide }, o)), olcek);
  tanim('ahsap', { map: DT.ahsap, normalMap: V.n.cizgi, normalScale: new T.Vector2(.3, .3), roughness: .46 }, .8);
  tanim('tas', { map: DT.tas, roughness: yuksek ? .34 : .3, metalness: 0, envMapIntensity: yuksek ? .14 : .16 }, .28);
  tanim('hali', { map: DT.hali, normalMap: V.n.puruz, normalScale: new T.Vector2(.9, .9), roughness: 1 }, 1.4);
  tanim('kumas', { map: DT.hali, normalMap: V.n.kumas, normalScale: new T.Vector2(.8, .8), roughness: .92 }, 3.2);
  tanim('deri', { normalMap: V.n.puruz, normalScale: new T.Vector2(.22, .22), roughness: .4 }, 6);
  tanim('metal', { normalMap: V.n.cizgi, normalScale: new T.Vector2(.18, .18), roughness: .34, metalness: 1 }, 2.5);
  tanim('cita', { map: DT.cita, roughness: .62 }, .9);
  const dk = (ad, hex) => MZ.dk(ad, hex);
  const mGrafit = MZ.renk(P.grafit, .86), mGrafit2 = MZ.renk(P.grafit2, .72), mSiyah = MZ.renk(P.siyah, .5), mSiyahP = MZ.renk(0x0e0c0d, .22), mKrem = MZ.renk(P.krem, .7);
  const mAhsap = dk('ahsap', 0xa87650), mAhsapA = dk('ahsap', 0xd2a878), mAhsapK = dk('ahsap', 0x6a4630), mCita = dk('cita', 0x8a6a52), mCitaK = dk('cita', 0x4a4042);
  const mMetal = dk('metal', 0xb0a8a4), mMetalK = dk('metal', 0x4a4446), mAltin = MZ.renk(P.altin, .24, 1), mBordoH = dk('hali', 0x7a1f30), mBordoK = dk('hali', 0x561526), mDeri = dk('deri', 0x1c1819), mDeriB = dk('deri', 0x6e1c2c), mTas = dk('tas', 0x4a4245);
  const camT = DT.cam;
  const mCam = MZ.ekle(new T.MeshStandardMaterial({ color: 0x8a8484, emissive: 0xffffff, emissiveMap: camT, emissiveIntensity: .5, transparent: true, opacity: .14, roughness: .1, metalness: 0, envMapIntensity: .5, depthWrite: false, side: T.DoubleSide })); mCam.userData.birles = 1; mCam.userData.cam = 1;
  const mLamba = MZ.ekle(new T.MeshStandardMaterial({ color: 0xfff2dd, emissive: 0xffd9ae, emissiveIntensity: 3, roughness: .4 })); mLamba.userData.birles = 1; ISIK.lambaMat = mLamba;
  const mLed = MZ.ekle(new T.MeshStandardMaterial({ color: 0x2a1014, emissive: 0xff8a7a, emissiveIntensity: 2.4, roughness: .4 })); mLed.userData.birles = 1; ISIK.ledMat = mLed;
  const ledRenk = hex => { const m = MZ.ekle(new T.MeshStandardMaterial({ color: 0x141012, emissive: hex, emissiveIntensity: 2.2, roughness: .4 })); m.userData.birles = 1; return m; };
  /* monitör görüntüleri: 2×2 atlas (kod, grafik, oyun, tasarım) */
  const monT = (() => {
    const c = tuval(512, 320), x = c.getContext('2d');
    const kare = (ox, oy, tur) => { const w = 256, h = 160; x.save(); x.translate(ox, oy); x.fillStyle = '#17141a'; x.fillRect(0, 0, w, h); x.fillStyle = '#6e1c2c'; x.fillRect(0, 0, w, 14);
      if (tur === 0) { x.fillStyle = '#221e26'; x.fillRect(0, 14, 46, h); const r = ['#e8a06a', '#8fd0a8', '#e9d7c3', '#d88aa8', '#c9b46a']; for (let i = 0; i < 13; i++) { let px = 56 + (i % 4 === 1 ? 14 : i % 4 === 2 ? 28 : 0); for (let k = 0; k < 2 + (i * 7) % 4; k++) { const l = 14 + ((i * 13 + k * 29) % 46); x.fillStyle = r[(i + k * 2) % 5]; x.fillRect(px, 24 + i * 10, l, 4); px += l + 6; } } }
      else if (tur === 1) { const r = ['#e8742a', '#3fae6e', '#c8648a', '#d8a640']; for (let i = 0; i < 7; i++) { x.fillStyle = r[i % 4]; const bh = 20 + (i * 37) % 70; x.fillRect(22 + i * 31, 140 - bh, 20, bh); } x.strokeStyle = '#9ad0c8'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 9; i++) x.lineTo(16 + i * 28, 74 - Math.sin(i * 1.1) * 18 - i * 4); x.stroke(); }
      else if (tur === 2) { oyunCiz(x, 8, 20, 240, 134, O.apps.length ? O.apps[0].ad : 'Oyun', O.apps.length ? appRenk(O.apps[0]) : null); }
      else { x.fillStyle = '#f2e6d4'; x.fillRect(12, 24, 150, 124); const r = ['#7a1f33', '#e8742a', '#2c5a3f', '#d8a640', '#c8648a']; for (let i = 0; i < 5; i++) { x.fillStyle = r[i]; x.beginPath(); x.arc(40 + i * 24, 60 + (i % 2) * 40, 16, 0, 7); x.fill(); } x.fillStyle = '#2a2730'; x.fillRect(172, 24, 72, 124); for (let i = 0; i < 5; i++) { x.fillStyle = r[i]; x.fillRect(180, 34 + i * 22, 56, 12); } }
      x.restore(); };
    kare(0, 0, 0); kare(256, 0, 1); kare(0, 160, 2); kare(256, 160, 3); return tex(c);
  })();
  const mEkran = MZ.ekle(new T.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: monT, emissiveIntensity: 1.25, roughness: .25 })); mEkran.userData.birles = 1;
  const monGeo = [0, 1, 2, 3].map(i => { const g = new T.PlaneGeometry(1, 1), u = g.attributes.uv, ox = (i % 2) * .5, oy = i < 2 ? .5 : 0; for (let k = 0; k < u.count; k++) u.setXY(k, ox + u.getX(k) * .5, oy + u.getY(k) * .5); return g; });
  DYN.ozelGeo = monGeo.slice();
  const monitor = (p, x, y, z, ry, tur, w = .52) => { const g = grup(p, x, y, z); g.rotation.y = ry; B(g, 0, 0, -.012, w, w * .6, .022, mSiyahP, false); M(monGeo[tur % 4], mEkran, g, 0, 0, .0005, w - .03, w * .6 - .03, 1, false); B(g, 0, -w * .36, -.03, .035, .16, .03, mMetalK, false); B(g, 0, -w * .42 - .02, -.03, .2, .012, .14, mMetalK, false); return g; };

  const yikaT = (() => { const c = tuval(64, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#999'); g.addColorStop(.7, '#222'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 64, 256); const h = x.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,.75)'); h.addColorStop(.2, 'rgba(0,0,0,0)'); h.addColorStop(.8, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,.75)'); x.fillStyle = h; x.fillRect(0, 0, 64, 256); return tex(c); })();
  /* --- figür --- */
  function kisi(p, o = {}) { // yalnız yer işareti: gerçek 3D çalışanları m3-insan.js (ortak3d/insan3d) bu işaretlere yerleştirir
    const kok = new T.Group(); kok.position.set(o.x || 0, o.y || 0, o.z || 0); kok.rotation.y = o.ry || 0; kok.userData.dyn = 1; kok.name = 'kisiYeri';
    p.add(kok); const f = { kok, hal: o.hal || 'ayakta', ceo: !!o.ceo, ebeveyn: p, sira: figSay++, o }; DYN.yer.push(f); return f;
  }

  /* --- mobilya --- */
  function koltuk(p, x, y, z, ry, renk) { // ergonomik çalışma koltuğu
    const g = grup(p, x, y, z); g.rotation.y = ry; const d = renk ? dk('deri', renk) : mDeri;
    for (let i = 0; i < 5; i++) { const a = i * 1.2566, b = B(g, Math.cos(a) * .15, .035, Math.sin(a) * .15, .3, .025, .04, mMetalK, false); b.rotation.y = -a; }
    C(g, 0, .24, 0, .028, .4, mMetal, false); B(g, 0, .47, 0, .46, .1, .45, d); const s = B(g, 0, .78, .215, .42, .56, .05, d); s.rotation.x = .1; B(g, 0, 1.1, .25, .26, .13, .05, d, false);
    for (const k of [-1, 1]) { B(g, k * .245, .6, .02, .04, .03, .26, mSiyahP, false); B(g, k * .245, .52, .08, .025, .14, .025, mMetalK, false); }
    return g;
  }
  function bitki(p, x, y, z, s = 1, tur = 0) {
    const g = grup(p, x, y, z); g.scale.setScalar(s);
    C(g, 0, .2, 0, .17, .4, tur ? MZ.renk(0xe9e1d6, .5) : MZ.renk(0x2e2829, .55)); C(g, 0, .4, 0, .15, .02, MZ.renk(0x3a2a20, .95), false);
    const yap = [0x3f6b3e, 0x2f5a35, 0x557a42, 0x466f3a];
    for (let i = 0; i < 12; i++) { const a = i * 2.39996, l = M(G.yaprak, MZ.renk(yap[i % 4], .62), g, Math.cos(a) * .04, .38 + (i % 4) * .05, Math.sin(a) * .04, .16 + (i % 3) * .05, .55 + (i % 5) * .13, .3, i % 2 === 0); l.rotation.set(-.35 - (i % 4) * .22, a, 0, 'YXZ'); }
    return g;
  }
  function kanepe(p, x, y, z, ry, renk, w = 2) {
    const g = grup(p, x, y, z); g.rotation.y = ry; const k = dk('kumas', renk);
    B(g, 0, .24, 0, w, .28, .82, k); B(g, 0, .57, -.34, w, .5, .2, k); for (const s of [-1, 1]) B(g, s * (w / 2 - .09), .44, 0, .18, .42, .82, k);
    for (let i = 0; i < Math.round(w); i++) B(g, -w / 2 + .3 + (i + .5) * (w - .6) / Math.round(w), .43, .04, (w - .7) / Math.round(w), .12, .6, dk('kumas', renk + 0x0a0808));
    for (const s of [-1, 1]) for (const t of [-1, 1]) C(g, s * (w / 2 - .12), .05, t * .32, .025, .1, mMetal, false);
    return g;
  }
  function sehpa(p, x, y, z, r = .42) { const g = grup(p, x, y, z); C(g, 0, .36, 0, r, .035, mAhsapK); C(g, 0, .18, 0, .03, .34, mMetal, false); C(g, 0, .015, 0, r * .6, .02, mMetal, false); return g; }
  function raf(p, x, y, z, w, h, ry, dolu = 1) {
    const g = grup(p, x, y, z); g.rotation.y = ry; const kat = Math.max(2, Math.round(h / .42)), rk = [0x6e1c2c, 0xb08458, 0x2c5a3f, 0xe9dccb, 0x5a2a4a, 0xa8462e, 0x3a3436];
    B(g, 0, h / 2, -.14, w, h, .03, mAhsapK); for (const s of [-1, 1]) B(g, s * w / 2, h / 2, 0, .03, h, .3, mAhsapK);
    for (let r = 0; r <= kat; r++) B(g, 0, r * h / kat, 0, w, .028, .3, mAhsapK);
    if (dolu) for (let r = 0; r < kat; r++) { let px = -w / 2 + .06; let i = 0; while (px < w / 2 - .1) { const bw = .035 + ((r * 7 + i * 3) % 4) * .012, bh = (h / kat) * (.55 + ((r + i * 5) % 4) * .09); if ((r * 5 + i) % 9 !== 7) { const b = B(g, px + bw / 2, r * h / kat + .014 + bh / 2, .01, bw, bh, .2, MZ.renk(rk[(r * 3 + i) % rk.length], .8), false); if ((r + i) % 11 === 5) b.rotation.z = .2; } px += bw + .006; i++; } }
    return g;
  }
  const masaCalisma = (p, x, y, z, ry, w = 1.3, monTur = 0, renk) => { // çift monitörlü masa
    const g = grup(p, x, y, z); g.rotation.y = ry;
    B(g, 0, .74, 0, w, .04, .68, renk ? dk('ahsap', renk) : mAhsap); for (const s of [-1, 1]) { B(g, s * (w / 2 - .06), .36, 0, .04, .72, .56, mMetalK); }
    B(g, 0, .5, -.3, w - .16, .4, .02, mGrafit2, false);
    monitor(g, -.27, 1.07, -.2, .22, monTur, .5); monitor(g, .27, 1.07, -.2, -.22, monTur + 1, .5);
    B(g, 0, .768, .1, .4, .014, .13, mSiyahP, false); B(g, .32, .766, .12, .06, .012, .1, mSiyahP, false);
    C(g, -.48, .8, .14, .036, .085, MZ.renk([0xf2ede4, 0x7a1f33, 0x2c5a3f][Math.abs(Math.round(x * 3 + z)) % 3], .3), false);
    return g;
  };

  /* =================== YERLEŞİM =================== */
  const KY = 5.4, OD = 3.0, DD = 2.8, OH = 2.9, KAT = 3.05, YOL = .95, SP = .3;
  const servis = [];
  if (O.site) servis.push({ tur: 'zamanname', ad: 'Zamanname', git: ortak.siteyeGit, dugme: 'Siteye git' });
  if (O.yt) servis.push({ tur: 'findik', ad: 'Fındık Film Stüdyosu', git: ortak.kanalaGit, dugme: 'Kanala git' });
  const odaListe = O.apps.map(a => ({ tur: 'app', ad: a.ad, a, git: ortak.uygulamayaGit ? () => ortak.uygulamayaGit(a.id) : null, dugme: 'Uygulamaya git' })).concat(servis);
  const sabit = [{ tur: 'cay', ad: 'Çay Ocağı' }, { tur: 'dinlenme', ad: 'Dinlenme Alanı' }, { tur: 'sunucu', ad: 'Sunucu Odası' }];
  const gereken = 1 + odaListe.length + sabit.length + 2;
  let kolon, katSay; if (dikey) { kolon = 4; katSay = Math.max(3, Math.ceil(gereken / 4)); } else { katSay = 3; kolon = Math.max(3, Math.ceil(gereken / 6)); }
  const CH = dikey ? KY + 3.25 + katSay * KAT + .9 : 9.7, HW = 7.75;
  const yuvalar = [];
  if (dikey) { for (let kat = 0; kat < katSay; kat++) for (let c = 0; c < kolon; c++) yuvalar.push({ c, s: 0, kat }); }
  else for (const kat of [2, 1, 0]) for (let c = kolon - 1; c >= 0; c--) for (const s of [-1, 1]) yuvalar.push({ c, s, kat });
  const terasY = dikey ? yuvalar.find(y => y.kat === katSay - 1 && y.c === kolon - 1) : yuvalar.find(y => y.c === 0 && y.s === 1 && y.kat === 2);
  const atama = new Map(); atama.set(terasY, { tur: 'teras', ad: 'Teras' });
  { const bos = yuvalar.filter(y => y !== terasY), ust = dikey ? bos : bos.filter(y => y.kat >= 1), alt = dikey ? [] : bos.filter(y => y.kat === 0);
    const sira = odaListe.slice(); ust.forEach(y => { if (sira.length) atama.set(y, sira.shift()); });
    const sb = sabit.slice(); (dikey ? ust : alt).forEach(y => { if (!atama.has(y)) { if (sira.length) atama.set(y, sira.shift()); else if (sb.length) atama.set(y, sb.shift()); } });
    bos.forEach(y => { if (!atama.has(y)) atama.set(y, sira.shift() || sb.shift() || { tur: 'yakinda', ad: 'YAKINDA' }); }); }
  const salon = grup(dunya), kopru = grup(dunya), dis = grup(dunya);
  const kanat = {}; // s → grup
  if (dikey) { kanat[0] = grup(dunya, 0, KY + 3.25, -6.95); }
  else for (const s of [-1, 1]) { const g = grup(dunya, s * 8.72, 0, -5.9); g.rotation.y = -s * (Math.PI / 2 - SP); kanat[s] = g; }
  const odaX = y => dikey ? (y.c - (kolon - 1) / 2) * OD : y.s * (y.c + .5) * OD;
  DYN.kolon = kolon; DYN.katSay = katSay;

  /* =================== SALON =================== */
  const zeminD = dikey ? 30 : 34, zeminZ = dikey ? 6 : 6;
  const zemin = B(salon, 0, -.1, zeminZ, 40, .2, zeminD + 16, mTas, false);
  // bordo halı: amfi ve ön koridor
  { const sh = new T.Shape(); sh.absarc(0, 0, 12.6, Math.PI / 2 - .62, Math.PI / 2 + .62, false); sh.absarc(0, 0, 4.6, Math.PI / 2 + .75, Math.PI / 2 - .75, true); const g = new T.ShapeGeometry(sh, 36); g.rotateX(Math.PI / 2); const m = new T.Mesh(g, mBordoK); m.position.set(0, .012, -5.6); m.receiveShadow = true; salon.add(m); }
  // ekran ışığının zemindeki parıltısı
  const parilti = (() => { const c = tuval(512, 256), x = c.getContext('2d'); const g = x.createRadialGradient(256, 30, 10, 256, 30, 250); g.addColorStop(0, 'rgba(255,200,205,.5)'); g.addColorStop(.4, 'rgba(220,120,140,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 256); return tex(c); })();
  const par = duzlem(salon, 15, 8, parilti, 0, .03, -1.2, 0, { katki: true }); par.rotation.x = -Math.PI / 2; DYN.parilti = par;
  // arka duvar (ekranın arkası): çıtalı ahşap panel + LED şerit
  B(salon, 0, 2.6, -6.4, 15.6, 5.2, .3, mCitaK);
  B(salon, 0, CH + .15, 4, 44, .3, 44, MZ.renk(0x141112, .9), false);
  if (dikey) { for (const s of [-1, 1]) { B(salon, s * 8.2, CH / 2, 4, .3, CH, 40, mCitaK, false); for (let i = 0; i < 6; i++) B(salon, s * 8.03, 1.2 + i * 3.1, 4, .03, .05, 40, mLed, false); } }
  else { B(salon, 0, KY / 2 - .2, -9.9, 44, KY - .4, .3, mGrafit, false); B(salon, 0, (KY + 3.25 + CH) / 2, -9.9, 44, CH - KY - 3.25, .3, mGrafit, false); for (const s of [-1, 1]) { B(salon, s * 14.85, KY + 1.5, -9.9, 14.3, 3.6, .3, mGrafit, false); B(salon, s * 22, CH / 2, 6, .3, CH, 40, mGrafit, false); } }
  // tavan: kirişler, kablo kanalları, ray spotlar, sarkıt çizgi ışıklar
  const tavanX = dikey ? 7.6 : 12;
  for (let z = -4; z <= 16; z += 4) { B(salon, 0, CH - .22, z, tavanX * 2, .28, .22, mMetalK, false); B(salon, 0, CH - .62, z, tavanX * 2, .06, .1, mMetalK, false); for (let x = -tavanX + 1; x <= tavanX - 1; x += 2) { const d = B(salon, x, CH - .42, z, .05, .5, .05, mMetalK, false); d.rotation.z = (Math.round(x) % 4 ? .6 : -.6); } }
  for (const x of [-4.2, 4.2]) { B(salon, x, CH - .75, 5, .5, .09, 24, MZ.renk(0x2a2627, .5, .6), false); B(salon, x + .12, CH - .68, 5, .06, .06, 24, MZ.renk(0x7a1f33, .6), false); B(salon, x - .1, CH - .68, 5, .05, .05, 24, MZ.renk(0x1c1819, .6), false); }
  const huzT = (() => { const c = tuval(64, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#777'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 64, 256); for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(0,0,0,' + (.1 + (i * 37 % 10) / 28) + ')'; x.fillRect((i * 23) % 64, 0, 1 + (i % 3), 256); } return tex(c); })();
  const huzmeMat = MZ.ekle(new T.MeshBasicMaterial({ map: huzT, color: 0xffd9b0, transparent: true, opacity: .06, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); ISIK.huzme = huzmeMat;
  const spotY = dikey ? 9.4 : CH - .95, lambaVar = !dikey; // dikeyde lambalar ekranı ve odaları kapatıyordu: yalnız huzme
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = -5.4 + i * 3.6, z = -2 + j * 3.6; if (lambaVar) { C(salon, x, spotY, z, .13, .2, mSiyahP, false); C(salon, x, spotY - .1, z, .1, .03, mLamba, false); C(salon, x, spotY + .45, z, .012, .7, mMetalK, false); }
    if ((i + j) % 2 === 0) { const h = M(G.cone, huzmeMat, salon, x, spotY - .1 - (spotY - .1) / 2, z, 1.25, spotY - .1, 1.25, false); h.userData.dyn = 1; h.receiveShadow = false; DYN.huzme.push(h); DYN.aoGizle.push(h); }
  }
  if (lambaVar) for (const z of [1.5, 5.5]) for (const x of [-2.6, 2.6]) { B(salon, x, spotY - .5, z, 3.2, .05, .09, mSiyahP, false); B(salon, x, spotY - .535, z, 3.1, .02, .06, mLamba, false); for (const k of [-1, 1]) C(salon, x + k * 1.4, spotY - .1, z, .006, .8, mMetalK, false); }
  // kolonlar
  if (!dikey) for (const s of [-1, 1]) { C(salon, s * 7.72, CH / 2, -6.15, .2, CH, mMetal); }
  // toz zerreleri (ışık huzmelerinde)
  { const N = yuksek ? 420 : 200, pos = new Float32Array(N * 3), tohum = []; for (let i = 0; i < N; i++) { const p = [(Math.random() - .5) * 13, .5 + Math.random() * 8, -3 + Math.random() * 13, Math.random() * 6.28, .04 + Math.random() * .1]; tohum.push(p); pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2]; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const c = tuval(32, 32), x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,240,220,1)'); g.addColorStop(1, 'rgba(255,240,220,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    const pm = MZ.ekle(new T.PointsMaterial({ size: .05, map: tex(c), transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true }));
    const pts = new T.Points(geo, pm); pts.userData.dyn = 1; pts.frustumCulled = false; salon.add(pts); DYN.toz = { geo, tohum, mat: pm }; }

  /* ---- dev kavisli ekran ---- */
  const EW = dikey ? 10.4 : 11, EH = dikey ? 3.9 : 3.6, ER = 9, EY = dikey ? 2.95 : 2.78;
  const egri = (g, dz) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, x * x / (2 * ER) + dz); } g.computeVertexNormals(); return g; };
  const ekranCnv = tuval(2048, dikey ? 768 : 672), ekranT = tex(ekranCnv);
  const ekranMat = MZ.ekle(new T.MeshBasicMaterial({ map: ekranT, color: new T.Color(1.6, 1.6, 1.6) }));
  const ekran = new T.Mesh(egri(new T.PlaneGeometry(EW, EH, 40, 1), 0), ekranMat); ekran.position.set(0, EY, -5.6); salon.add(ekran); ekran.userData.dyn = 1; ekran.userData.kendiGeo = 1;
  DYN.ekranCnv = ekranCnv; DYN.ekranT = ekranT;
  { const cg = egri(new T.PlaneGeometry(EW + .36, EH + .7, 40, 1), -.05); const m = new T.Mesh(cg, mSiyahP); m.position.set(0, EY - .12, -5.6); salon.add(m); m.userData.dyn = 1; m.userData.kendiGeo = 1; }
  const tkCnv = tuval(2048, 64), tkT = tex(tkCnv); tkT.wrapS = T.RepeatWrapping;
  const tk = new T.Mesh(egri(new T.PlaneGeometry(EW, .26, 40, 1), .01), MZ.ekle(new T.MeshBasicMaterial({ map: tkT }))); tk.position.set(0, EY - EH / 2 - .17, -5.6); salon.add(tk); tk.userData.dyn = 1; tk.userData.kendiGeo = 1;
  DYN.tkCnv = tkCnv; DYN.ticker = tkT;
  const ekIsik = new T.PointLight(0xffc6c8, 30, 24, 1.5); ekIsik.position.set(0, 3.2, -2.2); dunya.add(ekIsik); ISIK.ekran = ekIsik;
  // ekranın iki yanında ışıklı oyun afişleri
  const afisApps = O.apps.length ? O.apps : [{ ad: 'Demir Games' }];
  for (const s of [-1, 1]) {
    const a = afisApps[s < 0 ? 0 : Math.min(1, afisApps.length - 1)] || afisApps[0], ax = s * (EW / 2 + .95);
    const c = tuval(320, 900), x = c.getContext('2d'); x.fillStyle = '#100c0e'; x.fillRect(0, 0, 320, 900); oyunCiz(x, 14, 14, 292, 872, a.ad, appRenk(a));
    const ag = grup(salon, ax, 3.1, -4.9); ag.rotation.y = -s * .3; B(ag, 0, 0, -.07, .92, 3.04, .12, mSiyahP); duzlem(ag, .82, 2.86, tex(c), 0, 0, 0, 0);
    if (a.id != null) hit(ag, 0, 0, 0, .9, 3, .3, odaBilgi({ tur: 'app', ad: a.ad, a, git: ortak.uygulamayaGit ? () => ortak.uygulamayaGit(a.id) : null, dugme: 'Uygulamaya git' }));
  }
  // DEMİR GAMES STUDIO bandı (köprünün önü)
  { const bandC = tuval(2048, 128), bx = bandC.getContext('2d'); const g = bx.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#8a2536'); g.addColorStop(1, '#5a1524'); bx.fillStyle = g; bx.fillRect(0, 0, 2048, 128); bx.fillStyle = '#f7e4d6'; bx.font = '700 70px ' + FONT; bx.textAlign = 'center'; bx.textBaseline = 'middle'; bx.fillText('D E M İ R   G A M E S   S T U D I O', 1024, 68); bx.fillStyle = 'rgba(255,220,200,.35)'; bx.fillRect(0, 6, 2048, 3); bx.fillRect(0, 119, 2048, 3);
    duzlem(kopru, 15.3, .5, tex(bandC), 0, 5.16, -5.97, 0, { renk: 0xd8d0cc }); B(kopru, 0, 4.88, -5.99, 15.3, .03, .05, mLed, false); }

  /* ---- amfi ekip masaları ---- */
  const bolumler = [['Araştırma', 'Tasarım', 'Yazılım', 'Test'], ['Finans', 'Sistem Güvenliği', 'Müşteri Hizmetleri', 'Teknik Destek'], ['Bilgi Teknolojileri', 'İnsan Kaynakları', 'Hukuk']];
  const cz0 = -5.6, yaricap = dikey ? [6.6, 8.45, 10.3] : [6.5, 8.75, 11.0], aci = dikey ? [.5, .4, .3] : [.62, .52, .38];
  bolumler.forEach((sira, r) => {
    const R = yaricap[r], yk = r * .3, A = aci[r];
    if (yk > 0) { const sh = new T.Shape(), a0 = Math.PI / 2 - A - .1, a1 = Math.PI / 2 + A + .1; sh.absarc(0, 0, R + 1.15, a0, a1, false); sh.absarc(0, 0, R - 1.05, a1, a0, true); const eg = new T.ExtrudeGeometry(sh, { depth: yk, bevelEnabled: false, curveSegments: 24 }); eg.rotateX(Math.PI / 2); eg.translate(0, yk, 0); const pl = new T.Mesh(eg, mBordoH); pl.position.set(0, 0, cz0); pl.receiveShadow = true; pl.castShadow = true; salon.add(pl);
      const lg = new T.TorusGeometry(R - 1.06, .012, 4, 40, A * 2 + .2); const le = new T.Mesh(lg, mLed); le.rotation.set(Math.PI / 2, 0, Math.PI / 2 - A - .1); le.position.set(0, yk - .02, cz0); salon.add(le); le.userData.dyn = 1; le.userData.kendiGeo = 1; }
    const n = sira.length;
    sira.forEach((ad, k) => {
      const t = n === 1 ? 0 : -A + (2 * A) * (k / (n - 1)), x = -Math.sin(t) * R, z = cz0 + Math.cos(t) * R;
      const bg = grup(salon, x, yk, z); bg.rotation.y = -t;
      const dw = Math.min(2.5, 2 * A * R / n - .3);
      B(bg, 0, .74, -.18, dw, .045, .72, mAhsap); B(bg, 0, .38, -.5, dw, .72, .05, mGrafit2); B(bg, 0, .712, -.18, dw + .01, .012, .73, mLed, false);
      for (const s of [-1, 1]) B(bg, s * (dw / 2 - .04), .37, -.18, .05, .72, .66, mMetalK);
      const kisiS = dw > 1.9 ? 3 : 2;
      for (let q = 0; q < kisiS; q++) {
        const ox = (q - (kisiS - 1) / 2) * (dw / kisiS), tur = (r * 3 + k * 2 + q) % 4;
        monitor(bg, ox - .2, 1.04, -.36, .2, tur, .38); monitor(bg, ox + .2, 1.04, -.36, -.2, tur + 1, .38);
        B(bg, ox, .768, -.02, .36, .014, .12, mSiyahP, false); if (q % 2 === 0) C(bg, ox + .3, .8, .02, .034, .085, MZ.renk([0xf2ede4, 0x7a1f33, 0x2c5a3f][(k + q) % 3], .3), false);
        koltuk(bg, ox, 0, .42, 0);
        kisi(bg, { etiket: 'amfi', hal: (r + k + q) % 7 === 3 ? 'otur-telefon' : (r + k * 2 + q) % 9 === 5 ? 'otur-kahve' : 'otur-yaz', x: ox, z: .4, ry: Math.PI, golge: yuksek || q === 0 });
      }
      // ışıklı bölüm tabelası: koltukların arkasında alçak panel (kameraya dönük)
      const tb = tabelaTex(upTR(ad), null, { w: 1024, h: 150, zemin: '#191416', kenar: 'rgba(255,220,200,.4)', px: 86 });
      const sw = dw * .96; B(bg, 0, .36, .98, sw + .06, .72, .07, mSiyahP); duzlem(bg, sw, sw * .1465, tb, 0, .43, 1.017, 0); B(bg, 0, .02, .985, sw + .06, .02, .1, mLed, false);
    });
  });

  /* ---- ön operasyon konsolu (gösterge ekranları) ---- */
  { const kz = dikey ? 12.6 : 9.4, kg = grup(salon, 0, 0, kz);
    const kc = tuval(2048, 160); DYN.kpiCnv = kc; const kt = tex(kc); DYN.kpiT = kt;
    B(kg, 0, .4, 0, 9.4, .8, .5, mSiyahP); B(kg, 0, .81, 0, 9.6, .04, .62, mAhsapK); B(kg, 0, .05, .26, 9.4, .03, .02, mLed, false);
    const kp = duzlem(kg, 8.8, .69, kt, 0, 1.02, -.12, 0); kp.rotation.x = -.42; B(kg, 0, 1.0, -.2, 8.9, .72, .03, mSiyahP, false).rotation.x = -.42;
    for (const s of [-1, 1]) { koltuk(kg, s * 3.3, 0, .95, 0, 0x6e1c2c); kisi(kg, { hal: 'otur-yaz', x: s * 3.3, z: .93, ry: Math.PI, sac: s < 0 ? 'kizil' : 'esmer', model: s < 0 ? 'topuz' : 'uzun', kiyafet: s < 0 ? 16 : 23, detay: yuksek ? 2 : 1 }); B(kg, s * 3.3, .84, .12, .4, .014, .13, mSiyahP, false); } }
  /* ---- ön planda sohbet eden ikili + tek figür (yakın plan adayı) ---- */
  { const d = yuksek ? 2 : 1, z0 = dikey ? 11.6 : 8.5, xs = dikey ? 4.6 : 7.3;
    // dikeyde ön plan kadrajın altında kalır: ekip ekranın önünde, görünen boşlukta durur
    const yr = dikey ? [[-4.3, -2.1, .25], [-5.2, -1.7, 1.5], [4.2, -2.2, -.35], [5.1, -1.7, -1.7], [.9, -3.0, .1]] : [[-xs, z0, -.35], [-xs - 1, z0 + .5, 1.9], [xs - .2, z0 - .1, -.55], [xs + .9, z0 + .5, -2.3], [-2.05, 8.1, .1]];
    const Yr = (i) => ({ x: yr[i][0], z: yr[i][1], ry: yr[i][2] });
    const a = kisi(salon, { hal: 'kahve', ...Yr(0), sac: 'bal', model: 'dalgali', kiyafet: 17, detay: d });
    kisi(salon, { hal: 'sohbet', ...Yr(1), sac: 'siyah', model: 'kut', kiyafet: 20, detay: d });
    const b2 = kisi(salon, { hal: 'tablet', ...Yr(2), sac: 'esmer', model: 'uzun', kiyafet: 19, detay: d, bakY: 0 }); kisi(salon, { hal: 'sohbet', ...Yr(3), sac: 'platin', model: 'atkuyrugu', kiyafet: 24, detay: d });
    const c2 = kisi(salon, { hal: 'telefon', ...Yr(4), sac: 'kizil', model: 'topuz', kiyafet: 25, detay: d });
    DYN.yakinFigler = [a, b2, c2]; }

  // salon dekoru: dinlenme köşesi, ödül vitrini, kahve köşesi, afişler
  if (!dikey) {
    kanepe(salon, -9.4, 0, 7.2, 1.15, 0x6e1c2c, 2.2); sehpa(salon, -8.5, 0, 7.9); bitki(salon, -10.3, 0, 5.4, 1.5); bitki(salon, 10.4, 0, 5.6, 1.6, 1);
    { const vg = grup(salon, 9.6, 0, 7.6); vg.rotation.y = -1.0; B(vg, 0, .45, 0, 1.6, .9, .5, mAhsapK); B(vg, 0, 1.55, 0, 1.6, 1.3, .5, mCam, false); B(vg, 0, 2.22, 0, 1.64, .05, .54, mMetalK); B(vg, 0, 2.18, 0, 1.4, .02, .3, mLamba, false);
      for (let i = 0; i < 4; i++) { const x = -.55 + i * .37; C(vg, x, .96, 0, .06, .08, mSiyahP, false); C(vg, x, 1.1, 0, .02, .2, mAltin, false); const k = S(vg, x, 1.3, 0, .085, .11, .085, mAltin, false); void k; C(vg, x, 1.39, 0, .09, .02, mAltin, false); }
      duzlem(vg, 1.2, .2, tabelaTex('ÖDÜL VİTRİNİ', null, { w: 768, h: 128, kenar: 'rgba(216,166,64,.9)', renk: '#f3d58e' }), 0, .5, .26, 0); }
  } else { bitki(salon, -7.2, 0, 3.0, 1.5); bitki(salon, 7.2, 0, 3.0, 1.5, 1); }

  /* ---- köprü (CEO katı) ---- */
  B(kopru, 0, KY - .2, -7.8, 15.3, .4, 3.6, mGrafit2); B(kopru, 0, KY + 3.1, -7.8, 15.3, .3, 3.6, mGrafit2, false);
  B(kopru, 0, KY + .005, -7.8, 15.2, .02, 3.55, mAhsapA);
  B(kopru, 0, KY + .5, -6.08, 15.2, 1.0, .03, mCam, false); B(kopru, 0, KY + 1.02, -6.08, 15.2, .05, .07, mMetal);
  for (let i = 0; i <= 10; i++) B(kopru, -7.6 + i * 1.52, KY + 1.5, -9.6, .07, 3.0, .07, mMetalK);
  B(kopru, 0, KY + .1, -9.6, 15.2, .2, .1, mMetalK); B(kopru, 0, KY + 1.5, -9.63, 15.2, 3, .02, mCam, false);
  const kOda = [
    { ad: 'BALKON', x0: -7.6, x1: -5.2 }, { ad: 'HAZİNE', x0: -5.2, x1: -2.4, hz: 1 }, { ad: 'CEO · TUNCAY DEMİR', x0: -2.4, x1: 2.4 },
    { ad: 'GENEL MÜDÜR', x0: 2.4, x1: 5.2 }, { ad: 'TOPLANTI', x0: 5.2, x1: 7.6 }
  ];
  kOda.forEach((o, k) => {
    const w = o.x1 - o.x0, cx = (o.x0 + o.x1) / 2;
    if (k > 0) { B(kopru, o.x0, KY + 1.5, -8.5, .05, 3, 2.2, mCam, false); B(kopru, o.x0, KY + 1.5, -7.4, .09, 3, .09, mAhsapK); }
    if (o.ad !== 'BALKON') { B(kopru, cx, KY + 1.4, -7.42, w - .1, 2.8, .03, mCam, false); B(kopru, cx, KY + 2.85, -7.42, w, .1, .08, mAhsapK); B(kopru, cx, KY + 2.93, -8.5, w * .55, .03, .16, mLamba, false); }
    const tb = tabelaTex(o.ad, null, { w: 1024, h: 150, zemin: '#1a1517', kenar: o.hz ? 'rgba(216,166,64,.9)' : 'rgba(255,220,200,.5)', renk: o.hz ? '#f3d58e' : '#fff1e2' });
    duzlem(kopru, Math.min(w - .2, 2.6), .38, tb, cx, KY + 2.6, -7.36, 0);
  });
  // CEO odası
  B(kopru, 0, KY + .02, -8.5, 3.6, .015, 1.9, mBordoH, false);
  B(kopru, -.2, KY + .76, -8.35, 2.2, .06, .95, mAhsapK); B(kopru, -.2, KY + .38, -8.1, 2.1, .72, .05, mAhsapK); for (const s of [-1, 1]) B(kopru, -.2 + s * 1.02, KY + .38, -8.35, .06, .74, .9, mAhsapK);
  monitor(kopru, -.55, KY + 1.1, -8.3, Math.PI + .25, 1, .5); B(kopru, .2, KY + .8, -8.3, .32, .02, .22, MZ.renk(0xf2ede4, .6), false); C(kopru, .62, KY + .84, -8.2, .035, .09, MZ.renk(0x7a1f33, .3), false);
  koltuk(kopru, -.2, KY, -8.95, Math.PI, 0x6e1c2c); raf(kopru, -2.05, KY, -8.5, 1.5, 2.3, Math.PI / 2); bitki(kopru, 2.0, KY, -9.2, 1.2, 1);
  kisi(kopru, { ceo: true, hal: 'camdan', x: 1.15, y: KY, z: -8.75, ry: .12, detay: yuksek ? 2 : 1 });
  // Genel Müdür odası
  B(kopru, 3.8, KY + .76, -8.75, 1.7, .05, .8, mAhsap); B(kopru, 3.8, KY + .38, -8.4, 1.6, .72, .04, mAhsap); monitor(kopru, 3.5, KY + 1.08, -8.75, Math.PI + .2, 3, .46); koltuk(kopru, 3.8, KY, -9.25, Math.PI);
  kisi(kopru, { hal: 'kolbagli', x: 4.55, y: KY, z: -8.05, ry: -.25, sac: 'esmer', model: 'topuz', kiyafet: 1, detay: yuksek ? 2 : 1 }); bitki(kopru, 2.75, KY, -9.2, 1.0);
  // sekreterya: CEO odasının önünde iki masa (soldaki sarışın)
  for (const s of [-1, 1]) {
    const sg = grup(kopru, s * 1.25, KY, -6.72);
    B(sg, 0, .74, -.08, 1.3, .05, .6, mAhsapA); B(sg, 0, .37, .2, 1.3, .72, .04, mKrem); monitor(sg, .28, 1.05, -.05, Math.PI - .2, s > 0 ? 0 : 3, .42); B(sg, -.1, .77, -.16, .34, .014, .12, mSiyahP, false);
    koltuk(sg, -.1, 0, -.6, Math.PI); kisi(sg, { etiket: 'sekreter', hal: 'otur-yaz', x: -.1, z: -.58, ry: 0, sac: s < 0 ? 'sarisin' : 'siyah', model: s < 0 ? 'dalgali' : 'atkuyrugu', kiyafet: s < 0 ? 24 : 18, detay: 1 });
    duzlem(sg, 1.1, .2, tabelaTex('SEKRETERYA', null, { w: 512, h: 96 }), 0, .46, .225, 0);
  }
  // Hazine: kasa kapısı + altın külçeleri + tutar
  { const kx = -3.8; const kd = C(kopru, kx, KY + 1.25, -9.3, .82, .16, dk('metal', 0x8c8480)); kd.rotation.x = Math.PI / 2; const kd2 = C(kopru, kx, KY + 1.25, -9.19, .6, .08, dk('metal', 0x6a6462)); kd2.rotation.x = Math.PI / 2;
    M(G.tor, mAltin, kopru, kx, KY + 1.25, -9.12, .3, .3, .3); for (let i = 0; i < 3; i++) { const sp = B(kopru, kx, KY + 1.25, -9.12, .62, .04, .04, mAltin, false); sp.rotation.z = i * Math.PI / 3; }
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; C(kopru, kx + Math.cos(a) * .7, KY + 1.25 + Math.sin(a) * .7, -9.2, .04, .06, mMetal, false).rotation.x = Math.PI / 2; }
    for (let k = 0; k < 14; k++) { const kat = k < 6 ? 0 : k < 11 ? 1 : 2, i = k < 6 ? k : k < 11 ? k - 6 : k - 11; B(kopru, -4.75 + (i % 3) * .27 + kat * .13, KY + .05 + kat * .085, -8.35 + Math.floor(i / 3) * .15 + kat * .04, .24, .08, .12, mAltin); }
    B(kopru, -2.9, KY + .45, -8.6, .5, .9, .5, dk('metal', 0x5a5456)); C(kopru, -2.9, KY + .6, -8.34, .08, .03, mAltin, false).rotation.x = Math.PI / 2;
    const hzCnv = tuval(512, 128), hzT = tex(hzCnv); DYN.hzCnv = hzCnv; DYN.hzT = hzT; duzlem(kopru, 1.6, .4, hzT, kx, KY + 2.05, -7.36, 0);
    const hzIsik = new T.PointLight(0xffc670, 0, 6, 2); hzIsik.position.set(kx, KY + 1.6, -8.2); dunya.add(hzIsik); DYN.hazineIsik = hzIsik;
    hit(kopru, kx, KY + 1.4, -8.5, 2.7, 2.8, 2.2, { tur: 'hazine', baslik: 'Hazine', alt: 'Stüdyo geliri', satirlar: [['Toplam gelir', fPara(O.gelir)], ['Son 7 günde satış', O.satis.length ? O.satis.map(a => a.ad).join(', ') : 'yok']], dugme: 'Gelire git', git: ortak.gelireGit }); }
  // toplantı odası
  B(kopru, 6.4, KY + .74, -8.5, 1.6, .05, .9, mAhsapK); C(kopru, 6.4, KY + .37, -8.5, .1, .72, mMetal); C(kopru, 6.4, KY + .02, -8.5, .4, .03, mMetal, false);
  koltuk(kopru, 5.75, KY, -8.9, Math.PI * .7); koltuk(kopru, 7.0, KY, -8.0, -Math.PI * .35); monitor(kopru, 7.5, KY + 1.6, -8.5, -Math.PI / 2, 1, 1.1);
  kisi(kopru, { hal: 'tablet', x: 5.75, y: KY, z: -7.95, ry: .9, bakY: .3 }); kisi(kopru, { hal: 'otur', x: 7.0, y: KY, z: -8.02, ry: -Math.PI * .35 + Math.PI });
  // balkon
  bitki(kopru, -7.1, KY, -9.0, 1.3); bitki(kopru, -5.6, KY, -9.15, .9, 1); kisi(kopru, { hal: 'telefon', x: -6.4, y: KY, z: -8.3, ry: 2.6 });
  // asansör (köprüye çıkış, kurye için)
  const asX = -7.05, asZ = -5.1;
  for (const a of [0, 1, 2, 3]) C(salon, asX + (a % 2 ? .47 : -.47), (KY + 2.6) / 2, asZ + (a > 1 ? .47 : -.47), .03, KY + 2.6, mMetal);
  const kabin = grup(salon, asX, 0, asZ); kabin.userData.dyn = 1; { const kb = (x, y, z, w, h, d, m) => { const q = new T.Mesh(G.box, m); q.position.set(x, y, z); q.scale.set(w, h, d); kabin.add(q); return q; }; kb(0, .03, 0, .95, .06, .95, mMetalK); kb(0, 2.3, 0, .95, .06, .95, mMetalK); DYN.aoGizle.push(kb(0, 1.15, -.46, .9, 2.25, .02, mCam)); kb(0, 2.26, 0, .6, .02, .6, mLamba); }
  DYN.asansor = kabin;

  /* ---- dış dünya: gökyüzü, karşı kıyı, Boğaz (hareketli su), vapur, martılar ---- */
  const camY = dikey ? 12.5 : 7.3, camZ = dikey ? 21.5 : 24.5, yH = camY + (KY + 1.25 - camY) * (60 + camZ) / (9.6 + camZ);
  const gokCnv = tuval(2048, 640), gokT = tex(gokCnv); DYN.gokCnv = gokCnv; DYN.gokT = gokT;
  { const gp = duzlem(dis, 100, 31.25, gokT, 0, yH + .12 * 31.25, -60, 0); gp.material.fog = false; DYN.gokMat = gp.material;
    const sg = new T.PlaneGeometry(170, 1, 1, 1), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const v = sp.getY(i) > 0; sp.setXYZ(i, sp.getX(i), v ? yH : KY - .4, v ? -59.5 : -10.2); } sg.computeVertexNormals(); const su = V.n.su.clone(); su.needsUpdate = true; su.repeat.set(26, 9); texEkle(su);
    const sm = MZ.ekle(new T.MeshStandardMaterial({ color: 0x5f8f8a, roughness: .14, metalness: .35, normalMap: su, normalScale: new T.Vector2(.55, .55), envMapIntensity: 1.4, fog: false, side: T.DoubleSide })); const sm2 = new T.Mesh(sg, sm); sm2.userData.dyn = 1; sm2.userData.kendiGeo = 1; dis.add(sm2); DYN.su = { mat: sm, tex: su };
    // vapur (şehir hatları tipi)
    const vp = grup(dis, 0, 0, 0); vp.userData.dyn = 1; const vb = (x, y, z, w, h, d, m) => { const q = new T.Mesh(G.box, m); q.position.set(x, y, z); q.scale.set(w, h, d); vp.add(q); return q; };
    const beyaz = MZ.renk(0xf2ece4, .6), mPenc = MZ.ekle(new T.MeshStandardMaterial({ color: 0x2a2224, emissive: 0xffd9a0, emissiveIntensity: 1.2 })); DYN.vapurPenc = mPenc;
    vb(0, .5, 0, 9, 1, 2.2, MZ.renk(0x2a2224, .6)); vb(0, 1.5, 0, 7.6, 1.1, 2, beyaz); vb(0, 1.55, 1.01, 7, .45, .02, mPenc); vb(-.4, 2.5, 0, 4.6, .9, 1.7, beyaz); vb(-.4, 2.55, .86, 4.2, .4, .02, mPenc); vb(.2, 3.5, 0, .7, 1.3, .7, MZ.renk(0x7a1f33, .6)); vb(.2, 4.1, 0, .72, .2, .72, MZ.renk(0x1a1516, .6)); vb(4.6, .75, 0, 1.2, .5, 1.6, beyaz);
    vp.scale.setScalar(.8); DYN.vapur = { g: vp, yH, y0: KY - .4 };
    // martılar
    for (let i = 0; i < 4; i++) { const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.BufferAttribute(new Float32Array([-.5, 0, 0, 0, 0, -.12, 0, 0, .1, .5, 0, 0, 0, 0, -.12, 0, 0, .1]), 3)); const mm = new T.Mesh(mg, MZ.ekle(new T.MeshBasicMaterial({ color: 0xf4efe8, side: T.DoubleSide, fog: false }))); mm.userData.dyn = 1; mm.userData.kendiGeo = 1; mm.scale.setScalar(.7); dis.add(mm); DYN.marti.push({ m: mm, mg, f: i * 1.7, r: 5 + i * 2.2, y: KY + 1.9 + (i % 3) * .45, z: -16 - i * 3.5 }); } }

  /* ---- proje kanatları: odalar + koridor + korkuluk ---- */
  for (const [y, oda] of atama) odaKur(kanat[y.s], odaX(y), y.kat * KAT, oda);
  for (const s of dikey ? [0] : [-1, 1]) {
    const kg = kanat[s], L = kolon * OD, xm = dikey ? 0 : s * L / 2;
    for (let k = dikey ? 0 : 1; k <= katSay; k++) {
      B(kg, xm, k * KAT - .075, (YOL - DD) / 2, L + .24, .15, DD + YOL, mGrafit2, false);
      B(kg, xm, k * KAT - .11, YOL + .012, L + .24, .035, .02, mLed, false);
      if (k < katSay) { B(kg, xm, k * KAT + .5, YOL - .03, L + .2, 1.0, .025, mCam, false); B(kg, xm, k * KAT + 1.02, YOL - .03, L + .2, .045, .06, mMetal, false); }
    }
    for (let c = 0; c <= kolon; c++) C(kg, dikey ? (c - kolon / 2) * OD : s * c * OD, katSay * KAT / 2, .04, .07, katSay * KAT, mMetalK, false);
    B(kg, xm, katSay * KAT + .26, -DD / 2, L + .24, .5, DD, mGrafit2, false);
    // koridorlarda yürüyenler
    const katlar = dikey ? [0, Math.min(2, katSay - 1)] : [0, 1, 2];
    katlar.forEach((k, i) => { if (!yuksek && i > 1) return; const f = kisi(kg, { hal: 'yuru', aksesuar: ['canta', 'dosya', 'kupa'][i % 3], y: k * KAT }); const x0 = dikey ? -L / 2 + .7 : s * .8, x1 = dikey ? L / 2 - .7 : s * (L - .8); DYN.yuruyen.push({ f, yol: i % 2 ? [[x1, YOL * .5], [x0, YOL * .5]] : [[x0, YOL * .55], [x1, YOL * .55]], y: k * KAT, hiz: .78 + i * .09, t: .15 + i * .31 + (s > 0 ? .2 : 0) }); });
  }

  /* ---- salonda yürüyenler ---- */
  { const yollar = dikey ? [[[-5.6, -3.3], [5.6, -3.3]], [[6.6, -1], [6.7, 11]], [[-6.7, 11.5], [-6.6, -.5]], [[5.4, -.95], [-5.4, -.95]]] : [[[-6.2, -3.3], [6.2, -3.3]], [[6.9, -1], [7.7, 7.2]], [[-7.6, 7.4], [-6.9, -.5]], [[-4.8, 7.75], [4.8, 7.75]], [[5.6, -2.4], [-5.6, -2.4]]];
    const aks = ['dosya', 'telefon', 'kupa', 'canta', 'tablet'];
    yollar.forEach((yl, k) => { if (!yuksek && k > 3) return; const f = kisi(salon, { etiket: 'salonYuru', hal: 'yuru', aksesuar: aks[k % 5], x: yl[0][0], z: yl[0][1] }); DYN.yuruyen.push({ f, yol: yl, y: 0, hiz: .82 + k * .06, t: k * .37 }); });
    const f = kisi(kopru, { hal: 'yuru', aksesuar: 'dosya', x: -1.6, y: KY, z: -6.35 }); DYN.yuruyen.push({ f, yol: [[-6.9, -6.42], [6.9, -6.42]], y: KY, hiz: .75, t: .2 }); }
  /* ---- satış kuryesi ---- */
  if (O.satis.length) { const f = kisi(salon, { hal: 'kutu', sac: 'bakir', model: 'atkuyrugu', kiyafet: { ustTip: 'bluz', altTip: 'pantolon', tulum: 1, ust: 0x6e1c2c, alt: 0x6e1c2c, kol: .35, yaka: 'yuvarlak', kemer: 0x1a1516, ayak: 0x1a1516 } }); f.kok.visible = false; DYN.kurye = { f, sira: 0, t: 0 }; }

  /* ---- ışıklar ---- */
  const hemi = new T.HemisphereLight(0xffe6d6, 0x2a1c20, .5); dunya.add(hemi);
  const gun = new T.DirectionalLight(0xffe0c0, 1.6); gun.position.set(6, dikey ? 30 : 18, 17); gun.target.position.set(0, dikey ? 9 : 2.5, -3);
  gun.castShadow = true; const sm = ctx.golgeBoy || 2048; gun.shadow.mapSize.set(sm, sm);
  Object.assign(gun.shadow.camera, dikey ? { left: -11, right: 11, top: 16, bottom: -15, near: 1, far: 60 } : { left: -19, right: 19, top: 13, bottom: -14, near: 1, far: 55 }); gun.shadow.bias = -.0004; gun.shadow.normalBias = .035; gun.shadow.radius = 3;
  dunya.add(gun, gun.target);
  const kIsik = new T.PointLight(0xffd2a0, 16, 13, 1.7); kIsik.position.set(0, KY + 2.5, -7.4); dunya.add(kIsik);
  const kanatIsik = [];
  if (dikey) { const l = new T.PointLight(0xffe0c4, 16, 20, 1.3); l.position.set(0, KY + 3.25 + katSay * KAT / 2, -3.2); dunya.add(l); kanatIsik.push(l); }
  else if (yuksek) for (const s of [-1, 1]) { const l = new T.PointLight(0xffe0c4, 12, 16, 1.4), v = new T.Vector3(s * kolon * OD * .5, 4.4, 3.4); kanat[s].updateMatrixWorld(true); kanat[s].localToWorld(v); l.position.copy(v); dunya.add(l); kanatIsik.push(l); }
  Object.assign(ISIK, { hemi, gun, kopru: kIsik, kanat: kanatIsik });

  /* ---- birleştir ---- */
  [salon, kopru, dis, ...Object.values(kanat)].forEach(z => kokBirlestir(z, MZ));
  [kopru, dis, ...Object.values(kanat)].forEach(z => z.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) o.castShadow = false; }));
  dunya.traverse(o => { if (o.isMesh && o.material && (o.material.userData.cam || o.material.transparent)) { o.castShadow = false; if (!DYN.aoGizle.includes(o)) DYN.aoGizle.push(o); } });
  dunya.updateMatrixWorld(true);
  DYN.zemin = { y: .004, x: 40, z: zeminD + 16, cz: zeminZ };

  function texEkle(t) { ctx.texKayit(t); return t; }
  function karis(a, b, t) { const r = (a >> 16 & 255) * (1 - t) + (b >> 16 & 255) * t, g = (a >> 8 & 255) * (1 - t) + (b >> 8 & 255) * t, bl = (a & 255) * (1 - t) + (b & 255) * t; return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl); }
  function odaBilgi(oda) {
    const a = oda.a, s = [];
    if (a) {
      const c = a._c; s.push(['Durum', a.tabela && a.tabela.y ? a.tabela.y : c.durum === 'kirmizi' ? 'Çökme sınırı aşıldı' : c.durum === 'sari' ? 'İzlemede' : c.durum === 'yesil' ? 'Sağlıklı' : 'Veri bekleniyor']);
      s.push(['Kurulum', typeof a.kurulu === 'number' ? fN(a.kurulu) : '—']); if (typeof a.kurulum7 === 'number') s.push(['Son 7 gün', '+' + fN(a.kurulum7)]);
      if (typeof a.crash === 'number') s.push(['Çökme oranı', '%' + String(a.crash).replace('.', ',')]); if (typeof a.anr === 'number') s.push(['Donma (ANR)', '%' + String(a.anr).replace('.', ',')]);
      if (typeof a.yeniSurumGun === 'number' && a.yeniSurumGun >= 0) s.push(['Yeni sürüm', a.yeniSurumGun === 0 ? 'bugün' : a.yeniSurumGun + ' gün önce']); if (c.satis) s.push(['Satış', 'son 7 günde var']);
      return { tur: 'app', baslik: a.ad, alt: 'Proje odası', renk: appRenk(a), satirlar: s, dugme: oda.dugme, git: oda.git, durum: c.durum };
    }
    if (oda.tur === 'zamanname') { if (O.site) { if (typeof O.site.tik7 === 'number') s.push(['Son 7 gün', fN(O.site.tik7) + ' tık']); if (typeof O.site.tik28 === 'number') s.push(['Son 28 gün', fN(O.site.tik28) + ' tık']); } return { tur: 'site', baslik: 'Zamanname', alt: 'Tarih hikâyeleri sitesi', satirlar: s, dugme: oda.dugme, git: oda.git }; }
    if (oda.tur === 'findik') { if (O.yt) { if (typeof O.yt.abone === 'number') s.push(['Abone', fN(O.yt.abone)]); if (typeof O.yt.izlenme7 === 'number') s.push(['Son 7 gün', fKisa(O.yt.izlenme7) + ' izlenme']); } return { tur: 'kanal', baslik: 'Fındık Film Stüdyosu', alt: 'Fındık\'ın Masal Ormanı · YouTube', satirlar: s, dugme: oda.dugme, git: oda.git }; }
    const acik = { cay: 'Ekibin çay ve kahve molası', dinlenme: 'Dinlenme ve sohbet alanı', sunucu: 'Yayın ve veri sunucuları', teras: 'Boğaz manzaralı teras · bayraklar', yakinda: 'Yeni proje için ayrılmış alan' }[oda.tur] || '';
    return { tur: oda.tur, baslik: oda.ad === 'YAKINDA' ? 'Yakında' : oda.ad, alt: acik, satirlar: s };
  }

  /* --- tek proje odası (yerel: ön cam +z) --- */
  function odaKur(kg, x, y0, oda) {
    const g = grup(kg, x, y0, -DD / 2), W = OD - .06, D = DD, H = OH, a = oda.a, c = a ? a._c : null;
    const vurgu = a && appRenk(a) ? new T.Color(appRenk(a)).getHex() : ({ zamanname: 0x9a6a46, findik: 0x2f7a4a, cay: 0xa8462e, dinlenme: 0x7a1f33, sunucu: 0x3f8a7a, teras: 0x8a4a6a, yakinda: 0x3a3436 })[oda.tur] || P.bordo;
    const los = oda.tur === 'yakinda', teras = oda.tur === 'teras';
    B(g, 0, .02, 0, W, .04, D, los ? MZ.renk(0x2a2426, .8) : oda.tur === 'sunucu' ? MZ.renk(0x3a3a3c, .35, .3) : dk('ahsap', oda.tur === 'cay' ? 0xb88a60 : 0x8a6248), false);
    if (!teras) B(g, 0, H / 2, -D / 2, W, H, .08, los ? MZ.renk(0x221d1f, .85) : dk('cita', karis(vurgu, 0x4a4244, .6)), false);
    for (const k of [-1, 1]) B(g, k * W / 2, H / 2, 0, .06, H, D, MZ.renk(los ? 0x1f1a1c : 0x3a3335, .85), false);
    B(g, 0, H - .02, 0, W, .04, D, MZ.renk(0x1c1819, .9), false);
    if (!los && !teras) { B(g, 0, H - .05, .1, W * .62, .03, .42, mLamba, false); B(g, 0, H - .18, -D / 2 + .06, W - .2, .04, .04, ledRenkC(vurgu), false); { const yk = duzlem(g, W - .12, H - .25, yikaT, 0, H / 2 - .05, -D / 2 + .048, 0, { katki: true, renk: karis(vurgu, 0xffffff, .25) }); yk.material.opacity = .55; yk.material.fog = false; } B(g, 0, .046, .15, W * .68, .012, D * .55, dk('hali', karis(vurgu, 0x2a2224, .45)), false); }
    if (!teras) { B(g, 0, 1.24, D / 2, W, 2.44, .03, mCam, false); for (const k of [-1, 1]) B(g, k * W / 2 * .985, 1.3, D / 2, .05, 2.5, .05, mMetalK, false); }
    B(g, 0, 2.69, D / 2 + .01, W, .42, .07, mSiyahP, false);
    const adY = upTR(oda.ad);
    const altY = a ? (a.tabela && a.tabela.y ? a.tabela.y : (typeof a.kurulu === 'number' ? fN(a.kurulu) + ' kurulum' : 'veri bekleniyor')) : los ? 'YENİ PROJE ALANI' : oda.tur === 'findik' ? (O.yt && O.yt.var && typeof O.yt.abone === 'number' ? fN(O.yt.abone) + ' abone' : 'YouTube kanalı') : oda.tur === 'zamanname' ? (O.site && typeof O.site.tik7 === 'number' ? 'son 7 gün ' + fN(O.site.tik7) + ' tık' : 'tarih sitesi') : '';
    duzlem(g, W - .5, .36, tabelaTex(adY, altY || null, { w: 1024, h: 210, zemin: '#161213', kenar: hexCss(vurgu), renk: los ? '#a89a92' : '#fff1e2' }), -.15, 2.69, D / 2 + .05, 0);
    if (a) { const dr = c.durum, lr = dr === 'kirmizi' ? P.kirmizi : dr === 'sari' ? 0xe0a030 : dr === 'yesil' ? P.yesil : 0x6b6365; const lm = MZ.ekle(new T.MeshStandardMaterial({ color: lr, emissive: lr, emissiveIntensity: dr === 'gri' ? .2 : 2.2, roughness: .3 })); const l = S(g, W / 2 - .2, 2.69, D / 2 + .08, .07, .07, .07, lm, false); l.userData.dyn = 1; if (c.kirmizi) DYN.lamba.push(lm); }
    const oturan = (mx, mz, ry, monTur, o) => { const m = masaCalisma(g, mx, 0, mz, ry, 1.25, monTur); koltuk(m, 0, 0, .62, 0); return kisi(m, Object.assign({ hal: 'otur-yaz', x: 0, z: .6, ry: Math.PI }, o || {})); };
    const afis = (ad, renk, px, py, w, h) => { const cnv = tuval(512, Math.round(512 * h / w)), q = cnv.getContext('2d'); q.fillStyle = '#100c0e'; q.fillRect(0, 0, cnv.width, cnv.height); oyunCiz(q, 8, 8, cnv.width - 16, cnv.height - 16, ad, renk); B(g, px, py, -D / 2 + .06, w + .08, h + .08, .04, mSiyahP, false); duzlem(g, w, h, tex(cnv), px, py, -D / 2 + .085, 0); };
    if (oda.tur === 'app') {
      afis(a.ad, appRenk(a), -.55, 1.62, 1.5, 1.0);
      oturan(.62, -.35, Math.PI, c.kirmizi ? 1 : 2);
      bitki(g, W / 2 - .3, 0, -D / 2 + .32, .85, 1);
      projeObje(g, a.ad, vurgu, W, D);
      const ek = Math.max(0, Math.min(yuksek ? 5 : 3, c.isci)), yer = [[-.2, .75, 2.5, 'sohbet'], [.45, .95, -2.7, 'tablet'], [-1.0, .25, 1.0, 'kahve'], [1.05, .55, -2.0, 'telefon'], [-.55, -.2, .3, 'sohbet']];
      for (let k = 0; k < ek; k++) { const p = yer[k]; kisi(g, { x: p[0], z: p[1], ry: p[2], hal: p[3], golge: false }); }
      if (c.kirmizi) { // teknisyen + HATA ekranı
        const tf = kisi(g, { x: 1.05, z: .35, ry: Math.PI * .92, yelek: true, hal: 'tablet', kiyafet: 1, sac: 'siyah', model: 'atkuyrugu' }); DYN.tekn.push(tf);
        const hc = tuval(256, 128), hx = hc.getContext('2d'); hx.fillStyle = '#3a0c10'; hx.fillRect(0, 0, 256, 128); hx.fillStyle = '#ff5a50'; hx.font = '700 54px ' + FONT; hx.textAlign = 'center'; hx.textBaseline = 'middle'; hx.fillText('! HATA', 128, 66);
        duzlem(g, .8, .4, tex(hc), .78, 2.2, -D / 2 + .09, 0);
      }
      if (c.konfeti) { const pc = tuval(1024, 200), px = pc.getContext('2d'); px.fillStyle = '#1f7a4a'; rr(px, 0, 0, 1024, 200, 24); px.fill(); px.fillStyle = '#f6fff4'; px.textAlign = 'center'; px.textBaseline = 'middle'; px.font = '800 96px ' + FONT; px.fillText('★ YENİ SÜRÜM', 512, 104); duzlem(g, 1.9, .37, tex(pc), 0, 2.22, D / 2 + .05, 0); konfetiKur(g, W, D); }
    } else if (oda.tur === 'findik') {
      B(g, 0, 1.4, -D / 2 + .08, W - .3, 2.6, .04, MZ.renk(0x2fae4a, .95), false); B(g, 0, .05, -.55, W - .3, .02, 1.3, MZ.renk(0x2fae4a, .95), false);
      for (const k of [-1, 1]) { const sb = grup(g, k * 1.05, 0, .25); C(sb, 0, .85, 0, .018, 1.7, mMetalK, false); for (let i = 0; i < 3; i++) { const ay = C(sb, Math.cos(i * 2.1) * .14, .12, Math.sin(i * 2.1) * .14, .012, .34, mMetalK, false); ay.rotation.set(Math.sin(i * 2.1) * .8, 0, -Math.cos(i * 2.1) * .8); } const kt = grup(sb, 0, 1.8, 0); kt.rotation.set(.25, -k * .55, 0); B(kt, 0, 0, 0, .55, .55, .14, mSiyahP, false); B(kt, 0, 0, -.075, .5, .5, .01, mLamba, false); }
      const kam = grup(g, .15, 0, .8); for (let k = 0; k < 3; k++) { const ay = C(kam, Math.cos(k * 2.1) * .16, .56, Math.sin(k * 2.1) * .16, .014, 1.15, mMetalK, false); ay.rotation.set(Math.sin(k * 2.1) * .28, 0, -Math.cos(k * 2.1) * .28); }
      B(kam, 0, 1.2, 0, .2, .17, .32, mSiyahP, false); C(kam, 0, 1.2, -.22, .065, .16, mSiyahP, false).rotation.x = Math.PI / 2; B(kam, .12, 1.3, .05, .02, .12, .16, mEkran, false);
      // fındık + sincap maskotu (kanalın karakteri)
      const fx = -.75, fz = -.55; S(g, fx, .2, fz, .16, .2, .16, MZ.renk(0xb8743a, .5)); S(g, fx, .37, fz, .17, .08, .17, MZ.renk(0x6a4326, .8)); C(g, fx, .46, fz, .02, .06, MZ.renk(0x4a2e1a, .8), false);
      const kl = MZ.ekle(new T.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff2a2a, emissiveIntensity: 2 })); const kr = S(g, W / 2 - .45, 2.3, -D / 2 + .12, .06, .06, .06, kl, false); kr.userData.dyn = 1;
      const kc = tuval(256, 80), kx = kc.getContext('2d'); kx.fillStyle = '#2a0808'; kx.fillRect(0, 0, 256, 80); kx.fillStyle = '#ff5050'; kx.font = '700 46px ' + FONT; kx.textAlign = 'center'; kx.textBaseline = 'middle'; kx.fillText('KAYIT', 128, 42); duzlem(g, .5, .16, tex(kc), W / 2 - .9, 2.3, -D / 2 + .12, 0);
      const canli = O.yt && typeof O.yt.yeniGun === 'number' && O.yt.yeniGun >= -1 && O.yt.yeniGun <= 2; DYN.kayit.push({ m: kl, canli });
      kisi(g, { x: 0, z: -.45, ry: .1, hal: 'sohbet', sac: 'kizil', model: 'dalgali', kiyafet: 12 }); kisi(g, { x: .75, z: .95, ry: Math.PI + .3, hal: 'tablet' });
    } else if (oda.tur === 'zamanname') {
      raf(g, -.75, 0, -D / 2 + .22, 1.5, 2.3, 0); raf(g, .78, 0, -D / 2 + .22, 1.1, 2.3, 0);
      // kum saati + küre + sütun (tarih)
      const kx = -1.05, kz = .35; C(g, kx, .45, kz, .17, .9, MZ.renk(0xe9e1d6, .7)); C(g, kx, .93, kz, .2, .06, MZ.renk(0xe9e1d6, .7), false); C(g, kx, 1.0, kz, .09, .02, mAltin, false); C(g, kx, 1.3, kz, .09, .02, mAltin, false);
      const k1 = M(G.cone, mCam, g, kx, 1.08, kz, .075, .14, .075, false); k1.rotation.x = Math.PI; M(G.cone, mCam, g, kx, 1.22, kz, .075, .14, .075, false); S(g, kx, 1.05, kz, .05, .03, .05, MZ.renk(0xd8a640, .8), false);
      S(g, 1.1, 1.02, .5, .16, .16, .16, MZ.renk(0x4a7a6a, .5)); C(g, 1.1, .4, .5, .03, .8, mMetal, false); C(g, 1.1, .02, .5, .16, .03, mAhsapK, false);
      oturan(.25, .25, Math.PI, 0, { sac: 'platin', model: 'kut' });
    } else if (oda.tur === 'cay') {
      B(g, 0, .46, -D / 2 + .36, W - .3, .92, .6, mAhsapK); B(g, 0, .94, -D / 2 + .36, W - .24, .04, .66, MZ.renk(0xe8e0d6, .22));
      B(g, -.75, 1.2, -D / 2 + .36, .34, .46, .36, dk('metal', 0xb8b0aa)); C(g, -.75, 1.03, -D / 2 + .56, .03, .08, mSiyahP, false); B(g, -.75, 1.36, -D / 2 + .545, .2, .08, .01, mEkran, false);
      C(g, -.2, 1.07, -D / 2 + .36, .1, .22, dk('metal', 0xc9c2bc)); C(g, -.2, 1.26, -D / 2 + .36, .075, .16, dk('metal', 0xc9c2bc)); S(g, -.2, 1.36, -D / 2 + .36, .02, .02, .02, mSiyahP, false);
      for (let k = 0; k < 6; k++) { C(g, .2 + k * .13, 1.0, -D / 2 + .3, .022, .075, MZ.renk(0xa8462e, .15), false); C(g, .2 + k * .13, .965, -D / 2 + .3, .04, .008, MZ.renk(0xf2ede4, .3), false); }
      for (let r = 0; r < 2; r++) { B(g, .45, 1.65 + r * .4, -D / 2 + .16, 1.3, .03, .22, mAhsap, false); for (let k = 0; k < 7; k++) C(g, -.1 + k * .18, 1.72 + r * .4, -D / 2 + .16, .035, .1, MZ.renk([0xf2ede4, 0x7a1f33, 0x2c5a3f, 0xd8a640][(k + r) % 4], .4), false); }
      for (const k of [-.5, .5]) { C(g, k, 2.35, .3, .006, .8, mMetalK, false); M(G.cone, MZ.renk(0xa8462e, .5), g, k, 1.92, .3, .16, .2, .16, false); S(g, k, 1.86, .3, .05, .05, .05, mLamba, false); }
      C(g, .55, .52, .55, .3, .04, mAhsap); C(g, .55, .26, .55, .03, .5, mMetal, false); C(g, .55, .01, .55, .2, .02, mMetal, false);
      kisi(g, { x: -.35, z: -.1, ry: Math.PI * .95, hal: 'ayakta', sac: 'bal', model: 'topuz' }); kisi(g, { x: .1, z: .7, ry: 1.2, hal: 'kahve' }); kisi(g, { x: 1.0, z: .75, ry: -1.6, hal: 'sohbet' });
    } else if (oda.tur === 'dinlenme') {
      kanepe(g, -.15, 0, -.85, 0, 0x7a1f33, 2.0); sehpa(g, -.1, 0, .1, .36); B(g, 0, .05, 0, 2.3, .012, 1.7, dk('hali', 0xc9a67c), false);
      { const fg = grup(g, -W / 2 + .3, 0, .7); C(fg, 0, .8, 0, .014, 1.6, mMetal, false); C(fg, 0, .01, 0, .15, .02, mMetal, false); M(G.cone, MZ.renk(0xe9dccb, .6), fg, 0, 1.6, 0, .2, .28, .2, false); S(fg, 0, 1.52, 0, .06, .06, .06, mLamba, false); }
      bitki(g, W / 2 - .3, 0, .7, 1.1); raf(g, 1.0, 0, -D / 2 + .2, .7, 1.5, 0);
      kisi(g, { hal: 'otur-kahve', x: -.55, z: -.8, ry: 0, koltukY: .38, sac: 'kizil' }); kisi(g, { hal: 'otur-capraz', x: .3, z: -.8, ry: -.2, koltukY: .38 }); kisi(g, { x: .95, z: .25, ry: -2.3, hal: 'sohbet' });
    } else if (oda.tur === 'sunucu') {
      const ledC = tuval(64, 256), lx = ledC.getContext('2d'); lx.fillStyle = '#0e0c0e'; lx.fillRect(0, 0, 64, 256); for (let i = 0; i < 44; i++) { lx.fillStyle = Math.random() > .22 ? '#3fe08a' : '#ffb040'; lx.fillRect(6 + (i % 4) * 14, 8 + Math.floor(i / 4) * 22, 7, 4); lx.fillStyle = '#1c1a1e'; lx.fillRect(4, 16 + Math.floor(i / 4) * 22, 56, 2); }
      const ledT = tex(ledC), lm = MZ.ekle(new T.MeshBasicMaterial({ map: ledT })); DYN.sunucu.push(lm);
      for (let k = 0; k < 4; k++) { B(g, -1.05 + k * .7, 1.08, -.62, .58, 2.16, .72, MZ.renk(0x171516, .45, .5)); const d = new T.Mesh(new T.PlaneGeometry(.46, 1.95), lm); d.position.set(-1.05 + k * .7, 1.08, -.255); d.userData.dyn = 1; d.userData.kendiGeo = 1; g.add(d); B(g, -1.05 + k * .7, 1.08, -.25, .5, 2.0, .01, mCam, false); }
      B(g, 0, H - .25, -.2, W - .4, .06, .3, MZ.renk(0x2a2627, .5, .6), false); for (let k = 0; k < 5; k++) B(g, -1.1 + k * .5, .03, .5, .46, .02, .46, MZ.renk(k % 2 ? 0x4a4a4c : 0x3a3a3c, .3, .4), false);
      kisi(g, { x: .35, z: .6, ry: Math.PI - .2, hal: 'tablet', kiyafet: 8 });
    } else if (teras) {
      const tc = tuval(512, 256); DYN.terasCnv = tc; const tt = tex(tc); DYN.terasT = tt; duzlem(g, W + .4, H, tt, 0, H / 2, -D / 2 - .4, 0);
      B(g, 0, .03, 0, W, .03, D, dk('ahsap', 0xb89a78), false); bitki(g, -1.15, 0, -.95, 1.2); bitki(g, 1.15, 0, .7, 1.0, 1);
      B(g, 0, .5, D / 2, W, 1.0, .03, mCam, false); B(g, 0, 1.02, D / 2, W, .04, .06, mMetal, false); B(g, 0, .5, -D / 2 + .05, W, 1.0, .03, mCam, false);
      C(g, .95, .36, .1, .3, .03, mAhsapA); C(g, .95, .18, .1, .03, .36, mMetal, false);
      bayraklarKur(g, 0, 0, -.55);
      kisi(g, { x: -.95, z: .45, ry: .6, hal: 'kahve', sac: 'platin', model: 'uzun', kiyafet: 10 });
    } else if (los) {
      B(g, -.5, .3, -.6, .9, .6, .6, MZ.renk(0x4a4244, .9)); B(g, .5, .22, -.3, .6, .44, .6, MZ.renk(0x3e3739, .9)); B(g, -.4, .75, -.6, .5, .3, .4, MZ.renk(0x443d3f, .9));
      for (const k of [-1, 1]) { const m = B(g, .95 + k * .16, .8, .3, .035, 1.6, .05, mAhsapA, false); m.rotation.z = -k * .18; } for (let k = 0; k < 4; k++) B(g, .95, .3 + k * .33, .3, .3 - k * .03 + .06, .025, .04, mAhsapA, false);
    }
    hit(g, 0, H / 2, 0, W, H, D, odaBilgi(oda));
  }
  function ledRenkC(hex) { let m = ledOn.get(hex); if (!m) { m = ledRenk(hex); ledOn.set(hex, m); } return m; }

  /* her projenin kendi objesi (oyunun kimliği) */
  function projeObje(g, ad, vurgu, W, D) {
    const a = String(ad || '').toLocaleLowerCase('tr-TR'), px = -1.0, pz = .5, kaide = (h = .7) => { C(g, px, h / 2, pz, .26, h, MZ.renk(0x2a2627, .4, .3)); C(g, px, h + .012, pz, .28, .025, ledRenkC(vurgu), false); };
    if (/arrow|ok/.test(a)) { kaide(.5); const rk = [0xe8742a, 0x3fae6e]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const k = B(g, px - .2 + i * .2, .64 + j * .2, pz, .18, .18, .07, MZ.renk(rk[(i + j) % 2], .4)); const ok = M(G.cone, MZ.renk(0xfff6e8, .5), g, px - .2 + i * .2, .64 + j * .2, pz + .045, .055, .1, .02, false); ok.rotation.z = ((i * 3 + j) % 4) * Math.PI / 2; void k; } }
    else if (/miyo|kedi|mırnav/.test(a)) { kaide(.6); const tuy = MZ.renk(0xf3e8f0, .9), pembe = MZ.renk(0xe88aa0, .7); S(g, px, .84, pz, .2, .22, .18, tuy); S(g, px, 1.16, pz + .02, .17, .15, .15, tuy); for (const k of [-1, 1]) { const ku = M(G.cone, tuy, g, px + k * .1, 1.32, pz + .02, .06, .12, .05); void ku; S(g, px + k * .06, 1.18, pz + .155, .022, .028, .012, MZ.renk(0x3a2a33, .3), false); S(g, px + k * .09, .68, pz + .12, .06, .05, .07, tuy, false); } S(g, px, 1.13, pz + .165, .018, .014, .012, pembe, false); const kuy = M(G.tor, tuy, g, px + .2, .78, pz - .08, .13, .13, .25); kuy.rotation.y = .5; B(g, px, 1.02, pz + .01, .2, .03, .17, pembe, false); }
    else if (/bereket|çiftlik/.test(a)) { const kasa = (x, y, z, r) => { B(g, x, y, z, .5, .06, .36, mAhsapA); for (const k of [-1, 1]) { B(g, x, y + .12, z + k * .17, .5, .2, .025, mAhsapA); B(g, x + k * .24, y + .12, z, .025, .2, .36, mAhsapA); } for (let i = 0; i < 6; i++) S(g, x - .15 + (i % 3) * .15, y + .2 + (i > 2 ? .04 : 0), z - .07 + Math.floor(i / 3) * .14, .075, .07, .075, MZ.renk(r, .5), false); }; kasa(px, .04, pz, 0xc8402e); kasa(px + .08, .3, pz - .04, 0xe8a23a); kasa(px - .1, .56, pz + .02, 0x6a9a3e); const cv = S(g, px + .62, .26, pz + .15, .2, .28, .17, MZ.renk(0xc9b28a, .95)); void cv; }
    else if (/zarf/.test(a)) { kaide(.55); const krem = MZ.renk(0xf6ecdc, .7), mu = MZ.renk(0xa8462e, .5); const z1 = B(g, px, 1.0, pz, .56, .38, .03, krem); z1.rotation.set(-.12, .3, 0); const fl = M(G.cone, MZ.renk(0xe9dccb, .7), g, px + .005, 1.09, pz + .022, .3, .2, .01, false); fl.rotation.set(Math.PI - .12, .3 + Math.PI / 4, 0); S(g, px + .01, 1.0, pz + .04, .04, .04, .015, mu, false); for (let i = 0; i < 5; i++) { const z = B(g, px + .6, .05 + i * .028, pz + .1, .4, .022, .28, i % 2 ? krem : MZ.renk(0xe9dccb, .7), false); z.rotation.y = i * .2; } }
    else if (/lid|koç|vatandaş/.test(a)) { const cnv = tuval(256, 320), q = cnv.getContext('2d'); q.fillStyle = '#f6ecdc'; q.fillRect(0, 0, 256, 320); q.fillStyle = '#2c7a55'; q.font = '700 44px ' + FONT; q.fillText('TEST', 22, 54); for (let i = 0; i < 5; i++) { q.strokeStyle = '#3a3436'; q.lineWidth = 4; q.strokeRect(24, 82 + i * 46, 26, 26); if (i !== 3) { q.strokeStyle = '#2c7a55'; q.lineWidth = 6; q.beginPath(); q.moveTo(28, 96 + i * 46); q.lineTo(36, 104 + i * 46); q.lineTo(52, 82 + i * 46); q.stroke(); } q.fillStyle = '#8a7a70'; q.fillRect(64, 90 + i * 46, 150 - (i % 3) * 30, 9); }
      const eg = grup(g, px, 0, pz); eg.rotation.y = .5; for (const k of [-1, 1]) { const ay = B(eg, k * .28, .8, -.05, .03, 1.6, .03, mAhsapA, false); ay.rotation.z = -k * .1; } B(eg, 0, 1.15, 0, .62, .78, .025, MZ.renk(0xf2ede4, .6)); duzlem(eg, .56, .7, tex(cnv), 0, 1.15, .016, 0); for (let i = 0; i < 4; i++) B(g, px + .6, .04 + i * .05, pz + .2, .3, .045, .22, MZ.renk([0x2c7a55, 0x7a1f33, 0xd8a640, 0xe9dccb][i], .7), false).rotation.y = i * .25; }
    else if (/mozaik/.test(a)) { const rk = [0xd8a640, 0xd8323a, 0x3fae6e, 0xf2e6d4, 0xc8648a]; const mg = grup(g, px, 0, pz); mg.rotation.y = .45; B(mg, 0, 1.0, -.03, .9, .9, .04, mSiyahP); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) B(mg, -.35 + i * .14, .65 + j * .14, 0, .125, .125, .03 + ((i * 7 + j * 3) % 3) * .012, MZ.renk(rk[(i * 7 + j * 3) % 5], .35), false); B(mg, 0, .3, 0, .5, .6, .3, MZ.renk(0x2a2627, .5)); }
    else if (/tidy|nook|düzen/.test(a)) { const rg = grup(g, px, 0, pz); rg.rotation.y = .5; raf(rg, 0, 0, 0, 1.0, 1.7, 0, 0); const rk = [0xd98aa0, 0x9ad0c8, 0xe9c79e, 0xb88ac8]; for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) B(rg, -.3 + i * .3, r * .425 + .16, .01, .24, .24, .22, MZ.renk(rk[(r + i) % 4], .7), false); }
    else if (/apex|yarış|araba/.test(a)) { kaide(.4); const kr = MZ.renk(0xd8323a, .25, .3); B(g, px, .56, pz, .9, .16, .4, kr); B(g, px - .05, .7, pz, .45, .14, .34, kr); B(g, px - .05, .71, pz, .4, .1, .36, mCam, false); for (const i of [-1, 1]) for (const j of [-1, 1]) C(g, px + i * .28, .5, pz + j * .2, .09, .07, mSiyahP, false).rotation.x = Math.PI / 2; }
    else { kaide(.75); const cnv = tuval(256, 256), q = cnv.getContext('2d'); q.fillStyle = hexCss(vurgu); q.fillRect(0, 0, 256, 256); q.fillStyle = '#fff6ea'; q.font = '700 130px ' + FONT; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(upTR(ad).slice(0, 2), 128, 136); const kp = B(g, px, 1.06, pz, .5, .5, .5, MZ.renk(vurgu, .4)); kp.rotation.y = .6; const d = duzlem(g, .44, .44, tex(cnv), px + Math.sin(.6) * .252, 1.06, pz + Math.cos(.6) * .252, .6); void d; }
  }

  function konfetiKur(g, W, D) {
    const N = 90, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), cs = [[.95, .3, .35], [.25, .75, .45], [.98, .8, .35], [.95, .93, .88], [.8, .45, .85]];
    const tohum = [];
    for (let i = 0; i < N; i++) { const c = cs[i % 5]; col.set(c, i * 3); tohum.push([(Math.random() - .5) * (W - .3), Math.random() * 2.6, (Math.random() - .5) * (D - .3), .3 + Math.random() * .5]); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
    const pm = MZ.ekle(new T.PointsMaterial({ size: .045, vertexColors: true, toneMapped: false }));
    const pts = new T.Points(geo, pm); pts.userData.dyn = 1; pts.frustumCulled = false; g.add(pts); DYN.konfeti.push({ geo, tohum });
  }
  function bayrakTex(i) {
    const c = tuval(384, 256), x = c.getContext('2d');
    if (i === 0) { x.fillStyle = '#e30a17'; x.fillRect(0, 0, 384, 256); x.fillStyle = '#fff'; x.beginPath(); x.arc(144, 128, 64, 0, 7); x.fill(); x.fillStyle = '#e30a17'; x.beginPath(); x.arc(160, 128, 51.2, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); for (let k = 0; k < 10; k++) { const a = Math.PI + k * Math.PI / 5, r = k % 2 ? 12.8 : 32; const px = 222 + Math.cos(a) * r, py = 128 + Math.sin(a) * r; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); x.fill(); }
    else if (i === 1) { x.fillStyle = '#f2b51a'; x.fillRect(0, 0, 192, 256); x.fillStyle = '#c8102e'; x.fillRect(192, 0, 192, 256); }
    else { x.fillStyle = '#6e1c2c'; x.fillRect(0, 0, 384, 256); x.fillStyle = '#f6e3d2'; x.textAlign = 'center'; x.font = '700 84px ' + FONT; x.fillText('DGS', 192, 128); x.font = '600 25px ' + FONT2; x.fillText('DEMİR GAMES STUDIO', 192, 176); }
    return tex(c);
  }
  function bayraklarKur(p, x, y, zc) {
    const ist = istanbul(), yari = O.yariZorla != null ? !!O.yariZorla : (ist.gun === 10 && ist.ay === 11); DYN.yariya = yari;
    const g = grup(p, x, y, zc);
    const mDir = MZ.renk(0xc9c2bc, .3, .8);
    for (let i = 0; i < 3; i++) {
      const px = -.95 + i * .95, h = 2.55;
      C(g, px, h / 2, -.2, .02, h, mDir); S(g, px, h + .02, -.2, .04, .04, .04, MZ.renk(P.altin, .3, .8));
      const fw = .72, fh = .48, geo = new T.PlaneGeometry(fw, fh, 14, 8); geo.translate(fw / 2, 0, 0);
      const arr = geo.attributes.position.array.slice();
      const m = MZ.ekle(new T.MeshStandardMaterial({ map: bayrakTex(i), side: T.DoubleSide, roughness: .85 }));
      const f = new T.Mesh(geo, m); f.position.set(px + .02, yari ? h * .55 : h - fh / 2 - .05, -.2); f.userData.dyn = 1; g.add(f);
      DYN.bayrak.push({ geo, arr, i, fw });
    }
  }

  /* =================== TUVAL ÇİZİMLERİ =================== */
  function gokCiz(v) {
    const c = DYN.gokCnv, x = c.getContext('2d'), W = c.width, H = c.height;
    const renk = { gunduz: ['#f6dcc4', '#f3c9a8', '#e9b996'], aksam: ['#4a2a4e', '#b5506a', '#f29a5c'], gece: ['#1a0f1c', '#2a1630', '#3d2236'] }[v];
    const g = x.createLinearGradient(0, 0, 0, H * .62); g.addColorStop(0, renk[0]); g.addColorStop(.6, renk[1]); g.addColorStop(1, renk[2]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (v === 'aksam') { const sg = x.createRadialGradient(W * .62, H * .56, 10, W * .62, H * .56, 220); sg.addColorStop(0, 'rgba(255,220,170,.95)'); sg.addColorStop(.25, 'rgba(255,170,110,.5)'); sg.addColorStop(1, 'rgba(255,120,90,0)'); x.fillStyle = sg; x.fillRect(0, 0, W, H); }
    if (v === 'gece') for (let i = 0; i < 160; i++) { x.fillStyle = 'rgba(255,240,230,' + (.3 + Math.random() * .6) + ')'; x.fillRect(Math.random() * W, Math.random() * H * .5, 2, 2); }
    // karşı kıyı tepeleri
    x.fillStyle = v === 'gece' ? '#1c1420' : v === 'aksam' ? '#4d2b3e' : '#a99486';
    x.beginPath(); x.moveTo(0, H * .62); for (let i = 0; i <= 20; i++) x.lineTo(i * W / 20, H * (.55 - Math.sin(i * .9) * .025 - Math.sin(i * 2.3) * .012)); x.lineTo(W, H * .64); x.lineTo(0, H * .64); x.fill();
    // kıyı ışıkları / pencereler
    for (let i = 0; i < 260; i++) { const px = Math.random() * W, py = H * (.56 + Math.random() * .07); x.fillStyle = v === 'gunduz' ? 'rgba(240,230,215,.5)' : 'rgba(255,' + (190 + Math.random() * 50 | 0) + ',130,' + (v === 'gece' ? .9 : .6) + ')'; x.fillRect(px, py, 3, 2); }
    // su
    const sg = x.createLinearGradient(0, H * .63, 0, H); sg.addColorStop(0, v === 'gunduz' ? '#c9a898' : v === 'aksam' ? '#7a3a52' : '#22141f'); sg.addColorStop(1, v === 'gunduz' ? '#a58376' : v === 'aksam' ? '#3e2034' : '#120a10'); x.fillStyle = sg; x.fillRect(0, H * .63, W, H);
    for (let i = 0; i < 300; i++) { x.fillStyle = v === 'gece' ? 'rgba(255,200,140,.25)' : 'rgba(255,225,200,.18)'; x.fillRect(Math.random() * W, H * (.64 + Math.random() * .36), 10 + Math.random() * 40, 1.5); }
    // Boğaz köprüsü silüeti
    const ky = H * .5, kx0 = W * .18, kx1 = W * .82; x.strokeStyle = v === 'gunduz' ? '#6e5a52' : '#241a22'; x.fillStyle = x.strokeStyle;
    x.fillRect(kx0 - 6, ky - 120, 12, 175); x.fillRect(kx1 - 6, ky - 120, 12, 175); x.fillRect(0, ky + 22, W, 9);
    x.lineWidth = 3; x.beginPath(); x.moveTo(0, ky - 20); x.quadraticCurveTo(kx0 / 2, ky - 40, kx0, ky - 118); x.quadraticCurveTo(W / 2, ky + 40, kx1, ky - 118); x.quadraticCurveTo((kx1 + W) / 2, ky - 40, W, ky - 20); x.stroke();
    x.lineWidth = 1; for (let i = 1; i < 30; i++) { const px = kx0 + (kx1 - kx0) * i / 30, t = i / 30, cy = (1 - t) * (1 - t) * (ky - 118) + 2 * (1 - t) * t * (ky + 40) + t * t * (ky - 118); x.beginPath(); x.moveTo(px, cy); x.lineTo(px, ky + 22); x.stroke(); }
    if (v !== 'gunduz') { x.fillStyle = 'rgba(255,120,200,.8)'; for (let i = 0; i < 40; i++) x.fillRect(kx0 + (kx1 - kx0) * i / 40, ky + 20, 4, 3); }
    // vapur
    x.fillStyle = v === 'gunduz' ? '#efe6dc' : '#d9cfc6'; x.fillRect(W * .34, H * .74, 120, 18); x.fillRect(W * .34 + 20, H * .74 - 14, 70, 14); x.fillStyle = '#2a2224'; x.fillRect(W * .34 + 45, H * .74 - 30, 10, 16);
    DYN.gokT.needsUpdate = true;
    if (DYN.terasCnv) { const t = DYN.terasCnv.getContext('2d'); t.drawImage(c, W * .1, 0, W * .5, H, 0, 0, DYN.terasCnv.width, DYN.terasCnv.height); DYN.terasT.needsUpdate = true; }
  }

  function ekranCiz() {
    const c = DYN.ekranCnv, x = c.getContext('2d'), W = c.width, H = c.height, dar = dikey;
    const ist = istanbul(), saat = String(ist.saat).padStart(2, '0') + ':' + String(ist.dk).padStart(2, '0');
    x.fillStyle = '#140f12'; x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(110,28,44,.35)'); g.addColorStop(1, 'rgba(20,15,18,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    // üst bar
    x.fillStyle = '#6e1c2c'; x.fillRect(0, 0, W, dar ? 74 : 62); x.fillStyle = '#fbeadc'; x.textBaseline = 'middle'; x.textAlign = 'left';
    x.font = '700 ' + (dar ? 40 : 34) + 'px ' + FONT; x.fillText(dar ? 'CANLI STÜDYO EKRANI' : 'DEMİR GAMES STUDIO  ·  CANLI STÜDYO EKRANI', 34, dar ? 38 : 32);
    x.textAlign = 'right'; x.font = '700 ' + (dar ? 44 : 36) + 'px ' + FONT; x.fillText(saat, W - 34, dar ? 38 : 32);
    x.fillStyle = '#ff5a5a'; x.beginPath(); x.arc(W - (dar ? 170 : 150), dar ? 38 : 32, 10, 0, 7); x.fill();
    const kart = (X, Y, w, h, r = 22, renk = 'rgba(255,240,230,.06)') => { x.fillStyle = renk; rr(x, X, Y, w, h, r); x.fill(); };
    const top = dar ? 96 : 82, alt = H - 18;
    // sol: kurulum + gelir
    const sw = dar ? 760 : 560;
    kart(24, top, sw, (alt - top) / 2 - 10); kart(24, top + (alt - top) / 2 + 4, sw, (alt - top) / 2 - 14);
    const h2 = (alt - top) / 2;
    x.textAlign = 'left'; x.fillStyle = '#e9c9b9'; x.font = '600 ' + (dar ? 40 : 30) + 'px ' + FONT2; x.fillText('TOPLAM KURULUM', 54, top + (dar ? 46 : 40));
    x.fillStyle = '#ffffff'; x.font = '700 ' + (dar ? 148 : 112) + 'px ' + FONT; x.fillText(fN(O.kurulum), 50, top + h2 * .58);
    x.fillStyle = '#7fe0a2'; x.font = '600 ' + (dar ? 40 : 30) + 'px ' + FONT2; x.fillText('▲ ' + fN(O.kurulum7) + ' son 7 gün', 54, top + h2 * .87);
    const gy = top + h2 + 4;
    x.fillStyle = '#e9c9b9'; x.font = '600 ' + (dar ? 40 : 30) + 'px ' + FONT2; x.fillText('GELİR · HAZİNE', 54, gy + (dar ? 46 : 40));
    x.fillStyle = '#f6d48f'; x.font = '700 ' + (dar ? 140 : 106) + 'px ' + FONT; sigdir(x, fPara(O.gelir), sw - 60, dar ? 140 : 106, '700'); x.fillText(fPara(O.gelir), 50, gy + h2 * .58);
    x.fillStyle = '#e9c9b9'; x.font = '600 ' + (dar ? 36 : 28) + 'px ' + FONT2; x.fillText(O.satis.length ? '₺ satış: ' + O.satis.map(a => a.ad).join(', ') : 'Son 7 günde satış yok', 54, gy + h2 * .86, sw - 60);
    // orta: şeritler + oyunlar
    const mx = 24 + sw + 24, mw = dar ? W - mx - 24 : 800;
    let yy = top;
    const serit = (renk, yazi, sag) => { const hh = dar ? 104 : 74; x.fillStyle = renk; rr(x, mx, yy, mw, hh, 16); x.fill(); x.fillStyle = '#ffffff'; x.textAlign = 'left'; sigdir(x, yazi, mw - (sag ? 360 : 40), dar ? 54 : 40, '700'); x.fillText(yazi, mx + 24, yy + hh / 2 + 2); if (sag) { x.textAlign = 'right'; x.font = '600 ' + (dar ? 34 : 26) + 'px ' + FONT2; x.fillText(sag, mx + mw - 22, yy + hh / 2 + 2); } yy += hh + 14; };
    if (O.konfeti.length) serit('#1f7a4a', '★ YENİ SÜRÜM: ' + O.konfeti.map(a => a.ad).join(', '), O.konfeti[0].yeniSurumGun === 0 ? 'bugün yayında' : O.konfeti[0].yeniSurumGun + ' gün önce');
    else if (O.yeni) serit('#2c4a3a', 'En yeni sürüm: ' + O.yeni.ad, O.yeni.yeniSurumGun + ' gün önce');
    if (O.cokme.length) serit('#a51f2a', '! ÇÖKME: ' + O.cokme.map(a => a.ad).join(', '), dar ? null : 'Teknik Destek yolda');
    else serit('#2b3a30', '✓ Çökme sınırını aşan uygulama yok', null);
    if (!dar) {
      // oyunlardan canlı görüntü
      const oy = O.apps.slice(0, 3), gh = alt - yy - 44, gw = (mw - 28) / 3;
      x.fillStyle = '#e9c9b9'; x.font = '600 24px ' + FONT2; x.textAlign = 'left'; x.fillText('OYUNLARDAN CANLI GÖRÜNTÜ', mx + 4, alt - 14);
      oy.forEach((a, k) => oyunCiz(x, mx + k * (gw + 14), yy, gw, gh, a.ad, appRenk(a)));
    } else {
      const oy = O.apps.slice(0, 3), gh = alt - yy, gw = (mw - 28) / 3;
      oy.forEach((a, k) => oyunCiz(x, mx + k * (gw + 14), yy, gw, gh, a.ad, appRenk(a)));
    }
    // sağ: proje kartları
    if (!dar) {
      const rx = mx + mw + 24, rw = W - rx - 24, liste = O.apps.slice(0, 10), n = Math.max(1, liste.length);
      const enCok = Math.max(1, ...liste.map(a => a.kurulu || 0));
      const kol = n > 5 ? 2 : 1, satir = Math.ceil(n / kol), ch = (alt - top - (satir - 1) * 10) / satir, cw = (rw - (kol - 1) * 12) / kol;
      liste.forEach((a, k) => {
        const X = rx + (k % kol) * (cw + 12), Y = top + Math.floor(k / kol) * (ch + 10); kart(X, Y, cw, ch, 14);
        const d = a._c.durum; x.fillStyle = d === 'kirmizi' ? '#ff4a4a' : d === 'sari' ? '#f0b040' : d === 'yesil' ? '#4fd08a' : '#857a7c'; x.beginPath(); x.arc(X + 22, Y + ch * .36, 9, 0, 7); x.fill();
        x.fillStyle = '#fff3ea'; x.textAlign = 'left'; sigdir(x, a.ad, cw - 140, Math.min(30, ch * .34), '700'); x.fillText(a.ad, X + 40, Y + ch * .36);
        x.textAlign = 'right'; x.fillStyle = '#e9c9b9'; x.font = '600 ' + Math.min(26, ch * .3) + 'px ' + FONT2; x.fillText(typeof a.kurulu === 'number' ? fKisa(a.kurulu) : '—', X + cw - 16, Y + ch * .36);
        const bw = cw - 56; x.fillStyle = 'rgba(255,255,255,.1)'; rr(x, X + 40, Y + ch * .66, bw, 8, 4); x.fill();
        x.fillStyle = appRenk(a) || '#c8546a'; rr(x, X + 40, Y + ch * .66, Math.max(6, bw * (a.kurulu || 0) / enCok), 8, 4); x.fill();
      });
      if (O.apps.length > 10) { x.fillStyle = '#e9c9b9'; x.textAlign = 'right'; x.font = '600 22px ' + FONT2; x.fillText('+' + (O.apps.length - 10) + ' proje', W - 30, alt - 6); }
    }
    DYN.ekranT.needsUpdate = true;
    // akan yazı
    const t = DYN.tkCnv.getContext('2d'); t.fillStyle = '#1b1416'; t.fillRect(0, 0, 2048, 64); t.fillStyle = '#f4dccd'; t.font = '600 32px ' + FONT2; t.textBaseline = 'middle'; t.textAlign = 'left';
    const parca = O.apps.map(a => a.ad + (typeof a.kurulu === 'number' ? ' · ' + fN(a.kurulu) + ' kurulum' : '') + (a.tabela && a.tabela.y ? ' · ' + a.tabela.y : '')).concat(O.yt && typeof O.yt.izlenme7 === 'number' ? ['Fındık\'ın Masal Ormanı · ' + fKisa(O.yt.izlenme7) + ' izlenme / 7 gün'] : []).concat(O.site && typeof O.site.tik7 === 'number' ? ['Zamanname · ' + fN(O.site.tik7) + ' tık / 7 gün'] : []);
    t.fillText(parca.join('   ◆   ') + '   ◆   ', 10, 34); DYN.tkCnv.dirty = 0; DYN.ticker.needsUpdate = true;
    // hazine tabelası
    const hz = DYN.hzCnv.getContext('2d'); hz.fillStyle = '#1a1416'; rr(hz, 2, 2, 508, 124, 16); hz.fill(); hz.strokeStyle = '#d8a640'; hz.lineWidth = 4; hz.stroke(); hz.fillStyle = '#f6d48f'; hz.textAlign = 'center'; hz.textBaseline = 'middle'; sigdir(hz, fPara(O.gelir), 470, 70, '700'); hz.fillText(fPara(O.gelir), 256, 66); DYN.hzT.needsUpdate = true;
  }

  function kpiCiz() {
    const c = DYN.kpiCnv; if (!c) return; const x = c.getContext('2d'), W = c.width, H = c.height; x.fillStyle = '#0f0c0d'; x.fillRect(0, 0, W, H);
    const kut = [['KURULUM', fN(O.kurulum), '#7fe0a2'], ['GELİR', fPara(O.gelir), '#f6d48f'], ['YENİ SÜRÜM', O.konfeti.length ? O.konfeti[0].ad : (O.yeni ? O.yeni.ad : '—'), '#7fe0a2'], ['ÇÖKME', O.cokme.length ? O.cokme.map(a => a.ad).join(', ') : 'yok', O.cokme.length ? '#ff7a70' : '#7fe0a2'], ['SATIŞ', O.satis.length ? O.satis.length + ' uygulama' : 'yok', '#f6d48f'], ['PROJE', String(O.apps.length), '#e9c9b9']];
    const w = W / kut.length; kut.forEach((k, i) => { x.fillStyle = 'rgba(255,240,230,.07)'; rr(x, i * w + 10, 12, w - 20, H - 24, 16); x.fill(); x.strokeStyle = 'rgba(216,120,130,.5)'; x.lineWidth = 2; x.stroke(); x.fillStyle = '#e9c9b9'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.font = '600 26px ' + FONT2; x.fillText(k[0], i * w + 30, 44); x.fillStyle = '#fff'; sigdir(x, k[1], w * .58, 50, '700'); x.fillText(k[1], i * w + 30, 100); x.fillStyle = k[2]; for (let b = 0; b < 6; b++) { const bh = 16 + ((i * 13 + b * 29) % 44); x.fillRect(i * w + w - 110 + b * 14, H - 30 - bh, 9, bh); } });
    DYN.kpiT.needsUpdate = true;
  }

  /* =================== VAKİT =================== */
  function vakitUygula(v) {
    gokCiz(v);
    const m = {
      gunduz: { env: 1.0, hemi: .75, hc: 0xfff0e4, gun: 2.5, gc: 0xfff0dc, lamba: 1.6, led: 1.6, ek: 14, kopru: 6, kanat: 6, ex: 1.0, huzme: .05, su: 0x5f8f8a, penc: .2 },
      aksam: { env: .45, hemi: .3, hc: 0xffd9cf, gun: 1.5, gc: 0xffb68a, lamba: 2.2, led: 2.6, ek: 30, kopru: 12, kanat: 11, ex: 1.05, huzme: .1, su: 0x7a4458, penc: 1.6 },
      gece: { env: .26, hemi: .2, hc: 0xd8c4d8, gun: .42, gc: 0xc8b8d8, lamba: 2.0, led: 3.0, ek: 36, kopru: 9, kanat: 9, ex: 1.14, huzme: .13, su: 0x0c1012, penc: 2.2 }
    }[v];
    ISIK.hemi.intensity = m.hemi; ISIK.hemi.color.set(m.hc); ISIK.gun.intensity = m.gun; ISIK.gun.color.set(m.gc);
    ISIK.lambaMat.emissiveIntensity = m.lamba; ISIK.ledMat.emissiveIntensity = m.led; ISIK.ekran.intensity = m.ek; ISIK.kopru.intensity = m.kopru; ISIK.kanat.forEach(l => l.intensity = m.kanat); ISIK.huzme.opacity = m.huzme;
    if (DYN.su) { DYN.su.mat.color.setHex(m.su); DYN.su.mat.roughness = v === 'gece' ? .42 : .14; DYN.su.mat.metalness = v === 'gece' ? 0 : .35; } if (DYN.vapurPenc) DYN.vapurPenc.emissiveIntensity = m.penc; if (DYN.toz) DYN.toz.mat.opacity = v === 'gunduz' ? .3 : .55;
    const ayar = x => { if (x.isMeshStandardMaterial) { if (x.userData.envBaz == null) x.userData.envBaz = x.envMapIntensity; x.envMapIntensity = x.userData.envBaz * m.env; } };
    MZ.hepsi(ayar); DYN.envCarpan = m.env; (DYN.insanMalz || []).forEach(ayar);
    return m.ex;
  }

  /* kamera duruşları */
  // dikey: üstte son oda katı, altta amfinin son sırası (oda şeridinin üstünde) kadraja girecek şekilde hesaplanır
  const dikeyYer = () => {
    const y = 12.5, z = 21.5, D = z + 6.95, ust = Math.atan((KY + 3.25 + katSay * KAT - y) / D) + .05, alt = Math.atan(y / (z - 5.4)) + .052, orta = (alt - ust) / 2;
    return { poz: [0, y, z], bak: [0, y - (z + 6.5) * Math.tan(orta), -6.5], yukseklik: CH + 2.2, genislik: 13.2, yariAci: (ust + alt) / 2, girisPoz: [3.5, 15, 27], girisBak: [0, 5, -6] };
  };
  const YER = dikey
    ? dikeyYer()
    : { poz: [0, 7.7, 24.5], bak: [0, 2.9, -5.6], yukseklik: 10.4, genislik: 0, girisPoz: [-9, 8.9, 31], girisBak: [1.5, 3.4, -5.6] };
  YER.CH = CH; YER.KY = KY;
  return { dunya, DYN, ISIK, hitler, YER, ekranCiz, kpiCiz, vakitUygula, figSay: () => figSay };
}
