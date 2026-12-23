// El álbum de figuritas: de dos a seis hojas por año. Las reglas están en album-motor.js.
import { $, bajar, cuantos, esc, foto, guardado, suave } from './base.js';
import { abrir, alDia, CANJE, canjear, EN_SOBRE, EPOCAS, epocaDe, repetidas, TOPE, vacio } from './album-motor.js';
import { armar, repartirHojas } from './album-hojas.js';
import { claveDia, utc } from './dia.js';

const QUIETO = suave === 'auto';
const fecha = f => new Date(utc(f)).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const lista = l => l.join(', ').replace(/, ([^,]*)$/, ' y $1');
const rotuloEpoca = ([d, h]) => d === 1908 ? '1908 a 1919' : `${d} a ${Math.min(h, ultimo)}`;
let D, E, actual = -1, ultimo, paginas = {}, figus = {};
const vistas = []; // cada una son las dos hojas que se ven juntas: { p, h, izq, der }; izq es null en la hoja del año

// Se relee antes de cada cambio, por si el álbum está abierto en otra pestaña
const leer = () => { E = alDia(guardado.leer('album') ?? vacio(claveDia()), claveDia()); E = { ...E, nuevas: E.nuevas.filter(k => figus[k]) }; }; // una figurita puede haber salido del álbum
const guardar = nuevo => { E = nuevo; guardado.poner('album', E); };
const tiene = p => p.figus.filter(f => E.tengo[f.id]).length;

// ---- La figurita ----
const jugador = f => ({ id: f.k.slice(1), foto: true });
const resultado = f => `${f.g[0]} a ${f.g[1]}`;
const nombreDe = f => f.k[0] === 'j' ? D.jugadores[f.k.slice(1)][0] : f.k[0] === 'p' ? `${resultado(f)} a ${f.r}` : f.k[0] === 'e' ? (f.gano ? 'El equipo campeón' : f.t.startsWith('Gira') ? 'La gira por Europa' : `El equipo de ${f.a}`) : f.t;
const deTipo = (f, t) => f.k[0] === t;
const PAIS = / \((Uru|Uruguay|Bra|Brasil|Esp|Ale|Alemania|Italia|M\u00e9x|M\u00e9xico|Col|Colombia|Chi|Chile|Par|Per\u00fa|P|Bol|Ecu|Venezuela)\)$/;
const nombrePartido = f => f.pen?.[0] > f.pen?.[1] ? `Por penales a ${f.r}` : f.g[0] === f.g[1] ? `${resultado(f)} con ${f.r}` : f.g[0] > f.g[1] ? nombreDe(f) : `${resultado(f)} ante ${f.r}`;
const titulo = f => f.k[0] === 'p' ? nombrePartido(f) : nombreDe(f);
const detalle = f => f.k[0] === 'j' ? `${f.pj} PJ${f.g ? `, ${cuantos(f.g, 'gol', 'goles')}` : ''}` : f.k[0] === 'p' ? (f.oro ? `Campeón: ${f.t}` : f.t) : deTipo(f, 'e') ? f.t : deTipo(f, 't') ? `Final con ${f.r}` : `Camiseta de ${f.a}`;
const clase = f => `figu ${{ j: 'de-jugador', p: 'de-partido', e: 'de-equipo', r: 'de-ropa', t: 'de-trofeo' }[f.k[0]]}${f.oro ? ' dorada' : ''}`;
const imagen = f => f.k[0] === 'j' ? foto(jugador(f)) : `<span class="cara"><img src="fotos/${'pe'.includes(f.k[0]) ? `album/${f.foto}` : deTipo(f, 't') ? `trofeos/${f.foto}` : `camisetas/${f.k.slice(1)}-chica.webp`}" alt="" loading="lazy"></span>`;
const cuerpo = f => `${imagen(f)}<span class="pie"><b>${esc(deTipo(f, 't') ? f.t.replace(/ \d+$/, '') : titulo(f))}</b><small>${esc(deTipo(f, 't') ? `${f.a}, con ${f.r}` : detalle(f))}</small></span>`;

