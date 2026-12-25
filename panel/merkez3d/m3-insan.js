/* =====================================================================
   K6 Operasyon Merkezi — İNSAN FİGÜRLERİ (Kalite Çıtası v2)
   Prosedürel, iskeletli (SkinnedMesh) yetişkin figürler: tek çizim çağrısı / figür.
   Dış model yok; bütün geometri ve yüz dokuları burada kodla üretilir.
   ===================================================================== */
import * as T from '../ofis3d/vendor/three.module.min.js';

const PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const gauss = (x, s) => Math.exp(-(x * x) / (s * s));
const _c = new T.Color();

/* kemik sırası */
export const K = { kalca: 0, bel: 1, gogus: 2, boyun: 3, bas: 4, kolP: 5, onP: 6, elP: 7, kolN: 8, onN: 9, elN: 10, bacP: 11, incP: 12, ayP: 13, bacN: 14, incN: 15, ayN: 16, sac: 17 };
const EBEVEYN = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15, 4];
const YH = 1.6125, HH = .1125; // baş merkezi, yarı yükseklik

const KADIN = {
  omuz: .15, kolR: 1, erkek: false,
  torso: [[.80, .10, .085, 0], [.86, .162, .106, -.004], [.93, .174, .114, -.006], [1.0, .152, .099, -.003], [1.08, .107, .08, 0], [1.15, .119, .088, .003], [1.215, .137, .096, .006], [1.275, .141, .097, .006], [1.335, .145, .088, .002], [1.37, .14, .076, 0], [1.4, .118, .066, -.002], [1.43, .078, .056, -.005], [1.455, .05, .048, -.006]]
};
const ERKEK = {
  omuz: .19, kolR: 1.18, erkek: true,
  torso: [[.80, .10, .09, 0], [.86, .16, .108, 0], [.93, .166, .112, 0], [1.0, .16, .108, 0], [1.08, .152, .104, .004], [1.15, .16, .108, .006], [1.215, .172, .112, .006], [1.275, .182, .114, .004], [1.335, .186, .104, 0], [1.375, .178, .086, 0], [1.405, .145, .074, -.002], [1.432, .095, .062, -.004], [1.455, .058, .054, -.006]]
};
function kemikYer(v) {
  const s = v.omuz; return [
    [0, .95, 0], [0, 1.06, 0], [0, 1.2, 0], [0, 1.44, 0], [0, 1.5, 0],
    [s, 1.368, 0], [s + .018, 1.088, 0], [s + .028, .838, .01],
    [-s, 1.368, 0], [-s - .018, 1.088, 0], [-s - .028, .838, .01],
    [.082, .92, 0], [.08, .5, 0], [.078, .105, -.01],
    [-.082, .92, 0], [-.08, .5, 0], [-.078, .105, -.01],
    [0, 1.56, -.08]];
}
function profAt(r, y) {
  if (y <= r[0][0]) return [r[0][1], r[0][2], r[0][3]];
  for (let i = 1; i < r.length; i++) if (y <= r[i][0]) { const a = r[i - 1], b = r[i], t = (y - a[0]) / (b[0] - a[0]), s = t * t * (3 - 2 * t) * .5 + t * .5; return [lerp(a[1], b[1], s), lerp(a[2], b[2], s), lerp(a[3], b[3], s)]; }
  const l = r[r.length - 1]; return [l[1], l[2], l[3]];
}

/* ---------- geometri yapıcı ---------- */
class Yapi {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.si = []; this.sw = []; this.mp = []; this.ix = []; this.ta = []; this.tb = []; }
  get say() { return this.p.length / 3; }
  /* f(u,v,i,j) → [x,y,z]; o: {sar, w, renk, mp, uv, merkez} */
  yuzey(nu, nv, f, o) {
    const sar = !!o.sar, W = nu + 1, P = new Float32Array(W * (nv + 1) * 3), b0 = this.say;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(sar && i === nu ? 0 : i / nu, j / nv, i, j), k = (j * W + i) * 3; P[k] = q[0]; P[k + 1] = q[1]; P[k + 2] = q[2]; }
    const g = (i, j) => { i = sar ? (i + nu) % nu : clamp(i, 0, nu); j = clamp(j, 0, nv); return (j * W + i) * 3; };
    const N = new Float32Array(P.length), mk = o.merkez;
    for (let j = 0; j <= nv; j++) {
      let rx = 0, ry = 0, rz = 0;
      if (mk) { rx = mk[0]; ry = mk[1]; rz = mk[2]; } else { for (let i = 0; i < nu; i++) { const k = (j * W + i) * 3; rx += P[k]; ry += P[k + 1]; rz += P[k + 2]; } rx /= nu; ry /= nu; rz /= nu; }
      for (let i = 0; i <= nu; i++) {
        const k = (j * W + i) * 3, a = g(i + 1, j), b = g(i - 1, j), c = g(i, j + 1), d = g(i, j - 1);
        const ux = P[a] - P[b], uy = P[a + 1] - P[b + 1], uz = P[a + 2] - P[b + 2], vx = P[c] - P[d], vy = P[c + 1] - P[d + 1], vz = P[c + 2] - P[d + 2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz);
        const ox = P[k] - rx, oy = P[k + 1] - ry, oz = P[k + 2] - rz;
        if (l < 1e-12) { nx = ox; ny = oy; nz = oz; l = Math.hypot(nx, ny, nz); if (l < 1e-12) { nx = 0; ny = (j < nv / 2) === !!o.ters ? 1 : -1; nz = 0; l = 1; if (!mk && j > 0 && j < nv) ny = 1; } }
        else if (nx * ox + ny * oy + nz * oz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        N[k] = nx / l; N[k + 1] = ny / l; N[k + 2] = nz / l;
      }
    }
    // kutup satırlarında (tek noktaya büzülen) normal: eksen yönü
    for (const j of [0, nv]) { const k0 = (j * W) * 3, k1 = (j * W + Math.floor(nu / 2)) * 3; if (Math.hypot(P[k0] - P[k1], P[k0 + 1] - P[k1 + 1], P[k0 + 2] - P[k1 + 2]) < 1e-7) { const jj = j === 0 ? 1 : nv - 1; let cx = 0, cy = 0, cz = 0; for (let i = 0; i < nu; i++) { const k = (jj * W + i) * 3; cx += P[k]; cy += P[k + 1]; cz += P[k + 2]; } cx = P[k0] - cx / nu; cy = P[k0 + 1] - cy / nu; cz = P[k0 + 2] - cz / nu; const l = Math.hypot(cx, cy, cz) || 1; for (let i = 0; i <= nu; i++) { const k = (j * W + i) * 3; N[k] = cx / l; N[k + 1] = cy / l; N[k + 2] = cz / l; } } }
    const q = [0, 0, 0];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const k = (j * W + i) * 3, u = i / nu, v = j / nv; q[0] = P[k]; q[1] = P[k + 1]; q[2] = P[k + 2];
      this.p.push(q[0], q[1], q[2]); this.n.push(N[k], N[k + 1], N[k + 2]);
      const h = typeof o.renk === 'function' ? o.renk(q, u, v) : o.renk; _c.setHex(h == null ? 0xffffff : h); if (o.ton) { const t = typeof o.ton === 'function' ? o.ton(q, u, v) : o.ton; _c.multiplyScalar(t); } this.c.push(_c.r, _c.g, _c.b);
      const uvq = typeof o.uv === 'function' ? o.uv(q, u, v) : o.uv ? [u * o.uv[0], v * o.uv[1]] : [u, v]; this.uv.push(uvq[0], uvq[1]);
      const m = typeof o.mp === 'function' ? o.mp(q, u, v) : o.mp; this.mp.push(m[0], m[1], m[2], m[3]);
      const ta = o.ta, tb = o.tb; if (ta) this.ta.push(ta[0], ta[1], ta[2], ta[3]); else this.ta.push(0, 0, 0, 0); if (tb) this.tb.push(tb[0], tb[1], tb[2]); else this.tb.push(0, 0, 0);
      const w = typeof o.w === 'function' ? o.w(q, u, v) : o.w; let s = 0; for (let a = 0; a < w.length; a++) s += w[a][1]; s = s || 1;
      for (let a = 0; a < 4; a++) { if (a < w.length) { this.si.push(w[a][0]); this.sw.push(w[a][1] / s); } else { this.si.push(0); this.sw.push(0); } }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * W + i, b = a + 1, c = a + W, d = c + 1, ka = a * 3, kb = b * 3, kc = c * 3, kd = d * 3;
      // sarım yönü köşe normaliyle uyumlu olsun (çift yüzlü malzemede ışık doğru hesaplansın)
      const e1x = P[kd] - P[ka], e1y = P[kd + 1] - P[ka + 1], e1z = P[kd + 2] - P[ka + 2], e2x = P[kb] - P[kc], e2y = P[kb + 1] - P[kc + 1], e2z = P[kb + 2] - P[kc + 2];
      const fx = e1y * e2z - e1z * e2y, fy = e1z * e2x - e1x * e2z, fz = e1x * e2y - e1y * e2x;
      const sx = N[ka] + N[kb] + N[kc] + N[kd], sy = N[ka + 1] + N[kb + 1] + N[kc + 1] + N[kd + 1], sz = N[ka + 2] + N[kb + 2] + N[kc + 2] + N[kd + 2];
      if (fx * sx + fy * sy + fz * sz < 0) this.ix.push(b0 + a, b0 + b, b0 + d, b0 + a, b0 + d, b0 + c); else this.ix.push(b0 + a, b0 + d, b0 + b, b0 + a, b0 + c, b0 + d);
    }
  }
  /* halkalardan tüp: rings [{c:[x,y,z], rx, rz}] düzlem XZ (ya da o.U,o.V); θ=0 ön (+V) */
  halka(rings, seg, o) {
    const U = o.U || [1, 0, 0], V = o.V || [0, 0, 1], n = rings.length - 1, alt = o.alt || 1, sek = o.sekil;
    this.yuzey(seg, n * alt, (u, t) => {
      const f = t * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, a = rings[i], b = rings[i + 1], th = -PI + u * 2 * PI;
      let rx = lerp(a.rx, b.rx, k), rz = lerp(a.rz, b.rz, k); const cx = lerp(a.c[0], b.c[0], k), cy = lerp(a.c[1], b.c[1], k), cz = lerp(a.c[2], b.c[2], k);
      if (sek) { const m = sek(th, t, cy); rx *= m; rz *= m; }
      const s = Math.sin(th) * rx, c = Math.cos(th) * rz;
      return [cx + U[0] * s + V[0] * c, cy + U[1] * s + V[1] * c, cz + U[2] * s + V[2] * c];
    }, Object.assign({ sar: true }, o));
  }
  /* iki nokta arası yuvarlak uçlu tüp */
  tup(a, b, r0, r1, seg, o) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1; d[0] /= L; d[1] /= L; d[2] /= L;
    const ref = Math.abs(d[1]) > .9 ? [0, 0, 1] : [0, 1, 0];
    let U = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]]; const ul = Math.hypot(U[0], U[1], U[2]); U = U.map(x => x / ul);
    const V = [d[1] * U[2] - d[2] * U[1], d[2] * U[0] - d[0] * U[2], d[0] * U[1] - d[1] * U[0]];
    const st = [[0, -1, 0], [0, -.7, .71], [0, 0, 1], [1, 0, 1], [1, .7, .71], [1, 1, 0]], ez = o.ez || 1;
    this.yuzey(seg, 5, (u, t, i, j) => {
      const s = st[j], rr = lerp(r0, r1, s[0]), th = u * 2 * PI, cx = lerp(a[0], b[0], s[0]) + d[0] * s[1] * rr, cy = lerp(a[1], b[1], s[0]) + d[1] * s[1] * rr, cz = lerp(a[2], b[2], s[0]) + d[2] * s[1] * rr, x = Math.cos(th) * rr * s[2], y = Math.sin(th) * rr * s[2] * ez;
      return [cx + U[0] * x + V[0] * y, cy + U[1] * x + V[1] * y, cz + U[2] * x + V[2] * y];
    }, Object.assign({ sar: true }, o));
  }
  elips(c, r, seg, nv, o) {
    this.yuzey(seg, nv, (u, t) => { const ph = -PI / 2 + t * PI, th = -PI + u * 2 * PI, cp = Math.cos(ph); return [c[0] + r[0] * cp * Math.sin(th), c[1] + r[1] * Math.sin(ph), c[2] + r[2] * cp * Math.cos(th)]; }, Object.assign({ sar: true }, o));
  }
  /* eğri boyunca tüp: pts [[x,y,z]], rf(i,t) → [ru, rv] */
  yol(pts, rf, seg, o) {
    const n = pts.length - 1, ref = o.ref || [0, 0, 1];
    const fr = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)]; let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const L = Math.hypot(d[0], d[1], d[2]) || 1; d = d.map(x => x / L); let U = [d[1] * ref[2] - d[2] * ref[1], d[2] * ref[0] - d[0] * ref[2], d[0] * ref[1] - d[1] * ref[0]]; const ul = Math.hypot(U[0], U[1], U[2]) || 1; U = U.map(x => x / ul); const V = [d[1] * U[2] - d[2] * U[1], d[2] * U[0] - d[0] * U[2], d[0] * U[1] - d[1] * U[0]]; return { U, V }; });
    this.yuzey(seg, n, (u, t, i, j) => { const p = pts[j], f = fr[j], r = rf(j, j / n), th = u * 2 * PI, x = Math.cos(th) * r[0], y = Math.sin(th) * r[1]; return [p[0] + f.U[0] * x + f.V[0] * y, p[1] + f.U[1] * x + f.V[1] * y, p[2] + f.U[2] * x + f.V[2] * y]; }, Object.assign({ sar: true }, o));
  }
  kutu(c, b, o, mat) {
    const h = [b[0] / 2, b[1] / 2, b[2] / 2], yuz = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]], v = new T.Vector3();
    const cc = mat ? new T.Vector3(c[0], c[1], c[2]) : null;
    for (const [a, bb, n, s] of yuz) this.yuzey(1, 1, (u, t) => { const q = [0, 0, 0]; q[a] = (u - .5) * 2 * h[a]; q[bb] = (t - .5) * 2 * h[bb]; q[n] = s * h[n]; if (mat) { v.set(q[0], q[1], q[2]).applyMatrix4(mat).add(cc); return [v.x, v.y, v.z]; } return [c[0] + q[0], c[1] + q[1], c[2] + q[2]]; }, Object.assign({ merkez: c }, o));
  }
  geo() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('mp', new T.Float32BufferAttribute(this.mp, 4)); g.setAttribute('ta', new T.Float32BufferAttribute(this.ta, 4)); g.setAttribute('tb', new T.Float32BufferAttribute(this.tb, 3));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(this.sw, 4));
    g.setIndex(this.say > 65535 ? new T.Uint32BufferAttribute(this.ix, 1) : new T.Uint16BufferAttribute(this.ix, 1));
    g.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.35); g.boundingBox = new T.Box3(new T.Vector3(-.9, -.1, -.9), new T.Vector3(.9, 1.95, .9));
    return g;
  }
}

