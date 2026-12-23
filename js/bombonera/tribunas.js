// Las tres bandejas, sus butacas y barandas, y la fachada con la franja de oro.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ANCHO_ESC, LARGO, BANDEJAS, CIMA, ESCALERAS, EST, FRENTE, PANTALLA, U, azar, barrer, copias, enEscalera, enU, giroHacia, lienzo, punto, recorrido, sector } from './planta.js';
import { BOCA, DESCANSO, ENTRADA, FE, SALIDA, TAMBOR, adentroDe, fuera } from './plano.js';
import { Obra, frente } from './obra.js';
import { shield } from './interior.js';
import { envejecer } from './materia.js';

export const AZUL = '#0a2ca6', AZUL_OSC = '#062080', ORO = '#ffd800';
export const estadio = new THREE.Group(), gradas = [], ATRAS = 18.6, butacas = new THREE.Group();
const mat = (color, extra) => envejecer(new THREE.MeshStandardMaterial({ color, roughness: .82, side: THREE.DoubleSide, ...extra }), { mugre: .3, chorreo: .22, base: .35, relieve: .55 });
const mAzul = mat(AZUL), mOsc = mat(AZUL_OSC), mBajo = mat('#2c4aa4'), mOro = mat(ORO), mGris = mat('#3c5cb8');
const poner = (g, m, sombra = true) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (!sombra) o.castShadow = false; estadio.add(o); return o; };

