# Spec funcional — Formato de carta + Ola 1 y 2 (v3: tiers + perfiles)

> **Animaciones, efectos y aspecto de las pantallas:** manda `Documentacion/direccion_visual_juego.md` (2026-12-21). Este archivo define qué hace cada módulo.

## 0. Hub shell

Pantalla principal: título del mundo, contador global ("34 de 85 héroes descubiertos"), una isla por módulo con su nombre y su progreso, y una sola sugerencia de próxima aventura. El aspecto está en `direccion_visual_juego.md`. Navegación de una sola profundidad: hub → módulo → volver. Botón volver siempre visible y grande.

### 0.1 Perfiles de partida (5 slots)

`feli-mitos-v2` pasa a contener hasta 5 perfiles independientes:

```json
{
  "perfilActivo": 0,
  "perfiles": [
    {
      "nombre": "Jugadora",
      "dificultad": "normal",
      "creado": "2026-07-06",
      "global": {
        "descubiertos": ["teseo", "heracles"],
        "capitulos": { "teseo": ["base", "cielo:corona_boreal"] },
        "completas": [],
        "logros": []
      },
      "coleccion": { "vistas": [] },
      "oraculo": { "fecha": "", "modo": "facil", "resueltas": [] },
      "cielo": { "completadas": [] },
      "sets": { "revelados": [] }
    }
  ]
}
```

- Selector de perfil al abrir el hub solo si hay más de un perfil; con uno solo, entra directo.
- Crear perfil: nombre + dificultad (fácil / normal / difícil) + confirmar. La dificultad es **de la partida**: se elige al crearla y no se puede cambiar después — para otra dificultad se crea otro perfil (ver CLAUDE.md "Dificultad por partida"). Borrar perfil: solo desde el menú de utilidades de Willy, con doble confirmación. Desde el 2026-12-22 la opción Difícil está bloqueada al crear un perfil (Willy: todavía no está del todo desarrollada); los perfiles difíciles que ya existen siguen igual.
- Todos los módulos leen y escriben únicamente sobre `perfiles[perfilActivo]`.
- `global.completas` reemplaza al viejo `global.doradas`: guarda los personajes con historia completa, sin importar el tier. El tratamiento visual lo decide el `tier` del JSON en render, no el estado guardado.

**Migración:** al primer arranque, si existe `feli-cartas-v1`, crear el perfil 0 con sus cartas desbloqueadas en `global.descubiertos`, capítulo `base` encendido para cada una, y borrar la key vieja. Si existe un `feli-mitos-v2` con el formato anterior (objeto único sin `perfiles`), envolverlo como perfil 0 y renombrar `doradas` → `completas`. Los perfiles guardados antes del sistema de dificultad quedan en `"normal"` sin perder progreso.

## 1. Formato de carta

La carta abierta tiene **tres caras**, y se muestra una por vez. El botón "← Volver" retrocede una cara: capítulos → dorso → frente → cerrar.

**Cara 1 — el frente.** Una caja en proporción **3:4**, la misma en que se producen las ilustraciones, para que la imagen entre entera y sin recorte. La caja lleva el marco de material del tier y las esquinas ornamentales; debajo van nombre, título, chip de mitología, insignia de tier, progreso de historia y el botón "Dar vuelta la carta". El sello "Historia completa" se estampa montado sobre el borde inferior de la caja.

- **Con `imagen` en el JSON:** la caja muestra la ilustración y el nombre va debajo.
- **Sin `imagen`:** la caja muestra el nombre, y lo que distingue una mitología de otra son tres cosas: el **ornamento** (greca griega, entrelazado nórdico, laurel romano), el **acento** (oro `#ffd867`, hielo `#d6ecff`, terracota `#e8a884`) y la **textura de fondo** que ya existía por mitología. El color base sigue saliendo del `colorCarta` del personaje.

**Cara 2 — el dorso.** La ficha: nombre, título, chips, dones como badges y atributos como barras **con el número 1-10 visible al lado de cada barra** (necesario para las pistas del Oráculo Difícil y para que ella compare). Cierra con el bloque "Su historia" (progreso + barra) y el botón "Leer sus N capítulos". Entra completo en una pantalla de teléfono, sin scroll: ese es el punto de separarlo de los capítulos.

