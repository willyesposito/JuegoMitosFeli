# ROADMAP — Mundo de Mitos

> Este archivo es el seguimiento vivo: qué está en vivo, qué está a medias, y qué ideas están abiertas esperando decisión.
>
> El detalle mecánico de cada ola (fuentes de capítulos, presupuesto, recetas por tier) vive en `Documentacion/olas_y_fuentes_de_capitulos.md` y **gana sobre este archivo donde haya conflicto**. Acá va el estado y las ideas.
>
> **Regla:** cada vez que algo sale en vivo, repasar la sección 4 (Ideas abiertas) y actualizar lo que ese cambio haya resuelto, invalidado o habilitado, en el mismo commit.

---

## 1. Estado por ola

| Ola | Alcance | Estado |
|---|---|---|
| **1** | Hub · Perfiles (5 slots) · Colección · Oráculo (fácil + difícil) · El Cielo de los Mitos · Sets latentes · Vínculos | **Cerrada** |
| **2** | Mapa del Héroe · Ordená el Mito · Espejo de los Mundos · Laboratorio de Mitos (modo lector) | **Cerrada en lo mecánico.** Laboratorio sin construir. Falta contenido incremental. |
| **3** | Las Reliquias · La Encrucijada | **Publicada (2026-12-22, SW v3.19.0).** 13 encrucijadas, 26 reliquias y 43 capítulos, con versión densa y pregunta de lectura. Falta que la jugadora la use. Las 12 de Egipto, India y México se sumaron el mismo día (SW v3.22.12). |
| **4** | Escritura propia de capítulos · Taller de creación de personajes | **No empezada.** Sin decisión de si entra. |

## 2. Módulos en vivo

| Módulo | Fuente | Contenido | En el hub |
|---|---|---|---|
| Colección | — | completo, carta v2 de tres caras | sí |
| Oráculo (fácil + difícil) | `descubrimiento` | completo | sí |
| El Cielo de los Mitos | `cielo:` | 10 constelaciones | sí |
| Vínculos entre personajes | `vinculo:` | 25 de ~35 | sin UI, es automático |
| Sets temáticos latentes | — | completo | sí |
| El Mapa del Héroe | `mapa:` | 12 viajes | sí |
| Ordená el Mito | `ordena:` | 49 de 49 mitos | sí |
| Espejo de los Mundos | `espejo:` | 12 pares / 24 capítulos | sí |
| La Encrucijada | `encrucijada:` | 13 decisiones, 17 capítulos | sí |
| Las Reliquias | `reliquia:` | 26 objetos, 26 capítulos | sí |

Espejo de los Mundos subió su exigencia (agosto 2026, handoff "subir la exigencia"): mezcla las columnas en cada apertura y pide nombrar la idea compartida antes de sellar el par — la pista del capítulo velado ya no nombra al compañero. Cambio de mecánica, no de contenido: sigue con 12 pares / 24 capítulos.

**Partida Difícil con exigencia propia (diciembre 2026).** Hasta acá solo el Oráculo leía la dificultad. Ahora también: Ordená el Mito (sin marcas mientras se ordena: se propone el orden completo, se confirma y el juego dice cuántas escenas están en su lugar, sin decir cuáles), El Mapa del Héroe (la próxima parada no se resalta; el panel da su nombre y dónde queda, la cámara muestra el viaje entero y la pista llega a los 3 errores) y El Cielo (+5 estrellas señuelo y pista a los 5 errores). Normal y Fácil no cambian. Espejo sigue igual en las tres.

**Preguntas de lectura en partida Difícil (diciembre 2026).** Cada capítulo tiene una pregunta de comprensión sobre su propio texto (`preguntas_lectura.json`, 206, una por capítulo). En partida difícil aparece "¿Lo leíste?" al final de cada capítulo encendido: acertar lo marca leído; errar no revela la correcta y la pregunta vuelve en la próxima apertura de la historia. Una carta con todos sus capítulos ganados leídos muestra 📖 en la grilla; el arcoíris pide además la historia completa. **Publicadas el 2026-12-20 por indicación de Willy.** De yapa, el guardián de la consulta dorada ahora mezcla sus opciones (la correcta salía siempre primera). Pendiente acordado: galería de obras de arte reales como premio por carta leída (prueba con 5 personajes griegos). **Desde el 2026-12-24 (Willy) también en Normal**, junto con el arcoíris: 25 preguntas llevan una versión `corto` para el texto común. La galería se abre con la historia completa en las tres dificultades; en Difícil, además, leída.

