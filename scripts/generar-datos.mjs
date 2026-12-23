// Lee .cache/campanias (ver bajar-campanias.mjs) y genera datos/partidos.json con los partidos oficiales.
// Al final compara el balance en cancha de Boca con el que publica la fuente, torneo por torneo.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import path from 'node:path';
import { texto } from './pedir.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const DIR = path.join(RAIZ, '.cache', 'campanias');
const urls = new Map(JSON.parse(await readFile(path.join(RAIZ, '.cache', 'urls.json'), 'utf8')));
const partidos = new Map(), torneos = {}, problemas = [];

for (const a of await readdir(DIR)) {
  const tid = a.split('.')[0]; // año-id: el número solo se repite entre años
  const html = gunzipSync(await readFile(path.join(DIR, a))).toString('utf8');
  torneos[tid] = texto(html.match(/<title>([^<]*)/)?.[1]).split(' - Campaña')[0];
  const tabla = html.slice(html.indexOf('listaPartidos')).split('</table>')[0];
  for (const [, fila] of tabla.matchAll(/<tr>([\s\S]*?)<\/tr>/g)) {
    const link = fila.match(/<a href="\/partido\/[^/"]+\/(\d+)\/[^"]*"[^>]*>([\s\S]*?)<\/a>/);
    if (!link) continue;
    const c = [...fila.replace(/<div class="tooltip_templates">[\s\S]*?<\/p>/g, '').matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(x => texto(x[1]));
    const id = +link[1], titulo = texto(link[2]).replace(/´/g, "'");
    const [d, m, y] = c[0].split('/');
    const r = titulo.match(/^(.+?) (?:\((\d+)\) )?(\d+)(?: \((\d+)\))? - (.+?) (?:\((\d+)\) )?(\d+)(?: \((\d+)\))?$/);
    if (!r || !/^\d{4}$/.test(y ?? '')) { problemas.push(`${id} "${titulo}" ${c[0]}`); continue; }
    const primero = /^Boca( Juniors)?$/.test(r[1]);
    if (!primero && !/^Boca( Juniors)?$/.test(r[5])) { problemas.push(`${id} "${titulo}" sin Boca`); continue; }
    const pen = [r[2] ?? r[4], r[6] ?? r[8]].map(Number);
    const p = { id, fecha: `${y}-${m}-${d}`, rival: primero ? r[5] : r[1], gf: +(primero ? r[3] : r[7]), gc: +(primero ? r[7] : r[3]),
      cond: c[4], cancha: c[3], torneo: tid, ronda: c[1], pen: pen.some(Number.isNaN) ? null : primero ? pen : pen.reverse(), url: (urls.get(id) ?? '').replace(/^\/partido\//, '') };
    partidos.set(id, p);
  }
}
const lista = [...partidos.values()].sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id);
const canchas = [...new Set(lista.map(p => p.cancha))];
const campos = ['id', 'fecha', 'rival', 'gf', 'gc', 'cond', 'cancha', 'torneo', 'ronda', 'pen', 'url'];
await mkdir(path.join(RAIZ, 'datos'), { recursive: true });
await writeFile(path.join(RAIZ, 'datos', 'partidos.json'),
  `{"fuente":"https://historiadeboca.com.ar/","campos":${JSON.stringify(campos)},"canchas":${JSON.stringify(canchas)},"torneos":${JSON.stringify(torneos)},"partidos":[\n` +
  lista.map(p => JSON.stringify(campos.map(c => c === 'cancha' ? canchas.indexOf(p.cancha) : p[c]))).join(',\n') + '\n]}\n');

console.log(`${lista.length} partidos, ${Object.keys(torneos).length} torneos, ${canchas.length} canchas, ${lista[0]?.fecha} a ${lista.at(-1)?.fecha}`);
console.log(`filas sin leer: ${problemas.length} ${problemas.slice(0, 15).join(' | ')}`);
console.log(`condición: ${JSON.stringify(Object.groupBy ? Object.fromEntries(Object.entries(Object.groupBy(lista, p => p.cond)).map(([k, v]) => [k, v.length])) : {})}`);

// Control contra la fuente: el balance en cancha de Boca, torneo por torneo. (Su resumen por década no sirve:
// suma 200 partidos menos que su propio detalle por torneo.) Diferencia conocida: el Apertura 1990 tiene uno
// menos, Boca-San Lorenzo del 14/12/1990, con puntos perdidos para los dos y sin resultado.
const html = await readFile(path.join(RAIZ, '.cache', 'cancha-boca.html'), 'utf8');
const fuente = {}, propio = {};
for (const [, fila] of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
  const m = fila.match(/\/boca-en-estadio-boca-juniors\/1\/(\d{4})\/\1\/(\d+)\/0\/0\.html/);
  if (m) fuente[`${m[1]}-${m[2]}`] = [...fila.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].slice(1).map(x => texto(x[1])).filter(x => /^\d+$/.test(x)).slice(0, 6).join(' ');
}
for (const p of lista) if (p.cancha === 'Boca Juniors') {
  const t = propio[p.torneo] ??= [0, 0, 0, 0, 0, 0];
  t[0]++; t[p.gf > p.gc ? 1 : p.gf === p.gc ? 2 : 3]++; t[4] += p.gf; t[5] += p.gc;
}
const claves = [...new Set([...Object.keys(fuente), ...Object.keys(propio)])];
const distintos = claves.filter(k => fuente[k] !== propio[k]?.join(' '));
console.log(`control por torneo: ${claves.length - distintos.length} de ${claves.length} coinciden`);
for (const k of distintos) console.log(`  ${k} ${torneos[k]}: fuente ${fuente[k]}, acá ${propio[k]?.join(' ')}`);