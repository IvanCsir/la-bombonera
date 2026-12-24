// La formación de Boca en la ficha de un partido: los once titulares, en el orden de la fuente
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import path from 'node:path';

export const DIR = path.resolve(import.meta.dirname, '..', '.cache', 'partidos');
export const leerFicha = async id => gunzipSync(await readFile(path.join(DIR, `${id}.html.gz`))).toString('utf8');
export function formacion(html) {
  const tabla = html.slice(html.indexOf('id="nav-formacionBoca"')).split('</table>')[0];
  return [...tabla.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(m => m[1].match(/\/jugadores\/[^/"]+\/(\d+)\//)?.[1]).filter(Boolean).slice(0, 11);
}
