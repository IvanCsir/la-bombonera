// El subsuelo: pasillo, vestuarios, sala de prensa y el túnel que sale al campo. Y los bancos de suplentes, al lado de la línea.
import * as THREE from 'three';
import { BANCOS, HOYOS, azar, copias, lienzo } from './planta.js';
import { S, AZUL, LUGARES, ORO, PLATA, anotar, remera, remeraB } from './adentro.js';
import { Ambiente, COPA, MUEBLES, MUNDO, escudo, it, lado, mirando, parche, pieza, rotulo, shield } from './interior.js';
import { Obra, materiales } from './obra.js';
import { pano } from './laminas.js';

const Y = -3.2, H = -.35, BLANCO = '#eceae4', [TUNEL, BAJADA] = HOYOS, muros = c => ({ todos: [[Y, H, 'muro', c]] });
const puerta = (a, l, c, w, texto) => { // hojas de vidrio esmerilado abiertas, con su manija y el cartel arriba
  if (texto) a.enMuro(l, c, Math.min(w + .5, 2.3), Y + 2.24, Y + 2.46, rotulo(texto, { w: 1024, h: 98, color: '#1a3f98' }), { z: .02 });
};

// ---------- La escalera que baja del paseo, y el pasillo ----------
{
  const a = new Ambiente('Pasillo de vestuarios', { arriba: '#8f9099', abajo: '#4a5468', fuerza: .42 }), o = a.obra, [x0, x1, z0, z1] = BAJADA;
  a.cuarto(MUNDO, { x: [-19, 14.6], z: [42.7, 45.5], y: [Y, H], piso: ['alfombra', '#2450a8'], techo: ['mate', '#f1efe9'], muros: { ...muros(BLANCO), x0: [[Y, H, 'madera', '#6b4a30']], x1: [[Y, H, 'madera', '#6b4a30']] }, vanos: { z1: [[x0, x1, H - Y], [-12.6, -10.6, 2.2], [1.4, 2.8, 2.2], [8.2, 12.8, 2.4]], z0: [[-8.8, -6.8, 2.2], [TUNEL[1], 11.4, 2.5]] } });
  for (let x = -17.5; x < 14; x += 4) a.luz(MUNDO, [x, H - .02, 44.1], [x + 2.6, H - .02, 44.1], 1.9, '#fff5e4', { ver: .09 });
  for (const [l, p] of [['z0', [[-19, -8.8], [-6.8, 9.05], [11.4, 14.6]]], ['z1', [[-19, -12.6], [-10.6, x0], [x1, 1.4], [2.8, 8.2], [12.8, 14.6]]]]) for (const [p0, p1] of p) { a.cajaEn(l, p0, p1, Y, Y + .12, 0, .02, 'liso', '#23262c'); a.cajaEn(l, p0, p1, Y + .95, Y + 1.12, 0, .012, 'liso', AZUL); a.cajaEn(l, p0, p1, Y + 1.12, Y + 1.22, 0, .012, 'liso', ORO); }
  puerta(a, 'z1', -11.6, 2, 'VESTUARIO PLANTEL'); puerta(a, 'z1', 2.1, 1.4, 'CUERPO TÉCNICO'); puerta(a, 'z0', -7.8, 2, 'SALA DE PRENSA'); for (const [p, q] of [[TUNEL[1] - .28, TUNEL[1]], [11.4, 11.68]]) a.cajaEn('z0', p, q, Y, H, 0, .05, 'liso', '#e6b41f'); a.enMuro('z0', 10.22, 2.3, Y + 2.51, Y + 2.8, rotulo('EL CAMINO A LA GLORIA', { w: 1024, h: 130, color: '#f3f1e6', fondo: '#1b3f9e' }), { emite: .25 });
  a.enMuro('x0', 44.1, 1.5, Y + .65, Y + 2.35, shield, { z: .05, emite: .1 }); a.enMuro('x1', 44.1, 1.5, Y + .65, Y + 2.35, shield, { z: .05, emite: .1 });
  // cuadros de camisetas en el pasillo
  for (const x of [-16.5, -14.4, -3.5, 0, 3.6, 6]) { a.cajaEn('z0', x - .5, x + .5, Y + 1.32, Y + 2.42, 0, .04, 'liso', '#17191d'); a.cajaEn('z0', x - .45, x + .45, Y + 1.37, Y + 2.37, .04, .045, 'liso', '#e9e6dc'); a.enMuro('z0', x, .76, Y + 1.42, Y + 2.32, x % 1 ? remera : remeraB, { z: .055 }); }
  // la escalera
  o.en(MUNDO); const T = 3.3; for (const [x, s] of [[x0, 1], [x1, -1]]) { const F = lado(MUNDO, s > 0 ? 'x0' : 'x1', x); o.en(F); const q = z => -s * z; o.cuad('muro', [q(z0 - .2), Y, 0], [q(z1), Y, 0], [q(z1), T, 0], [q(z0 - .2), H, 0], s > 0 ? AZUL : '#d8d2c4'); }
  o.en(MUNDO).cuad('mate', [x0, H, z0 - .2], [x1, H, z0 - .2], [x1, T, z1], [x0, T, z1], '#efece4'); o.cuad('alfombra', [x0, Y, z0], [x1, Y, z0], [x1, Y, z0 - .2], [x0, Y, z0 - .2], '#2450a8');
  a.escalones(MUNDO, [x0, x1], [z0, Y], [z1, S], 19, 'cemento', '#b5b0a6', '#d9a72a'); for (const x of [x0 + .08, x1 - .08]) a.caño(MUNDO, [[x, Y + .95, z0 - .1], [x, S + .95, z1 - .1]], .028);
  a.luz(MUNDO, [-2.8, 1.35, 48.4], [-2.8, 2.35, 50.2], 2.6, '#ffeed0', { ver: 0 });
  LUGARES.pasillo = [MUNDO, [-14, Y + 1.66, 44.2], [6, Y + 1.4, 43.9], 'Pasillo de vestuarios', 'En el subsuelo, camino al túnel'];
  anotar(a);
}

