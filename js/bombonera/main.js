// La Bombonera en 3D: escena, luz del día, cámara y controles.
import * as THREE from 'three';
import { alQuedar } from '../atras.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BANDEJAS, FILAS_BAJAS, chico, enHoyo, enU, liviano, palcoBajo, recorrido, sector } from './planta.js';
import { LUGARES, mVentana, salas } from './adentro.js';
import { banco, luzBajos } from './vestuarios.js';
import { visitar } from './museo.js';
import { esculpir } from './estatuas.js';
import { FE, FS, adentroDe } from './plano.js';
import { aMundo } from './interior.js';
import { butacas, estadio, gradas } from './tribunas.js';
import { campo, cesped, mCartel } from './campo.js';
import { PISOS, PLATEA_BAJA, TORRES, luzPalcos, mLuz, palcos, pantalla } from './palcos.js';
import { barrio, hayAgua, levantar, luzCasas, pisables } from './barrio.js';
import { lejanos } from './lejos.js';
import { moverse } from './andar.js';
import { detalle, hacerLugar, llenar, salto } from './gente.js';
import { revelado } from './foto.js';
import { ruido } from './materia.js';

const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z);
const calma = matchMedia('(prefers-reduced-motion: reduce)');
const lienzo = $('c');
const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' });
renderer.debug.checkShaderErrors = location.hostname === 'localhost'; // leer los errores de cada shader frena más de un segundo: sólo al desarrollar
// Sin aceleración por hardware todo lo dibuja el procesador: va sin sombras, sin barrio y en el nivel mínimo, y se avisa cómo prenderla
const sinPlaca = (() => { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); })();
renderer.shadowMap.enabled = !sinPlaca; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.36; const foto = revelado(renderer, chico);
const escena = new THREE.Scene(); escena.fog = new THREE.Fog('#cfe0ee', 700, 9500);
const camara = new THREE.PerspectiveCamera(42, 1, .25, 16000); camara.rotation.order = 'YXZ';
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
sol.castShadow = true; sol.shadow.mapSize.setScalar(liviano ? 1024 : chico ? 2048 : 4096); sol.shadow.bias = -.0004; sol.shadow.normalBias = .12;
Object.assign(sol.shadow.camera, { left: -150, right: 150, top: 135, bottom: -135, near: 50, far: 720 });
escena.add(aire, sol, sol.target);
const focos = [[-85, 60], [85, 60], [-40, -36], [40, -36], [0, 74]].map(([x, z]) => { const f = new THREE.SpotLight('#eef3ff', 0, 0, 1.05, .7, 0); f.position.set(x, 44, z); f.target.position.set(-x * .25, 0, -z * .3); escena.add(f, f.target); return f; });
// Apagados no están en la escena: cada luz alarga todos los shaders, y de día serían cinco de más
const alumbrar = si => focos.forEach(f => { f.visible = si; f.intensity = si ? 1.5 : 0; });
// El cielo también se refleja: los vidrios lo toman de este entorno, que se rehace con cada hora
const pmrem = new THREE.PMREMGenerator(renderer), afuera = new THREE.Scene(), suelo = new THREE.Mesh(new THREE.CircleGeometry(900, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial()); suelo.position.y = -20; let entorno = null;
function reflejar(h) {
  suelo.material.color.set(h.noche === 1 ? '#07090f' : '#77756f'); afuera.add(domo, suelo); const antes = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  const nuevo = pmrem.fromScene(afuera, 0, 1, 4000); renderer.toneMapping = antes; escena.add(domo); entorno?.dispose(); entorno = nuevo;
  escena.environment = nuevo.texture; escena.environmentIntensity = h.noche === 1 ? .5 : .55;
}
// El norte del mapa, en los ejes del estadio: hacia ahí está el sol del mediodía
const NORTE = V(-.894, 0, -.447), OESTE = V(-.447, 0, .894);
const HORAS = { // las ocho de la portada (js/hora.js); los botones usan dia, tarde y noche
  alba: { rumbo: -1.8, alto: -.05, arriba: '#2c4a8c', abajo: '#c9a3ac', sol: '#ffc9b0', fuerza: .2, aire: 1.5, halo: '#ff9a7a', noche: .6, dia: .3, ventana: .4, viveza: .6, nubes: .7 },
  amanecer: { rumbo: -1.7, alto: .2, arriba: '#4a7fcb', abajo: '#f7cfae', sol: '#ffc088', fuerza: 4.2, aire: 1.6, halo: '#ffb27a', noche: .2, dia: .6, ventana: 1.2, viveza: .85 },
  manana: { rumbo: -1.15, alto: .55, arriba: '#3273cc', abajo: '#d3e4f2', sol: '#ffe9c8', fuerza: 4.8, aire: 1.6, halo: '#ffe9c4', noche: 0, dia: .9, ventana: 1.7, viveza: 1 },
  dia: { rumbo: .62, alto: .82, arriba: '#2a6cc6', abajo: '#c4dcf0', sol: '#fff0da', fuerza: 5, aire: 1.6, halo: '#fff1d0', noche: 0, dia: 1, ventana: 1.9, bruma: [800, 10500], viveza: 1 },
  tarde: { rumbo: 1.2, alto: .5, arriba: '#4a7cc4', abajo: '#f6d3ae', sol: '#ffd09a', fuerza: 4.8, aire: 1.7, halo: '#ff9d55', noche: .25, dia: .75, ventana: 1.5, viveza: .85 },
  atardecer: { rumbo: 1.8, alto: .16, arriba: '#4a68a8', abajo: '#ff9a48', sol: '#ff9a55', fuerza: 4.2, aire: 1.7, halo: '#ffa040', noche: .45, dia: .5, ventana: 1, viveza: .9 },
  anochecer: { rumbo: 1.9, alto: -.05, arriba: '#142458', abajo: '#c9705a', sol: '#ff9a70', fuerza: .15, aire: .95, halo: '#ff6a35', noche: 1, dia: .12, ventana: .15, viveza: .6, nubes: .7 },
  noche: { rumbo: 2.2, alto: .7, arriba: '#050a1c', abajo: '#1b2747', sol: '#8fa6e0', fuerza: .5, aire: .8, halo: '#000000', noche: 1, dia: .03, ventana: .03, viveza: .45 },
};
let horaPuesta = 'dia';
function hora(cual) {
  horaPuesta = cual;
  const h = HORAS[cual], d = NORTE.clone().multiplyScalar(Math.cos(h.rumbo)).addScaledVector(OESTE, Math.sin(h.rumbo)).multiplyScalar(Math.cos(h.alto)); d.y = Math.sin(h.alto);
  cielo.arriba.value.set(h.arriba); cielo.abajo.value.set(h.abajo); cielo.sol.value.copy(d); cielo.halo.value.set(h.halo); cielo.nubes.value = h.nubes ?? (h.noche === 1 ? .12 : .85);
  viveza = h.viveza; foto.afuera(libre * viveza);
  escena.fog.color.set(h.abajo); [escena.fog.near, escena.fog.far] = h.bruma ?? [500, 8000]; sol.position.copy(d).multiplyScalar(360); sol.color.set(h.sol); sol.intensity = h.fuerza;
  aire.intensity = h.aire; aire.color.set(h.arriba).lerp(new THREE.Color(h.abajo), .45).lerp(new THREE.Color('#fff'), .7); reflejar(h);
  alumbrar(h.noche === 1); mLuz.emissiveIntensity = h.noche * 5; luzPalcos(h.noche); luzBajos(h.noche); mCartel.emissiveIntensity = .08 + h.noche * .5; luzCasas(h.noche === 1 ? .9 : h.noche);
  barrio.traverse(o => { if (o.material?.color) { o.userData.tono ??= o.material.color.clone(); o.material.color.copy(o.userData.tono).multiplyScalar(h.noche === 1 && !o.material.transparent ? .42 : 1); } }); // los reflectores no llegan al barrio
  for (const s of salas) s.dia(h.dia); mVentana.color.set(h.noche ? '#ffe3c2' : '#fff').multiplyScalar(h.ventana);
  for (const b of $('horas').children) b.setAttribute('aria-pressed', b.dataset.hora === cual);
  renderer.shadowMap.needsUpdate = true; sucio = true;
}

// ---------- La cámara ----------
let listo = false; // ya se atendió la dirección con la que se llegó
let modo = 'aire', vuelo = null, sucio = true, aca = null, bajado = false; // bajado: bajar a un lugar sumó un paso al historial
const mira = { yaw: 0, pitch: 0, fov: 62 };
const orbita = new OrbitControls(camara, lienzo);
Object.assign(orbita, { enableDamping: !calma.matches, dampingFactor: .08, minDistance: 40, maxDistance: 820, maxPolarAngle: 1.46, enablePan: true, screenSpacePanning: false });
orbita.addEventListener('change', () => sucio = true);
const blanco = V(0, 0, 12), alto = () => camara.aspect < .8, AIRE = () => blanco.clone().add(V(-196, 152, 176).multiplyScalar(alto() ? .7 / camara.aspect : Math.max(1, (1.45 / camara.aspect) ** .8)));
const fovAire = () => alto() ? 54 : 46;
// La lente corrida, como en las cámaras de placa: baja el estadio en el cuadro y deja lugar arriba para el horizonte
let corrida = 0; const correr = v => { corrida = v; const w = lienzo.clientWidth || 1, h = lienzo.clientHeight || 1; if (v) camara.setViewOffset(w, h, 0, -v * h, w, h); else if (camara.view) camara.clearViewOffset(); }, corrimiento = () => alto() ? .1 : .19;
const giroA = (ojo, a) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(ojo, a, V(0, 1, 0)));
const suave = t => t * t * (3 - 2 * t);
const enLaCalle = p => p.y < 5 && (Math.abs(p.x) > 91 || p.z < -42 || p.z > 79);
// Adentro: la sala que hay bajo un punto. Las que no se ven desde afuera se prenden al entrar.
const rayo = new THREE.Raycaster(), mallas = () => salas.flatMap(s => s.grupo.visible ? s.grupo.children.filter(o => o.isMesh && !o.isInstancedMesh && !o.userData.pasa) : []);
let sala = null;
const abrir = (si, lejos) => { for (const s of salas) s.grupo.visible = si || !sinPlaca && (lejos ? s === salas[0] : s.siempre); }; // desde el aire solo se ve el hall, por el vidrio
function salaEn(p) { abrir(true); rayo.set(p, V(0, -1, 0)); rayo.far = 3.2; const h = rayo.intersectObjects(mallas(), false).find(h => h.object.userData.suelo); rayo.far = Infinity; return h?.object.userData.sala ?? null; }
abrir(false, true);
function volar(p, a, fov, fin, camina, corre = 0) {
  const antes = sala; sala = salaEn(p); const adentro = antes || sala, cierra = fin; abrir(!!adentro); fin = () => { abrir(!!sala); cierra(); };
  if (adentro && !camina) { vuelo = { t0: performance.now(), dura: calma.matches ? 1 : 640, corte: { p, q: giroA(p, a), fov, corre }, fin }; orbita.enabled = false; sucio = true; return; }
  const p0 = camara.position.clone(), bajo = p.y < 45 && Math.abs(p.x) < 100, sale = enLaCalle(p0), llega = enLaCalle(p), paso = camina && adentro || sale && llega && p0.distanceTo(p) < 90;
  const c0 = paso ? p0.clone().lerp(p, .33) : sale ? V(p0.x * 1.1, 80, p0.z * 1.1) : modo === 'aire' ? V(p0.x * .55, Math.max(p0.y, 62), p0.z * .55) : V(p0.x * .35, p0.y + 12, p0.z * .35);
  const c1 = paso ? p0.clone().lerp(p, .67) : llega ? V(p.x * 1.05, 75, p.z * 1.05) : bajo ? V(p.x * .35, p.y + 14, p.z * .35) : V(p.x * .6, p.y, p.z * .6);
  vuelo = { t0: performance.now(), dura: calma.matches ? 1 : paso ? 700 + Math.min(900, p0.distanceTo(p) * 30) : 2400, curva: new THREE.CubicBezierCurve3(p0, c0, c1, p), q0: camara.quaternion.clone(), q1: giroA(p, a), f0: camara.fov, f1: fov, k0: corrida, k1: corre, fin };
  orbita.enabled = false; sucio = true;
}
function decir(t, s) { $('donde').textContent = t; $('detalle').textContent = s; }
const marcar = id => { if (id) parte(LUGARES[id] ? 'adentro' : 'afuera'); for (const b of botones) { const es = b.dataset.ir === id; b.setAttribute('aria-pressed', es); if (es) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } };
const botones = [...document.querySelectorAll('[data-ir]')], parte = cual => { for (const b of $('partes').children) { const es = b.dataset.parte === cual; b.setAttribute('aria-pressed', es); $(b.dataset.parte).hidden = !es; } };
for (const b of $('partes').children) b.onclick = () => parte(b.dataset.parte);
const chicoAlto = () => camara.aspect < .8 ? 78 : 62;

