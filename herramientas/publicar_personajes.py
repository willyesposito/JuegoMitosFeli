"""Publica personajes cuando ya llegó su ilustración.

Uso:
    python3 herramientas/publicar_personajes.py <id> [<id> ...]

Por cada id exige imagenes/<id>.jpg y imagenes/mini/<id>.jpg; pone el campo
`imagen`, pasa sus capítulos y preguntas de lectura a "publicado", suma las dos
imágenes a la precarga de sw.js y sube VERSION. Correr solo con la instrucción
de publicar (CLAUDE.md 2.3). Las capas 3D se generan antes, con capas_carta3d.py.
"""

import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def main(ids):
    ruta = RAIZ / "data" / "personajes.json"
    personajes = json.loads(ruta.read_text(encoding="utf-8"))
    por_id = {p["id"]: p for p in personajes}
    faltan = [i for i in ids if i not in por_id]
    faltan += [str(f) for i in ids for f in (f"imagenes/{i}.jpg", f"imagenes/mini/{i}.jpg")
               if not (RAIZ / f).is_file()]
    if not ids or faltan:
        sys.exit(__doc__ if not ids else "No se publicó nada. Falta: " + ", ".join(faltan))

    for i in ids:
        por_id[i]["imagen"] = f"imagenes/{i}.jpg"
        for capitulo in por_id[i]["capitulos"]:
            capitulo["estado"] = "publicado"
    ruta.write_text(json.dumps(personajes, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Una pregunta por línea: se toca solo la línea para no reformatear el archivo.
    ruta = RAIZ / "data" / "preguntas_lectura.json"
    lineas = ruta.read_text(encoding="utf-8").split("\n")
    for n, linea in enumerate(lineas):
        if any(f'"personaje": "{i}",' in linea for i in ids):
            lineas[n] = linea.replace('"estado": "borrador"', '"estado": "publicado"')
    ruta.write_text("\n".join(lineas), encoding="utf-8")

    ruta = RAIZ / "sw.js"
    sw = ruta.read_text(encoding="utf-8")
    for i in ids:
        for f in (f"imagenes/{i}.jpg", f"imagenes/mini/{i}.jpg"):
            if f'"{f}"' not in sw:
                sw = sw.replace("const IMAGENES = [\n", f'const IMAGENES = [\n  "{f}",\n', 1)
    # Capas 3D: van en otra lista, al lado de las de los demás personajes.
    for i in ids:
        for f in (f"imagenes/carta3d/{i}-capas.webp", f"imagenes/carta3d/{i}-fondo.webp"):
            if (RAIZ / f).is_file() and f'"{f}"' not in sw:
                sw = sw.replace('  "imagenes/carta3d/ra-capas.webp",\n', f'  "{f}",\n  "imagenes/carta3d/ra-capas.webp",\n', 1)
    sw = re.sub(r'(VERSION = "feli-mitos-v\d+\.\d+\.)(\d+)', lambda m: m[1] + str(int(m[2]) + 1), sw, count=1)
    ruta.write_text(sw, encoding="utf-8")
    print("Publicados:", ", ".join(ids))


if __name__ == "__main__":
    main(sys.argv[1:])
