# Regla de los atributos

Cada carta tiene seis atributos de 1 a 10. Son una decisión de diseño del juego, no un dato del mito. Se miden contra **todas** las cartas, de todas las mitologías, con la misma vara.

`herramientas/validar_repo.py` comprueba esta regla y da error si no se cumple. Las listas viven en `herramientas/reglas_atributos.json`.

## Qué significa cada número

| Valor | Quiere decir |
|---|---|
| 10 | De lo mejor de su mitología en eso. Solo quien está en la lista de techo. |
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

Hasta tres por mitología en cada atributo, siempre anotados con nombre. No hace falta llenar los lugares.

| Atributo | Griega | Romana | Nórdica | Egipcia | Hindú | Azteca |
|---|---|---|---|---|---|---|
| Fuerza | Hércules, Atlas, Aquiles |  | Thor, Fenrir | Set | Hanuman, Shiva, Durga | Huitzilopochtli |
| Astucia | Ulises, Atenea, Dédalo |  | Loki, Odín | Isis, Thot | Ganesha | Tezcatlipoca |
| Valentía | Hércules, Aquiles, Héctor | Camila | Thor, Tyr, Sigurd | Horus | Rama, Durga | Huitzilopochtli |
| Magia | Zeus, Circe, Fénix | La Sibila de Cumas | Odín, Freya | Ra, Isis, Thot | Vishnu, Shiva, Durga | Quetzalcóatl, Tezcatlipoca, Tláloc |
| Liderazgo | Zeus |  | Odín | Ra, Osiris | Vishnu | Huitzilopochtli |
| Bondad | Hestia |  | Balder | Osiris, Maat | Hanuman |  |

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
3. Para darle un 10 o un mínimo, sumarlo a la lista a propósito. Si su mitología ya tiene tres con 10 en ese atributo, uno sale en el mismo cambio.
4. La segunda pista de deducción cuenta sus atributos en palabras, sin números ni cuentas. Revisar que siga siendo verdad. "De los más" de su mitología, solo con un 10.
5. Correr `python3 herramientas/validar_repo.py`.