/* ---------- malzeme parametreleri: [pürüz, metal, yüzDokusu, normalGücü] ---------- */
const MP = { ten: [.6, 0, 0, 0], yuz: [.58, 0, 1, 0], sac: [.3, 0, 0, .9], deriK: [.3, 0, 0, .12], corap: [.42, 0, 0, 0], kumas: [.78, 0, 0, .7], saten: [.46, 0, 0, .55], triko: [.95, 0, 0, 1.0], deri: [.2, 0, 0, 0], taki: [.22, 1, 0, 0], inci: [.18, 0, 0, 0], plastik: [.35, 0, 0, 0], ekran: [.1, 0, 0, 0] };

const govdeW = p => { const y = p[1]; if (y < .98) return [[0, 1]]; if (y < 1.08) { const t = (y - .98) / .1; return [[0, 1 - t], [1, t]]; } if (y < 1.2) { const t = (y - 1.08) / .12; return [[1, 1 - t], [2, t]]; } if (y < 1.425) return [[2, 1]]; if (y < 1.47) { const t = (y - 1.425) / .045; return [[2, 1 - t], [3, t]]; } return [[3, 1]]; };

/* baş yüzeyi: th=0 ön (+z), ph −π/2..π/2; ek: dışa pay (saç kabuğu) */
function kafa(th, ph, ek, yuz) {
  const cp = Math.max(0, Math.cos(ph)), sp = Math.sin(ph), prof = ph >= 0 ? Math.pow(cp, .76) : Math.pow(cp, 1.12);
  let x = (.0745 + ek) * prof * Math.sin(th), z = (.0885 + ek) * prof * Math.cos(th); const y = (HH + ek) * sp;
  z *= z < 0 ? 1.07 : .95;
  if (ph < 0) { const t = -sp; x *= 1 - .13 * t * t; if (z > 0) z += .006 * t * (1 - t) * 4 * Math.max(0, Math.cos(th)); }
  if (yuz && z > 0) {
    const ny = y > -.024 ? .13 + .87 * clamp((.014 - y) / .038, 0, 1) : clamp((y + .037) / .013, 0, 1);
    z += .0175 * gauss(x, .0115) * ny * (y < .016 ? 1 : 0);
    z += .0036 * gauss(x, .023) * gauss(y + .056, .009);
    z -= .0035 * gauss(Math.abs(x) - .031, .013) * gauss(y - .006, .011);
    z += .004 * gauss(x, .02) * gauss(y + .098, .013) + .002 * gauss(y - .026, .008) * gauss(Math.abs(x) - .03, .025);
  }
  return [x, YH + y, z];
}

