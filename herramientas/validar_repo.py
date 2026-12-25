#!/usr/bin/env python3
"""Valida integridad del repositorio Mundo de Mitos antes de hacer push.

Chequea, sin dependencias externas:
1. Que todos los .json de la raíz sean válidos.
2. Que personajes.json tenga IDs únicos, tiers válidos, mitologías declaradas
   en nucleo.js, íconos en iconos.js e ilustraciones/miniaturas existentes.
3. Que ningún capítulo publicado tenga un ancla rota (cielo:, mapa:, ordena:,
   espejo:, vinculo:).
4. Que preguntas_lectura.json y capitulos_dificil.json cubran los capítulos.
5. Que sw.js incluya todos los archivos de runtime en raíz y todas las
   imágenes en imagenes/ (incluyendo miniaturas y subcarpetas), sin rutas rotas.
6. Que los HTML de la raíz no conserven la URL vieja /MundodeMitos/.
"""

from __future__ import annotations

import json
import re
import sys
import unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
TIERS_VALIDOS = {"dorado", "plateado", "normal"}
EXTENSIONES_RUNTIME = {".html", ".css", ".js", ".json"}
EXTENSIONES_IMAGEN = {".jpg", ".jpeg", ".png", ".webp", ".svg", ".gif"}
ARCHIVOS_EXCLUIDOS_SW = {"sw.js"}


def extraer_lista_js(texto: str, nombre: str) -> list[str]:
    m = re.search(rf"const\s+{nombre}\s*=\s*\[(.*?)\];", texto, re.S)
    if not m:
        raise ValueError(f"No se encontró `const {nombre} = [...]` en sw.js")
    return re.findall(r'"([^"]+)"', m.group(1))


def extraer_claves_iconos(ruta: Path) -> set[str]:
    texto = ruta.read_text(encoding="utf-8")
    m = re.search(r"const\s+ICONOS\s*=\s*\{(.*?)\n\};", texto, re.S)
    if not m:
        return set()
    return set(re.findall(r"^\s{2}([a-zA-Z0-9_]+)\s*:", m.group(1), re.M))


def extraer_mitologias_nucleo(ruta: Path) -> set[str]:
    texto = ruta.read_text(encoding="utf-8")
    m = re.search(r"const\s+MITOLOGIAS\s*=\s*\[(.*?)\];", texto, re.S)
    if not m:
        return set()
    return set(re.findall(r'\bid\s*:\s*"([^"]+)"', m.group(1)))


ATRIBUTOS = ("fuerza", "astucia", "valentia", "magia", "liderazgo", "bondad")


def validar_atributos(personajes: list) -> list[str]:
    """La regla de Documentacion/reglas_atributos.md."""
    reglas = json.loads((RAIZ / "herramientas" / "reglas_atributos.json").read_text(encoding="utf-8"))
    errores: list[str] = []
    mitos = {p["id"]: p.get("mitologia") for p in personajes}
    for p in personajes:
        pid, a = p["id"], p.get("atributos") or {}
        if set(a) != set(ATRIBUTOS) or not all(type(v) is int and 1 <= v <= 10 for v in a.values()):
            errores.append(f"{pid}: tiene que tener los seis atributos, con números enteros de 1 a 10")
            continue
        tope = reglas["topes_suma"].get(p.get("tier"))
        if tope and sum(a.values()) > tope:
            errores.append(f"{pid}: sus atributos suman {sum(a.values())} y el tope de su nivel es {tope}")
        for k in ATRIBUTOS:
            techo, piso = reglas["techo"][k], reglas["piso"][k]
            if a[k] == 10 and pid not in techo:
                errores.append(f"{pid}: tiene 10 en {k} y no está en la lista de techo")
            if pid in techo and a[k] != 10:
                errores.append(f"{pid}: está en el techo de {k} y tiene {a[k]}")
            if a[k] <= piso["valor"] and pid not in piso["quienes"]:
                errores.append(f"{pid}: tiene {a[k]} en {k} y ese piso está reservado")
            if pid in piso["quienes"] and a[k] != piso["valor"]:
                errores.append(f"{pid}: está en el piso de {k} y tiene {a[k]}")
    for k in ATRIBUTOS:
        usadas = [mitos.get(pid) for pid in reglas["techo"][k]]
        for m in {m for m in usadas if usadas.count(m) > 3}:
            errores.append(f"reglas_atributos.json: más de tres personajes de mitología {m} en el techo de {k}")
    return errores


