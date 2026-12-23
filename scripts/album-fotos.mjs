// Qué fotos de Historia de Boca lleva cada año del álbum. Lo usan bajar-fotos-album.mjs y generar-album.mjs.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';

const RAIZ = path.resolve(import.meta.dirname, '..'), CAMP = path.join(RAIZ, '.cache', 'campanias');
export const { partidos, torneos } = JSON.parse(await readFile(path.join(RAIZ, 'datos', 'partidos.json'), 'utf8'));
export const [ID, FECHA, RIVAL, GF, GC, COND, , TORNEO, RONDA, PEN] = Array(11).keys();

// Las fotos que muestra la página de cada campaña: así no se piden las que no existen
export const enlazadas = {};
for (const f of await readdir(CAMP)) {
  const html = gunzipSync(await readFile(path.join(CAMP, f))).toString();
  enlazadas[f.replace('.html.gz', '')] = new Set([...html.matchAll(/\/Fotos\/((?:Equipos|Partidos)\/\d+)\.jpg/g)].map(m => m[1]));
}
export const deEquipo = t => [...(enlazadas[t] ?? [])].find(r => r.startsWith('Equipos/'));
export const dePartido = p => { const r = `Partidos/${p[ID]}`; return enlazadas[p[TORNEO]]?.has(r) ? r : null; };

export const anios = [...new Set(Object.keys(torneos).map(k => +k.slice(0, 4)))].sort((a, b) => a - b);
export const delAnio = a => partidos.filter(p => +p[TORNEO].slice(0, 4) === a);
export const torneosDe = a => Object.keys(torneos).filter(k => +k.slice(0, 4) === a)
  .map(k => ({ k, n: partidos.filter(p => p[TORNEO] === k).length })).sort((x, y) => y.n - x.n).map(x => x.k);
export const principales = async () => [...new Set(anios.map(a => torneosDe(a).map(deEquipo).find(Boolean)).filter(Boolean))];

// Los partidos que ilustran un año, del más al menos importante: el último de cada título, y los triunfos más grandes, con River primero.
export function destacados(a, titulos) {
  const ps = delAnio(a), finales = titulos.map(t => ps.filter(p => p[TORNEO] === t).at(-1)).filter(Boolean);
  const valor = p => (p[GF] - p[GC]) + (p[RIVAL] === 'River' ? 4 : 0) + (/Final(?!es)/.test(p[RONDA] ?? '') ? 1 : 0);
  return [...new Set([...finales, ...ps.filter(p => p[GF] > p[GC]).sort((x, y) => valor(y) - valor(x))])];
}
// A: { año: { titulos: [clave de torneo], … } }
export async function candidatas(A) {
  const cola = new Set(await principales());
  for (const a of anios) {
    const titulos = A[a]?.titulos ?? [];
    for (const t of titulos) if (deEquipo(t)) cola.add(deEquipo(t));
    const con = destacados(a, titulos).filter(dePartido);
    for (const p of con.slice(0, Math.max(2, titulos.length + 1))) cola.add(dePartido(p));
  }
  return [...cola];
}