function verDeArriba() {
  andar.soltar(); hacerLugar(null); aca = null; const p = AIRE();
  volar(p, blanco, fovAire(), () => { modo = 'aire'; abrir(false, true); orbita.target.copy(blanco); orbita.enabled = true; orbita.update(); }, false, corrimiento());
  modo = modo === 'aire' ? 'aire' : 'baja'; decir('La Bombonera', 'Tocá una tribuna, una calle o un techo para bajar ahí'); marcar('arriba'); document.body.classList.remove('en-lugar'); $('salir').hidden = true;
}
// Atrás, en el celular, vuelve al aire. Si se entró derecho a un lugar, vuelve a la portada.
const subir = () => { if (bajado) history.back(); else verDeArriba(); };
addEventListener('popstate', () => { if (bajado && !history.state?.lugar && !history.state?.capa) { bajado = false; verDeArriba(); } });
function pararse(ojo, a, titulo, detalle, id, camina) {
  if (listo && !bajado && !document.body.classList.contains('en-lugar')) { bajado = true; history.pushState({ lugar: true }, ''); }
  andar.soltar(); document.body.classList.add('en-lugar'); hacerLugar(ojo); aca = ojo;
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
function alCampo(x, z, id, camina) { const o = V(THREE.MathUtils.clamp(x, -55, 55), 1.7, THREE.MathUtils.clamp(z, -35, 36)); const lejos = Math.hypot(o.x, o.z) > 15; pararse(o, lejos ? V(-o.x * .4, 7, -o.z * .4) : V(-70, 13, 0), 'El campo', lejos ? 'Desde el césped' : 'Desde el círculo central, de cara a la Natalio Pescia', id, camina); }
const CAMINAR = 'Tocá el piso para ir hasta ahí, o caminá con el control';
const CALLES = [['Brandsen', p => p.x > 91 && p.x < 112 && p.z < 90], ['Del Valle Iberlucea', p => p.z < -42 && p.z > -58], ['Las vías', p => p.z > 79 && p.z < 100 && p.x < 91]];
function alaCalle(x, z, a, id, titulo, camina) {
  const o = V(x, 2.1, z), c = titulo ?? CALLES.find(([, f]) => f(o))?.[0] ?? 'El barrio';
  if (!a) { const d = camara.getWorldDirection(V()); d.y = 0; a = sala || enLaCalle(camara.position) ? o.clone().addScaledVector(d.normalize(), 20) : V(x * .6, 12, z * .6); }
  pararse(o, a, c, CAMINAR, id, camina);
}
const adentroA = id => { const [F, o, m, t, s] = LUGARES[id]; pararse(V(...aMundo(F, o)), V(...aMundo(F, m)), t, s, id); };
// Caminar por adentro: a la altura de los ojos y sin quedar pegado a una pared
function caminar(p, titulo) {
  const o = p.clone(); o.y += 1.66; const d = camara.getWorldDirection(V()), l = mallas(); rayo.far = 1;
  for (let k = 0; k < 8; k++) { rayo.set(o, V(Math.cos(k * .785), 0, Math.sin(k * .785))); const h = rayo.intersectObjects(l, false)[0]; if (h) o.addScaledVector(rayo.ray.direction, h.distance - 1); } rayo.far = Infinity;
  d.y = THREE.MathUtils.clamp(d.y, -.12, .12); const s = titulo ?? salaEn(o)?.nombre ?? 'Adentro'; pararse(o, o.clone().addScaledVector(d.normalize(), 10), s, CAMINAR, Object.keys(LUGARES).find(k => LUGARES[k][3] === s), true);
}
// Moverse: el teclado y el mando. Acá se le da lo que necesita de la cámara, los textos y las salas.
const porTitulo = t => Object.keys(LUGARES).find(k => LUGARES[k][3] === t);
const andar = moverse({
  camara, mira, orbita, hayAgua, raices: [estadio, campo, palcos, barrio, banco, ...salas.map(s => s.grupo)], decir, modo: () => modo, volando: () => !!vuelo, dialogo: () => !!document.querySelector('dialog[open]'), sucio: () => { sucio = true; }, tocada: () => { tocado = true; }, mirada: () => rayo.ray.direction,
  ir: (o, a, t, d) => pararse(o, a, t, d, porTitulo(t)), ubicar(t) { const id = porTitulo(t); marcar(id); if (!id) parte(sala ? 'adentro' : 'afuera'); }, enSala(s) { if (s === sala) return; sala = s; abrir(!!s); sucio = true; },
  paso(p) { if (gente?.visible && aca && aca.distanceTo(p) > .7) hacerLugar(aca = p.clone()); },
});
const IR = {
  ...Object.fromEntries(Object.keys(LUGARES).map(id => [id, () => adentroA(id)])),
  arriba: subir,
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
for (const b of botones) b.onclick = () => { $('opciones').close(); alQuedar(IR[b.dataset.ir]); }; // en el celular están en el panel de opciones
let pedida = null;
for (const b of $('horas').children) b.onclick = async () => { // prender o apagar los reflectores cambia los shaders: se preparan antes, sin trabar
  const cual = pedida = b.dataset.hora, habia = focos[0].visible, va = HORAS[cual].noche === 1;
  if (va !== habia) { alumbrar(va); const l = foto.preparar(escena, camara); alumbrar(habia); await l; if (pedida !== cual) return; }
  hora(cual);
};
$('salir').onclick = subir;

// tocar una tribuna, girar la cabeza y acercar
const dedo = new THREE.Vector2(), dedos = new Map(); let bajo = null, pinza = 0;
function tocar(ev) {
  const r = lienzo.getBoundingClientRect(); dedo.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2);
  rayo.setFromCamera(dedo, camara);
  const h = rayo.intersectObjects([...mallas(), ...[estadio, palcos, banco].flatMap(g => g.children.filter(o => !o.isInstancedMesh && o.isMesh && !o.userData.pasa)), cesped, ...pisables, ...lejanos], false).find(h => !((h.object === cesped || pisables.includes(h.object)) && enHoyo(h.point))); if (!h) return;
  const o = h.object, camina = !!sala;
  if (o.userData.sala) { // adentro: al piso que se tocó, o al pie de la pared
    const n = h.face.normal; if (o.userData.suelo && Math.abs(n.y) > .7 && rayo.ray.direction.y < 0) return caminar(h.point);
    const d = rayo.ray.direction.clone().setY(0).normalize(), l = mallas(), piso = (m, y, hasta) => { rayo.set(h.point.clone().addScaledVector(d, m).setY(y), V(0, -1, 0)); rayo.far = hasta; const q = rayo.intersectObjects(l, false).find(q => q.object.userData.suelo && Math.abs(q.face.normal.y) > .7); rayo.far = Infinity; return q; };
    const q = (o.userData.suelo || Math.abs(n.y) > .7) && piso(.12, h.point.y + .3, .4) || piso(-.9, Math.min(h.point.y, camara.position.y) + .1, 20); if (q) caminar(q.point); return; // el frente de un escalón lleva a ese escalón
  }
  for (const [F, id, w, y] of [[FE, 'hall', 11, 8.3], [FS, 'salida', 3.2, 3]]) { const [x, z] = adentroDe(F, h.point.x, h.point.z); if (!sala && Math.abs(x) < w && z > -2 && z < 6 && h.point.y > .2 && h.point.y < y) return IR[id](); } // tocar la puerta es entrar
  if (o.parent === banco) { // los bancos, o uno de los palcos de al lado
    if (palcoBajo(h.point.x) < 0) return IR.banco(); const [y, z] = FILAS_BAJAS[0], e = V(h.point.x, y + 1.3, z + .1);
    return pararse(e, V(e.x * .45, 1, 4), 'Palco a nivel del campo', `Detrás del vidrio, ${metros(e)}`);
  }
  if (o.userData.frente) { const e = V(h.point.x, h.point.y + 1.62, h.point.z); return pararse(e, V(e.x * .3, 0, 0), Math.abs(e.x) > 54 ? `${NOMBRE[e.x < 0 ? 'norte' : 'sur']}, contra la tela` : 'Platea, contra la reja', metros(e).replace(/^a/, 'A')); }
  if (o.userData.atras) return caminar(h.point, 'Detrás de la primera bandeja');
  if (gradas.includes(o)) { const b = BANDEJAS[o.userData.bandeja]; sentarse(o.userData.bandeja, Math.min(b.n - 1, Math.max(0, Math.floor(h.uv.y * b.n))), 1 - h.uv.x); }
  else if (o.userData.piso != null) alPalco(o.userData.piso, h.point.x);
  else if (o.userData.torre != null) { const k = o.userData.torre, c = TORRES.xs[h.point.x < 0 ? 0 : 1], e = V(c + (h.point.x < c ? -2.2 : 2.2), TORRES.pisos[k] + 1.62, TORRES.z - .4); pararse(e, V(c * .3, 0, 4), `Palcos de la torre, ${k ? `piso ${k}` : 'entrepiso'}`, `Del lado de Del Valle Iberlucea, ${metros(e)}`); }
  else if (o.userData.baja != null) { const p = PLATEA_BAJA, k = o.userData.baja, e = V(h.point.x, p.y + k * p.alza + 1.25, p.z - (k + .5) * p.w); pararse(e, V(e.x * .3, 0, 4), 'Platea baja de palcos', `Fila ${k + 1} del modelo, ${metros(e)}`); }
  else if (o === cesped) alCampo(h.point.x, h.point.z, null, camina);
  else if (pisables.includes(o) && h.point.y < .5 && Math.hypot(h.point.x, h.point.z) < 160 && !hayAgua(h.point.x, h.point.z)) alaCalle(h.point.x, h.point.z, null, null, null, camina);
  else if ((pisables.includes(o) || lejanos.includes(o)) && Math.hypot(h.point.x, h.point.z) < 2300) andar.irA(h);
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
  const f = { ArrowLeft: [.08, 0], ArrowRight: [-.08, 0], ArrowUp: [0, .06], ArrowDown: [0, -.06] }[ev.key]; if (!f || vuelo || modo === 'lugar') return; ev.preventDefault(); // a pie, las flechas caminan: andar.js
  { const e = new THREE.Spherical().setFromVector3(camara.position.clone().sub(orbita.target)); e.theta -= f[0]; e.phi = THREE.MathUtils.clamp(e.phi - f[1], .15, 1.46); camara.position.setFromSpherical(e).add(orbita.target); orbita.update(); sucio = true; }
});
addEventListener('keydown', ev => { if (ev.key === 'Escape' && modo === 'lugar' && !document.querySelector('dialog[open]')) subir(); });

