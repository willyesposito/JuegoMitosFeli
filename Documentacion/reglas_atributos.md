# Regla de los atributos

Cada carta tiene seis atributos de 1 a 10. Son una decisión de diseño del juego, no un dato del mito. Se miden contra **todas** las cartas, de todas las mitologías, con la misma vara.

`herramientas/validar_repo.py` comprueba esta regla y da error si no se cumple. Las listas viven en `herramientas/reglas_atributos.json`.

## Qué significa cada número

| Valor | Quiere decir |
|---|---|
| 10 | El mejor de su mitología en eso. Solo quien está en la lista de techo. |
| 8 o 9 | Es de lo que se lo conoce, y su ficha lo cuenta. |
| 6 o 7 | Lo tiene y lo usa. |
| 4 o 5 | Ni se destaca ni le falta. |
| 2 o 3 | Es su punto flojo. |
| 1 | No lo tiene. |

| Atributo | Qué mide |
|---|---|
| Fuerza | Lo que puede con el cuerpo. |
| Astucia | Ingenio, saber y estrategia. |
| Valentía | Lo que enfrenta aunque le cueste. |
| Magia | Poderes propios. A una persona no se le cuentan los regalos que le hicieron los dioses. |
| Liderazgo | A cuántos conduce. |
| Bondad | Cuánto hace por los demás. |

## Techo: quién puede tener 10

Como mucho uno por mitología en cada atributo. Puede quedar vacante.

| Atributo | Griega | Romana | Nórdica | Egipcia | Hindú | Azteca |
|---|---|---|---|---|---|---|
| Fuerza | Heracles | | Thor | Set | Hanuman | Huitzilopochtli |
| Astucia | Odiseo | | Loki | Thot | Ganesha | Tezcatlipoca |
| Valentía | Heracles | Camila | Tyr | Horus | Rama | Huitzilopochtli |
| Magia | Circe | Sibila de Cumas | Freya | Isis | Vishnu | Quetzalcóatl |
| Liderazgo | Zeus | | Odín | Ra | Vishnu | Huitzilopochtli |
| Bondad | Hestia | | Balder | Osiris | | |

## Piso: quién tiene el mínimo

Nadie más puede llegar a ese número.

| Atributo | Mínimo | Quiénes |
|---|---|---|
| Fuerza | 1 | Helena, Ratatösk, Eco |
| Astucia | 3 | Minotauro |
| Valentía | 3 | Narciso |
| Magia | 1 | Teseo, Penélope, Odiseo, Héctor, Atalanta, Edipo, Rómulo y Remo, Agamenón, Nausícaa, Pentesilea, Paris |
| Liderazgo | 1 | Minotauro |
| Bondad | 2 | Narciso |

## Tope de la suma

La suma de los seis no puede pasar de **48** en las doradas, **45** en las plateadas y **42** en las normales. Así nadie es bueno en todo.

## Al crear una carta

1. Anotar qué parte de su ficha justifica cada 8, 9 o 10.
2. Compararla con dos o tres cartas parecidas, de otra mitología si las hay.
3. Para darle un 10, sacárselo a quien lo tiene en su mitología, en el mismo cambio. Lo mismo vale para un mínimo: se suma a la lista a propósito.
4. Si la pista de deducción habla de sus atributos, revisar que siga siendo verdad.
5. Correr `python3 herramientas/validar_repo.py`.
