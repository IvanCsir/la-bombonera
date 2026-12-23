// La percha de las titulares: se desliza de costado, la del medio queda grande y se puede girar en 3D ahí mismo.
// El catálogo se baja al acercarse a la sección; la tela en 3D, recién al pedirla.
const $ = id => document.getElementById(id), percha = $('percha'), lienzo = $('tela'), ropero = percha.parentElement;
const calma = matchMedia('(prefers-reduced-motion:reduce)');
let lista = [], items = [], actual = -1, E = null, taller = null, turno = 0, en3d = false, giro = 0;

new IntersectionObserver(async ([e], o) => {
  if (!e.isIntersecting) return;
  o.disconnect();
  const { CAMISETAS } = await import('./camisetas/catalogo.js');
  $('ropaTodas').textContent = `Ver las ${CAMISETAS.length}`;
  lista = CAMISETAS.filter(c => c.tipo === 'titular');
  items = lista.map((c, i) => {
    const b = document.createElement('button'), im = Object.assign(new Image(), { loading: 'lazy', width: 440, height: 440, alt: '', src: `fotos/camisetas/${c.id}-chica.webp`, draggable: false });
    b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-label', `Titular de ${c.anio}`); b.append(im);
    b.onclick = () => i === actual ? girarla() : ir(i);
    return b;
  });
  percha.append(...items);
  const de = lista.findIndex(c => c.id === 'titular-1981'); centrar(de < 0 ? 0 : de, 'auto'); ubicar();
}, { rootMargin: '700px' }).observe($('camisetas'));

const paso = () => items[1].offsetLeft - items[0].offsetLeft;
const centrar = (i, modo = calma.matches ? 'auto' : 'smooth') => percha.scrollTo({ left: i * paso(), behavior: modo });
const ir = i => centrar(Math.max(0, Math.min(lista.length - 1, i)));

let pedido = 0;
function ubicar() {
  pedido = 0; const p = percha.scrollLeft / paso(), i = Math.max(0, Math.min(lista.length - 1, Math.round(p)));
  items.forEach((b, k) => { const d = k - p, a = Math.abs(d); if (a > 6) return; b.style.setProperty('--e', Math.max(.46, 1 - a * .3)); b.style.setProperty('--x', `${-Math.sign(d) * Math.max(0, a - 1) * 12}%`); b.style.zIndex = 20 - Math.round(a * 2); b.style.opacity = Math.max(.25, 1 - a * .2); });
  if (i !== actual) elegir(i);
}
percha.addEventListener('scroll', () => { pedido ||= requestAnimationFrame(ubicar); }, { passive: true });
new ResizeObserver(() => { if (items.length && actual >= 0) { centrar(actual, 'auto'); ubicar(); if (en3d) { medir(); andar(); } } }).observe(percha);

function elegir(i) {
  items[actual]?.removeAttribute('aria-current');
  actual = i; const c = lista[i]; items[i].setAttribute('aria-current', 'true');
  cerrar3d();
  $('ropaAnio').textContent = c.anio.slice(0, 4);
  $('ropaNombre').textContent = `${c.titulo ?? 'Titular'}, ${c.anio}.`; $('ropaNota').textContent = c.nota ?? '';
  $('ropaAntes').disabled = i === 0; $('ropaDespues').disabled = i === lista.length - 1;
  const im = items[i].firstChild; if (im.dataset.grande) return; // la grande, sólo si se queda un rato
  setTimeout(() => { if (actual === i) { im.dataset.grande = 1; const g = new Image(); g.src = `fotos/camisetas/${c.id}.webp`; g.decode().then(() => { im.src = g.src; }, () => {}); } }, 350);
}
$('ropaAntes').onclick = () => ir(actual - 1); $('ropaDespues').onclick = () => ir(actual + 1);
percha.addEventListener('keydown', e => { const p = { ArrowLeft: actual - 1, ArrowRight: actual + 1, Home: 0, End: lista.length - 1 }[e.key]; if (p != null) { e.preventDefault(); ir(p); } else if (e.key === 'Enter') girarla(); });

/* ---------- En 3D ---------- */
const boton = $('girarla');
function cerrar3d() { turno++; en3d = false; ropero.classList.remove('en-3d'); lienzo.hidden = true; boton.disabled = false; boton.textContent = 'Girarla en 3D'; }
async function girarla() {
  if (en3d) return cerrar3d();
  if (actual < 0 || boton.disabled) return;
  const c = lista[actual], yo = ++turno; centrar(actual);
  boton.disabled = true; boton.textContent = 'Preparando la tela…';
  try {
    taller ??= Promise.all([import('./camisetas/tela.js'), import('./camisetas/estampa.js')]).then(async ([t, e]) => { await e.cargarLetras(); return { ...t, ...e }; });
    const T = await taller, molde = await T.cargarMolde(c.molde);
    if (yo !== turno) return;
    if (!E) {
      E = new T.Estudio(lienzo, { ancho: 700, alto: 700 });
      if (!E.r.extensions.has('EXT_color_buffer_float')) { E.desechar(); E = null; throw new Error('la placa no acumula en coma flotante'); }
    }
    E.vestir(molde, T.estampar(c, { resAtras: 24 }));
    giro = 0; E.giro = 0; lienzo.hidden = false; medir(); E.acumular(24);
    en3d = true; ropero.classList.add('en-3d'); boton.disabled = false; boton.textContent = 'Dejar de girar';
    if (!calma.matches) presentar(yo); else andar();
  } catch (e) {
    console.warn('Sin 3D:', e.message); if (yo !== turno) return;
    location.href = `camisetas.html#${c.id}`; // ahí se ve grande aunque no haya 3D
  }
}
boton.onclick = girarla;
function medir() { const l = Math.min(1100, Math.max(500, Math.round(lienzo.clientWidth * Math.min(devicePixelRatio, 2)))); if (l !== E.w) E.medida(l, l); E.n = 0; }

const TOPE = 220; let cuadro = 0, antes = 0, tanda = 6;
function pasar(t) { // cada cuadro suma luces; quieta se afina hasta TOPE y para
  cuadro = 0; if (!en3d) return;
  const d = t - antes; antes = t; if (d < 24) tanda = Math.min(14, tanda + 1); else if (d > 40 && d < 1000) tanda = Math.max(3, Math.floor(tanda * .7));
  E.acumular(tanda); if (E.n < TOPE) andar();
}
const andar = () => { cuadro ||= requestAnimationFrame(pasar); };
function girar(g) { giro = g; E.giro = g; E.n = 0; andar(); }
function presentar(yo) { // una vuelta entera, para que se entienda que gira
  const t0 = performance.now();
  (function f(t) { if (yo !== turno || !en3d || agarre) return; const k = Math.min(1, Math.max(0, (t - t0) / 1900)), s = k * k * (3 - 2 * k); girar(s * Math.PI * 2 % (Math.PI * 2)); if (k < 1) requestAnimationFrame(f); })(t0);
}
let agarre = null;
lienzo.onpointerdown = e => { if (e.button) return; agarre = { x: e.clientX, g: giro }; lienzo.setPointerCapture(e.pointerId); };
lienzo.onpointermove = e => { if (agarre) girar(agarre.g - (e.clientX - agarre.x) / lienzo.clientWidth * 4); };
lienzo.onpointerup = lienzo.onpointercancel = () => { agarre = null; };
lienzo.onkeydown = e => { const p = { ArrowLeft: .2, ArrowRight: -.2 }[e.key]; if (p) { e.preventDefault(); girar(giro + p); } else if (e.key === 'Escape') { cerrar3d(); boton.focus(); } };
