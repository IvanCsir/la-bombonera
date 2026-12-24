# la-bombonera

La Bombonera partido por partido (HTML + JS, sin build). Se sirve la carpeta con cualquier servidor estático.

- `index.html` y `css/portada.css`: la portada (`css/estilo.css` es lo común a todas las páginas). `js/cielo.js` maneja la primera pantalla: arriba va la Bombonera desde el campo con la luz que hay en ese momento en La Boca: `js/hora.js` calcula la salida y la puesta del sol y elige entre ocho fotos (`fotos/portada/`), mezclando dos en los cambios. La barra de la hora la cambia a mano, y el título pasa por detrás de las tribunas porque la foto se repite encima recortada con `fotos/portada/recorte-*.webp`. `js/papelitos.js` son los papelitos y `js/farolas.js`, el resplandor de las farolas cuando no hay sol. `index.html?hora=19.5` muestra otra hora. «Entrar a la cancha» abre `estadio.html?luz=<luz>#campo` con el mismo encuadre.
  - Las fotos salen del modelo 3D: si cambia el estadio o lo que dice el cartel (`pantalla()`, en `js/bombonera/palcos.js`: el último Boca-River en la Bombonera, escrito a mano), hay que rehacerlas con `scripts/portada/tomas.js` (los pasos están ahí). Las ocho luces son `HORAS`, en `js/bombonera/main.js`. El mismo archivo rehace los recortes (`recortes()`).
  - `js/portada.js`: el mapa, con una butaca por partido oficial en la Bombonera en orden desde 1940, su línea de tiempo y sus filtros, y el balance contra cada rival. `js/hoy.js`: las entradas de los juegos, con lo ya jugado y la racha. `js/mesa.js`: las figuritas que se arrastran. `js/percha.js`: las camisetas titulares, con la tela en 3D al pedirla. `js/historia.js`: el año que rueda al leer las canchas anteriores y la obra, que están escritas en `index.html`.
- `estadio.html`, `css/estadio.css`, `js/bombonera/`: la Bombonera en 3D (Three.js 0.170 en `vendor/`). `estadio.html#doce`, `#platea`, `#tercera`, `#palcos`, `#sur`, `#campo`, `#brandsen`, `#iberlucea` o `#vias` abren directo en ese lugar; por dentro, `#hall`, `#recepcion`, `#paseo`, `#bares`, `#museo`, `#copas`, `#historia`, `#campeonas`, `#auditorio`, `#canchita`, `#pasillo`, `#vestuario`, `#tecnico`, `#prensa`, `#tunel`, `#banco` y `#salida`.
- En pantallas chicas, los controles del estadio (hora, gente, lugares) se mudan al panel «Opciones»: lo hace el script al pie de `estadio.html`.
- `js/bombonera/andar.js` y `suelo.js`: moverse por la Bombonera en 3D. `suelo.js` arma un índice con los triángulos de todo el modelo y dice dónde se pisa y qué frena, así que lo que se agrega al modelo ya se puede caminar; los objetos repetidos (`InstancedMesh`) solo frenan si llevan `userData.choca`, y butacas, muebles y postes se atraviesan. `andar.js` tiene los controles: W A S D o flechas, Shift para correr, E y Q para subir y bajar, F para cruzar una reja y V para volar, o el mando en pantalla. Pasar de una bandeja a otra, a los palcos o a la calle es un salto: esas escaleras no están modeladas.
  - `planta.js`: la planta (contorno de OpenStreetMap), el corte de las tres bandejas y las utilidades. Cambiar una altura o una cantidad de filas ahí mueve escalones, butacas y gente.
  - `tribunas.js`, `palcos.js`, `campo.js`, `barrio.js`, `gente.js` arman cada parte; `main.js`, la luz, la cámara y los controles.
  - `cuadras.js`: las casas de Brandsen y Del Valle Iberlucea frente al estadio, una ficha por casa (color, pisos, puertas, balcones), anotadas mirando la calle. Los dibujos son propios: no hay fotos ni texturas de Google.
  - `obra.js`: levanta paredes con huecos reales, ventanas, puertas, balcones y cornisas; la usan las casas, los palcos y la fachada. `arboles.js`: dos especies con ramas y hojas, y una versión liviana para los lejanos.
  - `plano.js`: dónde cae cada ambiente de adentro respecto de las tribunas y la fachada. `interior.js`: la clase `Ambiente` (cuartos, escalones, barandas, carteles, muebles) y su iluminación propia, de hasta 14 luces por ambiente, sin el sol de afuera. `adentro.js`: hall, recepción, paseo, patio de comidas y salida. `vestuarios.js`: el subsuelo, el túnel, los bancos de suplentes y los palcos a nivel del campo que siguen a los costados (`BANCOS` y `BAJOS` en `planta.js`). `museo.js`: el museo (cuadros, copas, pasillo de la historia, camisetas campeonas), el auditorio y la canchita bajo la tribuna. `copas.js`: las copas modeladas y los dibujos de pantallas y murales. `estatuas.js`: las estatuas de los doce ídolos, con su pose y su chapa (`escultor.js` les da la forma). `ropero.js`: los marcos y las camisetas, que salen de la sección Camisetas (`fotos/camisetas/*-chica.webp` en los cuadros; los moldes y la estampa, en los maniquíes) y se bajan recién al entrar al museo o a una sala cercana. `laminas.js`: los afiches y paños de las paredes.
  - `pasto.js`: las briznas que rodean a quien está parado en el campo; no se dibujan desde las tribunas. `alrededores.js`: lo que está pegado al estadio (galpones, piletas, cancha auxiliar, lote del techo azul), con colores de una foto aérea. `lejos.js`: lo que se ve desde el aire (Riachuelo, puentes, Transbordador, puerto, tanques, río). Los contenedores, las grúas, los barcos, las casas de relleno y las alturas sin dato son inventados.
  - Las escaleras al subsuelo atraviesan el piso: los huecos están en `HOYOS` (`planta.js`) y `materia.js` los recorta en todos los pisos.
  - Los interiores se hicieron mirando recorridos filmados. La distribución, las medidas, los murales y los afiches son inventados: no usar marcas de auspiciantes ni cuadros de los videos.
  - `materia.js`: manchas, chorreaduras y grano de los materiales, calculados por posición. `foto.js`: sombras de contacto, contraste y color final. Si el equipo no llega, `main.js` baja la resolución y después apaga esas sombras.
  - Alturas y filas son aproximadas, a partir de fotos.
