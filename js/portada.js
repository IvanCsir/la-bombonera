// La portada: el mapa de butacas, el balance por década y la línea de las canchas.
const $ = id => document.getElementById(id);
const FICHA = 'https://historiadeboca.com.ar/partido/';
const INAUGURACION = '1940-05-25';
const COLOR = { g: '#ffc629', e: '#8db5f2', p: '#051d56' };
const MES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
const fechaLarga = f => { const [a, m, d] = f.split('-').map(Number); return `${d} de ${MES[m - 1]} de ${a}`; };
const n = x => x.toLocaleString('es-AR');
const pl = (x, uno, varios) => `${n(x)} ${x === 1 ? uno : varios}`;
const el = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; };
const cuenta = l => l.reduce((s, p) => (s[p.r]++, s), { g: 0, e: 0, p: 0 });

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

function mapa(partidos) {
  const lienzo = $('estadio'), c = lienzo.getContext('2d');
  const { s, puntos } = butacas(partidos.length);
  const fondo = separacion(FILAS - 1, s) + s;
  const mitad = CAMPO.x + fondo, alto = CAMPO.y * 2 + fondo + 24;
  lienzo.parentElement.style.aspectRatio = (mitad * 2 + 3) / (alto + 3);
  let sel = partidos.length - 1, enFiltro = partidos.map(() => true), esc = 1, ox = 0, oy = 0;

  function dibujar() {
    const w = lienzo.clientWidth, h = lienzo.clientHeight, dpr = Math.min(devicePixelRatio || 1, 3);
    if (!w) return;
    lienzo.width = w * dpr; lienzo.height = h * dpr;
    esc = Math.min(w / (mitad * 2 + 3), h / (alto + 3));
    ox = w / 2; oy = (h - alto * esc) / 2 + (CAMPO.y + fondo) * esc;
    c.setTransform(dpr * esc, 0, 0, dpr * esc, dpr * ox, dpr * oy);
    // campo
    c.fillStyle = '#082f82'; c.fillRect(-CAMPO.x, -CAMPO.y, CAMPO.x * 2, CAMPO.y * 2);
    c.strokeStyle = 'rgba(228,237,252,.5)'; c.lineWidth = .6;
    c.strokeRect(-CAMPO.x + 1, -CAMPO.y + 1, CAMPO.x * 2 - 2, CAMPO.y * 2 - 2);
    c.beginPath(); c.moveTo(0, -CAMPO.y + 1); c.lineTo(0, -21); c.moveTo(0, 21); c.lineTo(0, CAMPO.y - 1); c.stroke();
    for (const x of [-1, 1]) c.strokeRect(x < 0 ? -CAMPO.x + 1 : CAMPO.x - 17.5, -20, 16.5, 40);
    // palcos: el lado recto
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? COLOR.g : COLOR.p; c.fillRect(-CAMPO.x - 6, CAMPO.y + 6 + i * 4, CAMPO.x * 2 + 12, 3); }
    // butacas
    const t = s * .74;
    puntos.forEach(([x, y, a], i) => {
      const p = partidos[i];
      c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = enFiltro[i] ? 1 : .13;
      c.fillStyle = COLOR[p.r]; c.beginPath(); c.roundRect(-t / 2, -t / 2, t, t, [t * .15, t * .15, t * .38, t * .38]); c.fill();
      if (p.r === 'p') { c.strokeStyle = COLOR.e; c.lineWidth = t * .1; c.stroke(); }
      c.restore();
    });
    // el elegido, y su resultado en el campo
    if (sel >= 0) {
      const [x, y] = puntos[sel], p = partidos[sel];
      c.fillStyle = '#fff'; c.strokeStyle = COLOR.p; c.lineWidth = 1.2;
      c.beginPath(); c.arc(x, y, s * 1.05, 0, 7); c.fill(); c.stroke();
      c.fillStyle = COLOR[p.r]; c.beginPath(); c.arc(x, y, s * .6, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = "900 27px Anybody, 'Arial Black', sans-serif"; c.fillText(`${p.gf}-${p.gc}`, 0, 1.5);
    }
  }

  function elegir(i) {
    sel = i;
    const p = partidos[i], caja = $('fichaDatos');
    if (!p) caja.replaceChildren(el('b', { textContent: 'Sin partidos' }), el('p', { textContent: 'Boca no jugó con ese rival en esa década. Probá con otra combinación.' }));
    else caja.replaceChildren(
      el('b', { textContent: `Boca ${p.gf}, ${p.rival} ${p.gc}` }),
      el('p', { textContent: `${p.pen ? `Por penales, ${p.pen[0]} a ${p.pen[1]}. ` : ''}${fechaLarga(p.fecha)}` }),
      el('p', { textContent: [p.torneo, p.ronda].filter(Boolean).join(', ') }),
      el('a', { href: FICHA + p.url, textContent: 'Ver la ficha en Historia de Boca' }));
    $('antes').disabled = vecino(-1) < 0; $('despues').disabled = vecino(1) < 0;
    dibujar();
  }
  function vecino(paso) { for (let i = sel + paso; i >= 0 && i < partidos.length; i += paso) if (enFiltro[i]) return i; return -1; }
  const mover = paso => { const i = vecino(paso); if (i >= 0) elegir(i); };

  function filtrar() {
    const rival = $('rival').value, dec = $('decada').value;
    enFiltro = partidos.map(p => (!rival || p.rival === rival) && (!dec || p.fecha.slice(0, 3) === dec.slice(0, 3)));
    const t = cuenta(partidos.filter((_, i) => enFiltro[i]));
    $('nG').textContent = pl(t.g, 'ganado', 'ganados'); $('nE').textContent = pl(t.e, 'empatado', 'empatados'); $('nP').textContent = pl(t.p, 'perdido', 'perdidos');
    $('limpiar').hidden = !rival && !dec;
    elegir(enFiltro[sel] ? sel : enFiltro.lastIndexOf(true));
  }

  function tocar(ev) {
    const r = lienzo.getBoundingClientRect(), x = (ev.clientX - r.left - ox) / esc, y = (ev.clientY - r.top - oy) / esc;
    let mejor = -1, dist = Math.max(s * 1.5, 14 / esc) ** 2;
    puntos.forEach(([px, py], i) => { const d = (px - x) ** 2 + (py - y) ** 2; if (enFiltro[i] && d < dist) { dist = d; mejor = i; } });
    if (mejor >= 0 && mejor !== sel) elegir(mejor);
  }
  lienzo.addEventListener('click', tocar);
  lienzo.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse') tocar(ev); });
  lienzo.addEventListener('keydown', ev => { const p = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (p) { ev.preventDefault(); mover(p); } });
  $('antes').onclick = () => mover(-1); $('despues').onclick = () => mover(1);

  const veces = {}; for (const p of partidos) veces[p.rival] = (veces[p.rival] ?? 0) + 1;
  $('rival').append(...Object.keys(veces).sort((a, b) => a.localeCompare(b, 'es')).map(r => new Option(`${r} (${veces[r]})`, r)));
  $('decada').append(...[...new Set(partidos.map(p => p.fecha.slice(0, 3) + '0'))].map(d => new Option(`${d} a ${+d + 9}`, d)));
  $('rival').onchange = $('decada').onchange = filtrar;
  $('limpiar').onclick = () => { $('rival').value = $('decada').value = ''; filtrar(); $('rival').focus(); };
  new ResizeObserver(dibujar).observe(lienzo);
  document.fonts?.load("900 27px Anybody").then(dibujar, () => {});
  filtrar();
}

