// El ropero del museo: los marcos de la pared y las camisetas, que son las de la sección Camisetas del sitio.
// Los marcos están siempre; la ropa se baja recién cuando alguien se acerca.
import * as THREE from 'three';
import { aMundo } from './interior.js';

// ---------- Marcos ----------
// Perfil de la varilla, de afuera hacia adentro: [ancho, alto]. En los dorados, el relieve va tallado.
const VARILLA = {
  oro: { p: [[0, 0], [0, .045], [.014, .07], [.04, .085, .02], [.062, .066, .014], [.082, .05], [.098, .064], [.112, .056], [.128, .024]], op: { color: '#cf9a3c', metal: .85, rugoso: .34 } },
  caoba: { p: [[0, 0], [0, .05], [.02, .062], [.06, .05], [.078, .032], [.09, .038], [.1, .024]], op: { color: '#5b2214', rugoso: .24 } },
  negro: { p: [[0, 0], [0, .05], [.05, .05], [.056, .024]], op: { color: '#15130f', rugoso: .3 } },
};
// Los puntos de un contorno metido d para adentro, por tramos: cuatro lados, o una sola vuelta si es ovalado
function tramos(w, h, oval, d, fino) {
  const a = w / 2 - d, b = h / 2 - d; if (oval) return [Array.from({ length: 89 }, (_, i) => { const g = i / 88 * Math.PI * 2; return [Math.cos(g) * a, Math.sin(g) * b, g * (w + h) / 4]; })];
  const e = [[-a, -b], [a, -b], [a, b], [-a, b]]; return e.map((p, i) => { const q = e[(i + 1) % 4], l = i % 2 ? h : w, n = fino ? Math.ceil(l / .035) : 1; return Array.from({ length: n + 1 }, (_, k) => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n, l * k / n]); });
}
export class Salon {
  constructor(a) { this.a = a; this.m = {}; this.telas = { p: [], n: [], i: [] }; this.ropa = []; }
  // Un cuadro en una pared (F), centrado en x, y, con n camisetas
  cuadro(F, x, y, w, h, n, estilo, oval = false) {
    const { p: perfil } = VARILLA[estilo], g = this.m[estilo] ??= { p: [], i: [] }, V = (q, z) => aMundo(F, [x + q[0], y + q[1], z]);
    const aros = perfil.map(([d]) => tramos(w, h, oval, d, estilo === 'oro'));
    for (let t = 0; t < aros[0].length; t++) { const base = g.p.length / 3, m = aros[0][t].length; aros.forEach((r, k) => r[t].forEach(q => g.p.push(...V(q, perfil[k][1] + (perfil[k][2] ?? 0) * Math.sin(q[2] * 62))))); for (let k = 0; k < aros.length - 1; k++) for (let i = 0; i < m - 1; i++) { const o = base + k * m + i; g.i.push(o, o + 1, o + m, o + 1, o + m + 1, o + m); } }
    const T = this.telas, b = T.p.length / 3, d = perfil.at(-1)[0] - .01, borde = tramos(w, h, oval, d).flat(); T.p.push(...V([0, 0], .02)); for (const q of borde) T.p.push(...V(q, .02)); for (let i = 0; i <= borde.length; i++) T.n.push(F.nx, 0, F.nz); for (let i = 1; i < borde.length; i++) T.i.push(b, b + i, b + i + 1);
    const W = w - 2 * d, H = h - 2 * d;
    if (oval) { const s = Math.min(W * (n > 1 ? .68 : .84), H * .8); for (let i = 0; i < n; i++) this.ropa.push({ F, x: x + (i - (n - 1) / 2) * W * .3, y: y + (n > 1 ? (.5 - i) * H * .07 : 0), z: .034 + i * .012, s }); }
    else { const paso = W / n, s = Math.min(H * .98, paso * (n > 1 ? 1.12 : 1)); for (let i = 0; i < n; i++) this.ropa.push({ F, x: x + (i - (n - 1) / 2) * (n > 1 ? Math.min(paso, s * .92) : 0), y, z: .034 + i % 2 * .012, s }); }
  }
  cerrar() {
    const malla = (p, i, n, op) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(i); if (n) g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); else g.computeVertexNormals(); const o = new THREE.Mesh(g, this.a.mat(op)); o.userData.noChoca = o.userData.pasa = true; this.a.grupo.add(o); };
    for (const [k, g] of Object.entries(this.m)) malla(g.p, g.i, null, VARILLA[k].op); malla(this.telas.p, this.telas.i, this.telas.n, { color: '#cdbb97', rugoso: .95 });
  }
}