**Textos densos en Difícil (diciembre 2026).** Los 206 capítulos se reescribieron con más contexto (mediana de ~940 caracteres contra ~330), con fuentes de autor y obra, notas de suavizado y dudas registradas en `Documentacion/contenido para mergear/capitulos_dificil_2026-12.md`. Viven en `capitulos_dificil.json` y `nucleo.js` los aplica solo si la partida es Difícil (`aplicarTextosDificil`). Las preguntas de lectura se revisaron contra estos textos (12 ajustadas); se publicaron el 2026-12-20 por indicación de Willy.

Desde diciembre de 2026 Espejo se juega en rondas de hasta 6 pares, así todo el tablero entra en la pantalla sin deslizar (aprobado por Willy). Los que faltan se reparten parejo entre las rondas y, con todos encontrados, se ven todos juntos.

Los señuelos que había sumado esa misma sesión se sacaron (septiembre 2026, corrección de Willy): un personaje sin su reflejo descubierto llenaba el tablero de cartas intocables y el módulo se jugaba a prueba y error. Ahora todo lo que se ve en el tablero aparea, y el capítulo velado `espejo:` de una carta cuya contraparte todavía está velada manda al Oráculo en vez de abrir el módulo.

Presupuesto vigente: 85 personajes (13 dorados, 37 plateados, 35 normales), 206 capítulos publicados (verificado contra `personajes.json`, agosto 2026), de los cuales 85 son el capítulo base del descubrimiento. **Cero capítulos en `"borrador"` y cero anclas rotas**: las 85 cartas cumplen hoy el piso de su tier con contenido jugable.

**Rediseño visual, en curso (diciembre 2026).** Decisión de Willy: llevar el juego a calidad de videojuego, con librerías permitidas. Qué va en cada momento, con qué se hace y sus límites: `Documentacion/direccion_visual_juego.md`.

| Paso | Alcance | Estado |
|---|---|---|
| 1 | Oráculo y Colección: apertura con pistas, conversión a plata u oro, arcoíris | Integrado (SW v3.12.0). Willy lo probó en el celular: va fluido. |
| 2 | Espejo de los Mundos y Ordená el Mito: cartas enfrentadas sobre el agua, e ilustración que toma color con cada escena | Integrado (SW v3.12.0). Falta que se use en el celular de verdad. |
| 3 | Portada: una isla por módulo sobre un mar de nubes, que se enciende con el progreso | Integrado (SW v3.13.0). Desde la v3.20.0 son dos grupos, islas cercanas y lejanas: once módulos en total. |
| 4 | El Cielo de los Mitos y El Mapa del Héroe | Armado (SW v3.14.0). Falta que se use en el celular de verdad. |
| 5 | Todas las pantallas, botones, ventanas, menús y mensajes con un solo lenguaje (`Documentacion/lenguaje_visual.md`) | Armado (SW v3.14.0). Falta que se use en el celular de verdad. |
| 6 | Ícono propio para instalar el juego, Espejo en rondas de hasta 6 pares y pantallas que aprovechan la tablet | Integrado (SW v3.20.4). Falta que se use en una tablet y un iPhone de verdad. |
| 7 | Que ande fluido en equipos lentos sin bajar la calidad de los demás: el juego mide y se adapta solo | Integrado (SW v3.21.6). Probado por Willy en su tablet: responde bien, pero la imagen bajaba demasiado. En la v3.22.6 los bordes van alisados y cada pantalla sube sola hasta lo que el equipo aguanta. Falta que lo vuelva a probar. |
| 8 | Una entrada propia para cada carta dorada, sacada de su mito (las 32), con la carta tapada hasta el final. Detalle en `direccion_visual_juego.md` §2 bis | Integrado (SW v3.24.0 y v3.28.0). Falta que se use en el celular y en la tablet de verdad. |
| 9 | Más calidad que no dependa de la potencia del equipo: las islas de la portada con sombras y texturas preparadas de antemano, y cielo con mar de nubes. Detalle en `direccion_visual_juego.md` §4 | Integrado (SW v3.34.0). Willy lo aprobó en su notebook (2026-12-23) y pidió seguir con las otras: Oráculo y Balanza de Maat, integradas (SW v3.37.0). Reliquias, Encrucijada, Mictlán, Puente de Rama y el agua y el relieve del Mapa, integradas (SW v3.38.0). Cielo, Espejo y Ordená se revisaron y quedaron como estaban. Falta que Willy lo vea en la notebook y en la tablet |

