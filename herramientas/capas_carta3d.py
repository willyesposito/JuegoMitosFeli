"""Prepara la ilustración de un personaje para la carta en 3D.

Uso:
    python3 herramientas/capas_carta3d.py <carpeta-de-modelos> <id> [<id> ...]

Por cada id lee imagenes/<id>.jpg y escribe en imagenes/carta3d/:
    <id>-fondo.webp   la escena sin el personaje, con el hueco rellenado
    <id>-capas.webp   en gris: arriba el recorte del personaje, abajo la profundidad

Hay que volver a correrlo cada vez que cambia una ilustración.

Necesita opencv-python, numpy y onnxruntime, más dos modelos que no van en el
repo porque pesan 270 MB. Se bajan a la carpeta de modelos con estos nombres:
    isnet.onnx  https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx
    depth.onnx  https://github.com/fabio-sim/Depth-Anything-ONNX/releases/download/v2.0.0/depth_anything_v2_vits.onnx
"""

import sys
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "imagenes" / "carta3d"
ANCHO, ALTO = 768, 1024

# Partes que el recorte automático deja afuera y se recuperan por profundidad:
# (x0, x1, y0, y1, profundidad mínima), en fracciones de la imagen.
ZONAS = {
    "belerofonte": [(0.56, 0.78, 0.14, 0.40, 0.30), (0.27, 0.56, 0.10, 0.36, 0.38), (0.37, 0.56, 0.62, 0.80, 0.18)],
    "apolo": (0.54, 0.97, 0.38, 0.655, 0.30),
    "horus": (0.0, 0.46, 0.66, 0.92, 0.48),
    "isis": [(0.05, 0.75, 0.48, 0.90, 0.22), (0.17, 0.31, 0.26, 0.48, 0.20)],
    "maat": [(0.36, 0.62, 0.52, 0.86, 0.28), (0.66, 0.98, 0.36, 0.80, 0.45), (0.62, 0.98, 0.30, 0.60, 0.28)],
    "anubis": [(0.15, 0.75, 0.70, 1, 0.35), (0.75, 1, 0.58, 0.75, 0.30), (0.78, 0.93, 0.57, 0.66, 0.30)],
    "hathor": (0.44, 0.58, 0.15, 0.27, 0.45),
    "osiris": (0.38, 0.62, 0.55, 0.86, 0.55),
    "ra": (0.15, 0.34, 0.23, 0.36, 0.25),
    "thot": (0.68, 0.78, 0.23, 0.31, 0.40),
    "pegaso": (0.56, 1, 0.33, 0.63, 0.34),
    "thor": [(0.40, 0.56, 0.11, 0.24, 0.35), (0.47, 0.85, 0.50, 0.70, 0.45)],
    "poseidon": (0.60, 0.82, 0.12, 0.83, 0.335),
    "cronos": (0.30, 0.70, 0.42, 0.88, 0.30),
    "casiopea": (0.03, 0.82, 0.20, 0.90, 0.20),
    "zeus": [(0.0, 0.42, 0.0, 0.36, 0.25), (0.0, 0.92, 0.36, 1, 0.42)],
    "midas": (0.28, 1, 0.56, 1, 0.36),
    "orfeo": [(0.02, 0.65, 0.42, 0.80, 0.44), (0.02, 0.47, 0.74, 1, 0.44)],
    "medea": [(0.0, 0.55, 0.48, 1, 0.50), (0.2, 1, 0.0, 1, 0.30)],
    "eros": (0, 0.90, 0.05, 0.42, 0.24),
    "helios": (0.30, 1, 0.42, 0.76, 0.25),
    "medusa": (0.46, 0.64, 0.10, 0.32, 0.30),
    "odiseo": (0.20, 0.42, 0, 0.80, 0.38),
    "atenea": (0.22, 0.66, 0.57, 0.79, 0.54),
    "perseo": (0.11, 0.34, 0.74, 0.845, 0.60),
    "hera": [(0.20, 0.40, 0.26, 0.44, 0.40), (0.66, 0.97, 0.28, 0.66, 0.50), (0.66, 0.90, 0.64, 1, 0.60),
             (0, 0.72, 0.38, 1, 0.55), (0.52, 0.68, 0.38, 0.50, 0.42)],
    "sigurd": [(0.10, 0.36, 0.36, 0.86, 0.72), (0.18, 0.74, 0.80, 1, 0.74)],
    "odin": [(0.02, 0.20, 0.04, 0.67, 0.50), (0.15, 0.27, 0.66, 0.74, 0.58), (0.12, 0.61, 0.33, 0.70, 0.17)],
    "hades": [(0.25, 0.72, 0.60, 1, 0.71), (0.15, 0.60, 0.15, 0.50, 0.20)],
    "heracles": (0.40, 1, 0.03, 0.40, 0.20),
    "sibila_cumas": (0.18, 0.50, 0.09, 0.32, 0.30),
    "nike": (0.62, 0.88, 0.54, 0.72, 0.45),
    "dafne": [(0.22, 0.45, 0.07, 0.30, 0.47), (0.70, 0.95, 0.05, 0.32, 0.25),
              (0.02, 0.38, 0.27, 0.62, 0.20)],
    "heimdall": [(0.56, 0.86, 0.14, 0.50, 0.60), (0.10, 0.45, 0.55, 0.80, 0.55)],
    "sif": [(0.45, 0.93, 0.45, 0.82, 0.54), (0.20, 0.45, 0.52, 0.95, 0.50)],
    "loki": [(0.68, 0.87, 0.44, 0.72, 0.60), (0.02, 0.36, 0.58, 0.97, 0.55)],
    "freya": [(0.55, 0.76, 0.20, 0.34, 0.30), (0.02, 0.35, 0.35, 0.62, 0.40), (0, 0.84, 0.64, 0.84, 0.55)],
    "dioniso": [(0.45, 0.62, 0.20, 0.295, 0.40), (0.60, 0.71, 0.185, 0.275, 0.40), (0.68, 0.81, 0.16, 0.245, 0.42)],
    "atlas": [(0.13, 0.28, 0.23, 0.45, 0.40), (0.74, 0.88, 0.26, 0.47, 0.40)],
    "aracne": [(0.40, 0.62, 0.12, 0.24, 0.15), (0.62, 0.725, 0.10, 0.155, 0.20), (0.42, 0.63, 0.335, 0.39, 0.25)],
}

