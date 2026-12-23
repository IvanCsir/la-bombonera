// Las cuadras que miran al estadio, casa por casa: Brandsen, Del Valle Iberlucea y la entrada del club.
// Colores, pisos y aberturas anotados mirando las calles; dibujos propios, sin marcas ni fotos.
import * as THREE from 'three';
import { azar, copias, lienzo } from './planta.js';
import { frente } from './obra.js';
import { envejecer } from './materia.js';

// a, b: de izquierda a derecha para quien mira la fachada. En Brandsen (lado 'x') es z; en Iberlucea ('z') es x.
// pb y alto: aberturas de planta baja y de cada piso, repartidas parejo.
export const FACHADAS = [
  // Brandsen, vereda de enfrente
  { lado: 'x', f: 110.1, a: -39.3, b: -23, h: 9.2, muro: '#c9b08a', base: '#b9a58a', marco: '#8d7656', pb: ['arco', 'puerta', 'chapon', 'porton'], pisos: [['arco', 'arco', 'ventana', 'arco']], balcon: [1], balaustre: '#b7a27f', cornisa: '#a58f6c' },
  { lado: 'x', f: 110, a: -22.8, b: -10.8, h: 4.4, baldio: true },
  { lado: 'x', f: 111.4, a: -10.6, b: -.9, h: 11.6, muro: '#2f4470', base: '#263862', marco: '#d89a1e', pb: ['portonOro', 'puertaOro', 'portonOro'], pisos: [['ventana', 'puertaOro', 'ventana'], ['ventana', 'puertaOro', 'ventana']], balcon: [1], balaustre: '#c98f1f', cornisa: '#c98f1f', franjas: '#c98f1f' },
  { lado: 'x', f: 111.3, a: -.9, b: 7.8, h: 6.6, muro: '#8fbf9e', base: '#e0b04c', marco: '#f0ead8', pb: ['puerta', 'vidriera', 'chapon'], pisos: [['ventana', 'ventana']], cornisa: '#6fa381' },
  { lado: 'x', f: 111.2, a: 7.8, b: 15.6, h: 9.4, muro: '#2d4f86', base: '#1c45d0', marco: '#e2a92b', pb: ['puerta', 'vidriera', 'portonOro', 'nada'], pisos: [['persianaOro', 'persianaOro']], balcon: [0, 1], balaustre: '#e0a62a', cornisa: '#e0a62a', copete: true },
  { lado: 'x', f: 111.1, a: 15.6, b: 24.9, h: 7.6, muro: '#8b8983', base: '#5f9fc0', marco: '#5b5a55', pb: ['vidriera', 'chapon', 'vidriera'], pisos: [['ventana', 'ventana']], balcon: [1], balaustre: '#4a4a48', cartel: '#4aa3d8' },
  { lado: 'x', f: 110.75, a: 24.9, b: 30.4, h: 7.4, muro: '#1f46a8', base: '#1a3c94', marco: '#13296b', pb: ['vidriera', 'vidriera'], pisos: [['nada']], cartel: '#a3392c' },
  { lado: 'x', f: 110.75, a: 30.4, b: 47.9, h: 7.4, chapa: true, muro: '#f0c420', base: '#efc11c', marco: '#1b2a6e', pb: ['vidriera', 'puertaAzul', 'vidriera', 'vidriera', 'puertaAzul', 'vidriera'], pisos: [['persianaAzul', 'persianaAzul', 'persianaAzul', 'persianaAzul']], corrido: true, balaustre: '#c9a51d', alero: '#39465e' },
  { lado: 'x', f: 110, a: 61.1, b: 71.3, h: 7, muro: '#1d63c4', base: '#f0c225', marco: '#142c78', pb: ['vidriera', 'puertaAzul', 'vidriera'], pisos: [['mural', 'ventana', 'mural']], cornisa: '#1b56aa', chapa: true },
  { lado: 'x', f: 109.9, a: 71.3, b: 81, h: 4.3, muro: '#a78fc4', base: '#7a4a2c', marco: '#1c3f9c', pb: ['vidriera', 'puerta', 'vidriera', 'vidriera'], pisos: [], cornisa: '#1c3f9c', cartel: '#b49fd0' },
  // Del Valle Iberlucea, vereda de enfrente
  { lado: 'z', f: -56.3, a: -91.2, b: -80.3, h: 5, muro: '#1f4a9a', base: '#2351a8', marco: '#f0c32c', pb: ['vidriera', 'puertaAzul', 'vidriera'], pisos: [], cartel: '#efc02a', cornisa: '#efc02a' },
  { lado: 'z', f: -56.5, a: -80.3, b: -72.8, h: 7.6, muro: '#2c5b98', base: '#2f62a2', marco: '#eac23a', pb: ['puerta', 'arco', 'arco'], pisos: [['ojo', 'ventana', 'ventana']], cornisa: '#2a5590', franjas: '#eac23a' },
  { lado: 'z', f: -56.5, a: -72.8, b: -63.3, h: 4.6, muro: '#85868a', base: '#808185', marco: '#2b2c30', pb: ['porton', 'puerta', 'ventana'], pisos: [], cornisa: '#77787c' },
  { lado: 'z', f: -56.5, a: -63.3, b: -55.6, h: 7.4, muro: '#b99a84', base: '#3f7a63', marco: '#8a705d', pb: ['puerta', 'chapon', 'ventana'], pisos: [['arco', 'arco']], balcon: [0, 1], balaustre: '#3b3b3b', cornisa: '#9c7f69' },
  { lado: 'z', f: -56.6, a: -55.6, b: -42.3, h: 7.6, muro: '#d4d1ca', base: '#cfcac0', marco: '#dda52d', pb: ['chaponAzul', 'chaponAzul', 'chaponAzul'], pisos: [['nada', 'ventana', 'ventana']], balcon: [1], balaustre: '#a8a59e', cornisa: '#b9b5ad' },
  { lado: 'z', f: -56.6, a: -42.3, b: -32.9, h: 9.6, muro: '#c2a661', base: '#1d3f9e', marco: '#e8e6df', pb: ['puerta', 'nada', 'portonOro'], pisos: [['ventana', 'ventana'], ['ventana', 'ventana']], corrido: true, balaustre: '#1f46ae' },
  { lado: 'z', f: -56.6, a: -32.9, b: -8, h: 5, muro: '#8d9a86', base: '#8d9a86', marco: '#b5532f', pb: ['ventana', 'ventana', 'puerta', 'ventana', 'porton', 'ventana', 'porton'], pisos: [], cornisa: '#76836f' },
  { lado: 'z', f: -55, a: 9.8, b: 38.5, h: 11.2, muro: '#d6cbb4', base: '#8d9c7b', zocalo: '#c0603f', marco: '#5e5848', pb: ['puerta', 'ventana', 'puerta', 'puerta', 'puerta', 'puerta', 'puerta', 'ventana', 'porton'], pisos: [['ventana', 'ventana', 'ventana', 'ventana', 'ventana', 'ventana', 'ventana'], ['ventana', 'ventana', 'ventana', 'ventana', 'ventana', 'ventana', 'ventana']], balcon: [0, 2, 3, 5, 6], balaustre: '#b3a88f', cornisa: '#b04c34' },
  { lado: 'z', f: -53.8, a: 38.5, b: 48.2, h: 8, muro: '#7c879c', base: '#76829a', marco: '#dfe3e8', pb: ['ventana', 'puerta', 'porton'], pisos: [['ventana', 'ventana']], balcon: [0, 1], balaustre: '#7c879c', cornisa: '#dfe0e2' },
  { lado: 'z', f: -53.8, a: 48.2, b: 58.1, h: 8.6, muro: '#dcc48c', base: '#d8c290', marco: '#8a7850', pb: ['ventana', 'puerta', 'ventana'], pisos: [['ventana', 'ventana', 'ventana']], balcon: [0, 2], balaustre: '#54493a', cornisa: '#c7ae76' },
  { lado: 'z', f: -55.3, a: 58.1, b: 65, h: 7, muro: '#a89c92', base: '#d9b83c', zocalo: '#9d3b34', marco: '#54493a', pb: ['puerta', 'ventana'], pisos: [['ventana', 'ventana']], cornisa: '#8d8279' },
  { lado: 'z', f: -55.3, a: 65, b: 82, h: 8.8, muro: '#dedbd5', base: '#d5d2cc', marco: '#8c7d5e', pb: ['porton', 'puerta', 'puerta', 'puerta', 'vidriera'], pisos: [['arco', 'arco', 'arco', 'arco', 'arco']], balcon: [0, 1, 3, 4], balaustre: '#4b4338', cornisa: '#a5705a' },
  { lado: 'z', f: -55, a: 82, b: 97, h: 8.8, muro: '#d8ab8b', base: '#dcd6cc', marco: '#8c7250', pb: ['nada', 'mural', 'nada', 'mural'], pisos: [['arco', 'nada', 'arco', 'arco']], balcon: [0, 2, 3], balaustre: '#4b4338', cornisa: '#a5705a', cartel: '#24262b' },
];
// Laterales a la vista en las esquinas: { lado, f, sentido }
const ESQUINAS = [
  { eje: 'z', f: 48, sentido: 1, a: 110.8, b: 119.3, como: 7 }, { eje: 'z', f: 61, sentido: -1, a: 110, b: 131, como: 8 },
  { eje: 'x', f: 97.1, sentido: 1, a: -64.3, b: -55.1, como: 22 },
];
const ancho = s => s.b - s.a, centro = s => (s.a + s.b) / 2;
// La ficha que corresponde a un edificio de OpenStreetMap, si es una de estas casas
export function fichaDe(p) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of p) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.y); z1 = Math.max(z1, q.y); }
  const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
  if (x0 > 108.5 && x0 < 113) return FACHADAS.find(s => s.lado === 'x' && !s.baldio && zm > s.a - 1 && zm < s.b + 1);
  if (z1 < -53 && z1 > -65 && x0 > -92) return FACHADAS.find(s => s.lado === 'z' && xm > s.a - 1 && xm < s.b + 1);
}

