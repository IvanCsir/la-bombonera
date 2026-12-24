// Lo primero que se ve: la Bombonera con la luz que hay ahora en La Boca. La hora se puede mover, y el título pasa por
// detrás de las tribunas: #frente repite la foto recortada con la silueta del estadio (fotos/portada/recorte-*.webp).
// `index.html?hora=19.5` abre a otra hora.
import { enLaBoca, luzDe, principal } from './hora.js';
import { tirar } from './papelitos.js';
import { farolas } from './farolas.js';

const $ = id => document.getElementById(id);
const alta = matchMedia('(max-aspect-ratio:62/100)'), calma = matchMedia('(prefers-reduced-motion:reduce)'); // la misma medida que en css/portada.css
const capas = [$('fondo'), $('frente')], cancha = $('inicio'), hora = $('hora');
const pedida = parseFloat(new URLSearchParams(location.search).get('hora'));
let aMano = pedida >= 0 && pedida < 24 ? pedida : null, turno = 0;

const NOMBRE = { noche: 'noche', alba: 'está por amanecer', amanecer: 'amanece', manana: 'mañana', dia: 'mediodía', tarde: 'tarde', atardecer: 'atardece', anochecer: 'anochece' };
const COLOR = { noche: '#1b2747', alba: '#8d83ad', amanecer: '#f2b48c', manana: '#8fc0ee', dia: '#5fa4ea', tarde: '#e9c08f', atardecer: '#f28a3c', anochecer: '#8a4d6b' };

const DE_NOCHE = ['alba', 'anochecer', 'noche']; // con las farolas encendidas
const armar = () => farolas($('farolas'), alta.matches ? 'alta' : 'ancha'); armar();

// Cada luz es una foto en las dos capas; se bajan a medida que hacen falta
const bajadas = new Map();
function traer(luz) {
  const src = `fotos/portada/${luz}-${alta.matches ? 'alta' : 'ancha'}.webp`;
  if (!bajadas.has(src)) bajadas.set(src, (async () => {
    const dos = capas.map(c => { const i = Object.assign(new Image(), { src, alt: '', className: 'luz-foto' }); i.dataset.src = src; c.append(i); return i; });
    await Promise.all(dos.map(i => i.decode().catch(() => {})));
    return dos;
  })());
  return bajadas.get(src);
}

const ahoraMismo = () => { const m = enLaBoca(); return m.getUTCHours() + m.getUTCMinutes() / 60; };
const enTexto = h => `${Math.floor(h)}:${String(Math.floor(h % 1 * 60 + .001)).padStart(2, '0')}`;

async function poner() {
  const h = aMano ?? ahoraMismo(), l = luzDe(new Date(), h), mio = ++turno, cual = principal(l);
  hora.value = Math.round(h * 60);
  hora.setAttribute('aria-valuetext', `${enTexto(h)}, ${NOMBRE[cual]}`);
  const son = Math.floor(h) === 1 ? 'es la' : 'son las';
  // en el celular se ve la hora sola; el resto queda para los lectores de pantalla
  const [letra, numero] = ['letra', 'numero'].map(className => Object.assign(document.createElement('span'), { className }));
  letra.textContent = aMano === null ? `En La Boca ${son} ` : `La Bombonera a la${Math.floor(h) === 1 ? '' : 's'} `; numero.textContent = enTexto(h);
  $('reloj').replaceChildren(letra, numero);
  $('ahora').hidden = aMano === null;
  cancha.style.setProperty('--sol', COLOR[cual]);
  $('entrar').href = `estadio.html?luz=${cual}#campo`;
  const [abajo, arriba] = await Promise.all([traer(l.a), traer(l.b)]);
  if (mio !== turno) return;
  cancha.dataset.luz = cual; cancha.classList.toggle('encendida', DE_NOCHE.includes(cual));
  for (const c of capas) for (const i of c.children) { i.style.opacity = 0; i.style.zIndex = 0; }
  for (const i of abajo) { i.style.opacity = 1; }
  if (l.mezcla) for (const i of arriba) { i.style.opacity = l.mezcla; i.style.zIndex = 1; }
}

// La barra de la hora está pintada con el cielo de hoy: donde se pone naranja es donde sale y se pone el sol
hora.style.setProperty('--cielo', `linear-gradient(90deg,${Array.from({ length: 49 }, (_, i) => { const l = luzDe(new Date(), i / 2 % 24); return `color-mix(in srgb,${COLOR[l.a]},${COLOR[l.b]} ${Math.round(l.mezcla * 100)}%)`; }).join()})`);

let todas = false;
function apurar() { if (!todas) { todas = true; Object.keys(COLOR).forEach(traer); } } // al agarrar la barra se bajan las demás
hora.addEventListener('pointerdown', apurar); hora.addEventListener('focus', apurar);
hora.oninput = () => { aMano = hora.value / 60; poner(); };
$('ahora').onclick = () => { // la luz corre hasta la hora real, sin saltar
  const de = aMano, a = ahoraMismo(), t0 = performance.now(); hora.focus();
  if (calma.matches) { aMano = null; return poner(); }
  (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / 1100)); aMano = k < 1 ? de + (a - de) * k * k * (3 - 2 * k) : null; poner(); if (k < 1) requestAnimationFrame(f); })(t0);
};

setInterval(() => { if (aMano === null) poner(); }, 30000);
alta.addEventListener('change', () => { todas = false; armar(); poner(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && aMano === null) poner(); });

// Con la portada ya bajada, se adelanta la descarga del estadio en 3D: al tocar «Entrar a la cancha» sólo falta armarlo
async function adelantar() {
  const red = navigator.connection; if (red?.saveData || /2g|3g/.test(red?.effectiveType ?? '')) return;
  const d = new DOMParser().parseFromString(await (await fetch('estadio.html')).text(), 'text/html');
  for (const l of d.querySelectorAll('link[rel=modulepreload],link[rel=preload][as=fetch]')) fetch(l.getAttribute('href'), { priority: 'low' }).then(r => r.arrayBuffer()).catch(() => {});
}
const luego = () => setTimeout(() => adelantar().catch(() => {}), 1000);
if (document.readyState === 'complete') luego(); else addEventListener('load', luego, { once: true });

// La entrada: sube el nombre por detrás de la tribuna y caen papelitos
await poner();
await document.fonts?.ready;
document.body.classList.add('lista');
if (!calma.matches && scrollY < 100) setTimeout(() => tirar({ cuantos: 170 }), 650);
$('tirar').onclick = () => tirar({ cuantos: 150 });
cancha.addEventListener('click', e => { if (!e.target.closest('a,button,input,label')) tirar({ cuantos: 45, x: e.clientX, y: e.clientY - cancha.getBoundingClientRect().top }); });