// Guardarropas abiertos: tabiques, estante, cajón y su camiseta colgada
function guardarropas(a, l, desde, hasta, ancho, azul) {
  const n = Math.floor((hasta - desde) / ancho), w = (hasta - desde) / n, F = a.muro(l), s = l === 'z0' || l === 'x1' ? 1 : -1, ropa = [], as = [], o = a.obra.en(F), P = .62, x0 = Math.min(s * desde, s * hasta);
  o.caja('liso', x0, x0 + n * w, Y, Y + .1, 0, P, '#9aa0a8'); o.caja('liso', x0, x0 + n * w, Y + 2.28, Y + 2.36, 0, P, BLANCO); o.caja('led', x0 + .05, x0 + n * w - .05, Y + 2.245, Y + 2.28, P - .1, P - .07, '#fff1d8'); o.plano('liso', x0, x0 + n * w, Y + .1, Y + 2.28, .015, azul);
  for (let i = 0; i <= n; i++) o.caja('liso', x0 + i * w - .02, x0 + i * w + .02, Y + .1, Y + 2.28, .02, P, BLANCO);
  for (let i = 0; i < n; i++) { const c = x0 + (i + .5) * w, a0 = c - w / 2 + .02, a1 = c + w / 2 - .02; o.caja('liso', a0, a1, Y + 1.86, Y + 1.9, .02, P - .02, BLANCO); o.caja('liso', a0, a1, Y + .1, Y + .42, .02, P + .02, '#f4f2ec'); o.caja('metal', c - .1, c + .1, Y + .3, Y + .32, P + .02, P + .04, '#9ba0a6'); o.caja('metal', a0, a1, Y + 1.76, Y + 1.78, .28, .3, '#b9bec3'); o.caja('liso', c - .24, c + .1, Y + 1.9, Y + 2.02 + azar() * .1, .15, .5, ['#1c3f94', '#e8e6df', '#d9a72a'][Math.floor(azar() * 3)]); ropa.push(it(F, c, Y + 1.35, .3, (azar() - .5) * .25)); as.push(it(F, c, Y + .42, P - .2, 0, { sx: .92, sy: .92, sz: .92 })); }
  a.poner(new THREE.PlaneGeometry(w * .78, .84), ropa, { mapa: remera, rugoso: .9 }); a.poner(MUEBLES.butaca(), as);
}

