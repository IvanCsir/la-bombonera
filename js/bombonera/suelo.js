// Dónde se puede pisar y qué frena: un índice, por cuadros de seis metros, de los triángulos de todo el modelo.
// Sale de la misma geometría que se dibuja, así que lo que se ve es lo que se camina. El suelo del barrio no
// tiene triángulos acá: es el plano y = 0, menos los dos huecos del subsuelo y el agua.
import { HOYOS } from './planta.js';

const LADO = 6, MEDIO = 2400, N = 2 * MEDIO / LADO, celda = v => Math.min(N - 1, Math.max(0, Math.floor((v + MEDIO) / LADO)));
export const SUBE = .68, BAJA = .9, CUERPO = .38, ALTO = 1.66; // hasta dónde se sube y se baja caminando, el radio y la altura de los ojos

export function indexar(raices, hayAgua) {
  const piezas = []; let total = 0;
  for (const r of raices) r.traverse(o => {
    if (!o.isMesh || o.renderOrder < 0 || o.isInstancedMesh && !o.userData.choca || o.userData.noChoca) return;
    o.updateWorldMatrix(true, false); const g = o.geometry, idx = g.index?.array ?? null, por = (idx?.length ?? g.attributes.position.count) / 3 | 0, w = o.matrixWorld.elements;
    let mats = null; if (o.isInstancedMesh) { const e = o.instanceMatrix.array; mats = e; } else if (![1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1].every((v, i) => Math.abs(v - w[i]) < 1e-9)) mats = Float64Array.from(w);
    const n = o.isInstancedMesh ? o.count : 1; piezas.push({ o, base: total, por, pos: g.attributes.position.array, idx, mats, claro: !!(o.userData.pasa || o.material.transparent) }); total += n * por;
  });
  const T = new Float64Array(9); // el triángulo que se está mirando
  const pieza = id => { let a = 0, b = piezas.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (piezas[m].base <= id) a = m; else b = m - 1; } return piezas[a]; };
  const leer = (p, id) => {
    const q = id - p.base, t = q % p.por, k = p.mats ? (q - t) / p.por * 16 : 0, m = p.mats, P = p.pos;
    for (let v = 0; v < 3; v++) { const i = (p.idx ? p.idx[t * 3 + v] : t * 3 + v) * 3, x = P[i], y = P[i + 1], z = P[i + 2]; if (m) { T[v * 3] = m[k] * x + m[k + 4] * y + m[k + 8] * z + m[k + 12]; T[v * 3 + 1] = m[k + 1] * x + m[k + 5] * y + m[k + 9] * z + m[k + 13]; T[v * 3 + 2] = m[k + 2] * x + m[k + 6] * y + m[k + 10] * z + m[k + 14]; } else { T[v * 3] = x; T[v * 3 + 1] = y; T[v * 3 + 2] = z; } }
  };
  // primera vuelta: qué es cada uno (1 piso o techo, 2 pared) y en qué cuadros cae; segunda: se anotan
  const clase = new Uint8Array(total), caja = new Uint16Array(total * 4), ini = [new Uint32Array(N * N + 1), new Uint32Array(N * N + 1)];
  for (const p of piezas) {
    const fin = p.base + p.por * (p.o.isInstancedMesh ? p.o.count : 1);
    for (let id = p.base; id < fin; id++) {
      leer(p, id); const x0 = Math.min(T[0], T[3], T[6]), x1 = Math.max(T[0], T[3], T[6]), z0 = Math.min(T[2], T[5], T[8]), z1 = Math.max(T[2], T[5], T[8]), y0 = Math.min(T[1], T[4], T[7]), y1 = Math.max(T[1], T[4], T[7]);
      if (Math.max(x1 - x0, y1 - y0, z1 - z0) < .22 || x1 < -MEDIO || x0 > MEDIO || z1 < -MEDIO || z0 > MEDIO) continue; // molduras y detalles
      const ax = T[3] - T[0], ay = T[4] - T[1], az = T[5] - T[2], bx = T[6] - T[0], by = T[7] - T[1], bz = T[8] - T[2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz); if (l < 1e-9) continue;
      const c = clase[id] = Math.abs(ny) / l > .6 ? 1 : 2, i0 = celda(x0 - .05), i1 = celda(x1 + .05), j0 = celda(z0 - .05), j1 = celda(z1 + .05); caja.set([i0, i1, j0, j1], id * 4);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) ini[c - 1][j * N + i + 1]++;
    }
  }
  const lista = ini.map(a => { for (let i = 0; i < N * N; i++) a[i + 1] += a[i]; return new Uint32Array(a[N * N]); }), pone = ini.map(a => a.slice());
  for (let id = 0; id < total; id++) { const c = clase[id] - 1; if (c < 0) continue; const q = id * 4; for (let j = caja[q + 2]; j <= caja[q + 3]; j++) for (let i = caja[q]; i <= caja[q + 1]; i++) lista[c][pone[c][j * N + i]++] = id; }

  const enHueco = (x, z) => HOYOS.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
  // recorre los triángulos de un cuadro, ya leídos en T
  const cada = (c, i, j, f) => { const a = ini[c], q = j * N + i, L = lista[c]; let p = null, tope = -1; for (let k = a[q]; k < a[q + 1]; k++) { const id = L[k]; if (id >= tope) { p = pieza(id); tope = p.base + p.por * (p.o.isInstancedMesh ? p.o.count : 1); } leer(p, id); f(p, id); } };
  const altura = (x, z) => { // la altura de T en ese punto, o NaN si no lo cubre
    const d = (T[5] - T[8]) * (T[0] - T[6]) + (T[6] - T[3]) * (T[2] - T[8]); if (Math.abs(d) < 1e-9) return NaN;
    const a = ((T[5] - T[8]) * (x - T[6]) + (T[6] - T[3]) * (z - T[8])) / d, b = ((T[8] - T[2]) * (x - T[6]) + (T[0] - T[6]) * (z - T[8])) / d, e = -2e-3; return a < e || b < e || a + b > 1 - e ? NaN : a * T[1] + b * T[4] + (1 - a - b) * T[7];
  };
  // El césped y las veredas pasan por encima de los huecos: ahí se dibujan calados, y acá no cuentan
  const calado = (p, x, z, v) => Math.abs(v) < .2 && !p.o.userData.sala && enHueco(x, z);
  // El piso más alto entre y - baja e y + sube
  function piso(x, z, y, sube = SUBE, baja = BAJA) {
    let h = -Infinity, o = null; const lo = y - baja, hi = y + sube;
    cada(0, celda(x), celda(z), p => { if (Math.max(T[1], T[4], T[7]) < Math.max(lo, h) || Math.min(T[1], T[4], T[7]) > hi || p.claro) return; const v = altura(x, z); if (v >= lo && v <= hi && v > h && !calado(p, x, z, v)) { h = v; o = p.o; } });
    if (h < 0 && lo <= 0 && hi >= 0 && !enHueco(x, z) && !hayAgua(x, z)) { h = 0; o = null; }
    return h === -Infinity ? null : { y: h, o };
  }
  // El piso de al lado, para no caerse en la junta entre dos ambientes
  const junto = (x, z, y) => { if (y < .5 && hayAgua(x, z)) return null; for (const [a, b] of [[.17, 0], [-.17, 0], [0, .17], [0, -.17]]) { const f = piso(x + a, z + b, y, .3, .3); if (f) return f; } return null; };
  // Si algo queda por debajo de la cabeza
  function bajoTecho(x, z, y) { let si = false; cada(0, celda(x), celda(z), p => { if (si || p.claro || Math.max(T[1], T[4], T[7]) < y + .75 || Math.min(T[1], T[4], T[7]) > y + 1.72) return; const v = altura(x, z); if (v > y + .75 && v < y + 1.72 && !calado(p, x, z, v)) si = true; }); return si; }
  // Corre un punto hasta que el cuerpo no toque ninguna pared
  const C = new Float64Array(24), D = new Float64Array(24), sal = [0, 0];
  function recortar(y0, y1) { // T, entre dos alturas; deja los vértices en C
    let n = 3; for (let i = 0; i < 9; i++) C[i] = T[i];
    for (const [s, lim] of [[1, y0], [-1, -y1]]) { let m = 0; for (let i = 0; i < n; i++) { const a = i * 3, b = (i + 1) % n * 3, da = C[a + 1] * s - lim, db = C[b + 1] * s - lim; if (da >= 0) { D[m * 3] = C[a]; D[m * 3 + 1] = C[a + 1]; D[m * 3 + 2] = C[a + 2]; m++; } if (da >= 0 !== db >= 0) { const f = da / (da - db); for (let q = 0; q < 3; q++) D[m * 3 + q] = C[a + q] + (C[b + q] - C[a + q]) * f; m++; } } n = m; if (!n) return 0; C.set(D); }
    return n;
  }
  function empujar(x, z, y, r = CUERPO, vueltas = 4) {
    const y0 = y + SUBE + .02, y1 = y + 1.62;
    for (let v = 0; v < vueltas; v++) {
      let peor = r - 1e-3, px = 0, pz = 0; const i0 = celda(x - r), i1 = celda(x + r), j0 = celda(z - r), j1 = celda(z + r);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) cada(1, i, j, () => {
        if (Math.max(T[1], T[4], T[7]) < y0 || Math.min(T[1], T[4], T[7]) > y1 || Math.min(T[0], T[3], T[6]) > x + r || Math.max(T[0], T[3], T[6]) < x - r || Math.min(T[2], T[5], T[8]) > z + r || Math.max(T[2], T[5], T[8]) < z - r) return;
        const n = recortar(y0, y1); for (let q = 0; q < n; q++) { const a = q * 3, b = (q + 1) % n * 3, ex = C[b] - C[a], ez = C[b + 2] - C[a + 2], E = ex * ex + ez * ez, t = E ? Math.max(0, Math.min(1, ((x - C[a]) * ex + (z - C[a + 2]) * ez) / E)) : 0, dx = x - C[a] - ex * t, dz = z - C[a + 2] - ez * t, d = Math.hypot(dx, dz); if (d < peor) { peor = d; px = d > 1e-5 ? dx / d : 0; pz = d > 1e-5 ? dz / d : 0; } }
      });
      if (peor >= r - 1e-3) break; x += px * (r - peor); z += pz * (r - peor);
    }
    sal[0] = x; sal[1] = z; return sal;
  }
  // Un paso: avanza, se desliza contra las paredes, sube y baja escalones, y no se tira de los bordes
  function andar(p, dx, dz, puerta = () => false) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .16)), tapado = bajoTecho(p.x, p.z, p.y); dx /= n; dz /= n; let o = p.o, anduvo = false;
    for (let k = 0; k < n; k++) {
      let ok = false;
      for (const [a, b] of [[dx, dz], [dx, 0], [0, dz]]) {
        if (!a && !b) continue; let x = p.x + a, z = p.z + b; if (!puerta(x, z, p.y)) { [x, z] = empujar(x, z, p.y); if (Math.hypot(x - p.x, z - p.z) > .4) continue; }
        const f = piso(x, z, p.y) ?? junto(x, z, p.y); if (!f || !tapado && bajoTecho(x, z, f.y)) continue;
        if ((x - p.x) * dx + (z - p.z) * dz < -1e-4) continue; p.x = x; p.z = z; p.y = f.y; o = f.o; ok = true; break;
      }
      if (!ok) break; anduvo = true;
    }
    p.o = o; return anduvo;
  }
  // Si desde un punto se ve el otro; los vidrios y los alambrados dejan ver
  function ve(ax, ay, az, bx, by, bz) {
    const dx = bx - ax, dy = by - ay, dz = bz - az; let si = true;
    for (let j = celda(Math.min(az, bz)); j <= celda(Math.max(az, bz)); j++) for (let i = celda(Math.min(ax, bx)); i <= celda(Math.max(ax, bx)); i++) for (const c of [0, 1]) cada(c, i, j, p => {
      if (!si || p.claro) return; const ex = T[3] - T[0], ey = T[4] - T[1], ez = T[5] - T[2], fx = T[6] - T[0], fy = T[7] - T[1], fz = T[8] - T[2], hx = dy * fz - dz * fy, hy = dz * fx - dx * fz, hz = dx * fy - dy * fx, det = ex * hx + ey * hy + ez * hz; if (Math.abs(det) < 1e-10) return;
      const sx = ax - T[0], sy = ay - T[1], sz = az - T[2], u = (sx * hx + sy * hy + sz * hz) / det; if (u < 0 || u > 1) return; const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, v = (dx * qx + dy * qy + dz * qz) / det; if (v < 0 || u + v > 1) return; const t = (fx * qx + fy * qy + fz * qz) / det; if (t > .001 && t < .999) si = false;
    });
    return si;
  }
  return { piso, empujar, andar, ve, bajoTecho, total };
}
