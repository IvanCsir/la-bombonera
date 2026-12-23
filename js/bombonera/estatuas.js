// Las estatuas de los ídolos. Los doce nombres salen de notas sobre las estatuas de la Bombonera; las poses son propias,
// por un gesto o un puesto conocido, y las caras no son un retrato.
import * as THREE from 'three';
import { aMundo, it, rotulo } from './interior.js';
import { ponerCopa } from './copas.js';
import { bola, con, en, hueso, huevo, piel, saca, tela, unir } from './escultor.js';

const V = p => new THREE.Vector3(...p), METAL = { color: '#8a6238', metal: .8, rugoso: .42, emite: .1, pulido: true };
// Cada uno: la cadera (c), cuánto se inclina para adelante (inc) y de costado (lado), la cabeza [abajo, al costado],
// y adónde llegan muñecas y pies. i es su izquierda (x positivo), d su derecha. Codos y rodillas salen solos.
// De cada mano se puede decir para dónde va (hi, hd), para dónde mira la palma (ai, ad) y cuánto se cierra (di, dd)
const PARADO = { c: [0, .93, 0], inc: 0, lado: 0, cab: [0, 0], pi: [.13, .08, .03], pd: [-.13, .08, -.02], di: .5, dd: .5 };
export const IDOLOS = {
  // las manos en las orejas
  riquelme: { nombre: 'JUAN ROMÁN RIQUELME', mi: [.172, 1.545, .0], md: [-.172, 1.545, .0], ci: [1, -.3, .2], cd: [-1, -.3, .2], hi: [-.3, 1, 0], hd: [.3, 1, 0], ai: [-.3, 0, 1], ad: [.3, 0, 1], di: .25, dd: .25, pi: [.17, .08, .02], pd: [-.17, .08, 0], inc: -.03 },
  // los brazos abiertos del gol
  palermo: { nombre: 'MARTÍN PALERMO', mi: [.66, 1.6, .12], md: [-.66, 1.6, .12], ci: [0, -1, .1], cd: [0, -1, .1], ai: [0, .2, 1], ad: [0, .2, 1], di: .12, dd: .12, cab: [-.25, 0], pi: [.12, .08, .2], pd: [-.13, .1, -.2], inc: -.06 },
  // el jueguito, con la zurda
  maradona: { nombre: 'DIEGO MARADONA', mi: [.54, 1.13, .12], md: [-.56, 1.2, .1], ci: [.2, -1, -.3], cd: [-.2, -1, -.3], ai: [0, -1, 0], ad: [0, -1, 0], di: .2, dd: .2, cab: [.3, .12], pi: [.12, .38, .34], pd: [-.09, .08, -.03], inc: -.06, pelota: [.12, .52, .45] },
  // el wing, con la pelota atada
  guillermo: { nombre: ['GUILLERMO', 'BARROS SCHELOTTO'], c: [0, .87, -.08], mi: [.36, 1, -.34], md: [-.32, 1.15, .26], ci: [.6, 0, -1], cd: [-.8, -.6, -.6], di: .75, dd: .75, cab: [.1, -.15], pi: [.1, .1, .16], pd: [-.12, .36, -.42], inc: .24, pelota: [-.04, .11, .42] },
  // la gambeta
  rojas: { nombre: ['ÁNGEL CLEMENTE', 'ROJAS'], c: [.03, .84, -.04], mi: [.62, 1.12, .1], md: [-.5, .98, .16], ci: [.2, -.6, -.8], cd: [-.4, -.4, -1], ai: [0, -1, 0], ad: [0, -1, 0], di: .25, dd: .3, cab: [.15, .3], pi: [.3, .08, .1], pd: [-.2, .1, -.18], inc: .16, lado: -.2, pelota: [.06, .11, .38] },
  // achicando, con una rodilla en el piso
  gatti: { nombre: 'HUGO ORLANDO GATTI', tipo: 'arquero', c: [0, .6, 0], mi: [.56, .84, .28], md: [-.56, .84, .28], ci: [.3, -.2, -1], cd: [-.3, -.2, -1], ai: [0, .1, 1], ad: [0, .1, 1], di: .1, dd: .1, cab: [-.08, 0], pi: [.26, .08, .24], pd: [-.14, .1, -.38], ri: [.4, .3, 1], rd: [-.3, -1, .8], inc: .14 },
  // la Libertadores en alto
  bianchi: { nombre: 'CARLOS BIANCHI', tipo: 'dt', mi: [.125, 1.8, .1], md: [-.125, 1.8, .1], ci: [1, 0, .5], cd: [-1, 0, .5], hi: [-.12, 1, 0], hd: [.12, 1, 0], ai: [-1, 0, 0], ad: [1, 0, 0], di: .3, dd: .3, cab: [-.18, 0], copa: [0, 1.85, .1] },
  // dando una indicación
  lorenzo: { nombre: ['JUAN CARLOS', 'LORENZO'], tipo: 'dt', mi: [.215, .93, .08], md: [-.38, 1.42, .4], ci: [1, 0, -.6], cd: [-.5, -1, 0], hi: [-.6, -.8, .1], ad: [.3, -1, 0], dd: 'señala', cab: [0, -.45], pi: [.13, .08, -.04], pd: [-.13, .08, .08] },
  // el capitán, con la pelota bajo el brazo
  rattin: { nombre: 'ANTONIO RATTÍN', mi: [.38, .95, .13], md: [-.215, .98, .06], ci: [.8, 0, -1], cd: [-1, 0, -.3], hi: [-.75, -.15, .3], ai: [0, 1, 0], hd: [.7, -.7, .2], di: .3, pi: [.16, .08, .04], pelota: [.295, 1.075, .08] },
  // la pelota bajo la suela y la cabeza levantada
  marzolini: { nombre: 'SILVIO MARZOLINI', mi: [.33, .9, .14], md: [-.32, .88, .02], ci: [.5, 0, -1], cd: [-.5, 0, -1], cab: [0, .3], pi: [.1, .29, .22], pd: [-.12, .08, -.06], pelota: [.1, .11, .27] },
  // el remate
  suñe: { nombre: 'RUBÉN SUÑÉ', c: [.02, .89, -.04], mi: [.53, 1.25, .28], md: [-.46, 1.12, -.26], ci: [.2, -1, 0], cd: [-.2, -1, -.3], di: .3, dd: .4, cab: [.22, 0], pi: [.12, .08, .06], pd: [-.13, .38, -.44], inc: .1, lado: .08, pelota: [-.06, .11, .3] },
  // los brazos cruzados
  mouzo: { nombre: 'ROBERTO MOUZO', mi: [-.09, 1.2, .175], md: [.09, 1.15, .215], ci: [1, -.7, .1], cd: [-1, -.7, .1], hi: [-1, .25, -.1], hd: [1, .2, -.35], ai: [0, 0, -1], ad: [0, 0, -1], di: .3, dd: .3, pi: [.17, .08, .02], pd: [-.17, .08, 0] },
};

