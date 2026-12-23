// El barrio alrededor: manzanas, calles y vías de OpenStreetMap (datos/barrio.json), con sus casas,
// árboles, postes y cables. Las cuadras que miran al estadio están en cuadras.js.
import * as THREE from 'three';
import { construir, cuadras, fichaDe } from './cuadras.js';
import { plantar } from './arboles.js';
import { envejecer, hoyo } from './materia.js';
import { Obra, frente, materiales, uno } from './obra.js';
import { azar, copias, lienzo } from './planta.js';

export const barrio = new THREE.Group(); barrio.add(cuadras);
export const pisables = [];   // el suelo y las casas, para poder tocar la calle
const repetida = (w, h, f) => { const t = lienzo(w, h, f); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const asfalto = repetida(1024, 1024, (c, w, h) => { // parches, juntas de brea y grietas; el grano lo pone materia.js
  c.fillStyle = '#e2e2e2'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 7; i++) { const v = azar() < .6 ? 0 : 255; c.fillStyle = `rgba(${v},${v},${v},${.05 + azar() * .09})`; c.fillRect(azar() * w, azar() * h, 60 + azar() * 230, 50 + azar() * 150); }
  c.lineJoin = 'round'; for (let i = 0; i < 16; i++) { let x = azar() * w, y = azar() * h; const brea = i < 5; c.strokeStyle = brea ? 'rgba(12,12,14,.5)' : 'rgba(15,15,18,.32)'; c.lineWidth = brea ? 5 : 1.3; c.beginPath(); c.moveTo(x, y); const a = azar() * 6.3; for (let k = 0; k < 16; k++) c.lineTo(x += Math.cos(a) * 26 + (azar() - .5) * 34, y += Math.sin(a) * 26 + (azar() - .5) * 34); c.stroke(); }
});
const baldosa = repetida(512, 512, (c, w, h) => { c.fillStyle = '#e4e2dd'; c.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const L = w / 12, v = azar(); c.fillStyle = v < .06 ? 'rgba(70,64,56,.3)' : `rgba(0,0,0,${v * .1})`; c.fillRect(i * L, j * L, L, L); c.fillStyle = 'rgba(0,0,0,.07)'; for (let k = 1; k < 4; k++) c.fillRect(i * L + k * L / 4, j * L, 1, L); } c.fillStyle = 'rgba(40,36,30,.42)'; for (let i = 0; i < 12; i++) { c.fillRect(i * w / 12, 0, 1.6, h); c.fillRect(0, i * h / 12, w, 1.6); } });
const hierba = repetida(512, 512, (c, w, h) => { c.fillStyle = '#cfcfc4'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16000; i++) { const v = azar(); c.strokeStyle = v < .5 ? `rgba(20,30,0,${azar() * .3})` : `rgba(255,255,190,${azar() * .28})`; c.beginPath(); const x = azar() * w, y = azar() * h; c.moveTo(x, y); c.lineTo(x + (azar() - .5) * 5, y + (azar() - .5) * 9); c.stroke(); } });

