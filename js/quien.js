import { $, anotar, cargarJugadores, cuantos, esc, fichaDe, guardado, hoy, practica, rotulo, suave } from './base.js';
import { buscador } from './buscador.js';
import { elDe, numero, utc } from './dia.js';
import { final, racha } from './final.js';
import { cargarFoto, pintar } from './mosaico.js';
import { anotarPuntaje, botonRanking } from './ranking.js';
import { reloj } from './reloj.js';

const MAX = 6, SEGUNDOS = 45, COLUMNAS = [10, 14, 19, 26, 36, 50], PASO = 0; // PASO: intento entregado para ver otra pista, o perdido por tiempo
let D, quien, G, foto = null, busca;

const guardar = () => { if (!practica) guardado.poner('quien.hoy', G); };
const R = reloj({
  partida: () => G, segundos: SEGUNDOS, guardar, pintar: () => mostrar(true),
  texto: `Tenés seis intentos de ${SEGUNDOS} segundos. Si se acaba el tiempo perdés ese intento y se destapa otra pista.`,
  vencer() { sumar(PASO); $('aviso').textContent = G.fin ? '' : 'Se acabó el tiempo de ese intento. Hay una pista nueva.'; },
});

function empezar() {
  let id;
  if (practica) { do id = D.orden[Math.floor(Math.random() * D.orden.length)]; while (id === G?.id); }
  else id = elDe(hoy, D.orden);
  const antes = practica ? null : guardado.leer('quien.hoy');
  G = antes?.dia === hoy && antes.id === id ? antes : { dia: hoy, id, intentos: [], fin: false, gano: false };
  foto = null;
  $('dia').textContent = rotulo();
  $('aviso').textContent = '';
  mostrar();
  R.paso();
  if (D.fichas[id].foto) cargarFoto(id).then(f => { if (G.id === id) { foto = f; retrato(); } });
}

function pistas() {
  const j = quien[G.id], f = D.fichas[G.id];
  const lugar = f.lugar?.replace(/^(.+) \(\1\)$/, '$1'); // «Mendoza (Mendoza)»
  const nacio = [lugar && `en ${lugar}`, f.nac && `en ${f.nac.slice(0, 4)}`].filter(Boolean).join(', ');
  return [
    ['Años en Boca', j.desde === j.hasta ? `${j.desde}` : `De ${j.desde} a ${j.hasta}`],
    ['Puesto', j.rol || 'Sin datos'],
    ['En Boca', cuantos(f.pj, 'partido', 'partidos') + (f.g ? ` y ${cuantos(f.g, 'gol', 'goles')}` : ' y ningún gol')],
    nacio ? ['Nació', nacio.replace(/^e/, 'E')] : ['Debutó', f.debut ? `El ${new Date(utc(f.debut)).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}` : 'Sin datos'],
    ['Jugó con', f.con.map(id => quien[id].corto).join(', ').replace(/, ([^,]*)$/, ' y $1')],
    ['Iniciales', j.entero.split(/\s+/).map(p => `${p[0].toUpperCase()}.`).join(' ')],
  ];
}

const retrato = () => pintar($('foto'), foto, G.fin ? 0 : COLUMNAS[Math.min(G.intentos.length, MAX - 1)]);

