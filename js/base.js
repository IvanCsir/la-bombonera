// Lo que comparten los juegos del día.
import { claveDia, elDe, numero, utc } from './dia.js';

export const $ = id => document.getElementById(id);
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

export const guardado = {
  leer(k) { try { return JSON.parse(localStorage.getItem(`bombonera.${k}`)); } catch { return null; } },
  poner(k, v) { try { localStorage.setItem(`bombonera.${k}`, JSON.stringify(v)); } catch { /* sin lugar o en modo privado: se juega igual */ } },
};

export const JUEGOS = {
  quien: { nombre: '¿Quién es?', url: 'quien.html' },
  anio: { nombre: '¿De qué año es?', url: 'anio.html' },
  grilla: { nombre: 'La grilla', url: 'grilla.html' },
  copa: { nombre: 'La Copa', url: 'copa.html' },
};

// El día queda fijo al abrir la página: quien arranca a las 23:59 termina la partida de ese día.
export const hoy = claveDia(), practica = new URLSearchParams(location.search).has('practica');
export const rotulo = () => practica ? 'Práctica' : `N.º ${numero(hoy)}, ${new Date(utc(hoy)).toLocaleDateString('es-AR', { day: 'numeric', month: innerWidth < 480 ? 'short' : 'long', timeZone: 'UTC' })}`;
// a los que todos conocen por el segundo nombre
const CORTOS = { 'Juan Román Riquelme': 'Román Riquelme', 'Pedro Bonifacio Arico Suárez': 'Arico Suárez' };
export const sorteo = d => practica ? d.practica[Math.floor(Math.random() * d.practica.length)] : elDe(hoy, d.dias);

export async function bajar(archivo) {
  const r = await fetch(`datos/${archivo}`);
  if (!r.ok) throw new Error(`${archivo}: ${r.status}`);
  return r.json();
}

// Todos los que jugaron un partido oficial, por id. `D` es quien.json entero.
export async function cargarJugadores() {
  const D = await bajar('quien.json'), veces = {};
  const quien = Object.fromEntries(D.lista.map(([id, nombre, apellido, rol, desde, hasta, pj]) => {
    const entero = `${nombre} ${apellido}`.trim();
    veces[entero] = (veces[entero] ?? 0) + 1;
    return [id, { id, entero, corto: CORTOS[entero] ?? `${nombre.split(' ')[0]} ${apellido}`.trim(), apellido, rol, desde, hasta, pj, foto: !!D.fichas[id]?.foto, apellidoLlano: llano(apellido), palabras: llano(entero).split(/[\s'-]+/) }];
  }));
  for (const j of Object.values(quien)) j.repetido = veces[j.entero] > 1;
  return { D, quien };
}

// Foto del jugador, o la silueta si no hay
export const SILUETA = `<svg viewBox="0 0 100 125" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#8db5f2" d="M50 23c12 0 19 9 19 21S61 68 50 68 31 56 31 44s7-21 19-21zM6 125c1-32 13-47 33-50h22c20 3 32 18 33 50z"/></svg>`;
export const foto = j => `<span class="cara">${SILUETA}${j.foto ? `<img src="fotos/jugadores/${j.id}.jpg" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>`;
export const fichaDe = (j, slug) => `https://historiadeboca.com.ar/jugadores/${encodeURIComponent(slug)}/${j.id}/1905/${hoy.slice(0, 4)}/6.html`;

// Azar con semilla: la misma semilla da siempre la misma serie, así el del día es igual para todos
export function azarDe(semilla) {
  let h = 1779033703 ^ semilla.length;
  for (let i = 0; i < semilla.length; i++) { h = Math.imul(h ^ semilla.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); let a = (h ^ h >>> 16) >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function mezclar(lista, azar) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(azar() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; }
  return a;
}

// Racha y totales de cada juego. `sigue`: si ese resultado mantiene la racha.
export const numeros = juego => ({ jugadas: 0, ganadas: 0, racha: 0, mejor: 0, ultima: 0, ...guardado.leer(`${juego}.numeros`) });
export function anotar(juego, gano, sigue = gano) {
  const s = numeros(juego), n = numero(hoy);
  if (s.ultima === n) return;
  s.jugadas++;
  if (gano) s.ganadas++;
  s.racha = sigue ? (s.ultima === n - 1 ? s.racha + 1 : 1) : 0;
  s.mejor = Math.max(s.mejor, s.racha);
  s.ultima = n;
  guardado.poner(`${juego}.numeros`, s);
}

export const suave = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