// Barandas de caño: tres largueros de sección cuadrada y un parante cada metro y medio
const caño = (d, h, g = .05) => [[d, h, 0, d, h + g, 1], [d, h + g, 0, d + g, h + g, 1], [d + g, h + g, 0, d + g, h, 1]];
const postes = [], parantes = (d, y, alto) => { const r = recorrido(d); for (let m = .1; m < r.L; m += 1.5) { const p = r.en(m); postes.push({ x: p.x, y: y + alto / 2, z: p.z, giro: giroHacia(p.nx, p.nz), sx: .045, sy: alto, sz: .045 }); } };
BANDEJAS.forEach((b, t) => {
  // el piso pintado: escaleras, desgaste y, en la segunda bandeja norte, el 12
  const piso = lienzo(t === 1 && !matchMedia('(max-width:760px), (pointer:coarse)').matches ? 8192 : 4096, 512, (c, w, h) => {
    c.fillStyle = b.color; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${azar() < .5 ? '0,0,20' : '255,255,255'},${azar() * .07})`; c.fillRect(azar() * w, azar() * h, 8 + azar() * 90, 3 + azar() * 40); }
    for (let k = 0; k < b.n; k++) { // por fila: el frente, el borde gastado y la mugre que junta el pie del escalón
      const f = h / b.n, y = h - k * f; c.fillStyle = 'rgba(0,8,40,.12)'; c.fillRect(0, y - f * .42, w, f * .42); c.fillStyle = 'rgba(255,246,214,.3)'; c.fillRect(0, y - f * .46, w, f * .08); c.fillStyle = 'rgba(30,22,8,.3)'; c.fillRect(0, y - f * .07, w, f * .07);
      for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${t === 1 ? '96,66,14' : '16,24,50'},${.03 + azar() * .1})`; c.fillRect(azar() * w, y - f * (.45 + azar() * .5), 6 + azar() * 60, f * (.05 + azar() * .3)); }
    }
    c.fillStyle = t === 1 ? '#f2c410' : '#1c3fac';
    for (const u of ESCALERAS) c.fillRect((1 - u - ANCHO_ESC) * w, 0, ANCHO_ESC * 2 * w, h);
    if (t === 1) {
      c.fillStyle = '#0c2256'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.save(); c.translate((1 - PANTALLA) * w, 0); c.scale(w / LARGO, h);
      for (const l of [[-2.9, .13, -1.5, .13, -1.5, .87, -2.9, .87, -2.9, .31, -4.2, .39, -4.2, .28], [-.4, .36, -.4, .23, .6, .13, 3.2, .13, 4.2, .23, 4.2, .43, 1.4, .74, 4.2, .74, 4.2, .87, -.4, .87, -.4, .71, 2.8, .39, 2.8, .26, 1, .26, 1, .36]]) { c.beginPath(); for (let i = 0; i < l.length; i += 2) c.lineTo(l[i], l[i + 1]); c.fill(); } c.restore();
    }
  });
  const tramos = [];
  for (let k = 0; k < b.n; k++) {
    const v = k / b.n, vm = v + .42 / b.n;
    if (k) tramos.push([b.d(k), b.y(k - 1), v, b.d(k), b.y(k), vm]);
    tramos.push([b.d(k), b.y(k), vm, b.d(k + 1), b.y(k), v + 1 / b.n]);
  }
  const g = poner(barrer(tramos), mat('#fff', { map: piso }));
  g.userData.bandeja = t; gradas.push(g);
  // frente, panza y pared del fondo
  const abajo = t ? b.h0 - 1.1 : 0, fondo = t ? b.d1 : ATRAS, fondoAlto = t < 2 ? BANDEJAS[t + 1].h0 + (fondo - BANDEJAS[t + 1].d0) * (BANDEJAS[t + 1].alza / BANDEJAS[t + 1].w) - 1.6 : CIMA;
  poner(barrer([[b.d0, abajo, 0, b.d0, b.h0 + .12, 1]]), t === 1 ? mOro : mAzul);
  if (t) poner(barrer([[b.d0, abajo, 0, b.d1, b.h1 - 1.7, 1]]), mBajo);
  if (t) poner(barrer([[b.d1, b.h1, 0, b.d1, fondoAlto, 1]]), mOsc);
  else { // detrás de la última fila se camina; de un lado se baja al patio de comidas
    const o = poner(barrer([[b.d1, DESCANSO, 0, fondo, DESCANSO, 1]]), mat('#9a9da3')); o.userData.atras = true;
    const us = [...new Set([...U, BOCA.u0, BOCA.u1])].sort((p, q) => p - q), pos = []; for (let i = 1; i < us.length; i++) { const p = enU(us[i - 1], fondo), q = enU(us[i], fondo), m = (us[i] + us[i - 1]) / 2, y = m < BOCA.u0 && m > BOCA.u1 ? 9.95 : DESCANSO; pos.push(p.x, y, p.z, q.x, y, q.z, q.x, fondoAlto, q.z, p.x, y, p.z, q.x, fondoAlto, q.z, p.x, fondoAlto, p.z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); poner(g, mOsc);
  }
  if (t) { poner(barrer([.4, .72, 1.05].flatMap(h => caño(b.d0 + .05, b.h0 + h))), mGris); parantes(b.d0 + .08, b.h0, 1.08); } // la primera no lleva: ahí están la reja y la tela romboidal
});
{ // la primera bandeja llega hasta la reja, o hasta la tela de las populares, con dos escalones más, sin pasillo en el medio
  const [[a, b, y0], [, c, y1]] = FRENTE, g = barrer([[a, 0, 0, a, y0, 1], [a, y0, 0, b, y0, 1], [b, y0, 0, b, y1, 1], [b, y1, 0, c, y1, 1]]), pos = [];
  for (const i of [0, EST.length - 1]) for (const [d0, d1, y] of FRENTE) { const p = punto(i, d0), q = punto(i, d1); pos.push(p[0], 0, p[1], q[0], 0, q[1], q[0], y, q[1], p[0], 0, p[1], q[0], y, q[1], p[0], y, p[1]); }
  const o = poner(g, mAzul); o.userData.frente = true; const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); t.computeVertexNormals(); poner(t, mAzul);
}
// remate: la vereda de arriba y su borde
poner(barrer([[36.4, CIMA, 0, 38.4, CIMA, 1], [38.4, CIMA, 0, 38.4, 31, 1], [38.4, 31, 0, 36.6, 31, 1]]), mAzul);
poner(barrer([.5, 1.05].flatMap(h => caño(38.25, CIMA + h))), mGris); parantes(38.28, CIMA, 1.08);
{ const o = copias(new THREE.BoxGeometry(1, 1, 1), mGris, postes); o.castShadow = true; estadio.add(o); }
{ // los escalones de las escaleras: medio escalón entre fila y fila, con el borde pintado
  const e = [], n = []; for (const [t, b] of BANDEJAS.entries()) for (const u of ESCALERAS) for (let k = 0; k < b.n - 1; k++) { if (t === 1 && Math.abs(u - PANTALLA) * LARGO < 4.9 && k > 0 && k < b.n - 3) continue; /* el 12 pasa pintado por encima */ const p = enU(u, b.d(k + 1) - b.w * .22), g = giroHacia(p.nx, p.nz), a = b.y(k + 1) - b.y(k); e.push({ x: p.x, y: b.y(k) + a * .25, z: p.z, giro: g, sx: 1.24, sy: a * .5, sz: b.w * .44, color: t === 1 ? '#efc21a' : '#2445aa' }); n.push({ x: p.x - p.nx * b.w * .21, y: b.y(k) + a * .5, z: p.z - p.nz * b.w * .21, giro: g, sx: 1.24, sy: .02, sz: .05 }); }
  for (const u of ESCALERAS) for (const [, d, y] of FRENTE) { const p = enU(u, d - .13), g = giroHacia(p.nx, p.nz); e.push({ x: p.x, y: y + .14, z: p.z, giro: g, sx: 1.24, sy: .275, sz: .27, color: '#2445aa' }); n.push({ x: p.x - p.nx * .13, y: y + .275, z: p.z - p.nz * .13, giro: g, sx: 1.24, sy: .02, sz: .05 }); }
  for (const [l, m] of [[e, mat('#fff')], [n, mat('#c9b45a')]]) { const o = copias(new THREE.BoxGeometry(1, 1, 1), m, l); o.receiveShadow = true; estadio.add(o); }
}

