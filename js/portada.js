// Los partidos de la portada: el mapa de butacas con su línea de tiempo y sus décadas, y el balance contra cada rival.
const $ = id => document.getElementById(id);
const FICHA = 'https://historiadeboca.com.ar/partido/';
const INAUGURACION = '1940-05-25';
const COLOR = { g: '#ffc629', e: '#8db5f2', p: '#051d56' };
const NOMBRES = { g: ['ganado', 'ganados'], e: ['empatado', 'empatados'], p: ['perdido', 'perdidos'] };
const MES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
const calma = matchMedia('(prefers-reduced-motion:reduce)');
const fechaLarga = f => { const [a, m, d] = f.split('-').map(Number); return `${d} de ${MES[m - 1]} de ${a}`; };
const n = x => x.toLocaleString('es-AR');
const pl = (x, uno, varios) => `${n(x)} ${x === 1 ? uno : varios}`;
const el = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; };
const cuenta = l => l.reduce((s, p) => (s[p.r]++, s), { g: 0, e: 0, p: 0 });
function opciones(partidos) {
  const veces = {}; for (const p of partidos) veces[p.rival] = (veces[p.rival] ?? 0) + 1;
  return Object.keys(veces).sort((a, b) => a.localeCompare(b, 'es')).map(r => new Option(`${r} (${veces[r]})`, r));
}

// ---------- El mapa ----------
// La Bombonera en metros, con el centro del campo en (0,0): tres bandejas que rodean el campo por tres
// lados y, abajo, el lado recto de los palcos. Los partidos llenan las filas desde el campo hacia arriba.
const FILAS = 21, POR_BANDEJA = 7, PASILLO = 5, CAMPO = { x: 52.5, y: 34 }, ESQUINA = 16, BORDE = 7;
const separacion = (k, s) => BORDE + k * s + Math.floor(k / POR_BANDEJA) * PASILLO;

function fila(d, s) { // puntos de una fila en U, a distancia d del campo
  const r = ESQUINA + d, ix = CAMPO.x - ESQUINA, iy = CAMPO.y - ESQUINA;
  const lado = iy + CAMPO.y, arco = Math.PI / 2 * r, arriba = 2 * ix, largo = 2 * lado + 2 * arco + arriba;
  const cant = Math.floor(largo / s) + 1, sobra = (largo - (cant - 1) * s) / 2;
  return Array.from({ length: cant }, (_, i) => {
    let t = sobra + i * s;
    if (t < lado) return [-ix - r, CAMPO.y - t, -Math.PI / 2];
    if ((t -= lado) < arco) { const a = Math.PI + t / r; return [-ix + r * Math.cos(a), -iy + r * Math.sin(a), a + Math.PI / 2]; }
    if ((t -= arco) < arriba) return [-ix + t, -iy - r, 0];
    if ((t -= arriba) < arco) { const a = -Math.PI / 2 + t / r; return [ix + r * Math.cos(a), -iy + r * Math.sin(a), a + Math.PI / 2]; }
    return [ix + r, -iy + (t - arco), Math.PI / 2];
  });
}
const tribuna = s => Array.from({ length: FILAS }, (_, k) => fila(separacion(k, s), s)).flat();
function butacas(cant) { // la separación más grande con la que entran todos
  let a = 1.5, b = 8;
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2; tribuna(m).length >= cant ? a = m : b = m; }
  return { s: a, puntos: tribuna(a).slice(0, cant) };
}

