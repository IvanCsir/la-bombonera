// Las láminas de las paredes: jugadores genéricos en dos tintas y afiches.
// Todo dibujado acá: no son el retrato de nadie ni copian una foto.
import { azar, lienzo } from './planta.js';

// Una figura de pie en (x, y), de alto h. tintas: [oscura, media, clara]
export function jugador(c, x, y, h, pose, [osc, med, cla], dir = 1) {
  c.save(); c.translate(x, y); c.scale(h * dir, h); c.lineCap = c.lineJoin = 'round';
  const tramo = (color, g, ...p) => { c.strokeStyle = color; c.lineWidth = g; c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.stroke(); };
  const P = {
    festeja: { pi: [[-.05, -.46], [-.09, -.25], [-.1, -.03]], pd: [[.05, -.46], [.1, -.26], [.14, -.03]], bi: [[-.11, -.78], [-.2, -.88], [-.19, -1.05]], bd: [[.11, -.78], [.21, -.87], [.2, -1.04]] },
    corre: { pi: [[-.04, -.46], [-.14, -.3], [-.28, -.2]], pd: [[.04, -.46], [.15, -.31], [.13, -.04]], bi: [[-.11, -.78], [-.19, -.66], [-.1, -.56]], bd: [[.11, -.78], [.2, -.67], [.28, -.75]] },
    parado: { pi: [[-.05, -.46], [-.07, -.25], [-.08, -.03]], pd: [[.05, -.46], [.07, -.25], [.08, -.03]], bi: [[-.11, -.78], [-.17, -.63], [-.1, -.5]], bd: [[.11, -.78], [.17, -.63], [.1, -.5]] },
    saluda: { pi: [[-.05, -.46], [-.06, -.25], [-.08, -.03]], pd: [[.05, -.46], [.08, -.25], [.1, -.03]], bi: [[-.11, -.78], [-.18, -.63], [-.15, -.48]], bd: [[.11, -.78], [.23, -.84], [.27, -1]] },
  }[pose];
  for (const k of ['pi', 'pd']) { tramo(cla, .062, P[k][0], P[k][1]); tramo(osc, .056, P[k][1], P[k][2]); tramo(med, .012, [P[k][1][0], P[k][1][1] + .04], [P[k][1][0] + .015, P[k][1][1] + .05]); tramo(osc, .045, P[k][2], [P[k][2][0] + .06, P[k][2][1] + .012]); }
  c.fillStyle = osc; c.beginPath(); c.moveTo(-.1, -.56); c.lineTo(.1, -.56); c.lineTo(.13, -.36); c.lineTo(.015, -.36); c.lineTo(0, -.42); c.lineTo(-.015, -.36); c.lineTo(-.13, -.36); c.fill();
  for (const k of ['bi', 'bd']) { tramo(cla, .044, P[k][1], P[k][2]); tramo(med, .06, P[k][0], P[k][1]); }
  c.fillStyle = med; c.beginPath(); c.moveTo(-.05, -.845); c.quadraticCurveTo(-.13, -.83, -.145, -.78); c.lineTo(-.108, -.54); c.quadraticCurveTo(0, -.52, .108, -.54); c.lineTo(.145, -.78); c.quadraticCurveTo(.13, -.83, .05, -.845); c.fill();
  c.save(); c.clip(); c.fillStyle = cla; c.fillRect(-.2, -.725, .4, .075); c.globalAlpha = .35; c.fillStyle = osc; c.fillRect(.045, -.9, .12, .4); c.globalAlpha = .12; for (let i = 0; i < 4; i++) tramo(osc, .006, [-.1 + azar() * .2, -.8 + azar() * .1], [-.1 + azar() * .2, -.62 + azar() * .1]); c.restore();
  tramo(cla, .05, [0, -.86], [0, -.82]); c.fillStyle = cla; c.beginPath(); c.ellipse(0, -.915, .043, .056, 0, 0, 7); c.fill(); c.globalAlpha = .4; c.fillStyle = osc; c.beginPath(); c.ellipse(.022, -.91, .022, .05, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  c.beginPath(); c.ellipse(0, -.94, .05, .042, 0, Math.PI, 0); c.lineTo(.046, -.91); c.lineTo(.03, -.945); c.lineTo(-.03, -.95); c.lineTo(-.046, -.91); c.fill(); c.restore();
}
const grano = (c, w, h, n = 5000) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${azar() < .5 ? '0,0,0' : '255,240,200'},${azar() * .12})`; c.fillRect(azar() * w, azar() * h, 1 + azar() * 3, 1 + azar() * 2); } };
const fondoBorroso = (c, w, h, osc) => { // una tribuna fuera de foco
  c.save(); c.globalAlpha = .28; for (let i = 0; i < 260; i++) { c.fillStyle = osc; c.beginPath(); c.ellipse(azar() * w, h * (.05 + azar() * .5), 4 + azar() * 12, 4 + azar() * 9, 0, 0, 7); c.globalAlpha = .06 + azar() * .16; c.fill(); } c.globalAlpha = .3; c.fillStyle = osc; c.fillRect(0, h * .6, w, h * .03); c.restore();
};
export const TINTAS = { oro: ['#d8a51a', ['#3d2c0c', '#8a6414', '#edd07a']], azul: ['#1c3fa6', ['#0b1f5c', '#2a59c8', '#93b2ea']] };
// Paño de pared en dos tintas, con uno o varios jugadores
export const pano = (w, h, tinta, figuras) => lienzo(w, h, c => {
  const [fondo, t] = TINTAS[tinta]; c.fillStyle = fondo; c.fillRect(0, 0, w, h); fondoBorroso(c, w, h, t[0]);
  for (const [f, pose, e = .9, dir = 1] of figuras) jugador(c, w * f, h * .97, h * e, pose, t, dir);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = g; c.fillRect(0, 0, w, h); grano(c, w, h);
});
// Afiche angosto del auditorio: figuras apiladas sobre amarillo, con trama de puntos
export const afiche = (n, alreves) => lienzo(384, 1400, (c, w, h) => {
  const [a, b] = alreves ? ['#141824', '#e2ac22'] : ['#e2ac22', '#141824']; c.fillStyle = a; c.fillRect(0, 0, w, h);
  for (let j = 0; j < 90; j++) for (let i = 0; i < 24; i++) { const r = 7.5 * Math.abs(Math.sin(j * .08 + n) * Math.cos(i * .17 + n * 2)); if (r > 1) { c.fillStyle = b; c.globalAlpha = .55; c.beginPath(); c.arc((i + j % 2 * .5) * 16, j * 16, r, 0, 7); c.fill(); } } c.globalAlpha = 1;
  const t = alreves ? ['#c9931a', '#e8c25a', '#f6e6b8'] : ['#141824', '#1c3f9c', '#f3dfa8']; ['festeja', 'corre', 'saluda'].forEach((p, i) => jugador(c, w * (.42 + (i + n) % 2 * .16), h * (.36 + i * .32), h * .3, p, t, i % 2 ? -1 : 1)); grano(c, w, h, 3000);
});
