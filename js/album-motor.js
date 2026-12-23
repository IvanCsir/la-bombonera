// Las reglas del álbum, sin pantalla: qué hay guardado, cuántos sobres quedan, qué trae cada uno y el canje.
import { utc } from './dia.js';

export const POR_DIA = 2, TOPE = 6, EN_SOBRE = 12, CANJE = 3;
export const EPOCAS = [[1908, 1919], ...Array.from({ length: 10 }, (_, i) => [1920 + i * 10, 1929 + i * 10]), [2020, 2029]];
export const epocaDe = a => EPOCAS.findIndex(([d, h]) => a >= d && a <= h);

// tengo: { «1981-j345»: cuántas }. nuevas: las que salieron y todavía no se pegaron.
export const vacio = hoy => ({ dia: hoy, sobres: POR_DIA, epoca: null, tengo: {}, nuevas: [] });

// Suma los sobres de los días que pasaron. Si el reloj retrocede no da ni quita nada.
export function alDia(E, hoy) {
  const dias = Math.round((utc(hoy) - utc(E.dia)) / 864e5);
  return dias > 0 ? { ...E, dia: hoy, sobres: Math.max(E.sobres, Math.min(TOPE, E.sobres + dias * POR_DIA)) } : E;
}
export const repetidas = E => Object.values(E.tengo).reduce((s, n) => s + n - 1, 0);

// Abre un sobre: figuritas distintas entre sí, de las que se pasan
export function abrir(E, claves, azar = Math.random) {
  if (E.sobres < 1) return null;
  const mazo = [...claves], salen = [];
  while (salen.length < EN_SOBRE && mazo.length) salen.push(mazo.splice(Math.floor(azar() * mazo.length), 1)[0]);
  const tengo = { ...E.tengo }, estrenos = salen.filter(k => !tengo[k]);
  for (const k of salen) tengo[k] = (tengo[k] ?? 0) + 1;
  return { E: { ...E, sobres: E.sobres - 1, tengo, nuevas: [...E.nuevas, ...estrenos] }, salen, estrenos };
}

// Entrega tres repetidas, primero de las que más hay, por la figurita que falta
export function canjear(E, clave) {
  if (E.tengo[clave] || repetidas(E) < CANJE) return null;
  const tengo = { ...E.tengo };
  for (let i = 0; i < CANJE; i++) tengo[Object.keys(tengo).reduce((a, b) => tengo[b] > tengo[a] ? b : a)]--;
  tengo[clave] = 1;
  return { ...E, tengo, nuevas: [...E.nuevas, clave] };
}
