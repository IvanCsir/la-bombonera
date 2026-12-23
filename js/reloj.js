// El reloj de los juegos del día, para que no haya tiempo de buscar la respuesta.
// Lo que tiene data-juego queda tapado hasta tocar «Empezar». La hora de vencimiento se guarda con la partida
// (G.vence): recargar o cambiar de pestaña no lo frena. En práctica no hay reloj.
//
// partida()  la partida, con .fin y .vence       segundos  los que hay por intento
// vencer()   anota el intento perdido, sin dibujar   guardar() y pintar()   de cada juego
import { $, practica } from './base.js';

export function reloj({ partida, segundos, vencer, guardar, pintar, texto }) {
  const caja = $('reloj');
  let estado = '';

  // Descuenta lo que venció mientras tanto. Devuelve true si venció algo.
  function revisar() {
    const g = partida();
    if (practica || !g || g.fin || !g.vence) return false;
    if (g.vence - Date.now() > segundos * 1000) { g.vence = Date.now() + segundos * 1000; guardar(); } // atrasaron la hora del aparato
    let vencio = false;
    while (!g.fin && g.vence <= Date.now()) { vencer(); vencio = true; g.vence += segundos * 1000; }
    if (vencio) { guardar(); pintar(); }
    return vencio;
  }

  function dibujar() {
    const g = partida(), nuevo = practica || g.fin ? 'nada' : g.vence ? 'anda' : 'puerta';
    if (nuevo !== estado) {
      estado = nuevo;
      document.body.classList.toggle('por-empezar', nuevo === 'puerta');
      caja.className = nuevo;
      caja.innerHTML = nuevo === 'puerta' ? `<p>${texto} El reloj no se frena si salís o recargás la página.</p><button type="button" class="entrar">Empezar</button>`
        : nuevo === 'anda' ? '<b role="timer"></b><i></i>' : '';
      if (nuevo === 'puerta') caja.querySelector('button').onclick = () => { otro(); guardar(); pintar(); dibujar(); };
    }
    const falta = nuevo === 'anda' ? Math.max(0, g.vence - Date.now()) : 0, s = Math.ceil(falta / 1000), hora = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    if (nuevo === 'anda') {
      caja.classList.toggle('poco', s <= 10);
      caja.firstChild.textContent = hora;
      caja.lastChild.style.transform = `scaleX(${falta / (segundos * 1000)})`;
    }
    for (const m of document.querySelectorAll('.mini-reloj')) { m.textContent = nuevo === 'anda' ? hora : ''; m.classList.toggle('poco', s <= 10); }
  }

  const otro = () => { if (!practica) partida().vence = Date.now() + segundos * 1000; }; // arranca el tiempo del intento que sigue
  const paso = () => { if (partida()) { revisar(); dibujar(); } };
  setInterval(paso, 200);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) paso(); });
  return { paso, otro, revisar };
}