/* ---------- figür geometrisi ---------- */
function figurGeo(s) {
  const Y = new Yapi(), v = s.erkek ? ERKEK : KADIN, D = s.detay == null ? 1 : s.detay, SEG = [10, 14, 22][D], kf = s.kiyafet, ten = s.ten, sgnL = [1, -1];
  const BY = kemikYer(v), kumasMP = kf.saten ? MP.saten : kf.ustTip === 'triko' ? MP.triko : MP.kumas, altMP = kf.deri ? MP.deriK : kf.saten && kf.ustTip === 'elbise' ? MP.saten : MP.kumas;
  const uvK = (su, sv) => (p, u, t) => [u * su, p[1] * sv];
  const pantolon = kf.altTip === 'pantolon' || kf.altTip === 'bol', etekli = !pantolon;
  const ustEk = kf.ustTip === 'blazer' ? .013 : kf.ustTip === 'triko' ? .015 : .005, blazer = kf.ustTip === 'blazer';
  const altRenk = kf.ustTip === 'elbise' ? kf.ust : kf.alt;

  /* --- üst gövde (kıyafet kabuğu; yaka açıklığı köşe rengiyle) --- */
  const lin = h => { _c.setHex(h); return [_c.r, _c.g, _c.b]; }, tenL = lin(ten);
  const yakaTip = blazer ? (s.erkek ? 6 : 5) : ({ bogazli: 0, kayik: 2, yuvarlak: 3, gomlek: 4, omuzacik: 10, dekolte: 12, kruvaze: 13, kare: 14 })[kf.yaka] ?? 1;
  const omuzAcik = !blazer && kf.yaka === 'omuzacik', TEN9 = [tenL[0], tenL[1], tenL[2], 9];
  const bust = (y, th) => v.erkek ? 0 : .033 * gauss(y - 1.268, .05) * (gauss(th - .43, .4) + gauss(th + .43, .4));
  const ustAlt = kf.ustTip === 'triko' ? .985 : kf.ustTip === 'elbise' || kf.tulum ? .87 : 1.04;
  const nvG = [9, 15, 26][D], segG = [12, 20, 36][D];
  Y.yuzey(segG, nvG, (u, t) => { const y = lerp(ustAlt, 1.458, t), r = profAt(v.torso, y), th = -PI + u * 2 * PI, e = (y > 1.41 ? ustEk * clamp((1.46 - y) / .05, 0, 1) : ustEk) + bust(y, th); return [(r[0] + e) * Math.sin(th), y, r[2] + (r[1] + e) * Math.cos(th)]; },
    { sar: true, w: govdeW, uv: uvK(9, 9), renk: kf.ust, mp: kumasMP, ta: [tenL[0], tenL[1], tenL[2], yakaTip], tb: lin(kf.bluz) });
  // boyun
  Y.halka([{ c: [0, 1.42, -.008], rx: .052, rz: .05 }, { c: [0, 1.46, -.004], rx: v.erkek ? .052 : .044, rz: v.erkek ? .052 : .045 }, { c: [0, 1.5, .0], rx: v.erkek ? .05 : .041, rz: v.erkek ? .051 : .043 }, { c: [0, 1.535, .004], rx: .04, rz: .042 }], SEG, { w: p => p[1] < 1.44 ? [[2, 1]] : p[1] < 1.5 ? [[3, 1]] : [[3, .5], [4, .5]], renk: ten, mp: MP.ten, ta: TEN9 });
  if (kf.yaka === 'bogazli' && !blazer) Y.halka([{ c: [0, 1.425, -.006], rx: .064, rz: .062 }, { c: [0, 1.47, -.003], rx: .056, rz: .056 }, { c: [0, 1.497, 0], rx: .055, rz: .056 }, { c: [0, 1.49, 0], rx: .047, rz: .048 }], SEG, { w: [[3, 1]], renk: kf.ust, mp: kumasMP, uv: uvK(9, 9) });
  const govdeZ = (x, y, e) => { const r = profAt(v.torso, y), q = clamp(x / (r[0] + e), -1, 1), th = Math.asin(q); return r[2] + (r[1] + e + bust(y, th)) * Math.cos(th); };
  // gömlek / bluz yakası (boyna yatan iki parça)
  if (s.erkek || kf.bluzYaka || (!blazer && kf.yaka === 'gomlek')) for (const sg of sgnL) {
    const rk = blazer ? kf.bluz : kf.ust, y0 = s.erkek ? 1.425 : 1.4;
    Y.yuzey(2, 2, (u, t) => { const a = sg * lerp(.18, 1.25, u), y = y0 + .05 * t - u * .012, rr = (s.erkek ? .057 : .05) + (1 - t) * (.012 + .012 * (1 - u)); return [Math.sin(a) * rr, y, -.004 + Math.cos(a) * rr]; }, { w: [[3, .7], [2, .3]], renk: rk, ton: 1.04, mp: blazer ? MP.kumas : kumasMP, merkez: [0, y0, -.004] });
  }
  if (s.erkek) { // kravat
    Y.yuzey(2, 6, (u, t) => { const y = lerp(1.435, 1.12, t), w = t < .12 ? .017 : lerp(.014, .03, (t - .12) / .88) * (t > .92 ? (1 - t) / .08 * .8 + .2 : 1), x = (u - .5) * 2 * w; return [x, y, govdeZ(x, Math.min(y, 1.42), .005) + .007 + (y > 1.4 ? .012 * (y - 1.4) / .035 : 0)]; }, { w: p => p[1] > 1.42 ? [[3, .5], [2, .5]] : govdeW(p), renk: kf.kravat || 0x7a1f33, mp: MP.saten, merkez: [0, 1.3, -.3], uv: [2, 14] });
  }
  if (blazer) { // ceket eteği + düğme
    Y.yuzey(segG, 3, (u, t) => { const y = lerp(1.06, s.erkek ? .83 : .87, t), r = profAt(v.torso, y), th = -PI + u * 2 * PI, e = ustEk + .004 + t * .008; return [(r[0] + e) * Math.sin(th), y, r[2] + (r[1] + e) * Math.cos(th)]; }, { sar: true, w: [[0, 1]], renk: kf.ust, mp: kumasMP, uv: uvK(9, 9) });
    Y.elips([0, 1.1, govdeZ(0, 1.1, ustEk) + .004], [.008, .008, .004], 8, 4, { w: [[1, 1]], renk: kf.dugme || 0x1a1516, mp: MP.deri });
    if (s.erkek) Y.elips([0, 1.02, govdeZ(0, 1.02, ustEk) + .005], [.008, .008, .004], 8, 4, { w: [[0, 1]], renk: 0x1a1516, mp: MP.deri });
  }
  if (s.yelek) { // teknisyen yeleği (turuncu, reflektör şeritli)
    Y.yuzey(segG, 6, (u, t) => { const y = lerp(.99, 1.41, t), r = profAt(v.torso, y), th = -PI + u * 2 * PI, e = ustEk + .016 + bust(y, th) * .8; return [(r[0] + e) * Math.sin(th), y, r[2] + (r[1] + e) * Math.cos(th)]; }, { sar: true, w: govdeW, renk: p => (Math.abs(p[1] - 1.13) < .022 || (Math.abs(Math.abs(p[0]) - .075) < .016 && p[1] > 1.15)) ? 0xe9e6dc : 0xe8742a, mp: p => Math.abs(p[1] - 1.13) < .022 ? MP.inci : MP.kumas, uv: uvK(9, 9) });
  }

  /* --- kollar + eller --- */
  const kol = kf.kol == null ? 1 : kf.kol, kolEk = blazer ? .009 : kf.ustTip === 'triko' ? .011 : .004;
  for (const sg of sgnL) {
    const b = sg > 0 ? K.kolP : K.kolN, S = BY[b], E = BY[b + 1], Wr = BY[b + 2], kr = v.kolR, hy = Wr[1] - .855;
    const st = [[.016, .006], [.011, .021], [-.002, .033], [-.03, .039], [-.1, .0405], [-.2, .037], [-.26, .0345], [-.28, .034], [-.3, .035], [-.345, .036], [-.43, .031], [-.5, .0255], [-.535, .0235]];
    const kumasli = kol > .02, yKes = S[1] - .53 * kol;
    const rings = st.map(([dy, r]) => { const y = S[1] + dy, t = clamp(-dy / .53, 0, 1), cl = t <= kol + 1e-6, x = dy > -.28 ? lerp(S[0], E[0], clamp(-dy / .28, 0, 1)) : lerp(E[0], Wr[0], clamp((-dy - .28) / .25, 0, 1)), rr = r * kr + (cl && kumasli ? kolEk : 0); return { c: [x - (dy > 0 ? sg * dy * .45 : 0), y, dy < -.28 ? lerp(0, .01, (-dy - .28) / .25) : 0], rx: rr, rz: rr * 1.04 }; });
    Y.halka(rings, SEG, { alt: D === 2 ? 2 : 1, w: p => { const dy = p[1] - S[1]; if (dy > -.005) return [[2, .5], [b, .5]]; if (dy > -.24) return [[b, 1]]; if (dy > -.32) { const t = (-dy - .24) / .08; return [[b, 1 - t], [b + 1, t]]; } return [[b + 1, 1]]; }, renk: kumasli ? kf.ust : ten, mp: kumasli ? kumasMP : MP.ten, uv: uvK(3, 9), ta: omuzAcik ? [tenL[0], tenL[1], tenL[2], 11] : kumasli && kol < .98 ? [tenL[0], tenL[1], tenL[2], 7] : !kumasli ? TEN9 : null, tb: omuzAcik ? [S[1] - .075, 0, 0] : [yKes, 0, 0] });
    if (blazer && s.erkek) Y.halka([{ c: [Wr[0], hy + .872, .01], rx: .03, rz: .031 }, { c: [Wr[0], hy + .85, .01], rx: .029, rz: .03 }], SEG, { w: [[b + 1, 1]], renk: kf.bluz, mp: MP.kumas });
    // el: avuç + parmaklar
    const hx = Wr[0], hs = v.erkek ? 1.15 : 1, hw = [[b + 2, 1]];
    Y.halka([{ c: [hx, hy + .862, .01], rx: .0125 * hs, rz: .022 * hs }, { c: [hx, hy + .835, .012], rx: .0135 * hs, rz: .034 * hs }, { c: [hx, hy + .805, .014], rx: .012 * hs, rz: .037 * hs }, { c: [hx, hy + .782, .014], rx: .0095 * hs, rz: .033 * hs }, { c: [hx, hy + .775, .014], rx: .004, rz: .02 }], D ? 10 : 8, { w: p => p[1] > hy + .85 ? [[b + 1, .5], [b + 2, .5]] : hw, renk: ten, mp: MP.ten, ta: TEN9 });
    if (D) {
      const fz = [-.022, -.0075, .0075, .022], fl = [.05, .062, .066, .058];
      fz.forEach((z, i) => Y.tup([hx, hy + .785, .014 + z * hs], [hx - sg * .012, hy + .785 - fl[i] * hs, .02 + z * hs * .9], .0078 * hs, .0062 * hs, 6, { w: hw, renk: ten, mp: MP.ten }));
      Y.tup([hx - sg * .004, hy + .84, .04 * hs], [hx - sg * .012, hy + .79, .058 * hs], .0095 * hs, .0075 * hs, 6, { w: hw, renk: ten, mp: MP.ten });
      if (!v.erkek && s.oje) fz.forEach((z, i) => Y.elips([hx - sg * .012 + sg * .0035, hy + .785 - fl[i] + .004, .02 + z * .9], [.004, .0075, .0055], 6, 3, { w: hw, renk: s.oje, mp: MP.deri }));
    } else Y.tup([hx, hy + .785, .014], [hx - sg * .01, hy + .73, .018], .012, .009, 6, { w: hw, renk: ten, mp: MP.ten, ez: 2.4 });
    // bilezik / saat
    if (s.bilezik && sg === s.bilezik) Y.halka([{ c: [hx, hy + .882, .01], rx: .028, rz: .029 }, { c: [hx, hy + .875, .01], rx: .0305, rz: .0315 }, { c: [hx, hy + .868, .01], rx: .028, rz: .029 }], SEG, { w: [[b + 1, 1]], renk: s.takiRenk, mp: MP.taki });
  }

  /* --- alt gövde + bacaklar --- */
  const bolPaca = kf.altTip === 'bol', pEk = pantolon ? (bolPaca ? .016 : .011) : 0;
  if (pantolon) Y.yuzey(segG, 5, (u, t) => { const y = lerp(.862, 1.075, t), r = profAt(v.torso, y), th = -PI + u * 2 * PI, e = .008; return [(r[0] + e) * Math.sin(th), y, r[2] + (r[1] + e) * Math.cos(th)]; }, { sar: true, w: p => p[1] < .9 ? [[0, 1]] : govdeW(p), renk: altRenk, mp: altMP, uv: uvK(9, 9) });
  const bacakSt = [[.955, .07, .078, 0], [.9, .084, .089, 0], [.8, .077, .083, 0], [.66, .065, .069, 0], [.55, .053, .056, .002], [.5, .0495, .052, .004], [.45, .046, .048, 0], [.38, .049, .054, -.01], [.28, .04, .043, -.006], [.17, .0295, .032, 0], [.11, .027, .03, 0], [.075, .027, .034, .004]];
  for (const sg of sgnL) {
    const b = sg > 0 ? K.bacP : K.bacN, m = v.erkek ? 1.1 : 1;
    const rings = bacakSt.map(([y, rx, rz, cz]) => { let ex = pEk; if (pantolon && y < .5) ex = bolPaca ? lerp(.05, .03, clamp((y - .05) / .45, 0, 1)) + (y < .2 ? .012 : 0) : .012 + (v.erkek ? .012 : 0); return { c: [sg * lerp(.078, .081, clamp((y - .1) / .8, 0, 1)), pantolon && y < .1 ? .06 : y, cz], rx: rx * m + ex, rz: rz * m + ex }; });
    Y.halka(rings, SEG, { w: p => { const y = p[1]; if (y > .93) return [[0, 1]]; if (y > .87) { const t = (.93 - y) / .06; return [[0, 1 - t], [b, t]]; } if (y > .54) return [[b, 1]]; if (y > .46) { const t = (.54 - y) / .08; return [[b, 1 - t], [b + 1, t]]; } if (y > .13 || pantolon) return [[b + 1, 1]]; return [[b + 1, .4], [b + 2, .6]]; }, renk: pantolon ? altRenk : (s.corap || ten), mp: pantolon ? altMP : (s.corap ? MP.corap : MP.ten), uv: uvK(4, 9), ta: !pantolon && !s.corap ? TEN9 : null });
    /* ayakkabı */
    const fb = [[b + 2, 1]], ax = sg * .078, ar = s.ayakkabi;
    if (v.erkek) {
      Y.yuzey(D ? 12 : 8, 7, (u, t) => { const z = lerp(-.075, .2, t), th = u * 2 * PI, k = Math.sin(clamp(t * 1.1, 0, 1) * PI), rx = .014 + .036 * Math.pow(k, .6), top = t < .45 ? .095 : lerp(.095, .04, (t - .45) / .55); const cy = top / 2 + .004, ry = top / 2; return [ax + Math.sin(th) * rx, cy + Math.cos(th) * ry * (Math.cos(th) < 0 ? 1 : 1), z]; }, { sar: true, w: fb, renk: ar, mp: MP.deri });
    } else {
      const topuk = s.topuk == null ? .075 : s.topuk;
      Y.yuzey(D ? 12 : 8, 7, (u, t) => { const z = lerp(-.058, .158, t), th = u * 2 * PI, k = Math.sin(clamp(t * 1.04, 0, 1) * PI), rx = .008 + .031 * Math.pow(k, .7), yy = t < .62 ? lerp(topuk + .012, .016, Math.pow(t / .62, 1.15)) : .016 - (t - .62) * .01, ry = lerp(.03, .012, clamp(t * 1.5, 0, 1)); return [ax + Math.sin(th) * rx, yy + Math.cos(th) * ry + (t < .3 ? .01 : 0), z - .012]; },
        { sar: true, w: fb, renk: (p, u, t) => (Math.cos(u * 2 * PI) > .3 && t > .16 && t < .6) ? (pantolon ? ar : (s.corap || ten)) : ar, mp: (p, u, t) => (Math.cos(u * 2 * PI) > .3 && t > .16 && t < .6 && !pantolon) ? MP.ten : MP.deri });
      Y.tup([ax, topuk - .002, -.058], [ax, .004, -.064], .0105, .0045, 6, { w: fb, renk: ar, mp: MP.deri });
    }
  }
  /* --- etek / elbise eteği --- */
  if (etekli) {
    const aline = kf.altTip === 'aline' || kf.altTip === 'midi', hem = kf.etekBoy || (kf.altTip === 'midi' ? .36 : aline ? .47 : .5), ustY = kf.ustTip === 'elbise' ? 1.0 : 1.095;
    Y.yuzey(segG, [7, 11, 16][D], (u, t) => {
      const y = lerp(ustY, hem, t), th = -PI + u * 2 * PI; let rx, rz, cz = -.005;
      if (y >= .93) { const r = profAt(v.torso, y); rx = r[0] + .011; rz = r[1] + .011; cz = r[2]; }
      else { const k = (.93 - y) / (.93 - hem); if (aline) { rx = .185 + (.93 - y) * .2; rz = .125 + (.93 - y) * .19; const f = 1 + .045 * Math.sin(th * 9 + 1) * k; rx *= f; rz *= f; } else { const dar = hem > .55 ? .168 : .15; rx = lerp(.185, dar, Math.pow(k, 1.3)); rz = lerp(.125, hem > .55 ? .116 : .106, Math.pow(k, 1.3)); } }
      return [rx * Math.sin(th), y, cz + rz * Math.cos(th)];
    }, { sar: true, uv: uvK(9, 9), renk: altRenk, mp: altMP, ta: kf.yirtmac ? (() => { const c = lin(s.corap || ten); return [c[0], c[1], c[2], 8]; })() : null, tb: [.8, .075, 0], w: p => { const y = p[1], f = sstep(.96, .8, y), sd = clamp(p[0] / .06, -1, 1), g = sstep(.53, .43, y), a = .5 + .5 * sd; if (f < .001) return y > 1.0 ? govdeW(p) : [[0, 1]]; if (g < .001) return [[0, 1 - f], [K.bacP, f * a], [K.bacN, f * (1 - a)]]; return [[K.bacP, a * (1 - g)], [K.bacN, (1 - a) * (1 - g)], [K.incP, a * g], [K.incN, (1 - a) * g]]; } });
  }
  /* --- kemer --- */
  if (kf.kemer != null) {
    Y.yuzey(segG, 2, (u, t) => { const y = lerp(1.062, 1.098, t), r = profAt(v.torso, y), th = -PI + u * 2 * PI, e = (blazer ? .006 : ustEk + .012) + (t === .5 ? .003 : 0); return [(r[0] + e) * Math.sin(th), y, r[2] + (r[1] + e) * Math.cos(th)]; }, { sar: true, w: [[1, 1]], renk: kf.kemer, mp: MP.deri });
    if (!blazer) Y.kutu([0, 1.08, govdeZ(0, 1.08, ustEk + .016)], [.034, .028, .006], { w: [[1, 1]], renk: 0xd6a84a, mp: MP.inci });
  }

  /* --- baş + yüz --- */
  const hs = [[12, 10], [18, 15], [36, 28]][D], cell = s.yuz % 16, cx = cell % 4, cy = Math.floor(cell / 4), bw = [[4, 1]];
  Y.yuzey(hs[0], hs[1], (u, t) => kafa(-PI + u * 2 * PI, -PI / 2 + t * PI, 0, true), {
    sar: true, w: bw, renk: 0xffffff, mp: MP.yuz, ta: TEN9, tb: [s.kirp || 0, 0, 0],
    uv: (p, u, t) => { const th = -PI + u * 2 * PI, uu = clamp(.5 + th / PI, .03, .97), vv = clamp((p[1] - YH + HH) / (2 * HH), .02, .98); return [(cx + uu) / 4, 1 - (cy + (1 - vv)) / 4]; }
  });
  for (const sg of sgnL) { // kulak + küpe
    Y.elips([sg * .0745, YH - .012, -.004], [.008, .026, .015], 8, 5, { w: bw, renk: ten, ton: .93, mp: MP.ten });
    if (!v.erkek && s.kupe) { if (s.kupe === 'uzun') { Y.tup([sg * .078, YH - .04, .0], [sg * .079, YH - .068, .0], .002, .0042, 6, { w: bw, renk: s.takiRenk, mp: s.inci ? MP.inci : MP.taki }); } else Y.elips([sg * .0785, YH - .041, .0], [.0075, .0075, .0075], 8, 5, { w: bw, renk: s.takiRenk, mp: s.inci ? MP.inci : MP.taki }); }
  }
  /* --- kolye --- */
  if (!v.erkek && s.kolye) {
    const N = D ? 20 : 12, pts = []; for (let i = 0; i <= N; i++) { const a = i / N * 2 * PI, x = Math.sin(a) * .06, zc = Math.cos(a), y = 1.425 - (zc > 0 ? zc * .055 : 0) + (zc < 0 ? .012 : 0); pts.push([x, y, zc > 0 ? govdeZ(x, y, ustEk) + .003 : -.008 + zc * .05]); }
    Y.yol(pts, () => s.inci ? [.0028, .0028] : [.0016, .0016], 5, { w: [[2, 1]], renk: s.takiRenk, mp: s.inci ? MP.inci : MP.taki, ref: [0, 1, 0] });
    Y.elips([0, 1.365, govdeZ(0, 1.37, ustEk) + .005], [.0075, .01, .005], 8, 5, { w: [[2, 1]], renk: s.takiRenk, mp: s.inci ? MP.inci : MP.taki });
  }
  sacKur(Y, s, D, SEG);
  aksesuar(Y, s, BY);
  return Y.geo();
}

