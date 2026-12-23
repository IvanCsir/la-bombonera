// Los interiores de la planta baja y el primer piso: hall, recepción, paseo, patio de comidas y salida.
// La distribución es aproximada, hecha mirando recorridos filmados; los murales y afiches son propios.
import * as THREE from 'three';
import { HOYOS, azar, enU, lienzo } from './planta.js';
import { ALTO, BARES, BOCA, DESCANSO, ESCALERA, FE, FS, PASEO, TAMBOR, adentroDe, dDentro, dFuera, uDe, uSalida } from './plano.js';
import { Ambiente, MUEBLES, MUNDO, campeon, escudo, it, lado, mirando, muralPuerto, rotulo, shield, tablero } from './interior.js';
import { mural, remeraEn } from './obra.js';
import { ponerCopa } from './copas.js';
import { ponerEstatua } from './estatuas.js';

export const salas = [], LUGARES = {};
export const S = .06;                           // el piso de adentro, apenas más alto que la vereda
const P = (u, d, y) => { const p = enU(u, d); return [p.x, y, p.z]; };
const marcoU = (u, d, hacia) => { const p = enU(u, d); return mirando(p.x, p.z, hacia * p.nx, hacia * p.nz); }; // hacia: 1 mira a la calle, -1 al campo
export const anotar = a => { a.cerrar(); salas.push(a); return a; };
export const ORO = '#e0a92a', AZUL = '#1b45a0', MARINO = '#111a33';
const enCero = u => adentroDe(FS, enU(u, 20).x, enU(u, 20).z)[0];
const uEnX = x => { let a = PASEO.u1 - .01, b = .3; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (enCero(m) < x) a = m; else b = m; } return a; };
export const remera = lienzo(256, 300, c => remeraEn(c, 128, 8, 240, 0)), remeraB = lienzo(256, 300, c => remeraEn(c, 128, 8, 240, 1));
const NEGRO = '#15171b', MADERA = '#b98f5e';

// Una vitrina de vidrio con su copa
export function vitrina(a, F, x, z, y, base = .5, alto = .95) { const o = a.obra.en(F), b = base / 2; for (const [p, q, r, s] of [[-b, b, b, b], [-b, -b, b, -b], [-b, -b, -b, b], [b, -b, b, b]]) o.cuad('cristal', [x + p, y, z + q], [x + r, y, z + s], [x + r, y + alto, z + s], [x + p, y + alto, z + q], '#ffffff'); o.caja('liso', x - b, x + b, y + alto, y + alto + .03, z - b, z + b, '#23262c'); o.plano('led', x - b * .7, x + b * .7, y + alto - .01, y + alto, z, '#ffe6bd'); }
export function ascensor(a, l, c, nombre) { a.cajaEn(l, c - .75, c + .75, a.c.y0, a.c.y0 + 2.35, 0, .05, 'liso', '#2b2e33'); a.cajaEn(l, c - .6, c - .01, a.c.y0 + .02, a.c.y0 + 2.2, .05, .07, 'metal', '#b7bcc1'); a.cajaEn(l, c + .01, c + .6, a.c.y0 + .02, a.c.y0 + 2.2, .05, .07, 'metal', '#b7bcc1'); a.cajaEn(l, c + .86, c + .96, a.c.y0 + 1, a.c.y0 + 1.25, 0, .03, 'metal', '#d8dbde'); if (nombre) a.enMuro(l, c, 1.3, a.c.y0 + 2.45, a.c.y0 + 2.62, rotulo(nombre, { w: 512, h: 64, color: '#f3f1ea', fondo: '#2b2e33' })); }