// ---------- Vestuario del plantel ----------
{
  const a = new Ambiente('Vestuario del plantel', { arriba: '#9c9ca4', abajo: '#46536e', fuerza: .45 }), o = a.obra, z = [45.7, 53.7], x = [-19, -4.6];
  a.cuarto(MUNDO, { x, z, y: [Y, H], piso: ['alfombra', '#1f479c'], techo: ['mate', '#f3f1eb'], muros: muros('#e6e4dd'), vanos: { z0: [[-12.6, -10.6, 2.2]] } });
  guardarropas(a, 'z1', x[0] + .65, x[1] - .65, .95, '#1c3f8f'); guardarropas(a, 'x0', z[0] + .1, z[1] - .65, .95, '#1c3f8f'); guardarropas(a, 'x1', z[0] + .1, z[1] - .65, .95, '#1c3f8f'); guardarropas(a, 'z0', -18.3, -13.2, .95, '#1c3f8f');
  // el escudo en la alfombra y el aro de luz encima
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.42, 4.1).rotateX(-Math.PI / 2), a.mat({ mapa: shield, rugoso: 1 })); m.position.set(-11.6, Y + .012, 49.5); m.rotation.y = Math.PI; m.userData.suelo = true; a.grupo.add(m); }
  for (const [p, q] of [[[-15.4, 47.7], [-7.8, 47.7]], [[-15.4, 51.4], [-7.8, 51.4]], [[-15.4, 47.7], [-15.4, 51.4]], [[-7.8, 47.7], [-7.8, 51.4]]]) a.luz(MUNDO, [p[0], H - .03, p[1]], [q[0], H - .03, q[1]], 2.6, '#fff4e2', { ver: .1 });
  a.luz(MUNDO, [-18, Y + 2.2, 53], [-5.6, Y + 2.2, 53], .5, '#fff1d8', { ver: 0, tam: .2 }); a.luz(MUNDO, [-18.3, Y + 2.2, 46], [-18.3, Y + 2.2, 53], .5, '#fff1d8', { ver: 0, tam: .2 }); a.luz(MUNDO, [-5.3, Y + 2.2, 46], [-5.3, Y + 2.2, 53], .5, '#fff1d8', { ver: 0, tam: .2 });
  a.cajaEn('z0', -9.9, -6.1, Y + 1.2, Y + 2.35, 0, .05, 'liso', '#f7f7f5'); a.enMuro('z0', -8, 3.6, Y + 1.25, Y + 2.3, lienzo(1024, 300, (c, w, h) => { c.fillStyle = '#f8f8f6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1b6a3a'; c.lineWidth = 5; c.strokeRect(300, 24, 430, h - 48); c.beginPath(); c.moveTo(515, 24); c.lineTo(515, h - 24); c.arc(515, h / 2, 42, 0, 7); c.stroke(); for (let i = 0; i < 11; i++) { c.fillStyle = i % 2 ? '#1a47a8' : '#e0a92a'; c.beginPath(); c.arc([330, 392, 380, 380, 392, 450, 440, 450, 580, 600, 580][i], [150, 60, 118, 182, 240, 80, 150, 220, 70, 150, 230][i], 11, 0, 7); c.fill(); } c.strokeStyle = '#c0352a'; c.beginPath(); c.moveTo(600, 150); c.lineTo(690, 110); c.moveTo(450, 80); c.lineTo(560, 56); c.stroke(); }), { z: .056 });
  LUGARES.vestuario = [MUNDO, [-11.6, Y + 1.66, 46.3], [-12.3, Y + 1.15, 53], 'Vestuario del plantel', 'El modelo no copia los lugares de cada jugador'];
  anotar(a);
}

