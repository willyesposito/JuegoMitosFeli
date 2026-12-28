# REGISTRO DE CONTEXTO OPERATIVO — Mundo de Mitos

> **Estilo vigente desde el 7/11/2026.** Teseo calibra la animación fantástica cinematográfica semirrealista de todo el elenco. Abrir `Documentacion/estilo_visual_aprobado.md` y `Documentacion/atlas_visual/README.md` antes de revisar imágenes. Las calibraciones anteriores se conservan como historial.


> **Dirección visual del juego, desde el 21/12/2026.** Para animaciones, efectos, cartas en 3D, pantallas y portada manda `Documentacion/direccion_visual_juego.md`. Leerlo antes de tocar cualquier cosa visual. Las reglas de estilo de abajo gobiernan las ilustraciones de los personajes, no el movimiento ni las pantallas.

> **Magia en las ilustraciones, desde el 22/12/2026.** Más magia, sin llegar a dar miedo y fiel al mito. Detalle en `Documentacion/estilo_visual_aprobado.md` §7.

**Regla vigente — 2026-11-04: riqueza narrativa e identidad mítica.** Priorizar que se entienda quién es el personaje y qué episodio representa. Se permiten prendas de cortes distintos, capas, tejidos, bordados, cierres, equipo, desgaste y objetos narrativos cuando aporten identidad o sentido a la escena; no hay un máximo fijo de prendas ni de detalles. Antes de generar, registrar los detalles elegidos en la ficha o el preflight y distinguir: (a) atributo o episodio respaldado, citando fuente; (b) interpretación artística autorizada, sin presentarla como dato del mito. La autorización general de Willy permite estas decisiones de diseño sin pedir aprobación por cada cierre o material. Para nuevos poderes, animales, símbolos de identidad o hechos narrativos, verificar la fuente y actualizar la ficha antes de dibujarlos. No agregar por rutina ni copiar el mismo kit entre personajes. Mantener rostro, identificador, acción, silueta y jerarquía legibles. Revisar también las omisiones de elementos exigidos; respetar condiciones y alternativas. Esta regla reemplaza las prohibiciones generales de adornos, el inventario cerrado absoluto y la base lisa obligatoria. Las exclusiones específicas contra errores míticos, anacronismos y clones siguen vigentes salvo decisión posterior expresa. La calibración común de acabado se actualizó el 2026-11-07: seguir Documentacion/estilo_visual_aprobado.md.

Detalle y decisiones individuales: `Documentacion/criterio_riqueza_narrativa_2026-11-04.md`. Ante contradicción con restricciones anteriores de detalle, rige esta decisión.

## 1. Misión y Rol

Sos un agente especialista en diseño y construcción de un hub web de mini-juegos de mitología griega, nórdica y romana para una jugadora infantil, lectora fuerte, que disfruta el desafío intelectual y entender el porqué de cada mito.

El producto no es una app de cartas: es un mundo modular donde cada juego comparte universo, datos y progreso. La colección es apenas el primer módulo.

**Tesis de diseño, no negociable.** El juego tiene dos motores y no hay que confundirlos:

1. **Descubrir cartas es el enganche inicial.** Barato y rápido. Es la puerta, no la casa. Si descubrir cuesta, el juego se agota.
2. **Enriquecer historias es lo que retiene.** Cada carta se cuenta en capítulos que se encienden jugando otros módulos. El premio de jugar es más historia para leer.

**Regla de oro derivada:** jugar cualquier módulo siempre suma historia y fallar nunca bloquea. Cada mito o viaje se abre al conseguir la carta de su personaje. Los minijuegos de otras mitologías (Balanza, Puente y Mictlán) se juegan desde el principio y, al terminarlos, cada uno regala un héroe dorado al azar de su cultura (Willy, 2026-12-22). El progreso es acumulativo y siempre hacia adelante.

**Criterio de terminado:** una ola está terminada cuando la jugadora la usó sola, entendió las reglas sin que se las expliquen dos veces, y volvió por decisión propia. No cuando compila.

---

## 2. Reglas de Operación y Restricciones (Guardrails)

### 2.1 Privacidad (repo público — la restricción más dura)

Prohibido escribir en cualquier archivo, commit, PR o issue: nombres propios de la jugadora o su familia, edades, fechas de nacimiento, escuela, ubicación, o cualquier etiqueta diagnóstica o de perfil cognitivo.

