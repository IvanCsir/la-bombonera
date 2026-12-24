// Los juegos del día en la portada: el mosaico, si ya se jugaron, la racha y cuánto falta para los próximos.
import { cargarFoto, pintar } from './mosaico.js';
import { claveDia, elDe, numero } from './dia.js';
import { guardado } from './base.js';
import { rankingPortada } from './ranking.js';

const $ = id => document.getElementById(id), calma = matchMedia('(prefers-reduced-motion:reduce)');

function estados() {
  const n = numero(claveDia());
  for (const b of document.querySelectorAll('.boleto')) {
    const s = guardado.leer(`${b.dataset.juego}.numeros`), jugado = s?.ultima === n, racha = s && s.ultima >= n - 1 ? s.racha : 0;
    b.classList.toggle('jugado', jugado);
    b.querySelector('.estado').textContent = jugado ? 'Ya jugaste' : 'Jugar';
    b.querySelector('small').textContent = racha > 1 ? `Racha de ${racha}` : `N.º ${n}`;
  }
}
estados();
addEventListener('pageshow', estados);

// El día cambia a las 0 h de Argentina (UTC-3)
function falta() {
  const s = Math.floor((864e5 - (Date.now() - 3 * 36e5) % 864e5) / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  $('falta').textContent = h ? `${h} h ${m} min` : m ? `${m} min` : 'menos de un minuto';
}
let dia = claveDia();
falta(); setInterval(() => { falta(); if (claveDia() !== dia) { dia = claveDia(); estados(); mosaico(); } }, 15000);

const lienzo = $('hoyFoto'); let ancho, foto;
const mosaico = async () => { foto = await fetch('datos/quien.json').then(r => r.json()).then(d => cargarFoto(elDe(claveDia(), d.orden))).catch(() => null); if (lienzo.clientWidth) pintar(lienzo, foto, 10); };
new IntersectionObserver(async ([v], o) => {
  if (!v.isIntersecting) return;
  o.disconnect(); await mosaico();
  new ResizeObserver(() => { if (lienzo.clientWidth !== ancho) { ancho = lienzo.clientWidth; pintar(lienzo, foto, 10); } }).observe(lienzo);
}, { rootMargin: '400px' }).observe(lienzo);

rankingPortada($('primeros'), $('verRanking'));

// El año de «¿De qué año es?» gira al pasar por la entrada
const cifras = [...$('rodillo').children]; let giro = 0;
$('rodillo').closest('a').addEventListener('pointerenter', () => {
  if (calma.matches || giro) return; let k = 0;
  giro = setInterval(() => {
    const a = String(1908 + Math.floor(Math.random() * 118));
    cifras.forEach((c, i) => { c.textContent = a[i]; });
    if (++k > 14) { clearInterval(giro); giro = 0; }
  }, 60);
});
