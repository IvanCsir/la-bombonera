// La Bombonera en 3D: escena, luz del día, cámara y controles.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BANDEJAS, enHoyo, enU, recorrido, sector } from './planta.js';
import { LUGARES, mVentana, salas } from './adentro.js';
import { banco } from './vestuarios.js';
import './museo.js';
import { FE, FS, adentroDe } from './plano.js';
import { aMundo } from './interior.js';
import { butacas, estadio, gradas } from './tribunas.js';
import { campo, cesped, mCartel } from './campo.js';
import { PISOS, PLATEA_BAJA, luzPalcos, mLuz, palcos, pantalla } from './palcos.js';
import { barrio, levantar, luzCasas, pisables } from './barrio.js';
import { detalle, hacerLugar, llenar, salto } from './gente.js';
import { revelado } from './foto.js';
import { ruido } from './materia.js';

const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z);
const calma = matchMedia('(prefers-reduced-motion: reduce)'), chico = matchMedia('(max-width:760px), (pointer:coarse)').matches;
const lienzo = $('c');
const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, chico ? 1.75 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.36; const foto = revelado(renderer, chico);
const escena = new THREE.Scene(); escena.fog = new THREE.Fog('#cfe0ee', 260, 1500);
const camara = new THREE.PerspectiveCamera(42, 1, .25, 4000); camara.rotation.order = 'YXZ';
escena.add(estadio, campo, palcos, barrio, banco, ...salas.map(s => s.grupo));