# Al revés: cosas lejanas que el recorte mete en la figura y tienen que quedar en el fondo.
# (x0, x1, y0, y1, profundidad máxima que se quita)
FUERA = {
    "aquiles": (0.65, 1, 0.0, 0.25, 1.0),
    "hathor": [(0.55, 1, 0.08, 0.75, 0.50), (0, 0.25, 0.60, 0.80, 0.50)],
    "thot": (0.02, 0.65, 0.03, 0.46, 0.20),
    "sigurd": (0, 0.32, 0.26, 0.60, 0.62),
    "quiron": (0.03, 0.23, 0.22, 0.42, 0.30),
    "selene": (0.24, 0.77, 0.05, 0.43, 0.36),
    # Con máximo 1.1 se quita todo lo que haya en la zona: restos que quedaban a medias.
    "circe": (0.42, 1, 0.79, 1, 1.1),
    "hector": (0, 0.36, 0.72, 0.97, 1.1),
    "hestia": (0.84, 0.98, 0.54, 0.67, 1.1),
    "jason": (0.45, 1, 0.05, 0.62, 0.35),
    "nausicaa": (0, 0.19, 0.67, 0.93, 1.1),
    # El reflejo queda entero en el agua: recortaba solo la cabeza.
    "narciso": (0, 1, 0.64, 1, 1.1),
    "iris": (0.46, 1, 0.55, 1, 0.40),
    "dafne": [(0, 0.24, 0, 0.42, 0.30), (0.18, 0.40, 0.12, 0.265, 0.28)],
    # El telar queda entero en el fondo: recortado a medias se veía transparente.
    "aracne": [(0.47, 1, 0.40, 1, 1.1), (0.73, 1, 0, 0.42, 1.1), (0.48, 0.74, 0.24, 0.33, 1.1),
               (0.50, 0.74, 0, 0.098, 1.1), (0.655, 0.75, 0.15, 0.26, 1.1), (0.625, 0.75, 0.32, 0.42, 1.1)],
}