// las puntas de la U, contra los palcos: se cierran con el corte de cada bandeja
{
  const pos = [], idx = [];
  for (const i of [0, EST.length - 1]) for (const [t, b] of BANDEJAS.entries()) for (let k = 0; k < b.n; k++) {
    const piso = d => t ? b.h0 - 1.1 + (d - b.d0) / (b.d1 - b.d0) * (b.h1 - 1.7 - b.h0 + 1.1) : 0;
    const a = punto(i, b.d(k)), c = punto(i, b.d(k + 1)), n = pos.length / 3;
    pos.push(a[0], piso(b.d(k)), a[1], c[0], piso(b.d(k + 1)), c[1], a[0], b.y(k), a[1], c[0], b.y(k), c[1]);
    idx.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  poner(g, mAzul);
  { // y lo que falta para que no quede un hueco: detrás de la primera bandeja, contra la torre de palcos y en la esquina de la calle
    const p = [], pared = ([a, b], [c, e], h) => p.push(a, 0, b, c, 0, e, c, h, e, a, 0, b, c, h, e, a, h, b); for (const i of [0, EST.length - 1]) { const a = punto(i, BANDEJAS[0].d1), b = punto(i, 36.7), c = punto(i, 2.4), e = punto(i, 37.6); pared(a, b, BANDEJAS[1].h0 - 1); pared(c, [c[0], -36.4], 3.9); pared(b, [e[0], -36.6], 31); }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.computeVertexNormals(); poner(o, mAzul);
  }
  for (const u of [.0005, .9995]) for (const [d, a] of [[25.6, 1.2], [36.6, 1.2]]) { const p = enU(u, d), m = new THREE.Mesh(new THREE.BoxGeometry(1.1, CIMA, 1.1), mAzul); m.position.set(p.x, CIMA / 2, p.z); m.castShadow = true; estadio.add(m); }
}

// Fachada: pared retirada con ventanas y huecos, columnas, cornisas y las escaleras en diagonal de la franja.
{
  const r = recorrido(36.7), nb = Math.round(r.L / 7.4), us = r.l.map(l => l / r.L * nb);
  // Cada vano es un paño con huecos: rampas inclinadas, tiras de ventanas y, abajo, portones, puertas y vidrieras
  const obra = new Obra(), HUECO = '#0d1322', F1 = '#092aa0', F2 = '#ffd600', F3 = '#082690';
  const deEntrada = i => Math.abs(i - ENTRADA) < 2, sinEntrada = g => { const p = g.attributes.position, i = g.index.array, l = []; for (let k = 0; k < i.length; k += 3) { const [x, z] = adentroDe(FE, (p.getX(i[k]) + p.getX(i[k + 1]) + p.getX(i[k + 2])) / 3, (p.getZ(i[k]) + p.getZ(i[k + 1]) + p.getZ(i[k + 2])) / 3); if (Math.abs(x) > 11 || z < -10) l.push(i[k], i[k + 1], i[k + 2]); } g.setIndex(l); return g; };
  const paño = (F, i, alto = 31) => {
    obra.en(F); const m = F.w / 2, x = f => (f - .5) * F.w, s = { detalle: true, marco: '#c9cdd2', hoja: '#d5d9de' };
    const rampa = (y, sube, color, a = .1, b = .9) => { const p = sube ? 0 : 1.5, q = 1.5 - p, h = { x0: x(a), x1: x(b), b: [y + p, y + q], t: [y + p + 1.45, y + q + 1.45], f: .85 }; obra.cuad('muro', [h.x0, h.b[0], -.84], [h.x1, h.b[1], -.84], [h.x1, h.t[1], -.84], [h.x0, h.t[0], -.84], HUECO); for (const k of [.45, .95]) obra.cuad('liso', [h.x0, h.b[0] + k, -.25], [h.x1, h.b[1] + k, -.25], [h.x1, h.b[1] + k + .07, -.25], [h.x0, h.b[0] + k + .07, -.25], color); return h; };
    const tira = (y, h, n) => { const a = x(.1), b = x(.9); for (let k = 0; k < n; k++) { const p = a + (b - a) * k / n, q = p + (b - a) / n; obra.vidrio(p, q, y, y + h, -.24, '#dfe3e8', 1, false, azar() < .2); } obra.caja('liso', a, b, y, y + .08, -.24, -.1, '#dfe3e8'); obra.caja('muro', a - .1, b + .1, y - .12, y, 0, .16, '#c3c8cf'); return { x0: a, x1: b, b: [y, y], t: [y + h, y + h], f: .25 }; };
    const abierto = (y, h) => { const a = x(.08), b = x(.92); obra.plano('muro', a, b, y, y + h, -.89, HUECO); for (const k of [.5, 1]) obra.caja('liso', a, b, y + k, y + k + .06, -.3, -.24, F3); return { x0: a, x1: b, b: [y, y], t: [y + h, y + h], f: .9 }; };
    const abajo = deEntrada(i) && alto === 31 ? [] : i === SALIDA && alto === 31 ? [{ x0: -3.1, x1: 3, b: [0, 0], t: [3, 3], f: .25 }] : [['porton', 'porton'], ['vidriera', 'vidriera'], ['puertaAzul', 'vidriera'], ['puertaAzul', 'ventana']][i % 4].flatMap((t, k) => obra.vano(t, x(.3 + k * .4), 0, F.w * .42, 3.3, { ...s, chapa: '#4a4f57' }));
    if (deEntrada(i) && alto === 31) obra.pared('muro', -m, m, 8.2, 12, F1, [tira(9.6, 1.1, 6)]); else obra.pared('muro', -m, m, 0, 12, F1, [...abajo, i % 2 ? rampa(4.7, true, '#163fc0') : tira(5.3, 1.4, 6), i % 2 ? tira(9, 1.3, 6) : rampa(8.2, false, '#163fc0')]);
    obra.pared('muro', -m, m, 12, 20, F2, [i % 4 === 1 ? tira(13.2, 1.7, 7) : rampa(12.6, i % 2 > 0, '#f7c800'), rampa(16.2, i % 2 === 0, '#f7c800')]);
    obra.pared('muro', -m, m, 20, alto, F3, [rampa(21.1, i % 2 > 0, '#163fc0'), ...(Math.min(...[alto].flat()) > 30 ? [abierto(26.3, 3.1)] : [])]);
  };
  for (let i = 0; i < nb; i++) { const a = r.en(i * r.L / nb), b = r.en(Math.min(r.L - .01, (i + 1) * r.L / nb)); paño(frente(a.x, a.z, b.x, b.z), i); }
  const cornisa = (h, a, s, m) => { const g = barrer([[36.7, h, 0, s, h, 1], [s, h, 0, s, h + a, 1], [s, h + a, 0, 36.7, h + a, 1]]); poner(h < 4 ? sinEntrada(g) : g, m); };
  cornisa(3.4, .35, 39.4, mAzul); cornisa(11.6, .5, 38.2, mOro); cornisa(19.6, .5, 38.2, mOro); cornisa(25, .35, 37.8, mAzul);
  const col = [], diag = [];
  for (let i = 0; i <= nb; i++) {
    const p = r.en(Math.min(r.L - .01, i * r.L / nb)), giro = giroHacia(p.nx, p.nz), o = (y, sy, color, s = 0) => col.push({ x: p.x + p.nx * (.65 + s), y, z: p.z + p.nz * (.65 + s), giro, sx: .75, sy, sz: 1.5, color });
    if (i === ENTRADA || i === ENTRADA + 1) o(10.4, 3.1, AZUL); else o(6, 12, AZUL); o(16, 8, ORO, .15); o(26, 12, AZUL);
    if (i < nb) {
      const q = r.en((i + .5) * r.L / nb), g = giroHacia(q.nx, q.nz), s = i % 2 ? 1 : -1;
      diag.push({ x: q.x + q.nx * .7, y: 15.9, z: q.z + q.nz * .7, giro: g, incl: s * .78, sx: 9.9, sy: 1, sz: 1.2, color: ORO });
      diag.push({ x: q.x + q.nx * .5, y: 25.6, z: q.z + q.nz * .5, giro: g, incl: -s * .5, sx: 8, sy: .8, sz: .8, color: AZUL });
    }
  }
  // los dos frentes cortos sobre Del Valle Iberlucea: la misma fachada, que baja hacia los palcos
  for (const e of [0, EST.length - 1]) {
    const [xa] = punto(e, 37.6), s = Math.sign(xa), xb = s * 67, z = -36.6, n = 4, alto = f => CIMA - f * f * 8, X = k => xa + (xb - xa) * k / n;
    for (let i = 0; i < n; i++) { const k = s > 0 ? i : i + 1, q = s > 0 ? i + 1 : i; paño(frente(X(k), z, X(q), z), i, [alto(k / n), alto(q / n)]); }
    const w = Math.abs(xb - xa), xm = (xa + xb) / 2, liston = (y, sy, fondo, color) => col.push({ x: xm, y, z: z - fondo / 2, giro: Math.PI, sx: w, sy, sz: fondo, color });
    liston(3.6, .35, 2.4, AZUL); liston(11.8, .5, 1.5, ORO); liston(19.8, .5, 1.5, ORO); liston(25.2, .35, 1.1, AZUL);
    for (let i = 0; i <= n; i++) {
      const f = i / n, x = xa + (xb - xa) * f, h = alto(f), o = (y, sy, color, q = 0) => col.push({ x, y, z: z - .65 - q, giro: Math.PI, sx: .75, sy, sz: 1.5, color });
      o(6, 12, AZUL); o(16, 8, ORO, .15); o(20 + (h - 20) / 2, h - 20, AZUL);
      if (i < n) { const q = xa + (xb - xa) * (i + .5) / n, l = w / n; diag.push({ x: q, y: 15.9, z: z - .7, giro: Math.PI, incl: (i % 2 ? 1 : -1) * Math.atan2(7, l), sx: Math.hypot(7, l), sy: 1, sz: 1.2, color: ORO }); const a = alto((i + .5) / n); diag.push({ x: q, y: a - .3, z: z - .2, giro: Math.PI, incl: -s * Math.atan2(alto(i / n) - alto((i + 1) / n), l), sx: l + .3, sy: .7, sz: 1.2, color: AZUL }); }
    }
  }
  obra.levantar(estadio);
  for (const l of [col, diag]) { const m = copias(new THREE.BoxGeometry(1, 1, 1), mat('#fff'), l); m.castShadow = m.receiveShadow = true; m.userData.choca = l === col; estadio.add(m); }
}

// La torre de ingreso de la esquina noroeste
{
  const p = enU(.275, 38), giro = giroHacia(p.nx, p.nz), g = new THREE.Group();
  const caja = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); };
  caja(10, 17, 8, 0, 11.5, 2.5, mAzul); caja(6, 9, 6, 0, 24, 1.5, mOsc); caja(12, .7, 11, 0, 3.6, 5, mAzul);
  for (const x of [-4.2, 4.2]) caja(.9, 3.4, .9, x, 1.7, 9, mAzul);
  { const m = new THREE.MeshStandardMaterial({ map: shield, transparent: true, roughness: .6 }), o = new THREE.Mesh(new THREE.PlaneGeometry(5.6 * shield.userData.proporcion, 5.6), m); caja(8.6, 8, .16, 0, 14.2, 6.55, mat('#1548c4')); o.position.set(0, 14.2, 6.68); g.add(o); }
  g.position.set(p.x, 0, p.z); g.rotation.y = giro; estadio.add(g);
}
// La entrada principal, en la esquina de Brandsen y las vías: un frente vidriado curvo de doble altura, con el alero azul
{
  const obra = new Obra(), H = 8.2, V = '#2450b4', p = ([x, z]) => fuera(FE, x, z), borde = TAMBOR.map(([x, z], i) => { const f = i / 6 - 1; return [x * 1.13, z + .15 + 1.75 * (1 - f * f)]; }), vidrio = { p: [], i: [] }, letras = { p: [], u: [] };
  for (let i = 0; i < 12; i++) {
    const [ax, az] = p(TAMBOR[i]), [bx, bz] = p(TAMBOR[i + 1]), F = frente(ax, az, bx, bz), m = F.w / 2; obra.en(F);
    for (const x of [-m, ...(i === 11 ? [m] : [])]) obra.caja('liso', x - .08, x + .08, 0, H, -.12, .16, V); obra.caja('liso', -.035, .035, .05, 3.4, -.05, .08, V); obra.caja('liso', -.035, .035, 4.3, H, -.05, .08, V);
    for (const [a, b, z] of [[0, .16, .12], [2.55, 2.66, .1], [3.4, 4.3, .26], [6.2, 6.3, .1], [H - .2, H, .14]]) obra.caja('liso', -m, m, a, b, -.08, z, a === 3.4 ? '#173f9e' : V);
    if (i > 2 && i < 9) for (const x of [-.12, .1]) obra.caja('liso', x, x + .03, .8, 1.7, .1, .16, '#d5d9dc');
    const k = vidrio.p.length / 3; vidrio.p.push(ax, 0, az, bx, 0, bz, bx, H, bz, ax, H, az); vidrio.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
    if (i > 0 && i < 11) { const q = (x, y) => [F.x + F.tx * x + F.nx * .275, y, F.z + F.tz * x + F.nz * .275], a = q(-m, 3.45), b = q(m, 3.45), c = q(m, 4.25), d = q(-m, 4.25), u0 = (i - 1) / 10, u1 = i / 10; letras.p.push(...a, ...b, ...c, ...a, ...c, ...d); letras.u.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1); }
    // el alero: una losa que vuela sobre la vereda, con sus luces por debajo
    obra.en(FE); const A = TAMBOR[i], B = TAMBOR[i + 1], C = borde[i], D = borde[i + 1], y = (q, h) => [q[0], h, q[1]]; obra.cuad('liso', y(A, H), y(B, H), y(D, H), y(C, H), '#2a56b6'); obra.cuad('liso', y(C, H), y(D, H), y(D, H + .65), y(C, H + .65), '#1b459f'); obra.cuad('muro', y(C, H + .65), y(D, H + .65), [B[0], H + .65, -3.4], [A[0], H + .65, -3.4], '#4d5766');
    const s = [(A[0] + B[0] + C[0] + D[0]) / 4, (A[1] + B[1] + C[1] + D[1]) / 4]; obra.caja('liso', s[0] - .14, s[0] + .14, H - .05, H, s[1] - .14, s[1] + .14, '#fff3d6');
  }
  obra.levantar(estadio);
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(vidrio.p, 3)); g.setIndex(vidrio.i); g.computeVertexNormals(); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#7f99a6', transparent: true, opacity: .16, metalness: .9, roughness: .06, side: THREE.DoubleSide, depthWrite: false })); o.renderOrder = 4; o.userData.pasa = true; estadio.add(o); }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(letras.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(letras.u, 2)); g.computeVertexNormals(); const m = lienzo(2048, 80, (c, w, h) => { c.fillStyle = '#173f9e'; c.fillRect(0, 0, w, h); c.fillStyle = '#f3c03a'; c.font = "900 62px Anybody,'Arial Black',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CLUB ATLÉTICO BOCA JUNIORS', w / 2, h / 2 + 4, w * .9); }); estadio.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: m, emissive: '#fff', emissiveMap: m, emissiveIntensity: .12, roughness: .6 }))); }
}
// Bocas de acceso en la segunda y la tercera bandeja: jambas, dintel, baranda arriba y el cartel verde
const FILA_BOCA = [null, 7, 8], conBoca = (t, i) => t && i % 2 !== t % 2 && !(t === 1 && ESCALERAS[i] < .16); // la del 12 queda libre
export const enBoca = (t, k, u) => t > 0 && k > FILA_BOCA[t] - 3 && k < FILA_BOCA[t] + 3 && ESCALERAS.some((v, i) => conBoca(t, i) && Math.abs(v - u) * LARGO < 1.55);
{
  const o = new Obra(), carteles = [];
  for (const t of [1, 2]) ESCALERAS.forEach((u, i) => {
    if (!conBoca(t, i)) return; const b = BANDEJAS[t], k = FILA_BOCA[t], p = enU(u, b.d(k)), F = { x: p.x, z: p.z, tx: -p.nz, tz: p.nx, nx: -p.nx, nz: -p.nz }, Y = b.y(k - 1), C = t === 1 ? '#f7cc08' : '#1c3da6', T = Y + 2.15; o.en(F);
    for (const s of [-1, 1]) { o.caja('muro', s < 0 ? -1.2 : .95, s < 0 ? -.95 : 1.2, Y - .1, T, -2.3, .8, C); o.caja('liso', s * 1.08 - .03, s * 1.08 + .03, T + .2, T + 1.1, -2.2, -2.14, '#8d97a8'); o.caja('liso', s * 1.08 - .03, s * 1.08 + .03, T + .2, T + 1.1, .6, .66, '#8d97a8'); for (const h of [.65, 1.1]) o.caja('liso', s * 1.08 - .025, s * 1.08 + .025, T + h - .05, T + h, -2.2, .66, '#8d97a8'); }
    o.caja('muro', -1.2, 1.2, T, T + .22, -2.3, .86, C); for (const h of [.65, 1.1]) o.caja('liso', -1.08, 1.08, T + h - .05, T + h, .61, .66, '#8d97a8');
    o.plano('muro', -.95, .95, Y, T, .06, '#10131b'); o.plano('muro', -.95, .95, Y + 1.7, T, .07, '#2a2d33'); // el pasillo, a oscuras
    carteles.push({ x: p.x - p.nx * .9, y: T + .45, z: p.z - p.nz * .9, giro: giroHacia(-p.nx, -p.nz), sx: 1.15, sy: .36 });
  });
  o.levantar(estadio); const s = lienzo(256, 80, (c, w, h) => { c.fillStyle = '#12753a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#eef6ef'; c.lineWidth = 4; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#fff'; c.font = "800 46px 'Instrument Sans',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SALIDA', w / 2, h / 2 + 3); });
  estadio.add(copias(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: s, emissive: '#fff', emissiveMap: s, emissiveIntensity: .25, side: THREE.DoubleSide }), carteles));
}

