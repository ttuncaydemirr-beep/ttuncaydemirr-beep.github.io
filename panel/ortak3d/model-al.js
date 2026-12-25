/* Model dosyalarını erkenden indirir ve cihazda saklar; panel tekrar açılınca ağdan indirmez.
   Bir .glb dosyası değişirse SURUM'u artır (eski kayıtlar silinir). */
const SURUM = 'pp3d-1';
const suren = new Map();
let depo = null;
function depoAc() {
  if (depo) return depo;
  return depo = (async () => {
    try {
      if (typeof caches === 'undefined') return null;
      for (const k of await caches.keys()) if (/^pp3d-/.test(k) && k !== SURUM) caches.delete(k);
      return await caches.open(SURUM);
    } catch (e) { return null; }
  })();
}
async function indir(url) {
  const d = await depoAc();
  if (d) { try { const v = await d.match(url); if (v) return await v.arrayBuffer(); } catch (e) { } }
  const y = await fetch(url);
  if (!y.ok) throw new Error(`${y.status} ${url}`);
  const tampon = await y.arrayBuffer();
  if (d) d.put(url, new Response(tampon.slice(0), { headers: { 'content-type': 'model/gltf-binary' } })).catch(() => { });
  return tampon;
}
/** İndirmeyi başlatır; aynı dosya için süren indirme paylaşılır. */
export function onIndir(url) {
  if (!suren.has(url)) { const s = indir(url); s.catch(() => suren.delete(url)); suren.set(url, s); }
  return suren.get(url);
}
/** Dosyayı verir ve bellekteki kopyayı bırakır (sonraki istek cihaz deposundan gelir). */
export async function modelAl(url) { try { return await onIndir(url); } finally { suren.delete(url); } }
