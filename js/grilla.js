// La grilla: nueve casilleros, y en cada uno un jugador que cumpla la pista de su fila y la de su columna.
import { $, anotar, bajar, cargarJugadores, cuantos, esc, foto, guardado, hoy, practica, rotulo, sorteo, suave } from './base.js';
import { buscador } from './buscador.js';
import { numero } from './dia.js';
import { final, racha } from './final.js';
import { anotarPuntaje, botonRanking } from './ranking.js';
import { reloj } from './reloj.js';

const MAX = 9, SEGUNDOS = 180;
let D, quien, cumple, sinDato, G, busca, actual = null, ultimo = null; // actual: el casillero abierto

const valor = n => n <= 10 ? 30 : n <= 20 ? 20 : n <= 45 ? 12 : 6;
const pistasDe = i => [G.pistas[Math.floor(i / 3)], G.pistas[3 + i % 3]];
const posibles = i => { const [f, c] = pistasDe(i); return D.pistas[f][2].filter(id => cumple[c].has(id)); };
const llenos = () => Object.keys(G.celdas).length, usados = () => llenos() + G.errores.length;
const celdas = () => Array.from({ length: 9 }, (_, i) => G.celdas[i] ? valor(posibles(i).length) : 0);
const total = () => celdas().reduce((a, b) => a + b, 0) + (llenos() === 9 ? 30 : 0);
const guardar = () => { if (!practica) guardado.poner('grilla.hoy', G); };
const R = reloj({
  partida: () => G, segundos: SEGUNDOS, guardar, pintar: mostrar,
  texto: `Tenés ${SEGUNDOS / 60} minutos y nueve intentos para llenar los nueve casilleros.`,
  vencer() { G.tarde = true; terminar(); },
});

function empezar() {
  const pistas = sorteo(D), antes = practica ? null : guardado.leer('grilla.hoy');
  G = antes?.dia === hoy && antes.pistas.join() === pistas.join() ? antes : { dia: hoy, pistas, celdas: {}, errores: [], fin: false };
  ultimo = null;
  $('dia').textContent = rotulo();
  $('aviso').textContent = $('jugada').textContent = '';
  mostrar();
  R.paso();
}

const MAS = '<svg class="mas" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="3"/></svg>';
const LARGAS = /(Suda|Liberta|Interconti|Abbondan)(mericana|dores|nental|zieri)/g; // por dónde se cortan si no entran
function mostrar() {
  const texto = k => esc(D.pistas[k][1]), titulo = k => texto(k).replace(LARGAS, '$1\u00ad$2');
  $('consigna').textContent = G.fin && llenos() === 9 ? 'Los nueve casilleros, sin faltar ninguno.' : G.fin ? 'En los casilleros que faltaron va un ejemplo.' : 'Cada casillero lleva un jugador de Boca que cumpla la pista de su fila y la de su columna.';
  $('cuenta').textContent = `${cuantos(MAX - usados(), 'intento', 'intentos')}, ${cuantos(total(), 'punto', 'puntos')}`;
  $('cuenta').hidden = $('jugada').hidden = G.fin;
  let h = '<span></span>' + G.pistas.slice(3).map(k => `<div class="pista columna"><span>${titulo(k)}</span></div>`).join('');
  const ejemplos = new Set(Object.values(G.celdas));
  for (let i = 0; i < 9; i++) {
    if (i % 3 === 0) h += `<div class="pista"><span>${titulo(G.pistas[i / 3])}</span></div>`;
    const id = G.celdas[i], ids = posibles(i);
    if (id) h += `<div class="casillero ${ultimo === i ? 'lleno' : ''}">${foto(quien[id])}<span class="nombre">${esc(quien[id].corto)}<small>${valor(ids.length)} puntos</small></span></div>`;
    else if (G.fin) {
      const orden = ids.map(x => quien[x]).sort((a, b) => b.pj - a.pj), j = orden.find(x => !ejemplos.has(x.id)) ?? orden[0];
      ejemplos.add(j.id);
      h += `<div class="casillero vacio">${foto(j)}<span class="nombre">${esc(j.corto)}<small>Había ${ids.length}</small></span></div>`;
    } else h += `<button type="button" class="casillero ${ultimo === i ? 'error' : ''}" data-i="${i}" aria-label="${pistasDe(i).map(texto).join(' y ')}">${MAS}</button>`;
  }
  $('grilla').innerHTML = h;
  $('terminar').hidden = G.fin || !usados();
  if (G.fin) { if ($('ventana').open) $('ventana').close(); cierre(); } else $('final').hidden = true;
}

