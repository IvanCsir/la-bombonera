// El ropero: la grilla, los filtros y la ficha. La tela en 3D se carga recién al abrir la primera ficha.
import './atras.js';
import { CAMISETAS, TIPOS, reconstruida } from './camisetas/catalogo.js';

const $ = id => document.getElementById(id);
const PLURAL = { titular: 'Titulares', alternativa: 'Alternativas', tercera: 'Terceras', especial: 'Especiales' };
const nombre = c => c.titulo ?? `${TIPOS[c.tipo]} de ${c.anio}`;
const foto = (c, chica) => `fotos/camisetas/${c.id}${chica ? '-chica' : ''}.webp`;
const porId = new Map(CAMISETAS.map(c => [c.id, c]));

/* ---------- La grilla ---------- */
const items = new Map(CAMISETAS.map((c, i) => {
  const li = document.createElement('li'), rotulo = c.filtrada ? 'Filtrada' : reconstruida(c) ? 'Reconstruida' : '';
  li.innerHTML = `<a href="#${c.id}"><img src="${foto(c, true)}" width="440" height="440" alt="" ${i < 12 ? '' : 'loading="lazy"'} decoding="async"><b>${c.anio}</b><span>${TIPOS[c.tipo]}</span>${rotulo ? `<i>${rotulo}</i>` : ''}</a>`;
  if (c.titulo) li.querySelector('span').insertAdjacentHTML('beforeend', `<span class="oculto">: ${c.titulo}</span>`);
  return [c.id, li];
}));
let tipo = '', lista = CAMISETAS;
function colgar() {
  lista = CAMISETAS.filter(c => !tipo || c.tipo === tipo);
  if ($('orden').value === 'nuevas') lista = [...lista].reverse();
  $('perchero').replaceChildren(...lista.map(c => items.get(c.id)));
}
const viejas = CAMISETAS.filter(reconstruida).length;
$('bajada').textContent = `${CAMISETAS.length} camisetas, de 1905 a esta temporada, modeladas en tela. Tocá una para girarla. En las ${viejas} anteriores a 1977, los tonos y los detalles son aproximados.`;
for (const t of ['', ...Object.keys(TIPOS)]) {
  const b = document.createElement('button'), n = CAMISETAS.filter(c => !t || c.tipo === t).length;
  b.type = 'button'; b.innerHTML = `${t ? PLURAL[t] : 'Todas'}<span>${n}</span>`; b.setAttribute('aria-pressed', !t);
  b.onclick = () => { tipo = t; for (const x of $('tipos').children) x.setAttribute('aria-pressed', x === b); colgar(); $('cuantas').textContent = `${n} camisetas`; };
  $('tipos').append(b);
}
$('orden').onchange = colgar;
colgar();

/* ---------- La ficha ---------- */
const ficha = $('probador'), vidriera = ficha.querySelector('.vidriera'), lienzo = $('tela');
let actual = null, taller = null, E = null, turno = 0;

function mostrar(c) {
  actual = c; const yo = ++turno;
  $('foto').src = foto(c); $('foto').alt = `Camiseta ${TIPOS[c.tipo].toLowerCase()} de ${c.anio}`;
  $('anio').textContent = c.anio; $('nombre').textContent = nombre(c);
  $('datos').textContent = [c.titulo && TIPOS[c.tipo], c.marca, c.sponsor].filter(Boolean).join(', ');
  $('nota').textContent = c.nota ?? '';
  $('salvedad').textContent = c.filtrada ? 'Hecha a partir de fotos filtradas.' : reconstruida(c) ? 'Reconstruida: tonos y detalles aproximados.' : '';
  vidriera.classList.remove('lista'); $('giro').value = 0; acercar(false);
  // La ficha es un paso del historial, así atrás la cierra; si se llegó derecho a ella, atrás vuelve a donde se estaba
  if (ficha.open || location.hash === '#' + c.id) history.replaceState(history.state, '', '#' + c.id); else history.pushState({ capa: true }, '', '#' + c.id);
  if (!ficha.open && !history.state?.capa) ficha.dataset.directa = '';
  if (!ficha.open) { ficha.showModal(); document.documentElement.style.overflow = 'hidden'; }
  ficha.scrollTop = 0;
  vestir(c, yo).catch(e => { console.warn('Sin 3D:', e.message); if (yo === turno) $('girar').hidden = true; });
}

