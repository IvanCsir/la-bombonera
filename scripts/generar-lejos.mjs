// Baja de OpenStreetMap lo que se ve desde el aire más allá del barrio (Riachuelo, puerto, puentes, manzanas, tanques,
// parques) y arma datos/lejos.json. Mismos ejes que generar-barrio.mjs. Datos © colaboradores de OpenStreetMap, ODbL.
// Uso: node scripts/generar-lejos.mjs [carpeta donde guardar y releer lo bajado]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const LAT = -34.635625, LON = -58.364665, GIRO = 63.437 * Math.PI / 180, CERCA = 430, c = `${LAT},${LON}`, carpeta = process.argv[2];
const PEDIDOS = {
  agua: `way["natural"="water"](around:7000,${c});relation["natural"="water"](around:7000,${c});way["natural"="coastline"](around:9000,${c});`,
  vias: `way["highway"~"^(motorway|motorway_link|trunk|primary|secondary|tertiary)$"](around:4500,${c});way["highway"~"^(residential|unclassified|living_street)$"](around:2400,${c});way["railway"="rail"](around:2400,${c});`,
  suelo2: `way["landuse"~"^(forest|grass|recreation_ground)$"](around:3000,${c});way["leisure"~"^(park|pitch|garden|swimming_pool)$"](around:3000,${c});way["natural"~"^(wood|wetland|scrub|grassland)$"](around:4500,${c});relation["natural"~"^(wood|wetland)$"](around:4500,${c});relation["leisure"~"^(park|nature_reserve)$"](around:4500,${c});`,
  cosas: `way["man_made"~"storage_tank|silo"](around:5000,${c});`,
  edificios: `way["building"](around:1500,${c});relation["building"](around:1500,${c});way["building"]["building:levels"](around:3000,${c});`,
};
const SERVIDORES = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
async function bajar(k) {
  const f = carpeta && join(carpeta, `osm-${k}.json`); if (f && existsSync(f)) return JSON.parse(readFileSync(f, 'utf8')).elements;
  for (const s of SERVIDORES) try {
    const r = await fetch(s, { method: 'POST', body: new URLSearchParams({ data: `[out:json][timeout:120];(${PEDIDOS[k]});out geom;` }), headers: { 'User-Agent': 'estadio-3d/1.0' } }); if (!r.ok) throw new Error(r.status);
    const j = await r.json(); if (!j.elements.length) throw new Error('vacío'); if (f) writeFileSync(f, JSON.stringify(j)); return j.elements;
  } catch (e) { console.warn(k, s, e.message); }
  throw new Error('Overpass no contestó: ' + k);
}
const osm = {}; for (const k of Object.keys(PEDIDOS)) osm[k] = await bajar(k);

// ---------- Cuentas ----------
const M = 111320, K = Math.cos(LAT * Math.PI / 180), C = Math.cos(GIRO), S = Math.sin(GIRO);
const local = q => { const x = (q.lon - LON) * M * K, z = -(q.lat - LAT) * M; return [x * C + z * S, -x * S + z * C]; };
const igual = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .5, plano = p => p.flat().map(Math.round);
const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2), medio = p => [0, 1].map(i => p.reduce((s, q) => s + q[i], 0) / p.length);
const aTramo = (x, z, a, b) => { const ex = b[0] - a[0], ez = b[1] - a[1], E = ex * ex + ez * ez, t = E ? Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / E)) : 0; return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t); };
function simple(p, tol) { // Douglas-Peucker
  if (p.length < 3) return p; let k = 0, d = 0; for (let i = 1; i < p.length - 1; i++) { const q = aTramo(...p[i], p[0], p.at(-1)); if (q > d) { d = q; k = i; } }
  return d <= tol ? [p[0], p.at(-1)] : [...simple(p.slice(0, k + 1), tol).slice(0, -1), ...simple(p.slice(k), tol)];
}
function anillo(p, tol) { if (p.length < 4) return p; const q = igual(p[0], p.at(-1)) ? p.slice(0, -1) : p; if (q.length < 4) return q; const m = q.length >> 1; return [...simple(q.slice(0, m + 1), tol).slice(0, -1), ...simple([...q.slice(m), q[0]], tol).slice(0, -1)]; }
function coser(tramos) { // une los pedazos de un contorno
  const l = tramos.map(t => t.slice()), r = [];
  while (l.length) { let p = l.shift(); for (let sigue = true; sigue && !igual(p[0], p.at(-1));) { sigue = false; for (let i = 0; i < l.length; i++) { const q = l[i]; if (igual(p.at(-1), q[0])) p = [...p, ...q.slice(1)]; else if (igual(p.at(-1), q.at(-1))) p = [...p, ...q.slice(0, -1).reverse()]; else if (igual(p[0], q.at(-1))) p = [...q.slice(0, -1), ...p]; else if (igual(p[0], q[0])) p = [...q.slice(1).reverse(), ...p]; else continue; l.splice(i, 1); sigue = true; break; } } if (p.length > 3) r.push(p); }
  return r;
}
function recortar(p, x0, x1, z0, z1) { for (const [e, v, s] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) { const r = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], A = (a[e] - v) * s >= 0, B = (b[e] - v) * s >= 0; if (A) r.push(a); if (A !== B) { const t = (v - a[e]) / (b[e] - a[e]); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); p = r; if (!p.length) return p; } return p; }
const adentro = (x, z, p) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; };
let semilla = 1905; const al = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
const contornos = e => e.type === 'relation' ? coser(e.members.filter(m => m.role !== 'inner' && m.geometry).map(m => m.geometry.filter(Boolean).map(local))) : [e.geometry.map(local)];

