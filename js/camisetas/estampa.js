// Dibuja cada camiseta sobre el molde, en centímetros: x hacia la derecha de quien mira,
// y hacia abajo desde el punto más alto del hombro. De acá salen cuatro lienzos:
// frente, espalda, solapa del cuello y relieve (costuras, bordados y vinilo).
import { MOLDES, puntos, escoteFrente, escoteAtras } from './moldes.js';

export const LETRAS = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Exo+2:ital,wght@1,900&family=Fredoka:wght@700&family=Kaushan+Script&family=Marcellus&family=Montserrat:wght@400;500;700;800&family=Nunito:wght@900&family=Oleo+Script:wght@700&family=Outfit:wght@600&display=swap';
let listas;
export function cargarLetras() {
  return listas ||= (async () => {
    if (!document.querySelector('link[data-letras]')) await new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = LETRAS; l.dataset.letras = ''; l.onload = l.onerror = ok; document.head.append(l); });
    await Promise.all([cargarEscudo(), Promise.allSettled(['800 20px Archivo', 'italic 900 20px "Exo 2"', '700 20px Fredoka', '20px "Kaushan Script"', '20px Marcellus', '400 20px Montserrat', '500 20px Montserrat', '700 20px Montserrat', '800 20px Montserrat', '900 20px Nunito', '700 20px "Oleo Script"', '600 20px Outfit'].map(f => document.fonts.load(f, 'Bocaé')))]);
  })();
}

const TELAS = {
  algodon: { trama: 'algodon', paso: 1.5, fuerza: .05, aspereza: .85, fibra: .5, traslucida: .02 },
  punto: { trama: 'punto', paso: 1.2, fuerza: .035, aspereza: .72, fibra: .35, traslucida: .04 },
  brillo: { trama: 'brillo', paso: 1.3, fuerza: .018, aspereza: .43, fibra: .2, traslucida: .05 },
  malla: { trama: 'malla', paso: 1.5, fuerza: .03, aspereza: .56, fibra: .2, traslucida: .06 },
  panal: { trama: 'panal', paso: 1.3, fuerza: .022, aspereza: .54, fibra: .2, traslucida: .06 },
};
const oscuro = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.round(Math.max(0, Math.min(255, v * k))).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f(n >> 8 & 255) + f(n & 255); };
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

const SWOOSH = new Path2D('M24 7.8L6.442 15.276c-1.456.616-2.679.925-3.668.925-1.12 0-1.933-.392-2.437-1.177-.317-.504-.41-1.143-.28-1.918.13-.775.476-1.6 1.036-2.478.467-.71 1.232-1.643 2.297-2.8a6.122 6.122 0 00-.784 1.848c-.28 1.195-.028 2.072.756 2.632.373.261.886.392 1.54.392.522 0 1.11-.084 1.764-.252L24 7.8z');
const BARRAS = new Path2D('m24 19.535-8.697-15.07-4.659 2.687 7.145 12.383Zm-8.287 0L9.969 9.59 5.31 12.277l4.192 7.258ZM4.658 14.723l2.776 4.812H1.223L0 17.41Z');
let ESCUDO; // [contorno, fondo, letras, estrellas], de fotos/escudo.svg: el mismo de toda la página
async function cargarEscudo() {
  const r = await fetch(new URL('../../fotos/escudo.svg', import.meta.url)); if (!r.ok) throw new Error('No está el escudo');
  ESCUDO = [...(await r.text()).matchAll(/<path[^>]* d="([^"]+)"/g)].map(m => new Path2D(m[1]));
}
const HOJAS = (() => { // las tres hojas del trébol, de 1 de alto
  const hoja = new Path2D('M0 .5C-.2 .34 -.3 .08 -.27 -.12C-.25 -.3 -.13 -.45 0 -.55C.13 -.45 .25 -.3 .27 -.12C.3 .08 .2 .34 0 .5Z'), p = new Path2D();
  p.addPath(hoja); for (const l of [-1, 1]) { const m = new DOMMatrix().translate(0, .42).rotate(l * 50).translate(0, -.42); p.addPath(hoja, m); }
  return p;
})();