**Sobres e hilos del destino (diciembre 2026).** Nueva forma de conseguir las cartas en el Oráculo (`spec_funcional.md` §3). Armado (SW v3.21.0), falta que se use en el celular de verdad. Con las 95 cartas publicadas son unos 47 sobres y 230 desafíos.

Ya corregido: las preguntas del guardián no nombran al personaje, y el arcoíris sale recién con la historia completa y leída. Ordená el Mito ya no muestra íconos en emoji.

## 3. Deuda de contenido (no bloquea, se salda en lotes)

* **Vínculos:** 25 escritos contra el presupuesto de ~35. Faltan para dar segundo capítulo a los 25 personajes normales que hoy solo tienen el capítulo base (cumplen el piso igual; es enriquecimiento, no falta).
* **Nota de contenido anotada, sin implementar a propósito:** reemplazar `ordena:forja_enana` de Freya por el robo del Brisingamen. Hoy juega con la versión publicada (la forja del collar).
* **Ola 3:** publicada. Falta verla en un celular de verdad. Fuentes, suavizado y dudas: `Documentacion/contenido para mergear/reliquias_encrucijadas_2026-12.md`.

* **Íconos propios de Ordená el Mito: ya no hacen falta.** Las escenas se muestran sin ícono y la ilustración del protagonista cuenta el avance. Los ~250 campos `icono` siguen en `mitos_ordena.json`, sin uso.

## 4. Ideas abiertas (esperando decisión de Willy)

Nada de acá se construye sin instrucción explícita.

**Abiertas por el formato de carta v2 (septiembre 2026):**

* **Miniaturas de imagen en la grilla.** Hoy la grilla sigue con los SVG de `iconos.js`, por decisión de Willy. Cuando haya varias ilustraciones, evaluar si la miniatura pasa a ser un recorte de la imagen.
* **Peso del lote de ilustraciones.** Decidido en diciembre 2026 (instrucción de Willy: "que se puedan ver sin conexión"): las 85 ilustraciones (~22 MB) van en la precarga de `sw.js`, en una lista aparte del resto. Si alguna no baja, el juego igual queda offline y esa imagen se guarda la primera vez que se ve con internet. Las 57 que llegaron en PNG (1,4 a 2,7 MB cada una) se pasaron a JPG calidad 85 sin cambiar tamaño (1086×1448) ni contenido; toda imagen nueva entra en JPG y se suma a la lista `IMAGENES` de `sw.js`.

**Decididas, esperando su ola:**

* **Absorción de mitos menores.** Personajes grandes incorporan mitos satélite como capítulos propios: Odiseo ← Cíclope / Lotófagos / Sirenas, Zeus ← Filemón y Baucis, Prometeo ← Deucalión y Pirra. Se resuelve redefiniendo capítulos existentes, no requiere campo nuevo en el JSON.
* **Rutas de ascensión de tier.** Minotauro y Fenrir a plateado vía expansiones temáticas; Pegaso y Medusa vía sinergia de set (Perseo + Andrómeda + Medusa + Pegaso). Al implementarlo, agregar `tier_base` y `tier_maximo_posible`. Por ahora el tier es estático.

**En evaluación:**

