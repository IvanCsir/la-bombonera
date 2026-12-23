# Activar el ingreso con Google y con X

Se hace una sola vez. La página ya está lista. Los dos proveedores tienen que estar activados: con uno apagado, su botón lleva a un error de Supabase.

Los secretos van sólo en el panel de Supabase, nunca en el código ni en este repositorio.

Direcciones que piden los tres paneles (si el sitio se publica en otro lado, cambiar la primera parte):

| Qué | Dirección |
| --- | --- |
| Sitio | `https://ivancsir.github.io/la-bombonera/` |
| Privacidad | `https://ivancsir.github.io/la-bombonera/privacidad.html` |
| Condiciones | `https://ivancsir.github.io/la-bombonera/privacidad.html#condiciones` |
| Retorno (callback) | `https://hullsxudwdqwbyvwgmqg.supabase.co/auth/v1/callback` |

## 1. Supabase: a dónde se puede volver

En [Authentication → URL Configuration](https://supabase.com/dashboard/project/hullsxudwdqwbyvwgmqg/auth/url-configuration):

- **Site URL**: la del sitio.
- **Redirect URLs**: `https://ivancsir.github.io/la-bombonera/**` y, para probar en la compu, `http://localhost:8139/**`.

Sin esto, al volver de Google o de X se cae en otra página y no queda iniciada la sesión.

## 2. Google

1. En [Google Auth Platform](https://console.cloud.google.com/auth/overview), con un proyecto nuevo o uno que ya tengas:
   - **Branding**: nombre del sitio, tu mail de soporte y las direcciones del sitio, privacidad y condiciones.
   - **Audience**: tipo **External**, y después **Publish app**. Si queda en prueba, sólo entran los mails que cargues a mano.
   - **Data Access**: `openid`, `email` y `profile`. Ninguno más.
2. En [Clients → Create client](https://console.cloud.google.com/auth/clients/create): tipo **Web application**, y en **Authorized redirect URIs** `https://ivancsir.github.io/la-bombonera/entrar.html` y, para probar en la compu, `http://localhost:8139/entrar.html`. Google vuelve directo al sitio y no a la dirección de retorno de Supabase, que es sólo para X.
3. Copiá el ID y el secreto en [Supabase → Sign In / Providers](https://supabase.com/dashboard/project/hullsxudwdqwbyvwgmqg/auth/providers) → **Google**, activalo y guardá. El ID va también en `GOOGLE`, en `js/cuenta.js`: es público. El secreto, no.

En la pantalla de Google figura `ivancsir.github.io`. Para que diga el nombre del sitio, Google tiene que verificar la marca.

## 3. X

1. En el [panel de desarrolladores de X](https://developer.x.com/en/portal/dashboard) creá un proyecto con una app.
2. En la app, **User authentication settings → Set up**:
   - **App permissions**: **Read**. El sitio no publica nada.
   - **Request email from users**: activado.
   - **Type of App**: **Web App**.
   - **Callback URL**: la de retorno. **Website URL**, **Terms of service** y **Privacy policy**: las de la tabla.
3. En **Keys and tokens**, abajo de todo, copiá el **Client ID** y el **Client Secret** de OAuth 2.0. No son la «API Key» y el «API Secret» que muestra al principio.
4. Cargalos en [Supabase → Sign In / Providers](https://supabase.com/dashboard/project/hullsxudwdqwbyvwgmqg/auth/providers) → **X / Twitter (OAuth 2.0)**, activalo y guardá. El otro, **Twitter (OAuth 1.0a)**, es el viejo y no sirve: la página usa el proveedor `x`.

## 4. Apagar el ingreso con mail

En la misma pantalla de proveedores, desactivá **Email**. No es obligatorio, porque la base sólo acepta cuentas de Google y de X, pero evita que se creen usuarios que no sirven para nada.

## Crear la base de cero

En el SQL Editor, en este orden: `juegos.sql` (ranking y cuentas), `album.sql` (álbum y cambios) y `figuritas.sql` (las figuritas que existen). Este último se vuelve a ejecutar cada vez que cambia el álbum.

## Probar

Terminá un juego en `http://localhost:8139`, entrá con cada cuenta y fijate que aparezcan tu nombre y tu foto en el ranking. Para dejarlo limpio, «Borrar mi cuenta» al pie de esa ventana.

Si alguien entra una vez con Google y otra con X, y las dos cuentas tienen el mismo mail verificado, Supabase las une en una sola. Se ven el nombre y la foto de la última con la que entró. Con mails distintos son dos cuentas.

## Ocultar un nombre o una foto

En el SQL Editor, con el nombre como se ve en el ranking (de Google puede haber más de uno igual: ahí conviene buscar el `id` en `jugadores` y usar ése). Pasa a verse «Hincha», sin foto, y sigue así aunque vuelva a entrar:

```sql
update public.jugadores set oculto = true, apodo = 'Hincha', foto = null where apodo = '@usuario';
```
