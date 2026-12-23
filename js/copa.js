// La Copa: toca un año al azar, se elige un jugador de ese plantel, y con los once se juegan cinco partidos.
import { $, anotar, bajar, cargarJugadores, cuantos, esc, foto, guardado, hoy, practica, rotulo, suave } from './base.js';
import { camino, FORMAS, jugar, LINEAS, media, ordenDeAnios, RONDAS } from './copa-motor.js';
import { numero } from './dia.js';
import { final, racha } from './final.js';
import { anotarPuntaje, botonRanking } from './ranking.js';

const CAMBIOS = 3, PUNTOS = [1, 2, 3, 5, 7, 10]; // los mismos que calcula el servidor
const LINEA = { A: ['Arqueros', 'arquero'], D: ['Defensores', 'defensor'], V: ['Volantes', 'volante'], F: ['Delanteros', 'delantero'] };
let D, quien, G, orden, rivales, partidos = null, girando = false;

// G: {dia, semilla, forma, equipo: [{y, id, l}], tiro: cuántos años salieron, abierto: hay un plantel sobre la mesa, cambios, vistos, fin}
const guardar = () => { if (!practica) guardado.poner('copa.hoy', G); };
const anioDe = () => orden[(G.tiro - 1) % orden.length];
const cupo = l => FORMAS[G.forma][LINEAS.indexOf(l)] - G.equipo.filter(j => j.l === l).length;
const lugar = ls => [...ls].find(l => cupo(l) > 0);
const conFuerza = () => G.equipo.map(j => ({ ...j, f: D.planteles[j.y].find(p => p[0] === j.id)[2] }));
const completo = () => G.equipo.length === 11;

function empezar() {
  const semilla = practica ? `practica-${Math.random()}` : `copa-${hoy}`, antes = practica ? null : guardado.leer('copa.hoy');
  orden = ordenDeAnios(D.planteles, semilla);
  rivales = camino(D.rivales, semilla);
  G = antes?.dia === hoy ? antes : { dia: hoy, semilla, forma: '4-3-3', equipo: [], tiro: 0, abierto: false, cambios: CAMBIOS, vistos: 0, fin: false };
  partidos = null;
  $('dia').textContent = rotulo();
  mostrar();
}

function mostrar() {
  document.body.classList.toggle('armado', completo());
  $('consigna').textContent = G.fin ? 'Ahora sí, la fuerza de cada uno.' : completo() ? 'Tenés los once. Son cinco partidos, y el que pierde queda afuera.'
    : 'Te toca un año de la historia de Boca y elegís a uno de ese plantel. Con los once completos, se juega la Copa.';
  cancha(); mesa();
  if (G.fin) cierre(); else $('final').hidden = true;
}

function cancha() {
  $('formas').hidden = completo();
  $('formas').innerHTML = Object.keys(FORMAS).map(f => `<button type="button" data-f="${f}" aria-pressed="${f === G.forma}"${G.equipo.length ? ' disabled' : ''}>${f}</button>`).join('');
  const equipo = conFuerza();
  $('cancha').innerHTML = [...LINEAS].reverse().map(l => {
    const van = equipo.filter(j => j.l === l);
    return `<div class="linea-cancha">${van.map(j => `<div class="puesto-cancha">${foto(quien[j.id])}<b>${esc(quien[j.id].apellido)}</b><small>${j.y}${G.fin ? `, ${j.f}` : ''}</small></div>`).join('')}${`<div class="puesto-cancha"><span class="libre" aria-label="Falta ${LINEA[l][1]}">${LINEA[l][1].slice(0, 3)}</span></div>`.repeat(cupo(l))}</div>`;
  }).join('');
}

function mesa() {
  const m = $('mesa');
  if (completo()) return copa(m);
  if (!G.abierto) {
    m.innerHTML = `<p class="toca" aria-hidden="true">19??</p><div class="mesa-acciones"><button type="button" class="entrar" id="tirar">${G.equipo.length ? 'Sortear otro año' : 'Sortear el primer año'}</button><span>${G.equipo.length ? `${G.equipo.length === 10 ? 'Falta uno' : `Faltan ${11 - G.equipo.length}`}.` : 'Antes, elegí la formación.'}</span></div>`;
    $('tirar').onclick = () => tirar(false);
    return;
  }
  const y = anioDe(), plantel = D.planteles[y].map(([id, ls]) => ({ j: quien[id], ls, ya: G.equipo.some(e => e.id === id), l: lugar(ls) }));
  const nadie = plantel.every(p => p.ya || !p.l); // ninguno entra en los puestos libres: el cambio es gratis
  m.innerHTML = `<p class="toca">${y}</p>
    <div class="mesa-acciones"><button type="button" class="liso" id="cambiar"${G.cambios || nadie ? '' : ' disabled'}>Cambiar de año</button><span>${nadie ? 'Nadie entra en los puestos libres: este cambio es gratis.' : G.cambios ? `${G.cambios === 1 ? 'Queda' : 'Quedan'} ${cuantos(G.cambios, 'cambio', 'cambios')}.` : 'No quedan cambios.'}</span></div>
    <div class="plantel" tabindex="-1">${[...LINEAS].map(l => {
      const van = plantel.filter(p => p.ls[0] === l).sort((a, b) => a.j.apellido.localeCompare(b.j.apellido));
      return van.length ? `<h3>${LINEA[l][0]}</h3>${van.map(p => `<button type="button" data-id="${p.j.id}"${p.ya || !p.l ? ' disabled' : ''}>${foto(p.j)}<span>${esc(p.j.corto)}<small>${p.ya ? 'Ya está en tu equipo' : !p.l ? 'Sin lugar en esa línea' : esc(p.j.rol) + (p.l !== l ? `, va de ${LINEA[p.l][1]}` : '')}</small></span></button>`).join('')}` : '';
    }).join('')}</div>`;
  $('cambiar').onclick = () => { if (!nadie) G.cambios--; tirar(); };
}

