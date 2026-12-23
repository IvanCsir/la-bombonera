// Lo que se abre a la calle desde el paseo: el museo (galería, copas y auditorio) y la canchita sintética bajo la tribuna.
// Hecho mirando un recorrido filmado; la distribución, los cuadros y los afiches son propios.
import * as THREE from 'three';
import { azar, enU, lienzo } from './planta.js';
import { S, AZUL, BRONCE, DORADO, LUGARES, ORO, PLATA, anotar, uCanchita, uMuseo, vitrina } from './adentro.js';
import { Ambiente, COPA, COPA_BASE, MUEBLES, MUNDO, figura, it, lado, mirando, pieza, rotulo, shield } from './interior.js';
import { afiche, cuadro } from './laminas.js';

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

// ---------- La galería: camisetas enmarcadas y la gran esfera ----------
const G = [4, 19.8], GZ = 68.6, E = [20, 33.2], FIN = 74.6, [m0, m1] = xs(uMuseo);
{
  const a = new Ambiente('Museo', { arriba: '#3c3f52', abajo: '#4a3725', fuerza: .34 }), H = 5.4, o = a.obra, C = '#17398a';
  a.cuarto(MUNDO, { x: G, z: [Z0, GZ], y: [S, H], piso: ['parquet', '#8d745a'], techo: ['mate', lecho], muros: { todos: [[S, .16, 'liso', '#101218'], [.16, H, 'muro', C]] }, vanos: { z0: [[m0, m1, 3.2 - S]], z1: [[5.2, 8.4, 2.9]], x1: [[63.4, 66.6, 2.9]] } });
  pasaje(a, uMuseo, 3.2, '#8d745a', '#1b2a55');
  // los cuadros, de varios tamaños, con su luz
  const T = [cuadro(420, 420, 1, false, 0), cuadro(420, 480, 1, true, 1), cuadro(900, 420, 3, false, 0), cuadro(420, 480, 1, false, 2), cuadro(520, 520, 2, true, 3), cuadro(760, 420, 2, false, 1)];
  const colgar = (l, c, y, w, h, i) => a.enMuro(l, c, w, y - h / 2, y + h / 2, T[i], { z: .06, emite: .1, rugoso: .3 });
  for (const [c, y, w, h, i] of [[9.6, 1.55, 1, 1, 0], [9.6, 2.85, 1.05, 1.2, 1], [9.7, 4.2, 1.2, 1.2, 3], [11.2, 1.75, 1.35, 1.35, 4], [11.35, 3.35, 1.5, 1.6, 1], [13.6, 1.5, 2.4, 1.12, 2], [13.7, 2.85, 2.5, 1.2, 5], [13.5, 4.25, 2.7, 1.25, 2], [15.75, 1.6, 1.05, 1.2, 3], [15.8, 3, 1.1, 1.25, 1], [16, 4.35, 1.1, 1.1, 0], [17.7, 1.75, 1.9, 1.05, 5], [17.8, 3.1, 1.35, 1.35, 4], [18.1, 4.4, 1.9, .9, 2], [6.8, 4, 2.4, 1.2, 2], [4.6, 4, .95, 1.1, 1]]) colgar('z1', c, y, w, h, i);
  for (const [c, y, w, h, i] of [[61.6, 1.7, 1.1, 1.2, 3], [61.6, 3.3, 1.2, 1.35, 1], [63.4, 1.75, 1.6, 1.2, 5], [63.5, 3.3, 2, 1, 2], [65.4, 1.65, 1.15, 1.15, 0], [65.5, 3.2, 1.35, 1.35, 4], [67.3, 1.9, 1.3, 1.5, 1], [67.3, 3.6, 1.5, .9, 5]]) colgar('x0', c, y, w, h, i);
  for (const [x0, x1] of [[9.2, 11.8], [12.4, 15], [15.6, 18.6], [5, 8]]) a.luz(MUNDO, [x0, H - .35, GZ - 1.3], [x1, H - .35, GZ - 1.3], 4.6, '#ffdca4', { ver: .05 }); a.luz(MUNDO, [G[0] + 1.3, H - .35, 61.5], [G[0] + 1.3, H - .35, 67.5], 5, '#ffdca4', { ver: .05 });
  a.luz(MUNDO, [16.4, H - .3, 62], [18.2, H - .3, 62], 3, '#ffe2b4', { ver: .05 });
  // la esfera, con sus juntas, y la baranda en arco con los atriles
  const cx = 9.4, cz = 63.6, R = 1.95; a.poner(new THREE.SphereGeometry(R, 40, 28), [{ x: cx, y: R + .35, z: cz }], { color: '#c3cad9', rugoso: .38 }); a.poner(new THREE.TorusGeometry(R + .004, .014, 5, 60), [0, 1, 2, 3].map(i => ({ x: cx, y: R + .35, z: cz, giro: i * Math.PI / 4 })), { color: '#59627a' }); a.poner(new THREE.TorusGeometry(R + .004, .014, 5, 60).rotateX(Math.PI / 2), [{ x: cx, y: R + .35, z: cz }], { color: '#59627a' }); a.poner(new THREE.CylinderGeometry(1.1, 1.3, .5, 32), [{ x: cx, y: .25 + S, z: cz }], { color: '#1b1e27' });
  const arco = (r, g) => [cx + Math.sin(g) * r, cz + Math.cos(g) * r], P = []; for (let i = 0; i <= 14; i++) { const g = -.9 + i * .17, [x, z] = arco(2.9, g); P.push([x, S + .95, z]); if (i % 2 === 0) a.caño(MUNDO, [[x, S, z], [x, S + .95, z]], .025); } a.caño(MUNDO, P, .03).caño(MUNDO, P.map(([x, y, z]) => [x, y - .45, z]), .014);
  const ficha = lienzo(512, 256, (c, w, h) => { c.fillStyle = '#f1ede2'; c.fillRect(0, 0, w, h); c.fillStyle = '#17398a'; c.fillRect(0, 0, w, 44); c.fillStyle = ORO; c.fillRect(0, 44, w, 8); for (let j = 0; j < 9; j++) { c.fillStyle = 'rgba(30,34,50,.6)'; c.fillRect(200, 76 + j * 18, 180 + azar() * 110, 6); } c.fillStyle = '#8b95a8'; c.fillRect(24, 76, 150, 150); c.fillStyle = '#17398a'; c.fillRect(62, 104, 74, 122); c.fillStyle = ORO; c.fillRect(62, 140, 74, 26); });
  for (let i = 0; i < 6; i++) { const g = -.75 + i * .42, F = mirando(...arco(3.02, g), Math.sin(g), Math.cos(g)), q = (x, y, z) => { const x1 = F.x + F.tx * x + F.nx * z, z1 = F.z + F.tz * x + F.nz * z; return [x1, y, z1]; }; tela(a, [q(-.52, S + .92, .34), q(.52, S + .92, .34), q(.52, S + 1.16, -.12), q(-.52, S + 1.16, -.12)], ficha, { emite: .2, rugoso: .35 }); }
  LUGARES.museo = [MUNDO, [17.6, S + 1.66, 62.2], [10.6, 2.2, 67.6], 'Museo', 'Camisetas de todas las épocas, a un paso del paseo'];
  anotar(a);
}

