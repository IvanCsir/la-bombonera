// La Copa: toca un año al azar, se elige un jugador de ese plantel y dónde ponerlo, y con los once se juega la Libertadores.
// La del día es a ciegas; en el modo libre (?practica) se ve la fuerza de cada jugador.
import { $, anotar, bajar, cargarJugadores, cuantos, esc, foto, guardado, hoy, practica, rotulo, suave } from './base.js';
import { FORMAS, global, jugarCopa, lados, lineaDe, LINEAS, media, ordenDeAnios, partidosDe, PUESTOS, puestosDe, resta, RONDAS, sortear } from './copa-motor.js';
import { numero } from './dia.js';
import { final, racha } from './final.js';
import { flyer } from './flyer.js';
import { anotarPuntaje, botonRanking } from './ranking.js';

const CAMBIOS = 3, PUNTOS = [1, 2, 3, 5, 7, 10]; // los mismos que calcula el servidor
const VERSION = 7; // de lo guardado: cambia si cambian los puestos
const LINEA = { A: 'Arqueros', D: 'Defensores', V: 'Volantes', F: 'Delanteros' };
const CORTA = ['16avos', 'Octavos', 'Cuartos', 'Semifinal', 'Final'], LA = ['los 16avos', 'los octavos', 'los cuartos', 'la semifinal', 'la final'];
const COPA = '<img class="trofeo" src="fotos/trofeos/copa-libertadores.png" width="146" height="433" alt="La Copa Libertadores">';
const TOTAL = RONDAS.reduce((s, _, r) => s + partidosDe(r), 0), MINUTO = 65; // milisegundos por minuto de partido
let D, quien, G, orden, cruces, copa = null, girando = false;
let elegido = null;                        // el jugador del plantel que se está ubicando
let vivo = null;                           // el partido que se está jugando: {min, tiros, corre: hay uno por patear, fin()}
let vista = matchMedia('(max-width:760px)').matches ? 'ronda' : 'cuadro', solapa = 0;

// G: {v, dia, semilla, forma, equipo: [{y, id, l: línea, k: puesto}], tiro: cuántos años salieron, abierto: hay un plantel sobre la mesa, cambios, vistos: partidos jugados, fin}
const guardar = () => { if (!practica) guardado.poner('copa.hoy', G); };
const anioDe = () => orden[(G.tiro - 1) % orden.length];
const libres = () => puestosDe(G.forma).filter(p => !G.equipo.some(j => j.k === p.k));
const ficha = (y, id) => D.planteles[y].find(p => p[0] === id);
const conFuerza = () => { const p = puestosDe(G.forma); return G.equipo.map(j => { const [, suyos, f] = ficha(j.y, j.id); return { ...j, f: f - resta(suyos, p.find(x => x.k === j.k).sigla) }; }); };
const enTexto = suyos => { const l = suyos.split(' '); return `<b>${l.join(' ')}</b>${l.length === 1 ? ` ${PUESTOS[l[0]][1]}` : ''}`; };
const completo = () => G.equipo.length === 11, seVe = () => practica || G.fin;

function empezar() {
  const semilla = practica ? `practica-${Math.random()}` : `copa-${hoy}`, antes = practica ? null : guardado.leer('copa.hoy');
  orden = ordenDeAnios(D.planteles, semilla);
  cruces = sortear(D.rivales, semilla);
  G = antes?.dia === hoy && antes.v === VERSION ? antes : { v: VERSION, dia: hoy, semilla, forma: '4-3-3', equipo: [], tiro: 0, abierto: false, cambios: CAMBIOS, vistos: 0, fin: false };
  copa = elegido = vivo = null;
  $('dia').textContent = practica ? 'Modo libre' : rotulo();
  $('modos').children[+practica].setAttribute('aria-current', 'page');
  if (completo()) { armarCopa(); if (!G.fin && termino()) terminar(); } // se cerró la página en el último partido
  solapa = rondaDe(jugados());
  mostrar();
}