// ---------- Las camisetas ----------
const FOTOS = new URL('../../fotos/camisetas/', import.meta.url), respiro = () => new Promise(r => setTimeout(r));
const textura = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
// Las de los cuadros: planchas de 36, para que toda la pared salga en pocas pasadas
const N = 6, CELDA = 341;
export async function colgar(salon, avisar) {
  const { CAMISETAS } = await import('../camisetas/catalogo.js'), total = salon.ropa.length, titular = CAMISETAS.filter(c => c.tipo === 'titular'), otras = CAMISETAS.filter(c => c.tipo !== 'titular'), faltan = Math.max(0, total - titular.length);
  const elegidas = [...titular, ...Array.from({ length: faltan }, (_, i) => otras[Math.floor(i * otras.length / faltan)])].sort((a, b) => a.orden - b.orden);
  await Promise.all(Array.from({ length: Math.ceil(total / (N * N)) }, async (_, k) => {
    const l = salon.ropa.slice(k * N * N, (k + 1) * N * N), c = document.createElement('canvas'); c.width = c.height = N * CELDA; const g = c.getContext('2d'), p = [], n = [], u = [], ix = [];
    await Promise.all(l.map(async ({ F, x, y, z, s }, i) => {
      const id = elegidas[(k * N * N + i) % elegidas.length].id, im = new Image(); im.src = new URL(id + '-chica.webp', FOTOS); try { await im.decode(); } catch { return console.error('Sin la camiseta', id); }
      const cx = i % N, cy = Math.floor(i / N), b = p.length / 3, m = s / 2; g.drawImage(im, cx * CELDA + 2, cy * CELDA + 2, CELDA - 4, CELDA - 4);
      for (const [dx, dy, a, e] of [[-m, -m, 0, 1], [m, -m, 1, 1], [m, m, 1, 0], [-m, m, 0, 0]]) { p.push(...aMundo(F, [x + dx, y + dy, z])); n.push(F.nx, 0, F.nz); u.push((cx + a) / N, 1 - (cy + e) / N); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }));
    const geo = new THREE.BufferGeometry(); for (const [q, v, t] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2]]) geo.setAttribute(q, new THREE.Float32BufferAttribute(v, t)); geo.setIndex(ix);
    const o = new THREE.Mesh(geo, salon.a.mat({ mapa: textura(c), rugoso: .85, emite: .1, fundido: true })); o.userData.pasa = true; salon.a.grupo.add(o); avisar();
  }));
}
// Las de los maniquíes: la malla cosida de verdad, con la tela pintada de los dos lados.
// lista: [{ a, id, x, y, z, giro }], con y en lo más alto del hombro
export async function vestir(lista, avisar) {
  const [{ cargarLetras, estampar }, { cargarMolde }, { CAMISETAS }] = await Promise.all(['estampa', 'tela', 'catalogo'].map(f => import(`../camisetas/${f}.js`))); await cargarLetras();
  for (const { a, id, x, y, z, giro } of lista) try {
    const cam = CAMISETAS.find(c => c.id === id), molde = await cargarMolde(cam.molde), e = estampar(cam, { res: 11, resAtras: 6 }), f = e.frente, h = f.height, b = e.atras, W = f.width, H = h + b.height + 132;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(f, 0, 0); g.drawImage(b, 0, h); if (e.solapa) g.drawImage(e.solapa, 0, H - 128, W, 128);
    const M = molde.geo.attributes, uv = new Float32Array(molde.v * 2), k = e.caja;
    for (let i = 0; i < molde.v; i++) { let s = molde.uv[i * 2], t = molde.uv[i * 2 + 1]; if (molde.parte[i] > 1.5) t = H - 126 + t * 124; else { s = (s - k.x) / k.w; t = (t - k.y) / k.h; if (molde.parte[i] < .5) t *= h; else { s *= b.width / W; t = h + t * b.height; } } uv[i * 2] = s; uv[i * 2 + 1] = 1 - t / H; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', M.position); geo.setAttribute('normal', M.normal); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(molde.geo.index); if (e.sinSolapa && molde.solapa) geo.setDrawRange(0, geo.index.count - 240 * 26 * 6);
    const o = new THREE.Mesh(geo, a.mat({ mapa: textura(c), rugoso: .72 })); o.scale.setScalar(.01); o.position.set(x, y, z); o.rotation.y = giro; o.userData.pasa = true; a.grupo.add(o); avisar(); await respiro();
  } catch (err) { console.error('Sin la camiseta', id, err); }
}
