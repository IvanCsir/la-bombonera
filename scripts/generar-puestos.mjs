// Genera datos/puestos.json: los puestos de cada jugador en la cancha, el principal primero, con las siglas de PUESTOS (js/copa-motor.js).
//   1. datos/puestos-copa.csv, a mano, manda sobre lo demás.
//   2. El puesto que escribe la fuente, si es preciso: «Marcador Lateral Derecho» es LD.
//   3. Si dice sólo la línea («Delantero») o nada, la formación de los partidos que jugó (bajar-formaciones.mjs): la fuente pone a los once
//      siempre en el mismo orden, así que el lugar en la lista dice el puesto. Se aprende de los jugadores del punto 2, época por época.
//   4. Si nunca fue titular en las fichas bajadas, el puesto más común de su línea. Se listan, para completarlos en el CSV.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DIR, formacion, leerFicha } from './formacion.mjs';

const DATOS = path.resolve(import.meta.dirname, '..', 'datos');
const leer = async f => JSON.parse(await readFile(path.join(DATOS, f), 'utf8'));
const { jugadores: J } = await leer('jugadores.json'), { planteles } = await leer('planteles.json'), { partidos } = await leer('partidos.json');
const aMano = Object.fromEntries((await readFile(path.join(DATOS, 'puestos-copa.csv'), 'utf8')).trim().split(/\r?\n/).slice(1).map(r => { const [id, , p] = r.split(';'); return [id, p.split(' ')]; }));

const LINEA = { arquero: ['ARQ'], defensor: ['LI', 'CEN', 'LD'], volante: ['VI', 'VC', 'VD', 'ENG'], delantero: ['PI', 'EI', 'DEL', 'ED', 'PD'] };
const lineaDe = p => Object.keys(LINEA).find(l => LINEA[l].includes(p));
const VAGO = { DEF: 'defensor', VOL: 'volante', ATA: 'delantero' }; // sólo la línea

// ---------- lo que escribe la fuente ----------
const lados = (letra, l) => l ? [letra + l] : null;
const CLASES = [[/arquero/, () => ['ARQ']], [/centro ?delantero/, () => ['DEL']], [/centro ?medio/, () => ['VC']], [/enganche|mediapunta|ofensivo/, () => ['ENG']],
  [/marcador (de )?central|zaguero|back|defensor central/, () => ['CEN']], [/lateral|punta/, l => lados('L', l) ?? ['LAT']], [/entreala|insider/, l => lados('E', l) ?? ['ENT']], [/puntero|wing/, l => lados('P', l) ?? ['PUN']],
  [/volante|medio/, (l, t) => /central/.test(t) ? ['VC'] : lados('V', l) ?? ['VOL']], [/defensor/, () => ['DEF']], [/delantero/, () => ['ATA']]];
const ladoDe = t => /derech/.test(t) ? 'D' : /izquierd/.test(t) ? 'I' : '';
function escrito(id) {
  const partes = (J[id].rol ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/, | [yoe] /), l = [];
  let clase = null;
  for (const [i, t] of partes.entries()) {
    clase = CLASES.find(([re]) => re.test(t)) ?? clase; // «Medio Derecho e Izquierdo»: el segundo es la misma clase
    if (clase) l.push(...clase[1](ladoDe(t) || ladoDe(partes[i + 1] ?? ''), t)); // «Lateral o volante derecho»: el lado vale para los dos
  }
  const linea = x => VAGO[x] ?? { LAT: 'defensor', ENT: 'delantero', PUN: 'delantero' }[x] ?? lineaDe(x);
  for (const p of J[id].puestos) if (!l.some(x => linea(x) === p)) l.push({ arquero: 'ARQ', defensor: 'DEF', volante: 'VOL', delantero: 'ATA' }[p]);
  return [...new Set([...l.filter(x => linea(x) === J[id].puestos[0]), ...l.filter(x => linea(x) !== J[id].puestos[0])])];
}
// Entre cuáles hay que decidir
const ENTRE = { DEF: LINEA.defensor, VOL: LINEA.volante, ATA: LINEA.delantero, LAT: ['LI', 'LD'], ENT: ['EI', 'ED'], PUN: ['PI', 'PD'] };