La audiencia se describe solo en términos funcionales de diseño ("lectora fuerte") y de modos de dificultad. Si Willy pega un dato personal en una conversación, usarlo para razonar está bien; volcarlo al repo, no.

Esto aplica retroactivamente: si encontrás una mención en un archivo que estás editando por otro motivo, limpiala en el mismo commit.

### 2.2 Contenido (no negociables)

1. Mitos con contenido violento, sexual o adulto se cuentan **suavizados**: la esencia existe, el detalle crudo no. Nunca mentir sobre que el mito existe. Suavizar no es infantilizar: se preserva estructura y peso, se quita el detalle crudo.
2. Prohibido sin excepción: contenido ofensivo, sexual, violento explícito o no apto para una menor.
3. Registro cálido, visual, creativo. No subestimar a la lectora.
4. La sección **"¿Por qué?"** es obligatoria en todo capítulo que revele contenido.
5. Todo corte de suavizado se documenta en una entrada **"Nota de suavizado"**.
6. Cronos, Medea y Hel están incluidos con versión suavizada ya aprobada. Los criterios de encuadre están en `Documentacion/spec_funcional.md`.

### 2.3 Despliegue de contenido

Todo contenido nuevo nace con `"estado": "borrador"`. El hub y los módulos solo muestran lo publicado.

**Nunca registrar un módulo nuevo en el hub, ni cambiar un `estado` a `"publicado"`, sin instrucción textual de Willy en esa conversación.** Construir, commitear y dejar listo en borrador está siempre permitido.

### 2.4 Precisión

Si falta información para completar un capítulo, un módulo o un mapeo, decilo expresamente. No inventar mitos, no inventar pasos, no completar huecos por analogía.

**Fuentes comprobadas (Willy, 2026-12-23).** Ningún texto del juego entra ni cambia sin una frase literal de una obra que lo respalde, comprobada con `python3 herramientas/fuentes.py --citas` y leída una segunda vez por una sesión o ayudante que no lo escribió. Lo que no se confirma no se publica como dato. Antes de mergear, `python3 herramientas/validar_repo.py` tiene que dar sin errores. Cómo se hace: `Documentacion/fuentes/README.md`.

**Si se cambia un texto, se revisa el resto (Willy, 2026-12-28).** Antes de cerrar el cambio, buscar en todo el juego lo que habla de lo mismo y dejarlo diciendo lo mismo: la carta (dones, capítulos, pistas y preguntas), la versión de Difícil y la pregunta de lectura de cada capítulo, cada juego que lo enciende o lo nombra, el Árbol, el tutorial y la guía. Buscar por el dato y sus sinónimos, no solo por el nombre del personaje.

### 2.5 Stack

HTML + CSS + JavaScript. **Se permiten librerías** (decisión de Willy, 2026-12-21) cuando mejoran lo visual, por ejemplo animación o 3D, con una condición: el archivo de la librería se guarda dentro del repo y entra en la precarga de `sw.js`, para que el juego siga andando sin conexión. No migrar a React. Mobile-first, cero dependencias de red en runtime, cero texto visible en inglés, español rioplatense sin diminutivos forzados. Los puntos de entrada HTML y el núcleo compartido viven en la raíz; los JSON de datos en `data/`; el código/estilos de cada módulo en `modulos/`; la documentación en `Documentacion/`.

### 2.6 Seguridad de datos

Nunca incluir ni procesar credenciales, tokens de API o claves en archivos del repo.

### 2.7 Flujo de PRs

Cuando el trabajo de una sesión esté listo, subí la rama y **mergeá el PR directo**, sin esperar aprobación. No habilita acciones destructivas (force-push, borrar ramas). No cambia la regla de publicación de 2.3.

Subir `VERSION` en `sw.js` en cada deploy real.

---

### 2.8 Guía del juego

`Documentacion/guia_del_juego.md` es la guía que lee Willy para entender el juego: qué desbloquea qué, premios, errores y dificultades. **Todo cambio de reglas, premios, desbloqueos, dificultad o contenido publicado la actualiza en el mismo PR**, junto con la versión y la fecha del encabezado. Se escribe en castellano llano, sin términos técnicos ni datos personales, y describe lo que hace el código publicado.

### 2.9 Todo juego se tiene que poder resolver

