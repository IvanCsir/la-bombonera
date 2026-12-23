// Baja las fotos de los jugadores a fotos/jugadores/<id>.jpg
// (el permiso del autor de historiadeboca.com.ar las incluye; mostrar siempre el crédito).
//
//   node scripts/bajar-fotos.mjs        todas las que faltan (de cero, unos 25 minutos)
//   node scripts/bajar-fotos.mjs 3      sólo 3, para probar
//
// Correr antes generar-planteles.mjs, que deja en .cache/fotos.json quiénes tienen foto.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pedir } from './pedir.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const DIR = path.join(RAIZ, 'fotos', 'jugadores');
await mkdir(DIR, { recursive: true });
const hay = new Set((await readdir(DIR)).map(f => parseInt(f)));
const cola = JSON.parse(await readFile(path.join(RAIZ, '.cache', 'fotos.json'), 'utf8')).filter(id => !hay.has(id)).slice(0, +process.argv[2] || undefined);
console.log(`faltan ${cola.length}`);
let n = 0, bytes = 0;
const malas = [];
for (const id of cola) {
  const foto = await pedir(`/Fotos/Jugadores/${id}.jpg`, true);
  if (foto?.[0] !== 0xff || foto[1] !== 0xd8) { malas.push(id); continue; } // no es un JPEG
  await writeFile(path.join(DIR, `${id}.jpg`), foto);
  bytes += foto.length;
  if (++n % 200 === 0) console.log(`${n} de ${cola.length}`);
}
console.log(`Listo: ${n} fotos, ${(bytes / 1e6).toFixed(1)} MB. No sirven: ${malas.length} ${malas.slice(0, 20).join(' ')}`);