**Cara 3 — los capítulos, como índice.** Encabezado con el nombre y "Su historia · N de M capítulos", y la lista de capítulos:
- Encendido: `<details>` con el título; **el primero abierto y el resto plegado**, para que releer uno sea un tap y no un scroll por toda la ficha. Abierto muestra texto + su "¿Por qué?".
- Velado: título, ícono del módulo que lo enciende y la pista de dónde se gana ("Trazá la Corona Boreal en el Cielo de los Mitos"). Tap sobre un capítulo velado lleva directo al módulo que lo enciende.
- Los capítulos con `estado: "borrador"` no se muestran ni cuentan para el total (regla de despliegue de CLAUDE.md).

**Estados de completitud por tier (reemplaza al estado dorado binario):**

1. **Evaluación:** un personaje está completo cuando la cantidad de capítulos encendidos en `global.capitulos[id]` iguala al total de capítulos **publicados** en su ficha del JSON.
2. **Render condicional según `tier`:**
   - `"dorado"` → clase `.card-gold`: marco metálico dorado + gradiente holográfico CSS animado, sin peso de imagen.
   - `"plateado"` → clase `.card-silver`: marco metálico plateado, de menor intensidad que el dorado.
   - `"normal"` → sin clase de material.
3. **Sello "Historia completa":** aparece en toda carta completa, en los tres tiers. Es el reconocimiento universal; el material es la jerarquía.
4. **Arcoíris (partidas Normal y Difícil):** aparece cuando la historia está completa **y** todos sus capítulos están leídos, en los tres tiers.

La conversión a plata, oro o arcoíris es una sola animación; ver `Documentacion/direccion_visual_juego.md` §2.

Regla de contenido: cada capítulo con contenido que lo pida lleva su "¿Por qué?". Los capítulos de bonificación se marcan visualmente distinto en la pista.

## 2. Módulo Colección (refactor)

El álbum. Muestra, filtra (Todas / Griega / Nórdica / Romana — confirmado, 3 cartas) y busca. Ya no desbloquea (eso es del Oráculo y el Cielo). Suma:
- Indicador por carta de progreso de historia (ej. "3/4") y marco de material según tier si está completa.
- **Cuatro estados visuales en grilla:** velada (apagada, misteriosa) · descubierta (color del personaje) · completa plateada (marco plateado) · completa dorada (marco dorado con brillo). Las normales completas muestran solo el sello.
- Vitrina de sets revelados (ver punto 6).
- Contador de historias completas junto al de descubiertas.

### Preguntas de lectura (partidas Normal y Difícil)

En partida Normal y Difícil (Willy, 2026-12-24), cada capítulo encendido cierra con "¿Lo leíste? Respondé una pregunta": una pregunta de opción múltiple que se contesta con el texto de ese capítulo (`preguntas_lectura.json`). Acertar marca el capítulo como leído; el encabezado de la historia cuenta los leídos y la carta con todos sus capítulos ganados leídos lleva 📖 en la grilla. El arcoíris pide además la historia completa. Errar no revela la correcta ni castiga: la pregunta se cierra con una invitación a releer y vuelve la próxima vez que se abre la historia. Las opciones se mezclan en cada intento. Fácil no muestra preguntas. En Normal se lee el texto común: si la pregunta pide algo que solo está en el texto largo, la entrada trae una versión propia en `corto` (`{ texto, opciones, correcta }`).

**Galería "Cómo lo imaginaron otros":** se abre con la historia completa en las tres dificultades; en Difícil pide además la carta leída (Willy, 2026-12-24).

## 3. Módulo Oráculo de Delfos (descubrimiento)

**Sobres e hilos del destino (decisión de Willy, 2026-12-22).** Las cartas salen al azar de un sobre, y todo lo que sale hay que adivinarlo. Reemplaza al abanico de tres cartas y a la consulta dorada. La lógica está en `nucleo.js`, sección "Sobres e hilos del destino".