function mostrar() {
  document.body.classList.toggle('armado', completo());
  $('consigna').textContent = completo() ? (G.fin ? practica ? 'Se terminó la Copa.' : 'Ahora sí, la fuerza de cada uno.' : 'Tenés los once. Son 32 equipos, a ida y vuelta, y la final es a partido único.')
    : `Te toca un año de la historia de Boca: elegís a uno de ese plantel y dónde ponerlo. Con los once completos, se juega la Libertadores.${practica ? '' : ' En la del día no se ve la fuerza de los jugadores.'}`;
  cancha(); mesa(); cuadro();
  if (G.fin) cierre(); else $('final').hidden = true;
}

// ---------- la cancha ----------
function cancha() {
  $('formas').hidden = completo();
  $('formas').innerHTML = Object.keys(FORMAS).map(f => `<button type="button" data-f="${f}" aria-pressed="${f === G.forma}"${G.equipo.length ? ' disabled' : ''}>${f}</button>`).join('');
  const equipo = conFuerza(), puestos = puestosDe(G.forma), suyos = elegido && ficha(anioDe(), elegido)[1], filas = [...new Set(puestos.map(p => p.fila))].reverse();
  $('donde').innerHTML = elegido ? `<span>¿Dónde va <b>${esc(quien[elegido].corto)}</b>? <small>${enTexto(suyos)}</small></span> <button type="button" class="liso" id="soltar">Elegir a otro</button>` : G.abierto && !girando ? 'Elegí un jugador y después su lugar en la cancha.' : '';
  $('cancha').classList.toggle('eligiendo', !!elegido);
  $('cancha').innerHTML = filas.map(n => `<div class="linea-cancha">${puestos.filter(p => p.fila === n).map(p => {
    const j = equipo.find(e => e.k === p.k);
    if (j) return `<div class="puesto-cancha">${foto(quien[j.id])}<b>${esc(quien[j.id].apellido)}</b><small>${j.y}${seVe() ? `, <span class="fuerza">${j.f}</span>` : ''}</small></div>`;
    const menos = elegido ? resta(suyos, p.sigla) : null;
    return `<div class="puesto-cancha"><button type="button" class="libre" data-k="${p.k}"${menos === null ? ' disabled' : ''} aria-label="${p.nombre[0].toUpperCase() + p.nombre.slice(1)}${menos ? `, pierde ${menos} de fuerza` : ''}">${p.sigla}</button>${menos ? `<small>−${menos}</small>` : ''}</div>`;
  }).join('')}</div>`).join('');
  $('fuerzas').hidden = !seVe() || !equipo.length;
  if (equipo.length) {
    const { ataque, defensa } = completo() ? lados(equipo) : {};
    $('fuerzas').innerHTML = `Media <b>${media(equipo)}</b>${completo() ? ` Ataque <b>${Math.round(ataque)}</b> Defensa <b>${Math.round(defensa)}</b>` : ''}`;
  }
}

function elegir(id) {
  elegido = id;
  mostrar();
  if (!id) return;
  $('cancha').querySelector('.libre:not(:disabled)').focus({ preventScroll: true });
  if ($('donde').getBoundingClientRect().top < 60 || $('cancha').getBoundingClientRect().bottom > innerHeight) $('donde').scrollIntoView({ block: 'start', behavior: suave });
}

function ubicar(k) {
  const p = libres().find(x => x.k === k), y = anioDe();
  if (!p || !elegido || resta(ficha(y, elegido)[1], p.sigla) === null) return;
  G.equipo.push({ y, id: elegido, l: p.l, k });
  G.abierto = false; elegido = null;
  if (completo()) { armarCopa(); solapa = 0; }
  guardar(); mostrar();
  ($('tirar') ?? $('jugar')).focus({ preventScroll: true });
  $('mesa').scrollIntoView({ block: matchMedia('(max-width:760px)').matches ? 'start' : 'nearest', behavior: suave });
}