/* ---------- saç ---------- */
function sacKur(Y, s, D, SEG) {
  const sc = s.sac, renk = sc.renk, mdl = s.erkek ? 'erkek' : sc.model, seg = [14, 22, 40][D], bw = [[4, 1]];
  const tonF = k => (p, u) => (.76 + .34 * (.5 + .5 * Math.sin(u * k * 6.283 + Math.sin(u * 31) * 1.3)) * (.75 + .25 * Math.sin(u * 97))) * (1 + .42 * gauss(p[1] - YH - .04, .028) + .2 * gauss(p[1] - 1.42, .05));
  const hacim = { uzun: .017, dalgali: .024, topuz: .021, atkuyrugu: .019, kut: .02, orgu: .013, lob: .022, kakul: .018, erkek: .009 }[mdl] || .015;
  const sinir = a => { // saç çizgisi (baş-yerel y), a=|θ|
    if (s.erkek) return a < 1.2 ? .082 - .03 * Math.pow(a / 1.2, 2) : a < 1.55 ? lerp(.052, .0, (a - 1.2) / .35) : lerp(0, -.07, clamp((a - 1.55) / .7, 0, 1));
    return a < 1.2 ? .09 - .05 * Math.pow(a / 1.2, 2.2) : a < 1.5 ? lerp(.035, -.028, (a - 1.2) / .3) : lerp(-.028, -.088, clamp((a - 1.5) / .75, 0, 1));
  };
  const uvS = (p, u, t) => [u * 26, t * 1.6];
  // kabuk
  Y.yuzey(seg, [5, 8, 12][D], (u, t) => { const th = -PI + u * 2 * PI, a = Math.abs(th), yb = sinir(a), ek = hacim * (.55 + .45 * t) + (mdl === 'erkek' ? .006 * gauss(th - .5, .5) * t : 0), pb = Math.asin(clamp(yb / (HH + ek), -1, 1)), ph = lerp(pb, PI / 2, t); return kafa(th, ph, ek, false); }, { sar: true, w: bw, renk, ton: tonF(9), mp: MP.sac, uv: uvS, merkez: [0, YH, 0] });
  const sw = (y0, y1) => p => { const y = p[1]; if (y > y0) return bw; const t = clamp((y0 - y) / (y0 - y1), 0, 1); return [[4, 1 - t], [2, t * .6], [K.sac, t * .4]]; };
  const uzunlar = { uzun: 1.2, dalgali: 1.25, lob: 1.405, kakul: 1.24, kut: 1.495 };
  if (uzunlar[mdl]) {
    const yEnd = uzunlar[mdl], dalga = mdl === 'dalgali' ? .014 : mdl === 'lob' ? .011 : .003, kut = mdl === 'kut';
    for (const kt of D ? [0, 1] : [0]) { const yE = yEnd + kt * .065, ekK = kt * .012;
    Y.yuzey(seg, [8, 14, 22][D], (u, t) => {
      const y = lerp(YH + .075, yE + (kut ? 0 : .02 * Math.sin(u * 37 + kt * 2) + .012 * Math.sin(u * 91)), Math.pow(t, .9)), yl = y - YH, A = kut ? 2.25 : lerp(2.2, 1.55, sstep(1.52, 1.4, y)), a = lerp(-A, A, u), th = PI - a;
      let R;
      if (yl > -.02) { const ph = Math.asin(clamp(yl / (HH + hacim), -1, 1)), q = kafa(th, ph, hacim + .004 + ekK, false); return [q[0], q[1], q[2]]; }
      const base = kafa(th, Math.asin(-.02 / (HH + hacim)), hacim + .004 + ekK, false), k = clamp((-.02 - yl) / (YH - .02 - yE), 0, 1);
      R = 1 + (kut ? -.16 * Math.pow(k, 2.2) + .1 * Math.sin(k * PI) : .07 * k + .22 * k * k * Math.abs(Math.cos(a)));
      const dz = kut ? 0 : -.03 * k * Math.max(0, Math.cos(a)), w = dalga * Math.sin(k * 15 + u * 23) * (.3 + k) + dalga * .6 * Math.sin(k * 9 - u * 40);
      return [base[0] * (R + w * 6), y, base[2] * (R + w * 4) + dz + (k > .85 ? .012 * (k - .85) / .15 * Math.sign(base[2] || -1) * -1 : 0)];
    }, { w: sw(1.5, yEnd), renk, ton: tonF(11 + kt * 5), mp: MP.sac, uv: uvS, merkez: [0, 1.45, .0] }); }
    if (!kut) for (const sg of [1, -1]) for (const j of D ? [0, 1, 2] : [1]) { // öne düşen tutamlar (yüzü çerçeveler, omuzdan göğse iner)
      const n = D ? 10 : 6, pts = [], son = Math.max(yEnd + .04, 1.33) + j * .04; for (let i = 0; i <= n; i++) { const t = i / n, y = lerp(YH + .07, son, t); pts.push([sg * ((j - 1) * .014 + (y > 1.5 ? lerp(.064, .071, Math.sin(clamp((YH + .07 - y) / .18, 0, 1) * PI)) : lerp(.064, .088, clamp((1.5 - y) / .15, 0, 1)))), y, j * .008 + (y > 1.5 ? lerp(.03, .046, clamp((YH + .07 - y) / .18, 0, 1)) : lerp(.046, .098, sstep(1.5, 1.36, y))) + dalga * 1.2 * Math.sin(t * 13 + sg)]); }
      Y.yol(pts, (i, t) => { const k = Math.sin(clamp(t * 1.15, .04, 1) * PI) ** .5; return [(.017 - t * .011) * k * (1 + .2 * Math.sin(t * 16 + j)) + .0015, (.011 - t * .006) * k + .0015]; }, 8, { w: sw(1.5, 1.33), renk, ton: tonF(5 + j), mp: MP.sac, uv: (p, u, t) => [u * 8, t * 1.6], ref: [0, 0, 1] });
    }
  }
  if (mdl === 'kakul' || mdl === 'kut' || mdl === 'topuz' || (mdl === 'lob' && sc.kakul)) // kâkül
    Y.yuzey(D ? 12 : 6, 4, (u, t) => { const th = lerp(-1.05, 1.05, u), tz = mdl === 'topuz', yl = lerp(.098, (tz ? .058 - .03 * u : .026) + .012 * Math.abs(th) + .004 * Math.sin(u * 30), t), ek = .012 + .012 * Math.sin(t * PI * .7); return kafa(th, Math.asin(yl / (HH + ek)), ek, false); }, { w: bw, renk, ton: tonF(7), mp: MP.sac, uv: uvS, merkez: [0, YH, 0] });
  if (mdl === 'topuz') {
    const alcak = sc.alcak, c = alcak ? [0, YH - .028, -.105] : [0, YH + .09, -.062];
    Y.elips(c, [.047, .042, .046], seg > 16 ? 16 : 10, D ? 9 : 6, { w: bw, renk, ton: (p, u, t) => .8 + .28 * (.5 + .5 * Math.sin(t * 22 + u * 12)), mp: MP.sac, uv: (p, u, t) => [u * 3, t * 12] });
  }
  if (mdl === 'atkuyrugu') {
    Y.elips([0, YH + .058, -.098], [.022, .02, .02], 8, 5, { w: bw, renk: sc.toka || 0x241d1f, mp: MP.kumas });
    const n = D ? 10 : 6, pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([.012 * Math.sin(t * 5), YH + .06 - .30 * Math.pow(t, 1.25), -.105 - .075 * Math.sin(t * PI * .7) + .02 * t]); }
    Y.yol(pts, (i, t) => { const r = .01 + .026 * Math.sin(Math.min(1, t * 1.6 + .12) * PI * .62) * (1 - t * .45); return [r * 1.25, r]; }, D ? 12 : 8, { w: p => p[1] > YH + .02 ? bw : [[4, .25], [K.sac, .75]], renk, ton: tonF(4), mp: MP.sac, uv: (p, u, t) => [u * 10, t * 1.6], ref: [1, 0, 0] });
  }
  if (mdl === 'orgu') {
    const n = 9; for (let i = 0; i < n; i++) { const t = i / (n - 1), p = [.03 + .075 * Math.sin(t * PI * .55) + (i % 2 ? .006 : -.006), YH - .065 - .29 * t, -.092 + .175 * Math.pow(t, .8)]; Y.elips(p, [.021 - t * .007, .026, .019 - t * .006], 8, 5, { w: t < .25 ? bw : [[4, 1 - t], [2, t]], renk, ton: i % 2 ? .82 : 1.05, mp: MP.sac, uv: (q, u, v) => [u * 5, v * 2] }); }
    Y.elips([.108, YH - .372, .086], [.012, .012, .012], 6, 4, { w: [[2, 1]], renk: sc.toka || 0x7a1f33, mp: MP.kumas });
  }
}

