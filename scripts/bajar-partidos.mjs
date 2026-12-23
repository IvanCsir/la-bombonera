// Baja las fichas (formaciones, goles, comentario) a .cache/partidos/<id>.html.gz
// (con permiso del autor de historiadeboca.com.ar; citar siempre la fuente).
//
//   node scripts/bajar-partidos.mjs            lo que falta (de cero: unas 2 horas y media)
//   node scripts/bajar-partidos.mjs --nuevos   además vuelve a bajar los últimos 15 partidos
//
// Correr antes bajar-campanias.mjs, que deja la lista de direcciones. Se puede cortar y retomar.
import { mkdir, readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { pedir } from './pedir.mjs';

const CACHE = path.resolve(import.meta.dirname, '..', '.cache');
const DIR = path.join(CACHE, 'partidos');
await mkdir(DIR, { recursive: true });
const urls = new Map(JSON.parse(await readFile(path.join(CACHE, 'urls.json'), 'utf8')));
const hay = new Set((await readdir(DIR)).filter(f => f.endsWith('.gz')).map(f => parseInt(f)));
const ids = [...urls.keys()].sort((a, b) => a - b);
if (process.argv.includes('--nuevos')) ids.slice(-15).forEach(id => hay.delete(id));
const cola = ids.filter(id => !hay.has(id));
console.log(`${urls.size} partidos, faltan ${cola.length}`);

let hechos = 0;
for (const id of cola) {
  const html = await pedir(urls.get(id)); // si falla 5 veces corta acá: retomar más tarde
  if (!html?.includes('id="nav-formacionBoca"')) { console.log(`sin ficha: ${id}`); continue; }
  const destino = path.join(DIR, `${id}.html.gz`);
  await writeFile(destino + '.tmp', gzipSync(html));
  await rename(destino + '.tmp', destino);
  if (++hechos % 250 === 0) console.log(`${hechos} de ${cola.length}`);
}
console.log(`Listo: ${hechos} bajados`);
