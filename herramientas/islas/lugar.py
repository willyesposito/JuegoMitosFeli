# Modela un lugar visto desde adentro (el templo del Oráculo...) y le calcula sombras, luz y texturas. Ver README.md
# Mismas medidas y ejes que la escena del juego: x a la derecha, y arriba, z hacia quien mira.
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

FUEGOS = []; SIEMPRE = []; LUNA = (-.34, .85, .40); OJOS = [(0, 1.17, 4.15)]; MAX = 5; PULIDO = True; ANCHO = (.72, .33); CIELO = (.17, .13, .34); FUERZA = (2.7, .42, 24)      # luna, cielo y fuegos
def CAMPO(P):                    # lo que puede entrar en la pantalla, de la más ancha a la más angosta
    ok = np.zeros(len(P), bool)
    for x, y, z in OJOS: d = np.maximum(z + P[:, 1], .05); ok |= (np.abs(P[:, 0] - x) < d * ANCHO[0] + .1) & (np.abs(P[:, 2] - y) < d * ANCHO[1] + .1)
    return ok
def templo():
    global OJOS, FUEGOS
    OJOS = [(x, y, z) for x in (-.26, .0, .26) for y, z in ((1.08, 4.1), (1.28, 4.1), (1.16, 4.9))]
    Z = [.12 - .78 * i for i in range(5)]; H = 2.72; PA = 1.80
    pone('piso', [(-2.6, 0, 1.6), (2.6, 0, 1.6), (2.6, 0, -4.4), (-2.6, 0, -4.4)], [(0, 1, 2, 3)], 'losa', (.34, .27, .40)); modif(OBJ[-1], 'SUBSURF', levels=5, render_levels=5, subdivision_type='SIMPLE')
    for s in (-1, 1):
        caja(.50, .07, 4.5, (s * .70, .035, -1.44), bisel=.012)                      # el escalón corrido de la columnata
        for z in Z: OBJ_ = len(OBJ); dorica(s * .70, z, H, .135); [mueve(o, .07) for o in OBJ[OBJ_:]]
        caja(.30, .26, 4.7, (s * .70, H + .20, -1.42)); caja(.36, .05, 4.7, (s * .70, H + .355, -1.42)); caja(.29, .28, 4.7, (s * .70, H + .52, -1.42)); caja(.42, .07, 4.7, (s * .70, H + .695, -1.42))
        for i in range(12):                                                          # triglifos
            z = .51 - .39 * i
            for k in (-1, 0, 1): caja(.31, .26, .040, (s * .70, H + .51, z + k * .055), bisel=.006)
        # pared del costado: zócalo, bloques, pilastras, guarda y cornisa
        pone('pared', [(s * PA, 0, 1.4), (s * PA, 0, -4.1), (s * PA, 3.3, -4.1), (s * PA, 3.3, 1.4)], [(0, 1, 2, 3)], 'sillar', (.50, .43, .50)); OBJ[-1].data.flip_normals() if OBJ[-1].data.polygons[0].normal[0] * s > 0 else 0; modif(OBJ[-1], 'SUBSURF', levels=4, render_levels=4, subdivision_type='SIMPLE')
        caja(.12, .34, 5.4, (s * (PA - .03), .17, -1.35), c=(.36, .30, .38), bisel=.02); caja(.16, .05, 5.4, (s * (PA - .03), .365, -1.35), bisel=.015)
        caja(.10, .06, 5.4, (s * (PA - .03), 2.47, -1.35), bisel=.015); caja(.18, .07, 5.4, (s * (PA - .03), 2.79, -1.35), bisel=.02); greca(s * (PA - .012), s, 2.52, .21, .45, -3.95)
        for z in [q + .39 for q in Z] + [Z[-1] - .39]: caja(.10, 2.08, .20, (s * (PA - .03), 1.42, z), bisel=.012); caja(.13, .07, .25, (s * (PA - .03), 2.43, z)); caja(.13, .08, .25, (s * (PA - .03), .43, z))
        for i, z in enumerate(Z): tapiz(s * (PA - .02), z, .62, 2.30, .40, -s, (.20, .055, .34) if i % 2 == 0 else (.34, .05, .13))
        # techo de la nave lateral, con casetones
        caja(1.2, .10, 5.4, (s * 1.40, 3.36, -1.35), c=(.42, .36, .44))
        for i in range(8): caja(1.05, .14, .10, (s * 1.32, 3.26, .72 - .78 * i), c=(.52, .46, .52))
        for x in (1.02, 1.38): caja(.09, .11, 5.4, (s * x, 3.27, -1.35), c=(.52, .46, .52))
        # el fondo: a los lados de la puerta abierta a la noche
        pone('fondo', [(s * .62, 0, -4.0), (s * 1.9, 0, -4.0), (s * 1.9, 3.5, -4.0), (s * .62, 3.5, -4.0)], [(0, 1, 2, 3)], 'marmol', (.44, .38, .46)); OBJ[-1].data.flip_normals() if OBJ[-1].data.polygons[0].normal[1] > 0 else 0; caja(.24, 3.3, .16, (s * .62, 1.65, -3.95), bisel=.015)
        for z in (-.27, -1.83): brasero(s * 1.34, z); FUEGOS.append((s * 1.34, 1.16, z, .42))
    # las gradas y el trípode, donde los busca el juego
    n0 = len(OBJ)
    for i in range(4): k = .46 * (1 - i * .075) if i else .46; torno([(k * .985, 0), (k, .004), (k, .052), (k * 1.03, .058), (k * 1.03, .070), (k * 1.02, .075), (.0, .075)], (0, i * .075, -.85), 96, 'marmol', MARMOL)
    y = .30
    for i in range(3):
        a = i / 3 * math.tau + .52; X, Z_ = math.cos(a), math.sin(a); T_ = [j / 16 for j in range(17)]; R_ = lambda t: .25 - .09 * math.sin(t * math.pi) - .03 * t; tubo([(X * R_(t), y + .02 + t * .62, -.85 + Z_ * R_(t)) for t in T_], [.017 + .010 * abs(1 - 2 * t) ** 4 for t in T_], lados=14)
        torno([(.0, 0), (.040, 0), (.046, .016), (.034, .040), (.024, .052), (.0, .056)], (X * .25, y, -.85 + Z_ * .25), 20, 'metal', BRONCE); aro(X * .315, y + .74, -.85 + Z_ * .315, .045, .010, a)
    torno([(.155, -.010), (.166, 0), (.155, .010)], (0, y + .30, -.85), 40, 'metal', BRONCE)
    torno([(.03, 0), (.12, .012), (.21, .055), (.275, .115), (.300, .165), (.322, .172), (.326, .190), (.312, .200), (.290, .196), (.275, .172), (.0, .165)], (0, y + .56, -.85), 72, 'metal', BRONCE); brasas(0, y + .735, -.85, .265, 60)
    # la grieta de donde sale el vapor
    x, z = -.56, -.92
    for i in range(10): nx = x + .125; nz = -.95 + (.05 if i % 2 else -.05) * (1 + i % 3 * .4); a = .012 * math.sin((i + .5) / 10 * math.pi) + .004; pone('grieta', [(x, .003, z - a), (nx, .003, nz - a), (nx, .003, nz + a), (x, .003, z + a)], [(0, 1, 2, 3)], 'luz', VIOLETA, 1.6); x, z = nx, nz
    FUEGOS.append((0, 1.22, -.85, 1)); FUEGOS.append((0, .95, -.10, .13))   # la segunda, floja, es para que las gradas no queden a oscuras debajo del cuenco
