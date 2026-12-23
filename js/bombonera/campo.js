// El campo, los arcos, el alambrado y los carteles.
import * as THREE from 'three';
import { envejecer } from './materia.js';
import { HOYOS, azar, barrer, copias, giroHacia, lienzo, recorrido, enPlatea, sector } from './planta.js';
import { briznas } from './pasto.js';

export const campo = new THREE.Group();
const W = 122, H = 82, CX = 0, CZ = 1.5, PX = 16;   // el césped llega hasta debajo de las tribunas
const pasto = lienzo(W * PX, H * PX, (c, w, h) => {
  const x0 = w / 2, z0 = (H / 2 - CZ) * PX, m = PX;
  c.fillStyle = '#5f7f45'; c.fillRect(0, 0, w, h);
  for (let i = -12; i < 12; i++) for (let j = -8; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#678c53' : '#4e7543'; c.fillRect(x0 + i * 5.25 * m, z0 + j * 5.25 * m, 5.25 * m + 1, 5.25 * m + 1); } // el corte a cuadros
  const mancha = (x, z, rx, rz, color, a) => { c.save(); c.translate(x0 + x * m, z0 + z * m); c.scale(rx * m, rz * m); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(1, `rgba(${color},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
  for (let i = 0; i < 150; i++) mancha((azar() - .5) * 118, (azar() - .5) * 78, 1.5 + azar() * 6, 1 + azar() * 4, azar() < .5 ? '25,60,12' : '132,150,62', .08 + azar() * .1);
  for (const s of [-1, 1]) { mancha(51.6 * s, 0, 2.2, 4.4, '122,112,62', .55); mancha(47 * s, 0, 3, 4, '120,122,60', .28); mancha(41.5 * s, 0, 1.2, 1.2, '128,116,66', .5); for (let i = 0; i < 14; i++) mancha((37 + azar() * 14) * s, (azar() - .5) * 24, .5 + azar(), .4 + azar() * .8, '118,110,58', .3); } // donde más se pisa
  for (let i = 0; i < 34; i++) mancha((azar() - .5) * 108, (azar() < .5 ? -1 : 1) * (34.8 + azar() * 1.6), 2 + azar() * 3, .5 + azar() * .5, '110,108,58', .3);
  for (let i = 0; i < 60000; i++) { c.fillStyle = azar() < .5 ? 'rgba(12,34,6,.16)' : 'rgba(178,206,104,.12)'; c.fillRect(azar() * w, azar() * h, 1 + azar() * 1.5, 1 + azar() * 2.5); }
  c.translate(x0, z0); c.scale(m, m); c.strokeStyle = c.fillStyle = 'rgba(248,250,244,.94)'; c.lineWidth = .14;
  c.strokeRect(-52.5, -34, 105, 68); c.beginPath(); c.moveTo(0, -34); c.lineTo(0, 34); c.stroke();
  c.beginPath(); c.arc(0, 0, 9.15, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, .25, 0, 7); c.fill();
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1);
    c.strokeRect(-52.5, -20.16, 16.5, 40.32); c.strokeRect(-52.5, -9.16, 5.5, 18.32);
    c.beginPath(); c.arc(-41.5, 0, .2, 0, 7); c.fill();
    const a = Math.acos(5.5 / 9.15); c.beginPath(); c.arc(-41.5, 0, 9.15, -a, a); c.stroke();
    for (const t of [-1, 1]) { c.beginPath(); c.arc(-52.5, 34 * t, 1, t < 0 ? 0 : -Math.PI / 2, t < 0 ? Math.PI / 2 : 0); c.stroke(); }
    c.restore();
  }
});
pasto.anisotropy = 16; const TONO = '#b4bebe';
export const cesped = new THREE.Mesh(new THREE.PlaneGeometry(W, H), envejecer(new THREE.MeshStandardMaterial({ map: pasto, color: TONO, roughness: 1 }), { mugre: .3, chorreo: 0, base: 0, relieve: 1.9, escala: .5 }));
cesped.rotation.x = -Math.PI / 2; cesped.position.set(CX, .03, CZ); cesped.receiveShadow = true; campo.add(cesped, briznas(pasto, TONO, { W, H, CX, CZ }, matchMedia('(max-width:760px), (pointer:coarse)').matches));

// Arcos
const blanco = new THREE.MeshStandardMaterial({ color: '#f5f7fa', roughness: .4 }), [azul, oro] = ['#1c55c9', '#f6b716'].map(color => new THREE.MeshStandardMaterial({ color, roughness: .6 }));
const cuadro = lienzo(128, 128, (c, w) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, w); c.fillStyle = '#fff'; c.fillRect(0, 0, w, 20); c.fillRect(0, 0, 20, w); }); cuadro.colorSpace = THREE.NoColorSpace; cuadro.wrapS = cuadro.wrapT = THREE.RepeatWrapping; cuadro.anisotropy = 16;
const [redAzul, redOro] = ['#1c55c9', '#f6b716'].map(color => new THREE.MeshStandardMaterial({ color, alphaMap: cuadro, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .8 }));
for (const s of [-1, 1]) {
  const g = new THREE.Group(), palo = (l, x, y, z, eje) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, l, 12), blanco); if (eje) o.rotation[eje] = Math.PI / 2; o.position.set(x, y, z); o.castShadow = true; g.add(o); };
  palo(2.44, 0, 1.22, -3.66); palo(2.44, 0, 1.22, 3.66); palo(7.44, 0, 2.44, 0, 'x');
  // la red, tirante y en caja: azul el techo y arriba, amarilla en el medio y azul otra vez contra el piso, colgada de dos parantes azules
  const F = 2, A = 3.66, Y = 2.44, M = 1.76, B = .62, paño = (m, ...q) => { const e = new THREE.BufferGeometry(), [a, b, c] = q.map(p => new THREE.Vector3(...p)), w = a.distanceTo(b) / .145, h = b.distanceTo(c) / .145; e.setAttribute('position', new THREE.Float32BufferAttribute(q.flat(), 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, w, 0, w, h, 0, h], 2)); e.setIndex([0, 1, 2, 0, 2, 3]); e.computeVertexNormals(); const o = new THREE.Mesh(e, m); o.renderOrder = 2; g.add(o); };
  paño(redAzul, [0, Y, -A], [0, Y, A], [F, Y, A], [F, Y, -A]);
  for (const [m, y0, y1] of [[redAzul, M, Y], [redOro, B, M], [redAzul, 0, B]]) { paño(m, [F, y0, -A], [F, y0, A], [F, y1, A], [F, y1, -A]); for (const z of [-A, A]) paño(m, [0, y0, z], [F, y0, z], [F, y1, z], [0, y1, z]); }
  const soga = (a, b, m, e = .012) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), o = new THREE.Mesh(new THREE.CylinderGeometry(e, e, p.distanceTo(q), 8), m); o.position.copy(p).add(q).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.sub(p).normalize()); o.castShadow = e > .02; g.add(o); };
  soga([F, Y, -A], [F, Y, A], azul); soga([F, M, -A], [F, M, A], oro); soga([F, B, -A], [F, B, A], oro); soga([F, .02, -A], [F, .02, A], azul);
  for (const z of [-A, A]) { const k = Math.sign(z) * .22; soga([F + .3, 0, z + k], [F + .3, 2.85, z + k], azul, .04); soga([F + .3, 2.8, z + k], [F, Y, z], azul); soga([0, Y, z], [F, Y, z], azul); soga([F, 0, z], [F, Y, z], azul); soga([0, M, z], [F, M, z], oro); soga([0, B, z], [F, B, z], oro); soga([0, .02, z], [F, .02, z], azul); }
  g.position.set(52.5 * s, .03, 0); if (s < 0) g.rotation.y = Math.PI; campo.add(g);
}

// Alambrado y carteles, sin marcas
// En las populares, detrás de los arcos, tela romboidal de cinco metros con postes azules, sobre una chapa baja; del lado de la platea, rejas bajas
const fuera = i => !enPlatea(i);
{
  const r = recorrido(-.2), FIERRO = '#16337f', Y0 = 1.1, Y1 = 5, T = .13, hierros = [], puas = [];
  // el rombo: dos por lado en cada baldosa de 13 cm, con el alambre más claro de un lado para que se vea redondo
  const alambre = (c, w, ancho, dx) => { c.lineWidth = ancho; for (let k = -2; k <= 4; k++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(k * w / 2 + dx, 0); c.lineTo(k * w / 2 + s * w + dx, w); c.stroke(); } };
  const forma = lienzo(256, 256, (c, w) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, w); c.strokeStyle = '#fff'; alambre(c, w, 9, 0); }), tinte = lienzo(256, 256, (c, w) => { c.fillStyle = '#4d535a'; c.fillRect(0, 0, w, w); c.strokeStyle = '#a9b0b7'; alambre(c, w, 3, -1.5); });
  forma.colorSpace = THREE.NoColorSpace; for (const m of [forma, tinte]) { m.wrapS = m.wrapT = THREE.RepeatWrapping; m.anisotropy = 16; }
  const tela = new THREE.Mesh(barrer([[-.2, Y0, Y0 / T, -.2, Y1, Y1 / T]], r.l.map(m => m / T), fuera), new THREE.MeshStandardMaterial({ map: tinte, alphaMap: forma, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .5, metalness: .35 })); tela.renderOrder = 2; campo.add(tela);
  // los postes, con las ataduras de la tela, y las púas de arriba inclinadas hacia la tribuna
  const n = Math.round(r.L / 2.65); for (let i = 0; i <= n; i++) {
    const p = r.en(Math.min(r.L - .01, i * r.L / n)); if (sector(p) === 'platea') continue; const giro = giroHacia(p.nx, p.nz); hierros.push({ x: p.x, y: (Y1 + .08) / 2, z: p.z, giro, sx: .09, sy: Y1 + .08, sz: .09, color: FIERRO });
    for (let y = Y0 + .2; y < Y1; y += .32) hierros.push({ x: p.x, y, z: p.z, giro, sx: .12, sy: .022, sz: .105, color: FIERRO });
    for (let k = 0; k < 4; k++) { const q = r.en(Math.min(r.L - .01, (i + k / 4) * r.L / n)); if (sector(q) !== 'platea') puas.push({ x: q.x, y: Y1 + .05, z: q.z, giro: giroHacia(q.nx, q.nz) }); }
  }
  const fierro = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .5 }), o = copias(new THREE.BoxGeometry(1, 1, 1), fierro, hierros), u = copias(new THREE.CylinderGeometry(.009, .011, .34, 5).translate(0, .17, 0).rotateX(.75), new THREE.MeshStandardMaterial({ color: FIERRO, roughness: .5 }), puas); o.castShadow = true; campo.add(o, u);
  // los caños de arriba y de abajo, y la chapa clara contra el piso
  for (const [a, b, c, g] of [[Y1, Y1 + .06, FIERRO, .03], [Y0 - .08, Y0, FIERRO, .035], [.1, Y0 - .08, '#b9bec4', .015], [0, .12, '#8d9096', .07]]) campo.add(new THREE.Mesh(barrer([[-.2 - g, a, 0, -.2 - g, b, 1], [-.2 - g, b, 0, -.2 + g, b, 1], [-.2 + g, b, 0, -.2 + g, a, 1]], undefined, a ? fuera : undefined), new THREE.MeshStandardMaterial({ color: c, roughness: .7, side: THREE.DoubleSide })));
}
{ // las rejas: paños de metal desplegado azul, de dos metros, con marco y pasamanos
  const r = recorrido(-.2), AZ = '#1244b4', ALTO = 1.22, hierros = [], paños = [], m = []; for (let q = 0; q < r.L; q += .25) if (sector(r.en(q)) === 'platea') m.push(q);
  const n = Math.round((m.at(-1) - m[0]) / 2), P = Array.from({ length: n + 1 }, (_, i) => r.en(m[0] + (m.at(-1) - m[0]) * i / n)); let W = 2;
  P.forEach((p, i) => {
    hierros.push({ x: p.x, y: ALTO / 2 + .05, z: p.z, giro: giroHacia(p.nx, p.nz), sx: .09, sy: ALTO + .1, sz: .09, color: AZ }); const s = P[i + 1]; if (!s) return;
    const w = Math.hypot(s.x - p.x, s.z - p.z), x = (p.x + s.x) / 2, z = (p.z + s.z) / 2, giro = Math.atan2(-(s.z - p.z), s.x - p.x); W = w;
    for (const [y, h, d] of [[ALTO + .08, .08, .12], [ALTO - .1, .06, .05], [.24, .08, .05]]) hierros.push({ x, y, z, giro, sx: w, sy: h, sz: d, color: AZ }); paños.push({ x, y: (ALTO + .14) / 2, z, giro, sx: w - .08, sy: ALTO - .34 });
  });
  const t = lienzo(128, 128, (c, w) => { c.strokeStyle = AZ; c.lineWidth = 30; c.lineCap = 'square'; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(k * w, 0); c.lineTo((k + 1) * w, w); c.moveTo((k + 1) * w, 0); c.lineTo(k * w, w); c.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.round(W / .11), Math.round(ALTO / .085));
  const o = copias(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#fff', roughness: .45 }), hierros), q = copias(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .5 }), paños); o.castShadow = true; q.renderOrder = 2; o.userData.choca = true; campo.add(o, q);
}
{ // la tapa baja del túnel: muretes blancos y techo plano con bandas amarillas, sobre el arranque de la escalera
  const [, , z0, z1] = HOYOS[0], a = -4.9, b = -1, X = (a + b) / 2, Z = (z0 + z1) / 2, L = b - a, A = z1 - z0 + .2, B = '#e3e6e8', o = copias(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#fff', roughness: .7 }), [
    { x: X, y: .23, z: z0 - .05, sx: L, sy: .46, sz: .1, color: B }, { x: X, y: .23, z: z1 + .05, sx: L, sy: .46, sz: .1, color: B }, { x: a + .05, y: .23, z: Z, sx: .1, sy: .46, sz: A, color: B }, { x: X, y: .52, z: Z, sx: L + .1, sy: .12, sz: A + .06, color: B }]);
  const t = lienzo(1024, 512, (c, w, h) => { c.fillStyle = '#5f6b80'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2c21c'; c.lineWidth = 34; for (let x = 90; x < w; x += 190) { c.beginPath(); c.moveTo(x, 70); c.lineTo(x + 95, h / 2); c.lineTo(x, h - 70); c.stroke(); } }), g = new THREE.Mesh(new THREE.PlaneGeometry(L - .1, A - .1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: .75 })); g.position.set(X, .61, Z); o.castShadow = o.receiveShadow = g.receiveShadow = true; campo.add(o, g);
}
const cartel = lienzo(2048, 64, (c, w, h) => {
  c.font = "800 44px Anybody,'Arial Black',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle';
  ['LA BOMBONERA', 'DESDE 1940', 'LA MITAD MÁS UNO', 'LA BOCA'].forEach((t, i) => { c.fillStyle = i % 2 ? '#f8c02a' : '#0d3288'; c.fillRect(i * w / 4, 0, w / 4, h); c.fillStyle = i % 2 ? '#0d2a70' : '#ffd04a'; c.fillText(t, (i + .5) * w / 4, h / 2 + 3); });
});
cartel.wrapS = THREE.RepeatWrapping;
export const mCartel = new THREE.MeshStandardMaterial({ map: cartel, emissiveMap: cartel, emissive: '#fff', emissiveIntensity: .1, roughness: .6 });
function valla(largo, x, z, giro) {
  const g = new THREE.PlaneGeometry(largo, .95), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * largo / 34);
  const o = new THREE.Mesh(g, mCartel); o.position.set(x, .5, z); o.rotation.set(0, giro, 0); o.castShadow = true;
  const atras = new THREE.Mesh(new THREE.BoxGeometry(largo, .95, .08), new THREE.MeshStandardMaterial({ color: '#0a1f55' })); atras.position.set(x - Math.sin(giro) * .06, .5, z - Math.cos(giro) * .06); atras.rotation.y = giro;
  campo.add(o, atras);
}
// solo detrás de los arcos: a los costados van las rejas y el túnel, y enfrente los bancos y los palcos
for (const s of [-1, 1]) valla(56, 56.6 * s, 0, -s * Math.PI / 2);