// ---------- Vestuario del cuerpo técnico ----------
{
  const a = new Ambiente('Vestuario del cuerpo técnico', { arriba: '#9c9ca4', abajo: '#4d5870', fuerza: .45 }), o = a.obra, x = [-1, 6.4], z = [45.7, 52.2];
  a.cuarto(MUNDO, { x, z, y: [Y, H], piso: ['alfombra', '#24509f'], techo: ['mate', '#f3f1eb'], muros: muros('#e9e7e0'), vanos: { z0: [[1.4, 2.8, 2.2]] } });
  guardarropas(a, 'z1', x[0] + .1, x[1] - .1, 1, '#8d939b'); a.luz(MUNDO, [0, H - .03, 47.6], [5.4, H - .03, 47.6], 3, '#fff4e2'); a.luz(MUNDO, [0, H - .03, 50], [5.4, H - .03, 50], 3, '#fff4e2'); a.luz(MUNDO, [-.8, Y + 2.2, 51.5], [6.2, Y + 2.2, 51.5], .5, '#fff1d8', { ver: 0, tam: .2 });
  a.poner(MUEBLES.redonda(), [it(MUNDO, 2.7, Y, 48.7)]); const r = [0, 1, 2, 3, 4].map(i => { const g = i * 1.257 + .3; return it(MUNDO, 2.7 + Math.sin(g) * 1.25, Y, 48.7 + Math.cos(g) * 1.25, g + Math.PI + (azar() - .5) * .5); }); a.poner(MUEBLES.oficina('#1d4596', '#1a1c20'), r.slice(0, 3)); a.poner(MUEBLES.oficina('#1c1e22', '#1a1c20'), r.slice(3));
  a.cajaEn('x1', 47.6, 49.6, Y + 1.15, Y + 2.3, 0, .06, 'liso', '#08090b'); a.enMuro('x1', 48.6, 1.9, Y + 1.2, Y + 2.25, lienzo(640, 360, (c, w, h) => { c.fillStyle = '#2f7a35'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(50, 40, w - 100, h - 80); c.beginPath(); c.moveTo(w / 2, 40); c.lineTo(w / 2, h - 40); c.arc(w / 2, h / 2, 44, 0, 7); c.stroke(); for (let i = 0; i < 20; i++) { c.fillStyle = i % 2 ? '#1c3fa0' : '#eee'; c.fillRect(70 + azar() * 500, 60 + azar() * 240, 9, 14); } }), { z: .065, emite: 1.3 });
  o.en(MUNDO).caja('liso', -.95, -.35, Y, Y + .75, 46.4, 47.6, '#e6e4de'); o.caja('liso', -.9, -.42, Y + .75, Y + 1.05, 46.7, 47.3, '#35383d'); a.enMuro('x0', 49.2, 1.2, Y + .9, Y + 2.3, shield, { emite: .1 });
  LUGARES.tecnico = [MUNDO, [1.9, Y + 1.66, 46.2], [3, Y + .9, 51], 'Vestuario del cuerpo técnico', 'Con la mesa donde se arma el equipo'];
  anotar(a);
}

// ---------- Sala de espera ----------
{
  const a = new Ambiente('Sala de espera', { arriba: '#a39c8f', abajo: '#7b654a', fuerza: .45 }), o = a.obra, x = [6.8, 14.6], z = [45.7, 51.7];
  a.cuarto(MUNDO, { x, z, y: [Y, H], piso: ['parquet', '#b48a5c'], techo: ['mate', '#f3f1eb'], muros: { ...muros('#ece9e1'), z1: [[Y, H, 'madera', '#5a4030']] }, vanos: { z0: [[8.2, 12.8, 2.4]] } });
  a.enMuro('z1', 10.7, 1.9, Y + .5, Y + 2.7, shield, { z: .05, emite: .12 }); for (const q of [47.3, 49.8]) a.luz(MUNDO, [8, H - .03, q], [13.4, H - .03, q], 3, '#ffefd6'); a.luz(MUNDO, [9, H - .1, 51.2], [12.4, H - .1, 51.2], 1, '#ffe2b4', { ver: 0 });
  a.poner(MUEBLES.sillon(2.2), [it(MUNDO, 7.4, Y, 49, Math.PI / 2), it(MUNDO, 14, Y, 49, -Math.PI / 2)]); a.poner(MUEBLES.sillon(.85), [it(MUNDO, 9, Y, 51, Math.PI), it(MUNDO, 12.4, Y, 51, Math.PI)]); o.en(MUNDO).caja('madera', 10, 11.4, Y + .34, Y + .4, 48.5, 49.4, '#6b4a30'); for (const [p, q] of [[10.05, 48.55], [11.3, 48.55], [10.05, 49.3], [11.3, 49.3]]) o.caja('liso', p, p + .05, Y, Y + .34, q, q + .05, '#22242a'); a.poner(COPA, [it(MUNDO, 10.7, Y + .4, 48.95, 0, { sx: .5, sy: .5, sz: .5 })], PLATA);
  anotar(a);
}

