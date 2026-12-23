// Arma los datos de los juegos con jugadores.json, planteles.json y partidos.json. Correr después de generar-quien.mjs.
//   datos/anio.json     ¿De qué año es?: por día, [año, cuatro jugadores que jugaron juntos sólo ese año]
//   datos/grilla.json   La grilla: las pistas, con los jugadores que cumplen cada una, y las seis de cada día
//   datos/copa.json     La Copa: plantel de cada año con la fuerza de cada jugador, y los rivales
// Los días ya sorteados no se tocan: sólo se agregan al final. No borrar anio.json ni grilla.json.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DATOS = path.resolve(import.meta.dirname, '..', 'datos');
const leer = async f => JSON.parse(await readFile(path.join(DATOS, f), 'utf8'));
const { jugadores: J } = await leer('jugadores.json');
const { planteles } = await leer('planteles.json');
const { partidos, torneos } = await leer('partidos.json');
const { lista } = await leer('quien.json');
const guardar = (f, x) => writeFile(path.join(DATOS, f), JSON.stringify({ fuente: 'https://historiadeboca.com.ar/', ...x }));
const DIAS = 1460, PRACTICA = 400; // cuatro años sorteados, y otros aparte para practicar

const azar = n => Math.floor(Math.random() * n);
const mezclar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const k = azar(i + 1); [a[i], a[k]] = [a[k], a[i]]; } return a; };
const completar = (previos, hasta, uno) => { const l = [...previos]; while (l.length < hasta) l.push(uno(l)); return l; };

// ---------- lo que hizo cada uno, por año y en total ----------
const porAnio = {}, T = Object.fromEntries(lista.map(([id, , , , desde, hasta, pj]) => [id, { id, desde, hasta, pj, g: 0, anios: new Set(), torneos: new Set(), golEn: new Set() }]));
for (const [k, l] of Object.entries(planteles)) for (const [id, , pj, g] of l) if (pj) {
  const y = +k.slice(0, 4), a = (porAnio[y] ??= {})[id] ??= { pj: 0, g: 0 };
  a.pj += pj; a.g += g;
  T[id].g += g; T[id].anios.add(y); T[id].torneos.add(k);
  if (g) T[id].golEn.add(k);
}
const TODOS = Object.values(T), ANIOS = Object.keys(porAnio).map(Number);

// ---------- ¿De qué año es? ----------
function plantelDelDia(antes) {
  const recientes = new Set(antes.slice(-40).map(d => d[0]));
  for (;;) {
    const y = ANIOS[azar(ANIOS.length)];
    if (recientes.has(y)) continue;
    // los 16 que más jugaron ese año: el que siguió esa campaña los vio
    const pool = Object.entries(porAnio[y]).sort((a, b) => b[1].pj - a[1].pj).slice(0, 16).map(([id]) => +id);
    for (let i = 0; i < 400; i++) {
      const cuatro = mezclar(pool).slice(0, 4);
      if ([...T[cuatro[0]].anios].filter(a => cuatro.every(id => T[id].anios.has(a))).length === 1) return [y, ...cuatro];
    }
  }
}
const anioPrevio = await leer('anio.json').catch(() => ({ dias: [], practica: [] }));
const anio = { dias: completar(anioPrevio.dias, DIAS, plantelDelDia), practica: completar(anioPrevio.practica, PRACTICA, plantelDelDia) };
await guardar('anio.json', { ...anio, onces: Object.fromEntries(ANIOS.map(y => [y, Object.entries(porAnio[y]).sort((a, b) => b[1].pj - a[1].pj).slice(0, 11).map(([id, x]) => [+id, x.pj])])) });

