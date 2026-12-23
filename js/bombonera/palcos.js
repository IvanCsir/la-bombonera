// El lado recto: el edificio de palcos con sus dos torres y agujas, el cartel electrónico y las luces.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CIMA, FOSO, PANTALLA, azar, copias, enU, giroHacia, lienzo } from './planta.js';
import { Obra, frente, materiales } from './obra.js';
import { escudo, shield } from './interior.js';
import { envejecer } from './materia.js';
import { AZUL, AZUL_OSC } from './tribunas.js';

export const palcos = new THREE.Group(), zonaPalcos = [];
const M = (color, x) => envejecer(new THREE.MeshStandardMaterial({ color, roughness: .8, ...x }), { mugre: .28, chorreo: .35, base: .35, relieve: .4 });
const azul = M(AZUL), osc = M('#0d1426'), losa = M('#77797d'), crema = M('#4d525c'), techo = M('#4a4e55'), claro = M('#e4e8ee', { roughness: .5 }), mBaranda = new THREE.MeshStandardMaterial({ color: '#24344f', transparent: true, opacity: .5, roughness: .08, metalness: .45, depthWrite: false });
const mInterior = M('#4a4b50', { emissive: '#ffd9a0', emissiveIntensity: 0 }), mAdentro = materiales(), mBanda = new THREE.MeshStandardMaterial({ emissive: '#fff', emissiveIntensity: .3, roughness: .5 });
export const luzPalcos = v => { mInterior.emissiveIntensity = .05 + v * .45; mAdentro.luz.emissiveIntensity = .12 + v * 1.1; mBanda.emissiveIntensity = .3 + v * .6; };
const caja = (w, h, d, x, y, z, m, padre = palcos) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };
const X0 = -57.4, X1 = 56, L = X1 - X0, XM = (X0 + X1) / 2;