// ---- Las hojas ----
// Todas miden lo mismo y van llenas: 4 columnas por 4 filas, o 3 por 5 en el celular (los mismos números están en
// album.css). Para que no queden huecos algunas figuritas van más grandes: en cada hoja, primero las que más jugaron.
const chica = matchMedia('(max-width:520px)');
const tamano = () => chica.matches ? [3, 5] : [4, 4];
function ubicar(cajas, porTipo, filas, columnas, espejo) {
  const area = c => c[3] * c[4], hoja = [];
  // Las grandes arriba, y de un lado o del otro según la hoja
  const lugares = cajas.map(([t, x, y, w, h]) => [t, espejo ? columnas - x - w : x, filas - y - h, w, h]).sort((a, b) => area(b) - area(a) || a[2] - b[2] || a[1] - b[1]);
  for (const [t, x, y, w, h] of lugares) { const f = porTipo[t].shift(); f.caja = [x, y, w, h]; hoja.push(f); }
  return hoja.sort((a, b) => a.caja[1] - b.caja[1] || a.caja[0] - b.caja[0]);
}
// La primera hoja de figuritas acompaña a la del año; el resto va de a pares
function repartir(p) {
  const [C, F] = tamano();
  p.vistas = [];
  if (p.especial) { // los trofeos: doce bajo el título y el resto enfrente
    p.vistas.push(vistas.length);
    p.primeras = p.figus.slice(0, 12);
    for (const f of p.primeras) f.caja = null;
    const der = p.figus.slice(12);
    ubicar(armar(C, F, { t: der.length }).cajas, { t: [...der] }, F, C, false);
    p.figus.forEach((f, i) => { f.n = i + 1; f.v = vistas.length; });
    vistas.push({ p, h: 1, izq: null, der, hash: '#trofeos' });
    return;
  }
  const de = t => p.figus.filter(f => f.k[0] === t), [equipo, ...otros] = de('e'), v = de('j');
  v.splice(5, 0, ...de('r'));
  const porTipo = { a: [...otros, ...de('p')], v };
  const hojas = repartirHojas(C, F, porTipo.a.length, v.length).map((cajas, i) => ubicar(cajas, porTipo, F, C, i % 2 === 1));
  p.equipo = equipo;
  equipo.caja = null;
  for (let i = 0; i < hojas.length; i += i ? 2 : 1) {
    const izq = i ? hojas[i] : null, der = hojas[i ? i + 1 : 0];
    p.vistas.push(vistas.length);
    for (const f of [...(izq ?? [equipo]), ...der]) f.v = vistas.length;
    vistas.push({ p, h: p.vistas.length, izq, der, hash: i ? `#${p.a}-${p.vistas.length}` : `#${p.a}` });
  }
  [equipo, ...hojas.flat()].forEach((f, i) => { f.n = i + 1; });
}
const nuevasEn = v => E.nuevas.filter(k => figus[k]?.v === v);
function lugar(f) {
  const c = E.tengo[f.id];
  return c
    ? `<button type="button" class="${clase(f)}${E.nuevas.includes(f.id) ? ' pega' : ''}" data-id="${f.id}" style="--gira:${f.k[0] === 'e' ? 0 : ((f.n * 7) % 5 - 2) * .45}deg;--orden:${nuevasEn(f.v).indexOf(f.id)}">${cuerpo(f)}${c > 1 ? `<span class="veces" aria-label="Tenés ${c}">×${c}</span>` : ''}</button>`
    : `<button type="button" class="hueco${f.oro ? ' oro' : ''}" data-id="${f.id}" aria-label="Te falta la ${f.n}: ${esc(titulo(f))}"><b>${f.n}</b><span>${esc(titulo(f))}</span>${f.k[0] === 'e' ? `<small>${esc(f.t)}</small>` : ''}</button>`;
}
const lugares = l => `<ul class="lugares">${l.map(f => { const [x, y, w, h] = f.caja ?? []; return `<li${f.caja ? ` class="${h > 1 && w > 1 ? 'gran' : w > 1 && 'jr'.includes(f.k[0]) ? 'acostada' : ''}" style="grid-area:${y + 1}/${x + 1}/span ${h}/span ${w}"` : ''}>${lugar(f)}</li>`; }).join('')}</ul>`;
function hojaAnio({ p, h, izq }) {
  if (izq) return `<header><h2>${p.a}</h2><span>Hoja ${h} de ${p.vistas.length}</span></header>${lugares(izq)}`;
  if (p.especial) return `<header><h2>${esc(p.lema)}</h2></header><p class="texto">${esc(p.texto)}</p>${lugares(p.primeras)}`;
  const [g, e, l] = p.n, gol = p.gol && D.jugadores[p.gol[0]][0];
  return `<header><h2>${p.a}</h2><p class="lema">${esc(p.lema)}</p></header>
    ${p.copas.length ? `<ul class="copas" aria-label="Títulos">${p.copas.map(c => `<li>Campeón<b>${esc(c)}</b></li>`).join('')}</ul>` : ''}
    <div class="grande">${lugar(p.equipo)}</div>
    <p class="texto">${esc(p.texto)}</p>
    <dl class="numeros"><div><dt>Ganó</dt><dd>${g}</dd></div><div><dt>Empató</dt><dd>${e}</dd></div><div><dt>Perdió</dt><dd>${l}</dd></div>${gol ? `<div class="gol"><dt>Goleador</dt><dd>${esc(gol)}, ${p.gol[1]}</dd></div>` : ''}</dl>`;
}
function hojaFigus({ p, der }) {
  const n = tiene(p), van = p.figus.length;
  return `<header><h3>${n === van ? (p.especial ? 'Vitrina completa' : 'Año completo') : `Tenés ${n} de ${van}`}</h3><i class="llena" style="--van:${n / van}"></i></header>${lugares(der)}`;
}
function mostrar(v, { sentido = 0, foco = false } = {}) {
  actual = v;
  const vista = vistas[v], { p, h, hash } = vista, libro = $('libro');
  libro.classList.toggle('campeon', !!p.especial || p.copas.length > 0);
  libro.classList.toggle('especial', !!p.especial);
  libro.classList.toggle('sigue', h > 1);
  libro.dataset.epoca = p.especial ? 't' : epocaDe(p.a);
  $('hojaAnio').className = `hoja ${h > 1 ? 'hoja-figus' : 'hoja-anio'}`;
  $('hojaAnio').innerHTML = hojaAnio(vista);
  $('hojaFigus').innerHTML = hojaFigus(vista);
  libro.hidden = $('pasar').hidden = false;
  if (sentido && !QUIETO) libro.animate([{ transform: `perspective(1800px) translateX(${sentido * 26}px) rotateY(${sentido * -7}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
  for (const [id, d, t] of [['antes', -1, 'anterior'], ['despues', 1, 'siguiente']]) {
    const b = $(id), otra = vistas[v + d];
    b.disabled = !otra;
    b.innerHTML = !otra ? '' : otra.p === p ? `<span>Hoja ${t}</span>${otra.h} de ${p.vistas.length}` : otra.p.especial ? '<span>Especial</span>Trofeos' : `<span>Año ${t}</span>${otra.p.a}`;
  }
  // Al verlas ya quedan pegadas
  if (nuevasEn(v).length) guardar({ ...E, nuevas: E.nuevas.filter(k => figus[k]?.v !== v) });
  if (location.hash !== hash) history.replaceState(null, '', hash);
  document.title = `${p.especial ? '' : `${p.a}: `}${p.lema}${h > 1 ? `, hoja ${h}` : ''}. El álbum de Boca`;
  $('aviso').textContent = '';
  tablero();
  if (foco) libro.scrollIntoView({ block: 'start', behavior: suave });
}

// ---- Los sobres y el índice ----
function tablero() {
  const total = Object.keys(figus).length, mias = Object.keys(E.tengo).filter(k => figus[k]).length, r = repetidas(E);
  const llenas = D.paginas.filter(p => tiene(p) === p.figus.length).length;
  $('total').textContent = `${mias.toLocaleString('es-AR')} de ${total.toLocaleString('es-AR')}`;
  $('estado').textContent = mias ? [`Tenés ${cuantos(mias, 'figurita', 'figuritas')}`, r && cuantos(r, 'repetida', 'repetidas'), llenas && cuantos(llenas, 'año completo', 'años completos')].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' y $1') + '.'
    : 'Los jugadores de cada año, de 1908 a hoy. Hay dos sobres nuevos por día, con doce figuritas cada uno.';
  $('kiosco').hidden = false;
  $('abrir').disabled = !E.sobres;
  $('abrir').textContent = E.sobres ? 'Abrir un sobre' : 'No quedan sobres';
  falta();
  const van = [...new Set(E.nuevas.filter(k => figus[k]).map(k => figus[k].v))].sort((a, b) => a - b).map(v => vistas[v]).filter((v, i, l) => v.p !== l[i - 1]?.p);
  $('porPegar').hidden = !van.length;
  $('porPegar').innerHTML = van.length ? `Te ${E.nuevas.length === 1 ? 'queda una figurita' : `quedan ${E.nuevas.length} figuritas`} por pegar, en ${lista(van.map(v => `<a href="${v.hash}">${v.p.especial ? 'los trofeos' : v.p.a}</a>`))}.` : '';
  $('indice').hidden = false;
  const T = paginas.trofeos;
  $('decadas').innerHTML = `<section><h3>Especial</h3><ul class="ancha"><li><a href="#trofeos" class="campeon"${T === vistas[actual]?.p ? ' aria-current="page"' : ''} aria-label="Trofeos internacionales, ${tiene(T)} de ${T.figus.length}">Trofeos internacionales<i class="llena" style="--van:${tiene(T) / T.figus.length}"></i></a></li></ul></section>` + EPOCAS.map(ep => `<section><h3>${rotuloEpoca(ep)}</h3><ul>${D.paginas.filter(p => p.a >= ep[0] && p.a <= ep[1]).map(p =>
    `<li><a href="#${p.a}" class="${p.copas.length ? 'campeon' : ''}"${p === vistas[actual]?.p ? ' aria-current="page"' : ''} aria-label="${p.a}, ${tiene(p)} de ${p.figus.length}">${p.a}<i class="llena" style="--van:${tiene(p) / p.figus.length}"></i></a></li>`).join('')}</ul></section>`).join('');
}
function falta() {
  if (!E) return;
  if (claveDia() !== E.dia) { leer(); guardar(E); return tablero(); }
  const t = Math.floor((864e5 - (Date.now() - 3 * 36e5) % 864e5) / 60000), resta = t < 60 ? cuantos(t + 1, 'minuto', 'minutos') : `${Math.floor(t / 60)} h ${t % 60} min`;
  $('proximo').textContent = E.sobres >= TOPE ? `Tenés ${E.sobres} sobres, el máximo que se guarda.` : `${E.sobres ? `Te ${E.sobres === 1 ? 'queda un sobre' : `quedan ${E.sobres} sobres`}. ` : ''}Los próximos dos llegan en ${resta}.`;
}
setInterval(falta, 20000);

// ---- Abrir un sobre ----
const RAYAS = '<i class="corte" aria-hidden="true"></i>';
function apertura() {
  leer();
  if (!E.sobres) return tablero();
  const cual = +$('epoca').value, ep = EPOCAS[cual], caja = $('apertura');
  caja.innerHTML = `<div><button type="button" class="sobre" id="sobre">${RAYAS}<span class="escudo"><img src="fotos/escudo.svg" alt=""></span><b>${rotuloEpoca(ep)}</b><small>${EN_SOBRE} figuritas</small></button><p class="guia">Tocá el sobre para abrirlo</p></div>`;
  $('sobre').onclick = () => {
    leer();
    const r = abrir({ ...E, epoca: cual }, Object.values(figus).filter(f => epocaDe(f.a) === cual).map(f => f.id));
    if (!r) return caja.close();
    guardar(r.E);
    navigator.storage?.persist?.().catch(() => {}); // que el navegador no lo borre solo
    $('sobre').classList.add('roto');
    setTimeout(() => destapar(r), QUIETO ? 0 : 620);
  };
  if (!caja.open) caja.showModal();
}
function destapar({ salen, estrenos }) {
  const caja = $('apertura'), n = estrenos.length;
  if (!caja.open) return;
  caja.innerHTML = `<div class="salieron"><h2 tabindex="-1">${n === EN_SOBRE ? '¡Las doce nuevas!' : n ? `${cuantos(n, 'nueva', 'nuevas')} y ${cuantos(EN_SOBRE - n, 'repetida', 'repetidas')}` : 'Todas repetidas'}</h2>
    <ul>${salen.map((k, i) => { const f = figus[k]; return `<li class="${'pe'.includes(f.k[0]) ? 'doble' : ''}" style="--orden:${i}"><span class="${clase(f)}">${cuerpo(f)}</span><span class="marca ${estrenos.includes(k) ? 'nueva' : ''}">${f.a}, ${estrenos.includes(k) ? 'nueva' : 'repetida'}</span></li>`; }).join('')}</ul>
    <div class="acciones">${n ? `<button type="button" class="entrar" id="pegar">Pegarlas en el álbum</button>` : ''}${E.sobres ? `<button type="button" class="${n ? 'liso' : 'entrar'}" id="otro">Abrir otro (${E.sobres})</button>` : ''}${n ? '' : '<button type="button" class="liso" id="cerrar">Cerrar</button>'}</div></div>`;
  caja.querySelector('h2').focus({ preventScroll: true });
  if ($('pegar')) $('pegar').onclick = () => { caja.close(); mostrar(Math.min(...estrenos.map(k => figus[k].v)), { sentido: 1, foco: true }); };
  if ($('otro')) $('otro').onclick = apertura;
  if ($('cerrar')) $('cerrar').onclick = () => caja.close();
}
$('apertura').addEventListener('close', () => { $('apertura').innerHTML = ''; tablero(); });

// ---- Mirar una de cerca, o cambiarla por repetidas ----
const X = '<button type="button" class="cerrar" aria-label="Cerrar"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3"/></svg></button>';
function lupa(id) {
  leer();
  const f = figus[id], c = E.tengo[id], caja = $('lupa'), r = repetidas(E);
  if (c) {
    const [, rol, slug] = f.k[0] === 'j' ? D.jugadores[f.k.slice(1)] : [];
    const link = f.k[0] === 'j' ? [`https://historiadeboca.com.ar/jugadores/${encodeURIComponent(slug)}/${f.k.slice(1)}/1905/${ultimo}/6.html`, 'Su historia, partido por partido']
      : 'pt'.includes(f.k[0]) ? [`https://historiadeboca.com.ar/partido/${f.u}`, f.k[0] === 't' ? 'La ficha de la final' : 'La ficha del partido'] : f.k[0] === 'e' ? null : [`camisetas.html#${f.k.slice(1)}`, 'Verla en 3D'];
    const cred = f.de ?? (deTipo(f, 'j') && D.creditos[f.k.slice(1)]);
    const pen = f.pen && ` Se definió por penales, ${f.pen[0]} a ${f.pen[1]}.`;
    caja.innerHTML = `<div>${X}<span class="${clase(f)}">${cuerpo(f)}</span><div class="datos"><h2>${esc(titulo(f))}</h2><p>${f.k[0] === 'j' ? `${rol ? `${esc(rol)}. ` : ''}En ${f.a} jugó ${cuantos(f.pj, 'partido', 'partidos')} e hizo ${f.g ? cuantos(f.g, 'gol', 'goles') : 'cero goles'}.` : f.k[0] === 'p' ? `${esc(f.t)}, el ${fecha(f.f)}, de ${{ L: 'local', V: 'visitante' }[f.c] ?? 'neutral'}.${pen || ''}`.replace('de neutral', 'en cancha neutral') : deTipo(f, 't') ? `${esc(detalle(f))}: ${lista(f.finales.map(g => `${g[0]} a ${g[1]} ${{ L: 'de local', V: 'de visitante' }[g[2]] ?? 'en cancha neutral'}`))}. ${f.finales.length > 1 ? 'El último partido fue' : 'Se jugó'} el ${fecha(f.f)}.${pen || ''}${f.nota ? ` ${esc(f.nota)}` : ''}` : `${esc(detalle(f))}.`}</p>${c > 1 ? `<p>Tenés ${c}: una pegada y ${cuantos(c - 1, 'repetida', 'repetidas')}.</p>` : ''}${link ? `<p><a href="${link[0]}">${link[1]}</a></p>` : ''}${cred ? `<p class="credito">Foto: <a href="${esc(cred[1])}">${esc(cred[0])}</a></p>` : ''}</div></div>`;
  } else {
    caja.innerHTML = `<div>${X}<div class="datos"><h2>Te falta</h2><p>${esc(titulo(f))}, ${f.k[0] === 'e' ? esc(f.t) : f.k[0] === 't' ? 'para la vitrina' : `de ${f.a}`}.</p><p>${r >= CANJE ? `Podés conseguirla ahora con ${CANJE} de tus ${r} repetidas.` : `Puede salir en los sobres de ${rotuloEpoca(EPOCAS[epocaDe(f.a)])}. También la podés cambiar por ${CANJE} repetidas${r ? `: por ahora tenés ${r}` : ''}.`}</p>${r >= CANJE ? `<button type="button" class="entrar" id="canjear">Cambiar ${CANJE} repetidas</button>` : ''}</div></div>`;
    if ($('canjear')) $('canjear').onclick = () => { leer(); const n = canjear(E, id); caja.close(); if (n) { guardar(n); mostrar(f.v); $('aviso').textContent = `Conseguiste ${f.k[0] === 'e' ? 'la foto del equipo' : titulo(f)}.`; } };
  }
  caja.querySelector('.cerrar').onclick = () => caja.close();
  caja.showModal();
}
for (const id of ['lupa', 'apertura']) $(id).addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });
$('libro').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) lupa(b.dataset.id); });

