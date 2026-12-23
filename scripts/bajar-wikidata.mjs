// Trae de Wikidata (dominio público, CC0) los jugadores que pasaron por Boca, con puesto, nacimiento,
// nacionalidad e ID de Transfermarkt, a .cache/wikidata.json. Se cruzan con los de Historia de Boca
// en generar-jugadores.mjs. A muchos (Latorre, Fabra) Wikidata no les tiene cargado Boca: para esos hay una segunda
// búsqueda, futbolistas nacidos el mismo día que alguno de datos/jugadores.json. Por eso, de cero, el orden es:
// generar-jugadores, bajar-wikidata y otra vez generar-jugadores.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..');
const consulta = quien => `SELECT ?p ?nombre ?completo ?nac ?puesto ?pais ?tm WHERE {
  ${quien}
  OPTIONAL { ?p rdfs:label ?es FILTER(LANG(?es) = "es") } OPTIONAL { ?p rdfs:label ?en FILTER(LANG(?en) = "en") } OPTIONAL { ?p rdfs:label ?mul FILTER(LANG(?mul) = "mul") }
  BIND(COALESCE(?es, ?mul, ?en) AS ?nombre)
  OPTIONAL { ?p wdt:P1559 ?completo }
  OPTIONAL { ?p p:P569/psv:P569 [ wikibase:timeValue ?nac ; wikibase:timePrecision 11 ] }
  OPTIONAL { ?p wdt:P413 ?q . ?q rdfs:label ?puesto FILTER(LANG(?puesto) = "es") }
  OPTIONAL { ?p wdt:P27 ?c . ?c rdfs:label ?pais FILTER(LANG(?pais) = "es") }
  OPTIONAL { ?p wdt:P2446 ?tm }
}`;
const gente = {};
async function sparql(query) {
  for (let i = 1; ; i++) {
    const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', body: new URLSearchParams({ query }),
      headers: { Accept: 'application/sparql-results+json', 'User-Agent': 'archivo-futbol/1.0' }, signal: AbortSignal.timeout(65000) }).catch(e => ({ status: e.message }));
    if (r.ok) return (await r.json()).results.bindings;
    if (i >= 4) throw new Error(`Wikidata: ${r.status}`);
    await new Promise(ok => setTimeout(ok, Math.max(3000 * i, (+r.headers?.get('retry-after') || 0) * 1000)));
  }
}
async function traer(quien, porFecha) {
  for (const f of await sparql(consulta(quien))) {
    const g = gente[f.p.value.split('/').pop()] ??= { nombres: [], nac: [], puestos: [], paises: [], tm: null, ...(porFecha && { porFecha }) };
    const sumar = (k, v) => { if (v && !g[k].includes(v)) g[k].push(v); };
    sumar('nombres', f.nombre?.value); sumar('nombres', f.completo?.value); sumar('nac', f.nac?.value.slice(0, 10));
    sumar('puestos', f.puesto?.value); sumar('paises', f.pais?.value); g.tm ??= f.tm?.value ?? null;
  }
}
await traer('?p p:P54/ps:P54 wd:Q170703 .'); // y no wdt:P54, que omite a Boca si otro club tiene rango preferido
console.log(`${Object.keys(gente).length} con Boca entre sus clubes`);

// Segunda búsqueda: primero sólo nombres por fecha, y los datos completos de los que coinciden en apellido
const propios = await readFile(path.join(RAIZ, 'datos', 'jugadores.json'), 'utf8').then(JSON.parse).catch(() => ({ jugadores: {} }));
const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const porDia = Map.groupBy(Object.values(propios.jugadores).filter(j => j.nac && !(j.wd && gente[j.wd])), j => j.nac);
const tandas = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));
const cola = tandas([...porDia.keys()], 40), elegidos = new Set();
await Promise.all([1, 2, 3].map(async () => {
  for (let t; (t = cola.shift());) {
    const filas = await sparql(`SELECT ?p ?f ?l WHERE { hint:Query hint:optimizer "None" . VALUES ?f { ${t.map(f => `"${f}T00:00:00Z"^^xsd:dateTime`).join(' ')} }
      ?p wdt:P569 ?f . ?p wdt:P106 wd:Q937857 . ?p rdfs:label ?l FILTER(LANG(?l) IN ("es", "mul", "en")) }`);
    for (const x of filas) {
      const partes = llano(x.l.value).split(/[^a-z]+/);
      if (porDia.get(x.f.value.slice(0, 10))?.some(j => partes.some(w => w.length > 2 && w.slice(0, 3) === llano(j.apellido).slice(0, 3)))) elegidos.add(x.p.value.split('/').pop());
    }
  }
}));
for (const t of tandas([...elegidos].filter(q => !gente[q]), 150)) await traer(`VALUES ?p { ${t.map(q => `wd:${q}`).join(' ')} }`, true);
await mkdir(path.join(RAIZ, '.cache'), { recursive: true });
await writeFile(path.join(RAIZ, '.cache', 'wikidata.json'), JSON.stringify(gente));
console.log(`${Object.keys(gente).length} sumando ${elegidos.size} que coinciden en apellido y fecha de nacimiento (${porDia.size} fechas consultadas)`);