# Dirección visual del juego

**Manda sobre todo lo que se mueve o se ve en pantalla: animaciones, efectos, cartas en 3D, módulos y portada.** Decisión de Willy del 2026-12-21. Si otro archivo dice algo distinto sobre estos temas, vale este.

No gobierna las ilustraciones de los personajes. Para eso sigue mandando `estilo_visual_aprobado.md`.

## 1. Qué buscamos

Calidad de videojuego actual: luz que tiñe lo que toca, humo, chispas, metal con relieve, profundidad y movimiento con peso. Una animación hecha solo con emojis, destellos dibujados o giros planos no alcanza.

La primera implementación aprobada es la carta en 3D, probada en dos páginas: siete escenas de muestra y, después, la apertura con pistas más la conversión. El código de la segunda es la base de lo que entra al juego.

## 2. Qué animación va en cada momento

| Momento | Qué pasa | Regla |
|---|---|---|
| Abrir una carta | **La apertura común.** La carta cerrada suelta luz y pistas hasta que se la adivina, y ahí gira y estalla. | La usan bronce y plata. Cambian el color de la luz, el marco y la ilustración. |
| Conseguir una dorada | **Una entrada propia, sacada de su mito.** Al decir quién es en el último hilo, o al recibirla de regalo en un minijuego, la pantalla pasa al mundo de ese personaje y la carta llega desde ahí. | Solo dorados. La carta llega tapada y se descubre recién al final. Dura entre 7 y 8 segundos y un toque la saltea. Detalle en 2 bis. |
| Convertir a plata u oro | **Las de plata, una sola conversión:** la carta se apaga, el metal trepa por el marco y estalla. **Las doradas, en su propio mundo** (ver 2 bis). | Se dispara al completar la historia de un plateado o un dorado, en el momento y en el mismo juego que encendió el último capítulo (`festejo.js`, Willy 2026-12-22). El metal ganado no se pierde si la carta suma capítulos. |
| Completar una de bronce | **Un cierre corto** (ver 2 ter). La luz sube por el marco y estalla en el lugar del personaje. | Unos tres segundos. No cambia de metal. Sin 3D queda solo el sello. |
| Arcoíris | La misma conversión, con el metal en arcoíris. | Solo en partida Difícil, y solo con la **historia completa y leída**. Es el último escalón. |
| Leer un capítulo | Marca de leído, sin ceremonia. | La marca y la galería de obras aparecen al leer lo ganado hasta el momento. |
| Abrir un sobre en el Oráculo | El sobre flota delante del fuego, se rasga de lado a lado con luz y chispas, y lo de adentro sale volando a su lugar. | Dura unos 2 segundos. Lo que salió ya quedó guardado antes de empezar. |
| Elegir una carta en el Oráculo | Las cartas cerradas y los hilos flotan alrededor del fuego sagrado. La carta elegida va al centro y lo demás se apaga. | Siempre muestran el dorso: nada delata al personaje. |
| Ganar un hilo | El tapiz crece en el telar, con una línea de luz en el borde que se teje, y donde estaba la pregunta aparece la pista ganada. | Antes del último hilo nunca se ve la cara. La tela va teñida de su metal. |
| Mirar una carta en la Colección | La carta flota en una vitrina, sigue al dedo y se da vuelta. | Lleva el metal que ganó. Con la historia completa queda **viva**, en el lugar de su personaje (ver 2 ter). |
| Trazar en El Cielo | Las estrellas se unen con luz y, al terminar, aparece la figura sobre el cielo. | El cielo está vivo desde el principio. |
| Recorrer un viaje en El Mapa | El Mediterráneo en relieve, con el mar en movimiento. Un haz de luz marca la próxima parada. | La geografía es real: la forma de las costas no se inventa. |
| Encontrar un par en Espejo de los Mundos | Las dos cartas bajan y quedan enfrentadas sobre el agua que separa Grecia del norte. Al nombrar la idea que comparten, se cierran como un libro, estallan y se abren unidas. | El agua está viva detrás del tablero. Un par equivocado solo la agita. |
| Poner una escena en su lugar en Ordená el Mito | La ilustración del protagonista está detrás, apagada, y la pintura la recorre un poco más. | En Difícil solo cambia al confirmar, para no delatar qué escena quedó bien. |
| Completar un mito en Ordená | La luz recorre las escenas en el orden de la historia, la ilustración estalla en color y el personaje se adelanta. | El nombre del capítulo aparece grande antes del texto. |
| La portada | Cielo de noche sobre un mar de nubes, con una isla por módulo, en dos grupos: islas cercanas e islas lejanas. Se pasa de uno a otro deslizando el dedo o con los botones de abajo, y la cámara viaja sobre el mar. El fondo acompaña la inclinación del celular. Al tocar una isla, la cámara vuela hacia ella y se abre el módulo. | Cada isla se enciende con el progreso real. Un haz de luz marca la próxima aventura. Un módulo sin nada publicado se ve en gris y con andamios. |

