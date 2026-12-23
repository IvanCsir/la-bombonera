// La planta y el corte del estadio. Todo sale de acá: tribunas, butacas, gente y fachada.
// Metros, con el centro del campo en (0,0). -x: Natalio Pescia (norte). +x: Sur. +z: platea. -z: palcos.
import * as THREE from 'three';

// Contorno exterior según OpenStreetMap (© colaboradores, ODbL), de palcos a palcos pasando por la platea.
const AFUERA = [[-94.2, -35.1], [-95.6, -25.3], [-96, -22], [-96.9, -6.7], [-96.9, 11.2], [-95.4, 27.2], [-92.3, 46.2], [-86.6, 61.6], [-78.6, 69], [-64.8, 73.4], [-37.7, 77.7], [-18.5, 78.7], [8.8, 79.1], [33.9, 77.7], [53.5, 74.3], [66.3, 70.5], [77.6, 64.3], [84.2, 55.3], [88.1, 43.2], [90.2, 30.3], [90.9, 13.4], [91.8, -7], [91.5, -12.6], [91, -22.8], [89.1, -36.5]];
const X = 58, Z = 38.5, R = 10, FIN = -35;   // borde de adentro: una U con esquinas redondeadas
export const FONDO = 38;                     // profundidad nominal de la tribuna; `d` va de 0 (campo) a 38 (calle)

// Las tres bandejas: d0-d1 profundidad, h0-h1 altura del primer y último escalón, n filas.
// Las alturas y la cantidad de filas son aproximadas, tomadas de fotos.
export const BANDEJAS = [
  { d0: 1, d1: 15.4, h0: 1.6, h1: 7.6, n: 17, color: '#0827a0', nombre: 'primera bandeja' },
  { d0: 12.2, d1: 25.6, h0: 11, h1: 19.4, n: 16, color: '#ffdd00', nombre: 'segunda bandeja' },
  { d0: 21, d1: 36.4, h0: 22, h1: 33, n: 19, color: '#0827a0', nombre: 'tercera bandeja' },
];
for (const b of BANDEJAS) { b.w = (b.d1 - b.d0) / b.n; b.alza = (b.h1 - b.h0) / (b.n - 1); b.y = k => b.h0 + k * b.alza; b.d = k => b.d0 + k * b.w; }
export const CIMA = 34.6;

function adentro() {
  const p = [], recta = (x0, z0, x1, z1, nx, nz, paso) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / paso); for (let i = 0; i < n; i++) p.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, nx, nz]); };
  const arco = (cx, cz, a0, a1) => { for (let i = 0; i < 24; i++) { const a = a0 + (a1 - a0) * i / 24; p.push([cx + R * Math.cos(a), cz + R * Math.sin(a), Math.cos(a), Math.sin(a)]); } };
  recta(-X, FIN, -X, Z - R, -1, 0, 2.5); arco(-X + R, Z - R, Math.PI, Math.PI / 2);
  recta(-X + R, Z, X - R, Z, 0, 1, 2.5); arco(X - R, Z - R, Math.PI / 2, 0);
  recta(X, Z - R, X, FIN, 1, 0, 2.5); p.push([X, FIN, 1, 0]);
  return p;
}
function hastaAfuera([x, z, nx, nz]) {
  for (let i = 0; i < AFUERA.length - 1; i++) {
    const [ax, az] = AFUERA[i], ex = AFUERA[i + 1][0] - ax, ez = AFUERA[i + 1][1] - az, det = ex * nz - ez * nx;
    if (Math.abs(det) < 1e-9) continue;
    const t = (ex * (az - z) - ez * (ax - x)) / det, s = (nx * (az - z) - nz * (ax - x)) / det;
    if (t > 0 && s >= -.02 && s <= 1.02) return t;
  }
  return FONDO;
}
export const EST = adentro();                 // estaciones [x, z, nx, nz, profundidad real]
let prof = EST.map(hastaAfuera);
for (let v = 0; v < 6; v++) prof = prof.map((p, i) => i && i < prof.length - 1 ? (prof[i - 1] + p * 2 + prof[i + 1]) / 4 : p);
EST.forEach((e, i) => e.push(prof[i]));

