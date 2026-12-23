// El mosaico del jugador de hoy en la portada. Baja los datos recién cuando está por verse.
import { cargarFoto, pintar } from './mosaico.js';
import { claveDia, elDe } from './dia.js';

const lienzo = document.getElementById('hoyFoto');
new IntersectionObserver(async ([v], o) => {
  if (!v.isIntersecting) return;
  o.disconnect();
  const foto = await fetch('datos/quien.json').then(r => r.json()).then(d => cargarFoto(elDe(claveDia(), d.orden))).catch(() => null);
  let ancho;
  new ResizeObserver(() => { if (lienzo.clientWidth !== ancho) { ancho = lienzo.clientWidth; pintar(lienzo, foto, 10); } }).observe(lienzo);
}, { rootMargin: '400px' }).observe(lienzo);
