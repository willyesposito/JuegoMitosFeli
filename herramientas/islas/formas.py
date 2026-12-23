# Las formas con que se arman los lugares y las piezas: cajas, perfiles girados, tubos, columnas, braseros. Mismos ejes que el juego. Ver README.md
from taller import *


MARMOL = (.74, .70, .68); BRONCE = (1, .70, .30); VIOLETA = (1.0, .55, 1.7); BRASA = (1.7, .55, .14)
g2b = lambda P: np.array([a_b(*p) for p in P])
def pone(nombre, V, F, clase, c, e=0, suave=40, bisel=0, **attr):
    o = malla(nombre, g2b(V), F, material(clase, c), suave, **attr); o['e'] = e
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    if bisel: modif(o, 'BEVEL', width=bisel, segments=2, limit_method='ANGLE', angle_limit=.8); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=.7)
    return o
def caja(w, h, d, p, clase='marmol', c=MARMOL, bisel=.008, e=0):
    x, y, z = p; V = [(x + a * w / 2, y + b * h / 2, z + k * d / 2) for a in (-1, 1) for b in (-1, 1) for k in (-1, 1)]
    return pone('caja', V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], clase, c, e, 40, min(bisel, min(w, h, d) * .3))
# perfil girado: [(radio, alto)…]; `onda(ángulo, i)` cambia el radio
def torno(P, p=(0, 0, 0), lados=48, clase='marmol', c=MARMOL, onda=None, e=0, suave=35, tapas=True):
    V = []; F = []; n = len(P)
    for i, (r, y) in enumerate(P):
        for j in range(lados): a = j / lados * math.tau; k = r * (onda(a, i) if onda else 1); V.append((p[0] + math.cos(a) * k, p[1] + y, p[2] + math.sin(a) * k))
    for i in range(n - 1): F += [(i * lados + j, i * lados + (j + 1) % lados, (i + 1) * lados + (j + 1) % lados, (i + 1) * lados + j) for j in range(lados)]
    if tapas: F += [tuple(range(lados)), tuple((n - 1) * lados + j for j in range(lados))]
    return pone('torno', V, F, clase, c, e, suave)
def tubo(P, r, c=BRONCE, clase='metal', lados=10):      # `r`: un número o uno por punto
    P = [Vector(p) for p in P]; V = []; F = []; r = r if isinstance(r, list) else [r] * len(P)
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = t.cross(Vector((.31, .2, .93))).normalized(); w = t.cross(u)
        V += [p + (u * math.cos(j / lados * math.tau) + w * math.sin(j / lados * math.tau)) * r[i] for j in range(lados)]
    for i in range(len(P) - 1): F += [(i * lados + j, i * lados + (j + 1) % lados, (i + 1) * lados + (j + 1) % lados, (i + 1) * lados + j) for j in range(lados)]
    F += [tuple(range(lados)), tuple((len(P) - 1) * lados + j for j in range(lados))]; return pone('tubo', V, F, clase, c, 0, 60)
# columna dórica: 20 estrías de canto vivo, fuste que se afina con una panza apenas marcada, collarino, equino y ábaco
def dorica(x, z, h, r, c=MARMOL):
    n, L = 20, 100; onda = lambda a, i: 1 - .085 * math.sin((a * n / math.tau) % 1 * math.pi); F = []
    for i in range(11): t = i / 10; F.append((r * (1 - .20 * t + .035 * math.sin(t * math.pi)), t * (h - r * .95)))
    o = torno(F, (x, 0, z), L, 'marmol', c, onda, suave=24); me = o.data; q = np.empty(len(me.polygons) * 3, np.float32); me.polygons.foreach_get('center', q); q = q.reshape(-1, 3) - np.array([x, -z, 0]); q[:, 2] = 0; q /= np.maximum(np.linalg.norm(q, axis=1), 1e-6)[:, None]; me.attributes.new('guia', 'FLOAT_VECTOR', 'FACE').data.foreach_set('vector', q.astype(np.float32).ravel())
    y = h - r * .95; k = .80 * r; torno([(k * .985, 0), (k, .02 * r), (k, .10 * r), (k * .97, .115 * r), (k * 1.0, .13 * r), (k * 1.03, .15 * r), (k * 1.03, .19 * r), (k * 1.10, .22 * r), (k * 1.34, .42 * r), (k * 1.50, .56 * r), (k * 1.52, .62 * r), (k * 1.44, .66 * r)], (x, y, z), 56, 'marmol', c)
    caja(r * 2.7, r * .32, r * 2.7, (x, h - r * .95 + .66 * r + r * .16, z), c=c)