* **Juegos motrices (Willy, 2026-12-22): "que no todo sea tan intelectual sino que aprenda a coordinar más dedos con mirada".** Tenerlo en cuenta en todo lo que se construya de acá en adelante. Lo primero ya está en Las Reliquias (SW v3.23.0). Ideas para módulos propios, sin construir:
  1. *La lira de Orfeo:* construida y en borrador (2026-12-23). Ver §4 ter.
  2. *El laberinto a dos manos:* un dedo lleva la luz y el otro a Teseo con el hilo (Ovidio, *Metamorfosis* 8; la luz es interpretación artística).
  3. *El vuelo de Dédalo e Ícaro:* mantener el vuelo entre el sol y el mar (Ovidio, *Metamorfosis* 8).
  Límites: sin reloj ni perder (`MEMORY.md` §2) y nunca más de dos dedos a la vez, porque con tres muchos teléfonos sacan una captura de pantalla. Las Reliquias, en cambio, es de un solo dedo (Willy, 2026-12-28).

* **Expansión del roster a nuevas mitologías.** Egipcia (10 personajes publicados el 22/12/2026: Ra, Osiris, Isis, Horus, Set, Anubis, Bastet, Thot, Hathor, Maat; con textos de Difícil, Ordená, Cielo, Mapa y Espejo), hindú (10 personajes publicados el 22/12/2026: Vishnu, Shiva, Brahma, Lakshmi, Saraswati, Ganesha, Hanuman, Rama, Krishna, Durga), azteca (10 personajes publicados el 22/12/2026: Quetzalcóatl, Huitzilopochtli, Tezcatlipoca, Tláloc, Coyolxauhqui, Xochiquetzal, Xólotl, Mictlantecuhtli, Conejo de la Luna, Chalchiuhtlicue), japonesa (Amaterasu como ancla, Susanoo, Raijin/Fujin, Momotarō), celta/escocesa (Fionn mac Cumhaill, selkies, Cú Chulainn, kelpie). Sin decisión de cuándo ni de cuántas entran.
* **Modular las preguntas de los hilos por dificultad.** Hoy son iguales en las tres. Anotado como fuera de alcance por ahora.
* **Laboratorio de Mitos en modo lector.** Estaba en Ola 2 y quedó sin construir. Definir si sigue vivo o se descarta.
* **Expansión de Espejo de los Mundos.** Un personaje que refleje en más de una categoría (Loki con Hermes y con Prometeo — requiere rediseñar el contrato de `espejos.json`); modo difícil del módulo por perfil de dificultad (Ordená, Mapa y Cielo ya lo tienen desde diciembre 2026; Espejo todavía no); tercera columna romana. Anotado como fuera de alcance en la sesión de subida de exigencia (agosto 2026), sin evaluar todavía.

**Rotas, hay que redefinirlas:**

* Dos sets temáticos quedaron sin sentido tras cambios de roster: "Tejedoras del Destino" y "Los Más Valientes".
* **Pares de Espejo de los Mundos, a confirmar con Willy.** `espejos.json` tiene `zeus↔odin` y `heracles↔thor`. `MEMORY.md` §2 registra como decididos `Zeus↔Thor` y `Atenea↔Odín` (Atenea no aparece en ningún par del catálogo). Uno de los dos está desactualizado — no se tocó `espejos.json` en la sesión de subida de exigencia (agosto 2026) a la espera de esa confirmación.

## 4 bis. Minijuegos de las mitologías nuevas (publicados)

Publicados el 22/12/2026 por pedido de Willy. Decisión final de Willy, del mismo día: se juegan desde el principio, sin ninguna carta, y al terminar cada uno regala un héroe dorado al azar de su cultura, que se descubre en el Oráculo sin adivinar. Qué capítulo enciende cada uno está en `AVENTURAS`, en `nucleo.js`; si falta la carta, el capítulo queda guardado. Mientras no haya dorados hindúes o aztecas publicados, el regalo también queda guardado y aparece solo al publicarlos. Falta medir la fluidez en un celular. Fuentes, interpretaciones y notas de suavizado: `Documentacion/contenido para mergear/minijuegos_nuevos_2026-12.md`. Lo común a los tres (progreso, hoja de cuento, arranque de la escena) está en `modulos/aventura.js`.