// ---------- La hora ----------
const cielo = { arriba: { value: new THREE.Color() }, abajo: { value: new THREE.Color() }, sol: { value: V(0, 1, 0) }, halo: { value: new THREE.Color() }, nubes: { value: .5 }, tRuido: { value: ruido } };
const domo = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 24), new THREE.ShaderMaterial({
  uniforms: cielo, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'uniform vec3 arriba, abajo, sol, halo; uniform float nubes; uniform sampler2D tRuido; varying vec3 d; void main(){ vec3 n = normalize(d); float s = max(dot(n, sol), 0.); vec3 c = mix(abajo, arriba, pow(clamp(n.y, 0., 1.), .42)); vec2 q = n.xz / (max(n.y, 0.) + .16); float m = texture2D(tRuido, q * .055).r * .62 + texture2D(tRuido, q * .19 + .3).r * .26 + texture2D(tRuido, q * .6 + .7).r * .12, v = smoothstep(.47, .61, m) * nubes * smoothstep(.02, .22, n.y); vec3 blanca = mix(abajo, vec3(1.), .55) * (1.12 - .5 * smoothstep(.6, .85, m)) + halo * pow(s, 5.) * .5; c = mix(c, blanca * (.35 + .65 * nubes), v); gl_FragColor = vec4(c + halo * (pow(s, 7.) * .3 + pow(s, 90.) * .5 + smoothstep(.9994, .9998, s) * 9. * (1. - v)), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
}));
domo.renderOrder = -30; escena.add(domo);
const aire = new THREE.HemisphereLight('#cfe2ff', '#6f6a5c', 1), sol = new THREE.DirectionalLight('#fff', 3);
sol.castShadow = true; sol.shadow.mapSize.set(chico ? 2048 : 4096, chico ? 2048 : 4096); sol.shadow.bias = -.0004; sol.shadow.normalBias = .12;
Object.assign(sol.shadow.camera, { left: -150, right: 150, top: 135, bottom: -135, near: 50, far: 720 });
escena.add(aire, sol, sol.target);
const focos = [[-85, 60], [85, 60], [-40, -36], [40, -36], [0, 74]].map(([x, z]) => { const f = new THREE.SpotLight('#eef3ff', 0, 0, 1.05, .7, 0); f.position.set(x, 44, z); f.target.position.set(-x * .25, 0, -z * .3); escena.add(f, f.target); return f; });
// El cielo también se refleja: los vidrios lo toman de este entorno, que se rehace con cada hora
const pmrem = new THREE.PMREMGenerator(renderer), afuera = new THREE.Scene(), suelo = new THREE.Mesh(new THREE.CircleGeometry(900, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial()); suelo.position.y = -20; let entorno = null;
function reflejar(h) {
  suelo.material.color.set(h.noche === 1 ? '#07090f' : '#77756f'); afuera.add(domo, suelo); const antes = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  const nuevo = pmrem.fromScene(afuera, 0, 1, 4000); renderer.toneMapping = antes; escena.add(domo); entorno?.dispose(); entorno = nuevo;
  escena.environment = nuevo.texture; escena.environmentIntensity = h.noche === 1 ? .5 : .55;
}
// El norte del mapa, en los ejes del estadio: hacia ahí está el sol del mediodía
const NORTE = V(-.894, 0, -.447), OESTE = V(-.447, 0, .894);
const HORAS = {
  dia: { rumbo: .62, alto: .82, arriba: '#2a6cc6', abajo: '#c4dcf0', sol: '#fff0da', fuerza: 4.8, aire: 1.3, halo: '#fff1d0', noche: 0, dia: 1, ventana: 1.9 },
  tarde: { rumbo: 1.2, alto: .5, arriba: '#4a7cc4', abajo: '#f6d3ae', sol: '#ffd09a', fuerza: 4.8, aire: 1.7, halo: '#ff9d55', noche: .25, dia: .75, ventana: 1.5 },
  noche: { rumbo: 2.2, alto: .7, arriba: '#050a1c', abajo: '#1b2747', sol: '#8fa6e0', fuerza: .5, aire: .8, halo: '#000000', noche: 1, dia: .03, ventana: .03 },
};
function hora(cual) {
  const h = HORAS[cual], d = NORTE.clone().multiplyScalar(Math.cos(h.rumbo)).addScaledVector(OESTE, Math.sin(h.rumbo)).multiplyScalar(Math.cos(h.alto)); d.y = Math.sin(h.alto);
  cielo.arriba.value.set(h.arriba); cielo.abajo.value.set(h.abajo); cielo.sol.value.copy(d); cielo.halo.value.set(h.halo); cielo.nubes.value = h.noche === 1 ? .12 : .85;
  escena.fog.color.set(h.abajo); sol.position.copy(d).multiplyScalar(360); sol.color.set(h.sol); sol.intensity = h.fuerza;
  aire.intensity = h.aire; aire.color.set(h.arriba).lerp(new THREE.Color(h.abajo), .45).lerp(new THREE.Color('#fff'), .7); reflejar(h);
  focos.forEach(f => f.intensity = h.noche === 1 ? 1.15 : 0); mLuz.emissiveIntensity = h.noche * 5; luzPalcos(h.noche); mCartel.emissiveIntensity = .08 + h.noche * .5; luzCasas(h.noche === 1 ? .9 : h.noche);
  barrio.traverse(o => { if (o.material?.color) { o.userData.tono ??= o.material.color.clone(); o.material.color.copy(o.userData.tono).multiplyScalar(h.noche === 1 && !o.material.transparent ? .42 : 1); } }); // los reflectores no llegan al barrio
  for (const s of salas) s.dia(h.dia); mVentana.color.set(h.noche ? '#ffe3c2' : '#fff').multiplyScalar(h.ventana);
  for (const b of $('horas').children) b.setAttribute('aria-pressed', b.dataset.hora === cual);
  renderer.shadowMap.needsUpdate = true; sucio = true;
}

// ---------- La cámara ----------
let modo = 'aire', vuelo = null, sucio = true, aca = null;
const mira = { yaw: 0, pitch: 0, fov: 62 };
const orbita = new OrbitControls(camara, lienzo);
Object.assign(orbita, { enableDamping: !calma.matches, dampingFactor: .08, minDistance: 70, maxDistance: 480, maxPolarAngle: 1.46, enablePan: false });
orbita.addEventListener('change', () => sucio = true);
const blanco = V(0, 0, 16), AIRE = () => { if (camara.aspect < .8) return blanco.clone().add(V(-170, 135, 80).multiplyScalar(.9 / camara.aspect)); return blanco.clone().add(V(-104, 118, 172).multiplyScalar(Math.max(1, (1.45 / camara.aspect) ** .8))); };
const fovAire = () => camara.aspect < .8 ? 52 : 42;
const giroA = (ojo, a) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(ojo, a, V(0, 1, 0)));
const suave = t => t * t * (3 - 2 * t);
const enLaCalle = p => p.y < 5 && (Math.abs(p.x) > 91 || p.z < -42 || p.z > 79);
// Adentro: la sala que hay bajo un punto. Las que no se ven desde afuera se prenden al entrar.
const rayo = new THREE.Raycaster(), mallas = () => salas.flatMap(s => s.grupo.visible ? s.grupo.children.filter(o => o.isMesh && !o.isInstancedMesh && !o.userData.pasa) : []);
let sala = null;
const abrir = (si, lejos) => { for (const s of salas) s.grupo.visible = si || (lejos ? s === salas[0] : s.siempre); }; // desde el aire solo se ve el hall, por el vidrio
function salaEn(p) { abrir(true); rayo.set(p, V(0, -1, 0)); rayo.far = 3.2; const h = rayo.intersectObjects(mallas(), false).find(h => h.object.userData.suelo); rayo.far = Infinity; return h?.object.userData.sala ?? null; }
abrir(false, true);
function volar(p, a, fov, fin, camina) {
  const antes = sala; sala = salaEn(p); const adentro = antes || sala, cierra = fin; abrir(!!adentro); fin = () => { abrir(!!sala); cierra(); };
  if (adentro && !camina) { vuelo = { t0: performance.now(), dura: calma.matches ? 1 : 640, corte: { p, q: giroA(p, a), fov }, fin }; orbita.enabled = false; sucio = true; return; }
  const p0 = camara.position.clone(), bajo = p.y < 45 && Math.abs(p.x) < 100, sale = enLaCalle(p0), llega = enLaCalle(p), paso = camina && adentro || sale && llega && p0.distanceTo(p) < 90;
  const c0 = paso ? p0.clone().lerp(p, .33) : sale ? V(p0.x * 1.1, 80, p0.z * 1.1) : modo === 'aire' ? V(p0.x * .55, Math.max(p0.y, 62), p0.z * .55) : V(p0.x * .35, p0.y + 12, p0.z * .35);
  const c1 = paso ? p0.clone().lerp(p, .67) : llega ? V(p.x * 1.05, 75, p.z * 1.05) : bajo ? V(p.x * .35, p.y + 14, p.z * .35) : V(p.x * .6, p.y, p.z * .6);
  vuelo = { t0: performance.now(), dura: calma.matches ? 1 : paso ? 700 + Math.min(900, p0.distanceTo(p) * 30) : 2400, curva: new THREE.CubicBezierCurve3(p0, c0, c1, p), q0: camara.quaternion.clone(), q1: giroA(p, a), f0: camara.fov, f1: fov, fin };
  orbita.enabled = false; sucio = true;
}
function decir(t, s) { $('donde').textContent = t; $('detalle').textContent = s; }
const marcar = id => { if (id) parte(LUGARES[id] ? 'adentro' : 'afuera'); for (const b of botones) { const es = b.dataset.ir === id; b.setAttribute('aria-pressed', es); if (es) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } };
const botones = [...document.querySelectorAll('[data-ir]')], parte = cual => { for (const b of $('partes').children) { const es = b.dataset.parte === cual; b.setAttribute('aria-pressed', es); $(b.dataset.parte).hidden = !es; } };
for (const b of $('partes').children) b.onclick = () => parte(b.dataset.parte);
const chicoAlto = () => camara.aspect < .8 ? 78 : 62;