def brasero(x, z, h=1.02):      # pebetero de bronce sobre tres patas
    for i in range(3):
        a = i / 3 * math.tau + .52; X, Z = math.cos(a), math.sin(a); tubo([(x + X * (.15 - .10 * math.sin(t * math.pi) - .03 * t), t * h * .93, z + Z * (.15 - .10 * math.sin(t * math.pi) - .03 * t)) for t in [j / 12 for j in range(13)]], [.013 + .006 * abs(1 - 2 * j / 12) ** 3 for j in range(13)]); torno([(.0, 0), (.030, .0), (.034, .014), (.020, .034), (.0, .038)], (x + X * .152, 0, z + Z * .152), 14, 'metal', BRONCE)
    torno([(.055, -.012), (.064, 0), (.055, .012)], (x, h * .45, z), 28, 'metal', BRONCE)
    torno([(.02, 0), (.085, .012), (.140, .055), (.165, .105), (.182, .112), (.182, .126), (.160, .128), (.150, .112), (.0, .104)], (x, h * .90, z), 40, 'metal', BRONCE)
    brasas(x, h * .90 + .108, z, .140, 26)
def brasas(x, y, z, R, n):       # carbones encendidos
    for i in range(n):
        a = i * 2.39996; r = R * math.sqrt((i + .3) / n) * .92; t = R * (.13 + .08 * rnd.random()); V = [(x + math.cos(a) * r + (rnd.random() - .5) * t * .4 + u * t, y + v * t * .8 + (1 - r / R) * R * .14, z + math.sin(a) * r + w * t) for u in (-1, 1) for v in (-1, 1) for w in (-1, 1)]; k = (.6, .8, 1.0, 1.25)[int(rnd.random() * 4)]
        pone('brasa', V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], 'luz' if i % 4 else 'piedra', tuple(q * k for q in BRASA) if i % 4 else (.10, .05, .04), 1.2 if i % 4 else 0)
def tapiz(x, z, y0, y1, w, s, c):  # paño colgado contra la pared; `s`: para qué lado mira
    n, m = 40, 44; V = []; F = []; U = []; W = []
    for j in range(m + 1):
        v = j / m; cae = 1 - v
        for i in range(n + 1): u = i / n * 2 - 1; f = (.016 + .020 * cae) * math.sin(u * 8.5 + .6 * math.sin(v * 3) + z * 5) + .010 * math.sin(u * 19 + 1.7); V.append((x + s * (.035 + f * (.35 + .65 * cae)), y0 + (y1 - y0) * v - .018 * (1 - u * u) * (1 if j == m else 0), z + u * w / 2 * (1 - .05 * math.sin(v * math.pi)))); U.append(u); W.append(v * 5.2)
    for j in range(m): F += [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for i in range(n)]
    o = malla('tapiz', g2b(V), F, material('tela', c), 80, u=U, v=W); o['e'] = 0
    if (np.array(o.data.polygons[0].normal)[0] * s) < 0: o.data.flip_normals()
    tubo([(x + s * .045, y1 + .012, z - w * .60), (x + s * .045, y1 + .012, z + w * .60)], .013)
    for q in (-1, 1): torno([(0, -.026), (.020, -.016), (.027, 0), (.020, .016), (0, .026)], (x + s * .045, y1 + .012, z + q * w * .61), 16, 'metal', BRONCE)

# ---------- piedra volcánica, tallada y gastada (Mictlán) ----------
from PIL import Image, ImageDraw
BASALTO = (.34, .42, .43); TURQ = (.05, .50, .47)
def ruge(o, s, fuerza, esc=3, fina=.35):         # gasta una pieza: la corre para afuera y para adentro, sin mover lo de arriba más que un poco
    me = o.data; n = len(me.vertices); W = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', W); W = W.reshape(-1, 3); N = np.empty(n * 3, np.float32); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3); X = W.copy()
    for a in range(n): v = Vector(W[a]) * esc + Vector((s * 7.3, s, 0)); X[a] += N[a] * (noise.fractal(v, 1, 2, 4) * .6 + noise.ridged_multi_fractal(v * .8, .9, 2.1, 4, 1.0, 2.0) * .25 - .2) * fuerza * (fina if N[a][2] > .7 else 1)
    me.vertices.foreach_set('co', X.ravel()); me.update()