// ---------- el sorteo y el plantel ----------
function mesa() {
  const m = $('mesa');
  if (completo()) return partidos(m);
  if (!G.abierto) {
    m.innerHTML = `<p class="toca" aria-hidden="true">19??</p><div class="mesa-acciones"><button type="button" class="entrar" id="tirar">${G.equipo.length ? 'Sortear otro año' : 'Sortear el primer año'}</button><span>${G.equipo.length ? `${G.equipo.length === 10 ? 'Falta uno' : `Faltan ${11 - G.equipo.length}`}.` : 'Antes, elegí la formación.'}</span></div>`;
    $('tirar').onclick = tirar;
    return;
  }
  const y = anioDe(), quedan = libres();
  const plantel = D.planteles[y].map(([id, suyos, f]) => ({ j: quien[id], suyos, f, ya: G.equipo.some(e => e.id === id), entra: quedan.some(p => resta(suyos, p.sigla) !== null) }));
  const nadie = plantel.every(p => p.ya || !p.entra); // ninguno entra en los puestos libres: el cambio es gratis
  const alto = m.querySelector('.plantel')?.scrollTop ?? 0;
  m.innerHTML = `<p class="toca">${y}</p>
    <div class="mesa-acciones"><button type="button" class="liso" id="cambiar"${G.cambios || nadie ? '' : ' disabled'}>Cambiar de año</button><span>${nadie ? 'Nadie entra en los puestos libres: este cambio es gratis.' : G.cambios ? `${G.cambios === 1 ? 'Queda' : 'Quedan'} ${cuantos(G.cambios, 'cambio', 'cambios')}.` : 'No quedan cambios.'}</span></div>
    <div class="plantel" tabindex="-1">${[...LINEAS].map(l => {
      const van = plantel.filter(p => lineaDe(p.suyos.split(' ')[0]) === l).sort((a, b) => (practica ? b.f - a.f : 0) || a.j.apellido.localeCompare(b.j.apellido));
      return van.length ? `<h3>${LINEA[l]}</h3>${van.map(p => `<button type="button" data-id="${p.j.id}" aria-pressed="${p.j.id === elegido}"${p.ya || !p.entra ? ' disabled' : ''}>${foto(p.j)}<span>${esc(p.j.corto)}<small>${p.ya ? 'Ya está en tu equipo' : !p.entra ? 'Sin lugar en sus puestos' : enTexto(p.suyos)}</small></span>${practica ? `<span class="fuerza" aria-label="Fuerza ${p.f}">${p.f}</span>` : ''}</button>`).join('')}` : '';
    }).join('')}</div>`;
  m.querySelector('.plantel').scrollTop = alto;
  $('cambiar').onclick = () => { if (!nadie) G.cambios--; tirar(); };
}

function tirar() {
  if (girando) return;
  G.tiro++; G.abierto = true; elegido = null;
  guardar(); // antes de la vuelta: recargar no da otro año
  if (suave === 'auto') return mostrar();
  girando = true;
  cancha();
  $('mesa').innerHTML = '<p class="toca gira"></p>';
  const e = $('mesa').firstChild, t0 = performance.now();
  (function gira(t) {
    if (t - t0 > 800) { girando = false; mostrar(); return; }
    e.textContent = orden[Math.floor(Math.random() * orden.length)];
    setTimeout(() => gira(performance.now()), 60);
  })(t0);
}

