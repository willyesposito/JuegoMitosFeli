---
name: nuevo-personaje-mitos
display_name: Nuevo personaje Mitos
description: Genera una única ilustración de personaje de Mundo de Mitos estrictamente desde el ADN y canon visual del repo, con preflight anti-clonación y sin inventar rasgos ni escenarios.
---

# Skill — Nuevo personaje Mitos

**Regla vigente — 2026-11-04: riqueza narrativa e identidad mítica.** Priorizar que se entienda quién es el personaje y qué episodio representa. Se permiten prendas de cortes distintos, capas, tejidos, bordados, cierres, equipo, desgaste y objetos narrativos cuando aporten identidad o sentido a la escena; no hay un máximo fijo de prendas ni de detalles. Antes de generar, registrar los detalles elegidos en la ficha o el preflight y distinguir: (a) atributo o episodio respaldado, citando fuente; (b) interpretación artística autorizada, sin presentarla como dato del mito. La autorización general de Willy permite estas decisiones de diseño sin pedir aprobación por cada cierre o material. Para nuevos poderes, animales, símbolos de identidad o hechos narrativos, verificar la fuente y actualizar la ficha antes de dibujarlos. No agregar por rutina ni copiar el mismo kit entre personajes. Mantener rostro, identificador, acción, silueta y jerarquía legibles. Revisar también las omisiones de elementos exigidos; respetar condiciones y alternativas. Esta regla reemplaza las prohibiciones generales de adornos, el inventario cerrado absoluto y la base lisa obligatoria. Las exclusiones específicas contra errores míticos, anacronismos y clones siguen vigentes salvo decisión posterior expresa. La excepción fotográfica de Frigg terminó en diciembre de 2026: su imagen vigente usa el acabado común.

**Regla vigente, 2026-12-22: más magia, sin llegar a dar miedo y fiel al mito.** Está en `Documentacion/estilo_visual_aprobado.md` §7 y vale para toda ilustración nueva o rehecha.

Detalle y decisiones individuales: `Documentacion/criterio_riqueza_narrativa_2026-11-04.md`. Ante contradicción con restricciones anteriores de detalle, rige esta decisión.

## 0. Primer paso operativo obligatorio — historial de fallas

Antes de extraer fichas, diseñar, redactar un prompt, preparar el preflight o llamar al generador, **leer completo** [Documentacion/memoria_fallas_generacion_imagenes.md](../../Documentacion/memoria_fallas_generacion_imagenes.md) desde la rama solicitada. Esta lectura también es obligatoria antes de modificar esta skill.

- Si el archivo no está disponible o la salida se trunca, completar la lectura por partes. Si no es posible, **frenar**.
- Extraer las fallas aplicables al personaje y convertirlas en controles verificables del intento actual.
- No usar imágenes fallidas como canon o referencia de estilo.
- No generar para comprobar si una duda se resuelve sola.
- Las instrucciones explícitas de Willy delimitan escritura, cantidad de imágenes y publicación. Esta skill no amplía esos permisos.


## Invocación

Activar esta skill cuando Willy diga una variante equivalente a:

`Usá Nuevo personaje Mitos para <PERSONAJE>`

Si falta el nombre del personaje, pedir únicamente ese dato.

La invocación completa debe bastar. No pedir que el usuario copie prompts, pegue fichas ni reconstruya decisiones ya guardadas en el repo.

---

## Objetivo

Generar **UNA sola imagen** de un personaje de `willyesposito/JuegoMitosFeli` respetando estrictamente el canon y ADN visual del repo.

La prioridad de la skill es, en este orden:

1. fidelidad al personaje definido en el repo;
2. diferenciación real respecto del resto del roster;
3. coherencia con el lenguaje visual aprobado de la colección;
4. atractivo de la ilustración.

Una imagen atractiva pero infiel **es un fallo**.

---

## Principio rector

**La imagen sale del repo, no del conocimiento general del modelo sobre mitología.**

No completar huecos mediante:

- conocimiento mitológico externo;
- arquetipos de fantasía;
- cultura pop;
- películas, series, cómics o videojuegos;
- asociaciones visuales automáticas;
- imágenes generadas previamente de otros personajes.

Si un elemento no está autorizado por las fuentes del repo, no debe aparecer.

---

## 1. Carga obligatoria de fuentes

Antes de redactar el prompt de imagen, leer desde la rama vigente del repo, como mínimo:

