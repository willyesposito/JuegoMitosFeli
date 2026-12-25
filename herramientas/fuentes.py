#!/usr/bin/env python3
"""Control de fuentes de los textos del juego. Solo biblioteca estándar.

    python3 herramientas/fuentes.py                 revisa registro y huellas (sin red)
    python3 herramientas/fuentes.py --citas         además descarga cada obra y busca la frase
    python3 herramientas/fuentes.py --citas A.json  lo mismo, solo sobre esos registros
    python3 herramientas/fuentes.py --texto CLAVE   muestra los textos de una unidad
    python3 herramientas/fuentes.py --buscar URL REGEX   busca dentro de una obra
    python3 herramientas/fuentes.py --sellar A.json  anota la huella actual (recién después de revisar)

Regla y formato del registro: Documentacion/fuentes/README.md
"""
import functools
import hashlib
import html
import json
import os
import re
import sys
import tempfile
import time
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DATOS = RAIZ / "data"
REGISTRO = RAIZ / "Documentacion" / "fuentes"
# Deuda que ya estaba publicada al instalar el control. No se le agregan entradas sin un OK de Willy.
PENDIENTES = REGISTRO / "pendientes" / "pendientes.json"
CACHE = Path(os.environ.get("CACHE_FUENTES", Path(tempfile.gettempdir()) / "fuentes-cache"))
ESTADOS = {"verificado", "parcial", "sin_confirmar"}


def leer(nombre):
    return json.loads((DATOS / nombre).read_text(encoding="utf-8"))


def unidades():
    """Cada unidad es un bloque de texto que se revisa junto: clave -> contenido."""
    u = {}
    dificil = leer("capitulos_dificil.json")
    lectura = {f"{q['personaje']}|{q['capitulo']}": q for q in leer("preguntas_lectura.json")}
    for p in leer("personajes.json"):
        pid = p["id"]
        u[f"ficha:{pid}"] = {k: p.get(k) for k in
                             ("nombre", "titulo", "dones", "historia", "porque",
                              "pistas_historia", "pistas_deduccion", "preguntas")}
        for c in p["capitulos"]:
            k = f"{pid}|{c['id']}"
            q = lectura.get(k)
            u[f"cap:{k}"] = {
                "corto": {x: c.get(x) for x in ("titulo", "texto", "porque")},
                "dificil": dificil.get(k),
                "pregunta": q and {x: q[x] for x in ("texto", "opciones", "correcta", "corto") if x in q},
            }
    for pref, archivo in (("ordena", "mitos_ordena.json"), ("reliquia", "reliquias.json"),
                          ("encrucijada", "encrucijadas.json"), ("viaje", "viajes.json"),
                          ("constelacion", "constelaciones.json"), ("espejo", "espejos.json")):
        for x in leer(archivo):
            u[f"{pref}:{x['id']}"] = x
    for pref, archivo in (("balanza", "balanza.json"), ("puente", "puente.json"),
                          ("mictlan", "mictlan.json")):
        j = leer(archivo)
        partes = j.get("casos") or j.get("dias") or j.get("etapas")
        for i, x in enumerate(partes):
            u[f"{pref}:{x.get('id', i + 1)}"] = x
        u[f"{pref}:cierre"] = j.get("cierre") or j.get("final")
    for x in leer("lira.json")["partes"]:
        u[f"lira:{x['id']}"] = x
    # el árbol: cada parentesco, con el nombre de los que no tienen carta
    for a in leer("arbol.json"):
        for x in a["uniones"]:
            quienes = {i: {k: v for k, v in a["personas"][i].items() if k in ("nombre", "que")}
                       for i in x["padres"] + x["hijos"]}
            u[f"arbol:{a['mitologia']}:{x['id']}"] = {**x, "quienes": quienes}
    for k, v in leer("datos_ola1.json")["superPorques"].items():
        u[f"superporque:{k}"] = v
    for x in leer("musica.json"):
        u[f"musica:{x['id']}"] = x
    for x in leer("galeria_obras.json"):
        u[f"galeria:{Path(x['archivo']).stem}"] = x
    return u


def huella(contenido):
    # Los campos de juego (posiciones, tableros, estado) no son afirmaciones.
    ignorar = {"estado", "tableros", "x", "y", "lat", "lon", "estrellas", "emoji", "icono"}

    def limpiar(v):
        if isinstance(v, dict):
            return {k: limpiar(a) for k, a in v.items() if k not in ignorar}
        if isinstance(v, list):
            return [limpiar(a) for a in v]
        return v

    crudo = json.dumps(limpiar(contenido), ensure_ascii=False, sort_keys=True)
    return hashlib.sha256(crudo.encode()).hexdigest()[:16]