function mostrar(nueva = false) {
  const j = quien[G.id], van = G.intentos.length, quedan = MAX - van;
  $('nombre').textContent = G.fin ? j.entero : '¿Quién es?';
  $('nombre').style.setProperty('--largo', G.fin ? Math.max(...j.entero.split(/\s+/).map(p => p.length)) : 1);
  $('foto').setAttribute('aria-label', !D.fichas[G.id].foto ? 'Silueta: no hay foto de este jugador' : G.fin ? `Foto de ${j.entero}` : 'Foto del jugador escondido, en mosaico');
  $('consigna').textContent = G.fin ? [j.rol, j.desde === j.hasta ? `en ${j.desde}` : `de ${j.desde} a ${j.hasta}`].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase())
    : van ? `${quedan === 1 ? 'Te queda' : 'Te quedan'} ${cuantos(quedan, 'intento', 'intentos')}.` : `Un jugador de Boca${practica ? ' al azar' : ', el mismo para todos'}. ${D.fichas[G.id].foto ? 'Cada error destapa una pista y aclara la foto.' : 'De este no hay foto, pero cada error destapa una pista.'}`;
  $('intentos').innerHTML = Array.from({ length: MAX }, (_, i) => {
    const x = G.intentos[i];
    return x === undefined ? '<li aria-label="Sin usar"></li>' : x === G.id ? '<li class="si" aria-label="Acierto"></li>' : `<li class="no" aria-label="${x === PASO ? 'Pasaste' : `No era ${esc(quien[x].entero)}`}"></li>`;
  }).join('');
  const abiertas = G.fin ? MAX : Math.min(van + 1, MAX);
  $('pistas').innerHTML = pistas().map(([t, v], i) => i < abiertas
    ? `<div class="${nueva && !G.fin && i === abiertas - 1 ? 'nueva' : ''}"><dt>${t}</dt><dd>${esc(v)}</dd></div>`
    : `<div class="tapada"><dt>${t}</dt><dd>${i === abiertas ? 'Se destapa con el próximo error' : `Faltan ${i - van} errores`}</dd></div>`).join('');
  $('buscar').hidden = G.fin;
  $('pasar').textContent = quedan === 1 ? 'Rendirse' : 'Pasar';
  retrato();
  if (G.fin) cierre(); else $('final').hidden = true;
}

function sumar(id) {
  G.intentos.push(id);
  G.gano = id === G.id;
  G.fin = G.gano || G.intentos.length >= MAX;
  guardar();
  if (!G.fin || practica) return;
  anotar('quien', G.gano);
  anotarPuntaje('quien', { intentos: G.intentos.length, ok: G.gano });
}

function intentar(id) {
  if (R.revisar() || G.fin || (id !== PASO && G.intentos.includes(id))) return;
  sumar(id);
  if (!G.fin) { R.otro(); guardar(); }
  busca.limpiar();
  $('aviso').textContent = G.fin ? '' : id === PASO ? 'Pasaste. Hay una pista nueva.' : `No era ${quien[id].entero}. Hay una pista nueva.`;
  mostrar(true);
  R.paso();
  if (G.fin) $('final').focus({ preventScroll: true }), $('nombre').scrollIntoView({ block: 'center', behavior: suave });
}

function cierre() {
  const n = G.intentos.length;
  final({
    juego: 'quien', otra: empezar, proximo: 'El próximo jugador sale',
    titulo: G.gano ? '¡Lo sacaste!' : 'Esta vez no salió',
    parrafos: [`${!G.gano ? '' : n === 1 ? 'Con una sola pista.' : `Con ${n} pistas.`}${practica ? '' : racha('quien')}`.trim(),
      `<a href="${fichaDe(quien[G.id], D.fichas[G.id].slug)}">Su historia, partido por partido</a>`],
    compartir: `¿Quién es? de Boca, n.º ${numero(hoy)}: ${G.gano ? n : 'X'}/${MAX}\n${G.intentos.map(x => x === G.id ? '🟨' : '🟦').join('')}${'⬜'.repeat(MAX - n)}`,
  });
}

$('pasar').addEventListener('click', () => intentar(PASO));
botonRanking('quien');

let ancho;
new ResizeObserver(() => { const w = $('foto').clientWidth; if (G && w !== ancho) { ancho = w; retrato(); } }).observe($('foto'));

try {
  ({ D, quien } = await cargarJugadores());
  busca = buscador({ campo: $('q'), lista: $('opciones'), jugadores: quien, vetado: id => G.intentos.includes(id), elegir: intentar });
  empezar();
} catch (e) {
  console.error(e);
  $('consigna').textContent = 'No se pudo cargar el jugador de hoy. Revisá la conexión y recargá la página.';
}