0. `Produccion/<id>.md` — la orden de producción del personaje, si ya existe. Cuando existe,
   **gana sobre todo lo demás** y alcanza por sí sola junto con el estilo: está precompilada
   justamente para que no haya que reconstruir el canon desde 500 KB en cada generación.
1. `Documentacion/estilo_visual_aprobado.md` — **el estilo vigente.** Cine de animación 3D
   familiar, con el acabado calibrado por `imagenes/teseo.jpg` y el registro emocional por
   `imagenes/hermes.jpg`. Tercera y vigente versión del 2026-09-14: su §0 explica por qué las
   dos anteriores fallaron y no hay que volver a ellas.
2. `CLAUDE.md` y `MEMORY.md`
3. `Documentacion/guia_visual_maestra_v2_1.md` — su §1 está superada por el archivo de estilo;
   el resto sigue vigente.
4. `Documentacion/adn_visual_personajes_v1.md`
5. `Documentacion/matriz_adn_visual_numerica_v1.md`
6. `Documentacion/referencia_visual_zeus_aprobada.md`
7. `Documentacion/roster_personajes_v3.md`
8. `personajes.json`

Si existe una referencia visual aprobada específica del personaje objetivo, leerla también y darle precedencia en decisiones puramente visuales de ese personaje.

No afirmar que se leyó un archivo si no se pudo abrir realmente. La descarga y una salida truncada no equivalen a lectura: leer las reglas generales completas y la ficha completa del objetivo y de cada personaje de riesgo. Recuperar por partes cualquier tramo necesario omitido. En el preflight declarar qué fuentes y secciones se leyeron y la rama utilizada.

**Prohibido abrir imágenes de otros personajes** (cambio del 2026-09-14). Ni como referencia
de estilo, ni para compararse, ni para "no repetir" una cara. El estilo se hereda por el texto
de `estilo_visual_aprobado.md`. Para no repetir a otro personaje hay que mirarlo, y lo que
sobrevive hasta el generador es su vocabulario visual, no la intención de evitarlo: así se
produjo el clon Teseo → Hermes → Perseo. La única imagen que se abre es la propia, después de
generarla, para el gate posterior.

### Precedencia

En caso de tensión entre fuentes:

- `personajes.json` y `roster_personajes_v3.md`: canon, identidad, objetos, mitología, tier y contenido funcional;
- ficha individual en `adn_visual_personajes_v1.md`: anatomía, silueta, pose, composición, identificadores y riesgos de parecido;
- referencia visual aprobada específica: apariencia concreta ya validada para ese personaje;
- `guia_visual_maestra_v2_1.md`: lenguaje visual común;
- `matriz_adn_visual_numerica_v1.md`: control comparativo y colisiones;
- `estilo_visual_aprobado.md`: acabado, luz, materiales y registro, para todos los personajes.

No inventar una solución para reconciliar contradicciones. Si hay una contradicción real que cambia la imagen, detener la generación y señalarla.

---

## 2. Regla crítica sobre referencias visuales

**Desde el 2026-09-14 no se usa ninguna imagen como referencia.** El acabado se hereda por el
texto de `estilo_visual_aprobado.md`, que describe en prosa el estilo de animación 3D calibrado
por Teseo. Pasarle una imagen completa al generador con la aclaración "sólo estilo" no impide
que copie pose, fondo y cara: está probado dos veces en este repo, en el intento 5 de Agamenón
y en las 24 imágenes generadas con el punto 6 del prompt maestro anterior.

Para generar un personaje nuevo:

- no editar una imagen de otro personaje;
- no usar una imagen de otro personaje como base de transformación;
- no transferir su pose;
- no transferir su fondo;
- no transferir su cámara;
- no transferir su distribución de masas;
- no transferir su paleta;
- no transferir vestuario, cara, cabello o accesorios.

- no abrir ninguna imagen del roster, ni para inspirarse ni para diferenciarse.

La generación de un personaje nuevo empieza **desde texto y desde cero**, siempre.

### Rehacer una ilustración que ya existe (2026-12-22)

Es la única excepción: se adjunta **la imagen actual del mismo personaje**, nunca la de otro, y se pide una edición. Así se hicieron las ocho aprobadas en diciembre. El pedido lleva tres bloques:

- **CAMBIAR:** el episodio elegido, con fuente, y qué se tiene que ver de él.
- **NO TOCAR:** rostro, edad, pose y todo lo que ya funciona.
- **REGLAS:** formato 3:4, sin texto, acabado de animación, sin miedo ni violencia.

Un pedido por conversación. Si el resultado trae un detalle que contradice el mito, se corrige o se descarta. En los pedidos a herramientas externas no va ningún dato de la jugadora.