def quitar_zona(m, d, zona):
    x0, x1, y0, y1, maximo = zona
    z = np.zeros((ALTO, ANCHO), np.float32)
    z[int(y0 * ALTO):int(y1 * ALTO), int(x0 * ANCHO):int(x1 * ANCHO)] = 1
    z = cv2.GaussianBlur(z, (0, 0), 4)
    return (m * (1 - z * np.clip((maximo - d) / 0.06, 0, 1))).astype(np.float32)


def abrir_modelo(ruta):
    opciones = ort.SessionOptions()
    opciones.intra_op_num_threads = 2
    return ort.InferenceSession(str(ruta), opciones)


def correr(modelo, entrada):
    nombre = modelo.get_inputs()[0].name
    lote = entrada.astype(np.float32).transpose(2, 0, 1)[None]
    salida = np.squeeze(modelo.run(None, {nombre: lote})[0])
    return (salida - salida.min()) / (salida.max() - salida.min())


def recorte(modelo, rgb):
    m = correr(modelo, cv2.resize(rgb, (1024, 1024)) - 0.5)
    return np.clip((cv2.resize(m, (ANCHO, ALTO)) - 0.08) / 0.84, 0, 1)


def profundidad(modelo, rgb):
    normal = (cv2.resize(rgb, (518, 518)) - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    d = correr(modelo, normal)
    return np.clip(cv2.resize(d, (ANCHO, ALTO), interpolation=cv2.INTER_CUBIC), 0, 1)


def sumar_zona(m, d, zona):
    x0, x1, y0, y1, minimo = zona
    z = np.zeros((ALTO, ANCHO), np.float32)
    z[int(y0 * ALTO):int(y1 * ALTO), int(x0 * ANCHO):int(x1 * ANCHO)] = 1
    z = cv2.GaussianBlur(z, (0, 0), 4)
    return np.maximum(m, z * np.clip((d - minimo) / 0.06, 0, 1)).astype(np.float32)


def fondo_sin_personaje(im, m):
    silueta = (m > 0.03).astype(np.uint8) * 255
    grande = cv2.dilate(silueta, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23, 23)))
    chico = (ANCHO // 4, ALTO // 4)
    hueco = (cv2.resize(grande, chico) > 0).astype(np.uint8) * 255
    relleno = cv2.inpaint(cv2.resize(im, chico, interpolation=cv2.INTER_AREA), hueco, 6, cv2.INPAINT_TELEA)
    relleno = cv2.resize(cv2.GaussianBlur(relleno, (0, 0), 3), (ANCHO, ALTO), interpolation=cv2.INTER_CUBIC)
    a = cv2.GaussianBlur(grande, (0, 0), 5).astype(np.float32)[..., None] / 255
    return (im * (1 - a) + relleno * a).astype(np.uint8)


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    modelos = Path(sys.argv[1])
    recortador = abrir_modelo(modelos / "isnet.onnx")
    medidor = abrir_modelo(modelos / "depth.onnx")
    SALIDA.mkdir(parents=True, exist_ok=True)

    for pid in sys.argv[2:]:
        im = cv2.imread(str(RAIZ / "imagenes" / f"{pid}.jpg"))
        if im is None:
            sys.exit(f"No existe imagenes/{pid}.jpg")
        im = cv2.resize(im, (ANCHO, ALTO), interpolation=cv2.INTER_AREA)
        rgb = cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32) / 255
        m, d = recorte(recortador, rgb), profundidad(medidor, rgb)
        if pid in ZONAS:
            zonas = ZONAS[pid] if isinstance(ZONAS[pid], list) else [ZONAS[pid]]
            for zona in zonas:
                m = sumar_zona(m, d, zona)
        if pid in FUERA:
            fuera = FUERA[pid] if isinstance(FUERA[pid], list) else [FUERA[pid]]
            for zona in fuera:
                m = quitar_zona(m, d, zona)
        fondo = cv2.resize(fondo_sin_personaje(im, m), (576, 768), interpolation=cv2.INTER_AREA)
        capas = cv2.cvtColor((np.vstack([m, d]) * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR)
        cv2.imwrite(str(SALIDA / f"{pid}-fondo.webp"), fondo, [cv2.IMWRITE_WEBP_QUALITY, 74])
        cv2.imwrite(str(SALIDA / f"{pid}-capas.webp"), capas, [cv2.IMWRITE_WEBP_QUALITY, 82])
        print(pid)


if __name__ == "__main__":
    main()