// ---------- Sala de prensa ----------
{
  const a = new Ambiente('Sala de prensa', { arriba: '#8f7a52', abajo: '#6b5230', fuerza: .4 }), o = a.obra, x = [-19, -5], z = [32.6, 42.5], AM = '#dca01f';
  a.cuarto(MUNDO, { x, z, y: [Y, H], piso: ['alfombra', '#3a3f49'], techo: ['mate', '#4c4338'], muros: { ...muros(AM), x0: [[Y, H, 'liso', '#1d2027']] }, vanos: { z1: [[-8.8, -6.8, 2.2]] } });
  for (let q = z[0] + .3; q < z[1]; q += .34) o.en(MUNDO).caja('liso', -16.4, x[1], H - .12, H - .02, q, q + .07, '#a5794a'); for (const q of [34.2, 36.4, 38.6, 40.8]) a.luz(MUNDO, [-15.6, H - .14, q], [-6, H - .14, q], 2.6, '#fff0d8', { ver: .09 });
  a.luz(MUNDO, [-16.6, H - .1, 34], [-16.6, H - .1, 41], 3, '#fff6e6', { ver: .06 });
  // tarima, mesa larga, sillones y fondo
  o.en(MUNDO).caja('alfombra', x[0], -15.6, Y, Y + .22, z[0], z[1], '#2a2e37'); o.caja('liso', -17.1, -16.3, Y + .22, Y + .98, 33.9, 41.2, '#1a1410'); o.caja('madera', -16.3, -16.26, Y + .22, Y + .95, 33.9, 41.2, '#3a2a1e'); o.caja('liso', -17.2, -16.2, Y + .98, Y + 1.03, 33.8, 41.3, '#2b211a');
  a.enMuro('x0', 37.55, 8.2, Y + .5, Y + 2.75, lienzo(1640, 450, (c, w, h) => { c.fillStyle = '#152c66'; c.fillRect(0, 0, w, h); for (let j = 0; j < 3; j++) for (let i = 0; i < 11; i++) escudo(c, (i + .5 + (j % 2 - .5) * .5) * w / 11, (j + .5) * h / 3, 118); }), { z: .05 });
  a.poner(MUEBLES.gerente('#1f4ea8'), [35.2, 36.8, 38.4, 40].map(q => it(MUNDO, -17.75, Y + .22, q, Math.PI / 2))); a.poner(pieza([[new THREE.CylinderGeometry(.05, .06, .03, 12).translate(0, .015, 0), '#111'], [new THREE.CylinderGeometry(.008, .008, .3, 6).rotateZ(-.4).translate(-.06, .16, 0), '#222'], [new THREE.SphereGeometry(.03, 10, 8).translate(-.12, .31, 0), '#333']]), [35.2, 36.8, 38.4, 40].map(q => it(MUNDO, -16.75, Y + 1.03, q)));
  const sillas = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) if (j !== 5 && j !== 6) sillas.push(it(MUNDO, -13.6 + i * 1.12, Y, 33.6 + j * .72, -Math.PI / 2 + (azar() - .5) * .06)); a.poner(MUEBLES.prensa(), sillas);
  for (const q of [33, 42.1]) { o.caja('liso', -15.9, -15.5, Y + 1.5, Y + 2.3, q - .2, q + .2, '#0e0f12'); o.caja('metal', -15.72, -15.68, Y + .2, Y + 1.5, q - .02, q + .02, '#55595f'); }
  a.cajaEn('z0', -14.5, -11.7, Y + 1.1, Y + 2.65, 0, .05, 'liso', '#101216'); a.enMuro('z0', -13.1, 2.7, Y + 1.15, Y + 2.6, lienzo(896, 480, (c, w, h) => { c.fillStyle = '#0f2f80'; c.fillRect(0, 0, w, h); c.fillStyle = ORO; c.fillRect(0, h * .4, w, h * .2); escudo(c, w / 2, h / 2, h * .8); }), { z: .055, emite: 1 }); a.enMuro('x1', 37.5, 3, Y + .4, Y + 2.6, lienzo(900, 660, (c, w, h) => { c.fillStyle = AM; c.fillRect(0, 0, w, h); escudo(c, w / 2, h / 2, h * .95); }), { z: .03 });
  LUGARES.prensa = [MUNDO, [-6.1, Y + 1.66, 37.55], [-19, Y + 1.25, 37.55], 'Sala de prensa', 'Donde hablan el técnico y los jugadores'];
  anotar(a);
}

