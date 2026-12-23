// ¿De qué año es?: cuatro jugadores que coincidieron un solo año. Un intento, y suma también quien queda cerca.
import { $, anotar, bajar, cargarJugadores, cuantos, esc, foto, guardado, hoy, practica, rotulo, sorteo, suave } from './base.js';
import { numero } from './dia.js';
import { final, racha } from './final.js';
import { anotarPuntaje, botonRanking } from './ranking.js';
import { reloj } from './reloj.js';

const SEGUNDOS = 60, PUNTOS = [10, 7, 5, 3, 1, 1]; // por años de diferencia; los mismos que calcula el servidor
let D, quien, G, decada = null, elegido = null;

const puntos = () => G.anio === null ? 0 : PUNTOS[Math.abs(G.anio - G.era)] ?? 0;
const guardar = () => { if (!practica) guardado.poner('anio.hoy', G); };
const R = reloj({
  partida: () => G, segundos: SEGUNDOS, guardar, pintar: mostrar,
  texto: `Vas a ver cuatro jugadores y tenés ${SEGUNDOS} segundos para elegir el año.`,
  vencer() { terminar(null); },
});

function empezar() {
  const [era, ...ids] = sorteo(D), antes = practica ? null : guardado.leer('anio.hoy');
  G = antes?.dia === hoy && antes.era === era ? antes : { dia: hoy, era, ids, anio: undefined, fin: false };
  decada = elegido = null;
  $('dia').textContent = rotulo();
  mostrar();
  R.paso();
}

function mostrar() {
  $('consigna').textContent = G.fin ? `Era ${G.era}.` : 'Estos cuatro jugaron juntos en Boca un solo año. Acertarlo da 10 puntos, y si quedás cerca también sumás.';
  $('cuatro').innerHTML = G.ids.map(id => quien[id]).map(j => `<li>${foto(j)}<div><b>${esc(j.corto)}</b><span>${esc(j.rol)}</span></div></li>`).join('');
  $('elegir').hidden = G.fin;
  if (G.fin) return cierre();
  $('final').hidden = $('once').hidden = true;
  const hasta = +hoy.slice(0, 4);
  $('decadas').innerHTML = Array.from({ length: Math.floor(hasta / 10) - 189 }, (_, i) => 1900 + i * 10).map(d => `<button type="button" data-d="${d}" aria-pressed="${d === decada}" aria-label="Década de ${d}">${d}</button>`).join('');
  $('anios').innerHTML = decada === null ? '' : Array.from({ length: 10 }, (_, i) => decada + i).map(a => `<button type="button" data-a="${a}" aria-pressed="${a === elegido}"${a < 1908 || a > hasta ? ' disabled' : ''}>${a}</button>`).join('');
  $('confirmar').disabled = !elegido;
  $('confirmar').textContent = elegido ? `Es de ${elegido}` : decada === null ? 'Elegí una década' : 'Elegí un año';
}

function terminar(anio) {
  G.anio = anio; G.fin = true;
  if (practica) return;
  guardar();
  anotar('anio', G.anio === G.era, puntos() > 0);
  anotarPuntaje('anio', { era: G.era, anio });
}

function cierre() {
  const d = G.anio === null ? null : Math.abs(G.anio - G.era);
  final({
    juego: 'anio', otra: empezar, proximo: 'El próximo plantel sale',
    titulo: d === 0 ? '¡Justo!' : d === null ? 'Se acabó el tiempo' : d === 1 ? '¡Por un año!' : d <= 5 ? 'Anduviste cerca' : 'Esta vez no salió',
    parrafos: [`Era el plantel de <b>${G.era}</b>${d ? ` y elegiste ${G.anio}: ${cuantos(d, 'año', 'años')} de diferencia` : ''}. ${practica ? '' : `Sumaste ${cuantos(puntos(), 'punto', 'puntos')}.${racha('anio')}`}`],
    compartir: `¿De qué año es? de Boca, n.º ${numero(hoy)}: ${d === 0 ? 'lo saqué justo' : d === null ? 'me quedé sin tiempo' : `le erré por ${cuantos(d, 'año', 'años')}`}\n${'🟨'.repeat(puntos() / 2)}${'🟦'.repeat(5 - Math.floor(puntos() / 2))}`,
  });
  $('once').hidden = false;
  $('once').innerHTML = `<h2>Los que más jugaron en ${G.era}</h2><ol>${D.onces[G.era].map(([id, pj]) => `<li>${foto(quien[id])}<div><b>${esc(quien[id].corto)}</b><small>${cuantos(pj, 'partido', 'partidos')}</small></div></li>`).join('')}</ol>`;
}

$('decadas').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { decada = +b.dataset.d; elegido = null; mostrar(); $('decadas').querySelector('[aria-pressed=true]').focus(); } });
$('anios').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { elegido = +b.dataset.a; mostrar(); $('anios').querySelector('[aria-pressed=true]').focus(); } });
$('confirmar').addEventListener('click', () => {
  if (R.revisar() || G.fin || !elegido) return;
  terminar(elegido);
  mostrar(); R.paso();
  $('final').focus({ preventScroll: true });
  document.querySelector('h1').scrollIntoView({ block: 'start', behavior: suave });
});
botonRanking('anio');

try {
  [D, { quien }] = await Promise.all([bajar('anio.json'), cargarJugadores()]);
  empezar();
} catch (e) {
  console.error(e);
  $('consigna').textContent = 'No se pudo cargar el plantel de hoy. Revisá la conexión y recargá la página.';
}
