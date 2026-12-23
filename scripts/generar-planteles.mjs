// Lee la pestaña "Plantel" de .cache/campanias (ver bajar-campanias.mjs) y genera datos/planteles.json:
//   jugadores: id -> [nombre "Apellido, Nombre", slug]
//   planteles: "<año>-<torneo>" -> [[jugador, dorsal, partidos, goles, veces suplente], ...]
// Dorsal y suplencias van en null cuando la fuente no los trae (épocas viejas).
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import path from 'node:path';
import { texto } from './pedir.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const DIR = path.join(RAIZ, '.cache', 'campanias');
const jugadores = {}, planteles = {}, problemas = [], fotos = new Map();
const num = s => /^\d+$/.test(s ?? '') ? +s : null;

for (const a of await readdir(DIR)) {
  const clave = a.split('.')[0];
  const html = gunzipSync(await readFile(path.join(DIR, a))).toString('utf8');
  const i = html.search(/id="plantel"/i);
  const tabla = i < 0 ? '' : html.slice(i).split('</table>')[0];
  const col = [...tabla.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(m => texto(m[1]));
  for (const [, id, foto] of tabla.matchAll(/id="tooltip_jug(\d+)"[\s\S]*?<img src="([^"]+)"/g)) fotos.set(+id, /\/Jugadores\//.test(foto));
  const lista = planteles[clave] = [];
  for (const [, cruda] of tabla.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    const link = cruda.match(/href="\/jugadores\/([^/"]+)\/(\d+)\/[^"]*"[^>]*>([^<]*)/);
    if (!link) continue;
    const celdas = [...cruda.replace(/<div class="tooltip_templates">[\s\S]*?<\/p>/g, '').matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(x => texto(x[1]));
    const de = n => num(celdas[col.indexOf(n)]);
    jugadores[link[2]] = [texto(link[3]), link[1]];
    const fila = [+link[2], de('#'), de('Partidos'), de('Goles'), de('Suplencias')];
    if (fila[2] === null || fila[3] === null) problemas.push(`${clave} ${texto(link[3])}: ${celdas.join(' | ')}`);
    lista.push(fila);
  }
  if (!lista.length) problemas.push(`${clave} sin plantel`);
}
await mkdir(path.join(RAIZ, 'datos'), { recursive: true });
await writeFile(path.join(RAIZ, 'datos', 'planteles.json'),
  `{"fuente":"https://historiadeboca.com.ar/","campos":["jugador","dorsal","partidos","goles","suplencias"],"jugadores":${JSON.stringify(jugadores)},"planteles":{\n` +
  Object.entries(planteles).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n') + '\n}}\n');

await writeFile(path.join(RAIZ, '.cache', 'fotos.json'), JSON.stringify([...fotos].filter(f => f[1]).map(f => f[0]))); // para bajar-fotos.mjs

const jugaron = new Set(Object.values(planteles).flat().filter(f => f[2] > 0).map(f => f[0]));
console.log(`${Object.keys(planteles).length} planteles, ${Object.keys(jugadores).length} jugadores (${jugaron.size} con algún partido oficial), ${[...fotos.values()].filter(Boolean).length} con foto en la fuente`);
console.log(`filas con problemas: ${problemas.length} ${problemas.slice(0, 8).join(' || ')}`);

// Control: los que más jugaron y más goles hicieron en partidos oficiales
const total = {};
for (const f of Object.values(planteles).flat()) { const t = total[f[0]] ??= [0, 0]; t[0] += f[2] ?? 0; t[1] += f[3] ?? 0; }
for (const [k, n] of [[0, 'partidos'], [1, 'goles']]) console.log(`más ${n}: ` + Object.entries(total).sort((a, b) => b[1][k] - a[1][k]).slice(0, 6).map(([id, t]) => `${jugadores[id][0]} ${t[k]}`).join('; '));
