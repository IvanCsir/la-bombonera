// Buscador de jugadores con teclado: lo usan ¿Quién es? y la grilla.
import { esc, llano } from './base.js';

// campo y lista: el <input role="combobox"> y su <ul role="listbox">, dentro de un <form>.
// El puesto no se muestra: es una pista en los dos juegos.
// vetado(id): los que no se ofrecen. elegir(id): al confirmar uno.
export function buscador({ campo, lista, jugadores, vetado, elegir }) {
  let opciones = [], activa = 0;
  const todos = Object.values(jugadores);

  function cerrar() { opciones = []; lista.hidden = true; campo.setAttribute('aria-expanded', 'false'); campo.removeAttribute('aria-activedescendant'); }
  function marcar(i) {
    activa = i;
    [...lista.children].forEach((li, k) => { li.setAttribute('aria-selected', k === i); if (k === i) li.scrollIntoView({ block: 'nearest' }); });
    campo.setAttribute('aria-activedescendant', `op${i}`);
  }
  function buscar() {
    const q = llano(campo.value.trim());
    if (q.length < 2) return cerrar();
    const partes = q.split(/\s+/), empieza = j => +j.apellidoLlano.startsWith(q);
    opciones = todos.filter(j => !vetado(j.id) && partes.every(p => j.palabras.some(w => w.startsWith(p))))
      .sort((a, b) => empieza(b) - empieza(a) || b.pj - a.pj).slice(0, 40);
    lista.innerHTML = opciones.map((j, i) => `<li role="option" id="op${i}" data-i="${i}"><b>${esc(j.entero)}${j.repetido ? ` (${j.desde})` : ''}</b></li>`).join('') || '<li class="nada">Nadie con ese nombre jugó un partido oficial.</li>';
    lista.hidden = false; lista.scrollTop = 0;
    campo.setAttribute('aria-expanded', 'true');
    if (opciones.length) marcar(0);
  }
  const confirmar = i => { const { id } = opciones[i]; campo.value = ''; cerrar(); elegir(id); };

  campo.addEventListener('input', buscar);
  campo.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !lista.hidden) { e.preventDefault(); cerrar(); }
    if (!opciones.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); marcar((activa + (e.key === 'ArrowDown' ? 1 : -1) + opciones.length) % opciones.length); }
  });
  campo.form.addEventListener('submit', e => { e.preventDefault(); if (opciones.length) confirmar(activa); });
  lista.addEventListener('pointerdown', e => e.preventDefault()); // que el campo no pierda el foco
  lista.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) confirmar(+li.dataset.i); });
  campo.addEventListener('blur', cerrar);
  return { limpiar() { campo.value = ''; cerrar(); } };
}
