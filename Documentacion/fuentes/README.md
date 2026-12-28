# Fuentes de los textos

**Regla (23/12/2026): nada inventado.** Ningún texto del juego entra ni cambia sin una frase literal de una obra que lo respalde.

## Cómo se cumple

1. **Cita literal.** Cada bloque de texto tiene una entrada en un archivo `.json` de esta carpeta, con la obra, el enlace y la frase copiada tal cual.
2. **Un programa comprueba.** `python3 herramientas/fuentes.py --citas` baja cada obra y busca la frase. `herramientas/validar_repo.py` falla si hay un texto sin registro o que cambió después de revisarse.
3. **Segunda lectura.** Otra sesión o ayudante de Claude, que no escribió el texto, controla que la frase diga lo que el texto afirma. Una sola vez, pero siempre.
4. **Lo que no se puede confirmar no se publica como dato.** Se recorta, o se cuenta como interpretación, o no entra.

La memoria de un modelo no es fuente. Una cita que no sostiene la frase es peor que no tener cita.

## Al agregar o cambiar un texto

1. Ver los textos de la unidad: `python3 herramientas/fuentes.py --texto cap:ares|aloadas`
2. Buscar en la obra: `python3 herramientas/fuentes.py --buscar <enlace> "expresión"`
3. Escribir o actualizar la entrada (estado `verificado`). Después, revisar las otras partes del juego que hablan de lo mismo (regla en `CLAUDE.md` §2.4) y corregirlas en el mismo cambio.
4. Comprobar las frases: `python3 herramientas/fuentes.py --citas <archivo>`
5. Pedir la segunda lectura.
6. Recién ahí anotar la huella (la marca del texto revisado): `python3 herramientas/fuentes.py --sellar <archivo>`

Anotar la huella sin haber revisado anula el control.

## Claves

`ficha:<personaje>` (datos de la carta, pistas y preguntas), `cap:<personaje>|<capítulo>` (versión corta, difícil y pregunta de lectura), y una por cada pieza de los juegos (`ordena:`, `reliquia:`, `encrucijada:`, `viaje:`, `constelacion:`, `espejo:`, `balanza:`, `puente:`, `mictlan:`, `lira:`, `arbol:<mitología>:<parentesco>`, `superporque:`, `galeria:`).

## Entrada

```json
"cap:ares|aloadas": {
 "estado": "verificado",
 "huella": "la anota el programa",
 "citas": [{"obra": "...", "url": "...", "cita": "frase literal", "respalda": "qué prueba"}],
 "sin_confirmar": []
}
```

## La deuda que quedó

Al instalar el control quedaron bloques publicados con algún punto sin prueba. Están listados en `pendientes/pendientes.md`. El programa los deja pasar solo mientras no cambien; si se tocan, hay que terminarlos. No se agregan entradas nuevas a `pendientes/pendientes.json` sin un OK de Willy.

## Límites

- El programa prueba que la frase existe, no que esté bien interpretada: para eso está la segunda lectura.
- Varias citas son de recopilaciones y estudios modernos de dominio público (Bulfinch, Guerber, Spence, entre otros), no de textos antiguos.
- Las obras tienen que poder descargarse para que el programa las compruebe.
