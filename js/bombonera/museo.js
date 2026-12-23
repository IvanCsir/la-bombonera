// Lo que se abre a la calle desde el paseo: el museo (cuadros, copas, pasillo, camisetas campeonas y auditorio) y la canchita
// sintética bajo la tribuna. Hecho mirando recorridos filmados; la distribución, las pantallas y los afiches son propios.
import * as THREE from 'three';
import { azar, enU, lienzo } from './planta.js';
import { S, LUGARES, ORO, anotar, uCanchita, uMuseo } from './adentro.js';
import { Ambiente, MUEBLES, MUNDO, cil, hueso, it, lado, mirando, pieza, rotulo, shield } from './interior.js';
import { ponerEstatua } from './estatuas.js';
import { afiche } from './laminas.js';
import { brillo, hinchada, mosaico, palmares, parada, paños, plato, ponerCopa, tira } from './copas.js';
import { Salon, colgar, vestir } from './ropero.js';

const Z0 = 60.45;
// Un paño suelto con su dibujo, entre cuatro puntos del estadio en sentido antihorario
function tela(a, [p, q, r, s], mapa, op = {}, [u, v] = [1, 1]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...p, ...q, ...r, ...s], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, v], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const o = new THREE.Mesh(g, a.mat({ mapa, ...op })); if (op.pasa) o.userData.pasa = true; a.grupo.add(o); return o; }
// El tramo corto que une el paseo con un ambiente
function pasaje(a, [ua, ub], h, piso, color) {
  const [p, q] = [ua, ub].map(u => enU(u, 20)), o = a.obra.en(MUNDO); o.cuad('piso', [p.x, S - .004, p.z], [p.x, S - .004, Z0], [q.x, S - .004, Z0], [q.x, S - .004, p.z], piso); o.cuad('mate', [p.x, h, p.z], [q.x, h, q.z], [q.x, h, Z0], [p.x, h, Z0], color);
  for (const e of [p, q]) o.cuad('muro', [e.x, S, e.z], [e.x, S, Z0], [e.x, h, Z0], [e.x, h, e.z], color);
}
const xs = u => { const l = u.map(v => enU(v, 20).x); return [Math.min(...l), Math.max(...l)]; };
const lecho = '#14161f';

const G = [4, 19.8], GZ = 68.6, E = [20, 33.2], FIN = 74.6, [m0, m1] = xs(uMuseo), O = [-12.7, 3.8], AMARILLO = '#eab024', COBALTO = '#14307c';
const pórtico = (a, l, [p, q], h, capa, color) => { // el umbral entre dos salas pegadas
  const o = a.obra.en(MUNDO), z = l[0] === 'z', [v, w] = l === 'z' ? [GZ, GZ + .2] : l === 'x' ? [O[1], G[0]] : [G[1], E[0]], c = (s, t, y) => z ? [s, y, t] : [t, y, s]; o.cuad(capa, c(p, w, S - .003), c(q, w, S - .003), c(q, v, S - .003), c(p, v, S - .003), color);
};
const ficha = (titulo, renglones) => lienzo(660, 330, (c, w, h) => { c.fillStyle = '#f1ede2'; c.fillRect(0, 0, w, h); c.fillStyle = '#17398a'; c.fillRect(0, 0, w, 74); c.fillStyle = ORO; c.fillRect(0, 74, w, 8); c.fillStyle = '#fff'; c.font = "800 38px Anybody,'Arial Black',sans-serif"; c.fillText(titulo, 28, 52, w - 56); c.fillStyle = '#20263a'; c.font = "500 33px 'Instrument Sans',sans-serif"; renglones.forEach((r, i) => c.fillText(r, 28, 136 + i * 46, w - 56)); });
for (let i = 0; i < 9; i++) azar(); // la suerte es una sola para todo el modelo: con estas nueve, el barrio queda como estaba
let salon; const maniquies = [];
// El torso negro de vidriera, con lo más alto del hombro en y = 0
const MANIQUI = pieza([[new THREE.LatheGeometry([[0, -.7], [.14, -.7], [.155, -.62], [.14, -.42], [.165, -.2], [.155, -.09], [.09, -.03], [.056, .02], [.052, .1], [.03, .118], [0, .12]].map(([x, y]) => new THREE.Vector2(x, y)), 28).scale(1, 1, .5), '#0d0e11'], ...[-1, 1].map(s => [hueso([s * .13, -.075, 0], [s * .275, -.215, 0], .05, .045, 14), '#0d0e11']), [cil(.018, .018, .3, 0, -.84, 0, 10), '#3a3d43'], [cil(.13, .14, .02, 0, -.98, 0, 28), '#17181c']]);
const torso = (a, id, x, y, z, giro) => { maniquies.push({ a, id, x, y, z, giro }); return it(MUNDO, x, y, z, giro); };