// ---------- La grilla ----------
const pistas = {};
const pista = (familia, clave, texto, cumple) => {
  const ids = TODOS.filter(cumple).map(j => j.id);
  if (ids.length >= 15) pistas[clave] = [familia, texto, ids];
};
for (const [p, t] of [['arquero', 'Arquero'], ['defensor', 'Defensor'], ['volante', 'Volante'], ['delantero', 'Delantero']]) pista('puesto', p, t, j => J[j.id].puestos?.includes(p));
pista('epoca', 'antes30', 'Jugó antes de 1930', j => j.desde < 1930);
for (let d = 1930; d <= 2020; d += 10) pista('epoca', `d${d}`, `Jugó en los ${d < 2000 ? `años ${d % 100}` : `${d}`}`, j => [...j.anios].some(a => a >= d && a < d + 10));
for (const n of [50, 100, 200]) pista('partidos', `pj${n}`, `${n} partidos o más`, j => j.pj >= n);
pista('partidos', 'pj5', '5 partidos o menos', j => j.pj <= 5);
for (const n of [10, 25, 50]) pista('goles', `g${n}`, `${n} goles o más`, j => j.g >= n);
pista('goles', 'g0', 'Nunca hizo un gol', j => j.g === 0);

// «Rosario (Santa Fe)»: provincia o país. Si no hay lugar, vale la nacionalidad de Wikidata cuando es extranjera.
const PAISES = ['Uruguay', 'Paraguay', 'Brasil', 'Colombia', 'Perú', 'Chile', 'Italia', 'España', 'Ecuador', 'Hungría', 'Bolivia', 'Camerún', 'México', 'Japón', 'Bélgica', 'Venezuela', 'Escocia', 'España/Inglaterra'];
const cuna = id => {
  const { lugar, paises } = J[id];
  if (!lugar) { const p = paises?.length === 1 && paises[0]; return p && p !== 'Argentina' && PAISES.includes(p) ? p : null; }
  return (lugar.match(/\(([^)]+)\)$/)?.[1] ?? lugar).replace(/^Sante Fe$/, 'Santa Fe').replace(/^Entre Rios$/, 'Entre Ríos');
};
for (const p of ['Uruguay', 'Paraguay', 'Brasil', 'Colombia', 'Santa Fe', 'Córdoba', 'Entre Ríos', 'Corrientes', 'Mendoza', 'Tucumán']) pista('cuna', `en${p}`, `Nació en ${p}`, j => cuna(j.id) === p);
pista('cuna', 'afuera', 'Nació fuera de la Argentina', j => PAISES.includes(cuna(j.id)));

const jugo = re => j => [...j.torneos].some(k => re.test(torneos[k])), golEn = re => j => [...j.golEn].some(k => re.test(torneos[k]));
pista('copas', 'liber', 'Jugó la Libertadores', jugo(/^Copa Libertadores/));
pista('copas', 'golLiber', 'Hizo un gol en la Libertadores', golEn(/^Copa Libertadores/));
pista('copas', 'suda', 'Jugó la Sudamericana', jugo(/^Copa Sudamericana/));
pista('copas', 'inter', 'Jugó la Intercontinental', jugo(/^Copa Intercontinental/));
pista('copas', 'arg', 'Jugó la Copa Argentina', jugo(/^Copa Argentina/));

const edad = j => J[j.id].nac && J[j.id].debut ? (new Date(J[j.id].debut) - new Date(J[j.id].nac)) / 31557600000 : null;
pista('edad', 'pibe', 'Debutó con menos de 20 años', j => edad(j) !== null && edad(j) < 20);
pista('edad', 'grande', 'Debutó con 28 años o más', j => edad(j) >= 28);