// ---------- El túnel ----------
{
  const a = new Ambiente('El túnel', { arriba: '#7f8fc0', abajo: '#3f5a4a', fuerza: .42, siempre: true }), o = a.obra, [x0, x1, z0, z1] = TUNEL, X = 11.4, BE = '#2048b4', VE = '#dcc4b4';
  a.cuarto(MUNDO, { x: [x1, X], z: [z0, 42.5], y: [Y, H], piso: ['cesped', VE], techo: ['metal', '#dfe2e5'], muros: muros(BE), vanos: { x0: [[z0, z1, H - Y]], z1: [[x1, X, 2.5]] } });
  // el hueco, con una pared de césped y la otra pintada
  const Q = .04; o.en(MUNDO); o.cuad('muro', [x0, Y, z1], [x1, Y, z1], [x1, Q, z1], [x0, Q, z1], BE); o.cuad('muro', [x0, Y, z0], [x1, Y, z0], [x1, Q, z0], [x0, Q, z0], BE); o.cuad('muro', [x0, Y, z0], [x0, Y, z1], [x0, Q, z1], [x0, Q, z0], BE); o.cuad('muro', [x1, H, z0], [x1, H, z1], [x1, Q, z1], [x1, Q, z0], ORO);
  const F = mirando(0, 0, -1, 0); a.escalones(F, [z0, z1], [-x1, Y], [-x0, Q], 18, 'cesped', VE);
  for (const z of [z0 + .09, z1 - .09]) a.caño(F, [[z, Y, -x1 + .15], [z, Y + 1, -x1 + .15], [z, Q + .95, -x0 - .25], [z, Q + .1, -x0 - .25]], .03);
  o.en(MUNDO); for (const [p, q, r, s] of [[x0 - .16, x1 + .16, z0 - .16, z0], [x0 - .16, x1 + .16, z1, z1 + .12], [x1, x1 + .16, z0, z1]]) o.caja('liso', p, q, .0, .13, r, s, '#e6b120'); o.caja('liso', x0 - .16, x0, 0, .045, z0, z1, '#e6b120');
  for (const [p, q] of [[37, 38.4], [40.7, 42]]) a.luz(MUNDO, [X - .16, H - .16, p], [X - .16, H - .16, q], 1.9, '#f2f6ff', { ver: .1 }); a.luz(MUNDO, [x0 + .4, 1.4, 37.2], [x1 - .6, 1, 37.2], 13, '#dfeaff', { dia: true, tam: 1.4 });
  a.enMuro('z0', 10.22, .62, Y + 1.75, Y + 2.5, shield, { emite: .12 }); a.enMuro('z0', 10.22, 1.5, Y + 1.05, Y + 1.6, rotulo(['ACÁ EMPIEZA', 'LA BOMBONERA'], { w: 1024, h: 376, color: '#f0c02c' }), { emite: .1 });
  // paños en dos tintas con jugadores genéricos, del zócalo al techo
  const alto = [Y + .14, H - .04], t = (l, c, w, tinta, figuras) => a.enMuro(l, c, w, ...alto, pano(Math.round(w * 340), 920, tinta, figuras), { z: .012, rugoso: .5 });
  t('x1', 41.1, 2.5, 'oro', [[.32, 'parado', .82], [.68, 'festeja', .78, -1]]); t('x1', 38.9, 1.7, 'azul', [[.5, 'corre', .82]]); t('x1', 37.2, 1.5, 'oro', [[.5, 'saluda', .82, -1]]); t('x0', 41.2, 2.3, 'oro', [[.3, 'corre', .8], [.72, 'parado', .82]]); t('x0', 39.1, 1.7, 'azul', [[.5, 'festeja', .78]]);
  o.en(MUNDO).bloque('liso', x1, X, H - .42, H, 39.9, 40.08, '#e8c32a'); // el dintel amarillo a mitad de camino
  for (const x of [x1 + .02, X - .12]) o.caja('liso', x, x + .1, Y, Y + .14, 38.2, 42.4, '#18327e'); for (const [x, s] of [[x1 + .05, 1], [X - .1, -1]]) { o.caja('liso', x, x + .05, Y, Y + 2.35, 41.55, 42.45, '#e9ebec'); for (const [p, q] of [[.25, 1.05], [1.25, 2.15]]) o.caja('liso', x + s * .03, x + .05 + s * .03, Y + p, Y + q, 41.7, 42.3, '#c9d3e6'); }
  LUGARES.tunel = [MUNDO, [10.3, Y + 1.66, 37.3], [4.2, -.5, 37.22], 'El túnel', 'Los escalones que salen al campo'];
  anotar(a);
}

