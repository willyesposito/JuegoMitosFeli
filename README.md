# Mundo de Mitos — Hub de Mitología

Hub web offline de mini-juegos de mitología griega, romana, nórdica, egipcia, hindú y azteca, pensado para una lectora fuerte que disfruta el desafío intelectual y entender el porqué de cada mito.

Sin backend, sin build y sin dependencias de red en tiempo de ejecución: HTML, CSS y JavaScript. Si un módulo usa una librería, va guardada dentro del repo.

## Cómo jugarlo

En línea (GitHub Pages): https://willyesposito.github.io/JuegoMitosFeli/

Para probarlo localmente (necesita servirse por HTTP porque los módulos cargan datos con `fetch`):

```bash
# Opción 1: Python
python3 -m http.server 8000
# y abrir http://localhost:8000

# Opción 2: Node
npx serve .
```

El juego funciona sin conexión después de la primera carga gracias al service worker (`sw.js`). El progreso se guarda solo en el navegador (`localStorage`, clave `feli-mitos-v2`, hasta 5 perfiles con migración automática desde `feli-cartas-v1`). Cada perfil elige su dificultad (`facil`, `normal`, `dificil`) al crearse y arranca en 0 cartas; desde **Opciones** se puede cargar manualmente el mazo inicial curado o reiniciar el perfil activo.

## Módulos y contenido actual

El roster vigente tiene **85 personajes** (66 griega, 16 nórdica, 3 romana — 13 dorados, 37 plateados, 35 normales) y **206 capítulos** publicados, con sus versiones densas para partida Difícil (`capitulos_dificil.json`) y preguntas de comprensión (`preguntas_lectura.json`, también publicadas).

| Módulo | Archivos principales | Datos | Función |
|---|---|---|---|
| **Hub** | `index.html`, `hub.css`, `hub.js`, `modulos/carta3d/portada.js` | `data/personajes.json`, `nucleo.js` | Portada con una isla por módulo, perfiles y opciones |
| **Colección** | `coleccion.html`, `estilos.css`, `app.js`, `modulos/carta3d/` | `data/personajes.json`, `data/datos_ola1.json`, `data/capitulos_dificil.json`, `data/preguntas_lectura.json`, `data/galeria_obras.json` | Galería por tier, carta de 3 caras (frente, dorso, capítulos), sets latentes y galería de obras |
| **Oráculo** | `oraculo.html`, `modulos/oraculo.css`, `modulos/oraculo.js`, `modulos/carta3d/` | `data/personajes.json` | Descubrimiento de cartas (fácil y difícil; 85 capítulos base) |
| **El Cielo de los Mitos** | `cielo.html`, `modulos/cielo.css`, `modulos/cielo.js`, `modulos/motor-trazado.js`, `modulos/carrusel.js` | `data/constelaciones.json` | 10 constelaciones que encienden capítulos `cielo:` |
| **El Mapa del Héroe** | `mapa.html`, `modulos/mapa.css`, `modulos/mapa.js`, `modulos/mapa-geo.js`, `modulos/motor-trazado.js`, `modulos/carrusel.js` | `data/viajes.json` | 12 viajes geográficos reales que encienden capítulos `mapa:` |
| **Ordená el Mito** | `ordena.html`, `modulos/ordena.css`, `modulos/ordena.js` | `data/mitos_ordena.json` | 49 mitos secuenciables que encienden capítulos `ordena:` |
| **Espejo de los Mundos** | `espejo.html`, `modulos/espejo.css`, `modulos/espejo.js` | `data/espejos.json` | 12 pares comparativos que encienden 24 capítulos `espejo:` |

**Estructura principal:** puntos de entrada HTML y núcleo compartido en raíz (`nucleo.js`, `iconos.js`, `iconos-ui.js`, `sw.js`, `fonts/`); datos JSON en `data/`; CSS y JS de cada módulo en `modulos/`; ilustraciones en `imagenes/`, miniaturas en `imagenes/mini/` y capas para la carta en 3D en `imagenes/carta3d/`, y fondos y marcos de las pantallas en `imagenes/pantallas/`; el aspecto común de todas las pantallas en `tema.css` y `pantalla.js`; librerías en `lib/`.