- **De dónde salen los sobres:** 3 de regalo por perfil y uno por cada aventura terminada por primera vez, en cualquier módulo. En La Encrucijada, cada desafío. En los tres minijuegos, cada parte (Willy, 2026-12-22): cada día del Puente de Rama, cada etapa del Viaje al Mictlán y cada caso de La Balanza. Si no queda ninguna aventura nueva, repetir también da; en el Puente y el Mictlán, solo por el recorrido entero.
- **Qué trae cada uno:** 2 cartas de bronce cerradas, 2 hilos de plata y 1 de oro. Si un metal se acabó, su lugar lo ocupa otro. No hay repetidas.
- **Bronce:** la carta sale entera y se la adivina con el modo fácil o el difícil.
- **Plateados y dorados:** se juntan de a hilos, 3 y 4. Cada hilo hace una pregunta sobre su historia, y al acertar se gana una pista, que queda junto al telar (Willy, 2026-12-23: la pista es el premio, nunca se muestra al lado de la pregunta que la da). El último es decir quién es. El tapiz crece de abajo hacia arriba y la cara no se ve hasta el final.
- **Qué aventuras se pueden jugar:** cada una se abre con la carta de su personaje, y solo las abiertas dan sobre. La Balanza de Maat, El Puente de Rama y El Viaje al Mictlán están abiertas desde el principio, así que siempre hay una para jugar.
- **Héroe dorado de regalo:** al terminar entero cada uno de esos tres juegos, el Oráculo entrega un dorado al azar de esa mitología que todavía no se tenga, uno por juego y sin adivinar. Si esa mitología no tiene dorados publicados, queda guardado hasta que los haya.
- **Errar:** no se pierde nada. El hilo se enreda y se suelta al abrir el próximo sobre, que hay que ganar: errar nunca da uno.
- **El contador (Willy, 2026-12-23):** todas las pantallas muestran los sobres sin abrir y los hilos que se pueden responder ahora (`hilosParaIntentar()` en `nucleo.js`), y al tocarlo se va al Oráculo.
- **El telar** tiene a la vez hasta 3 tapices de plata y 2 de oro. El deseo entra aunque esté lleno.
- **El símbolo:** los hilos del destino son de los dos mundos (Ilíada, canto 24; Edda poética, primer canto de Helgi). El tapiz de cada héroe es una idea del juego, no un dato del mito.

Dos modos, elegibles con un toggle claro al entrar.

**Modo fácil (por defecto):** la carta elegida muestra una pista de su historia, y se la adivina entre cinco nombres, en cualquier momento y sin cuenta regresiva. Cada fallo apaga ese nombre y suelta otra pista: algo más de su historia, después una mitología de la que no es y por último la silueta. Detalle en `Documentacion/direccion_visual_juego.md` §3. Si el dispositivo no puede con el 3D, sale la versión simple: una sola pista y la grilla de nombres. Objetivo: mazo grande rápido. Al acertar, el personaje entra a `descubiertos` con su capítulo `base` encendido, y se muestra su ficha.

**Modo difícil (opcional):** el rompecabezas completo de 3 pistas secuenciales (amplio → numérico → singular) con feedback paramétrico tipo Mastermind entre intentos. Acertar sin fallar da la **versión especial** del capítulo base: texto extendido, y la carta nace ya con un capítulo de bonificación encendido. Fallar cierra "las nieblas de Delfos hasta mañana", sin tono punitivo.

Sin límite diario en ninguno de los dos modos (decisión de julio 2026). Las preguntas de los hilos no nombran al personaje, ni en el texto ni en las opciones. Regla de redacción de pistas: no nombrar al personaje ni su objeto en las pistas 1 y 2; la 3 puede ser inequívoca. Formato en JSON: `pistas_deduccion` = array de exactamente 3 strings. Ejemplos que fijan el estándar:

- Penélope: ["La figura oculta jamás cruzó el puente Bifröst.", "Su astucia es cinco veces su fuerza.", "Su mayor victoria fue tejida de día y destejida de noche."]
- Thor: ["El Olimpo nunca fue su hogar.", "Su fuerza es máxima, pero su astucia es de las más bajas.", "Su arma favorita siempre vuelve a su mano."]

## 4. Módulo El Cielo de los Mitos (constelaciones — descubre y enciende capítulos)

Cielo nocturno SVG. La jugadora conecta estrellas siguiendo el patrón real simplificado de una constelación; al completarla se ilumina, se dibuja la figura, y se revela un capítulo de historia con su "¿Por qué?" (por qué esa historia quedó en el cielo).

