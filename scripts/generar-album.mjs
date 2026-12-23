// Arma datos/album.json (las páginas y las figuritas) y copia a fotos/album/ las fotos que se usan.
//
//   node scripts/generar-album.mjs
//
// Los trofeos internacionales y los créditos de fotos sueltas están en datos/album-trofeos.json, a mano.
// Lee datos/album-anios.json (título, texto y campeonatos de cada año, escritos a mano), los planteles,
// los partidos y las fotos que dejó bajar-fotos-album.mjs. La clave de cada figurita sale de lo que muestra
// (jugador, equipo, partido o camiseta), así que volver a correrlo no le borra a nadie las que ya tiene.
import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { anios, delAnio, deEquipo, dePartido, destacados, FECHA, GC, GF, ID, partidos as todos, PEN, RIVAL, RONDA, TORNEO, torneos, torneosDe, COND } from './album-fotos.mjs';
import { CAMISETAS } from '../js/camisetas/catalogo.js';

const RAIZ = path.resolve(import.meta.dirname, '..'), json = async f => JSON.parse(await readFile(path.join(RAIZ, 'datos', f), 'utf8'));
const [A, planteles, { jugadores }, vitrina] = await Promise.all([json('album-anios.json'), json('planteles.json'), json('jugadores.json'), json('album-trofeos.json')]);
const CACHE = path.join(RAIZ, '.cache', 'album'), DESTINO = path.join(RAIZ, 'fotos', 'album');
const bajadas = new Set(await readdir(CACHE)), usadas = new Set();
const archivo = ruta => ruta?.replace('/', '-') + '.jpg';
const usar = ruta => { if (!ruta || !bajadas.has(archivo(ruta))) return null; usadas.add(archivo(ruta)); return archivo(ruta); };

const CORTOS = { 'Juan Román Riquelme': 'Román Riquelme', 'Pedro Bonifacio Arico Suárez': 'Arico Suárez' }; // como en js/base.js
const quienes = {};
const nombrar = id => {
  const j = jugadores[id], entero = `${j.nombre} ${j.apellido}`.trim();
  quienes[id] ??= [CORTOS[entero] ?? `${j.nombre.split(' ')[0]} ${j.apellido}`.trim(), j.rol ?? '', planteles.jugadores[id][1]];
};

const paginas = [];
let sinFoto = 0;
for (const a of anios) {
  const { lema, texto, titulos } = A[a], ps = delAnio(a), ts = torneosDe(a);
  const suma = {};
  for (const t of ts) for (const [id, , pj, g] of planteles.planteles[t] ?? []) { const s = suma[id] ??= { id, pj: 0, g: 0 }; s.pj += pj; s.g += g; }
  const plantel = Object.values(suma).filter(s => s.pj > 0);

  // Figuritas de equipos: la grande y una por cada otro título. La grande es la del campeón, si lo fue; si no, la del torneo más largo
  const deTitulo = titulos.filter(t => bajadas.has(archivo(deEquipo(t))));
  const principal = deTitulo.sort((x, y) => ts.indexOf(x) - ts.indexOf(y))[0] ?? ts.find(t => bajadas.has(archivo(deEquipo(t))));
  const equipos = [principal, ...titulos.filter(t => t !== principal && bajadas.has(archivo(deEquipo(t))))];

  // Figuritas de partidos: la consagración de cada título, y los triunfos más grandes
  const finales = new Set(titulos.map(t => ps.filter(p => p[TORNEO] === t).at(-1)?.[ID]));
  const partidos = destacados(a, titulos).filter(p => bajadas.has(archivo(dePartido(p)))).slice(0, Math.max(2, titulos.length + 1));
  const ropa = CAMISETAS.filter(c => Math.max(anios[0], Math.floor(c.orden)) === a).sort((x, y) => (y.tipo === 'titular') - (x.tipo === 'titular'))[0];
  plantel.sort((x, y) => y.pj + y.g - x.pj - x.g || x.id - y.id); // primero los que más jugaron
  const conFoto = plantel.filter(s => jugadores[s.id].foto); sinFoto += plantel.length - conFoto.length; // sin foto no hay figurita
  for (const s of conFoto) nombrar(s.id);

  const goleador = [...plantel].sort((x, y) => y.g - x.g || y.pj - x.pj)[0];
  nombrar(goleador.id);
  paginas.push({
    a, lema, texto, copas: titulos.map(t => torneos[t]),
    n: [ps.filter(p => p[GF] > p[GC]).length, ps.filter(p => p[GF] === p[GC]).length, ps.filter(p => p[GF] < p[GC]).length],
    gol: goleador.g ? [goleador.id, goleador.g] : null,
    figus: [
      ...equipos.map(t => ({ k: `e${archivo(deEquipo(t)).match(/\d+/)[0]}`, foto: usar(deEquipo(t)), t: torneos[t], gano: titulos.includes(t) ? 1 : undefined })),
      ...partidos.map(p => ({ k: `p${p[ID]}`, foto: usar(dePartido(p)), r: p[RIVAL], g: [p[GF], p[GC]], pen: p[PEN] ?? undefined, c: p[COND], f: p[FECHA], t: torneos[p[TORNEO]], u: p.at(-1), oro: finales.has(p[ID]) || undefined })),
      ...conFoto.map(s => ({ k: `j${s.id}`, pj: s.pj, g: s.g })),
      ...(ropa ? [{ k: `r${ropa.id}`, t: ropa.titulo ?? { titular: 'La titular', alternativa: 'La alternativa', tercera: 'La tercera', especial: 'Edición especial' }[ropa.tipo] }] : []),
    ],
  });
}

// La vitrina: una figurita por copa internacional, con su final. Sale en los sobres de su década
const trofeos = { lema: vitrina.lema, texto: vitrina.texto, figus: vitrina.trofeos.map(({ t, foto, de, nota }) => {
  const final = todos.filter(p => p[TORNEO] === t && /^Final(?! Local)/.test(p[RONDA])), p = final.at(-1);
  return { k: `t${t}`, a: +t.slice(0, 4), t: torneos[t], foto, de, nota, oro: true, r: p[RIVAL], finales: final.map(p => [p[GF], p[GC], p[COND]]), pen: p[PEN] ?? undefined, f: p[FECHA], u: p.at(-1) };
}) };

await mkdir(DESTINO, { recursive: true });
for (const f of await readdir(DESTINO)) if (!usadas.has(f)) await rm(path.join(DESTINO, f)); // las de una corrida anterior
let bytes = 0;
for (const f of usadas) { await copyFile(path.join(CACHE, f), path.join(DESTINO, f)); bytes += (await stat(path.join(CACHE, f))).size; }
const salida = JSON.stringify({ fuente: 'https://historiadeboca.com.ar/', jugadores: quienes, creditos: vitrina.creditos, trofeos, paginas });
await writeFile(path.join(RAIZ, 'datos', 'album.json'), salida);
const figus = [...trofeos.figus, ...paginas.flatMap(p => p.figus)];
console.log(`${paginas.length} páginas, ${figus.length} figuritas (${figus.filter(f => f.oro).length} doradas, ${sinFoto} afuera por no tener foto), ${usadas.size} fotos y ${(bytes / 1e6).toFixed(1)} MB; album.json ${(salida.length / 1024).toFixed(0)} KB`);
console.log('Sin foto grande:', paginas.filter(p => !p.figus[0].foto).map(p => p.a).join(' ') || 'ninguna', '| campeones sin figurita dorada:', paginas.filter(p => p.copas.length && !p.figus.some(f => f.oro)).map(p => p.a).join(' ') || 'ninguno');