// ---------- El balance ----------
function balance(partidos) {
  const t = cuenta(partidos), total = partidos.length, pct = x => Math.round(x / total * 100);
  $('resumen').textContent = `En ${n(total)} partidos oficiales, Boca ganó ${n(t.g)}, empató ${n(t.e)} y perdió ${n(t.p)}. Se fue de su estadio con una derrota en ${pct(t.p)} de cada 100.`;
  const claro = el('div', { className: 'claro' });
  for (const [k, v] of [['g', 'Ganados'], ['e', 'Empatados'], ['p', 'Perdidos']]) claro.append(el('span', {}, el('i', { className: k }), v));
  $('decadas').append(claro);
  for (const [d, l] of Object.entries(Object.groupBy(partidos, p => p.fecha.slice(0, 3) + '0'))) {
    const q = cuenta(l), barra = el('div', { className: 'barra' });
    for (const k of ['g', 'e', 'p']) { const i = el('i', { className: k }); i.style.flex = q[k]; barra.append(i); }
    barra.setAttribute('role', 'img'); barra.setAttribute('aria-label', `${q.g} ganados, ${q.e} empatados, ${q.p} perdidos`);
    $('decadas').append(el('div', { className: 'dec' }, el('b', { textContent: d }), barra, el('span', { textContent: `${Math.round(q.g / l.length * 100)} % ganados de ${n(l.length)}` })));
  }
  const goleada = partidos.reduce((m, p) => p.gf - p.gc > m.gf - m.gc || (p.gf - p.gc === m.gf - m.gc && p.gf > m.gf) ? p : m);
  let racha = [], mejor = [];
  for (const p of partidos) { racha = p.r === 'p' ? [] : [...racha, p]; if (racha.length > mejor.length) mejor = racha; }
  const hito = (que, dato, cuando) => $('hitos').append(el('div', {}, el('dt', { textContent: que }), el('dd', {}, el('b', { textContent: dato }), cuando)));
  const p1 = partidos[0];
  hito('El primer partido oficial', `${p1.gf}-${p1.gc}`, `${p1.rival}, ${fechaLarga(p1.fecha)}`);
  hito('La mayor goleada', `${goleada.gf}-${goleada.gc}`, `${goleada.rival}, ${fechaLarga(goleada.fecha)}`);
  hito('La racha más larga sin perder', pl(mejor.length, 'partido', 'partidos'), `Del ${fechaLarga(mejor[0].fecha)} al ${fechaLarga(mejor.at(-1).fecha)}`);
}

