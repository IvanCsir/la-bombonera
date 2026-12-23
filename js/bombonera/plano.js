// La planta de adentro: dónde cae cada ambiente respecto de las tribunas y la fachada.
// La usan la fachada (para abrirle las puertas) y los interiores.
import { HOYOS, PASEO_MEDIO, enU, recorrido } from './planta.js';
import { frente } from './obra.js';

const F = recorrido(36.7);
export const VANOS = Math.round(F.L / 7.4);
export const vano = i => { const a = F.en(i * F.L / VANOS), b = F.en(Math.min(F.L - .01, (i + 1) * F.L / VANOS)); return frente(a.x, a.z, b.x, b.z); };
const cerca = (x, z) => { let m = 0, d = 1e9; for (let i = 0; i < VANOS; i++) { const v = vano(i), q = Math.hypot(v.x - x, v.z - z); if (q < d) { d = q; m = i; } } return m; };
export const ENTRADA = cerca(84.5, 55), FE = vano(ENTRADA);                        // el frente vidriado de Brandsen y las vías: ocupa tres vanos
const t = enU(.275, 36.7); export const SALIDA = cerca(t.x, t.z), FS = vano(SALIDA); // la puerta a la explanada, bajo la torre
export const fuera = (f, x, z) => [f.x + f.tx * x + f.nx * z, f.z + f.tz * x + f.nz * z];  // de coordenadas del frente a las del estadio
export const adentroDe = (f, X, Z) => [(X - f.x) * f.tx + (Z - f.z) * f.tz, (X - f.x) * f.nx + (Z - f.z) * f.nz];

// en qué u cae un punto, a una profundidad dada
export function uDe(x, z, d) { let a = 0, m = 1e9; for (let k = 0; k <= 400; k++) { const p = enU(k / 400, d), q = Math.hypot(p.x - x, p.z - z); if (q < m) { m = q; a = k / 400; } } for (let p = 1 / 400, i = 0; i < 12; i++, p /= 2) for (const s of [-p, p]) { const e = enU(Math.min(1, Math.max(0, a + s)), d), q = Math.hypot(e.x - x, e.z - z); if (q < m) { m = q; a += s; } } return a; }
export const correr = (u, m, d) => { const a = enU(u, d); let v = u; for (let i = 0; i < 6; i++) { const p = enU(v + Math.sign(m) * .001, d), q = enU(v, d), l = Math.hypot(p.x - q.x, p.z - q.z) / .001, hecho = Math.hypot(q.x - a.x, q.z - a.z); v += Math.sign(m) * (Math.abs(m) - hecho) / l; } return v; }; // avanzar m metros (cuerda) desde u

const s = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const [rx, rz] = fuera(FE, -3, -22.5);
export const PASEO = { u0: uDe(rx, rz, 12), u1: 0 };
const k = u => s(PASEO.u0 - .02, PASEO.u0 - .13, u);
export const dDentro = u => 9.2 + (PASEO_MEDIO.d - 9.2) * k(u), dFuera = u => 15.6 + 4.4 * k(u);
const [sx, sz] = fuera(FS, 0, 0); export const uSalida = uDe(sx, sz, 36.7);
PASEO.u1 = correr(uSalida, -5.4, 20);
export { HOYOS };
export const TAMBOR = Array.from({ length: 13 }, (_, i) => { const f = i / 12 * 2 - 1, x = f * 10.8; return [x, -1.55 + 5.6 * (1 - f * f)]; }); // el frente vidriado del hall, curvo
// El piso de arriba: la escalera sube desde el paseo, y de ahí se sale a la primera bandeja
export const ALTO = 6.3, DESCANSO = 7.6;
const e0 = correr(.5, -16, 22); export const ESCALERA = { u0: e0, u1: correr(e0, -10.2, 22), d0: 20.4, d1: 23.2 };
export const BARES = { u0: ESCALERA.u1, u1: correr(ESCALERA.u1, -34, 26), d0: 21.8, d1: 33.6 };
const b0 = correr(BARES.u0, -13, 20); export const BOCA = { u0: b0, u1: correr(b0, -9, 20) }; // por acá se pasa de los bares a la tribuna