// ---------- La galería: la pared de cuadros hasta el techo ----------
{
  const a = new Ambiente('Museo', { arriba: '#3c3f52', abajo: '#4a3725', fuerza: .34 }), H = 5.4, C = '#15317f';
  a.cuarto(MUNDO, { x: G, z: [Z0, GZ], y: [S, H], piso: ['parquet', '#8d745a'], techo: ['mate', lecho], muros: { todos: [[S, .16, 'liso', '#101218'], [.16, H, 'muro', C]] }, vanos: { z0: [[m0, m1, 3.2 - S]], z1: [[5.2, 8.4, 2.9]], x1: [[63.4, 66.6, 2.9]], x0: [[65.3, 68, 2.9]] } });
  pasaje(a, uMuseo, 3.2, '#8d745a', '#1b2a55'); pórtico(a, 'x', [65.3, 68], 2.9, 'parquet', '#8d745a');
  salon = new Salon(a); const cuelga = (l, s, lista) => { const F = a.muro(l); for (const [c, y, w, h, n, e, oval] of lista) salon.cuadro(F, s * c, y, w, h, n, e, oval); };
  cuelga('z1', -1, [
    [9.55, 1.5, 1.42, 1.8, 1, 'oro', 1], [9.55, 3.03, 1.5, 1.1, 2, 'caoba'], [9.55, 4.4, 1.15, 1.45, 1, 'oro', 1],
    [11.75, 1.12, 2.7, 1.02, 3, 'negro'], [11.08, 2.5, 1.25, 1.55, 1, 'oro', 1], [12.45, 2.5, 1.2, 1.48, 1, 'oro'], [11.75, 4.18, 2.6, 1.6, 2, 'oro', 1],
    [14.6, 1.62, 2.7, 2.05, 2, 'oro', 1], [13.98, 3.4, 1.15, 1.3, 1, 'caoba'], [15.25, 3.4, 1.18, 1.3, 1, 'oro'], [14.6, 4.62, 2.5, .98, 3, 'negro'],
    [17.85, 1.05, 3.5, .98, 5, 'caoba'], [16.72, 2.38, 1.1, 1.42, 1, 'oro', 1], [17.88, 2.38, 1.08, 1.36, 1, 'negro'], [19.03, 2.38, 1.1, 1.42, 1, 'oro', 1], [16.98, 3.92, 1.7, 1.35, 2, 'oro'], [18.75, 3.92, 1.65, 1.4, 2, 'oro', 1],
    [6, 4.12, 1.3, 1.62, 1, 'oro', 1], [7.55, 4.12, 1.55, 1.55, 1, 'oro']]);
  cuelga('x1', 1, [[61.92, 1.15, 2.6, 1.05, 3, 'oro'], [61.28, 2.6, 1.15, 1.5, 1, 'oro', 1], [62.55, 2.6, 1.15, 1.42, 1, 'caoba'], [61.92, 4.2, 2.3, 1.4, 2, 'oro', 1], [67.6, 1.6, 1.5, 1.95, 1, 'oro', 1], [67.6, 3.3, 1.6, 1.12, 2, 'negro'], [67.6, 4.55, 1.2, 1.1, 1, 'oro'], [65, 4.1, 2.8, 1.35, 3, 'oro']]);
  cuelga('z0', 1, [[9.5, 1.55, 1.5, 1.95, 1, 'oro', 1], [9.5, 3.35, 1.55, 1.3, 1, 'caoba'], [11.75, 1.15, 2.65, 1.05, 3, 'oro'], [11.1, 2.62, 1.2, 1.48, 1, 'negro'], [12.45, 2.62, 1.2, 1.55, 1, 'oro', 1], [11.75, 4.2, 2.6, 1.3, 3, 'oro'], [14.15, 1.55, 1.4, 1.75, 1, 'oro'], [14.15, 3.5, 1.5, 1.8, 1, 'oro', 1]]); salon.cerrar();
  // las luces de los cuadros, con sus artefactos
  const foco = []; for (const [x0, x1] of [[9, 11.4], [12.2, 14.6], [15.4, 17], [17.8, 19.2], [5.4, 8]]) { a.luz(MUNDO, [x0, H - .3, GZ - 1.9], [x1, H - .3, GZ - 1.9], 5.2, '#ffdca4', { ver: 0 }); for (const x of [x0, (x0 + x1) / 2, x1]) foco.push(it(MUNDO, x, H - .3, GZ - 1.9)); }
  for (const [x, z0, z1] of [[17.9, 61, 62.8], [17.9, 66.6, 67.9]]) { a.luz(MUNDO, [x, H - .3, z0], [x, H - .3, z1], 3.6, '#ffdca4', { ver: 0 }); for (const z of [z0, z1]) foco.push(it(MUNDO, x, H - .3, z, -Math.PI / 2)); }
  for (const [x0, x1] of [[9.2, 11.6], [12.2, 14.4]]) { a.luz(MUNDO, [x0, H - .3, 62.4], [x1, H - .3, 62.4], 3.8, '#ffdca4', { ver: 0 }); for (const x of [x0, x1]) foco.push(it(MUNDO, x, H - .3, 62.4, Math.PI)); }
  a.poner(new THREE.CylinderGeometry(.06, .075, .2, 14).rotateX(-.5), foco, { color: '#0d0e12', rugoso: .35 }); a.poner(new THREE.CircleGeometry(.055, 14).rotateX(Math.PI / 2 - .5).translate(0, -.095, .05), foco, { color: '#ffe9c4', emite: 5 }); for (const z of [GZ - 1.9, 62.4]) a.caño(MUNDO, [[5, H - .16, z], [19.4, H - .16, z]], .02);
  a.luz(MUNDO, [6.8, H - .4, 64.4], [6.8, H - .4, 64.6], 2.6, '#ffe2b4', { ver: 0 });
  // la columna y la viga amarillas, y la gran esfera en su rincón
  a.poner(new THREE.CylinderGeometry(.36, .36, H - S, 32), [it(MUNDO, 4.62, (H + S) / 2, 64.82)], { color: AMARILLO, rugoso: .35 }).userData.choca = true; a.cajaEn('x0', 64.9, 68.55, 2.98, 3.5, 0, .55, 'liso', AMARILLO);
  const cx = 5.95, cz = 62.35, R = 1.72; a.poner(new THREE.SphereGeometry(R, 40, 28), [{ x: cx, y: R + .35, z: cz }], { color: '#c3cad9', rugoso: .38 }).userData.choca = true; a.poner(new THREE.TorusGeometry(R + .004, .014, 5, 60), [0, 1, 2, 3].map(i => ({ x: cx, y: R + .35, z: cz, giro: i * Math.PI / 4 })), { color: '#59627a' }); a.poner(new THREE.TorusGeometry(R + .004, .014, 5, 60).rotateX(Math.PI / 2), [{ x: cx, y: R + .35, z: cz }], { color: '#59627a' }); a.poner(new THREE.CylinderGeometry(1, 1.2, .5, 32), [{ x: cx, y: .25 + S, z: cz }], { color: '#1b1e27' });
  LUGARES.museo = [MUNDO, [17.3, S + 1.66, 62], [10.4, 2.3, 68], 'Museo', 'Camisetas de todas las épocas, a un paso del paseo'];
  anotar(a);
}

