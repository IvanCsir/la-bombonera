// La foto de arriba de la portada: la Bombonera con la luz que hay ahora en La Boca. `index.html?hora=19.5` muestra otra hora.
import { enLaBoca, luzDe, principal } from './hora.js';

const $ = id => document.getElementById(id);
const fotos = [$('fotoA'), $('fotoB')], alta = matchMedia('(max-aspect-ratio:62/100)'); // la misma medida que en css/portada.css
const pedida = parseFloat(new URLSearchParams(location.search).get('hora')), fija = pedida >= 0 && pedida < 24 ? pedida : undefined;
const OSCURAS = ['alba', 'anochecer', 'noche'];
let aMano = null, turno = 0;

async function poner() {
  const ahora = luzDe(new Date(), fija), l = aMano ? { a: aMano, b: aMano, mezcla: 0 } : ahora, mio = ++turno;
  // sin mezcla se baja una sola foto
  const capas = l.mezcla === 0 ? [[l.a, 1]] : l.mezcla === 1 ? [[l.b, 1]] : [[l.a, 1], [l.b, l.mezcla]];
  const de = luz => `fotos/portada/${luz}-${alta.matches ? 'alta' : 'ancha'}.webp`;
  const quedan = capas.map(([luz, v]) => [de(luz), v]);
  await Promise.all(quedan.map(([src]) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); }));
  if (mio !== turno) return;
  if (quedan.length === 1) { // la nueva aparece encima de la que está
    const [src] = quedan[0], [abajo, arriba] = fotos, encima = +arriba.style.opacity, vista = (encima > .5 ? arriba : abajo).getAttribute('src');
    if (!vista) abajo.src = src;
    else if (vista !== src) {
      arriba.style.transition = 'none'; abajo.src = vista; arriba.style.opacity = 0; arriba.src = src;
      void arriba.offsetWidth; arriba.style.transition = ''; arriba.style.opacity = 1;
    } else if (encima) arriba.style.opacity = encima > .5 ? 1 : 0;
  } else quedan.forEach(([src, v], i) => { fotos[i].src = src; fotos[i].style.opacity = v; });

  const cual = principal(l), oscura = OSCURAS.includes(cual);
  document.querySelector('.cancha').dataset.luz = cual;
  $('entrar').href = `estadio.html?luz=${cual}#campo`;
  $('cambiar').textContent = aMano ? 'Volver a la hora real' : oscura ? 'Ver de día' : 'Ver de noche';
  $('cambiar').onclick = () => { aMano = aMano ? null : oscura ? 'dia' : 'noche'; poner(); };
  const m = enLaBoca(), min = fija === undefined ? m.getUTCHours() * 60 + m.getUTCMinutes() : Math.floor(fija * 60), h = Math.floor(min / 60);
  $('reloj').textContent = `En La Boca ${h === 1 ? 'es la' : 'son las'} ${h}:${String(min % 60).padStart(2, '0')}`;
}
poner();
setInterval(poner, 30000);
alta.addEventListener('change', poner);
document.addEventListener('visibilitychange', () => { if (!document.hidden) poner(); });
