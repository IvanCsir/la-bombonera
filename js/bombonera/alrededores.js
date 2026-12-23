// Lo que está pegado al estadio, visto desde el aire: el galpón de ladrillo, las piletas, la cancha auxiliar, el
// estacionamiento y, del otro lado de las vías, los galpones blancos. Lugares de OpenStreetMap; colores de una foto aérea.
const CHAPA = [['#c9ccca', '#e9edee'], ['#b4b6b2', '#d8dcdc'], ['#8e4a38', '#d9dfe2'], ['#a7a9a6', '#cfd4d4'], ['#9a6a58', '#d9dfe2'], ['#bfc3c2', '#e4e8e8']];
// Techos con forma propia, por dónde está el edificio: [x, z, naves, color, chapa translúcida, alza, a lo ancho]
const TECHOS = [
  [-140, -87, { n: 4, color: '#8b4636', claro: '#dfe7eb', alza: 2.6, h: 8, cruz: 'x', ladrillo: true }],
  [-47, 150, { n: 3, color: '#cdd1d0', claro: '#f1f4f5', alza: 1.6, h: 7.5 }],
  [-70, 142, { n: 1, color: '#a9aba7', claro: '#c5cacb', alza: 1.2, h: 6 }],
  [-79, 213, { n: 1, color: '#c3ced3', claro: '#dbe4e8', alza: 6.5, h: 6.5, arco: true }],
  [-179.5, 128.8, { n: 1, color: '#a4bfd0', claro: '#c3d6e0', alza: 1.4, h: 4.5 }],
];
export function naveDe(p, area, cx, cz) {
  let L = 0, t = null; p.forEach((a, i) => { const b = p[(i + 1) % p.length], w = a.distanceTo(b); if (w > L) { L = w; t = [(b.x - a.x) / w, (b.y - a.y) / w]; } });
  const caja = ([tx, tz]) => { const a = p.map(q => q.x * tx + q.y * tz), b = p.map(q => -q.x * tz + q.y * tx), a0 = Math.min(...a), a1 = Math.max(...a), b0 = Math.min(...b), b1 = Math.max(...b), m = (a0 + a1) / 2, k = (b0 + b1) / 2; return { F: { x: m * tx - k * tz, z: m * tz + k * tx, tx, tz, nx: -tz, nz: tx }, A: (a1 - a0) / 2, B: (b1 - b0) / 2 }; };
  let c = caja(t); const fijo = TECHOS.find(([x, z]) => Math.hypot(x - c.F.x, z - c.F.z) < 9)?.[2]; if (!fijo && (area < 320 || area / (4 * c.A * c.B) < .86)) return null; // las plantas con recovecos llevan terraza
  const s = fijo ?? {}, k = Math.abs(Math.round(cx * 7 + cz * 13)) % CHAPA.length; if (s.cruz === 'x' ? Math.abs(c.F.tx) < .7 : c.A > c.B) c = caja([-t[1], t[0]]); // las naves corren a lo largo
  return { ...c, n: Math.max(1, Math.round(c.A * 2 / 15)), color: CHAPA[k][0], claro: CHAPA[k][1], alza: 1.7, ...s };
}
// Techo de chapa a dos aguas (o abovedado), con sus paños translúcidos
export function techar(obra, { F, A, B, n, color, claro, alza, arco }, h) {
  obra.en(F); const w = 2 * A / n, R = arco ? 12 : 2;
  for (let i = 0; i < n; i++) {
    const x = -A + i * w, y = f => h + alza * (arco ? Math.sin(f * Math.PI) : 1 - Math.abs(2 * f - 1));
    for (let k = 0; k < R; k++) { const a = k / R, b = (k + 1) / R, X = f => x + f * w; obra.cuad('chapa', [X(a), y(a), B], [X(b), y(b), B], [X(b), y(b), -B], [X(a), y(a), -B], color); obra.cuad('muro', [X(a), h - .1, B], [X(b), h - .1, B], [X(b), y(b), B], [X(a), y(a), B], '#b9b4a9'); obra.cuad('muro', [X(b), h - .1, -B], [X(a), h - .1, -B], [X(a), y(a), -B], [X(b), y(b), -B], '#b9b4a9'); }
    if (arco) for (let z = -B + 5; z < B - 3; z += 9) for (let k = 2; k < R - 2; k++) { const a = k / R, b = (k + 1) / R, X = f => x + f * w; obra.cuad('liso', [X(a), y(a) + .06, z + 1.2], [X(b), y(b) + .06, z + 1.2], [X(b), y(b) + .06, z], [X(a), y(a) + .06, z], claro); }
    else { const a = .1, b = .36, X = f => x + f * w; for (let z = -B + 1.5; z < B - 4; z += 7.5) obra.cuad('liso', [X(a), y(a) + .06, z + 6.4], [X(b), y(b) + .06, z + 6.4], [X(b), y(b) + .06, z], [X(a), y(a) + .06, z], claro); }
  }
}