### La Balanza de Maat (egipcia) — `balanza.html`

* **Objetivo:** leer con atención la vida de alguien y descubrir qué frases son verdad. Cada caso se juega distinto y sortea tres frases.
* **Disparador:** isla en la portada (`balanza.html`), o el capítulo velado en la carta.
* **Secuencia:**

| Paso | Sistema/Dato | Acción de la jugadora | Capítulo o resultado |
|---|---|---|---|
| 1 | `data/balanza.json`, `vida` | Lee la historia, en tres hojas | Conoce al personaje |
| 2 | `frases`, según `tipo` | Tehutinejt: decide si cada frase es verdad o le pesa. Setna: toca en el cuento la parte que prueba la mentira. Verdad y Mentira: escucha a los dos hermanos y descubre cuál se contradice | Pluma o piedra en la balanza 3D |
| 3 | `final` | Mira cómo quedó la balanza | Cómo sigue la historia y ¿Por qué? |
| 4 | `cierre` | Termina los tres casos | «Los dos entierros» |

* **Fuente de capítulos:** `balanza:<caso>`, 2 capítulos. `tehutinejt` enciende `cuarenta_y_dos` de Maat y `setna` enciende `juez_difuntos` de Osiris. `mentira` solo suma su propia historia. Al terminar los tres casos, un héroe dorado egipcio.
* **Excepciones:** al errar, la frase vuelve más tarde y se dice qué parte releer. En Difícil no se puede releer hasta errar.

### El Puente de Rama (hindú) — `puente.html`

* **Objetivo:** construir en cinco días el puente a Lanka, cada día con un juego distinto (`modulos/puente-dias.js`) y tableros que cambian.
* **Disparador:** isla en la portada (`puente.html`), o el capítulo velado en la carta.
* **Secuencia:**

| Paso | Sistema/Dato | Acción de la jugadora | Capítulo o resultado |
|---|---|---|---|
| 1 | `data/puente.json`, `dias` | Lee qué pasó ese día | Tablero de 14, 20, 21, 22 o 23 casillas, como las yojanas del poema |
| 2 | `tipo` | Días 1 y 5: encaja piedras. Día 2: lanza rocas a los huecos. Día 3: elige varas que suman justo 21. Día 4: lleva a la ardilla por todos los huecos de un solo trazo | El tramo queda firme |
| 3 | `final` | Completa los cinco días | Vuelo sobre el puente, historia y ¿Por qué? |

* **Fuente de capítulos:** `puente:final`, 1 capítulo: `puente` de Rama. Al terminar, un héroe dorado hindú.
* **Excepciones:** se puede sacar y probar sin límite. Hanuman corrige una sola piedra mal puesta por día y nunca pone una que falta. En Fácil ya vienen piedras puestas; en Difícil sobra una.

### El Viaje al Mictlán (azteca) — `mictlan.html`

* **Objetivo:** pensar por adelantado, moviendo al perro bermejo que guía a quien viaja.
* **Disparador:** isla en la portada (`mictlan.html`), o el capítulo velado en la carta.
* **Secuencia:**

| Paso | Sistema/Dato | Acción de la jugadora | Capítulo o resultado |
|---|---|---|---|
| 1 | `data/mictlan.json`, `etapas` | Lee la etapa y usa un papel | Montañas, serpiente, Xochitónal, viento de obsidiana o río |
| 2 | `modulos/mictlan-reglas.js` | Montañas y Xochitónal, por turnos. Serpiente: mira su ronda y cruza a oscuras. Viento: corre de piedra en piedra entre ráfagas. Río: nada contra la corriente | Llegan los dos a la puerta |
| 3 | `final` | Completa las cinco etapas | Llegada ante Mictlantecuhtli y ¿Por qué? |

