// La gente: una figura por lugar, que salta en el shader. Se arma recién cuando se llena la cancha.
// Tres niveles: a menos de RADIO metros, personas con hombros, brazos y pelo en cuatro poses;
// en los grupos que rodean a la cámara, una figura intermedia; a lo lejos, la más simple. Lo que está fuera de cuadro no se dibuja.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PISOS, PLATEA_BAJA, TORRES } from './palcos.js';
import { enBoca } from './tribunas.js';
import { BAJOS, FILAS_BAJAS, BANDEJAS, azar, copias, enEscalera, giroHacia, recorrido, FRENTE, sector } from './planta.js';

export const salto = { t: { value: 0 }, fuerza: { value: 1 } };
const ojo = { value: new THREE.Vector3(0, 1e4, 0) }, RADIO = 8.5, CUPO = 320, GRUPOS = 14, CERCA = 8, grupos = [], cercanos = [], ROPA = ['#0f378f', '#0f378f', '#133f9f', '#0b2866', '#ffc629', '#ffc629', '#f0b010', '#e9edf5', '#1c2233'];

// parte: 0 remera, 1 cabeza simple, 2 pantalón, 3 brazos en alto de lejos (solo los de algunos), 4 pelo, 5 calzado, 7 piel, 8 manga
const con = (g, parte) => { g.deleteAttribute('uv'); g.setAttribute('parte', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(parte), 1)); return g; };
const tubo = (r0, r1, h, n) => new THREE.CylinderGeometry(r0, r1, h, n, 1, true);
// Un cuerpo hecho de anillos; cada anillo es [centro, eje u, eje v]
function anillos(l, n, parte, arruga = 0) {
  const p = [], q = []; l.forEach(([c, u, v], k) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, e = 1 + arruga * (Math.sin(a * 5 + k * 1.9) + Math.sin(a * 3 - k * 2.7)), cs = Math.cos(a) * e, sn = Math.sin(a) * e; p.push(c[0] + u[0] * cs + v[0] * sn, c[1] + u[1] * cs + v[1] * sn, c[2] + u[2] * cs + v[2] * sn); if (k) { const m = (i + 1) % n, x = (k - 1) * n; q.push(x + i, x + n + i, x + m, x + m, x + n + i, x + n + m); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(q); g.computeVertexNormals(); return con(g, parte);
}
const molde = (l, n, parte, arruga) => anillos(l.map(([y, rx, rz, x = 0, z = 0]) => [[x, y, z], [rx, 0, 0], [0, 0, rz]]), n, parte, arruga); // anillos horizontales, de abajo hacia arriba
function rama(puntos, radios, n, parte, arruga) { // un miembro que sigue una línea
  const P = puntos.map(p => new THREE.Vector3(...p)), l = P.map((p, k) => { const d = P[Math.min(P.length - 1, k + 1)].clone().sub(P[Math.max(0, k - 1)]).normalize(), u = new THREE.Vector3(0, 0, 1).cross(d); if (u.lengthSq() < .05) u.set(1, 0, 0).cross(d); u.normalize(); const v = u.clone().cross(d).normalize(), r = radios[k]; return [p.toArray(), u.multiplyScalar(r).toArray(), v.multiplyScalar(r).toArray()]; });
  return anillos(l, n, parte, arruga);
}
const TORSO = [[.86, .172, .13], [.9, .182, .138], [1.02, .172, .128], [1.14, .172, .122], [1.28, .19, .128], [1.38, .2, .12], [1.45, .186, .104], [1.49, .13, .086], [1.525, .076, .07], [1.53, .062, .06]];
function figura(fina) {
  const n = fina ? 8 : 4, brazo = s => con(tubo(.035, .05, .6, fina ? 5 : 3).rotateZ(-s * .25).translate(s * .27, 1.68, .04), 3);
  const cabeza = con((fina ? new THREE.SphereGeometry(.105, 8, 6) : new THREE.SphereGeometry(.12, 4, 2)).scale(.92, 1.25, 1.05).translate(0, 1.67, 0), 1);
  const p = [cabeza, brazo(-1), brazo(1), molde((fina ? [0, 3, 5, 6, 7, 9] : [0, 5, 7]).map(k => TORSO[k]), n, 0)];
  if (fina) for (const s of [-1, 1]) p.push(rama([[s * .17, 1.43, 0], [s * .24, 1.16, -.02], [s * .2, .96, .1]], [.055, .045, .03], 5, 8), molde([[0, .06, .07, s * .1], [.45, .07, .08, s * .1], [.88, .095, .12, s * .085]], 5, 2));
  else p.push(molde([[0, .13, .09], [.86, .17, .12]], 3, 2));
  return mergeGeometries(p);
}
// La persona de cerca. Mira hacia +z.
const POSES = { abajo: ['b', 'b'], arriba: ['a', 'a'], aplaude: ['p', 'p'], saluda: ['b', 'a'] };
function persona(pose) {
  const p = [molde(TORSO, 20, 0, .016), molde([[1.48, .056, .06, 0, -.006], [1.59, .05, .055, 0, 0]], 10, 7),
    molde([[1.555, .02, .03, 0, .045], [1.57, .045, .058, 0, .024], [1.605, .062, .078, 0, .012], [1.65, .072, .09, 0, .004], [1.7, .076, .097], [1.75, .075, .096], [1.8, .062, .08, 0, -.004], [1.83, .035, .05, 0, -.008], [1.84, .001, .001, 0, -.008]], 14, 7),
    molde([[1.625, .058, .05, 0, -.045], [1.67, .078, .078, 0, -.026], [1.72, .083, .088, 0, -.018], [1.77, .083, .1, 0, -.008], [1.81, .072, .092, 0, -.006], [1.845, .046, .062, 0, -.008], [1.86, .001, .001, 0, -.008]], 14, 4, .012),
    con(new THREE.ConeGeometry(.014, .045, 5).rotateX(-.35).translate(0, 1.685, .1), 7), molde([[.8, .165, .12], [.9, .176, .132]], 16, 2)];
  for (const s of [-1, 1]) {
    p.push(con(new THREE.SphereGeometry(.018, 6, 5).scale(.5, 1.5, 1).translate(s * .077, 1.69, -.004), 7), con(new THREE.SphereGeometry(.0085, 6, 4).scale(1.5, .7, .6).translate(s * .03, 1.71, .092), 4));
    p.push(molde([[.05, .058, .066, s * .115, -.01], [.12, .06, .068, s * .113, -.012], [.3, .064, .072, s * .11, -.015], [.48, .07, .078, s * .104, .004], [.68, .084, .096, s * .094], [.85, .092, .118, s * .082]], 10, 2, .02));
    p.push(rama([[s * .115, .045, -.085], [s * .115, .05, -.06], [s * .118, .055, .03], [s * .124, .04, .12], [s * .125, .03, .16]], [.02, .05, .052, .045, .012], 8, 5));
    const k = POSES[pose][s > 0 ? 1 : 0], h = [s * .165, 1.42, 0], [codo, muñeca, mano, dedos] = { b: [[s * .245, 1.15, -.035], [s * .225, .93, .06], [s * .22, .87, .09], [s * .212, .79, .115]], a: [[s * .31, 1.63, .06], [s * .25, 1.87, .1], [s * .245, 1.94, .11], [s * .24, 2.03, .11]], p: [[s * .255, 1.17, .09], [s * .09, 1.29, .29], [s * .045, 1.32, .335], [s * .012, 1.38, .37]] }[k];
    const medio = (a, b, e) => a.map((v, i) => v + (b[i] - v) * e); p.push(rama([medio(h, codo, .4), codo, medio(codo, muñeca, .4), muñeca, mano, medio(mano, dedos, .6), dedos], [.045, .041, .04, .027, .037, .032, .006], 8, 7));
    p.push(rama([[s * .1, 1.425, 0], h, medio(h, codo, .35), medio(h, codo, .78), medio(h, codo, .8)], [.05, .068, .07, .067, .045], 10, 8, .02));
  }
  return mergeGeometries(p);
}
function material(cerca) {
  const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .9 });
  m.onBeforeCompile = s => {
    s.uniforms.uT = salto.t; s.uniforms.uF = salto.fuerza; s.uniforms.uGente = ojo;
    s.vertexShader = 'attribute float parte;\nuniform float uT, uF; uniform vec3 uGente; varying float vFranja; varying vec3 vCuerpo;\n' + s.vertexShader
      .replace('#include <color_vertex>', `#include <color_vertex>
        vec3 sitio = instanceMatrix[3].xyz; float az = fract(sitio.x * 7.13 + sitio.z * 3.7), bz = fract(sitio.x * 2.17 + sitio.z * 9.31); vFranja = parte < .5 ? position.y : -9.; vCuerpo = position + sitio;
        vec3 pelo = bz < .5 ? vec3(.022, .015, .011) : bz < .8 ? vec3(.07, .036, .018) : bz < .93 ? vec3(.17, .09, .035) : vec3(.3, .29, .28);
        if (parte > 7.5 || parte < .5) {} else if (parte > 1.5 && parte < 2.5) vColor.rgb = az < .5 ? vec3(.025, .035, .08) : az < .8 ? vec3(.05, .085, .17) : vec3(.022, .022, .026);
        else if (parte > 4.5 && parte < 5.5) vColor.rgb = bz < .5 ? vec3(.62, .62, .6) : vec3(.03, .03, .035);
        else if ((parte > 3.5 && parte < 4.5) || (parte < 1.5 && position.y > 1.7 && position.z < .07)) vColor.rgb = pelo;
        else vColor.rgb = mix(vec3(.27, .135, .08), vec3(.64, .4, .28), az);`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 lugar = instanceMatrix[3].xyz; float fase = sin(lugar.x * 12.9 + lugar.z * 78.2) * .55 + lugar.z * .012;
        float popular = smoothstep(52., 60., abs(lugar.x));
        if (parte > 2.5 && parte < 3.5 && fract(lugar.x * 3.31 + lugar.z * 5.77) > mix(.08, .32, popular)) transformed = vec3(0., 1., 0.);
        transformed.y += uF * abs(sin(uT * 6.3 + fase)) * mix(.07, .34, popular);${cerca ? '' : `
        if (distance(lugar, uGente) < ${RADIO.toFixed(2)}) transformed = vec3(0.);`}`);
    s.fragmentShader = 'varying float vFranja; varying vec3 vCuerpo;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        if (vFranja > 1.18 && vFranja < 1.32) { if (diffuseColor.b > diffuseColor.r * 1.6 && diffuseColor.b > .1) diffuseColor.rgb = vec3(.94, .54, .02); else if (diffuseColor.r > diffuseColor.b * 4.) diffuseColor.rgb = vec3(.01, .05, .32); }
        ${cerca ? 'diffuseColor.rgb *= .93 + .07 * sin(vCuerpo.y * 46. + sin(vCuerpo.x * 21.) * 2.2 + vCuerpo.z * 17.);' : ''}`);
  };
  m.customProgramCacheKey = () => 'gente' + !!cerca; return m;
}