// ---------- Las copas: vitrinas altas, pantallas y nichos azules ----------
{
  const a = new Ambiente('Sala de las copas', { arriba: '#1d2740', abajo: '#141a2c', fuerza: .32, vidrio: ['#7f9db8', .03] }), H = 4.3, N = '#0b0f1d', o = a.obra, z = [Z0, GZ];
  a.cuarto(MUNDO, { x: O, z, y: [S, H], piso: ['piso', COBALTO], techo: ['mate', '#07090f'], muros: { todos: [[S, .14, 'liso', AMARILLO], [.14, H, 'muro', N]] }, vanos: { x1: [[65.3, 68, 2.9]], z1: [[-11.2, -8.2, 2.9]] }, sin: ['x0'] }); pórtico(a, 'z', [-11.2, -8.2], 2.9, 'piso', COBALTO);
  o.en(MUNDO); for (const [x0, x1, z0, z1] of [[O[0], O[1], 64.1, 64.42], [O[0], O[1], 64.62, 64.72], [-7.6, -7.4, 64.72, GZ], [O[0], O[1], 61.5, 61.6]]) o.cuad('piso', [x0, S + .004, z1], [x1, S + .004, z1], [x1, S + .004, z0], [x0, S + .004, z0], AMARILLO);
  // la tira de pantallas de lado a lado
  a.cajaEn('z0', -12.3, 3.3, 2.32, 3.42, 0, .1, 'liso', '#05060a'); a.enMuro('z0', -4.5, 15.4, 2.36, 3.38, tira(), { z: .11, emite: 1.25, rugoso: .25 }); a.luz(MUNDO, [-11.5, 2.86, Z0 + .35], [2.6, 2.86, Z0 + .35], 2.6, '#7fa6ff', { ver: 0, tam: .6 }); a.cajaEn('z0', -12.3, 3.3, 2.16, 2.18, 0, .04, 'led', '#4f84ff');
  // cinco vitrinas que se afinan hacia arriba, con la capucha inclinada y su panel de luz
  const Y = .98, ALTO = 1.62, r0 = .47, r1 = .36;
  for (const [i, [copa, nombre, anios, e]] of [['torneo', 'TORNEOS LOCALES', 'APERTURA 1992 · 1998 · 2000 · 2003 · 2005 · 2008 · 2011', 1.35], ['recopa', 'RECOPA SUDAMERICANA', '1990 · 2005 · 2006 · 2008', 1.18], ['libertadores', 'COPA LIBERTADORES', '1977 · 1978 · 2000 · 2001 · 2003 · 2007', 1.12], ['intercontinental', 'COPA INTERCONTINENTAL', '1977 · 2000 · 2003', 1.25], ['sudamericana', 'COPA SUDAMERICANA', '2004 · 2005', 1.15]].entries()) {
    const x = -9.9 + i * 2.7, q = 62.75, p = (r, y, s, t) => [x + s * r, y, q + t * r], L = [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]], T = Y + ALTO; o.en(MUNDO).bloque('liso', x - .5, x + .5, S, Y, q - .5, q + .5, '#08090d'); o.caja('led', x - .4, x + .4, Y, Y + .012, q - .4, q + .4, '#dfe8ff'); o.caja('liso', x - .36, x + .36, Y, Y + .05, q - .36, q + .36, '#0b0c10');
    for (const [s, t, u, v] of L) { o.cuad('cristal', p(r0, Y, s, t), p(r0, Y, u, v), p(r1, T, u, v), p(r1, T, s, t), '#ffffff'); o.cuad('liso', p(r1 + .01, T, s, t), p(r1 + .01, T, u, v), p(r1 + .12, T + .3 + (v > 0 ? .1 : 0), u, v), p(r1 + .12, T + .3 + (t > 0 ? .1 : 0), s, t), '#08090d'); a.caño(MUNDO, [p(r0, Y, s, t), p(r1, T, s, t)], .007); }
    const w = r1 + .12; o.cuad('liso', [x - w, T + .4, q + w], [x + w, T + .4, q + w], [x + w, T + .3, q - w], [x - w, T + .3, q - w], '#08090d'); o.cuad('led', [x - r1 * .82, T - .004, q - r1 * .82], [x + r1 * .82, T - .004, q - r1 * .82], [x + r1 * .82, T - .004, q + r1 * .82], [x - r1 * .82, T - .004, q + r1 * .82], '#fff6e4'); o.cuad('liso', [x - r1, T, q - r1], [x + r1, T, q - r1], [x + r1, T, q + r1], [x - r1, T, q + r1], '#08090d');
    a.luz(MUNDO, [x - .16, T - .08, q + .26], [x + .16, T - .08, q + .26], 3, '#fff0d8', { ver: 0, tam: .12 }); ponerCopa(a, copa, [it(MUNDO, x, Y + .05, q, i, { sx: e, sy: e, sz: e })]);
    const F = mirando(x, q + .5, 0, 1); a.cartel(F, -.46, .46, .6, .74, .006, rotulo(nombre, { w: 1024, h: 156, color: '#ffffff', fondo: '#08090d', ancho: .92 }), .9); a.cartel(F, -.46, .46, .47, .56, .006, rotulo(anios, { w: 1024, h: 100, color: ORO, fondo: '#08090d', ancho: .92, fuente: 700 }), .9);
    tela(a, [[x - .43, Y + .12, q + .462], [x - .3, Y + .12, q + .462], [x - .235, Y + 1.5, q + .37], [x - .36, Y + 1.5, q + .37]], parada(nombre), { emite: .8, pasa: true });
  }
  // los nichos de la pared del fondo
  const F = a.muro('x0'), azul = brillo(), nichos = [[61.35, 62.95, .92, 2.5], [63.55, 66.35, .98, 2.05], [66.75, 68.3, .92, 2.5]]; o.en(F).pared('liso', -GZ, -Z0, S, H, '#080b16', nichos.map(([p, q, b, t]) => ({ x0: -q, x1: -p, b: [b, b], t: [t, t] })), .62);
  for (const [p, q, b, t] of nichos) { a.cartel(F, -q, -p, b, t, -.61, azul, 1.15, .4); a.luz(F, [-q + .15, t - .06, -.12], [-p - .15, t - .06, -.12], 2.4, '#7ba6ff', { ver: .05, tam: .12 }); }
  ponerCopa(a, 'sudamericana', [it(F, -62.15, .92, -.3, .4, { sx: 1.25, sy: 1.25, sz: 1.25 })]); ponerCopa(a, 'torneo', [0, 1, 2, 3, 4].map(i => it(F, -65.95 + i * .5, .98, -.3, 0, { sx: 1.08, sy: 1.12, sz: 1.08 }))); ponerCopa(a, 'libertadores', [it(F, -67.85, .92, -.32, .3, { sx: 1.18, sy: 1.18, sz: 1.18 })]); a.cartel(F, -67.42, -66.86, 1.05, 1.61, -.56, plato(), .25, .3);
  for (const [c, w, texto] of [[62.15, 1.2, 'SUDAMERICANA 2005'], [64.95, 2.2, 'APERTURA 2000 · 2003 · 2005 · 2008 · 2011'], [67.52, 1.2, 'LIBERTADORES 2007']]) a.cartel(F, -c - w / 2, -c + w / 2, .7, .8, .01, rotulo(texto, { w: Math.round(1000 * w), h: 84, color: '#dfe9ff', ancho: .98 }), 1.4);
  // enfrente, el palmarés y las fichas
  a.enMuro('z1', -4.9, 4.1, .75, 2.55, palmares([['COPA LIBERTADORES', '1977 · 1978 · 2000 · 2001 · 2003 · 2007'], ['INTERCONTINENTAL', '1977 · 2000 · 2003'], ['RECOPA', '1990 · 2005 · 2006 · 2008'], ['SUDAMERICANA', '2004 · 2005'], ['SUPERCOPA', '1989']]), { z: .06, emite: .8, rugoso: .3 }); a.enMuro('z1', .1, 5, .75, 2.55, lienzo(1400, 504, (c, w, h) => hinchada(c, 0, 0, w, h, { semilla: 41, desde: .25, tam: .2, cintas: 8 })), { z: .06, emite: .65, rugoso: .35 });
  a.luz(MUNDO, [-6.5, 3.2, 67.3], [2.4, 3.2, 67.3], 2.2, '#c6d6ff', { ver: 0, tam: .5 }); a.luz(MUNDO, [-11, H - .12, 65.4], [2.5, H - .12, 65.4], 3.4, '#5b8cff', { ver: .05, tam: .8 });
  LUGARES.copas = [MUNDO, [.9, S + 1.64, 66.6], [-7, 1.15, 62.2], 'Sala de las copas', 'Seis Libertadores y tres Intercontinentales'];
  anotar(a);
}

