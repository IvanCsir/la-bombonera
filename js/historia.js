// El año grande de la historia: rueda como un odómetro hasta el del texto que se está leyendo, y la regla marca cuánto duró.
const caja = document.getElementById('odometro'), ruedas = caja.querySelector('.ruedas'), regla = caja.querySelector('.regla i');
const pasos = [...document.querySelectorAll('#linea > li')];
for (let k = 0; k < 4; k++) { const r = document.createElement('span'); r.innerHTML = Array.from({ length: 10 }, (_, d) => `<i>${d}</i>`).join(''); ruedas.append(r); }
const x = a => (a - 1905) / (2027 - 1905) * 100;
let actual = null;
function ir(li) {
  if (li === actual) return; actual = li;
  const de = +li.dataset.de, a = +li.dataset.a;
  [...String(Math.floor(de))].forEach((d, k) => ruedas.children[k].style.setProperty('--d', d));
  regla.style.left = `${x(de)}%`; regla.style.width = `max(5px, ${x(a) - x(de)}%)`;
  caja.classList.toggle('prestada', li.classList.contains('prestada'));
  document.getElementById('odoLugar').textContent = li.querySelector('h3').textContent;
  for (const p of pasos) p.classList.toggle('leyendo', p === li);
}
ir(pasos[0]);
let pedido = 0;
function mirar() { // el último que ya pasó la línea de lectura
  pedido = 0; const linea = innerHeight * (innerWidth < 800 ? .6 : .5);
  ir(pasos.findLast(p => p.getBoundingClientRect().top < linea) ?? pasos[0]);
}
new IntersectionObserver(([e]) => { const f = e.isIntersecting ? addEventListener : removeEventListener; f('scroll', alMover, { passive: true }); mirar(); }).observe(document.getElementById('historia'));
function alMover() { pedido ||= requestAnimationFrame(mirar); }