// ---------- La gente ----------
let gente = null;
$('gente').onclick = () => {
  if (!gente) { gente = llenar(chico || nivel > 2); gente.visible = false; escena.add(gente); }
  gente.visible = !gente.visible; ajustar();
  $('gente').setAttribute('aria-pressed', gente.visible); $('gente').textContent = gente.visible ? 'Vaciar la cancha' : 'Llenar la cancha';
  if (aca) hacerLugar(aca); sucio = true;
};
if (calma.matches) salto.fuerza.value = 0;

// ---------- El bucle ----------
new ResizeObserver(() => { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return; ajustar(); renderer.setSize(w, h, false); camara.aspect = w / h; if (modo === 'aire' && !vuelo) { camara.fov = fovAire(); correr(corrimiento()); } camara.updateProjectionMatrix(); if (modo === 'aire' && !vuelo && !tocado) { camara.position.copy(AIRE()); orbita.update(); } sucio = true; }).observe(lienzo);
let tocado = false; orbita.addEventListener('start', () => tocado = true);
let libre = 1, viveza = 1;
// Si el equipo no llega (o la placa está ocupada transmitiendo), se baja de nivel: primero la resolución y el suavizado,
// después las sombras de contacto y al final los detalles (0: sin árboles ni postes; -1: tampoco butacas). [millones de píxeles, por punto de pantalla, suavizado, contacto, detalles]
const NIVELES = chico ? [[9, 1.5, 2, 1, 1], [9, 1, 2, 1, 1], [9, 1, 0, 0, 1], [9, .75, 0, 0, 1], [9, .6, 0, 0, 0], [9, .5, 0, 0, -1]]
  : [[3.7, 2, 4, 1, 1], [1.6, 1, 2, 1, 1], [1.1, 1, 2, 0, 1], [.7, 1, 0, 0, 1], [.45, 1, 0, 0, 0], [.25, 1, 0, 0, -1]];
