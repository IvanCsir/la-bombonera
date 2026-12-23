// El subsuelo: pasillo, vestuarios, sala de prensa y el túnel que sale al campo. Y enfrente, bajo la platea baja, los bancos de suplentes y los palcos a nivel del campo.
import * as THREE from 'three';
import { BAJOS, BANCOS, FILAS_BAJAS, FOSO, HOYOS, azar, copias, lienzo } from './planta.js';
import { S, AZUL, LUGARES, ORO, anotar, remera, remeraB } from './adentro.js';
import { ponerCopa } from './copas.js';
import { Ambiente, MUEBLES, MUNDO, escudo, it, lado, mirando, parche, pieza, rotulo, shield } from './interior.js';
import { Obra, materiales } from './obra.js';
import { pano } from './laminas.js';

const Y = -3.2, H = -.35, BLANCO = '#eceae4', ALTURA = 1.66, [TUNEL, BAJADA] = HOYOS, TX = -7.183, PRENSA = { ...MUNDO, x: -6 }, muros = c => ({ todos: [[Y, H, 'muro', c]] });
const puerta = (a, l, c, w, texto) => { // hojas de vidrio esmerilado abiertas, con su manija y el cartel arriba
  if (texto) a.enMuro(l, c, Math.min(w + .5, 2.3), Y + 2.24, Y + 2.46, rotulo(texto, { w: 1024, h: 98, color: '#1a3f98' }), { z: .02 });
};

// ---------- La escalera que baja del paseo, y el pasillo ----------
{
  const a = new Ambiente('Pasillo de vestuarios', { arriba: '#8f9099', abajo: '#4a5468', fuerza: .42 }), o = a.obra, [x0, x1, z0, z1] = BAJADA;
  a.cuarto(MUNDO, { x: [-19, 14.6], z: [42.7, 45.5], y: [Y, H], piso: ['alfombra', '#2450a8'], techo: ['mate', '#f1efe9'], muros: { ...muros(BLANCO), x0: [[Y, H, 'madera', '#6b4a30']], x1: [[Y, H, 'madera', '#6b4a30']] }, vanos: { z1: [[x0, x1, H - Y], [-12.6, -10.6, 2.2], [1.4, 2.8, 2.2], [8.2, 12.8, 2.4]], z0: [[-14.8, -12.8, 2.2], [TX - .9, TX + .9, 2.5]] } });
  for (let x = -17.5; x < 14; x += 4) a.luz(MUNDO, [x, H - .02, 44.1], [x + 2.6, H - .02, 44.1], 1.9, '#fff5e4', { ver: .09 });
  for (const [l, p] of [['z0', [[-19, -14.8], [-12.8, TX - .9], [TX + .9, 14.6]]], ['z1', [[-19, -12.6], [-10.6, x0], [x1, 1.4], [2.8, 8.2], [12.8, 14.6]]]]) for (const [p0, p1] of p) { a.cajaEn(l, p0, p1, Y, Y + .12, 0, .02, 'liso', '#23262c'); a.cajaEn(l, p0, p1, Y + .95, Y + 1.12, 0, .012, 'liso', AZUL); a.cajaEn(l, p0, p1, Y + 1.12, Y + 1.22, 0, .012, 'liso', ORO); }
  puerta(a, 'z1', -11.6, 2, 'VESTUARIO PLANTEL'); puerta(a, 'z1', 2.1, 1.4, 'CUERPO TÉCNICO'); puerta(a, 'z0', -13.8, 2, 'SALA DE PRENSA'); for (const [p, q] of [[TX - 1.18, TX - .9], [TX + .9, TX + 1.18]]) a.cajaEn('z0', p, q, Y, H, 0, .05, 'liso', '#e6b41f'); a.enMuro('z0', TX, 2.3, Y + 2.51, Y + 2.8, rotulo('EL CAMINO A LA GLORIA', { w: 1024, h: 130, color: '#f3f1e6', fondo: '#1b3f9e' }), { emite: .25 });
  a.enMuro('x0', 44.1, 1.5, Y + .65, Y + 2.35, shield, { z: .05, emite: .1 }); a.enMuro('x1', 44.1, 1.5, Y + .65, Y + 2.35, shield, { z: .05, emite: .1 });
  // cuadros de camisetas en el pasillo
  for (const x of [-16.5, -10.5, -3.4, 0, 3.6, 6, 9.4]) { a.cajaEn('z0', x - .5, x + .5, Y + 1.32, Y + 2.42, 0, .04, 'liso', '#17191d'); a.cajaEn('z0', x - .45, x + .45, Y + 1.37, Y + 2.37, .04, .045, 'liso', '#e9e6dc'); a.enMuro('z0', x, .76, Y + 1.42, Y + 2.32, x % 1 ? remera : remeraB, { z: .055 }); }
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
  a.poner(MUEBLES.sillon(2.2), [it(MUNDO, 7.4, Y, 49, Math.PI / 2), it(MUNDO, 14, Y, 49, -Math.PI / 2)]); a.poner(MUEBLES.sillon(.85), [it(MUNDO, 9, Y, 51, Math.PI), it(MUNDO, 12.4, Y, 51, Math.PI)]); o.en(MUNDO).caja('madera', 10, 11.4, Y + .34, Y + .4, 48.5, 49.4, '#6b4a30'); for (const [p, q] of [[10.05, 48.55], [11.3, 48.55], [10.05, 49.3], [11.3, 49.3]]) o.caja('liso', p, p + .05, Y, Y + .34, q, q + .05, '#22242a'); ponerCopa(a, 'torneo', [it(MUNDO, 10.7, Y + .4, 48.95, 0, { sx: .6, sy: .6, sz: .6 })]);
  anotar(a);
}

