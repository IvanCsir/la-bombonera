// Qué luz hay ahora en La Boca. La salida y la puesta del sol se calculan para la Bombonera según el día del año,
// así que en invierno anochece antes que en verano.
export const LUCES = ['noche', 'alba', 'amanecer', 'manana', 'dia', 'tarde', 'atardecer', 'anochecer'];
const LAT = -34.6356, LON = -58.3648, R = Math.PI / 180;
const suave = t => t * t * (3 - 2 * t);

export const enLaBoca = (d = new Date()) => new Date(d.getTime() - 3 * 36e5); // UTC-3: leer con getUTC…

// Dos luces y cuánto hay de la segunda, de 0 a 1. `h` es la hora de Argentina, con decimales.
export function luzDe(d = new Date(), h) {
  const m = enLaBoca(d); h ??= m.getUTCHours() + m.getUTCMinutes() / 60;
  const dia = (Date.UTC(m.getUTCFullYear(), m.getUTCMonth(), m.getUTCDate()) - Date.UTC(m.getUTCFullYear(), 0, 0)) / 864e5;
  const decl = -23.44 * Math.cos(2 * Math.PI / 365 * (dia + 10)) * R;
  const medio = Math.acos(-Math.tan(LAT * R) * Math.tan(decl)) / R / 15, mediodia = 12 - (LON + 45) / 15, sale = mediodia - medio, pone = mediodia + medio;
  const marcas = [[sale - 1, 'noche'], [sale - .3, 'alba'], [sale + .5, 'amanecer'], [sale + medio * .5, 'manana'], [mediodia + .5, 'dia'], [mediodia + medio * .45, 'dia'], [pone - 1.7, 'tarde'], [pone - .3, 'atardecer'], [pone + .35, 'anochecer'], [pone + 1.1, 'noche']];
  const i = marcas.findIndex(([t]) => h < t);
  if (i <= 0) return { a: 'noche', b: 'noche', mezcla: 0 };
  const [t0, a] = marcas[i - 1], [t1, b] = marcas[i], t = (h - t0) / (t1 - t0);
  return { a, b, mezcla: suave(Math.min(1, Math.max(0, t * 2 - .5))) }; // cada foto queda sola un rato: mezcladas, las sombras se ven dobles
}
export const principal = ({ a, b, mezcla }) => mezcla < .5 ? a : b;
