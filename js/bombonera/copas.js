// Las copas del museo, modeladas a mano y a ojo, y lo que se dibuja en sus pantallas y murales.
// La gente de los murales es genérica: no es el retrato de nadie ni copia una foto.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lienzo } from './planta.js';
import { DORADO, PLATA, bola, caja, cil, escudo, figura, hueso } from './interior.js';

// Un azar propio, para no correrle la suerte al resto del modelo
export const dado = s => () => (s = s * 16807 % 2147483647) / 2147483647;

// ---------- Copas ----------
const torno = (p, n = 36) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n);
const junta = l => mergeGeometries(l.map(g => g.index ? g.toNonIndexed() : g));
const tubo = (p, r, n = 22) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q))), n, r, 8);
const vuelta = (n, f) => Array.from({ length: n }, (_, i) => f().rotateY(i * Math.PI * 2 / n));
const aro = (R, r, y) => new THREE.TorusGeometry(R, r, 8, 40).rotateX(Math.PI / 2).translate(0, y, 0);
const pelota = (r, y) => new THREE.SphereGeometry(r, 36, 24).translate(0, y, 0);
const MADERA = { color: '#5a2f17', rugoso: .3 }, NEGRA = { color: '#0c0d10', rugoso: .18 }, VIEJO = { color: '#b98b35', metal: 1, rugoso: .36 };
// Los gajos: cada punto, según cuál de los 32 centros le queda más cerca
let gajos; const cuero = () => gajos ??= lienzo(256, 128, (c, w, h) => {
  const f = (1 + Math.sqrt(5)) / 2, u = v => { const l = Math.hypot(...v); return v.map(q => q / l); }, P = [], H = [];
  for (const a of [-1, 1]) for (const b of [-f, f]) P.push(u([0, a, b]), u([a, b, 0]), u([b, 0, a]));
  for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const d of [-1, 1]) H.push(u([a, b, d])); H.push(u([0, a / f, b * f]), u([a / f, b * f, 0]), u([b * f, 0, a / f])); }
  const im = c.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const t = (j + .5) / h * Math.PI, g = (i + .5) / w * Math.PI * 2, v = [-Math.cos(g) * Math.sin(t), Math.cos(t), Math.sin(g) * Math.sin(t)]; let a = -9, b = -9, p = false;
    for (const [L, k] of [[P, -.028], [H, 0]]) for (const q of L) { const d = q[0] * v[0] + q[1] * v[1] + q[2] * v[2] + k; if (d > a) { b = a; a = d; p = k < 0; } else if (d > b) b = d; }
    const s = a - b < .02 ? 120 : p ? 214 : 255; im.data.set([s, s, s, 255], (j * w + i) * 4);
  }
  c.putImageData(im, 0, 0);
});
const caballo = (x, s) => [hueso([x, .23, -.13], [x, .25, .1], .055, .06), hueso([x, .27, .1], [x, .42, .19], .045, .03), hueso([x, .42, .17], [x, .37, .28], .032, .018), hueso([x, .25, -.15], [x, .13, -.25], .02, .008), ...[-1, 1].flatMap(e => [hueso([x + e * .03, .22, -.12], [x + e * .03, .1, -.16], .024, .014), hueso([x + e * .03, .1, -.16], [x + e * .03, 0, -.13], .013, .012), hueso([x + e * .03, .22, .1], [x + e * .03, .15 + e * s * .04, .21], .022, .013), hueso([x + e * .03, .15 + e * s * .04, .21], [x + e * .03, .04 + e * s * .05, .19], .012, .012)])];
const HECHAS = {}, COPAS = {
  // Taza de plata con tres asas y un jugador arriba, sobre un pie ancho de madera con chapitas
  libertadores: () => [
    [junta([cil(.21, .225, .05, 0, .025, 0, 40), cil(.175, .2, .17, 0, .135, 0, 40), cil(.15, .17, .15, 0, .295, 0, 40), cil(.12, .15, .05, 0, .395, 0, 40)]), MADERA],
    [junta([...vuelta(14, () => caja(.05, .045, .008, 0, .1, .196)), ...vuelta(14, () => caja(.05, .045, .008, 0, .17, .187)), ...vuelta(12, () => caja(.05, .045, .008, 0, .28, .166)), aro(.2, .006, .055), aro(.172, .005, .222)]), PLATA],
    [junta([torno([[0, .42], [.115, .42], [.11, .44], [.05, .47], [.032, .53], [.045, .57], [.1, .62], [.145, .7], [.155, .79], [.135, .85], [.165, .89], [.168, .905], [.12, .93], [.06, .96], [.03, .985], [0, .99]]), aro(.15, .007, .74), aro(.036, .012, .53), ...vuelta(3, () => tubo([[.06, .58, 0], [.17, .62, 0], [.225, .73, 0], [.21, .84, 0], [.15, .87, 0]], .011)), pelota(.045, 1.02)]), PLATA],
    [figura('corre').scale(.09, .09, .09).translate(0, 1.055, 0), DORADO],
  ],
  // La pelota de plata sobre una columna abierta
  intercontinental: () => [
    [junta([cil(.2, .22, .07, 0, .035, 0, 40), cil(.16, .19, .13, 0, .135, 0, 40)]), MADERA],
    [junta([aro(.2, .008, .075), aro(.162, .008, .2), torno([[0, .2], [.13, .2], [.12, .225], [.045, .25], [.028, .34], [.026, .48], [.05, .55], [.09, .58], [0, .58]]), ...vuelta(4, () => tubo([[.12, .22, 0], [.06, .32, 0], [.05, .44, 0], [.11, .56, 0], [.15, .64, 0]], .011)), aro(.152, .009, .7)]), DORADO],
    [pelota(.142, .7), { ...PLATA, cuero: true }],
  ],
  // Tres patas curvas que sostienen la pelota, sobre un pie negro
  sudamericana: () => [
    [junta([cil(.23, .245, .07, 0, .035, 0, 40), cil(.19, .22, .13, 0, .135, 0, 40), cil(.165, .185, .06, 0, .23, 0, 40)]), NEGRA],
    [junta([aro(.221, .006, .073), ...vuelta(16, () => caja(.05, .06, .008, 0, .135, .206)), ...vuelta(3, () => tubo([[.14, .26, 0], [.09, .36, .03], [.035, .47, .02], [.07, .59, -.02], [.155, .7, 0], [.165, .78, 0]], .019)), torno([[0, .26], [.15, .26], [.145, .275], [0, .28]]), aro(.168, .012, .78)]), PLATA],
    [pelota(.155, .78), { ...PLATA, cuero: true }],
  ],
  // Dos alas que se abren hasta la pelota dorada
  recopa: () => [
    [junta([cil(.19, .21, .14, 0, .07, 0, 40), cil(.14, .17, .06, 0, .17, 0, 40)]), NEGRA],
    [junta([torno([[0, .2], [.12, .2], [.05, .25], [.032, .36], [.035, .5], [.085, .6], [0, .6]]), ...vuelta(6, () => tubo([[.09, .21, 0], [.13, .36, .03], [.08, .5, .05], [.12, .62, .02], [.17, .72, 0]], .009)), aro(.196, .006, .14)]), PLATA],
    [pelota(.13, .7), { ...DORADO, cuero: true }],
  ],
  // El copón de dos asas de los torneos de acá
  torneo: () => [
    [junta([cil(.13, .145, .05, 0, .025, 0, 32), cil(.1, .125, .08, 0, .09, 0, 32)]), NEGRA],
    [junta([torno([[0, .13], [.085, .13], [.08, .145], [.035, .17], [.024, .23], [.04, .27], [.09, .31], [.125, .39], [.135, .48], [.12, .53], [.145, .56], [.147, .57], [.1, .59], [.045, .62], [.02, .65], [.026, .67], [0, .685]]), aro(.131, .005, .42), ...vuelta(2, () => tubo([[.1, .34, 0], [.18, .36, 0], [.235, .45, 0], [.21, .55, 0], [.15, .575, 0], [.13, .54, 0]], .011))]), PLATA],
  ],
  // Un trofeo de otra época: el carro y sus dos caballos
  carro: () => [
    [junta([caja(.5, .06, .78, 0, .03, 0), caja(.42, .07, .7, 0, .095, 0)]), NEGRA],
    [junta([...caballo(-.08, 1), ...caballo(.08, -1)]).translate(0, .13, .14), VIEJO],
    [junta([caja(.2, .12, .02, 0, .3, -.12), caja(.02, .1, .17, -.1, .29, -.2), caja(.02, .1, .17, .1, .29, -.2), caja(.2, .015, .19, 0, .24, -.2), hueso([0, .24, -.12], [0, .33, .12], .008), ...[-.125, .125].flatMap(x => [new THREE.TorusGeometry(.085, .011, 8, 28).rotateY(Math.PI / 2).translate(x, .225, -.2), ...[0, 1, 2].map(i => caja(.006, .16, .008).rotateX(i * Math.PI / 3).translate(x, .225, -.2))]), figura('saluda').scale(.17, .17, .17).translate(0, .25, -.2)]), VIEJO],
  ],
  // Un par de botines de cuero
  botines: () => [
    [junta([-.09, .09].flatMap(x => [new THREE.SphereGeometry(.05, 18, 12).scale(.9, .75, 2.2).translate(x, .055, .04), hueso([x, .05, -.07], [x, .14, -.085], .046, .043, 16), new THREE.SphereGeometry(.048, 16, 10).scale(.95, .9, 1.1).translate(x, .05, -.075)])), { color: '#4b2a17', rugoso: .45 }],
    [junta([-.09, .09].flatMap(x => [caja(.075, .014, .27, x, .012, .015), ...[-.06, .02, .1].map(z => caja(.05, .008, .012, x, .1 - (z + .06) * .12, z))])), { color: '#1c120c', rugoso: .6 }],
  ],
};
// mas: para cambiarle el metal a todas sus partes
export function ponerCopa(a, cual, lista, mas) { for (const [g, { cuero: c, ...op }] of HECHAS[cual] ??= COPAS[cual]()) a.poner(g, lista, { ...op, emite: op.metal ? .06 : .04, pulido: !!op.metal, ...(c && { mapa: cuero() }), ...(op.metal && mas) }); }

