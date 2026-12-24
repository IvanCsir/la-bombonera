// El ranking (Supabase, ver supabase/juegos.sql). Mirarlo puede cualquiera; para figurar hay que entrar con Google o con X.
import { $, cuantos, esc, guardado, hoy, JUEGOS } from './base.js';
import { cara, conCuenta, llamar, pedirCuenta, perfil, pieDeCuenta, volvio } from './cuenta.js';

// ---- Enviar ----
// Lo que se termina queda en «pendientes» hasta que el servidor lo recibe: puede faltar iniciar sesión o la conexión.
const pendientes = () => guardado.leer('pendientes') ?? [];
export function anotarPuntaje(juego, detalle) {
  guardado.poner('pendientes', [...pendientes().filter(p => p.juego !== juego || p.dia !== hoy), { juego, dia: hoy, detalle }]);
}
let enCurso = null;
const enviar = () => enCurso ??= mandarTodo().finally(() => { enCurso = null; });
async function mandarTodo() {
  for (const p of pendientes()) {
    try {
      const r = await llamar('enviar', { p_juego: p.juego, p_dia: p.dia, p_detalle: p.detalle });
      guardado.poner(`${p.juego}.puesto`, { dia: p.dia, ...r });
    } catch (e) {
      if (!/dia invalido|resultado invalido/.test(e.message)) throw e; // de hace días: ya no entra
    }
    guardado.poner('pendientes', pendientes().filter(x => x.juego !== p.juego || x.dia !== p.dia));
  }
}
if (conCuenta() && perfil() && pendientes().length) enviar().catch(() => {});

// ---- Tu puesto, en el panel del final ----
export async function puesto(caja, juego) {
  const mostrar = html => { caja.innerHTML = html; };
  const falta = () => pendientes().some(x => x.juego === juego && x.dia === hoy), seguir = () => puesto(caja, juego);
  try {
    if (falta()) {
      if (conCuenta()) mostrar('<p>Enviando tu resultado al ranking…</p>');
      if (!await pedirCuenta(caja, { desde: 'final', seguir, titulo: 'Para estar en el ranking hay que iniciar sesión' })) return;
      await enviar();
    }
    const p = guardado.leer(`${juego}.puesto`);
    mostrar(p?.dia === hoy ? `<p>${esc(perfil()?.apodo ?? '')}, quedaste <b>${p.puesto}.º de ${p.total}</b> en el ranking de hoy.</p>${p.sobre ? '<p>Completaste los cuatro juegos y ganaste un sobre. <a href="album.html">Abrilo en el álbum</a></p>' : ''}` : '');
  } catch (e) {
    if (/sin apodo|sin sesion/.test(e.message)) { guardado.poner('perfil', null); if (falta() && !caja.dataset.otra) { caja.dataset.otra = 1; return seguir(); } }
    console.warn(e);
    mostrar('<p>No se pudo conectar con el ranking. <button type="button" class="reintentar">Reintentar</button></p>');
    caja.querySelector('.reintentar').onclick = seguir;
  }
}

// ---- La tabla ----
const RONDAS = ['los 16avos', 'los octavos', 'los cuartos', 'la semifinal', 'la final'];
const COMO = {
  quien: d => d.ok ? `Al ${d.intentos === 1 ? 'primer' : `${d.intentos}.º`} intento` : 'No lo sacó',
  anio: d => d.anio === null ? 'Sin tiempo' : d.anio === d.era ? 'Justo' : `Por ${cuantos(Math.abs(d.anio - d.era), 'año', 'años')}`,
  grilla: d => `${d.llenos} de 9 casilleros`,
  copa: d => d.llega === 5 ? `Campeón, media ${d.media}` : `Cayó en ${RONDAS[d.llega]}`,
};
// La grilla se ordena por su propio puntaje, que no es el de la semana: en la tabla del día va ése
const delDia = (juego, f) => juego === 'grilla' ? f.detalle.total : f.puntos;
const CORTO = { quien: 'Quién', anio: 'Año', grilla: 'Grilla', copa: 'Copa' };
let ventana, ultimo = 0;