const losas = repetida(1024, 1024, (c, w, h) => { // paños de hormigón con sus juntas
  const n = 4, L = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 205 + azar() * 40; c.fillStyle = `rgb(${v},${v},${v - 4})`; c.fillRect(i * L, j * L, L, L); }
  c.fillStyle = 'rgba(45,43,40,.55)'; for (let i = 0; i < n; i++) { c.fillRect(i * L, 0, 3, h); c.fillRect(0, i * L, w, 3); }
  c.strokeStyle = 'rgba(40,38,36,.35)'; for (let i = 0; i < 9; i++) { let x = azar() * w, y = azar() * h; const a = azar() * 6.3; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 9; k++) c.lineTo(x += Math.cos(a) * 18 + (azar() - .5) * 26, y += Math.sin(a) * 18 + (azar() - .5) * 26); c.stroke(); }
  for (let i = 0; i < 14; i++) { const x = azar() * w, y = azar() * h, r = 12 + azar() * 40, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(40,36,32,.28)'); g.addColorStop(1, 'rgba(40,36,32,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
});
const balasto = repetida(512, 512, (c, w, h) => { c.fillStyle = '#8f8a82'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 90 + azar() * 160; c.fillStyle = `rgb(${v},${v * .97},${v * .92})`; c.beginPath(); c.ellipse(azar() * w, azar() * h, 2 + azar() * 4, 1.5 + azar() * 3, azar() * 3, 0, 7); c.fill(); } });
// Los pisos van uno encima de otro en orden de dibujo, sin escribir profundidad: así no titilan de lejos.
const capa = (g, color, orden, map) => { const o = new THREE.Mesh(g, envejecer(new THREE.MeshStandardMaterial({ color, map: map ?? null, roughness: orden === 9 && !map ? .75 : .96, depthWrite: false, side: THREE.DoubleSide }), { mugre: orden === 9 ? .55 : .42, relieve: orden === 9 ? .3 : 1.1 })); o.renderOrder = -20 + orden; o.receiveShadow = true; barrio.add(o); return o; };
const piso = (pos, e = 8) => { const g = new THREE.BufferGeometry(), n = new Float32Array(pos.length), uv = []; for (let i = 0; i < pos.length; i += 3) { n[i + 1] = 1; uv.push(pos[i] / e, pos[i + 2] / e); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; };
const pares = l => { const p = []; for (let i = 0; i < l.length; i += 2) p.push(new THREE.Vector2(l[i], l[i + 1])); return p; };
const arriba = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0 ? [a, b, c] : [a, c, b];
function poligonos(lista, e) { const pos = []; for (const l of lista) { const p = pares(l); for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(p, [])) for (const q of arriba(p[a], p[b], p[c])) pos.push(q.x, 0, q.y); } return piso(pos, e); }
const rect = (x0, z0, x1, z1) => [x0, z0, x1, z0, x1, z1, x0, z1];
function cintas(lista, e, puntas = true) {
  const pos = [];
  for (const [w, ...l] of lista) {
    const p = pares(l), r = w / 2;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i], b = p[i + 1], d = b.clone().sub(a), q = d.length(); if (!q) continue;
      const nx = -d.y / q * r, nz = d.x / q * r, A = [a.x + nx, 0, a.y + nz], B = [a.x - nx, 0, a.y - nz], C = [b.x + nx, 0, b.y + nz], D = [b.x - nx, 0, b.y - nz];
      pos.push(...A, ...C, ...B, ...B, ...C, ...D);
    }
    if (puntas) for (const c of p) for (let i = 0; i < 10; i++) { const t = i * Math.PI / 5, u = t + Math.PI / 5; pos.push(c.x, 0, c.y, c.x + Math.cos(u) * r, 0, c.y + Math.sin(u) * r, c.x + Math.cos(t) * r, 0, c.y + Math.sin(t) * r); }
  }
  return piso(pos, e);
}
// Un piso invisible que sí escribe profundidad, para las sombras de contacto
{ const o = new THREE.Mesh(new THREE.CircleGeometry(2600, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ colorWrite: false, vertexShader: 'varying vec3 v; void main() { vec4 p = modelMatrix * vec4(position, 1.); v = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: `varying vec3 v; void main() { ${hoyo('v')} gl_FragColor = vec4(0.); }` })); o.position.y = -.01; o.renderOrder = -5; barrio.add(o); }
pisables.push(capa(new THREE.CircleGeometry(2600, 64).rotateX(-Math.PI / 2), '#8b8a82', 0));

// ---------- Casas ----------
const mats = materiales();
const mFarol = new THREE.MeshStandardMaterial({ color: '#e9ebe6', emissive: '#ffd9a0', emissiveIntensity: 0 }), charcos = new THREE.Group();
const uNoche = { value: 0 };
export const luzCasas = v => { uNoche.value = v > .5 ? 1 : 0; mats.luz.emissiveIntensity = v * 1.6; mats.vidriera.emissiveIntensity = v * .9; mFarol.emissiveIntensity = v * 4; charcos.visible = v > .5; };

const COLOR = { muro: ['#d8d0c0', '#cbbfa9', '#e0d8c8', '#b7b1a6', '#c7ae86', '#a3adb3', '#bd9474', '#96a7b0', '#d2bf8c', '#bbb3a5', '#ddd6ca', '#a09d96', '#b28468', '#8ba693', '#c9b6a4', '#d9cdb0'], chapa: ['#3f77a8', '#c9a23a', '#a9503e', '#5c8f73', '#8f979c', '#c77f45', '#4b8f9a', '#b9b6a8'], carp: ['#e6e3da', '#3d4a3f', '#5b3d28', '#2f3f57', '#d9d3c2', '#7a7d7f'] };
const veces = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// Una ficha al azar, entre los tipos que se ven en el barrio
function fichaAlAzar(W, h, detalle) {
  const n = Math.max(1, Math.round(W / 3.5)), pisos = h < 5.4 ? 0 : h < 9 ? 1 : 2, tipo = azar(), muro = uno(COLOR.muro), auto = Math.floor(azar() * n), pta = (auto + 1) % n, s = { h, detalle, muro, hoja: uno(COLOR.carp), balaustre: uno(['#23272a', '#2f3a33', '#3a3f45', '#d8d5cc']) };
  if (tipo < .4) { // italiana: aberturas altas, molduras y cornisa
    const v = azar() < .5 ? 'arco' : 'ventana', c = uno(['#e4ddcd', '#cfc5b2', muro]);
    return { ...s, base: azar() < .4 ? uno(COLOR.muro) : muro, marco: c, cornisa: c, zocalo: uno(['#8d8578', '#77736b', '#6d6a6e']), pb: veces(n, i => i === pta ? 'puerta' : i === auto && azar() < .08 ? 'vidriera' : v), pisos: veces(pisos, () => veces(n, () => v === 'arco' ? 'arco' : azar() < .5 ? 'persiana' : 'ventana')), balcon: veces(n, i => i).filter(() => azar() < .6), reja: azar() < .5 };
  }
  if (tipo < .56) return { ...s, capa: 'chapa', muro: uno(COLOR.chapa), base: azar() < .5 ? uno(COLOR.chapa) : undefined, marco: uno(['#e8e2d0', '#d8b13d', '#34507c', '#7e3a30']), alero: '#7d8387', pb: veces(n, i => i === pta ? 'puerta' : i === auto ? 'chapon' : 'ventana'), pisos: veces(pisos, () => veces(n, () => azar() < .4 ? 'persiana' : 'ventana')), corrido: azar() < .35 };
  const l = tipo < .72; // racional: garaje, persianas de enrollar, a veces ladrillo a la vista
  return { ...s, capa: l ? 'ladrillo' : 'muro', muro: l ? uno(['#ffffff', '#efe4da', '#e2d8d0']) : muro, marco: uno(['#cbc7bd', '#dedad0', '#a9a69e']), cornisa: azar() < .45 ? '#bdb8ac' : undefined, pb: veces(n, i => i === auto ? uno(['porton', 'chapon', 'porton']) : i === pta ? 'puerta' : 'ventana'), pisos: veces(pisos, () => veces(n, () => 'ventana')), corrido: azar() < .4, balcon: azar() < .5 ? [0] : [], reja: azar() < .75 };
}

export async function levantar() {
  const r = await fetch('datos/barrio.json'); if (!r.ok) throw new Error(r.status);
  const d = await r.json();
  capa(poligonos(d.verdes), '#7f9a55', 2, hierba);
  capa(cintas(d.calles.map(([w, ...l]) => [w + 9, ...l]), 5), '#a19f99', 3, baldosa);
  capa(cintas(d.calles.map(([w, ...l]) => [w + .5, ...l])), '#bab8b1', 3.5);          // cordón
  capa(cintas(d.calles), '#5f6268', 4, asfalto);
  capa(poligonos([rect(-100, -44, 92, 77.5)]), '#98989a', 4.5, losas); // el piso contra el estadio
  capa(poligonos([[-128, -44.5, -97, -44.5, -99, 50, -88, 66, -66, 77, 94, 77, 94, 100, -128, 100]]), '#98989a', 5, losas);   // la explanada
  capa(poligonos([rect(91, -45, 97, 77), rect(-98, -45.4, 97, -43)], 5), '#8e9099', 5, baldosa);
  capa(poligonos([rect(-150, 28, -112, 64), rect(-150, -40, -120, -20)]), '#6f9a43', 6, hierba);
  capa(cintas(d.vias.map(l => [4.6, ...l])), '#a0968c', 6, balasto);
  { // durmientes y rieles
    const s = [], rieles = [];
    for (const l of d.vias) { const p = pares(l); for (let i = 0; i < p.length - 1; i++) { const e = p[i + 1].clone().sub(p[i]), q = e.length(); if (!q) continue; e.divideScalar(q); for (const t of [-.84, .84]) rieles.push([.1, p[i].x - e.y * t, p[i].y + e.x * t, p[i + 1].x - e.y * t, p[i + 1].y + e.x * t]); for (let m = 0; m < q; m += .75) { const x = p[i].x + e.x * m, z = p[i].y + e.y * m; if (Math.abs(x) < 220 && Math.abs(x - 101) > 5) s.push([.24, x - e.y * 1.3, z + e.x * 1.3, x + e.y * 1.3, z - e.x * 1.3]); } } }
    capa(cintas(s, 8, false), '#5b4c40', 7); capa(cintas(rieles, 8, false), '#b9bcc0', 8);
  }
  capa(poligonos(d.canchas), '#6c9a45', 8, hierba); capa(poligonos(d.agua.map(l => { const p = pares(l), c = p.reduce((s, q) => s.add(q), new THREE.Vector2()).divideScalar(p.length); return p.flatMap(q => [c.x + (q.x - c.x) * 1.12, c.y + (q.y - c.y) * 1.12]); })), '#d5d2c8', 8.5); capa(poligonos(d.agua), '#2f9fd6', 9);
  // pintura: sendas, línea de Brandsen y cordones amarillos
  const cebra = [], senda = (x, z, largo, eje) => { for (let k = -largo / 2 + .4; k < largo / 2; k += 1.05) cebra.push(eje === 'x' ? rect(x + k, z - 1.6, x + k + .5, z + 1.6) : rect(x - 1.6, z + k, x + 1.6, z + k + .5)); };
  senda(101, 50.5, 8, 'x'); senda(101, -42.5, 8, 'x'); senda(101, 72.5, 8, 'x'); senda(94.5, -49, 8, 'z'); senda(108, 53, 8, 'z'); senda(101, -56, 8, 'x'); senda(6.6, -49, 8, 'z'); senda(-6.6, -49, 8, 'z'); senda(0, -56, 8, 'x'); senda(-93.5, -49, 8, 'z'); senda(-100.5, -56.5, 8, 'x');
  for (let z = -36; z < 46; z += 4) cebra.push(rect(100.93, z, 101.07, z + 2));
  cebra.push(rect(97.2, 48, 104.8, 48.4));
  capa(poligonos(cebra), '#d9dad8', 9);
  capa(poligonos([rect(96.6, -40, 96.95, 74), rect(105.1, -40, 105.4, 47), rect(105.1, 59, 105.4, 80), rect(-92, -45.3, -60, -45)]), '#d9a72a', 9);

  // ---------- Casas ----------
  const TECHO = ['#c2c1bb', '#9a5b47', '#adafb0', '#87584a', '#98968f', '#8b8d90', '#aaa79f', '#a08f80', '#7d8184', '#b9b5ab', '#7b5144', '#8f8b82'];
  const tramos = []; for (const [w, ...l] of d.calles) { const p = pares(l); for (let i = 0; i < p.length - 1; i++) tramos.push([p[i], p[i + 1], w / 2 + 6.5]); }
  const aLaCalle = (a, b) => { // ¿esta pared da a una calle? las demás son medianeras ciegas
    const mx = (a.x + b.x) / 2, mz = (a.y + b.y) / 2, lx = b.x - a.x, lz = b.y - a.y, L = Math.hypot(lx, lz); if (L < 2.5) return false;
    return tramos.some(([p, q, m]) => { const ex = q.x - p.x, ez = q.y - p.y, E = ex * ex + ez * ez; if (!E) return false; const t = Math.max(0, Math.min(1, ((mx - p.x) * ex + (mz - p.y) * ez) / E)), dx = mx - p.x - ex * t, dz = mz - p.y - ez * t; return dx * dx + dz * dz < m * m && Math.abs(lx * ex + lz * ez) / (L * Math.sqrt(E)) > .8; });
  };
  const obra = new Obra(), techos = { pos: [], col: [], uv: [] }, tanques = [], bultos = [], c = new THREE.Color(); construir(obra);
  for (const [alto, ...l] of d.edificios) {
    const p = pares(l); if (THREE.ShapeUtils.area(p) > 0) p.reverse(); // así la calle queda siempre del mismo lado
    const area = Math.abs(THREE.ShapeUtils.area(p)), ficha = fichaDe(p), cx = p.reduce((s, q) => s + q.x, 0) / p.length, cz = p.reduce((s, q) => s + q.y, 0) / p.length, lejos = Math.hypot(cx, cz), detalle = lejos < 185;
    const hotel = cx > 48 && cx < 90 && cz > 105 && cz < 140, galpon = !hotel && area > 700;
    const h = ficha ? ficha.h : hotel ? 20.5 : alto || (galpon ? 6.5 + azar() * 2.5 : lejos > 210 && azar() < .035 ? 13 + azar() * 14 : uno([3.9, 4.5, 4.8, 6.9, 7.2, 7.5, 8]) + azar() * .8), torre = h > 12.5;
    const claro = torre ? uno(['#d9d5cc', '#c9c1b2', '#d3c5b0']) : ficha ? ficha.muro : uno(COLOR.muro), ciega = !torre && !ficha && azar() < .3 ? 'ladrillo' : 'muro', tEdif = p.map((q, i) => { const r = p[(i + 1) % p.length]; return Math.hypot(q.x - r.x, q.y - r.y); }), W = Math.max(...tEdif);
    let modelo = null;
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], w = tEdif[i]; if (w < .05) continue; const F = frente(a.x, a.y, b.x, b.y), m = w / 2; obra.en(F);
      if (ficha && (ficha.lado === 'x' ? F.nx < -.8 && F.x < ficha.f + 2.5 : F.nz > .8 && F.z > ficha.f - 2.5)) continue; // ese frente ya está hecho a mano
      if (torre) {
        const n = Math.max(1, Math.round(w / 3.7)), pisos = Math.round(h / 3.1), ph = h / pisos, v = w / n, s = { detalle: hotel, hoja: hotel ? '#2c3035' : '#c9c7c0', marco: claro };
        for (let k = 0; k < pisos; k++) { obra.pared('muro', -m, m, k * ph, (k + 1) * ph, hotel ? '#8b8a86' : claro, w < 2 ? [] : veces(n, j => obra.vano(hotel || j % 3 ? 'ventanal' : 'ventana', -m + (j + .5) * v, k * ph, v, ph + .25, { ...s, detalle: false })).flat()); if (w > 4 && (hotel || i % 2 === 0) && k) { obra.caja('muro', -m, m, k * ph - .12, k * ph + .1, 0, hotel ? 1.25 : .7, hotel ? '#c9c7c1' : claro); if (hotel) { obra.plano('vidrio', -m, m, k * ph + .1, k * ph + 1.05, 1.2, '#56646d'); obra.caja('liso', -m, m, k * ph + 1.05, k * ph + 1.1, 1.17, 1.23, '#3a3e42'); } } }
        continue;
      }
      if (ficha || galpon || !aLaCalle(a, b)) { obra.plano(ciega, -m, m, 0, h, 0, ficha ? ficha.muro : ciega === 'ladrillo' ? '#ffffff' : claro); if (detalle) obra.caja('muro', -m, m, h, h + .06, -.2, .03, '#b3aea3'); continue; }
      const s = fichaAlAzar(w, h, detalle); modelo ??= s; obra.fachada(F, { ...s, capa: modelo.capa, muro: modelo.muro, base: modelo.base, marco: modelo.marco, cornisa: modelo.cornisa, hoja: modelo.hoja, zocalo: modelo.zocalo, alero: modelo.alero });
    }
    const y = h - (torre || galpon ? .1 : .55); c.set(hotel ? '#8d8f90' : galpon ? uno(['#a3a29d', '#8d9196', '#b5b2aa']) : uno(TECHO)); // la terraza queda por debajo del parapeto
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(p, [])) for (const q of arriba(p[i], p[j], p[k])) { techos.pos.push(q.x, y, q.y); techos.uv.push(q.x / 7, q.y / 7); techos.col.push(c.r, c.g, c.b); }
    if (!galpon && area > 45) {
      if (azar() < .6) { const t = .5 + azar() * .2, col = uno(['#33508c', '#c9c7c0', '#8f8f8b', '#2f3236']); for (const s of [-.5, .5]) bultos.push({ x: cx + s, y: y + .6, z: cz, sx: .15, sy: 1.2, sz: 1.1, color: '#a29d93' }); tanques.push({ x: cx, y: y + 1.85, z: cz, sx: t, sy: 1.3, sz: t, color: col }); }
      if (azar() < .5) { const g = Math.atan2(p[1].x - p[0].x, p[1].y - p[0].y); bultos.push({ x: cx + 2, y: y + 1.2, z: cz + 1, giro: g, sx: 2.6, sy: 2.4, sz: 2.4, color: uno(COLOR.muro) }, { x: cx + 2, y: y + 2.45, z: cz + 1, giro: g, sx: 2.9, sy: .12, sz: 2.7, color: '#a8a49a' }); }
      if (detalle) for (let k = 0; k < 3; k++) if (azar() < .6) { const q = uno(p), f = .35 + azar() * .4; bultos.push({ x: cx + (q.x - cx) * f, y: y + .35, z: cz + (q.y - cz) * f, giro: azar() * 3, sx: .5 + azar() * .5, sy: .7, sz: .4 + azar() * .4, color: uno(['#d5d4cd', '#9b978d', '#7b7f82']) }); }
    }
    if (hotel) bultos.push({ x: 70, y: h + .15, z: 120, sx: 9, sy: .3, sz: 4, color: '#54b7dc' }, { x: 58, y: h + 1.5, z: 126, sx: 8, sy: 3, sz: 7, color: '#3a3f45' });
  }
  { const h = obra.levantar(barrio, mats); for (const k of ['muro', 'ladrillo', 'chapa']) if (h[k]) pisables.push(h[k]); }
  { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(techos.pos, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(techos.uv, 2)); b.setAttribute('color', new THREE.Float32BufferAttribute(techos.col, 3)); b.computeVertexNormals(); const o = new THREE.Mesh(b, envejecer(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, side: THREE.DoubleSide }), { mugre: 1, relieve: .7, escala: .7 })); o.castShadow = o.receiveShadow = true; barrio.add(o); pisables.push(o); }
  const blanco = () => envejecer(new THREE.MeshStandardMaterial({ color: '#fff', roughness: .85 }), { mugre: .4, chorreo: .4, base: 0, relieve: .4 });
  for (const [g, l] of [[new THREE.CylinderGeometry(1, 1, 1, 16), tanques], [new THREE.BoxGeometry(1, 1, 1), bultos]]) { const o = copias(g, blanco(), l); o.castShadow = o.receiveShadow = true; barrio.add(o); }

  { // cordones de granito, cortados en las bocacalles
    const piedras = [], calles = d.calles.map(([w, ...l]) => [w, pares(l)]), dentro = (x, z, yo) => calles.some(([w, p], k) => k !== yo && p.some((a, i) => { const b = p[i + 1]; if (!b) return false; const ex = b.x - a.x, ez = b.y - a.y, E = ex * ex + ez * ez, t = Math.max(0, Math.min(1, ((x - a.x) * ex + (z - a.y) * ez) / E)); return Math.hypot(x - a.x - ex * t, z - a.y - ez * t) < w / 2 + .1; }));
    calles.forEach(([w, p], yo) => { for (let i = 0; i < p.length - 1; i++) { const e = p[i + 1].clone().sub(p[i]), q = e.length(); if (!q) continue; e.divideScalar(q); for (let m = .75; m < q; m += 1.5) for (const s of [-1, 1]) { const x = p[i].x + e.x * m - e.y * s * (w / 2 + .09), z = p[i].y + e.y * m + e.x * s * (w / 2 + .09); if (Math.hypot(x, z) > 210 || dentro(x, z, yo)) continue; const oro = x > 90 && x < 112 && Math.abs(z) < 82; piedras.push({ x, y: .035, z, giro: -Math.atan2(e.y, e.x), sx: 1.48, sy: .1, sz: .2, color: oro ? '#d3a52c' : uno(['#a9a69f', '#9b9993', '#b4b1a9']) }); } } });
    const o = copias(new THREE.BoxGeometry(1, 1, 1), blanco(), piedras); o.castShadow = o.receiveShadow = true; barrio.add(o);
  }

  horizonte();

  // ---------- Árboles ----------
  const a = [], libre = (x, z) => (x < -100 || x > 96.8 || z < -45.5 || z > 100);
  for (let i = 0; i < d.arboles.length; i += 2) a.push([d.arboles[i], d.arboles[i + 1]]);
  for (const [w, ...l] of d.calles) if (w === 8) { const p = pares(l); for (let i = 0; i < p.length - 1; i++) { const e = p[i + 1].clone().sub(p[i]), q = e.length(); e.divideScalar(q); for (let m = 9; m < q - 9; m += 8 + azar() * 9) { const s = azar() < .5 ? -1 : 1, x = p[i].x + e.x * m - e.y * s * (w / 2 + 1.1), z = p[i].y + e.y * m + e.x * s * (w / 2 + 1.1); if (libre(x, z)) a.push([x, z]); } } }
  a.push([-118, 12, 1.9], [-110, 40], [-132, 66, 1.5], [106.3, 91, 1.7], [97, 96, 1.6], [106.2, 34], [106.2, -13], [106.3, 27]);
  barrio.add(plantar(a));

  // ---------- Postes, cables y faroles ----------
  const postes = [], brazos = [], cables = [], cabezas = [];
  const linea = pts => { pts.forEach(([x, z]) => { postes.push({ x, y: 4.2, z, sx: 1, sy: 8.4 }); for (const y of [7.62, 6.2]) brazos.push({ x, y, z, giro: .785, sx: .9, sy: .09, sz: .09, color: '#5b4c3d' }); }); for (let i = 0; i < pts.length - 1; i++) for (const [y, dx] of [[7.7, 0], [7.4, .18], [7.1, -.15], [6.3, .1], [6.1, 0]]) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], q = (t, s = .55 + (y * 7 % 1) * .35) => [x0 + (x1 - x0) * t + dx, y - s * 4 * t * (1 - t), z0 + (z1 - z0) * t + dx]; for (let k = 0; k < 8; k++) cables.push(...q(k / 8), ...q((k + 1) / 8)); } };
  linea([[106, -40], [106, -17], [106, 5], [106.1, 26], [106.2, 45], [106.2, 64], [106.2, 84]]); linea([[-92, -53.4], [-68, -53.4], [-44, -53.3], [-14, -53.4], [14, -53.3], [40, -53], [66, -53.2], [92, -53.4]]);
  linea([[106.2, 45], [96.2, 57]]); linea([[-95.5, -53.8], [-96, -82], [-96, -114]]); linea([[4.8, -60], [4.8, -88], [4.8, -116]]);
  for (const [x, z, g] of [[105.8, -28, Math.PI], [105.8, 15, Math.PI], [105.8, 57.5, Math.PI], [-80, -52.8, -Math.PI / 2], [-28, -52.8, -Math.PI / 2], [28, -52.8, -Math.PI / 2], [80, -52.8, -Math.PI / 2], [92, 84, 0], [40, 98, Math.PI / 2], [-40, 98, Math.PI / 2]]) { postes.push({ x, y: 4.5, z, sx: .6, sy: 9, color: '#9aa1a8' }); brazos.push({ x: x + Math.cos(g) * 1.1, y: 9, z: z - Math.sin(g) * 1.1, giro: g, sx: 2.4, sy: .1, sz: .1, color: '#9aa1a8' }); cabezas.push({ x: x + Math.cos(g) * 2.3, y: 8.95, z: z - Math.sin(g) * 2.3, giro: g, sx: .8, sy: .14, sz: .3 }); }
  { const o = copias(new THREE.CylinderGeometry(.1, .15, 1, 7), blanco(), postes.map(p => ({ color: '#6b5946', ...p }))); o.castShadow = true; barrio.add(o, copias(new THREE.BoxGeometry(1, 1, 1), blanco(), brazos)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(cables, 3)); barrio.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#23252a' }))); }

  { // la luz de cada farol en el piso, solo de noche
    const luz = lienzo(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,196,120,.5)'); g.addColorStop(.45, 'rgba(255,180,100,.2)'); g.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
    const o = copias(new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: luz, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), cabezas.map(p => ({ x: p.x, y: .03, z: p.z }))); charcos.add(o); charcos.visible = false;
    barrio.add(copias(new THREE.BoxGeometry(1, 1, 1), mFarol, cabezas), charcos);
  }
}