// ---------- lo que dicen las formaciones ----------
const EPOCAS = [1949, 1957, 1968, 1990, 2005, 2100], epocaDe = y => EPOCAS.findIndex(h => y <= h);
const anio = Object.fromEntries(partidos.map(p => [p[0], +p[1].slice(0, 4)])), lugares = {}; // id -> [[época, lugar]]
for (const f of await readdir(DIR)) {
  const id = parseInt(f), once = f.endsWith('.gz') && anio[id] ? formacion(await leerFicha(id)) : [];
  if (once.length === 11) once.forEach((j, i) => (lugares[j] ??= []).push([epocaDe(anio[id]), i]));
}
const ids = Object.keys(J).filter(id => J[id].puestos), dice = Object.fromEntries(ids.map(id => [id, escrito(id)]));
const cuenta = {}; // época -> puesto -> cuántas veces en cada lugar
for (const id of ids) if (dice[id].length === 1 && !ENTRE[dice[id][0]]) for (const [e, i] of lugares[id] ?? []) ((cuenta[e] ??= {})[dice[id][0]] ??= Array(11).fill(0))[i]++;
const chance = (e, p, i) => { const c = cuenta[e]?.[p]; return c ? (c[i] + .3) / (c.reduce((s, x) => s + x, 0) + 3.3) : 1 / 40; };
function segunFormacion(id, entre) {
  const l = lugares[id];
  if (!l) return null;
  const suma = Object.fromEntries(entre.map(p => [p, l.reduce((s, [e, i]) => s + Math.log(chance(e, p, i)), 0)])), votos = {};
  for (const [e, i] of l) { const p = entre.reduce((a, b) => chance(e, b, i) > chance(e, a, i) ? b : a); votos[p] = (votos[p] ?? 0) + 1; }
  const [primero] = [...entre].sort((a, b) => suma[b] - suma[a]);
  // otro más, si jugó ahí por lo menos dos veces y una de cada tres
  const segundo = entre.filter(p => p !== primero && votos[p] >= 2 && votos[p] >= l.length / 3).sort((a, b) => votos[b] - votos[a])[0];
  return segundo ? [primero, segundo] : [primero];
}

// ---------- todo junto ----------
const pj = {}, salida = {}, sinDato = [], revisar = [], prueba = [0, 0];
for (const l of Object.values(planteles)) for (const [id, , n] of l) pj[id] = (pj[id] ?? 0) + n;

const COMUN = { DEF: 'CEN', VOL: 'VC', ATA: 'DEL' };
for (const id of ids) {
  const l = dice[id].flatMap(x => {
    if (!ENTRE[x]) return [x];
    const f = segunFormacion(id, ENTRE[x]);
    if (!f && !aMano[id]) sinDato.push(`${id};${`${J[id].nombre} ${J[id].apellido}`.trim()};${x};${J[id].debut ?? ''};${pj[id]}`);
    return f ?? [COMUN[x] ?? ENTRE[x][0]];
  });
  salida[id] = [...new Set((aMano[id] ?? l).flatMap(p => p === 'EI' || p === 'ED' ? ['DEL', 'ENG'] : [p]))].slice(0, 3); // ninguna formación del juego tiene entrealas
  if (aMano[id] && lugares[id]?.length >= 3) { const f = segunFormacion(id, LINEA[lineaDe(aMano[id][0])]); if (!aMano[id].includes(f[0])) revisar.push(`${id} ${J[id].nombre} ${J[id].apellido}: a mano ${aMano[id].join(' ')}, formaciones ${f.join(' ')} (${lugares[id].map(x => x[1] + 1).join(' ')})`); }
  // qué tan bien adivina, con los que ya se sabe
  if (dice[id].length === 1 && !ENTRE[dice[id][0]] && dice[id][0] !== 'ARQ' && lugares[id]?.length >= 3) { prueba[1]++; if (segunFormacion(id, LINEA[lineaDe(dice[id][0])]).includes(dice[id][0])) prueba[0]++; }
}
await writeFile(path.join(DATOS, 'puestos.json'), `{\n${Object.entries(salida).map(([id, p]) => `"${id}":"${p.join(' ')}"`).join(',\n')}\n}\n`);
console.log(`${ids.length} jugadores. De los que ya se sabía el puesto, la formación acierta ${prueba[0]} de ${prueba[1]}`);
console.log(`a mano y la formación dice otra cosa: ${revisar.length}\n${revisar.join('\n')}`);
console.log(`sin formación: ${sinDato.length}\n${sinDato.join('\n')}`);
if (process.argv.includes('--lugares')) for (const [e, t] of Object.entries(cuenta)) console.log(`hasta ${EPOCAS[e]}`, Object.entries(t).map(([p, c]) => `${p}: ${c.join(' ')}`).join(' | '));
