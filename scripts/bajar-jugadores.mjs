// Baja la ficha de cada jugador del sitemap (nacimiento, debut, despedida) a .cache/jugadores/<id>.html.gz
// (con permiso del autor de historiadeboca.com.ar; citar siempre la fuente).
// De cero, una media hora. Se puede cortar y retomar.
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { pedir } from './pedir.mjs';

const DIR = path.resolve(import.meta.dirname, '..', '.cache', 'jugadores');
await mkdir(DIR, { recursive: true });
const mapa = await pedir('/sitemap.xml');
const rutas = new Map();
for (const [, r, id] of mapa.matchAll(/<loc>\s*https?:\/\/[^/]+(\/jugadores\/[^/<\s]+\/(\d+)\/[^<\s]+)/g)) rutas.set(+id, r);
const hay = new Set((await readdir(DIR)).map(f => parseInt(f)));
const cola = [...rutas].filter(([id]) => !hay.has(id));
console.log(`${rutas.size} jugadores, faltan ${cola.length}`);
let n = 0;
for (const [id, ruta] of cola) {
  const html = await pedir(ruta);
  if (!html?.includes('Nacimiento')) { console.log(`sin datos de nacimiento: ${ruta}`); if (!html) continue; }
  await writeFile(path.join(DIR, `${id}.html.gz`), gzipSync(html));
  if (++n % 200 === 0) console.log(`${n} de ${cola.length}`);
}
console.log(`Listo: ${n} bajados`);
