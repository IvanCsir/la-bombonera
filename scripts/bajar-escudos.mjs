// Baja los escudos de los rivales de La Copa a fotos/escudos/<club>-<país>.png, de 120 px de ancho.
// La lista está en datos/escudos.csv: cómo se llama acá, en qué Wikipedia está («commons» es Wikimedia Commons) y el nombre del archivo.
// Baja sólo los que faltan: para cambiar uno, corregir la lista y borrar la imagen.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..'), DIR = path.join(RAIZ, 'fotos', 'escudos');
const headers = { 'User-Agent': 'archivo-futbol/1.0' }, espera = ms => new Promise(r => setTimeout(r, ms));
await mkdir(DIR, { recursive: true });
const hay = new Set(await readdir(DIR));
const lista = (await readFile(path.join(RAIZ, 'datos', 'escudos.csv'), 'utf8')).trim().split(/\r?\n/).slice(1).map(l => l.split(';'));
for (const [club, wiki, archivo] of lista) {
  if (hay.has(`${club}.png`)) continue;
  const host = wiki === 'commons' ? 'commons.wikimedia.org' : `${wiki}.wikipedia.org`;
  const q = new URLSearchParams({ action: 'query', format: 'json', titles: `File:${archivo}`, prop: 'imageinfo', iiprop: 'url', iiurlwidth: 120 });
  const r = await (await fetch(`https://${host}/w/api.php?${q}`, { headers })).json();
  const url = Object.values(r.query?.pages ?? {})[0]?.imageinfo?.[0].thumburl, img = url && await fetch(url, { headers });
  if (img?.ok) { await writeFile(path.join(DIR, `${club}.png`), Buffer.from(await img.arrayBuffer())); console.log(club); } else console.log(`no se pudo: ${club}`);
  await espera(700);
}