// ---------- Sala de prensa ----------
{
  const a = new Ambiente('Sala de prensa', { arriba: '#8f7a52', abajo: '#6b5230', fuerza: .4 }), o = a.obra, x = [-19, -5], z = [32.6, 42.5], AM = '#dca01f';
  a.cuarto(PRENSA, { x, z, y: [Y, H], piso: ['alfombra', '#3a3f49'], techo: ['mate', '#4c4338'], muros: { ...muros(AM), x0: [[Y, H, 'liso', '#1d2027']] }, vanos: { z1: [[-8.8, -6.8, 2.2]] } });
  for (let q = z[0] + .3; q < z[1]; q += .34) o.en(PRENSA).caja('liso', -16.4, x[1], H - .12, H - .02, q, q + .07, '#a5794a'); for (const q of [34.2, 36.4, 38.6, 40.8]) a.luz(PRENSA, [-15.6, H - .14, q], [-6, H - .14, q], 2.6, '#fff0d8', { ver: .09 });
  a.luz(PRENSA, [-16.6, H - .1, 34], [-16.6, H - .1, 41], 3, '#fff6e6', { ver: .06 });
  // tarima, mesa larga, sillones y fondo
  o.en(PRENSA).caja('alfombra', x[0], -15.6, Y, Y + .22, z[0], z[1], '#2a2e37'); o.caja('liso', -17.1, -16.3, Y + .22, Y + .98, 33.9, 41.2, '#1a1410'); o.caja('madera', -16.3, -16.26, Y + .22, Y + .95, 33.9, 41.2, '#3a2a1e'); o.caja('liso', -17.2, -16.2, Y + .98, Y + 1.03, 33.8, 41.3, '#2b211a');
  a.enMuro('x0', 37.55, 8.2, Y + .5, Y + 2.75, lienzo(1640, 450, (c, w, h) => { c.fillStyle = '#152c66'; c.fillRect(0, 0, w, h); for (let j = 0; j < 3; j++) for (let i = 0; i < 11; i++) escudo(c, (i + .5 + (j % 2 - .5) * .5) * w / 11, (j + .5) * h / 3, 118); }), { z: .05 });
  a.poner(MUEBLES.gerente('#1f4ea8'), [35.2, 36.8, 38.4, 40].map(q => it(PRENSA, -17.75, Y + .22, q, Math.PI / 2))); a.poner(pieza([[new THREE.CylinderGeometry(.05, .06, .03, 12).translate(0, .015, 0), '#111'], [new THREE.CylinderGeometry(.008, .008, .3, 6).rotateZ(-.4).translate(-.06, .16, 0), '#222'], [new THREE.SphereGeometry(.03, 10, 8).translate(-.12, .31, 0), '#333']]), [35.2, 36.8, 38.4, 40].map(q => it(PRENSA, -16.75, Y + 1.03, q)));
  const sillas = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) if (j !== 5 && j !== 6) sillas.push(it(PRENSA, -13.6 + i * 1.12, Y, 33.6 + j * .72, -Math.PI / 2 + (azar() - .5) * .06)); a.poner(MUEBLES.prensa(), sillas);
  for (const q of [33, 42.1]) { o.caja('liso', -15.9, -15.5, Y + 1.5, Y + 2.3, q - .2, q + .2, '#0e0f12'); o.caja('metal', -15.72, -15.68, Y + .2, Y + 1.5, q - .02, q + .02, '#55595f'); }
  a.cajaEn('z0', -14.5, -11.7, Y + 1.1, Y + 2.65, 0, .05, 'liso', '#101216'); a.enMuro('z0', -13.1, 2.7, Y + 1.15, Y + 2.6, lienzo(896, 480, (c, w, h) => { c.fillStyle = '#0f2f80'; c.fillRect(0, 0, w, h); c.fillStyle = ORO; c.fillRect(0, h * .4, w, h * .2); escudo(c, w / 2, h / 2, h * .8); }), { z: .055, emite: 1 }); a.enMuro('x1', 37.5, 3, Y + .4, Y + 2.6, lienzo(900, 660, (c, w, h) => { c.fillStyle = AM; c.fillRect(0, 0, w, h); escudo(c, w / 2, h / 2, h * .95); }), { z: .03 });
  LUGARES.prensa = [PRENSA, [-6.1, Y + 1.66, 37.55], [-19, Y + 1.25, 37.55], 'Sala de prensa', 'Donde hablan el técnico y los jugadores'];
  anotar(a);
}