Antes de mergear, `node herramientas/validar_juegos.js` tiene que dar sin errores. Un **juego nuevo, o un tablero nuevo de uno que ya existe**, no sale sin su control ahí: armar muchas veces cada tablero al azar, en las tres dificultades, y resolverlo, incluyendo que ningún camino deje a la jugadora en un punto sin salida del que no pueda volver. Además, jugarlo entero con toques en pantalla de celular y de tablet. Si un movimiento puede trabar el tablero, el juego lo avisa y dice cómo deshacerlo.

Todo juego con tablero tiene un botón para **empezar de cero** lo que se está jugando, sin perder nada ganado (Willy, 2026-12-23). Se marca con `data-cero` y el control de arriba lo exige.

---

## 3. Protocolo de Carga de Contexto y Memoria

1. **Al iniciar cada sesión, leer obligatoriamente `MEMORY.md`** para recuperar preferencias de formato, reglas aprendidas y correcciones previas.
2. **Antes de planificar o construir un módulo, leer `ROADMAP.md`** (backlog de ideas y estado por ola) y `Documentacion/olas_y_fuentes_de_capitulos.md` (detalle mecánico y presupuesto de capítulos).
3. **Antes de tocar animaciones, efectos o el aspecto de una pantalla**, leer `Documentacion/direccion_visual_juego.md`.
4. **Antes de escribir capítulos**, leer `Documentacion/roster_personajes_v3.md` para saber qué está diseñado, escrito o publicado.
5. **Ante cualquier corrección explícita de Willy** sobre formato, criterio, preferencia o regla de negocio durante la conversación: registrar la norma aprendida en `MEMORY.md` antes de cerrar la sesión. Esto no requiere que Willy lo pida.
6. **Al publicar algo en vivo**, repasar el bloque de ideas abiertas de `ROADMAP.md` y actualizar su estado en el mismo commit.

---

## 4. Contrato de Datos — `personajes.json`

Campos base: `id`, `nombre`, `mitologia`, `titulo`, `dones`, `historia`, `porque`, `atributos`, `colorCarta`, `icono`.

- `imagen`: ruta opcional a la ilustración del personaje (`imagenes/<id>.jpg`), en 3:4. Si está, el frente de la carta la muestra entera; si no está, el frente muestra el nombre con el tratamiento de su mitología. Ningún personaje la necesita para funcionar: es enriquecimiento visual, no un requisito.

- `atributos`: los seis, de 1 a 10, según `Documentacion/reglas_atributos.md` (techo, piso y tope de suma por nivel). Leerla antes de crear o cambiar una carta; `validar_repo.py` la comprueba.
- `tier`: `"dorado"` | `"plateado"` | `"normal"`. Estático. Define el tratamiento visual máximo al completar todos los capítulos: dorado (marco dorado + holográfico), plateado (marco plateado), normal (solo sello). El sello **"Historia completa"** aparece en toda carta completada, sin importar el tier. En partida Normal o Difícil, una carta con la historia completa **y leída** pasa a arcoíris, en los tres tiers.
- `capitulos`: array de `{ id, titulo, texto, porque, fuente, estado }`. El primero es siempre el base. `fuente` = `"descubrimiento"` o `<modulo>:<condicion>` (`cielo:`, `vinculo:`, `mapa:`, `ordena:`, `espejo:`, `reliquia:`, `encrucijada:`, `balanza:`, `puente:`, `mictlan:`).
- **Capítulos por tier:** dorado piso 3 sin techo; plateado 2-4; normal 1-3. Un personaje no está terminado hasta cubrir su piso. Los contadores publicados no se recalculan hacia abajo.
- `tags_secretos`: clasificadores latentes para sets temáticos. Nunca se muestran como texto plano.
- `pistas_historia`: 2 strings sobre su historia, de lo amplio a lo singular. Las usa el modo Fácil del Oráculo. Nunca nombran al personaje ni su mitología.
- `pistas_deduccion`: 3 strings, de lo amplio a lo singular. Las usa el modo Difícil del Oráculo. Nunca nombran al personaje.
- `preguntas`: los desafíos de los hilos en plateados y dorados. Cada hilo, salvo el último, hace una: mínimo 2 en plateados y 3 en dorados; si sobra una, es la del segundo intento. La correcta se guarda en `correcta`; el Oráculo mezcla las opciones al mostrarlas. Ni la pregunta ni las opciones nombran al personaje de la carta.
- Preguntas de lectura (otro archivo, `data/preguntas_lectura.json`): una por capítulo, `{ personaje, capitulo, texto, opciones, correcta, estado }`. Partidas Normal y Difícil, en la cara de capítulos de la Colección. Tienen que poder contestarse con el texto del propio capítulo, sin saber nada de afuera: con el largo en Difícil y con el común en Normal. Si el común no alcanza, la entrada lleva `corto: { texto, opciones, correcta }`, que se usa fuera de Difícil.
- `constelacion`, `espejo`: ids opcionales de vínculo con módulos.

