// El resplandor de las farolas de la portada. Se encienden una por una cuando cae el sol (.encendida, en js/cielo.js).
// Dónde está cada una, en píxeles de la foto (fotos/portada/): [x, y, ancho]. Si se rehacen con otro cuadro, medirlas de nuevo.
const FOTO = {
  ancha: { w: 2240, h: 1301, torres: [[873, 557, 113], [1362, 557, 113]], techo: [[1646, 528, 8], [1663, 515, 9], [1682, 501, 9], [1704, 486, 10], [1727, 470, 11], [1751, 452, 12], [1778, 434, 13], [1807, 413, 15], [1840, 391, 17], [1874, 366, 19], [1912, 338, 21], [1954, 308, 23], [2002, 273, 26], [2055, 237, 29], [2116, 193, 32], [2185, 146, 37]] },
  alta: { w: 960, h: 1709, torres: [[212, 710, 122], [742, 710, 122]], techo: [] },
};
export function farolas(caja, cual) {
  const { w, h, torres, techo } = FOTO[cual];
  const poner = (clase, espera) => ([x, y, ancho], i) => {
    const f = document.createElement('i'); f.className = clase;
    f.style.cssText = `left:${x / w * 100}%;top:${y / h * 100}%;width:${ancho / w * 100}%;--espera:${espera(i)}ms`;
    return f;
  };
  const pasto = document.createElement('b');
  caja.replaceChildren(pasto, ...torres.map(poner('torre', i => i * 260)), ...techo.map(poner('foco', i => 480 + i * 65)));
}