async function vestir(c, yo) {
  taller ??= Promise.all([import('./camisetas/tela.js'), import('./camisetas/estampa.js')]).then(async ([t, e]) => { await e.cargarLetras(); return { ...t, ...e }; });
  const T = await taller, molde = await T.cargarMolde(c.molde);
  if (yo !== turno) return;
  if (!E) {
    E = new T.Estudio(lienzo, { ancho: 900, alto: 900 });
    if (!E.r.extensions.has('EXT_color_buffer_float')) { E.desechar(); throw new Error('la placa no acumula en coma flotante'); }
  }
  E.vestir(molde, T.estampar(c, { resAtras: 24 }));
  E.giro = 0; E.zoom = 1; E.centro = undefined;
  $('girar').hidden = false; medir(); andar();
}
function medir() {
  if (!E) return; const lado = Math.min(1400, Math.max(600, Math.round((vidriera.clientWidth || 600) * Math.min(devicePixelRatio, 2))));
  if (lado !== E.w) E.medida(lado, lado); E.n = 0;
}

// Cada cuadro suma unas luces más; quieta, se va afinando hasta TOPE y ahí deja de gastar batería.
const TOPE = 260; let cuadro = 0, antes = 0, tanda = 8;
function paso(t) {
  cuadro = 0; if (!ficha.open || !E) return;
  const d = t - antes; antes = t; if (d < 24) tanda = Math.min(16, tanda + 1); else if (d > 40 && d < 1000) tanda = Math.max(3, Math.floor(tanda * .7));
  const lista = vidriera.classList.contains('lista');
  E.acumular(lista ? tanda : 48);
  if (!lista) vidriera.classList.add('lista');
  if (E.n < TOPE) andar();
}
function andar() { cuadro ||= requestAnimationFrame(paso); }
function girar(g) { if (!E) return; g = ((g + 180) % 360 + 360) % 360 - 180; $('giro').value = g; E.giro = g * Math.PI / 180; E.n = 0; andar(); }
function acercar(si) { $('cerca').setAttribute('aria-pressed', si); if (!E) return; E.zoom = si ? 2.2 : 1; E.centro = si ? -18 : undefined; E.n = 0; andar(); }
$('giro').oninput = e => girar(+e.target.value);
$('cerca').onclick = () => acercar($('cerca').getAttribute('aria-pressed') !== 'true');

let agarre = null;
lienzo.onpointerdown = e => { if (e.button) return; agarre = { x: e.clientX, g: +$('giro').value }; lienzo.setPointerCapture(e.pointerId); };
lienzo.onpointermove = e => { if (agarre) girar(agarre.g - (e.clientX - agarre.x) / lienzo.clientWidth * 220); };
lienzo.onpointerup = lienzo.onpointercancel = () => { agarre = null; };
new ResizeObserver(() => { if (ficha.open && E && vidriera.classList.contains('lista')) { medir(); andar(); } }).observe(vidriera);

const correr = n => { const i = lista.indexOf(actual); mostrar(lista[(i + n + lista.length) % lista.length]); };
$('anterior').onclick = () => correr(-1); $('siguiente').onclick = () => correr(1);
$('cerrar').onclick = () => ficha.close();
ficha.onclick = e => { if (e.target === ficha) ficha.close(); };
ficha.onkeydown = e => { if (e.target.matches('input')) return; if (e.key === 'ArrowLeft') correr(-1); else if (e.key === 'ArrowRight') correr(1); };
ficha.onclose = () => {
  turno++; document.documentElement.style.overflow = ''; delete ficha.dataset.directa;
  if (!history.state?.capa) history.replaceState(null, '', location.pathname + location.search); // si no, el paso lo saca atras.js
  items.get(actual.id).querySelector('a').focus({ preventScroll: true });
};
const abrir = () => { const c = porId.get(location.hash.slice(1)); if (c && c !== (ficha.open ? actual : null)) mostrar(c); };
$('perchero').onclick = e => { const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); mostrar(porId.get(a.hash.slice(1))); };
addEventListener('hashchange', abrir); abrir();
