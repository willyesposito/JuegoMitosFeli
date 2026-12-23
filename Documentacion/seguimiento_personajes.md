# Seguimiento de imágenes de personajes

Actualizado: **2026-11-27** (America/Buenos_Aires).
Rama de referencia: `claude/game-setup-v98pr1`.
Inventario contrastado con el árbol y `personajes.json` del commit [`bc4d3e4`](https://github.com/willyesposito/JuegoMitosFeli/commit/bc4d3e4208f0e5309ecdd1cf3fdf954debd6345d).

Este es el punto de entrada para retomar la producción visual en un chat nuevo. Reúne la imagen integrada, la última propuesta localizada y la aprobación registrada de cada personaje. Las rutas son relativas a la raíz del repo; los enlaces se pueden abrir desde este documento.

## Al integrar una imagen nueva (desde el 22/12/2026)

Además de la ilustración y su miniatura, regenerar las dos capas de la carta en 3D con `herramientas/capas_carta3d.py` y mirar el recorte. Si no, el juego anima la ilustración anterior.

## Actualización del 27/11/2026

[Teseo, candidata de Zeus y revisión visual](atlas_visual/README.md). La candidata del Egeo sigue pendiente. El [elenco visual](atlas_visual/elenco.md) identifica las 40 imágenes integradas como aprobadas por el [PR #59](https://github.com/willyesposito/JuegoMitosFeli/pull/59), posterior al inventario individual de abajo. Para esas versiones prevalece el registro de ese PR. Teseo fija el acabado de toda la colección.

## Egipcia (cargada el 21/12/2026, publicada el 22/12/2026)

10 imágenes entregadas para cargar junto con los personajes. No se registra aprobación estética. Publicadas en el juego el 22/12/2026 con instrucción de Willy.

Isis y Maat se reemplazaron el mismo día por versiones que coinciden con la carta (trono; alas y balanza).

| Personaje (ID) | Imagen integrada | Estado de aprobación |
|---|---|---|
| Ra (`ra`) | [imagenes/ra.jpg](../imagenes/ra.jpg) | Rehecha el 2026-12-23; Willy pidió publicarla (`criterio_riqueza_narrativa_2026-11-04.md`, séptima tanda) |
| Osiris (`osiris`) | [imagenes/osiris.jpg](../imagenes/osiris.jpg) | Rehecha el 2026-12-23; Willy pidió publicarla (`criterio_riqueza_narrativa_2026-11-04.md`, séptima tanda) |
| Isis (`isis`) | [imagenes/isis.jpg](../imagenes/isis.jpg) | Rehecha el 2026-12-23; Willy pidió publicarla (`criterio_riqueza_narrativa_2026-11-04.md`, séptima tanda) |
| Horus (`horus`) | [imagenes/horus.jpg](../imagenes/horus.jpg) | Sin constancia (cargada en borrador) |
| Set (`set`) | [imagenes/set.jpg](../imagenes/set.jpg) | Rehecha el 2026-12-23; Willy pidió publicarla (`criterio_riqueza_narrativa_2026-11-04.md`, séptima tanda) |
| Anubis (`anubis`) | [imagenes/anubis.jpg](../imagenes/anubis.jpg) | Rehecha el 2026-12-23; Willy pidió publicarla (`criterio_riqueza_narrativa_2026-11-04.md`, séptima tanda) |
| Bastet (`bastet`) | [imagenes/bastet.jpg](../imagenes/bastet.jpg) | Rehecha el 2026-12-23; Willy pidió publicarla (`criterio_riqueza_narrativa_2026-11-04.md`, séptima tanda) |
| Thot (`thot`) | [imagenes/thot.jpg](../imagenes/thot.jpg) | Rehecha el 2026-12-23; Willy pidió publicarla (`criterio_riqueza_narrativa_2026-11-04.md`, séptima tanda) |
| Hathor (`hathor`) | [imagenes/hathor.jpg](../imagenes/hathor.jpg) | Rehecha el 2026-12-23; Willy pidió publicarla (`criterio_riqueza_narrativa_2026-11-04.md`, séptima tanda) |
| Maat (`maat`) | [imagenes/maat.jpg](../imagenes/maat.jpg) | Rehecha el 2026-12-23; Willy pidió publicarla (`criterio_riqueza_narrativa_2026-11-04.md`, séptima tanda) |

## Inventario histórico del 7/11/2026

- **85/85 personajes tienen imagen integrada y archivo existente.** El cierre del 2026-11-04 acredita carga y decodificación de las 85 cartas en local y en el sitio publicado, y 57/57 verificaciones visuales de la campaña. Esta reconciliación comprobó rutas y registros; no repitió aquellas pruebas.
- **Dos aprobaciones con fecha documentada:** Zeus y Apolo. En Apolo, el blob actual coincide exactamente con el aprobado.
- **Tres menciones históricas a imágenes aprobadas sin acta individual ni fecha verificable:** Atenea, Iris y Teseo. No se convierten en una aprobación nueva ni en una fecha inferida.
- **Cinco personajes tienen propuestas pendientes:** Andrómeda, Casiopea, Eneas, Frigg y Selene. Sus imágenes del juego siguen siendo las anteriores.
- El resto tiene imagen integrada, pero no se encontró aprobación estética explícita en las fuentes revisadas. **Integrada no equivale a aprobada ni a terminada.**

El acabado que se aplicó en ese inventario fue el de [Frigg como referencia común](estilo_visual_aprobado.md). La aprobación histórica de una imagen no certifica su adecuación a este criterio posterior. No dar por terminada la revisión de estilo del resto del roster.

## Cómo leer los estados

**Integrada:** ruta presente en `personajes.json` y archivo existente. **Aprobada documentada:** existe decisión explícita y fuente identificada; se refiere a esa versión. **Mención histórica:** una fuente antigua la llama aprobada, sin fecha ni identificación suficiente para certificar la versión actual. **Pendiente:** propuesta guardada que aún requiere decisión. **Sin constancia:** no se localizó una aprobación en las fuentes revisadas; no significa rechazo.

La fecha de generación, subida, prueba o elección de estilo nunca sustituye la fecha de aprobación. `—` significa sin fecha documentada. Para Frigg, elegir el acabado como referencia no aprueba integralmente la nueva variante.

## Registro completo

Todas las imágenes de la columna «Imagen integrada» están integradas. La columna de estado se refiere a la aprobación de esa imagen o, si hay propuesta, a la propuesta indicada.

| Personaje (ID) | Imagen integrada | Última propuesta adicional localizada | Estado de aprobación | Fecha de aprobación (Buenos Aires) | Fuente |
|---|---|---|---|---|---|
| Afrodita (`afrodita`) | [imagenes/afrodita.jpg](../imagenes/afrodita.jpg) | — | Rehecha el 2026-12-23, elegida por Willy. Las Horas la reciben al nacer del mar; la luz del mar es interpretación | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Agamenón (`agamenon`) | [imagenes/agamenon.jpg](../imagenes/agamenon.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Andrómeda (`andromeda`) | [imagenes/andromeda.jpg](../imagenes/andromeda.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Apolo (`apolo`) | [imagenes/apolo.jpg](../imagenes/apolo.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. Delfos al amanecer, trípode, laurel y cisnes; las cuerdas de luz son interpretación | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Aquiles (`aquiles`) | [imagenes/aquiles.jpg](../imagenes/aquiles.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. Carrera en la playa de Troya con el escudo de Hefesto y naves griegas (Ilíada 18) | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Aracne (`aracne`) | [imagenes/aracne.jpg](../imagenes/aracne.jpg) | — | Rehecha el 2026-12-22 sobre la carta anterior, elegida por Willy. Atenea mira su tejido. Se borró un resto en la ventana | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Ares (`ares`) | [imagenes/ares.jpg](../imagenes/ares.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear el PR #75. Fobos y Deimos, sus hijos, lo acompañan (Ilíada 13); forma de humo y brasas: interpretación artística | — | [PR #75](https://github.com/willyesposito/JuegoMitosFeli/pull/75) |
| Ariadna (`ariadna`) | [imagenes/ariadna.jpg](../imagenes/ariadna.jpg) | — | Ampliada el 2026-12-22 sobre la carta anterior; se aprueba al mergear. Suma hilo encendido, puerta, Teseo y la sombra del Minotauro | — | `criterio_riqueza_narrativa_2026-11-04.md`, quinta tanda |
| Artemisa (`artemisa`) | [imagenes/artemisa.jpg](../imagenes/artemisa.jpg) | — | Ampliada el 2026-12-22 sobre la carta anterior; se aprueba al mergear. Suma cierva de cuernos de oro, arco encendido, mirada firme | — | `criterio_riqueza_narrativa_2026-11-04.md`, quinta tanda |
| Atalanta (`atalanta`) | [imagenes/atalanta.jpg](../imagenes/atalanta.jpg) | — | Ampliada el 2026-12-22 sobre la carta anterior; se aprueba al mergear. Suma manzanas de Afrodita, Hipómenes y la diosa a lo lejos. Se borró una cuarta manzana: el mito tiene tres | — | `criterio_riqueza_narrativa_2026-11-04.md`, quinta tanda |
| Atenea (`atenea`) | [imagenes/atenea.jpg](../imagenes/atenea.jpg) | — | Rehecha de cero en diciembre de 2026. El duelo con Poseidón por Atenas: el olivo brota de la lanza | — | Cuarta tanda, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Atlas (`atlas`) | [imagenes/atlas.jpg](../imagenes/atlas.jpg) | — | Rehecha el 2026-12-22 sobre la carta anterior, elegida por Willy. El peso del cielo parte la roca; las manzanas de oro son interpretación | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Balder (`balder`) | [imagenes/balder.jpg](../imagenes/balder.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear el PR #75. Salón Breidablik y cosas que juraron no dañarlo (Gylfaginning 22 y 49); objetos flotando: interpretación artística | — | [PR #75](https://github.com/willyesposito/JuegoMitosFeli/pull/75) |
| Belerofonte (`belerofonte`) | [imagenes/belerofonte.jpg](../imagenes/belerofonte.jpg) | — | Aprobada por Willy en la carpeta `02_Aprobadas` de Drive, noviembre de 2026; integrada en diciembre. Montado en Pegaso con la brida de oro | — | Archivo `08_belerofonte_TESEO_20261107T1720.png` |
| Calipso (`calipso`) | [imagenes/calipso.jpg](../imagenes/calipso.jpg) | — | Ampliada el 2026-12-22 sobre la carta anterior; se aprueba al mergear. Suma ola que responde, Hermes y Odiseo con su balsa | — | `criterio_riqueza_narrativa_2026-11-04.md`, quinta tanda |
| Calisto (`calisto`) | [imagenes/calisto.jpg](../imagenes/calisto.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Casandra (`casandra`) | [imagenes/casandra.jpg](../imagenes/casandra.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Casiopea (`casiopea`) | [imagenes/casiopea.jpg](../imagenes/casiopea.jpg) | — | Aprobada por Willy en la carpeta `02_Aprobadas` de Drive, noviembre de 2026; integrada en diciembre. Cinco estrellas en W inequívoca y trono completo | — | Archivo `06_casiopea_TESEO_20261107T1720.png` |
| Cástor y Pólux (`castor_polux`) | [imagenes/castor_polux.jpg](../imagenes/castor_polux.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear el PR #75. Cástor domador de caballos y Pólux boxeador (Ilíada 3); luz compartida por la inmortalidad: interpretación artística | — | [PR #75](https://github.com/willyesposito/JuegoMitosFeli/pull/75) |
| Cerbero (`cerbero`) | [imagenes/cerbero.jpg](../imagenes/cerbero.jpg) | — | Rehecha el 2026-12-22 sobre la carta anterior, elegida por Willy. La Sibila le muestra la torta de miel Cabezas rehechas el 2026-12-23 para igualar las de Sibila y Hades. | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Circe (`circe`) | [imagenes/circe.jpg](../imagenes/circe.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Cronos (`cronos`) | [imagenes/cronos.jpg](../imagenes/cronos.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear el PR #75. Hoz y piedra envuelta en pañales en lugar de Zeus (Teogonía); rayo de luz y titanes en las nubes: interpretación artística | — | [PR #75](https://github.com/willyesposito/JuegoMitosFeli/pull/75) |
| Dafne (`dafne`) | [imagenes/dafne.jpg](../imagenes/dafne.jpg) | — | Rehecha el 2026-12-23; se aprueba al mergear. Apolo está por alcanzarla y ella ya es árbol; su padre, el río, la ayuda Apolo igualado a su carta el 2026-12-23. | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Dédalo (`dedalo`) | [imagenes/dedalo.jpg](../imagenes/dedalo.jpg) | — | Aprobada por Willy en la carpeta `02_Aprobadas` de Drive, noviembre de 2026; integrada en diciembre. Alas en construcción, plano y laberinto al fondo | — | Archivo `05_dedalo_TESEO_20261107T1720.png` |
| Deméter (`demeter`) | [imagenes/demeter.jpg](../imagenes/demeter.jpg) | — | Rehecha el 2026-12-23; se aprueba al mergear. El campo se congeló y vuelve a brotar al ver a su hija | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Dido (`dido`) | [imagenes/dido.jpg](../imagenes/dido.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Dioniso (`dioniso`) | [imagenes/dioniso.jpg](../imagenes/dioniso.jpg) | — | Rehecha el 2026-12-22 sobre la carta anterior, elegida por Willy. Los piratas se vuelven delfines y aparece el león. Se borró una figura que flotaba en el mar | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Eco (`eco`) | [imagenes/eco.jpg](../imagenes/eco.jpg) | — | Ampliada el 2026-12-22 sobre la carta anterior; se aprueba al mergear. Suma voz como cintas, Hera en las nubes, bordes que se vuelven aire | — | `criterio_riqueza_narrativa_2026-11-04.md`, quinta tanda |
| Edipo (`edipo`) | [imagenes/edipo.jpg](../imagenes/edipo.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Eneas (`eneas`) | [imagenes/eneas.jpg](../imagenes/eneas.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Eros (`eros`) | [imagenes/eros.jpg](../imagenes/eros.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. Alas doradas y flecha de punta dorada; lámpara y mariposas por Psique | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Esfinge (`esfinge`) | [imagenes/esfinge.jpg](../imagenes/esfinge.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. Cuerpo de león y alas, misma figura que en la carta de Edipo (Apolodoro 3.5.8); el acertijo en luz es interpretación | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Fénix (`fenix`) | [imagenes/fenix.jpg](../imagenes/fenix.jpg) | — | Rehecha el 2026-12-23; se aprueba al mergear. Lleva el huevo de mirra al templo del Sol; las llamas son interpretación | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Fenrir (`fenrir`) | [imagenes/fenrir.png](../imagenes/fenrir.png) | — | Rehecha en diciembre de 2026. Tira de Gleipnir en la isla, con las cadenas de hierro rotas | — | Cuarta tanda, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Freya (`freya`) | [imagenes/freya.jpg](../imagenes/freya.jpg) | — | Rehecha de cero el 2026-12-22, elegida por Willy. El collar arde y la capa se vuelve halcón, con sus dos gatos; el fuego es interpretación | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Frigg (`frigg`) | [imagenes/frigg.jpg](../imagenes/frigg.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear el PR #75. Juramento de todas las cosas, menos el muérdago (Gylfaginning 49); hilos de luz: interpretación artística | — | [PR #75](https://github.com/willyesposito/JuegoMitosFeli/pull/75) |
| Hades (`hades`) | [imagenes/hades.jpg](../imagenes/hades.jpg) | — | Rehecha en diciembre de 2026. Con el casco que lo vuelve invisible y Cerbero ante las puertas | — | Cuarta tanda, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Héctor (`hector`) | [imagenes/hector.jpg](../imagenes/hector.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Hefesto (`hefesto`) | [imagenes/hefesto.jpg](../imagenes/hefesto.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Heimdall (`heimdall`) | [imagenes/heimdall.jpg](../imagenes/heimdall.jpg) | — | Rehecha el 2026-12-23, elegida por Willy. Ve llegar a los gigantes por el puente arcoíris y alza el cuerno | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Hel (`hel`) | [imagenes/hel.jpg](../imagenes/hel.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear el PR #75. Mitad color piel y mitad azul oscuro (Gylfaginning 34); almas al fondo y brillo: interpretación artística | — | [PR #75](https://github.com/willyesposito/JuegoMitosFeli/pull/75) |
| Helena (`helena`) | [imagenes/helena.jpg](../imagenes/helena.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear el PR #75. En las murallas de Troya (Ilíada 3), con la flota griega; bordados de barcos: interpretación artística | — | [PR #75](https://github.com/willyesposito/JuegoMitosFeli/pull/75) |
| Helios (`helios`) | [imagenes/helios.jpg](../imagenes/helios.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. Carro con cuatro caballos y corona de rayos (Himno homérico 31) | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Hera (`hera`) | [imagenes/hera.jpg](../imagenes/hera.jpg) | — | Rehecha de cero en diciembre de 2026. Se levanta del trono, con los ojos de Argos en la cola del pavo real | — | Cuarta tanda, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Heracles (`heracles`) | [imagenes/heracles.jpg](../imagenes/heracles.jpg) | — | Rehecha de cero en diciembre de 2026, aprobada por Willy. Contra la hidra de Lerna, con Yolao (*Teogonía* 313); las dos cabezas de luz son interpretación | — | Cuarta tanda, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Hermes (`hermes`) | [imagenes/hermes.jpg](../imagenes/hermes.jpg) | — | Rehecha el 2026-12-23; se aprueba al mergear. Duerme a Argos, el gigante de cien ojos | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Hestia (`hestia`) | [imagenes/hestia.jpg](../imagenes/hestia.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Iris (`iris`) | [imagenes/iris.jpg](../imagenes/iris.jpg) | — | Rehecha el 2026-12-23; se aprueba al mergear. Abre la tormenta para salvar el barco; el arcoíris que la abre es interpretación | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Jasón (`jason`) | [imagenes/jason.jpg](../imagenes/jason.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Las Valquirias (`valquirias`) | [imagenes/valquirias.jpg](../imagenes/valquirias.jpg) | — | Rehecha el 2026-12-23; se aprueba al mergear. Bajan a elegir a los valientes; la aurora y el halo son interpretación | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Loki (`loki`) | [imagenes/loki.jpg](../imagenes/loki.jpg) | — | Rehecha de cero el 2026-12-22, elegida por Willy. Su sombra muestra la yegua y el salmón; la sombra es interpretación | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Medea (`medea`) | [imagenes/medea.jpg](../imagenes/medea.jpg) | — | Rehecha el 2026-12-22 con el criterio de tensión; se aprueba al mergear. Duerme al dragón del vellocino con canto y enebro (Argonáuticas 4) | — | `criterio_riqueza_narrativa_2026-11-04.md`, quinta tanda |
| Medusa (`medusa`) | [imagenes/medusa.jpg](../imagenes/medusa.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. Animales y plantas de piedra, sin personas (Metamorfosis 4) | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Midas (`midas`) | [imagenes/midas.jpg](../imagenes/midas.jpg) | — | Rehecha el 2026-12-22 con el criterio de tensión; se aprueba al mergear. El banquete se vuelve oro y Dioniso mira (Ovidio, Metamorfosis 11). Se borraron tenedor y cuchillo Dioniso igualado a su carta el 2026-12-23. | — | `criterio_riqueza_narrativa_2026-11-04.md`, quinta tanda |
| Minotauro (`minotauro`) | [imagenes/minotauro.jpg](../imagenes/minotauro.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. Laberinto de noche, hilo rojo y estrellas en el pelaje (interpretación) | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Narciso (`narciso`) | [imagenes/narciso.jpg](../imagenes/narciso.jpg) | — | Rehecha el 2026-12-23, elegida por Willy. El reflejo le sonríe y Eco lo mira | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Nausícaa (`nausicaa`) | [imagenes/nausicaa.jpg](../imagenes/nausicaa.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Nike (`nike`) | [imagenes/nike.jpg](../imagenes/nike.jpg) | — | Rehecha el 2026-12-23; se aprueba al mergear. Llega a la batalla y elige el bando de Zeus; la corona es interpretación | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Njörd (`njord`) | [imagenes/njord.jpg](../imagenes/njord.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Odín (`odin`) | [imagenes/odin.jpg](../imagenes/odin.jpg) | — | Rehecha en diciembre de 2026. Inclinado sobre el pozo de Mímir, con su ojo en el agua, los dos cuervos y Gungnir; la visión del lobo es interpretación | — | Cuarta tanda, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Odiseo (`odiseo`) | [imagenes/odiseo.jpg](../imagenes/odiseo.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. Atado al mástil frente a las sirenas (Odisea 12); el canto como cintas de luz es interpretación. Pecho de las sirenas cubierto con plumas en el repo | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Orfeo (`orfeo`) | [imagenes/orfeo.jpg](../imagenes/orfeo.jpg) | — | Rehecha el 2026-12-22 con el criterio de tensión; se aprueba al mergear. Canta ante Hades y Perséfone; Eurídice en la música es interpretación (Ovidio, Metamorfosis 10) | — | `criterio_riqueza_narrativa_2026-11-04.md`, quinta tanda |
| Orión (`orion`) | [imagenes/orion.jpg](../imagenes/orion.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. Tres estrellas en el cinturón, maza de bronce, perro y escorpión en el cielo | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Pan (`pan`) | [imagenes/pan.jpg](../imagenes/pan.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. Patas de cabra, cuernos y piel de lince, ninfas (Himno homérico 19) | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Pandora (`pandora`) | [imagenes/pandora.jpg](../imagenes/pandora.jpg) | — | Rehecha el 2026-12-23, elegida por Willy. Los males escapan y adentro queda la esperanza. Se borraron marcas en la piel | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Paris (`paris`) | [imagenes/paris.jpg](../imagenes/paris.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear el PR #75. Juicio de las tres diosas, con sus aves; siluetas de luz: interpretación artística | — | [PR #75](https://github.com/willyesposito/JuegoMitosFeli/pull/75) |
| Pegaso (`pegaso`) | [imagenes/pegaso.jpg](../imagenes/pegaso.jpg) | — | Rehecha el 2026-12-23; aprobada por Willy. De un golpe de casco hace nacer una fuente; la luna y la luz son interpretación | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Penélope (`penelope`) | [imagenes/penelope.jpg](../imagenes/penelope.jpg) | — | Ampliada el 2026-12-22 sobre la carta anterior; se aprueba al mergear. Suma noche, hilos que flotan, barco en la tela y pretendientes. Se borraron los escudos del barco | — | `criterio_riqueza_narrativa_2026-11-04.md`, quinta tanda |
| Pentesilea (`pentesilea`) | [imagenes/pentesilea.jpg](../imagenes/pentesilea.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. Escudo de luna creciente, coraza irisada, caballo y compañeras (Posthoméricas 1) | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Perséfone (`persefone`) | [imagenes/persefone.jpg](../imagenes/persefone.jpg) | — | Rehecha de cero en diciembre de 2026. Entre la primavera y el mundo subterráneo, con la granada y Cerbero; los hilos de luz son interpretación | — | Cuarta tanda, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Perseo (`perseo`) | [imagenes/perseo.jpg](../imagenes/perseo.jpg) | — | Rehecha de cero en diciembre de 2026. Vigila a Medusa por el reflejo del escudo, con animales de piedra | — | Cuarta tanda, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Poseidón (`poseidon`) | [imagenes/poseidon.jpg](../imagenes/poseidon.jpg) | — | Rehecha el 2026-12-22 sobre la carta anterior; se aprueba al mergear. Tormenta contra la balsa de Ulises; los caballos de espuma son interpretación | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Prometeo (`prometeo`) | [imagenes/prometeo.jpg](../imagenes/prometeo.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Psique (`psique`) | [imagenes/psique.jpg](../imagenes/psique.jpg) | — | Ampliada el 2026-12-22 sobre la carta anterior; se aprueba al mergear. Suma cascada negra, dragones, frasco y águila. Se oscureció la cabeza del águila | — | `criterio_riqueza_narrativa_2026-11-04.md`, quinta tanda |
| Quirón (`quiron`) | [imagenes/quiron.jpg](../imagenes/quiron.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. Cueva del Pelión con hierbas, mapa de estrellas y Aquiles con la lira (Aquileida) | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Ratatosk (`ratatosk`) | [imagenes/ratatosk.jpg](../imagenes/ratatosk.jpg) | — | Rehecha el 2026-12-23, elegida por Willy. Lleva insultos del águila al dragón | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Rómulo y Remo (`romulo_remo`) | [imagenes/romulo_remo.jpg](../imagenes/romulo_remo.jpg) | — | Rehecha en diciembre de 2026. Discuten por los buitres: doce para Rómulo y seis para Remo; la loba de luz es interpretación | — | Cuarta tanda, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Selene (`selene`) | [imagenes/selene.jpg](../imagenes/selene.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. Carro de plata con dos caballos de luz y corona (Himno homérico 32) | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Sif (`sif`) | [imagenes/sif.jpg](../imagenes/sif.jpg) | — | Rehecha el 2026-12-23, elegida por Willy. El pelo de oro vivo empieza a crecerle | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Sigurd (`sigurd`) | [imagenes/sigurd.jpg](../imagenes/sigurd.jpg) | — | Rehecha de cero en diciembre de 2026. Espera a Fafnir en el pozo, con Gram en las manos; la luz de la espada es interpretación | — | Cuarta tanda, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Skadi (`skadi`) | [imagenes/skadi.jpg](../imagenes/skadi.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. | — | Tercera tanda |
| Teseo (`teseo`) | [imagenes/teseo.jpg](../imagenes/teseo.jpg) | — | Rehecha el 2026-12-22 sobre la carta anterior; se aprueba al mergear. El Minotauro en el pasillo y el hilo encendido | — | `criterio_riqueza_narrativa_2026-11-04.md`, sexta tanda |
| Thor (`thor`) | [imagenes/thor.jpg](../imagenes/thor.jpg) | — | Rehecha en diciembre de 2026; se aprueba al mergear su PR. En su carro tirado por dos cabras, con Mjölnir y rayos (Gylfaginning) | — | Tanda 2, [episodios y fuentes](criterio_riqueza_narrativa_2026-11-04.md) |
| Tyr (`tyr`) | [imagenes/tyr.jpg](../imagenes/tyr.jpg) | — | Retocada en diciembre de 2026 sobre la anterior, con más magia; se aprueba al mergear su PR. Fenrir más grande y desconfiado, sin mordida (Gylfaginning 34, fuente citada de memoria). | — | Tercera tanda |
| Zeus (`zeus`) | [imagenes/zeus.jpg](../imagenes/zeus.jpg) | — | Rehecha el 2026-12-22 con el criterio de tensión; se aprueba al mergear. Frente a Tifón (Hesíodo, Teogonía 820). Se acortó la punta del rayo | — | `criterio_riqueza_narrativa_2026-11-04.md`, quinta tanda |

## Propuestas pendientes: qué queda por decidir

| Personaje | Fecha de la propuesta | Pendiente documentado |
|---|---|---|
| Andrómeda | 2026-11-05 | Aprobar rostro humano, liberación y fuerza fantástica; la evocación celeste no acredita exactitud de Cetus. |
| Casiopea | Resuelta en diciembre de 2026 | Se integró la versión aprobada en Drive, con la W de cinco estrellas. |
| Eneas | 2026-11-05 | Aprobar rostro, resistencia y equipo de viaje; los detalles de equipo son diseño artístico autorizado. |
| Frigg | 2026-11-04; conservada el 2026-11-05 | Aprobar la variante de tejido grueso y porte regio. La copia `referencia.png` es el mismo blob que `reconstrucciones_2026-11-04/frigg/propuesta.png`; no es otra generación. |
| Selene | 2026-11-05 | Aprobar acabado, vestido y carro; perspectiva del eje y recorte de estola siguen observados. |
| Vishnu (`vishnu`) | [imagenes/vishnu.jpg](../imagenes/vishnu.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Shiva (`shiva`) | [imagenes/shiva.jpg](../imagenes/shiva.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Brahma (`brahma`) | [imagenes/brahma.jpg](../imagenes/brahma.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Lakshmi (`lakshmi`) | [imagenes/lakshmi.jpg](../imagenes/lakshmi.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Ganesha (`ganesha`) | [imagenes/ganesha.jpg](../imagenes/ganesha.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Hanuman (`hanuman`) | [imagenes/hanuman.jpg](../imagenes/hanuman.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Rama (`rama`) | [imagenes/rama.jpg](../imagenes/rama.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Krishna (`krishna`) | [imagenes/krishna.jpg](../imagenes/krishna.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Durga (`durga`) | [imagenes/durga.jpg](../imagenes/durga.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Quetzalcóatl (`quetzalcoatl`) | [imagenes/quetzalcoatl.jpg](../imagenes/quetzalcoatl.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Huitzilopochtli (`huitzilopochtli`) | [imagenes/huitzilopochtli.jpg](../imagenes/huitzilopochtli.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Tezcatlipoca (`tezcatlipoca`) | [imagenes/tezcatlipoca.jpg](../imagenes/tezcatlipoca.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Chalchiuhtlicue (`chalchiuhtlicue`) | [imagenes/chalchiuhtlicue.jpg](../imagenes/chalchiuhtlicue.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Xólotl (`xolotl`) | [imagenes/xolotl.jpg](../imagenes/xolotl.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Mictlantecuhtli (`mictlantecuhtli`) | [imagenes/mictlantecuhtli.jpg](../imagenes/mictlantecuhtli.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Xochiquetzal (`xochiquetzal`) | [imagenes/xochiquetzal.jpg](../imagenes/xochiquetzal.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| El Conejo de la Luna (`conejo_luna`) | [imagenes/conejo_luna.jpg](../imagenes/conejo_luna.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Tláloc (`tlaloc`) | [imagenes/tlaloc.jpg](../imagenes/tlaloc.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Saraswati (`saraswati`) | [imagenes/saraswati.jpg](../imagenes/saraswati.jpg) | Aprobada 2026-12-22, hilo del proyecto |
| Coyolxauhqui (`coyolxauhqui`) | [imagenes/coyolxauhqui.jpg](../imagenes/coyolxauhqui.jpg) | Aprobada 2026-12-22, hilo del proyecto |

Las revisiones individuales y hashes están en [el registro de coherencia][R] y su [manifest](../Produccion/revision_coherencia_2026-11-05/manifest.json). Las propuestas del 4/11 de Andrómeda y Casiopea se conservan como antecedentes en [reconstrucciones](../Produccion/reconstrucciones_2026-11-04/); las últimas localizadas son las del 5/11 de la tabla. No se localizaron propuestas adicionales de Selene o Eneas del 4/11.

## Evidencias y límites

[C]: avance_imagenes_2026-11-02.md
[A]: ../Produccion/resultados_individuales_2026-10-02/apolo/revision.md
[Z]: referencia_visual_zeus_aprobada.md
[H]: memoria_fallas_generacion_imagenes.md
[R]: ../Produccion/revision_coherencia_2026-11-05/README.md

- **[C — Integración y cierre](avance_imagenes_2026-11-02.md#cierre-completo--2026-11-04):** el cierre del 4/11 supera los bloqueos y pendientes operativos anteriores, incluidos los de [continuidad del lote](continuidad_lote_57.md). No reabrir esa cola histórica como si siguiera sin imágenes. [Trazabilidad de las 57 verificaciones](pruebas_imagenes_2026-11-02/trazabilidad_57_cierre_20261104.json).
- **[A — Apolo][A]:** aprobación textual «Aprobar esta versión», 2026-10-03 02:23:45 UTC, equivalente al 2026-10-02 23:23:45 en Buenos Aires. Blob aprobado y actual: `5d26376528e428118b96a6cbf4d9fcfe6e95c5b2`. La aprobación se conserva; el criterio de estilo cambió después.
- **[Z — Zeus][Z]:** aprobación visual documentada el 2026-09-04. Alcance histórico de identidad; el documento contiene normas de acabado superadas. Para el estilo actual, leer siempre [estilo_visual_aprobado.md](estilo_visual_aprobado.md).
- **[H — Atenea, Iris y Teseo][H]:** la sección «Causa raíz 1: el punto 6 del prompt maestro» cita el texto antiguo «imágenes aprobadas de Zeus, Atenea, Iris y Teseo» y advierte que tres archivos entraron después. Esa cita no permite fechar una aprobación ni asociarla con certeza a los bytes actuales.
- **[R — Últimas propuestas][R]:** pendientes explícitas; no sustituyen automáticamente las imágenes integradas.
- **[Dudas editoriales](dudas_imagenes_2026-11-02.md):** conserva desviaciones y decisiones provisionales por personaje. No trasladar como restricciones vigentes de estilo las normas anteriores al 5/11.

Este inventario se limita a archivos y decisiones persistidos en la rama indicada. No atribuye aprobaciones de chats externos que no estén registradas, ni certifica visualmente las 85 imágenes bajo la norma nueva.

## Mantenimiento obligatorio al trabajar imágenes

1. Leer este archivo antes de investigar o generar; consultar la fuente enlazada de la fila y el estilo vigente.
2. Al guardar una variante, actualizar su fila en el mismo cambio con la ruta exacta y estado pendiente; conservar versiones anteriores.
3. Al recibir aprobación explícita, registrar fecha `AAAA-MM-DD`, hora/zona si existen, cita breve o enlace a la decisión y blob o hash de la versión aprobada. Si falta la fecha histórica, dejarla sin constancia.
4. Si se integra una versión distinta, actualizar imagen integrada y comprobar su ruta contra `personajes.json`. La aprobación anterior no se hereda a bytes nuevos.
5. Actualizar fecha de revisión, resumen y fuentes. No reiniciar trabajo por una reserva antigua ni marcar terminada una imagen sólo por estar subida o superar una prueba técnica.