# ---------- la Sala de la Doble Verdad ----------
ARENA = (.66, .50, .36); AZUL = (.07, .20, .50); ROJO = (.52, .13, .07); VERDE = (.08, .34, .27); NEGRO = (.055, .05, .075); PINTA = (.86, .56, .20)
def fundido(P, voxel, clase, c, suaviza=6):      # varias formas simples hechas una sola, como modelada en arcilla. P: [(centro, radios, giro)]
    bm = bmesh.new()
    for p, r, g in P: bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=Matrix.Translation(a_b(*p)) @ (Matrix.Rotation(g, 4, 'X') if g else Matrix()) @ Matrix.Diagonal((r[0], r[2], r[1], 1)))
    me = bpy.data.meshes.new('fundido'); bm.to_mesh(me); bm.free(); me.materials.append(material(clase, c)); o = bpy.data.objects.new('fundido', me); S.collection.objects.link(o); OBJ.append(o); o['e'] = 0
    modif(o, 'REMESH', mode='VOXEL', voxel_size=voxel); modif(o, 'SMOOTH', factor=.5, iterations=suaviza); o.data.materials.clear(); o.data.materials.append(material(clase, c)); modif(o, 'DECIMATE', ratio=min(1, 2600 / len(o.data.polygons))); o.data.shade_smooth(); return o
def gira(objs, p, a, s=1):       # lleva un grupo recién armado a su lugar
    M = Matrix.Translation(a_b(*p)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Scale(s, 4)
    for o in objs: o.data.transform(M); o.data.update()
def con_signos(o, u, v): [o.data.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(q, np.float32)) for k, q in (('u', u), ('v', v))]
def papiro(x, z, h, r, L=48):          # columna en forma de haz de papiro, con anillos pintados y signos tallados
    y0 = r * .5; torno([(r * 1.42, 0), (r * 1.5, .012), (r * 1.46, y0 * .8), (r * 1.36, y0)], (x, 0, z), 40, 'marmol', ARENA)
    P = [(.80, 0), (.98, .03), (1.06, .10), (1.05, .28), (1.0, .45), (.92, .64), (.80, .82), (.78, .86)]; F = []
    for i in range(13): t = i / 12 * .86; j = next(k for k in range(1, 8) if P[k][1] >= t - 1e-9); a, b = P[j - 1], P[j]; F.append((r * (a[0] + (b[0] - a[0]) * (t - a[1]) / (b[1] - a[1])), y0 + t * h))
    o = torno(F, (x, 0, z), L, 'signos', ARENA, None, suave=60); V = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', V); V = V.reshape(-1, 3); a = np.arctan2(-(V[:, 1] + z), V[:, 0] - x); con_signos(o, ((a + math.pi / 2) % math.tau) / math.tau * 1.0 + x * .37, V[:, 2] / 2.1 + x * .21)
    for k, c in ((.74, AZUL), (.765, PINTA), (.79, ROJO), (.815, PINTA), (.84, AZUL), (.10, ROJO), (.125, PINTA), (.15, AZUL)):
        q = r * (np.interp(k, [p[1] for p in P], [p[0] for p in P]) + .035); torno([(q * .97, -h * .012), (q, -h * .008), (q, h * .008), (q * .97, h * .012)], (x, y0 + k * h, z), L, 'piedra', c)
    y = y0 + h * .86; torno([(r * .80, 0), (r * .92, h * .03), (r * 1.22, h * .075), (r * 1.70, h * .118), (r * 1.88, h * .128), (r * 1.90, h * .134), (r * 1.80, h * .138), (0, h * .138)], (x, y, z), L, 'piedra', VERDE)
    for i in range(16):          # pétalos del capitel
        a = i / 16 * math.tau; R = lambda t: r * np.interp(t, [0, .03, .075, .118], [.80, .92, 1.22, 1.70]) + .006; T_ = [0, .035, .07, .095, .112]; an = lambda t: (.17 * math.sin(min(1, t / .112 * 1.05) * math.pi) + .02); V = []
        for t in T_: V += [(x + math.cos(a + s * an(t)) * R(t), y + t * h, z + math.sin(a + s * an(t)) * R(t)) for s in (-1, 1)]
        pone('petalo', V, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(4)], 'piedra', PINTA if i % 2 else AZUL, 0, 60)
    caja(r * 1.9, h * .06, r * 1.9, (x, y + h * .168, z), c=ARENA)