def alivia(o, n): modif(o, 'TRIANGULATE'); modif(o, 'DECIMATE', ratio=min(1, n / len(o.data.polygons)))      # menos caras: el detalle ya queda en la textura
def gastada(w, h, d, p, s, clase='tallada', c=BASALTO, fuerza=.05, bisel=.05, nivel=4, celda=None, caras=500):   # bloque de cantos comidos, con la tapa en y = p[1]; `celda`: qué dibujo lleva arriba
    x, y, z = p; o = caja(w, h, d, (x, y - h / 2, z), clase, c, 0); modif(o, 'BEVEL', width=bisel, segments=3, limit_method='ANGLE', angle_limit=.8); modif(o, 'SUBSURF', levels=nivel, render_levels=nivel, subdivision_type='SIMPLE'); ruge(o, s, fuerza)
    me = o.data; a = np.array([v.co for v in me.vertices]); u = np.zeros(len(a), np.float32); v = u.copy()
    if celda is not None:
        arriba = a[:, 2] > y - .04; f, k = divmod(celda, 4); u[arriba] = (k + np.clip((a[arriba, 0] - x) / w + .5, .01, .99)) / 4; v[arriba] = 1 - (f + np.clip(.5 - (a[arriba, 1] + z) / d, .01, .99)) / 4
    me.attributes.new('u', 'FLOAT', 'POINT').data.foreach_set('value', u); me.attributes.new('v', 'FLOAT', 'POINT').data.foreach_set('value', v); alivia(o, caras if celda is None else 900); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=.9); return o
# Dibujos geométricos de las losas: grecas escalonadas, círculos de jade y marcos. No dicen nada, son guarda.
def tallas():
    E = 4; im = Image.new('RGB', (2048 * 1, 2048), (0, 0, 0)); T = 512; H = (255, 0, 0); P = (255, 255, 0)
    def en(k, f): q = Image.new('RGB', (T * 2, T * 2), (0, 0, 0)); f(ImageDraw.Draw(q)); im.paste(q.resize((T, T), Image.LANCZOS), (k % 4 * T, k // 4 * T))
    marco = lambda d, m, g, c: d.rectangle((m, m, 1024 - m, 1024 - m), outline=c, width=g)
    def greca(d, x, y, t, c, s=1):
        for a, b, w, h in ((0, 0, 8, 1), (7, 1, 1, 6), (2, 6, 6, 1), (2, 3, 1, 4), (3, 3, 2, 1)): X = a * t if s > 0 else (8 - a - w) * t; d.rectangle((x + X, y + b * t, x + X + w * t - 1, y + (b + h) * t - 1), fill=c)
    def escalera(d, x, y, t, c, sx, sy):
        for i in range(4): d.rectangle((min(x, x + sx * t * (4 - i)), min(y + sy * t * i, y + sy * t * (i + 1)), max(x, x + sx * t * (4 - i)), max(y + sy * t * i, y + sy * t * (i + 1))), fill=c)
    def disco(d, x, y, r, c): d.ellipse((x - r, y - r, x + r, y + r), fill=c); d.ellipse((x - r * .72, y - r * .72, x + r * .72, y + r * .72), fill=(0, 0, 0)); d.ellipse((x - r * .40, y - r * .40, x + r * .40, y + r * .40), fill=c); d.ellipse((x - r * .16, y - r * .16, x + r * .16, y + r * .16), fill=(0, 0, 0))
    en(0, lambda d: (marco(d, 120, 22, H), greca(d, 280, 280, 58, P)))
    en(1, lambda d: (marco(d, 120, 22, H), disco(d, 512, 512, 230, P), [d.ellipse((x - 34, y - 34, x + 34, y + 34), fill=H) for x in (225, 799) for y in (225, 799)]))
    en(2, lambda d: (marco(d, 120, 22, H), [escalera(d, 512 + sx * 330, 512 + sy * 330, 66, P if sx * sy > 0 else H, -sx, -sy) for sx in (-1, 1) for sy in (-1, 1)]))
    en(3, lambda d: (marco(d, 120, 22, H), greca(d, 190, 330, 38, P), greca(d, 530, 330, 38, P, -1), d.rectangle((190, 690, 834, 716), fill=H), d.rectangle((190, 760, 834, 786), fill=H)))
    en(4, lambda d: marco(d, 120, 22, H)); en(5, lambda d: None); en(6, lambda d: (marco(d, 120, 22, H), marco(d, 190, 12, H)))
    en(7, lambda d: [d.line((512, 512, 512 + math.cos(a) * 620, 512 + math.sin(a) * 620), fill=H, width=14) for a in (.4, 2.3, 4.1)])
    im.save(f'{AQUI}/tallas.png')
def pebetero(x, y, z): torno([(.0, 0), (.13, 0), (.135, .02), (.095, .06), (.07, .15), (.075, .17), (.13, .25), (.185, .34), (.195, .36), (.185, .375), (.165, .37), (.11, .31), (0, .29)], (x, y, z), 40, 'barro', (.50, .22, .12)); torno([(.178, .325), (.196, .332), (.200, .345), (.196, .357), (.178, .36)], (x, y, z), 40, 'tallada', TURQ, tapas=False); brasas(x, y + .30, z, .14, 20)