**Orden de los marcos.** Bronce al descubrirla, plata u oro al completar la historia según su tier, arcoíris al completarla y leerla. Un personaje normal completo lleva su sello y pasa de bronce a arcoíris.

**Color de la luz por mitología**, en el modo Difícil: dorada para griega, hielo para nórdica, cobre para romana, turquesa para egipcia, rosa de loto para hindú y verde jade para azteca. Al estallar toma el color propio de la carta. Una mitología nueva define su luz y su marco antes de entrar.

## 2 bis. Las entradas de los dorados

Pedido de Willy (2026-12-22): que cada dorado tenga una animación especial, como la de Thor con truenos. **El marco sigue siendo de bronce**: el oro se gana al completar la historia.

**La carta se descubre al final, siempre** (Willy, 2026-12-22: «que las cartas se descubran al final de la animación, todas tienen que tener un poco más de suspenso y espectacularidad»). El cierre es común a todas:

1. La carta llega **tapada** por un velo de luz del color del personaje, sin ilustración ni nombre.
2. **Suspenso, dos segundos.** El mundo se oscurece, la cámara se acerca y la carta late tres veces. Desde el segundo latido se adivina la silueta.
3. La carta gira, el velo se rasga desde el centro y **estalla la luz**: ahí se la ve por primera vez.
4. Va a su lugar y aparecen el nombre y los botones.

Ninguna escena puede mostrar la ilustración, el nombre ni una figura que sea el personaje antes del paso 3. En el código, `Tc` es cuando la carta llega y `Tr` cuando se descubre (`Tr = Tc + ESPERA`, en `doradas.js`). Lo que festeja, como pétalos, plumas y hojas, sale en `Tr`.

**Cuando una dorada completa su historia** vuelve su mundo y ahí se vuelve de oro (Willy, 2026-12-22). **No repite la entrada**: arranca con la carta de bronce ya puesta, a la vista, y su mundo alrededor; el oro trepa por el marco, la carta gira, estalla y queda dorada. Dura unos cinco segundos. Es común a todas (`remateOro` en `doradas.js`, desde `this.desde`), así que una dorada nueva la tiene sin hacer nada. Dos suman un detalle propio: a Hera se le doran las plumas y se pliegan detrás de la carta, y a Thor cada rayo le dora el marco. Para agregar otro, la escena usa `s.funde`, que va de 0 a 1 y vuelve.

| Personaje | Qué se ve |
|---|---|
| Zeus | Su águila cruza las nubes y varios rayos caen en el mismo punto. |
| Atenea | Una grieta de luz se abre, y atrás de la carta aparece un escudo con hojas de olivo. |
| Teseo | El laberinto en el piso y el hilo que encuentra el camino al centro. |
| Heracles | Doce fuegos, uno por trabajo, y la carta cae con todo su peso. |
| Odiseo | Su nave navega de noche hasta que amanece. |
| Perseo | Los ojos de Medusa, la carta hecha piedra y el escudo que devuelve la luz. |
| Hera | Los cien ojos de Argos se abren en la oscuridad y vuelan a formar la cola del pavo real. |
| Apolo | Una lira de luz suena cuerda por cuerda y, con el acorde, sale el sol. |
| Aquiles | El escudo de cinco anillos que forja Hefesto (Ilíada, canto 18). |
| Jasón (hoy de plata) | Las rocas que chocan, la paloma y la carta que pasa justo. |
| Poseidón | La carta sube del mar entre cintas de agua. |
| Hades | Un portal del que salen fragmentos que se arman. |
| Thor | La tormenta: la carta cae con el rayo y parte el piso. |
| Odín | Sus dos cuervos, las runas y la aurora. |
| Loki | Cinco cartas iguales que se mezclan; cuatro eran humo. |
| Freya | El collar Brisingamen se enciende piedra por piedra, se abre su capa de plumas de halcón y aparecen sus dos gatos. |
| Sigurd | El ojo del dragón se abre y busca, sube la espada Gram y el ojo se deshace en oro. |
| Ra | La barca solar y el amanecer. |
| Osiris | Catorce pedazos que se juntan y lotos que se abren. |
| Isis | Dos alas que cubren la carta y se despliegan. |
| Horus | El halcón y el ojo que se dibuja en luz. |
| Vishnu | El disco y el loto que se abre sobre el mar de leche. |
| Shiva | El Ganges cae sobre la carta y sale en siete corrientes (Ramayana, Bala Kanda). |
| Krishna | El monte Govárdhana levantado como paraguas contra la lluvia. |
| Rama | El arco de Shiva que se tensa y se parte. |
| Durga | Ocho luces de ocho dioses se juntan en una sola, y queda alrededor lo que cada uno le dio. |
| Ganesha | Una puerta cerrada con piedras en el camino: una luz da siete vueltas, las piedras ruedan y la puerta se abre. |
| Quetzalcóatl | La serpiente emplumada sube del agua hacia la estrella de la mañana. |
| Huitzilopochtli | La bolita de plumas, la serpiente de fuego y los colibríes. |
| Tezcatlipoca | El espejo de obsidiana que humea. |
| Tláloc | Cuatro vasijas se rompen una por una con truenos y agua, aparece su cara de anteojeras y colmillos, y todo se pone verde. |
| Eneas | Troya arde en el horizonte, una estrella marca el camino (Eneida, libro II) y la flota avanza hasta el amanecer. |
| Rómulo y Remo | La loba con dos luces, el surco que se dibuja en el piso (Plutarco, *Rómulo*) y los doce buitres (Tito Livio, libro I). |
| Sibila de Cumas (hoy de plata) | Los versos se escriben en las hojas, entra la brisa y las hojas vuelan hasta formar la carta (Eneida, libro III). |