def validar() -> tuple[list[str], list[str]]:
    errores: list[str] = []
    avisos: list[str] = []

    # 1. Validar todos los JSON de data/
    datos_json: dict[str, object] = {}
    dir_data = RAIZ / "data"
    if not dir_data.is_dir():
        errores.append("Falta la carpeta data/")
        return errores, avisos
    for archivo in sorted(dir_data.glob("*.json")):
        try:
            datos_json[archivo.name] = json.loads(archivo.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            errores.append(f"JSON inválido: data/{archivo.name} ({exc})")

    if "personajes.json" not in datos_json:
        errores.append("Falta data/personajes.json")
        return errores, avisos

    personajes = datos_json["personajes.json"]
    if not isinstance(personajes, list):
        errores.append("personajes.json debe ser una lista")
        return errores, avisos

    # Catálogos de anclas
    constelaciones = {
        c["id"] for c in (datos_json.get("constelaciones.json") or [])
        if isinstance(c, dict) and "id" in c
    }
    viajes = {
        v["id"] for v in (datos_json.get("viajes.json") or [])
        if isinstance(v, dict) and "id" in v
    }
    mitos_ordena = {
        m["id"] for m in (datos_json.get("mitos_ordena.json") or [])
        if isinstance(m, dict) and "id" in m
    }
    pares_espejo: set[tuple[str, str]] = set()
    for e in (datos_json.get("espejos.json") or []):
        otro = isinstance(e, dict) and (e.get("nordico") or e.get("egipcio"))
        if otro and "griego" in e:
            pares_espejo.add((e["griego"], otro))
            pares_espejo.add((otro, e["griego"]))

    iconos_disponibles = extraer_claves_iconos(RAIZ / "iconos.js")
    if not iconos_disponibles:
        avisos.append("No se pudieron extraer claves de ICONOS en iconos.js")

    mitologias_nucleo = extraer_mitologias_nucleo(RAIZ / "nucleo.js")

    # 2. Validar personajes.json
    ids_vistos: set[str] = set()
    capitulos_por_clave: set[str] = set()
    for p in personajes:
        if not isinstance(p, dict) or "id" not in p:
            errores.append("Entrada inválida en personajes.json sin campo `id`")
            continue
        pid = p["id"]
        if pid in ids_vistos:
            errores.append(f"ID duplicado en personajes.json: {pid}")
        ids_vistos.add(pid)

        tier = p.get("tier")
        if tier not in TIERS_VALIDOS:
            errores.append(f"{pid}: tier inválido `{tier}`")

        mito = p.get("mitologia")
        if mitologias_nucleo and mito not in mitologias_nucleo:
            errores.append(f"{pid}: mitología `{mito}` no declarada en MITOLOGIAS de nucleo.js")

        icono = p.get("icono")
        if iconos_disponibles and icono not in iconos_disponibles:
            errores.append(f"{pid}: ícono `{icono}` no existe en iconos.js")

        imagen = p.get("imagen")
        if imagen:
            if not (RAIZ / imagen).is_file():
                errores.append(f"{pid}: falta imagen `{imagen}`")
            mini = RAIZ / "imagenes" / "mini" / f"{pid}.jpg"
            if not mini.is_file():
                errores.append(f"{pid}: falta miniatura `imagenes/mini/{pid}.jpg`")
        else:
            avisos.append(f"{pid}: sin imagen raster (usa fallback SVG de iconos.js)")

        for cap in p.get("capitulos", []):
            cid = cap.get("id")
            if cid:
                capitulos_por_clave.add(f"{pid}|{cid}")

    # 2 bis. Preguntas de los hilos: que alcancen y que no digan quién es
    def plano(texto):
        return unicodedata.normalize("NFD", texto.lower()).encode("ascii", "ignore").decode()

    for p in personajes:
        minimo = {"plateado": 2, "dorado": 3}.get(p.get("tier")) if isinstance(p, dict) else None
        if not minimo:
            continue
        preguntas = p.get("preguntas", [])
        if len(preguntas) < minimo:
            errores.append(f"{p['id']}: tiene {len(preguntas)} preguntas y sus hilos piden {minimo}")
        nombres = [n for n in re.findall(r"[a-z]+", plano(p["nombre"])) if n not in {"de", "del", "el", "la", "las", "los", "y"}]
        for q in preguntas:
            texto = plano(" ".join([q["texto"], *q["opciones"]]))
            if any(re.search(rf"\b{n}\b", texto) for n in nombres):
                errores.append(f"{p['id']}: una pregunta nombra al personaje (`{q['texto']}`)")

    errores += validar_atributos([p for p in personajes if isinstance(p, dict) and p.get("id")])

    # 3. Validar anclas de capítulos
    for p in personajes:
        if not isinstance(p, dict) or "id" not in p:
            continue
        pid = p["id"]
        for cap in p.get("capitulos", []):
            fuente = cap.get("fuente", "")
            cid = cap.get("id", "?")
            if ":" not in fuente:
                if fuente != "descubrimiento":
                    errores.append(f"{pid}|{cid}: fuente desconocida `{fuente}`")
                continue
            modulo, destino = fuente.split(":", 1)
            if modulo == "cielo" and destino not in constelaciones:
                errores.append(f"{pid}|{cid}: ancla `cielo:{destino}` no existe en constelaciones.json")
            elif modulo == "mapa" and destino not in viajes:
                errores.append(f"{pid}|{cid}: ancla `mapa:{destino}` no existe en viajes.json")
            elif modulo == "ordena" and destino not in mitos_ordena:
                errores.append(f"{pid}|{cid}: ancla `ordena:{destino}` no existe en mitos_ordena.json")
            elif modulo == "vinculo" and destino not in ids_vistos:
                errores.append(f"{pid}|{cid}: ancla `vinculo:{destino}` no existe en personajes.json")
            elif modulo == "espejo":
                if destino not in ids_vistos:
                    errores.append(f"{pid}|{cid}: ancla `espejo:{destino}` no existe en personajes.json")
                elif (pid, destino) not in pares_espejo:
                    errores.append(f"{pid}|{cid}: par espejo ({pid}, {destino}) no existe en espejos.json")

    # 4. Validar cobertura de preguntas_lectura.json y capitulos_dificil.json
    if "capitulos_dificil.json" in datos_json and isinstance(datos_json["capitulos_dificil.json"], dict):
        dificil_keys = set(datos_json["capitulos_dificil.json"].keys())
        # Un capítulo en borrador puede no tener todavía su versión difícil.
        borradores = {
            f"{p['id']}|{c.get('id')}" for p in personajes if isinstance(p, dict) and "id" in p
            for c in p.get("capitulos", []) if c.get("estado") == "borrador"
        }
        faltan = sorted(capitulos_por_clave - dificil_keys - borradores)
        sobran = sorted(dificil_keys - capitulos_por_clave)
        if faltan:
            errores.append(f"capitulos_dificil.json: faltan {len(faltan)} capítulos ({faltan[:5]})")
        if sobran:
            avisos.append(f"capitulos_dificil.json: {len(sobran)} claves sin capítulo ({sobran[:5]})")

    if "preguntas_lectura.json" in datos_json and isinstance(datos_json["preguntas_lectura.json"], list):
        preg_keys = set()
        for q in datos_json["preguntas_lectura.json"]:
            if isinstance(q, dict):
                clave = f"{q.get('personaje')}|{q.get('capitulo')}"
                if clave in preg_keys:
                    errores.append(f"preguntas_lectura.json: pregunta duplicada para {clave}")
                preg_keys.add(clave)
        faltan = sorted(capitulos_por_clave - preg_keys)
        sobran = sorted(preg_keys - capitulos_por_clave)
        if faltan:
            errores.append(f"preguntas_lectura.json: faltan {len(faltan)} capítulos ({faltan[:5]})")
        if sobran:
            avisos.append(f"preguntas_lectura.json: {len(sobran)} preguntas huérfanas ({sobran[:5]})")

    # 5. Validar sw.js
    sw_texto = (RAIZ / "sw.js").read_text(encoding="utf-8")
    try:
        sw_archivos = set(extraer_lista_js(sw_texto, "ARCHIVOS"))
        sw_imagenes = set(extraer_lista_js(sw_texto, "IMAGENES"))
    except ValueError as exc:
        errores.append(str(exc))
        sw_archivos, sw_imagenes = set(), set()

    for entry in sorted(sw_archivos):
        if entry == "./":
            continue
        if not (RAIZ / entry).is_file():
            errores.append(f"sw.js ARCHIVOS apunta a ruta inexistente: {entry}")

    for entry in sorted(sw_imagenes):
        if not (RAIZ / entry).is_file():
            errores.append(f"sw.js IMAGENES apunta a ruta inexistente: {entry}")

    archivos_runtime = {
        p.name for p in RAIZ.iterdir()
        if p.is_file() and p.suffix in EXTENSIONES_RUNTIME and p.name not in ARCHIVOS_EXCLUIDOS_SW
    }
    for sub in ("data", "modulos"):
        sub_dir = RAIZ / sub
        if sub_dir.is_dir():
            for p in sub_dir.iterdir():
                if p.is_file() and p.suffix in EXTENSIONES_RUNTIME:
                    archivos_runtime.add(p.relative_to(RAIZ).as_posix())
    faltan_sw = sorted(archivos_runtime - sw_archivos)
    for f in faltan_sw:
        errores.append(f"Archivo de runtime no listado en sw.js ARCHIVOS: {f}")

    imagenes_disco = {
        p.relative_to(RAIZ).as_posix()
        for p in (RAIZ / "imagenes").rglob("*")
        if p.is_file() and p.suffix.lower() in EXTENSIONES_IMAGEN
    }
    faltan_img_sw = sorted(imagenes_disco - sw_imagenes)
    for img in faltan_img_sw:
        errores.append(f"Imagen en disco no listada en sw.js IMAGENES: {img}")

    # El árbol: todos existen, cada carta está una vez y nadie es su propio antepasado
    errores.extend(validar_arbol(personajes))

    # 6. Validar URLs viejas en HTML de raíz
    for html in sorted(RAIZ.glob("*.html")):
        contenido = html.read_text(encoding="utf-8")
        if "MundodeMitos" in contenido:
            errores.append(f"{html.name}: contiene URL vieja `MundodeMitos`")

    return errores, avisos


def validar_arbol(personajes) -> list:
    errores = []
    cartas = {p["id"]: p for p in personajes}
    for a in json.loads((RAIZ / "data" / "arbol.json").read_text(encoding="utf-8")):
        donde, gente = f"arbol.json, {a['mitologia']}", a["personas"]
        for i, p in gente.items():
            if i not in cartas and not p.get("nombre"):
                errores.append(f"{donde}: `{i}` no es una carta y no tiene nombre")
        faltan = {i for i, p in cartas.items() if p["mitologia"] == a["mitologia"]} - set(gente) - set(a["sueltos"])
        errores.extend(f"{donde}: falta la carta `{i}` (en `personas` o en `sueltos`)" for i in sorted(faltan))
        for u in a["uniones"]:
            for i in u["padres"] + u["hijos"]:
                if i not in gente:
                    errores.append(f"{donde}, {u['id']}: `{i}` no tiene lugar en el árbol")
            # los hijos van siempre más arriba que sus padres: así no puede haber una vuelta
            for h in set(u["hijos"]) - set(u["padres"]):
                if h in gente and any(gente[p]["y"] >= gente[h]["y"] for p in u["padres"] if p in gente):
                    errores.append(f"{donde}, {u['id']}: `{h}` tiene que ir más arriba que sus padres")
            # un relato no puede nombrar a alguien sin descubrir: lo que nombra se declara
            dicho = f"{u['texto']} {u.get('otra', '')}"
            for i, p in cartas.items():
                if len(p["nombre"]) > 2 and i not in u["padres"] + u["hijos"] + u.get("nombra", []) and re.search(rf"\b{re.escape(p['nombre'])}\b", dicho):
                    errores.append(f"{donde}, {u['id']}: nombra a {p['nombre']} y falta en `nombra`")
    return errores


def main() -> int:
    errores, avisos = validar()
    if avisos:
        print("Avisos:")
        for a in avisos:
            print(f"  - {a}")
    # Fuentes: ningún texto entra o cambia sin revisión (Documentacion/fuentes/README.md)
    import fuentes
    errores.extend(f"fuentes: {e}" for e in fuentes.revisar()[1])

    if errores:
        print(f"ERRORES ({len(errores)}):")
        for e in errores:
            print(f"  - {e}")
        return 1
    print("OK: validación completa sin errores.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