// Butacas (platea entera y tercera bandeja) y paraavalanchas en las populares
{
  // asiento con el frente vencido y respaldo curvo de puntas redondeadas
    const as = new THREE.BoxGeometry(.43, .05, .4, 1, 1, 2).translate(0, .41, 0), s = new THREE.Shape(); s.moveTo(-.215, 0); s.lineTo(.215, 0); s.lineTo(.215, .3); s.lineTo(.13, .39); s.lineTo(-.13, .39); s.lineTo(-.215, .3); s.closePath();
    const re = new THREE.ExtrudeGeometry(s, { depth: .035, bevelEnabled: false }).rotateX(-.2).translate(0, .43, -.2), q = as.attributes.position; for (let i = 0; i < q.count; i++) if (q.getZ(i) > .19) q.setY(i, q.getY(i) - .03); as.computeVertexNormals();
  const silla = mergeGeometries([as.toNonIndexed(), re]);
  // paraavalanchas: pilares de hormigón que se afinan hacia arriba y un caño grueso
  const pilar = x => { const g = new THREE.CylinderGeometry(.085, .15, 1.02, 4, 1).rotateY(Math.PI / 4).toNonIndexed(); g.computeVertexNormals(); return g.scale(1, 1, 1.35).translate(x, .5, 0); }, tuboH = l => new THREE.CylinderGeometry(.034, .034, l, 8).rotateZ(Math.PI / 2).translate(0, 1.06, 0).toNonIndexed();
  const baranda = mergeGeometries([tuboH(3.1), pilar(-1.35), pilar(1.35), new THREE.CylinderGeometry(.03, .03, 1.02, 6).translate(0, .53, 0).toNonIndexed()]), rejas = [[], []];
  BANDEJAS.forEach((b, t) => {
    const lista = [], tono = t === 1 ? ['#ffdd00', '#ffd500', '#ffe418', '#facc00'] : ['#0829a4', '#072498', '#0d30b0', '#1537a6'], NOCHE = ['#072490', '#062084', '#0a2a9c', '#103096'];
    for (let k = 0; k < b.n; k++) {
      const r = recorrido(b.d(k) + b.w * .62), n = Math.floor(r.L / .52);
      for (let i = 0; i < n; i++) {
        const p = r.en((i + .5) * .52);
        if (enEscalera(p.u) || (t < 2 && sector(p) !== 'platea') || enBoca(t, k, p.u)) continue;
        lista.push({ x: p.x, y: b.y(k), z: p.z, giro: giroHacia(-p.nx, -p.nz), color: (t === 2 && sector(p) === 'norte' ? NOCHE : tono)[Math.floor(azar() * 4)] });
      }
      if (t < 2 && k % 3 === 1) for (let m = 2.4 + k % 2 * 2.4; m < r.L - 2; m += 4.8) { const p = r.en(m); if (sector(p) !== 'platea' && Math.abs(p.u * ESCALERAS.length % 1 - .5) * LARGO / ESCALERAS.length > 2.4 && !enBoca(t, k, p.u)) rejas[t].push({ x: p.x, y: b.y(k), z: p.z, giro: giroHacia(p.nx, p.nz) }); }
    }
    if (!t) for (const [d, , y] of FRENTE) { const r = recorrido(d + .32), n = Math.floor(r.L / .52); for (let i = 0; i < n; i++) { const p = r.en((i + .5) * .52); if (sector(p) === 'platea' && !enEscalera(p.u)) lista.push({ x: p.x, y, z: p.z, giro: giroHacia(-p.nx, -p.nz), color: tono[i * 7 % 13 % 4] }); } } // las que quedan contra la reja; sin azar(), para no mover el barrio
    const m = copias(silla, new THREE.MeshStandardMaterial({ color: '#fff', roughness: .48 }), lista); m.receiveShadow = true; butacas.add(m);
  });
  estadio.add(butacas); [mat('#2f58bd'), mat('#f7bf00')].forEach((m, t) => { const o = copias(baranda, m, rejas[t]); o.castShadow = o.receiveShadow = true; estadio.add(o); });
}