// compañeros: los de 250 partidos o más, y algunos que no hace falta explicar
const FAMOSOS = /^(Maradona|Tevez|Varallo|Rojas|Cavani|Gago|Márcico|Schelotto|Barros Schelotto|Batistuta|Latorre|Bermúdez|Serna|Córdoba|Tarasconi|Cherro|Moreno|Brindisi|Perotti)$/;
const APODOS = { 'Angel Clemente Rojas': 'Rojitas', 'Pedro Bonifacio Arico Suárez': 'Arico Suárez', 'Juan Román Riquelme': 'Riquelme', 'Diego Armando Maradona': 'Maradona', 'Martín Palermo': 'Palermo', 'Carlos Alberto Tevez': 'Tevez', 'Carlos Fernando Navarro Montoya': 'Navarro Montoya' };
const jugadorDe = Object.fromEntries(lista.map(l => [l[0], l]));
for (const c of TODOS.filter(j => j.pj >= 250 || (FAMOSOS.test(J[j.id].apellido) && j.pj >= 60))) {
  const [, nombre, apellido] = jugadorDe[c.id];
  const comun = APODOS[`  ${nombre} ${apellido}`.trim()] ?? (lista.filter(l => l[2] === apellido).length > 1 ? `  ${nombre.split(' ')[0]} ${apellido}`.trim() : apellido);
  pista('companero', `con${c.id}`, `Jugó con ${comun}`, j => j !== c && [...j.torneos].some(k => c.torneos.has(k)));
}

const FAMILIAS = [...new Set(Object.values(pistas).map(p => p[0]))];
const grupos = Object.fromEntries(FAMILIAS.map(f => [f, Object.keys(pistas).filter(k => pistas[k][0] === f)]));
const juntos = Object.fromEntries(Object.entries(pistas).map(([k, p]) => [k, new Set(p[2])]));
const conocido = id => T[id].pj >= 100;
function grillaDelDia(antes) {
  const recientes = new Set(antes.slice(-3).flat());
  for (;;) {
    const seis = mezclar(FAMILIAS).slice(0, 6).map(f => grupos[f][azar(grupos[f].length)]);
    if (seis.some(k => recientes.has(k) && pistas[k][0] !== 'puesto' && pistas[k][0] !== 'partidos' && pistas[k][0] !== 'goles')) continue;
    // en cada casillero, por lo menos cinco respuestas y dos de ellas con 100 partidos o más
    const casilleros = seis.slice(0, 3).flatMap(f => seis.slice(3).map(c => pistas[f][2].filter(id => juntos[c].has(id))));
    // (con «5 partidos o menos» no hay conocidos: se piden más respuestas)
    const raro = seis.includes('pj5');
    if (casilleros.every(ids => raro ? ids.length >= 12 : ids.length >= 5 && ids.filter(conocido).length >= 2) && casilleros.filter(ids => ids.length <= 15).length <= 3) return seis;
  }
}
const grillaPrevia = await leer('grilla.json').catch(() => ({ dias: [], practica: [] }));
for (const k of [...grillaPrevia.dias, ...grillaPrevia.practica].flat()) if (!pistas[k]) throw new Error(`La pista ${k} ya está sorteada y no se puede sacar`);
const grilla = { dias: completar(grillaPrevia.dias, DIAS, grillaDelDia), practica: completar(grillaPrevia.practica, PRACTICA, grillaDelDia) };
// de quiénes falta el dato: el juego avisa y no cobra el intento
const sinDato = {
  puesto: TODOS.filter(j => !J[j.id].puestos).map(j => j.id),
  cuna: TODOS.filter(j => !cuna(j.id)).map(j => j.id),
  edad: TODOS.filter(j => edad(j) === null).map(j => j.id),
};
await guardar('grilla.json', { pistas, sinDato, ...grilla });