export function rodear(obra, d, { capa, poligonos, cintas, hierba, losas }) {
  // el predio del club, contra la Natalio Pescia: cemento, césped, piletas y el estacionamiento
  capa(poligonos([[-214, -44, -97, -44, -99, 50, -88, 66, -66, 77, -126, 78, -214, 57]]), '#8d8c87', 4.8, losas);
  capa(poligonos([[-186, -3, -165, -27, -141, -28, -109, 8, -137, 44]]), '#c3c0b6', 6.1, losas);
  capa(poligonos([[-141, -29, -109, -40, -106, -20, -119, -9], [-119, 20, -107, 33, -112, 61, -136, 45], [-204, -40, -166, -38, -188, -6, -205, -14]]), '#5f8a3c', 6.2, hierba);
  const rayas = [], c = Math.cos(.31), s = Math.sin(.31); for (const f of [0, 15.5]) for (let m = 0; m < 62 - f; m += 2.6) { const x = -203 + m * c - f * s + f * .3, z = 24 + m * s + f * c; rayas.push([.12, x + 2.4 * s, z - 2.4 * c, x - 2.4 * s, z + 2.4 * c]); } capa(cintas(rayas, 8, false), '#d9d9d4', 6.3); // las cocheras, vacías
  { // la cancha auxiliar, con el pasto cortado en franjas
    const [a, b, e, f] = [0, 2, 4, 6].map(i => [d.canchas[1][i], d.canchas[1][i + 1]]), P = (u, v) => { const x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, X = f[0] + (e[0] - f[0]) * u, Z = f[1] + (e[1] - f[1]) * u; return [x + (X - x) * v, z + (Z - z) * v]; }, tira = (u0, u1, v0, v1) => [...P(u0, v0), ...P(u1, v0), ...P(u1, v1), ...P(u0, v1)];
    capa(poligonos([tira(-.05, 1.045, -.07, 1.07)]), '#3f7f33', 8.1, hierba); capa(poligonos(Array.from({ length: 9 }, (_, i) => tira(i / 9, (i + .5) / 9, 0, 1))), '#549a42', 8.2, hierba);
    const l = [[.16, ...tira(0, 1, 0, 1), ...P(0, 0)], [.16, ...P(.5, 0), ...P(.5, 1)], [.16, ...Array.from({ length: 33 }, (_, i) => P(.5 + Math.cos(i * Math.PI / 16) * 9.15 / 106, .5 + Math.sin(i * Math.PI / 16) * 9.15 / 69)).flat()]]; for (const q of [0, 1]) for (const [u, v] of [[16.5 / 106, 20.2 / 69], [5.5 / 106, 9.2 / 69]]) l.push([.16, ...P(q, .5 - v), ...P(q ? 1 - u : u, .5 - v), ...P(q ? 1 - u : u, .5 + v), ...P(q, .5 + v)]); capa(cintas(l, 8, false), '#eceee8', 8.3);
  }
  const suelto = { x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1 }, recta = (x0, z0, x1, z1) => { const w = Math.hypot(x1 - x0, z1 - z0), tx = (x1 - x0) / w, tz = (z1 - z0) / w; return [{ x: x0, z: z0, tx, tz, nx: -tz, nz: tx }, w]; };
  for (const [l, alto, color] of [[[-340, 29, -274, 42, -214, 56], 3, '#d8cba6'], [[-214, 57, -126, 77], 1.1, '#e2e0d8']]) for (let i = 0; i < l.length - 2; i += 2) { const [F, w] = recta(l[i], l[i + 1], l[i + 2], l[i + 3]); obra.en(F); obra.bloque('muro', 0, w, 0, alto * .72, -.1, .1, color); if (alto > 2) for (let m = 0; m < w; m += 5) obra.bloque('muro', m - .25, m + .25, 0, alto, -.25, .25, '#e9dfc0'); }
  // del otro lado de las vías: el lote claro con su techo azul largo
  capa(poligonos([[-101, 107, -73, 109, -88, 169, -93, 183, -124, 176]]), '#b7b4ab', 5.2, losas);
  { const [F, w] = recta(-88, 111, -106, 170); obra.en(F); obra.bloque('liso', 0, w, 3.6, 4.1, -3.4, 3.4, '#1f49b0'); for (let m = 1; m < w; m += 6) for (const z of [-3, 3]) obra.bloque('liso', m, m + .16, 0, 3.6, z - .08, z + .08, '#c9ccd0'); }
  obra.en(suelto); capa(poligonos([[-128, 101, -112, 106, -142, 152, -200, 142, -204, 122, -150, 104]]), '#5d6b3f', 5.3, hierba);
}
// Los grupos de árboles que se ven desde arriba: [x, z, tamaño]
export const ARBOLEDAS = [[-118, 7, 1.9], [-117, 29, 1.5], [-201, -36, 1.4], [-193, -34, 1.6], [-184, -36, 1.3], [-175, -35, 1.5], [-198, -26, 1.5], [-189, -25, 1.4], [-180, -26, 1.6], [-200, -16, 1.3], [-191, -14, 1.5], [-168, -37, 1.2], [-206, -44, 1.3], [-131, 107, 1.4], [-139, 113, 1.6], [-133, 120, 1.3], [-144, 122, 1.5], [-138, 130, 1.6], [-147, 133, 1.4], [-141, 141, 1.5], [-151, 143, 1.6], [-158, 137, 1.3], [-155, 148, 1.5], [-164, 146, 1.4], [-198, 126, 1.2], [-206, 132, 1.3], [-210, 118, 1.2], [-222, 124, 1.4], [-236, 112, 1.2], [-251, 104, 1.5], [-263, 109, 1.1], [-281, 96, 1.4], [-298, 101, 1.2], [-317, 90, 1.5], [-339, 95, 1.2], [-352, 84, 1.3], [-371, 89, 1.5], [-396, 80, 1.2]];
