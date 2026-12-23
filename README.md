# la-bombonera

La Bombonera partido por partido (HTML + JS, sin build). Se sirve la carpeta con cualquier servidor estático.

- `index.html`, `css/estilo.css`, `js/portada.js`: la portada. El mapa dibuja una butaca por partido oficial en la Bombonera, en orden desde 1940; debajo van el balance por década, las canchas anteriores y la obra.
- `estadio.html`, `css/estadio.css`, `js/bombonera/`: la Bombonera en 3D (Three.js 0.170 en `vendor/`). `estadio.html#doce`, `#platea`, `#tercera`, `#palcos`, `#sur`, `#campo`, `#brandsen`, `#iberlucea` o `#vias` abren directo en ese lugar; por dentro, `#hall`, `#recepcion`, `#paseo`, `#bares`, `#museo`, `#copas`, `#auditorio`, `#canchita`, `#pasillo`, `#vestuario`, `#tecnico`, `#prensa`, `#tunel`, `#banco` y `#salida`.
  - `planta.js`: la planta (contorno de OpenStreetMap), el corte de las tres bandejas y las utilidades. Cambiar una altura o una cantidad de filas ahí mueve escalones, butacas y gente.
  - `tribunas.js`, `palcos.js`, `campo.js`, `barrio.js`, `gente.js` arman cada parte; `main.js`, la luz, la cámara y los controles.
  - `cuadras.js`: las casas de Brandsen y Del Valle Iberlucea frente al estadio, una ficha por casa (color, pisos, puertas, balcones), anotadas mirando la calle. Los dibujos son propios: no hay fotos ni texturas de Google.
  - `obra.js`: levanta paredes con huecos reales, ventanas, puertas, balcones y cornisas; la usan las casas, los palcos y la fachada. `arboles.js`: dos especies con ramas y hojas, y una versión liviana para los lejanos.
  - `plano.js`: dónde cae cada ambiente de adentro respecto de las tribunas y la fachada. `interior.js`: la clase `Ambiente` (cuartos, escalones, barandas, carteles, muebles) y su iluminación propia, de hasta 14 luces por ambiente, sin el sol de afuera. `adentro.js`: hall, recepción, paseo, patio de comidas y salida. `vestuarios.js`: el subsuelo, el túnel y los bancos de suplentes. `museo.js`: el museo, las copas, el auditorio y la canchita bajo la tribuna. `laminas.js`: los jugadores genéricos, afiches y cuadros de las paredes.
  - `pasto.js`: las briznas que rodean a quien está parado en el campo; no se dibujan desde las tribunas. El horizonte de la ciudad, más allá de los datos de OpenStreetMap, es inventado (`horizonte()` en `barrio.js`).
  - Las escaleras al subsuelo atraviesan el piso: los huecos están en `HOYOS` (`planta.js`) y `materia.js` los recorta en todos los pisos.
  - Los interiores se hicieron mirando recorridos filmados. La distribución, las medidas, los murales y los afiches son inventados: no usar marcas de auspiciantes ni cuadros de los videos.
  - `materia.js`: manchas, chorreaduras y grano de los materiales, calculados por posición. `foto.js`: sombras de contacto, contraste y color final. Si el equipo no llega, `main.js` baja la resolución y después apaga esas sombras.
  - Alturas y filas son aproximadas, a partir de fotos.
- `camisetas.html`, `css/camisetas.css`, `js/camisetas.js`: las 136 camisetas, de 1905 a hoy, con filtros por tipo. `camisetas.html#titular-1981` abre directo esa ficha, con la tela en 3D para girarla.
  - `js/camisetas/catalogo.js`: una ficha por camiseta (año, tipo, molde, tela, auspiciante, nota) y su dibujo, en centímetros. `estampa.js` lo pinta sobre el molde; `tela.js` lo ilumina, sumando de a una luz con sombra por muestra.
  - `js/camisetas/moldes.js`: los cortes y los cuellos. `node scripts/camisetas/coser.mjs [molde…]` los cose y simula la caída de la tela sobre un maniquí; deja `datos/camisetas/<molde>.bin.gz`. Unos 40 segundos por molde.
  - Al tocar un dibujo hay que rehacer su imagen: `node scripts/camisetas/taller.mjs` y abrir `http://localhost:8147/scripts/camisetas/taller.html?solo=<id>` (sin `solo`, las rehace todas en un minuto y medio). Guarda `fotos/camisetas/<id>.webp` y `<id>-chica.webp`.
  - Los datos salen de Wikipedia y de la lista de Football Kit Archive, con crédito al pie. Son recreaciones: las anteriores a 1977 llevan el cartel "Reconstruida" y la que todavía no se presentó, "Filtrada". Faltan las de arquero y las de entrenamiento.