function verDeArriba() {
  hacerLugar(null); aca = null; const p = AIRE();
  volar(p, blanco, fovAire(), () => { modo = 'aire'; abrir(false, true); orbita.target.copy(blanco); orbita.enabled = true; orbita.update(); });
  modo = modo === 'aire' ? 'aire' : 'baja'; decir('La Bombonera', 'Tocá una tribuna para verla desde ahí'); marcar('arriba'); $('salir').hidden = true;
}
function pararse(ojo, a, titulo, detalle, id, camina) {
  hacerLugar(ojo); aca = ojo;
  volar(ojo, a, chicoAlto(), () => { modo = 'lugar'; const e = new THREE.Euler().setFromQuaternion(camara.quaternion, 'YXZ'); mira.yaw = e.y; mira.pitch = e.x; mira.fov = camara.fov; }, camina);
  decir(titulo, detalle); marcar(id); if (!id) parte(sala ? 'adentro' : 'afuera'); $('salir').hidden = false;
}
const NOMBRE = { norte: 'Natalio Pescia', sur: 'Tribuna Sur', platea: 'Platea' };
const metros = o => `a unos ${Math.round(Math.hypot(o.x, o.z))} metros del centro del campo`;
function sentarse(t, k, u, id) {
  const b = BANDEJAS[t], p = enU(THREE.MathUtils.clamp(u, .006, .994), b.d(k) + b.w * .45), s = sector(p);
  const ojo = V(p.x, b.y(k) + (s === 'platea' ? 1.25 : 1.66), p.z);
  pararse(ojo, V(ojo.x * .12, 0, s === 'platea' ? 0 : ojo.z * .2), `${NOMBRE[s]}, ${b.nombre}`, `Fila ${k + 1} del modelo, ${metros(ojo)}`, id);
}
function alPalco(piso, x, id) { const [y, z] = PISOS[piso], o = V(x, y + 1.62, z - .45); pararse(o, V(x * .3, 0, 4), `Palcos, piso ${piso + 1}`, `Del lado de Del Valle Iberlucea, ${metros(o)}`, id); }
function alCampo(x, z, id, camina) { const o = V(THREE.MathUtils.clamp(x, -55, 55), 1.7, THREE.MathUtils.clamp(z, -35, 36)); const lejos = Math.hypot(o.x, o.z) > 15; pararse(o, lejos ? V(-o.x * .4, 7, -o.z * .4) : V(-70, 13, 14), 'El campo', lejos ? 'Desde el césped' : 'Desde el círculo central, de cara a la Natalio Pescia', id, camina); }
const CALLES = [['Brandsen', p => p.x > 91 && p.x < 112 && p.z < 90], ['Del Valle Iberlucea', p => p.z < -42 && p.z > -58], ['Las vías', p => p.z > 79 && p.z < 100 && p.x < 91]];
function alaCalle(x, z, a, id, titulo, camina) {
  const o = V(x, 2.1, z), c = titulo ?? CALLES.find(([, f]) => f(o))?.[0] ?? 'El barrio';
  if (!a) { const d = camara.getWorldDirection(V()); d.y = 0; a = sala || enLaCalle(camara.position) ? o.clone().addScaledVector(d.normalize(), 20) : V(x * .6, 12, z * .6); }
  pararse(o, a, c, 'Tocá el piso para caminar', id, camina);
}
const adentroA = id => { const [F, o, m, t, s] = LUGARES[id]; pararse(V(...aMundo(F, o)), V(...aMundo(F, m)), t, s, id); };
// Caminar por adentro: a la altura de los ojos y sin quedar pegado a una pared
function caminar(p, titulo) {
  const o = p.clone(); o.y += 1.66; const d = camara.getWorldDirection(V()), l = mallas(); rayo.far = 1;
  for (let k = 0; k < 8; k++) { rayo.set(o, V(Math.cos(k * .785), 0, Math.sin(k * .785))); const h = rayo.intersectObjects(l, false)[0]; if (h) o.addScaledVector(rayo.ray.direction, h.distance - 1); } rayo.far = Infinity;
  d.y = THREE.MathUtils.clamp(d.y, -.12, .12); const s = titulo ?? salaEn(o)?.nombre ?? 'Adentro'; pararse(o, o.clone().addScaledVector(d.normalize(), 10), s, 'Tocá el piso para caminar', Object.keys(LUGARES).find(k => LUGARES[k][3] === s), true);
}
const IR = {
  ...Object.fromEntries(Object.keys(LUGARES).map(id => [id, () => adentroA(id)])),
  arriba: verDeArriba,
  doce: () => sentarse(1, 6, .1, 'doce'),
  sur: () => sentarse(2, 9, .885, 'sur'),
  platea: () => sentarse(0, 12, .5, 'platea'),
  tercera: () => sentarse(2, 13, .36, 'tercera'),
  palcos: () => alPalco(2, 6, 'palcos'),
  campo: () => alCampo(0, 0, 'campo'),
  brandsen: () => alaCalle(101.6, 33, V(94, 5, 75), 'brandsen'),
  iberlucea: () => alaCalle(66, -49.4, V(20, 5.5, -48.4), 'iberlucea'),
  vias: () => alaCalle(100.6, 71, V(83, 10.5, 50), 'vias', 'La entrada'),
};
for (const b of botones) b.onclick = () => IR[b.dataset.ir]();
for (const b of $('horas').children) b.onclick = () => hora(b.dataset.hora);
$('salir').onclick = verDeArriba;