export const cuadras = new THREE.Group();
const M = (color, x) => new THREE.MeshStandardMaterial({ color, roughness: .85, ...x });
const cajas = [], caja = (o, sx, sy, sz, x, y, z, color) => { const v = new THREE.Vector3(x, y, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), o.giro); cajas.push({ x: o.x + v.x, y: v.y, z: o.z + v.z, giro: o.giro, sx, sy, sz, color }); };
// Las levanta la misma cuadrilla que al resto del barrio
export function construir(obra) {
  for (const s of FACHADAS) {
    const F = s.lado === 'x' ? frente(s.f, s.a, s.f, s.b) : frente(s.a, s.f, s.b, s.f);
    if (s.baldio) { // terreno tapiado con paneles de afiches
      obra.en(F); const m = F.w / 2; obra.caja('liso', -m, m, 0, s.h, -.12, 0, '#8f9298');
      for (const i of [0, 1]) { const x0 = -m + .3 + i * m, x1 = x0 + m - .6; obra.caja('liso', x0, x1, .5, s.h - .3, 0, .06, '#dcd9dc'); obra.murales.push({ F: { ...F, x: F.x + F.nx * .05, z: F.z + F.nz * .05 }, x0: x0 + .25, x1: x1 - .25, y0: s.h * .42, y1: s.h - .5 }); for (let k = 0; k < 4; k++) obra.caja('liso', x0 + .4, x0 + .4 + (x1 - x0) * (.6 - k * .1), s.h * .36 - k * .33, s.h * .36 - k * .33 + .13, .06, .065, '#2b2e36'); }
      for (let x = -m; x <= m; x += 2) obra.caja('liso', x - .04, x + .04, 0, s.h + .2, -.3, -.12, '#6d7075'); continue;
    }
    obra.fachada(F, { detalle: true, reja: s.lado === 'z', capa: s.chapa ? 'chapa' : 'muro', ...s });
  }
  for (const e of ESQUINAS) { // los costados a la vista
    const s = FACHADAS[e.como], q = e.f + e.sentido * .35, F = e.eje === 'z' ? (e.sentido > 0 ? frente(e.a, q, e.b, q) : frente(e.b, q, e.a, q)) : (e.sentido > 0 ? frente(q, e.b, q, e.a) : frente(q, e.a, q, e.b));
    obra.fachada(F, { detalle: true, ...s, capa: s.chapa ? 'chapa' : 'muro', pb: s.pb.slice(0, 3), pisos: s.pisos.map(l => l.slice(0, 2)), cartel: null, corrido: false, balcon: [] });
  }
}