const jugado = juego => { const m = guardado.leer(`${juego}.hoy`); return !!m?.fin && m.dia === hoy; };
// origen: el juego desde el que se abre. Sin origen, en la portada, están los cuatro, por semana.
export async function abrirRanking(juego, cual = jugado(juego) ? 'dia' : 'semana', origen = juego) {
  if (!ventana) {
    ventana = document.createElement('dialog');
    ventana.className = 'ranking';
    ventana.setAttribute('aria-label', 'Ranking');
    ventana.addEventListener('click', e => { if (e.target === ventana) ventana.close(); });
    document.body.append(ventana);
  }
  const turno = ++ultimo, pestanias = origen ? [['Hoy', origen, 'dia'], ['Semana', origen, 'semana'], ['Los cuatro', origen, 'general']]
    : [['Los cuatro', null, 'general'], ...Object.entries(CORTO).map(([k, t]) => [t, k, 'semana'])];
  ventana.innerHTML = `<div><header><h2>${cual === 'general' ? 'Los cuatro juegos' : JUEGOS[juego].nombre}</h2><button type="button" class="cerrar" aria-label="Cerrar"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3"/></svg></button></header>
    <nav>${pestanias.map(([t, j, c]) => `<button type="button" aria-pressed="${j === juego && c === cual}">${t}</button>`).join('')}</nav><section aria-live="polite"><p>Cargando…</p></section><footer></footer></div>`;
  ventana.querySelector('.cerrar').onclick = () => ventana.close();
  ventana.querySelectorAll('nav button').forEach((b, i) => { b.onclick = () => abrirRanking(pestanias[i][1], pestanias[i][2], origen); });
  if (!ventana.open) ventana.showModal();
  const seccion = ventana.querySelector('section');
  const poner = html => { if (turno === ultimo) seccion.innerHTML = html; };
  cuentaEn(ventana.querySelector('footer'), juego, cual, origen);

  if (cual === 'dia' && !jugado(juego)) return poner('<p>El ranking del día se ve cuando terminás el tuyo, así no se escapa ninguna pista.</p>');
  try {
    if (cual === 'dia') {
      const [filas, r] = await Promise.all([llamar('ranking_dia', { p_juego: juego, p_dia: hoy }), llamar('resumen_dia', { p_juego: juego, p_dia: hoy })]);
      return poner(filas.length ? `<p>${cuantos(r.total, 'persona jugó', 'personas jugaron')} hoy${juego === 'grilla' ? '' : `, con ${String(r.promedio).replace('.', ',')} puntos de promedio`}. Si hay empate, queda arriba quien terminó antes.${juego === 'grilla' ? ' Para la semana, cada casillero vale 1 punto y la grilla completa, 10.' : ''}</p>${tabla(filas.map(f => ({ ...f, puntos: delDia(juego, f) })), f => COMO[juego](f.detalle), r.total)}` : '<p>Todavía no entró nadie al ranking de hoy.</p>');
    }
    const filas = await llamar('ranking_semana', { p_juego: cual === 'general' ? null : juego });
    const detalle = cual === 'general' ? f => Object.entries(CORTO).filter(([k]) => f[k]).map(([k, n]) => `${n}\u00a0${f[k]}`).join(', ') : f => cuantos(f.dias, 'día', 'días');
    poner(filas.length ? `<p>De lunes a domingo. Cada juego da hasta 10 puntos por día.</p>${tabla(filas, detalle)}` : '<p>Todavía no hay resultados esta semana.</p>');
  } catch (e) {
    console.warn(e);
    poner('<p>No se pudo cargar el ranking. Revisá la conexión y probá de nuevo.</p>');
  }
}
// Al pie de la ventana: entrar o salir
async function cuentaEn(pie, juego, cual, origen) {
  const seguir = async () => {
    if (conCuenta() && perfil() && pendientes().length) await enviar().catch(() => {});
    const caja = $('puesto');
    if (caja) puesto(caja, origen);
    if (ventana.open) abrirRanking(juego, cual, origen);
  };
  try {
    if (!await pedirCuenta(pie, { desde: 'ranking', seguir, titulo: 'Para estar en el ranking hay que iniciar sesión' })) return;
    pieDeCuenta(pie, seguir);
    // recién entró: lo que había jugado sin cuenta se manda ahora, y la tabla se vuelve a pedir
    if (pendientes().length) { await enviar(); if (ventana.open && pie.isConnected) abrirRanking(juego, cual, origen); }
  }
  catch (e) { console.warn(e); }
}
// Los de X llevan a su perfil
const nombre = a => a[0] === '@' ? `<a href="https://x.com/${encodeURIComponent(a.slice(1))}" target="_blank" rel="noopener nofollow">${esc(a)}</a>` : esc(a);
function tabla(filas, detalle, total = filas.length) {
  let antes = 0;
  return `<table><thead><tr><th aria-label="Puesto">N.º</th><th>Nombre</th><th>Puntos</th></tr></thead><tbody>${filas.map(f => {
    const salto = f.puesto > 100 && antes <= 100 ? '<tr class="salto"><td colspan="3">…</td></tr>' : '';
    antes = f.puesto;
    return `${salto}<tr class="${f.yo ? 'yo' : ''}"><td>${f.puesto}</td><td><div class="hincha">${cara(f.foto)}<div><b>${nombre(f.apodo)}${f.yo ? ' (vos)' : ''}</b><span>${esc(detalle(f))}</span></div></div></td><td>${f.puntos}</td></tr>`;
  }).join('')}</tbody></table>${total > filas.length ? `<p>Se muestran los 100 primeros de ${total}.</p>` : ''}`;
}