// El frente a Del Valle Iberlucea: planta baja retirada con murales, puntales en V y arriba un volado de paneles y vidrio
{
  const NV = 16, a = L / NV;
  caja(L, 6.4, .5, XM, 3.2, -42.65, azul); caja(L, 18.6, 1, XM, 15.7, -44.7, azul); caja(L, .3, 2.8, XM, 6.4, -43.8, azul);
  { // el volado: paños de panel y de vidrio, con sus parantes
    const obra = new Obra(); obra.en(frente(X1, -45.2, X0, -45.2)); const f = 3.1;
    for (let i = 0; i < NV; i++) for (let j = 0; j < 6; j++) { const x0 = -L / 2 + i * a + .28, x1 = x0 + a - .56, y0 = 6.55 + j * f, y1 = y0 + f - .35; if (j % 2) for (let k = 0; k < 4; k++) { const p = x0 + (x1 - x0) * k / 4, q = p + (x1 - x0) / 4; obra.vidrio(p, q, y0, y1, .02, '#cfd4da', 1, false, azar() < .3); obra.caja('liso', p, q, y0 + .9, y0 + .96, .02, .08, '#cfd4da'); } else for (let k = 0; k < 4; k++) { const p = x0 + (x1 - x0) * k / 4, q = p + (x1 - x0) / 4; obra.caja('muro', p + .03, q - .03, y0 + .03, y1 - .03, 0, .09, k % 3 ? '#cdd1d5' : '#d9dcdf'); } obra.caja('muro', x0 - .1, x1 + .1, y1 + .05, y1 + .3, 0, .22, AZUL); }
    obra.levantar(palcos);
  }
  { // la planta baja: murales arriba, y abajo portones y puertas del club
    const obra = new Obra(), F = frente(X1, -43.15, X0, -43.15), s = { detalle: true, marco: '#d8a62a', hoja: '#dfe3e8', chapa: '#24406f' }; obra.en(F);
    for (let i = 0; i < NV; i++) {
      const x = -L / 2 + (i + .5) * a, l = [['porton', 'porton'], ['ventana', 'puerta'], ['portonAzul', 'puertaAzul'], ['vidriera', 'puertaAzul']][i % 4];
      obra.pared('muro', x - a / 2, x + a / 2, 0, 6.2, i % 3 ? AZUL : AZUL_OSC, l.flatMap((q, n) => obra.vano(q, x + (n - .5) * a * .44, 0, a * .46, 3.1, s)));
      obra.murales.push({ F, x0: x - a / 2 + .45, x1: x + a / 2 - .45, y0: 3.35, y1: 5.7 });
    }
    obra.levantar(palcos);
  }
  const pt = []; for (let i = 0; i <= NV; i++) { const x = X0 + i * a; pt.push({ x, y: 15.6, z: -45.3, sx: .5, sy: 18.8, sz: .5 }, { x, y: 5, z: -43.9, sx: .45, sy: 2.6, sz: 2.4 }, { x, y: 3.2, z: -43, sx: .45, sy: 6.4, sz: .5 }); }
  const o = copias(new THREE.BoxGeometry(1, 1, 1), azul, pt); o.castShadow = o.receiveShadow = true; palcos.add(o);
}
export const PLATEA_BAJA = { z: -37.2, y: 2.9, n: 6, w: .85, alza: .42 };   // la platea baja, delante de los palcos; abajo, metidos, los bancos
{
  const p = PLATEA_BAJA, sillas = [];
  for (let k = 0; k < p.n; k++) {
    const e = caja(L, .6, p.w, XM, p.y + k * p.alza - .3, p.z - (k + .5) * p.w, azul); e.userData.baja = k; zonaPalcos.push(e);
    for (let x = X0 + 1; x < X1 - 1; x += .55) if (Math.abs(((x - X0) % 14) - 7) > .7) sillas.push({ x, y: p.y + k * p.alza, z: p.z - (k + .6) * p.w });
  }
  palcos.add(copias(mergeGeometries([new THREE.BoxGeometry(.44, .07, .4).translate(0, .4, 0), new THREE.BoxGeometry(.44, .42, .06).translate(0, .62, -.2)]), M('#0829a6', { roughness: .5 }), sillas));
  // pasillos con escalones, y una baranda blanca delante de cada fila
  const largueros = [], pasos = [], C = []; for (let c = X0 + 7; c < X1; c += 14) C.push(c); const bloques = [X0 + .2, ...C.flatMap(c => [c - .75, c + .75]), X1 - .2];
  for (let k = 0; k < p.n; k++) {
    const y = p.y + k * p.alza, z = p.z - k * p.w - .06;
    for (let i = 0; i < bloques.length; i += 2) { const a = bloques[i], b = Math.min(X1 - .2, bloques[i + 1] ?? X1 - .2), n = Math.max(1, Math.round((b - a) / 2)); if (b - a < .5) continue; largueros.push({ x: (a + b) / 2, y: y + .84, z, sx: b - a, sy: .045, sz: .045 }); for (let q = 0; q <= n; q++) largueros.push({ x: a + (b - a) * q / n, y: y + .42, z, sx: .04, sy: .84, sz: .04 }); }
    if (k) for (const c of C) pasos.push({ x: c, y: y - p.alza * .75, z: z + .24, sx: 1.4, sy: p.alza * .5, sz: .46 });
  }
  const caños = copias(new THREE.BoxGeometry(1, 1, 1), claro, largueros), esc = copias(new THREE.BoxGeometry(1, 1, 1), M('#2f56b8'), pasos); caños.castShadow = esc.castShadow = esc.receiveShadow = true; palcos.add(caños, esc);
  // el alero de chapa que corre a todo lo largo, y lo que cierra las dos puntas
  const o = new Obra().en({ x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1 }), A = [2.2, -35.85], B = [2.95, -37.22], G = '#7e858f';
  o.cuad('liso', [X0, A[0], A[1]], [X1, A[0], A[1]], [X1, B[0], B[1]], [X0, B[0], B[1]], G); o.cuad('liso', [X0, B[0] - .05, B[1]], [X1, B[0] - .05, B[1]], [X1, A[0] - .05, A[1]], [X0, A[0] - .05, A[1]], '#4d535c'); o.bloque('liso', X0, X1, A[0] - .16, A[0] + .02, A[1] - .06, A[1] + .02, AZUL_OSC);
  for (let x = X0 + 1; x < X1; x += 2.2) o.cuad('liso', [x, A[0] + .02, A[1]], [x + .07, A[0] + .02, A[1]], [x + .07, B[0] + .02, B[1]], [x, B[0] + .02, B[1]], '#626973');
  for (const x of [X0, X1 - .3]) o.bloque('muro', x, x + .3, 0, 2.6, -42.5, FOSO.z0, AZUL);
  for (let x = X0 + .4; x < X1 - 3; x += 4.03) o.vidrio(x, x + 3.6, 5.45, 6.15, -42.38, '#cfd5dc', 4, false, azar() < .4); // la tira de ventanas del fondo
  o.levantar(palcos);
}
// los pisos: uno vidriado y cuatro de balcones, cada uno un poco más afuera
export const PISOS = [[7.6, -39.6], [11.2, -38.6], [14.6, -38], [18, -37.4], [21.2, -36.8]];
const NB = 28, LB = L / NB; // palcos por piso
// las torres de las puntas también son palcos: dos por piso, a la misma altura que los del edificio, y uno más abajo
export const TORRES = { xs: [X0 - 4.5, X1 + 4.5], z: -36.3, pisos: [3.9, ...PISOS.map(p => p[0])], techo: 24.1 };
const gButaca = mergeGeometries([new THREE.BoxGeometry(.46, .07, .42).translate(0, .42, 0), new THREE.BoxGeometry(.46, .46, .06).rotateX(-.12).translate(0, .68, -.22), new THREE.BoxGeometry(.06, .4, .06).translate(0, .2, 0)]), mButaca = M('#fff', { roughness: .5 }), mLampara = new THREE.MeshBasicMaterial({ color: '#ffe8bf' }); mLampara.color.multiplyScalar(1.7);
{
  const o = new Obra().en({ x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1 }), tabiques = [], pilares = [], vigas = [], sillas = [], lamparas = [], parantes = [], barandas = [];
  PISOS.forEach(([y, z], i) => {
    const s = caja(L, .3, z + 44.7, XM, y - .15, (z - 44.7) / 2, losa); s.userData.piso = i; zonaPalcos.push(s);
    caja(L, 2.9, .2, XM, y + 1.45, -42.75, mInterior); caja(L, .46, .12, XM, y - .18, z + .03, i % 2 ? azul : osc); // el fondo y el canto de la losa
    for (let k = 0; k <= NB; k++) { const x = X0 + k * LB; vigas.push({ x, y: y - .47, z: (z - 42.8) / 2, sx: .24, sy: .36, sz: z + 42.6 }); if (i) tabiques.push({ x, y: y + 1.2, z: (z - 43.7) / 2, sx: .1, sy: 2.4, sz: z + 41.7 }); if (k % 2 === 0) pilares.push({ x, y: y + 1.35, z: z - .55, sx: .26, sy: 2.7, sz: .26 }); }
    for (let k = 0; k < NB; k++) { // cada palco: ventanal corredizo al fondo, su luz y dos filas de butacas
      const x0 = X0 + k * LB + .1, x1 = x0 + LB - .2; o.vidrio(x0, x1, y + .02, y + 2.25, -42.6, k % 5 ? '#4a4f58' : '#d9dce0', 3, true, azar() < .45); o.caja('liso', x0, x1, y + 2.25, y + 2.42, -42.6, -42.5, '#3a3d44'); lamparas.push({ x: (x0 + x1) / 2, y: y + 2.86, z: -41.2, sx: 1.5, sy: .05, sz: .14 });
      if (i) for (let r = 0; r < 2; r++) for (let n = 0; n < 6; n++) sillas.push({ x: x0 + .35 + n * (x1 - x0 - .7) / 5, y: y + .02 + (1 - r) * 0 + r * .16, z: z - .72 - r * .95, color: azar() < .06 ? '#1d4cc4' : '#0828a0' });
    }
    if (i) {
      const v = caja(L, .92, .03, XM, y + .52, z - .04, mBaranda); v.castShadow = false; v.renderOrder = 3; caja(L, .06, .09, XM, y + 1.04, z - .04, claro);
      for (let k = 0; k <= NB * 2; k++) parantes.push({ x: X0 + k * LB / 2, y: y + .52, z: z - .04, sx: .05, sy: 1.04, sz: .06 });
    } else { // el piso de prensa: vidrio de lado a lado
      const v = caja(L, 2.55, .05, XM, y + 1.3, z, mBaranda); v.castShadow = false; v.renderOrder = 3; for (let k = 0; k <= NB * 2; k++) parantes.push({ x: X0 + k * LB / 2, y: y + 1.3, z, sx: .07, sy: 2.6, sz: .12 }); for (const h of [.03, .85, 2.58]) caja(L, .07, .13, XM, y + h, z, claro);
      o.caja('liso', X0 + .3, X1 - .3, y + .7, y + .76, z - .95, z - .35, '#c9c4b8');
    }
  });
  o.levantar(palcos, mAdentro);
  for (const [l, m] of [[vigas, crema], [tabiques, crema], [pilares, crema], [parantes, claro]]) { const q = copias(new THREE.BoxGeometry(1, 1, 1), m, l); q.castShadow = q.receiveShadow = true; q.userData.choca = l === tabiques; palcos.add(q); }
  palcos.add(copias(gButaca, mButaca, sillas));
  palcos.add(copias(new THREE.BoxGeometry(1, 1, 1), mLampara, lamparas));
}
{ // la cinta de pantallas bajo el piso de prensa y los relojes de las torres
  const t = lienzo(4096, 96, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#1a3fb4' : '#0a1f7a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#f7c21f'; c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5); c.textBaseline = 'middle'; c.textAlign = 'center'; ['CLUB ATLÉTICO BOCA JUNIORS', 'LA MITAD MÁS UNO', 'DALE BOCA', 'LA BOMBONERA'].forEach((s, i) => { const x = (i + .5) * w / 4; c.fillStyle = i % 2 ? '#ffd23c' : '#fff'; c.font = "900 54px Anybody,'Arial Black',sans-serif"; c.fillText(s, x, h / 2 + 3, w / 4 - 190); escudo(c, i * w / 4 + 46, h / 2, 78); escudo(c, (i + 1) * w / 4 - 46, h / 2, 78); }); });
  t.wrapS = THREE.RepeatWrapping; t.repeat.x = L / 1.05 / (4096 / 96); mBanda.map = mBanda.emissiveMap = t; const b = new THREE.Mesh(new THREE.PlaneGeometry(L, 1.05), mBanda); b.position.set(XM, 6.72, -39.45); palcos.add(b); caja(L, 1.15, .2, XM, 6.72, -39.58, osc);
  const r = lienzo(512, 192, (c, w, h) => { c.fillStyle = '#0a0b0e'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffab2e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "800 74px Anybody,sans-serif"; c.fillText('BOCA', w / 2, h * .32); c.fillText('JUNIORS', w / 2, h * .72, w - 60); });
  for (const x of [X0 - 4.5, X1 + 4.5]) { caja(6.4, 2.7, .3, x, 25.8, -35.9, osc); const p = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.25), new THREE.MeshStandardMaterial({ map: r, emissive: '#fff', emissiveMap: r, emissiveIntensity: .7 })); p.position.set(x, 25.8, -35.73); palcos.add(p); }
}
caja(L + 1, .5, 10.2, XM, 25, -40.2, techo); caja(L + 1, 1, .2, XM, 25, -35, azul);

