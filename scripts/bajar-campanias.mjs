// Baja las páginas de campaña (cada una trae todos los partidos de un torneo) a .cache/campanias/<año>-<id>.html.gz
// (con permiso del autor de historiadeboca.com.ar; citar siempre la fuente).
//
//   node scripts/bajar-campanias.mjs           lo que falta
//   node scripts/bajar-campanias.mjs --nuevos  además vuelve a bajar los torneos del último año
//
// Ojo: el número de torneo se repite en distintos años (el 1 es el Campeonato de 1931, el de 1932...): la clave es año e id.
// Arranca por los torneos con partidos en cancha de Boca y después busca, contra el sitemap, los partidos
// oficiales que no aparecieron: abre una ficha para saber de qué torneo es y baja esa campaña.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { gunzipSync, gzipSync } from 'node:zlib';
import path from 'node:path';
import { pedir, texto } from './pedir.mjs';

const CACHE = path.resolve(import.meta.dirname, '..', '.cache');
const DIR = path.join(CACHE, 'campanias');
await mkdir(DIR, { recursive: true });
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const mapa = await pedir('/sitemap.xml');
const urls = new Map();
for (const [, r] of mapa.matchAll(/<loc>\s*https?:\/\/[^/]+(\/partido\/[^<\s]+)/g)) urls.set(+r.match(/(\d+)\.html$/)[1], r);
await writeFile(path.join(CACHE, 'urls.json'), JSON.stringify([...urls]));

const vistos = new Set(), bajadas = new Set();
const anotar = html => { for (const [, id] of html.matchAll(/<a href="\/partido\/[^/"]+\/(\d+)\//g)) vistos.add(+id); };
for (const f of await readdir(DIR)) { bajadas.add(f.split('.')[0]); anotar(gunzipSync(await readFile(path.join(DIR, f))).toString()); }

async function campania(ruta, clave) {
  bajadas.add(clave);
  const html = await pedir(ruta);
  if (!html?.includes('listaPartidos')) return console.log(`sin partidos: ${ruta}`);
  anotar(html);
  await writeFile(path.join(DIR, `${clave}.html.gz`), gzipSync(html));
  if (bajadas.size % 50 === 0) console.log(`${bajadas.size} campañas, ${vistos.size} partidos`);
}

const cancha = await pedir('/boca-en-estadio-boca-juniors/1/1905/2026/6.html');
await writeFile(path.join(CACHE, 'cancha-boca.html'), cancha);
const torneos = new Map();
for (const [, anio, id, nombre] of cancha.matchAll(/<a href="\/boca-en-estadio-boca-juniors\/1\/(\d{4})\/\1\/(\d+)\/0\/0\.html"[^>]*>([^<]+)/g)) torneos.set(`${anio}-${id}`, `/${slug(texto(nombre))}/${anio}/${id}.html`);
if (process.argv.includes('--nuevos')) { const u = Math.max(...[...torneos.keys()].map(k => parseInt(k))); for (const k of torneos.keys()) if (parseInt(k) === u) bajadas.delete(k); }
console.log(`${torneos.size} torneos con partidos en cancha de Boca`);
for (const [clave, ruta] of torneos) if (!bajadas.has(clave)) await campania(ruta, clave);

const amistoso = r => /-amistosos-\d{4}\//.test(r);
let faltan = [...urls].filter(([id, r]) => !vistos.has(id) && !amistoso(r));
console.log(`faltan ${faltan.length} oficiales de otros torneos`);
for (const [id, ruta] of faltan) {
  if (vistos.has(id)) continue;
  const m = (await pedir(ruta))?.match(/<a href="(\/[^"]+\/(\d{4})\/(\d+)\.html)"[^>]*data-tooltip-content="#tooltip_torneo"/);
  const clave = m && `${m[2]}-${m[3]}`;
  if (clave && !bajadas.has(clave)) await campania(m[1], clave);
  else console.log(`no resuelto: ${ruta} (${clave})`);
}
faltan = [...urls].filter(([id, r]) => !vistos.has(id) && !amistoso(r));
console.log(`Listo: ${bajadas.size} campañas, ${vistos.size} partidos. Sin campaña: ${faltan.length} ${faltan.slice(0, 10).map(x => x[1]).join(' ')}`);