// ---------- El hall ----------
const hall = new Ambiente('El hall', { arriba: '#b9ad98', abajo: '#8f7f68', fuerza: .42, siempre: true });
{
  const a = hall, o = a.obra, H = 8.2, B = -16; const muro = [[S, 2.6, 'piedra', '#d8c4a0'], [2.6, 2.72, 'liso', '#b89b6c'], [2.72, H, 'muro', '#efe5cf']];
  a.cuarto(FE, { x: [-10.8, 10.8], z: [B, -1.55], y: [S, H], piso: ['piso', '#d9c9ab'], techo: ['mate', '#efe9dc'], muros: { todos: muro }, sin: ['z1'], vanos: { z0: [[-3.2, 3.2, 3.24]], x0: [[-5.7, -3.3, 6.3, 3.86]], x1: [[-5.7, -3.3, 6.3, 3.86]] }, fondo: .3 });
  for (let i = 0; i < 12; i++) { const [p, q] = TAMBOR[i], [r, s] = TAMBOR[i + 1]; o.en(FE); o.cuad('piso', [p, S, q], [r, S, s], [r, S, -1.55], [p, S, -1.55], '#d9c9ab'); o.cuad('mate', [p, H, -1.55], [r, H, -1.55], [r, H, s], [p, H, q], '#efe9dc'); }
  for (const z of [-2.6, -5.4, -8.2, -11, -13.8]) { a.luz(FE, [-8.4, H - .04, z], [8.4, H - .04, z], 13, '#ffeccd', { ver: 0, tam: 1 }); for (let x = -8; x < 8; x += 2.05) o.en(FE).caja('led', x, x + 1.35, H - .03, H, z - .05, z + .05, '#ffeccd'); }
  a.luz(FE, [-8, 4.2, 4.5], [8, 4.2, 4.5], 46, '#dfeaff', { dia: true, tam: 5 });
  a.luz(FE, [-6, 7.9, B + 1.3], [6, 7.9, B + 1.3], 5, '#ffe2b4', { ver: .05 });
  // la pared del fondo: el mural, el nombre del estadio y los ascensores
  a.enMuro('z0', 0, 13, 4.15, 7.65, muralPuerto(2048, 551), { z: .1 }); for (const [x0, x1, y0, y1] of [[-6.65, 6.65, 4.02, 4.15], [-6.65, 6.65, 7.65, 7.78], [-6.65, -6.5, 4.02, 7.78], [6.5, 6.65, 4.02, 7.78]]) a.cajaEn('z0', x0, x1, y0, y1, 0, .14, 'liso', '#2a211b');
  a.enMuro('z0', 0, 8.4, 3.42, 3.92, rotulo('ESTADIO ALBERTO J. ARMANDO', { w: 2048, h: 122, color: '#a8771c' }), { z: .05, emite: .15 });
  for (const x of [-7.9, -5.6, 5.6, 7.9]) ascensor(a, 'z0', x);
  // las dos escaleras curvas, que suben hasta un vano en la pared
  for (const s of [-1, 1]) {
    const cx = s * 10.8, cz = -7.6, n = 22, R0 = 2, R1 = 4, q = (r, k, y) => { const t = k / n * Math.PI / 2; return [cx - s * r * Math.cos(t), y, cz + r * Math.sin(t)]; }, dy = 3.8 / n; o.en(FE);
    const ri = [], re = [];
    for (let k = 0; k < n; k++) {
      const y = S + k * dy, y2 = y + dy; o.cuad('piso', q(R0, k, y2), q(R1, k, y2), q(R1, k + 1, y2), q(R0, k + 1, y2), '#e6dac2'); o.cuad('piedra', q(R0, k, y), q(R1, k, y), q(R1, k, y2), q(R0, k, y2), '#c9b48e');
      for (const [r, m] of [[R0, ri], [R1, re]]) { const b = v => Math.max(S, v - .42); o.cuad('muro', q(r, k, b(y)), q(r, k + 1, b(y2)), q(r, k + 1, y2 + .06), q(r, k, y + dy + .06), '#efe5cf'); m.push(q(r, k + .5, y2 + .95)); if (k % 2 === 0) a.caño(FE, [q(r, k + .5, y2), q(r, k + .5, y2 + .95)], .014); }
      o.cuad('muro', q(R0, k, Math.max(S, y - .42)), q(R1, k, Math.max(S, y - .42)), q(R1, k + 1, Math.max(S, y2 - .42)), q(R0, k + 1, Math.max(S, y2 - .42)), '#d9ccb2');
    }
    a.caño(FE, ri, .032).caño(FE, re, .032); for (const h of [.35, .65]) for (const m of [ri, re]) a.caño(FE, m.map(([x, y, z]) => [x, y - h, z]), .01);
    o.en(lado(FE, s < 0 ? 'x0' : 'x1', cx)).plano('luz', 3.3 * -s - (s < 0 ? 0 : 2.4), 3.3 * -s + (s < 0 ? 2.4 : 0), 3.8, 6.4, -.28, '#ffe3b8');
  }
  // los equipos campeones del mundo, en las paredes de los costados
  const A = { x0: [['1977', "Borussia M'gladbach", '2-2 y 3-0', -14.1], ['2000', 'Real Madrid', '2-1', -10.4]], x1: [['2003', 'Milan', '1-1 (3-1 en los penales)', -10.4]] };
  for (const [l, v] of Object.entries(A)) for (const [an, rival, m, z] of v) { a.enMuro(l, z, 3.2, 2.95, 5.95, campeon(an, rival, m), { z: .07, emite: .12 }); a.cajaEn(l, z - 1.68, z + 1.68, 2.87, 6.03, 0, .06, 'liso', '#8d6a24'); }
  a.enMuro('x1', -14.1, 2.5, 2.95, 5.95, shield, { z: .08, emite: .1 }); for (const l of ['x0', 'x1']) a.enMuro(l, -12.2, 6.6, 6.55, 7.15, rotulo('CAMPEONES DEL MUNDO', { w: 1400, h: 128, color: '#b8842a' }), { z: .06, emite: .2 });
  // vitrinas y molinetes
  const cajas = [], copas = [[], []]; for (const s of [-1, 1]) for (const z of [-12.6, -9]) { cajas.push(it(FE, s * 5, S, z, -s * Math.PI / 2)); for (const d of [-.36, .36]) { vitrina(a, FE, s * 5, z + d, S + 1.08, .62, 1.05); copas[d < 0 ? 0 : 1].push(it(FE, s * 5, S + 1.09, z + d, -s * Math.PI / 2, d < 0 ? { sx: .8, sy: .8, sz: .8 } : { sx: 1.08, sy: 1.08, sz: 1.08 })); } }
  a.poner(MUEBLES.negro(), cajas); ponerCopa(a, 'libertadores', copas[0]); ponerCopa(a, 'intercontinental', copas[1]); // las que hacen campeón del mundo
  a.poner(MUEBLES.molinete(), [-5.2, -4, -2.8, 2.6, 3.8, 5].map(x => it(FE, x, S, 1)));
  a.poner(MUEBLES.cesto(), [it(FE, -3.9, S, B + .4), it(FE, 3.9, S, B + .4)]);
  LUGARES.hall = [FE, [0, S + 1.66, -.6], [0, 3.6, -16], 'El hall', 'La entrada principal, de cara al mural'];
  anotar(a);
}

