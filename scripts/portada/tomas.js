// Las fotos de la portada: la Bombonera desde el círculo central, con las ocho luces del día.
//   node scripts/camisetas/taller.mjs      y abrir http://localhost:8147/estadio.html#campo
//   Cuando la cámara ya está en el campo, en la consola:
//   (await import('/scripts/portada/tomas.js')).todas()        o  .todas(['noche'])
//   …recortes()   la silueta del estadio, para que el título pase por detrás. Rehacerla junto con las fotos.
import { recortar, tomar } from '/js/bombonera/main.js';
import { LUCES } from '/js/hora.js';

// En distancias focales desde el centro de la vista. Si cambian, cambian también css/portada.css y css/estadio.css.
const CUADROS = { ancha: [{ lado: 1.264, arriba: .859, abajo: .61 }, 2240], alta: [{ lado: .5, arriba: .97, abajo: .81 }, 960] };

export async function todas(luces = LUCES) {
  const pesos = {};
  for (const luz of luces) for (const [nombre, [cuadro, ancho]] of Object.entries(CUADROS)) {
    const b = await new Promise(r => tomar(luz, cuadro, ancho).toBlob(r, 'image/webp', .74));
    const q = await fetch(`/guardar/portada/${luz}-${nombre}`, { method: 'POST', body: b });
    pesos[`${luz}-${nombre}`] = q.ok ? Math.round(b.size / 1024) : q.status;
  }
  return pesos;
}

const mandar = async (c, nombre, calidad) => {
  const b = await new Promise(r => c.toBlob(r, 'image/webp', calidad)), q = await fetch(`/guardar/portada/${nombre}`, { method: 'POST', body: b });
  return q.ok ? Math.round(b.size / 1024) : q.status;
};
export async function recortes() {
  const pesos = {};
  for (const [nombre, [cuadro, ancho]] of Object.entries(CUADROS)) pesos[nombre] = await mandar(recortar(cuadro, ancho), `recorte-${nombre}`, .8);
  return pesos;
}
