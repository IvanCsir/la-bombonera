// El flyer de La Copa: un afiche vertical para historias y estados, con la Bombonera de 1951 de fondo, cómo terminó y el once en la cancha.
// Arriba y abajo queda aire, porque ahí las redes ponen sus botones.
const ANCHO = 1080, ALTO = 1920, AZUL = '#0b3a9b', NOCHE = '#031340', MARINO = '#051d56', ORO = '#ffc629', CELESTE = '#8db5f2', HIELO = '#e4edfc';
const TITULO = '900 expanded', CIFRA = '800', FINA = '800 condensed', LLANA = "'Instrument Sans'";
const SILUETA = new Path2D('M50 23c12 0 19 9 19 21S61 68 50 68 31 56 31 44s7-21 19-21zM6 125c1-32 13-47 33-50h22c20 3 32 18 33 50z');

const imagen = src => new Promise(listo => { if (!src) return listo(null); const i = new Image(); i.onload = () => listo(i); i.onerror = () => listo(null); i.src = src; });
const lienzoDe = (w, h) => { const l = document.createElement('canvas'); l.width = w; l.height = h; return [l, l.getContext('2d')]; };

// Una foto en azules: así las de 1910 y las de hoy parecen de la misma tanda. `arriba`: qué parte se ve si sobra alto
function teñida(img, w, h, arriba = .1) {
  const [l, c] = lienzoDe(Math.round(w), Math.round(h)), e = Math.max(w / img.width, h / img.height);
  const pinta = (modo, color) => { c.globalCompositeOperation = modo; c.fillStyle = color; c.fillRect(0, 0, w, h); };
  c.drawImage(img, (w - img.width * e) / 2, (h - img.height * e) * arriba, img.width * e, img.height * e);
  pinta('saturation', '#808080'); // a grises
  c.globalCompositeOperation = 'soft-light'; c.drawImage(l, 0, 0); // más contraste
  pinta('multiply', '#dfeaff');
  pinta('screen', '#041d5c');
  return l;
}

