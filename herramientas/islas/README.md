# Taller de lugares preparados

No es parte del juego. Es el taller donde se preparan las islas de la portada y los lugares de algunas pantallas: la piedra, las tejas, las telas, los metales y las sombras se calculan una sola vez, acá, con Blender. El juego solo los dibuja, y así se ven mejor y cuestan menos.

Hace falta volver a correrlo si cambia la forma de uno de esos lugares o si se suma un módulo. Mientras un lugar no tenga sus archivos, el juego muestra la versión simple, que arma él mismo.

Se corre desde una carpeta de trabajo vacía, fuera del repo, con el juego servido en `http://localhost:8130`.

## Las islas de la portada

1. `node saca.js`: saca las piezas de cada isla (`modulos/carta3d/portada.js`, `islas-lejanas.js`), un `<id>.json` por isla.
2. `python isla.py <id> ver 8`: imagen rápida de prueba, `ver-<id>.png`.
3. `TAM=2048 python isla.py <id> hornear 14`: calcula la isla. Tarda unos cuatro minutos.
4. `python empaca.py <id>`: deja en `imagenes/islas/` la malla (`.bin`), cómo se ve de noche (`-noche.webp`) y lo que suma su propia luz (`-luz.webp`).

`luna.py` dibuja la luna.

## Los lugares de las pantallas

`lugar.py` los modela enteros, sin partir de las piezas del juego. Están pensados para verse desde adentro: lo que ninguna cámara del juego alcanza a ver no se calcula, y lo que está cerca recibe más detalle.

| Nombre | Pantalla | La usa |
|---|---|---|
| `templo` | El Oráculo | `oraculo.js` |
| `sala` | La Balanza de Maat (antes, `node signos.js`) | `balanza.js` |

1. `TAM=960 python lugar.py <nombre> ver 8`: imagen rápida.
2. `MIDE=1 python lugar.py <nombre> hornear 1`: solo dice cuánto de la textura se aprovecha y cuántos puntos tiene, sin calcular.
3. `TAM=3072 python lugar.py <nombre> hornear 10`: calcula el lugar. Tarda unos ocho minutos. Con `MALLA=1` rehace solo la malla.
4. `python empaca.py --lugar <nombre>`: deja los tres archivos en `imagenes/lugares/`.

Si se mueve la cámara de una de esas pantallas, hay que revisar los puntos de vista (`ojos`) de `lugar.py` y volver a calcular, porque puede aparecer algo que antes no se veía.

## Qué hay en cada archivo

`taller.py` tiene lo común: materiales, formas, luces, el desplegado y el cálculo. `isla.py` y `lugar.py` lo usan.

Necesita Python con `bpy` (Blender 5), `numpy` y `Pillow`, y Node con `playwright`. Todo archivo nuevo de `imagenes/islas/` o `imagenes/lugares/` va también en la lista de `sw.js`.