- `camisetas.html`, `css/camisetas.css`, `js/camisetas.js`: las 136 camisetas, de 1905 a hoy, con filtros por tipo. `camisetas.html#titular-1981` abre directo esa ficha, con la tela en 3D para girarla.
  - `js/camisetas/catalogo.js`: una ficha por camiseta (año, tipo, molde, tela, auspiciante, nota) y su dibujo, en centímetros. `estampa.js` lo pinta sobre el molde; `tela.js` lo ilumina, sumando de a una luz con sombra por muestra.
  - `js/camisetas/moldes.js`: los cortes y los cuellos. `node scripts/camisetas/coser.mjs [molde…]` los cose y simula la caída de la tela sobre un maniquí; deja `datos/camisetas/<molde>.bin.gz`. Unos 40 segundos por molde.
  - Al tocar un dibujo hay que rehacer su imagen: `node scripts/camisetas/taller.mjs` y abrir `http://localhost:8147/scripts/camisetas/taller.html?solo=<id>` (sin `solo`, las rehace todas en un minuto y medio). Guarda `fotos/camisetas/<id>.webp` y `<id>-chica.webp`.
  - Los datos salen de Wikipedia y de la lista de Football Kit Archive, con crédito al pie. Son recreaciones: las anteriores a 1977 llevan el cartel "Reconstruida" y la que todavía no se presentó, "Filtrada". Faltan las de arquero y las de entrenamiento.