// ---------- Las copas, casi a oscuras ----------
{
  const a = new Ambiente('Sala de las copas', { arriba: '#1d2740', abajo: '#141a2c', fuerza: .3 }), H = 3.6, N = '#0d1120', z = [GZ + .2, FIN];
  a.cuarto(MUNDO, { x: G, z, y: [S, H], piso: ['piso', '#343a4c'], techo: ['mate', '#0a0c13'], muros: { todos: [[S, H, 'muro', N]] }, vanos: { z0: [[5.2, 8.4, 2.9]], x1: [[70.4, 73, 2.9]] } }); a.obra.en(MUNDO).cuad('piso', [5.2, S - .003, z[0]], [8.4, S - .003, z[0]], [8.4, S - .003, GZ], [5.2, S - .003, GZ], '#343a4c');
  const cinta = (l, c, w, texto) => a.enMuro(l, c, w, 1.9, 2.2, rotulo(texto, { w: 4096, h: 4096 * .3 / w, color: '#dfe9ff', fondo: '#070b1a', ancho: .98 }), { z: .05, emite: 2.2 });
  cinta('z1', 11.9, 15.2, 'COPA LIBERTADORES 1977 · 1978 · 2000 · 2001 · 2003 · 2007     COPA INTERCONTINENTAL 1977 · 2000 · 2003'); cinta('x0', 71.7, 5.2, 'LA MITAD MÁS UNO');
  const l = { pie: [], oro: [], plata: [], base: [] }, disco = []; [6.6, 8.7, 10.8, 12.9, 15, 17.1].forEach((x, i) => {
    const q = 72.1 + (i % 2 ? .35 : -.35); a.obra.en(MUNDO).bloque('liso', x - .42, x + .42, S, .98, q - .42, q + .42, '#0b0d14'); a.obra.caja('led', x - .36, x + .36, .98, 1, q - .36, q + .36, '#7ea4ff'); vitrina(a, MUNDO, x, q, 1, .84, 1.35); disco.push(x); l.base.push(it(MUNDO, x, 1, q)); l[i % 2 ? 'oro' : 'plata'].push(it(MUNDO, x, 1.14, q, 0, { sx: 1.15, sy: 1.1, sz: 1.15 })); a.luz(MUNDO, [x - .25, 1.06, q - .55], [x + .25, 1.06, q - .55], .75, '#a9c2ff', { ver: 0, tam: .12 }); a.luz(MUNDO, [x, 2.26, q], [x + .02, 2.26, q], .8, '#ffe6c0', { ver: 0, tam: .1 });
  });
  a.poner(COPA_BASE, l.base, { color: '#17120d' }); a.poner(COPA, l.oro, DORADO); a.poner(COPA, l.plata, PLATA); a.luz(MUNDO, [5, 2.05, FIN - .5], [18.8, 2.05, FIN - .5], 1.3, '#9db8ff', { ver: 0, tam: .3 });
  LUGARES.copas = [MUNDO, [6.9, S + 1.6, 69.5], [13.4, 1.2, 73.2], 'Sala de las copas', 'Seis Libertadores y tres Intercontinentales'];
  anotar(a);
}