---

## 3. Extracción del ADN del personaje

Antes de generar, escribir la orden de producción en `Produccion/<id>.md` con estos campos
exactos. **Se escribe en el repo, no se arma internamente en cada ejecución:** reconstruirla
cada vez desde 500 KB de fuentes es lo que produce truncamiento silencioso y huecos rellenados
por intuición. Ver `Produccion/sif.md` como modelo.

- personaje;
- mitología;
- tier;
- morfología / familia de encuadre;
- firma de silueta;
- densidad visual;
- edad aparente;
- contextura / masa corporal;
- geometría de rostro;
- cabello / anatomía superior equivalente;
- dirección corporal;
- acción y pose;
- apertura corporal;
- composición;
- espacio negativo;
- identificador principal;
- pistas secundarias autorizadas;
- escenario autorizado;
- requisitos del avatar circular;
- riesgos de parecido.

No completar campos ausentes por intuición. Usar `[FALTA: ...]` y frenar si el faltante afecta materialmente la generación.

---

## 4. Whitelist: qué SÍ puede entrar en la imagen

Antes de generar, convertir la ficha y las decisiones narrativas en una **lista positiva trazable**, abierta al enriquecimiento documentado del 2026-11-04.

El prompt de imagen sólo puede contener elementos derivados de:

1. rasgos obligatorios de la ficha individual;
2. pistas secundarias expresamente autorizadas;
3. ambiente necesario para la acción definida;
4. lenguaje general de acabado de la guía maestra;
5. detalles de diseño narrativo autorizados por la regla del 2026-11-04 y declarados en el preflight.

Todo objeto, animal, símbolo, arma, tatuaje, tocado, color de cabello, efecto mágico, edificio, vehículo, criatura o decoración debe poder rastrearse a una fuente del repo.

Si falta traza, documentar el diseño funcional o artístico bajo la autorización general; para un nuevo atributo mítico, investigar y registrar la fuente antes de incorporarlo. Esta trazabilidad también alcanza a broches, cierres visibles, remaches ornamentales, insignias, joyas, calzado y dibujos del objeto principal. Un detalle funcional sin contenido identificatorio puede simplificarse; no inventar motivos ni transformar esa simplificación en nuevo canon. Mostrar una lista objeto/detalle → fuente; si falta una decisión material que no pueda omitirse, marcar `[FALTA: ...]` y frenar.

---

## 5. Blacklist: qué NO puede aparecer

Aplicar siempre estas prohibiciones salvo autorización expresa del personaje objetivo:

- Olimpo como fondo automático;
- templo griego como decoración automática;
- cielo azul con nubes como fondo automático;
- acantilado o roca-pedestal heroica automática;
- pose `objeto elevado + otra mano abierta hacia cámara`;
- frontalidad majestuosa genérica;
- túnica blanca + manto azul + oro como uniforme de dioses griegos;
- coronas o laureles inventados;
- tatuajes inventados;
- cuernos inventados;
- alas inventadas;
- armas inventadas;
- animales acompañantes inventados (valen los que son del episodio, con fuente);
- efectos mágicos inventados o decorativos agregados por fuera del identificador (partículas,
  chispas, estelas, purpurina, runas flotando, aura de cuerpo entero, halo detrás de la cabeza).
  **No confundir con la manifestación del don de `estilo_visual_aprobado.md` §7**, que sí está
  autorizada: ahí lo que se enciende es el identificador propio del personaje, no un efecto nuevo;
- pelo multicolor porque el personaje se relacione con colores, luz o arcoíris;
- rasgos tomados de Marvel, Disney, DC, anime conocido, videojuegos u otra franquicia;
- iconografía moderna no documentada;
- pseudo-texto o inscripciones;
- el mismo rostro base de otro personaje;
- el mismo cuerpo base con distinto accesorio;
- el mismo fondo usado para indicar simplemente una mitología.

**Regla de escenario:** el escenario debe pertenecer al personaje o a su acción. La mitología por sí sola no autoriza arquitectura, paisaje ni clima.

---

## 6. Control anti-clonación obligatorio

Usar `matriz_adn_visual_numerica_v1.md` y las fichas textuales para detectar al menos los **3 personajes de mayor riesgo visual** para el objetivo.

La comparación no se resuelve sólo por distancia numérica. Cruzar:

- morfología;
- lectura visual;
- edad;
- masa y anchura;
- geometría facial;
- contorno superior;
- apertura corporal;
- dinamismo;
- verticalidad;
- materialidad;
- identificador;
- pose;
- contexto semántico.