// El horizonte: manzanas simples, torres y arboledas hasta donde tapa la bruma. Inventado, para que la ciudad no se corte.
function horizonte() {
  const casas = [], torres = [], copas = [], G = .464, cs = Math.cos(G), sn = Math.sin(G), M = 104, N = 13, TE = ['#c2c1bb', '#9a5b47', '#adafb0', '#87584a', '#98968f', '#aaa79f', '#a08f80', '#b9b5ab', '#d6d3ca', '#c9c4b8'], TO = ['#d9d5cc', '#c9c1b2', '#d3c5b0', '#bfc4c8', '#a8674f', '#e4e1d9', '#b7b1a6'];
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
    const X = (i * cs - j * sn) * M, Z = (i * sn + j * cs) * M, r = Math.hypot(X, Z); if (Math.max(Math.abs(X), Math.abs(Z)) < 470 || r > 1340) continue; const verde = azar() < .05, centro = .1 + .3 * Math.max(0, (-X - Z * .4) / r) + (r > 800 ? .12 : 0);
    for (let p = 0; p < 4; p++) for (let q = 0; q < 4; q++) {
      const a = (p - 1.5) * 22 + (azar() - .5) * 3, b = (q - 1.5) * 22 + (azar() - .5) * 3, x = X + a * cs - b * sn, z = Z + a * sn + b * cs; if (Math.max(Math.abs(x), Math.abs(z)) < 462) continue;
      if (verde || azar() < .1) { copas.push({ x, y: 4.5, z, giro: azar() * 6, sx: 6 + azar() * 5, sy: 4.5 + azar() * 3, sz: 6 + azar() * 5, color: uno(['#4d6b35', '#5b7a3c', '#3f5c2e', '#688445']) }); if (verde) continue; }
      if (azar() < centro * .42) { const h = 14 + azar() ** 2 * 46; torres.push({ x, y: h / 2, z, giro: -G, sx: 13 + azar() * 7, sy: h, sz: 12 + azar() * 9, color: uno(TO) }); }
      else for (const s of [-5.4, 5.4]) { const h = 3.6 + azar() * (azar() < .3 ? 8 : 4); casas.push({ x: x + s * cs, y: h / 2, z: z + s * sn, giro: -G, sx: 9.5 + azar(), sy: h, sz: 15 + azar() * 6, color: uno(TE) }); }
    }
  }
  const caja = new THREE.BoxGeometry(1, 1, 1), piel = n => { const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .9 }); m.onBeforeCompile = s => { // ventanas por posición, algunas encendidas de noche
    s.uniforms.uNoche = uNoche; s.vertexShader = 'varying vec3 vL, vQ;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvL = vec3(position.x * length(instanceMatrix[0].xyz), (instanceMatrix * vec4(transformed, 1.)).y, position.z * length(instanceMatrix[2].xyz)); vQ = vec3(abs(normal.x), normal.y, instanceMatrix[3].x);');
    s.fragmentShader = 'varying vec3 vL, vQ; uniform float uNoche;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float ven = 0.; vec2 cel = vec2((vQ.x > .5 ? vL.z : vL.x) / ${n ? '2.7' : '3.4'} + .5, vL.y / 3.05), fr = fract(cel); if (abs(vQ.y) < .5) { ven = step(.2, fr.x) * step(fr.x, .8) * step(.28, fr.y) * step(fr.y, .82); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.1, .13, .17), ven * .72); }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .72, .4) * ven * uNoche * .9 * step(.66, fract(sin(dot(floor(cel) + floor(vQ.z), vec2(12.99, 78.23))) * 43758.5));'); }; m.customProgramCacheKey = () => 'horizonte' + n; return m; };
  barrio.add(copias(caja, piel(0), casas), copias(caja, piel(1), torres), copias(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#fff', roughness: 1, flatShading: true }), copas));
}