// ---------- El pasillo negro: la pared de pantallas y las vitrinas redondas ----------
{
  const a = new Ambiente('Pasillo de la historia', { arriba: '#1a2342', abajo: '#10131f', fuerza: .3 }), H = 3.8, N = '#07080d', o = a.obra, z = [GZ + .2, FIN];
  a.cuarto(MUNDO, { x: O, z, y: [S, H], piso: ['piso', '#23262f'], techo: ['mate', '#050609'], muros: { todos: [[S, H, 'muro', N]] }, vanos: { z0: [[-11.2, -8.2, 2.9]], x1: [[70.4, 73, 2.9]] } }); pórtico(a, 'x', [70.4, 73], 2.9, 'piso', '#23262f');
  a.cajaEn('z1', -12.1, 3.2, .35, 3.35, 0, .12, 'liso', '#030407'); a.enMuro('z1', -4.45, 15.1, .4, 3.3, mosaico(), { z: .13, emite: 1.15, rugoso: .2 }); a.luz(MUNDO, [-11, 1.9, FIN - .5], [2.2, 1.9, FIN - .5], 2.8, '#4d80ff', { ver: 0, tam: .7 });
  a.enMuro('x0', 71.7, 5.4, S + .1, H - .15, brillo('#4b86ff', '#03113f', 512, 360), { z: .04, emite: 1.3, rugoso: .4 }); a.enMuro('x0', 71.7, 2.2, .95, 3.05, shield, { z: .08, emite: .9 }); a.luz(MUNDO, [O[0] + .5, 1.9, 69.8], [O[0] + .5, 1.9, 73.6], 2.4, '#4d80ff', { ver: 0, tam: .6 });
  a.luz(MUNDO, [-11.8, H - .08, 73.4], [3, H - .08, 73.4], 1.6, '#3f74ff', { ver: .05, tam: .5 }); a.luz(MUNDO, [-7.6, H - .08, 70.75], [3, H - .08, 70.75], 1.7, '#ff9a3d', { ver: .05, tam: .5 });
  const vidrio = new THREE.MeshBasicMaterial({ color: '#7f9db8', transparent: true, opacity: .03, side: THREE.DoubleSide, depthWrite: false }), X = [-6.6, -3.7, -.8, 2.1], q = 69.72, B = .9;
  a.poner(cil(.6, .64, B - S, 0, (B + S) / 2, 0, 40), X.map(x => it(MUNDO, x, 0, q)), { color: '#0a0b10', rugoso: .2 }).userData.choca = true; a.poner(cil(.64, .6, .3, 0, 2.6, 0, 40), X.map(x => it(MUNDO, x, 0, q)), { color: '#0a0b10', rugoso: .2 }); a.poner(new THREE.TorusGeometry(.6, .012, 8, 48).rotateX(Math.PI / 2), X.flatMap(x => [it(MUNDO, x, B, q), it(MUNDO, x, 2.45, q)]), { color: '#e8c070', emite: 1.6 });
  for (const x of X) { const g = new THREE.Mesh(new THREE.CylinderGeometry(.59, .59, 1.55, 40, 1, true).translate(x, B + .775, q), vidrio); g.userData.pasa = true; g.renderOrder = 5; a.grupo.add(g); a.luz(MUNDO, [x - .2, 2.38, q + .32], [x + .2, 2.38, q + .32], x === X[1] ? 1.5 : 2.8, '#ffdfae', { ver: 0, tam: .12 }); o.en(MUNDO).cuad('led', [x - .28, 2.44, q - .28], [x + .28, 2.44, q - .28], [x + .28, 2.44, q + .28], [x - .28, 2.44, q + .28], '#ffeccb'); }
  ponerCopa(a, 'carro', [it(MUNDO, X[0], B, q, .9, { sx: 1.25, sy: 1.3, sz: 1.25 })]); a.poner(MANIQUI, [torso(a, 'titular-1922', X[1], B + .99, q, 0)]); ponerCopa(a, 'torneo', [it(MUNDO, X[2] - .2, B, q, .5, { sx: 1.35, sy: 1.45, sz: 1.35 }), it(MUNDO, X[2] + .27, B, q + .12, -.4, { sx: .8, sy: .85, sz: .8 })], { color: '#b98b35', rugoso: .34 });
  o.en(MUNDO).bloque('liso', X[3] - .3, X[3] + .3, B, B + .35, q - .22, q + .22, '#12141b'); ponerCopa(a, 'botines', [it(MUNDO, X[3], B + .35, q, .5, { sx: 1.25, sy: 1.25, sz: 1.25 })]);
  for (const [c, ...l] of [[-5.15, 'LOS TROFEOS VIEJOS', ['Un carro con dos caballos y dos', 'copas de asas, modelados a ojo', 'mirando los del museo.']], [-2.25, 'LA ROPA DE ANTES', ['La de 1922 a 1932: la época de', 'la gira por Europa de 1925 y del', 'primer campeonato profesional,', 'en 1931.']], [.65, 'LOS BOTINES', ['De cuero, con caña alta y', 'tapones clavados, como se usaron', 'durante medio siglo.']]]) a.enMuro('z0', c, 1.3, 1.15, 1.8, ficha(...l), { z: .05, emite: .7, rugoso: .35 });
  LUGARES.historia = [MUNDO, [2.6, S + 1.64, 72.2], [-8, 1.55, 71.9], 'Pasillo de la historia', 'La pared de pantallas y los trofeos de los primeros años'];
  anotar(a);
}