// ---------- El túnel ----------
// El recorrido, de adentro hacia afuera: un tramo recto desde el pasillo, un codo, dos escalones, la curva a la derecha,
// otros dos escalones y la escalera larga, que arranca torcida, dobla a la izquierda y sale derecho hacia Brandsen.
{
  const a = new Ambiente('El túnel', { arriba: '#7f8fc0', abajo: '#3f5a4a', fuerza: .42, siempre: true }), o = a.obra, [x0, x1, z0, z1] = TUNEL, BE = '#2048b4', VE = '#dcc4b4', LO = '#dfe2e4', Q = .04, W = (z1 - z0) / 2, ZM = (z0 + z1) / 2, G = Math.PI / 180;
  // Un corte del camino: su centro, hacia dónde se va (en grados) y sus dos orillas, izquierda y derecha
  const corte = (x, z, g, e = 1) => { const s = Math.sin(g * G) * W * e, c = Math.cos(g * G) * W * e; return { x, z, g, i: [x + s, z - c], d: [x - s, z + c] }; }, atras = (p, g, l) => [p[0] - Math.cos(g * G) * l, p[1] - Math.sin(g * G) * l];
  const G1 = 35, G0 = -40, Y1 = Y + .34, Y2 = Y + .68, RC = 2, CX = x1 - 2.1, sub = [];
  const pie = [CX - RC * Math.sin(G1 * G), ZM - RC * (1 - Math.cos(G1 * G))]; sub.push(corte(...atras(pie, G1, .6), G1), corte(...atras(pie, G1, .3), G1)); for (let k = 4; k > 0; k--) { const f = G1 * k / 4; sub.push(corte(CX - RC * Math.sin(f * G), ZM - RC * (1 - Math.cos(f * G)), f)); } for (let k = 0; k <= 7; k++) sub.push(corte(CX + k * .3, ZM, 0));
  const P = [sub[0].x, sub[0].z], V2 = atras(P, G1, 4), V1 = atras(V2, G0, 4.2), codo = (v, g, h) => corte(...v, (g + h) / 2, 1 / Math.cos((h - g) / 2 * G)), k0 = corte(TX, 42.6, -90), k1 = codo(V1, -90, G0), k2 = codo(V2, G0, G1), en1 = l => corte(...atras(V2, G0, l), G0), en2 = l => corte(...atras(P, G1, l), G1);
  if (Math.abs(V1[0] - TX) > .01) console.warn('El túnel no llega al pasillo', V1[0]);
  o.en(MUNDO); const p3 = ([x, z], y) => [x, y, z];
  const tramo = (A, B, y, ta = H, tb = ta) => { o.cuad('cesped', p3(A.d, y), p3(B.d, y), p3(B.i, y), p3(A.i, y), VE); for (const l of ['i', 'd']) o.cuad('muro', p3(A[l], y), p3(B[l], y), p3(B[l], tb), p3(A[l], ta), BE); if (ta !== null) o.cuad('metal', p3(A.i, ta), p3(B.i, tb), p3(B.d, tb), p3(A.d, ta), '#dfe2e5'); }, alza = (A, y, h) => o.cuad('cesped', p3(A.i, y), p3(A.d, y), p3(A.d, h), p3(A.i, h), VE);
  // los tramos bajos, con el cielorraso que baja hasta el dintel de los primeros escalones
  const D = H - .36, b0 = en1(1.9), b1 = en1(1.6), c0 = en2(1.5), c1 = en2(1.2), m = en1(3.2); tramo(k0, k1, Y); tramo(k1, m, Y); tramo(m, b0, Y, H, D); alza(b0, Y, Y + .17); tramo(b0, b1, Y + .17, D); alza(b1, Y + .17, Y1); o.cuad('muro', p3(b1.i, D), p3(b1.d, D), p3(b1.d, H), p3(b1.i, H), BE); tramo(b1, k2, Y1); tramo(k2, c0, Y1); alza(c0, Y1, Y1 + .17); tramo(c0, c1, Y1 + .17); alza(c1, Y1 + .17, Y2); tramo(c1, sub[0], Y2);
  // la escalera: abajo queda en parte bajo el borde de la cancha, y desde la curva ya está a cielo abierto
  const n = sub.length, dy = (Q - Y2) / n, T = .03, B = -.03;
  sub.forEach((A, k) => { const y = Y2 + k * dy, S = sub[k + 1]; alza(A, y, y + dy); if (!S) return; o.cuad('cesped', p3(A.d, y + dy), p3(S.d, y + dy), p3(S.i, y + dy), p3(A.i, y + dy), VE); const f = k >= 6 ? Q : B; o.cuad('muro', p3(A.i, y + dy), p3(S.i, y + dy), p3(S.i, f), p3(A.i, f), BE); o.cuad('muro', p3(A.d, y + dy), p3(S.d, y + dy), p3(S.d, k >= 6 ? Q : T), p3(A.d, k >= 6 ? Q : T), BE);
    if (k < 6) { o.cuad('liso', p3(A.d, T), p3(S.d, T), [S.d[0], T, z1], [A.d[0], T, z1], LO); if (S.i[1] < z0) o.cuad('muro', p3(A.i, B), p3(S.i, B), [S.i[0], B, z0], [A.i[0], B, z0], '#c9ccd0'); else o.cuad('muro', p3(A.i, B), p3(A.i, B), p3(S.i, B), [A.i[0], B, z0], '#c9ccd0'); } });
  { const A = sub[0], f = (A.d[1] - z0) / (A.d[1] - A.i[1]), X = A.d[0] + (A.i[0] - A.d[0]) * f; o.cuad('muro', p3(A.d, H), [X, H, z0], [X, T, z0], p3(A.d, T), ORO); o.cuad('muro', [X, H, z0], p3(A.i, H), p3(A.i, B), [X, B, z0], ORO); o.cuad('liso', [x0, T, z0], [x0, T, A.d[1]], p3(A.d, T), [X, T, z0], LO); o.cuad('liso', [x0, T, A.d[1]], [x0, T, z1], [A.d[0], T, z1], p3(A.d, T), LO); o.cuad('muro', [X, B, z0], p3(A.i, B), p3(A.i, B), [A.i[0], B, z0], '#c9ccd0'); o.cuad('muro', [X, B - .01, z0], [CX, B - .01, z0], [CX, Q, z0], [X, Q, z0], LO); }
  o.cuad('muro', [x1, B, z0], [x1, B, z1], [x1, Q, z1], [x1, Q, z0], BE); for (const [p, q, r, s] of [[x0 - .16, x1 + .16, z0 - .16, z0], [x0 - .16, x1 + .16, z1, z1 + .12], [x0 - .16, x0, z0, z1]]) o.caja('liso', p, q, .0, .13, r, s, LO); o.caja('liso', x1, x1 + .16, 0, .045, z0, z1, LO);
  o.bloque('muro', x0 - .06, x0, 0, .46, z0, z1, '#12285f'); // el fondo, bajo la tapa
  // pasamanos a los dos lados de la escalera
  for (const l of ['i', 'd']) a.caño(MUNDO, sub.map((A, k) => { const c = [A.x, A.z], f = .07 / W; return [A[l][0] + (c[0] - A[l][0]) * f, Y2 + k * dy + 1, A[l][1] + (c[1] - A[l][1]) * f]; }).filter(p => p[1] < .1), .024);
  // marcos sobre cada tramo: z hacia donde se camina, x hacia la izquierda; y sobre sus paredes
  const via = ([x, z], g) => mirando(x, z, Math.cos(g * G), Math.sin(g * G)), F0 = via([TX, 42.5], -90), F1 = via(V1, G0), F2 = via(V2, G1), pared = (F, l, s) => { const e = l === 'i' ? 1 : -1; return mirando(F.x + F.tx * W * e + F.nx * s, F.z + F.tz * W * e + F.nz * s, -F.tx * e, -F.tz * e); };
  for (const [F, y, s, t] of [[F0, Y, 0, 5.2], [F1, Y, .5, 2.2], [F2, Y1, .8, 2.4]]) for (const l of ['i', 'd']) o.en(pared(F, l, (s + t) / 2)).caja('liso', -(t - s) / 2, (t - s) / 2, y, y + .14, 0, .02, '#18327e');
  for (const s of [.7, 4.1]) a.luz(F0, [0, H - .03, s], [0, H - .03, s + 1.3], 1.9, '#f2f6ff', { ver: .1 }); a.luz(F1, [0, H - .03, .5], [0, H - .03, 1], 1.3, '#f2f6ff', { ver: .1 }); a.luz(F1, [-.6, H - .05, 2.85], [.6, H - .05, 2.85], 1.7, '#f2f6ff', { ver: .08 }); a.luz(F2, [0, H - .03, 1], [0, H - .03, 2], 1.6, '#f2f6ff', { ver: .1 }); a.luz(F2, [-.6, H - .04, 3.7], [.6, H - .04, 3.7], 1.5, '#f2f6ff', { ver: .08 });
  a.luz(MUNDO, [x1 - .4, 1.4, ZM], [CX - .6, 1, ZM], 13, '#dfeaff', { dia: true, tam: 1.4 });
  // paños en dos tintas con jugadores genéricos, del zócalo al techo
  const t = (F, l, s, w, tinta, figuras, y0 = Y, y1 = H) => a.cartel(pared(F, l, s), -w / 2, w / 2, y0 + .14, y1 - .04, .012, pano(Math.round(w * 340), 920, tinta, figuras), 0, .5);
  t(F0, 'd', 2.1, 2.5, 'oro', [[.32, 'parado', .82], [.68, 'festeja', .78, -1]]); t(F0, 'i', 4.5, 1.7, 'azul', [[.5, 'corre', .82]]); t(F2, 'i', 1.5, 1.5, 'oro', [[.5, 'saluda', .82, -1]], Y1); t(F0, 'i', 2.1, 2.3, 'oro', [[.3, 'corre', .8], [.72, 'parado', .82]]); t(F0, 'd', 4.35, 1.7, 'azul', [[.5, 'festeja', .78]]);
  const E = pared(F1, 'i', .75); a.cartel(E, -.31, .31, Y + 1.75, Y + 2.5, .03, shield, .12); a.cartel(E, -.75, .75, Y + 1.05, Y + 1.6, .03, rotulo(['ACÁ EMPIEZA', 'LA BOMBONERA'], { w: 1024, h: 376, color: '#f0c02c' }), .1);
  o.en(F0).bloque('liso', -W, W, H - .42, H, 3.35, 3.53, '#e8c32a'); // el dintel amarillo a mitad de camino
  { const [x, z] = atras(P, G1, 3.6); LUGARES.tunel = [MUNDO, [x, Y1 + ALTURA, z], [P[0] + .5, Y2 + 1.5, P[1] + .3], 'El túnel', 'Los escalones que salen al campo']; }
  anotar(a);
}