def chacal(p, a, s):
    n = len(OBJ); caja(.36, .27, .76, (0, .165, 0), 'metal', BRONCE); caja(.40, .05, .82, (0, .32, 0), 'marmol', (.09, .08, .11)); caja(.42, .045, .84, (0, .022, 0), 'marmol', (.09, .08, .11))
    for q in (-1, 1):
        for i in range(9): caja(.014, .19, .052, (q * .180, .165, -.30 + i * .075), 'piedra', AZUL if i % 2 else ROJO, .003)
    for i in range(5): caja(.044, .19, .014, (-.13 + i * .065, .165, .381), 'piedra', AZUL if i % 2 else ROJO, .003)
    B = [((0, .44, -.14), (.092, .088, .23), 0), ((0, .445, -.29), (.105, .10, .115), 0), ((0, .49, .08), (.088, .115, .11), 0), ((0, .55, .115), (.066, .10, .075), .4), ((0, .63, .155), (.056, .10, .060), .4), ((0, .70, .185), (.052, .08, .056), .3), ((0, .755, .215), (.066, .062, .080), 0), ((0, .742, .28), (.046, .042, .075), 0), ((0, .733, .345), (.030, .028, .075), 0), ((0, .737, .405), (.021, .021, .026), 0)]
    for q in (-1, 1): B += [((q * .062, .37, .22), (.030, .028, .21), 0), ((q * .062, .366, .42), (.033, .024, .045), 0), ((q * .075, .43, .10), (.045, .085, .06), 0), ((q * .092, .41, -.27), (.045, .065, .12), 0), ((q * .100, .368, -.17), (.030, .025, .14), 0)]
    fundido(B, .0125, 'negro', NEGRO)
    for q in (-1, 1):            # orejas altas, con el hueco adelante
        V = []; N = 7
        for j in range(N):
            t = j / (N - 1); w = .036 * math.sin(min(1, .35 + t * .9) * math.pi) ** .6 * (1 - t) ** .45 + .001; y = .785 + t * .185; X = q * (.036 + .018 * t); Z_ = .185 - .02 * t; V += [(X - w, y, Z_), (X, y, Z_ + w * .15 - .012 * (1 - t)), (X + w, y, Z_), (X, y, Z_ - w * .9)]
        pone('oreja', V, [(4 * j + k, 4 * j + (k + 1) % 4, 4 * j + 4 + (k + 1) % 4, 4 * j + 4 + k) for j in range(N - 1) for k in range(4)], 'negro', NEGRO, 0, 70)
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=.0105, matrix=Matrix.Translation(a_b(q * .045, .768, .272))); me = bpy.data.meshes.new('ojo'); bm.to_mesh(me); me.materials.append(material('luz', (2.0, 1.3, .5))); o = bpy.data.objects.new('ojo', me); S.collection.objects.link(o); OBJ.append(o); o['e'] = 1
    for y, z, r in ((.60, .143, .066), (.62, .152, .064)): aro_(0, y, z, r, .009, .42)
    tubo([(0, .46, -.39), (0, .40, -.435), (0, .25, -.43), (0, .14, -.43), (0, .11, -.445)], [.022, .024, .024, .026, .010], NEGRO, 'negro', 12); gira(OBJ[n:], p, a, s)
def aro_(x, y, z, R, r, inc): tubo([(x + math.cos(t) * R, y + math.sin(t) * R * math.sin(inc) * -1, z + math.sin(t) * R * math.cos(inc)) for t in [i / 28 * math.tau for i in range(29)]], r, lados=8)
def lampara(x, z, h, R=.13):     # pebetero alto de oro, con forma de loto
    torno([(.075, 0), (.080, .012), (.050, .035), (.026, .07), (.020, .30 * h), (.024, .31 * h), (.020, .33 * h), (.022, .80 * h), (.034, .84 * h), (.024, .87 * h), (.05, .91 * h), (R * .8, .965 * h), (R, h), (R * 1.03, h + .008), (R * .96, h + .008), (R * .85, h - .015), (0, h - .012)], (x, 0, z), 28, 'metal', BRONCE); brasas(x, h - .006, z, R * .86, 22)