// ---------- El auditorio, con las estatuas en el escenario ----------
{
  const a = new Ambiente('Auditorio', { arriba: '#5a5468', abajo: '#3d3644', fuerza: .6 }), H = 5.6, z = [Z0, FIN], o = a.obra;
  a.cuarto(MUNDO, { x: E, z, y: [S, H], piso: ['alfombra', '#23252d'], techo: ['mate', '#12131a'], muros: { todos: [[S, H, 'muro', '#23252f']], z1: [[S, H, 'muro', '#7b5a58']] }, vanos: { x0: [[63.4, 66.6, 2.9], [70.4, 73, 2.9]] } });
  o.en(MUNDO); for (const [p, q] of [[63.4, 66.6], [70.4, 73]]) { o.cuad('alfombra', [G[1], S - .003, q], [E[0], S - .003, q], [E[0], S - .003, p], [G[1], S - .003, p], '#23252d'); for (const v of [p, q]) o.cuad('muro', [G[1], S, v], [E[0], S, v], [E[0], S + 2.9, v], [G[1], S + 2.9, v], '#23252f'); o.cuad('muro', [G[1], S + 2.9, p], [E[0], S + 2.9, p], [E[0], S + 2.9, q], [G[1], S + 2.9, q], '#23252f'); }
  // el telón pintado de luz y el escenario
  a.enMuro('z1', 27.2, 11, S + .5, H - .25, lienzo(1024, 480, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5b4652'); g.addColorStop(.6, '#94604a'); g.addColorStop(1, '#c98139'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (const [x, y, r, k] of [[.5, .9, .5, '255,196,90'], [.12, 1, .28, '60,110,255'], [.36, 1, .2, '60,110,255'], [.66, 1, .2, '60,110,255'], [.9, 1, .28, '60,110,255']]) { const q = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w); q.addColorStop(0, `rgba(${k},.85)`); q.addColorStop(1, `rgba(${k},0)`); c.fillStyle = q; c.fillRect(0, 0, w, h); } }), { z: .04, emite: .75, rugoso: 1 });
  o.en(MUNDO).caja('madera', 21.2, 33.1, S, .62, 72.1, FIN, '#2b2320'); o.caja('liso', 21.2, 33.1, .62, .66, 72.05, FIN, '#17151a');
  const poses = ['jarra', 'arriba', 'saluda', 'corre', 'jarra', 'arriba']; poses.forEach((p, i) => { const x = 22.6 + i * 1.85; o.caja('liso', x - .42, x + .42, .66, .84, 73, 73.8, '#1b1a20'); a.poner(figura(p), [it(MUNDO, x, .84, 73.4, Math.PI + (i - 2.5) * .08, { sx: 1.12, sy: 1.12, sz: 1.12 })], { ...BRONCE, color: '#7c5f3d' }); });
  for (const [x, c, f] of [[22.2, '#4a78ff', 1.6], [25, '#ffb45a', 2], [27.2, '#ffc878', 2.4], [29.4, '#ffb45a', 2], [32.2, '#4a78ff', 1.6]]) a.luz(MUNDO, [x - .3, .78, 72.35], [x + .3, .78, 72.35], f, c, { ver: .05, tam: .2 });
  a.luz(MUNDO, [23, H - .25, 71], [31.4, H - .25, 71], 3.4, '#ffcf8e', { ver: 0, tam: .5 }); a.luz(MUNDO, [23, H - .1, 64], [31, H - .1, 64], 2.2, '#cfd9ff', { ver: 0, tam: .6 });
  for (const x of [23.4, 30.2]) a.luz(MUNDO, [x, H - .1, 66.8], [x + 1.6, H - .1, 66.8], 2.6, '#e6e9ff', { ver: .06, tam: .6 });
  // columnas blancas inclinadas con los afiches entre medio
  for (const [q, k] of [[62.6, 0], [66.1, 1], [69.6, 2]]) { const x = E[1]; o.en(MUNDO); for (const e of [-.62, .62]) { const p = [[x - .75, S, q + e], [x - .75, S, q - e], [x - .1, H, q - e], [x - .1, H, q + e]]; o.cuad('muro', ...(e > 0 ? p : p.map(([u, v, w]) => [u, v, w])), '#dcdad2'); } o.cuad('muro', [x - .75, S, q + .62], [x, S, q + .62], [x, H, q + .62], [x - .1, H, q + .62], '#c9c6bd'); o.cuad('muro', [x, S, q - .62], [x - .75, S, q - .62], [x - .1, H, q - .62], [x, H, q - .62], '#c9c6bd'); const v = q + 1.75; a.enMuro('x1', v, 1.35, .5, 5.2, afiche(k, k % 2), { z: .05, emite: .35, rugoso: .4 }); a.luz(MUNDO, [x - 1.1, H - .2, v - .4], [x - 1.1, H - .2, v + .4], 1.3, '#fff0d0', { ver: 0, tam: .2 }); }
  for (const [q, k] of [[61.9, 1], [68.5, 0]]) a.enMuro('x0', q, 1.35, .5, 5.2, afiche(k + 3, k), { z: .05, emite: .35, rugoso: .4 });
  const sillas = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 13; i++) if (i !== 6) sillas.push(it(MUNDO, 22 + i * .8, S, 63.4 + j * 1.02, (azar() - .5) * .05)); a.poner(MUEBLES.prensa(), sillas);
  LUGARES.auditorio = [MUNDO, [26.8, S + 1.72, 61.3], [27, 1.9, 73], 'Auditorio', 'Las estatuas del museo, frente a las butacas'];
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