function mapa(partidos) { // devuelve lo que el balance le pide: ver(partido) y rival(nombre)
  const lienzo = $('estadio'), c = lienzo.getContext('2d'), N = partidos.length;
  const { s, puntos } = butacas(N);
  const fondo = separacion(FILAS - 1, s) + s, mitad = CAMPO.x + fondo, alto = CAMPO.y * 2 + fondo + 24;
  lienzo.parentElement.style.aspectRatio = (mitad * 2 + 3) / (alto + 3);
  let sel = N - 1, enFiltro = partidos.map(() => true), hasta = N, decada = '', esc = 1, ox = 0, oy = 0, llena = 0, cuadro = 0;
  const brillo = new Float32Array(N).fill(1); // cuánto se ve cada butaca; va de a poco hacia lo que pide el filtro
  const meta = i => i >= hasta ? 0 : enFiltro[i] ? 1 : .13;

  function dibujar() {
    const w = lienzo.clientWidth, h = lienzo.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (!w) return;
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; }
    esc = Math.min(w / (mitad * 2 + 3), h / (alto + 3));
    ox = w / 2; oy = (h - alto * esc) / 2 + (CAMPO.y + fondo) * esc;
    const k = dpr * esc, X = dpr * ox, Y = dpr * oy;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(k, 0, 0, k, X, Y);
    // campo
    c.fillStyle = '#082f82'; c.fillRect(-CAMPO.x, -CAMPO.y, CAMPO.x * 2, CAMPO.y * 2);
    c.strokeStyle = 'rgba(228,237,252,.5)'; c.lineWidth = .6;
    c.strokeRect(-CAMPO.x + 1, -CAMPO.y + 1, CAMPO.x * 2 - 2, CAMPO.y * 2 - 2);
    c.beginPath(); c.moveTo(0, -CAMPO.y + 1); c.lineTo(0, -21); c.moveTo(0, 23); c.lineTo(0, CAMPO.y - 1); c.stroke();
    for (const x of [-1, 1]) c.strokeRect(x < 0 ? -CAMPO.x + 1 : CAMPO.x - 17.5, -20, 16.5, 40);
    // palcos: el lado recto
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? COLOR.g : COLOR.p; c.fillRect(-CAMPO.x - 6, CAMPO.y + 6 + i * 4, CAMPO.x * 2 + 12, 3); }
    // butacas
    const t = s * .74, radios = [t * .15, t * .15, t * .38, t * .38];
    puntos.forEach(([x, y, a], i) => {
      const p = partidos[i], b = brillo[i], e = Math.max(1, b), cg = Math.cos(a) * e, sg = Math.sin(a) * e; // recién ocupada, da un saltito
      c.setTransform(k * cg, k * sg, -k * sg, k * cg, X + x * k, Y + y * k);
      c.beginPath(); c.roundRect(-t / 2, -t / 2, t, t, radios);
      if (b < .1) { c.globalAlpha = 1; c.fillStyle = 'rgba(5,29,86,.45)'; c.fill(); if (b < .02) return; }
      c.globalAlpha = Math.min(1, b); c.fillStyle = COLOR[p.r]; c.fill();
      if (p.r === 'p') { c.strokeStyle = COLOR.e; c.lineWidth = t * .1; c.stroke(); }
    });
    c.globalAlpha = 1; c.setTransform(k, 0, 0, k, X, Y);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const grande = "900 27px Anybody, 'Arial Black', sans-serif";
    if (llena) { c.font = grande; c.fillText(partidos[Math.max(0, hasta - 1)].fecha.slice(0, 4), 0, 1.5); } // mientras se llena, el año va en el campo
    else if (sel >= 0) { // el elegido, y su resultado en el campo
      const [x, y] = puntos[sel], p = partidos[sel];
      c.strokeStyle = COLOR.p; c.lineWidth = 1.2;
      c.beginPath(); c.arc(x, y, s * 1.05, 0, 7); c.fill(); c.stroke();
      c.fillStyle = COLOR[p.r]; c.beginPath(); c.arc(x, y, s * .6, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.font = grande; c.fillText(`${p.gf}-${p.gc}`, 0, -2.5);
      c.font = "700 6.4px Anybody, 'Arial Black', sans-serif"; c.fillText(p.rival, 0, 16, 60);
    }
  }
  // Las butacas se prenden y se apagan de a poco; cuando llegaron todas, deja de dibujar
  function animar() {
    cuadro = 0; let faltan = 0;
    for (let i = 0; i < N; i++) { const m = meta(i), d = m - brillo[i]; if (Math.abs(d) > .02) { brillo[i] += d * .2; faltan++; } else brillo[i] = m; }
    dibujar(); if (faltan && !llena) cuadro = requestAnimationFrame(animar);
  }
  function refrescar() {
    if (calma.matches) { for (let i = 0; i < N; i++) brillo[i] = meta(i); dibujar(); }
    else cuadro ||= requestAnimationFrame(animar);
  }

  const sirve = i => enFiltro[i] && i < hasta;
  const ultimo = () => { for (let i = hasta - 1; i >= 0; i--) if (enFiltro[i]) return i; return -1; };
  function vecino(paso) { if (sel < 0) return -1; for (let i = sel + paso; i >= 0 && i < N; i += paso) if (sirve(i)) return i; return -1; }
  function ficha() {
    const p = partidos[sel], caja = $('fichaDatos');
    if (!p) caja.replaceChildren(el('b', { textContent: 'Sin partidos' }), el('p', { textContent: 'No hay partidos con esa combinación. Probá con otro rival, otra década o más años.' }));
    else caja.replaceChildren(
      el('b', { textContent: `Boca ${p.gf}, ${p.rival} ${p.gc}` }),
      el('p', { textContent: `${p.pen ? `Por penales, ${p.pen[0]} a ${p.pen[1]}. ` : ''}${fechaLarga(p.fecha)}` }),
      el('p', { textContent: [p.torneo, p.ronda].filter(Boolean).join(', ') }),
      el('a', { href: FICHA + p.url, textContent: 'Ver la ficha en Historia de Boca' }));
    $('antes').disabled = vecino(-1) < 0; $('despues').disabled = vecino(1) < 0;
  }
  const elegir = i => { sel = i; ficha(); refrescar(); };
  const mover = paso => { parar(); const i = vecino(paso); if (i >= 0) elegir(i); };

  function cuentas() {
    const t = { g: 0, e: 0, p: 0 }; for (let i = 0; i < hasta; i++) if (enFiltro[i]) t[partidos[i].r]++;
    for (const k of ['g', 'e', 'p']) { const K = k.toUpperCase(); $(`n${K}`).textContent = n(t[k]); $(`t${K}`).textContent = NOMBRES[k][+(t[k] !== 1)]; }
    const anio = hasta >= N ? 'hoy' : partidos[hasta - 1].fecha.slice(0, 4), h = $('hasta');
    $('hastaAnio').textContent = anio; h.value = hasta; h.setAttribute('aria-valuetext', anio); h.style.setProperty('--v', `${hasta / N * 100}%`);
    $('limpiar').hidden = llena || (!$('rival').value && !decada && hasta >= N); // mientras se llena no aparece
  }
  function filtrar() {
    parar();
    const rival = $('rival').value;
    enFiltro = partidos.map(p => (!rival || p.rival === rival) && (!decada || p.fecha.startsWith(decada.slice(0, 3))));
    for (const b of $('decadas').children) b.setAttribute('aria-pressed', b.dataset.d === decada);
    if (decada && ultimo() < 0) hasta = N;
    if (!sirve(sel)) sel = ultimo();
    cuentas(); ficha(); refrescar();
  }

  // ---- La línea de tiempo ----
  function parar() {
    if (!llena) return;
    cancelAnimationFrame(llena); llena = 0; $('play').classList.remove('anda'); $('play').setAttribute('aria-label', 'Ver cómo se llena desde 1940');
    sel = ultimo(); cuentas(); ficha(); refrescar();
  }
  function llenar() {
    if (llena) return parar();
    if (calma.matches) { hasta = N; sel = ultimo(); cuentas(); ficha(); return refrescar(); }
    const de = hasta >= N ? 0 : hasta, dura = 9000 * (N - de) / N; let t0 = 0;
    if (!de) brillo.fill(0);
    $('play').classList.add('anda'); $('play').setAttribute('aria-label', 'Pausar');
    hasta = Math.max(1, de);
    const paso = t => {
      t0 ||= t; const k = Math.min(1, (t - t0) / dura), h = Math.max(hasta, Math.round(de + (N - de) * k));
      for (let i = 0; i < N; i++) brillo[i] += (meta(i) - brillo[i]) * .16;
      for (let i = hasta - 1; i < h; i++) if (enFiltro[i]) brillo[i] = 1.7;
      hasta = h; cuentas(); dibujar();
      if (k < 1) llena = requestAnimationFrame(paso); else parar();
    };
    llena = requestAnimationFrame(paso);
  }
  $('play').onclick = llenar;
  $('hasta').min = 1; $('hasta').max = N;
  $('hasta').oninput = () => { const v = +$('hasta').value; parar(); hasta = v; sel = ultimo(); cuentas(); ficha(); refrescar(); };

  function tocar(ev) {
    if (llena) { if (ev.type === 'click') parar(); return; }
    const r = lienzo.getBoundingClientRect(), x = (ev.clientX - r.left - ox) / esc, y = (ev.clientY - r.top - oy) / esc;
    let mejor = -1, dist = Math.max(s * 1.5, 14 / esc) ** 2;
    puntos.forEach(([px, py], i) => { const d = (px - x) ** 2 + (py - y) ** 2; if (sirve(i) && d < dist) { dist = d; mejor = i; } });
    if (mejor >= 0 && mejor !== sel) elegir(mejor);
  }
  lienzo.addEventListener('click', tocar);
  lienzo.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse') tocar(ev); });
  lienzo.addEventListener('keydown', ev => { const p = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (p) { ev.preventDefault(); mover(p); } });
  $('antes').onclick = () => mover(-1); $('despues').onclick = () => mover(1);

  // ---- Los filtros: el rival, y una columna por década, tan alta como partidos tuvo ----
  $('rival').append(...opciones(partidos));
  const decadas = Object.entries(Object.groupBy(partidos, p => p.fecha.slice(0, 3) + '0')), mayor = Math.max(...decadas.map(([, l]) => l.length));
  for (const [d, l] of decadas) {
    const q = cuenta(l), pila = el('span', { className: 'pila' }); pila.style.height = `${l.length / mayor * 100}%`;
    for (const k of ['p', 'e', 'g']) { const i = el('i', { className: k }); i.style.flex = q[k]; pila.append(i); }
    const b = el('button', { type: 'button' }, el('span', { className: 'pozo' }, pila), el('b', { textContent: d }), el('small', { textContent: `${Math.round(q.g / l.length * 100)} % ganados` }));
    b.dataset.d = d; b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', `Década de ${d}: ${pl(q.g, ...NOMBRES.g)}, ${pl(q.e, ...NOMBRES.e)}, ${pl(q.p, ...NOMBRES.p)}`);
    b.onclick = () => { decada = decada === d ? '' : d; filtrar(); };
    $('decadas').append(b);
  }
  const todos = (rival = '') => { $('rival').value = rival; decada = ''; hasta = N; filtrar(); };
  $('rival').onchange = filtrar;
  $('limpiar').onclick = () => { todos(); $('rival').focus(); };

  new ResizeObserver(dibujar).observe(lienzo);
  document.fonts?.load('900 27px Anybody').then(dibujar, () => {});
  filtrar();
  // la primera vez que se ve, el estadio se llena solo
  let tocado = false;
  if (!calma.matches) new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); if (!tocado && $('limpiar').hidden) llenar(); }, { threshold: .55 }).observe(lienzo);

  const subir = () => { tocado = true; $('partidos').scrollIntoView({ behavior: calma.matches ? 'auto' : 'smooth' }); lienzo.focus({ preventScroll: true }); };
  return { ver(p) { todos(); elegir(partidos.indexOf(p)); subir(); }, rival(r) { todos(r); subir(); } };
}