Para cada personaje de riesgo, definir al menos:

- un separador de silueta;
- un separador de pose;
- un separador de composición.

El personaje objetivo no pasa a generación si su diferencia depende solamente de:

- color;
- fondo;
- cambiar el objeto sostenido;
- cambiar el peinado;
- cambiar una prenda superficial.

### Prueba de silueta

Imaginar la figura como una mancha negra. Debe seguir diferenciándose de los principales riesgos de parecido.

### Prueba de pose

No reutilizar una pose estructural de una referencia aprobada o de un personaje cercano.

### Prueba de avatar

El tercio superior debe conservar rostro/foco principal + una pista identificatoria sin depender del fondo completo. En el prompt esto se expresa únicamente mediante posiciones y espacio disponible. No pedir un avatar, retrato secundario, círculo, medallón, inset, panel o interfaz como contenido visible. Las duplas/grupos oficiales conservan su número de integrantes; nunca duplicar al mismo sujeto para mostrar una vista secundaria.

---

## 7. Construcción del escenario

El fondo se diseña **después** del personaje, nunca antes.

Orden:

1. acción del personaje;
2. espacio que esa acción necesita;
3. pistas ambientales autorizadas;
4. fondo mínimo suficiente.

El fondo debe ser subordinado y específico.

Ejemplos de lógica correcta:

- si la ficha habla de flota, la flota puede estructurar el fondo;
- si habla de telar, la escena puede ser doméstica;
- si habla de Yggdrasil, la corteza/rama puede dominar el entorno;
- si no habla de Olimpo, no se agrega Olimpo por tratarse de una divinidad griega.

---

## 8. Lenguaje visual común que SÍ se hereda

De la guía maestra y de las referencias aprobadas puede heredarse:

- ilustración digital pulida;
- lectura inmediata;
- alto nivel de terminación;
- volumen claro sin fotorrealismo;
- expresividad facial;
- materialidad diferenciada;
- color y luz limpios;
- formas legibles a tamaño de carta;
- carácter coleccionable;
- aventura y personalidad sin amenaza;
- composición prevista para avatar circular.

No convertir estas propiedades en una composición única.

### Gate de estilo de animación

Comparar contra `Documentacion/estilo_visual_aprobado.md` y exigir por separado:

- **fotograma de película de animación 3D:** volumen sólido y superficie pulida. Ni fotografía,
  ni pintura al óleo con pincelada, ni 2D plano con contorno negro o cel shading;
- estilización moderada: proporciones creíbles con la cabeza apenas mayor que lo real, sin cara
  redondeada, sin cabeza de gnomo y sin proporciones de muñeco;
- ojos grandes y muy expresivos, y **cejas gruesas, marcadas y actuadas**: son el centro de la
  actuación, como en `teseo.jpg`;
- rasgos simplificados con intención y **contextura juvenil y liviana por defecto**: sin
  abdominales marcados, sin deltoides separados, sin bíceps de gimnasio, sin espalda en V. La
  masa corporal y la anchura de hombros las fija la §4 de la orden, ya traducidas a palabras, y
  ese dato manda sobre cualquier intuición sobre qué cuerpo le "corresponde" a un dios o a un
  héroe;
- edad resuelta por estructura y actuación dentro del vocabulario de la animación, nunca por
  cara redonda con ojos enormes;
- materiales netamente diferenciados **en versión estilizada**, sin microtextura fotográfica, y
  pelo en mechones sólidos agrupados;
- luz cinematográfica con contraluz y rebote, y fondo con profundidad de campo real;
- **atributos característicos presentes:** las pistas secundarias autorizadas y la vestimenta
  autorizada de la orden van en la imagen, no son opcionales. Entre una carta pelada y una con
  tres objetos autorizados, van los tres; el único límite es que nada tape la cara ni el
  identificador principal;
- **magia visible y obligatoria** (§7): estos personajes no existen en la vida real y la carta
  tiene que decirlo. El identificador en actividad, el entorno reaccionando, y el fenómeno del
  don sin timidez: estela, chispas, partículas, luz propia que ilumina de verdad, deformación
  del aire, materia que responde. Cuatro reglas y ninguna más: nace del don y se puede señalar
  de dónde salió; no tapa la cara ni el identificador; el color sale del don o del material y
  nunca es el dorado por default; el fenómeno es propio de ese personaje y no el mismo de las
  otras 84. Queda afuera el aura que disuelve la silueta, el halo detrás de la cabeza, las runas
  flotando y el efecto que no se pueda trazar. **Una carta sobria es una carta fallada;**