def normalizar(s):
    s = unicodedata.normalize("NFKC", s).replace("\u00ad", "")
    for a, b in (("’", "'"), ("‘", "'"), ("“", '"'), ("”", '"'), ("—", "-"), ("–", "-"), ("_", "")):
        s = s.replace(a, b)
    s = re.sub(r"-{2,}", "-", s)
    return re.sub(r"\s+", " ", s).strip().lower()


def obra(url):
    CACHE.mkdir(parents=True, exist_ok=True)
    destino = CACHE / hashlib.sha256(url.encode()).hexdigest()[:20]
    if not destino.exists():
        pedido = urllib.request.Request(url, headers={"User-Agent": "control-de-fuentes"})
        for intento in range(5):
            try:
                with urllib.request.urlopen(pedido, timeout=90) as r:
                    texto = r.read().decode("utf-8", "replace")
                break
            except urllib.error.HTTPError as e:  # el sitio está saturado: esperar y volver a pedir
                if e.code not in (429, 503) or intento == 4:
                    raise
                espera = e.headers.get("retry-after") or ""
                time.sleep(min(int(espera) if espera.isdigit() else 5 * (intento + 1), 30))
        if "<html" in texto[:2000].lower():
            texto = re.sub(r"(?is)<(script|style).*?</\1>", " ", texto)
            texto = html.unescape(re.sub(r"(?s)<[^>]+>", " ", texto))
        parcial = destino.with_suffix(f".{os.getpid()}")
        parcial.write_text(texto, encoding="utf-8")
        parcial.replace(destino)
    return destino.read_text(encoding="utf-8")


@functools.lru_cache(maxsize=None)
def obra_normalizada(url):
    return normalizar(obra(url))


def registros(rutas):
    todo, errores = {}, []
    for ruta in rutas:
        for clave, r in json.loads(Path(ruta).read_text(encoding="utf-8")).items():
            if clave in todo:
                errores.append(f"{clave}: está en dos registros")
            todo[clave] = r
    return todo, errores


def revisar(rutas=None, citas=False):
    completo = not rutas
    rutas = rutas or sorted(REGISTRO.glob("*.json"))
    reg, errores = registros(rutas)
    u = unidades()
    deuda = json.loads(PENDIENTES.read_text(encoding="utf-8")) if PENDIENTES.exists() else {}
    if completo:
        errores += [f"{k}: texto sin registro de fuentes" for k in u if k not in reg]
    for k, r in reg.items():
        if k not in u:
            errores.append(f"{k}: está en el registro pero no en el juego")
            continue
        estado = r.get("estado")
        if estado not in ESTADOS:
            errores.append(f"{k}: estado `{estado}` desconocido")
        if completo and r.get("huella") != huella(u[k]):
            errores.append(f"{k}: el texto cambió después de la revisión")
        if estado in ("verificado", "parcial") and not r.get("citas"):
            errores.append(f"{k}: figura como {estado} y no tiene ninguna cita")
        if estado in ("parcial", "sin_confirmar") and not r.get("sin_confirmar"):
            errores.append(f"{k}: falta anotar qué quedó sin confirmar")
        if completo and estado != "verificado" and deuda.get(k) != huella(u[k]):
            errores.append(f"{k}: texto nuevo o cambiado con puntos sin confirmar; no se publica")
        for c in r.get("citas", []):
            if len(c.get("cita", "")) < 25:
                errores.append(f"{k}: cita demasiado corta para probar algo: {c.get('cita')!r}")
            elif citas:
                try:
                    if normalizar(c["cita"]) not in obra_normalizada(c["url"]):
                        errores.append(f"{k}: la frase no está en {c['url']}: {c['cita'][:80]!r}")
                except Exception as e:  # sin la obra no hay comprobación
                    errores.append(f"{k}: no se pudo abrir {c.get('url')}: {e}")
    return reg, errores


def main(args):
    if args[:1] == ["--texto"]:
        u = unidades()
        for k in args[1:]:
            print(k, json.dumps(u[k], ensure_ascii=False, indent=1))
        return 0
    if args[:1] == ["--buscar"]:
        texto = re.sub(r"\s+", " ", obra(args[1]))
        for m in list(re.finditer(args[2], texto, re.I))[:8]:
            print("…", texto[max(0, m.start() - 250):m.end() + 250], "…\n")
        return 0
    if args[:1] == ["--sellar"]:
        u = unidades()
        for ruta in args[1:]:
            reg = json.loads(Path(ruta).read_text(encoding="utf-8"))
            for k, r in reg.items():
                r["huella"] = huella(u[k])
            Path(ruta).write_text(json.dumps(reg, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        return 0
    citas = "--citas" in args
    reg, errores = revisar([a for a in args if a != "--citas"], citas)
    for e in errores:
        print("ERROR", e)
    cuenta = {e: sum(r.get("estado") == e for r in reg.values()) for e in sorted(ESTADOS)}
    print(f"{len(reg)} unidades registradas {cuenta}; {len(errores)} errores")
    return 1 if errores else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
