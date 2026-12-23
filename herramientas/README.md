# Herramientas

> Actualización 2026-11-04: para riqueza de detalle y próximos diseños, rige `Documentacion/criterio_riqueza_narrativa_2026-11-04.md`. Los resultados históricos no equivalen a aprobación estética.

Scripts de apoyo para el desarrollo del juego. No son parte del juego en sí
(no se sirven ni se cargan desde `index.html` ni ningún módulo): corren
aparte, dentro de una sesión de Claude Code, para ayudar a revisar o probar
el repo.

## `capturar-pantallas.js`

Levanta el juego en un servidor local, siembra un perfil de prueba (progreso
sintético, ningún dato real) y saca capturas de las pantallas principales:
hub, colección (grilla/lista, con cartas y vacía), las tres caras de una
carta abierta, y los módulos (Oráculo, Cielo, Mapa, Ordená el Mito, Espejo).

**Para qué sirve:** que una revisión visual arranque viendo cómo se ve el
juego de verdad, no releyendo CSS a ciegas.

**Cómo correrlo** (dentro de una sesión de Claude Code, que ya tiene
Playwright y Chromium instalados):

```
node herramientas/capturar-pantallas.js
```

Las capturas quedan en `herramientas/capturas/` (carpeta ignorada por git,
se regeneran en cada corrida). Se puede pasar otra carpeta de salida como
primer argumento.

Willy no necesita instalar nada ni correrlo a mano: es una herramienta para
que Claude Code la use al pedirle una revisión visual.

## `validar_repo.py`

Script sin dependencias externas (solo biblioteca estándar de Python) para
correr antes de hacer push:

```
python3 herramientas/validar_repo.py
```

Valida todos los `.json` de la raíz, que cada personaje de `personajes.json`
tenga su ícono en `iconos.js`, su imagen y miniatura existentes y su mitología
declarada en `nucleo.js`, que no haya anclas de capítulos rotas, que
`capitulos_dificil.json` y `preguntas_lectura.json` cubran los 206 capítulos,
que los HTML no apunten a `/MundodeMitos/` y que `sw.js` incluya todos los
archivos de runtime en raíz e `imagenes/`.

## `capas_carta3d.py`

Separa la ilustración de un personaje en las dos capas que usa la carta en
3D: el fondo sin el personaje, y el recorte con su profundidad.

**Cuándo correrlo:** cada vez que entra o cambia una ilustración. Si no, la
carta en 3D muestra el recorte de la ilustración anterior.

```
python3 herramientas/capas_carta3d.py <carpeta-de-modelos> teseo ares
```

Los dos modelos que necesita no están en el repo por su peso. El encabezado
del script dice de dónde bajarlos. Después de correrlo hay que mirar la carta:
el recorte es automático y puede dejar afuera un objeto fino.

## `validar_juegos.js`

Arma y resuelve muchas veces cada juego, en las tres dificultades, con el mismo
código que corre en la pantalla. Se corre antes de mergear (CLAUDE.md §2.9) y
solo en GitHub en cada PR. Una página `.html` nueva sin control da error.

```
node herramientas/validar_juegos.js
```
