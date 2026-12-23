# Lenguaje visual

**Cómo se ve todo lo que no es una escena: botones, ventanas, textos, listas, avisos.** Pedido de Willy del 2026-12-22: rediseñar cada pantalla, cada opción y cada botón con un solo lenguaje que combine con la portada. Las animaciones y las escenas en 3D siguen en `direccion_visual_juego.md`.

## La idea

El juego pasa de noche, entre templos con fuego adentro. Entonces la interfaz es **noche, bronce y luz**: placas de noche violeta con canto de metal, letras de inscripción antigua, y oro solo donde hay algo para hacer o algo ganado. Nada de vidrio, emojis ni botones de colores.

## Cómo se arma una pantalla

1. Cada HTML carga `tema.css` primero y después el CSS del módulo. En los scripts van `nucleo.js`, `iconos-ui.js` y `pantalla.js`, en ese orden.
2. El CSS del módulo agrega **solo lo propio**: la escena, el tablero, las cartas. Si repite un botón, una ventana o un encabezado, está mal.
3. De arriba hacia abajo: `.barra`, `.guia`, el juego y `.catalogo`. Atrás, la escena (`.lienzo`) o su imagen fija (`.lamina`).
4. Cada módulo define su luz en `body`: `--luz` (el color que ilumina ese lugar) y `--tinte` (la noche de ese lugar, en números r, g, b).

## Piezas

| Pieza | Clase | Cuándo |
|---|---|---|
| Barra de arriba | `.barra` con `.moneda` (volver), `.barra-titulo` y `.barra-cuenta` | En toda pantalla. Sin subtítulo: lo que hay que hacer lo dice la guía. |
| Sobres e hilos | `.bolsa` | Lo pone solo `pantalla.js` en toda pantalla con `.barra` que tenga `.barra-cuenta`, y en la portada. Lleva al Oráculo. No se escribe en el HTML. |
| Guía | `.guia` | Una frase con lo que toca hacer ahora. Cambia con el juego. |
| Botón principal | `.boton.boton--oro` | La tablilla con asas de las inscripciones antiguas. **Uno solo por pantalla.** |
| Botón | `.boton` | El resto de las acciones. |
| Botón llano | `.boton.boton--llano` | Lo que casi nunca se usa. |
| Borrar o reiniciar | `.boton--peligro`, `.renglon--peligro` | Siempre con pregunta antes. |
| Botón redondo | `.moneda` | Volver, opciones, reiniciar, cerrar. Lleva `aria-label`. |
| Placa | `.placa` | Superficie para leer o agrupar. No se anida una dentro de otra. |
| Ventana | `.velo` + `.ventana.placa`, o las funciones de `pantalla.js` | Preguntas y opciones. |
| Renglón | `.renglon` | Una opción dentro de una lista: ícono, texto, estado. |
| Hoja | `hojaCapitulo()` | El capítulo que se acaba de encender. Igual en todos los módulos. |
| Catálogo | `llenarCatalogo()` con `fichaCatalogo()` | La fila de abajo para elegir qué jugar. Deja a la vista el elegido. |
| Elegir entre dos | `.dilema` con botones, y `.activo` en el elegido | Dos opciones que cambian lo que se ve en la misma pantalla. Por ejemplo, El norte o Egipto en Espejo. |
| Pantalla sin nada todavía | `.vacio.placa` | Dice por qué está vacía y lleva con un botón a donde se resuelve. |
| Texto de historia | `.relato` y `.porque` | Todo capítulo y todo "¿Por qué?". |
| Progreso | `.progreso` con `<i>` | Tramos, no porcentajes. |
| Aviso | `avisar(texto, icono)` | Algo que pasó y no pide respuesta. |
| Guarda griega | `.greca` | Debajo del título de una ventana u hoja. En ningún otro lado. |

`alert`, `confirm` y `prompt` no se usan: están `informar()`, `preguntar()` y `pedirNombre()`.

## Las cartas

- **La carta plana** es la ilustración detrás de un marco de metal con relieve. Los marcos están en `imagenes/pantallas/marco-<mitologia>-<bronce|plata|oro>.webp` y son fotos del marco en 3D, así la carta plana y la que gira se ven iguales. Una mitología nueva necesita su marco en 3D (`imagenes/carta3d/comun/`) y sus tres fotos. Griega, nórdica, romana y egipcia ya los tienen.
- En la Colección, el metal dice cuánto se avanzó: bronce, plata, oro o arcoíris (`metalDe()` y `cartaPlana()` en `app.js`). En Espejo solo distingue los dos mundos: oro para Grecia, plata para el otro.
- **El dorso**, solo con la historia completa, muestra el lugar del personaje de noche y sin nadie (`imagenes/carta3d/<id>-fondo.webp`), oscuro en el centro para leer. Los seis atributos forman una figura de seis puntas (`figuraAtributos()` en `app.js`), distinta en cada personaje, con el número al lado de cada punta. El mismo lugar, desenfocado, llena la pantalla detrás. Sin completar es violeta liso, para no adelantar el premio.
- **Las miniaturas** (`imagenes/mini/<id>.jpg`) miden 396 × 528. Las de 180 × 240 se ven borrosas en la grilla.
- Al abrir una carta en la Colección, `modulos/carta3d/vitrina.js` la muestra en 3D y se gira con el dedo. Sin 3D queda la carta plana, que se da vuelta igual.

