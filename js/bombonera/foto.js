// El revelado: la escena se dibuja en alto rango, se le suman las sombras de contacto
// (rincones, aleros, el encuentro con el piso) y recién ahí pasa a la pantalla.
import * as THREE from 'three';

const VERTICE = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const POSICION = `
  uniform sampler2D tFondo; uniform mat4 uInv; varying vec2 u;
  vec3 pos(vec2 p) { vec4 q = uInv * vec4(vec3(p, texture2D(tFondo, p).x) * 2. - 1., 1.); return q.xyz / q.w; }`;

// Compila de una vez, en paralelo y sin trabar la página, los shaders de lo que está a la vista (o de todo). Si no, el
// primer cuadro los pide de a uno y espera cada uno: eran varios segundos con la pantalla congelada.
const DORSO = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide }, sombras = {}, vacia = new THREE.Scene();
function compilar(renderer, escena, camara, todo) {
  const l = [], con = (q, donde) => renderer.compile({ traverse: f => q.forEach(f), traverseVisible: f => { if (donde !== escena) escena.traverseVisible(f); } }, camara, donde); escena[todo ? 'traverse' : 'traverseVisible'](o => { if (o.material) l.push(o); }); con(l, escena);
  // el mapa de sombras usa otros, que Three arma recién al dibujarlo: se piden con un material igual al suyo y, como hace él, en una escena sin niebla
  const s = l.filter(o => o.castShadow && !Array.isArray(o.material)), suyos = s.map(o => o.material);
  for (const o of s) { const m = o.material, k = [m.side, !!m.map, !!m.alphaMap, m.alphaTest > 0]; o.material = o.customDepthMaterial ?? (sombras[k] ??= new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: m.shadowSide ?? DORSO[m.side], map: m.map, alphaMap: m.alphaMap, alphaTest: m.alphaTest })); }
  try { con(s, vacia); } finally { s.forEach((o, i) => { o.material = suyos[i]; }); }
}
const compilados = renderer => new Promise(r => { const f = () => renderer.info.programs.every(p => p.isReady()) ? r() : setTimeout(f, 10); f(); });