const menudo = () => [...barrio.children, ...campo.children].filter(o => o.isInstancedMesh || o.geometry?.isInstancedBufferGeometry); // árboles, cordones, postes y briznas
let nivel = 0, clavado = false, subio = false;
function ajustar() {
  const [mp, tope, suaviza, contacto, detalles] = NIVELES[nivel], w = lienzo.clientWidth || 1, h = lienzo.clientHeight || 1, r = Math.min(devicePixelRatio, tope, Math.sqrt(mp * 1e6 / (w * h)));
  if (Math.abs(renderer.getPixelRatio() - r) > .01) renderer.setPixelRatio(r); foto.muestras(suaviza); foto.contacto(!!contacto); for (const o of menudo()) o.visible = detalles > 0; butacas.visible = detalles >= 0 && !gente?.visible; sucio = true;
}
const ponerNivel = n => { nivel = Math.max(0, Math.min(NIVELES.length - 1, n)); try { sessionStorage.setItem('bombonera.nivel', nivel); } catch {} ajustar(); };
let suma = 0, cuantos = 0, peor = 0, seguido = false, media = 0, espera = 600, bien = 0, techo = 0; // techo: el mejor nivel que este equipo aguantó
const cuentaNueva = () => { suma = cuantos = peor = 0; };
function cuidar(d) { // d: lo que tardó este cuadro, si el anterior también se dibujó
  if (clavado) return; if (d > 800) return cuentaNueva(); // ventana tapada: ahí es el navegador el que frena
  if (espera > 0) { espera -= d; return; } // al arrancar y después de cada cambio se rehacen los buffers: ese tirón no cuenta
  suma += d; cuantos++; peor = Math.max(peor, d); if (cuantos < 8 || suma < 700) return;
  const m = (suma - peor) / (cuantos - 1), lapso = suma; cuentaNueva();
  if (m <= 25) { // si fue un apuro pasajero, tras seis segundos fluidos vuelve a subir de a uno
    media = 0; bien = m < 19 ? bien + lapso : 0; if (bien > 6000 && nivel > techo) { bien = 0; subio = true; ponerNivel(nivel - 1); espera = 400; } return;
  }
  bien = 0; if (subio) techo = nivel + 1; subio = false; if (nivel === NIVELES.length - 1) return;
  if (media && m > 31 && m < 35.5 && Math.abs(m - media) < 1) { clavado = true; return ponerNivel(nivel - 1); } // el navegador ahorra batería a 30 por segundo: bajar no sirve
  media = m; ponerNivel(nivel + (m > 90 ? 3 : m > 45 ? 2 : 1)); espera = 400;
}
{
  let guardado = 0; try { guardado = +sessionStorage.getItem('bombonera.nivel') || 0; } catch {}
  const pedido = new URLSearchParams(location.search).get('calidad'); // estadio.html?calidad=0 (la mejor) a 5 (la más liviana)
  if (/^[0-5]$/.test(pedido ?? '')) { clavado = true; nivel = +pedido; } else nivel = sinPlaca ? NIVELES.length - 1 : Math.min(liviano ? Math.max(2, guardado) : guardado, NIVELES.length - 1);
  if (sinPlaca) { clavado = true; barrio.visible = false; $('sinPlaca').hidden = false; $('sinPlaca').querySelector('button').onclick = () => { $('sinPlaca').hidden = true; }; }
}
let anterior = 0;
function cuadro(ahora) {
  const paso = ahora - anterior; if (paso < 9) return; // en un monitor de 144 o 240 Hz no hace falta dibujar cada vuelta: la placa queda libre para lo demás
  const dt = Math.min(.12, paso / 1000); anterior = ahora; if (dt > 0) andar.cuadro(dt);
  if (vuelo?.corte) { // de una sala a otra que no está a la vista: fundido
    const t = Math.min(1, Math.max(0, (ahora - vuelo.t0) / vuelo.dura)), c = vuelo.corte; $('fundido').style.opacity = t < 1 ? 1.15 - Math.abs(2 * t - 1) * 1.15 : 0;
    if (t >= .5) { camara.position.copy(c.p); camara.quaternion.copy(c.q); correr(c.corre); camara.fov = c.fov; camara.updateProjectionMatrix(); }
    sucio = true; if (t === 1) { const f = vuelo.fin; vuelo = null; f(); }
  } else if (vuelo) {
    const t = Math.min(1, Math.max(0, (ahora - vuelo.t0) / vuelo.dura)), s = suave(t);
    vuelo.curva.getPoint(s, camara.position); camara.quaternion.slerpQuaternions(vuelo.q0, vuelo.q1, s); correr(vuelo.k0 + (vuelo.k1 - vuelo.k0) * s); camara.fov = vuelo.f0 + (vuelo.f1 - vuelo.f0) * s; camara.updateProjectionMatrix();
    sucio = true; if (t === 1) { const f = vuelo.fin; vuelo = null; f(); }
  } else if (modo === 'aire') orbita.update();
  else if (modo === 'lugar' && sucio) { camara.rotation.set(mira.pitch, mira.yaw, 0); camara.fov = mira.fov; camara.updateProjectionMatrix(); }
  if (gente?.visible && !calma.matches) { salto.t.value = ahora / 1000; sucio = true; }
  const meta = sala ? 0 : 1; if (libre !== meta) { libre = Math.abs(meta - libre) < .06 || vuelo?.corte ? meta : libre + (meta - libre) * .12; foto.afuera(libre * viveza); sucio = true; } // al salir, la vista se acostumbra al sol
  if (!sucio) seguido = false;
  if (sucio) { sucio = false; if (seguido) cuidar(paso); seguido = true; if (gente?.visible) detalle(camara); const cerca = camara.position.y > 50 ? 3 : sala ? .1 : .2; if (camara.near !== cerca) { camara.near = cerca; camara.updateProjectionMatrix(); } foto.dibujar(escena, camara); if (sala) { const otra = () => { sucio = true; }; esculpir(camara.position, otra); visitar(camara.position, otra); } }
}
// Si el celular le quita la placa a la página, al devolverla se rehace lo que no se repone solo: el reflejo y las sombras
lienzo.addEventListener('webglcontextrestored', () => { hora(horaPuesta); renderer.setAnimationLoop(cuadro); });
orbita.target.copy(blanco); camara.position.copy(AIRE()); orbita.update();
marcar('arriba');

