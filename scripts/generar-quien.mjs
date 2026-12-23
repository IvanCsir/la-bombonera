// Arma datos/quien.json para ¿Quién es? con datos/jugadores.json y datos/planteles.json.
//   lista    todos los que jugaron un partido oficial, para el buscador: [id, nombre, apellido, rol, desde, hasta, partidos]
//   fichas   de cada uno, lo que hace falta para las pistas y para el final
//   orden    qué jugador sale cada día. Sólo crece: si aparece un jugador nuevo se agrega al final,
//            así regenerar los datos no cambia los días que ya estaban sorteados.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DATOS = path.resolve(import.meta.dirname, '..', 'datos');
const leer = async f => JSON.parse(await readFile(path.join(DATOS, f), 'utf8'));
const { jugadores } = await leer('jugadores.json');
const { jugadores: base, planteles } = await leer('planteles.json');
const previo = await leer('quien.json').catch(() => ({ orden: [] }));

const t = {};
for (const [k, l] of Object.entries(planteles)) for (const [id, , p, g] of l) if (p) {
  const x = t[id] ??= { pj: 0, g: 0, en: {} };
  x.pj += p; x.g += g; x.en[k] = p;
}
const anio = s => s ? +s.slice(0, 4) : null;
const desde = id => anio(jugadores[id].debut) ?? Math.min(...Object.keys(t[id].en).map(anio));
const hasta = id => anio(jugadores[id].ultimo) ?? Math.max(...Object.keys(t[id].en).map(anio));

const candidatos = Object.keys(t);

// Compañeros: con quiénes compartió más partidos posibles (el menor de los dos en cada torneo), primero entre los conocidos
function companeros(id) {
  const c = {};
  for (const [k, p] of Object.entries(t[id].en)) for (const [o, , q] of planteles[k]) if (String(o) !== id && t[o]) c[o] = (c[o] ?? 0) + Math.min(p, q);
  const conocido = o => +(t[o].pj >= 80);
  return Object.entries(c).sort((a, b) => conocido(b[0]) - conocido(a[0]) || b[1] - a[1]).slice(0, 3).map(([o]) => +o);
}

const orden = [...previo.orden];
const nuevos = candidatos.map(Number).filter(id => !orden.includes(id));
for (let i = nuevos.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [nuevos[i], nuevos[k]] = [nuevos[k], nuevos[i]]; }
orden.push(...nuevos);

const fichas = {};
for (const id of orden) {
  const j = jugadores[id];
  fichas[id] = { nac: j.nac ?? null, lugar: j.lugar ?? null, debut: j.debut ?? null, pj: t[id].pj, g: t[id].g, con: companeros(String(id)), slug: base[id][1], foto: !!j.foto };
}
const lista = Object.keys(t).map(id => [+id, jugadores[id].nombre, jugadores[id].apellido, jugadores[id].rol ?? jugadores[id].puestos?.[0]?.replace(/^./, c => c.toUpperCase()) ?? '', desde(id), hasta(id), t[id].pj]);
await writeFile(path.join(DATOS, 'quien.json'), JSON.stringify({ fuente: 'https://historiadeboca.com.ar/', orden, fichas, lista }));

const nombres = {}; for (const l of lista) (nombres[`${l[1]} ${l[2]}`] ??= []).push(l[0]);
console.log(`${lista.length} en el buscador, ${orden.length} pueden salir (${nuevos.length} nuevos), sin foto ${orden.filter(i => !fichas[i].foto).length}, sin fecha ${orden.filter(i => !fichas[i].nac).length}, sin lugar ${orden.filter(i => !fichas[i].lugar).length}, con menos de 3 compañeros ${orden.filter(i => fichas[i].con.length < 3).length}`);
console.log('nombres repetidos:', Object.entries(nombres).filter(([, v]) => v.length > 1));
console.log('arqueros con goles:', lista.filter(l => /Arquero/.test(l[3]) && t[l[0]].g).map(l => `${l[2]} ${t[l[0]].g}`).join(', ') || 'ninguno');
