// Albañilería: paredes con huecos de verdad, y lo que va adentro (vidrios, persianas, puertas, portones, vidrieras),
// más marcos, rejas, balcones y molduras. La usan las casas del barrio, las cuadras de enfrente y la fachada del estadio.
import * as THREE from 'three';
import { azar, lienzo } from './planta.js';
import { envejecer } from './materia.js';

export const uno = l => l[Math.floor(azar() * l.length)];
const rep = (w, h, f, lineal) => { const t = lienzo(w, h, f); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (lineal) t.colorSpace = THREE.NoColorSpace; return t; };
// Pinceladas azul y oro, inventadas: para murales y afiches
export function mural(c, x, y, w, h) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const g = c.createLinearGradient(x, y, x + w * .3, y + h), t = uno([['#0e2a6b', '#2a66c4'], ['#e9b93a', '#c77b1e'], ['#1d2b44', '#345f9c'], ['#d9d2bd', '#a9b7c4']]); g.addColorStop(0, t[0]); g.addColorStop(1, t[1]); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const col = uno(['#f1bb2a', '#f6d77a', '#12337f', '#1e55bd', '#e9e4d3', '#7fb0dc', '#0a1c49', '#c4562c']), X = x + azar() * w, Y = y + azar() * h, a = -.9 + azar() * 1.8, l = h * (.25 + azar() * .8), an = h * (.03 + azar() * .1), cu = (azar() - .5) * l;
    for (let k = 0; k < 16; k++) { const o = (k / 15 - .5) * an; c.globalAlpha = .25 + azar() * .6; c.strokeStyle = col; c.lineWidth = an / 11; c.beginPath(); c.moveTo(X - Math.sin(a) * o, Y + Math.cos(a) * o); c.quadraticCurveTo(X + Math.cos(a) * l * .5 - Math.sin(a) * (o + cu), Y + Math.sin(a) * l * .5 + Math.cos(a) * (o + cu), X + Math.cos(a) * l * (.9 + azar() * .15) - Math.sin(a) * o, Y + Math.sin(a) * l + Math.cos(a) * o); c.stroke(); }
  }
  c.globalAlpha = 1; c.restore();
}
export function remeraEn(c, x, y, a, tipo) { // una camiseta colgada, sin marcas
  const [cuerpo, franja] = [['#14357f', '#f0b823'], ['#f0b823', '#14357f'], ['#e8e9ea', '#14357f'], ['#1c2130', '#f0b823']][tipo % 4], h = a * 1.15;
  c.save(); c.translate(x, y); c.beginPath(); c.moveTo(-a * .18, 0); c.quadraticCurveTo(0, a * .12, a * .18, 0); c.lineTo(a * .5, a * .16); c.lineTo(a * .42, a * .42); c.lineTo(a * .3, a * .36); c.lineTo(a * .3, h); c.lineTo(-a * .3, h); c.lineTo(-a * .3, a * .36); c.lineTo(-a * .42, a * .42); c.lineTo(-a * .5, a * .16); c.closePath();
  c.fillStyle = cuerpo; c.fill(); c.clip(); if (tipo % 4 < 3) { c.fillStyle = franja; c.fillRect(-a, h * .42, a * 2, h * .2); } const g = c.createLinearGradient(-a * .4, 0, a * .4, 0); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(.4, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = g; c.fillRect(-a, 0, a * 2, h); c.restore();
}

// ---------- Texturas ----------
let hechas;
function texturas() {
  if (hechas) return hechas;
  const filas = f => { const l = []; for (let j = 0; j < 20; j++) for (let i = -1; i < 6; i++) l.push([(i + (j % 2) * .5) * 512 / 6, j * 512 / 20]); l.forEach(f); };
  const ladrillo = rep(512, 512, c => { c.fillStyle = '#a89f92'; c.fillRect(0, 0, 512, 512); filas(([x, y]) => { const v = azar(); c.fillStyle = `hsl(${12 + v * 10},${34 + azar() * 16}%,${36 + azar() * 17}%)`; for (const X of [x, x + 512]) c.fillRect(X + 2, y + 2, 512 / 6 - 4, 512 / 20 - 4); }); for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${azar() < .5 ? '0,0,0' : '255,240,220'},${azar() * .14})`; c.fillRect(azar() * 512, azar() * 512, 1 + azar() * 3, 1 + azar() * 2); } });
  const ladrilloB = rep(512, 512, c => { c.fillStyle = '#444'; c.fillRect(0, 0, 512, 512); filas(([x, y]) => { const v = 170 + azar() * 70; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x + 2, y + 2, 512 / 6 - 4, 512 / 20 - 4); c.fillRect(x + 514, y + 2, 512 / 6 - 4, 512 / 20 - 4); }); }, true);
  const onda = (n, vertical) => [false, true].map(relieve => rep(256, 256, c => { for (let i = 0; i < 256; i++) { const f = i / 256 * n % 1, v = relieve ? 128 + 127 * Math.cos(f * 6.283) : vertical ? 214 + 34 * Math.cos(f * 6.283 + .7) : f < .16 ? 120 : 205 + 40 * f; c.fillStyle = `rgb(${v},${v},${v})`; vertical ? c.fillRect(i, 0, 1, 256) : c.fillRect(0, i, 256, 1); } }, relieve));
  const chapa = onda(12, true), persiana = onda(10, false);
  const reja = rep(512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fff'; for (const [y, a] of [[0, 9], [40, 5], [h - 34, 5], [h - 9, 9]]) c.fillRect(0, y, w, a); c.strokeStyle = '#fff'; for (let i = 0; i < 10; i++) { const x = (i + .5) * w / 10; c.fillRect(x - 3, 0, 6, h); c.lineWidth = 4; c.beginPath(); c.arc(x + w / 20, 24, 13, 0, 7); c.stroke(); } });
  const vidriera = lienzo(1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5d564b'); g.addColorStop(.5, '#3a352f'); g.addColorStop(1, '#1d1a18'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (const y of [26, 262]) { c.fillStyle = '#9a9488'; c.fillRect(0, y, w, 5); for (let i = 0; i < 11; i++) remeraEn(c, 50 + i * 92, y + 12, 104, Math.floor(azar() * 4)); } });
  return hechas = { ladrillo, ladrilloB, chapa, persiana, reja, vidriera };
}
export function materiales() {
  const T = texturas(), M = x => new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .9, ...x });
  return {
    muro: envejecer(M(), { mugre: .34, chorreo: .42, base: .45, relieve: .6 }),
    ladrillo: envejecer(M({ map: T.ladrillo, bumpMap: T.ladrilloB, bumpScale: 2 }), { mugre: .4, chorreo: .35, base: .4, relieve: .2 }),
    chapa: envejecer(M({ map: T.chapa[0], bumpMap: T.chapa[1], bumpScale: 3, roughness: .62, metalness: .15 }), { mugre: .3, chorreo: .5, base: .4, relieve: .1 }),
    persiana: envejecer(M({ map: T.persiana[0], bumpMap: T.persiana[1], bumpScale: 1.5, roughness: .6 }), { mugre: .25, chorreo: .3, base: .4, relieve: .1 }),
    liso: envejecer(M({ roughness: .55 }), { mugre: .2, chorreo: .12, base: .2, relieve: .12 }),
    vidrio: M({ roughness: .06, metalness: .75 }),
    luz: M({ roughness: .06, metalness: .75, emissive: '#ffc77d', emissiveIntensity: 0 }),
    vidriera: M({ map: T.vidriera, emissiveMap: T.vidriera, emissive: '#ffe2b5', emissiveIntensity: 0, roughness: .12 }),
    reja: M({ map: T.reja, alphaTest: .35, alphaToCoverage: true, roughness: .5, metalness: .3 }),
  };
}
const ESCALA = { ladrillo: 1.5, chapa: 1.05, persiana: .62 };

// ---------- La cuadrilla ----------
const cache = new Map(), tinta = new THREE.Color();
const rgb = c => { let v = cache.get(c); if (!v) { tinta.set(c); cache.set(c, v = [tinta.r, tinta.g, tinta.b]); } return v; };
const MEDIDA = { ventana: [1.15, 1.6, .9], arco: [1.15, 2.45, .12], persiana: [1.25, 2.35, .06], puerta: [1.1, 2.6, 0], porton: [2.8, 2.6, 0], chapon: [2.4, 2.7, 0], vidriera: [2.5, 2.15, .4], ojo: [.95, .95, 1.4], ventanal: [2.8, 2.1, .2], mural: [3.2, 2.5, .4] };
const VIDRIOS = ['#2b3742', '#26313b', '#33414d', '#1f2830'], PUERTAS = ['#4b2f1d', '#5d3a22', '#2f3a35', '#3a2a22', '#26364f'], CHAPAS = ['#7d8286', '#5c6165', '#8b8a85', '#4a5a52', '#6b4a3c'];
// frente: marco local con x hacia la derecha de quien mira, y hacia arriba, z hacia la calle
export const frente = (ax, az, bx, bz) => { const w = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / w, tz = (bz - az) / w; return { x: (ax + bx) / 2, z: (az + bz) / 2, tx, tz, nx: -tz, nz: tx, w }; };

export class Obra {
  capas = {}; murales = [];
  en(F) { this.F = F; return this; }
  cuad(capa, a, b, c, d, color, uv) { // cuatro puntos locales, en sentido antihorario visto de frente
    const g = this.capas[capa] ??= { p: [], n: [], u: [], c: [], i: [], k: 0 }, F = this.F;
    const e0 = c[0] - a[0], e1 = c[1] - a[1], e2 = c[2] - a[2], f0 = d[0] - b[0], f1 = d[1] - b[1], f2 = d[2] - b[2];
    let x = e1 * f2 - e2 * f1, y = e2 * f0 - e0 * f2, z = e0 * f1 - e1 * f0; const q = Math.hypot(x, y, z); if (q < 1e-7) return; x /= q; y /= q; z /= q;
    const X = F.tx * x + F.nx * z, Z = F.tz * x + F.nz * z, s = ESCALA[capa] ?? 1, col = rgb(color), eje = Math.abs(y) > .7 ? [0, 2] : Math.abs(x) > .7 ? [2, 1] : [0, 1];
    [a, b, c, d].forEach((p, i) => { g.p.push(F.x + F.tx * p[0] + F.nx * p[2], p[1], F.z + F.tz * p[0] + F.nz * p[2]); g.n.push(X * 127, y * 127, Z * 127, 0); if (uv) g.u.push(uv[i * 2], uv[i * 2 + 1]); else g.u.push(p[eje[0]] / s, p[eje[1]] / s); g.c.push(col[0] * 65535, col[1] * 65535, col[2] * 65535, 65535); });
    g.i.push(g.k, g.k + 1, g.k + 2, g.k, g.k + 2, g.k + 3); g.k += 4;
  }
  plano(capa, x0, x1, y0, y1, z, color, uv) { this.cuad(capa, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], color, uv && [0, 0, 1, 0, 1, 1, 0, 1]); }
  bloque(capa, x0, x1, y0, y1, z0, z1, color) { this.caja(capa, x0, x1, y0, y1, z0, z1, color); this.cuad(capa, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], color); } // con la cara de atrás: para lo que se ve de todos lados
  caja(capa, x0, x1, y0, y1, z0, z1, color) {
    this.cuad(capa, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], color); this.cuad(capa, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], color); this.cuad(capa, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], color);
    this.cuad(capa, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], color); this.cuad(capa, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], color);
  }
  // Pared de x0 a x1 con huecos { x0, x1, b: [izq, der], t: [izq, der] } que pueden ser inclinados
  pared(capa, x0, x1, y0, y1, color, huecos, fondo = .2) {
    const yt = Array.isArray(y1) ? x => y1[0] + (y1[1] - y1[0]) * (x - x0) / (x1 - x0) : () => y1, xs = [...new Set([x0, x1, ...huecos.flatMap(h => [h.x0, h.x1])])].filter(x => x >= x0 && x <= x1).sort((a, b) => a - b);
    const en = (l, h, x) => l[0] + (l[1] - l[0]) * (x - h.x0) / (h.x1 - h.x0);
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i], b = xs[i + 1]; if (b - a < 1e-4) continue; let ya = y0, yb = y0;
      for (const h of huecos.filter(h => h.x0 <= a + 1e-5 && h.x1 >= b - 1e-5).sort((p, q) => p.b[0] - q.b[0])) { const la = en(h.b, h, a), lb = en(h.b, h, b); if (la - ya > .002 || lb - yb > .002) this.cuad(capa, [a, ya, 0], [b, yb, 0], [b, lb, 0], [a, la, 0], color); ya = en(h.t, h, a); yb = en(h.t, h, b); }
      this.cuad(capa, [a, ya, 0], [b, yb, 0], [b, yt(b), 0], [a, yt(a), 0], color);
    }
    const m = capa === 'muro' ? 'muro' : 'liso';
    for (const h of huecos) {
      const { x0: a, x1: b, b: [bl, br], t: [tl, tr] } = h, f = -(h.f ?? fondo);
      if (bl > .01 && !h.sinPie) this.cuad(m, [a, bl, 0], [b, br, 0], [b, br, f], [a, bl, f], color); if (!h.sinDintel) this.cuad(m, [a, tl, f], [b, tr, f], [b, tr, 0], [a, tl, 0], color);
      if (!h.sigue) this.cuad(m, [a, bl, 0], [a, bl, f], [a, tl, f], [a, tl, 0], color); if (!h.viene) this.cuad(m, [b, br, f], [b, br, 0], [b, tr, 0], [b, tr, f], color);
    }
  }
  vidrio(x0, x1, y0, y1, z, hoja, partes, fino, prendida = azar() < .4) { // vidrio, marco y parantes
    this.plano(prendida ? 'luz' : 'vidrio', x0, x1, y0, y1, z, uno(VIDRIOS));
    if (fino && azar() < .55) { const c = uno(['#8f8a7e', '#a39d90', '#77736b']), w = (x1 - x0) * (.16 + azar() * .22); this.plano('liso', x0, x0 + w, y0, y1, z + .008, c); this.plano('liso', x1 - w, x1, y0, y1, z + .008, c); }
    const a = .055; for (let i = 0; i <= partes; i++) { const x = x0 + (x1 - x0 - a) * i / partes; fino ? this.caja('liso', x, x + a, y0, y1, z, z + .05, hoja) : this.plano('liso', x, x + a, y0, y1, z + .03, hoja); }
    if (fino) for (const y of [y0, y0 + (y1 - y0) * .68, y1 - a]) this.caja('liso', x0, x1, y, y + a, z, z + .045, hoja);
  }
  marco(x0, x1, y0, y1, color, a = .13, umbral = true) { const p = .055; this.caja('muro', x0 - a, x0, y0, y1, 0, p, color); this.caja('muro', x1, x1 + a, y0, y1, 0, p, color); this.caja('muro', x0 - a, x1 + a, y1, y1 + a * 1.2, 0, p, color); this.caja('muro', x0 - a * 1.4, x1 + a * 1.4, y1 + a * 1.2, y1 + a * 1.8, 0, p * 2.2, color); if (umbral) this.caja('muro', x0 - a * 1.3, x1 + a * 1.3, y0 - .09, y0, 0, .13, color); }
  // Un vano: devuelve sus huecos y dibuja lo que lleva adentro
  vano(tipo, cx, y, anchoMax, alto, s) {
    const t = tipo.replace(/Oro|Azul/, ''), tono = tipo.endsWith('Oro') ? '#c98d1c' : tipo.endsWith('Azul') ? '#1c327f' : null; if (t === 'nada') return [];
    const [w, h, sube] = MEDIDA[t], W = Math.min(w, anchoMax * .84), H = Math.min(h, alto - sube - .3), x0 = cx - W / 2, x1 = cx + W / 2, y0 = y + sube, y1 = y0 + H, f = .2, z = -f + .01, D = s.detalle, hoja = s.hoja ?? '#e6e3da', col = s.marco;
    if (t === 'mural') { this.murales.push({ F: this.F, x0, x1, y0, y1 }); return []; }
    if (t === 'arco' || t === 'ojo') {
      const n = D ? 10 : 5, l = [], r = t === 'ojo' ? H / 2 : W * .32, e = x => Math.sqrt(Math.max(0, 1 - (2 * x / W) ** 2)) * r;
      for (let i = 0; i < n; i++) { const a = -W / 2 + W * i / n, b = a + W / n, q = t === 'ojo' ? [y0 + r - e(a), y0 + r - e(b)] : [y0, y0]; l.push({ x0: cx + a, x1: cx + b, b: q, t: [y1 - r + e(a), y1 - r + e(b)], sigue: i > 0, viene: i < n - 1 }); }
      const c = uno(VIDRIOS), capa = azar() < .4 ? 'luz' : 'vidrio';
      l.forEach(q => { this.cuad(capa, [q.x0, q.b[0], z], [q.x1, q.b[1], z], [q.x1, q.t[1], z], [q.x0, q.t[0], z], c); if (D) { const m = .14, P = .055; this.cuad('muro', [q.x0, q.t[0], P], [q.x1, q.t[1], P], [q.x1, q.t[1] + m, P], [q.x0, q.t[0] + m, P], col); this.cuad('muro', [q.x0, q.t[0] + m, P], [q.x1, q.t[1] + m, P], [q.x1, q.t[1] + m, 0], [q.x0, q.t[0] + m, 0], col); if (t === 'ojo') this.cuad('muro', [q.x0, q.b[0] - m, P], [q.x1, q.b[1] - m, P], [q.x1, q.b[1], P], [q.x0, q.b[0], P], col); } });
      const yr = t === 'ojo' ? y0 + r : y1 - r; this.caja('liso', cx - .03, cx + .03, t === 'ojo' ? y0 : y0, y1, z, z + .05, hoja); this.caja('liso', x0, x1, yr - .03, yr + .03, z, z + .05, hoja);
      if (D && t === 'arco') { this.caja('muro', x0 - .14, x0, y0, yr, 0, .055, col); this.caja('muro', x1, x1 + .14, y0, yr, 0, .055, col); this.caja('muro', cx - .11, cx + .11, y1 - .05, y1 + .24, 0, .12, col); }
      return l;
    }
    if (t === 'ventana') { this.vidrio(x0, x1, y0, y1, z, hoja, 2, D); if (azar() < .42) this.plano('persiana', x0, x1, y1 - H * (.2 + azar() * .75), y1, z + .06, s.cortina ?? uno(['#c9c4b6', '#b7b2a5', '#8f9a94', '#a48a68'])); }
    else if (t === 'ventanal') this.vidrio(x0, x1, y0, y1, z, hoja, 3, D);
    else if (t === 'persiana') this.plano('persiana', x0, x1, y0, y1, z + .05, tono ?? '#5d6156');
    else if (t === 'chapon' || t === 'porton') { this.plano('persiana', x0, x1, y0, y1, z, tono ?? s.chapa ?? uno(CHAPAS)); if (D) { this.caja('liso', x0, x1, y0, y0 + .1, z, z + .04, '#3c3f42'); if (t === 'porton') this.caja('liso', cx - .03, cx + .03, y0, y1, z, z + .04, '#3c3f42'); } }
    else if (t === 'vidriera') { this.plano('vidriera', x0, x1, y0, y1, z, '#ffffff', true); const a = .07; for (const x of [x0, cx - a / 2, x1 - a]) this.caja('liso', x, x + a, y0, y1, z, z + .06, '#2d3138'); this.caja('liso', x0, x1, y1 - .28, y1, z, z + .09, '#3b4048'); this.caja('liso', x0, x1, y0, y0 + .08, z, z + .06, '#2d3138'); }
    else { // puerta de dos hojas con tableros y banderola
      const p = tono ?? s.puerta ?? uno(PUERTAS), yb = y0 + H * .82; this.plano('liso', x0, x1, y0, yb, z, p); this.plano('vidrio', x0, x1, yb, y1, z, VIDRIOS[0]); this.caja('liso', x0, x1, yb - .04, yb + .04, z, z + .05, p);
      if (D) for (const q of [0, 1]) for (const [a, b] of [[.06, .42], [.48, .96]]) { const xa = x0 + W * (q * .5 + .07), xb = x0 + W * (q * .5 + .43); this.caja('liso', xa, xb, y0 + (yb - y0) * a, y0 + (yb - y0) * b, z, z + .028, p); } this.caja('liso', cx - .012, cx + .012, y0, yb, z, z + .035, '#1c1612');
      if (D) this.caja('muro', x0 - .1, x1 + .1, 0, .12, 0, .3, '#a9a59b');
    }
    if (D && t !== 'vidriera') this.marco(x0, x1, y0, y1, col, t === 'porton' || t === 'chapon' ? .09 : .13, sube > .3);
    if (s.reja && y < 1 && t === 'ventana') { this.plano('reja', x0 - .04, x1 + .04, y0 - .04, y1 + .04, D ? .09 : .02, s.fierro ?? '#1d2124', true); }
    return [{ x0, x1, b: [y0, y0], t: [y1, y1] }];
  }
  balcon(x, w, y, s) {
    const a = x - w / 2, b = x + w / 2, f = .85, c = s.balaustre ?? '#23272a', losa = s.losa ?? s.cornisa ?? '#b9b4a8', u = w / 1.3;
    this.caja('muro', a, b, y - .16, y, 0, f, losa); this.caja('muro', a - .05, b + .05, y - .06, y + .02, 0, f + .05, losa);
    if (s.detalle) for (const q of [a + .22, b - .4]) { this.caja('muro', q, q + .18, y - .5, y - .16, 0, .3, losa); this.caja('muro', q, q + .18, y - .34, y - .16, .3, .58, losa); }
    const p = [[[a, f - .03], [b, f - .03], u], [[a + .03, .02], [a + .03, f - .03], .65], [[b - .03, f - .03], [b - .03, .02], .65]];
    for (const [i, j, k] of p) this.cuad('reja', [i[0], y + .02, i[1]], [j[0], y + .02, j[1]], [j[0], y + 1, j[1]], [i[0], y + 1, i[1]], c, [0, 0, k, 0, k, 1, 0, 1]);
    this.caja('liso', a, b, y + .98, y + 1.03, f - .06, f, c); for (const q of [a, b - .05]) this.caja('liso', q, q + .05, y + .98, y + 1.03, 0, f, c);
  }
  cornisa(y, W, c, g = 1) { const h = W / 2; for (const [a, b, s] of [[-.34, -.2, .1], [-.2, -.06, .2], [-.06, .08, .32], [.08, .14, .38]]) this.caja('muro', -h - s * g * .3, h + s * g * .3, y + a * g, y + b * g, 0, s * g, c); }
  // La fachada entera, a partir de una ficha
  fachada(F, s) {
    this.en(F); const W = F.w, m = W / 2, D = s.detalle, n = s.pisos.length, hpb = n ? Math.min(3.6, s.h * .52) : s.h, hp = n ? (s.h - hpb) / n : 0, capa = s.capa ?? 'muro', cartel = s.cartel ? .85 : 0;
    const nivel = (l, y0, y1, color, abajo) => { const v = W / Math.max(1, l.length), alto = Math.min(abajo ? 3.6 : 3.3, y1 - y0) - (abajo ? cartel : 0); this.pared(capa, -m, m, y0, y1, color, l.flatMap((t, i) => this.vano(t, -m + (i + .5) * v, y0, v, alto, s))); };
    nivel(s.pb, 0, hpb, s.base ?? s.muro, true); s.pisos.forEach((l, i) => nivel(l, hpb + i * hp, hpb + (i + 1) * hp, s.muro, false));
    if (D) {
      for (const [a, b] of this.libres(s.pb, W)) this.caja('muro', a, b, 0, s.zocalo ? 1.1 : .5, 0, .04, s.zocalo ?? '#8b867c');
      if (azar() < .7) { const x = (azar() < .5 ? -1 : 1) * (m - .14); this.caja('liso', x - .045, x + .045, .2, s.h - .3, 0, .09, '#8f8d86'); }
      s.pisos.forEach((l, i) => l.forEach((t, k) => { if (azar() < .13 && t === 'ventana' && !s.sinAire) { const x = -m + (k + .5) * W / l.length + .85, y = hpb + i * hp + .35; if (x + .8 < m) { this.caja('liso', x, x + .78, y, y + .55, .05, .36, '#d8d8d2'); this.plano('liso', x + .06, x + .5, y + .06, y + .49, .365, '#4b4f52'); } } }));
    }
    for (let i = 0; i < n; i++) { const y = hpb + i * hp, v = W / s.pisos[i].length; if (s.cornisa && D) this.caja('muro', -m, m, y - .12, y + .02, 0, .1, s.cornisa); if (s.corrido && i === 0) this.balcon(0, W - .3, y + .05, s); else for (const k of s.balcon ?? []) if (s.pisos[i][k] && s.pisos[i][k] !== 'nada') this.balcon(-m + (k + .5) * v, Math.min(2.2, v * .92), y + .05, s); }
    if (s.franjas) for (const y of [s.h - .75, hpb + .35]) this.caja('muro', -m, m, y, y + .13, 0, .05, s.franjas);
    if (s.cornisa) this.cornisa(s.h - .05, W, s.cornisa, D ? 1 : .8);
    if (s.copete) { this.caja('muro', -W * .17, W * .17, s.h, s.h + 1.25, -.25, .02, s.muro); this.caja('muro', -W * .2, W * .2, s.h + 1.25, s.h + 1.42, -.3, .14, s.cornisa); }
    if (s.alero) this.caja('chapa', -m - .3, m + .3, s.h, s.h + .14, -.3, 1.05, s.alero);
    if (s.cartel) { this.caja('liso', -m * .95, m * .95, hpb - .95, hpb - .25, 0, .22, s.cartel); this.caja('liso', -m * .95, m * .95, hpb - .25, hpb - .19, 0, .3, '#2c3036'); }
    this.cuad(capa, [-m, 0, -1.6], [-m, 0, 0], [-m, s.h, 0], [-m, s.h, -1.6], s.muro); this.cuad(capa, [m, 0, 0], [m, 0, -1.6], [m, s.h, -1.6], [m, s.h, 0], s.muro);
  }
  libres(l, W) { // tramos de pared entre puertas, para el zócalo
    const v = W / Math.max(1, l.length), r = []; let x = -W / 2; l.forEach((t, i) => { const k = t.replace(/Oro|Azul/, ''); if (['puerta', 'porton', 'chapon'].includes(k)) { const w = Math.min(MEDIDA[k][0], v * .84) / 2 + .13, c = -W / 2 + (i + .5) * v; r.push([x, c - w]); x = c + w; } }); r.push([x, W / 2]); return r.filter(([a, b]) => b - a > .1);
  }
  levantar(grupo, mats = materiales()) {
    const hechos = {};
    for (const [k, g] of Object.entries(this.capas)) {
      const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(g.n), 4, true)); b.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2)); b.setAttribute('color', new THREE.BufferAttribute(new Uint16Array(g.c), 4, true)); b.setIndex(g.i);
      const o = new THREE.Mesh(b, mats[k]); o.castShadow = o.receiveShadow = true; grupo.add(o); hechos[k] = o;
    }
    for (const { F, x0, x1, y0, y1 } of this.murales) { const o = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), envejecer(new THREE.MeshStandardMaterial({ map: lienzo(512, Math.round(512 * (y1 - y0) / (x1 - x0)), (c, w, h) => mural(c, 0, 0, w, h)), roughness: .85 }))), x = (x0 + x1) / 2; o.position.set(F.x + F.tx * x + F.nx * .03, (y0 + y1) / 2, F.z + F.tz * x + F.nz * .03); o.rotation.y = Math.atan2(F.nx, F.nz); o.receiveShadow = true; grupo.add(o); }
    this.capas = {}; this.murales = []; return hechos;
  }
}
