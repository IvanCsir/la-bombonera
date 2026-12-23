// Las briznas: matas de pasto de verdad alrededor de quien está parado en el campo.
// Son siempre las mismas y se corren con la cámara; el color y las líneas los toman de la textura del césped.
import * as THREE from 'three';
import { HOYOS } from './planta.js';

export function briznas(mapa, color, { W, H, CX, CZ }, chico) {
  const R = chico ? 5 : 7.5, n = chico ? 14000 : 64000, g = new THREE.InstancedBufferGeometry(), p = [], donde = new Float32Array(n * 4);
  for (const [x, z, a, h] of [[0, 0, 0, 1], [.034, .02, 2.1, .8], [-.02, .036, 4.2, .9]]) { const c = Math.cos(a), s = Math.sin(a); for (const [u, y, v] of [[-.011, 0, 0], [.011, 0, 0], [0, h, .03]]) p.push(x + u * c - v * s, y, z + u * s + v * c); }
  for (let i = 0; i < n; i++) donde.set([Math.random() * 2 * R, Math.random() * 2 * R, Math.random() * 6.283, .03 + Math.random() * .035], i * 4);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setAttribute('donde', new THREE.InstancedBufferAttribute(donde, 4));
  const ojo = { value: new THREE.Vector2() }, m = new THREE.MeshStandardMaterial({ map: mapa, color, roughness: 1, side: THREE.DoubleSide, depthWrite: false }), f = v => v.toFixed(3);
  m.onBeforeCompile = s => {
    s.uniforms.uOjo = ojo;
    s.vertexShader = 'attribute vec4 donde; uniform vec2 uOjo; varying float vPunta, vTono;\n' + s.vertexShader.replace('#include <begin_vertex>', `
      vec2 q = mod(donde.xy - uOjo + ${f(R)}, ${f(2 * R)}) - ${f(R)}, lugar = q + uOjo; float cs = cos(donde.z), sn = sin(donde.z), alto = donde.w * (1. - smoothstep(${f(R * .5)}, ${f(R)}, length(q)));
      vec3 transformed = vec3(position.x * cs - position.z * sn + lugar.x, .03 + position.y * alto, position.x * sn + position.z * cs + lugar.y);
      if (alto < .002 || abs(lugar.x) > 57. || lugar.y < -35.8 || lugar.y > 37.2 ${HOYOS.map(([a, b, c, d]) => `|| (lugar.x > ${f(a - .3)} && lugar.x < ${f(b + .3)} && lugar.y > ${f(c - .3)} && lugar.y < ${f(d + .3)})`).join(' ')}) transformed = vec3(0., -9., 0.);
      vPunta = position.y; vTono = fract(donde.z * 7.3); vMapUv = vec2((lugar.x - ${f(CX)}) / ${f(W)} + .5, .5 - (lugar.y - ${f(CZ)}) / ${f(H)});`);
    s.fragmentShader = 'varying float vPunta, vTono;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= mix(.6, 1.75, vPunta) * mix(.78, 1.2, vTono);').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; o.renderOrder = 2; // sin profundidad: si no, cada mata oscurece el piso como si fuera un rincón
  o.raycast = () => {};
  o.onBeforeRender = (r, e, c) => { const { x, y, z } = c.position; ojo.value.set(x, z); g.instanceCount = y < 7 && y > -2 && Math.abs(x) < 57 + R && z > -36 - R && z < 37 + R ? n : 0; };
  return o;
}