- `js/atras.js`: volver atrás, en todas las páginas. Con una ventana (`<dialog>`) abierta, el botón o el gesto de atrás del celular la cierra en vez de salir de la página; anda solo con cualquier `showModal()`. Si algo cambia el historial justo después de cerrar una ventana, va adentro de `alQuedar()`. También maneja el enlace de arriba (`a.atras`), que vuelve a la página de la que se vino, donde se la dejó.
- Los juegos: uno de cada uno por día, igual para todos, que cambia a las 0 h de Argentina (`js/dia.js`). Cada página tiene su `css/` y su `js/` con el mismo nombre, y con `?practica` sortea otro sin reloj ni ranking. La partida y la racha se guardan en el navegador.
  - `quien.html`, ¿Quién es?: un jugador, seis intentos de 45 segundos. `js/mosaico.js` dibuja la foto como butacas (o una silueta, si falta).
  - `anio.html`, ¿De qué año es?: cuatro jugadores que coincidieron un solo año, un minuto. Acertar da 10 puntos y errar por poco también suma.
  - `grilla.html`, La grilla: nueve casilleros con dos pistas, nueve intentos y tres minutos. Cuantos menos cumplen, más vale.
  - `copa.html`, La Copa: once sorteos de un año, un jugador de cada plantel, que se ubica en la cancha, y una Libertadores de 32 equipos desde los 16avos, a ida y vuelta y con final única. `js/copa-motor.js` es la simulación, sin pantalla: el mismo equipo el mismo día da siempre lo mismo. Los puestos de la cancha y dónde puede ir cada jugador están en `PUESTOS`, ahí mismo; los de cada uno, en `datos/puestos.json`, que se genera con `node scripts/generar-puestos.mjs` y después `generar-juegos.mjs`: salen de lo que escribe la fuente y, si dice sólo «Delantero» o «Volante», del lugar que ocupó en las formaciones (`bajar-formaciones.mjs`). `datos/puestos-copa.csv` corrige a mano. Los escudos de los rivales están listados en `datos/escudos.csv` y los baja `bajar-escudos.mjs`. `?practica` es el modo libre, con la fuerza de los jugadores a la vista. Al terminar, `js/flyer.js` dibuja en un canvas la imagen para las redes (1080 x 1920). `fotos/trofeos/copa-libertadores.png` la pasó el dueño del sitio y no se sabe el autor.
  - Lo común está en `js/base.js`, `js/buscador.js`, `js/reloj.js`, `js/final.js` (cierre y compartir), `js/ranking.js` y `css/juegos.css`.
- `album.html`, `css/album.css`, `js/album.js`: el álbum de figuritas, de 1908 a hoy, con el equipo y los jugadores de cada año (sólo los que tienen foto) (`album.html#1981`; `#1981-2` es su segunda hoja). Sin `#` se ve el puesto (álbum, sobres, mis figuritas y cambios, sobre las fotos de `fotos/portada/`); con `#`, el libro a pantalla completa. Cada hoja lleva 4 columnas por 3 filas, o 3 por 4 con la pantalla parada, donde se ve una hoja por vez; lo que no entra pasa a otra. Van siempre llenas: `js/album-hojas.js` agranda las figuritas que haga falta. El número grande que cruza las hojas lleva adentro una foto de cada década (`fotos/hojas/`, de Wikimedia Commons, con sus autores en `creditos.html`; qué foto va en cada época está en `css/album.css`). Dos sobres de doce por día, al azar entre todas las figuritas del álbum; se juntan hasta seis, y tres repetidas se cambian por una que falte. Para juntar hay que entrar con Google o con X; sin cuenta sólo se miran las hojas. Lo que tiene cada uno, el sorteo de los sobres, el canje y los cambios están en Supabase (`supabase/album.sql`); lo que quedó en el navegador de cuando no pedía cuenta (`bombonera.album`) pasa una vez, sin las repetidas.
  - `js/cambios.js`: los cambios entre personas. Se ofrece una repetida por una, varias o cualquiera que falte; al publicarla, el servidor busca el pedido más viejo que sirva a los dos y hace el cambio, o la deja esperando.
  - Si cambia `datos/album.json`, correr `node scripts/generar-catalogo.mjs` y ejecutar `supabase/figuritas.sql` en Supabase: es la lista de las que se sortean.
  - `datos/album-anios.json`: título, texto y campeonatos de cada año, escritos a mano a partir de las campañas de Historia de Boca. Los títulos son claves de `torneos`. Al empezar un año hay que agregarle su entrada.
  - `node scripts/bajar-fotos-album.mjs` baja las fotos de equipos y partidos (nueve minutos de cero) y `node scripts/generar-album.mjs` arma `datos/album.json` y `fotos/album/`; qué foto va en cada año lo decide `scripts/album-fotos.mjs`. La clave de una figurita es el año y lo que muestra (`1981-j345`): si se cambia, quien la tenía la pierde.
  - La hoja de trofeos internacionales (`album.html#trofeos`) sale de `datos/album-trofeos.json`, a mano: qué foto lleva cada copa (`fotos/trofeos/`), con autor y licencia (las de 1989 a 1993 las pasó el dueño del sitio y no se sabe el autor). Ahí también van los créditos de las fotos de jugadores que no son de Historia de Boca.
  - Para sumar la foto de un jugador: guardarla como `fotos/jugadores/<id>.jpg`, anotar su crédito y correr `generar-jugadores.mjs` y `generar-album.mjs`. Recién ahí entra al álbum.