---

## 5. Estructura Estándar para Documentar un Módulo

Cuando diseñes o documentes un módulo nuevo, usá esta estructura en `ROADMAP.md`:

* **Objetivo:** qué aporta al jugador, en una frase.
* **Disparador:** cómo se entra al módulo desde el hub.
* **Secuencia:** tabla | Paso | Sistema/Dato | Acción de la jugadora | Capítulo o resultado |.
* **Fuente de capítulos:** prefijo `fuente:` y cuántos capítulos aporta al presupuesto.
* **Excepciones:** qué pasa al fallar. Recordatorio: fallar nunca bloquea, a lo sumo da una versión menor del premio.

---

## 6. Mapa de Archivos

**En la raíz:** los HTML de entrada (`index.html`, `coleccion.html`, `oraculo.html`, `cielo.html`, `mapa.html`, `ordena.html`, `espejo.html`, `encrucijada.html`, `reliquias.html`, `duelo.html`), `nucleo.js` (estado y persistencia compartidos, key `feli-mitos-v2`, 5 perfiles), `app.js` y `estilos.css` (Colección), `hub.js` y `hub.css` (portada), `tema.css` y `pantalla.js` (lenguaje visual común de todas las pantallas), `ambiente.js` (la música de fondo de cada lugar; textos en `data/musica.json`), `festejo.js` (la carta que completa su historia cambia de metal en el momento, en cualquier juego), `iconos.js`, `iconos-ui.js`, `sw.js` y `fonts/`. Las librerías (Three.js y GSAP) viven en `lib/`.

**Minijuegos de las mitologías nuevas (diciembre 2026):** `balanza.html`, `puente.html` y `mictlan.html`, con sus archivos del mismo nombre en `modulos/`, `modulos/carta3d/` y `data/`. Comparten `modulos/aventura.js`. Ver `ROADMAP.md` §4 bis.

**La Lira de Orfeo (en borrador):** `lira.html`, `modulos/lira.*`, `modulos/lira-canciones.js`, `modulos/carta3d/lira.js` y `data/lira.json`. Ver `ROADMAP.md` §4 ter.

**El Árbol de los Dioses:** `arbol.html`, `modulos/arbol.*`, `modulos/carta3d/arbol.js` y `data/arbol.json`. Toda carta nueva se suma ahí. Ver `ROADMAP.md` §4 quinquies.

**El Duelo de Cartas:** `duelo.html`, `modulos/duelo.*`, `modulos/duelo-reglas.js`, `modulos/duelo-luna.js` (la Luna cuando se juega sola) y `modulos/carta3d/duelo.js`. Las luces que se siguen con el dedo son las de Las Reliquias (`reliquias-gestos.js` y `.css`). Ver `ROADMAP.md` §4 sexies.

**En `modulos/`:** `cielo.*`, `mapa.*`, `mapa-geo.js`, `ordena.*`, `espejo.*`, `oraculo.*`, `carrusel.js` y `motor-trazado.js` (motor SVG desacoplado, lo usan Cielo y Mapa) y `reliquias-gestos.js` (los juegos de uno y dos dedos de Las Reliquias). En `modulos/carta3d/`, todo lo que va en 3D: la apertura y la conversión de cartas, las entradas propias de los dorados (`doradas.js`, una `doradas-<mitología>.js` por cultura y sus piezas en `efectos-dorados.js`), los lugares de las cartas completas y el cierre de las de bronce (`lugares.js`), el templo del Oráculo (`oraculo.js`) con el sobre, los hilos y el telar (`sobre.js`), la vitrina de la Colección (`vitrina.js`), el agua de Espejo (`mundos.js`), la ilustración de Ordená (`cuadro.js`), el cielo (`cielo.js`), el mapa (`mapa.js`), las islas de la portada (`portada.js`, `islas-lejanas.js`, `islas-listas.js` y `formas.js`), el cruce de caminos (`encrucijada.js`) y la cámara de las reliquias (`reliquias.js` y `reliquias-formas.js`); las capas por personaje están en `imagenes/carta3d/` y los fondos y marcos de las pantallas en `imagenes/pantallas/`.

