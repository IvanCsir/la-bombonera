// La cuenta para el ranking y el álbum: se entra con Google o con X y la sesión la da Supabase Auth, sin biblioteca.
// Los juegos del día no la necesitan; el álbum, sí. Los proveedores se activan en el panel de Supabase: ver «Ranking» en README.md.
import { esc, guardado, JUEGOS } from './base.js';

const BASE = 'https://hullsxudwdqwbyvwgmqg.supabase.co';
const CLAVE = 'sb_publishable_q-IvXhfmbgpr8z1IkOiaKg_0uEKwAfE'; // publicable: es pública por diseño
const GOOGLE = '227740000032-stnhetftm4sjc0296s1lkfk2op84ooij.apps.googleusercontent.com'; // el ID de cliente, también público

export const conCuenta = () => !!guardado.leer('sesion');
let aviso = ''; // por qué no se pudo entrar, para mostrarlo una vez al lado de los botones

// ---- La sesión ----
// Guardada: {token, refresco, vence, nombre}. El token dura una hora y se renueva solo.
async function pedirToken(tipo, datos) {
  const r = await fetch(`${BASE}/auth/v1/token?grant_type=${tipo}`, { method: 'POST', headers: { apikey: CLAVE, 'Content-Type': 'application/json' }, body: JSON.stringify(datos), signal: AbortSignal.timeout(9000) });
  const x = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(x.msg ?? x.error_description ?? r.status), { estado: r.status });
  const m = x.user?.user_metadata ?? {};
  guardado.poner('sesion', { token: x.access_token, refresco: x.refresh_token, vence: Date.now() + x.expires_in * 1000, nombre: m.user_name ?? m.preferred_username ?? (m.full_name ?? m.name ?? '').split(' ')[0] });
  return x.access_token;
}
function olvidar() {
  for (const k of ['sesion', 'apodo', ...Object.keys(JUEGOS).map(j => `${j}.puesto`)]) guardado.poner(k, null);
}
// de a una pestaña por vez: cada código de refresco sirve una sola vez
const deAUno = f => navigator.locks ? navigator.locks.request('bombonera.sesion', f) : f();
const vigente = s => s && s.vence - Date.now() > 60000;
async function token(rechazado) {
  await vuelta;
  let s = guardado.leer('sesion');
  if (!s || (vigente(s) && s.token !== rechazado)) return s?.token;
  return deAUno(async () => {
    s = guardado.leer('sesion');
    if (!s || (vigente(s) && s.token !== rechazado)) return s?.token; // ya la renovó otra pestaña
    try { return await pedirToken('refresh_token', { refresh_token: s.refresco }); }
    catch (e) {
      if (!(e.estado >= 400 && e.estado < 500 && e.estado !== 429)) throw e; // sin conexión: la sesión sigue
      olvidar();
    }
  });
}

// Llama a una función de la base, con la sesión si la hay
export async function llamar(funcion, datos = {}) {
  const pedir = t => fetch(`${BASE}/rest/v1/rpc/${funcion}`, { method: 'POST', headers: { apikey: CLAVE, 'Content-Type': 'application/json', ...(t && { Authorization: `Bearer ${t}` }) }, body: JSON.stringify(datos), signal: AbortSignal.timeout(9000) });
  const t = await token();
  let r = await pedir(t);
  if (r.status === 401 && t) r = await pedir(await token(t));
  const x = await r.json().catch(() => null);
  if (r.status === 401) throw new Error('sin sesion');
  if (!r.ok) throw new Error(x?.message ?? r.status);
  return x;
}