def sala():
    global OJOS, FUEGOS, LUNA, ANCHO, CIELO, MAX, FUERZA; MAX = 8; FUERZA = (6, 1.1, 60)
    OJOS = [(x, 1.02 + y, z) for x in (-.14, .14) for y, z in ((-.05, 3.9), (.08, 3.9), (0, 5.4), (0, 7.6))]; LUNA = (.62, .74, .26); ANCHO = (1.05, .46); CIELO = (.16, .13, .30)
    pone('piso', [(-7.5, 0, 2.6), (7.5, 0, 2.6), (7.5, 0, -3.6), (-7.5, 0, -3.6)], [(0, 1, 2, 3)], 'losa', (.34, .24, .21)); modif(OBJ[-1], 'SUBSURF', levels=5, render_levels=5, subdivision_type='SIMPLE')
    for s in (-1, 1):
        for i in range(4): papiro(s * 1.42, -.55 - i * .85, 2.7, .17)
        for j in range(5):
            for i in (0, 2): papiro(s * (2.40 + j * .98), -.98 - i * .85, 2.7, .17, 40 if j < 2 else 32)
        caja(.44, .24, 4.6, (s * 1.42, 3.04, -1.7), c=ARENA); caja(.50, .05, 4.6, (s * 1.42, 3.185, -1.7), c=ARENA)
        for z in (-.98, -2.68): caja(6.0, .24, .42, (s * 4.7, 3.04, z), c=ARENA)
    # techo con ranuras: la luna entra en barras
    for i in range(9): caja(15, .10, .30, (0, 3.36, .55 - i * .48), c=(.40, .30, .24))
    # la pared del fondo: signos tallados, zócalo de franjas y cornisa
    n, m = 24, 10; V = [(-7.5 + i * 15 / n, j * 3.4 / m, -3.5) for j in range(m + 1) for i in range(n + 1)]; o = pone('pared', V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)], 'signos', (.60, .43, .29)); q = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', q); q = q.reshape(-1, 3); con_signos(o, q[:, 0] / 1.1, q[:, 2] / 2.2 + .03)
    if o.data.polygons[0].normal[1] > 0: o.data.flip_normals()
    caja(15, .30, .10, (0, .15, -3.46), c=(.20, .14, .14), bisel=.02)
    for y, c, h in ((.33, PINTA, .035), (.385, AZUL, .06), (.44, PINTA, .035), (2.90, ROJO, .06), (2.96, PINTA, .035), (2.24, PINTA, .025)): caja(15, h, .06, (0, y, -3.47), 'piedra', c, .004)
    # el disco del sol con alas: tres hileras de plumas de cada lado
    torno([(.150, -.02), (.158, 0), (.150, .02), (0, .035)], (0, 0, 0), 48, 'luz', (2.2, .75, .22), e=.55); q = OBJ[-1]; q.data.transform(Matrix.Translation(a_b(0, 2.52, -3.44)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); tubo([(math.cos(t) * .172, 2.52 + math.sin(t) * .172, -3.44) for t in [i / 40 * math.tau for i in range(41)]], .016)
    for s in (-1, 1):
        for f in range(3):
            for i in range(17 - f * 3):
                t = i / 16; L = (.27, .19, .12)[f] * (1 - .25 * t); x = s * (.19 + i * .048); y = 2.60 + .03 * math.sin(t * 3) - .02 * t; a = s * (.06 + t * .75); V = []
                for k, (u, w) in enumerate(((0, .020), (.35, .024), (.8, .024), (.95, .016), (1, .004))):
                    for b in (-1, 1): px, py = b * w, -u * L; V.append((x + px * math.cos(a) - py * math.sin(a) * 1, y + px * math.sin(a) + py * math.cos(a), -3.455 + f * .010))
                pone('pluma', V, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(4)], *((('piedra', AZUL if i % 2 else (.10, .30, .60)), ('piedra', VERDE if i % 2 else (.12, .44, .36)), ('metal', BRONCE))[f])); OBJ[-1].data.flip_normals() if OBJ[-1].data.polygons[0].normal[1] > 0 else 0; modif(OBJ[-1], 'SOLIDIFY', thickness=.008, offset=0)
    for s in (-1, 1): chacal((s * .40, 0, -1.05), s * .50, 1.02)
    # el pie de la balanza (la cruz y los platos se mueven: los dibuja el juego)
    for i in range(3): caja(.86 - i * .17, .055, .56 - i * .12, (0, .0275 + i * .055, 0), 'marmol' if i != 1 else 'piedra', AZUL if i == 1 else (.13, .11, .15), .006)
    for i in range(11): caja(.040, .032, .012, (-.30 + i * .06, .082, .222), 'metal', BRONCE, .003)
    torno([(.085, 0), (.080, .02), (.060, .05), (.040, .10), (.034, .14), (.030, .60), (.034, 1.02), (.030, 1.05)], (0, .165, 0), 40, 'metal', BRONCE)
    for y in (.36, .62, .92, 1.12): torno([(.030, -.012), (.044, 0), (.030, .012)], (0, y, 0), 32, 'metal', BRONCE); torno([(.036, 0), (.039, .004), (.039, .034), (.036, .038)], (0, y + .012, 0), 32, 'piedra', AZUL)
    for i in range(14):
        a = i / 14 * math.tau; V = []
        for t in (0, .3, .6, .85, 1): w = .016 * math.sin(min(1, .3 + t * .8) * math.pi) ** .7 * (1 - t) ** .3 + .0008; R = .034 + .052 * t ** 1.4; V += [(math.cos(a) * R - math.sin(a) * w * k, 1.185 + t * .15, math.sin(a) * R + math.cos(a) * w * k) for k in (-1, 1)]
        pone('loto', V, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(4)], *(('metal', BRONCE) if i % 2 else ('piedra', (.12, .36, .66)))); modif(OBJ[-1], 'SOLIDIFY', thickness=.006, offset=0)
    torno([(.028, 0), (.046, .02), (.045, .05), (0, .052)], (0, 1.295, 0), 32, 'metal', BRONCE); caja(.024, .20, .05, (0, 1.40, -.050), 'metal', BRONCE); torno([(0, -.034), (.024, -.024), (.034, 0), (.024, .024), (0, .034)], (0, 1.53, -.05), 24, 'metal', BRONCE)
    for s in (-1, 1): lampara(s * .98, .10, .715); FUEGOS.append((s * .98, .90, .10, .40)); lampara(s * 2.0, -1.40, .95, .15); FUEGOS.append((s * 2.0, 1.17, -1.40, .42)); lampara(s * 3.9, -.35, .95, .15); FUEGOS.append((s * 3.9, 1.17, -.35, .42)); lampara(s * 5.4, -1.8, .95, .15); FUEGOS.append((s * 5.4, 1.17, -1.8, .42))
    FUEGOS += [(0, 2.25, -2.95, .10), (0, 1.35, 1.5, .16)]                          # el sol del fondo, y un poco de luz de frente para que se lean los chacales
