// Baja a .cache/partidos/ las fichas que hacen falta para saber de qué jugó cada uno de los que la fuente no precisa el puesto
// (dice sólo «Delantero», «Volante»… o nada) y de los que están en datos/puestos-copa.csv. Busca que cada uno tenga PIDE partidos
// de titular, con la menor cantidad de fichas. Se puede cortar y retomar. Después, generar-puestos.mjs.
import { readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { gunzipSync, gzipSync } from 'node:zlib';
import path from 'node:path';
import { DIR, formacion, leerFicha } from './formacion.mjs';
import { pedir } from './pedir.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..'), PIDE = 5, INTENTOS = 9;
const leer = async f => JSON.parse(await readFile(path.join(RAIZ, f), 'utf8'));
const { jugadores: J } = await leer('datos/jugadores.json'), { planteles } = await leer('datos/planteles.json'), { partidos } = await leer('datos/partidos.json');
const urls = new Map(await leer('.cache/urls.json'));
const aMano = new Set((await readFile(path.join(RAIZ, 'datos', 'puestos-copa.csv'), 'utf8')).trim().split(/\r?\n/).slice(1).map(r => r.split(';')[0]));
const VAGO = /^$|^(delantero|defensor|volante|mediocampista|medio|marcador de punta|marcador lateral|lateral|puntero|entreala)$|delantero y|o delantero|defensor (o|y)|y volante$|o volante$/i;

const total = {}, juegos = {}; // juegos: id -> torneos en los que fue titular
for (const [k, l] of Object.entries(planteles)) for (const [id, , pj, , sup] of l) if (pj) { total[id] = (total[id] ?? 0) + pj; (juegos[id] ??= {})[k] = pj - (sup ?? 0); }
const buscados = Object.keys(total).filter(id => J[id].puestos && J[id].puestos[0] !== 'arquero' && (aMano.has(id) || VAGO.test(J[id].rol ?? '')));
const porTorneo = {};
for (const p of partidos) if (urls.has(p[0])) (porTorneo[p[7]] ??= []).push(p[0]);

const titular = Object.fromEntries(buscados.map(id => [id, 0])), intentos = { ...titular }, hay = new Set((await readdir(DIR)).filter(f => f.endsWith('.gz')).map(f => parseInt(f)));
const torneoDe = Object.fromEntries(partidos.map(p => [p[0], p[7]]));
const contar = (id, html) => {
  for (const j of formacion(html)) if (j in titular) titular[j]++;
  for (const j of buscados) if (juegos[j][torneoDe[id]]) intentos[j]++;
};
for (const id of hay) contar(id, await leerFicha(id));

let hechos = 0;
async function bajar(id) {
  const html = urls.has(id) ? await pedir(urls.get(id)) : null;
  hay.add(id);
  if (!html?.includes('id="nav-formacionBoca"')) return;
  const destino = path.join(DIR, `${id}.html.gz`);
  await writeFile(destino + '.tmp', gzipSync(html)); await rename(destino + '.tmp', destino);
  contar(id, html);
  if (++hechos % 50 === 0) console.log(`${hechos} fichas; con datos ${buscados.filter(j => titular[j]).length} de ${buscados.length}, completos ${buscados.filter(j => titular[j] >= Math.min(PIDE, total[j])).length}`);
}
const leerPagina = async id => gunzipSync(await readFile(path.join(RAIZ, '.cache', 'jugadores', `${id}.html.gz`))).toString('utf8');
for (;;) {
  // el torneo cuya próxima ficha suma más: la chance de que haya sido titular cada uno de los que faltan
  let mejor = null;
  for (const [k, ids] of Object.entries(porTorneo)) {
    const quedan = ids.filter(id => !hay.has(id));
    if (!quedan.length) continue;
    let suma = 0;
    for (const j of buscados) if (titular[j] < Math.min(PIDE, total[j]) && intentos[j] < INTENTOS + titular[j]) suma += (juegos[j][k] ?? 0) / ids.length;
    if (suma > .12 && (!mejor || suma > mejor.suma)) mejor = { suma, id: quedan[Math.floor(quedan.length * ((hechos * .618) % 1))] };
  }
  if (!mejor) break;
  await bajar(mejor.id);
}
console.log(`Primera pasada: ${hechos} fichas; con datos ${buscados.filter(j => titular[j]).length} de ${buscados.length}`);

// Los que siguen sin aparecer jugaron muy poco: en su página se ve en qué partidos estuvieron
for (const j of buscados.filter(j => !titular[j])) {
  const suya = await leerPagina(j), torneosDe = [...new Set([...suya.matchAll(new RegExp(`href="(/jugadores/[^"]*/${j}/\\d+/\\d+/\\d+/0/0\\.html)"`, 'g'))].map(m => m[1]))];
  let pedidas = 0;
  for (const ruta of torneosDe.slice(0, 3)) {
    if (titular[j] || pedidas >= 4) break;
    const html = await pedir(ruta) ?? '';
    for (const id of new Set([...html.matchAll(/href="\/partido\/[^"]*\/(\d+)\.html"/g)].map(m => +m[1]))) {
      if (titular[j] || pedidas >= 4) break;
      if (hay.has(id)) continue;
      pedidas++;
      await bajar(id);
    }
  }
}
console.log(`Listo: ${hechos} fichas; con datos ${buscados.filter(j => titular[j]).length} de ${buscados.length}`);