// ---------- los partidos ----------
function armarCopa() { copa = jugarCopa(conFuerza(), cruces, G.semilla); }
const mia = r => copa[r].find(l => l.eq.some(e => e.boca)), yo = l => l.eq.findIndex(e => e.boca), gane = l => l.gana === yo(l);
// Cada ronda tiene ida y vuelta, menos la final. `jugados`: los que ya terminaron, sin el que está en juego
const jugados = () => G.vistos - (vivo ? 1 : 0), rondaDe = n => Math.min(RONDAS.length - 1, Math.floor(n / 2));
const termino = () => { const r = rondaDe(G.vistos - 1); return G.vistos > 0 && G.vistos === r * 2 + partidosDe(r) && (r === RONDAS.length - 1 || !gane(mia(r))); };
const cual = (r, i) => partidosDe(r) === 1 ? 'Final, partido único' : `${RONDAS[r]}, ${i ? 'vuelta' : 'ida'}`;
const rival = l => l.eq[1 - yo(l)], conPais = e => `${esc(e.nombre)}${e.pais ? ` <small>${esc(e.pais)}</small>` : ''}`;
const dedos = s => s.join(' a ');
const enArchivo = e => `${e.nombre} ${e.pais}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const SIN_ESCUDO = ['Lara F.C.']; // no se encontró: va uno liso, igual que cuando el equipo está a definir
const rutaEscudo = e => SIN_ESCUDO.includes(e.nombre) ? null : e.boca ? 'fotos/escudo.svg' : `fotos/escudos/${enArchivo(e)}.png`;
const escudo = e => !e || !rutaEscudo(e) ? '<i class="escudo liso-escudo"></i>' : `<img class="escudo" src="${rutaEscudo(e)}" alt="">`;

// Lo que pasa en la tanda: quién va a patear o cómo terminó el último
function relato(l, v) {
  const b = yo(l), nombre = x => x[0] === b ? esc(quien[x[3]].corto) : esc(l.eq[x[0]].nombre), n = v.tiros, x = l.tanda[v.corre ? n : n - 1];
  if (!x) return partidosDe(rondaDe(G.vistos - 1)) === 2 ? `Global ${dedos(global(l))}: hay penales.` : 'Sigue el empate: hay penales.';
  if (v.corre) return `${n === 10 ? 'Ahora, uno y uno. ' : ''}Patea ${nombre(x)}`;
  if (x[1]) return `<b>¡Gol${x[0] === b ? '' : ' de'} ${x[0] === b ? `de ${nombre(x)}` : nombre(x)}!</b>`;
  const arquero = x[0] === b ? `el arquero de ${esc(rival(l).nombre)}` : esc(quien[G.equipo.find(j => j.l === 'A').id].apellido);
  return x[2] === 'atajado' ? `${x[0] === b ? `${nombre(x)} pateó y lo atajó` : '¡Atajó'} ${arquero}${x[0] === b ? '.' : '!'}` : `${nombre(x)} lo ${x[2] === 'palo' ? 'estrelló en el palo' : 'tiró afuera'}.`;
}

// Un partido de Boca. Con `v`, hasta ese minuto y ese penal. Va primero el local.
function tarjeta(n, v) {
  const r = rondaDe(n), i = n - r * 2, l = mia(r), b = yo(l), p = l.partidos[i], ultimo = i === partidosDe(r) - 1;
  const goles = v ? p.goles.filter(g => g.min <= v.min) : p.goles, tanda = !ultimo || !l.pen ? null : v ? v.tiros === null ? null : l.tanda.slice(0, v.tiros) : l.tanda;
  const cuenta = t => goles.filter(g => g.t === t).length, filas = i ? [1, 0] : [0, 1], suma = global(l), fin = !v;
  const estado = v ? `<span class="reloj-vivo" aria-hidden="true">${v.tiros === null ? `${v.min > 90 || v.alargue ? 'Alargue ' : ''}${v.min}'` : 'Penales'}</span>` : '';
  const patea = v?.corre ? l.tanda[v.tiros] : null; // el que está por patear
  const penales = tanda && `<div class="penales">${v ? `<p class="relato">${relato(l, v)}</p>` : ''}${filas.map(t => { const suyos = tanda.filter(x => x[0] === t); return `<div><span>${esc(l.eq[t].nombre)}</span><span class="tiros" aria-hidden="true">${Array.from({ length: Math.max(5, suyos.length + (patea?.[0] === t ? 1 : 0)) }, (_, k) => `<i class="${suyos[k] ? `${suyos[k][1] ? 'si' : 'no'}${v && !v.corre && suyos[k] === tanda.at(-1) ? ' ahora' : ''}` : patea?.[0] === t && k === suyos.length ? 'turno' : ''}"></i>`).join('')}</span><b>${suyos.filter(x => x[1]).length}</b></div>`; }).join('')}</div>`;
  const pasa = fin && ultimo ? `<p class="destino">${partidosDe(r) === 2 ? `Global ${dedos([suma[b], suma[1 - b]])}. ` : ''}${gane(l) ? r === RONDAS.length - 1 ? 'Boca campeón' : 'Pasó Boca' : r === RONDAS.length - 1 ? `Campeón, ${esc(rival(l).nombre)}` : 'Quedó afuera'}${l.pen ? ' por penales' : p.alargue ? ' en el alargue' : ''}.</p>` : '';
  return `<li class="${v ? 'vivo' : ultimo && gane(l) ? 'gano' : ''}"><span class="cual">${cual(r, i)}${estado}</span>
    <div class="marcador">${filas.map(t => `${escudo(l.eq[t])}<span>${conPais(l.eq[t])}</span><span>${cuenta(t)}</span>`).join('')}</div>
    ${goles.length ? `<p>${goles.map(g => `${esc(g.t === b ? quien[g.id].apellido : l.eq[g.t].nombre)} ${g.min}'`).join(', ')}</p>` : ''}${penales ?? ''}${pasa}</li>`;
}