# ---------- la cámara de las Reliquias ----------
# acá la luz propia es la de la reliquia, blanca: el juego la tiñe del color de cada una. Las lámparas van con la noche, siempre prendidas (SIEMPRE)
def arco(w, y0, P0=0, n=20): return [(-w, P0)] + [(-w * math.cos(i / n * math.pi), y0 + w * math.sin(i / n * math.pi)) for i in range(n + 1)] + [(w, P0)]
def moldura(x, z, w, y0, a, d, c, clase='marmol'):   # marco que sigue el arco
    A, B = arco(w, y0), arco(w + a, y0); n = len(A); V = [(x + p[0], p[1], z + q) for q in (0, d) for L in (A, B) for p in L]; F = []
    for i in range(n - 1): F += [(2 * n + i, 2 * n + i + 1, 3 * n + i + 1, 3 * n + i), (i, i + 1, 2 * n + i + 1, 2 * n + i), (n + i, 3 * n + i, 3 * n + i + 1, n + i + 1)]
    o = pone('moldura', V, F, clase, c, 0, 50); return o
def nicho(x, z, w, y0, h, c):    # hueco curvo que termina en media cúpula
    V = []; F = []; n = 24; m = 6; k = 10; G_ = [(y0 * j / m, 1.0) for j in range(m + 1)] + [(y0 + w * math.sin(j / k * math.pi / 2), max(.001, math.cos(j / k * math.pi / 2))) for j in range(1, k + 1)]
    for y, q in G_: V += [(x - w * q * math.cos(i / n * math.pi), y, z - h * q * math.sin(i / n * math.pi)) for i in range(n + 1)]
    for j in range(len(G_) - 1): F += [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for i in range(n)]
    o = malla('nicho', g2b(V), F, material('marmolG', c), 40); o['e'] = 0
    if o.data.polygons[n // 2].normal[1] > 0: o.data.flip_normals()
def pared_con(z, H, X, huecos, c):  # pared con los huecos de los arcos ya recortados
    bm = bmesh.new(); vs = [bm.verts.new(a_b(x, y, z)) for x, y in ((-X, 0), (X, 0), (X, H), (-X, H))]; me = bpy.data.meshes.new('pared'); bm.free()
    cu = bpy.data.curves.new('pared', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    def linea(P): s = cu.splines.new('POLY'); s.points.add(len(P) - 1); [setattr(s.points[i], 'co', (p[0], p[1], 0, 1)) for i, p in enumerate(P)]; s.use_cyclic_u = True
    linea([(-X, -.2), (X, -.2), (X, H), (-X, H)]); [linea([(x + p[0], p[1] + .001 + (-.1 if p[1] <= 0 else 0)) for p in arco(w, y0)]) for x, w, y0 in huecos]
    o = bpy.data.objects.new('pared', cu); S.collection.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); me.materials.clear(); me.materials.append(material('muro', c)); me.transform(Matrix.Translation(a_b(0, 0, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')); o = bpy.data.objects.new('pared', me); S.collection.objects.link(o); OBJ.append(o); o['e'] = 0
    # en cuadros parejos: el despliegue los necesita chicos
    bm = bmesh.new(); bm.from_mesh(me)
    for q in range(int(-X), int(X) + 1): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(q, 0, 0), plane_no=(1, 0, 0))
    for q in range(1, int(H)): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, q), plane_no=(0, 0, 1))
    bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if me.polygons[0].normal[1] > 0: me.flip_normals()
def anfora(x, y, z, s, metal=False, a=0, c=(.56, .24, .13)):
    n = len(OBJ); P = [(0, 0), (.115, 0), (.125, .012), (.120, .035), (.085, .055), (.095, .08), (.17, .16), (.25, .29), (.297, .42), (.305, .50), (.285, .60), (.23, .70), (.15, .775), (.108, .83), (.095, .90), (.102, .97), (.135, 1.02), (.158, 1.035), (.160, 1.055), (.140, 1.060), (.110, 1.03), (0, 1.0)]
    torno(P, (0, 0, 0), 48, 'metal' if metal else 'barro', BRONCE if metal else c)
    if not metal:
        for y0, y1, r0, r1 in ((.375, .40, .283, .293), (.565, .59, .296, .289), (.655, .668, .259, .252), (.17, .19, .182, .195)): torno([(r0, y0), (r0 + .006, y0 + .002), (r1 + .006, y1 - .002), (r1, y1)], (0, 0, 0), 48, 'piedra', (.045, .03, .035))
        for i in range(26):      # guarda de ondas pintada
            b = i / 26 * math.tau; pone('onda', [(math.cos(b + da) * (.3045 - abs(yy - .49) * .10 + .004), yy, math.sin(b + da) * (.3045 - abs(yy - .49) * .10 + .004)) for da, yy in ((0, .43), (.13, .43), (.17, .53), (.06, .53))], [(0, 1, 2, 3)], 'piedra', (.045, .03, .035))
            q = OBJ[-1]; ce = q.data.polygons[0]; q.data.flip_normals() if ce.normal[0] * ce.center[0] + ce.normal[1] * ce.center[1] < 0 else 0
    for q in (-1, 1): tubo([(q * .10, .93, 0), (q * .17, .965, 0), (q * .245, .93, 0), (q * .275, .84, 0), (q * .262, .74, 0), (q * .225, .69, 0)], [.022, .021, .020, .020, .021, .026], BRONCE if metal else (.045, .03, .035), 'metal' if metal else 'piedra', 10)
    gira(OBJ[n:], (x, y, z), a, s)
def moneda(x, y, z, a, b, r=.082, c=BRONCE):
    M = Matrix.Translation(a_b(x, y, z)) @ Matrix.Rotation(a, 4, 'X') @ Matrix.Rotation(b, 4, 'Y'); n = 11; V = [M @ Vector((math.cos(i / n * math.tau) * r * q, math.sin(i / n * math.tau) * r * q, h)) for h, q in ((-.009, 1), (.009, 1), (.009, .80), (.004, .74)) for i in range(n)]
    MON.append((V, c))
MON = []
def junta_monedas():             # todas en una malla por color
    for c in {c for _, c in MON}:
        V = []; F = []; n = 11
        for v, k in MON:
            if k != c: continue
            b = len(V); V += v
            for h in range(3): F += [(b + h * n + i, b + h * n + (i + 1) % n, b + (h + 1) * n + (i + 1) % n, b + (h + 1) * n + i) for i in range(n)]
            F.append(tuple(b + 3 * n + i for i in range(n)))
        o = malla('monedas', V, F, material('metal', c), 40); o['e'] = 0
def monton(x, z, R, h, n, sem):
    f = lambda q: h * max(0, 1 - q) ** 1.15; K = 18; V = [(x + math.cos(i / 28 * math.tau) * R * j / K, f(j / K) * (.92 + .12 * noise.noise(Vector((math.cos(i / 28 * math.tau) * j / 5, math.sin(i / 28 * math.tau) * j / 5, sem)))) - .012, z + math.sin(i / 28 * math.tau) * R * j / K) for j in range(K + 1) for i in range(28)]
    pone('monton', V, [(j * 28 + i, j * 28 + (i + 1) % 28, (j + 1) * 28 + (i + 1) % 28, (j + 1) * 28 + i) for j in range(K) for i in range(28)], 'piedra', (.42, .25, .09))
    for i in range(n):
        q = math.sqrt((i + .5) / n) * 1.06; a = i * 2.39996 + sem; p = 1.15 * h / R if q < 1 else 0; X = x + math.cos(a) * R * q; Z = z + math.sin(a) * R * q; moneda(X, f(min(1, q)) + .012 + rnd.random() * .02, Z, p * math.sin(a) * -1 * -1 + (rnd.random() - .5) * .9, p * math.cos(a) + (rnd.random() - .5) * .9, .078 + rnd.random() * .016, BRONCE if rnd.random() > .18 else (.82, .86, .95))
def cofre(x, z, a, s=1):
    n = len(OBJ); M = (.30, .165, .09)
    for i in range(3): caja(1.0, .165, .60, (0, .09 + i * .170, 0), 'madera', tuple(q * (.85 + .2 * (i % 2)) for q in M), .012)
    k = 12; V = []; F = []; inc = -1.15; P = [(math.cos(i / k * math.pi) * .30, math.sin(i / k * math.pi) * .24) for i in range(k + 1)] + [(math.cos(i / k * math.pi) * .27, math.sin(i / k * math.pi) * .205) for i in range(k, -1, -1)]   # tapa abierta
    for X in (-.5, .5):
        for u, v in P: uu = u + .30; V.append((X, .52 + v * math.cos(inc) - uu * math.sin(inc) * 1, -.30 + uu * math.cos(inc) + v * math.sin(inc)))
    m = len(P); pone('tapa', V, [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)] + [tuple(range(m)), tuple(range(m, 2 * m))], 'madera', M, 0, 40)
    for X in (-.40, 0, .40): caja(.075, .54, .635, (X, .265, 0), 'metal', BRONCE, .006)
    caja(1.03, .05, .64, (0, .525, 0), 'metal', BRONCE, .008); caja(.13, .15, .04, (0, .44, .325), 'metal', BRONCE, .012); g = OBJ[n:]; gira(g, (x, 0, z), a, s)
    for i in range(70): u, v = (rnd.random() - .5) * .86, (rnd.random() - .5) * .48; X, Z = x + (u * math.cos(a) + v * math.sin(a)) * s, z + (-u * math.sin(a) + v * math.cos(a)) * s; moneda(X, (.56 + .11 * (1 - (u / .5) ** 2) * (1 - (v / .32) ** 2) + rnd.random() * .02) * s, Z, (rnd.random() - .5) * 1.2, (rnd.random() - .5) * 1.2)