// ---------- Las camisetas campeonas, en sus maniquíes ----------
{
  const a = new Ambiente('Camisetas campeonas', { arriba: '#2b3350', abajo: '#1c2238', fuerza: .36 }), H = 3.6, o = a.obra, z = [GZ + .2, FIN], N = '#0b0d15';
  a.cuarto(MUNDO, { x: G, z, y: [S, H], piso: ['piso', '#2a2e3a'], techo: ['mate', '#07080c'], muros: { todos: [[S, 1.02, 'liso', '#123496'], [1.02, 1.09, 'liso', AMARILLO], [1.09, H, 'muro', N]] }, vanos: { z0: [[5.2, 8.4, 2.9]], x1: [[70.4, 73, 2.9]], x0: [[70.4, 73, 2.9]] } }); pórtico(a, 'z', [5.2, 8.4], 2.9, 'piso', '#2a2e3a');
  const L = [['titular-1976', '1977 · 1978', 'COPA LIBERTADORES'], ['intercontinental-1978', '1977', 'COPA INTERCONTINENTAL'], ['titular-1981', '1981', 'METROPOLITANO'], ['titular-2000', '2000', ['COPA LIBERTADORES', 'E INTERCONTINENTAL']], ['titular-2001', '2001', 'COPA LIBERTADORES'], ['titular-2003', '2003', ['COPA LIBERTADORES', 'E INTERCONTINENTAL']], ['titular-2004', '2004', 'COPA SUDAMERICANA'], ['titular-2006', '2007', 'COPA LIBERTADORES']];
  // de frente a la pared, la izquierda del que mira es x grande: los años van de ahí para el otro lado
  a.enMuro('z1', 11.9, 14.4, .5, 3.17, paños(L.map(l => l[1])), { z: .06, emite: .7, rugoso: .4 }); o.en(MUNDO); for (const [z0, z1, c] of [[72.62, 72.8, AMARILLO], [72.36, 72.54, '#1c49bd']]) o.cuad('piso', [G[0], S + .004, z1], [G[1], S + .004, z1], [G[1], S + .004, z0], [G[0], S + .004, z0], c);
  const pies = L.map(([id, , nombre], i) => { const x = 18.2 - i * 1.8, q = 73.62, F = mirando(x, q - .31, 0, -1); o.en(MUNDO).bloque('liso', x - .31, x + .31, S, .82, q - .31, q + .31, '#0a0b0f'); a.cartel(F, -.27, .27, .42, .6, .006, rotulo(nombre, { w: 768, h: 256, color: '#15171c', fondo: '#f2f0ea', ancho: .9 }), .5); a.cartel(F, -.27, .27, .27, .4, .006, rotulo(L[i][1], { w: 768, h: 185, color: '#123496', fondo: '#f2f0ea', ancho: .9, fuente: 900 }), .5); a.luz(MUNDO, [x - .15, H - .3, 72.25], [x + .15, H - .3, 72.25], 2, '#fff0d6', { ver: 0, tam: .2 }); return torso(a, id, x, 1.81, q, Math.PI); });
  a.poner(MANIQUI, pies); const foco = pies.map(p => ({ ...p, y: H - .28, z: 72.25, giro: 0 })); a.poner(new THREE.CylinderGeometry(.055, .07, .2, 14).rotateX(-.6), foco, { color: '#0d0e12' }); a.poner(new THREE.CircleGeometry(.05, 14).rotateX(Math.PI / 2 - .6).translate(0, -.09, .06), foco, { color: '#fff0d6', emite: 5 });
  for (const [y, q, r] of [[H - .14, 72.25, .018], [H - .12, 71.1, .05], [H - .16, 70.9, .03], [H - .1, 69.6, .06]]) a.caño(MUNDO, [[G[0] + .1, y, q], [G[1] - .1, y, q]], r);
  a.enMuro('z0', 14.3, 10.6, .3, 3.3, lienzo(2048, 580, (c, w, h) => hinchada(c, 0, 0, w, h, { semilla: 12, desde: .22, tam: .24, filas: 8, cintas: 16 })), { z: .05, emite: .4, rugoso: .6 }); a.luz(MUNDO, [10, H - .2, 70.4], [18.6, H - .2, 70.4], 2.4, '#dfe6ff', { ver: 0, tam: .4 }); a.luz(MUNDO, [5.4, H - .1, 70.6], [7.6, H - .1, 70.6], 1.6, '#7fa6ff', { ver: .05, tam: .4 });
  LUGARES.campeonas = [MUNDO, [7.4, S + 1.66, 70.5], [12.2, 1.25, 73.8], 'Camisetas campeonas', 'Las que levantaron las copas, de 1977 a 2007'];
  anotar(a);
}