function partidos(m) {
  const n = jugados(), r = rondaDe(n), i = n - r * 2;
  let accion = '';
  if (vivo) accion = '<button type="button" class="entrar" id="saltear">Ir al resultado</button>';
  else if (!G.fin) {
    const l = mia(r), b = yo(l), g = global(l, i);
    accion = `<button type="button" class="entrar" id="jugar">Jugar ${partidosDe(r) === 1 ? 'la final' : i ? 'la vuelta' : `la ida de ${LA[r]}`}</button><button type="button" class="liso" id="todo">Simular todo</button>
      <span class="rival">${escudo(rival(l))}<span>${partidosDe(r) === 1 ? 'Contra' : b === i ? 'De local contra' : 'De visitante contra'} ${esc(rival(l).nombre)}, de ${esc(rival(l).pais)}.${i ? ` La ida terminó ${dedos([g[b], g[1 - b]])}${g[b] > g[1 - b] ? ' para Boca' : g[b] < g[1 - b] ? ' para ellos' : ''}.`.replace(/(\d+) a (\d+) para ellos/, '$2 a $1 para ellos') : ''}</span></span>`;
  }
  m.innerHTML = `<div class="copa-cabeza">${COPA}<div><h2>${G.fin ? 'El camino' : vivo ? 'En juego' : CORTA[r]}</h2><div class="mesa-acciones">${accion}</div></div></div>
    <ol class="partidos">${vivo ? tarjeta(G.vistos - 1, vivo) : ''}${Array.from({ length: n }, (_, k) => tarjeta(k)).reverse().join('')}</ol>`;
  if (vivo) $('saltear').onclick = () => vivo.fin();
  else if (!G.fin) { $('jugar').onclick = () => jugar(); $('todo').onclick = () => { do G.vistos++; while (!termino()); listo(); }; }
}

function jugar() {
  G.vistos++;
  guardar(); // antes de que empiece: recargar no lo juega de nuevo
  if (suave === 'auto') return listo();
  const n = G.vistos - 1, r = rondaDe(n), l = mia(r), p = l.partidos[n - r * 2], conPenales = l.pen && n - r * 2 === partidosDe(r) - 1;
  let turno;
  const v = vivo = { min: 0, tiros: null, corre: false, alargue: false, fin() { clearTimeout(turno); vivo = null; listo(); } };
  const redibujar = () => { const li = $('mesa').querySelector('.vivo'); if (li) li.outerHTML = tarjeta(n, v); };
  mostrar();
  $('saltear').focus({ preventScroll: true });
  $('mesa').scrollIntoView({ block: 'nearest', behavior: suave });
  const sigue = () => {
    if (v.tiros !== null) {
      if (v.tiros === l.tanda.length) return v.fin();
      if (v.corre) v.tiros++; // pateó
      v.corre = !v.corre;
      redibujar();
      turno = setTimeout(sigue, v.corre ? 1000 : v.tiros === l.tanda.length ? 2200 : 1200);
    } else if (v.min < (v.alargue ? 120 : 90)) {
      v.min++;
      if (p.goles.some(g => g.min === v.min)) redibujar(); else $('mesa').querySelector('.reloj-vivo').textContent = `${v.alargue ? 'Alargue ' : ''}${v.min}'`;
      turno = setTimeout(sigue, v.min === 90 || v.min === 120 ? 900 : MINUTO);
    } else if (p.alargue && !v.alargue) {
      v.alargue = true; redibujar(); turno = setTimeout(sigue, 900);
    } else if (conPenales) { v.tiros = 0; redibujar(); turno = setTimeout(sigue, 1600); } else v.fin();
  };
  turno = setTimeout(sigue, 500);
}

function listo() {
  if (termino()) { recien = true; terminar(); } else guardar();
  solapa = G.fin ? RONDAS.length - 1 : rondaDe(G.vistos);
  mostrar();
  if (G.fin) { $('final').focus({ preventScroll: true }); $('final').scrollIntoView({ block: 'nearest', behavior: suave }); } else $('jugar').focus({ preventScroll: true });
}