def camara():
    global OJOS, LUNA, ANCHO, CIELO, MAX, FUERZA
    OJOS = [(x, y, z) for x in (-.45, .45) for y, z in ((3.15, 8.4), (3.5, 8.4), (3.3, 10.5), (3.3, 14))]; LUNA = (-.10, .97, .20); ANCHO = (1.15, .60); CIELO = (.12, .10, .26); MAX = 14; FUERZA = (5, .34, 420); Z = -5.2; G = (.40, .34, .46)
    pone('piso', [(-13.5, 0, 4.5), (13.5, 0, 4.5), (13.5, 0, Z), (-13.5, 0, Z)], [(0, 1, 2, 3)], 'losa2', (.30, .24, .38)); modif(OBJ[-1], 'SUBSURF', levels=5, render_levels=5, subdivision_type='SIMPLE')
    pared_con(Z, 9.4, 13.5, [(0, 1.75, 3.6), (-5.6, 1.05, 2.5), (5.6, 1.05, 2.5), (-10.2, 1.05, 2.5), (10.2, 1.05, 2.5)], G)
    nicho(0, Z, 1.75, 3.6, 1.5, (.34, .28, .44)); moldura(0, Z, 1.75, 3.6, .30, .16, (.62, .56, .62)); moldura(0, Z + .10, 1.82, 3.6, .09, .10, BRONCE, 'metal')
    for s in (-1, 1):
        for x in (5.6, 10.2):
            nicho(s * x, Z, 1.05, 2.5, .95, (.36, .28, .40)); moldura(s * x, Z, 1.05, 2.5, .20, .12, (.58, .52, .58)); torno([(.50, 0), (.50, .10), (.42, .14), (.42, .62), (.52, .68), (.52, .78), (0, .78)], (s * x, 0, Z - .12), 40, 'marmol', (.56, .50, .56)); SIEMPRE.append((s * x, 2.75, Z + .35, .075))
        anfora(s * 5.6, .78, Z - .12, 1.55, False, .3 * s); anfora(s * 10.2, .78, Z - .12, 1.55, True, -.2 * s)
        for x in (2.95, 8.0, 12.6): doricaG(s * x, Z + .55, 5.7, .30, (.52, .47, .56))
        # pebeteros altos delante de las columnas
        for x, z in ((3.95, -3.9), (7.0, -4.2), (11.4, -4.2)): lampara(s * x, z, 1.75, .24); brasas(s * x, 1.78, z, .2, 18); SIEMPRE.append((s * x, 2.25, z, .34))
        monton(s * 2.35, -1.7, 1.25, .66, 230, 3 + s); monton(s * 4.6, -2.7, 1.0, .50, 130, 7 + s); anfora(s * 1.95, 0, -2.95, 1.5, s > 0, .25 * s); cofre(s * 3.25, -2.75, -s * .40, 1.15); cofre(s * 8.4, -3.3, -s * .3, 1.2); monton(s * 7.2, -2.6, .9, .4, 90, 11 + s)
    caja(27, .34, .62, (0, 5.93, Z + .30), c=(.52, .47, .56)); caja(27, .10, .80, (0, 6.15, Z + .36), c=(.56, .50, .58)); caja(27, .44, .10, (0, .22, Z + .04), c=(.30, .25, .36), bisel=.03)
    for i in range(60): caja(.20, .20, .10, (-13.3 + i * .45, 6.0, Z + .63), c=(.60, .54, .60), bisel=.01)
    # el techo no se ve: deja pasar la luna por un óculo justo encima del pedestal
    bm = bmesh.new(); n = 40; a = [bm.verts.new(a_b(math.cos(i / n * math.tau) * 1.5 - .6, 9.4, math.sin(i / n * math.tau) * 1.5 + 1.3)) for i in range(n)]; b = [bm.verts.new(a_b(math.cos(i / n * math.tau) * 40, 9.4, math.sin(i / n * math.tau) * 40)) for i in range(n)]; [bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i])) for i in range(n)]; me = bpy.data.meshes.new('techo'); bm.to_mesh(me); bm.free(); me.materials.append(material('piedra', (.2, .18, .25))); S.collection.objects.link(bpy.data.objects.new('techo', me))
    # el pedestal
    M = (.62, .58, .64); torno([(1.40, 0), (1.40, .03), (1.36, .05), (1.32, .13), (1.34, .15), (1.34, .16), (1.20, .165), (1.20, .19), (1.16, .27), (1.18, .29), (1.18, .30), (0, .30)], (0, 0, 0), 96, 'marmolG', M)
    torno([(.745, .30), (.74, .36), (.69, .60), (.665, .90), (.67, 1.08), (.68, 1.14)], (0, 0, 0), 192, 'marmol', M, lambda a, i: 1 - .035 * abs(math.sin(a * 24)) if 0 < i < 5 else 1, suave=30)
    torno([(.70, 1.12), (.76, 1.15), (.92, 1.24), (.985, 1.27), (1.0, 1.28), (1.0, 1.36), (.985, 1.37), (.80, 1.372), (0, 1.372)], (0, 0, 0), 96, 'marmolG', M); torno([(.80, 1.370), (.80, 1.380), (.785, 1.384), (0, 1.384)], (0, 0, 0), 64, 'piedra', (.30, .07, .17))
    for y, R, g in ((.34, .77, .045), (1.12, .70, .035), (1.32, 1.0, .028), (1.378, .80, .012)): aroH(y, R, g)
    # guarda del piso, alrededor
    O = (.80, .52, .20); [anillo_piso(a, b, O) for a, b in ((2.03, 2.08), (2.60, 2.65))]; n = 34; H = .46 / 7
    for i in range(n):
        for a, b, c, d in ((0, 0, 6, 1), (0, 1, 1, 6), (1, 5, 5, 6), (4, 2, 5, 5), (2, 2, 4, 3), (2, 3, 3, 4), (6, 0, 7, 1)):
            w = math.tau / n / 7; q = 4; V = [(math.cos(w * (i * 7 + a + (c - a) * j / q)) * (2.12 + R * H), .004, math.sin(w * (i * 7 + a + (c - a) * j / q)) * (2.12 + R * H)) for j in range(q + 1) for R in (b, d)]; plano_('piso_guarda', V, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(q)], O)
    junta_monedas()