// ---- En la portada: los cinco primeros de la semana ----
export function rankingPortada(lista, boton) {
  const cargar = async () => {
    try {
      const filas = await llamar('ranking_semana', { p_juego: null });
      const ver = filas.filter((f, i) => i < 5 || f.yo);
      lista.innerHTML = ver.length ? `<ol>${ver.map(f => `<li class="${f.yo ? 'yo' : ''}"><b>${f.puesto}</b><div class="hincha">${cara(f.foto)}<div>${nombre(f.apodo)}${f.yo ? ' (vos)' : ''}</div></div><span>${cuantos(f.puntos, 'punto', 'puntos')}</span></li>`).join('')}</ol>`
        : '<p>Todavía no hay nadie en el ranking de esta semana. El primer puesto está libre.</p>';
    } catch (e) { console.warn(e); lista.innerHTML = '<p>No se pudo cargar el ranking. Revisá la conexión y probá de nuevo.</p>'; }
  };
  const abrir = () => { abrirRanking(null, 'general'); ventana.onclose = cargar; };
  boton.onclick = abrir;
  if (volvio === 'ranking') abrir();
  new IntersectionObserver(([v], o) => {
    if (!v.isIntersecting) return;
    o.disconnect(); cargar();
    addEventListener('pageshow', e => { if (e.persisted) cargar(); }); // de vuelta de un juego
  }, { rootMargin: '400px' }).observe(lista);
}

export function botonRanking(juego) {
  $('ranking').onclick = () => abrirRanking(juego);
  // de vuelta de Google o de X, a donde estaba
  if (volvio === 'ranking') abrirRanking(juego, 'semana');
  else if (volvio === 'final') new MutationObserver((_, o) => { const c = $('puesto'); if (c?.childElementCount) { o.disconnect(); c.scrollIntoView({ block: 'center' }); } }).observe($('final'), { childList: true, subtree: true });
}