// las torres de las puntas, con sus agujas
const barras = [];
const barra = (a, b, g) => { const d = new THREE.Vector3().subVectors(b, a), o = new THREE.CylinderGeometry(g, g, d.length(), 5); o.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); o.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); barras.push(o); };
const v = (x, y, z) => new THREE.Vector3(x, y, z);
for (const x of TORRES.xs) {
  // atrás, las escaleras; adelante, los palcos entre el zócalo y el remate
  const { z, pisos, techo: alto1 } = TORRES, mBanda2 = M(AZUL_OSC), mCol = M('#0f2f8c');
  caja(9, 27.5, 2.9, x, 13.75, -44.3, osc); caja(9, pisos[0] - .34, 6.6, x, (pisos[0] - .34) / 2, -39.55, azul); caja(9, 27.5 - alto1, 6.95, x, (27.5 + alto1) / 2, -39.4, osc);
  for (let y = 4; y < 27; y += 3.4) caja(9.5, .35, 3.1, x, y, -44.45, mBanda2);
  for (const dx of [-3, 0, 3]) caja(.5, 27.5, 3.5, x + dx, 13.75, -44.35, mCol);
  for (const dx of [-4.35, 0, 4.35]) caja(.34, alto1 - pisos[0] + .3, .34, x + dx, (alto1 + pisos[0]) / 2, z + .12, azul);
  {
    const o = new Obra().en({ x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1 }), sillas = [], lamparas = [], parantes = [], tabiques = [], muros = [], s = Math.sign(x);
    pisos.forEach((y, i) => {
      const h = (pisos[i + 1] ?? alto1) - y - (i < pisos.length - 1 ? .34 : 0), es = m => { m.userData.torre = i; return m; }, F = -42.65, puerta = i ? PISOS[i - 1][1] : null;
      zonaPalcos.push(es(caja(9, .34, 6.95, x, y - .17, -39.4, losa))); caja(9.3, .5, .14, x, y - .2, -35.9, i % 2 ? azul : mBanda2); caja(8.8, h, .2, x, y + h / 2, -42.75, mInterior);
      // la pared de afuera, y la de adentro con el paso hacia los palcos del edificio
      const muro = (dx, a, b, y0 = 0) => muros.push({ x: x + dx, y: y + (y0 + h) / 2, z: (a + b) / 2, sx: .2, sy: h - y0, sz: b - a }); muro(s * 4.4, F, z);
      if (puerta) { muro(-s * 4.4, F, puerta - 1.35); muro(-s * 4.4, puerta - 1.35, puerta - .05, 2.2); } else muro(-s * 4.4, F, -39.3);
      { const a = puerta ? puerta - .05 : -39.3, b = z + .16, v = es(caja(.03, .92, b - a, x - s * 4.4, y + .52, (a + b) / 2, mBaranda)); v.castShadow = false; v.renderOrder = 3; es(caja(.09, .06, b - a, x - s * 4.4, y + 1.04, (a + b) / 2, claro)); } // de ese lado, baranda de vidrio: se ve la cancha
      tabiques.push({ x, y: y + h / 2, z: (F + z - 1.1) / 2, sx: .1, sy: h, sz: z - 1.1 - F });
      for (const [x0, x1, k] of [[x - 4.3, x - .08, 0], [x + .08, x + 4.3, 1]]) {
        o.vidrio(x0, x1, y + .02, y + 2.25, -42.6, (i + k) % 3 ? '#4a4f58' : '#d9dce0', 3, false, (i * 2 + k * 3) % 5 < 2); o.caja('liso', x0, x1, y + 2.25, y + 2.42, -42.6, -42.5, '#3a3d44'); lamparas.push({ x: (x0 + x1) / 2, y: y + h - .05, z: -40.4, sx: 1.5, sy: .05, sz: .14 });
        for (let r = 0; r < 2; r++) for (let n = 0; n < 6; n++) sillas.push({ x: x0 + .4 + n * (x1 - x0 - .8) / 5, y: y + .02 + r * .16, z: z - .6 - r * .95, color: '#0828a0' });
      }
      const v = es(caja(8.6, .92, .03, x, y + .52, z + .16, mBaranda)); v.castShadow = false; v.renderOrder = 3; es(caja(8.6, .06, .09, x, y + 1.04, z + .16, claro)); for (let k = 0; k <= 8; k++) parantes.push({ x: x - 4.2 + k * 1.05, y: y + .52, z: z + .16, sx: .05, sy: 1.04, sz: .06 });
    });
    o.levantar(palcos, mAdentro);
    for (const [l, m] of [[muros, azul], [tabiques, crema], [parantes, claro]]) { const q = copias(new THREE.BoxGeometry(1, 1, 1), m, l); q.castShadow = q.receiveShadow = true; q.userData.choca = l !== parantes; palcos.add(q); }
    palcos.add(copias(gButaca, mButaca, sillas), copias(new THREE.BoxGeometry(1, 1, 1), mLampara, lamparas));
  }
  { // la caja de escaleras, con sus ventanas a la calle
    const obra = new Obra(); obra.en(frente(x + 4.5, -45.95, x - 4.5, -45.95)); const s = { detalle: true, marco: '#c3c9d0', hoja: '#dfe3e8', chapa: '#3d4654' };
    for (let k = 0; k < 8; k++) { const y = k * 3.4 + (k ? .6 : 0), y1 = Math.min(27.4, (k + 1) * 3.4 + .6), h = k ? [-1.5, 1.5].map(c => ({ x0: c - .8, x1: c + .8, b: [y + .55, y + .55], t: [y + 2.5, y + 2.5] })) : obra.vano('portonAzul', 1.5, 0, 3, 3.4, s).concat(obra.vano('puertaAzul', -1.5, 0, 2.4, 3.4, s)); if (y1 - y < 2.6) h.length = 0; if (k) for (const q of h) { obra.vidrio(q.x0, q.x1, q.b[0], q.t[0], -.17, '#cfd5db', 2, true, azar() < .3); obra.caja('muro', q.x0 - .12, q.x1 + .12, q.b[0] - .1, q.b[0], 0, .14, '#c3c9d0'); } obra.pared('muro', -4.5, 4.5, y, y1, k % 2 ? AZUL : AZUL_OSC, h); }
    obra.levantar(palcos);
  }
  const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]], N = 9, y0 = 27.5, alto = 22, a = i => 1.5 - i / N;
  for (let i = 0; i < N; i++) e.forEach(([p, q], k) => {
    const [p2, q2] = e[(k + 1) % 4], P = (f, r, j) => v(x + f * a(j), y0 + alto * j / N, -41 + r * a(j));
    barra(P(p, q, i), P(p, q, i + 1), .1); barra(P(p, q, i), P(p2, q2, i + 1), .06); barra(P(p, q, i), P(p2, q2, i), .06);
  });
  const punta = new THREE.ConeGeometry(.9, 7, 8); punta.translate(x, y0 + alto + 3.5, -41); barras.push(punta);
}