- `datos/quien.json`: los jugadores y el orden de los días de ¿Quién es? Se genera con `node scripts/generar-quien.mjs`, que sólo agrega jugadores al final: no borrarlo, porque cambiaría el jugador del día.
- `datos/anio.json`, `datos/grilla.json` y `datos/copa.json`: los otros tres juegos. Se generan con `node scripts/generar-juegos.mjs`, después de `generar-quien.mjs`. Hay 1460 días sorteados y al correrlo de nuevo se respetan: no borrar `anio.json` ni `grilla.json`.
- `supabase/juegos.sql`: las tablas y funciones del ranking (ver abajo).
- `datos/barrio.json`: calles, vías y edificios de alrededor, de OpenStreetMap (ODbL, con crédito en la página). Se genera con `node scripts/generar-barrio.mjs`. `datos/lejos.json`: lo mismo hasta el río, simplificado, con `node scripts/generar-lejos.mjs`; las torres que el mapa no mide están en `TORRES`, medidas sobre una foto aérea.
- `datos/partidos.json`: partidos oficiales, generado. Cada fila sigue el orden de `campos`; `cancha` es un índice de `canchas` y `torneo` una clave de `torneos`.
- `datos/planteles.json`: por torneo, quién jugó, con dorsal, partidos, goles y suplencias. `datos/jugadores.json`: nacimiento, debut, puesto, foto.
- `fotos/escudo.svg`: el escudo de Boca, redibujado en vectores sobre una imagen de 400 px. Los escudos de la Bombonera en 3D salen de ese archivo: `escudo()`, `shield` y `parche()` en `interior.js`. Los de la pantalla son otros dos: `fotos/pantalla/boca.webp` y `river.webp`; `torneo.svg` es el logo de la Liga Profesional desde 2026, redibujado en vectores.
- `fotos/` (el resto): Wikimedia Commons. Autor y licencia de cada una en `creditos.html`. `fotos/jugadores/<id>.jpg` se bajaron de Historia de Boca, que no es su autor: van sin crédito. `fotos/album/` (equipos y partidos) también salen de ese sitio, con el mismo permiso; varias tienen su marca de agua, que no hay que borrar ni recortar.

## Ranking

Para figurar hay que iniciar sesión con Google o con X; jugar y mirar los rankings puede cualquiera. Está en Supabase: **los dos ingresos se activan en su panel, con los pasos de [supabase/README.md](supabase/README.md)**. La URL y la clave publicable (es pública por diseño) están en `js/cuenta.js`, que maneja la sesión; `js/ranking.js` manda los resultados y dibuja la tabla, que se abre desde cada juego y desde la portada (ahí, además, están a la vista los cinco primeros de la semana). `privacidad.html` cuenta qué se guarda: si cambia lo que se guarda, cambia esa página. El pie es el mismo en todas las páginas, corto; las fuentes y los créditos van en `creditos.html`, con un ancla por sección.

- `supabase/juegos.sql` es la base entera, ya aplicada: un cambio va en una migración nueva y también en ese archivo.
- `jugadores` (la cuenta, con el nombre y la foto que se ven) y `resultados` (uno por jugador, juego y día; vale el primero). Las tablas están cerradas: sólo se entra por funciones, y las de escribir exigen una cuenta de Google o de X.
- El nombre no se elige: con X es el @usuario, y con Google el nombre y la inicial del apellido. Los toma el servidor de la cuenta y se actualizan cada vez que alguien entra. Un nombre con insultos se ve como «Hincha», sin foto; para ocultar a alguien a mano, ver [supabase/README.md](supabase/README.md).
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
