// Dibuja una foto como un mosaico de butacas: cada una toma el color promedio de su pedazo de foto.
// Con menos columnas se ve menos. Si la foto falta, dibuja una silueta.
export const cargarFoto = id => new Promise(ok => {
  const im = new Image();
  im.onload = () => ok(im);
  im.onerror = () => ok(null);
  im.src = `fotos/jugadores/${id}.jpg`;
});

function silueta(c, w, h) {
  c.fillStyle = '#0b3a9b'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#8db5f2';
  c.beginPath(); c.ellipse(w / 2, h * .33, w * .17, h * .145, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(w * .08, h); c.quadraticCurveTo(w * .1, h * .56, w * .4, h * .53); c.lineTo(w * .6, h * .53); c.quadraticCurveTo(w * .9, h * .56, w * .92, h); c.fill();
}

// Pinta en un canvas la foto recortada como object-fit:cover, con la parte de arriba a la vista
function recorte(c, foto, w, h) {
  if (!foto) return silueta(c, w, h);
  const e = Math.max(w / foto.naturalWidth, h / foto.naturalHeight), aw = w / e, ah = h / e;
  c.drawImage(foto, (foto.naturalWidth - aw) / 2, (foto.naturalHeight - ah) * .2, aw, ah, 0, 0, w, h);
}

export function pintar(lienzo, foto, columnas) {
  const r = lienzo.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  const W = lienzo.width = Math.round(r.width * dpr), H = lienzo.height = Math.round(r.height * dpr);
  if (!W || !H) return;
  const c = lienzo.getContext('2d');
  c.imageSmoothingQuality = 'high';
  if (!columnas) return recorte(c, foto, W, H);
  // el promedio se calcula a mano sobre una copia chica: achicar de un saque a 10 px saltea píxeles
  const filas = Math.round(columnas * H / W), n = Math.max(2, Math.round(240 / columnas));
  const copia = document.createElement('canvas');
  copia.width = columnas * n; copia.height = filas * n;
  const cc = copia.getContext('2d', { willReadFrequently: true });
  recorte(cc, foto, copia.width, copia.height);
  const px = cc.getImageData(0, 0, copia.width, copia.height).data;
  c.fillStyle = '#051d56'; c.fillRect(0, 0, W, H);
  const bw = W / columnas, bh = H / filas, luz = Math.max(1, bw * .07);
  for (let y = 0; y < filas; y++) for (let x = 0; x < columnas; x++) {
    let R = 0, G = 0, B = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = ((y * n + j) * copia.width + x * n + i) * 4;
      R += px[k]; G += px[k + 1]; B += px[k + 2];
    }
    const t = n * n;
    c.fillStyle = `rgb(${R / t | 0},${G / t | 0},${B / t | 0})`;
    c.beginPath();
    c.roundRect(x * bw + luz, y * bh + luz, bw - 2 * luz, bh - 2 * luz, [bw * .14, bw * .14, bw * .32, bw * .32]);
    c.fill();
  }
}
