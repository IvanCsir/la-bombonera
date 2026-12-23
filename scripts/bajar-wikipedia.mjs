// Busca en Wikipedia en español el puesto de los jugadores que Wikidata no resolvió (20 partidos o más) y lo deja
// en .cache/wikipedia.json, que usa generar-jugadores.mjs. Sólo acepta un artículo si nombra a Boca, el título trae
// el apellido y coincide la fecha de nacimiento; sin fecha para comparar, tienen que coincidir apellido y nombre.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..');
const leer = async (...p) => JSON.parse(await readFile(path.join(RAIZ, ...p), 'utf8'));
const { jugadores } = await leer('datos', 'jugadores.json');
const { planteles } = await leer('datos', 'planteles.json');
const previo = await leer('.cache', 'wikipedia.json').catch(() => ({}));
const pj = {};
for (const f of Object.values(planteles).flat()) pj[f[0]] = (pj[f[0]] ?? 0) + f[2];

const MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const palabras = s => llano(s).split(/[^a-z]+/).filter(x => x.length > 1);
function puestosDe(texto) {
  const crudo = texto.match(/\|\s*posici[oó]n\s*=\s*([^\n]*)/i)?.[1];
  if (!crudo) return null;
  const t = llano(crudo.replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, '')), l = [];
  if (/arquero|portero|guardameta|golero/.test(t)) l.push('arquero');
  if (/defens|zaguero|lateral|marcador|libero|central/.test(t.replace(/(medio|centro)campista (central|defensivo)|(volante|medio) (central|defensivo)|delantero central/g, ''))) l.push('defensor');
  if (/campista|volante|enganche|mediapunta|pivote|\bmedio\b|interior/.test(t)) l.push('volante');
  if (/delanter|extremo|puntero|atacante|\bwing\b|centrodelantero/.test(t)) l.push('delantero');
  return { crudo: crudo.replace(/[[\]{}']/g, '').trim(), l };
}

// De a un pedido por vez; si contesta 429 se espera lo que pida.
async function api(params) {
  const q = new URLSearchParams({ action: 'query', format: 'json', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: 1, maxlag: 5, ...params });
  for (let i = 1; ; i++) {
    await new Promise(ok => setTimeout(ok, 1000));
    const r = await fetch('https://es.wikipedia.org/w/api.php', { method: 'POST', body: q, headers: { 'User-Agent': 'archivo-futbol/1.0' }, signal: AbortSignal.timeout(30000) }).catch(() => null);
    const d = r?.ok ? await r.json() : null;
    if (d && !d.error) return Object.values(d.query?.pages ?? {}).filter(p => p.revisions).map(p => ({ titulo: p.title, texto: p.revisions[0].slots.main['*'] }));
    if (i >= 5) throw new Error(`Wikipedia: ${r?.status} ${d?.error?.code ?? ''}`);
    await new Promise(ok => setTimeout(ok, Math.max(5000 * i, (+r?.headers.get('retry-after') || 0) * 1000)));
  }
}function esElMismo(j, { titulo, texto }) {
  const t = palabras(titulo), ape = palabras(j.apellido);
  if (!t.includes(ape[0]) || !/Boca Juniors/.test(texto)) return null;
  if (j.nac) {
    const [a, m, d] = j.nac.split('-').map(Number), x = llano(texto);
    if (new RegExp(`\\b0?${d}\\]*\\s*(de|\\|)\\s*\\[*(${MESES[m - 1]}|0?${m})\\]*\\s*(de|del|\\|)\\s*\\[*${a}\\b`).test(x) || new RegExp(`\\b${a}\\s*\\|\\s*0?${m}\\s*\\|\\s*0?${d}\\b`).test(x)) return 'fecha';
    if (/fecha de nacimiento|fechadenacimiento|fecha nacimiento/.test(x) && !new RegExp(`nacimiento[^\\n]{0,60}${a}`).test(x)) return null;
    return t.includes(palabras(j.nombre)[0]) && new RegExp(`\\b${a}\\b`).test(x.slice(0, 2500)) ? 'año y nombre' : null;
  }
  return palabras(j.nombre).length && palabras(j.nombre).slice(0, 1).every(n => t.includes(n)) ? 'nombre' : null;
}

const cola = Object.entries(jugadores).filter(([id, j]) => pj[id] >= 20 && (!j.puestos || previo[id])).sort((a, b) => pj[b[0]] - pj[a[0]]);
const salida = {}, sinPuesto = new Set();
function probar(paginas, lista) {
  for (const [id, j] of lista) if (!salida[id]) for (const p of paginas) {
    const modo = esElMismo(j, p), pu = modo && puestosDe(p.texto);
    if (modo && !pu?.l.length) sinPuesto.add(p.titulo);
    if (pu?.l.length) { salida[id] = { titulo: p.titulo, puestos: pu.l, crudo: pu.crudo, modo }; break; }
  }
}
// 1) por título probable, de a 50 artículos por pedido
const titulos = [...new Set(cola.flatMap(([, j]) => {
  const n = j.nombre.split(' ').filter(x => x.length > 1), l = n.map(x => `${x} ${j.apellido}`);
  if (n.length > 1) l.push(`${n[0]} ${n[1]} ${j.apellido}`);
  if (n[0]) l.push(`${n[0]} ${j.apellido} (futbolista)`);
  return l;
}))];
for (let i = 0; i < titulos.length; i += 50) probar(await api({ titles: titulos.slice(i, i + 50).join('|') }), cola);
console.log(`por título: ${Object.keys(salida).length}`);
// 2) los de 50 partidos o más que no aparecieron, con el buscador
const resto = cola.filter(([id]) => pj[id] >= 50 && !salida[id]).slice(0, 45);
for (const x of resto) probar(await api({ generator: 'search', gsrsearch: `${x[1].nombre.split(' ')[0]} ${x[1].apellido} futbolista Boca Juniors`, gsrlimit: 4 }), [x]);
await writeFile(path.join(RAIZ, '.cache', 'wikipedia.json'), JSON.stringify(salida));
console.log(`${cola.length} buscados, ${Object.keys(salida).length} con puesto; artículos sin puesto claro: ${[...sinPuesto].join(', ')}`);
for (const [id, s] of Object.entries(salida).sort((a, b) => pj[b[0]] - pj[a[0]])) console.log(`${jugadores[id].apellido}, ${jugadores[id].nombre} (${pj[id]}) = ${s.titulo} · ${s.crudo} -> ${s.puestos.join('/')} [${s.modo}]`);