## Letras

- **Cinzel**: títulos, nombres de personajes y el botón principal. Nunca un párrafo.
- **Alegreya**: las historias. Es una letra hecha para leer libros.
- **Alegreya Sans**: todo lo demás.
- Mínimo 16 px, y 20 px en las historias. Texto claro sobre fondo oscuro; si detrás hay una escena, con sombra.

## Color

Oro `#ffd867` para lo que se puede hacer o ya se ganó. Marfil `#fbf6ea` para leer. Acierto en verde laurel `#8fe0a8`, error en arcilla `#ff9e7a`, nunca rojo de alarma. Cada mitología conserva el suyo: dorado griega, hielo nórdica, cobre romana.

## Íconos

Salen todos de `iconos-ui.js`, con `iconoUI("clave")`. Dos tonos: línea y zona llena (`class="m"`). Si falta uno, se dibuja ahí con el mismo trazo. Tienen que ser objetos del mundo del juego cuando se pueda: la lámpara de aceite para el "¿Por qué?", la balanza para Normal, la antorcha para una pista.

## Movimiento

- Un botón se hunde apenas al tocarlo. Las ventanas llegan desde abajo en un tercio de segundo. De una pantalla a otra se funde en la noche.
- Todo respeta "reducir movimiento".
- Lo espectacular se guarda para los momentos ganados: abrir una carta, convertirla, encender un capítulo.

## Tablet y pantallas grandes

- Desde 600 px de ancho y de alto, `tema.css` agranda las letras y los espacios y deja que la pantalla use todo el ancho.
- Tablet acostada (desde 900 px de ancho): la escena va de un lado y el texto del otro, igual que en un celular acostado. Cada módulo lo resuelve en su CSS con la condición `(min-width: 900px) and (min-height: 600px) and (orientation: landscape)`.
- Toda pantalla nueva se mira en 390x844, 844x390, 820x1180 y 1180x820. Ningún botón puede quedar fuera de la pantalla.

## Ícono para instalar el juego

- El templo dorado con el fuego del Oráculo, en `imagenes/icono/`: 180 para iPhone y iPad, 192 y 512 para Android, y uno "recortable" con aire alrededor porque Android lo recorta en círculo. El nombre y los colores están en `manifest.webmanifest`.
- Todo HTML nuevo lleva las mismas seis líneas que siguen a `icono.svg` en los demás.

## Lo que todavía no está

Decisión de Willy (2026-12-22): lo que no está disponible se ve en gris o en construcción, no se esconde. Sale solo de los datos, no hay nada que prender a mano:

- **Una isla** está en construcción mientras su archivo de `data/` no tenga ningún elemento en `"publicado"`: gris, con andamios, y al tocarla una ventana cuenta qué va a ser (campo `espera` de `MODULOS`, en `hub.js`).
- **Una carta** cuyo personaje no tiene ningún capítulo publicado no se muestra: la Colección solo tiene las cartas ya ganadas (decisión de Guille, 2026-12-22, posterior a la anterior). No entra al Oráculo ni a ninguna cuenta, así la colección siempre se puede completar.

Los marcos hindú (flores de loto) y azteca (greca escalonada) siguen el mismo armado que los demás: uno con relieve para la carta en 3D y tres planos, uno por metal.

## Un mundo nuevo en el Espejo

El tablero ya está preparado para más de un mundo. El selector ("El norte" / "Egipto") reemplaza al título de la fila de abajo y aparece solo cuando los dos tableros se pueden jugar.

- Los mundos están en `MUNDOS`, en `modulos/espejo.js`. Un par sin `mundo` es del norte.
- El cielo de Egipto y su luz están en `modulos/carta3d/mundos.js` (función `mundo`). Sin 3D se ve `imagenes/pantallas/espejo-egipto.webp`.
- Al unir esta rama con la de Egipto (PR 74), en `espejo.html`, `modulos/espejo.js`, `modulos/espejo.css`, `app.js`, `estilos.css` e `iconos-ui.js` vale la versión de esta rama. De la otra se toman los datos, `nucleo.js`, `hub.js` y las imágenes. Las diez miniaturas egipcias hay que rehacerlas a 396 x 528, como las demás. Se probó así, en una copia aparte, con todo publicado.
- `herramientas/capas_carta3d.py` suma las zonas de las dos ramas.