def plano_(nombre, V, F, c): o = malla(nombre, g2b(V), F, material('piedra', c)); o['e'] = 0; o.data.flip_normals() if o.data.polygons[0].normal[2] < 0 else 0
def anillo_piso(a, b, c): n = 96; plano_('anillo', [(math.cos(i / n * math.tau) * r, .004, math.sin(i / n * math.tau) * r) for i in range(n) for r in (a, b)], [(2 * i, 2 * i + 1, 2 * ((i + 1) % n) + 1, 2 * ((i + 1) % n)) for i in range(n)], c)
def aroH(y, R, g): torno([(R - g * .3, y - g), (R + g * .7, y - g * .7), (R + g, y), (R + g * .7, y + g * .7), (R - g * .3, y + g)], (0, 0, 0), 96, 'metal', BRONCE, tapas=False)
def doricaG(x, z, h, r, c): caja(r * 2.9, .16, r * 2.9, (x, .08, z), c=c, bisel=.02); n = len(OBJ); dorica(x, z, h - .16, r, c); [mueve(o, .16) for o in OBJ[n:]]

def mueve(o, dy):
    n = len(o.data.vertices); V = np.empty(n * 3, np.float32); o.data.vertices.foreach_get('co', V); V[2::3] += dy; o.data.vertices.foreach_set('co', V); o.data.update()
