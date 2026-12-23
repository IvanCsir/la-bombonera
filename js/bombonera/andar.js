// Moverse por el modelo: caminar con el teclado o el mando, pasar de una bandeja a otra, cruzar rejas y volar.
// Lo que se pisa y lo que frena sale de suelo.js; la cámara, los textos y las salas, de main.js.
import * as THREE from 'three';
import { BANDEJAS, EST, FONDO, LARGO, U, enU, palcoBajo } from './planta.js';
import { FE, FS, adentroDe } from './plano.js';
import { PISOS, PLATEA_BAJA, TORRES } from './palcos.js';
import { ALTO, indexar } from './suelo.js';

const $ = id => document.getElementById(id), LIMITE = 2300, clamp = THREE.MathUtils.clamp;
const PUERTAS = [[FE, -3.2, 3.2, 2.2, 5.6], [FS, -2.8, 2.7, -.7, .6]]; // las puertas vidriadas del hall y de la salida se abren solas
const enPuerta = (x, z, y) => y < 1 && PUERTAS.some(([F, a, b, c, d]) => { const [p, q] = adentroDe(F, x, z); return p > a && p < b && q > c && q < d; });
// En qué parte de la U cae un punto: su u y su profundidad
function enTribuna(x, z) {
  let u = null, d = 0, m = 1e9, antes = null;
  for (let i = 0; i < EST.length; i++) {
    const [ex, ez, nx, nz, p] = EST[i], a = x - ex, b = z - ez, t = a * nx + b * nz, s = a * nz - b * nx, q = [s, t * FONDO / p, t > -6];
    if (antes?.[2] && q[2] && antes[0] * s <= 0) { const f = Math.abs(antes[0]) / (Math.abs(antes[0]) + Math.abs(s) || 1), k = antes[1] + (q[1] - antes[1]) * f; if (Math.abs(k) < m) { m = Math.abs(k); d = k; u = U[i - 1] + (U[i] - U[i - 1]) * f; } }
    antes = q;
  }
  return u === null ? null : { u, d };
}