// ---------- El balance ----------
const RAPIDOS = ['River', 'Independiente', 'Racing', 'San Lorenzo', 'Vélez', 'Estudiantes (LP)'];
function balance(partidos, elMapa) {
  const tira = $('tira'), partes = {};
  for (const k of ['g', 'e', 'p']) tira.append(partes[k] = el('div', { className: k }, el('b'), el('span')));
  $('contra').append(...opciones(partidos).map(o => { o.textContent = o.value; return o; }));
  for (const r of RAPIDOS) {
    const b = el('button', { type: 'button', textContent: r.replace(' (LP)', '') }); b.dataset.r = r;
    b.onclick = () => { $('contra').value = $('contra').value === r ? '' : r; ver(); };
    $('rapidos').append(b);
  }

  function ver() {
    const rival = $('contra').value, l = rival ? partidos.filter(p => p.rival === rival) : partidos, t = cuenta(l), total = l.length;
    for (const k of ['g', 'e', 'p']) { const d = partes[k]; d.style.flexGrow = t[k]; d.classList.toggle('nada', !t[k]); d.firstChild.textContent = n(t[k]); d.lastChild.textContent = NOMBRES[k][+(t[k] !== 1)]; }
    tira.setAttribute('aria-label', ['g', 'e', 'p'].map(k => pl(t[k], ...NOMBRES[k])).join(', '));
    for (const b of $('rapidos').children) b.setAttribute('aria-pressed', b.dataset.r === rival);
    const gf = l.reduce((s, p) => s + p.gf, 0), gc = l.reduce((s, p) => s + p.gc, 0), pct = x => Math.round(x / total * 100);
    $('resumen').textContent = `${rival ? 'Jugaron' : 'Van'} ${pl(total, 'partido oficial', 'partidos oficiales')} en la Bombonera. Boca ganó el ${pct(t.g)} % y perdió el ${pct(t.p)} %; hizo ${pl(gf, 'gol', 'goles')} y le hicieron ${n(gc)}.`;

    const hitos = $('hitos'); hitos.replaceChildren();
    const hito = (que, dato, cuando, p) => {
      const b = el('button', { type: 'button' }, el('span', { textContent: que }), el('b', { textContent: dato }), el('span', { textContent: cuando }), el('u', { textContent: 'Verlo en el mapa' }));
      b.onclick = () => elMapa.ver(p); hitos.append(el('li', {}, b));
    };
    const cual = p => rival ? fechaLarga(p.fecha) : `${p.rival}, ${fechaLarga(p.fecha)}`;
    hito('El primer partido oficial', `${l[0].gf}-${l[0].gc}`, cual(l[0]), l[0]);
    const goleada = l.reduce((m, p) => p.gf - p.gc > m.gf - m.gc || (p.gf - p.gc === m.gf - m.gc && p.gf > m.gf) ? p : m);
    if (goleada.r === 'g') hito('La mayor goleada', `${goleada.gf}-${goleada.gc}`, cual(goleada), goleada);
    let racha = [], mejor = [];
    for (const p of l) { racha = p.r === 'p' ? [] : [...racha, p]; if (racha.length > mejor.length) mejor = racha; }
    if (mejor.length > 1) hito('La racha más larga sin perder', pl(mejor.length, 'partido', 'partidos'), `Del ${fechaLarga(mejor[0].fecha)} al ${fechaLarga(mejor.at(-1).fecha)}`, mejor.at(-1));
    if (rival && total > 1) { const b = el('button', { type: 'button', className: 'entrar', textContent: `Ver los ${n(total)} en el mapa` }); b.onclick = () => elMapa.rival(rival); hitos.append(el('li', { className: 'todos' }, b)); }
  }
  $('contra').onchange = ver;
  ver();
}