// tocar una tribuna, girar la cabeza y acercar
const dedo = new THREE.Vector2(), dedos = new Map(); let bajo = null, pinza = 0;
function tocar(ev) {
  const r = lienzo.getBoundingClientRect(); dedo.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2);
  rayo.setFromCamera(dedo, camara);
  const h = rayo.intersectObjects([...mallas(), ...[estadio, palcos, banco].flatMap(g => g.children.filter(o => !o.isInstancedMesh && o.isMesh && !o.userData.pasa)), cesped, ...pisables], false).find(h => !((h.object === cesped || pisables.includes(h.object)) && enHoyo(h.point))); if (!h) return;
  const o = h.object, camina = !!sala;
  if (o.userData.sala) { // adentro: al piso que se tocó, o al pie de la pared
    const n = h.face.normal; if (o.userData.suelo && Math.abs(n.y) > .7 && rayo.ray.direction.y < 0) return caminar(h.point);
    const d = rayo.ray.direction.clone().setY(0).normalize(), l = mallas(), piso = (m, y, hasta) => { rayo.set(h.point.clone().addScaledVector(d, m).setY(y), V(0, -1, 0)); rayo.far = hasta; const q = rayo.intersectObjects(l, false).find(q => q.object.userData.suelo && Math.abs(q.face.normal.y) > .7); rayo.far = Infinity; return q; };
    const q = (o.userData.suelo || Math.abs(n.y) > .7) && piso(.12, h.point.y + .3, .4) || piso(-.9, Math.min(h.point.y, camara.position.y) + .1, 20); if (q) caminar(q.point); return; // el frente de un escalón lleva a ese escalón
  }
  for (const [F, id, w, y] of [[FE, 'hall', 11, 8.3], [FS, 'salida', 3.2, 3]]) { const [x, z] = adentroDe(F, h.point.x, h.point.z); if (!sala && Math.abs(x) < w && z > -2 && z < 6 && h.point.y > .2 && h.point.y < y) return IR[id](); } // tocar la puerta es entrar
  if (o.userData.atras) return caminar(h.point, 'Detrás de la primera bandeja');
  if (gradas.includes(o)) { const b = BANDEJAS[o.userData.bandeja]; sentarse(o.userData.bandeja, Math.min(b.n - 1, Math.max(0, Math.floor(h.uv.y * b.n))), 1 - h.uv.x); }
  else if (o.userData.piso != null) alPalco(o.userData.piso, h.point.x);
  else if (o.userData.baja != null) { const p = PLATEA_BAJA, k = o.userData.baja, e = V(h.point.x, p.y + k * p.alza + 1.25, p.z - (k + .5) * p.w); pararse(e, V(e.x * .3, 0, 4), 'Platea baja de palcos', `Fila ${k + 1} del modelo, ${metros(e)}`); }
  else if (o === cesped) alCampo(h.point.x, h.point.z, null, camina);
  else if (pisables.includes(o) && h.point.y < .5 && Math.hypot(h.point.x, h.point.z) < 200) alaCalle(h.point.x, h.point.z, null, null, null, camina);
}
lienzo.addEventListener('pointerdown', ev => { lienzo.setPointerCapture(ev.pointerId); dedos.set(ev.pointerId, ev); if (dedos.size === 1) bajo = { x: ev.clientX, y: ev.clientY, t: performance.now() }; else bajo = null; pinza = 0; });
lienzo.addEventListener('pointermove', ev => {
  const antes = dedos.get(ev.pointerId); if (!antes) return; dedos.set(ev.pointerId, ev);
  if (modo !== 'lugar' || vuelo) return;
  if (dedos.size === 2) { const [a, b] = [...dedos.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinza) acercar(pinza / d); pinza = d; return; }
  const g = camara.fov / lienzo.clientHeight * Math.PI / 180; mover((ev.clientX - antes.clientX) * g, (ev.clientY - antes.clientY) * g);
});
function soltar(ev) { dedos.delete(ev.pointerId); pinza = 0; if (ev.type === 'pointerup' && bajo && !vuelo && Math.hypot(ev.clientX - bajo.x, ev.clientY - bajo.y) < 7 && performance.now() - bajo.t < 500) tocar(ev); bajo = null; }
lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);
const mover = (dx, dy) => { mira.yaw += dx; mira.pitch = THREE.MathUtils.clamp(mira.pitch + dy, -1.3, 1.1); sucio = true; };
const acercar = f => { mira.fov = THREE.MathUtils.clamp(mira.fov * f, 18, 85); sucio = true; };
lienzo.addEventListener('wheel', ev => { if (modo === 'lugar') { ev.preventDefault(); acercar(Math.exp(ev.deltaY * .001)); } }, { passive: false });
lienzo.addEventListener('keydown', ev => {
  const f = { ArrowLeft: [.08, 0], ArrowRight: [-.08, 0], ArrowUp: [0, .06], ArrowDown: [0, -.06] }[ev.key]; if (!f || vuelo) return; ev.preventDefault();
  if (modo === 'lugar') mover(...f);
  else { const e = new THREE.Spherical().setFromVector3(camara.position.clone().sub(orbita.target)); e.theta -= f[0]; e.phi = THREE.MathUtils.clamp(e.phi - f[1], .15, 1.46); camara.position.setFromSpherical(e).add(orbita.target); orbita.update(); sucio = true; }
});
addEventListener('keydown', ev => { if (ev.key === 'Escape' && modo === 'lugar' && !$('sobre').open) verDeArriba(); });