function tirar() {
  if (girando) return;
  G.tiro++; G.abierto = true;
  guardar(); // antes de la vuelta: recargar no da otro año
  if (suave === 'auto') return mostrar();
  girando = true;
  $('mesa').innerHTML = '<p class="toca gira"></p>';
  const e = $('mesa').firstChild, t0 = performance.now();
  (function gira(t) {
    if (t - t0 > 800) { girando = false; mostrar(); return; }
    e.textContent = orden[Math.floor(Math.random() * orden.length)];
    setTimeout(() => gira(performance.now()), 60);
  })(t0);
}

function copa(m) {
  partidos ??= jugar(conFuerza(), rivales, G.semilla);
  const van = partidos.slice(0, G.vistos), sigue = rivales[G.vistos];
  m.innerHTML = `<ol class="partidos">${van.map((p, i) => `<li class="${i === van.length - 1 && !G.fin ? 'ultimo' : ''} ${p.gana ? 'gano' : ''}"><span class="cual">${RONDAS[i]}</span>
      <div class="marcador"><span>Boca</span><span>${p.gf}</span><span>${esc(p.nombre)} <small>${esc(p.pais)}</small></span><span>${p.gc}</span></div>
      ${p.goles.length ? `<p>${p.goles.map(g => `${esc(quien[g.id].apellido)} ${g.min}'`).join(', ')}</p>` : ''}
      ${p.pen ? `<p>${p.gana ? 'Pasó Boca' : 'Quedó afuera'} por penales, ${p.pen[0]} a ${p.pen[1]}.</p>` : ''}</li>`).join('')}</ol>
    ${G.fin ? '' : `<div class="mesa-acciones"><button type="button" class="entrar" id="jugar">Jugar ${['los 16avos', 'los octavos', 'los cuartos', 'la semifinal', 'la final'][G.vistos]}</button><span>Contra ${esc(sigue[0])}, de ${esc(sigue[1])}.</span></div>`}`;
  if (!G.fin) $('jugar').onclick = () => {
    G.vistos++;
    if (G.vistos === partidos.length) terminar(); else guardar();
    mostrar();
    if (G.fin) { $('final').focus({ preventScroll: true }); $('final').scrollIntoView({ block: 'nearest', behavior: suave }); } else $('jugar').focus({ preventScroll: true });
  };
}

const llega = () => partidos.filter(p => p.gana).length;
function terminar() {
  G.fin = true;
  if (practica) return;
  guardar();
  anotar('copa', llega() === 5, true);
  anotarPuntaje('copa', { camino: partidos.map(p => !p.gana ? 'X' : p.pen ? 'P' : 'G').join(''), media: media(conFuerza()) });
}

function cierre() {
  const n = llega(), ult = partidos.at(-1), equipo = conFuerza(), mejor = [...equipo].sort((a, b) => b.f - a.f)[0], m = media(equipo);
  const donde = ['en los 16avos', 'en los octavos', 'en los cuartos', 'en la semifinal', 'en la final'][n];
  final({
    juego: 'copa', otra: empezar, proximo: 'La próxima Copa empieza',
    titulo: n === 5 ? '¡Campeón!' : n === 4 ? 'Se escapó en la final' : `Afuera ${donde}`,
    parrafos: [`${n === 5 ? `Ganaste la final contra ${esc(ult.nombre)}.` : `${ult.pen ? 'Por penales, te' : 'Te'} dejó afuera ${esc(ult.nombre)}.`} Tu equipo tenía una media de <b>${m}</b> y el mejor fue ${esc(quien[mejor.id].corto)}, de ${mejor.y}, con ${mejor.f}.`,
      practica ? '' : `Sumaste ${cuantos(PUNTOS[n], 'punto', 'puntos')}.${racha('copa')}`],
    compartir: `La Copa de Boca, n.º ${numero(hoy)}: ${n === 5 ? 'campeón' : `caí ${donde}`} con un equipo de ${m}\n${partidos.map(p => !p.gana ? '🟥' : p.pen ? '🟦' : '🟨').join('')}${n === 5 ? '🏆' : ''}`,
  });
}

$('formas').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b && !G.equipo.length && !girando) { G.forma = b.dataset.f; guardar(); mostrar(); } });
$('mesa').addEventListener('click', e => {
  const b = e.target.closest('[data-id]');
  if (!b || girando || !G.abierto) return;
  const id = +b.dataset.id, y = anioDe(), l = lugar(D.planteles[y].find(p => p[0] === id)[1]);
  if (!l || G.equipo.some(j => j.id === id)) return;
  G.equipo.push({ y, id, l });
  G.abierto = false;
  guardar(); mostrar();
  ($('tirar') ?? $('jugar')).focus({ preventScroll: true });
  $('mesa').scrollIntoView({ block: 'nearest', behavior: suave });
});
botonRanking('copa');

try {
  [D, { quien }] = await Promise.all([bajar('copa.json'), cargarJugadores()]);
  empezar();
} catch (e) {
  console.error(e);
  $('consigna').textContent = 'No se pudieron cargar los planteles. Revisá la conexión y recargá la página.';
}
