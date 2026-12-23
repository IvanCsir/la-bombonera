// Las cuentas de la Copa, sin nada de pantalla. Todo el azar sale de la semilla: con el mismo equipo y el mismo día
// el resultado es siempre el mismo, así que recargar la página no da otra oportunidad.
import { azarDe, mezclar } from './base.js';

// Jugadores por línea: arquero, defensores, volantes, delanteros
export const FORMAS = { '4-3-3': [1, 4, 3, 3], '4-4-2': [1, 4, 4, 2], '3-5-2': [1, 3, 5, 2], '4-2-4': [1, 4, 2, 4], '2-3-5': [1, 2, 3, 5] };
export const LINEAS = 'ADVF';
export const RONDAS = ['16avos de final', 'Octavos de final', 'Cuartos de final', 'Semifinal', 'Final'];

export const ordenDeAnios = (planteles, semilla) => mezclar(Object.keys(planteles).filter(y => planteles[y].length >= 15), azarDe(`${semilla}|planteles`));

// Cinco rivales, del más accesible al más bravo
export const camino = (rivales, semilla) => mezclar(rivales, azarDe(`${semilla}|rivales`)).slice(0, 5).sort((a, b) => a[2] - b[2]);

const promedio = l => l.reduce((s, x) => s + x, 0) / l.length;
export const media = equipo => Math.round(promedio(equipo.map(j => j.f)));

// equipo: once {id, l: línea, f: fuerza}. Los volantes cuentan para atacar y para defender, y la formación inclina el equipo.
export function lados(equipo) {
  const de = ls => equipo.filter(j => ls.includes(j.l)).map(j => j.f), n = l => de(l).length;
  return { ataque: promedio(de('FFV')) + (n('F') - 3) * .8, defensa: promedio(de('ADV')) + (n('D') - 4) * .8 };
}

const GOLEA = { A: .01, D: .7, V: 2, F: 5 };

export function jugar(equipo, rivales, semilla) {
  const azar = azarDe(`${semilla}|${equipo.map(j => `${j.y}.${j.id}`).join('|')}`), { ataque, defensa } = lados(equipo);
  const goles = l => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= azar(); } while (p > L); return k - 1; };
  const autor = () => { let r = azar() * equipo.reduce((s, j) => s + GOLEA[j.l], 0); return equipo.find(j => (r -= GOLEA[j.l]) <= 0) ?? equipo.at(-1); };
  const partidos = [];
  for (const [r, [nombre, pais, fuerza]] of rivales.entries()) {
    const f = fuerza + r * .8; // cada ronda se juega con más en contra
    const gf = goles(1.35 * Math.exp((ataque - f - 4) / 16)), gc = goles(1.35 * Math.exp((f + 4 - defensa) / 16));
    const p = { nombre, pais, gf, gc, goles: Array.from({ length: gf }, () => ({ id: autor().id, min: 1 + Math.floor(azar() * 90) })).sort((a, b) => a.min - b.min) };
    if (gf === gc) p.pen = penales(azar, (ataque + defensa) / 2 - f);
    p.gana = p.pen ? p.pen[0] > p.pen[1] : gf > gc;
    partidos.push(p);
    if (!p.gana) break;
  }
  return partidos;
}

function penales(azar, ventaja) {
  const mete = [Math.min(.85, .75 + ventaja / 200), .75], van = [0, 0], tiros = [0, 0];
  const patea = t => { tiros[t]++; if (azar() < mete[t]) van[t]++; };
  for (let i = 0; i < 10 && van[0] + 5 - tiros[0] >= van[1] && van[1] + 5 - tiros[1] >= van[0]; i++) patea(i % 2);
  while (van[0] === van[1]) { patea(0); patea(1); }
  return van;
}