export function llenar(ralo) {
  const paso = ralo ? .95 : .56, m = material(), fina = figura(true), simple = figura(false), todos = new THREE.Group(), mc = material(true);
  for (const pose of Object.keys(POSES)) { const o = new THREE.InstancedMesh(persona(pose), mc, CUPO); o.count = 0; o.frustumCulled = false; o.receiveShadow = true; o.setColorAt(0, new THREE.Color()); cercanos.push(o); todos.add(o); }
  const uno = (x, y, z, giro) => { const e = .93 + azar() * .14; return { x, y, z, giro: giro + (azar() - .5) * .5, sx: e, sy: e, sz: e, color: ROPA[Math.floor(azar() * ROPA.length)] }; };
  const agregar = lista => {
    if (!lista.length) return;
    const a = copias(fina, m, lista), b = new THREE.InstancedMesh(simple, m, lista.length);
    b.instanceMatrix = a.instanceMatrix; b.instanceColor = a.instanceColor; b.boundingSphere = a.boundingSphere;
    a.receiveShadow = b.receiveShadow = true; todos.add(a, b); grupos.push({ a, b, lista });
  };
  const filas = [...Array.from({ length: PLATEA_BAJA.n }, (_, k) => [PLATEA_BAJA.y + k * PLATEA_BAJA.alza, PLATEA_BAJA.z - (k + .5) * PLATEA_BAJA.w]), ...PISOS.flatMap(([y, z]) => [[y, z - .5], [y, z - 1.5]])];
  for (let g = 0; g < 4; g++) { const l = []; for (const [y, z] of filas) for (let x = -56.5 + g * 28; x < -28.5 + g * 28; x += paso * 1.15) if (azar() < .85) l.push(uno(x, y, z, 0)); for (const [a, b] of BAJOS) if (a >= -58 + g * 28 && a < -30 + g * 28) for (const [y, z] of FILAS_BAJAS) for (let i = 0; i < 5; i++) if (azar() < .8) l.push(uno(a + .3 + (i + .5) * (b - a - .6) / 5, y, z, 0)); agregar(l); }
  for (const [t, b] of BANDEJAS.entries()) {
    const partes = Array.from({ length: GRUPOS }, () => []);
    for (let k = 0; k < b.n; k++) {
      const r = recorrido(b.d(k) + b.w * .5);
      for (let x = .4; x < r.L - .3; x += paso) {
        const p = r.en(x + (azar() - .5) * .16);
        if (azar() < .05 || (enEscalera(p.u) && azar() < .7) || enBoca(t, k, p.u)) continue;
        partes[Math.min(GRUPOS - 1, Math.floor(p.u * GRUPOS))].push(uno(p.x, b.y(k), p.z, giroHacia(-p.nx, -p.nz)));
      }
    }
    if (!t) for (const [d, , y] of FRENTE) { const r = recorrido(d + .3); for (let x = .2; x < r.L; x += paso) { const p = r.en(x + (azar() - .5) * .16); if (sector(p) === 'platea' && azar() < .93) partes[Math.min(GRUPOS - 1, Math.floor(p.u * GRUPOS))].push(uno(p.x, y, p.z, giroHacia(-p.nx, -p.nz))); } } // los que se apoyan en la reja
    partes.forEach(agregar);
  }
  { const l = []; for (const x of TORRES.xs) for (const y of TORRES.pisos) for (const d of [.4, 1.4]) for (let q = x - 4; q < x + 4.1; q += paso * 1.15) if (Math.abs(q - x) > .3 && azar() < .85) l.push(uno(q, y, TORRES.z - d, 0)); agregar(l); }
  return todos;
}