// ---------- el cuadro ----------
// De los otros cruces se ve hasta donde va Boca; cuando termina la Copa, todos
const hechos = r => G.fin ? partidosDe(r) : Math.max(0, Math.min(partidosDe(r), jugados() - r * 2)), definida = r => hechos(r) === partidosDe(r);
const breve = n => n.replace(/^Deportivo /, 'Dep. ').replace(/^Independiente (?=.)/, 'Ind. ').replace(/^Universidad (?=.)/, 'U. ').replace(/^Santiago /, 'S. ').replace(/^Atlético /, 'Atl. ').replace(/^Oriente /, 'O. ').replace(/^Rosario /, 'R. ').replace(/^(The|Jorge) /, ''); // en el cuadro completo entra poco
const equipoEn = (l, t, r) => r === 0 || definida(r - 1) ? l.eq[t] : null;
function lado(l, t, r) {
  const e = equipoEn(l, t, r), n = hechos(r), cerrada = definida(r);
  return `<div class="${e?.boca ? 'boca' : ''} ${cerrada ? l.gana === t ? 'pasa' : 'cae' : ''}"${e ? ` title="${esc(e.nombre)}${e.pais ? `, ${esc(e.pais)}` : ''}"` : ''}>${escudo(e)}<span>${e ? esc(vista === 'cuadro' ? breve(e.nombre) : e.nombre) : 'A definir'}</span><b>${e && n ? global(l, n)[t] : ''}${cerrada && l.pen ? `<small>(${l.pen[t]})</small>` : ''}</b></div>`;
}
const llave = (l, r) => `<div class="llave"><div class="cruce">${lado(l, 0, r)}${lado(l, 1, r)}</div></div>`;

function cuadro() {
  const c = $('cuadro');
  c.hidden = !completo();
  if (c.hidden) return;
  const ult = RONDAS.length - 1, campeon = G.fin ? copa[ult][0].eq[copa[ult][0].gana] : null;
  const columna = (r, desde, hasta, clase) => `<div class="columna ${clase}"><h3>${CORTA[r]}</h3><div>${copa[r].slice(desde, hasta).map(l => llave(l, r)).join('')}</div></div>`;
  const mitad = r => copa[r].length / 2, previas = RONDAS.slice(0, ult).map((_, r) => r);
  const todo = () => `<div class="arbol" tabindex="0" role="group" aria-label="Cuadro completo"><div>${previas.map(r => columna(r, 0, mitad(r), 'izq')).join('')}
    <div class="columna centro"><h3>Final</h3><div>${COPA}${llave(copa[ult][0], ult)}<p>${campeon ? `Campeón ${escudo(campeon)}<b>${esc(campeon.nombre)}</b>` : ''}</p></div></div>${previas.reverse().map(r => columna(r, mitad(r), copa[r].length, 'der')).join('')}</div></div>`;
  const porRonda = () => `<div class="solapas" role="group" aria-label="Ronda">${CORTA.map((t, r) => `<button type="button" data-r="${r}" aria-pressed="${r === solapa}"${r === 0 || definida(r - 1) ? '' : ' disabled'}>${t}</button>`).join('')}</div>
    <ul class="ronda">${[...copa[solapa]].sort((a, b) => (yo(b) >= 0) - (yo(a) >= 0)).map(l => `<li>${llave(l, solapa)}<small>${detalle(l, solapa)}</small></li>`).join('')}</ul>`;
  const antes = c.querySelector('.arbol')?.scrollLeft;
  c.innerHTML = `<header><h2>El cuadro</h2><div class="formas" role="group" aria-label="Cómo verlo">${[['ronda', 'Por ronda'], ['cuadro', 'Completo']].map(([k, t]) => `<button type="button" data-vista="${k}" aria-pressed="${k === vista}">${t}</button>`).join('')}</div></header>${vista === 'cuadro' ? todo() : porRonda()}`;
  const a = c.querySelector('.arbol');
  if (a) a.scrollLeft = antes ?? (a.querySelector('.boca')?.closest('.der') ? a.scrollWidth : 0);
}
// Los resultados de cada partido, desde el que recibe la ida
function detalle(l, r) {
  const n = hechos(r), t = l.partidos.slice(0, n).map((p, i) => partidosDe(r) === 1 ? `Partido único${p.alargue ? ', con alargue' : ''}` : `${i ? 'Vuelta' : 'Ida'} ${dedos(p.g)}`);
  return n ? `${t.join(', ')}${definida(r) && l.pen ? `, penales ${dedos(l.pen)}` : ''}` : partidosDe(r) === 1 ? 'Partido único' : 'Ida y vuelta';
}