// ---------- La recepción ----------
{
  const a = new Ambiente('La recepción', { siempre: true, arriba: '#7d6b58', abajo: '#57493b', fuerza: .4 }), o = a.obra, H = 3.3, T = '#8b7a69';
  a.cuarto(FE, { x: [-3.9, 5.2], z: [-25.96, -16.3], y: [S, H], muros: { todos: [[S, H, 'muro', T]] }, sin: ['x0'], vanos: { z1: [[-3.2, 3.2, H - S]] } }); o.en(FE);
  for (const [capa, y, c] of [['piso', S - .004, '#cdbb9b'], ['mate', H, '#6e6155']]) { o.cuad(capa, [-3.9, y, -16], [5.2, y, -16], [5.2, y, -20.5], [-3.9, y, -20.5], c); o.cuad(capa, [-3.9, y, -20.5], [5.2, y, -20.5], [5.2, y, -25.96], [-1.42, y, -25.96], c); }
  o.en(lado(FE, 'x0', -3.9)).plano('muro', 16, 20.5, S, H, 0, T);
  for (const z of [-17.6, -20.2, -22.8]) a.luz(FE, [-1.4, H - .03, z], [4.4, H - .03, z], 3.4, '#ffe7c6', { ver: .07 });
  a.luz(FE, [-1.1, H - .1, -25.4], [2.6, H - .1, -25.4], 2.2, '#fff4dd', { ver: .05 });
  // el mostrador negro con el escudo y las dos pantallas
  o.en(FE).caja('liso', 3, 3.75, S, 1.12, -23.4, -18.8, NEGRO); o.caja('liso', 2.92, 3.83, 1.12, 1.17, -23.5, -18.7, '#2b2e33'); o.caja('led', 2.96, 3, .14, .17, -23.4, -18.8, '#ffcf86');
  a.cartel(lado(FE, 'x1', 3), -21.55, -20.65, .1, 1.08, .012, shield, .15);
  for (const [z, t] of [[-22.4, 'BIENVENIDOS'], [-19.8, 'BOCA JUNIORS']]) { a.cajaEn('x1', z - .95, z + .95, 1.55, 2.7, 0, .06, 'liso', '#0b0c0e'); a.enMuro('x1', z, 1.8, 1.6, 2.65, lienzo(768, 448, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#123a8f'); g.addColorStop(1, '#0a1c4c'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = ORO; c.fillRect(0, h * .7, w, h * .12); escudo(c, w / 2, h * .34, h * .5); c.fillStyle = '#fff'; c.font = "800 50px Anybody,sans-serif"; c.textAlign = 'center'; c.fillText(t, w / 2, h * .95); }), { z: .065, emite: 1.4 }); }
  a.poner(MUEBLES.gerente('#1c2f5e'), [it(FE, 4.4, S, -22.2, -Math.PI / 2), it(FE, 4.4, S, -20, -Math.PI / 2)]);
  // jardín vertical y la vitrina de la pared
  a.cajaEn('z0', -1.1, 2.4, .35, 2.95, 0, .09, 'hojas', '#c4e0a0'); a.enMuro('z0', .65, 1.25, .95, 2.45, shield, { z: .13, emite: .15 });
  const F = lado(FE, 'x0', -3.9); o.en(F).caja('liso', 16.7, 20, .85, 2.35, 0, .03, '#1a1c20'); o.caja('led', 16.8, 19.9, 2.25, 2.29, .03, .28, '#ffe2b0'); o.caja('madera', 16.7, 20, .75, .87, 0, .38, '#7d5a38'); o.plano('cristal', 16.7, 20, .87, 2.35, .37, '#ffffff'); [['torneo', 1.1], ['recopa', .9], ['libertadores', .8], ['sudamericana', .72], ['torneo', 1.1]].forEach(([c, e], i) => ponerCopa(a, c, [it(F, 17.08 + i * .64, .87, .19, 0, { sx: e, sy: e, sz: e })]));
  a.poner(MUEBLES.matafuego(), [it(FE, 4.95, S, -16.7)]);
  LUGARES.recepcion = [FE, [-1.9, S + 1.66, -17.2], [3, 1.35, -22.6], 'La recepción', 'Entre el hall y el paseo'];
  anotar(a);
}

// ---------- El paseo ----------
const uCel = i => PASEO.u0 + (PASEO.u1 - PASEO.u0) * i / 74;
export const uSale = [uEnX(3), uEnX(-4.6)], uSube = [.4595, ESCALERA.u0], uMuseo = [uCel(24), uCel(26)], uCanchita = [uCel(54), uCel(56)];
{
  const N = 74, us = Array.from({ length: N + 1 }, (_, i) => PASEO.u0 + (PASEO.u1 - PASEO.u0) * i / N), pegar = u => { let m = 0; us.forEach((v, i) => { if (Math.abs(v - u) < Math.abs(us[m] - u)) m = i; }); us[m] = u; };
  [...uSale, ...uSube, ...uMuseo, ...uCanchita, ...[HOYOS[1][0], HOYOS[1][1]].map(x => uDe(x, HOYOS[1][3], 12))].forEach(pegar); const HE = 5.2, HI = 3.3, en = (u, [a, b]) => u < a && u > b, abre = [[uSale, 3.4], [uSube, 2.9], [uMuseo, 3.2], [uCanchita, 3]], T = 3, amb = Array.from({ length: T }, (_, i) => new Ambiente('Paseo Bombonera', { siempre: i === T - 1, arriba: '#9a8a74', abajo: '#7d6b54', fuerza: .6 })), de = i => amb[Math.min(T - 1, Math.floor(i * T / N))];
  const tEsc = [HOYOS[1][0], HOYOS[1][1]], bajada = u => { const x = enU(u, 12).x; return u > .44 && u < .56 && x > tEsc[0] && x < tEsc[1]; };
  const medio = (u, f) => dDentro(u) + (dFuera(u) - dDentro(u)) * f, cielo = f => HI + (HE - HI) * f; let m0 = 0, m1 = 0;
  const vigas = [], columnas = [], statuas = [];
  for (let i = 0; i < N; i++) {
    const a = de(i), o = a.obra.en(MUNDO), u = us[i], v = us[i + 1], um = (u + v) / 2, A = f => P(u, medio(u, f), 0), B = f => P(v, medio(v, f), 0), y = ([x, , z], h) => [x, h, z], l1 = Math.hypot(A(1)[0] - B(1)[0], A(1)[2] - B(1)[2]), l0 = Math.hypot(A(0)[0] - B(0)[0], A(0)[2] - B(0)[2]);
    o.cuad('piso', y(A(0), S), y(B(0), S), y(B(1), S), y(A(1), S), '#d3bf9c'); o.cuad('liso', y(A(0), HI), y(A(1), HE), y(B(1), HE), y(B(0), HI), '#182345');
    for (const [f, w, c] of [[.66, .13, '#ffe9c8'], [.36, .07, '#ffe9c8']]) { const h = cielo(f) - .06, k = w / 8; o.cuad('led', y(A(f - k), h), y(A(f + k), h), y(B(f + k), h), y(B(f - k), h), c); }
    // pared de afuera: paneles acanalados azules y oro, y del medio en adelante, madera oscura
    const vano = abre.find(([r]) => en(um, r)), k = Math.floor(i / 2), tramo = i < N * .52, color = tramo ? [AZUL, ORO, AZUL, '#16306f'][k % 4] : ['#4d4038', '#5d4c40', '#3d3835'][k % 3], base = vano ? vano[1] : S;
    o.cuad('listonado', y(A(1), base), y(B(1), base), y(B(1), HE), y(A(1), HE), color, [m1, base, m1 + l1, base, m1 + l1, HE, m1, HE]); m1 += l1;
    if (!vano) { const F = marcoU(um, dFuera(um), -1), w = l1 / 2; o.en(F).caja('liso', -w, w, S, .2, 0, .04, '#22242a'); if (i % 2 === 0) { if (![5, 13, 21, 29].some(p => Math.abs(p - i) === 1)) o.caja('led', w - .035, w + .035, .3, 4.5, .02, .06, '#ffc777'); if (tramo) o.caja('liso', -w, w, 4.55, 4.65, 0, .55, '#22284a'); } o.en(MUNDO); }
    // pared del lado del campo, bajo la tribuna
    if (!bajada(um)) o.cuad('liso', y(A(0), S), y(B(0), S), y(B(0), HI), y(A(0), HI), '#27335a', [m0, S, m0 + l0, S, m0 + l0, HI, m0, HI]); m0 += l0;
    if (i % 2 === 0 && !(u < .505 && u > .485)) { const F = marcoU(u, dDentro(u) + .55, 1); columnas.push([a, F]); }
    if (i % 2 === 0) { const F = marcoU(u, medio(u, 0), 1), L = Math.hypot(A(1)[0] - A(0)[0], A(1)[2] - A(0)[2]), z = (x, h) => [[x, HI + h, 0], [x, HE + h, L]]; const [p, q] = z(-.17, -.34), [r, s] = z(.17, -.34), [p2, q2] = z(-.17, 0), [r2, s2] = z(.17, 0); o.en(F); o.cuad('liso', p, r, s, q, '#223161'); o.cuad('liso', p, q, q2, p2, '#1c2a55'); o.cuad('liso', r, r2, s2, s, '#1c2a55'); o.en(MUNDO); }
  }
  for (const [a, F] of columnas) { a.obra.en(F).caja('liso', -.26, .26, S, HI + .14, -.3, .3, '#22315f'); a.obra.caja('liso', -.3, .3, S, .24, -.34, .34, '#10182f'); a.obra.caja('led', -.02, .02, .4, 2.9, .3, .315, '#8fb4ff'); }
  { // las dos puntas: el dintel que da a la recepción y la pared del final
    const o = amb[0].obra.en(MUNDO), p = (u, f, y) => P(u, medio(u, f), y); o.cuad('liso', p(PASEO.u0, 0, HI), p(PASEO.u0, 1, HI), p(PASEO.u0, 1, HE), p(PASEO.u0, 0, HI + .001), '#22315f');
    const b = amb[T - 1], q = b.obra.en(MUNDO); q.cuad('muro', p(PASEO.u1, 0, S), p(PASEO.u1, 1, S), p(PASEO.u1, 1, HE), p(PASEO.u1, 0, HI), '#8b7a69');
    const c = p(PASEO.u1, .5, 0), e = enU(PASEO.u1 + .004, medio(PASEO.u1, .5)), n = new THREE.Vector2(e.x - c[0], e.z - c[2]).normalize(), F = mirando(c[0], c[2], n.x, n.y); b.cartel(F, -3.4, 3.4, .9, 3.2, .05, lienzo(1536, 520, (g, w, h) => mural(g, 0, 0, w, h)), .1); b.cartel(F, -.8, .8, 1, 3, .08, shield, .15);
  }
  { // los vanos: jambas hacia la salida y hacia la escalera
    for (const [r, h] of abre) for (const u of r) { const o = de(us.indexOf(u)).obra.en(MUNDO), a = P(u, 20, 0), b = P(u, 20.7, 0); o.cuad('liso', [a[0], S, a[2]], [b[0], S, b[2]], [b[0], h, b[2]], [a[0], h, a[2]], '#22284a'); }
  }
  // luces: la tira del techo y la pared iluminada, repartidas por tramo
  const largo = 4, tiras = []; for (let i = 0; i < N; i += largo) tiras.push([i, Math.min(N, i + largo)]);
  amb.forEach((a, t) => {
    const i0 = t * N / T, i1 = (t + 1) * N / T; for (const [p, q] of tiras) if (q > i0 - 3 && p < i1 + 3) a.luz(MUNDO, P(us[p], medio(us[p], .66), cielo(.66) - .12), P(us[q], medio(us[q], .66), cielo(.66) - .12), 5.2, '#ffe6c2', { ver: 0, tam: .5 });
    for (let k = 0; k < 4; k++) { const p = Math.round(i0 + (i1 - i0) * k / 4), q = Math.round(i0 + (i1 - i0) * (k + 1) / 4); a.luz(MUNDO, P(us[p], dFuera(us[p]) - .7, 2.2), P(us[q], dFuera(us[q]) - .7, 2.2), .55, '#ffbf6e', { ver: 0, tam: .3 }); }
  });
  // afiches, pantallas, tableros, copas y estatuas
  const salaDe = u => de(Math.min(N - 1, Math.max(0, Math.floor((PASEO.u0 - u) / (PASEO.u0 - PASEO.u1) * N)))), piezas = new Map(), sumar = (u, tipo, x) => { const a = salaDe(u), m = piezas.get(a) ?? piezas.set(a, {}).get(a); (m[tipo] ??= []).push(x); };
  const cartelEn = (u, w, y, t, px) => salaDe(u).cartel(marcoU(u, 20, -1), -w, w, y, y + .5, .16, rotulo(t, { w: px, h: 128 }), 1);
  const uDeCelda = i => (us[i] + us[i + 1]) / 2, afuera = (i, w, y0, y1, mapa, e = .15) => { const u = uDeCelda(i), F = marcoU(u, dFuera(u), -1), a = salaDe(u); a.obra.en(F).caja('liso', -w / 2 - .07, w / 2 + .07, y0 - .07, y1 + .07, 0, .1, '#14161b'); a.cartel(F, -w / 2, w / 2, y0, y1, .115, mapa, e); };
  const pintado = lienzo(1024, 640, (c, w, h) => { mural(c, 0, 0, w, h); escudo(c, w * .5, h * .5, h * .7); }), hinchada = muralPuerto(1024, 640);
  afuera(5, 3, 1, 2.9, hinchada); afuera(13, 3, 1, 2.9, pintado); afuera(21, 3, 1, 2.9, lienzo(1024, 640, (c, w, h) => { c.fillStyle = '#0f2f7c'; c.fillRect(0, 0, w, h); c.fillStyle = ORO; c.fillRect(0, h * .36, w, h * .28); c.fillStyle = '#0f2f7c'; c.font = "900 150px Anybody,'Arial Black',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LA MITAD MÁS UNO', w / 2, h / 2 + 8, w * .92); }));
  afuera(29, 3, 1, 2.9, lienzo(1024, 640, (c, w, h) => mural(c, 0, 0, w, h))); for (const [i, k] of [[45, 0], [49, 1], [53, 0], [57, 1], [61, 0]]) afuera(i, 1.3, .9, 3, lienzo(400, 640, (c, w, h) => { mural(c, 0, 0, w, h); remeraEn(c, w / 2, h * .2, w * .8, k); }));
  const T1 = [['La cancha', ['Inaugurada en 1940', 'Brandsen 805, La Boca', 'Tres bandejas y los palcos']], ['El barrio', ['El Riachuelo y el puerto', 'Conventillos de chapa', 'Fundado el 3 de abril de 1905']], ['Los colores', ['Azul y oro, por la bandera', 'de un barco sueco que', 'entró al puerto']], ['El nombre', ['«La Bombonera», por su', 'parecido con una caja', 'de bombones']], ['El Mundo', ['1977', '2000', '2003']]];
  [8, 17, 26, 48, 58].forEach((i, k) => { const u = uDeCelda(i), F = marcoU(u, dDentro(u) + .3, 1), a = salaDe(u); a.obra.en(F).caja('liso', -.62, .62, S, 2.62, -.06, .06, '#0c1838'); a.cartel(F, -.56, .56, .5, 2.47, .07, tablero(T1[k][0], T1[k][1]), .35); });
  [3, 12, 22, 30, 52, 64].forEach(i => { const u = uDeCelda(i), F = marcoU(u, dDentro(u), 1), a = salaDe(u); a.obra.en(F).caja('liso', -.5, .5, .5, 2.6, 0, .08, '#07080a'); a.cartel(F, -.46, .46, .55, 2.55, .085, lienzo(256, 560, (c, w, h) => { mural(c, 0, 0, w, h); c.fillStyle = 'rgba(8,24,70,.55)'; c.fillRect(0, 0, w, h); escudo(c, w / 2, h * .45, h * .36); }), 1.5); });
  [[6, 'riquelme'], [15, 'palermo'], [24, 'maradona'], [47, 'guillermo'], [56, 'rojas'], [66, 'gatti']].forEach(([i, quien]) => { const u = uDeCelda(i), F = marcoU(u, medio(u, .27), 1), a = salaDe(u), o = a.obra.en(F); o.caja('piedra', -.55, .55, S, .72, -.55, .55, '#b9ab94'); o.caja('liso', -.6, .6, S, .14, -.6, .6, '#23262c'); ponerEstatua(a, F, quien, [0, .72, 0], -.12, 1.12, [.9, .3, .56, .558]); });
  const VITRINAS = [['libertadores', .76, ['LIBERTADORES', '1977']], ['intercontinental', 1.05, ['INTERCONTINENTAL', '1977']], ['libertadores', .76, ['LIBERTADORES', '2000']], ['intercontinental', 1.05, ['INTERCONTINENTAL', '2000']], ['libertadores', .76, ['LIBERTADORES', '2003']], ['intercontinental', 1.05, ['INTERCONTINENTAL', '2003']], ['sudamericana', .95, ['SUDAMERICANA', '2005']], ['recopa', 1.08, ['RECOPA', '2006']], ['libertadores', .76, ['LIBERTADORES', '2007']], ['torneo', 1.15, ['TORNEO APERTURA', '2011']]];
  [10, 11, 19, 20, 27, 28, 50, 51, 60, 62].forEach((i, k) => { const u = uDeCelda(i), F = marcoU(u, medio(u, .24), 1), a = salaDe(u); sumar(u, 'pie', it(F, 0, S, 0)); vitrina(a, F, 0, 0, S + 1.08, .56, 1); const [c, e, t] = VITRINAS[k]; ponerCopa(a, c, [it(F, 0, S + 1.09, 0, 0, { sx: e, sy: e, sz: e })]); a.cartel(F, -.25, .25, .72, .92, .318, rotulo(t, { w: 640, h: 256, color: '#ffffff', fondo: '#17398a', ancho: .9 }), .2); });
  for (const [a, m] of piezas) { a.poner(MUEBLES.pedestal(), m.pie ?? []); }
  { // el corazón pintado
    const u = uDeCelda(40), F = marcoU(u, medio(u, .27), 1), a = salaDe(u), s = new THREE.Shape(); s.moveTo(0, -.85); s.bezierCurveTo(-1.5, .15, -.85, 1.15, 0, .5); s.bezierCurveTo(.85, 1.15, 1.5, .15, 0, -.85); const g = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .14, bevelThickness: .14, bevelSegments: 5, curveSegments: 18 }).translate(0, 0, -.15), uv = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, q.getX(i) / 2.6 + .5, q.getY(i) / 2.4 + .45);
    a.obra.en(F).caja('liso', -.6, .6, S, .55, -.5, .5, '#e8e6e0'); a.poner(g, [it(F, 0, 1.62, 0)], { mapa: lienzo(512, 512, (c, w, h) => mural(c, 0, 0, w, h)), rugoso: .25 });
  }
  { const F = mirando(-2.8, enU(.5, 12).z + .02, 0, 1), a = salaDe(.496); a.obra.en(F).caja('liso', -1.4, 1.4, 2.62, 3.3, -.06, .1, '#0c1838'); a.cartel(F, -1.3, 1.3, 2.72, 3.12, .11, rotulo('VESTUARIOS', { w: 768, h: 118 }), 1); a.obra.caja('liso', -1.55, -1.4, S, 3.3, -.05, .1, ORO); a.obra.caja('liso', 1.4, 1.55, S, 3.3, -.05, .1, ORO); }
  { const u = (uSube[0] + uSube[1]) / 2, F = marcoU(u, 20, -1), a = salaDe(u); a.cartel(F, -1.4, 1.4, 3.05, 3.45, .12, rotulo('PATIO DE COMIDAS', { w: 900, h: 128 }), 1); }
  for (const [u, w, y, t, px] of [[uSalida, 1, 3.6, 'SALIDA', 512], [(uMuseo[0] + uMuseo[1]) / 2, 1.1, 3.5, 'MUSEO', 560], [(uCanchita[0] + uCanchita[1]) / 2, 1.3, 3.3, 'CANCHITA', 660]]) cartelEn(u, w, y, t, px);
  { const u = .612; LUGARES.paseo = [MUNDO, P(u, medio(u, .62), S + 1.66), P(u - .06, medio(u - .06, .5), 1.7), 'Paseo Bombonera', 'La galería que corre por debajo de la platea']; }
  amb.forEach(anotar);
}

// ---------- La escalera al primer piso ----------
const SUBE = mirando(0, 0, -1, 0); // z local hacia -x: la escalera sube alejándose de la entrada
{
  const a = new Ambiente('La escalera', { arriba: '#8f8779', abajo: '#5d5449' }), xa = enU(uSube[0], 20.4).x, xb = enU(ESCALERA.u1, 20.4).x, x0 = enU(ESCALERA.u0, 20.4).x, H = 9.4, z = [60.2, 63.1], M = [[S, 1.2, 'muro', AZUL], [1.2, 1.35, 'liso', ORO], [1.35, H, 'muro', '#d9d2c2']];
  a.cuarto(SUBE, { x: z, z: [-xa, -xb], y: [S, H], techo: ['mate', '#e9e4d8'], muros: { todos: M, x0: M }, vanos: { x0: [[-xa, -x0, 2.84]], z1: [[z[0], z[1], H - S, ALTO]] } }); a.obra.en(SUBE).cuad('piso', [z[0] - .5, S - .004, -x0], [z[1], S - .004, -x0], [z[1], S - .004, -xa], [z[0] - .5, S - .004, -xa], '#cdbb9b');
  a.escalones(SUBE, z, [-x0, S], [-xb, ALTO], 36, 'cemento', '#b9b3a6', '#d9a72a');
  for (const x of [z[0] + .07, z[1] - .07]) a.caño(SUBE, [[x, 1, -x0 - .3], [x, 1, -x0], [x, ALTO + .95, -xb]], .028);
  a.luz(SUBE, [61.6, H - .05, -xa + 1], [61.6, H - .05, -xb - .5], 9, '#fff0da', { ver: .1 }); a.luz(SUBE, [60.35, 2.7, -xa + .3], [62.9, 2.7, -xa + .3], 1.6, '#ffe2b4', { ver: .06 });
  a.enMuro('z0', 61.6, 1.7, 3.2, 5.2, shield, { emite: .1 }); a.enMuro('x1', -xa + 7, 7, 5.6, 7.6, lienzo(1536, 440, (c, w, h) => mural(c, 0, 0, w, h)), { z: .05 });
  anotar(a);
}

// ---------- Patio de comidas y locales, en el primer piso ----------
export const mVentana = new THREE.MeshBasicMaterial({ map: lienzo(8, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#dfeaf6'); g.addColorStop(.55, '#f3efe6'); g.addColorStop(.62, '#a7a79f'); g.addColorStop(1, '#8b8a84'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), side: THREE.DoubleSide });
{
  const a = new Ambiente('Patio de comidas', { siempre: true, arriba: '#a8a294', abajo: '#7f705c', fuerza: .45 }), o = a.obra, Y = ALTO, H = 9.4, N = 18, d0 = 20.55, d1 = BARES.d1, us = Array.from({ length: N + 1 }, (_, i) => BARES.u0 + (BARES.u1 - BARES.u0) * i / N), pegar = u => { let m = 0; us.forEach((v, i) => { if (Math.abs(v - u) < Math.abs(us[m] - u)) m = i; }); us[m] = u; return m; };
  const b0 = pegar(BOCA.u0), b1 = pegar(BOCA.u1), D = (u, f, y) => P(u, d0 + (d1 - d0) * f, y), LB = '#c7a57a'; let mm = 0;
  const vent = { p: [], u: [] };
  for (let i = 0; i < N; i++) {
    const u = us[i], v = us[i + 1], um = (u + v) / 2; o.en(MUNDO);
    o.cuad('piso', D(u, 0, Y), D(v, 0, Y), D(v, 1, Y), D(u, 1, Y), '#d7c5a4'); o.cuad('mate', D(u, 0, H), D(u, 1, H), D(v, 1, H), D(v, 0, H), '#f1eee6');
    const A = D(u, 0, 0), B = D(v, 0, 0), l = Math.hypot(A[0] - B[0], A[2] - B[2]), boca = i >= b0 && i < b1, y = boca ? 9 : Y; o.cuad('madera', [A[0], y, A[2]], [B[0], y, B[2]], [B[0], H, B[2]], [A[0], H, A[2]], LB, [mm, y, mm + l, y, mm + l, H, mm, H]); mm += l;
    { // ventanales a la calle
      const F = marcoU(um, d1, -1), C = D(u, 1, 0), E = D(v, 1, 0), w = Math.hypot(C[0] - E[0], C[2] - E[2]) / 2; o.en(F).pared('muro', -w, w, Y, H, '#e9e5db', [{ x0: -w + .22, x1: w - .22, b: [Y + .75, Y + .75], t: [H - .45, H - .45] }], .16); for (const x of [-w + .22, -.03, w - .28]) o.caja('liso', x, x + .06, Y + .75, H - .45, -.14, -.06, '#33373d'); o.caja('liso', -w + .22, w - .22, Y + 1.95, Y + 2, -.14, -.06, '#33373d');
      const q = [[-w + .2, Y + .75], [w - .2, Y + .75], [w - .2, H - .45], [-w + .2, H - .45]].map(([x, yy]) => [F.x + F.tx * x - F.nx * .15, yy, F.z + F.tz * x - F.nz * .15]); for (const [k, uu] of [[0, [0, 0]], [1, [1, 0]], [2, [1, 1]], [0, [0, 0]], [2, [1, 1]], [3, [0, 1]]]) { vent.p.push(...q[k]); vent.u.push(...uu); }
    }
    if (i % 2 === 0) { // casetón con luz azul en el borde
      const F = marcoU(v, d0 + (d1 - d0) * .52, 1), e = 1.5; o.en(F); for (const z of [-3.4, 0, 3.4]) { const L = 1.35; o.cuad('mate', [-e, H - .012, z - L], [e, H - .012, z - L], [e, H - .012, z + L], [-e, H - .012, z + L], '#dfe6f5'); for (const [p, q, r, s] of [[-e, e, z - L, z - L + .06], [-e, e, z + L - .06, z + L], [-e, -e + .06, z - L, z + L], [e - .06, e, z - L, z + L]]) o.cuad('led', [p, H - .02, r], [q, H - .02, r], [q, H - .02, s], [p, H - .02, s], '#2f63ff'); o.cuad('led', [-1, H - .02, z - .05], [1, H - .02, z - .05], [1, H - .02, z + .05], [-1, H - .02, z + .05], '#fff6e4'); }
    }
  }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(vent.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(vent.u, 2)); a.grupo.add(new THREE.Mesh(g, mVentana)); }
  for (let k = 0; k < 4; k++) for (const f of [.27, .77]) { const p = us[Math.round(k * N / 4)], q = us[Math.round((k + 1) * N / 4)]; a.luz(MUNDO, D(p, f, H - .15), D(q, f, H - .15), 3, '#fff3df', { ver: 0, tam: .6 }); } for (const [p, q] of [[0, 9], [9, 18]]) a.luz(MUNDO, D(us[p], .99, 7.9), D(us[q], .99, 7.9), 5, '#e4edff', { dia: true, tam: 1.5 });
  // las puntas: el arranque, con la llegada de la escalera, y la pared a franjas del final
  { const p = f => D(BARES.u0, f, 0), f0 = .19, y = ([x, , z], h) => [x, h, z]; o.en(MUNDO).cuad('madera', y(p(f0), Y), y(p(1), Y), y(p(1), H), y(p(f0), H), LB, [0, Y, 11, Y, 11, H, 0, H]); }
  { const p = f => D(BARES.u1, f, 0), y = ([x, , z], h) => [x, h, z]; for (const [h0, h1, c] of [[Y, 7.35, AZUL], [7.35, 8.35, ORO], [8.35, H, AZUL]]) o.cuad('muro', y(p(0), h0), y(p(1), h0), y(p(1), h1), y(p(0), h1), c); const c = D(BARES.u1, .5, 0), e = enU(BARES.u1 + .004, d0 + (d1 - d0) * .5), n = new THREE.Vector2(e.x - c[0], e.z - c[2]).normalize(), F = mirando(c[0], c[2], n.x, n.y); o.en(F).caja('liso', -1.5, 1.5, 7, 8.75, 0, .08, '#07080a'); a.cartel(F, -1.44, 1.44, 7.06, 8.69, .085, lienzo(896, 512, (g, w, h) => { g.fillStyle = '#3f8a35'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#4d9b40' : '#3f8a35'; g.fillRect(i * w / 8, h * .3, w / 8, h); } g.fillStyle = '#18408f'; g.fillRect(0, 0, w, h * .3); g.fillStyle = ORO; g.fillRect(0, h * .16, w, h * .08); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(w * .1, h * .36, w * .8, h * .56); g.beginPath(); g.arc(w / 2, h * .64, 60, 0, 7); g.stroke(); }), 1.3); }
  // la boca hacia la tribuna: siete escalones con el borde amarillo
  for (let i = b0; i < b1; i++) { const n = 7, dd = (d0 - 18.6) / (n - 1), dy = (DESCANSO - Y) / n; o.en(MUNDO); for (let k = 0; k < n; k++) { const d = d0 - k * dd, y = Y + k * dy, q = (u, e, h) => P(us[u], e, h); o.cuad('cemento', q(i, d, y), q(i + 1, d, y), q(i + 1, d, y + dy), q(i, d, y + dy), '#aaa79f'); if (k < n - 1) { o.cuad('cemento', q(i, d, y + dy), q(i + 1, d, y + dy), q(i + 1, d - dd, y + dy), q(i, d - dd, y + dy), '#aaa79f'); o.cuad('liso', q(i, d, y + dy + .005), q(i + 1, d, y + dy + .005), q(i + 1, d - .06, y + dy + .005), q(i, d - .06, y + dy + .005), '#f0b92a'); } } o.cuad('mate', P(us[i], 18.6, 9.95), P(us[i], d0, 9), P(us[i + 1], d0, 9), P(us[i + 1], 18.6, 9.95), '#d9d6cd'); }
  for (const u of [BOCA.u0, BOCA.u1]) { o.en(MUNDO).cuad('muro', P(u, d0, Y), P(u, 18.6, Y), P(u, 18.6, 9.95), P(u, d0, 9), AZUL); } for (const f of [.05, .5, .95]) { const u = BOCA.u0 + (BOCA.u1 - BOCA.u0) * f; a.caño(MUNDO, [P(u, d0 + .3, Y), P(u, d0 + .3, Y + .95), P(u, d0, Y + .95), P(u, 18.6, DESCANSO + .95), P(u, 18.3, DESCANSO + .95), P(u, 18.3, DESCANSO)], .026); }
  // mostradores contra la pared de la tribuna
  const barra = (u, w, texto) => {
    const F = marcoU(u, d0, 1); o.en(F).caja('madera', -w, w, Y, Y + 1.02, 1.5, 2.1, '#a97f50'); o.caja('liso', -w - .05, w + .05, Y + 1.02, Y + 1.08, 1.42, 2.2, '#f2f0ea'); o.caja('liso', -w, w, Y, H - .4, .02, .05, '#24272d'); o.caja('liso', -w, w, Y + .85, Y + .9, .05, .6, '#c9ccd0'); o.caja('liso', -w - .05, w + .05, H - .85, H - .4, 1.5, 2.1, '#16306f'); o.caja('led', -w, w, H - .87, H - .85, 1.6, 1.7, '#fff0d2');
    a.cartel(F, -w * .8, w * .8, H - .82, H - .44, 2.11, rotulo(texto, { w: 1024, h: 120 }), .9); for (const x of [-w * .62, 0, w * .62]) a.cartel(F, x - .5, x + .5, Y + 1.45, Y + 2.15, .06, lienzo(512, 360, (c, W, h) => { c.fillStyle = '#101a36'; c.fillRect(0, 0, W, h); c.fillStyle = ORO; c.font = '800 44px Anybody,sans-serif'; c.fillText('Para comer', 30, 62); c.fillStyle = '#fff'; c.font = "600 34px 'Instrument Sans',sans-serif"; ['Choripán', 'Hamburguesa', 'Papas fritas', 'Gaseosa', 'Agua'].forEach((t, i) => c.fillText(t, 30, 122 + i * 48)); }), 1.1);
    a.poner(MUEBLES.heladera(), [-w * .5, w * .5].map(x => it(F, x, Y + 1.08, 1.78, 0, { sy: .7, sx: 1.1, sz: .75 })));
  };
  barra(BARES.u0 + (BOCA.u0 - BARES.u0) * .33, 2.5, 'PARRILLA'); barra(BARES.u0 + (BOCA.u0 - BARES.u0) * .8, 2.3, 'BEBIDAS');
  { // la tienda, con las camisetas colgadas, y la atención médica
    const F = marcoU(BOCA.u1 + (BARES.u1 - BOCA.u1) * .72, d0, 1); o.en(F).caja('liso', -2.5, 2.5, Y, H - .35, .02, .05, '#f0eee8'); a.cartel(F, -1.6, 1.6, H - .85, H - .45, .06, rotulo('TIENDA', { w: 768, h: 100, color: '#16306f' }), .2); const l = [[], []]; for (let k = 0; k < 2; k++) { const y = Y + .55 + k * 1.02; o.caja('metal', -2.4, 2.4, y + .78, y + .8, .28, .3, '#b9bec3'); for (let i = 0; i < 7; i++) l[(i + k) % 2].push(it(F, -2.1 + i * .7, y + .38, .28, .12)); } a.poner(new THREE.PlaneGeometry(.66, .78), l[0], { mapa: remera }); a.poner(new THREE.PlaneGeometry(.66, .78), l[1], { mapa: remeraB }); o.caja('madera', -1.2, 1.2, Y, Y + .9, 1.7, 2.3, '#a97f50'); o.caja('liso', -1.25, 1.25, Y + .9, Y + .95, 1.65, 2.35, '#f2f0ea');
    const G = marcoU(BOCA.u1 + (BARES.u1 - BOCA.u1) * .2, d0, 1); o.en(G).caja('liso', -.65, .65, Y, Y + 2.25, .02, .06, '#e9eef2'); o.plano('luz', -.55, .55, Y + .05, Y + 2.15, .07, '#c9dcea'); a.cartel(G, -1.05, 1.05, Y + 2.35, Y + 2.65, .06, rotulo('ATENCIÓN MÉDICA', { w: 900, h: 128, color: '#1b52c4' }), .3);
  }
  // mesas y sillas azules y amarillas, contra los ventanales
  const mesas = [], sillas = []; for (let i = 0; i < 10; i++) for (const f of [.62, .85]) { const u = us[0] + (us[N] - us[0]) * (i + .6) / 10.6, F = marcoU(u, d0 + (d1 - d0) * f, 1), c = (i + (f > .7 ? 1 : 0)) % 2; mesas.push(it(F, 0, Y, 0, 0, { color: c ? '#e8b02a' : '#2a57b4' })); for (const s of [-1, 1]) sillas.push(it(F, s * .68, Y, (azar() - .5) * .1, -s * Math.PI / 2 + (azar() - .5) * .3, { color: c ? '#2a57b4' : '#e8b02a' })); }
  a.poner(MUEBLES.mesa(), mesas); a.poner(MUEBLES.metalica(), sillas); a.poner(MUEBLES.cesto(), [.02, .44, .6].map(f => { const F = marcoU(BARES.u0 + (BARES.u1 - BARES.u0) * f, d0 + .8, 1); return it(F, 0, Y, 0); }));
  { const u = BARES.u0 - .006; LUGARES.bares = [MUNDO, D(u, .42, Y + 1.66), D(u - .05, .48, Y + 1.3), 'Patio de comidas', 'En el primer piso, con salida a la platea']; }
  anotar(a);
}

// ---------- La salida a la explanada ----------
{
  const a = new Ambiente('La salida', { arriba: '#8f8475', abajo: '#6a5a47', fuerza: .4, siempre: true }), H = 3.4, o = a.obra, fin = [adentroDe(FS, enU(uSale[1], 20).x, enU(uSale[1], 20).z), adentroDe(FS, enU(uSale[0], 20).x, enU(uSale[0], 20).z)], z0 = Math.min(fin[0][1], fin[1][1]) - .1, T = '#93826f';
  a.cuarto(FS, { x: [-4.6, 3], z: [z0, -.25], y: [S - .004, H], piso: ['piso', '#cdbb9b'], techo: ['mate', '#e9e3d6'], muros: { todos: [[S - .004, H, 'muro', T]] }, sin: ['z0'], vanos: { z1: [[-3, 2.9, 2.9]] } });
  // franjas azul y oro en una pared, madera con el escudo en la otra
  for (const [y0, y1, c] of [[1.1, 1.45, AZUL], [1.45, 1.8, ORO], [1.8, 2.15, AZUL]]) a.cajaEn('x0', z0 + .4, -.4, y0, y1, 0, .015, 'liso', c); a.enMuro('x0', -9, 1.3, .85, 2.45, shield, { z: .05, emite: .1 });
  a.cajaEn('x1', -8.2, -1.2, S, H, 0, .06, 'madera', MADERA); a.enMuro('x1', -4.7, 1.7, .75, 2.75, shield, { z: .1, emite: .1 }); ascensor(a, 'x1', -10, 'ASCENSOR 4'); ascensor(a, 'x1', -12.6, 'ASCENSOR 5');
  for (const z of [-2.5, -5.5, -8.5, -11.5, -14.5]) a.luz(FS, [-3.6, H - .03, z], [2, H - .03, z], 3, '#ffeed3', { ver: .08 }); a.luz(FS, [-2.8, 1.6, .3], [2.7, 1.6, .3], 9, '#e2ecff', { dia: true, tam: 2 });
  o.en(FS); for (const x of [-3, -1.55, -.08, 1.4, 2.84]) o.caja('liso', x, x + .07, S, 2.95, -.22, -.14, '#23262c'); o.caja('liso', -3, 2.9, 2.3, 2.37, -.22, -.14, '#23262c'); o.plano('cristal', -3, 2.9, S, 2.95, -.18, '#ffffff');
  a.poner(MUEBLES.cesto(), [it(FS, 2.6, S, -8.7, -Math.PI / 2)]); a.poner(MUEBLES.matafuego(), [it(FS, -4.4, S, -1.4)]);
  LUGARES.salida = [FS, [-.8, S + 1.66, z0 + 3], [-.6, 1.6, 0], 'La salida', 'Hacia la explanada de las vías'];
  anotar(a);
}