// ---------- Cuántos partidos se jugaron en cada cancha ----------
function canchas(enCasa) {
  for (const li of document.querySelectorAll('#linea [data-desde]')) {
    const l = enCasa.filter(p => p.fecha >= li.dataset.desde && p.fecha <= li.dataset.hasta), t = cuenta(l);
    if (l.length) li.append(el('p', { className: 'record', textContent: `${pl(l.length, 'partido oficial', 'partidos oficiales')}: ${pl(t.g, ...NOMBRES.g)}, ${pl(t.e, ...NOMBRES.e)} y ${pl(t.p, ...NOMBRES.p)}.` }));
  }
}

// ---------- La barra de arriba ----------
const enlaces = [...document.querySelectorAll('#barra nav a')], secciones = enlaces.map(a => document.querySelector(a.hash));
new IntersectionObserver(([e]) => $('barra').classList.toggle('llena', !e.isIntersecting), { rootMargin: '-70px 0px 0px' }).observe($('inicio'));
const vistas = new Set(), marca = new IntersectionObserver(l => {
  for (const e of l) e.isIntersecting ? vistas.add(e.target) : vistas.delete(e.target);
  enlaces.forEach((a, i) => vistas.has(secciones[i]) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}, { rootMargin: '-45% 0px -54%' });
secciones.forEach(s => marca.observe(s));

try {
  const r = await fetch('datos/partidos.json');
  if (!r.ok) throw new Error(r.status);
  const d = await r.json();
  const todos = d.partidos.map(f => Object.fromEntries(d.campos.map((k, i) => [k, f[i]])));
  const enCasa = todos.filter(p => d.canchas[p.cancha] === 'Boca Juniors');
  for (const p of enCasa) { p.r = p.gf > p.gc ? 'g' : p.gf < p.gc ? 'p' : 'e'; p.torneo = d.torneos[p.torneo]; }
  const bombonera = enCasa.filter(p => p.fecha >= INAUGURACION);
  balance(bombonera, mapa(bombonera)); canchas(enCasa);
} catch (e) {
  console.error(e);
  $('fichaDatos').replaceChildren(el('b', { textContent: 'No se cargaron los partidos' }), el('p', { textContent: 'Revisá la conexión y volvé a cargar la página.' }));
}
for (const id of ['partidos', 'balance', 'historia']) $(id).style.minHeight = ''; // ya tienen su alto: ver el script de index.html
