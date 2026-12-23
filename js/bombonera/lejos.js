// Lo que se ve desde el aire más allá del barrio: el Riachuelo, los puentes, el puerto con sus contenedores,
// los tanques de Dock Sud y el río. Formas de OpenStreetMap (datos/lejos.json); colores y alturas, a ojo sobre fotos.
import * as THREE from 'three';
import { envejecer } from './materia.js';
import { lienzo } from './planta.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
let semilla = 4211; const al = () => (semilla = semilla * 16807 % 2147483647) / 2147483647, de = l => l[Math.floor(al() * l.length)]; // sorteo propio: el del barrio no se corre
const TECHO = ['#c9c8c2', '#b9b7b0', '#a7a59f', '#d6d4cd', '#8f8d88', '#9c6a55', '#8a5547', '#b3aca0', '#c3bdb0', '#7d7c7a', '#cfccc4', '#a69e92'], MURO = ['#d9d5cc', '#c9c1b2', '#d3c5b0', '#bfc4c8', '#e4e1d9', '#b7b1a6', '#c4b49a', '#a8887a'], MEDIDO = [null, '#e6dcc0', '#e9e7e1', '#6f757b', '#a5563f'];
const COPA = ['#4f5f3a', '#5d6a41', '#475634', '#6a6f48', '#556b38'];

// Lo que se puede tocar y pisar de acá, y si un punto cae en el agua: lo usan main.js y suelo.js
export const lejanos = []; export let mojada = () => false;

// Ventanas dibujadas por posición: `vV` son los metros a lo largo y hacia arriba de la pared
const VENTANAS = `
  if (vV.x > -900.) { vec2 cel = vec2(vV.x / 3.1 + .5, vV.y / 3.05), fr = fract(cel), an = fwidth(cel); float ven = step(.2, fr.x) * step(fr.x, .8) * step(.28, fr.y) * step(fr.y, .82); ven = mix(ven, .32, smoothstep(.25, .8, max(an.x, an.y)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.1, .13, .17), ven * .7); prendida = vec3(1., .72, .4) * ven * uNoche * .9 * step(.66, fract(sin(dot(floor(cel) + floor(vV.z), vec2(12.99, 78.23))) * 43758.5)); }`;
function piel(uNoche, copiada) {
  const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .9, vertexColors: !copiada, side: copiada ? THREE.FrontSide : THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.uniforms.uNoche = uNoche; s.vertexShader = (copiada ? '' : 'attribute vec3 pared;\n') + 'varying vec3 vV;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' + (copiada ? 'vV = vec3(abs(normal.y) > .5 ? -999. : abs(normal.x) > .5 ? position.z * length(instanceMatrix[2].xyz) : position.x * length(instanceMatrix[0].xyz), (instanceMatrix * vec4(transformed, 1.)).y, instanceMatrix[3].x);' : 'vV = pared;'));
    s.fragmentShader = 'varying vec3 vV; uniform float uNoche; vec3 prendida = vec3(0.);\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + VENTANAS).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += prendida;');
  };
  m.customProgramCacheKey = () => 'lejos' + !!copiada; return m;
}

