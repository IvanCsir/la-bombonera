// Junta las fichas de .cache/jugadores (Historia de Boca) con .cache/wikidata.json y genera datos/jugadores.json:
//   nombre, apellido, nacimiento, lugar, debut y despedida oficiales, foto       <- Historia de Boca
//   rol (el puesto como lo escribe la fuente) y puestos, del comienzo de la biografía <- Historia de Boca
//   países e ID de Transfermarkt, y los puestos que falten                        <- Wikidata
//   puestos que ninguna de las dos trae, con el título del artículo en `wp`               <- Wikipedia en español (bajar-wikipedia.mjs)
// El cruce pide apellido y además fecha de nacimiento o, si falta en un lado, nombre completo sin ambigüedad.
// Los casos dudosos no se cruzan: se listan. Lo que falta se completa en datos/puestos-a-mano.csv, que manda sobre las demás fuentes:
// el script lo vuelve a escribir con los de 50 partidos o más sin puesto y conserva lo ya cargado.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import path from 'node:path';
import { texto } from './pedir.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const DIR = path.join(RAIZ, '.cache', 'jugadores');
const { jugadores, planteles } = JSON.parse(await readFile(path.join(RAIZ, 'datos', 'planteles.json'), 'utf8'));
const wiki = Object.entries(JSON.parse(await readFile(path.join(RAIZ, '.cache', 'wikidata.json'), 'utf8')));
const pedia = JSON.parse(await readFile(path.join(RAIZ, '.cache', 'wikipedia.json'), 'utf8').catch(() => '{}'));
const fotos = new Set(await readdir(path.join(RAIZ, 'fotos', 'jugadores')).catch(() => []));

const PUESTO = { guardameta: 'arquero', lateral: 'defensor', 'defensor central': 'defensor', defensa: 'defensor', central: 'defensor',
  centrocampista: 'volante', volante: 'volante', 'mediocampista defensivo': 'volante',
  delantero: 'delantero', 'extremo izquierdo': 'delantero', 'extremo derecho': 'delantero', atacante: 'delantero' };
const palabras = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z]+/).filter(x => x.length > 1);
const iso = s => { const m = s?.match(/(\d\d)\/(\d\d)\/(\d{4})/); return m && m[3] !== '0000' && m[1] !== '00' ? `${m[3]}-${m[2]}-${m[1]}` : null; };
const dias = (a, b) => Math.abs(new Date(a) - new Date(b)) / 864e5;

