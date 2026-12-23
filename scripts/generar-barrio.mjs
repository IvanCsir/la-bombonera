// Baja de OpenStreetMap lo que rodea al estadio y arma datos/barrio.json para el 3D.
// Coordenadas en metros con el centro del campo en (0,0): x a lo largo del campo (hacia la tribuna Sur),
// z hacia la platea. Los palcos quedan en z negativo. Datos © colaboradores de OpenStreetMap, ODbL.
import { writeFile } from 'node:fs/promises';

const CENTRO = { lat: -34.635625, lon: -58.364665 }, GIRO = 63.437 * Math.PI / 180, RADIO = 430;
const ESTADIO = 248598885, PALCOS = 503647155, CAMPO = 105653198;
const a = `(around:${RADIO},${CENTRO.lat},${CENTRO.lon})`;
const consulta = `[out:json][timeout:90];(way["building"]${a};relation["building"]${a};way["highway"]${a};way["railway"="rail"]${a};way["leisure"]${a};way["landuse"="grass"]${a};node["natural"="tree"]${a};);out geom;`;

const SERVIDORES = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
let osm;
for (const s of SERVIDORES) {
  try {
    const r = await fetch(s, { method: 'POST', body: new URLSearchParams({ data: consulta }), headers: { 'User-Agent': 'estadio-3d/1.0' } });
    if (!r.ok) throw new Error(r.status);
    osm = await r.json(); break;
  } catch (e) { console.warn(s, e.message); }
}
if (!osm) throw new Error('Overpass no contestó');

const M = 111320, K = Math.cos(CENTRO.lat * Math.PI / 180), C = Math.cos(GIRO), S = Math.sin(GIRO);
const local = q => { const x = (q.lon - CENTRO.lon) * M * K, z = -(q.lat - CENTRO.lat) * M; return [x * C + z * S, -x * S + z * C].map(v => Math.round(v * 10) / 10); };
const dentro = ([x, z]) => x > -98 && x < 93 && z > -46 && z < 80;
const anillo = g => { const p = g.map(local), u = p.at(-1); if (p.length > 1 && u[0] === p[0][0] && u[1] === p[0][1]) p.pop(); return p.flat(); };
const medio = p => { let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; } return [x * 2 / p.length, z * 2 / p.length]; };

const d = { edificios: [], calles: [], vias: [], verdes: [], canchas: [], agua: [], arboles: [] };
const ANCHO = { residential: 8, tertiary: 10, secondary: 13, primary: 14, service: 5, living_street: 6 };
const altura = t => t.height ? parseFloat(t.height) : t['building:levels'] ? t['building:levels'] * 3.1 : 0; // 0: sin dato
for (const e of osm.elements) {
  const t = e.tags ?? {};
  if ([ESTADIO, PALCOS, CAMPO].includes(e.id)) continue;
  if (e.type === 'node') { const p = local(e); if (!dentro(p)) d.arboles.push(...p); continue; }
  if (t.building) {
    const contornos = e.type === 'relation' ? e.members.filter(m => m.role === 'outer' && m.geometry).map(m => m.geometry) : [e.geometry];
    for (const g of contornos) { const p = anillo(g); if (p.length >= 6 && !dentro(medio(p))) d.edificios.push([+altura(t).toFixed(1) || 0, ...p]); }
  } else if (t.railway) d.vias.push(e.geometry.map(local).flat());
  else if (t.highway) { if (ANCHO[t.highway]) d.calles.push([ANCHO[t.highway], ...e.geometry.map(local).flat()]); }
  else if (t.leisure === 'swimming_pool') d.agua.push(anillo(e.geometry));
  else if (t.leisure === 'pitch') d.canchas.push(anillo(e.geometry));
  else if (['park', 'garden'].includes(t.leisure) || t.landuse === 'grass') d.verdes.push(anillo(e.geometry));
}
await writeFile(new URL('../datos/barrio.json', import.meta.url), JSON.stringify(d));
console.log(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v.length])), 'con altura:', d.edificios.filter(e => e[0]).length);
