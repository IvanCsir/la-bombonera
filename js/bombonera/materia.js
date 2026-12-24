// El desgaste de los materiales: manchas, chorreaduras de lluvia, suciedad al pie y grano.
// Sale de un ruido que se repite, aplicado por posición en el mundo: sirve para cualquier pared o piso sin preparar texturas.
import * as THREE from 'three';
import { HOYOS } from './planta.js';

// El piso se abre donde bajan las escaleras al subsuelo
export const hoyo = v => HOYOS.map(([a, b, c, d]) => `if (abs(${v}.y) < .2 && ${v}.x > ${a.toFixed(3)} && ${v}.x < ${b.toFixed(3)} && ${v}.z > ${c.toFixed(3)} && ${v}.z < ${d.toFixed(3)}) discard;`).join(' ');
const N = 512;
let s = 77; const al = () => (s = s * 16807 % 2147483647) / 2147483647;
function fbm(base, octavas) {
  const r = new Float32Array(N * N); let a = 1, total = 0;
  for (let o = 0; o < octavas; o++, a *= .5) {
    const n = base << o, t = Float32Array.from({ length: n * n }, al); total += a;
    for (let y = 0; y < N; y++) {
      const fy = y * n / N, y0 = Math.floor(fy), y1 = (y0 + 1) % n; let v = fy - y0; v = v * v * (3 - 2 * v);
      for (let x = 0; x < N; x++) {
        const fx = x * n / N, x0 = Math.floor(fx), x1 = (x0 + 1) % n; let u = fx - x0; u = u * u * (3 - 2 * u);
        const p = t[y0 * n + x0], q = t[y1 * n + x0];
        r[y * N + x] += a * ((p + (t[y0 * n + x1] - p) * u) * (1 - v) + (q + (t[y1 * n + x1] - q) * u) * v);
      }
    }
  }
  return r.map(v => v / total);
}
export const ruido = (() => { // R: manchas; G: grano; B y A: pendiente del grano
  const g = fbm(4, 6), f = fbm(24, 4), d = new Uint8Array(N * N * 4), b = v => Math.max(0, Math.min(255, v * 255));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, dx = f[y * N + (x + 1) % N] - f[y * N + (x + N - 1) % N], dy = f[((y + 1) % N) * N + x] - f[((y + N - 1) % N) * N + x];
    d.set([b((g[i] - .5) * 1.7 + .5), b((f[i] - .5) * 1.6 + .5), b(dx * 3 + .5), b(dy * 3 + .5)], i * 4);
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
})();

// mugre: manchas grandes; chorreo: marcas verticales; base: salpicado al pie; relieve: rugosidad
export function envejecer(m, { mugre = .3, chorreo = .3, base = .3, relieve = .5, escala = 1 } = {}) {
  // Van como uniforms y no escritos en el shader: así todos los materiales gastados comparten el mismo, y se compila una vez
  const uGasto = { value: new THREE.Vector4(mugre, chorreo, base, relieve) }, uGrano = { value: 1 / escala };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uRuido: { value: ruido }, uGasto, uGrano });
    sh.vertexShader = 'varying vec3 vLugar;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 lugar = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        lugar = instanceMatrix * lugar;
      #endif
      vLugar = (modelMatrix * lugar).xyz;`);
    sh.fragmentShader = 'varying vec3 vLugar;\nuniform sampler2D uRuido; uniform vec4 uGasto; uniform float uGrano;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        vec3 wn = inverseTransformDirection(normal, viewMatrix), an = abs(wn); bool plano = an.y > .7; if (plano) { ${hoyo('vLugar')} }
        vec2 q = (plano ? vLugar.xz : an.x > an.z ? vLugar.zy : vLugar.xy) * uGrano;
        vec4 a = texture2D(uRuido, q / 13.), b = texture2D(uRuido, q / 1.1 + .37); a.r = mix(a.r, texture2D(uRuido, vec2(q.y * .8 + q.x * .6, q.x * .8 - q.y * .6) / 61.).r, .55); float c = texture2D(uRuido, vec2(q.x / 2.3, q.y / 60.)).r * .6 + texture2D(uRuido, vec2(q.x / 2.9 + .4, q.y / 25.)).g * .4;
        float lim = 1. + (a.r - .5) * uGasto.x * 1.5 + (b.g - .5) * uGasto.x * .35, sucio = 0.;
        if (!plano) { sucio = uGasto.y * smoothstep(.52, .8, c) * smoothstep(.3, .7, a.r) * 1.4; sucio += uGasto.z * (1. - smoothstep(.05, .5 + a.r * 1.3, vLugar.y)); }
        diffuseColor.rgb *= lim; float gris = dot(diffuseColor.rgb, vec3(.3, .5, .2));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(gris) * vec3(.62, .57, .5), clamp(sucio, 0., .8));
        roughnessFactor = clamp(roughnessFactor + (b.g - .5) * .25, .05, 1.);
        vec2 d = (b.ba - .5) * uGasto.w * .55;
        vec3 o = plano ? vec3(d.x, 0., d.y) : an.x > an.z ? vec3(0., d.y, d.x) : vec3(d.x, d.y, 0.);
        normal = normalize((viewMatrix * vec4(normalize(wn - o), 0.)).xyz);
      }`);
  };
  m.customProgramCacheKey = () => 'viejo';
  return m;
}
