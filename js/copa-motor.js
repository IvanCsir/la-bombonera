// Las cuentas de la Copa Libertadores, sin nada de pantalla. Todo el azar sale de la semilla: con el mismo equipo y el mismo día
// el resultado es siempre el mismo, así que recargar la página no da otra oportunidad.
import { azarDe, mezclar } from './base.js';

export const LINEAS = 'ADVF'; // arquero, defensores, volantes, delanteros
export const RONDAS = ['16avos de final', 'Octavos de final', 'Cuartos de final', 'Semifinal', 'Final'];

// Los puestos: los mismos en los círculos de la cancha y en los jugadores. [línea, nombre, los de al lado]
export const PUESTOS = {
  ARQ: ['A', 'arquero', ''],
  LI: ['D', 'lateral izquierdo', 'CEN VI'], CEN: ['D', 'central', 'LI LD VC'], LD: ['D', 'lateral derecho', 'CEN VD'],
  VI: ['V', 'volante izquierdo', 'LI VC PI'], VC: ['V', 'volante central', 'CEN VI VD'], VD: ['V', 'volante derecho', 'LD VC PD'],
  ENG: ['V', 'enganche', 'VI VD DEL'],
  PI: ['F', 'puntero izquierdo', 'VI DEL'], DEL: ['F', 'centrodelantero', 'PI PD ENG'], PD: ['F', 'puntero derecho', 'VD DEL'],
};
export const lineaDe = sigla => PUESTOS[sigla][0];
// Cada formación, del arco para adelante
export const FORMAS = {
  '4-3-3': 'ARQ|LI CEN CEN LD|VI VC VD|PI DEL PD', '4-3-1-2': 'ARQ|LI CEN CEN LD|VI VC VD|ENG|DEL DEL', '4-4-2': 'ARQ|LI CEN CEN LD|VI VC VC VD|DEL DEL',
  '3-4-3': 'ARQ|CEN CEN CEN|VI VC VC VD|PI DEL PD', '3-5-2': 'ARQ|CEN CEN CEN|VI VC ENG VC VD|DEL DEL', '5-3-2': 'ARQ|LI CEN CEN CEN LD|VI VC VD|DEL DEL',
};
// [{k: clave, l: línea, fila, sigla, nombre}]
export const puestosDe = forma => FORMAS[forma].split('|').flatMap((f, fila) => f.split(' ').map((sigla, n) => ({ k: `${fila}.${n}`, l: lineaDe(sigla), fila, sigla, nombre: PUESTOS[sigla][1] })));

// Cuánta fuerza pierde un jugador en un puesto: nada en los suyos, 3 en los de al lado. null si ahí no puede jugar.
export const RESTA = 3;
export function resta(suyos, sigla) {
  const l = suyos.split(' ');
  return l.includes(sigla) ? 0 : l.some(s => PUESTOS[s][2].split(' ').includes(sigla)) ? RESTA : null;
}
export const ordenDeAnios = (planteles, semilla) => mezclar(Object.keys(planteles).filter(y => planteles[y].length >= 15), azarDe(`${semilla}|planteles`));

const promedio = l => l.reduce((s, x) => s + x, 0) / l.length;
export const media = equipo => Math.round(promedio(equipo.map(j => j.f)));

// equipo: once {id, l: línea, f: fuerza}. Los volantes cuentan para atacar y para defender, y la formación inclina el equipo.
export function lados(equipo) {
  const de = ls => equipo.filter(j => ls.includes(j.l)).map(j => j.f), n = l => de(l).length;
  return { ataque: promedio(de('FFV')) + (n('F') - 3) * .8, defensa: promedio(de('ADV')) + (n('D') - 4) * .8 };
}

// Los 16 cruces de los 16avos: [el que recibe la ida, el que recibe la vuelta]. Treinta y dos equipos en dos bombos según su fuerza:
// Boca va en el de los cabezas de serie, que definen en su cancha. Dos del mismo país no se cruzan de entrada.
export function sortear(rivales, semilla) {
  const azar = azarDe(`${semilla}|cuadro`);
  const van = mezclar(rivales, azar).slice(0, 31).sort((a, b) => b[2] - a[2]).map(([nombre, pais, fuerza]) => ({ nombre, pais, ataque: fuerza, defensa: fuerza }));
  const cabezas = mezclar([{ nombre: 'Boca', pais: 'Argentina', boca: true }, ...van.slice(0, 15)], azar);
  let otros;
  for (let i = 0; i < 500; i++) { otros = mezclar(van.slice(15), azar); if (otros.every((e, k) => e.pais !== cabezas[k].pais)) break; }
  return cabezas.map((c, i) => [otros[i], c]);
}

const GOLEA = { A: .01, D: .7, V: 2, F: 5 };
const LOCAL = 2.5; // lo que suma jugar en casa
const EXTRA = [6, 1.5]; // lo que suman los rivales cuando juegan contra Boca: de entrada, y lo que se agrega en cada ronda.
// Así la gana 1 de cada 20 eligiendo a los que más jugaron, y 1 de cada 8 eligiendo siempre al de más fuerza