**Las formas de la escena son interpretación; el episodio sale del mito y de los capítulos del personaje.** Que la carta se arme con las hojas de la Sibila, por ejemplo, es nuestro: en la Eneida las hojas quedan desordenadas.

Jasón y la Sibila pasaron a plata y usan la apertura común. Sus escenas quedan guardadas: si alguno vuelve a oro, se usan solas.

**Sumar un dorado nuevo:** su escena va en `modulos/carta3d/doradas-<mitología>.js`, sobre la clase `Dorada` de `doradas.js`, y se anota en la lista del final del archivo. Las piezas (rayos, rocas, aves, alas, hojas, serpientes, trazos de luz, cielos y pisos) están en `efectos-dorados.js`. Un dorado sin escena usa la apertura común, así que nunca queda sin abrir. Lo mismo pasa si el equipo no tiene 3D, si está activado "reducir movimiento" o si la escena falla.

**Relámpagos:** el cielo se ilumina una vez por rayo y se apaga parejo. Nunca titila.

## 2 ter. La carta completa queda viva

Pedido de Willy (2026-12-22). Una carta con **todos** sus capítulos encendidos, al abrirla en la Colección, ya no flota en la vitrina común: tiene atrás un lugar que se mueve. Al darla vuelta, el lugar se atenúa para que se lean los datos.

- Si una carta ya completa suma capítulos, deja de estar viva hasta encenderlos (Willy, 2026-12-22). El metal ganado sí se conserva.
- **Las doradas** usan el mundo de su entrada (2 bis), sin repetir la animación.
- **Las de plata y bronce** combinan un lugar y algo que cae o flota: el bosque con hojas de laurel de Dafne, la nieve de Skadi, el cielo con plumas de Pegaso. Son 18 lugares, en `modulos/carta3d/lugares.js`, y la tabla `DE` dice cuál lleva cada personaje. **Una carta nueva de plata o bronce necesita su renglón en `DE`**; si falta, sale una noche con destellos. Es ambientación, no un dato del mito: el lugar sale de su ilustración o de su historia.
- **El cierre de las de bronce** usa ese mismo lugar y no cambia el metal.
- La luz que da sobre el marco es casi blanca, para que el bronce y la plata no se tiñan.
- Con movimiento reducido, sin 3D o en un equipo que ya bajó al mínimo de calidad, la carta se ve en la vitrina común.


## 3. Las pistas son el desafío

En el modo Fácil del Oráculo la carta empieza con **una sola pista**. Cada fallo suelta la siguiente, en este orden (corrección de Willy después de probarlo en el celular, 2026-12-21):

1. Algo de su historia, amplio. Está desde el principio.
2. Algo de su historia que casi lo dice.
3. Una mitología de la que **no** es.
4. La silueta.