- Los juegos: uno de cada uno por día, igual para todos, que cambia a las 0 h de Argentina (`js/dia.js`). Cada página tiene su `css/` y su `js/` con el mismo nombre, y con `?practica` sortea otro sin reloj ni ranking. La partida y la racha se guardan en el navegador.
  - `quien.html`, ¿Quién es?: un jugador, seis intentos de 45 segundos. `js/mosaico.js` dibuja la foto como butacas (o una silueta, si falta).
  - `anio.html`, ¿De qué año es?: cuatro jugadores que coincidieron un solo año, un minuto. Acertar da 10 puntos y errar por poco también suma.
  - `grilla.html`, La grilla: nueve casilleros con dos pistas, nueve intentos y tres minutos. Cuantos menos cumplen, más vale.
  - `copa.html`, La Copa: once sorteos de un año, un jugador de cada plantel y cinco partidos contra rivales de Libertadores. `js/copa-motor.js` es la simulación, sin pantalla: el mismo equipo el mismo día da siempre lo mismo.
  - Lo común está en `js/base.js`, `js/buscador.js`, `js/reloj.js`, `js/final.js` (cierre y compartir), `js/ranking.js` y `css/juegos.css`.
- `datos/quien.json`: los jugadores y el orden de los días de ¿Quién es? Se genera con `node scripts/generar-quien.mjs`, que sólo agrega jugadores al final: no borrarlo, porque cambiaría el jugador del día.
- `datos/anio.json`, `datos/grilla.json` y `datos/copa.json`: los otros tres juegos. Se generan con `node scripts/generar-juegos.mjs`, después de `generar-quien.mjs`. Hay 1460 días sorteados y al correrlo de nuevo se respetan: no borrar `anio.json` ni `grilla.json`.
- `supabase/juegos.sql`: las tablas y funciones del ranking (ver abajo).
- `datos/barrio.json`: calles, vías y edificios de alrededor, de OpenStreetMap (ODbL, con crédito en la página). Se genera con `node scripts/generar-barrio.mjs`.
- `datos/partidos.json`: partidos oficiales, generado. Cada fila sigue el orden de `campos`; `cancha` es un índice de `canchas` y `torneo` una clave de `torneos`.
- `datos/planteles.json`: por torneo, quién jugó, con dorsal, partidos, goles y suplencias. `datos/jugadores.json`: nacimiento, debut, puesto, foto.
- `fotos/escudo.svg`: el escudo de Boca, redibujado en vectores sobre una imagen de 400 px. Todos los escudos de la Bombonera en 3D salen de ese archivo: `escudo()`, `shield` y `parche()` en `interior.js`.
- `fotos/` (el resto): Wikimedia Commons. Autor y licencia de cada una al pie de la portada. `fotos/jugadores/<id>.jpg` se bajaron de Historia de Boca, que no es su autor: van sin crédito.

## Ranking

Para figurar hay que iniciar sesión con Google o con X; jugar y mirar los rankings puede cualquiera. Está en Supabase: **los dos ingresos se activan en su panel, con los pasos de [supabase/README.md](supabase/README.md)**. La URL y la clave publicable (es pública por diseño) están en `js/cuenta.js`, que maneja la sesión; `js/ranking.js` manda los resultados y dibuja la tabla. `privacidad.html` cuenta qué se guarda: si cambia lo que se guarda, cambia esa página.

- `supabase/juegos.sql` es la base entera, ya aplicada (migraciones `juegos` y `cuentas`): un cambio va en una migración nueva y también en ese archivo.
- `jugadores` (la cuenta y su apodo, único) y `resultados` (uno por jugador, juego y día; vale el primero). Las tablas están cerradas: sólo se entra por funciones, y las de escribir exigen una cuenta de Google o de X.
- Cada juego da de 0 a 10 puntos por día, y los calcula el servidor con el resultado que manda la página. Las respuestas están en `datos/`, a la vista: alguien que sepa puede inventar un resultado.
- Sin sesión o sin conexión se juega igual. El resultado queda pendiente en el navegador y se manda al entrar, si es de hoy o de ayer.

## Datos

Son de [Historia de Boca](https://historiadeboca.com.ar/), de Guillermo Schoua, con su permiso y con la condición de citar la fuente: todo lo que muestre estos datos lleva el crédito, y cada partido enlaza a su ficha.

```
node scripts/bajar-campanias.mjs --nuevos   # torneos nuevos y los del último año
node scripts/generar-datos.mjs              # arma datos/partidos.json y lo compara con la fuente
```

Planteles y jugadores (el puesto sale de la biografía de Historia de Boca y, si no lo dice, de Wikidata o Wikipedia; lo que falta se completa en `datos/puestos-a-mano.csv`):

```
node scripts/generar-planteles.mjs          # con las campañas ya bajadas
node scripts/bajar-jugadores.mjs            # nacimiento y debut, media hora de cero
node scripts/bajar-fotos.mjs                # 25 minutos de cero
node scripts/bajar-wikidata.mjs             # de cero, correr antes y después generar-jugadores
node scripts/bajar-wikipedia.mjs            # puestos que Wikidata no trae; después de generar-jugadores
node scripts/generar-jugadores.mjs
```

Formación de cada partido, goles y técnicos:

```
node scripts/bajar-partidos.mjs             # una ficha por partido, unas 2 horas y media de cero; se puede retomar
node scripts/generar-fichas.mjs             # arma datos/tecnicos.json y datos/fichas/<año>.json
```

Las descargas quedan en `.cache/` (fuera de git). `scripts/pedir.mjs` pide de a una página cada 1,2 segundos: más rápido, el servidor contesta 429.