// ---------- Las canchas ----------
// `de` y `a` son años con decimales, para la regla; `desde` y `hasta` recortan los partidos oficiales de local.
const CANCHAS = [
  { nombre: 'La primera, junto al río', cuando: '1905 a 1907', de: 1905.3, a: 1907.95, texto: 'Un terreno entre Pedro de Mendoza, Colorado, Sengüel y Caboto que antes usaba Independencia Sud. Ahí Boca le gana 4 a 0 a Mariano Moreno el 21 de abril de 1905. Un desalojo lo deja sin cancha en diciembre de 1907.' },
  { nombre: 'Dársena Sud', cuando: '1908 a 1912', de: 1908, a: 1913, desde: '1908', hasta: '1912-12-31', texto: 'Al lado de las carboneras Wilson. Tiene una tribuna chica con una casilla para cambiarse. A fines de 1911 lo desalojan y muda todo, casilla incluida, a 100 metros. Un año después lo desalojan otra vez.' },
  { nombre: 'Estudiantes, en Palermo', cuando: '1913', de: 1913, a: 1914, prestada: true, texto: 'El año del debut en Primera, Boca no tiene cancha: alquila la de Estudiantes, lejos del barrio.' },
  { nombre: 'Wilde', cuando: '1914 y 1915', de: 1914, a: 1915.9, desde: '1914', hasta: '1915-12-31', texto: 'Donde hoy se cruzan el Acceso Sudeste y la calle Las Flores. Empieza con un 7 a 0 a Quilmes y se despide con un 5 a 0 a San Lorenzo, el primer partido entre los dos.' },
  { nombre: 'Ministro Brin y Sengüel', cuando: '1916 a 1924', de: 1916.4, a: 1924.46, desde: '1916', hasta: '1924-06-30', texto: 'El 25 de mayo de 1916 Boca vuelve a La Boca. Acá gana sus primeros campeonatos, los de 1919, 1920 y 1923. Los últimos 13 partidos en esta cancha son 13 triunfos.' },
  { nombre: 'Brandsen, de madera', cuando: '1924 a 1938', de: 1924.5, a: 1938.3, desde: '1924-07-01', hasta: '1938-12-31', texto: 'El mismo terreno de hoy. Se estrena el 6 de julio de 1924 con un 2 a 1 a Nacional de Montevideo, tiene luz desde fines de 1929 y es sede de la Copa América de 1937.' },
  { nombre: 'Ferro, en Caballito', cuando: '1938 a 1940', de: 1938.3, a: 1940.4, prestada: true, texto: 'De prestado mientras se levanta el estadio de cemento.' },
  { nombre: 'La Bombonera', cuando: 'Desde 1940', de: 1940.4, a: 2027, desde: INAUGURACION, hasta: '9999', texto: 'Se inaugura el 25 de mayo de 1940 y ya no se mueve.' },
];
function canchas(enCasa) {
  const x = a => (a - 1905) / (2027 - 1905) * 100;
  for (const k of CANCHAS) {
    const regla = el('div', { className: 'regla' }, el('i'));
    regla.setAttribute('aria-hidden', 'true');
    regla.style.setProperty('--x', `${x(k.de)}%`); regla.style.setProperty('--w', `${x(k.a) - x(k.de)}%`);
    const cuerpo = el('div', {}, regla, el('p', { textContent: k.texto }));
    if (k.desde) {
      const l = enCasa.filter(p => p.fecha >= k.desde && p.fecha <= k.hasta), t = cuenta(l);
      if (l.length) cuerpo.append(el('p', { className: 'record', textContent: `${pl(l.length, 'partido oficial', 'partidos oficiales')}: ${pl(t.g, 'ganado', 'ganados')}, ${pl(t.e, 'empatado', 'empatados')} y ${pl(t.p, 'perdido', 'perdidos')}.` }));
    }
    $('linea').append(el('li', { className: k.prestada ? 'prestada' : '' }, el('div', {}, el('h3', { textContent: k.nombre }), el('div', { className: 'cuando', textContent: k.cuando + (k.prestada ? ', prestada' : '') })), cuerpo));
  }
}

try {
  const r = await fetch('datos/partidos.json');
  if (!r.ok) throw new Error(r.status);
  const d = await r.json();
  const todos = d.partidos.map(f => Object.fromEntries(d.campos.map((k, i) => [k, f[i]])));
  const enCasa = todos.filter(p => d.canchas[p.cancha] === 'Boca Juniors');
  for (const p of enCasa) { p.r = p.gf > p.gc ? 'g' : p.gf < p.gc ? 'p' : 'e'; p.torneo = d.torneos[p.torneo]; }
  const bombonera = enCasa.filter(p => p.fecha >= INAUGURACION);
  mapa(bombonera); balance(bombonera); canchas(enCasa);
} catch (e) {
  console.error(e);
  $('fichaDatos').replaceChildren(el('b', { textContent: 'No se cargaron los partidos' }), el('p', { textContent: 'Revisá la conexión y volvé a cargar la página.' }));
}