function estrella(g, x, y, r, puntas = 5, k = .42) { g.beginPath(); for (let i = 0; i < puntas * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / puntas, q = i & 1 ? r * k : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }

class Dibujo {
  constructor(m, S, W, H, atras) {
    this.m = m; this.S = S; this.atras = atras; this.p = puntos(m);
    const mk = () => { const c = lienzo(W * S, H * S), g = c.getContext('2d'); g.scale(S, S); g.translate(W / 2, 2); return g; };
    this.g = mk(); this.r = atras ? null : mk(); this.W = W; this.H = H;
    if (this.r) { this.r.fillStyle = 'rgb(110,0,0)'; this.r.fillRect(-W / 2, -2, W, H); }
  }
  // Pinta en el color y, si lleva relieve, también en el relieve. alto: 110 es la tela lisa.
  pintar(f, alto, vinilo = 0) { this.g.save(); f(this.g, c => c); this.g.restore(); if (this.r && alto) { this.r.save(); f(this.r, () => `rgb(${alto},${vinilo},0)`); this.r.restore(); } }
  todo(c) { this.pintar((g, k) => { g.fillStyle = k(c); g.fillRect(-this.W / 2, -2, this.W, this.H); }); }

  sisa(raglan) { // costura de la manga derecha, de arriba a la axila
    const { S, U, N } = this.p, q = [];
    const [a, b, c, d] = raglan ? [{ x: N.x + 1.2, y: -.6 }, { x: N.x + 6, y: -7 }, { x: U.x - 7, y: U.y + 7 }, U] : [S, { x: S.x - 2.2, y: S.y - 7 }, { x: S.x - 2.4, y: U.y + 5 }, U];
    for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t; q.push([u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x, -(u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y)]); }
    return q;
  }
  recorteCuerpo(g, raglan) {
    const q = this.sisa(raglan); g.beginPath(); g.moveTo(-q[0][0], -3); for (const [x, y] of q) g.lineTo(-x, y); g.lineTo(-40, this.H); g.lineTo(40, this.H); for (const [x, y] of [...q].reverse()) g.lineTo(x, y); g.lineTo(q[0][0], -3); g.closePath();
  }
  cuerpo(f, alto, vin, raglan = this.raglan) { this.pintar((g, k) => { this.recorteCuerpo(g, raglan); g.clip(); f(g, k); }, alto, vin); }
  // Mangas: s corre del hombro al puño y t del borde de arriba hacia abajo. lado: -1 izquierda de quien mira
  mangas(f, alto, vin, lados = [-1, 1], raglan = this.raglan) {
    const { S, A } = this.p;
    for (const l of lados) this.pintar((g, k) => {
      g.beginPath(); g.rect(-this.W, -3, this.W * 2, this.H + 3); const q = this.sisa(raglan); g.moveTo(-q[0][0], -3); for (const [x, y] of q) g.lineTo(-x, y); g.lineTo(-40, this.H); g.lineTo(40, this.H); for (const [x, y] of [...q].reverse()) g.lineTo(x, y); g.lineTo(q[0][0], -3); g.closePath(); g.clip('evenodd');
      g.beginPath(); g.rect(l > 0 ? 0 : -this.W, -4, this.W, this.H); g.clip();
      g.scale(l, 1); g.translate(S.x, -S.y); g.rotate(A); f(g, k, l);
    }, alto, vin);
  }
  // Curva de hombro y borde de arriba de la manga, corrida d cm hacia adentro
  borde(d, hasta = 1) {
    const { N, S, C1 } = this.p, q = [], b = (a, b, c, e, t) => { const u = 1 - t; return [u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * e.x, u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * e.y]; };
    for (let i = 0; i <= 24; i++) q.push(b(N, { x: N.x + (S.x - N.x) * .4, y: S.y * .3 }, { x: S.x - 3, y: S.y + 1 }, S, i / 24));
    const M = { x: (S.x + C1.x) / 2, y: (S.y + C1.y) / 2 };
    for (let i = 1; i <= 40; i++) q.push(b(S, { x: S.x + (C1.x - S.x) * .2, y: S.y + (C1.y - S.y) * .12 }, M, C1, i / 40));
    const n = Math.max(2, Math.round(q.length * hasta)), o = [];
    for (let i = 0; i < n; i++) { const a = q[Math.max(0, i - 1)], c = q[Math.min(q.length - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy); o.push([q[i][0] + dy / l * d, -(q[i][1] - dx / l * d)]); }
    return o;
  }
  /* --- piezas --- */
  franja(y0, y1, c, { mangas, curva = 0 } = {}) {
    const f = (g, k) => { g.fillStyle = k(c); g.beginPath(); g.moveTo(-45, y0); g.quadraticCurveTo(0, y0 + curva, 45, y0); g.lineTo(45, y1); g.quadraticCurveTo(0, y1 + curva, -45, y1); g.fill(); };
    mangas ? this.pintar(f) : this.cuerpo(f);
  }
  tiras(c, { ancho = .95, aire = .75, desde = .35, hasta = 1, inicio = 0 } = {}) {
    for (let i = 0; i < 3; i++) this.pintar((g, k) => { g.strokeStyle = k(c); g.lineWidth = ancho; g.lineCap = 'butt'; for (const l of [-1, 1]) { const q = this.borde(desde + ancho / 2 + i * (ancho + aire), hasta); g.beginPath(); q.slice(Math.round(q.length * inicio)).forEach(([x, y], j) => g[j ? 'lineTo' : 'moveTo'](x * l, y)); g.stroke(); } }, 128);
  }
  escote(d = 0) { const q = []; for (let i = 0; i <= 60; i++) { const p = (this.atras ? escoteAtras : escoteFrente)(this.m, i / 60); q.push([p.x, -p.y]); } return q; }
  ribete(c, ancho = 2, lineas = []) { // cuello redondo o en V
    const traza = (g) => { const q = this.escote(); g.beginPath(); g.moveTo(q[0][0] + 1, q[0][1] - 3); q.forEach(p => g.lineTo(...p)); [...q].reverse().forEach(([x, y]) => g.lineTo(-x, y)); g.lineTo(-q[0][0] - 1, q[0][1] - 3); g.lineJoin = this.m.escote.forma === 'v' ? 'miter' : 'round'; g.miterLimit = 6; };
    this.pintar((g, k) => { traza(g); g.strokeStyle = k(c); g.lineWidth = ancho * 2; g.stroke(); }, 150);
    for (const [a, b, col] of lineas) { // de afuera hacia adentro: pinta el tramo a..b y repone lo de adentro
      this.pintar((g, k) => { traza(g); g.strokeStyle = k(col); g.lineWidth = b * 2; g.stroke(); if (a > 0) { traza(g); g.strokeStyle = k(c); g.lineWidth = a * 2; g.stroke(); } }, 150);
    }
    if (this.r) { const g = this.r; g.save(); traza(g); g.strokeStyle = 'rgb(70,0,0)'; g.lineWidth = ancho * 2 + .22; g.globalCompositeOperation = 'darken'; g.stroke(); g.restore(); }
  }
  puno(c, ancho = 2, lineas = []) { const L = this.m.manga; this.mangas((g, k) => { g.fillStyle = k(c); g.fillRect(L - ancho, -6, ancho + 6, 40); }, 142); for (const [a, b, col] of lineas) this.mangas((g, k) => { g.fillStyle = k(col); g.fillRect(L - b, -6, b - a, 40); }, 142); }
  ruedo(c, ancho = 1.2) { this.cuerpo((g, k) => { g.fillStyle = k(c); g.fillRect(-45, this.m.largo - ancho, 90, ancho + 6); }); }
  laterales(c, ancho = 6, { filete, cintura = 1.6, desde = 0, hasta = 1 } = {}) {
    const { U, R } = this.p, y0 = -U.y + desde, y1 = -R.y + 3;
    const p = (g, w) => { for (const l of [-1, 1]) { g.beginPath(); g.moveTo(l * (U.x + 8), y0 - 3); g.lineTo(l * (U.x - w * .25), y0 - 3); g.bezierCurveTo(l * (U.x - w - cintura), y0 + 12, l * (U.x - w - cintura), y0 + 26, l * (R.x - w), y0 + (y1 - y0) * hasta); g.lineTo(l * (U.x + 8), y1); g.closePath(); g.fill(); } };
    if (filete) this.cuerpo((g, k) => { g.fillStyle = k(filete); p(g, ancho + .5); }, 128); this.cuerpo((g, k) => { g.fillStyle = k(c); p(g, ancho); });
  }
  diagonal(c, sentido = 1, ancho = 9, x0 = 13, x1 = -26, y1 = 58) { // sentido 1: de arriba a la derecha hacia abajo a la izquierda (de quien mira)
    const s = this.atras ? -sentido : sentido; this.cuerpo((g, k) => { g.fillStyle = k(c); g.beginPath(); g.moveTo(s * (x0 - ancho * .62), -3); g.lineTo(s * (x0 + ancho * .62), -3); g.lineTo(s * x1, y1 + ancho * .62); g.lineTo(s * x1, y1 - ancho * 1.15); g.closePath(); g.fill(); });
  }
  bastones(c, ancho, paso, { x0 = 0, mangas = true, y0 = -3, y1 = 90 } = {}) {
    this.cuerpo((g, k) => { g.fillStyle = k(c); for (let x = x0; x < 45; x += paso) { g.fillRect(x - ancho / 2, y0, ancho, y1 - y0); if (x) g.fillRect(-x - ancho / 2, y0, ancho, y1 - y0); } });
    if (mangas) this.mangas((g, k) => { g.fillStyle = k(c); for (let t = ancho; t < 40; t += paso) g.fillRect(-14, t - ancho / 2, 90, ancho); });
  }
  renglones(ys, dibujarRenglon, { mangas = true } = {}) {
    this.cuerpo((g, k) => ys.forEach(y => { g.save(); g.translate(0, y); dibujarRenglon(g, k); g.restore(); }));
    if (mangas) this.mangas((g, k) => { const paso = ys[1] - ys[0]; for (let s = paso * .55; s < this.m.manga - 1; s += paso) { g.save(); g.translate(s, 10); g.rotate(-Math.PI / 2); dibujarRenglon(g, k); g.restore(); } });
  }
  costuras({ raglan = this.raglan, ruedo = 2.2, puno = 1.8 } = {}) {
    if (this.atras) return; const g = this.r, c = this.g, linea = (f, punt) => { g.save(); f(g); g.strokeStyle = 'rgb(62,0,0)'; g.lineWidth = .2; g.stroke(); g.restore(); c.save(); f(c); c.strokeStyle = 'rgba(0,0,12,.2)'; c.lineWidth = .13; if (punt) c.setLineDash([.28, .14]); c.stroke(); c.restore(); };
    for (const l of [-1, 1]) { linea(k => { k.beginPath(); this.sisa(raglan).forEach(([x, y], i) => k[i ? 'lineTo' : 'moveTo'](x * l, y)); }); }
    linea(k => { k.beginPath(); k.moveTo(-40, this.m.largo - ruedo); k.quadraticCurveTo(0, this.m.largo - ruedo + .8, 40, this.m.largo - ruedo); }, true);
    if (puno) for (const l of [-1, 1]) linea(k => { const { S, A } = this.p; k.translate(l * S.x, -S.y); k.scale(l, 1); k.rotate(A); k.beginPath(); k.moveTo(this.m.manga - puno, -1); k.lineTo(this.m.manga - puno, this.m.puno + 1); }, true);
  }
  /* --- textos y marcas (sólo adelante) --- */
  texto(t, x, y, alto, c, { fuente = '800 1px Archivo', ancho, giro = 0, incl = 0, borde, grosor = .3, separa = 0, vinilo = 210, alineado = 'center', estira } = {}) {
    if (this.atras) return; const F = 100;
    this.pintar((g, k) => {
      g.translate(x, y); g.rotate(giro); g.transform(1, 0, -incl, 1, 0, 0); g.scale(1 / F, 1 / F); g.font = fuente.replace('1px', F + 'px'); if (estira) g.fontStretch = estira; g.letterSpacing = separa * F + 'px'; g.textAlign = alineado; g.textBaseline = 'alphabetic';
      const q = g.measureText(t), h = q.actualBoundingBoxAscent || F * .7, e = alto * F / h; let ex = e; if (ancho) ex = ancho * F / q.width; g.scale(ex, e); g.translate(0, h / 2);
      if (borde) { g.lineJoin = 'round'; g.strokeStyle = k(borde); g.lineWidth = grosor * 2 * F / e; g.strokeText(t, 0, 0); } g.fillStyle = k(c); g.fillText(t, 0, 0);
    }, 124, vinilo);
  }
  escudo(x = 11.5, y = 13.5, alto = 8, { fondo = '#152a5e', borde = '#f2bf2b', filo, letras = borde, estrellas = borde } = {}) {
    if (this.atras) return; const [contorno, dentro, cabj, astros] = ESCUDO, e = alto / 1592;
    this.pintar((g, k) => {
      g.translate(x, y); g.scale(e, e); g.translate(-664, -760); if (filo) { g.lineJoin = 'round'; g.strokeStyle = k(filo); g.lineWidth = 110; g.stroke(contorno); }
      g.fillStyle = k(borde); g.fill(contorno); g.fillStyle = k(fondo); g.fill(dentro); g.fillStyle = k(letras); g.fill(cabj, 'evenodd'); g.fillStyle = k(estrellas); g.fill(astros);
    }, 168);
    if (this.r) { // el relieve del bordado: letras y borde sobresalen
      const g = this.r; g.save(); g.translate(x, y); g.scale(e, e); g.translate(-664, -760); g.fillStyle = 'rgb(150,0,0)'; g.fill(dentro); g.fillStyle = 'rgb(178,0,0)'; g.fill(cabj, 'evenodd'); g.fill(astros); g.restore();
    }
  }
  estrellasCABJ(x, y, c, cl, { r = 1.05, paso = 2.5 } = {}) { if (this.atras) return; this.pintar((g, k) => [...'CABJ'].forEach((t, i) => { g.fillStyle = k(c); estrella(g, x + i * paso, y, r, 5, .52); g.fillStyle = k(cl); g.save(); g.translate(x + i * paso, y + .06); g.scale(.01, .01); g.font = `800 ${r * 78}px Archivo`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0); g.restore(); }), 145); }
  nike(x, y, ancho, c) { if (this.atras) return; this.pintar((g, k) => { g.translate(x - ancho / 2, y - ancho * .5); g.scale(ancho / 24, ancho / 24); g.fillStyle = k(c); g.fill(SWOOSH); }, 135, 90); }
  adidas(x, y, ancho, c, palabra) { if (this.atras) return; this.pintar((g, k) => { g.save(); g.translate(x - ancho / 2, y - ancho * .5); g.scale(ancho / 24, ancho / 24); g.fillStyle = k(c); g.fill(BARRAS); g.restore(); }, 135, 90); if (palabra) this.texto('adidas', x, y + ancho * .5, ancho * .27, c, { fuente: '700 1px Archivo', ancho: ancho * .95, vinilo: 90 }); }
  trebol(x, y, alto, c, fondo, palabra) {
    if (this.atras) return; const e = alto;
    this.pintar((g, k) => { g.translate(x, y); g.scale(e, e); g.fillStyle = k(c);
      g.fill(HOJAS); g.clip(HOJAS); g.fillStyle = k(fondo); for (const yy of [.1, .21, .32]) g.fillRect(-1, yy, 2, .05);
    }, 140, 60);
    if (palabra) this.texto('adidas', x, y + alto * .62, alto * .26, c, { fuente: '700 1px Archivo', ancho: alto * .95, vinilo: 60 });
  }
  topper(x, y, c) { this.texto('TOPPER', x, y, .8, c, { ancho: 4.6, vinilo: 60 }); this.pintar((g, k) => { if (this.atras) return; g.fillStyle = k(c); g.beginPath(); g.moveTo(x - 2.4, y + .9); g.lineTo(x + 2.6, y + .8); g.lineTo(x - .4, y + 1.5); g.lineTo(x + .3, y + 1.55); g.lineTo(x - 1.8, y + 2.5); g.lineTo(x - .9, y + 1.45); g.closePath(); g.fill(); }, 135); }
  olan(x, y, c) { this.texto('Olan', x, y, 1.9, c, { fuente: '1px "Kaushan Script"', ancho: 5.4, vinilo: 60 }); if (!this.atras) this.pintar((g, k) => { g.strokeStyle = k(c); g.lineWidth = .28; g.beginPath(); g.moveTo(x - 2.6, y + 1.5); g.quadraticCurveTo(x, y + 1, x + 2.6, y + 1.35); g.stroke(); }, 130); }
  // Publicidad en la manga: el texto va cruzado, paralelo al puño
  manga(t, c, { s = this.m.manga - 5.5, tt = this.m.puno * .42, alto = 1.25, ancho = 8.5, fuente = '800 1px Archivo', lados = [-1, 1] } = {}) {
    if (this.atras) return; this.mangas((g, k, l) => { g.translate(s, tt); g.rotate(Math.PI / 2); g.scale(l, 1); g.rotate(l > 0 ? Math.PI : Math.PI); g.scale(.01, .01); g.font = fuente.replace('1px', '100px'); g.textAlign = 'center'; const w = g.measureText(t).width; g.scale(ancho * 100 / w, alto * 100 / 72); g.fillStyle = k(c); g.fillText(t, 0, 36); }, 124, 200, lados);
  }
  disco(c, fondo, letra, { s = this.m.manga - 9, tt = this.m.puno * .34, r = 1.9, lados = [-1, 1] } = {}) { if (this.atras) return; this.mangas((g, k, l) => { g.translate(s, tt); g.rotate(Math.PI / 2); g.scale(-l, -1); g.fillStyle = k(c); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = k(fondo); g.lineWidth = r * .22; g.beginPath(); g.arc(-r * .1, 0, r * .5, .6, 5.6); g.stroke(); if (letra) { g.fillStyle = k(c); g.scale(.01, .01); g.font = '700 90px Archivo'; g.textAlign = 'center'; g.fillText(letra, 0, (r + 1.1) * 100); } }, 124, 200, lados); }
  /* --- publicidades --- */
  quilmes(y, c, borde, { x = 0, ancho = 25, alto = 6.4 } = {}) { this.texto('Quilmes', x, y, alto, c, { fuente: '700 1px "Oleo Script"', ancho, giro: -.13, incl: .05, borde, grosor: borde ? .42 : 0 }); }
  pepsi(y, c, { ancho = 23, alto = 5 } = {}) { this.texto('PEPSI', 0, y, alto, c, { fuente: 'italic 900 1px "Exo 2"', ancho }); }
  parmalat(y, c, { ancho = 25, alto = 4.6, x = 0 } = {}) { this.texto('parmalat', x, y, alto, c, { fuente: '900 1px Nunito', ancho, separa: -.03 }); }
  fate(y, c, x = 0, e = 1) { this.texto('fate', x - 3.4 * e, y, 5.2 * e, c, { fuente: '700 1px Fredoka', ancho: 12.5 * e, vinilo: 70 }); if (!this.atras) this.pintar((g, k) => { g.strokeStyle = k(c); g.lineWidth = 1.75 * e; g.beginPath(); g.arc(x + 7.8 * e, y, 2.15 * e, 0, 7); g.stroke(); }, 124, 70); }
  fiat(y, c, l, x = 0) { if (this.atras) return; [...'FIAT'].forEach((t, i) => { const X = x + (i - 1.5) * 5.4; this.pintar((g, k) => { g.fillStyle = k(c); g.beginPath(); g.moveTo(X - 1.7, y - 2.4); g.lineTo(X + 3, y - 2.4); g.lineTo(X + 1.7, y + 2.4); g.lineTo(X - 3, y + 2.4); g.fill(); }, 124, 70); this.texto(t, X, y, 3.1, l, { ancho: t === 'I' ? 1 : 2.8, incl: .27, vinilo: 70 }); }); }
  megatone(y, c, { red, ancho = 23, alto = 3 } = {}) { this.texto('MEGATONE', 0, y + (red ? .9 : 0), alto, c, { fuente: '700 1px Montserrat', ancho, incl: red ? .18 : 0 }); if (red) this.texto('RED', -ancho / 2 + 3.2, y - 2.6, 1.9, c, { fuente: '700 1px Montserrat', ancho: 5.6, incl: .18 }); }
  lg(y, c) { if (this.atras) return; this.pintar((g, k) => { g.fillStyle = k('#c4123f'); g.beginPath(); g.arc(-7, y, 4.1, 0, 7); g.fill(); g.strokeStyle = k('#fff'); g.lineWidth = .55; g.beginPath(); g.arc(-7, y, 3.1, .02, 4.9); g.lineTo(-7 + .6, y - 3.05); g.moveTo(-3.9, y); g.lineTo(-6, y); g.moveTo(-7, y - 1.5); g.lineTo(-7, y + 1.5); g.lineTo(-5.7, y + 1.5); g.stroke(); g.fillStyle = k('#fff'); g.beginPath(); g.arc(-8.4, y - 1.2, .45, 0, 7); g.fill(); }, 124, 210); this.texto('LG', 4.2, y, 5.4, c, { ancho: 11 }); }
  bbva(y, c, { frances, ancho, alto } = {}) { if (frances) { this.texto('BBVA', -7.8, y, 3.1, c, { fuente: '800 1px Montserrat', ancho: 13 }); this.texto('Francés', 7, y + .0, 3.3, c, { fuente: '400 1px Montserrat', ancho: 14 }); } else this.texto('BBVA', 0, y, alto || 5.6, c, { fuente: '800 1px Montserrat', ancho: ancho || 25 }); }
  qatar(y, c) { this.texto('QATAR', -.6, y - 2.1, 4.4, c, { fuente: '1px Marcellus', ancho: 21, borde: c, grosor: .11 }); this.texto('AIRWAYS', 2.6, y + 3, 2.9, c, { fuente: '1px Marcellus', ancho: 18, borde: c, grosor: .07 }); }
  betsson(y, c, { ancho = 27, borde } = {}) { this.texto('betsson', 0, y, 5.6, c, { fuente: '600 1px Outfit', ancho, borde, grosor: .35 }); }
}