## Ilustraciones y respaldo visual

Regla única de imagen y proporción:

- **Frente de carta abierta:** si el personaje tiene `imagen` en `personajes.json`, se muestra la ilustración raster `imagenes/<id>.jpg` en proporción **3:4** (entera, sin recorte agresivo). Si no tiene imagen, se muestra el respaldo SVG de `iconos.js` con el tratamiento de su mitología.
- **Grilla de colección:** usa las miniaturas livianas `imagenes/mini/<id>.jpg` (396 × 528, ~44 KB c/u) detrás de un marco de metal.
- **Glifos de UI:** `iconos-ui.js` se reserva para íconos chicos repetidos (hub, atributos, mitologías, tiers, dificultad).
- **Peso y formato:** las 85 ilustraciones y sus 85 miniaturas están en JPG (~27 MB en total) y se precargan en una lista aparte dentro de `sw.js` para funcionar offline sin bloquear el shell si una imagen falla. Para cambiar una imagen existente o aprobar una variante, consultar primero `Documentacion/seguimiento_personajes.md`. Al cambiar una ilustración, regenerar también sus capas con `herramientas/capas_carta3d.py`.

## Validación antes de hacer push

```bash
python3 herramientas/validar_repo.py
```

Verifica que todos los `.json` de la raíz sean válidos, que cada personaje tenga su imagen y miniatura en disco y su entrada en `iconos.js`, que los capítulos no tengan anclas rotas, que `preguntas_lectura.json` y `capitulos_dificil.json` cubran los 206 capítulos, que los HTML no apunten a URLs viejas y que `sw.js` contemple todos los archivos en raíz e `imagenes/`.

También se pueden correr los tests existentes de herramientas de producción visual:

```bash
python3 -m unittest discover -s herramientas -p 'test_*.py'
```

Al publicar un cambio real en archivos de runtime (HTML, CSS, JS, JSON o imágenes), subir `VERSION` en `sw.js` para que los navegadores actualicen la caché offline.

## Qué archivo manda (guía para personas y asistentes)

Si abrís este repositorio con Claude, Gemini, Antigravity u otro asistente, seguí este orden de autoridad para no mezclar reglas viejas con vigentes:

1. **`AGENTS.md` y `CLAUDE.md`** — Guardrails operativos no negociables: privacidad (sin datos personales en el repo público), suavizado de contenido, estado `"borrador"` para contenido nuevo, stack (librerías permitidas si van guardadas en el repo) y flujo de deploy.
2. **`MEMORY.md`** — Preferencias de trabajo, reglas de negocio aprendidas y correcciones vigentes. Leer al inicio de cada sesión.
3. **`ROADMAP.md`** — Estado vivo por ola, módulos en producción, deuda de contenido e ideas abiertas (por ejemplo, expansión a nuevas mitologías).
4. **`Documentacion/olas_y_fuentes_de_capitulos.md`** — Contrato mecánico y presupuesto de capítulos. Prevalece sobre resúmenes.
5. **`Documentacion/direccion_visual_juego.md`** — Animaciones, efectos, cartas en 3D y pantallas. En esos temas manda sobre el resto. Botones, ventanas, letras y piezas comunes: `Documentacion/lenguaje_visual.md`.
6. **`Documentacion/seguimiento_personajes.md` y `Documentacion/estilo_visual_aprobado.md`** — Estado central de las 85 imágenes, aprobaciones documentadas y calibración visual vigente.
7. **`Documentacion/spec_funcional.md` y `Documentacion/roster_personajes_v3.md`** — Especificación funcional de módulos y composición del roster.
8. **`Produccion/`** — Órdenes precompiladas de generación de imágenes y lotes históricos de propuestas.
9. **`Archivos anteriores/`** — Material superado. **No partir de estos archivos para tomar decisiones.**