// Cada cuadro: figura intermedia solo en los grupos que rodean a la cámara, y las personas de cerca cuando la cámara se movió
const Q = new THREE.Quaternion(), ARRIBA = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), E = new THREE.Vector3(), T = new THREE.Color(), fr = v => v - Math.floor(v);
export function detalle(camara) {
  for (const { a, b } of grupos) { const s = a.boundingSphere; a.visible = s.center.distanceTo(camara.position) - s.radius < CERCA; b.visible = !a.visible; }
  if (!pendiente && ojo.value.distanceTo(camara.position) < .3) return;
  pendiente = false; ojo.value.copy(camara.position); for (const o of cercanos) o.count = 0;
  for (const { a, lista } of grupos) if (a.visible) for (const q of lista) {
    if (corridas.has(q) || P.set(q.x, q.y, q.z).distanceTo(ojo.value) >= RADIO) continue;
    const popular = Math.min(1, Math.max(0, (Math.abs(q.x) - 52) / 8)), z = fr(q.x * 1.37 + q.z * 4.19), o = cercanos[fr(q.x * 3.31 + q.z * 5.77) < .08 + .24 * popular ? 1 : z < .5 ? 0 : z < .82 ? 2 : 3]; if (o.count >= CUPO) continue;
    o.setMatrixAt(o.count, M.compose(P, Q.setFromAxisAngle(ARRIBA, q.giro), E.set(q.sx * (.94 + z * .14), q.sy, q.sz * (.92 + z * .2)))); o.setColorAt(o.count++, T.set(q.color));
  }
  for (const o of cercanos) { o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = true; }
}

// Al sentarse se corre a quien esté justo en el lugar de la cámara
const M = new THREE.Matrix4(), corridas = new Set(); let corridos = [], pendiente = true;
export function hacerLugar(p) {
  for (const [o, i, m] of corridos) { o.setMatrixAt(i, m); o.instanceMatrix.needsUpdate = true; }
  corridos = []; corridas.clear(); pendiente = true;
  if (p) for (const { a, lista } of grupos) lista.forEach((q, i) => {
    if (Math.hypot(q.x - p.x, q.z - p.z) > 1.35 || Math.abs(q.y - p.y) > 3) return;
    const m = new THREE.Matrix4(); a.getMatrixAt(i, m); corridos.push([a, i, m]); corridas.add(q);
    a.setMatrixAt(i, M.makeScale(0, 0, 0)); a.instanceMatrix.needsUpdate = true;
  });
}
