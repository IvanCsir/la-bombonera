// Baja las fotos de equipos y de partidos para el álbum a .cache/album/ (se puede cortar y retomar).
//
//   node scripts/bajar-fotos-album.mjs equipos    la foto del plantel del torneo principal de cada año
//   node scripts/bajar-fotos-album.mjs            todas las que pide datos/album-anios.json
//
// Después, node scripts/generar-album.mjs copia a fotos/album/ las que se usan.
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { candidatas, principales } from './album-fotos.mjs';
import { pedir } from './pedir.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..'), DIR = path.join(RAIZ, '.cache', 'album');
await mkdir(DIR, { recursive: true });
const cola = process.argv[2] === 'equipos' ? await principales() : await candidatas(JSON.parse(await readFile(path.join(RAIZ, 'datos', 'album-anios.json'), 'utf8')));
let n = 0;
const malas = [];
for (const ruta of cola) {
  const destino = path.join(DIR, ruta.replace('/', '-') + '.jpg');
  if (await access(destino).then(() => true, () => false)) continue;
  const foto = await pedir(`/Fotos/${ruta}.jpg`, true);
  if (foto?.[0] !== 0xff || foto[1] !== 0xd8) { malas.push(ruta); continue; } // no es un JPEG
  await writeFile(destino, foto);
  if (++n % 50 === 0) console.log(`${n} bajadas, de ${cola.length}`);
}
console.log(`Listo: ${n} fotos nuevas de ${cola.length}. No sirven: ${malas.length} ${malas.join(' ')}`);