// ---- Entrar y salir ----
const base64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
// Deja listo el enlace de un proveedor. Tiene que ser un enlace de verdad, sin nada en el medio al tocarlo:
// si se navega con JavaScript después de esperar algo, el celular no abre la aplicación de X y sigue en el navegador.
// X pasa por Supabase (PKCE). Google va y vuelve directo a entrar.html, para que su pantalla nombre este sitio y no
// el dominio de Supabase; trae un token firmado que Supabase cambia por la sesión.
async function prepararEntrada(a, proveedor, desde) {
  const verificador = base64(crypto.getRandomValues(new Uint8Array(32)));
  const huella = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verificador));
  if (proveedor === 'google') {
    a.onclick = () => guardado.poner('entrando', { verificador, desde, pagina: location.pathname + location.search });
    const nonce = [...new Uint8Array(huella)].map(n => n.toString(16).padStart(2, '0')).join('');
    a.href = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ client_id: GOOGLE, response_type: 'id_token', scope: 'openid email profile', redirect_uri: new URL('../entrar.html', import.meta.url).href, nonce })}`;
    return;
  }
  a.onclick = () => guardado.poner('entrando', { verificador, desde });
  a.href = `${BASE}/auth/v1/authorize?${new URLSearchParams({ provider: proveedor, redirect_to: location.origin + location.pathname + location.search, code_challenge: base64(huella), code_challenge_method: 's256' })}`;
}

// Al volver de Google o de X la dirección trae ?code=... (X), #id_token=... (Google) o error=...; `volvio` dice desde dónde se había ido.
export let volvio = null;
const vuelta = (async () => {
  const u = new URL(location.href), h = new URLSearchParams(u.hash.slice(1)), codigo = u.searchParams.get('code'), ficha = h.get('id_token'), error = u.searchParams.get('error') ?? h.get('error');
  if (!codigo && !ficha && !error) return;
  const ida = guardado.leer('entrando');
  guardado.poner('entrando', null);
  for (const k of ['code', 'error', 'error_code', 'error_description']) u.searchParams.delete(k);
  if (ficha || h.has('error')) u.hash = '';
  history.replaceState(null, '', u);
  if (!ida) { // no se salió de acá: la aplicación de X vuelve al navegador predeterminado, que puede ser otro
    if (!conCuenta()) { volvio = 'ranking'; aviso = 'El ingreso empezó en otro navegador y no se pudo completar. Probá de nuevo desde acá.'; }
    return;
  }
  volvio = ida.desde;
  if (error) { aviso = error === 'access_denied' ? 'Cancelaste el ingreso. Podés probar de nuevo.' : 'No se pudo entrar. Probá de nuevo o usá la otra cuenta.'; return; }
  olvidar();
  try { await (ficha ? pedirToken('id_token', { provider: 'google', id_token: ficha, nonce: ida.verificador }) : pedirToken('pkce', { auth_code: codigo, code_verifier: ida.verificador })); }
  catch (e) { console.warn(e); aviso = 'No se pudo entrar. Probá de nuevo.'; }
})();

async function salir() {
  const t = guardado.leer('sesion')?.token;
  olvidar();
  if (t) await fetch(`${BASE}/auth/v1/logout?scope=local`, { method: 'POST', headers: { apikey: CLAVE, Authorization: `Bearer ${t}` } }).catch(() => {});
}

// ---- Lo que se ve ----
const LOGO = {
  google: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z"/></svg>',
};
// Google no deja iniciar sesión en los navegadores de adentro de otras aplicaciones
const ADENTRO = /Instagram|FBAN|FBAV|Messenger|Line\/|musical_ly|Bytedance|TikTok|Snapchat|; wv\)/i.test(navigator.userAgent);

// Si falta entrar o elegir apodo, lo pide en `caja` y devuelve false. Con todo listo, true.
// desde: lo que recibe `volvio` al regresar. seguir(): qué hacer cuando ya hay apodo. titulo: qué se ofrece.
export async function pedirCuenta(caja, { desde, seguir, titulo }) {
  await vuelta;
  if (conCuenta() && !guardado.leer('apodo')) {
    try { guardado.poner('apodo', await llamar('mi_cuenta')); }
    catch (e) { if (!/sin sesion/.test(e.message)) throw e; olvidar(); }
  }
  if (!conCuenta()) botones(caja, desde, titulo);
  else if (!guardado.leer('apodo')) pedirApodo(caja, seguir);
  else return true;
  return false;
}

function botones(caja, desde, titulo) {
  caja.innerHTML = `<div class="ingreso"><p><b>${titulo}</b></p>
    <div>${[['google', 'Google'], ['x', 'X']].map(([k, n]) => `<a class="con-${k}" data-p="${k}">${LOGO[k]}Entrar con ${n}</a>`).join('')}</div>
    <p class="chico" role="status">${aviso}</p>
    <p class="chico">${ADENTRO ? 'Para entrar con Google, abrí esta página en Chrome o Safari: desde esta aplicación no deja. ' : ''}Los demás ven sólo el apodo que elijas. <a href="privacidad.html">Qué guardamos</a></p></div>`;
  aviso = '';
  for (const a of caja.querySelectorAll('[data-p]')) prepararEntrada(a, a.dataset.p, desde);
}

let campos = 0; // el pedido puede estar a la vez en el panel del final y en la ventana del ranking
function pedirApodo(caja, seguir) {
  const campo = `apodo${++campos}`, idea = (guardado.leer('sesion')?.nombre ?? '').replace(/_/g, ' ').trim().slice(0, 20);
  caja.innerHTML = `<form class="apodo"><label for="${campo}">Elegí tu apodo</label>
    <div><input id="${campo}" name="apodo" maxlength="20" autocomplete="nickname" spellcheck="false" required value="${esc(idea)}"><button>Guardar</button></div>
    <p class="chico" role="status">Es el mismo para el ranking y para el álbum, y después no se puede cambiar.</p></form>`;
  const f = caja.firstChild, nota = f.querySelector('p'), boton = f.querySelector('button');
  f.onsubmit = async e => {
    e.preventDefault();
    boton.disabled = true;
    try { guardado.poner('apodo', await llamar('registrar', { p_apodo: f.apodo.value })); seguir(); }
    catch (x) {
      boton.disabled = false;
      if (/sin sesion/.test(x.message) || !conCuenta()) { olvidar(); return seguir(); }
      nota.textContent = /usado/.test(x.message) ? 'Ese apodo ya lo tiene otro. Probá con uno distinto.'
        : /invalido/.test(x.message) ? 'Ese apodo no se puede usar. Tiene que tener entre 2 y 20 letras o números.'
        : 'No se pudo conectar. Revisá la conexión y probá de nuevo.';
    }
  };
}

// Al pie del ranking y del álbum: con quién se entró, y cómo salir o borrar todo
export function pieDeCuenta(caja, seguir) {
  caja.innerHTML = `<p>Entraste como <b>${esc(guardado.leer('apodo'))}</b>. <button type="button" class="liso">Cerrar sesión</button> <button type="button" class="liso">Borrar mi cuenta</button></p>`;
  const [fuera, borrar] = caja.querySelectorAll('button');
  fuera.onclick = async () => { await salir(); seguir(); };
  borrar.onclick = () => {
    caja.innerHTML = '<p>Se borran tu cuenta, tu apodo, todos tus resultados del ranking y tu álbum con sus cambios. No se puede deshacer.</p><p><button type="button" class="liso">Sí, borrar todo</button> <button type="button" class="liso">No, dejarla</button></p>';
    const [si, no] = caja.querySelectorAll('button');
    no.onclick = () => pieDeCuenta(caja, seguir);
    si.onclick = async () => {
      si.disabled = no.disabled = true;
      try { await llamar('borrar_cuenta'); olvidar(); seguir(); }
      catch (e) { console.warn(e); caja.innerHTML = '<p>No se pudo borrar. Revisá la conexión y probá de nuevo.</p>'; }
    };
  };
}