- Los cinco nombres están desde el principio y se puede contestar en cualquier momento. Las pistas no caen por tiempo ni hay botón para pedirlas.
- Las dos primeras están en `pistas_historia` de `personajes.json`. No nombran al personaje ni su mitología. La tercera la arma el juego, y elige una que descarte alguno de los nombres que quedan.
- Hasta que se adivina, la luz de la carta es violeta para todas: el color de la mitología la delataría.
- No hay cuenta regresiva ni apuro: la carta espera.
- Errar apaga ese nombre. Nunca bloquea ni saca la carta.
- Los nombres de relleno salen de personajes sin descubrir. Dos son de otra mitología, para que la tercera pista sirva.
- Qué sale del sobre es azar. En qué orden adivinarlo lo elige la jugadora.

El modo Difícil del Oráculo conserva su desafío de comparación de cualidades. El último hilo de un tapiz se resuelve igual que una carta. En plata termina con la apertura común y en oro, con la entrada propia del personaje (2 bis).

**Preguntas de los hilos:** ni la pregunta ni sus opciones nombran al personaje de la carta. Se habla de "este héroe", "esta diosa" o "su martillo".

**Textos que se lean.** En la placa de la carta va solo el nombre, claro sobre fondo oscuro y lo más grande que entre. El título del personaje y las pistas van como texto común de la pantalla, nunca dibujados dentro de la carta. Mínimo 16 px.

## 4. Con qué se hace

- **Three.js** (dibuja en 3D) y **GSAP** (ordena los tiempos de cada movimiento). Van guardadas en `lib/`, sin internet y sin paso de armado.
- El código de la carta vive en `modulos/carta3d/` y lo comparten todos los módulos. Antes de escribir un efecto nuevo, usar o ampliar los que ya están ahí.
- Cada personaje suma dos archivos en `imagenes/carta3d/`: el fondo sin el personaje y las capas de recorte y profundidad. Salen de su ilustración con `herramientas/capas_carta3d.py`. **Si cambia la ilustración, hay que volver a generarlos.**
- Un módulo con una escena siempre viva detrás de la pantalla usa `vivir()` de `base.js`: ya resuelve el ahorro de batería, la calidad que baja sola y el corte del 3D. Ejemplos: `mundos.js` (Espejo), `cuadro.js` (Ordená) y `portada.js`.
- **Los lugares de piedra se preparan de antemano, igual que las islas** (Willy, 2026-12-23: "seguí con las otras"). El templo del Oráculo, la sala de la Balanza de Maat, la cámara de las Reliquias y el trono del Mictlán se modelan enteros en `herramientas/islas/lugar.py`; los lugares de La Encrucijada, en `isla.py`; y lo que se repite o se mueve (las losas y laderas del Mictlán, Lanka y la costa del Puente de Rama), en `piezas.py`. El juego los carga de `imagenes/lugares/` (`traeLugar` y `Relevo`, en `islas-listas.js`). La escena espera el lugar listo hasta dos segundos y medio; si no llega, muestra la versión simple. El fuego, el humo, la balanza y las cartas los sigue dibujando el juego. Las piedras del puente, el empedrado y el pasto usan dibujos que se repiten sin que se note (`piedra.py`), porque su forma cambia en cada partida. Los signos de la sala egipcia y los relieves del Mictlán son decorativos, no dicen nada. Si se mueve una cámara, revisar el `README.md` del taller.
- Los lugares de la portada se construyen con formas simples (`formas.js`). Con esas formas, el taller de `herramientas/islas/` modela cada isla en Blender (piedra con juntas, tejas, pasto, cipreses) y le calcula de antemano las sombras y la luz; el juego la carga de `imagenes/islas/` (`islas-listas.js`). Así se ve mejor **y** cuesta menos, sea cual sea la resolución del equipo. Lo que se mueve (el barco, el agua, las tablillas) lo sigue dibujando el juego. Si cambia una isla, hay que volver a prepararla; si le faltan los archivos, se ve la versión simple. Un módulo nuevo suma su isla en `islas-lejanas.js` (hasta seis por grupo). Una nave griega lleva casco largo, espolón y ojo en la proa, nunca escudos en la borda ni vela a rayas, que son vikingos.
- El cielo de la portada se dibuja más chico que la pantalla, porque las nubes son suaves y es lo más caro; las estrellas y la luna van encima, a tamaño completo. Para hacer lo mismo en otra escena: `M.aparte = true` y, en el `userData` del fondo, `pleno` (cuánto se achica) y `encima` (lo que va nítido).
- El relieve de la piedra sale de una textura con la pendiente ya calculada (`conPendiente`, en `motor.js`). No medirlo comparando puntos vecinos de la pantalla (`dFdx`): en una pantalla común se ve en cuadraditos.
- Todo archivo nuevo entra en la precarga de `sw.js`, porque el juego tiene que andar sin conexión.

## 5. Límites que no se negocian