export const partidosDe = ronda => ronda === RONDAS.length - 1 ? 1 : 2; // la final es a partido único

// La Copa entera: cinco rondas de llaves {eq: [a, b], partidos: [{g: [goles de a, de b], goles: los de los partidos de Boca, alargue}], pen, tanda, gana: 0 o 1}
// Si el global termina igualado hay penales, sin alargue. En la final, que es un solo partido, primero se juega el alargue.
export function jugarCopa(equipo, cruces, semilla) {
  const once = equipo.map(j => `${j.y}.${j.id}.${j.k}`).sort().join('|'), nuestro = lados(equipo), rondas = [];
  for (let r = 0; r < RONDAS.length; r++) {
    rondas.push(cruces.map(eq => jugar(eq.map(e => e.boca ? { ...e, ...nuestro } : e), r, equipo, azarDe(`${semilla}|${r}|${eq.map(e => e.nombre + e.pais).join('|')}${eq.some(e => e.boca) ? once : ''}`))));
    const pasan = rondas[r].map(l => l.eq[l.gana]);
    cruces = []; for (let i = 0; i < pasan.length; i += 2) cruces.push([pasan[i], pasan[i + 1]]);
  }
  return rondas;
}

// Los goles de los dos equipos en los primeros n partidos de la llave
export const global = (llave, n = llave.partidos.length) => [0, 1].map(t => llave.partidos.slice(0, n).reduce((s, p) => s + p.g[t], 0));

function jugar(eq, ronda, equipo, azar) {
  const [a, b] = eq, boca = eq.findIndex(e => e.boca), mas = t => boca >= 0 && t !== boca ? EXTRA[0] + ronda * EXTRA[1] : 0;
  const cuantos = l => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= azar(); } while (p > L); return k - 1; };
  const autor = () => { let r = azar() * equipo.reduce((s, j) => s + GOLEA[j.l], 0); return (equipo.find(j => (r -= GOLEA[j.l]) <= 0) ?? equipo.at(-1)).id; };
  const llave = { eq, partidos: [] }, unico = partidosDe(ronda) === 1;
  for (let i = 0; i < partidosDe(ronda); i++) {
    const casa = t => mas(t) + (!unico && t === i ? LOCAL : 0);
    const espera = [1.25 * Math.exp((a.ataque + casa(0) - b.defensa - casa(1)) / 16), 1.25 * Math.exp((b.ataque + casa(1) - a.defensa - casa(0)) / 16)];
    const g = [0, 0], goles = boca < 0 ? null : [];
    const tiempo = (desde, dura) => espera.forEach((l, t) => { // los goles de esos minutos
      const n = cuantos(l * dura / 90);
      g[t] += n;
      if (goles) for (let k = 0; k < n; k++) goles.push({ t, min: desde + 1 + Math.floor(azar() * dura), id: t === boca ? autor() : null });
    });
    tiempo(0, 90);
    const alargue = unico && g[0] === g[1];
    if (alargue) tiempo(90, 30);
    llave.partidos.push({ g, goles: goles?.sort((x, y) => x.min - y.min), alargue });
  }
  const [x, y] = global(llave);
  if (x === y) Object.assign(llave, penales(azar, (a.ataque + a.defensa - b.ataque - b.defensa) / 2 + mas(0) - mas(1), boca, equipo));
  llave.gana = (llave.pen ?? [x, y])[0] > (llave.pen ?? [x, y])[1] ? 0 : 1;
  return llave;
}
// pen: [goles de a, goles de b]. tanda: los remates en orden, [equipo, entró, cómo lo erró, quién de Boca lo pateó].
// Cinco por lado, alternados, hasta que uno ya no puede alcanzar al otro. Si siguen iguales, uno y uno hasta que haya diferencia.
// Por Boca patean primero los de adelante, y el arquero al final; nadie repite hasta que patearon los once.
function penales(azar, ventaja, boca, equipo) {
  const ERRADO = ['atajado', 'atajado', 'atajado', 'palo', 'afuera'], pateadores = [...equipo].sort((x, y) => 'FVDA'.indexOf(x.l) - 'FVDA'.indexOf(y.l) || y.f - x.f);
  const v = Math.max(-20, Math.min(20, ventaja)) / 200, mete = [.75 + v, .75 - v], pen = [0, 0], tiros = [0, 0], tanda = [], primero = azar() < .5 ? 0 : 1;
  const patea = t => { const entro = azar() < mete[t], como = entro ? null : ERRADO[Math.floor(azar() * ERRADO.length)]; tanda.push([t, entro, como, t === boca ? pateadores[tiros[t] % 11].id : null]); tiros[t]++; if (entro) pen[t]++; };
  for (let i = 0; i < 10 && pen[0] + 5 - tiros[0] >= pen[1] && pen[1] + 5 - tiros[1] >= pen[0]; i++) patea(i % 2 ? 1 - primero : primero);
  while (pen[0] === pen[1]) { patea(primero); patea(1 - primero); }
  return { pen, tanda };
}