// ---------- el final ----------
const camino = () => { const l = []; for (let r = 0; r < RONDAS.length; r++) { const x = mia(r); l.push(x); if (!gane(x)) break; } return l; };
const llega = () => camino().filter(gane).length;
function terminar() {
  G.fin = true;
  if (practica) return;
  guardar();
  anotar('copa', llega() === RONDAS.length, true);
  anotarPuntaje('copa', { camino: camino().map(l => !gane(l) ? 'X' : l.pen ? 'P' : 'G').join(''), media: media(conFuerza()) });
}

function cierre() {
  const n = llega(), va = camino(), ult = va.at(-1), equipo = conFuerza(), mejor = [...equipo].sort((a, b) => b.f - a.f)[0], m = media(equipo), campeon = n === RONDAS.length;
  const donde = `en ${LA[n]}`, otro = copa.at(-1)[0], gano = otro.eq[otro.gana];
  final({
    juego: 'copa', otra: empezar, proximo: 'La próxima Copa empieza', libre: 'Jugar en modo libre',
    titulo: campeon ? '¡Campeón de la Libertadores!' : n === RONDAS.length - 1 ? 'Se escapó en la final' : `Afuera ${donde}`,
    parrafos: [`${campeon ? `Ganaste la final contra ${esc(rival(ult).nombre)}${ult.pen ? ' por penales' : ult.partidos[0].alargue ? ' en el alargue' : ''}.` : `${ult.pen ? 'Por penales, te' : ult.partidos.at(-1).alargue ? 'En el alargue, te' : 'Te'} dejó afuera ${esc(rival(ult).nombre)}${n === RONDAS.length - 1 ? '.' : gano.nombre === rival(ult).nombre && gano.pais === rival(ult).pais ? ', que después salió campeón.' : `. El campeón fue ${esc(gano.nombre)}.`}`} Tu equipo tenía una media de <b>${m}</b> y el mejor fue ${esc(quien[mejor.id].corto)}, de ${mejor.y}, con ${mejor.f}.`,
      practica ? '' : `Sumaste ${cuantos(PUNTOS[n], 'punto', 'puntos')}.${racha('copa')}`],
    compartir: `La Copa de Boca, n.º ${numero(hoy)}: ${campeon ? 'campeón de la Libertadores' : `caí ${donde}`} con un equipo de ${m}\n${va.map(l => !gane(l) ? '🟥' : l.pen ? '🟦' : '🟨').join('')}${campeon ? '🏆' : ''}`,
  });
  mostrarFlyer({ va, ult, n, campeon, equipo, m });
}