1. **60 cuadros por segundo como piso** en un celular común, con la calidad completa. El juego mide cada equipo (`Ritmo`, en `motor.js`) y solo el que no llega baja, en este orden:
   - la resolución de la escena;
   - el **modo liviano**: 30 cuadros parejos, el fondo dibujado aparte y más chico y la mitad del humo. Los bordes siguen alisados y, si la escena se dibuja más chica que la pantalla, el último paso la afila al agrandarla. La resolución se busca sola en cada pantalla: sube mientras al equipo le sobra y, si un escalón no entra, vuelve al anterior;
   - las imágenes fijas, si ni así llega.

   **Al que le sobra se le sube** (Willy, 2026-12-22): la escena se dibuja con más puntos que los de siempre (`extra`, hasta el doble en una pantalla común y hasta los propios en una fina), de a un escalón y con la escena en calma. Se compara con lo que tardaba antes: si pierde cuadros, vuelve al escalón anterior y ese día no insiste. Una pantalla de 120 cuadros no baja a 60 por esto. Vale para todas las pantallas: las de fondo, que andan a la mitad de los cuadros, se dibujan a todos mientras buscan hasta dónde subir, y después vuelven a su paso. Los equipos de 4 GB o menos no suben. Para probarlo: `{"fijo":true,"calidad":1,"extra":1.5}`.
   **Rayas y puntos rotos**: en el borde de un haz o un cartel el valor se pasa apenas de su límite, y una potencia de un número negativo deja un punto roto que el brillo agranda hasta hacer una raya de luz. Por eso `RUIDO` trae su propia `pow`, que lo evita: todo sombreador que use potencias tiene que incluirlo. Los titileos (`sin`) nunca bajan de cero, o dejan puntos negros.

   Salvo en modo liviano, el fondo de cada carta sale de la ilustración original lejos del personaje, y del archivo `-fondo.webp` solo en el hueco que él tapa. El reflejo del marco se frena antes de quemarse (`metalCarta`, en `carta.js`), en todos los equipos.

   Se recuerda en el dispositivo (`mitos-equipo`, fuera de la partida) por pantalla, y cada día vuelve a probar desde ahí para arriba. Si una escena pasa a costar bastante menos o más, subir `EDICION` en `motor.js`: todos se miden de nuevo. En una escena nueva: `M.liviano` dice si el equipo es lento, `alLiviano()` se llama cuando pasa a serlo, `userData.fondo` marca la malla que cubre toda la pantalla y dice cuánto se achica, y la clase `equipo-lento` en `<html>` saca adornos de CSS. Para probar un modo: `localStorage.setItem("mitos-equipo", '{"fijo":true,"calidad":0.7,"liviano":true}')`.
2. **Sin conexión funciona igual.**
3. **Si el dispositivo no puede con el 3D**, sale la ceremonia anterior en CSS. Nadie se queda sin su carta por un efecto.
4. **Con "reducir movimiento" activado** se muestra el resultado sin giros, temblores ni destellos.
5. Un toque salta al final de cualquier animación.
6. Sin timers de presión, sin rachas y sin castigo por errar. Un efecto nunca decide el acceso a contenido.
7. Nada de texto en inglés, y nada que tape el rostro, el nombre o la pista que hay que leer.
8. No realizar giros rápidos de pantalla completa ni destellos repetidos. Un solo destello por estallido.

## 6. Cómo sigue el resto del juego

Los cuatro pasos están hechos. Los botones, las ventanas y los textos de todas las pantallas siguen `lenguaje_visual.md`.

1. Oráculo y Colección: apertura con pistas, conversión y arcoíris.
2. Espejo de los Mundos y Ordená el Mito.
3. Portada.
4. El Cielo de los Mitos y El Mapa del Héroe.

Un módulo nuevo nace con las dos cosas: su escena viva detrás y las piezas de `lenguaje_visual.md` adelante.

## 7. Quién hace qué

Todo se genera en Claude, salvo las **ilustraciones de los personajes**, que se producen aparte y entran al repo ya aprobadas (`seguimiento_personajes.md`).

## 8. Qué reemplaza

- La regla de no usar librerías.
- "Animaciones suaves" como techo visual en `spec_funcional.md`. Sigue valiendo para lo cotidiano (botones, paneles), no para abrir o convertir cartas.
- Los mockups de `mockups visuales/` en lo que hace a animaciones y ceremonias. Quedan como historial.
- El arcoíris con los capítulos ganados hasta el momento.
- La pista única del modo Fácil.
- La portada como constelación de íconos. Queda solo para el dispositivo que no puede con el 3D.
- Los íconos en emoji de las escenas de Ordená el Mito. El campo `icono` sigue en los datos, pero no se muestra.