- registro entre la concentración despierta de Teseo y la alegría abierta de Hermes, sin
  obligación de sonrisa, sin amenaza, sin gravedad épica de monumento y sin la misma solemnidad
  genérica de otra carta.

"Adulto", "anciano", "guerrero", "rey" o "poderoso" autorizan estructura adulta dentro del
vocabulario de la animación. Lo que siguen sin autorizar es amenaza, crueldad, violencia ni
oscuridad temática: el estilo es cómo se dibuja, no qué se muestra, y `CLAUDE.md` §2.2 y §10 de
la guía maestra no se flexibilizan.

**Dos calibraciones, cada una en lo suyo:** `imagenes/teseo.jpg` fija el acabado y la anatomía;
`imagenes/hermes.jpg` fija **sólo el registro emocional**. De hermes.jpg no vuelven ni el
templo, ni el cielo azul de default, ni el broche inventado, ni las estelas y chispas.

Quedan derogadas las instrucciones anteriores de esta skill sobre lectura de aventura infantil
con cabeza agrandada y rasgos redondeados, la calibración derivada de Odín, y también la
calibración semirrealista con pintura visible que la reemplazó por unas horas el 2026-09-14.

Ordenar el prompt: estilo de animación 3D → identidad → acción/silueta → inventario narrativo trazable →
manifestación del don → encuadre/contexto → exclusiones breves.

---

## 9. Preflight obligatorio antes de llamar al generador

Mostrar al usuario el preflight completo, sin pedir aprobación adicional si todo está resuelto:

**Personaje:** <nombre>

**Debe verse:** 4–8 rasgos esenciales.

**No debe aparecer:** 4–8 contaminaciones principales relevantes para ese personaje.

**Separación:** principal personaje de riesgo + diferencia obligatoria de silueta/pose.

**Escenario:** una frase que explique por qué ese fondo surge del repo.

Añadir fuentes/alcance de lectura, observaciones de la referencia real, ficha de producción, inventario trazable y al menos tres comparaciones con separadores de silueta, pose y composición. Mostrar todos los gates, cada uno con evidencia concreta. Sólo entonces generar si todos pasan.

### Gate de producción

Sólo generar si todas son `SÍ`:

1. ¿La identidad visual está respaldada por el repo?
2. ¿Cada objeto importante está autorizado?
3. ¿El escenario está respaldado por la ficha o la acción?
4. ¿La pose pertenece al personaje y no a una referencia?
5. ¿Cada objeto autorizado tiene un lugar concreto en la pose? Si alguno no entra, **se ajusta
   la pose, no se descarta el objeto**, y el ajuste se declara acá. Tres Hermes salieron sin
   caduceo porque su firma de silueta pedía los dos puños cerrados en carrera.
6. ¿Hay separadores claros frente a sus riesgos de parecido?
7. ¿El avatar puede conservar identidad?
8. ¿No se está usando otra imagen de personaje como base de transformación?
9. ¿No se agregó cultura pop ni iconografía externa?
10. ¿Se leyó completo el historial de fallas y se tradujeron las aplicables en controles de este intento?
11. ¿Se evitó abrir cualquier imagen de otro personaje?
12. ¿El prompt exige el **fotograma de animación 3D**: volumen pulido, estilización moderada,
    cejas actuadas y materiales estilizados, sin foto, sin óleo y sin 2D plano?
13. ¿El prompt nombra la masa corporal y la anchura de hombros de la §4 de la orden **en
    palabras**, y no sólo como número de la tabla de siglas?
14. ¿El prompt pide el fenómeno mágico del don, trazado al identificador, y no una carta sobria?
15. ¿El prompt **nombra uno por uno** los elementos autorizados de la §5 de la orden, incluidos las pistas secundarias y la vestimenta autorizada, para que entren en la imagen?
16. ¿La cantidad de sujetos es la del personaje oficial, sin duplicados, inset, paneles ni avatar visible?
17. ¿Incluye formato 3:4, encuadre completo y escala de la familia, margen de seguridad y cero texto?
18. ¿Los detalles pequeños también tienen trazabilidad o se omitieron?
19. ¿No hay faltantes materiales ni contradicciones que cambien la imagen?

Un SÍ del preflight confirma la preparación, nunca el resultado futuro. Si alguna respuesta es `NO` o `NO VERIFICADO`, **no generar**. Explicar el bloqueo exacto.

