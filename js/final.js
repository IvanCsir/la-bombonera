// El panel dorado del final: resultado, compartir, ranking y los otros juegos.
import { claveDia } from './dia.js';
import { $, guardado, hoy, JUEGOS, numeros, practica } from './base.js';
import { abrirRanking, puesto } from './ranking.js';

export const racha = juego => { const s = numeros(juego); return s.racha > 1 ? ` Llevás una racha de ${s.racha} días.` : ''; };

// parrafos: HTML. compartir: el texto con el resultado. otra(): sortea otra partida de práctica.
// proximo: «El próximo jugador sale». libre: cómo se llama ahí la práctica.
export function final({ juego, titulo, parrafos, compartir, otra, proximo, libre = 'Seguir practicando' }) {
  const caja = $('final'), { url } = JUEGOS[juego];
  const quedan = Object.entries(JUEGOS).filter(([k]) => k !== juego && !(guardado.leer(`${k}.hoy`)?.fin && guardado.leer(`${k}.hoy`).dia === hoy));
  caja.innerHTML = `<h2>${titulo}</h2>${parrafos.filter(Boolean).map(p => `<p>${p}</p>`).join('')}
    <div class="acciones">${practica ? `<button type="button" id="otra">Jugar otra vez</button><a class="otro" href="${url}">Volver al de hoy</a>`
      : `<button type="button" id="compartir">Compartir</button><button type="button" class="al-ranking">Ver el ranking</button><a class="otro" href="${url}?practica">${libre}</a>`}</div>
    ${practica ? '' : `<div class="puesto" id="puesto"></div>
    ${quedan.length ? `<p>Hoy te ${quedan.length === 1 ? 'queda' : 'quedan'} ${quedan.map(([, j]) => `<a href="${j.url}">${j.nombre}</a>`).join(', ').replace(/, ([^,]*)$/, ' y $1')}. Con los cuatro y tu cuenta ganás un sobre de figuritas.</p>` : '<p>Con este completaste los cuatro juegos de hoy.</p>'}
    <p class="chico">${proximo} en <span id="falta"></span>.</p>`}`;
  caja.hidden = false;
  if (practica) return void ($('otra').onclick = () => { caja.hidden = true; otra(); scrollTo(0, 0); });
  $('compartir').onclick = () => mandar(`${compartir}\n${location.origin}${location.pathname}`);
  caja.querySelector('.al-ranking').onclick = () => abrirRanking(juego);
  puesto($('puesto'), juego);
  falta();
}

function falta() {
  const e = $('falta');
  if (!e) return;
  if (claveDia() !== hoy) { e.parentNode.innerHTML = `Ya empezó otro día. <a href="${location.pathname}">Jugar el nuevo</a>`; return; }
  const t = Math.floor((864e5 - (Date.now() - 3 * 36e5) % 864e5) / 1000); // hasta las 0 h de Argentina
  e.textContent = [t / 3600, t % 3600 / 60, t % 60].map(x => String(Math.floor(x)).padStart(2, '0')).join(':');
}
setInterval(falta, 1000);

async function mandar(text) {
  if (navigator.share && matchMedia('(pointer:coarse)').matches) return navigator.share({ text }).catch(() => {});
  try { await navigator.clipboard.writeText(text); $('aviso').textContent = 'Resultado copiado. Pegalo donde quieras.'; }
  catch { $('aviso').textContent = 'No se pudo copiar el resultado.'; }
}
