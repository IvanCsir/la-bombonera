// Lo que hace falta para armar un ambiente cerrado: su propia luz (tiras y artefactos, sin el sol de afuera),
// las terminaciones y los muebles. Los ambientes concretos están en adentro.js.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { azar, copias, lienzo } from './planta.js';
import { ruido } from './materia.js';
import { Obra } from './obra.js';

const MAX = 14, V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- Luz ----------
// Cada luz es una tira de A a B: ilumina desde su punto más cercano y se refleja estirada en los pisos lustrados.
const VERTICE = `
  varying vec3 vP, vN, vC; varying vec2 vU;
  void main() {
    vec4 p = vec4(position, 1.); vec3 n = normal; vC = vec3(1.);
    #ifdef USE_INSTANCING
      p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
    #endif
    #if defined(USE_COLOR_ALPHA)
      vC = color.rgb;
    #elif defined(USE_COLOR)
      vC = color;
    #endif
    #ifdef USE_INSTANCING_COLOR
      vC *= instanceColor;
    #endif
    p = modelMatrix * p; vP = p.xyz; vN = mat3(modelMatrix) * n; vU = uv; gl_Position = projectionMatrix * viewMatrix * p;
  }`;
const FRAGMENTO = `
  varying vec3 vP, vN, vC; varying vec2 vU;
  uniform vec4 uA[${MAX}], uB[${MAX}]; uniform vec3 uL[${MAX}], uArriba, uAbajo, uColor; uniform int uN; uniform float uRug, uMetal, uEmite, uDia; uniform sampler2D tMapa, tRuido;
  void main() {
    vec3 n = normalize(vN), v = normalize(cameraPosition - vP); if (dot(n, v) < 0.) n = -n;
    vec3 c = uColor * vC;
    #ifdef CON_MAPA
      vec4 m = texture2D(tMapa, vU); if (m.a < CORTE) discard; c *= m.rgb;
    #endif
    #ifdef LISTON
      { float f = fract(vU.x / LISTON), b = abs(f - .5) * 2., k = 1. - smoothstep(.25, .9, fwidth(vU.x) / LISTON);
        #ifdef TABLAS
          c *= (.86 + .28 * fract(sin(floor(vU.x / LISTON) * 12.99) * 43.7)) * mix(1., .55, smoothstep(.95, .99, b) * k); k = 0.;
        #else
        vec3 T = dFdx(vP) * dFdy(vU.y) - dFdy(vP) * dFdx(vU.y); T = T / (length(T) + 1e-9);
        c *= mix(.8, mix(1., .3, smoothstep(.66, .82, b)), k);
        n = normalize(n + T * (f - .5) * k * .8);
        #endif
      }
    #endif
    float g = texture2D(tRuido, (abs(n.y) > .7 ? vP.xz : vec2(vP.x + vP.z, vP.y)) / 3.7).r; c *= .9 + .2 * g;
    float rug = clamp(uRug * (.75 + .5 * g), .05, 1.), a = rug * rug, nv = max(dot(n, v), .001);
    vec3 f0 = mix(vec3(.04), c, uMetal), r = reflect(-v, n), base = mix(uAbajo, uArriba, n.y * .5 + .5) * uDia, dif = base, esp = vec3(0.);
    for (int i = 0; i < ${MAX}; i++) {
      if (i >= uN) break;
      vec3 A = uA[i].xyz - vP, ab = uB[i].xyz - uA[i].xyz; float L = dot(ab, ab) + 1e-4;
      vec3 l = A + ab * clamp(-dot(A, ab) / L, 0., 1.); l = mix(l, A + ab * .5, .25);
      float d = dot(l, l), nl = max(0., (dot(n, l) / sqrt(d) + .14) / 1.14); dif += uL[i] * nl * uA[i].w / (d + uB[i].w);
      float ra = dot(r, ab); vec3 q = A + ab * clamp((dot(r, A) * ra - dot(A, ab)) / max(L - ra * ra, 1e-3), 0., 1.);
      float e = dot(q, q); vec3 w = q / sqrt(e), h = normalize(w + v); float nh = max(dot(n, h), 0.), k = nh * nh * (a * a - 1.) + 1., s = 1. - max(dot(v, h), 0.); s *= s * s * s * s;
      esp += uL[i] * uA[i].w / (e + uB[i].w) * (a * a / (3.1416 * k * k)) * max(dot(n, w), 0.) * .16 * (f0 + (1. - f0) * s);
    }
    float fr = pow(1. - nv, 4.) * (1. - rug);
    vec3 fin = c * (1. - uMetal) * dif + min(esp, vec3(6.)) + (f0 * (.35 + uMetal) + fr * .5) * mix(uAbajo, uArriba, r.y * .5 + .5) * uDia * (1. - rug * .6) + c * uEmite;
    #ifdef PULIDO
      { float g = atan(r.x, r.z), t = pow(.5 + .5 * sin(g * 3. + .6), 9.) * smoothstep(-.35, .1, r.y) * smoothstep(1., .55, r.y) + smoothstep(.62, .8, r.y) * .75 + .16 * smoothstep(-.1, -.5, r.y); fin += c * c * t * .95; } // paños de luz, como en una vitrina
    #endif
    #ifdef FUNDIDO
      gl_FragColor = vec4(fin, m.a);
    #else
      gl_FragColor = vec4(fin, 1.);
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const rep = (w, h, f, m) => { const t = lienzo(w, h, f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / m, 1 / m); return t; };
let hechas;
const texturas = () => hechas ??= {
  piso: rep(512, 512, (c, w, h) => { c.fillStyle = '#f2f0ea'; c.fillRect(0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) { const v = 226 + azar() * 24; c.fillStyle = `rgb(${v},${v},${v - 4})`; c.fillRect((i + j % 2 * .5) * w / 2 + 1, j * h / 4 + 1, w / 2 - 2, h / 4 - 2); } c.strokeStyle = 'rgba(90,82,70,.55)'; c.lineWidth = 1.5; for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(0, j * h / 4); c.lineTo(w, j * h / 4); c.stroke(); for (let i = 0; i < 3; i++) { const x = (i + j % 2 * .5) * w / 2; c.beginPath(); c.moveTo(x, j * h / 4); c.lineTo(x, (j + 1) * h / 4); c.stroke(); } } }, 2.4),
  piedra: rep(512, 512, (c, w, h) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const v = 205 + azar() * 40; c.fillStyle = `rgb(${v},${v * .97},${v * .9})`; c.fillRect(i * w / 2, j * h / 4, w / 2, h / 4); } for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${azar() < .5 ? '120,95,60' : '255,248,230'},${azar() * .12})`; c.fillRect(azar() * w, azar() * h, 10 + azar() * 90, 1 + azar() * 3); } c.fillStyle = 'rgba(80,64,44,.5)'; for (let j = 0; j < 4; j++) c.fillRect(0, j * h / 4, w, 1.5); for (let i = 0; i < 2; i++) c.fillRect(i * w / 2, 0, 1.5, h); }, 2.8),
  alfombra: rep(256, 256, (c, w, h) => { c.fillStyle = '#d6d6d6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = azar() * 255; c.fillStyle = `rgba(${v},${v},${v},.22)`; c.fillRect(azar() * w, azar() * h, 2, 1); } }, .8),
  cesped: rep(256, 256, (c, w, h) => { c.fillStyle = '#4f8a2c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { c.strokeStyle = `hsl(${88 + azar() * 28},${45 + azar() * 25}%,${20 + azar() * 34}%)`; const x = azar() * w, y = azar() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (azar() - .5) * 7, y + (azar() - .5) * 9); c.stroke(); } }, .7),
  hojas: rep(512, 512, (c, w, h) => { c.fillStyle = '#16260f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.save(); c.translate(azar() * w, azar() * h); c.rotate(azar() * 6.3); c.fillStyle = `hsl(${88 + azar() * 40},${35 + azar() * 30}%,${12 + azar() * 28}%)`; c.beginPath(); c.ellipse(0, 0, 12 + azar() * 12, 4 + azar() * 4, 0, 0, 7); c.fill(); c.restore(); } }, 1.3),
  cemento: rep(512, 512, (c, w, h) => { c.fillStyle = '#e6e6e4'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const x = azar() * w, y = azar() * h, r = 40 + azar() * 120, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${azar() < .5 ? '60,60,60' : '255,255,255'},.1)`); g.addColorStop(1, 'rgba(128,128,128,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); } }, 5),
};

// Marcos locales: x a la derecha, y arriba, z hacia el que mira. MUNDO es el del estadio, sin girar.
export const MUNDO = { x: 0, z: 0, tx: 1, tz: 0, nx: 0, nz: 1 };
export const mirando = (x, z, nx, nz) => ({ x, z, tx: nz, tz: -nx, nx, nz });
export const aMundo = (F, [x, y, z]) => [F.x + F.tx * x + F.nx * z, y, F.z + F.tz * x + F.nz * z];
export const it = (F, x, y, z, g = 0, mas) => { const p = aMundo(F, [x, y, z]); return { x: p[0], y, z: p[2], giro: Math.atan2(F.nx, F.nz) + g, ...mas }; };
const SIGNO = { z0: 1, z1: -1, x0: -1, x1: 1 }; // cada pared de un cuarto tiene su marco, que mira hacia adentro
export const lado = (F, l, v) => { const e = l[0] === 'x', n = { z0: [F.nx, F.nz], z1: [-F.nx, -F.nz], x0: [F.tx, F.tz], x1: [-F.tx, -F.tz] }[l]; return mirando(F.x + (e ? F.tx : F.nx) * v, F.z + (e ? F.tz : F.nz) * v, ...n); };

export class Ambiente {
  constructor(nombre, { arriba = '#8d8375', abajo = '#5d5449', fuerza = .35, siempre = false, vidrio = ['#a9bcc4', .1] } = {}) {
    const l = f => Array.from({ length: MAX }, f);
    this.u = {
      uA: { value: l(() => new THREE.Vector4(0, -99, 0, 0)) }, uB: { value: l(() => new THREE.Vector4(0, -99, 0, 1)) }, uL: { value: l(() => new THREE.Color(0, 0, 0)) },
      uN: { value: 0 }, uArriba: { value: new THREE.Color(arriba).multiplyScalar(fuerza) }, uAbajo: { value: new THREE.Color(abajo).multiplyScalar(fuerza) }, uDia: { value: 1 }, tRuido: { value: ruido },
    };
    this.nombre = nombre; this.vidrio = vidrio; this.siempre = siempre; this.grupo = new THREE.Group(); this.obra = new Obra(); this.luces = []; this.tubos = [];
  }
  // Una luz de a hasta b. ver: ancho de la tira que se dibuja; dia: es luz de afuera y depende de la hora
  luz(F, a, b, fuerza, color = '#fff1dc', { tam = .35, ver = .1, dia = false } = {}) {
    const A = aMundo(F, a), B = aMundo(F, b); this.luces.push({ A, B, fuerza, color, tam, dia }); if (!ver || dia) return this;
    const m = ver / 2, largo = [0, 1, 2].map(i => Math.abs(b[i] - a[i])), e = largo.map(v => v > .02 ? 0 : m); this.obra.en(F).caja('led', Math.min(a[0], b[0]) - e[0], Math.max(a[0], b[0]) + e[0], Math.min(a[1], b[1]) - Math.min(e[1], .02), Math.max(a[1], b[1]) + Math.min(e[1], .02), Math.min(a[2], b[2]) - e[2], Math.max(a[2], b[2]) + e[2], color); return this;
  }
  dia(k) { this.luces.slice(0, MAX).forEach((l, i) => { if (l.dia) this.u.uL.value[i].set(l.color).multiplyScalar(k); }); }
  // Un cuarto: piso, techo y cuatro paredes por franjas de altura [desde, hasta, capa, color], con vanos [a, b, alto, desde] por pared
  cuarto(F, { x, z, y, piso, techo, muros, vanos = {}, sin = [], fondo = .1 }) {
    const o = this.obra.en(F), [x0, x1] = x, [z0, z1] = z, [y0, y1] = y; this.c = { F, x0, x1, z0, z1, y0, y1 };
    if (piso) o.cuad(piso[0], [x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], piso[1]); if (techo) o.cuad(techo[0], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], techo[1]);
    for (const l of ['z0', 'z1', 'x0', 'x1']) {
      if (sin.includes(l)) continue; const s = SIGNO[l], [a, b] = l[0] === 'x' ? [z0, z1] : [x0, x1]; o.en(this.muro(l));
      for (const [ya, yb, capa, color] of muros[l] ?? muros.todos) {
        const h = (vanos[l] ?? []).map(([p, q, alto, d = y0]) => ({ x0: Math.min(s * p, s * q), x1: Math.max(s * p, s * q), b: Math.max(ya, d), t: Math.min(yb, y0 + alto), sinPie: ya > d + .001, sinDintel: yb < y0 + alto - .001 })).filter(h => h.t > h.b + .001).map(h => ({ ...h, b: [h.b, h.b], t: [h.t, h.t] }));
        o.pared(capa, Math.min(s * a, s * b), Math.max(s * a, s * b), ya, yb, color, h, fondo);
      }
    }
    return this;
  }
  muro(l) { return lado(this.c.F, l, this.c[l]); }
  enMuro(l, centro, ancho, y0, y1, mapa, { z = .03, emite = 0, rugoso } = {}) { const c = SIGNO[l] * centro; return this.cartel(this.muro(l), c - ancho / 2, c + ancho / 2, y0, y1, z, mapa, emite, rugoso); }
  cajaEn(l, a, b, y0, y1, z0, z1, capa, color) { const s = SIGNO[l]; this.obra.en(this.muro(l)).caja(capa, Math.min(s * a, s * b), Math.max(s * a, s * b), y0, y1, z0, z1, color); }
  // Escalones que suben hacia +z, de (za, ya) a (zb, yb)
  escalones(F, [x0, x1], [za, ya], [zb, yb], n, capa, color, nariz) {
    const o = this.obra.en(F), dz = (zb - za) / (n - 1), dy = (yb - ya) / n;
    for (let i = 0; i < n; i++) { const y = ya + i * dy, z = za + i * dz; o.plano(capa, x0, x1, y, y + dy, z, color); if (i < n - 1) o.cuad(capa, [x0, y + dy, z + dz], [x1, y + dy, z + dz], [x1, y + dy, z], [x0, y + dy, z], color); if (nariz) o.caja('liso', x0, x1, y + dy, y + dy + .006, z, z + .05, nariz); }
  }
  caño(F, puntos, r = .022) { const p = puntos.map(q => aMundo(F, q)); for (let i = 1; i < p.length; i++) this.tubos.push(hueso(p[i - 1], p[i], r, r, 8)); return this; }
  mat({ mapa, rugoso = .6, metal = 0, emite = 0, color = '#fff', liston = 0, tablas = false, colores = false, fundido = false, pulido = false } = {}) { // fundido: respeta el borde suave y la sombra del dibujo
    if (mapa) mapa.updateMatrix(); const e = mapa ? mapa.repeat.x : 1, m = new THREE.ShaderMaterial({
      vertexShader: mapa && e !== 1 ? VERTICE.replace('vU = uv;', `vU = uv * ${e.toFixed(5)};`) : VERTICE, fragmentShader: FRAGMENTO, side: THREE.DoubleSide, vertexColors: colores,
      uniforms: { ...this.u, tMapa: { value: mapa ?? null }, uColor: { value: new THREE.Color(color) }, uRug: { value: rugoso }, uMetal: { value: metal }, uEmite: { value: emite } },
    });
    if (mapa) { m.defines.CON_MAPA = 1; m.defines.CORTE = fundido ? '.02' : '.4'; if (fundido) { m.defines.FUNDIDO = 1; m.transparent = true; m.depthWrite = false; } } if (liston) m.defines.LISTON = liston.toFixed(3); if (tablas) m.defines.TABLAS = 1; if (pulido) m.defines.PULIDO = 1; return m;
  }
  cerrar() { // de las capas de la obra a mallas
    const T = texturas(), C = o => this.mat({ colores: true, ...o }), led = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }); led.color.setScalar(4.5);
    const pantalla = led.clone(); pantalla.color.setScalar(1.2);
    const mats = {
      muro: C({ rugoso: .85 }), liso: C({ rugoso: .4 }), mate: C({ rugoso: 1 }), piso: C({ mapa: T.piso, rugoso: .17 }), cemento: C({ mapa: T.cemento, rugoso: .4 }), piedra: C({ mapa: T.piedra, rugoso: .5 }), alfombra: C({ mapa: T.alfombra, rugoso: 1 }),
      cesped: C({ mapa: T.cesped, rugoso: 1 }), hojas: C({ mapa: T.hojas, rugoso: .8 }), madera: C({ liston: .07, rugoso: .55 }), parquet: C({ liston: .16, tablas: true, rugoso: .28 }), listonado: C({ liston: .16, rugoso: .6 }), metal: C({ metal: 1, rugoso: .35 }), persiana: C({ rugoso: .5 }), led, luz: pantalla, vidrio: C({ rugoso: .12, metal: .2 }),
      cristal: new THREE.MeshBasicMaterial({ color: this.vidrio[0], transparent: true, opacity: this.vidrio[1], side: THREE.DoubleSide, depthWrite: false }), esmerilado: new THREE.MeshBasicMaterial({ color: '#c9bda9', transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false }),
    };
    this.luces.slice(0, MAX).forEach((l, i) => { this.u.uA.value[i].set(...l.A, l.fuerza); this.u.uB.value[i].set(...l.B, l.tam); this.u.uL.value[i].set(l.color); }); this.u.uN.value = Math.min(MAX, this.luces.length); if (this.luces.length > MAX) console.warn('Sobran luces en', this.nombre);
    if (this.tubos.length) { const o = new THREE.Mesh(mergeGeometries(this.tubos), this.mat({ color: '#c9ccd0', metal: 1, rugoso: .3 })); o.userData.pasa = true; this.grupo.add(o); }
    const h = this.obra.levantar(this.grupo, mats);
    for (const [k, o] of Object.entries(h)) { o.castShadow = o.receiveShadow = false; if (k === 'cristal' || k === 'esmerilado') { o.userData.pasa = true; o.renderOrder = 5; } if (['piso', 'cemento', 'alfombra', 'cesped', 'parquet'].includes(k)) o.userData.suelo = true; }
    this.grupo.traverse(o => { o.userData.sala = this; });
    return this;
  }
  cartel(F, x0, x1, y0, y1, z, mapa, emite = 0, rugoso = .5) {
    const pr = mapa.userData.proporcion; if (pr) { const m = (x0 + x1) / 2, n = (y0 + y1) / 2, h = Math.min(y1 - y0, (x1 - x0) / pr); [x0, x1, y0, y1] = [m - h * pr / 2, m + h * pr / 2, n - h / 2, n + h / 2]; } // el escudo no se deforma
    const o = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), this.mat({ mapa, emite, rugoso })), x = (x0 + x1) / 2;
    o.position.set(F.x + F.tx * x + F.nx * z, (y0 + y1) / 2, F.z + F.tz * x + F.nz * z); o.rotation.y = Math.atan2(F.nx, F.nz); this.grupo.add(o); return o;
  }
  poner(geo, lista, op = {}) { if (!lista.length) return; if (geo.userData.escudo) this.poner(parche(geo.userData.escudo), lista.map(({ color, ...l }) => l), { mapa: shield }); const o = copias(geo, this.mat({ colores: !!geo.attributes.color, rugoso: .45, ...op }), lista); this.grupo.add(o); return o; }
}

// ---------- Muebles ----------
export const caja = (w, h, d, x = 0, y = 0, z = 0, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); return g.translate(x, y, z); };
export const cil = (r0, r1, h, x = 0, y = 0, z = 0, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n).translate(x, y, z);
export const hueso = (a, b, r, r1 = r, n = 10) => { const p = V3(...a), q = V3(...b), d = q.clone().sub(p), g = new THREE.CylinderGeometry(r1, r, d.length(), n, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); };
export const bola = (x, y, z, r, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 14, 10).scale(1, sy, sz).translate(x, y, z);
export const pieza = lista => { const t = new THREE.Color(); return mergeGeometries(lista.map(([g, color]) => { const h = g.index ? g.toNonIndexed() : g; t.set(color); h.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: h.attributes.position.count }, () => [t.r, t.g, t.b]).flat(), 3)); return h; })); };
// todos miran hacia +z
export const MUEBLES = {
  prensa: () => pieza([[caja(.46, .06, .44, 0, .45, 0), '#17181a'], [caja(.46, .42, .04, 0, .72, -.23, -.12), '#1c1d20'], ...[-.27, .27].flatMap(x => [[hueso([x, 0, .2], [x, .66, .18], .013, .013, 6), '#c4c7ca'], [hueso([x, 0, -.24], [x, .66, -.2], .013, .013, 6), '#c4c7ca'], [caja(.05, .03, .4, x, .67, 0), '#101112']])]),
  oficina: (asiento, marco) => pieza([[caja(.48, .07, .46, 0, .47, 0), asiento], [caja(.46, .5, .05, 0, .82, -.23, -.1), asiento], [caja(.5, .06, .06, 0, 1.08, -.27), marco], ...[-.29, .29].flatMap(x => [[caja(.05, .04, .34, x, .68, 0), marco], [caja(.03, .2, .04, x, .57, -.08), marco]]), [cil(.03, .03, .3, 0, .3, 0, 8), '#8b8f94'], ...[0, 1, 2, 3, 4].map(i => [hueso([0, .12, 0], [Math.sin(i * 1.257) * .3, .05, Math.cos(i * 1.257) * .3], .025, .02, 6), marco])]),
  gerente: color => pieza([[caja(.54, .1, .5, 0, .48, 0), color], [caja(.52, .74, .09, 0, .92, -.25, -.12), color], [caja(.4, .16, .1, 0, 1.24, -.28, -.12), color], ...[-.31, .31].flatMap(x => [[caja(.06, .05, .36, x, .7, -.02), '#1b1c1f'], [caja(.03, .22, .04, x, .58, -.1), '#a7abb0']]), [cil(.035, .035, .3, 0, .3, 0, 8), '#8b8f94'], ...[0, 1, 2, 3, 4].map(i => [hueso([0, .12, 0], [Math.sin(i * 1.257) * .32, .05, Math.cos(i * 1.257) * .32], .03, .02, 6), '#a7abb0'])]),
  butaca: () => { // asiento de vestuario: respaldo alto con orejas y almohadón
    const s = new THREE.Shape(); s.moveTo(-.2, 0); s.lineTo(.2, 0); s.quadraticCurveTo(.27, .2, .25, .42); s.quadraticCurveTo(.2, .5, .13, .62); s.quadraticCurveTo(0, .68, -.13, .62); s.quadraticCurveTo(-.2, .5, -.25, .42); s.quadraticCurveTo(-.27, .2, -.2, 0);
    const r = (e, z, f) => new THREE.ExtrudeGeometry(s, { depth: f, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2, curveSegments: 6 }).translate(0, -.3, 0).scale(e, e, 1).translate(0, .4, z).rotateX(-.16);
    return conEscudo(pieza([[r(1, -.13, .06), '#1c479c'], [r(.7, -.06, .015), '#153678'], [caja(.5, .1, .44, 0, .08, .05), '#1c479c'], [caja(.36, .05, .36, 0, .14, .07), '#153678'], ...[-.25, .25].map(x => [caja(.06, .1, .4, x, .15, .04), '#2354b0'])]), 0, .565, -.085, .15, -.16);
  },
  metalica: () => pieza([[caja(.4, .025, .4, 0, .45, 0), '#fff'], ...[-1, 0, 1].map(i => [caja(.38, .05, .015, 0, .66 + i * .09, -.2, -.1), '#fff']), ...[-.18, .18].flatMap(x => [[hueso([x * 1.15, 0, .2], [x, .45, .17], .014, .014, 6), '#fff'], [hueso([x * 1.15, 0, -.24], [x, .84, -.21], .014, .014, 6), '#fff']])]),
  mesa: () => pieza([[caja(.7, .035, .7, 0, .74, 0), '#fff'], ...[[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]].map(([x, z]) => [caja(.035, .73, .035, x, .365, z), '#23262b'])]),
  redonda: () => pieza([[cil(.85, .85, .04, 0, .74, 0, 40), '#f1f1ef'], [cil(.05, .05, .7, 0, .37, 0, 12), '#b6babd'], [cil(.36, .4, .03, 0, .02, 0, 24), '#b6babd']]),
  tribuna: () => conEscudo(pieza([[caja(.46, .1, .46, 0, .42, 0), '#1b2740'], [caja(.5, .62, .12, 0, .78, -.24, -.14), '#1f2c48'], [caja(.34, .2, .13, 0, 1.12, -.29, -.14), '#1f2c48'], ...[-.25, .25].map(x => [caja(.06, .14, .44, x, .5, 0), '#162036']), ...[-.2, .2].map(x => [caja(.05, .38, .3, x, .19, -.05), '#2a5fc4'])]), 0, 1.125, -.212, .19, -.14),
  sillon: ancho => pieza([[caja(ancho, .2, .72, 0, .32, .04), '#b7b09c'], [caja(ancho, .52, .18, 0, .66, -.3, -.12), '#bdb6a2'], ...[-1, 1].map(s => [caja(.16, .4, .8, s * (ancho / 2 + .06), .42, 0), '#b1aa96']), ...[-1, 1].flatMap(s => [-1, 1].map(q => [hueso([s * ancho * .45, 0, q * .3], [s * ancho * .43, .22, q * .27], .02, .03, 8), '#8a5a33'])), ...(ancho > 1 ? [-1, 0, 1].map(i => [caja(ancho / 3 - .02, .1, .6, i * ancho / 3, .46, .06), '#c4bda9']) : [[caja(ancho - .04, .1, .6, 0, .46, .06), '#c4bda9']])]),
  matafuego: () => pieza([[cil(.07, .075, .42, 0, .33, 0, 12), '#c21f1a'], [cil(.03, .06, .08, 0, .58, 0, 10), '#c21f1a'], [caja(.12, .03, .04, .02, .65, 0), '#1a1a1a'], [hueso([.05, .62, 0], [.1, .3, .03], .012, .012, 6), '#1a1a1a']]),
  molinete: () => pieza([[caja(.22, 1, 1.3, 0, .5, 0), '#b9bdc1'], [caja(.24, .04, 1.34, 0, 1.02, 0), '#2a2d31'], ...[0, 1, 2].map(i => [hueso([.12, .82, .1], [.6, .82 + Math.sin(i * 2.1) * .24, .1 + Math.cos(i * 2.1) * .24], .02, .02, 8), '#d5d8db'])]),
  pedestal: () => pieza([[caja(.62, 1.05, .62, 0, .525, 0), '#ded9cf'], [caja(.66, .04, .66, 0, 1.06, 0), '#f0ece3']]),
  negro: () => pieza([[caja(1.5, 1.05, .75, 0, .525, 0), '#15171b'], [caja(1.54, .05, .79, 0, 1.06, 0), '#c79a35'], [caja(1.5, .02, .76, 0, .06, 0), '#c79a35']]),
  cesto: () => conEscudo(pieza([[caja(.4, .95, .4, 0, .475, 0), '#d7d9da'], [caja(.41, .2, .41, 0, .86, 0), '#1d2733']]), 0, .5, .206, .26),
  heladera: () => pieza([[caja(1.15, .1, .7, 0, .05, 0), '#17191c'], [caja(1.15, .08, .7, 0, .82, 0), '#17191c'], ...[-.55, .55].flatMap(x => [-.32, .32].map(z => [caja(.05, .75, .05, x, .45, z), '#22252a'])), ...[.3, .55].map(y => [caja(1.05, .02, .6, 0, y, 0), '#aeb4b8']), ...Array.from({ length: 21 }, (_, i) => [caja(.1, .07, .1, -.46 + i % 7 * .15, .14 + Math.floor(i / 7) * .235, .1), ['#c98a3c', '#a86228', '#dfb667'][i % 3]])]),
};
export const DORADO = { color: '#e0a83a', metal: 1, rugoso: .28 }, PLATA = { color: '#d5d9de', metal: 1, rugoso: .22 };
// Las figuritas de las copas, genéricas. Las estatuas de los ídolos están en estatuas.js
export function figura(pose) {
  const g = [bola(0, 1.66, 0, .115, 1.25, 1.08), hueso([0, 1.44, 0], [0, 1.58, 0], .06), hueso([0, 1, 0], [0, 1.42, 0], .155, .2, 14).scale(1, 1, .72), bola(0, 1.4, 0, .2, .5, .7), bola(0, .97, 0, .17, .75, .85)];
  for (const s of [-1, 1]) {
    const paso = pose === 'corre' ? s * .2 : .03; g.push(hueso([s * .1, .95, 0], [s * .13, .5, paso * .8], .105, .07), hueso([s * .13, .5, paso * .8], [s * .13, .08, paso - (pose === 'corre' && s < 0 ? .16 : 0)], .068, .045), caja(.1, .09, .27, s * .13, .045, paso + .06 - (pose === 'corre' && s < 0 ? .16 : 0)), bola(s * .23, 1.38, 0, .085));
    const [codo, mano] = { saluda: s > 0 ? [[.42, 1.62, .02], [.5, 1.92, .03]] : [[-.33, 1.13, .02], [-.34, .87, .08]], arriba: [[s * .36, 1.66, 0], [s * .27, 1.97, .02]], jarra: [[s * .45, 1.15, -.05], [s * .19, 1.02, .06]], corre: [[s * .32, 1.15, -s * .16], [s * .28, 1.08, -s * .4]] }[pose];
    g.push(hueso([s * .23, 1.38, 0], codo, .062, .05), bola(...codo, .05), hueso(codo, mano, .048, .036), bola(...mano, .05));
  }
  return mergeGeometries(g.map(q => q.index ? q.toNonIndexed() : q));
}

// ---------- Gráfica ----------
// El escudo sale siempre de fotos/escudo.svg. Se carga antes de pintar los carteles que lo llevan.
const PROPORCION = 1328 / 1592, imagen = new Image(); imagen.src = new URL('../../fotos/escudo.svg', import.meta.url); await imagen.decode().catch(() => console.error('Sin el escudo: no cargó fotos/escudo.svg'));
export function escudo(c, x, y, h) { if (imagen.naturalWidth) c.drawImage(imagen, x - h * PROPORCION / 2, y - h / 2, h * PROPORCION, h); }
export const shield = lienzo(854, 1024, (c, w, h) => escudo(c, w / 2, h / 2, h)); shield.userData.proporcion = PROPORCION;
// Un escudo chico para pegar en un mueble: centro, alto e inclinación
export const parche = ([x, y, z, h, giro = 0]) => new THREE.PlaneGeometry(h * PROPORCION, h).rotateX(giro).translate(x, y, z);
const conEscudo = (g, ...e) => { g.userData.escudo = e; return g; };
export const rotulo = (texto, { w = 1024, h = 128, fondo, color = '#f0bb33', fuente = 800, ancho = .94 } = {}) => lienzo(w, h, c => { if (fondo) { c.fillStyle = fondo; c.fillRect(0, 0, w, h); } const l = [texto].flat(); c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; l.forEach((t, i) => { c.font = `${fuente} ${h / l.length * .72}px Anybody,'Arial Black',sans-serif`; c.fillText(t, w / 2, (i + .54) * h / l.length, w * ancho); }); });
export const campeon = (anio, rival, marcador) => lienzo(768, 720, (c, w, h) => {
  c.fillStyle = '#c0922f'; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b59ae'); g.addColorStop(.6, '#143a86'); g.addColorStop(1, '#0c245c'); c.fillStyle = g; c.fillRect(14, 14, w - 28, h - 28);
  for (const [n, y, e] of [[6, 190, 1], [5, 290, 1.12]]) for (let i = 0; i < n; i++) { const x = w / 2 + (i - (n - 1) / 2) * 108 * e, k = e * 46; c.fillStyle = ['#c99a76', '#a87350', '#e0b492', '#7c5238'][Math.floor(azar() * 4)]; c.beginPath(); c.ellipse(x, y - k * 1.15, k * .34, k * .42, 0, 0, 7); c.fill(); c.fillStyle = '#231a14'; c.beginPath(); c.ellipse(x, y - k * 1.35, k * .36, k * .28, 0, Math.PI, 0); c.fill(); c.fillStyle = '#1b3f96'; c.beginPath(); c.moveTo(x - k, y + k * 1.1); c.lineTo(x - k * .95, y - k * .35); c.quadraticCurveTo(x, y - k * .9, x + k * .95, y - k * .35); c.lineTo(x + k, y + k * 1.1); c.fill(); c.fillStyle = '#efb72a'; c.fillRect(x - k * .98, y + k * .12, k * 1.96, k * .42); }
  c.fillStyle = 'rgba(8,24,66,.86)'; c.fillRect(14, 372, w - 28, h - 386); c.textAlign = 'center'; c.fillStyle = '#f0bb33'; c.font = "900 92px Anybody,'Arial Black',sans-serif"; c.fillText(anio, w / 2, 470); c.fillStyle = '#fff'; c.font = "800 66px Anybody,sans-serif"; c.fillText(marcador, w / 2, 560, w - 80); c.font = "600 34px 'Instrument Sans',sans-serif"; c.fillText(`Boca Juniors · ${rival}`, w / 2, 622, w - 80); c.fillStyle = '#b9c8ea'; c.fillText('Copa Intercontinental', w / 2, 668);
});
export const muralPuerto = (w, h) => lienzo(w, h, c => { // una pintura propia, con el puerto y la gente de La Boca
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#7a2f1c'); g.addColorStop(.45, '#b9502a'); g.addColorStop(1, '#4d2a22'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const P = ['#c9632f', '#8e2f1d', '#e0a35a', '#5a6a66', '#2e3a40', '#d8c39a', '#7b8b82', '#a33d22', '#40211a'];
  for (let i = 0; i < 520; i++) { c.fillStyle = P[Math.floor(azar() * P.length)]; c.globalAlpha = .2 + azar() * .4; const x = azar() * w, y = azar() * h, l = 20 + azar() * 130, a = -.5 + azar(); c.save(); c.translate(x, y); c.rotate(a); c.fillRect(0, 0, l, 5 + azar() * 24); c.restore(); }
  c.globalAlpha = .9; c.strokeStyle = '#23272a'; c.lineWidth = 9; for (const x of [.36, .52]) { c.beginPath(); c.moveTo(w * x, h * .7); c.lineTo(w * x, h * .08); c.lineTo(w * (x + .11), h * .08); c.lineTo(w * (x + .11), h * .7); c.stroke(); for (let k = 0; k < 6; k++) { c.lineWidth = 4; c.beginPath(); c.moveTo(w * x, h * (.1 + k * .1)); c.lineTo(w * (x + .11), h * (.2 + k * .1)); c.moveTo(w * (x + .11), h * (.1 + k * .1)); c.lineTo(w * x, h * (.2 + k * .1)); c.stroke(); } } c.lineWidth = 12; c.beginPath(); c.moveTo(w * .3, h * .16); c.lineTo(w * .7, h * .16); c.stroke();
  for (let i = 0; i < 46; i++) { const x = azar() * w, e = h * (.12 + azar() * .09), y = h * (.68 + azar() * .3); c.globalAlpha = .92; c.fillStyle = ['#2a1d1a', '#6b2b1c', '#27404a', '#b98a4a', '#8d3a22'][i % 5]; c.beginPath(); c.moveTo(x - e * .55, y + e * 1.4); c.quadraticCurveTo(x - e * .6, y, x, y - e * .15); c.quadraticCurveTo(x + e * .6, y, x + e * .55, y + e * 1.4); c.fill(); c.fillStyle = ['#c58a62', '#a96c48', '#dba981'][i % 3]; c.beginPath(); c.ellipse(x, y - e * .35, e * .22, e * .3, 0, 0, 7); c.fill(); if (i % 3 === 0) { c.lineCap = 'round'; c.strokeStyle = c.fillStyle; c.lineWidth = e * .13; c.beginPath(); c.moveTo(x + e * .4, y + e * .2); c.lineTo(x + e * (.5 + azar() * .4), y - e * .9); c.stroke(); } }
  c.globalAlpha = 1; c.strokeStyle = '#7d3a22'; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16);
});
export const tablero = (titulo, renglones, fondo = '#12265e') => lienzo(512, 900, (c, w, h) => { c.fillStyle = fondo; c.fillRect(0, 0, w, h); c.fillStyle = '#e8b230'; c.fillRect(0, 0, w, 10); c.font = "900 62px Anybody,'Arial Black',sans-serif"; [titulo].flat().forEach((t, i) => c.fillText(t, 36, 100 + i * 66, w - 72)); c.fillStyle = '#eef1f8'; c.font = "600 31px 'Instrument Sans',sans-serif"; renglones.forEach((t, i) => c.fillText(t, 36, 300 + i * 50, w - 72)); for (let i = 0; i < 3; i++) { c.save(); c.translate(120 + i * 130, 760); c.rotate((i - 1) * .12); c.fillStyle = '#e9e2cf'; c.fillRect(-56, -74, 112, 148); c.fillStyle = ['#b59a6a', '#7f8d99', '#9a7d58'][i]; c.fillRect(-46, -64, 92, 96); c.restore(); } });
