// Lee .cache/partidos (ver bajar-partidos.mjs) y genera, para los juegos:
//   datos/tecnicos.json      técnicos: id -> [nombre, slug] (los jugadores salen de generar-jugadores.mjs)
//   datos/fichas/<año>.json  por partido: titulares, cambios, suplentes, técnico, rival, incidencias y comentario
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import path from 'node:path';
import { texto } from './pedir.mjs';

const RAIZ = path.resolve(import.meta.dirname, '..');
const DIR = path.join(RAIZ, '.cache', 'partidos');
const DATOS = path.join(RAIZ, 'datos');
const entre = (s, a, b) => { const i = s.indexOf(a); if (i < 0) return ''; const j = s.indexOf(b, i + a.length); return s.slice(i + a.length, j < 0 ? undefined : j); };
const num = s => { const n = parseInt(s); return Number.isNaN(n) ? null : n; };
const fichas = {}, jugadores = {}, tecnicos = {}, sinOnce = [], sinFecha = [];

for (const a of (await readdir(DIR)).filter(x => x.endsWith('.gz'))) {
  const id = parseInt(a);
  const html = gunzipSync(await readFile(path.join(DIR, a))).toString('utf8').replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '');
  const anio = html.match(/Fecha:\s*<span[^>]*>[^<]*? de (\d{4})/)?.[1];
  const f = { arbitro: texto(html.match(/Arbitro:\s*<span[^>]*>([^<]*)/)?.[1]), tit: [], cambios: [], sup: [], dt: null, rival: [], inc: [], nota: '' };
  let parte = 'tit';
  for (const [, fila] of entre(html, 'id="nav-formacionBoca" role', 'id="nav-formacionRival" role').matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    if (/<strong>\s*Cambios/.test(fila)) { parte = 'cambios'; continue; }
    if (/<strong>\s*Suplentes/.test(fila)) { parte = 'sup'; continue; }
    const j = fila.match(/href="\/(jugadores|tecnicos)\/([^/"]+)\/(\d+)\/[^"]*"[^>]*>([^<]*)/);
    if (!j) continue;
    const jid = +j[3];
    (j[1] === 'tecnicos' ? tecnicos : jugadores)[jid] = [texto(j[4]), j[2]];
    if (j[1] === 'tecnicos') { f.dt = jid; continue; }
    const c = [...fila.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(x => x[1]);
    const jug = { j: jid };
    const nro = num(texto(c[0])); if (nro) jug.n = nro;
    // cambios: el ícono <n>a.png marca al que sale y <n>b.png al que entra por él
    const entra = c[1]?.match(/Varios\/(\d+)b\.png/)?.[1], sale = c[5]?.match(/Varios\/(\d+)a\.png/)?.[1];
    if (sale) { jug.sale = +sale; const min = num(texto(c[4])); if (min) jug.min = min; }
    if (entra) jug.entra = +entra;
    f[parte].push(jug);
  }
  f.rival = [...entre(html, 'id="nav-formacionRival" role', '</table>').matchAll(/<td>([\s\S]*?)<\/td>/g)].map(x => texto(x[1])).filter(Boolean);
  for (const [, fila] of entre(html, 'id="TablaIncidencia"', '</table>').matchAll(/<tr>\s*(<td[\s\S]*?)<\/tr>/g)) {
    const c = [...fila.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(x => texto(x[1]));
    if (c[1]) f.inc.push([num(c[0]), c[1]]);
  }
  f.nota = texto(html.match(/>Comentario<\/h2>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/)?.[1]);
  if (!anio) sinFecha.push(id); else (fichas[anio] ??= {})[id] = f;
  if (f.tit.length !== 11) sinOnce.push(id);
}
await mkdir(path.join(DATOS, 'fichas'), { recursive: true });
await writeFile(path.join(DATOS, 'tecnicos.json'), JSON.stringify({ fuente: 'https://historiadeboca.com.ar/', tecnicos }));
for (const [a, f] of Object.entries(fichas)) await writeFile(path.join(DATOS, 'fichas', `${a}.json`), JSON.stringify(f));
console.log(`${Object.values(fichas).reduce((s, f) => s + Object.keys(f).length, 0)} fichas, ${Object.keys(jugadores).length} jugadores, ${Object.keys(tecnicos).length} técnicos`);
console.log(`sin fecha: ${sinFecha.length} ${sinFecha.slice(0, 10)} · sin 11 titulares: ${sinOnce.length} ${sinOnce.slice(0, 10)}`);