export const punto = (i, d) => { const [x, z, nx, nz, p] = EST[i], t = d * p / FONDO; return [x + nx * t, z + nz * t]; };
const acumulado = d => { const l = [0]; for (let i = 1; i < EST.length; i++) { const a = punto(i - 1, d), b = punto(i, d); l.push(l[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } return l; };
const medio = acumulado(19);
export const LARGO = medio.at(-1);
export const U = medio.map(l => l / LARGO);   // posición a lo largo de la tribuna, de 0 a 1

// Recorrido a profundidad d: largo total y punto a tantos metros del comienzo.
export function recorrido(d) {
  const l = acumulado(d), L = l.at(-1);
  return { L, l, en(m) {
    let i = 1; while (i < l.length - 1 && l[i] < m) i++;
    const f = (m - l[i - 1]) / (l[i] - l[i - 1]), a = punto(i - 1, d), b = punto(i, d), A = EST[i - 1], B = EST[i];
    let nx = A[2] + (B[2] - A[2]) * f, nz = A[3] + (B[3] - A[3]) * f; const q = Math.hypot(nx, nz);
    return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, nx: nx / q, nz: nz / q, u: U[i - 1] + (U[i] - U[i - 1]) * f };
  } };
}
export function enU(u, d) { const r = recorrido(d); let i = 1; while (i < U.length - 1 && U[i] < u) i++; const f = (u - U[i - 1]) / (U[i] - U[i - 1]); return r.en(r.l[i - 1] + (r.l[i] - r.l[i - 1]) * f); }

// Escaleras: cada unos 13 m, radiales.
const nE = Math.round(LARGO / 13);
export const ESCALERAS = Array.from({ length: nE }, (_, i) => (i + .5) / nE);
export const ANCHO_ESC = .65 / LARGO;
export const enEscalera = u => Math.abs((u * nE) % 1 - .5) / nE < ANCHO_ESC;
export const PANTALLA = .113; // el medio de la Natalio Pescia: ahí van la pantalla y, debajo, el 12
export const sector = ({ nx }) => nx < -.75 ? 'norte' : nx > .75 ? 'sur' : 'platea';

export const enPlatea = i => sector({ nx: (EST[i][2] + EST[i - 1][2]) / 2 }) === 'platea'; // el tramo entre las estaciones i-1 e i
export const FRENTE = [[-.16, .42, .5], [.42, 1, 1.05]]; // los dos escalones que llegan hasta la reja o la tela: de d a d, y su altura

// Barre un perfil por toda la U, o por los tramos que valen. Cada tramo es [d, h, v, d', h', v'] y no comparte vértices con el siguiente.
export function barrer(tramos, us = U.map(u => 1 - u), vale = () => true) {
  const pos = [], uv = [], idx = [], n = EST.length;
  for (const [d0, h0, v0, d1, h1, v1] of tramos) {
    const base = pos.length / 3;
    for (let i = 0; i < n; i++) {
      const a = punto(i, d0), b = punto(i, d1);
      pos.push(a[0], h0, a[1], b[0], h1, b[1]); uv.push(us[i], v0, us[i], v1);
      if (i && vale(i)) { const k = base + i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

let semilla = 1940;
export const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
// En el celular la memoria es poca: si se acaba, el navegador recarga la página sola. Por eso las texturas grandes se
// achican apenas pintadas. Y si la página se cortó sin despedirse, se vuelve en modo liviano por el resto de la visita.
export const chico = matchMedia('(max-width:760px), (pointer:coarse)').matches;
export const liviano = chico && (() => {
  try {
    const s = sessionStorage, VIVA = 'bombonera.viva', LIVIANO = 'bombonera.liviano'; if (s.getItem(VIVA)) s.setItem(LIVIANO, '1');
    s.setItem(VIVA, '1'); addEventListener('pagehide', () => s.removeItem(VIVA)); addEventListener('pageshow', e => { if (e.persisted) s.setItem(VIVA, '1'); });
    return !!s.getItem(LIVIANO);
  } catch { return false; }
})();
function achicar(c) {
  const f = !chico || c.width * c.height < 2e5 ? 1 : liviano ? .35 : .5; if (f === 1) return c;
  const d = document.createElement('canvas'); d.width = Math.round(c.width * f); d.height = Math.round(c.height * f); const x = d.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, d.width, d.height);
  c.width = c.height = 0; return d; // sin medidas, el lienzo grande suelta la memoria en el momento
}
export const lienzo = (w, h, pintar) => { let c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h); c = achicar(c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
// Malla instanciada a partir de una lista de { x, y, z, giro, sx, sy, sz, incl, color }
const aux = new THREE.Object3D(), tinta = new THREE.Color(); aux.rotation.order = 'YXZ';
export function copias(geo, mat, lista) {
  const m = new THREE.InstancedMesh(geo, mat, lista.length);
  lista.forEach((o, i) => {
    aux.position.set(o.x, o.y, o.z); aux.rotation.set(0, o.giro ?? 0, o.incl ?? 0); aux.scale.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1);
    aux.updateMatrix(); m.setMatrixAt(i, aux.matrix); if (o.color) m.setColorAt(i, tinta.set(o.color));
  });
  m.computeBoundingSphere();
  return m;
}
export const giroHacia = (nx, nz) => Math.atan2(nx, nz); // el +z local apunta a (nx, nz)

// Donde el piso se abre: la boca del túnel, en la mitad de la cancha, y la escalera que baja del paseo a los vestuarios.
export const PASEO_MEDIO = { d: 12, x: -2.8 };
let uM = .5; { let a = .3, b = .7; const sube = enU(a, PASEO_MEDIO.d).x < enU(b, PASEO_MEDIO.d).x; for (let i = 0; i < 40; i++) { uM = (a + b) / 2; if ((enU(uM, PASEO_MEDIO.d).x < PASEO_MEDIO.x) === sube) a = uM; else b = uM; } }
PASEO_MEDIO.u = uM; PASEO_MEDIO.z = enU(uM, PASEO_MEDIO.d).z;
export const HOYOS = [[-1.21, 3.05, 36.35, 38.15], [-4.2, -1.4, 45.7, PASEO_MEDIO.z]];
export const BANCOS = [[-12.8, -6.2], [6.2, 12.8]]; // los bancos de suplentes, de x a x: del lado de los palcos, a cada lado de la mitad de la cancha
export const FOSO = { x0: -57.1, x1: 55.7, z0: -36.5, z1: -39.1, alto: 2.3 }; // el hueco que corre bajo toda la platea baja
// y a los costados de los bancos, los palcos a nivel del campo: de x a x, con el piso de sus dos filas
export const BAJOS = [[FOSO.x0, BANCOS[0][0]], [BANCOS[1][1], FOSO.x1]].flatMap(([a, b]) => Array.from({ length: 10 }, (_, i) => [a + (b - a) * i / 10, a + (b - a) * (i + 1) / 10])), FILAS_BAJAS = [[.22, FOSO.z0 - .78], [.45, FOSO.z0 - 1.78]];
export const palcoBajo = x => BAJOS.findIndex(([a, b]) => x > a && x < b);
export const enHoyo = p => Math.abs(p.y) < .3 && HOYOS.some(([a, b, c, d]) => p.x > a && p.x < b && p.z > c && p.z < d);