/* ---------- elde taşınan nesneler (iskelete bağlı, ek çizim çağrısı yok) ---------- */
function aksesuar(Y, s, BY) {
  const a = s.aksesuar; if (!a) return;
  const wp = BY[K.elP], wn = BY[K.elN], hy = wp[1] - .855;
  if (a === 'telefon') Y.kutu([wp[0] - .017, hy + .8, .016], [.008, .13, .062], { w: [[K.elP, 1]], renk: 0x16130f, mp: MP.plastik });
  else if (a === 'kupa') { Y.halka([{ c: [wn[0] + .04, hy + .8, -.03], rx: .033, rz: .033 }, { c: [wn[0] + .04, hy + .8, .055], rx: .037, rz: .037 }, { c: [wn[0] + .04, hy + .8, .05], rx: .031, rz: .031 }], 12, { U: [1, 0, 0], V: [0, 1, 0], w: [[K.elN, 1]], renk: (p) => p[2] > .052 ? 0x3a2418 : (s.kupaRenk || 0xf2ede4), mp: MP.inci }); Y.elips([wn[0] + .04, hy + .8, .048], [.03, .03, .003], 10, 3, { w: [[K.elN, 1]], renk: 0x3a2418, mp: MP.deri }); }
  else if (a === 'tablet') { const m = new T.Matrix4().makeRotationX(-.93), c0 = [wp[0] - .09, hy + .79, .05]; Y.kutu(c0, [.19, .26, .009], { w: [[K.elP, 1]], renk: 0x1b1819, mp: MP.plastik }, m); Y.kutu([c0[0], c0[1] + .0048, c0[2] + .0036], [.17, .235, .003], { w: [[K.elP, 1]], renk: 0xcfe2da, mp: MP.plastik }, m); }
  else if (a === 'kutu') { Y.kutu([0, 1.09, .25], [.34, .24, .26], { w: [[2, 1]], renk: 0xb98852, mp: MP.kumas }); Y.kutu([0, 1.09, .25], [.345, .05, .265], { w: [[2, 1]], renk: 0x7a1f33, mp: MP.saten }); }
  else if (a === 'canta') { const bx = wn[0] + .012, by = hy + .56; Y.kutu([bx, by, .02], [.085, .2, .28], { w: [[K.elN, 1]], renk: s.cantaRenk || 0x7a1f33, mp: MP.deriK }); for (const k of [-1, 1]) Y.tup([bx, hy + .8, .02 + k * .01], [bx, by + .1, .02 + k * .09], .005, .005, 5, { w: [[K.elN, 1]], renk: s.cantaRenk || 0x7a1f33, mp: MP.deriK }); Y.kutu([bx + .045, by + .04, .02], [.006, .03, .04], { w: [[K.elN, 1]], renk: 0xd6a84a, mp: MP.inci }); }
  else if (a === 'dosya') Y.kutu([wn[0] + .016, hy + .79, .03], [.012, .3, .22], { w: [[K.elN, 1]], renk: s.kupaRenk || 0x7a1f33, mp: MP.plastik });
}

/* =====================================================================
   YÜZ ATLASI (4×4 hücre) — canvas ile çizilir
   ===================================================================== */
