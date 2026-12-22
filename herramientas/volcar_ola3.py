#!/usr/bin/env python3
"""Pasa los capítulos de La Encrucijada y Las Reliquias a data/personajes.json.

Correrlo SOLO al publicar, con el "publicalo" textual de Willy: mientras estén en
borrador viven en data/encrucijadas.json y data/reliquias.json, porque un capítulo
sin publicar en personajes.json le saca el sello a las historias ya completas.
Si el capítulo trae `dificil` (texto denso) y `pregunta` (de lectura), pasan a
capitulos_dificil.json y a preguntas_lectura.json y se sacan del borrador.

    python3 herramientas/volcar_ola3.py            muestra qué haría
    python3 herramientas/volcar_ola3.py --publicar lo escribe y marca todo como publicado
"""
import json
import sys
from pathlib import Path

DATOS = Path(__file__).resolve().parent.parent / "data"


def leer(nombre):
    return json.loads((DATOS / nombre).read_text(encoding="utf-8"))


def escribir(nombre, contenido):
    (DATOS / nombre).write_text(json.dumps(contenido, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def sumar_al_final(nombre, cierre, renglones):
    """Agrega sin volver a escribir el resto, así el cambio se puede revisar."""
    texto = (DATOS / nombre).read_text(encoding="utf-8").rstrip()
    nuevo = texto[: -len(cierre)].rstrip() + "".join(",\n  " + r for r in renglones) + "\n" + cierre + "\n"
    json.loads(nuevo)
    (DATOS / nombre).write_text(nuevo, encoding="utf-8")


def main():
    publicar = "--publicar" in sys.argv
    personajes, cruces, reliquias = leer("personajes.json"), leer("encrucijadas.json"), leer("reliquias.json")
    por_id = {p["id"]: p for p in personajes}
    entradas = [(r["personaje"], r["capitulo"]) for d in cruces for r in d["respuestas"]]
    entradas += [(r["personaje"], r["capitulo"]) for r in reliquias]

    sumados, densos, preguntas = 0, [], []
    for personaje, capitulo in entradas:
        capitulos = por_id[personaje]["capitulos"]
        if any(c["id"] == capitulo["id"] for c in capitulos):
            continue
        print(f"{personaje}: {capitulo['titulo']}")
        dificil, pregunta = capitulo.pop("dificil", None), capitulo.pop("pregunta", None)
        if dificil:
            valor = json.dumps({"titulo": capitulo["titulo"], **dificil}, ensure_ascii=False, indent=2)
            densos.append(json.dumps(f"{personaje}|{capitulo['id']}") + ": " + valor.replace("\n", "\n  "))
        if pregunta:
            preguntas.append(json.dumps({"personaje": personaje, "capitulo": capitulo["id"], **pregunta, "correcta": 0, "estado": "publicado"}, ensure_ascii=False))
        capitulos.append({**capitulo, "estado": "publicado"})
        sumados += 1

    print(f"{sumados} capítulos {'sumados' if publicar else 'para sumar (no se escribió nada)'}")
    if publicar:
        for cosa in [*cruces, *reliquias]:
            cosa["estado"] = "publicado"
        for _, capitulo in entradas:
            capitulo["estado"] = "publicado"
        escribir("personajes.json", personajes)
        escribir("encrucijadas.json", cruces)
        escribir("reliquias.json", reliquias)
        if densos:
            sumar_al_final("capitulos_dificil.json", "}", densos)
        if preguntas:
            sumar_al_final("preguntas_lectura.json", "]", preguntas)


if __name__ == "__main__":
    main()