// ---------- La Copa ----------
// Fuerza de un jugador en un año (de 55 a 95): cuánto jugó ese año, cuánto jugó en Boca en total y sus goles por partido.
const GOLES = { delantero: 11, volante: 16, defensor: 14, arquero: 0 }, BASE = { delantero: 59, volante: 61, defensor: 64, arquero: 65 }, LETRA = { arquero: 'A', defensor: 'D', volante: 'V', delantero: 'F' };
const planteles2 = {};
for (const y of ANIOS) {
  const max = Math.max(...Object.values(porAnio[y]).map(x => x.pj));
  planteles2[y] = Object.entries(porAnio[y]).filter(([id]) => J[id].puestos).map(([id, x]) => {
    const p = J[id].puestos;
    const f = BASE[p[0]] + 13 * (x.pj / max) ** .7 + 15 * Math.min(1, T[id].pj / 250) ** .6 + GOLES[p[0]] * Math.min(.7, x.g / Math.max(x.pj, 8));
    return [+id, p.map(q => LETRA[q]).join(''), Math.round(Math.min(95, f))];
  });
}
// Rivales: los que Boca enfrentó en la Libertadores. La fuerza sale de cómo les fue contra Boca en todos los torneos.
const PAIS = { Bra: 'Brasil', Brasil: 'Brasil', Uru: 'Uruguay', Col: 'Colombia', Colombia: 'Colombia', Chi: 'Chile', Chile: 'Chile', Par: 'Paraguay', Bol: 'Bolivia', Ecu: 'Ecuador', P: 'Perú', 'Perú': 'Perú', 'Méx': 'México', 'México': 'México', Ven: 'Venezuela', Venezuela: 'Venezuela' };
const OTROS = { 'Montevideo Wanderers': ['Wanderers', 'Uruguay'], 'Santiago Wanderers': ['Santiago Wanderers', 'Chile'], 'Atl. Paranaense': ['Atlético Paranaense', 'Brasil'], 'Independiente (Med.)': ['Independiente Medellín', 'Colombia'], 'Independiente (Ecu)': ['Independiente del Valle', 'Ecuador'], 'R. Central': ['Rosario Central', 'Argentina'], 'Atl. Mineiro (Bra)': ['Atlético Mineiro', 'Brasil'], 'Liga Dep. Univ (Ecu)': ['Liga de Quito', 'Ecuador'], 'O. Petrolero (Bol)': ['Oriente Petrolero', 'Bolivia'], 'J. Wilstermann (Bol)': ['Jorge Wilstermann', 'Bolivia'] };
const R = {};
for (const [, , rival, gf, gc, , , t] of partidos) {
  const r = R[rival] ??= { pj: 0, sacados: 0, copa: false };
  r.pj++; r.sacados += gf < gc ? 1 : gf === gc ? .5 : 0;
  if (/^Copa Libertadores/.test(torneos[t])) r.copa = true;
}
const rivales = Object.entries(R).filter(([, r]) => r.copa).map(([n, r]) => {
  const [, corto, pais] = n.match(/^(.*?) \(([^)]+)\)$/) ?? [];
  const [nombre, de] = OTROS[n] ?? (corto ? [corto.replace(/^Dep\. /, 'Deportivo ').replace(/^U\. /, 'Universidad ').replace(/^Sp\. /, 'Sporting '), PAIS[pais]] : [n, 'Argentina']);
  if (!de) throw new Error(`Falta el país de ${n}`);
  // con pocos partidos pesa más el promedio (0,38 de los puntos)
  return [nombre, de, Math.round(76 + 40 * ((r.sacados + .38 * 8) / (r.pj + 8) - .38)), r.pj];
});
await guardar('copa.json', { planteles: planteles2, rivales });

// ---------- control ----------
const tam = grilla.dias.flatMap(s => s.slice(0, 3).flatMap(f => s.slice(3).map(c => pistas[f][2].filter(id => juntos[c].has(id)).length))).sort((a, b) => a - b);
console.log(`año: ${anio.dias.length} días, ${new Set(anio.dias.map(d => d[0])).size} años distintos`);
console.log(`grilla: ${grilla.dias.length} días, ${Object.keys(pistas).length} pistas: ${FAMILIAS.map(f => `${f} ${grupos[f].length}`).join(', ')}`);
console.log(`respuestas por casillero: ${[0, .1, .25, .5, .75, .9, 1].map(q => tam[Math.min(tam.length - 1, Math.floor(q * tam.length))]).join(' / ')} (mínimo, 10 %, 25 %, mitad, 75 %, 90 %, máximo)`);
const fu = Object.values(planteles2).flat().map(x => x[2]).sort((a, b) => a - b);
console.log(`copa: ${ANIOS.length} planteles, fuerza ${fu[0]} a ${fu.at(-1)}, mitad ${fu[fu.length >> 1]}; ${rivales.length} rivales de ${Math.min(...rivales.map(r => r[2]))} a ${Math.max(...rivales.map(r => r[2]))}`);