const arriba = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0; // si el triángulo mira al cielo
export function lejos(d, { grupo, capa, poligonos, cintas, pares, uNoche, chico }) {
  const aguas = [...d.agua, ...d.rio].map(pares), adentro = (x, z, p) => { let s = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > z) !== (p[j].y > z) && x < (p[j].x - p[i].x) * (z - p[i].y) / (p[j].y - p[i].y) + p[i].x) s = !s; return s; }, mojado = (x, z) => aguas.some(p => adentro(x, z, p)); mojada = mojado;
  const cajas = [], o = new THREE.Object3D(), tinta = new THREE.Color();
  const caja = (x, y, z, sx, sy, sz, giro, color) => { o.position.set(x, y, z); o.rotation.set(0, giro, 0); o.scale.set(sx, sy, sz); o.updateMatrix(); cajas.push([o.matrix.clone(), color]); };
  const barra = (p, q, g, color) => { o.position.copy(p).lerp(q, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()); o.scale.set(g, p.distanceTo(q), g); o.updateMatrix(); cajas.push([o.matrix.clone(), color]); };
  const instancias = (geo, mat, l) => { const m = new THREE.InstancedMesh(geo, mat, l.length); l.forEach(([k, c], i) => { m.setMatrixAt(i, k); m.setColorAt(i, tinta.set(c)); }); m.computeBoundingSphere(); grupo.add(m); return m; }, firme = m => { m.userData.choca = true; lejanos.push(m); };
  const mate = x => new THREE.MeshStandardMaterial({ color: '#fff', roughness: .85, ...x }), CUBO = new THREE.BoxGeometry(1, 1, 1);

  // ---------- El suelo ----------
  { // bien lejos la ciudad es un dibujo: techos y calles que se repiten
    const T = 1024, N = 2, t = lienzo(T, T, (c, w) => { c.fillStyle = '#77756f'; c.fillRect(0, 0, w, w); const L = w / N; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const m = 34; c.fillStyle = '#8c8a83'; c.fillRect(i * L + m, j * L + m, L - 2 * m, L - 2 * m); for (let k = 0; k < 150; k++) { const a = 26 + al() * 48, b = 22 + al() * 44, x = i * L + m + al() * (L - 2 * m - a), y = j * L + m + al() * (L - 2 * m - b); c.fillStyle = 'rgba(30,28,26,.35)'; c.fillRect(x + 4, y + 5, a, b); c.fillStyle = de(TECHO); c.fillRect(x, y, a, b); } for (let k = 0; k < 26; k++) { const x = i * L + (al() < .5 ? m * .8 : al() * L), y = j * L + al() * L, r = 9 + al() * 12; c.fillStyle = de(COPA); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; const g = new THREE.RingGeometry(2350, 14000, 72, 3).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv, cs = Math.cos(.464), sn = Math.sin(.464); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); uv.setXY(i, (x * cs + z * sn) / 208, (z * cs - x * sn) / 208); }
    capa(g, '#d6d4cf', .2, t);
  }
  const COSTA = [700, -3600, 9000, -7000, 9000, -1500, 4500, -1500, 2300, -1620, 1400, -1900, 700, -2300];
  capa(poligonos([COSTA, [-6500, -4200, 300, -4200, 300, -2000, -400, -1900, -1500, -1900, -6500, -2700]]), '#5a6644', .3);
  capa(poligonos([[540, -1900, 1500, -1900, 1500, -1480, 540, -1500], [1900, -2750, 4450, -2850, 4450, -1450, 1900, -1450]]), '#938e83', .35);
  capa(poligonos(d.verdes), '#647345', .5);
  capa(cintas(d.calles.map(([w, ...l]) => [w + 5, ...l]), 8, false), '#8f8d88', .8); capa(cintas(d.calles, 8, false), '#66676a', 1);
  capa(cintas(d.vias.map(l => [4.4, ...l]), 8, false), '#857d74', 1.1); capa(poligonos(d.canchas), '#5f8a41', 1.2);
  const zM = x => { const m = d.muelle; let i = 0; while (i < m.length - 4 && m[i + 2] < x) i += 2; return m[i + 1] + (m[i + 3] - m[i + 1]) * Math.max(0, Math.min(1, (x - m[i]) / (m[i + 2] - m[i]))); };
  { const a = [], b = []; for (let x = 800; x <= 2300; x += 100) { a.push(x, zM(x)); b.unshift(x, zM(x) + 235); } capa(poligonos([[...a, ...b]]), '#8d8b86', 1.25); }
  for (const [l, color, liso] of [[d.agua, '#5f7076', .24], [d.rio, '#77807f', .3]]) { // el agua: quieta, refleja el cielo
    const m = new THREE.Mesh(poligonos(l), envejecer(new THREE.MeshStandardMaterial({ color, roughness: liso, depthWrite: false, side: THREE.DoubleSide }), { mugre: .16, relieve: .16, escala: 5 })); m.renderOrder = -20 + 1.4; grupo.add(m);
  }

  // ---------- Los edificios del mapa ----------
  const g = { p: [], n: [], c: [], v: [], i: [] }, rgb = c => { tinta.set(c); return [tinta.r, tinta.g, tinta.b]; };
  for (const [alto, medido, ...l] of d.edificios) {
    const p = pares(l); if (THREE.ShapeUtils.area(p) > 0) p.reverse(); const area = Math.abs(THREE.ShapeUtils.area(p)), cx = p.reduce((s, q) => s + q.x, 0) / p.length, cz = p.reduce((s, q) => s + q.y, 0) / p.length, r = Math.hypot(cx, cz), galpon = area > 900 && !alto;
    const h = alto || (galpon ? 7 + al() * 4 : al() < .035 ? 13 + al() * 13 : 3.7 + al() * 4.6), torre = h > 12, muro = rgb(MEDIDO[medido] ?? (galpon ? de(['#b9b5ab', '#a49d92', '#9a7565']) : de(MURO))), techo = rgb(torre ? de(['#bdbab2', '#a7a49c', '#cfccc4']) : de(TECHO));
    for (let i = 0, m = al() * 40; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], w = a.distanceTo(b); if (w < .3) continue; const nx = -(b.y - a.y) / w, nz = (b.x - a.x) / w, k = g.p.length / 3, ciega = galpon || w < 4 || !torre && al() < .45, luz = .9 + al() * .1;
      g.p.push(a.x, 0, a.y, b.x, 0, b.y, b.x, h, b.y, a.x, h, a.y); for (let q = 0; q < 4; q++) { g.n.push(nx, 0, nz); g.c.push(muro[0] * luz, muro[1] * luz, muro[2] * luz); } const u = ciega ? [-999, -999] : [m, m + w]; g.v.push(u[0], 0, cx, u[1], 0, cx, u[1], h, cx, u[0], h, cx); g.i.push(k, k + 1, k + 2, k, k + 2, k + 3); m += w;
    }
    const k = g.p.length / 3; for (const q of p) { g.p.push(q.x, h, q.y); g.n.push(0, 1, 0); g.c.push(...techo); g.v.push(-999, 0, 0); } for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(p, [])) arriba(p[a], p[b], p[c]) ? g.i.push(k + a, k + b, k + c) : g.i.push(k + a, k + c, k + b);
    if (torre) caja(cx, h + 1.4, cz, 5, 2.8, 4.5, al(), '#b5b1a7'); else if (r < 1050 && area > 50 && al() < .5) caja(cx + al() * 3, h + 1, cz + al() * 3, 2 + al() * 2, 2, 2 + al() * 2, .46, de(TECHO));
  }
  { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(g.c, 3)); b.setAttribute('pared', new THREE.Float32BufferAttribute(g.v, 3)); b.setIndex(g.i); const m = new THREE.Mesh(b, piel(uNoche)); grupo.add(m); firme(m); }

  // ---------- Las casas de relleno, la ciudad de más lejos y los árboles ----------
  const casas = []; for (let i = 0; i < d.casas.length; i += 3) { const h = al() < .025 ? 12 + al() * 14 : 3.4 + al() * 4.4; o.position.set(d.casas[i], h / 2, d.casas[i + 1]); o.rotation.set(0, d.casas[i + 2] * Math.PI / 180, 0); o.scale.set(11 + al() * 5, h, 13 + al() * 6); o.updateMatrix(); if (!chico || i % 9) casas.push([o.matrix.clone(), de(TECHO)]); }
  for (let i = 0; i < (chico ? 900 : 2200); i++) { // hacia el norte está el centro, con sus torres
    const a = al() * 6.283, r = 2500 + al() ** 1.4 * 3600, x = Math.cos(a) * r, z = Math.sin(a) * r, centro = Math.max(0, (-x * .894 - z * .447) / r); if (z < -1450 || mojado(x, z)) continue; const alta = al() < .06 + .5 * centro ** 2, h = alta ? 18 + al() ** 2 * 80 : 5 + al() * 7, w = alta ? 16 + al() * 12 : 22 + al() * 26;
    o.position.set(x, h / 2, z); o.rotation.set(0, -.464, 0); o.scale.set(w, h, w * (.7 + al() * .5)); o.updateMatrix(); casas.push([o.matrix.clone(), de(alta ? MURO : TECHO)]);
  }
  firme(instancias(CUBO, piel(uNoche, true), casas));
  const copas = [], arbol = (x, z, t = 1) => { const s = (2.6 + al() * 2.2) * t; o.position.set(x, s * 1.1, z); o.rotation.set(0, al() * 6, 0); o.scale.set(s, s * (.9 + al() * .4), s); o.updateMatrix(); copas.push([o.matrix.clone(), de(COPA)]); };
  for (let i = 0; i < d.arboles.length; i += 2) if (!chico || i % 4) arbol(d.arboles[i], d.arboles[i + 1], Math.hypot(d.arboles[i], d.arboles[i + 1]) > 1800 ? 1.7 : 1);
  { const p = pares(COSTA); for (let i = 0; i < (chico ? 500 : 1300); i++) { const x = 1000 + al() * 5200, z = -1500 - al() * 2600; if (adentro(x, z, p) && !(x > 1850 && x < 4500 && z > -2800) && !mojado(x, z)) arbol(x, z, 2.6); } }
  instancias(new THREE.IcosahedronGeometry(1, 0), mate({ roughness: 1 }), copas);

  // ---------- Los viaductos y el puente Nicolás Avellaneda ----------
  const RAMPA = [[96, .4], [300, 9], [540, 23], [670, 23], [1000, 12], [1305, .4]], alza = (tipo, w, x, z) => { if (tipo) { let i = 1; while (i < RAMPA.length - 1 && RAMPA[i][0] < x) i++; const [a, b] = [RAMPA[i - 1], RAMPA[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); } return w === 12 ? 6 : 10 + 14 * Math.exp(-(((x - 430) ** 2 + (z + 960) ** 2) / 360 ** 2)); };
  const via = { p: [], c: [] }, cuad = (a, b, c, e, color) => { const k = rgb(color); for (const q of [a, b, c, a, c, e]) { via.p.push(...q); via.c.push(...k); } };
  for (const [w, tipo, ...l] of d.viaductos) {
    const p = pares(l); let falta = 14; for (let i = 0; i < p.length - 1; i++) {
      const L = p[i].distanceTo(p[i + 1]); if (L < .5) continue; const ex = (p[i + 1].x - p[i].x) / L, ez = (p[i + 1].y - p[i].y) / L, n = Math.ceil(L / 40), en = (m, s, y) => { const x = p[i].x + ex * m, z = p[i].y + ez * m; return [x - ez * s, alza(tipo, w, x, z) + y, z + ex * s]; };
      for (let k = 0; k < n; k++) { const a = L * k / n, b = L * (k + 1) / n, r = w / 2; cuad(en(a, r, 0), en(b, r, 0), en(b, -r, 0), en(a, -r, 0), '#6c6d70'); for (const s of [-r, r]) cuad(en(a, s, -1.7), en(b, s, -1.7), en(b, s, 1), en(a, s, 1), '#bab6ab'); cuad(en(a, r, -1.7), en(b, r, -1.7), en(b, -r, -1.7), en(a, -r, -1.7), '#8c8980'); }
      for (; falta < L; falta += 34) { const [x, y, z] = en(falta, 0, 0); if (y > 3.5) caja(x, y / 2 - .8, z, 2.2, y - 1.6, w * .6, -Math.atan2(ez, ex), '#a9a59b'); } falta -= L;
    }
  }
  { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(via.p, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(via.c, 3)); b.computeVertexNormals(); const m = new THREE.Mesh(b, mate({ vertexColors: true, side: THREE.DoubleSide })); grupo.add(m); firme(m); }
  for (const [x, z] of [[572, -600], [651, -628]]) { for (const s of [-1, 1]) caja(x + s * 3.3, 24, z + s * 9.4, 7, 48, 6, .336, '#b7b2a7'); caja(x, 45, z, 6, 5, 20, .336, '#aca79c'); }

  // ---------- El Transbordador: dos torres de hierro y la viga de punta a punta ----------
  {
    const A = V(595.5, 0, -523), B = V(681, 0, -566), e = B.clone().sub(A).normalize(), n = V(-e.z, 0, e.x), P = (m, s, y) => A.clone().addScaledVector(e, m).addScaledVector(n, s).setY(y), L = A.distanceTo(B), H = '#7f8c91';
    for (const m of [9, L - 9]) { const q = (y, i, j) => { const f = 1 - .45 * y / 44; return P(m + i * 7 * f, j * 9 * f, y); }; for (const i of [-1, 1]) for (const j of [-1, 1]) barra(q(0, i, j), q(50, i, j), 1, H); for (let y = 0; y < 50; y += 10) for (const [a, b, c, f] of [[-1, -1, 1, -1], [-1, 1, 1, 1], [-1, -1, -1, 1], [1, -1, 1, 1]]) { if (y || a !== c) { barra(q(y, a, b), q(y + 10, c, f), .5, H); barra(q(y, c, f), q(y + 10, a, b), .5, H); } barra(q(y + 10, a, b), q(y + 10, c, f), .6, H); } }
    for (const s of [-4.4, 4.4]) { barra(P(-3, s, 43), P(L + 3, s, 43), 1, H); barra(P(-3, s, 50), P(L + 3, s, 50), 1, H); for (let k = 0; k < 14; k++) { const a = -3 + (L + 6) * k / 14, b = -3 + (L + 6) * (k + 1) / 14; barra(P(a, s, 43), P(b, s, 50), .45, H); barra(P(b, s, 43), P(b, s, 50), .45, H); } } caja((A.x + B.x) / 2, 43, (A.z + B.z) / 2, L, .5, 8, -Math.atan2(e.z, e.x), '#6b777c');
  }

  // ---------- El puerto: contenedores, grúas, barcos y tanques ----------
  const ORO = ['#c4552d', '#b8412c', '#d0763a', '#a83a2c', '#c98a4a', '#8d4a34', '#b9b3a8', '#3f5f8a', '#c2602f', '#cc6a3a'], ROJO = ['#c0272d', '#b5232a', '#cf3a33', '#a82a2a'];
  const pila = (x, z, giro, colores) => { let y = 0; for (let k = 1 + Math.floor(al() * 5); k > 0;) { const q = Math.min(k, 1 + Math.floor(al() * 2)); caja(x, y + q * 1.3, z, 12.1, q * 2.6, 5, giro, de(colores)); y += q * 2.6; k -= q; } };
  for (let x = 815; x < 2270; x += 13.4) { const z0 = zM(x), giro = -Math.atan2(zM(x + 20) - z0, 20); for (let f = 0; f < 24; f++) if (f % 5 !== 4 && al() < (x < 1000 ? .45 : .74)) pila(x, z0 + 42 + f * 7.6, giro, ORO); }
  for (const l of [[742, -823, 860, -906, 969, -923, 790, -768, 705, -741], [1077, -1040, 1275, -1090, 1464, -1090, 1354, -1000, 1187, -1000]]) { const p = pares(l); for (let x = 700; x < 1480; x += 13.4) for (let z = -1100; z < -730; z += 7.6) if (adentro(x, z, p) && !mojado(x, z) && al() < .78) pila(x, z, 0, ROJO); }
  const grua = (x, arriba) => { // pórtico sobre el muelle, con la pluma sobre el agua o levantada
    const z = zM(x), R = de(ROJO), Q = (a, y, b) => V(x + a, y, z + b); for (const a of [-9, 9]) { for (const b of [4, 24]) barra(Q(a, 0, b), Q(a, 36, b), 1.7, R); barra(Q(a, 36, 4), Q(a, 36, 24), 1.5, R); barra(Q(a, 14, 4), Q(a, 14, 24), 1.5, R); barra(Q(a, 14, 4), Q(a, 36, 24), .9, R); barra(Q(a, 36, 4), Q(0, 58, 7), 1.4, R); barra(Q(a, 36, 24), Q(0, 58, 7), 1, R); } for (const b of [4, 24]) barra(Q(-9, 34, b), Q(9, 34, b), 1.5, R);
    const punta = arriba ? Q(0, 86, -16) : Q(0, 38, -46); for (const a of [-2.5, 2.5]) barra(Q(a, 37, 40), Q(a, 37, 4), 2, R); barra(Q(0, 37, 4), punta, 2.6, R); barra(Q(0, 58, 7), punta, .7, R); barra(Q(0, 58, 7), Q(0, 37, 40), .7, R); caja(x, 40, z + 30, 8, 5, 10, 0, '#c9c5bb');
  };
  [1085, 1140, 1210, 1290, 1470, 1535, 1600, 1690, 1760].forEach((x, i) => grua(x, i % 3 === 1));
  for (const [x, l, casco] of [[1180, 210, '#7e2326'], [1580, 240, '#2c3a4c']]) { // los barcos amarrados
    const s = new THREE.Shape(), m = l / 2; s.moveTo(-m, -14); s.lineTo(m - 30, -14); s.quadraticCurveTo(m - 8, -10, m, 0); s.quadraticCurveTo(m - 8, 10, m - 30, 14); s.lineTo(-m, 14); const c = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 13, bevelEnabled: false }).rotateX(-Math.PI / 2), mate({ color: casco })), giro = -Math.atan2(zM(x + 60) - zM(x - 60), 120); c.position.set(x, 0, zM(x) - 19); c.rotation.y = giro; grupo.add(c);
    for (let a = -m + 40; a < m - 34; a += 13) for (const b of [-9, -3, 3, 9]) if (al() < .85) pila(x + Math.cos(giro) * a, zM(x) - 19 + b - Math.sin(giro) * a, giro, ORO); caja(x - Math.cos(giro) * (m - 18), 21, zM(x) - 19 + Math.sin(giro) * (m - 18), 13, 30, 25, giro, '#e8e6e0');
  }
  firme(instancias(CUBO, mate(), cajas));
  const tanques = []; for (let i = 0; i < d.tanques.length; i += 3) { const r = d.tanques[i + 2], h = r < 6 ? 8 : 12 + al() * 4; o.position.set(d.tanques[i], h / 2, d.tanques[i + 1]); o.rotation.set(0, 0, 0); o.scale.set(r, h, r); o.updateMatrix(); tanques.push([o.matrix.clone(), de(['#eceae4', '#e2dfd6', '#d8d3c6', '#f1f0ec', '#cfc9ba'])]); }
  firme(instancias(new THREE.CylinderGeometry(1, 1, 1, 18), mate({ roughness: .6 }), tanques));
}