* **Fuente de capítulos:** `mictlan:final`, 1 capítulo: `guardian` de Mictlantecuhtli. Al terminar, un héroe dorado azteca.
* **Excepciones:** si algo los alcanza, se vuelve un paso, o al último lugar firme en el viento y el río. "Olfatear" ayuda una vez por tablero. Hay un tablero por etapa y cambia cada vez. En Difícil no se marca el peligro del turno siguiente.

## 4 ter. La Lira de Orfeo (en borrador, 2026-12-23)

Willy pidió hacerla en las tres dificultades. No está en la portada. Se prueba en `lira.html?borrador`, `?borrador=facil` y `?borrador=dificil`.

* **Objetivo:** coordinar uno y dos dedos con la mirada, tocando la lira de Orfeo en cuatro momentos de las *Argonáuticas*.
* **Disparador:** sin decidir (ver "Falta decidir").
* **Secuencia:**

| Paso | Sistema/Dato | Acción de la jugadora | Resultado |
|---|---|---|---|
| 1. Los robles | `robles` | Seguir la luz de cuerda en cuerda | El bosque baja del monte y se ordena en la costa |
| 2. La pelea | `pelea` | Dos cuerdas a la vez, sostenidas | La fogata se calma y aparece el cielo que canta Orfeo |
| 3. Los remos | `remos` | Deslizar un dedo por todas las cuerdas | El Argo avanza y lo siguen los peces |
| 4. Las sirenas | `sirenas` | Todo mezclado; en Difícil, una mano sostiene y la otra toca | La lira tapa las voces |
| 5. Una canción de verdad | `sicilo` | Tocar los cuatro versos de la canción de Sícilo, de a una nota | Se enciende un renglón de la columna por verso, y al final suena entera con su ritmo |

* **Fuente de capítulos:** ninguna todavía. Orfeo ya tiene 4 capítulos, el tope de un plateado.
* **Manos (Willy, 2026-12-28):** nunca dos dedos en movimiento a la vez; apretar y sostener con varios, sí.
* **Excepciones:** una cuerda equivocada suena apagada; la canción espera. En la compu se sostiene con el número del teclado que muestra la luz azul y se toca con el mouse (Willy, 2026-12-23). En una pantalla de un solo toque, lo que va junto se toca de a uno.
* **Archivos:** `lira.html`, `modulos/lira.js`, `modulos/lira-canciones.js` (reglas y melodías), `modulos/lira.css`, `modulos/carta3d/lira.js`, `data/lira.json`. Fuentes: `Documentacion/fuentes/lira.json`.
* **Nota de suavizado:** de las sirenas se dice que a muchos les quitaron la vuelta a casa, no que los mataban. De Idas se omite el vino. Butes salta y Afrodita lo rescata, como en la obra.
* **Interpretación artística:** las sirenas se ven como tres luces en las rocas; la fogata que se calma y el camino dorado del sol acompañan lo que cuenta la canción.
* **Falta decidir (Willy):** si se abre desde el principio o con la carta de Orfeo, y qué premio da.
* **Al publicar:** `"estado": "publicado"` en `data/lira.json`; sumar `lira` a `AVENTURAS`, `MODULOS_AVENTURA`, `cargarAventuras` y `normalizarPerfil` en `nucleo.js`; en `modulos/lira.js`, cambiar `terminadas` por `progresoAventura` y `completarAventura`; hacer su isla y registrarlo en `hub.js`.

## 4 quater. Música de fondo (publicada el 2026-12-24, a pedido de Willy)

* **Objetivo:** que cada mitología suene distinta y se sepa qué es antiguo y qué es nuevo.
* **Archivos:** `ambiente.js` (sin archivos de audio, todo WebAudio), `data/musica.json`, `Documentacion/fuentes/musica.json`. Cada HTML dice su lugar en `<body data-ambiente>`; los módulos lo cambian con `ambiente(mitologia)`.
* **Melodías reales:** la de Sícilo (partitura de Monro, 1894, con su corrección de la p. 145) y el ritmo de sílabas del canto XVIII de Brinton. Lo demás es composición propia y se cuenta así.
* **Idea abierta:** para el norte, "Drømde mik en drøm i nat" (Codex Runicus). Falta una transcripción que se pueda abrir desde acá para comprobarla.