// El codo o la rodilla entre dos puntos, doblado hacia donde se pide; devuelve también la punta, si no llegaba
function doblar(a, b, l, k, hacia) { const d = b.clone().sub(a), n = Math.min(d.length(), l + k - .004); d.normalize(); const x = (l * l - k * k + n * n) / (2 * n), h = Math.sqrt(Math.max(0, l * l - x * x)), q = V(hacia).addScaledVector(d, -V(hacia).dot(d)).normalize(); return [a.clone().addScaledVector(d, x).addScaledVector(q, h), a.clone().addScaledVector(d, n)]; }
// Un marco con y hacia un lado y z lo más cerca posible de otro
const marco = (o, y, z) => { const Y = y.clone().normalize(), Z = z.clone().addScaledVector(Y, -z.dot(Y)); if (Z.lengthSq() < 1e-4) Z.set(.1, .2, 1).addScaledVector(Y, -(Y.x * .1 + Y.y * .2 + Y.z)); Z.normalize(); return new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z).setPosition(o); };
const L = v => v.toArray();

function cabeza(M, arquero, semilla) {
  const E = o => en(M, o), pelo = arquero ? huevo([0, .012, -.03], [.098, .125, .1], .012) : huevo([0, .034, -.018], [.086, .102, .102], .01), n = [0, -.72, .69], corte = arquero ? .012 : 0;
  const greñas = con(pelo, (d, x, y, z) => { const a = Math.atan2(x, z + .02), h = x * n[0] + (y - .078) * n[1] + (z - .056) * n[2] - corte, cara = Math.abs(x) < .062 ? h : Math.max(h, z - .028); return Math.max(d + .0028 * Math.sin(a * 17 + y * 60 + semilla) + .002 * Math.sin(y * 150 + x * 70), arquero ? Math.min(cara, Math.max(z + .005, -y - .11)) : Math.max(cara, -y - .055 + z * .5)); });
  const f = [huevo([0, .02, -.01], [.075, .096, .093]), huevo([0, -.044, .02], [.055, .072, .066], .03), bola([0, -.096, .058], .02, .035), ...[-1, 1].flatMap(s => [bola([s * .04, -.022, .05], .026, .03), hueso([s * .05, -.04, 0], [s * .025, -.094, .05], .016, .014, .03)]), hueso([-.036, .034, .072], [.036, .034, .072], .011, .011, .02),
    ...[-1, 1].map(s => saca(bola([s * .031, .013, .096], .0165, .014))), ...[-1, 1].map(s => huevo([s * .031, .013, .0725], [.015, .0095, .012], .003)), hueso([0, .022, .08], [0, -.02, .101], .007, .0115, .014), ...[-1, 1].map(s => bola([s * .011, -.024, .09], .0085, .008)), hueso([-.017, -.053, .077], [.017, -.053, .077], .008, .008, .01), hueso([-.013, -.065, .076], [.013, -.065, .076], .009, .009, .01), saca(hueso([-.023, -.0585, .089], [.023, -.0585, .089], .0035, .0035, .005)), ...[-1, 1].map(s => huevo([s * .078, -.002, -.008], [.01, .031, .019], .008))];
  if (arquero) f.push(con(huevo([0, .046, -.012], [.1, .1, .106], .003), (d, x, y, z) => Math.max(d, Math.abs(y - .05 - z * .12) - .011)));
  return [...f, greñas, hueso([0, -.05, -.02], [0, -.17, -.03], .053, .058, .03)].map(E);
}
function mano(muñeca, d, palma, cierre, e, s) { // s: de qué lado va el pulgar
  const M = marco(muñeca, d, palma), f = [hueso([0, -.004, 0], [0, .025, 0], .027, .026, .02), huevo([0, .052, 0], [.041 * e, .05, .017 * e], .02)];
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .0195 * e * -s, l = [.034, .039, .036, .028][i], k = cierre === 'señala' ? i ? 1.5 : 0 : cierre * 1.5, r = .0092 * (e > 1 ? 1.45 : 1); let p = [x, .092 - Math.abs(i - 1.2) * .004, 0], g = k * .55; for (let j = 0; j < 3; j++) { const q = [p[0] + (i - 1.5) * .003 * -s * (1 - Math.min(1, k)), p[1] + Math.cos(g) * l * [1, .75, .6][j], p[2] + Math.sin(g) * l * [1, .75, .6][j]]; f.push(hueso(p, q, r, r * .94, .005)); p = q; g += k * .75; } }
  f.push(hueso([.03 * -s * e, .03, .006], [.053 * -s * e, .066, .016], .013, .0105 * (e > 1 ? 1.4 : 1), .015), hueso([.053 * -s * e, .066, .016], [.054 * -s * e, .096, .024], .0105 * (e > 1 ? 1.4 : 1), .009, .006)); return f.map(o => en(M, o));
}
export function* estatua(quien) {
  const p = { ...PARADO, ...IDOLOS[quien] }, dt = p.tipo === 'dt', arquero = p.tipo === 'arquero', C = V(p.c), M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(p.inc, 0, p.lado)).setPosition(C), T = q => V(q).applyMatrix4(M), E = (...l) => l.map(o => en(M, o)), sem = quien.length * 1.7 + quien.charCodeAt(1), manos = [];
  const arruga = (x, y, z) => { const a = Math.atan2(x, z); return .0045 * Math.sin(a * 7 + y * 9 + sem) * Math.min(1, Math.max(0, (.2 - y) * 5)) + .003 * Math.sin(y * 48 + a * 3 + sem) * Math.min(1, Math.max(0, (.26 - y) * 6)); };
  // la franja de la camiseta, en relieve
  const franja = o => dt || arquero ? o : con(o, (d, x, y) => d - .006 * Math.min(1, Math.max(0, (.068 - Math.abs(y - .235)) * 160)));
  const f = E(franja(huevo([0, .29, 0], [.187, .215, .122], .04)), franja(huevo([0, .11, 0], [.166, .2, .112], .05)), hueso([-.13, .425, -.008], [.13, .425, -.008], .058, .058, .05), hueso([0, .42, -.02], [0, .54, -.012], .085, .058, .05), ...[-1, 1].map(s => franja(huevo([s * .075, .345, .068], [.085, .07, .045], .05))));
  if (dt) f.push(...E(tela(-.24, .2, .206, .172, .64, .05, (x, y, z) => arruga(x, y, z) * .7 + (z > 0 ? .012 * Math.max(0, 1 - Math.abs(x + .012) * 90) : 0)), ...[-1, 1].flatMap(s => [hueso([s * .062, .5, .045], [s * .03, .2, .122], .012, .015, .008), huevo([s * .082, .36, .112], [.028, .045, .014], .01), hueso([s * .055, .52, .0], [s * .02, .49, .064], .013, .011, .006), hueso([s * .15, -.05, .098], [s * .085, -.05, .119], .009, .009, .006)]), hueso([0, .478, .082], [0, .24, .124], .012, .017, .004)));
  else f.push(...E(tela(-.11, .16, .197, .165, .65, .045, arruga), tela(.488, .52, .074, .07, .95, .006)));
  f.push(huevo(p.c, [.158, .13, .112], .04));
  for (const [s, m, c, h, ap, dd, pie, r] of [[1, p.mi, p.ci, p.hi, p.ai, p.di, p.pi, p.ri], [-1, p.md, p.cd, p.hd, p.ad, p.dd, p.pd, p.rd]]) {
    const hombro = T([s * .172, .415, 0]), [codo, mu] = doblar(hombro, V(m), .285, .255, c), larga = dt || arquero, brazo = codo.clone().sub(hombro), ante = mu.clone().sub(codo).normalize(), B = marco(hombro, brazo, new THREE.Vector3(0, 0, 1)), onda = (x, y, z) => .004 * Math.sin(y * 55 + Math.atan2(x, z) * 2 + sem);
    f.push(bola(L(hombro), .07, .05)); if (larga) f.push(con(hueso(L(hombro), L(codo), .068, .055, .03), (d, x, y, z) => d + .0045 * Math.sin((x + y * 1.3 + z) * 62)), con(hueso(L(codo), L(mu), .054, .041, .012), (d, x, y, z) => d + .004 * Math.sin((x * 1.2 + y + z) * 66)));
    else f.push(en(B, tela(0, .2, .071, .083, 1, .035, onda)), hueso(L(hombro), L(codo), .05, .04, .004), en(B, huevo([0, .19, .012], [.046, .08, .046], .02)), hueso(L(codo), L(mu), .04, .027, .02), huevo(L(codo.clone().addScaledVector(ante, .075)), [.044, .044, .044], .04));
    manos.push(yield* piel(mano(mu, h ? V(h) : ante, V(ap ?? [-s, 0, .3]), dd, arquero ? 1.4 : 1, s), .0092));
    const cadera = V([s * .086, -.02, 0]).add(C), [rod, tob] = doblar(cadera, V(pie), .44, .43, r ?? [s * .12, .1, 1]), muslo = rod.clone().sub(cadera), pierna = tob.clone().sub(rod).normalize(), frente = V([s * .12, 0, 1]), K = marco(cadera, muslo, frente), G = marco(rod, pierna, frente);
    f.push(bola(L(cadera), .098, .04));
    if (dt) f.push(con(hueso(L(cadera), L(rod), .1, .076, .03), (d, x, y) => d + .004 * Math.sin(y * 40 + sem)), con(hueso(L(rod), L(tob), .074, .062, .02), (d, x, y, z) => d + .004 * Math.sin(y * 52 + z * 20 + sem)), en(G, tela(.33, .425, .07, .075, 1.05, .02)));
    else f.push(en(K, tela(.02, .265, .108, .128, 1, .045, (x, y, z) => .005 * Math.sin(Math.atan2(x, z) * 6 + y * 14 + sem) * Math.min(1, y * 6))), hueso(L(cadera), L(rod), .088, .053, .004), en(K, huevo([0, .27, .022], [.066, .15, .06], .03)), bola(L(rod), .051, .03), en(G, huevo([0, .0, .034], [.032, .038, .024], .02)), hueso(L(rod), L(tob), .046, .034, .03), en(G, huevo([0, .125, -.026], [.052, .1, .045], .035)), en(G, tela(.052, .078, .0555, .0565, 1.04, .006)));
    const vuela = Math.min(1, Math.max(0, (tob.y - .1) / .25)), P = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pie[2] < -.1 ? vuela * 1.15 : pie[2] > .1 ? vuela * -.05 : 0, s * .16, 0, 'YXZ')).setPosition(tob);
    f.push(...[bola([0, -.005, -.005], .043, .02), huevo([0, -.03, .085], [.041, .034, .082], .03), huevo([0, -.022, .02], [.038, .045, .07], .03), bola([0, -.032, -.034], .036, .025), huevo([0, -.061, .045], [.045, .013, .125], .008), ...(dt ? [] : [tela(-.0, .024, .049, .047, 1.05, .006)])].map(o => en(P, o)));
  }
  if (p.pelota) f.push(con(bola(p.pelota, .11, .003), (d, x, y, z) => { const q = [x - p.pelota[0], y - p.pelota[1], z - p.pelota[2]]; return d + .004 * Math.max(0, 1 - Math.min(...q.map(v => Math.abs(Math.abs(v) - .034))) * 170); }));
  const H = M.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(p.cab[0], p.cab[1], 0, 'YXZ')).setPosition(0, .665, .012));
  return unir([yield* piel(f, .0165), yield* piel(cabeza(H, arquero, sem), .0085), ...manos]);
}