await Promise.all([
  levantar(chico).catch(e => console.error('Sin el barrio:', e)),
  pantalla(),
]);
const luz = new URLSearchParams(location.search).get('luz') ?? '', entra = Object.hasOwn(HORAS, luz); // desde la portada se llega con su luz y ya parado en el campo
hora(entra ? luz : 'dia');
const aDonde = location.hash.slice(1); abrir(Object.hasOwn(LUGARES, aDonde), !IR[aDonde] || aDonde === 'arriba'); // lo que se va a ver al llegar
if (sinPlaca) { // y con materiales simples, sin desgaste ni reflejos
  const simples = new Map(), simple = m => { if (!m.isMeshStandardMaterial) return m; if (!simples.has(m)) { const { map, alphaMap, side, vertexColors, transparent, opacity, alphaTest, depthWrite, emissiveMap, emissiveIntensity } = m, s = new THREE.MeshLambertMaterial({ map, alphaMap, side, vertexColors, transparent, opacity, alphaTest, depthWrite, emissiveMap, emissiveIntensity }); s.color = m.color; s.emissive = m.emissive; simples.set(m, s); } return simples.get(m); };
  for (const g of [estadio, campo, palcos, banco]) g.traverse(o => { if (o.material && !Array.isArray(o.material) && !o.geometry.isInstancedBufferGeometry) o.material = simple(o.material); });
}
ajustar(); await Promise.race([foto.preparar(escena, camara), new Promise(r => setTimeout(r, 15000))]).catch(e => console.error(e));
abrir(false, true); foto.dibujar(escena, camara); // el cartel se va recién con el estadio ya dibujado
renderer.setAnimationLoop(cuadro);
$('cargando').hidden = true; document.body.classList.add('lista'); andar.listo();
const irAlHash = () => IR[location.hash.slice(1)]?.();
if (location.hash !== '#arriba') irAlHash();
listo = true;
if (entra && vuelo) vuelo.dura = 1;
addEventListener('hashchange', irAlHash);
// Los shaders de lo que todavía no se ve se adelantan de fondo, para que entrar a una sala no dé un tirón
if (!liviano && !sinPlaca) setTimeout(() => foto.preparar(escena, camara, true).catch(() => {}), 3000);