// La imagen para las redes. Se arma apenas termina: en el celular, compartir tiene que salir del toque, sin esperas
let hechoFlyer = null, recien = false; // recien: la Copa terminó ahora, no al abrir la página
async function mostrarFlyer({ va, ult, n, campeon, equipo, m }) {
  const esta = hechoFlyer = {}, b = yo(ult), g = global(ult), r = rival(ult), puestos = puestosDe(G.forma), enFinal = n >= RONDAS.length - 1, filas = [...new Set(puestos.map(p => p.fila))].reverse();
  const datos = {
    titulo: campeon ? ['Salí campeón de la', 'Libertadores'] : [enFinal ? 'Perdí la final con' : 'Me dejó afuera', r.nombre], campeon,
    detalle: enFinal ? `Final${!ult.pen && ult.partidos[0].alargue ? ', en el alargue' : ''}` : `Global, ${RONDAS[va.length - 1].toLowerCase()}`,
    goles: [g[b], g[1 - b]], pen: ult.pen && [ult.pen[b], ult.pen[1 - b]], rival: { nombre: r.nombre, escudo: rutaEscudo(r) },
    filas: filas.map(f => puestos.filter(p => p.fila === f).map(p => { const j = equipo.find(e => e.k === p.k), q = quien[j.id]; return { nombre: q.apellido, foto: q.foto ? `fotos/jugadores/${q.id}.jpg` : null, y: j.y, f: j.f }; })),
    forma: G.forma, media: m, pasados: va.filter(gane).map(l => rutaEscudo(rival(l))).filter(Boolean), copa: 'fotos/trofeos/copa-libertadores.png',
    web: 'ivancsir.github.io/la-bombonera',
  };
  let blob;
  try { blob = await flyer(datos); } catch (e) { return console.error(e); } // sin flyer, el resto del final sigue igual
  if (esta !== hechoFlyer || !G.fin) return;
  const archivo = new File([blob], 'mi-copa-de-boca.jpg', { type: 'image/jpeg' }), url = URL.createObjectURL(blob), puede = navigator.canShare?.({ files: [archivo] });
  const botones = `${puede ? '<button type="button" data-mandar>Compartir el flyer</button>' : ''}<a class="${puede ? 'otro' : 'boton'}" href="${url}" download="${archivo.name}">Descargar el flyer</a>`;
  const img = `<img src="${url}" width="1080" height="1920" alt="Flyer con tu equipo y el resultado: ${esc(datos.titulo.join(' '))}">`;
  const caja = document.createElement('div'), v = $('mostrar');
  caja.className = 'flyer';
  caja.innerHTML = `<button type="button" class="ver" aria-label="Ver el flyer en grande">${img}</button><div class="acciones">${botones}</div>`;
  $('final').querySelector('.flyer')?.remove();
  $('final').append(caja);
  // la ventana, para que nadie se lo pierda
  v.innerHTML = `<div>${img}<div class="invita"><h2 id="tMostrar">${campeon ? '¡Que se enteren todos!' : 'Mostrá tu equipo'}</h2>
    <p>${campeon ? 'Ganaste la Libertadores con tu once.' : `Llegaste hasta ${LA[n]} con tu once.`} Subilo a tus historias y desafiá a tus amigos a armar uno mejor.</p>
    <div class="acciones">${botones}<button type="button" class="otro" data-cerrar>Ahora no</button></div><p class="nota" role="status"></p></div></div>`;
  const mandar = () => navigator.share({ files: [archivo] }).then(() => v.close(), e => { if (e.name !== 'AbortError') $('aviso').textContent = v.querySelector('.nota').textContent = 'No se pudo compartir. Probá descargarlo.'; });
  for (const b of [caja, v]) b.querySelector('[data-mandar]')?.addEventListener('click', mandar);
  caja.querySelector('.ver').onclick = () => v.showModal();
  if (recien) setTimeout(() => { if (esta === hechoFlyer && G.fin && !document.querySelector('dialog[open]')) v.showModal(); }, 1200); // primero se ve cómo terminó
  recien = false;
}

$('formas').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b && !G.equipo.length && !girando) { G.forma = b.dataset.f; elegido = null; guardar(); mostrar(); } });
$('mesa').addEventListener('click', e => {
  const b = e.target.closest('[data-id]');
  if (b && !girando && G.abierto) elegir(+b.dataset.id === elegido ? null : +b.dataset.id);
});
$('cancha').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && !girando) ubicar(b.dataset.k); });
$('donde').addEventListener('click', e => { if (e.target.id === 'soltar') { elegir(null); $('mesa').querySelector('.plantel').focus({ preventScroll: true }); $('mesa').scrollIntoView({ block: 'nearest', behavior: suave }); } });
$('cuadro').addEventListener('click', e => {
  const b = e.target.closest('[data-r],[data-vista]');
  if (!b) return;
  if (b.dataset.vista) vista = b.dataset.vista; else solapa = +b.dataset.r;
  const cual = b.dataset.vista ? `[data-vista=${vista}]` : `[data-r="${solapa}"]`;
  cuadro();
  $('cuadro').querySelector(cual).focus({ preventScroll: true });
});
$('mostrar').addEventListener('click', e => { if (e.target === $('mostrar') || e.target.closest('[data-cerrar]')) $('mostrar').close(); });
$('siglas').innerHTML = Object.entries(PUESTOS).map(([s, [, nombre]]) => `<b>${s}</b> ${nombre}`).join(', ');
botonRanking('copa');

try {
  [D, { quien }] = await Promise.all([bajar('copa.json'), cargarJugadores()]);
  empezar();
} catch (e) {
  console.error(e);
  $('consigna').textContent = 'No se pudieron cargar los planteles. Revisá la conexión y recargá la página.';
}