// ---- Moverse ----
const ir = (v, o) => { if (vistas[v] && v !== actual) { leer(); mostrar(v, { sentido: Math.sign(v - actual), ...o }); } };
const deHash = () => { const v = vistas.findIndex(v => v.hash === location.hash); return v < 0 ? vistas.findIndex(v => v.hash === location.hash.replace(/-\d+$/, '')) : v; }; // esa hoja puede no existir en esta pantalla
chica.addEventListener('change', () => {
  if (actual < 0) return;
  const { p, h } = vistas[actual];
  vistas.length = 0;
  for (const q of Object.values(paginas).sort((x, y) => (y.especial ?? 0) - (x.especial ?? 0) || x.a - y.a)) repartir(q);
  leer();
  mostrar(p.vistas[Math.min(h, p.vistas.length) - 1]);
});
$('antes').onclick = () => ir(actual - 1);
$('despues').onclick = () => ir(actual + 1);
$('kiosco').onsubmit = e => { e.preventDefault(); apertura(); };
addEventListener('hashchange', () => ir(deHash(), { foco: true }));
document.addEventListener('click', e => { const a = e.target.closest('#decadas a, #porPegar a'); if (a && a.hash === location.hash) { e.preventDefault(); leer(); mostrar(actual, { foco: true }); } });
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || e.target.closest?.('select, input') || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowLeft') ir(actual - 1); else if (e.key === 'ArrowRight') ir(actual + 1);
});
let dedo = null;
$('libro').addEventListener('touchstart', e => { dedo = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
$('libro').addEventListener('touchend', e => {
  if (!dedo) return;
  const x = e.changedTouches[0].clientX - dedo[0], y = e.changedTouches[0].clientY - dedo[1];
  if (Math.abs(x) > 70 && Math.abs(x) > Math.abs(y) * 2) ir(actual + (x < 0 ? 1 : -1));
}, { passive: true });

try {
  D = await bajar('album.json');
  for (const p of [{ a: 'trofeos', especial: true, copas: [], ...D.trofeos }, ...D.paginas]) { paginas[p.a] = p; for (const f of p.figus) { f.a ??= p.a; f.id = `${p.a}-${f.k}`; f.r = f.r?.replace(PAIS, ''); figus[f.id] = f; } repartir(p); }
  ultimo = D.paginas.at(-1).a;
  leer();
  guardar(E);
  $('epoca').innerHTML = EPOCAS.map((ep, i) => `<option value="${i}">${rotuloEpoca(ep)}</option>`).join('');
  const pedida = deHash(), v = pedida < 0 ? paginas[ultimo].vistas[0] : pedida;
  $('epoca').value = E.epoca ?? epocaDe(vistas[v].p.especial ? ultimo : vistas[v].p.a);
  mostrar(v);
} catch (e) {
  console.error(e);
  $('estado').textContent = 'No se pudo cargar el álbum. Revisá la conexión y recargá la página.';
}