export function estampar(cam, { res = 32, resAtras = 12 } = {}) {
  const m = MOLDES[cam.molde], W = Math.ceil((puntos(m).C1.x + 2) * 2), H = m.largo + 6, caja = { x: -W / 2, y: 2, w: W, h: -H };
  const caras = [false, true].map(atras => {
    const S = atras ? resAtras : Math.min(res, Math.floor(4096 / W)), d = new Dibujo(m, S, W, H, atras); d.raglan = !!cam.raglan;
    d.todo(cam.base); if (cam.mangas) d.mangas((g, k) => { g.fillStyle = k(cam.mangas); g.fillRect(-30, -20, 120, 60); });
    cam.dibujar?.(d); if (cam.costuras !== false) d.costuras(cam.costuras || {}); return d;
  });
  let solapa = null; const so = cam.solapa;
  if (m.solapa && so) {
    solapa = lienzo(1024, 128); const g = solapa.getContext('2d'); g.fillStyle = so.color; g.fillRect(0, 0, 1024, 128);
    if (so.trama) so.trama(g, 1024, 128);
    for (const [a, b, c] of so.lineas || []) { g.fillStyle = c; g.fillRect(0, a * 128, 1024, (b - a) * 128); if (a > .8) { const w = (b - a) * 128 * .22, o = (1 - b) * 128 * .22; g.fillRect(o, 50, w, 78); g.fillRect(1024 - o - w, 50, w, 78); } }
  }
  return { frente: caras[0].g.canvas, atras: caras[1].g.canvas, relieve: caras[0].r.canvas, solapa, sinSolapa: !so, caja, interior: cam.interior || oscuro(cam.base, .62), etiqueta: cam.etiqueta === undefined ? '#d9d9d6' : cam.etiqueta, tela: { ...TELAS[cam.tela || 'punto'], ...cam.telaMas }, accesorios: cam.accesorios || [] };
}
