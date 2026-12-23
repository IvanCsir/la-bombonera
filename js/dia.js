// El jugador de cada día, para la portada y para ¿Quién es? El día cambia a las 0 h de Argentina.
const DIA1 = '2026-12-23'; // ¿Quién es? n.º 1
export const claveDia = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Buenos_Aires', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
export const utc = k => Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8));
export const numero = k => Math.round((utc(k) - utc(DIA1)) / 864e5) + 1;
export const elDe = (k, orden) => { const n = orden.length; return orden[(((numero(k) - 1) % n) + n) % n]; };