def aro(x, y, z, R, r, a):
    P = [(x + math.sin(a) * math.cos(t) * R, y + math.sin(t) * R, z - math.cos(a) * math.cos(t) * R) for t in [i / 20 * math.tau for i in range(21)]]; tubo(P, r, lados=8)
def greca(x, s, y, h, z1, z0):      # meandro en relieve
    u = h / 7; D_ = [(0, 0, 7, 1), (6, 1, 7, 6), (2, 5, 6, 6), (2, 2, 3, 5), (3, 2, 5, 3), (4, 3, 5, 4), (0, 1, 1, 6.99), (0, 6, 1, 7)]; q = z1
    D_ = [(0, 0, 6, 1), (0, 1, 1, 6), (1, 5, 5, 6), (4, 2, 5, 5), (2, 2, 4, 3), (2, 3, 3, 4), (6, 0, 7, 1)]
    while q - 7 * u > z0:
        for a, b, c_, d in D_: caja(.035, (d - b) * u, (c_ - a) * u, (x, y + (b + d) / 2 * u, q - (a + c_) / 2 * u), bisel=.004, c=(.62, .55, .60))
        q -= 7 * u

globals()[ID]()
import collections; C_ = collections.Counter()
for o in OBJ: C_[o.name.split('.')[0]] += len(o.data.polygons)
print(C_.most_common(12)) if os.environ.get('MIDE') else 0
print(ID, 'objetos', len(OBJ), 'caras', sum(len(o.data.polygons) for o in OBJ), flush=True)

# ---------- luces: noche (luna y cielo) y los fuegos ----------
W = bpy.data.worlds.new('noche'); S.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background'] if 'Background' in W.node_tree.nodes else W.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (*CIELO, 1)
sol = bpy.data.lights.new('luna', 'SUN'); sol.color = (.50, .60, 1.0); sol.angle = .04; ls = bpy.data.objects.new('luna', sol); S.collection.objects.link(ls); ls.rotation_mode = 'QUATERNION'; ls.rotation_quaternion = Vector(a_b(*LUNA)).to_track_quat('Z', 'Y'); FU = []; SI = []
def fuego(x, y, z, k, c=(1, .50, .22), t=.09): l = bpy.data.lights.new('fuego', 'POINT'); l.shadow_soft_size = t * k ** .5; l.color = c; o = bpy.data.objects.new('fuego', l); S.collection.objects.link(o); o.location = a_b(x, y, z); return l, k
FU = [fuego(*f) for f in FUEGOS]; SI = [fuego(*f, t=.2) for f in SIEMPRE]
if ID == 'camara': FU = [fuego(0, 3.1, .5, .45, (1, 1, 1), 1.2), fuego(0, 3.0, -2.6, .55, (1, 1, 1), .8)]   # la reliquia, y su resplandor sobre el nicho
def luces(noche, propia):
    bg.inputs[1].default_value = FUERZA[1] * noche; sol.energy = FUERZA[0] * noche
    for l, k in FU: l.energy = FUERZA[2] * k * propia
    for l, k in SI: l.energy = FUERZA[2] * k * noche
    for o in OBJ:
        N = INFO.get(o.data.materials[0].name)
        if N and N[1] == 'luz' and not N[0].salida.get('x'):
            N[0].salida['x'] = 1; N[0].em = N[0].n('Emission', {'Color': tuple(x / max(N[2]) for x in N[2]), 'Strength': 0}); N[0].t.links.new(N[0].em.outputs[0], N[0].salida.inputs[0])
        if N and N[1] == 'luz': N[0].em.inputs['Strength'].default_value = max(N[2]) * o.get('e', 1) * 2.2 * propia
cam = bpy.data.cameras.new('c'); cam.sensor_fit = 'VERTICAL'; cam.angle = math.radians(40 if ID == 'camara' else 32); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co
ve = {'templo': ((0, 1.17, 4.15), (0, 1.13, .3)), 'sala': ((0, 1.02, 4.6), (0, .86, 0)), 'camara': ((0, 3.3, 9.5), (0, 2.73, 0))}[ID]; co.location = a_b(*ve[0]); co.rotation_mode = 'QUATERNION'; co.rotation_quaternion = (Vector(co.location) - Vector(a_b(*ve[1]))).to_track_quat('Z', 'Y')

if MODO == 'ver':
    luces(1, 1.3); an = int(os.environ.get('TAM', 960)); S.render.resolution_x = an; S.render.resolution_y = an * 9 // 16; S.cycles.use_denoising = True; S.render.filepath = f'{AQUI}/ver-{ID}.png'; bpy.ops.render.render(write_still=True)
if MODO == 'hornear':
    hornear(luces, ojos=[a_b(*o) for o in OJOS], campo=CAMPO, E=MAX, pulido=PULIDO)
