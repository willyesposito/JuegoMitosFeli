# Islas de la portada

No es parte del juego. Es el taller donde se preparan las islas que muestra la portada: la piedra, las tejas, el pasto y las sombras se calculan una sola vez, acá, con Blender. El juego solo las dibuja, y así se ven mejor y cuestan menos.

Hace falta volver a correrlo si cambia la forma de una isla (`modulos/carta3d/portada.js`, `islas-lejanas.js`) o si se suma un módulo. Mientras una isla no tenga sus archivos, el juego muestra la versión simple, que arma él mismo.

Se corre desde una carpeta de trabajo vacía, fuera del repo, con el juego servido en `http://localhost:8130`:

1. `node saca.js`: saca las piezas de cada isla, un `<id>.json` por isla.
2. `python isla.py <id> ver 8`: imagen rápida de prueba, `ver-<id>.png`.
3. `TAM=2048 python isla.py <id> hornear 14`: calcula la isla. Tarda unos cuatro minutos.
4. `python empaca.py <id>`: deja en `imagenes/islas/` la malla (`.bin`), cómo se ve de noche (`-noche.webp`) y lo que suma su propia luz (`-luz.webp`).

`luna.py` dibuja la luna.

Necesita Python con `bpy` (Blender 5), `numpy` y `Pillow`, y Node con `playwright`. Todo archivo nuevo de `imagenes/islas/` va también en la lista de `sw.js`.