// d: {titulo: [arriba, el grande], detalle, campeon, goles: [boca, rival], pen, rival: {nombre, escudo}, filas: [[{nombre, foto, y, f}]] del ataque al arco, forma, media, pasados: [escudos], copa, web}
export async function flyer(d) {
  const [lienzo, c] = lienzoDe(ANCHO, ALTO), once = d.filas.flat();
  const [cancha, boca, rival, copa, pasados, fotos] = await Promise.all([imagen('fotos/aerea-1951.jpg'), imagen('fotos/escudo.svg'), imagen(d.rival.escudo), imagen(d.copa), Promise.all(d.pasados.map(imagen)), Promise.all(once.map(j => imagen(j.foto))),
    ...[TITULO, CIFRA, FINA].map(f => document.fonts.load(`${f} 40px Anybody`).catch(() => {})), ...[600, 700].map(p => document.fonts.load(`${p} 40px ${LLANA}`).catch(() => {}))]);
  const caras = new Map(once.map((j, i) => [j, fotos[i]]));

  const mide = (t, letra, tam, familia = 'Anybody') => { c.font = `${letra} ${tam}px ${familia}`; return c.measureText(t).width; };
  // Escribe achicando la letra hasta que entre en `max`. Devuelve el ancho
  function texto(t, x, y, { letra = CIFRA, tam, color = '#fff', max = ANCHO, lado = 'center', familia = 'Anybody' }) {
    while (mide(t, letra, tam, familia) > max && tam > 12) tam--;
    c.fillStyle = color; c.textAlign = lado; c.textBaseline = 'alphabetic';
    c.fillText(t, x, y);
    return c.measureText(t).width;
  }
  const llano = { letra: 600, familia: LLANA };
  const sombra = (color, difusa, y, dibuja) => { c.save(); c.shadowColor = color; c.shadowBlur = difusa; c.shadowOffsetY = y; dibuja(); c.restore(); };
  function entera(img, x, y, w, h) { // centrada, sin deformar
    if (!img) return;
    const e = Math.min(w / img.width, h / img.height);
    c.drawImage(img, x - img.width * e / 2, y - img.height * e / 2, img.width * e, img.height * e);
  }
  function caja(x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function velo(y0, y1, ...pasos) { const g = c.createLinearGradient(0, y0, 0, y1); pasos.forEach(([p, color]) => g.addColorStop(p, color)); c.fillStyle = g; c.fillRect(0, y0, ANCHO, y1 - y0); }

  // ---------- el fondo ----------
  c.fillStyle = NOCHE; c.fillRect(0, 0, ANCHO, ALTO);
  if (cancha) c.drawImage(teñida(cancha, 1240, 930, 0), -100, -40);
  velo(0, 900, [0, 'rgba(3,19,64,.6)'], [.25, 'rgba(8,42,120,.42)'], [.6, 'rgba(5,29,86,.72)'], [1, NOCHE]);
  const luz = c.createRadialGradient(900, 330, 20, 900, 330, 560);
  luz.addColorStop(0, d.campeon ? 'rgba(255,198,41,.6)' : 'rgba(141,181,242,.55)'); luz.addColorStop(1, 'rgba(141,181,242,0)');
  c.fillStyle = luz; c.fillRect(0, 0, ANCHO, 900);

  // ---------- el título, y la copa parada sobre la franja ----------
  const FRANJA = 560, GRUESO = 176;
  let renglones = [d.titulo[1]];
  if (mide(d.titulo[1], TITULO, 92) > 690 && d.titulo[1].includes(' ')) { // los nombres largos, en dos renglones parejos
    const p = d.titulo[1].split(' '), cortes = p.slice(1).map((_, i) => [p.slice(0, i + 1).join(' '), p.slice(i + 1).join(' ')]);
    renglones = cortes.sort((a, b) => Math.max(...a.map(t => t.length)) - Math.max(...b.map(t => t.length)))[0];
  }
  let tam = renglones.length > 1 ? 118 : 150;
  while (Math.max(...renglones.map(t => mide(t, TITULO, tam))) > 710) tam--;
  const base = FRANJA - 62 - (renglones.length > 1 ? 0 : 20);
  sombra('rgba(3,19,64,.8)', 26, 4, () => {
    renglones.forEach((t, i) => texto(t, 56, base - (renglones.length - 1 - i) * tam * .98, { letra: TITULO, tam, color: ORO, lado: 'left' }));
    texto(d.titulo[0], 60, base - (renglones.length - 1) * tam * .98 - tam * .8 - 30, { ...llano, letra: 700, tam: 58, max: 680, lado: 'left' });
  });

  // ---------- la franja de la camiseta, con el resultado ----------
  sombra('rgba(3,19,64,.6)', 40, 12, () => { c.fillStyle = ORO; c.fillRect(0, FRANJA, ANCHO, GRUESO); });
  sombra('rgba(3,19,64,.55)', 30, 10, () => { if (copa) c.drawImage(copa, 912 - 71, FRANJA - 412, 142, 421); });
  const medio = FRANJA + GRUESO / 2;
  sombra('rgba(3,19,64,.45)', 18, 6, () => { entera(boca, 150, medio + 22, 190, 208); entera(rival, 930, medio + 22, 190, 208); });
  texto(d.goles.join(' - '), 540, medio + 34, { letra: TITULO, tam: 128, color: MARINO, max: 500 });
  texto(`${d.pen ? `Penales ${d.pen.join(' a ')}. ` : ''}${d.detalle}`, 540, FRANJA + GRUESO - 16, { ...llano, letra: 700, tam: 30, color: MARINO, max: 500 });

  // ---------- la cancha, en perspectiva ----------
  const Y = 800, H = 850, cx = 540, medioAncho = y => 430 + 150 * (y - Y) / H;
  const franjas = 10;
  for (let i = 0; i < franjas; i++) {
    const a = Y + H * i / franjas, b = Y + H * (i + 1) / franjas;
    c.beginPath(); c.moveTo(cx - medioAncho(a), a); c.lineTo(cx + medioAncho(a), a); c.lineTo(cx + medioAncho(b), b + 1); c.lineTo(cx - medioAncho(b), b + 1);
    c.fillStyle = i % 2 ? '#0e45b3' : AZUL; c.fill();
  }
  c.save();
  c.beginPath(); c.moveTo(cx - medioAncho(Y), Y); c.lineTo(cx + medioAncho(Y), Y); c.lineTo(cx + medioAncho(Y + H), Y + H); c.lineTo(cx - medioAncho(Y + H), Y + H); c.closePath();
  c.strokeStyle = 'rgba(228,237,252,.5)'; c.lineWidth = 5; c.stroke(); c.clip();
  c.beginPath(); c.ellipse(cx, Y, 170, 104, 0, 0, 7); c.stroke();
  const area = (w, h) => { const y = Y + H - h, k = medioAncho(y) / medioAncho(Y + H); c.beginPath(); c.moveTo(cx - w, Y + H); c.lineTo(cx - w * k, y); c.lineTo(cx + w * k, y); c.lineTo(cx + w, Y + H); c.stroke(); };
  area(310, 190); area(150, 78);
  c.restore();
  velo(Y, Y + H + 10, [0, 'rgba(3,19,64,.5)'], [.45, 'rgba(3,19,64,.12)'], [1, 'rgba(3,19,64,.45)']);

  // las figuritas: la foto, y abajo el nombre, el año y la fuerza
  const alto = (H + 34) / d.filas.length, masLarga = Math.max(...d.filas.map(f => f.length)), h = Math.min(alto - 18, 214), w = Math.min(h * .84, masLarga > 4 ? 172 : 184), pie = 64, borde = 5;
  d.filas.forEach((fila, n) => fila.forEach((j, i) => {
    const y = Y - 26 + n * alto, ancho = medioAncho(y + h / 2) * 2 - 24, paso = Math.min(ancho / fila.length, fila.length < 3 ? 330 : 300);
    const x = cx + (i - (fila.length - 1) / 2) * paso - w / 2, foto = caras.get(j), hf = h - pie;
    sombra('rgba(2,10,36,.6)', 22, 9, () => { caja(x, y, w, h, 9); c.fillStyle = '#fff'; c.fill(); });
    c.save();
    caja(x + borde, y + borde, w - borde * 2, h - borde * 2, 5); c.clip();
    c.fillStyle = AZUL; c.fillRect(x, y, w, hf);
    if (foto) c.drawImage(teñida(foto, w, hf), x, y);
    else { c.save(); c.translate(x + (w - hf * .8) / 2, y); c.scale(hf / 125, hf / 125); c.fillStyle = CELESTE; c.fill(SILUETA); c.restore(); }
    c.fillStyle = ORO; c.fillRect(x, y + hf, w, pie);
    c.restore();
    texto(j.nombre, x + w / 2, y + hf + 28, { letra: FINA, tam: 29, color: MARINO, max: w - 20 });
    texto(String(j.y), x + 14, y + hf + 53, { ...llano, tam: 22, color: MARINO, lado: 'left' });
    texto(String(j.f), x + w - 13, y + hf + 54, { tam: 26, color: MARINO, lado: 'right' });
  }));

  // ---------- la fuerza del equipo, a quiénes dejó en el camino y la dirección ----------
  const F = 1748, w1 = texto(String(d.media), 56, F, { letra: TITULO, tam: 78, color: ORO, lado: 'left' });
  texto('de media', 56 + w1 + 16, F - 32, { ...llano, tam: 28, color: HIELO, lado: 'left' });
  texto(d.forma, 56 + w1 + 16, F, { tam: 32, lado: 'left' });
  if (pasados.length) {
    const cada = 84, desde = 1028 - pasados.length * cada;
    texto('Eliminé a', desde - 10, F - 16, { ...llano, tam: 30, color: HIELO, lado: 'right' });
    sombra('rgba(2,10,36,.5)', 12, 4, () => pasados.forEach((e, i) => entera(e, desde + cada / 2 + i * cada, F - 27, 72, 78)));
  }
  texto(d.web, 540, 1828, { tam: 40, max: 960 });

  // papelitos, sólo para el campeón
  if (d.campeon) {
    let s = 7;
    const azar = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 150; i++) {
      const x = azar() * ANCHO, y = azar() ** 1.5 * 770, t = 9 + azar() * 15, giro = azar() * 6, color = [ORO, '#fff', CELESTE][Math.floor(azar() * 3)], aplastado = .35 + azar() * .4;
      if (y > 210 && y < FRANJA + GRUESO + 30 && x > 40 && x < 1040) continue; // sin tapar el título, la copa ni el resultado
      c.save(); c.translate(x, y); c.rotate(giro); c.fillStyle = color; c.fillRect(-t / 2, -t * aplastado / 2, t, t * aplastado); c.restore();
    }
  }
  return new Promise((listo, mal) => lienzo.toBlob(b => b ? listo(b) : mal(new Error('No se pudo armar la imagen')), 'image/jpeg', .93));
}