// ---------- La gente ----------
let gente = null;
$('gente').onclick = () => {
  if (!gente) { gente = llenar(chico); gente.visible = false; escena.add(gente); }
  gente.visible = !gente.visible; butacas.visible = !gente.visible;
  $('gente').setAttribute('aria-pressed', gente.visible); $('gente').textContent = gente.visible ? 'Vaciar la cancha' : 'Llenar la cancha';
  if (aca) hacerLugar(aca); sucio = true;
};
if (calma.matches) salto.fuerza.value = 0;

// ---------- El bucle ----------
new ResizeObserver(() => { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camara.aspect = w / h; if (modo === 'aire' && !vuelo) camara.fov = fovAire(); camara.updateProjectionMatrix(); if (modo === 'aire' && !vuelo && !tocado) { camara.position.copy(AIRE()); orbita.update(); } sucio = true; }).observe(lienzo);
let tocado = false; orbita.addEventListener('start', () => tocado = true);
// Si el equipo no llega a unos 35 cuadros por segundo, se baja la resolución de a poco.
let previo = 0, lentos = 0, medidos = 0;
function cuidar(ahora) {
  const d = ahora - previo; previo = ahora; if (d > 250 || !document.hasFocus()) return; // recién arrancado, o ventana de fondo: ahí es el navegador el que frena
  medidos++; if (d > 28) lentos++;
  if (medidos < 45) return;
  const r = renderer.getPixelRatio(); if (lentos > 25) { if (r > .75) renderer.setPixelRatio(Math.max(.75, r * .8)); else foto.contacto(false); }
  medidos = lentos = 0;
}
function cuadro(ahora) {
  if (vuelo?.corte) { // de una sala a otra que no está a la vista: fundido
    const t = Math.min(1, Math.max(0, (ahora - vuelo.t0) / vuelo.dura)), c = vuelo.corte; $('fundido').style.opacity = t < 1 ? 1.15 - Math.abs(2 * t - 1) * 1.15 : 0;
    if (t >= .5) { camara.position.copy(c.p); camara.quaternion.copy(c.q); camara.fov = c.fov; camara.updateProjectionMatrix(); }
    sucio = true; if (t === 1) { const f = vuelo.fin; vuelo = null; f(); }
  } else if (vuelo) {
    const t = Math.min(1, Math.max(0, (ahora - vuelo.t0) / vuelo.dura)), s = suave(t);
    vuelo.curva.getPoint(s, camara.position); camara.quaternion.slerpQuaternions(vuelo.q0, vuelo.q1, s); camara.fov = vuelo.f0 + (vuelo.f1 - vuelo.f0) * s; camara.updateProjectionMatrix();
    sucio = true; if (t === 1) { const f = vuelo.fin; vuelo = null; f(); }
  } else if (modo === 'aire') orbita.update();
  else if (modo === 'lugar' && sucio) { camara.rotation.set(mira.pitch, mira.yaw, 0); camara.fov = mira.fov; camara.updateProjectionMatrix(); }
  if (gente?.visible && !calma.matches) { salto.t.value = ahora / 1000; sucio = true; }
  if (sucio) { sucio = false; cuidar(ahora); if (gente?.visible) detalle(camara); foto.dibujar(escena, camara); }
}
orbita.target.copy(blanco); camara.position.copy(AIRE()); orbita.update();
marcar('arriba');

await Promise.all([
  levantar().catch(e => console.error('Sin el barrio:', e)),
  fetch('datos/partidos.json').then(r => r.json()).then(d => {
    const i = Object.fromEntries(d.campos.map((k, n) => [k, n])), f = d.partidos.filter(p => d.canchas[p[i.cancha]] === 'Boca Juniors').at(-1), [a, m, dia] = f[i.fecha].split('-');
    pantalla({ gf: f[i.gf], gc: f[i.gc], rival: f[i.rival] }, `${+dia}/${+m}/${a}`);
  }).catch(e => console.error('Sin el último partido:', e)),
]);
hora('tarde');
renderer.setAnimationLoop(cuadro);
$('cargando').hidden = true; document.body.classList.add('lista');
const irAlHash = () => IR[location.hash.slice(1)]?.();
if (location.hash !== '#arriba') irAlHash();
addEventListener('hashchange', irAlHash);