// «Marcador de Punta y Volante Derecho. Surgido de...» -> defensor, volante. Los entrealas e insiders van como delanteros, y el mediapunta (Tevez) vale en las dos.
function puestosDeBio(html) {
  const bio = texto(html.match(/Biograf[ií]a de[^<]*<\/h2>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '') ?? '';
  const rol = bio.split(/[.;(]/)[0].trim();
  if (rol.length > 60) return null;
  const t = rol.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), l = [];
  if (/arquero/.test(t)) l.push('arquero');
  if (/marcador|lateral|defensor|zaguero|\bback\b|libero/.test(t)) l.push('defensor');
  if (/volante|\bmedio\b|centromedio|mediocampista|enganche|mediapunta/.test(t)) l.push('volante');
  if (/delantero|puntero|entreala|insider|\bwing\b|mediapunta/.test(t)) l.push('delantero');
  return l.length ? { rol, puestos: l } : null;
}

const salida = {};
let sinFicha = 0;
for (const [id, [nombre]] of Object.entries(jugadores)) {
  const [apellido, ...resto] = nombre.split(', ');
  const j = salida[id] = { apellido, nombre: resto.join(', ') };
  if (fotos.has(`${id}.jpg`)) j.foto = true;
  const gz = await readFile(path.join(DIR, `${id}.html.gz`)).catch(() => null);
  if (!gz) { sinFicha++; continue; }
  const html = gunzipSync(gz).toString('utf8');
  const dato = t => texto(html.match(new RegExp(`${t}:\\s*<span[^>]*>([^<]*)`))?.[1]);
  const poner = (k, v) => { if (v) j[k] = v; };
  poner('nac', iso(dato('Fecha de Nacimiento'))); poner('lugar', dato('Lugar de Nacimiento'));
  Object.assign(j, puestosDeBio(html));
  poner('debut', iso(dato('Fecha Debut Oficial'))); poner('ultimo', iso(dato('Fecha Despedida Oficial')));
}

const usados = new Map(), dudas = [];
const como = { fecha: 0, 'fecha parecida': 0, nombre: 0 };
for (const [id, j] of Object.entries(salida)) {
  const ape = palabras(j.apellido), nom = palabras(j.nombre);
  const candidatos = wiki.map(([q, g]) => {
    const w = new Set(g.nombres.flatMap(palabras));
    const pila = nom.some(x => w.has(x)), mismoApellido = w.has(ape.at(-1)) || w.has(ape[0]);
    const dif = j.nac && g.nac.length ? Math.min(...g.nac.map(n => dias(n, j.nac))) : null;
    // misma fecha: alcanza con el apellido, o con el nombre de pila si el apellido se parece (Mutis, Muttis)
    if (g.porFecha && nom.length && !pila) return null;
    if (dif === 0 && mismoApellido) return [q, g, 'fecha', nom.length && w.has(nom[0]) ? 4 : 3];
    if (dif === 0 && pila && [...w].some(x => x.slice(0, 3) === ape[0]?.slice(0, 3))) return [q, g, 'fecha', 3];
    if (!mismoApellido || g.porFecha) return null; // los de la segunda búsqueda, sólo con fecha exacta
    if (dif !== null && pila && (dif <= 31 || g.nac.some(n => n.slice(5) === j.nac.slice(5) || n.slice(0, 4) === j.nac.slice(0, 4)))) return [q, g, 'fecha parecida', 2];
    // sin fecha para comparar: el nombre conocido tiene que traer el apellido y el primer nombre
    const conocido = palabras(g.nombres[0]);
    if (dif === null && conocido.includes(ape[0]) && conocido.includes(nom[0])) return [q, g, 'nombre', 1];
    return null;
  }).filter(Boolean).sort((a, b) => b[3] - a[3]);
  if (!candidatos.length) continue;
  const mejores = candidatos.filter(c => c[3] === candidatos[0][3]);
  if (mejores.length > 1) { dudas.push(`${j.apellido}, ${j.nombre}: ${mejores.map(m => m[1].nombres[0]).join(' / ')}`); continue; }
  const [q, g, modo, nivel] = mejores[0];
  const antes = usados.get(q);
  if (antes) {
    if (antes.nivel === nivel) dudas.push(`${g.nombres[0]} coincide con ${j.apellido} y ${salida[antes.id].apellido}`);
    if (antes.nivel >= nivel) continue;
  }
  usados.set(q, { id, g, modo, nivel });
}
const pj = {};
for (const f of Object.values(planteles).flat()) pj[f[0]] = (pj[f[0]] ?? 0) + f[2];
let comparados = 0;
const distintos = [];
for (const [q, { id, g, modo }] of usados) {
  const puestos = [...new Set(g.puestos.map(p => PUESTO[p]).filter(Boolean))];
  como[modo]++;
  const propios = salida[id].puestos;
  if (propios && puestos.length) { comparados++; if (!propios.some(p => puestos.includes(p))) distintos.push(`[${pj[id]}] ${salida[id].apellido}, ${salida[id].nombre}: ${salida[id].rol} / Wikidata ${puestos}`); }
  Object.assign(salida[id], { wd: q }, !propios && puestos.length && { puestos }, g.paises.length && { paises: g.paises }, g.tm && { tm: g.tm });
}
let dePedia = 0;
for (const [id, w] of Object.entries(pedia)) if (salida[id] && !salida[id].puestos) { Object.assign(salida[id], { puestos: w.puestos, wp: w.titulo }); dePedia++; }
const CSV = path.join(RAIZ, 'datos', 'puestos-a-mano.csv'), LINEAS = ['arquero', 'defensor', 'volante', 'delantero'];
const cargados = {}, malos = [];
for (const r of (await readFile(CSV, 'utf8').catch(() => '')).replace(/^\ufeff/, '').split(/\r?\n/).slice(1)) {
  const c = r.split(';'), p = c[5]?.trim().toLowerCase();
  if (!p || !salida[c[0]]) continue;
  const puestos = p.split(/[ ,\/]+/).filter(Boolean);
  if (puestos.every(x => LINEAS.includes(x))) { cargados[c[0]] = p; salida[c[0]].puestos = puestos; } else { malos.push(r); cargados[c[0]] = p; }
}
const faltan = Object.keys(salida).filter(id => cargados[id] || (!salida[id].puestos && pj[id] >= 50)).sort((a, b) => pj[b] - pj[a]);
await writeFile(CSV, '\ufeffid;jugador;nacimiento;debut;partidos;puesto (arquero, defensor, volante o delantero)\r\n' +
  faltan.map(id => [id, `${salida[id].apellido}, ${salida[id].nombre}`, salida[id].nac ?? '', salida[id].debut ?? '', pj[id], cargados[id] ?? ''].join(';')).join('\r\n') + '\r\n');
if (malos.length) console.log('puestos mal escritos en el CSV:', malos);
await writeFile(path.join(RAIZ, 'datos', 'jugadores.json'), `{"fuentes":["https://historiadeboca.com.ar/","https://www.wikidata.org/","https://es.wikipedia.org/"],"jugadores":{\n` +
  Object.entries(salida).map(([k, v]) => `"${k}":${JSON.stringify(v)}`).join(',\n') + '\n}}\n');

const l = Object.values(salida), con = k => l.filter(j => j[k]).length;
console.log(`${l.length} jugadores (${sinFicha} sin ficha todavía): nacimiento ${con('nac')}, lugar ${con('lugar')}, debut ${con('debut')}, foto ${con('foto')}, puesto ${con('puestos')}, Transfermarkt ${con('tm')}`);
console.log(`puesto según la biografía de Historia de Boca: ${con('rol')}; comparados con Wikidata ${comparados}, distintos ${distintos.length}`, distintos.sort((a, b) => parseInt(b.slice(1)) - parseInt(a.slice(1))).slice(0, 25));
console.log(`puestos tomados de Wikipedia: ${dePedia}`);
console.log('cruce con Wikidata:', como, `· dudas ${dudas.length}`, dudas.slice(0, 12));
console.log('por nombre o fecha parecida:', [...usados.values()].filter(u => u.modo !== 'fecha').slice(0, 14).map(u => `${salida[u.id].apellido}, ${salida[u.id].nombre} ${salida[u.id].nac ?? '?'} = ${u.g.nombres[0]} ${u.g.nac[0] ?? '?'} (${u.modo})`));
const dec = {}; for (const j of l) if (j.debut) { const d = dec[j.debut.slice(0, 3) + '0'] ??= [0, 0]; d[0]++; if (j.puestos) d[1]++; }
console.log('con puesto por década de debut:', Object.entries(dec).sort().map(([d, [t, p]]) => `${d}: ${p}/${t}`).join('  '));
const peso = {};
for (const [k, l2] of Object.entries(planteles)) { const d = peso[k.slice(0, 3) + '0'] ??= [0, 0]; for (const f of l2) { d[0] += f[2]; if (salida[f[0]].puestos) d[1] += f[2]; } }
console.log('parte de los partidos jugados por gente con puesto:', Object.entries(peso).sort().map(([d, [t, p]]) => `${d}: ${Math.round(p / t * 100)}%`).join('  '));
console.log(`para completar a mano: ${faltan.length - Object.keys(cargados).length}`);