// Una foto desde el campo, para la portada (scripts/portada/tomas.js). El cuadro se mide en distancias focales desde
// el centro de la vista, sobre el mismo plano que la imagen del 3D: así la foto calza justo con él.
export function tomar(cual, { lado, arriba, abajo }, ancho, sobra = 1.5) {
  clavado = true; nivel = 0; ajustar();
  const s = ancho * sobra / (lado * 2), w = Math.round(lado * 2 * s), h = Math.round((arriba + abajo) * s), f = Math.tan(31 * Math.PI / 180);
  renderer.setAnimationLoop(null); hora(cual); foto.afuera(viveza);
  renderer.setPixelRatio(1); renderer.setSize(w, h, false); camara.fov = 62; camara.aspect = lado / f;
  camara.setViewOffset(w, f * 2 * s, 0, (f - arriba) * s, w, h); foto.dibujar(escena, camara);
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(w / sobra), height: Math.round(h / sobra) }), x = c.getContext('2d');
  x.imageSmoothingQuality = 'high'; x.drawImage(lienzo, 0, 0, c.width, c.height); return c;
}

// La silueta del estadio con el mismo cuadro que tomar(): opaca donde hay algo construido y transparente en el cielo.
// En la portada, el título pasa por detrás de las tribunas gracias a esto.
export function recortar({ lado, arriba, abajo }, ancho, sobra = 2) {
  tomar('dia', { lado, arriba, abajo }, ancho, sobra); // deja la cámara puesta
  const negro = new THREE.MeshBasicMaterial({ color: '#000', side: THREE.DoubleSide, fog: false }), fondo = escena.background;
  domo.visible = false; escena.overrideMaterial = negro; escena.background = new THREE.Color('#fff');
  renderer.setRenderTarget(null); renderer.render(escena, camara);
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(lienzo.width / sobra), height: Math.round(lienzo.height / sobra) }), x = c.getContext('2d');
  x.imageSmoothingQuality = 'high'; x.drawImage(lienzo, 0, 0, c.width, c.height);
  domo.visible = true; escena.overrideMaterial = null; escena.background = fondo;
  const d = x.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) { d.data[i + 3] = 255 - d.data[i]; d.data[i] = d.data[i + 1] = d.data[i + 2] = 0; }
  x.putImageData(d, 0, 0); return c;
}