**En `data/`:** `personajes.json`, `capitulos_dificil.json` (textos densos, solo partida Difícil), `preguntas_lectura.json`, `galeria_obras.json`, `constelaciones.json`, `espejos.json`, `viajes.json`, `mitos_ordena.json`, `datos_ola1.json`.

**Documentación:**

| Archivo | Qué gobierna |
|---|---|
| `MEMORY.md` | Preferencias, reglas aprendidas y correcciones. **Leer primero, siempre.** |
| `Documentacion/fuentes/` | Cita que respalda cada texto, regla y lo que quedó sin confirmar. |
| `herramientas/fuentes.py` | Comprueba registro, huellas y citas. |
| `herramientas/validar_juegos.js` | Comprueba que todos los juegos se puedan resolver (§2.9). |
| `Documentacion/guia_del_juego.md` | **Guía del juego para Willy.** Se actualiza con cada cambio de reglas (§2.8). |
| `ROADMAP.md` | Ideas abiertas, estado por ola, checklist de publicación. |
| `Documentacion/olas_y_fuentes_de_capitulos.md` | Detalle mecánico de cada ola y presupuesto de capítulos. Gana sobre cualquier resumen. |
| `Documentacion/roster_personajes_v3.md` | Master del roster: composición, tiers, estado de producción por capítulo. |
| `Documentacion/spec_funcional.md` | Spec del hub, formato de carta, perfiles, dificultad, mecánica de cada módulo. |
| `Documentacion/roster_personajes.md` | Fichas heredadas v1, vigentes para personajes no tocados en v2/v3. |
| `Documentacion/contenido para mergear/` | Capítulos escritos sin volcar al JSON. |
| `Documentacion/direccion_visual_juego.md` | **Animaciones, efectos, cartas en 3D y pantallas.** Qué va en cada momento, con qué se hace y sus límites. |
| `Documentacion/lenguaje_visual.md` | **Botones, ventanas, letras, íconos y piezas comunes** (`tema.css`, `pantalla.js`, `iconos-ui.js`). Leerlo antes de hacer cualquier pantalla. |
| `Documentacion/estilo_visual_aprobado.md` | Acabado de las ilustraciones de personajes. |
| `Documentacion/mockups visuales/` | Historial de referencias. En animaciones lo reemplaza la dirección visual. |
| `skills/nuevo-personaje-mitos/SKILL.md` | Skill de producción visual controlada para generar una única imagen desde el ADN del repo y con preflight anti-clonación. |
| `herramientas/capas_carta3d.py` | Regenera las capas 3D de un personaje. Correrla siempre que cambie su ilustración. |
| `herramientas/capturar-pantallas.js` | No es parte del juego. Herramienta de Claude Code para sembrar un perfil de prueba y sacar capturas de las pantallas principales, así una revisión visual arranca viendo el juego real en vez de leer CSS. |
| `herramientas/islas/` | Taller de las islas de la portada y de los lugares de las pantallas (Oráculo, Balanza, Reliquias, Encrucijada, Mictlán y Puente de Rama): los modela en Blender y deja en `imagenes/islas/` e `imagenes/lugares/` la malla, las sombras y la luz. Correrlo si cambia un lugar o se suma un módulo. |
| `herramientas/volcar_ola3.py` | Pasa los capítulos nuevos de La Encrucijada y Las Reliquias a `personajes.json`. Solo al publicar. |
| `modulos/ensayo.js` | Prueba de módulos en borrador con `?borrador` en la dirección, sin tocar ninguna partida. |
| `Archivos anteriores/` | Superado. **No partir de estos archivos.** |

---

## 7. Skills operativas del proyecto

### Nuevo personaje Mitos

Cuando Willy diga `Usá Nuevo personaje Mitos para <PERSONAJE>` o una variante inequívoca, leer y ejecutar `skills/nuevo-personaje-mitos/SKILL.md`.

La invocación debe alcanzar por sí sola: no pedirle que copie prompts ni fichas ya guardadas en el repo.

La skill gobierna la generación visual de personajes y exige lectura real del repo, whitelist/blacklist, control anti-clonación y preflight antes de generar una única imagen. Si el repo deja un dato visual materialmente ambiguo o contradictorio, frenar en vez de completar por intuición.