---

## 10. Generación

Una vez superado el preflight:

- generar **una sola ilustración**;
- formato vertical 3:4;
- sin texto visible;
- respetar cuerpo entero cuando la familia de encuadre lo requiera;
- priorizar personaje → identificador → contexto;
- mantener suficiente espacio negativo;
- conservar la zona alta útil para recorte, sólo como restricción invisible de encuadre;
- no generar variantes ni paneles comparativos;
- no mezclar dos personajes en una misma imagen salvo que el personaje oficial sea dupla o grupo.

Nunca generar una segunda imagen automáticamente para “corregir” una primera que salió mal. Si el resultado falla, detenerse y esperar una nueva instrucción del usuario.

---

## 11. Gate posterior obligatorio y criterio de fallo

Después de generar, abrir visualmente la imagen completa y compararla con la referencia real. Revisar también rostro, manos, identificador, cierres/adornos, pies y bordes a suficiente tamaño. No declarar éxito sólo porque se ejecutó el generador.

Mostrar esta tabla con `SÍ`, `NO` o `NO VERIFICADO` y evidencia visible por fila:

1. Formato 3:4 verificado por dimensiones reales.
2. Una escena y cantidad exacta de sujetos del personaje oficial; sin duplicado ni vista secundaria.
3. Cero texto/pseudo-texto, paneles, marcos o interfaz no autorizados.
4. Edad, anatomía, rostro, cabello y firma de silueta fieles.
5. Pose, dirección corporal y relación de la mano/acción con su destino verificables.
6. Identificador correcto, legible y sin iconografía inventada.
7. Vestimenta, objetos, accesorios y detalles pequeños dentro de la lista positiva, **y la lista
   positiva efectivamente mostrada**: las pistas secundarias autorizadas son para mostrar, no sólo
   para permitir.
8. Escenario autorizado y subordinado.
9. Cuerpo completo cuando corresponda, escala de encuadre y margen de seguridad.
10. Anti-clonación: comparar por separado rostro/cuerpo, silueta, pose y composición contra los riesgos.
11. Estilo de animación: los doce puntos del gate de `estilo_visual_aprobado.md` §9, uno por uno.
12. **Omisiones:** qué elementos autorizados por la orden no aparecieron y por qué. El inventario cerrado se incumple por omisión igual que por exceso, y hasta el 2026-09-14 ningún control miraba este lado.
13. Seguridad emocional: sin amenaza, violencia ni contenido adulto.
14. Recorte de identidad comprobado: rostro/foco y pista propia permanecen completos y legibles.

Para el último control, probar un recorte de inspección en copia mediante una herramienta disponible, sin modificar la imagen ni generar otro activo. No presentar esa copia como ilustración adicional ni insertarla en la imagen. Si no se puede comprobar el recorte, declarar `NO VERIFICADO`, no SÍ por intuición.

**Basta un NO o NO VERIFICADO para detener la ejecución.** Un fallo visible determina `FALLIDO`; si sólo faltan comprobaciones, usar `NO VALIDADO`. No retocar, regenerar ni reinterpretar el canon para salvar el resultado. Sólo cuando todos los controles sean SÍ se puede decir “pasa la revisión”; la aprobación de Willy no se presume.

### Registro al fallar

Agregar una entrada al historial siguiendo su plantilla, preservando las anteriores, cuando la escritura esté autorizada. Registrar también errores de evaluación y falsos SÍ. Si está prohibido editar el repo, mostrar la entrada propuesta sin escribirla. Nunca afirmar que se guardó sin verificar la escritura. Una nueva instrucción para probar de nuevo habilita una única generación adicional, después de releer el historial y resolver los gates.

### Incumplimientos que invalidan la imagen

Una imagen se considera fallida si contiene cualquiera de estos problemas:

- rasgo no autorizado;
- escenario genérico de mitología no respaldado por la ficha;
- contaminación de otro personaje;
- pose clonada;
- cultura pop reconocible;
- identificador equivocado;
- objeto inventado;
- anatomía o edad incompatibles;
- fondo que compite con la identidad;
- pérdida de la firma de silueta;
- imposibilidad de obtener un avatar reconocible.

**Que la imagen sea linda no compensa ninguna de estas fallas.**

---

## 12. Ejemplo de invocación

`Usá Nuevo personaje Mitos para Agamenón.`

La skill debe leer el repo, preparar el preflight y generar una sola carta de Agamenón sin que Willy tenga que pegar ningún prompt adicional.