// luces: el borde del techo de palcos y los racks sobre las tribunas
export const mLuz = M('#f4f7ff', { emissive: '#fff6e0', emissiveIntensity: 0 }); mLuz.toneMapped = false;
const focos = [], carcasas = [];
const foco = (x, y, z, giro) => { focos.push({ x: x + Math.sin(giro) * .24, y, z: z + Math.cos(giro) * .24, giro, sx: .8, sy: .7 }); carcasas.push({ x, y, z, giro, sx: .95, sy: .85, sz: .4 }); };
for (let x = X0 + 2; x < X1; x += 2) foco(x, 26.2, -35, 0);
for (const u of [.026, .2, .4, .6, .8, .974]) { // dos en cada popular, enfrentados, y dos en la platea
  const p = enU(u, 36.2), g = giroHacia(-p.nx, -p.nz), tx = Math.cos(g), tz = -Math.sin(g);
  for (let i = -5; i <= 5; i++) for (let j = 0; j < 3; j++) foco(p.x + tx * i * 1.15, CIMA + 4 + j * 1.05, p.z + tz * i * 1.15, g);
  for (const s of [-5, 0, 5]) barra(v(p.x + tx * s * 1.1, CIMA - .5, p.z + tz * s * 1.1), v(p.x + tx * s * 1.1, CIMA + 7, p.z + tz * s * 1.1), .13);
  for (const h of [3.4, 6.8]) barra(v(p.x - tx * 6.2, CIMA + h, p.z - tz * 6.2), v(p.x + tx * 6.2, CIMA + h, p.z + tz * 6.2), .1);
}
palcos.add(copias(new THREE.PlaneGeometry(1, 1), mLuz, focos), copias(new THREE.BoxGeometry(1, 1, 1), M('#232a38'), carcasas));
{ const o = new THREE.Mesh(mergeGeometries(barras), claro); o.castShadow = true; palcos.add(o); }

