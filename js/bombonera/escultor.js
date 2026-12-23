// El taller: una figura se describe como la suma suave de formas simples (una distancia) y de ahí sale una sola piel.
// Solo se calcula cerca de la superficie, por bloques, y piel() hace una pausa (yield) entre bloque y bloque: el que la usa
// decide cuánto trabajo entra en cada cuadro.
import * as THREE from 'three';

const junta = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
// ---------- Formas: { f: distancia, c: centro, r: radio que la encierra, k: cuánto se funde, saca } ----------
export function hueso(a, b, r1, r2, k = .02) { // dos bolas de distinto radio y lo que va entre medio
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], L = bx * bx + by * by + bz * bz || 1e-6;
  return { k, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.sqrt(L) / 2 + Math.max(r1, r2), f(x, y, z) { const px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.min(1, Math.max(0, (px * bx + py * by + pz * bz) / L)); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - r1 - (r2 - r1) * t; } };
}
export const bola = (c, r, k = .02) => ({ k, c, r, f: (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r });
export function huevo(c, [a, b, d], k = .02) { return { k, c, r: Math.max(a, b, d), f(x, y, z) { const X = x - c[0], Y = y - c[1], Z = z - c[2], p = Math.hypot(X / a, Y / b, Z / d), q = Math.hypot(X / a / a, Y / b / b, Z / d / d); return q < 1e-6 ? -Math.min(a, b, d) : p * (p - 1) / q; } }; }
// Un tubo de tela, de borde filoso: de y0 a y1, con radios r0 y r1 y achatado en z; pliegue(x, y, z) lo arruga
export function tela(y0, y1, r0, r1, chato = 1, k = .012, pliegue) { const m = (y0 + y1) / 2, h = Math.abs(y1 - y0) / 2, R = Math.max(r0, r1); return { k, c: [0, m, 0], r: Math.hypot(h, R) + .01, f(x, y, z) { const t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0))), d = (Math.hypot(x, z / chato) - r0 - (r1 - r0) * t) * (chato < 1 ? .8 : 1) + (pliegue ? pliegue(x, y, z) : 0), e = Math.abs(y - m) - h; return d > 0 && e > 0 ? Math.hypot(d, e) : Math.max(d, e); } }; }
export const saca = o => ({ ...o, saca: true });
export const con = (o, f) => ({ ...o, f: (x, y, z) => f(o.f(x, y, z), x, y, z) });
// La misma forma, girada y corrida por una matriz rígida
export function en(M, o) { const e = M.clone().invert().elements, c = new THREE.Vector3(...o.c).applyMatrix4(M); return { ...o, c: [c.x, c.y, c.z], f: (x, y, z) => o.f(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]) }; }

// ---------- La piel ----------
const medir = (l, x, y, z) => { let d = 9; for (const o of l) { const v = o.f(x, y, z); d = o.saca ? -junta(-d, v, o.k) : junta(d, v, o.k); } return d; };
export function* piel(formas, paso) {
  const B = 6, min = [9, 9, 9], max = [-9, -9, -9]; for (const o of formas) if (!o.saca) for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i], o.c[i] - o.r - .02); max[i] = Math.max(max[i], o.c[i] + o.r + .02); }
  const [bx, by, bz] = [0, 1, 2].map(i => Math.ceil((max[i] - min[i]) / paso / B)), nx = bx * B + 1, ny = by * B + 1, nz = bz * B + 1, V = new Float32Array(nx * ny * nz).fill(NaN), Q = new Int32Array(nx * ny * nz).fill(-1), en = (i, j, k) => (k * ny + j) * nx + i, R = B * paso * .867, vivos = [];
  for (let c = 0; c < bz; c++) for (let b = 0; b < by; b++) for (let a = 0; a < bx; a++) {
    const x = min[0] + (a + .5) * B * paso, y = min[1] + (b + .5) * B * paso, z = min[2] + (c + .5) * B * paso, l = formas.filter(o => Math.hypot(x - o.c[0], y - o.c[1], z - o.c[2]) - o.r < R + .03); if (!l.some(o => !o.saca)) continue;
    const d = medir(l, x, y, z); if (Math.abs(d) > R * 1.35 + .03) continue; yield; vivos.push([a * B, b * B, c * B, l]);
    for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) { const q = en(a * B + i, b * B + j, c * B + k); if (V[q] !== V[q]) V[q] = medir(l, min[0] + (a * B + i) * paso, min[1] + (b * B + j) * paso, min[2] + (c * B + k) * paso); }
  }
  const P = [], N = [], I = [], v = new Float32Array(8), e = paso * .5;
  for (const [a, b, c, l] of vivos) { yield; for (let k = c; k < c + B; k++) for (let j = b; j < b + B; j++) for (let i = a; i < a + B; i++) {
    let n = 0; for (let q = 0; q < 8; q++) { v[q] = V[en(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (v[q] < 0) n++; } if (n === 0 || n === 8) continue;
    let x = 0, y = 0, z = 0, m = 0; for (let q = 0; q < 8; q++) for (const w of [1, 2, 4]) { if (q & w) continue; const r = q | w; if (v[q] < 0 === v[r] < 0) continue; const t = v[q] / (v[q] - v[r]); x += (q & 1) + (w === 1 ? t : 0); y += (q >> 1 & 1) + (w === 2 ? t : 0); z += (q >> 2) + (w === 4 ? t : 0); m++; }
    x = min[0] + (i + x / m) * paso; y = min[1] + (j + y / m) * paso; z = min[2] + (k + z / m) * paso; Q[en(i, j, k)] = P.length / 3; P.push(x, y, z);
    const gx = medir(l, x + e, y, z) - medir(l, x - e, y, z), gy = medir(l, x, y + e, z) - medir(l, x, y - e, z), gz = medir(l, x, y, z + e) - medir(l, x, y, z - e), h = Math.hypot(gx, gy, gz) || 1; N.push(gx / h, gy / h, gz / h);
  } }
  const uno = [1, nx, nx * ny]; for (const [a, b, c] of vivos) for (let k = c; k < c + B; k++) for (let j = b; j < b + B; j++) for (let i = a; i < a + B; i++) { const q = en(i, j, k); if (Q[q] < 0) continue; const s = V[q] < 0; [i, j, k].forEach((_, w) => { const u = (w + 1) % 3, t = (w + 2) % 3, ijk = [i, j, k]; if (!ijk[u] || !ijk[t] || s === V[q + uno[w]] < 0) return; const f = [Q[q], Q[q - uno[u]], Q[q - uno[u] - uno[t]], Q[q - uno[t]]]; if (f.some(p => p < 0)) return; if (s) I.push(f[0], f[1], f[2], f[0], f[2], f[3]); else I.push(f[0], f[2], f[1], f[0], f[3], f[2]); }); }
  return { P, N, I };
}
export function unir(l) { const P = [], N = [], I = []; for (const p of l) { const b = P.length / 3; for (const v of p.P) P.push(v); for (const v of p.N) N.push(v); for (const v of p.I) I.push(v + b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); return g; }