// ---------- Dibujos ----------
// La tribuna llena: filas de gente de espaldas o de frente, brazos arriba, y las cintas que bajan
export function hinchada(c, x, y, w, h, { semilla = 7, desde = .3, tam = .15, cintas = 0, filas = 9, fondo = ['#07102e', '#1d49b4'], luz = 1 } = {}) {
  const r = dado(semilla); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, fondo[0]); g.addColorStop(desde + .15, fondo[1]); g.addColorStop(1, fondo[0]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 5; i++) { const X = r() * w, R = h * (.3 + r() * .4), q = c.createRadialGradient(X, h * desde, 0, X, h * desde, R); q.addColorStop(0, `rgba(${r() < .5 ? '255,214,120' : '150,190,255'},.4)`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }
  c.lineCap = 'round'; const PIEL = ['#c99a76', '#a87350', '#e0b492', '#7c5238'], ROPA = ['#16389a', '#f0b823', '#16389a', '#0e2460', '#e8ebf2', '#f0b823'];
  for (let j = 0; j < filas; j++) {
    const k = j / (filas - 1), e = h * tam * (.42 + .58 * k), Y = h * (desde + (1.06 - desde) * k);
    for (let X = -r() * e; X < w + e; X += e * (.62 + r() * .25)) {
      const y0 = Y + (r() - .5) * e * .3, p = PIEL[Math.floor(r() * 4)], t = ROPA[Math.floor(r() * 6)]; c.strokeStyle = p; c.lineWidth = e * .13;
      if (r() < .5) for (const s of [-1, 1]) if (r() < .85) { c.beginPath(); c.moveTo(X + s * e * .3, y0 + e * .1); c.lineTo(X + s * e * (.38 + r() * .15), y0 - e * (.3 + r() * .2)); c.lineTo(X + s * e * (.2 + r() * .35), y0 - e * (.8 + r() * .3)); c.stroke(); }
      c.fillStyle = t; c.beginPath(); c.moveTo(X - e * .42, y0 + e); c.quadraticCurveTo(X - e * .46, y0, X, y0 - e * .08); c.quadraticCurveTo(X + e * .46, y0, X + e * .42, y0 + e); c.fill(); if (t === '#16389a') { c.fillStyle = '#f0b823'; c.fillRect(X - e * .4, y0 + e * .28, e * .8, e * .22); }
      c.fillStyle = p; c.beginPath(); c.ellipse(X, y0 - e * .25, e * .17, e * .22, 0, 0, 7); c.fill(); c.fillStyle = r() < .3 ? '#1b3f96' : '#1d1512'; c.beginPath(); c.ellipse(X, y0 - e * .32, e * .185, e * .17, 0, Math.PI, 0); c.fill();
    }
    c.fillStyle = `rgba(6,14,44,${.34 * (1 - k)})`; c.fillRect(0, 0, w, Y + e);
  }
  for (let i = 0; i < cintas; i++) { const X = w * (i + r() * .7) / cintas, d = (r() - .5) * w * .1, a = h * .045, l = h * (.45 + r() * .4); c.fillStyle = i % 2 ? '#f3bd2c' : '#1f4fc4'; c.globalAlpha = .95; c.beginPath(); c.moveTo(X, -4); c.bezierCurveTo(X + d, l * .35, X - d, l * .65, X + d * .4, l); c.lineTo(X + d * .4 + a, l - a * .5); c.bezierCurveTo(X - d + a, l * .65, X + d + a, l * .35, X + a, -4); c.fill(); }
  c.globalAlpha = 1; if (luz < 1) { c.fillStyle = `rgba(0,0,10,${1 - luz})`; c.fillRect(0, 0, w, h); } c.restore();
}
const LETRA = (p, t) => `${p} ${t}px Anybody,'Arial Black',sans-serif`;
// El fondo de las camisetas campeonas: un paño por año
export const paños = (anios, w = 4096, h = 760) => lienzo(w, h, c => {
  const a = w / anios.length; c.fillStyle = '#05070f'; c.fillRect(0, 0, w, h);
  anios.forEach((t, i) => { const x = i * a + 10, b = a - 20; hinchada(c, x, 10, b, h - 20, { semilla: 91 + i * 37, desde: .42, tam: .13, filas: 9, cintas: i % 2 ? 0 : 5, fondo: i % 2 ? ['#3a2503', '#e0a21d'] : ['#07102e', '#1d49b4'], luz: .5 }); const g = c.createLinearGradient(0, 0, 0, h * .5); g.addColorStop(0, 'rgba(4,8,26,.85)'); g.addColorStop(1, 'rgba(4,8,26,0)'); c.fillStyle = g; c.fillRect(x, 10, b, h * .5); c.fillStyle = i % 2 ? '#fff4d6' : '#f3bd2c'; c.font = LETRA(900, 150); c.textAlign = 'center'; c.fillText(t, x + b / 2, 168, b - 50); });
});
// La tira de pantallas de la sala de las copas
export const tira = (w = 4096, h = 280) => lienzo(w, h, c => {
  const n = 8, a = w / n; for (let i = 0; i < n; i++) { const x = i * a; if (i === 2 || i === 5) { c.fillStyle = '#1238a0'; c.fillRect(x, 0, a, h); c.fillStyle = '#f3bd2c'; c.fillRect(x, h * .36, a, h * .28); c.save(); escudo(c, x + a / 2, h / 2, h * .82); c.restore(); } else hinchada(c, x, 0, a, h, { semilla: 300 + i * 53, desde: .2, tam: .34, filas: 6, cintas: 4 }); }
  c.fillStyle = 'rgba(4,8,30,.55)'; for (const [i, t] of [[0, 'LA 12'], [3.5, 'LA MITAD MÁS UNO'], [7, 'LA BOCA']]) { const x = (i + .5) * a, b = t.length > 8 ? a * 1.9 : a * .8; c.fillStyle = 'rgba(4,8,30,.6)'; c.fillRect(x - b / 2, h * .3, b, h * .4); c.fillStyle = '#fff'; c.font = LETRA(900, h * .3); c.textAlign = 'center'; c.fillText(t, x, h * .61, b * .92); }
  c.fillStyle = '#02040c'; for (let i = 1; i < n * 2; i++) c.fillRect(i * a / 2 - 2, 0, 4, h);
});
// La pared de pantallas del pasillo: un damero desparejo de años, escudos, pelotas y tribuna
export const mosaico = (w = 4096, h = 800) => lienzo(w, h, c => {
  const r = dado(1905), F = 4, C = 21, u = w / C, v = h / F, libre = Array.from({ length: F }, () => Array(C).fill(true)), anios = ['1905', '1913', '1925', '1940', '1954', '1962', '1977', '1981', '2000', '2003', '2007']; let k = 0, q = 0; c.fillStyle = '#02040a'; c.fillRect(0, 0, w, h);
  for (let j = 0; j < F; j++) for (let i = 0; i < C; i++) {
    if (!libre[j][i]) continue; const cabe = (a, b) => i + a <= C && j + b <= F && libre.slice(j, j + b).every(f => f.slice(i, i + a).every(Boolean)), op = [[3, 2], [2, 2], [2, 1], [1, 2], [1, 1]].filter(([a, b]) => cabe(a, b)), [a, b] = op[Math.floor(r() * r() * op.length)]; for (let y = j; y < j + b; y++) for (let x = i; x < i + a; x++) libre[y][x] = false;
    const x = i * u + 5, y = j * v + 5, W = a * u - 10, H = b * v - 10, m = k++ % 5, g = c.createRadialGradient(x + W / 2, y + H / 2, 0, x + W / 2, y + H / 2, W * .7);
    if (m === 0 || a === 3) hinchada(c, x, y, W, H, { semilla: 700 + k * 31, desde: .25, tam: b > 1 ? .13 : .2, filas: b > 1 ? 9 : 6, cintas: 4, luz: .85 });
    else if (m === 1 || m === 3 && a > 1) { g.addColorStop(0, '#2c63e6'); g.addColorStop(1, '#081a5c'); c.fillStyle = g; c.fillRect(x, y, W, H); c.fillStyle = k % 2 ? '#fff' : '#f3bd2c'; c.font = LETRA(900, Math.min(H * .6, W * .42)); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(anios[q++ % anios.length], x + W / 2, y + H * .53, W * .9); c.textBaseline = 'alphabetic'; }
    else if (m === 2) { g.addColorStop(0, '#7fb0ff'); g.addColorStop(.5, '#1c4bd0'); g.addColorStop(1, '#06123f'); c.fillStyle = g; c.fillRect(x, y, W, H); escudo(c, x + W / 2, y + H / 2, Math.min(H * .8, W * .9)); }
    else { c.fillStyle = '#123a9c'; c.fillRect(x, y, W, H); c.fillStyle = '#f3bd2c'; c.fillRect(x, y + H * .36, W, H * .28); }
    c.strokeStyle = 'rgba(120,170,255,.55)'; c.lineWidth = 3; c.strokeRect(x, y, W, H);
  }
});
export const brillo = (centro = '#5b93ff', borde = '#04103f', w = 256, h = 256) => lienzo(w, h, c => { const g = c.createRadialGradient(w / 2, h * .55, 0, w / 2, h * .55, Math.hypot(w, h) * .55); g.addColorStop(0, centro); g.addColorStop(1, borde); c.fillStyle = g; c.fillRect(0, 0, w, h); });
// Letras paradas, para el canto de los vidrios
export const parada = (texto, color = '#f4f6fb') => lienzo(128, 1024, (c, w, h) => { c.clearRect(0, 0, w, h); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.fillStyle = color; c.font = LETRA(800, 74); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texto, 0, 4, h * .96); });
export const plato = () => lienzo(512, 512, c => { c.clearRect(0, 0, 512, 512); const g = c.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, '#f4f6f8'); g.addColorStop(.45, '#aeb5bd'); g.addColorStop(.6, '#e6eaee'); g.addColorStop(1, '#8b939c'); c.fillStyle = g; c.beginPath(); c.arc(256, 256, 252, 0, 7); c.fill(); c.strokeStyle = '#6c747d'; c.lineWidth = 5; for (const r of [226, 214]) { c.beginPath(); c.arc(256, 256, r, 0, 7); c.stroke(); } c.fillStyle = '#39414b'; c.textAlign = 'center'; c.font = LETRA(800, 62); c.fillText('CAMPEÓN', 256, 240, 360); c.font = LETRA(900, 116); c.fillText('2007', 256, 352, 360); });
export const palmares = (filas, w = 2048, h = 900) => lienzo(w, h, c => { c.fillStyle = '#0a1740'; c.fillRect(0, 0, w, h); c.fillStyle = '#f3bd2c'; c.fillRect(0, 0, w, 14); c.font = LETRA(900, 84); c.fillText('COPAS INTERNACIONALES', 60, 130, w - 120); filas.forEach(([n, a], i) => { const y = 250 + i * 132; c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(60, y + 36, w - 120, 3); c.fillStyle = '#fff'; c.font = LETRA(800, 62); c.textAlign = 'left'; c.fillText(n, 60, y, 820); c.fillStyle = '#f3bd2c'; c.textAlign = 'right'; c.fillText(a, w - 60, y, 1040); }); c.textAlign = 'left'; });
