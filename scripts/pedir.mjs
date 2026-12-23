// Pedidos a historiadeboca.com.ar, de a uno y espaciados. Es el servidor de una sola persona y
// con 5 pedidos a la vez ya contestaba 429: no bajar ESPERA ni pedir en paralelo.
const ESPERA = 1200;
const pausa = ms => new Promise(r => setTimeout(r, ms));
export const SITIO = 'https://historiadeboca.com.ar';
let turno = Promise.resolve(), ultimo = 0;

export function pedir(ruta, binario = false) {
  const r = turno.then(async () => {
    for (let i = 1; ; i++) {
      await pausa(Math.max(0, ultimo + ESPERA - Date.now()));
      ultimo = Date.now();
      let espera = 5000 * 2 ** i;
      try {
        const r = await fetch(SITIO + ruta, { headers: { 'User-Agent': 'archivo-futbol/1.0' }, signal: AbortSignal.timeout(40000) });
        if (r.ok) return binario ? Buffer.from(await r.arrayBuffer()) : await r.text();
        if (r.status === 404) return null;
        if (r.status === 429) espera = Math.max(30000 * i, (+r.headers.get('retry-after') || 0) * 1000);
        if (i >= 5) throw new Error(`HTTP ${r.status} en ${ruta}`);
      } catch (e) {
        if (i >= 5) throw e;
      }
      console.log(`  reintento ${i} en ${espera / 1000} s: ${ruta}`);
      await pausa(espera);
    }
  });
  turno = r.catch(() => {});
  return r;
}

export const ENT = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', acute: '´' };
export const texto = s => (s ?? '').replace(/<[^>]+>/g, ' ')
  .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&(\w+);/g, (m, n) => ENT[n] ?? m)
  .replace(/\s+/g, ' ').trim();