// La ropa se cuelga recién cuando alguien anda cerca; avisar pide otro cuadro
let vestido = false;
export function visitar(p, avisar) {
  if (vestido || p.x < -26 || p.x > 42 || p.z < 44 || p.z > 80 || p.y > 5.6) return; vestido = true;
  colgar(salon, avisar).then(() => vestir(maniquies, avisar)).catch(e => { console.error('Sin las camisetas del museo:', e); });
}

// ---------- El auditorio, con las estatuas en el escenario ----------
{
  const a = new Ambiente('Auditorio', { arriba: '#5a5468', abajo: '#3d3644', fuerza: .6 }), H = 5.6, z = [Z0, FIN], o = a.obra;
  a.cuarto(MUNDO, { x: E, z, y: [S, H], piso: ['alfombra', '#23252d'], techo: ['mate', '#12131a'], muros: { todos: [[S, H, 'muro', '#23252f']], z1: [[S, H, 'muro', '#7b5a58']] }, vanos: { x0: [[63.4, 66.6, 2.9], [70.4, 73, 2.9]] } });
  o.en(MUNDO); for (const [p, q] of [[63.4, 66.6], [70.4, 73]]) { o.cuad('alfombra', [G[1], S - .003, q], [E[0], S - .003, q], [E[0], S - .003, p], [G[1], S - .003, p], '#23252d'); for (const v of [p, q]) o.cuad('muro', [G[1], S, v], [E[0], S, v], [E[0], S + 2.9, v], [G[1], S + 2.9, v], '#23252f'); o.cuad('muro', [G[1], S + 2.9, p], [E[0], S + 2.9, p], [E[0], S + 2.9, q], [G[1], S + 2.9, q], '#23252f'); }
  // el telón pintado de luz y el escenario
  a.enMuro('z1', 27.2, 11, S + .5, H - .25, lienzo(1024, 480, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5b4652'); g.addColorStop(.6, '#94604a'); g.addColorStop(1, '#c98139'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (const [x, y, r, k] of [[.5, .9, .5, '255,196,90'], [.12, 1, .28, '60,110,255'], [.36, 1, .2, '60,110,255'], [.66, 1, .2, '60,110,255'], [.9, 1, .28, '60,110,255']]) { const q = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w); q.addColorStop(0, `rgba(${k},.85)`); q.addColorStop(1, `rgba(${k},0)`); c.fillStyle = q; c.fillRect(0, 0, w, h); } }), { z: .04, emite: .75, rugoso: 1 });
  o.en(MUNDO).caja('madera', 21.2, 33.1, S, .62, 72.1, FIN, '#2b2320'); o.caja('liso', 21.2, 33.1, .62, .66, 72.05, FIN, '#17151a');
  ['lorenzo', 'mouzo', 'bianchi', 'rattin', 'marzolini', 'suñe'].forEach((quien, i) => { const x = 22.6 + i * 1.85; o.caja('liso', x - .42, x + .42, .66, .84, 73, 73.8, '#1b1a20'); ponerEstatua(a, MUNDO, quien, [x, .84, 73.4], Math.PI + (i - 2.5) * .08, 1.12, [.8, .67, .83, .006], mirando(x, 73, 0, -1)); });
  for (const [x, c, f] of [[22.2, '#4a78ff', 1.6], [25, '#ffb45a', 2], [27.2, '#ffc878', 2.4], [29.4, '#ffb45a', 2], [32.2, '#4a78ff', 1.6]]) a.luz(MUNDO, [x - .3, .78, 72.35], [x + .3, .78, 72.35], f, c, { ver: .05, tam: .2 });
  a.luz(MUNDO, [23, H - .25, 71], [31.4, H - .25, 71], 3.4, '#ffcf8e', { ver: 0, tam: .5 }); a.luz(MUNDO, [23, H - .1, 64], [31, H - .1, 64], 2.2, '#cfd9ff', { ver: 0, tam: .6 });
  for (const x of [23.4, 30.2]) a.luz(MUNDO, [x, H - .1, 66.8], [x + 1.6, H - .1, 66.8], 2.6, '#e6e9ff', { ver: .06, tam: .6 });
  // columnas blancas inclinadas con los afiches entre medio
  for (const [q, k] of [[62.6, 0], [66.1, 1], [69.6, 2]]) { const x = E[1]; o.en(MUNDO); for (const e of [-.62, .62]) { const p = [[x - .75, S, q + e], [x - .75, S, q - e], [x - .1, H, q - e], [x - .1, H, q + e]]; o.cuad('muro', ...(e > 0 ? p : p.map(([u, v, w]) => [u, v, w])), '#dcdad2'); } o.cuad('muro', [x - .75, S, q + .62], [x, S, q + .62], [x, H, q + .62], [x - .1, H, q + .62], '#c9c6bd'); o.cuad('muro', [x, S, q - .62], [x - .75, S, q - .62], [x - .1, H, q - .62], [x, H, q - .62], '#c9c6bd'); const v = q + 1.75; a.enMuro('x1', v, 1.35, .5, 5.2, afiche(k, k % 2), { z: .05, emite: .35, rugoso: .4 }); a.luz(MUNDO, [x - 1.1, H - .2, v - .4], [x - 1.1, H - .2, v + .4], 1.3, '#fff0d0', { ver: 0, tam: .2 }); }
  for (const [q, k] of [[61.9, 1], [68.5, 0]]) a.enMuro('x0', q, 1.35, .5, 5.2, afiche(k + 3, k), { z: .05, emite: .35, rugoso: .4 });
  const sillas = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 13; i++) if (i !== 6) sillas.push(it(MUNDO, 22 + i * .8, S, 63.4 + j * 1.02, (azar() - .5) * .05)); a.poner(MUEBLES.prensa(), sillas);
  LUGARES.auditorio = [MUNDO, [26.8, S + 1.72, 61.3], [27, 1.9, 73], 'Auditorio', 'Las estatuas de los ídolos, frente a las butacas'];
  anotar(a);
}

// ---------- La canchita, en el hueco de la tribuna ----------
{
  const a = new Ambiente('Canchita bajo la tribuna', { arriba: '#8d9298', abajo: '#5f6d58', fuerza: .5 }), o = a.obra, x = [-57, -32], Z = [Z0, 71.9], M = 63.9, HB = 4.1, HA = 6, [c0, c1] = xs(uCanchita), techo = z => HB + (HA - HB) * (z - Z[0]) / (Z[1] - Z[0]), BL = '#e4e6e6', GR = '#a5abb0';
  a.cuarto(MUNDO, { x, z: Z, y: [S, HA], muros: { todos: [[S, 1.25, 'liso', GR], [1.25, HA, 'muro', BL]] }, vanos: { z0: [[c0, c1, 3 - S]] } });
  pasaje(a, uCanchita, 3, '#a8a79f', '#dfe1e2');
  o.en(MUNDO).cuad('cemento', [x[0], S, M], [x[1], S, M], [x[1], S, Z[0]], [x[0], S, Z[0]], '#9d9b94'); o.cuad('cesped', [x[0], S, Z[1]], [x[1], S, Z[1]], [x[1], S, M], [x[0], S, M], '#dcc4b4');
  o.cuad('mate', [x[0], HB, Z[0]], [x[1], HB, Z[0]], [x[1], HA, Z[1]], [x[0], HA, Z[1]], '#c9ccce'); // la panza de la tribuna
  for (let q = x[0] + .9; q < x[1]; q += 1.55) { const y0 = HB - .3, y1 = HA - .3; o.cuad('muro', [q, y0, Z[0]], [q + .22, y0, Z[0]], [q + .22, y1, Z[1]], [q, y1, Z[1]], '#d7dadb'); for (const s of [0, .22]) o.cuad('muro', [q + s, y0, Z[0]], [q + s, y1, Z[1]], [q + s, HA, Z[1]], [q + s, HB, Z[0]], '#b7bbbe'); }
  // líneas pintadas, arco con red y colchonetas
  for (const [p, q, r, s] of [[x[0] + .7, x[1] - .7, M + .7, M + .77], [x[0] + .7, x[1] - .7, Z[1] - .77, Z[1] - .7], [x[0] + .7, x[0] + .77, M + .7, Z[1] - .7], [x[1] - .77, x[1] - .7, M + .7, Z[1] - .7], [-44.54, -44.46, M + .7, Z[1] - .7]]) o.cuad('liso', [p, S + .006, s], [q, S + .006, s], [q, S + .006, r], [p, S + .006, r], '#e9ece6');
  const red = lienzo(256, 256, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = '#eef1f2'; c.lineWidth = 11; c.strokeRect(0, 0, w, w); }); red.wrapS = red.wrapT = THREE.RepeatWrapping; const alambre = lienzo(128, 128, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = '#9aa3aa'; c.lineWidth = 13; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, w); c.moveTo(w, 0); c.lineTo(0, w); c.stroke(); }); alambre.wrapS = alambre.wrapT = THREE.RepeatWrapping;
  { const X = x[0] + .8, zc = (M + Z[1]) / 2, a0 = zc - 1.5, a1 = zc + 1.5; a.caño(MUNDO, [[X, S, a0], [X, 2.05, a0], [X, 2.05, a1], [X, S, a1]], .045); a.caño(MUNDO, [[X, 2.05, a0], [X - .55, 2.05, a0], [X - .7, S, a0]], .02).caño(MUNDO, [[X, 2.05, a1], [X - .55, 2.05, a1], [X - .7, S, a1]], .02); tela(a, [[X - .7, S, a1], [X - .7, S, a0], [X - .55, 2.05, a0], [X - .55, 2.05, a1]], red, { pasa: true }, [22, 15]); }
  [66.2, 67.3, 68.4, 69.5].forEach((q, i) => { o.en(MUNDO); const b = x[1] - .5 - i % 2 * .12; o.cuad('liso', [b, S, q], [b, S, q + .95], [x[1] - .08, 1.95, q + .95], [x[1] - .08, 1.95, q], ['#1c2c26', '#223a86'][i % 2]); o.cuad('liso', [b + .1, S, q], [x[1] - .06, 1.95, q], [x[1] - .08, 1.95, q], [b, S, q], '#111613'); });
  for (const h of [3.15, 3.32]) a.caño(MUNDO, [[x[0] + .1, h, Z[1] - .12], [x[1] - .1, h, Z[1] - .12]], .035); a.caño(MUNDO, [[x[0] + .15, S, Z[1] - .15], [x[0] + .15, HA - .2, Z[1] - .15]], .06);
  a.enMuro('z1', -38.5, 2, 1.5, 3.1, shield, { z: .02, emite: .05 }); a.enMuro('z1', -47.6, 8, 1.75, 2.75, rotulo('JUGAMOS TODOS', { w: 2048, h: 256, color: '#1b45a0' }), { z: .02 });
  // columnas inclinadas con su protección azul, murete y alambrado entre la canchita y el pasillo
  const rombos = 9; for (let k = 0, q = -54.6; q < x[1]; q += 5.4, k++) {
    const F = mirando(q, M, 0, 1), y1 = techo(M - 1.1) - .05, w = .33, f = (y, e) => { const t = y / y1, z = -1.1 * t * t; return [e * w, y, z]; }; o.en(F); let ant = S;
    for (const y of [.6, 1.2, 1.7, 2.4, 3.1, y1]) { const pad = y < 1.75, c = pad ? '#1d3fa0' : '#e6e7e6', p = pad ? .05 : 0, A = f(ant, 1), B = f(y, 1), d = .42 + p, W = w + p; for (const [m, n, r, s] of [[[-W, A[1], A[2] + d], [W, A[1], A[2] + d], [W, B[1], B[2] + d], [-W, B[1], B[2] + d]], [[W, A[1], A[2] - d], [-W, A[1], A[2] - d], [-W, B[1], B[2] - d], [W, B[1], B[2] - d]], [[W, A[1], A[2] + d], [W, A[1], A[2] - d], [W, B[1], B[2] - d], [W, B[1], B[2] + d]], [[-W, A[1], A[2] - d], [-W, A[1], A[2] + d], [-W, B[1], B[2] + d], [-W, B[1], B[2] - d]]]) o.cuad(pad ? 'liso' : 'muro', m, n, r, s, c); ant = y; }
    a.cartel(F, -.17, .17, .95, 1.4, .49, shield, .1);
    const p0 = q + .45, p1 = Math.min(x[1], q + 4.95); if (k === 2) continue; // por acá se entra
    o.en(MUNDO).bloque('muro', p0, p1, S, 1, M - .08, M + .08, '#e8e9e8'); if (k % 2 === 0) o.bloque('liso', p0 + .6, p1 - .6, 1.05, 2.35, M - .06, M - .02, '#24489f'); tela(a, [[p0, 1, M], [p1, 1, M], [p1, 3, M], [p0, 3, M]], alambre, { pasa: true }, [rombos * 4, rombos * 1.8]); a.caño(MUNDO, [[p0, 1, M], [p0, 3, M], [p1, 3, M], [p1, 1, M]], .025);
  }
  // el pasillo: vigas con rayas de advertencia, azulejos y puertas de chapa azules
  const rayas = lienzo(1024, 128, (c, w, h) => { c.fillStyle = '#f0b91c'; c.fillRect(0, 0, w, h); c.fillStyle = '#15161a'; for (let i = -2; i < 14; i++) { c.beginPath(); c.moveTo(i * 84, h); c.lineTo(i * 84 + 42, h); c.lineTo(i * 84 + 42 + h, 0); c.lineTo(i * 84 + h, 0); c.fill(); } for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(60,50,30,${azar() * .25})`; c.fillRect(azar() * w, azar() * h, 4 + azar() * 40, 1 + azar() * 4); } });
  for (const q of [-55.6, -47.6, -36.4]) { const A = [q, 2.45, M - .1], B = [q, 3.75, Z[0] + .02], d = .42, w = .34; for (const s of [-w, w]) tela(a, [[q + s, A[1], A[2]], [q + s, B[1], B[2]], [q + s, B[1] + d, B[2]], [q + s, A[1] + d, A[2]]], rayas, { rugoso: .6 }); tela(a, [[q - w, A[1], A[2]], [q + w, A[1], A[2]], [q + w, B[1], B[2]], [q - w, B[1], B[2]]].map(p => p), rayas, { rugoso: .6 }, [.2, 1]); }
  for (const q of [-53.6, -45.4, -34.6]) { a.cajaEn('z0', q - .55, q + .55, S, 2.2, 0, .06, 'liso', '#1d3f9e'); a.cajaEn('z0', q - .62, q + .62, S, 2.27, 0, .03, 'liso', '#162a63'); a.cajaEn('z0', q + .36, q + .46, 1.05, 1.1, .06, .13, 'metal', '#c9ccd0'); }
  a.enMuro('z0', -49.6, 5.2, .95, 2.35, lienzo(1560, 420, (c, w, h) => { c.fillStyle = '#1d3f9e'; c.fillRect(0, 0, w, h); c.fillStyle = '#eef0ee'; c.fillRect(16, 16, w - 32, h - 32); for (let j = 0; j < 15; j++) for (let i = 0; i < 13; i++) { c.fillStyle = (i + j) % 7 ? '#c9d3e8' : '#f0c23c'; c.fillRect(26 + i * 116, 26 + j * 25, 108, 19); c.fillStyle = 'rgba(20,40,90,.7)'; c.fillRect(32 + i * 116, 33 + j * 25, 40 + azar() * 58, 5); } }), { z: .04 });
  a.poner(pieza([[new THREE.CylinderGeometry(.2, .15, .62, 14).translate(0, .31, 0), '#e6d41e'], [new THREE.CylinderGeometry(.215, .215, .05, 14).translate(0, .63, 0), '#c9b815']]), [it(MUNDO, -51.6, S, 64.4), it(MUNDO, -41.2, S, 63.4), it(MUNDO, -33, S, 61)]);
  a.poner(new THREE.IcosahedronGeometry(.11, 2), [it(MUNDO, -47, S + .11, 68), it(MUNDO, -46.2, S + .11, 69.3), it(MUNDO, -53.7, S + .11, 67.2), it(MUNDO, -39, S + .11, 66)], { color: '#f3f3ee', rugoso: .4 });
  for (const q of [-55, -49.2, -43.4, -37.6]) { a.luz(MUNDO, [q, HA - .75, 69], [q + 2.6, HA - .75, 69], 6.5, '#f1f6ff', { ver: .1, tam: .5 }); a.luz(MUNDO, [q, HB - .1, 62], [q + 2.2, HB - .1, 62], 3, q > -44 ? '#ffe3b0' : '#f1f6ff', { ver: .08 }); }
  a.poner(MUEBLES.matafuego(), [it(MUNDO, -43.2, S, Z[0] + .15)]);
  LUGARES.canchita = [MUNDO, [-34.4, S + 1.66, 70.4], [-52, 1.35, 65.4], 'Canchita bajo la tribuna', 'Césped sintético para la entrada en calor'];
  anotar(a);
}
