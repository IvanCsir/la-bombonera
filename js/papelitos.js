// Los papelitos del recibimiento. Caen, giran, el mouse los sopla y quedan en el pasto. Cuando no se mueve ninguno, para.
const lienzo = document.getElementById('papelitos'), c = lienzo.getContext('2d');
const calma = matchMedia('(prefers-reduced-motion:reduce)');
const COLORES = ['#ffc629', '#ffc629', '#ffffff', '#ffffff', '#0b3a9b', '#8db5f2'], TOPE = 900;
let hojas = [], W = 0, H = 0, dpr = 1, cuadro = 0, antes = 0, soplo = null;
const azar = (a, b) => a + Math.random() * (b - a);

function medir() {
  const w = lienzo.clientWidth, h = lienzo.clientHeight; if (w === W && h === H) return;
  if (W) for (const p of hojas) { p.x *= w / W; p.y *= h / H; p.piso *= h / H; }
  W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 2); lienzo.width = W * dpr; lienzo.height = H * dpr; dibujar();
}
function dibujar() {
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
  for (const p of hojas) {
    const cg = Math.cos(p.giro), sg = Math.sin(p.giro), v = p.quieta ? .42 : Math.cos(p.vuelta);
    c.setTransform(dpr * cg, dpr * sg, -sg * v * dpr, cg * v * dpr, p.x * dpr, p.y * dpr);
    c.globalAlpha = p.quieta ? .92 : 1; c.fillStyle = p.color; c.fillRect(-p.a / 2, -p.l / 2, p.a, p.l);
  }
  c.globalAlpha = 1;
}
function paso(t) {
  cuadro = 0; const dt = Math.min(.04, (t - antes) / 1000 || .016); antes = t; let vivas = 0;
  for (const p of hojas) {
    if (p.quieta) continue; vivas++;
    p.vx += (Math.sin(t / 900 + p.fase) * 26 - p.vx * 1.1) * dt; p.vy += (p.caida - p.vy) * 2.2 * dt;
    if (soplo) { const dx = p.x - soplo.x, dy = p.y - soplo.y, d = dx * dx + dy * dy; if (d < 14000) { const f = (1 - d / 14000) * 9; p.vx += soplo.vx * f * dt; p.vy += soplo.vy * f * dt; } }
    p.x += p.vx * dt; p.y += p.vy * dt; p.giro += p.g * dt; p.vuelta += p.v * dt;
    if (p.y >= p.piso && p.vy > 0) p.quieta = true;
  }
  dibujar();
  if (vivas && visible) cuadro = requestAnimationFrame(paso);
}
let visible = true;
const seguir = () => { if (!cuadro && visible && hojas.some(p => !p.quieta)) { antes = performance.now(); cuadro = requestAnimationFrame(paso); } };
new IntersectionObserver(([e]) => { visible = e.isIntersecting; seguir(); }).observe(lienzo);
new ResizeObserver(medir).observe(lienzo);
addEventListener('pointermove', e => { const r = lienzo.getBoundingClientRect(); if (r.bottom < 0) return; soplo = { x: e.clientX - r.left, y: e.clientY - r.top, vx: e.movementX * 60, vy: e.movementY * 60 }; clearTimeout(soplo.fin); }, { passive: true });

// Sin lugar, caen de las tribunas; con x e y, salen de ahí para arriba
export function tirar({ cuantos = 120, x, y } = {}) {
  medir(); if (!W) return;
  soplo = null;
  if (W < 600) cuantos = Math.round(cuantos * .6);
  for (let i = 0; i < cuantos; i++) {
    const lejos = Math.random(), t = .55 + lejos * .75, piso = H * (.72 + lejos * .27);
    const p = { x: x ?? azar(-.02, 1.02) * W, y: y ?? azar(-.55, -.02) * H, vx: x == null ? azar(-30, 30) : azar(-230, 230), vy: x == null ? azar(20, 90) : azar(-520, -140), caida: azar(70, 125) * t * H / 800,
      a: azar(5, 9) * t, l: azar(9, 16) * t, giro: azar(0, 6.3), g: azar(-2.4, 2.4), vuelta: azar(0, 6.3), v: azar(3, 9), fase: azar(0, 6.3), piso: Math.max(piso, (y ?? 0) + 4), color: COLORES[Math.floor(Math.random() * COLORES.length)], quieta: false };
    if (calma.matches) { p.quieta = true; p.y = piso; p.x = x == null ? p.x : x + azar(-120, 120); }
    hojas.push(p);
  }
  if (hojas.length > TOPE) hojas = hojas.slice(-TOPE);
  calma.matches ? dibujar() : seguir();
}
