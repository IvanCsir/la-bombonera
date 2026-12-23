// El campo, los arcos, el alambrado y los carteles.
import * as THREE from 'three';
import { envejecer } from './materia.js';
import { BANCOS, azar, barrer, copias, giroHacia, lienzo, recorrido } from './planta.js';
import { briznas } from './pasto.js';

export const campo = new THREE.Group();
const W = 122, H = 82, CX = 0, CZ = 1.5, PX = 16;   // el césped llega hasta debajo de las tribunas
const pasto = lienzo(W * PX, H * PX, (c, w, h) => {
  const x0 = w / 2, z0 = (H / 2 - CZ) * PX, m = PX;
  c.fillStyle = '#3f7527'; c.fillRect(0, 0, w, h);
  for (let i = -12; i < 12; i++) { c.fillStyle = i % 2 ? '#467f2b' : '#386c23'; c.fillRect(x0 + i * 5.25 * m, 0, 5.25 * m + 1, h); } // el corte: franjas a lo ancho y, más suaves, a lo largo
  for (let j = -8; j < 8; j++) { c.fillStyle = j % 2 ? 'rgba(150,190,90,.07)' : 'rgba(10,40,5,.07)'; c.fillRect(0, z0 + j * 5.25 * m, w, 5.25 * m + 1); }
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
pasto.anisotropy = 16; const TONO = '#c9cdb8';
export const cesped = new THREE.Mesh(new THREE.PlaneGeometry(W, H), envejecer(new THREE.MeshStandardMaterial({ map: pasto, color: TONO, roughness: 1 }), { mugre: .3, chorreo: 0, base: 0, relieve: 1.9, escala: .5 }));
cesped.rotation.x = -Math.PI / 2; cesped.position.set(CX, .03, CZ); cesped.receiveShadow = true; campo.add(cesped, briznas(pasto, TONO, { W, H, CX, CZ }, matchMedia('(max-width:760px), (pointer:coarse)').matches));

// Arcos
const blanco = new THREE.MeshStandardMaterial({ color: '#f5f7fa', roughness: .4 });
for (const s of [-1, 1]) {
  const g = new THREE.Group(), palo = (l, x, y, z, eje) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, l, 12), blanco); if (eje) o.rotation[eje] = Math.PI / 2; o.position.set(x, y, z); o.castShadow = true; g.add(o); };
  palo(2.44, 0, 1.22, -3.66); palo(2.44, 0, 1.22, 3.66); palo(7.44, 0, 2.44, 0, 'x');
  const v = [], l = (a, b) => v.push(...a, ...b), F = 2.1, paso = .24;
  for (let z = -3.66; z <= 3.67; z += paso) { l([0, 2.44, z], [F * .5, 2.4, z]); l([F * .5, 2.4, z], [F, 0, z]); }
  for (let i = 0; i <= 10; i++) { const y = 2.4 * (1 - i / 10), x = F * (.5 + i / 20); l([x, y, -3.66], [x, y, 3.66]); for (const z of [-3.66, 3.66]) { l([0, y, z], [x, y, z]); } }
  for (const z of [-3.66, 3.66]) for (let i = 1; i < 5; i++) l([F * i / 8, 2.4, z], [F * i / 5, 0, z]);
  const red = new THREE.BufferGeometry(); red.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.add(new THREE.LineSegments(red, new THREE.LineBasicMaterial({ color: '#e8eef5', transparent: true, opacity: .55 })));
  g.position.set(52.5 * s, .03, 0); if (s < 0) g.rotation.y = Math.PI; campo.add(g);
}

// Alambrado y carteles, sin marcas
const sinBancos = g => { const p = g.attributes.position, i = g.index.array, l = []; for (let k = 0; k < i.length; k += 3) { const x = (p.getX(i[k]) + p.getX(i[k + 1]) + p.getX(i[k + 2])) / 3; if (!(p.getZ(i[k]) > 30 && BANCOS.some(([a, b]) => x > a - .8 && x < b + .8))) l.push(i[k], i[k + 1], i[k + 2]); } g.setIndex(l); return g; };
const malla = new THREE.Mesh(sinBancos(barrer([[-.2, 0, 0, -.2, 2.6, 1]])), new THREE.MeshStandardMaterial({ color: '#a9bccb', transparent: true, opacity: .15, roughness: .08, metalness: .5, side: THREE.DoubleSide, depthWrite: false }));
const caño = new THREE.Mesh(sinBancos(barrer([[-.2, 2.6, 0, -.2, 2.67, 1]])), new THREE.MeshStandardMaterial({ color: '#5b76ad', side: THREE.DoubleSide }));
campo.add(malla, caño);
{ // los marcos del vidrio: parantes negros cada tres metros, dos travesaños y la base de hormigón
  const r = recorrido(-.2), l = [], n = Math.round(r.L / 3); for (let i = 0; i <= n; i++) { const p = r.en(Math.min(r.L - .01, i * r.L / n)); if (p.z > 30 && BANCOS.some(([a, b]) => p.x > a - .8 && p.x < b + .8)) continue; const g = giroHacia(p.nx, p.nz); l.push({ x: p.x, y: 1.35, z: p.z, giro: g, sx: .07, sy: 2.7, sz: .09, color: '#1c2029' }, { x: p.x + p.nx * .3, y: .5, z: p.z + p.nz * .3, giro: g, sx: .05, sy: 1, sz: .5, color: '#1c2029' }); }
  const o = copias(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#fff', roughness: .5 }), l); o.castShadow = true; campo.add(o);
  for (const [a, b, c] of [[1.28, 1.34, '#1c2029'], [0, .16, '#8d9096']]) campo.add(new THREE.Mesh(sinBancos(barrer([[-.24, a, 0, -.24, b, 1], [-.24, b, 0, -.14, b, 1]])), new THREE.MeshStandardMaterial({ color: c, roughness: .8, side: THREE.DoubleSide })));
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
valla(31.6, -33.2, 37.2, Math.PI); valla(25.6, 36.2, 37.2, Math.PI); // en el medio van los bancos y la boca del túnel
valla(104, 0, -36.3, 0); // y del lado de los palcos
for (const s of [-1, 1]) valla(56, 56.6 * s, 0, -s * Math.PI / 2);