export function moverse(m) {
  const { camara, mira } = m, fino = matchMedia('(pointer:fine)').matches; let suelo = null, pie = null, dron = false, ojos = ALTO, zona = '', salto = 0;
  const S = () => suelo ??= indexar(m.raices, m.hayAgua);

  // ---------- Lo que se aprieta ----------
  const teclas = new Set(), palo = { x: 0, y: 0 }, sostiene = { subir: false, bajar: false }, vel = new THREE.Vector3();
  const TECLA = { KeyW: 'adelante', KeyS: 'atras', KeyA: 'izquierda', KeyD: 'derecha', ArrowUp: 'adelante', ArrowDown: 'atras', ArrowLeft: 'girarI', ArrowRight: 'girarD', PageUp: 'arriba', PageDown: 'abajo', ShiftLeft: 'correr', ShiftRight: 'correr', KeyE: 'subir', KeyQ: 'bajar' };
  const libre = ev => !m.dialogo() && !ev.ctrlKey && !ev.metaKey && !ev.altKey, si = k => teclas.has(k) ? 1 : 0;
  addEventListener('keydown', ev => {
    if (!libre(ev)) return; const flecha = ev.code.startsWith('Arrow') || ev.code.startsWith('Page'); if (flecha && m.modo() !== 'lugar') return;
    const t = TECLA[ev.code]; if (t) { teclas.add(t); if (flecha) ev.preventDefault(); }
    if (ev.repeat || m.modo() !== 'lugar' || m.volando()) return;
    if (!dron && (t === 'subir' || t === 'bajar')) return $(t).hidden || $(t).click(); if (ev.code === 'KeyF' && !$('cruzar').hidden) $('cruzar').click(); if (ev.code === 'KeyV') $('volar').click();
  });
  addEventListener('keyup', ev => { const t = TECLA[ev.code]; if (t) teclas.delete(t); });
  const nada = () => { teclas.clear(); palo.x = palo.y = 0; sostiene.subir = sostiene.bajar = false; perilla.style.transform = ''; };
  const mando = $('mando'), perilla = $('perilla'); let dedo = null;
  const tirar = ev => { const r = mando.getBoundingClientRect(), R = r.width * .36; let x = (ev.clientX - r.left - r.width / 2) / R, y = (ev.clientY - r.top - r.height / 2) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } palo.x = Math.abs(x) < .12 ? 0 : x; palo.y = Math.abs(y) < .12 ? 0 : -y; perilla.style.transform = `translate(${x * R}px,${y * R}px)`; };
  mando.addEventListener('pointerdown', ev => { dedo = ev.pointerId; mando.setPointerCapture(dedo); tirar(ev); ev.preventDefault(); });
  mando.addEventListener('pointermove', ev => { if (ev.pointerId === dedo) tirar(ev); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) mando.addEventListener(t, ev => { if (ev.pointerId === dedo) { dedo = null; palo.x = palo.y = 0; perilla.style.transform = ''; } });
  addEventListener('blur', nada); document.addEventListener('visibilitychange', nada);

  // ---------- Los botones ----------
  let pasos = {};
  const boton = (id, texto, f) => { const b = $(id); pasos[id] = f; if (b.hidden === !!texto) b.hidden = !texto; if (texto && b.dataset.t !== texto) { b.dataset.t = texto; b.firstElementChild.textContent = texto; } };
  for (const id of ['subir', 'bajar', 'cruzar']) $(id).onclick = ev => { if (m.volando()) return; if (dron) { if (!ev.detail) camara.position.y += id === 'subir' ? 5 : -5; m.sucio(); } else pasos[id]?.(); };
  for (const id of ['subir', 'bajar']) { $(id).addEventListener('pointerdown', () => { sostiene[id] = dron; }); for (const t of ['pointerup', 'pointercancel', 'pointerleave']) $(id).addEventListener(t, () => { sostiene[id] = false; }); }
  $('volar').onclick = () => { if (m.modo() !== 'lugar' || m.volando()) return; dron ? bajarse() : elevarse(); };
  const pintar = () => { $('volar').setAttribute('aria-pressed', dron); $('volar').firstElementChild.textContent = dron ? 'Caminar' : 'Volar'; };

  // ---------- A pie ----------
  const pisar = () => { const c = camara.position, f = S().piso(c.x, c.z, c.y - .3, 0, 2.6); pie = { x: c.x, z: c.z, y: f ? f.y : c.y - ALTO, o: f?.o ?? null }; ojos = c.y - pie.y; };
  const sectorDe = u => { const n = enU(u, 5).nx; return n < -.75 ? 'Natalio Pescia' : n > .75 ? 'Tribuna Sur' : 'Platea'; };
  const calle = (x, z) => x > 86 && x < 112 && z < 90 && z > -120 ? 'Brandsen' : z < -42 && z > -58 && Math.abs(x) < 130 ? 'Del Valle Iberlucea' : z > 77 && z < 100 && x < 91 && x > -128 ? 'Las vías' : x < -96 && x > -215 && z > -44 && z < 78 ? 'El predio, junto a la Natalio Pescia' : 'El barrio';
  function donde() {
    const { x, y, z, o } = pie, d = o?.userData ?? {}; if (d.sala) return d.sala.nombre;
    if (d.piso != null) return `Palcos, piso ${d.piso + 1}`; if (d.torre != null) return `Palcos de la torre, ${d.torre ? `piso ${d.torre}` : 'entrepiso'}`; if (d.baja != null) return 'Platea baja de palcos'; if (d.frente) return Math.abs(x) > 54 ? `${x < 0 ? 'Natalio Pescia' : 'Tribuna Sur'}, contra la tela` : 'Platea, contra la reja'; if (d.atras) return 'Detrás de la primera bandeja';
    if (d.bandeja != null) return `${sectorDe(enTribuna(x, z)?.u ?? .5)}, ${BANDEJAS[d.bandeja].nombre}`;
    if (z < -36.4 && z > -39.2 && x > -57.2 && x < 55.8 && y < 1) return palcoBajo(x) < 0 ? 'El banco de suplentes' : 'Palco a nivel del campo';
    if (Math.abs(x) < 58 && z > -36.6 && z < 39 && y < 1.2) return 'El campo';
    if (y > 30 && Math.hypot(x, z) < 110) return 'La cima del estadio'; return y > 2.4 && Math.hypot(x, z) > 105 ? 'Un techo del barrio' : calle(x, z);
  }
  const AYUDA = fino ? 'Caminá con W A S D o las flechas, y Shift para correr' : 'Caminá con el control y arrastrá para mirar', AYUDA_AIRE = fino ? 'Volá con W A S D; E sube y Q baja' : 'Volá con el control y arrastrá para mirar';

  // Los pasos que en la cancha se hacen por escaleras: de una bandeja a otra, a los palcos y a la calle
  function conexiones() {
    const { x, y, z, o } = pie, d = o?.userData ?? {}, r = {}, t = d.bandeja ?? (d.atras || d.frente ? 0 : null);
    const aBandeja = (n, u) => () => { const b = BANDEJAS[n], k = n ? 1 : 0, p = n ? enU(u, b.d(k) + b.w * .5) : enU(u, 17), a = { x: p.x, z: p.z, y: n ? b.y(k) : 7.6 }; llegar(a, new THREE.Vector3(p.x - p.nx * 40, 0, p.z - p.nz * 40)); };
    const aLaCalle = (px, pz, nx, nz) => () => llegar({ x: px, z: pz, y: 0 }, new THREE.Vector3(px + nx * 30, 3, pz + nz * 30));
    if (t !== null) {
      const u = clamp(enTribuna(x, z)?.u ?? .5, .015, .985); if (t < 2) r.subir = [`Subir a la ${BANDEJAS[t + 1].nombre}`, aBandeja(t + 1, u)];
      if (t) r.bajar = [`Bajar a la ${BANDEJAS[t - 1].nombre}`, aBandeja(t - 1, u)]; else { const p = enU(u, 42); r.bajar = ['Bajar a la calle', aLaCalle(p.x, p.z, p.nx, p.nz)]; }
      return r;
    }
    const X0 = -57, X1 = 55.6, LB = 113.4 / 28, alPiso = i => () => { const c = clamp(-57.4 + (Math.floor((x + 57.4) / LB) + .5) * LB, X0 + 1.4, X1 - 1.4), [h, q] = PISOS[i]; llegar({ x: c, z: q - (i ? .5 : 1.6), y: h }, new THREE.Vector3(c * .3, 0, 4)); }, aBaja = () => llegar({ x: clamp(x, X0 + 1, X1 - 1), z: PLATEA_BAJA.z - 1.5 * PLATEA_BAJA.w, y: PLATEA_BAJA.y + PLATEA_BAJA.alza }, new THREE.Vector3(x * .3, 0, 4));
    if (d.piso != null) { if (d.piso < 4) r.subir = [`Subir al piso ${d.piso + 2}`, alPiso(d.piso + 1)]; r.bajar = d.piso ? [`Bajar al piso ${d.piso}`, alPiso(d.piso - 1)] : ['Bajar a la platea baja', aBaja]; return r; }
    if (d.torre != null) { const k = d.torre, c = TORRES.xs[x < 0 ? 0 : 1], a = n => () => llegar({ x: c + (x < c ? -2.2 : 2.2), z: TORRES.z - .4, y: TORRES.pisos[n] }, new THREE.Vector3(c * .3, 0, 4)); if (k < TORRES.pisos.length - 1) r.subir = [`Subir al piso ${k + 1}`, a(k + 1)]; r.bajar = k ? [k > 1 ? `Bajar al piso ${k - 1}` : 'Bajar al entrepiso', a(k - 1)] : ['Bajar a la calle', aLaCalle(c, -47.6, 0, -1)]; return r; }
    if (d.baja != null) return { subir: ['Subir a los palcos', alPiso(0)], bajar: ['Bajar a la calle', aLaCalle(clamp(x, -54, 53), -47.6, 0, -1)] };
    if (d.sala || y > 1 || y < -.5) return r;
    if (z < -34 && z > -39.2 && x > X0 && x < X1) return { subir: ['Subir a la platea baja', aBaja] };
    if (z < -43 && z > -52 && x > X0 && x < X1) return { subir: ['Subir a la platea baja', aBaja] };
    const e = enTribuna(x, z); if (e && e.d > 37 && e.d < 48 && e.u > .012 && e.u < .988) r.subir = ['Subir a la primera bandeja', aBandeja(0, e.u)];
    return r;
  }
  // Una reja, una baranda o un vidrio: si del otro lado hay dónde pararse y se ve, se puede cruzar
  function cruce() {
    const s = S(), dx = -Math.sin(mira.yaw), dz = -Math.cos(mira.yaw), q = { ...pie }; s.andar(q, dx * 4.6, dz * 4.6, enPuerta); const hasta = (q.x - pie.x) * dx + (q.z - pie.z) * dz; if (hasta > 1.6) return null; // recién cuando está adelante
    for (const alza of [.7, 1.9, 3.3]) for (let k = hasta + .55; k < hasta + 4; k += .15) { // primero lo que está a la misma altura
      const x = pie.x + dx * k, z = pie.z + dz * k, f = s.piso(x, z, pie.y, alza, 3.4); if (!f || Math.abs(f.y - pie.y) > 3.3) continue; const [a, b] = s.empujar(x, z, f.y); if (Math.hypot(a - x, b - z) > .3) continue;
      const g = s.piso(a, b, f.y); if (!g || s.bajoTecho(a, b, g.y) || !s.ve(pie.x, pie.y + 1.5, pie.z, a, g.y + 1.5, b)) continue; return { x: a, z: b, y: g.y, o: g.o };
    }
    return null;
  }
  // Llegar a otro lugar mirando hacia `a`
  function llegar(p, a) {
    const s = S(), [x, z] = s.empujar(p.x, p.z, p.y), f = s.piso(x, z, p.y, .9, 1.2) ?? { y: p.y, o: null }; pie = { x, z, y: f.y, o: f.o }; const t = donde(), o = new THREE.Vector3(x, f.y + ALTO, z), destino = pie;
    m.ir(o, a, t, AYUDA); pie = destino; ojos = ALTO; zona = t;
  }

  // ---------- En el aire ----------
  function elevarse() { if (!pie) pisar(); dron = true; salto = 1.4; vel.set(0, 0, 0); pintar(); zona = ''; m.decir('Volando', AYUDA_AIRE); m.ubicar(''); boton('cruzar'); boton('subir', 'Más alto'); boton('bajar', 'Más bajo'); m.sucio(); }
  function bajarse() {
    const s = S(), c = camara.position; let [x, z] = [c.x, c.z], f = s.piso(x, z, c.y - .4, 0, 900); if (f) { [x, z] = s.empujar(x, z, f.y); f = s.piso(x, z, f.y) ?? f; }
    if (!f) { m.decir('Acá no se puede bajar', 'Abajo hay agua. Movete hasta una calle o un techo'); return; }
    dron = false; pie = { x, z, y: f.y, o: f.o }; ojos = c.y - f.y; pintar(); zona = ''; m.sucio(); mirarAlrededor();
  }

  let reloj = 0, firma = '';
  function mirarAlrededor() { // qué lugar es y qué se puede hacer desde acá
    const t = donde(), d = pie.o?.userData ?? {}; m.enSala(d.sala ?? null); if (t !== zona) { zona = t; m.decir(t, AYUDA); m.ubicar(t); }
    const f = [pie.x, pie.y, pie.z, mira.yaw].map(v => v.toFixed(1)).join(); if (f === firma) return; firma = f;
    const r = conexiones(); boton('subir', ...(r.subir ?? [])); boton('bajar', ...(r.bajar ?? []));
    const c = cruce(); boton('cruzar', c && 'Cruzar', () => { pie = c; mirarAlrededor(); m.sucio(); });
  }
  const suave = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
  function cuadro(dt) {
    if (m.volando()) return; const modo = m.modo();
    let x = si('derecha') - si('izquierda') + palo.x, y = si('adelante') - si('atras') + palo.y; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    if (modo === 'aire') { // desde arriba se corre toda la vista
      if (!l) return; const o = m.orbita, d = camara.getWorldDirection(new THREE.Vector3()).setY(0).normalize(), v = Math.max(25, camara.position.distanceTo(o.target) * .55) * (si('correr') ? 2.4 : 1) * dt, t = o.target.clone(); t.x += (d.x * y - d.z * x) * v; t.z += (d.z * y + d.x * x) * v; const r = Math.hypot(t.x, t.z); if (r > LIMITE) t.multiplyScalar(LIMITE / r); camara.position.add(t.clone().sub(o.target)); o.target.copy(t); m.tocada(); m.sucio(); return;
    }
    if (modo !== 'lugar') return;
    const gira = si('girarI') - si('girarD'), alza = si('arriba') - si('abajo'); if (gira || alza) { mira.yaw += gira * 1.7 * dt; mira.pitch = clamp(mira.pitch + alza * 1.1 * dt, -1.3, 1.1); m.sucio(); }
    if (!pie) { if (!m.listo) return; pisar(); mirarAlrededor(); }
    const c = camara.position, alta = Math.max(0, c.y), rapido = si('correr') || palo.x ** 2 + palo.y ** 2 > .98, V = dron ? Math.min(170, 9 + alta * .45) * (rapido ? 2 : 1) : (pie.o?.userData.sala ? 3 : 4.2) * (rapido ? 2.1 : 1), s = Math.sin(mira.yaw), k = Math.cos(mira.yaw);
    vel.x = suave(vel.x, (-s * y + k * x) * V, 9, dt); vel.z = suave(vel.z, (-k * y - s * x) * V, 9, dt); if (Math.hypot(vel.x, vel.z) < .03 && !l) vel.x = vel.z = 0; reloj += dt;
    if (dron) {
      const sube = si('subir') - si('bajar') + (sostiene.subir ? 1 : 0) - (sostiene.bajar ? 1 : 0) + (salto > 0 ? .25 : 0); if (salto > 0) salto -= dt; vel.y = suave(vel.y, sube * V * .7, 8, dt); if (Math.abs(vel.y) < .03 && !sube) vel.y = 0;
      if (vel.lengthSq()) { c.addScaledVector(vel, dt); const r = Math.hypot(c.x, c.z); if (r > LIMITE) { c.x *= LIMITE / r; c.z *= LIMITE / r; } c.y = clamp(c.y, c.y < -.2 ? -2.9 : 1, 600); m.sucio(); }
      if (reloj > .2) { reloj = 0; const f = S().piso(c.x, c.z, c.y, 0, 9), q = f?.o?.userData.sala ?? null; m.enSala(q); }
      return;
    }
    if (vel.x || vel.z) { const x0 = pie.x, z0 = pie.z; S().andar(pie, vel.x * dt, vel.z * dt, enPuerta); const r = Math.hypot(pie.x, pie.z); if (r > LIMITE) { pie.x = x0; pie.z = z0; } if (Math.hypot(pie.x - x0, pie.z - z0) < 1e-5) vel.set(0, 0, 0); }
    const moviendo = pie.x !== c.x || pie.z !== c.z, meta = pie.y + (moviendo || Math.abs(ojos - ALTO) < .02 ? ALTO : ojos), h = suave(c.y, meta, Math.abs(c.y - meta) > 3 ? 5 : 11, dt); if (moviendo) ojos = ALTO;
    if (moviendo || Math.abs(h - c.y) > 1e-4) { c.set(pie.x, Math.abs(h - meta) < .002 ? meta : h, pie.z); m.sucio(); m.paso(c); }
    if (reloj > .16) { reloj = 0; mirarAlrededor(); }
  }
  return {
    cuadro, listo() { m.listo = true; const f = window.requestIdleCallback ?? (g => setTimeout(g, 300)); f(() => S()); }, get suelo() { return S(); }, get pie() { return pie; }, get dron() { return dron; }, puerta: enPuerta, donde,
    soltar() { pie = null; dron = false; vel.set(0, 0, 0); zona = firma = ''; for (const b of ['subir', 'bajar', 'cruzar']) boton(b); pintar(); },
    // Pararse en un punto cualquiera que se tocó: una calle, una vereda o un techo
    irA(h) {
      const s = S(), n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.dot(m.mirada()) > 0) n.negate(); const p = h.point.clone(); if (n.y < .5) p.addScaledVector(n.setY(0).normalize(), 1.1);
      const f = s.piso(p.x, p.z, p.y + .3, .3, 400); if (!f) { m.decir('Ahí hay agua', 'Tocá una calle, una vereda o un techo para bajar'); return; }
      const c = camara.position, lejos = f.y > 2 ? new THREE.Vector3(0, 12, 0) : new THREE.Vector3(p.x + (p.x - c.x) * .3, f.y + 3, p.z + (p.z - c.z) * .3); llegar({ x: p.x, z: p.z, y: f.y }, lejos);
    },
  };
}