// ---------- Los bancos de suplentes ----------
// Metidos bajo la platea baja de los palcos, frente al túnel. En el medio, la cabina de los auxiliares; a los costados, los palcos.
export const banco = new THREE.Group(), mFondo = new THREE.MeshStandardMaterial({ roughness: .75, emissive: '#ffdcae' }), luzBajos = v => mFondo.emissiveIntensity = .1 + v * .35;
{
  const o = new Obra().en(MUNDO), { x0: XA, x1: XB, z0: Z, z1: F, alto: T } = FOSO, M = BANCOS[1][0], N = BANCOS[1][1], B = '#e6e8ea', as = [], vidrios = [];
  o.cuad('muro', [XA, .06, Z + .35], [XB, .06, Z + .35], [XB, .06, F], [XA, .06, F], '#7d7f82'); o.plano('liso', XA, XB, 0, .06, Z + .35, '#8d8f92'); o.cuad('muro', [XA, T, F], [XB, T, F], [XB, T, Z], [XA, T, Z], '#5a6070'); o.plano('muro', XA, XB, 0, T, F, '#123084'); o.plano('muro', XA, XB, T, 2.9, Z, '#0a2ca6');
  for (const x of [-N, -M, M, N]) { o.bloque('muro', x - .13, x + .13, 0, T, F, Z, '#1a3f9e'); o.bloque('muro', x - .17, x + .17, 0, T + .02, Z, Z + .3, B); }
  for (const [x0, x1] of BANCOS) { // dos filas de butacas; la de atrás, sobre una tarima
    const n = 10, w = (x1 - x0 - .5) / n; o.caja('muro', x0 + .14, x1 - .14, .06, .32, F, Z - 1.25, '#2350a8'); o.caja('liso', x0 + .14, x1 - .14, T - .58, T, Z - .02, Z + .06, '#0d2b86'); o.caja('liso', x0 + .14, x1 - .14, T - .62, T - .58, Z - .02, Z + .07, '#ffd000');
    for (let i = 0; i < n; i++) { as.push({ x: x0 + .25 + (i + .5) * w, y: .06, z: Z - .72, giro: 0 }); if (i < n - 1) as.push({ x: x0 + .25 + (i + 1) * w, y: .32, z: Z - 1.85, giro: 0 }); }
    const m = lienzo(1024, 220, (c, W, h) => { c.fillStyle = '#0d2b86'; c.fillRect(0, 0, W, h); c.fillStyle = '#ffd000'; c.fillRect(0, h - 14, W, 14); for (let i = 0; i < 7; i++) escudo(c, (i + .5) * W / 7, h / 2 - 8, 150); }), p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - .28, 1.35), new THREE.MeshStandardMaterial({ map: m, roughness: .6 })); p.position.set((x0 + x1) / 2, 1.6, F + .02); banco.add(p);
    const l = new THREE.Mesh(new THREE.PlaneGeometry(3.5, .26), new THREE.MeshStandardMaterial({ map: rotulo('BOCA JUNIORS', { w: 1024, h: 76, color: '#f4f5f2' }), transparent: true, roughness: .6 })); l.position.set((x0 + x1) / 2, T - .43, Z + .07); banco.add(l);
  }
  // la cabina del medio: tableros bajos, mesada y vidrio
  for (let x = -M + .25; x < M - 1; x += 1.18) o.bloque('liso', x, x + 1.12, .06, 1.02, Z + .12, Z + .18, '#3b3f47'); o.caja('liso', -M + .2, M - .2, .78, .84, Z - 1.2, Z - .6, '#1c3f9e'); for (let x = -M + .8; x < M - .5; x += 1.3) as.push({ x, y: .06, z: Z - 1.75, giro: 0 });
  vidrios.push([-M + .17, M - .17, 1.02, T - .06]);
  // los palcos: murete blanco, vidrio corrido, tabique entre uno y otro, luz y dos filas de butacas
  const butacas = [], fondos = [], tiras = [], [[y0, z0], [y1, z1]] = FILAS_BAJAS; for (const [x0, x1] of BAJOS) {
    const a = x0 + (x0 === N ? .17 : .06), b = x1 - (x1 === -N ? .17 : .06), w = (b - a - .5) / 5;
    o.bloque('muro', a, b, 0, .9, Z, Z + .12, B); o.caja('liso', a, b, .9, .95, Z - .03, Z + .15, '#c9ccd0'); vidrios.push([a, b, .95, T - .06, 1]);
    if (x1 !== -N) { o.bloque('muro', x1 - .06, x1 + .06, 0, T, F, Z, '#42506f'); o.bloque('muro', x1 - .12, x1 + .12, 0, T + .02, Z, Z + .2, B); }
    o.caja('muro', a, b, .06, y0, F, Z - .02, '#33415f'); o.caja('muro', a, b, y0, y1, F, z1 + .48, '#33415f'); fondos.push({ x: (a + b) / 2, y: (y1 + T) / 2, z: F + .02, sx: b - a, sy: T - y1 }); tiras.push({ x: (a + b) / 2, y: T - .03, z: Z - 1.2, sx: 1.8, sy: .05, sz: .16 });
    for (const [y, z] of FILAS_BAJAS) for (let i = 0; i < 5; i++) butacas.push({ x: a + .25 + (i + .5) * w, y, z });
  }
  { // la butaca del palco, el fondo con su puerta y la pantalla, y las luces
    const q = (w, h, d, x, y, z, g = 0) => new THREE.BoxGeometry(w, h, d).rotateX(g).translate(x, y, z), g = pieza([[q(.52, .13, .5, 0, .42, 0), '#0a2fb0'], [q(.52, .66, .12, 0, .8, -.25, -.14), '#0c36c4'], [q(.4, .1, .04, 0, .52, -.14, -.14), '#ffd000'], ...[-.3, .3].map(x => [q(.08, .3, .5, x, .5, 0), '#071f78']), [q(.5, .36, .34, 0, .18, -.02), '#161c2c']]);
    const s = copias(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }), butacas); s.castShadow = s.receiveShadow = true; banco.add(s, copias(parche([0, .9, -.196, .24, -.14]), new THREE.MeshStandardMaterial({ map: shield, alphaTest: .5, roughness: .5 }), butacas));
    mFondo.map = mFondo.emissiveMap = lienzo(1024, 440, (c, W, h) => { c.fillStyle = '#3d4a68'; c.fillRect(0, 0, W, h); c.fillStyle = '#0b2266'; c.fillRect(0, h * .62, W, h); c.fillStyle = '#ffd000'; c.fillRect(0, h * .6, W, 9); c.fillStyle = '#0a2478'; c.fillRect(812, 34, 170, h); c.strokeStyle = '#aab3c4'; c.lineWidth = 9; c.strokeRect(812, 34, 170, h); c.fillStyle = '#c9ccd0'; c.fillRect(832, 250, 30, 9); c.fillStyle = '#0b0d12'; c.fillRect(76, 44, 270, 156); c.fillStyle = '#1d4fb8'; c.fillRect(86, 54, 250, 136); escudo(c, 211, 122, 118); escudo(c, 590, 134, 206); });
    luzBajos(0); banco.add(copias(new THREE.PlaneGeometry(1, 1), mFondo, fondos)); const l = new THREE.MeshBasicMaterial({ color: '#ffe8bf' }); l.color.multiplyScalar(1.6); banco.add(copias(new THREE.BoxGeometry(1, 1, 1), l, tiras));
  }
  for (const [a, b, y0, y1, claro] of vidrios) { const v = new THREE.Mesh(new THREE.PlaneGeometry(b - a, y1 - y0), new THREE.MeshStandardMaterial({ color: claro ? '#7f9db4' : '#4f6a5e', transparent: true, opacity: claro ? .3 : .42, roughness: .06, metalness: .6, side: THREE.DoubleSide, depthWrite: false })); v.position.set((a + b) / 2, (y0 + y1) / 2, Z + .06); v.renderOrder = 3; v.userData.pasa = true; banco.add(v); const n = claro ? 3 : Math.round((b - a) / 2); for (let i = 0; i <= n; i++) { const x = a + (b - a - .05) * i / n; o.bloque('liso', x, x + .05, y0, y1, Z + .03, Z + .09, B); } o.bloque('liso', a, b, y1, y1 + .06, Z + .02, Z + .1, B); }
  { // la Virgen, en un nicho de la pared del costado
    const F = lado(MUNDO, 'x0', BANCOS[0][0] + .14), z = 38.05; o.en(F).caja('liso', z - .24, z + .24, 1, 1.85, 0, .05, '#c99a35'); o.caja('liso', z - .19, z + .19, 1.05, 1.8, .05, .055, '#0f2350');
    const p = pieza([[new THREE.ConeGeometry(.12, .46, 14).translate(0, .23, 0), '#2c62c4'], [new THREE.SphereGeometry(.055, 12, 10).translate(0, .49, 0), '#d9ac86'], [new THREE.SphereGeometry(.075, 12, 10, 0, 6.3, 0, 1.7).translate(0, .5, -.02), '#e8e6df'], [new THREE.TorusGeometry(.1, .009, 6, 20).translate(0, .53, -.04), '#e6b437']]), m = copias(p, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }), [it(F, z, 1.12, .16)]); banco.add(m);
  }
  o.levantar(banco, materiales()); const silla = MUEBLES.tribuna(), b = copias(silla, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42 }), as); b.castShadow = b.receiveShadow = true; banco.add(b, copias(parche(silla.userData.escudo), new THREE.MeshStandardMaterial({ map: shield, alphaTest: .5, roughness: .5 }), as));
  LUGARES.banco = [MUNDO, [-9.5, 1.34, -36.95], [-3, 1.5, 0], 'El banco de suplentes', 'Bajo la platea de los palcos, de cara al túnel'];
}
