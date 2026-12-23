// Árboles de vereda: tronco y ramas que se bifurcan, y ramitas con hojas en las puntas.
// Dos especies (plátano y fresno), tres ejemplares de cada una, y una versión liviana para los lejanos.
import * as THREE from 'three';
import { azar, copias, lienzo } from './planta.js';
import { envejecer } from './materia.js';

function ramita(compuesta) { // una rama chica con sus hojas, sobre fondo transparente
  return lienzo(512, 512, (c, w, h) => {
    const hoja = (x, y, a, l) => {
      c.save(); c.translate(x, y); c.rotate(a); const v = azar(), g = c.createLinearGradient(0, -l * .3, 0, l * .3), t = compuesta ? 78 + v * 16 : 84 + v * 22, L = 25 + azar() * 13; g.addColorStop(0, `hsl(${t},${34 + v * 14}%,${L + 7}%)`); g.addColorStop(1, `hsl(${t + 6},${36 + v * 12}%,${L - 4}%)`); c.fillStyle = g; c.beginPath();
      if (compuesta) { c.moveTo(0, 0); c.quadraticCurveTo(l * .4, -l * .24, l, 0); c.quadraticCurveTo(l * .4, l * .24, 0, 0); }
      else { c.moveTo(0, 0); for (const [x, y] of [[.12, -.3], [.02, -.52], [.34, -.4], [.5, -.62], [.6, -.28], [1, 0], [.6, .28], [.5, .62], [.34, .4], [.02, .52], [.12, .3]]) c.lineTo(x * l, y * l); c.closePath(); }
      c.fill(); c.strokeStyle = `hsla(${t - 12},35%,${L + 20}%,.55)`; c.lineWidth = l * .025; c.beginPath(); c.moveTo(0, 0); c.lineTo(l * .92, 0); c.stroke(); c.restore();
    };
    c.strokeStyle = '#5b4d38'; c.lineCap = 'round';
    for (const [a, l] of [[-1.57, 440], [-2.25, 330], [-.9, 330], [-2.75, 230], [-.4, 230]]) {
      const x0 = w / 2, y0 = h - 24; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + Math.cos(a) * l, y0 + Math.sin(a) * l); c.stroke();
      const n = compuesta ? 15 : 8; for (let i = 1; i <= n; i++) for (const s of [-1, 1]) { const f = l * (.12 + .88 * i / n); hoja(x0 + Math.cos(a) * f, y0 + Math.sin(a) * f, a + s * (.75 + azar() * .5), compuesta ? 50 + azar() * 18 : 62 + azar() * 30); }
      hoja(x0 + Math.cos(a) * l * .95, y0 + Math.sin(a) * l * .95, a, compuesta ? 48 : 60);
    }
  });
}
const V = (x, y, z) => new THREE.Vector3(x, y, z), giro = () => azar() * Math.PI * 2;
function ejemplar({ tronco, copa, abre, compuesta }, lejos) {
  const m = { p: [], n: [], i: [] }, f = { p: [], n: [], u: [], c: [], i: [] }, puntas = [];
  const tubo = (pts, r0, r1, k) => { // tubo que se afina
    const d = V(0, 0, 0), e = V(0, 0, 0), b = V(0, 0, 0), base = m.p.length / 3;
    pts.forEach((p, j) => { d.subVectors(pts[Math.min(j + 1, pts.length - 1)], pts[Math.max(j - 1, 0)]).normalize(); e.set(d.y, -d.x, .01).normalize(); b.crossVectors(d, e).normalize(); e.crossVectors(b, d); const r = r0 + (r1 - r0) * j / (pts.length - 1); for (let i = 0; i <= k; i++) { const a = i / k * Math.PI * 2, x = e.x * Math.cos(a) + b.x * Math.sin(a), y = e.y * Math.cos(a) + b.y * Math.sin(a), z = e.z * Math.cos(a) + b.z * Math.sin(a); m.p.push(p.x + x * r, p.y + y * r, p.z + z * r); m.n.push(x, y, z); if (j && i) { const q = base + j * (k + 1) + i; m.i.push(q, q - 1, q - k - 1, q - 1, q - k - 2, q - k - 1); } } });
  };
  const crecer = (p, dir, largo, r, nivel) => {
    const pts = [p.clone()], d = dir.clone(), n = nivel ? 3 : 4; for (let i = 0; i < n; i++) { d.add(V((azar() - .5) * .28, nivel ? .09 : .05, (azar() - .5) * .28)).normalize(); pts.push(pts.at(-1).clone().addScaledVector(d, largo / n)); }
    if (!lejos || nivel < 2) tubo(pts, r, r * .62, lejos ? 4 : [9, 7, 5, 4][nivel]);
    const fin = pts.at(-1); if (nivel >= 2) puntas.push([pts[2], d.clone()], [pts[1], d.clone()]); if (nivel === 3) { puntas.push([fin, d.clone()]); return; }
    const hijos = [5, 3, 3][nivel], g = giro(); for (let i = 0; i < hijos; i++) { const a = g + i * Math.PI * 2 / hijos + (azar() - .5) * .7, ab = abre * (.75 + azar() * .5) * (nivel ? .85 : 1), e = V(d.y, -d.x, .01).normalize(), b = V(0, 0, 0).crossVectors(d, e), q = d.clone().multiplyScalar(Math.cos(ab)).addScaledVector(e, Math.sin(ab) * Math.cos(a)).addScaledVector(b, Math.sin(ab) * Math.sin(a)); crecer(i ? fin : pts[pts.length - 1], q.normalize(), copa * [.52, .36, .26][nivel] * (.8 + azar() * .4), r * .55, nivel + 1); }
  };
  crecer(V(0, -.1, 0), V(0, 1, 0), tronco, .17, 0);
  const centro = puntas.reduce((s, [p]) => s.add(p), V(0, 0, 0)).divideScalar(puntas.length); let radio = 0; for (const [p] of puntas) radio = Math.max(radio, p.distanceTo(centro));
  const o = new THREE.Object3D(), q = V(0, 0, 0), nn = V(0, 0, 0), por = lejos ? 1 : 3, lado = lejos ? 1.5 : .84;
  puntas.forEach(([p, d], j) => { if (lejos && j % 2) return; for (let k = 0; k < por; k++) {
    o.position.copy(p).add(V(azar() - .5, azar() - .5, azar() - .5).multiplyScalar(lejos ? .5 : .35)); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().add(V((azar() - .5) * 1.7, (azar() - .6) * 1.1, (azar() - .5) * 1.7)).normalize()); o.rotateY(giro()); o.updateMatrix();
    const s = lado * (.8 + azar() * .5), b = f.p.length / 3; for (const [x, y, u, v] of [[-.5, 0, 0, 0], [.5, 0, 1, 0], [.5, 1, 1, 1], [-.5, 1, 0, 1]]) { q.set(x * s, y * s, 0).applyMatrix4(o.matrix); f.p.push(q.x, q.y, q.z); f.u.push(u, v); nn.subVectors(q, centro); const l = Math.min(1, nn.length() / radio); nn.normalize(); nn.y += .25; nn.normalize(); f.n.push(nn.x, nn.y, nn.z); const luz = .56 + .44 * l * l + (azar() - .5) * .12; f.c.push(luz, luz, luz); }
    f.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  } });
  const geo = g => { const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3)); if (g.u) r.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2)); if (g.c) r.setAttribute('color', new THREE.Float32BufferAttribute(g.c, 3)); r.setIndex(g.i); return r; };
  return { madera: geo(m), hojas: geo(f) };
}
function mHojas(map) {
  const m = new THREE.MeshStandardMaterial({ map, vertexColors: true, alphaTest: .4, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .95 });
  m.onBeforeCompile = s => { // la copa se ilumina como un volumen, deja pasar algo de sol y no se deshace de lejos
    s.fragmentShader = s.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n{ vec2 t = fwidth(vMapUv) * 512.; diffuseColor.a = clamp(diffuseColor.a * (1. + max(0., log2(max(t.x, t.y))) * .32), 0., 1.); }')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directSpecular = vec3(0.); reflectedLight.indirectSpecular *= .3; reflectedLight.indirectDiffuse *= 1.7; // a contraluz daba un brillo blanco
        #if NUM_DIR_LIGHTS > 0
          reflectedLight.directDiffuse += directionalLights[0].color * diffuseColor.rgb * vec3(.9, 1., .35) * (.03 + .11 * max(0., dot(-geometryViewDir, directionalLights[0].direction))) * smoothstep(.45, 1., vColor.r);
        #endif`);
  };
  return m;
}
// lista: [x, z, tamaño]; los que están a más de `cerca` metros del estadio van en la versión liviana
export function plantar(lista, cerca = 175) {
  const g = new THREE.Group(), hojas = [ramita(false), ramita(true)].map(mHojas), corteza = [['#8d8672', { mugre: 1.1, chorreo: .1, base: .2, relieve: 1.6, escala: .25 }], ['#6d6050', { mugre: .8, chorreo: .7, base: .2, relieve: 2, escala: .22 }]].map(([color, d]) => envejecer(new THREE.MeshStandardMaterial({ color, roughness: 1 }), d));
  const ESPECIES = [{ tronco: 3.1, copa: 5.2, abre: .78 }, { tronco: 2.6, copa: 4.4, abre: .66, compuesta: true }], grupos = new Map();
  for (const [x, z, t = 1] of lista) { const e = t > 1.3 || azar() < .45 ? 0 : 1, k = [e, Math.floor(azar() * 3), Math.hypot(x, z) > cerca ? 1 : 0].join(), s = t * (.8 + azar() * .35), v = .82 + azar() * .3; (grupos.get(k) ?? grupos.set(k, []).get(k)).push({ x, y: 0, z, giro: giro(), incl: (azar() - .5) * .07, sx: s, sy: s * (.92 + azar() * .18), sz: s, color: `rgb(${Math.round(225 * v)},${Math.round(225 * v)},${Math.round(200 * v)})` }); }
  for (const [k, l] of grupos) { const [e, , lejos] = k.split(',').map(Number), { madera, hojas: h } = ejemplar(ESPECIES[e], lejos), a = copias(madera, corteza[e], l.map(({ color, ...o }) => o)), b = copias(h, hojas[e], l); a.castShadow = b.castShadow = a.receiveShadow = b.receiveShadow = true; g.add(a, b); }
  return g;
}