## 4 quinquies. El Árbol de los Dioses (publicado el 2026-12-24)

Pedido por Willy el 2026-12-24 y publicado ese día, con los parentescos dichos con todas las letras (padre, madre, hijo, hermana, pareja). Se prueba sin tocar la partida en `arbol.html?borrador` y, con pocas cartas, en `arbol.html?borrador=nueva`.

* **Objetivo:** ver quién es hijo de quién en un árbol que crece con cada carta.
* **Disparador:** botón en Héroes y Dioses (`boton-arbol`).
* **Secuencia:**

| Paso | Sistema/Dato | Acción de la jugadora | Resultado |
|---|---|---|---|
| 1 | `data/arbol.json`, uno por mitología | Elige un árbol en la fila de abajo | El árbol crece desde la raíz; si hay cartas nuevas, brotan solo sus ramas |
| 2 | `personas` | Lo arrastra y lo agranda | Recorre la familia |
| 3 | `uniones` | Toca a alguien | Se prenden sus ramas y cada pariente muestra qué es (`parentescos()`, con el género en `es` y, si hay hijos de distinto padre, `de`); se lee quién lo cuenta y, si hay, la otra versión |

* **Fuente de capítulos:** ninguna. No da sobres ni capítulos.
* **Excepciones:** no hay forma de fallar. Un personaje sin descubrir no muestra el nombre, y un relato espera a que estén descubiertos todos los que nombra (`nombra` en el dato; lo controla `validar_repo.py`).
* **Fuentes:** 128 parentescos con cita literal en `Documentacion/fuentes/arbol.json` (clave `arbol:<mitología>:<parentesco>`). Cuando dos autores no coinciden, el árbol dibuja uno y el otro va en `otra`. Thot, Eco, el Fénix, las Valquirias, Ratatosk y el Conejo de la Luna quedaron sin parientes: no se encontró cita que los una a nadie del árbol.
* **Nota de suavizado:** los amores se cuentan con «tuvo con» y sin detalle; de Urano se dice que «algo del Cielo cayó al mar»; de Rea Silvia, solo que tuvo mellizos; de Pasífae, que se enamoró del toro por un castigo; de Medusa, que Perseo la venció. Que Edipo se casó con su madre no figura en el árbol.
* **Interpretación artística:** el árbol, las hojas y flores de cada cultura, los aros enlazados de las parejas y el paisaje de fondo.
* **Archivos:** `arbol.html`, `modulos/arbol.js`, `modulos/arbol.css`, `modulos/carta3d/arbol.js`, `data/arbol.json`, `imagenes/pantallas/arbol.webp`. Una carta nueva del roster tiene que sumarse a `personas` y `uniones`, o a `sueltos`.

## 4 sexies. El Duelo de Cartas (publicado el 2026-12-24)

Willy aprobó las reglas el 2026-12-24 y lo mandó publicar el mismo día. Con todas las cartas y sin guardar nada, se prueba en `duelo.html?borrador` (también `=facil`, `=dificil`, y `=nueva` para ver el aviso de que faltan cartas).

* **Objetivo:** usar los atributos de las cartas en un juego de estrategia, sola contra la Luna o de a dos en la misma pantalla.
* **Disparador:** su isla en la portada, entre las lejanas.
* **Secuencia:**

| Paso | Sistema/Dato | Acción de la jugadora | Resultado |
|---|---|---|---|
| 1 | `repartirDuelo` | Eligen quién arranca y cómo están sentados | Seis cartas para cada uno, de a pares del mismo tier |
| 2 | `Duelo`, seis rondas | Uno elige atributo y carta, el otro responde | Las cartas chocan en 3D y gana el número más alto |
| 3 | `reliquias-gestos.js` | Si empatan, cada uno sigue su luz con un dedo | Gana quien la pierde menos veces |
| 4 | Final | Ven las seis rondas | Quién ganó; el próximo lo abre el otro |