// ---------- Los bancos de suplentes ----------
export const banco = new THREE.Group();
{
  const o = new Obra().en(MUNDO), Z0 = 36.95, Z1 = 39.45, A = '#1d4aa2', T = 2.2, as = [];
  for (const [x0, x1] of BANCOS) {
    o.caja('liso', x0 - .1, x1 + .1, T, T + .14, Z0 - .45, Z1, '#132a63'); o.caja('liso', x0 - .1, x1 + .1, T - .1, T + .16, Z0 - .5, Z0 - .42, '#d9a524'); o.plano('muro', x0, x1, 0, T, Z1 - .01, A); o.cuad('muro', [x0, 0, Z1 - .02], [x1, 0, Z1 - .02], [x1, T, Z1 - .02], [x0, T, Z1 - .02], '#a8361c');
    for (const [a, b] of [[x0 - .1, x0], [x1, x1 + .1]]) { o.caja('muro', a, b, 0, T, Z0 + 1.1, Z1, A); o.caja('liso', a, b, 0, 1, Z0, Z0 + 1.1, A); o.caja('liso', a, b, 1, T, Z0, Z0 + .07, A); }
    o.caja('muro', x0 + .2, x1 - .2, .04, .3, Z0 + 1.35, Z1 - .05, '#2350a8'); const n = 9, w = (x1 - x0 - 1.6) / n; for (let i = 0; i < n; i++) { as.push({ x: x0 + .8 + (i + .5) * w, y: .04, z: Z0 + .85, giro: Math.PI }); if (i < n - 1) as.push({ x: x0 + .8 + (i + 1) * w, y: .3, z: Z0 + 1.95, giro: Math.PI }); } o.caja('liso', x0 + .5, x1 - .5, .2, .26, Z0 + .75, Z0 + .95, '#2a5fc4');
  }
  { // la Virgen, en un nicho de la pared del costado
    const x = BANCOS[0][0] + .02, F = lado(MUNDO, 'x0', x), z = -(Z0 + 1.75); o.en(F).caja('liso', z - .24, z + .24, 1, 1.85, 0, .05, '#c99a35'); o.caja('liso', z - .19, z + .19, 1.05, 1.8, .05, .055, '#0f2350');
    const p = pieza([[new THREE.ConeGeometry(.12, .46, 14).translate(0, .23, 0), '#2c62c4'], [new THREE.SphereGeometry(.055, 12, 10).translate(0, .49, 0), '#d9ac86'], [new THREE.SphereGeometry(.075, 12, 10, 0, 6.3, 0, 1.7).translate(0, .5, -.02), '#e8e6df'], [new THREE.TorusGeometry(.1, .009, 6, 20).translate(0, .53, -.04), '#e6b437']]), m = copias(p, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }), [it(F, z, 1.12, .16)]); banco.add(m);
  }
  o.levantar(banco, materiales()); const silla = MUEBLES.tribuna(), b = copias(silla, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42 }), as); b.castShadow = b.receiveShadow = true; banco.add(b, copias(parche(silla.userData.escudo), new THREE.MeshStandardMaterial({ map: shield, alphaTest: .5, roughness: .5 }), as));
  LUGARES.banco = [MUNDO, [-11.5, 1.32, 38.1], [-2, 1.6, 0], 'El banco de suplentes', 'A un paso de la línea, del lado de la platea'];
}