export function revelado(renderer, chico) {
  const gl = renderer.extensions; if (!gl.has('EXT_color_buffer_float') && !gl.has('EXT_color_buffer_half_float')) return { dibujar: (e, c) => renderer.render(e, c), preparar: (e, c, todo) => { compilar(renderer, e, c, todo); return compilados(renderer); }, contacto: () => {}, muestras: () => {}, afuera: () => {} };
  const escenaTela = new THREE.Scene(), ojo = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); tela.frustumCulled = false; escenaTela.add(tela);
  const foto = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: chico ? 2 : 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
  const rincon = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
  const comun = { tFondo: { value: foto.depthTexture }, uInv: { value: new THREE.Matrix4() } };
  const mRincon = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false, defines: { MUESTRAS: chico ? 9 : 16 },
    uniforms: { ...comun, uPaso: { value: new THREE.Vector2() }, uEscala: { value: 1 } }, vertexShader: VERTICE,
    fragmentShader: POSICION + `
    uniform vec2 uPaso; uniform float uEscala;
    void main() {
      if (texture2D(tFondo, u).x > .99999) { gl_FragColor = vec4(1.); return; }
      vec3 p = pos(u), r = pos(u + vec2(uPaso.x, 0.)) - p, l = p - pos(u - vec2(uPaso.x, 0.)), a = pos(u + vec2(0., uPaso.y)) - p, b = p - pos(u - vec2(0., uPaso.y));
      vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(a.z) < abs(b.z) ? a : b));
      float radio = 1.1 - p.z * .012, enPantalla = clamp(radio * uEscala / -p.z, 4. * uPaso.y, .22), giro = 6.283 * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))), o = 0.;
      for (int i = 0; i < MUESTRAS; i++) {
        float f = (float(i) + .5) / float(MUESTRAS), t = giro + f * 6.283 * 5.;
        vec2 q = u + vec2(cos(t) * uPaso.x / uPaso.y, sin(t)) * f * enPantalla; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) continue;
        vec3 v = pos(q) - p; float d = dot(v, v); o += max(0., dot(v, n) + p.z * .0016) / (d + .02) * max(0., 1. - d / (radio * radio * 2.)) * radio;
      }
      gl_FragColor = vec4(vec3(clamp(1. - o * .95 / float(MUESTRAS), 0., 1.)), 1.);
    }`,
  });
  const mFinal = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { ...comun, tFoto: { value: foto.texture }, tRincon: { value: rincon.texture }, uPaso: { value: new THREE.Vector2() }, uFuerza: { value: 1 }, uAfuera: { value: 1 } }, vertexShader: VERTICE,
    fragmentShader: POSICION + `
    uniform sampler2D tFoto, tRincon; uniform vec2 uPaso; uniform float uFuerza, uAfuera;
    void main() {
      float z = pos(u).z, s = 0., w = 0.;
      for (int i = -2; i < 2; i++) for (int j = -2; j < 2; j++) { vec2 q = u + (vec2(float(i), float(j)) + .5) * uPaso; float k = 1. / (.02 + abs(pos(q).z - z) / (1. - z * .02)); s += texture2D(tRincon, q).r * k; w += k; }
      vec3 c = texture2D(tFoto, u).rgb; float o = mix(1., s / w, uFuerza);
      gl_FragColor = vec4(c * mix(vec3(o), vec3(1.), c * (1. - o) * .5), 1.);
      #include <tonemapping_fragment>
      { vec3 k = clamp(gl_FragColor.rgb, 0., 1.); k = pow(k, vec3(mix(1.2, 1.32, uAfuera))) * mix(1.08, 1.12, uAfuera); k = mix(vec3(dot(k, vec3(.2126, .7152, .0722))), k, mix(1.2, 1.3, uAfuera)); gl_FragColor.rgb = max(k, 0.); } // un poco más de contraste y color; al aire libre, los de una foto a pleno sol
      #include <colorspace_fragment>
      gl_FragColor.rgb += (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) - .5) / 255.;
    }`,
  });
  const t = new THREE.Vector2(); let con = true;
  const pasar = (m, destino) => { tela.material = m; renderer.setRenderTarget(destino); renderer.render(escenaTela, ojo); };
  return {
    contacto(v) { con = v; }, muestras(n) { if (foto.samples !== n) { foto.samples = n; foto.dispose(); } }, // el suavizado de los bordes
    afuera(v) { mFinal.uniforms.uAfuera.value = v; },
    preparar(escena, camara, todo) { // con el destino puesto: el shader cambia según a dónde se dibuja
      const con = (m, destino) => { tela.material = m; renderer.setRenderTarget(destino); renderer.compile(escenaTela, ojo); };
      renderer.setRenderTarget(foto); compilar(renderer, escena, camara, todo); if (!todo) { con(mRincon, rincon); con(mFinal, null); } renderer.setRenderTarget(null); return compilados(renderer);
    },
    dibujar(escena, camara) {
      renderer.getDrawingBufferSize(t);
      if (foto.width !== t.x || foto.height !== t.y) { foto.setSize(t.x, t.y); rincon.setSize(Math.ceil(t.x / 2), Math.ceil(t.y / 2)); mRincon.uniforms.uPaso.value.set(1 / t.x, 1 / t.y); mFinal.uniforms.uPaso.value.set(1 / rincon.width, 1 / rincon.height); }
      renderer.setRenderTarget(foto); renderer.render(escena, camara);
      comun.uInv.value.copy(camara.projectionMatrixInverse); mRincon.uniforms.uEscala.value = camara.projectionMatrix.elements[5] / 2; mFinal.uniforms.uFuerza.value = con ? 1 : 0;
      if (con) pasar(mRincon, rincon);
      pasar(mFinal, null);
    },
  };
}
