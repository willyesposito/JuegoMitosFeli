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

Los lugares de La Encrucijada salen igual, con `node saca-cruces.js` en vez de `saca.js`: `TAM=1024 python isla.py cruce-<id> hornear 20` y `python empaca.py --lugar cruce-<id>`. Los usa `encrucijada.js`.

## Los lugares de las pantallas

`lugar.py` los modela enteros, sin partir de las piezas del juego. Están pensados para verse desde adentro: lo que ninguna cámara del juego alcanza a ver no se calcula, y lo que está cerca recibe más detalle.

| Nombre | Pantalla | La usa |
|---|---|---|
| `templo` | El Oráculo | `oraculo.js` |
| `sala` | La Balanza de Maat (antes, `node signos.js`) | `balanza.js` |
| `camara` | Las Reliquias | `reliquias.js` |
| `trono` | El final del Viaje al Mictlán | `mictlan.js` |

1. `TAM=960 python lugar.py <nombre> ver 8`: imagen rápida.
2. `MIDE=1 python lugar.py <nombre> hornear 1`: solo dice cuánto de la textura se aprovecha y cuántos puntos tiene, sin calcular.
3. `TAM=3072 python lugar.py <nombre> hornear 10`: calcula el lugar. Tarda unos ocho minutos. Con `MALLA=1` rehace solo la malla.
4. `python empaca.py --lugar <nombre>`: deja los tres archivos en `imagenes/lugares/`.

Si se mueve la cámara de una de esas pantallas, hay que revisar los puntos de vista (`ojos`) de `lugar.py` y volver a calcular, porque puede aparecer algo que antes no se veía.

## Las piezas sueltas

`piezas.py` hace lo que el juego repite o mueve: `mictlan` (losas, estela, peñasco, laderas y puerta) y `puente` (la ciudad de Lanka, la costa y los escollos). Van todas en fila, separadas por la misma distancia, y el juego las separa con `juego()` de `islas-listas.js`. Los dibujos tallados son inventados y no dicen nada.

- `SOLO=0,1 VER=2 AN=13 python piezas.py puente ver 6`: imagen rápida de esas piezas, dos por fila.
- `TAM=2560 python piezas.py mictlan hornear 16` y `TAM=3072 python piezas.py puente hornear 12`, y después `empaca.py --lugar`. `mictlan` tarda unos veinte minutos.

## Los dibujos que se repiten

`python piedra.py` dibuja en segundos, sin Blender, la piedra del Puente de Rama (`piedra-*.webp`) y el empedrado y el pasto de La Encrucijada (`suelo-*.webp`). Se repiten sin que se note la unión.

## Qué hay en cada archivo

`taller.py` tiene lo común: materiales, formas, luces, el desplegado y el cálculo. `formas.py` suma las piezas con las que se arman los lugares: cajas, columnas, piedra gastada, tallas, braseros. `isla.py` usa el primero; `lugar.py` y `piezas.py`, los dos.

Necesita Python con `bpy` (Blender 5), `numpy` y `Pillow`, y Node con `playwright`. Todo archivo nuevo de `imagenes/islas/` o `imagenes/lugares/` va también en la lista de `sw.js`.