// el cartel electrónico, sobre la Natalio Pescia: la pantalla y, abajo, el letrero del club
const mPantalla = new THREE.MeshBasicMaterial({ color: '#0a0f1c' });
{
  const p = enU(PANTALLA, 37), g = new THREE.Group(); // en el medio, entre los dos grupos de faroles
  caja(20, 7.2, 2.4, 0, 10.4, 0, M('#171b24'), g); caja(17.8, 4, 2, 0, 4.8, -.2, M('#141c2e'), g);
  for (const x of [-7.4, 7.4]) caja(1.5, 4.4, 1.6, x, .8, -.2, M(AZUL_OSC), g);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(17.6, 6.4), mPantalla); s.position.set(0, 10.4, 1.3); g.add(s);
  const club = lienzo(1408, 300, (c, w, h) => { c.fillStyle = '#141c2e'; c.fillRect(0, 0, w, h); c.fillStyle = '#ece2a4'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "500 108px 'Instrument Sans',sans-serif"; c.fillText('CLUB ATLÉTICO', w / 2, 92, w - 120); c.font = "700 138px 'Instrument Sans',sans-serif"; c.fillText('BOCA JUNIORS', w / 2, 214, w - 120); });
  const l = new THREE.Mesh(new THREE.PlaneGeometry(17.6, 3.75), new THREE.MeshStandardMaterial({ map: club, emissive: '#fff', emissiveMap: club, emissiveIntensity: .3, roughness: .7 })); l.position.set(0, 4.8, .9); g.add(l);
  { const e = new THREE.Mesh(new THREE.PlaneGeometry(8.6 * shield.userData.proporcion, 8.6), new THREE.MeshStandardMaterial({ map: shield, transparent: true, roughness: .7 })); e.position.set(0, 8.5, -1.26); e.rotation.y = Math.PI; g.add(e); } // el escudo, del lado de la calle
  g.position.set(p.x, CIMA - .4, p.z); g.rotation.y = giroHacia(-p.nx, -p.nz); palcos.add(g);
}
export async function pantalla() { // el último Boca-River en la Bombonera (1/11/2026), escrito a mano
  const [boca, river, torneo] = await Promise.all(['boca.webp', 'river.webp', 'torneo.svg'].map(async n => { const i = new Image(); i.src = `fotos/pantalla/${n}`; await i.decode().catch(() => console.error(`Sin el escudo de la pantalla: ${n}`)); return i; }));
  mPantalla.map = lienzo(1408, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#06281f'); g.addColorStop(.5, '#0b4a35'); g.addColorStop(1, '#06281f'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const ficha = (i, x, y, alto) => { if (i.naturalWidth) { const a = alto * i.naturalWidth / i.naturalHeight; c.drawImage(i, x - a / 2, y - alto / 2, a, alto); } };
    const texto = (t, x, y, fuente, color = '#fff') => { c.font = fuente; c.fillStyle = color; c.fillText(t, x, y); return c.measureText(t).width; };
    c.textBaseline = 'middle';
    texto('TORNEO CLAUSURA 2026 · FECHA 15', 50, 42, "600 40px 'Instrument Sans',sans-serif");
    let x = 50; for (const [t, color, peso] of [['BOCA JUNIORS', '#ff9a3c', 800], [' vs ', '#fff', 500], ['RIVER PLATE', '#ff9a3c', 800]]) x += texto(t, x, 104, `${peso} condensed 68px Anybody,'Arial Black',sans-serif`, color);
    ficha(torneo, w - 278, 78, 124); c.fillStyle = '#0aeefb'; c.fillRect(w - 224, 24, 4, 104);
    texto('TORNEO', w - 204, 52, "700 38px 'Instrument Sans',sans-serif"); texto('2026', w - 204, 98, "500 38px 'Instrument Sans',sans-serif");
    ficha(boca, 250, 326, 330); ficha(river, w - 250, 326, 330);
    c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = "900 230px Anybody,'Arial Black',sans-serif"; c.fillText('1 - 0', w / 2, 336, 470);
  });
  mPantalla.color.set('#fff'); mPantalla.needsUpdate = true;
}