// La entrada del club, en la esquina norte de Iberlucea: marquesina azul, muro de piedra y portón
{
  const o = { x: 0, z: 0, giro: 0 }, piedra = lienzo(512, 128, (c, w, h) => { c.fillStyle = '#6d7174'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 11) for (let x = (y % 22) * 1.5 - 20; x < w; x += 14 + azar() * 26) { c.fillStyle = `hsl(210,5%,${34 + azar() * 24}%)`; c.fillRect(x, y, 13 + azar() * 24, 10); } });
  caja(o, 19, .9, 8.5, -108.5, 4.75, -42.6, '#1a45b4'); caja(o, 18.4, .1, 8, -108.5, 4.25, -42.6, '#e8eaee');
  for (const x of [-100.2, -116.6]) caja(o, 1.1, 4.3, 1.1, x, 2.15, -42.6, x < -110 ? '#d3d7dc' : '#1a45b4');
  const muro = new THREE.Mesh(new THREE.BoxGeometry(6.5, 3.1, .5), M('#fff', { map: piedra })); muro.position.set(-105, 1.55, -42.2); muro.castShadow = true; cuadras.add(muro);
  caja(o, 5.5, 3, .5, -112.3, 1.5, -42.2, '#8b98a0'); caja(o, 2, .7, .1, -112.3, 1.9, -42.5, '#15181d');
  const letras = lienzo(1024, 64, (c, w, h) => { c.fillStyle = '#1a45b4'; c.fillRect(0, 0, w, h); c.fillStyle = '#f5c022'; c.font = "800 46px Anybody,'Arial Black',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CLUB ATLÉTICO BOCA JUNIORS', w / 2, h / 2 + 3, w - 60); });
  const l = new THREE.Mesh(new THREE.PlaneGeometry(14, .88), M('#fff', { map: letras })); l.position.set(-108.5, 4.75, -46.9); l.rotation.y = Math.PI; cuadras.add(l);
  for (let x = -119; x > -168; x -= 2.5) { caja(o, .1, 2.4, .1, x, 1.2, -43, '#1a45b4'); caja(o, 2.5, .08, .06, x - 1.25, 2.2, -43, '#1a45b4'); caja(o, 2.5, 1, .15, x - 1.25, .5, -43, '#8f969c'); }
}
// Los puestos de la vereda de Brandsen: percheros con camisetas, bancos, pizarras y tachos
{
  const remeras = [], o = { x: 0, z: 0, giro: 0 }, camisetas = ['#1b43b4', '#f0bd1f', '#e9ebef', '#16307c', '#1b43b4', '#7db4de'];
  for (const z of [10, 13.2, 18.5, 22.4, 27, 32.6, 36.2, 41, 45.5, 63.5, 69]) { // perchero
    for (const s of [-.95, .95]) { caja(o, .035, 1.7, .035, 109.1, .85, z + s, '#8a8f96'); caja(o, .5, .035, .035, 109.1, .04, z + s, '#8a8f96'); } caja(o, .035, .035, 1.95, 109.1, 1.7, z, '#8a8f96');
    for (let k = -.82; k < .85; k += .13) { const c = Math.floor(azar() * 6); remeras.push({ x: 109.1, y: 1.66, z: z + k, giro: (azar() - .5) * .3, sx: .9 + azar() * .15, sy: .95 + azar() * .1, color: camisetas[c] }); }
  }
  for (const z of [15.8, 25, 34.4, 43.2]) { caja(o, .7, .09, 1.8, 107.3, .46, z, '#2350b8'); for (const s of [-.75, .75]) caja(o, .6, .44, .1, 107.3, .22, z + s, '#e0a81f'); }
  for (const [x, z] of [[106.6, 38.6], [106.7, 20.6]]) { caja(o, .08, 1.7, 1, x, .95, z, '#5c6570'); caja(o, .3, .1, 1.1, x, .1, z, '#30353c'); }
  for (const [x, z] of [[106, 48.8], [96, 71.5], [96.2, 20], [96.2, -30], [106, -33]]) { caja(o, .55, 1, .55, x, .5, z, '#24272d'); caja(o, .6, .08, .6, x, 1.02, z, '#3b4048'); }
  for (const z of [26, 45, 64]) { caja(o, .36, .8, .36, 106.15, .9, z, '#f0be22'); caja(o, .37, .5, .37, 106.15, .25, z, '#1b43b4'); } // bases de poste pintadas
  for (const z of [73.5, 76, 78.5]) { caja(o, .8, .06, .8, 107.4, .74, z, '#7a5232'); caja(o, .08, .72, .08, 107.4, .36, z, '#222'); for (const s of [-.75, .75]) { caja(o, .42, .05, .42, 107.4, .45, z + s, '#1b43b4'); caja(o, .42, .45, .05, 107.4, .7, z + s * 1.27, '#1b43b4'); } } // las mesas del bar
  const s = new THREE.Shape(); s.moveTo(-.12, 0); s.quadraticCurveTo(0, -.09, .12, 0); for (const [x, y] of [[.36, -.12], [.31, -.33], [.23, -.29], [.22, -.78], [-.22, -.78], [-.23, -.29], [-.31, -.33], [-.36, -.12]]) s.lineTo(x, y);
  const r = copias(new THREE.ExtrudeGeometry(s, { depth: .035, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1 }), envejecer(M('#fff', { roughness: .95 }), { mugre: .5, chorreo: .25, base: 0, relieve: 1.6, escala: .3 }), remeras); r.castShadow = r.receiveShadow = true; cuadras.add(r);
}
// Vallas azules bajas y la cruz de San Andrés, en el paso a nivel de Brandsen
{
  const o = { x: 0, z: 0, giro: 0 }, valla = (x, z, l, eje) => { for (let k = 0; k <= l; k += 2) caja(o, .1, 1.1, .1, eje ? x : x + k, .55, eje ? z + k : z, '#2352b8'); for (const y of [.35, .7, 1.05]) caja(o, eje ? .06 : l, .06, eje ? l : .06, eje ? x : x + l / 2, y, eje ? z + l / 2 : z, '#2352b8'); };
  valla(94, 74, 16, true); valla(80, 78.6, 12, false); valla(50, 78.8, 24, false); valla(20, 79.6, 24, false); valla(-12, 79.8, 26, false); valla(-60, 80, 40, false);
  for (const [x, z] of [[96.4, 78.5], [106.2, 88]]) { caja(o, .14, 3.4, .14, x, 1.7, z, '#e7e7e2'); for (const s of [-1, 1]) cajas.push({ x: x + .1, y: 3.1, z, giro: -Math.PI / 2, incl: s * .5, sx: 1.9, sy: .22, sz: .06, color: '#f1f1ec' }); }
}
{ const m = copias(new THREE.BoxGeometry(1, 1, 1), envejecer(M('#fff', { roughness: .7 }), { mugre: .3, chorreo: .25, base: .35, relieve: .25 }), cajas); m.castShadow = m.receiveShadow = true; cuadras.add(m); }