function probar(id) {
  if (R.revisar() || G.fin) return;
  const i = actual, j = quien[id], falla = pistasDe(i).filter(k => !cumple[k].has(id));
  $('ventana').close();
  // si no se sabe el dato y lo demás está bien, no se cobra
  if (falla.length && falla.every(k => sinDato[D.pistas[k][0]]?.has(id))) {
    $('jugada').textContent = `De ${j.entero} no tenemos el dato («${falla.map(k => D.pistas[k][1]).join('» ni «')}»). No gastaste el intento.`;
    return;
  }
  ultimo = i;
  if (falla.length) {
    G.errores.push([i, id]);
    $('jugada').textContent = `${j.entero} no cumple «${falla.map(k => D.pistas[k][1]).join('» ni «')}».`;
  } else {
    G.celdas[i] = id;
    $('jugada').textContent = `${j.entero} va: ${valor(posibles(i).length)} puntos.`;
  }
  if (usados() >= MAX) terminar(); else guardar();
  mostrar(); R.paso();
  if (G.fin) irAlFinal(); else ($('grilla').querySelector(`[data-i="${i}"]`) ?? $('grilla').querySelector('button'))?.focus({ preventScroll: true });
}

function terminar() {
  G.fin = true;
  if (practica) return;
  guardar();
  anotar('grilla', llenos() === 9, llenos() > 0);
  anotarPuntaje('grilla', { celdas: celdas(), errores: G.errores.length });
}
const irAlFinal = () => { $('final').focus({ preventScroll: true }); $('final').scrollIntoView({ block: 'nearest', behavior: suave }); };

function cierre() {
  const n = llenos();
  const errados = new Set(G.errores.map(e => e[0]));
  final({
    juego: 'grilla', otra: empezar, proximo: 'La próxima grilla sale',
    titulo: n === 9 ? '¡Grilla completa!' : n >= 6 ? '¡Muy buena grilla!' : n ? `Llenaste ${n} de 9` : 'Esta vez no salió',
    parrafos: [`${G.tarde ? 'Se acabó el tiempo. ' : ''}${n ? `Hiciste <b>${total()} puntos</b> con ${cuantos(n, 'casillero', 'casilleros')}` : 'No llenaste ningún casillero'}${G.errores.length ? ` y ${n ? '' : 'tuviste '}${cuantos(G.errores.length, 'error', 'errores')}` : ''}.${practica ? '' : racha('grilla')}`],
    compartir: `La grilla de Boca, n.º ${numero(hoy)}: ${n}/9, ${total()} puntos\n${[0, 3, 6].map(f => [0, 1, 2].map(c => G.celdas[f + c] ? '🟨' : errados.has(f + c) ? '🟥' : '🟦').join('')).join('\n')}`,
  });
}

$('grilla').addEventListener('click', e => {
  const b = e.target.closest('button[data-i]');
  if (!b || R.revisar() || G.fin) return;
  actual = +b.dataset.i;
  $('pide').innerHTML = pistasDe(actual).map(k => `<span>${esc(D.pistas[k][1])}</span>`).join('');
  busca.limpiar();
  $('ventana').showModal();
  $('q').focus();
});
$('cancelar').addEventListener('click', () => $('ventana').close());
$('ventana').addEventListener('click', e => { if (e.target === $('ventana')) $('ventana').close(); });
$('terminar').addEventListener('click', e => {
  // dos toques, para no cerrar la partida sin querer
  if (e.target.dataset.seguro) { delete e.target.dataset.seguro; e.target.textContent = 'Terminar acá'; if (R.revisar() || G.fin) return; terminar(); mostrar(); R.paso(); irAlFinal(); return; }
  e.target.dataset.seguro = 1;
  e.target.textContent = 'Tocá de nuevo para terminar';
  setTimeout(() => { delete e.target.dataset.seguro; e.target.textContent = 'Terminar acá'; }, 3000);
});
botonRanking('grilla');

try {
  [D, { quien }] = await Promise.all([bajar('grilla.json'), cargarJugadores()]);
  cumple = Object.fromEntries(Object.entries(D.pistas).map(([k, p]) => [k, new Set(p[2])]));
  sinDato = Object.fromEntries(Object.entries(D.sinDato).map(([k, l]) => [k, new Set(l)]));
  busca = buscador({ campo: $('q'), lista: $('opciones'), jugadores: quien, vetado: id => Object.values(G.celdas).includes(id) || G.errores.some(([i, x]) => i === actual && x === id), elegir: probar });
  empezar();
} catch (e) {
  console.error(e);
  $('consigna').textContent = 'No se pudo cargar la grilla de hoy. Revisá la conexión y recargá la página.';
}