const d = { rio: [], agua: [], verdes: [], canchas: [], calles: [], viaductos: [], vias: [], tanques: [], edificios: [], casas: [], arboles: [], muelle: [] };
// ---------- Agua ----------
const aguas = [];
for (const e of osm.agua) {
  if (e.tags.natural !== 'water') continue; const rio = e.tags.name === 'Río de la Plata';
  for (const p of contornos(e)) { const q = anillo(recortar(p, -14000, 14000, -14000, rio ? 14000 : 5000), rio ? 9 : 1.6); if (q.length < 3 || area(q) < 260) continue; aguas.push(q); (rio ? d.rio : d.agua).push(plano(q)); }
  if (e.tags.name === 'Dock Sud') { const p = contornos(e)[0]; for (let x = 800; x <= 2300; x += 50) { const z = Math.max(...p.map((a, i) => { const b = p[(i + 1) % p.length]; return (a[0] > x) !== (b[0] > x) ? a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) : -1e9; })); if (z > -1e8) d.muelle.push(x, Math.round(z)); } }
}
const enAgua = (x, z) => aguas.some(p => adentro(x, z, p));
// ---------- Verdes ----------
const verdes = [];
for (const e of osm.suelo2) { const t = e.tags; if (t.leisure === 'swimming_pool') continue; for (const p of contornos(e)) { const q = anillo(p, 2), [x, z] = medio(q); if (q.length < 3 || area(q) < 350 || Math.hypot(x, z) < CERCA) continue; if (t.leisure === 'pitch') { d.canchas.push(plano(q)); continue; } verdes.push([q, /wood|wetland|scrub/.test(t.natural) || t.leisure === 'nature_reserve' ? 1 : 0]); d.verdes.push(plano(q)); } }
// ---------- Calles y viaductos ----------
const ANCHO = { motorway: 15, motorway_link: 7, trunk: 14, primary: 14, secondary: 12, tertiary: 10, residential: 8, unclassified: 8, living_street: 6 }, tramos = [];
for (const e of osm.vias) {
  const t = e.tags, p = simple(e.geometry.map(local), 1.2); if (t.tunnel) continue; if (t.railway) { if (p.some(q => Math.hypot(...q) > CERCA)) d.vias.push(plano(p)); continue; } const w = ANCHO[t.highway]; if (!w) continue;
  if (t.bridge && /motorway|secondary|trunk/.test(t.highway)) { d.viaductos.push([w, t.name === 'Puente Nicolás Avellaneda' ? 1 : 0, ...plano(p)]); continue; }
  if (p.every(q => Math.hypot(...q) < CERCA)) continue; d.calles.push([w, ...plano(p)]); for (let i = 1; i < p.length; i++) tramos.push([p[i - 1], p[i], w]);
}
// ---------- Tanques ----------
for (const e of osm.cosas) if (e.geometry && /tank|silo/.test(e.tags.man_made ?? '')) { const p = e.geometry.map(local), [x, z] = medio(p.slice(1)), r = Math.sqrt(area(p) / Math.PI); if (r > 2.5) d.tanques.push(Math.round(x), Math.round(z), Math.round(r)); }
// ---------- Edificios ----------
// Torres que el mapa no dice cuánto miden: posición, altura y color medidos sobre una foto aérea. [x, z, alto, color]
const TORRES = [[330, -577, 50, 2], [351, -569, 44, 3], [283, -537, 27, 1], [460, -514, 62, 4], [561, -509, 36, 2], [473, -278, 53, 1], [524, -265, 60, 1], [337, -218, 51, 1], [360, -215, 33, 1], [157, -529, 31, 1], [110, -452, 24, 1], [320, -487, 24, 2], [299, -331, 28, 1], [293, -291, 30, 2], [354, -306, 26, 2], [301, -247, 27, 1]];
const ocupado = new Map(), CEL = 24, clave = (x, z) => Math.floor(x / CEL) + ',' + Math.floor(z / CEL), hechos = [];
for (const e of osm.edificios) {
  const t = e.tags ?? {}; for (const p of e.type === 'relation' ? contornos(e) : [e.geometry.map(local)]) {
    let cerca = false; for (let i = 1; i < p.length; i++) if (aTramo(0, 0, p[i - 1], p[i]) < CERCA) { cerca = true; break; } if (cerca) continue;
    const q = anillo(p, .8); if (q.length < 3 || area(q) < 18) continue; const m = medio(q); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of q) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } for (let x = x0; x <= x1 + CEL; x += CEL) for (let z = z0; z <= z1 + CEL; z += CEL) ocupado.set(clave(Math.min(x, x1), Math.min(z, z1)), 1);
    hechos.push({ m, a: area(q), h: Math.round(t.height ? parseFloat(t.height) : t['building:levels'] ? t['building:levels'] * 3.1 : 0) || 0, col: 0, q });
  }
}
for (const [x, z, h, col] of TORRES) { const l = hechos.filter(e => !e.col && e.a > 120 && e.a < 1500).map(e => [Math.hypot(e.m[0] - x, e.m[1] - z), e]).sort((a, b) => a[0] - b[0])[0]; if (l && l[0] < 32) { l[1].h = h; l[1].col = col; } else hechos.push({ h, col, q: [[x - 9, z - 9], [x + 9, z - 9], [x + 9, z + 9], [x - 9, z + 9]] }); }
d.edificios = hechos.map(e => [e.h, e.col, ...plano(e.q)]);
// ---------- Relleno: casas sobre las calles donde el mapa todavía no tiene edificios ----------
const G = 60, red = new Map(); for (const s of tramos) { const [a, b] = s, n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 30) + 1, v = new Set(); for (let i = 0; i <= n; i++) v.add(Math.floor((a[0] + (b[0] - a[0]) * i / n) / G) + ',' + Math.floor((a[1] + (b[1] - a[1]) * i / n) / G)); for (const k of v) (red.get(k) ?? red.set(k, []).get(k)).push(s); }
const cercaDeCalle = (x, z, m) => { const i = Math.floor(x / G), j = Math.floor(z / G); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const [p, q, w] of red.get((i + a) + ',' + (j + b)) ?? []) if (aTramo(x, z, p, q) < w / 2 + m) return true; return false; };
const vetado = (x, z) => ocupado.has(clave(x, z)) || enAgua(x, z) || verdes.some(([p]) => adentro(x, z, p)) || (x > 640 && z < -770 && x < 3400) || z < -1050; // el puerto no tiene casas
for (const [a, b, w] of tramos) {
  if (w > 12) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = (b[0] - a[0]) / L, ez = (b[1] - a[1]) / L, g = Math.round(-Math.atan2(ez, ex) * 180 / Math.PI);
  for (let m = 9; m < L - 6; m += 15.5) for (const s of [-1, 1]) for (const f of [12, 31]) { const q = w / 2 + f, x = a[0] + ex * m - ez * s * q, z = a[1] + ez * m + ex * s * q, r = Math.hypot(x, z); if (r < CERCA + 20 || r > 2700 || al() < .08 || vetado(x, z) || cercaDeCalle(x, z, 8.5)) continue; ocupado.set(clave(x, z) + 'c', 1); d.casas.push(Math.round(x), Math.round(z), g); }
}
{ // las que se pisan, afuera
  const v = new Map(), l = []; for (let i = 0; i < d.casas.length; i += 3) { const x = d.casas[i], z = d.casas[i + 1], a = Math.floor(x / 14), b = Math.floor(z / 14); let choca = false; for (let p = -1; p < 2 && !choca; p++) for (let q = -1; q < 2 && !choca; q++) choca = (v.get((a + p) + ',' + (b + q)) ?? []).some(([X, Z]) => Math.hypot(X - x, Z - z) < 12); if (choca) continue; const k = a + ',' + b; (v.get(k) ?? v.set(k, []).get(k)).push([x, z]); l.push(x, z, d.casas[i + 2]); } d.casas = l;
}
// ---------- Árboles: en los parques, en el monte de la costa y en las veredas ----------
for (const [p, monte] of verdes) { const xs = p.map(q => q[0]), zs = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), n = Math.min(monte ? 700 : 260, area(p) / (monte ? 420 : 330)); for (let i = 0, k = 0; k < n && i < n * 6; i++) { const x = x0 + al() * (x1 - x0), z = z0 + al() * (z1 - z0); if (Math.hypot(x, z) > 4600 || Math.hypot(x, z) < CERCA + 10 || !adentro(x, z, p) || enAgua(x, z)) continue; k++; d.arboles.push(Math.round(x), Math.round(z)); } }
for (const [a, b, w] of tramos) { if (w > 12) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let m = 6 + al() * 20; m < L; m += 14 + al() * 26) { const s = al() < .5 ? -1 : 1, x = a[0] + (b[0] - a[0]) * m / L - (b[1] - a[1]) / L * s * (w / 2 + 2), z = a[1] + (b[1] - a[1]) * m / L + (b[0] - a[0]) / L * s * (w / 2 + 2), r = Math.hypot(x, z); if (r < CERCA + 10 || r > 1750 || enAgua(x, z)) continue; d.arboles.push(Math.round(x), Math.round(z)); } }

writeFileSync(new URL('../datos/lejos.json', import.meta.url), JSON.stringify(d));
console.log(Object.entries(d).map(([k, v]) => `${k} ${v.length} (${Math.round(JSON.stringify(v).length / 1024)} KB)`).join('\n'), '\nmuelle', d.muelle.join(','), '\ncon altura', d.edificios.filter(e => e[0]).length, 'medidas', d.edificios.filter(e => e[1]).length, 'río', d.rio.map(p => p.length / 2 + ' pts').join());