// La chapa se pone enseguida: [ancho, y0, y1, z]. La estatua se esculpe cuando alguien entra al estadio.
const encargos = [];
export function ponerEstatua(a, F, quien, [x, y, z], giro, e, [w, y0, y1, zc], FC = F, xc = 0) {
  encargos.push({ a, quien, e, donde: it(F, x, y, z, giro, { sx: e, sy: e, sz: e }), p: V(aMundo(F, [x, y, z])) });
  a.cartel(FC, xc - w / 2, xc + w / 2, y0, y1, zc, rotulo(IDOLOS[quien].nombre, { w: 1024, h: Math.round(1024 * (y1 - y0) / w), color: '#2a1c0c', fondo: '#d2a64c', ancho: .92 }), .25);
}
let trabajando = false;
export async function esculpir(ojo, avisar) { // de a una, empezando por la más cercana, y unos milisegundos por cuadro
  if (trabajando || !encargos.length) return; trabajando = true;
  while (encargos.length) {
    const cerca = encargos.reduce((m, o) => o.p.distanceToSquared(ojo) < m.p.distanceToSquared(ojo) ? o : m), { a, quien, e, donde } = encargos.splice(encargos.indexOf(cerca), 1)[0], { copa } = IDOLOS[quien]; const obra = estatua(quien); let paso;
    do { await new Promise(r => setTimeout(r, 12)); const fin = performance.now() + 7; do paso = obra.next(); while (!paso.done && performance.now() < fin); } while (!paso.done);
    a.poner(paso.value, [donde], METAL);
    if (copa) { const c = Math.cos(donde.giro), s = Math.sin(donde.giro), [p, h, q] = copa.map(v => v * e), k = .42 * e; ponerCopa(a, 'libertadores', [{ ...donde, x: donde.x + p * c + q * s, y: donde.y + h, z: donde.z - p * s + q * c, sx: k, sy: k, sz: k }]); }
    avisar();
  }
}