* **Fuente de capítulos:** ninguna. El primer duelo da un sobre (decidido por Willy).
* **Excepciones:** con menos de 14 cartas puede no alcanzar para repartir parejo: la pantalla lo avisa y lleva al Oráculo. Dos empates seguidos con la luz dan un punto a cada uno, así nunca queda trabado. Sin 3D chocan las cartas planas.
* **Medido:** con las 118 cartas y los dos pensando, quien abre gana 41%, el otro 34% y el resto empata, contando los empates de ronda como cero puntos.
* **Interpretación artística:** la mesa del sol y la luna es decorativa. Que dos personajes choquen es del juego, no de un mito.
* **Falta probar:** dos personas a la vez en la tablet de verdad, sobre todo la luz.
* **Para jugar sola** (pedido y aprobado por Willy el 2026-12-24): la Luna la maneja `modulos/duelo-luna.js`, con tres maneras de jugar según la dificultad. Medido contra una jugadora que mira bien cada ronda: ella gana 82% en Fácil, 67% en Normal y 49% en Difícil. Contra una que juega a medias: 60%, 38% y 21%. Las frases que dice la Luna salen de lo que hay en la mesa y el control comprueba que sean ciertas.
* **Cómo se guarda:** `estado.duelo.jugados` cuenta los duelos terminados, solos o de a dos. El primero llama a `ganarSobre`. No está en `AVENTURAS` ni en la lista de aventuras de `nucleo.js` a propósito: si contara como pendiente, repetir las demás no daría sobre hasta jugarlo.

## 4 septies. Galería de obras reales (ampliada el 2026-12-24, a pedido de Willy)

* **Estado:** 86 obras de 77 personajes en `data/galeria_obras.json`, con cita en `Documentacion/fuentes/galeria.json`. Las direcciones apuntan a una versión fija de cada ficha de Wikimedia Commons, para que un cambio allá no rompa el control.
* **Qué entra:** dominio público, CC0 o CC BY con crédito a quien sacó la foto. En esculturas y vasijas se mira también la licencia de la **foto**, no solo la de la obra. Nada de desnudos evidentes ni escenas crudas.
* **Sin obra apta todavía:** Teseo, Andrómeda, Casiopea, Isis, Tláloc, Deméter, Ganesha, Aquiles y el Minotauro, entre otros. Las encontradas tenían desnudos, escenas crudas o una foto con otra licencia.

## 5. Checklist antes de publicar algo en vivo

1. El contenido pasó de `"borrador"` a `"publicado"` **solo con instrucción textual de Willy**.
2. `VERSION` de `sw.js` subida, si no la caché sirve la versión vieja.
3. Ningún capítulo velado quedó apuntando a un ancla inexistente.
4. Ningún dato personal entró al repo en este cambio (ver `CLAUDE.md` §2.1).
5. Sección 1, 2 y 3 de este archivo actualizadas.
6. Sección 4 repasada: marcar lo que este cambio resolvió o invalidó.
7. Toda corrección de Willy de esta sesión, registrada en `MEMORY.md`.

## Romanos: propuesta guardada para más adelante

Willy la consideró válida (2026-12-22) y eligió sumar de a poco: primero Sibila de Cumas, Camila y Numa Pompilio (publicados el 2026-12-22). Quedan anotados, con fuentes citadas de memoria y sin verificar:

| Personaje | Tier propuesto | Fuente a verificar |
|---|---|---|
| Jano | dorado | Ovidio, Fastos 1 |
| Horacio Cocles | plateado | Tito Livio 2.10 |
| Clelia | bronce | Tito Livio 2.13 |
| Mucio Escévola (suavizar) | bronce | Tito Livio 2.12 |
| Los gansos del Capitolio | bronce | Tito Livio 5.47 |
| Cincinato | bronce | Tito Livio 3.26 |
| Pomona y Vertumno | bronce | Ovidio, Metamorfosis 14 |

Júpiter, Marte, Minerva, Vesta y Saturno quedan afuera porque se sentirían repetidos con Zeus, Ares, Atenea, Hestia y Cronos.