const css = h => '#' + (h >>> 0).toString(16).padStart(6, '0');
const rgba = (h, a) => 'rgba(' + (h >> 16 & 255) + ',' + (h >> 8 & 255) + ',' + (h & 255) + ',' + a + ')';
const kar = (a, b, t) => { const r = (a >> 16 & 255) * (1 - t) + (b >> 16 & 255) * t, g = (a >> 8 & 255) * (1 - t) + (b >> 8 & 255) * t, bl = (a & 255) * (1 - t) + (b & 255) * t; return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl); };
export const TEN = [0xf2cdb4, 0xe9bd9d, 0xdcaa86, 0xc98f6a, 0xa9714e, 0x80503a];
export const YUZLER = [
  { ten: 0, goz: 0x5a7a52, ruj: 0xb23a48, far: 0x9a6a5a, kas: 0x6a4a30 }, { ten: 1, goz: 0x5a3a22, ruj: 0x9c2f3c, far: 0x7a4a52, kas: 0x3a2618 },
  { ten: 2, goz: 0x3e2a1a, ruj: 0xa8463e, far: 0x8a5a3a, kas: 0x2a1c14 }, { ten: 0, goz: 0x6f8a7a, ruj: 0xc4566a, far: 0xb08a8a, kas: 0x8a6a48 },
  { ten: 3, goz: 0x3a2416, ruj: 0x8e2a3a, far: 0x6a3a3a, kas: 0x1e1410 }, { ten: 1, goz: 0x4a6a48, ruj: 0xb84a3a, far: 0x9a7048, kas: 0x7a3a1c },
  { ten: 4, goz: 0x2e1c12, ruj: 0x8a2e44, far: 0x6a3a4e, kas: 0x1a1210 }, { ten: 0, goz: 0x7a5a36, ruj: 0xa83246, far: 0x8a5a66, kas: 0x4a3222 },
  { ten: 2, goz: 0x4a3a22, ruj: 0xb8505a, far: 0xa87a5a, kas: 0x3a2a1c }, { ten: 5, goz: 0x2a1a10, ruj: 0x7e2638, far: 0x5a2e3e, kas: 0x140e0c },
  { ten: 1, goz: 0x74807a, ruj: 0xb03c50, far: 0x8a6a70, kas: 0x5a4030 }, { ten: 3, goz: 0x40301c, ruj: 0xa03a30, far: 0x7a5236, kas: 0x241812 },
  { ten: 0, goz: 0x4e6a3e, ruj: 0xbe4a52, far: 0x98705e, kas: 0x7a5a3a }, { ten: 2, goz: 0x33221a, ruj: 0x962c46, far: 0x70424e, kas: 0x221612 },
  { ten: 4, goz: 0x3a2618, ruj: 0x9a3a2e, far: 0x6e4630, kas: 0x18100e }, { ten: 2, goz: 0x3a2a1c, ruj: 0, far: 0, kas: 0x1e1612, erkek: true }
];
function yuzCiz(x, ox, oy, S, d) {
  const k = S / 512, ten = TEN[d.ten], golge = kar(ten, 0x4a1c14, .62), E = !!d.erkek;
  x.save(); x.beginPath(); x.rect(ox, oy, S, S); x.clip(); x.translate(ox, oy); x.scale(k, k);
  x.fillStyle = css(ten); x.fillRect(0, 0, 512, 512);
  let g = x.createLinearGradient(0, 0, 512, 0); g.addColorStop(0, rgba(golge, .2)); g.addColorStop(.22, rgba(golge, .05)); g.addColorStop(.5, 'rgba(255,245,235,.06)'); g.addColorStop(.78, rgba(golge, .05)); g.addColorStop(1, rgba(golge, .2)); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, rgba(golge, .36)); g.addColorStop(.2, rgba(golge, 0)); g.addColorStop(.9, rgba(golge, 0)); g.addColorStop(1, rgba(golge, .22)); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  const rad = (cx, cy, r, c, a, sy = 1) => { x.save(); x.translate(cx, cy); x.scale(1, sy); const q = x.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, rgba(c, a)); q.addColorStop(1, rgba(c, 0)); x.fillStyle = q; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.restore(); };
  rad(256, 150, 90, 0xffffff, .1, .7); // alın ışığı
  for (const s of [-1, 1]) {
    if (!E) { rad(256 + s * 106, 322, 64, kar(d.ruj, 0xff9a9a, .55), .24, .75); rad(256 + s * 98, 292, 34, 0xffffff, .13, .7); } // allık + elmacık ışığı
    rad(256 + s * 134, 392, 46, golge, .08, 1.2); // elmacık altı
    rad(256 + s * 69, 240, 52, golge, .22, .8); // göz çukuru
  }
  /* gözler */
  for (const s of [-1, 1]) {
    x.save(); x.translate(256 + s * 69, 247); x.scale(s, 1); if (!E) { x.rotate(-.075); x.scale(1.14, 1.16); }
    if (!E) { x.save(); x.translate(2, -14); x.scale(1, .52); const q = x.createRadialGradient(0, 0, 4, 0, 0, 44); q.addColorStop(0, rgba(d.far, .62)); q.addColorStop(.7, rgba(d.far, .34)); q.addColorStop(1, rgba(d.far, 0)); x.fillStyle = q; x.beginPath(); x.arc(0, 0, 44, 0, 7); x.fill(); x.restore(); }
    const goz = () => { x.beginPath(); x.moveTo(-31, 4); x.bezierCurveTo(-14, -18, 16, -20, 33, -3); x.bezierCurveTo(18, 13, -12, 14, -31, 4); x.closePath(); };
    x.save(); goz(); x.fillStyle = '#f6f0ea'; x.fill(); x.clip();
    const ir = x.createRadialGradient(1, -2, 2, 1, -2, 14); ir.addColorStop(0, css(kar(d.goz, 0xffffff, .22))); ir.addColorStop(.62, css(d.goz)); ir.addColorStop(1, css(kar(d.goz, 0x000000, .6))); x.fillStyle = ir; x.beginPath(); x.arc(1, -2, 14, 0, 7); x.fill();
    x.fillStyle = '#0f0a09'; x.beginPath(); x.arc(1, -2, 6.2, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(-4, -7, 3.3, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.arc(6, 3, 1.7, 0, 7); x.fill();
    const lg = x.createLinearGradient(0, -20, 0, -2); lg.addColorStop(0, 'rgba(30,12,10,.5)'); lg.addColorStop(1, 'rgba(30,12,10,0)'); x.fillStyle = lg; x.fillRect(-34, -22, 70, 22);
    x.restore();
    x.strokeStyle = '#170e0c'; x.lineCap = 'round'; x.lineWidth = E ? 2.6 : 5; x.beginPath(); x.moveTo(-31, 4); x.bezierCurveTo(-14, -18, 16, -20, 33, -3); x.stroke();
    if (!E) { x.fillStyle = '#170e0c'; x.beginPath(); x.moveTo(26, -8); x.lineTo(50, -16); x.lineTo(33, -1); x.closePath(); x.fill(); x.lineWidth = 2; for (let i = 0; i < 7; i++) { const t = .3 + i * .11, px = -31 + 64 * t, py = -17 + 22 * Math.pow(Math.abs(t - .45), 1.6) * (t > .45 ? 1.8 : 3); x.beginPath(); x.moveTo(px, py); x.lineTo(px + 3 + i * 1.6, py - 10 - i * .8); x.stroke(); } }
    x.strokeStyle = 'rgba(40,16,12,.42)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(33, -3); x.bezierCurveTo(18, 13, -12, 14, -31, 4); x.stroke();
    x.strokeStyle = rgba(golge, .5); x.lineWidth = 2; x.beginPath(); x.moveTo(-30, -9); x.quadraticCurveTo(2, -33, 37, -13); x.stroke();
    // kaş
    x.fillStyle = rgba(d.kas, .92); x.beginPath();
    if (E) { x.moveTo(-40, -36); x.quadraticCurveTo(0, -52, 46, -40); x.quadraticCurveTo(4, -38, -38, -24); }
    else { x.moveTo(-37, -42); x.quadraticCurveTo(6, -58, 47, -40); x.quadraticCurveTo(8, -48, -34, -33); }
    x.closePath(); x.fill();
    x.restore();
  }
  /* burun */
  x.lineCap = 'round';
  for (const s of [-1, 1]) { x.strokeStyle = rgba(golge, .13); x.lineWidth = 12; x.beginPath(); x.moveTo(256 + s * 22, 222); x.quadraticCurveTo(256 + s * 15, 280, 256 + s * 27, 316); x.stroke(); x.strokeStyle = rgba(golge, .5); x.lineWidth = 2.2; x.beginPath(); x.arc(256 + s * 17, 322, 11, s > 0 ? -1.1 : PI + .0, s > 0 ? 1.3 : PI + 1.1 + 1.3, false); x.stroke(); x.fillStyle = 'rgba(48,16,12,.62)'; x.save(); x.translate(256 + s * 13, 328); x.rotate(-s * .35); x.beginPath(); x.ellipse(0, 0, 7, 3.6, 0, 0, 7); x.fill(); x.restore(); }
  x.strokeStyle = 'rgba(255,255,255,.17)'; x.lineWidth = 9; x.beginPath(); x.moveTo(256, 226); x.lineTo(256, 302); x.stroke(); rad(256, 309, 13, 0xffffff, .26);
  rad(256, 342, 26, golge, .13, .3);
  /* dudaklar */
  x.save(); x.translate(256, 383); if (!E) x.scale(1, 1.24); const lw = E ? 46 : 51, ruj = E ? kar(ten, 0x8a4038, .5) : d.ruj;
  x.fillStyle = css(kar(ruj, 0x200808, .22)); x.beginPath(); x.moveTo(-lw, -3); x.bezierCurveTo(-30, -9, -15, -17, -7, -15); x.quadraticCurveTo(0, -10, 7, -15); x.bezierCurveTo(15, -17, 30, -9, lw, -3); x.bezierCurveTo(25, 8, -25, 8, -lw, -3); x.closePath(); x.fill();
  x.fillStyle = css(ruj); x.beginPath(); x.moveTo(-lw, -3); x.bezierCurveTo(-25, 8, 25, 8, lw, -3); x.bezierCurveTo(32, E ? 19 : 25, -32, E ? 19 : 25, -lw, -3); x.closePath(); x.fill();
  if (!E) { x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.ellipse(-3, 11, 17, 4.2, 0, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(58,10,14,.75)'; x.lineWidth = 2.3; x.beginPath(); x.moveTo(-lw, -3); x.bezierCurveTo(-25, 8, 25, 8, lw, -3); x.stroke(); x.restore();
  rad(256, 418, 28, golge, .1, .22); rad(256, 458, 30, 0xffffff, .09);
  if (E) { g = x.createLinearGradient(0, 330, 0, 512); g.addColorStop(0, 'rgba(40,34,34,0)'); g.addColorStop(.35, 'rgba(40,34,34,.17)'); g.addColorStop(1, 'rgba(40,34,34,.2)'); x.fillStyle = g; x.fillRect(0, 330, 512, 182); }
  x.restore();
}
export function yuzAtlasi(hucre) {
  const c = document.createElement('canvas'); c.width = c.height = hucre * 4; const x = c.getContext('2d');
  YUZLER.forEach((d, i) => yuzCiz(x, (i % 4) * hucre, Math.floor(i / 4) * hucre, hucre, d));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

/* =====================================================================
   MALZEME (tek malzeme; köşe başına pürüz/metal/yüz dokusu/normal gücü)
   ===================================================================== */
/* normal haritasının ortalama eğimi (yüzey kırıklarını önlemek için gölgelendiricide çıkarılır) */
export function normalOrtalama(img) {
  try { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data; let r = 0, g = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; } const n = d.length / 4; return [r / n / 255 * 2 - 1, g / n / 255 * 2 - 1]; } catch (e) { return [0, 0]; }
}
export function insanMalzeme(yuzTex, kumasNormal) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, map: yuzTex, normalMap: kumasNormal || null, side: T.DoubleSide, roughness: 1, metalness: 1 });
  if (kumasNormal) m.normalScale.set(1, 1);
  m.userData.bias = new T.Vector2(0, 0); m.userData.zaman = { value: 0 };
  m.onBeforeCompile = sh => {
    sh.uniforms.m3Bias = { value: m.userData.bias }; sh.uniforms.m3Zaman = m.userData.zaman;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 mp;\nattribute vec4 ta;\nattribute vec3 tb;\nvarying vec4 vMp;\nvarying vec4 vTa;\nvarying vec3 vTb;\nvarying vec3 vBind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMp = mp; vTa = ta; vTb = tb; vBind = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vMp;\nvarying vec4 vTa;\nvarying vec3 vTb;\nvarying vec3 vBind;\nuniform vec2 m3Bias;\nuniform float m3Zaman;\nfloat m3Ten = 0.0;\nfloat m3Skin = 0.0;')
      .replace('#include <map_fragment>', `#ifdef USE_MAP
 vec4 sampledDiffuseColor = texture2D( map, vMapUv );
 diffuseColor.rgb *= mix( vec3( 1.0 ), sampledDiffuseColor.rgb, vMp.z );
#endif`)
      .replace('#include <color_fragment>', `#include <color_fragment>
 if ( vTa.w > 0.5 ) {
  float ax = abs( vBind.x ), y = vBind.y, e = -1.0, e2 = -1.0, on = step( 0.0, vBind.z );
  int tp = int( vTa.w + 0.5 );
  if ( tp == 1 ) e = max( mix( -1.0, y - 1.30 - ax * 2.5, on ), y - 1.435 );
  else if ( tp == 2 ) e = y - 1.4;
  else if ( tp == 3 ) e = max( mix( -1.0, y - 1.405 + 0.04 * max( 0.0, 1.0 - ax * ax / 0.003844 ), on ), y - 1.43 );
  else if ( tp == 4 ) e = max( mix( -1.0, y - 1.35 - ax * 2.4, on ), y - 1.45 );
  else if ( tp == 5 ) { e2 = mix( -1.0, y - 1.115 - ax * 3.0, on ); e = max( min( e2, y - 1.275 - ax * 2.6 ), y - 1.445 ); }
  else if ( tp == 6 ) { e2 = mix( -1.0, y - 1.115 - ax * 3.0, on ); e = y - 1.5; }
  else if ( tp == 7 ) e = vTb.x - y;
  else if ( tp == 8 ) e = mix( -1.0, min( vTb.x - y, 0.05 - abs( vBind.x - vTb.y ) - ( y - 0.3 ) * 0.05 ), on );
  else if ( tp == 10 ) e = y - 1.342;
  else if ( tp == 11 ) e = y - vTb.x;
  else if ( tp == 12 ) e = max( mix( -1.0, y - 1.232 - ax * 2.9, on ), y - 1.435 );
  else if ( tp == 13 ) e = max( mix( -1.0, y - 1.245 - abs( vBind.x + 0.014 ) * 2.6, on ), y - 1.435 );
  else if ( tp == 14 ) e = max( mix( -1.0, min( 0.078 - ax, y - 1.325 ), on ), y - 1.432 );
  float fw = max( fwidth( e ), 1e-5 ), kT = smoothstep( -fw, fw, e );
  if ( tp == 5 || tp == 6 ) {
   float fw2 = max( fwidth( e2 ), 1e-5 ), kB = smoothstep( -fw2, fw2, e2 ), d = -e2, w = clamp( 0.02 + 0.5 * ( y - 1.115 ), 0.0, 0.16 ) * step( y, 1.44 );
   float lap = on * ( 1.0 - kB ) * ( 1.0 - smoothstep( w - fw2 * 2.0, w + fw2 * 2.0, d ) );
   float cizgi = on * ( 1.0 - smoothstep( 0.0, fw2 * 4.0, abs( d - w ) ) ) * step( 1.12, y ) * step( y, 1.44 );
   diffuseColor.rgb *= 1.0 + 0.16 * lap - 0.5 * cizgi;
   diffuseColor.rgb = mix( diffuseColor.rgb, vTb, kB );
  }
  diffuseColor.rgb = mix( diffuseColor.rgb, vTa.rgb, kT ); m3Ten = kT; m3Skin = max( kT, tp == 9 ? 1.0 : 0.0 ); if ( tp == 8 ) m3Skin = 0.0;
  if ( tp == 9 && vMp.z > 0.5 ) { vec2 c = fract( vMapUv * 4.0 ); float bl = step( fract( m3Zaman * 0.23 + vTb.x ), 0.03 ); vec2 dd = vec2( ( abs( c.x - 0.5 ) - 0.135 ) / 0.082, ( c.y - 0.519 ) / 0.036 ); float gz = ( 1.0 - smoothstep( 0.7, 1.0, dot( dd, dd ) ) ) * bl; diffuseColor.rgb = mix( diffuseColor.rgb, vTa.rgb * mix( 0.9, 0.45, smoothstep( 0.0, -0.5, dd.y ) * step( -0.75, dd.y ) ), gz ); }
 }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3( 0.085, 0.03, 0.018 ) * m3Skin;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix( vMp.x, 0.6, m3Ten );')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMp.y;')
      .replace('#include <normal_fragment_maps>', T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy = ( mapN.xy - m3Bias ) * normalScale * vMp.w * ( 1.0 - m3Ten );'));
  };
  m.customProgramCacheKey = () => 'm3insan';
  return m;
}

/* =====================================================================
   GÖRÜNÜM KATALOĞU
   ===================================================================== */
export const SAC_RENK = { sarisin: 0xd9b56c, platin: 0xeadfc6, bal: 0xb8843f, kumral: 0x7b5232, esmer: 0x4a3022, siyah: 0x1c1716, kizil: 0xa8401c, bakir: 0xb7602b, kul: 0x9a8a78, karamel: 0x94683c };
export const SAC_MODEL = ['uzun', 'dalgali', 'topuz', 'atkuyrugu', 'kut', 'orgu', 'lob', 'kakul'];
const SAC_SIRA = ['sarisin', 'esmer', 'kizil', 'siyah', 'bal', 'kumral', 'platin', 'bakir', 'karamel', 'kul'];
/* koordineli şık kombinler — lacivert yok */
export const KOMBIN = [
  { ad: 'bordo saten elbise', ustTip: 'elbise', altTip: 'kalem', etekBoy: .58, ust: 0x7a1f33, kol: 0, yaka: 'dekolte', kemer: 0x1a1516, saten: 1, ayak: 0x1a1516 },
  { ad: 'siyah blazer + pantolon', ustTip: 'blazer', altTip: 'pantolon', ust: 0x1e1b1c, alt: 0x1e1b1c, bluz: 0xf1e8dc, ayak: 0x1a1516 },
  { ad: 'krem ipek bluz + kalem etek', ustTip: 'bluz', altTip: 'kalem', ust: 0xf0e6d6, alt: 0x2b2627, yaka: 'gomlek', saten: 1, kemer: 0x6e1c2c, ayak: 0x6e1c2c },
  { ad: 'zümrüt tulum', ustTip: 'bluz', altTip: 'bol', tulum: 1, ust: 0x1f5a4a, alt: 0x1f5a4a, kol: 0, yaka: 'v', kemer: 0xc9a25a, ayak: 0xc9a27a },
  { ad: 'deve tüyü triko + midi etek', ustTip: 'triko', altTip: 'midi', ust: 0xc9a67c, alt: 0x4a2f2a, yaka: 'bogazli', ayak: 0x3a2620 },
  { ad: 'pudra blazer + kalem etek', ustTip: 'blazer', altTip: 'kalem', etekBoy: .6, corap: 2, ust: 0xdcaea6, alt: 0xdcaea6, bluz: 0xfaf4ec, ayak: 0xd9b9a0 },
  { ad: 'siyah küçük elbise', ustTip: 'elbise', altTip: 'kalem', etekBoy: .62, corap: 1, ust: 0x181516, kol: .3, yaka: 'kayik', ayak: 0x8a1f30 },
  { ad: 'kiremit midi elbise', ustTip: 'elbise', altTip: 'midi', ust: 0xa8462e, kol: .7, yaka: 'v', kemer: 0x3a2018, ayak: 0x3a2018 },
  { ad: 'antrasit takım', ustTip: 'blazer', altTip: 'bol', ust: 0x55504f, alt: 0x55504f, bluz: 0xe9dccb, ayak: 0x1a1516 },
  { ad: 'beyaz gömlek + bordo etek', ustTip: 'bluz', altTip: 'aline', ust: 0xf6f1ea, alt: 0x6e1c2c, yaka: 'gomlek', kemer: 0x1a1516, ayak: 0x1a1516 },
  { ad: 'mürdüm saten elbise', ustTip: 'elbise', altTip: 'aline', ust: 0x5a2a4a, kol: 0, yaka: 'yuvarlak', saten: 1, kemer: 0xc9a25a, ayak: 0xc9a27a },
  { ad: 'krem triko + pantolon', ustTip: 'triko', altTip: 'pantolon', ust: 0xefe6d6, alt: 0x7a5a44, yaka: 'yuvarlak', ayak: 0x7a5a44 },
  { ad: 'yeşil ceket + krem pantolon', ustTip: 'blazer', altTip: 'pantolon', ust: 0x2c5a3f, alt: 0xe9dfcf, bluz: 0xf6f1ea, ayak: 0xc9a27a },
  { ad: 'bej tulum', ustTip: 'bluz', altTip: 'bol', tulum: 1, ust: 0xc9b79e, alt: 0xc9b79e, kol: .7, yaka: 'v', kemer: 0x5a3a2a, ayak: 0x5a3a2a },
  { ad: 'vişne blazer + siyah pantolon', ustTip: 'blazer', altTip: 'pantolon', ust: 0x8a2436, alt: 0x1c1919, bluz: 0x1c1919, ayak: 0x1a1516 },
  { ad: 'haki ipek bluz + krem etek', ustTip: 'bluz', altTip: 'kalem', ust: 0x6b6a45, alt: 0xe6dccb, yaka: 'v', saten: 1, kol: .7, ayak: 0xc9a27a },
  { ad: 'siyah blazer + mini etek', ustTip: 'blazer', altTip: 'kalem', etekBoy: .64, ust: 0x1e1b1c, alt: 0x1e1b1c, bluz: 0xf6f1ea, corap: 1, ayak: 0x1a1516 },
  { ad: 'krem saten bluz + bordo kalem mini etek', ustTip: 'bluz', altTip: 'kalem', etekBoy: .64, ust: 0xf0e6d6, alt: 0x7a1f33, yaka: 'dekolte', saten: 1, kemer: 0x1a1516, ayak: 0x7a1f33 },
  { ad: 'deri mini etek + ipek gömlek', ustTip: 'bluz', altTip: 'kalem', etekBoy: .64, deri: 1, ust: 0xf6f1ea, alt: 0x181516, yaka: 'gomlek', saten: 1, corap: 1, ayak: 0x1a1516 },
  { ad: 'şarap kruvaze elbise', ustTip: 'elbise', altTip: 'aline', etekBoy: .58, ust: 0x6a1830, yaka: 'kruvaze', kol: .7, saten: 1, kemer: 0x4a1020, ayak: 0xc9a27a },
  { ad: 'siyah dekolteli kalem elbise', ustTip: 'elbise', altTip: 'kalem', etekBoy: .56, ust: 0x181516, yaka: 'dekolte', kol: 0, corap: 2, ayak: 0x8a1f30 },
  { ad: 'omuzları açık bluz + yüksek bel pantolon', ustTip: 'bluz', altTip: 'bol', ust: 0xf6f1ea, alt: 0x7a5a44, yaka: 'omuzacik', kol: 1, kemer: 0x3a2018, ayak: 0x3a2018 },
  { ad: 'zümrüt saten bluz + yırtmaçlı midi etek', ustTip: 'bluz', altTip: 'kalem', etekBoy: .36, yirtmac: 1, ust: 0x1f5a4a, alt: 0x181516, yaka: 'v', saten: 1, kol: .7, ayak: 0x1a1516 },
  { ad: 'bordo V yakalı tulum', ustTip: 'bluz', altTip: 'bol', tulum: 1, ust: 0x7a1f33, alt: 0x7a1f33, yaka: 'dekolte', kol: 0, kemer: 0xc9a25a, ayak: 0xc9a27a },
  { ad: 'pudra kısa ceket + krem mini elbise', ustTip: 'blazer', altTip: 'kalem', etekBoy: .63, ust: 0xdcaea6, alt: 0xf6f1ea, bluz: 0xf6f1ea, ayak: 0xd9b9a0 },
  { ad: 'zümrüt kolsuz saten elbise', ustTip: 'elbise', altTip: 'kalem', etekBoy: .6, ust: 0x1f5a4a, yaka: 'kare', kol: 0, saten: 1, kemer: 0xc9a25a, ayak: 0xc9a27a },
  { ad: 'deve tüyü blazer + beyaz mini etek', ustTip: 'blazer', altTip: 'kalem', etekBoy: .64, ust: 0xc9a67c, alt: 0xf6f1ea, bluz: 0x1c1919, corap: 2, ayak: 0x7a5a44 },
  { ad: 'krem kruvaze mini elbise', ustTip: 'elbise', altTip: 'kalem', etekBoy: .62, ust: 0xefe6d6, yaka: 'kruvaze', kol: .35, saten: 1, kemer: 0x7a1f33, ayak: 0x7a1f33 },
  { ad: 'şarap deri etek + siyah omuzları açık triko', ustTip: 'bluz', altTip: 'kalem', etekBoy: .6, deri: 1, ust: 0x1c1919, alt: 0x6a1830, yaka: 'omuzacik', kol: 1, corap: 1, ayak: 0x1a1516 },
  { ad: 'beyaz kare yaka elbise + ince kemer', ustTip: 'elbise', altTip: 'aline', etekBoy: .6, ust: 0xf6f1ea, yaka: 'kare', kol: .3, kemer: 0xc9a25a, ayak: 0xd9b9a0 }
];
let _say = 0;
export function insanSpec(o = {}) {
  const i = o.sira != null ? o.sira : _say++, yuz = o.yuz != null ? o.yuz : (i * 7 + 3) % 15, kb = Object.assign({}, typeof o.kiyafet === 'number' ? KOMBIN[o.kiyafet % KOMBIN.length] : o.kiyafet || KOMBIN[(i * 7 + 3) % KOMBIN.length]);
  if (kb.bluz == null) kb.bluz = 0xf1e8dc; if (kb.alt == null) kb.alt = kb.ust;
  const taki = i % 3; let sacAd = o.sac || SAC_SIRA[(i * 3 + 1) % SAC_SIRA.length];
  if (!o.sac && YUZLER[yuz].ten >= 4 && /sarisin|platin|kizil|bakir|kul/.test(sacAd)) sacAd = ['siyah', 'esmer', 'kumral'][i % 3];
  return {
    erkek: false, yuz, ten: TEN[YUZLER[yuz].ten], kiyafet: kb, detay: o.detay == null ? 1 : o.detay,
    sac: { renk: SAC_RENK[sacAd] || SAC_RENK.kumral, model: o.model || SAC_MODEL[(i * 3 + 2) % SAC_MODEL.length], alcak: i % 2 === 0, kakul: i % 4 === 1, toka: [0x241d1f, 0x7a1f33, 0xc9a25a][i % 3] },
    ayakkabi: o.ayakkabi != null ? o.ayakkabi : kb.ayak != null ? kb.ayak : 0x1a1516, topuk: kb.altTip === 'bol' ? .06 : .075,
    takiRenk: taki === 0 ? 0xf3ede2 : taki === 1 ? 0xd6a84a : 0xc9c6c2, inci: taki === 0, kolye: i % 4 !== 3, kupe: i % 5 === 0 ? 'uzun' : 'top', bilezik: i % 2 ? 1 : -1,
    oje: [0x9c2f3c, 0xd9a3a0, 0x6e1c2c, 0xf0dcd0][i % 4], corap: kb.corap === 1 ? kar(TEN[YUZLER[yuz].ten], 0x1c1617, .6) : kb.corap === 2 ? kar(TEN[YUZLER[yuz].ten], 0xc9a084, .35) : null, kirp: (i * .377) % 1, cantaRenk: [0x7a1f33, 0x1a1516, 0xc9a67c, 0xf0e6d6][i % 4], aksesuar: o.aksesuar || null, yelek: !!o.yelek, kupaRenk: [0xf2ede4, 0x7a1f33, 0x2c5a3f][i % 3]
  };
}
export function ceoSpec(detay) {
  return { erkek: true, yuz: 15, ten: TEN[2], detay: detay == null ? 1 : detay, kiyafet: { ustTip: 'blazer', altTip: 'pantolon', ust: 0x232124, alt: 0x232124, bluz: 0xf7f3ec, kravat: 0x7a1f33, kol: 1 }, sac: { renk: 0x231b17, model: 'erkek' }, ayakkabi: 0x120f0e, takiRenk: 0xc9c6c2, bilezik: 1, aksesuar: null };
}

/* =====================================================================
   FİGÜR (iskelet + örgü)
   ===================================================================== */
const geoOnbellek = new Map();
export function onbellekTemizle() { geoOnbellek.forEach(g => g.dispose()); geoOnbellek.clear(); }
export function insanYap(spec, malzeme) {
  const key = JSON.stringify(spec); let geo = geoOnbellek.get(key); if (!geo) { geo = figurGeo(spec); geoOnbellek.set(key, geo); }
  const BY = kemikYer(spec.erkek ? ERKEK : KADIN), k = BY.map((p, i) => { const b = new T.Bone(); b.name = Object.keys(K)[i]; return b; });
  k.forEach((b, i) => { const e = EBEVEYN[i]; if (e < 0) b.position.set(BY[i][0], BY[i][1], BY[i][2]); else { b.position.set(BY[i][0] - BY[e][0], BY[i][1] - BY[e][1], BY[i][2] - BY[e][2]); k[e].add(b); } });
  const kok = new T.Group(), ic = new T.Group(); kok.add(ic); if (spec.erkek) ic.scale.setScalar(1.045); else ic.scale.set(.97, 1.035, .97);
  ic.add(k[0]); ic.updateMatrixWorld(true);
  const mesh = new T.SkinnedMesh(geo, malzeme); mesh.castShadow = true; mesh.receiveShadow = true; ic.add(mesh);
  const iskelet = new T.Skeleton(k); mesh.bind(iskelet, new T.Matrix4());
  return { kok, ic, k, mesh, iskelet, spec, hal: 'ayakta', faz: Math.random() * 6.283, koltukY: .46, kalcaY: BY[0][1], erkek: !!spec.erkek, ucgen: geo.index.count / 3 };
}

/* =====================================================================
   HAREKET
   ===================================================================== */
const darbe = (x, a, b) => { const f = x - Math.floor(x); return sstep(a, a + (b - a) * .3, f) - sstep(b - (b - a) * .3, b, f); };
export function insanPoz(f, t) {
  const k = f.k, fz = f.faz, R = (i, x, y, z) => k[i].rotation.set(x, y, z);
  for (let i = 0; i < 18; i++) k[i].rotation.set(0, 0, 0);
  k[0].position.set(0, f.kalcaY, 0);
  const nef = Math.sin(t * 1.45 + fz); k[2].scale.set(1 + .008 * nef, 1 + .004 * nef, 1 + .018 * nef);
  const hal = f.hal, otur = hal.startsWith('otur');
  if (hal === 'yuru' || hal === 'kutu') {
    const p = f.adim || 0, s = Math.sin(p), c = Math.cos(p), A = .43 * (f.gen == null ? 1 : f.gen), e = f.erkek ? .6 : 1;
    R(K.bacP, -s * A, 0, 0); R(K.bacN, s * A, 0, 0);
    R(K.incP, .06 + .85 * Math.max(0, c) * A / .43, 0, 0); R(K.incN, .06 + .85 * Math.max(0, -c) * A / .43, 0, 0);
    R(K.ayP, -.18 * Math.max(0, c) + .12 * Math.max(0, s), 0, 0); R(K.ayN, -.18 * Math.max(0, -c) + .12 * Math.max(0, -s), 0, 0);
    k[0].position.y = f.kalcaY - .012 + .016 * Math.cos(2 * p); k[0].position.x = .012 * s * e;
    k[0].rotation.set(.02, .1 * s * e, .055 * c * e);
    R(K.bel, .02, -.1 * s * e, -.04 * c * e); R(K.gogus, 0, -.09 * s * e, -.015 * c * e); R(K.bas, -.02, .09 * s * e, 0);
    R(K.sac, .04 * Math.cos(2 * p), 0, .05 * s);
    if (hal === 'kutu') { R(K.kolP, -.62, -.25, .05); R(K.kolN, -.62, .25, -.05); R(K.onP, -1.0, 0, 0); R(K.onN, -1.0, 0, 0); }
    else {
      R(K.kolP, s * .36, 0, .07); R(K.kolN, -s * .36, 0, -.07); R(K.onP, -.2 - .22 * Math.max(0, -s), 0, 0); R(K.onN, -.2 - .22 * Math.max(0, s), 0, 0);
      if (f.spec.aksesuar === 'telefon') { R(K.kolP, -.8, -.49, 0); R(K.onP, -2.7, 0, 0); k[K.bas].rotation.z = -.1; }
      if (f.spec.aksesuar === 'kupa') { R(K.kolN, -.3, .1, -.05); R(K.onN, -1.5, 0, 0); }
      if (f.spec.aksesuar === 'tablet' || f.spec.aksesuar === 'dosya') { R(K.kolP, -.25, -.35, .05); R(K.onP, -1.45, 0, 0); if (f.spec.aksesuar === 'dosya') { R(K.kolN, -.3, .5, -.05); R(K.onN, -1.5, 0, 0); R(K.kolP, s * .3, 0, .07); R(K.onP, -.2, 0, 0); } }
    }
    return;
  }
  if (otur) {
    k[0].position.y = f.kalcaY + (f.koltukY + .088 - .92);
    const ac = f.erkek ? .12 : .025, cap = hal === 'otur-capraz';
    R(K.bacP, -1.5, 0, ac); R(K.bacN, cap ? -1.62 : -1.5, 0, cap ? .16 : -ac); R(K.incP, 1.45 + (cap ? -.25 : 0), 0, 0); R(K.incN, cap ? 1.2 : 1.45, 0, 0); R(K.ayP, .1, 0, 0); R(K.ayN, cap ? .5 : .1, 0, 0);
    R(K.bel, .05, 0, 0);
    const bak = darbe(t * .07 + fz * .16, .78, 1) * (fz > 3.1 ? .55 : -.55);
    if (hal === 'otur-yaz') {
      const y1 = Math.sin(t * 12.3 + fz), y2 = Math.sin(t * 10.7 + fz * 2.1), dur = darbe(t * .09 + fz, .7, .95);
      R(K.gogus, .06, bak * .25, 0); R(K.kolP, -.5, 0, .1); R(K.kolN, -.5, 0, -.1); R(K.onP, -1.13 + .035 * y1 * (1 - dur), -.12 + .05 * y2, 0); R(K.onN, -1.13 + .035 * y2 * (1 - dur), .12 - .05 * y1, 0);
      R(K.elP, .2 + .12 * y1 * (1 - dur), 0, 0); R(K.elN, .2 + .12 * y2 * (1 - dur), 0, 0); R(K.bas, .06 + .03 * Math.sin(t * .5 + fz), bak * .75, 0);
    } else if (hal === 'otur-telefon') {
      R(K.gogus, -.04, bak * .2, 0); R(K.kolP, -.8, -.49, 0); R(K.onP, -2.7, 0, 0); R(K.kolN, -.3, .3, -.05); R(K.onN, -1.2 + .12 * Math.sin(t * 1.9 + fz), 0, 0); R(K.bas, -.03, .2 * Math.sin(t * .3 + fz), -.1);
    } else if (hal === 'otur-kahve') {
      const yud = darbe(t * .08 + fz * .16, .1, .38);
      R(K.gogus, -.05, 0, 0); R(K.kolN, -.32 - .4 * yud, .15, -.05); R(K.onN, -1.4 - .8 * yud, 0, 0); R(K.kolP, -.28, -.35, .05); R(K.onP, -1.0, 0, 0); R(K.bas, -.02 - .12 * yud, bak, 0);
    } else {
      R(K.gogus, -.05, bak * .2, 0); R(K.kolP, -.3, -.4, .06); R(K.kolN, -.3, .4, -.06); R(K.onP, -1.0, 0, 0); R(K.onN, -1.02, 0, 0); R(K.bas, .02 * Math.sin(t * .6 + fz), bak + .2 * Math.sin(t * .23 + fz), 0);
    }
    return;
  }
  /* ayakta duruşlar */
  const sal = Math.sin(t * .42 + fz) * .5, yon = fz > 3.14 ? 1 : -1;
  k[0].rotation.set(0, 0, sal * .07); k[0].position.x = -sal * .028; R(K.bel, .03, 0, -sal * .06); R(K.gogus, -.05, 0, -sal * .03);
  R(K.bacP, yon > 0 ? -.07 : 0, 0, -sal * .07 + .012); R(K.bacN, yon < 0 ? -.07 : 0, 0, -sal * .07 - .012); R(K.incP, yon > 0 ? .13 : .01, 0, 0); R(K.incN, yon < 0 ? .13 : .01, 0, 0);
  R(K.kolP, .02, 0, .075); R(K.kolN, .02, 0, -.075); R(K.onP, -.14, 0, 0); R(K.onN, -.14, 0, 0);
  R(K.bas, .03 * Math.sin(t * .4 + fz), (f.bakY || 0) + .26 * Math.sin(t * .21 + fz * 2) + .1 * Math.sin(t * .67 + fz), 0);
  R(K.sac, .015 * Math.sin(t * .9 + fz), 0, .02 * Math.sin(t * .7 + fz));
  if (hal === 'telefon') {
    R(K.kolP, -.8, -.49, 0); R(K.onP, -2.7, 0, 0); R(K.kolN, -.15, .45, -.12); R(K.onN, -1.25 + .2 * Math.sin(t * 1.6 + fz) * darbe(t * .1 + fz, .2, .7), 0, 0);
    R(K.bas, -.02 + .04 * Math.sin(t * 1.1 + fz), .22 * Math.sin(t * .27 + fz), -.11);
  } else if (hal === 'kahve') {
    const yud = darbe(t * .085 + fz * .16, .1, .36);
    R(K.kolN, -.3 - .42 * yud, .12, -.05); R(K.onN, -1.42 - .82 * yud, 0, 0); k[K.bas].rotation.x = -.13 * yud;
  } else if (hal === 'sohbet') {
    const g = darbe(t * .13 + fz * .16, .05, .6), a = Math.sin(t * 2.3 + fz), b = Math.sin(t * 1.7 + fz * 1.3);
    R(K.kolP, -.22 - .12 * g * b, -.3, .1); R(K.onP, -.5 - (.75 + .28 * a) * g, 0, 0); R(K.elP, .2 * a * g, 0, 0);
    R(K.kolN, -.1 - .1 * g, .3, -.08); R(K.onN, -.35 - .5 * g * (.5 + .5 * b), 0, 0);
    R(K.bas, .05 * Math.sin(t * 2.6 + fz) * (1 - g), (f.bakY || 0) + .08 * Math.sin(t * .5 + fz), .05 * Math.sin(t * .8 + fz));
  } else if (hal === 'tablet') {
    R(K.kolP, -.25, -.4, .06); R(K.onP, -1.42 + .03 * Math.sin(t * .9 + fz), 0, 0); R(K.kolN, -.42, .55, -.05); R(K.onN, -1.3 + .1 * Math.sin(t * 3.1 + fz) * darbe(t * .2 + fz, .1, .6), 0, 0);
    R(K.bas, .24 - .2 * darbe(t * .06 + fz, .6, .95), (f.bakY || 0) * darbe(t * .06 + fz, .6, .95), 0);
  } else if (hal === 'kolbagli') {
    R(K.kolP, -.42, -.95, .1); R(K.onP, -1.62, 0, 0); R(K.kolN, -.36, .95, -.1); R(K.onN, -1.66, 0, 0);
  } else if (hal === 'elbelde') {
    R(K.kolP, .12, .9, .5); R(K.onP, -1.55, 0, 0);
  } else if (hal === 'camdan') { // elleri arkada, dışarı bakar (CEO)
    R(K.kolP, .26, 0, .03); R(K.kolN, .26, 0, -.03); R(K.onP, -.3, 0, 0); R(K.onN, -.3, 0, 0);
    R(K.bas, -.03, (f.bakY || 0) + .16 * Math.sin(t * .17 + fz), 0);
  }
}