- Datos en `constelaciones.json`: id, nombre, coordenadas de estrellas (0-100), orden de trazo, personajeAsociado, capituloQueEnciende, mito suavizado, porque, estado (borrador/publicado).
- Catálogo inicial (10): Perseo, Andrómeda, Casiopea, Pegaso, Osa Mayor (Calisto), Orión, Escorpio, Leo (→ Heracles), Corona Boreal (→ Ariadna y Teseo), Géminis. Nota v3: 4 de las 10 tocan el ciclo de Perseo — por eso Perseo es tier dorado.
- Doble función: si el personaje asociado no está descubierto, completar la constelación lo **descubre** (capítulo base). Si ya está descubierto, **enciende un capítulo adicional**. Sin límite diario: el límite lo pone el catálogo finito.
- Dominancia griega a propósito: los nombres reales de las constelaciones vienen de ahí, y ese es el porqué del módulo. Tolerancia de trazo generosa en táctil; nunca frustrar por precisión.
- Partida difícil: +5 estrellas señuelo por constelación y la pista recién a los 5 errores seguidos (en vez de 3).

## 5. Módulo Ordená el Mito (Ola 2 — enciende capítulos)

Las escenas de un mito aparecen desordenadas como tarjetas de texto, con la ilustración del protagonista detrás, que toma color a medida que se ordenan. La jugadora las secuencia en orden **causal** (qué causa qué, no cronología plana). Al ordenar bien, se enciende un capítulo del personaje protagonista de ese mito.

- Datos: cada mito secuenciable define personaje, escenas (con texto corto e ícono), orden correcto, capituloQueEnciende, estado (borrador/publicado), y el "¿Por qué?" que se revela al completar.
- Es el tutorial encubierto de la estructura narrativa: entrena secuencia causa-efecto, base de todo lo demás.
- Partida difícil: ninguna tarjeta se marca mientras se ordena y no hay contador "vas bien". Se propone el orden completo y se toca **Confirmar orden**: el juego dice cuántas escenas están en su lugar, sin decir cuáles. Sin límite de intentos. Motivo: con las marcas en vivo se resolvía probando intercambios sin leer.
- Sin castigo: una escena mal puesta vuelve a su lugar con una animación suave y una pista ("¿qué tuvo que pasar antes de esto?").
- Candidato natural a alojar capítulos de bonificación de héroes narrativos (Odiseo, Penélope, Jasón, Orfeo) y, en Ola 2+, la mecánica de absorción de mitos menores (ver CLAUDE.md).

## 6. Sets temáticos latentes (mecánica de fondo)

Cada personaje lleva `tags_secretos`. Cuando `global.descubiertos` completa un set, se dispara pantalla de logro con el **Súper ¿Por qué?**: la explicación antropológica del patrón común entre culturas.

**Pendiente de redefinición (v3):** la salida de Las Nornas y Ratatosk del roster rompe dos sets. Estado actual:

| Set | Integrantes | Estado |
|---|---|---|
| Mentes Maestras | Odiseo, Loki, Dédalo, Prometeo, Hermes | OK |
| Señores del Clima | Zeus, Thor, Poseidón, Njörd | OK |
| Tejedoras del Destino | Penélope, Aracne, Ariadna, Frigg, ~~Las Nornas~~ | Redefinir: queda viable con 4, pero pierde a las tejedoras nórdicas por excelencia |
| Guardianes | Heimdall, Cerbero, Atlas, Esfinge | OK |
| Mensajeros | Hermes, Iris, Ratatosk | Resuelto: Ratatosk reincorporado puntualmente, sostiene el contraste entre culturas |
| Los Más Valientes | Tyr, Atalanta, ~~Brunilda~~, Aquiles | Redefinir: candidata de reemplazo natural, Las Valquirias o Pentesilea |

Los Más Valientes sigue sin resolver — no es parte de la publicación de hoy. Logros en `sets.revelados`, visibles en la vitrina de la Colección.

## Reglas de UI transversales

Botones grandes, tipografía redondeada sin infantilizar, movimiento suave en lo cotidiano (botones, paneles) y espectacular al abrir o convertir cartas (`Documentacion/direccion_visual_juego.md`), cero inglés visible, todo operable con una mano en celular. Ningún módulo castiga: los fallos redirigen con humor o misterio, nunca con "perdiste".

## Definición de listo

**Ola 1:** hub navegable con Colección + Oráculo (2 modos) + Cielo + Sets; perfiles de partida (5 slots) con selector; migración v1 y migración de formato v2 probadas; formato de carta con capítulos y tiers (dorado/plateado/normal + sello universal) funcionando; Oráculo con pistas de ≥30 personajes; 10 constelaciones trazables en celular real; revisión de todos los textos contra las reglas de contenido.

**Ola 2:** Ordená el Mito encendiendo capítulos en ≥8 mitos; Laboratorio en modo lector; evaluación de absorción de mitos menores.
