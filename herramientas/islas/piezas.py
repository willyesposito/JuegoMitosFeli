# Modela juegos de piezas sueltas (las losas del Mictlán, las piedras del Puente...) y les calcula sombras, luz y texturas. Ver README.md
# Las piezas van en fila, una cada PASO sobre x: el juego las separa y las pone donde hacen falta.
from formas import *
PASO = 8
def pon_color(o, **k):                          # colores por punto para el material `isla`
    for a, v in k.items(): v = np.asarray(v, np.float32); o.data.attributes.new(a, 'FLOAT', 'POINT').data.foreach_set('value', v) if v.ndim == 1 else o.data.attributes.new(a, 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[v, np.ones(len(v))].astype(np.float32).ravel())
def puntos(o): V = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', V); return V.reshape(-1, 3)
def pone_puntos(o, V): o.data.vertices.foreach_set('co', V.astype(np.float32).ravel()); o.data.update()

# ---------- El Viaje al Mictlán ----------
def losa(X, i):
    r = random.Random(i * 13); gastada(.95, .30, .95, (X, 0, 0), i + 1, celda=i, c=tuple(x * (.9 + .25 * r.random()) for x in BASALTO), fuerza=.055)
    gastada(.80, .34, .80, (X + (r.random() - .5) * .04, -.26, (r.random() - .5) * .04), i + 21, c=tuple(x * .8 for x in BASALTO), fuerza=.12, bisel=.09, nivel=3)
def estela(X, i):                 # reparo: un bloque con una cara geométrica tallada, que mira hacia quien juega
    C = (.62, .47, .34); O = (.10, .07, .06); gastada(.92, .16, .84, (X, .15, 0), 31 + i, c=(.46, .36, .29), fuerza=.03); gastada(.78, .56, .60, (X, .70, 0), 33 + i, c=C, fuerza=.03, bisel=.07); gastada(.86, .12, .68, (X, .82, 0), 35 + i, c=(.52, .40, .31), fuerza=.03, celda=6)
    for s in (-1, 1): caja(.17, .11, .03, (X + s * .19, .50, .305), 'piedra', C, .012); caja(.10, .055, .03, (X + s * .19, .50, .318), 'luz', (.9, .42, .10), .008, .5); caja(.09, .20, .06, (X + s * .37, .42, .30), 'tallada', TURQ, .015); torno([(0, 0), (.05, 0), (.05, .03), (.02, .035), (0, .03)], (X + s * .37, .30, .33), 20, 'metal', BRONCE)
    caja(.10, .20, .07, (X, .43, .315), 'tallada', C, .02); caja(.18, .05, .08, (X, .335, .32), 'tallada', C, .015); caja(.36, .09, .03, (X, .235, .306), 'piedra', O, .01)
    for k in range(5): caja(.05, .055, .035, (X - .13 + k * .065, .250, .312), 'marmol', (.9, .84, .7), .008)
    for k in range(7): caja(.075, .060, .035, (X - .30 + k * .10, .635, .308), 'tallada', TURQ if k % 2 else (.55, .13, .07), .012)
def penasco(X):                   # reparo del río: una piedra redonda y mojada
    V = []; F = []; n, m = 48, 32
    for j in range(m + 1):
        b = j / m * math.pi
        for k in range(n): a = k / n * math.tau; V.append((X + math.cos(a) * math.sin(b) * .43, .10 + math.cos(b) * .42, math.sin(a) * math.sin(b) * .38))
    for j in range(m): F += [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for k in range(n)]
    o = pone('penasco', V, F, 'tallada', (.40, .44, .46)); modif(o, 'SUBSURF', levels=1, render_levels=1); ruge(o, 5, .16, 2.6, 1); alivia(o, 1200); o.data.shade_smooth()
def ladera(X, s):                 # una tajada de montaña: el filo que choca queda en x = 0 y la masa crece hacia -x
    n, m = 300, 60; w = 6; V = []; F = []; A = []; r = random.Random(s * 5); PI = [(.38 + .68 * r.random(), -.15 - .62 * k + .25 * r.random(), .55 + .25 * r.random()) for k in range(11)]
    for i in range(n + 1):
        u = (i / n) ** 1.5; x = -u * w
        for j in range(m + 1):
            z = (j / m - .5) * .98; q = min(1, abs(z) / .49); fi = z + .15 * noise.noise(Vector((x * 1.9, s, 3))) + .05 * noise.noise(Vector((x * 6, s, 8)))
            pico = max(a * max(0, 1 - abs(x - b) / c) for a, b, c in PI); surco = abs(noise.noise(Vector((x * 5.2 + .8 * noise.noise(Vector((x * 2, z * 3, s))), z * 1.1 + s, 1)))) + .5 * abs(noise.noise(Vector((x * 11, z * 2.4, s))))     # picos en punta, con surcos que bajan
            h = max(.05, (.34 + pico) * max(0, 1 - abs(fi) / .55) ** .95 + .12 - (.42 * (.26 - min(.26, surco)) + .02) * (1 - q ** 4) * (1 + pico)); V.append((X + x, h, z)); A.append(h)
    T = m + 1; F += [(i * T + j, i * T + j + 1, (i + 1) * T + j + 1, (i + 1) * T + j) for i in range(n) for j in range(m)]
    k = len(V); L = 14                                # frente y costados, hasta abajo
    borde = [(0, j) for j in range(m + 1)]; costa = [[i * T + m for i in range(n + 1)], [i * T for i in range(n + 1)], [j for j in range(m + 1)]]
    for q, B in enumerate(costa):
        ba = len(V)
        for l in range(1, L + 1):
            for b in B: x, y, z = V[b]; t = l / L; V.append((x - (.30 * t * t if q == 2 else 0), y * (1 - t) - .62 * t, z * (1 - .10 * t)))
        nb = len(B); fila = lambda l: B if l == 0 else range(ba + (l - 1) * nb, ba + l * nb)
        for l in range(L): a_, b_ = fila(l), fila(l + 1); F += [(a_[i], a_[i + 1], b_[i + 1], b_[i]) for i in range(nb - 1)]
    o = pone('ladera', V, F, 'isla', (0, 0, 0)); me = o.data; N = len(me.vertices); W = np.array([v.co for v in me.vertices]); No = np.array([v.normal for v in me.vertices]); D = np.zeros((N, 3))
    for a in range(N):
        v = Vector(W[a]) * 2.4 + Vector((s * 5, 0, 0)); e = math.sin(W[a][2] * 30 + 6 * noise.noise(v * .5) + W[a][0] * 2) * .012; W[a] += No[a] * ((noise.ridged_multi_fractal(v * 1.3, .9, 2.1, 6, 1.0, 2.0) - 1) * .030 + e * .7 + .022 * noise.fractal(v * 1.1, 1, 2, 3)) * np.array([1.4 if W[a][0] > X - .3 else 1, 1, .8])
    me.vertices.foreach_set('co', W.astype(np.float32).ravel()); me.update(); al = np.clip((W[:, 2] - .30) / .6, 0, 1)[:, None]; roca = np.array([.34, .17, .13]) * (1 - al) + np.array([.72, .42, .24]) * al
    me.attributes.new('pasto', 'FLOAT', 'POINT').data.foreach_set('value', np.zeros(N, np.float32))
    for k, v in (('roca', roca), ('verde', np.repeat([[.40, .17, .09]], N, 0))): me.attributes.new(k, 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[v, np.ones(N)].astype(np.float32).ravel())
    alivia(o, 7000); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=.7)
def puerta(X):                    # jambas de tablero, dintel escalonado con discos, y un pebetero de cada lado
    C = (.42, .47, .44); O = tuple(x * .78 for x in C)
    for s in (-1, 1):
        x = X + s * .62; gastada(.48, .20, .54, (x, .16, 0), 41 + s, c=O, fuerza=.02); gastada(.34, 1.06, .40, (x, 1.20, 0), 43 + s, c=C, fuerza=.018, bisel=.03)
        for k in range(3): y = .40 + k * .27; caja(.25, .22, .03, (x, y, .205), 'tallada', O, .012); [caja(a, a, .02, (x, y, .222 + b), 'tallada', c, .006).data.transform(Matrix.Translation(Vector(a_b(x, y, 0))) @ Matrix.Rotation(math.pi / 4, 4, 'Y') @ Matrix.Translation(-Vector(a_b(x, y, 0)))) for a, b, c in ((.13, 0, TURQ), (.06, .012, (.62, .13, .07)))]
        gastada(.70, .50, .70, (X + s * 1.02, 0, .30), 47 + s, c=O, fuerza=.05, celda=6); pebetero(X + s * 1.02, 0, .30)
        for k in range(3): caja(.05, .12 + .03 * k, .42, (x + s * (.20 + .02 * k), 1.00 - k * .02, 0), 'tallada', (.55, .13, .07), .01)
    gastada(1.86, .26, .48, (X, 1.46, 0), 51, c=C, fuerza=.018, bisel=.03, nivel=5); gastada(1.70, .06, .54, (X, 1.52, 0), 52, c=O, fuerza=.01, bisel=.02); gastada(1.34, .16, .44, (X, 1.68, 0), 53, c=C, fuerza=.018, bisel=.03); gastada(1.20, .05, .50, (X, 1.73, 0), 54, c=O, fuerza=.01, bisel=.02); gastada(.80, .16, .40, (X, 1.89, 0), 55, c=C, fuerza=.018, bisel=.03)
    aro = lambda x, y, z, r, c, cl: (torno([(r * .55, 0), (r, 0), (r, .02), (r * .9, .035), (r * .6, .035), (r * .55, .02)], (0, 0, 0), 40, cl, c, tapas=False), OBJ[-1].data.transform(Matrix.Translation(Vector(a_b(x, y, z))) @ Matrix.Rotation(math.pi / 2, 4, 'X')))
    aro(X, 1.33, .245, .125, BRONCE, 'metal'); aro(X, 1.33, .245, .055, (.62, .13, .07), 'tallada')
    for i in (-2, -1, 1, 2): aro(X + i * .29, 1.33, .245, .070, TURQ, 'tallada')
    for i in range(-3, 4): caja(.10, .06, .03, (X + i * .17, 1.60, .225), 'tallada', TURQ if i % 2 else (.62, .13, .07), .01)
    for i in range(-1, 2): caja(.12, .08, .03, (X + i * .20, 1.80, .205), 'tallada', TURQ if i % 2 == 0 else (.62, .13, .07), .01)
def mictlan():
    tallas()
    for i in range(8): losa(i * PASO, i)
    estela(8 * PASO, 0); penasco(9 * PASO); ladera(10 * PASO + 2.6, 1); ladera(11 * PASO + 2.6, 2); puerta(12 * PASO)
    f = 12 * PASO; return dict(fuegos=[((f + s * 1.02, .50, .32), 1) for s in (-1, 1)] + [((f, .75, .35), .7)], dirs=[(a, e) for a in (-.35, 0, .35) for e in (.72, 1.0, 1.25)], E=108, luna=(-.42, .85, .16), cielo=(.12, .26, .34), abajo=(.03, .30, .30), fuerza=(4.2, .42, 9), color=(1.0, .50, .18))

# ---------- El Puente de Rama: Lanka y la costa ----------
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
PIEDRA_O = (.86, .56, .26); ORO_M = (1, .70, .30); VENTANA = (1.9, 1.05, .36)
def copa(x, y, z, r, s, c=(.05, .13, .05), clase='hoja'):   # copa de árbol
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1); V = []
    for v in bm.verts: p = v.co; k = 1 + .42 * noise.noise(p * 1.7 + Vector((s, s * .7, 0))) + .34 * noise.noise(p * 4.2 + Vector((s, 0, s))); V.append((x + p.x * r * k, y + p.z * r * .78 * k, z - p.y * r * k))
    F = [[v.index for v in f.verts] for f in bm.faces]; h = [v.co.z * .35 + .45 + .25 * noise.noise(v.co * 3 + Vector((s, 0, 0))) for v in bm.verts]; bm.free(); o = malla('copa', g2b(V), F, material(clase, c), 80, tono=np.clip(h, 0, 1)); o['e'] = 0
def palma(x, y, z, h, s, e=1):
    r = random.Random(int(s * 100)); P = [(x + s * .30 * e * (t ** 1.6), y + h * t, z + .06 * math.sin(t * 3 + s)) for t in [i / 14 for i in range(15)]]; tubo(P, [(.075 - .035 * (i / 14) + (.010 if i % 2 else 0)) * e for i in range(15)], (.32, .22, .15), 'madera', 10); a0, b0, c0 = P[-1]
    for i in range(13):
        a = i / 13 * math.tau + s; l = (.95 + .25 * r.random()) * e; sube = .30 + .5 * r.random(); V = []; F = []; T_ = []; n = 16; dx, dz = math.cos(a), math.sin(a)
        for j in range(n + 1): t = j / n; R = t * l; V.append((a0 + dx * R, b0 + l * (sube * t - (.62 + sube) * t * t), c0 + dz * R)); T_.append(.6)
        for j in range(1, n):                    # hojitas largas a los dos lados del nervio, que se pisan entre ellas
            t = j / n; an = .34 * e * math.sin(min(1, t * 1.05 + .16) * math.pi) ** .7 + .03 * e
            for q in (-1, 1): k = len(V); p = V[j]; b = [(V[j + 1][h] - p[h]) * .9 for h in range(3)]; w = an * (.85 + .3 * r.random()); m = (p[0] - dz * q * w * .5 + dx * w * .34, p[1] - w * .10, p[2] + dx * q * w * .5 + dz * w * .34); V += [*(tuple(u[h] + b[h] * s_ for h in range(3)) for u, s_ in ((p, -.6), (p, 1), (m, -.6), (m, .8))), (p[0] - dz * q * w + dx * w * .8, p[1] - w * (.42 + .25 * r.random()), p[2] + dx * q * w + dz * w * .8)]; T_ += [.45, .45, .5 + .3 * r.random(), .5 + .3 * r.random(), .15 + .2 * r.random()]; F += [(k, k + 1, k + 3, k + 2), (k + 2, k + 3, k + 4)] if q > 0 else [(k + 1, k, k + 2, k + 3), (k + 3, k + 2, k + 4)]
        k = len(V); V += [(p[0], p[1] - .004, p[2]) for p in V]; F += [tuple(x + k for x in reversed(f)) for f in F]; o = malla('palma', g2b(V), F, material('hoja', (.07, .16, .05)), None, tono=T_ * 2); o['e'] = 0
    for i in range(5): bolita((a0 + .06 * e * math.cos(i * 1.3), b0 - .05 * e, c0 + .06 * e * math.sin(i * 1.3)), .045 * e, 'barro', (.20, .12, .06))
def bolita(p, r, clase, c, n=14, s=(1, 1, 1)): o = torno([(max(0, math.sin(i / 8 * math.pi)) * r, -math.cos(i / 8 * math.pi) * r) for i in range(9)], (0, 0, 0), n, clase, c, suave=80, tapas=False); o.data.transform(Matrix.Translation(Vector(a_b(*p))) @ Matrix.Diagonal((s[0], s[2], s[1], 1))); return o
def ventana(x, y, z, w, h, a=0):                 # arco encendido; `a`: para dónde mira
    n = 8; P = [(-w / 2, -h / 2), (w / 2, -h / 2)] + [(w / 2 * math.cos(i / n * math.pi), h * .12 + w / 2 * math.sin(i / n * math.pi)) for i in range(n + 1)]; V = [(x + math.cos(a) * p + math.sin(a) * .006, y + q, z - math.sin(a) * p + math.cos(a) * .006) for p, q in P]; o = malla('ventana', g2b(V), [tuple(range(len(V)))], material('luz', VENTANA)); o['e'] = .8
def cupula(x, y, z, r):                           # cúpula en campana, con su aguja de aros
    torno([(r * 1.22, 0), (r * 1.26, r * .08), (r * 1.10, r * .16), (r * 1.10, r * .22), (r * 1.0, r * .28)], (x, y, z), 28, 'metal', ORO_M, tapas=False); torno([(r * 1.0, .26 * r), (r * 1.06, .42 * r), (r * 1.02, .72 * r), (r * .84, 1.05 * r), (r * .52, 1.30 * r), (r * .34, 1.40 * r), (r * .30, 1.50 * r)], (x, y, z), 28, 'metal', ORO_M, tapas=False)
    P = []; y0 = 1.50 * r
    for i in range(6): k = .34 * r * (1 - i / 7); P += [(k * .72, y0 + i * .19 * r), (k, y0 + i * .19 * r + .05 * r), (k * .72, y0 + i * .19 * r + .12 * r)]
    torno(P + [(.05 * r, y0 + 1.4 * r), (.0, y0 + 2.1 * r)], (x, y, z), 16, 'metal', ORO_M, tapas=False)
def torreon(x, y, z, r, pisos, a0=0):
    torno([(r * 1.35, -1.2), (r * 1.25, 0), (r * 1.25, r * .12)], (x, y, z), 24, 'sillar', PIEDRA_O); h = 0
    for i in range(pisos):
        q = r * (1 - .13 * i); H_ = r * 1.55 * (1 - .06 * i); torno([(q, h), (q * .97, h + H_)], (x, y, z), 28, 'marmol', PIEDRA_O); torno([(q * 1.02, h + H_ * .98), (q * 1.24, h + H_ * 1.03), (q * 1.26, h + H_ * 1.08), (q * 1.05, h + H_ * 1.14)], (x, y, z), 28, 'metal', ORO_M)
        for k in range(8): a = a0 + k / 8 * math.tau; ventana(x + math.sin(a) * q * .985, y + h + H_ * .52, z + math.cos(a) * q * .985, r * .24, r * .72, a); b = a + math.pi / 8; caja(r * .10, H_, r * .10, (x + math.sin(b) * q * .99, y + h + H_ / 2, z + math.cos(b) * q * .99), 'marmol', (.95, .70, .38), 0)
        h += H_ * 1.12
    cupula(x, y + h, z, r * (1 - .13 * pisos) * 1.08)
def lanka(X):
    r0 = random.Random(9)
    def radio(x, z): a = math.atan2(z / 5, x / 10.6); return math.hypot(x / 10.6, z / 5) * (1 + .13 * noise.noise(Vector((math.cos(a) * 1.6, math.sin(a) * 1.6, 4))) + .05 * noise.noise(Vector((math.cos(a) * 5, math.sin(a) * 5, 9))))
    def alto(x, z):
        r = radio(x, z); y = 1.15 * (1 - ss(.63, .86, r)) + .95 * (1 - ss(.385, .44, r)) + .95 * (1 - ss(.19, .235, r)) + .28 * (1 - ss(.80, 1.0, r)) - 2.4 * ss(.97, 1.16, r); k = ss(.62, .72, r) * (1 - ss(1.0, 1.15, r)); v = Vector((x * .9, z * .9, 2)); return y + k * (.50 * (noise.ridged_multi_fractal(v, .9, 2.1, 6, 1.0, 2.0) - .9) * .8 + .12 * noise.fractal(v * 3, 1, 2, 3))
    n, m = 330, 170; V = []; F = []
    for i in range(n + 1):
        for j in range(m + 1): x, z = (i / n * 2 - 1) * 12.6, (j / m * 2 - 1) * 6.2; V.append((X + x, alto(x, z) - .02, z))
    F = [(i * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j + 1, (i + 1) * (m + 1) + j) for i in range(n) for j in range(m)]; F = [q for q in F if max(V[k][1] for k in q) > -.22]; o = pone('monte', V, F, 'isla', (0, 0, 0), suave=60); modif(o, 'TRIANGULATE'); modif(o, 'DECIMATE', ratio=.24); W = puntos(o); N = np.array([v.normal for v in o.data.vertices]); h = W[:, 2]
    verde = np.clip((N[:, 2] - .62) * 4, 0, 1) * np.clip((h - .16) * 6, 0, 1); arena = np.clip(1 - np.abs(h - .04) * 7, 0, 1)[:, None]; pon_color(o, pasto=verde, roca=np.array([.36, .25, .20]) * (1 - arena) + np.array([.95, .70, .42]) * arena, verde=np.repeat([[.10, .17, .06]], len(W), 0)); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=.9)
    def en(r, a):                                 # el punto del cerco `r` en el ángulo `a` (0 = al frente)
        x, z = math.sin(a) * 10.6 * r, math.cos(a) * 5 * r
        for _ in range(4): k = r / max(.01, radio(x, z)); x *= k; z *= k
        return x, z
    # tres cercos de muralla con almenas y torreones
    for r, h_, y, nn, tor in ((.635, .62, 1.43, 120, 13), (.395, .58, 2.38, 84, 9), (.200, .50, 3.33, 46, 0)):
        for i in range(nn):
            a = -1.72 + 3.44 * i / nn; b = -1.72 + 3.44 * (i + 1) / nn; (x0, z0), (x1, z1) = en(r, a), en(r, b); L = math.hypot(x1 - x0, z1 - z0); g = math.atan2(-(z1 - z0), x1 - x0); mx, mz = X + (x0 + x1) / 2, (z0 + z1) / 2
            if r == .635 and abs(mx - X) < .62: continue
            def bloque(w, hh, d, yy, c, cl): q = caja(w, hh, d, (0, 0, 0), cl, c, 0); q.data.transform(Matrix.Translation(Vector(a_b(mx, yy, mz))) @ Matrix.Rotation(g, 4, 'Z'))
            bloque(L * 1.04, h_ + .9, .16, y + h_ / 2 - .45, PIEDRA_O, 'sillar'); bloque(L * 1.05, .055, .24, y + h_ + .02, ORO_M, 'metal'); bloque(L * .52, .13, .15, y + h_ + .11, (.95, .66, .34), 'marmol')
            if i % 3 == 1: ventana(mx + math.sin(g) * .085, y + h_ * .50, mz + math.cos(g) * .085, .075, .20, g)
        for i in range(tor): a = -1.62 + 3.24 * i / (tor - 1); x, z = en(r, a); (abs(x) > .8 or r < .6) and torreon(X + x, y - .05, z, .20 if r > .6 else .18, 2, a)
    # la puerta grande y la escalera que baja a donde llega el puente
    zf = en(.635, 0)[1]
    for s in (-1, 1): torreon(X + s * .78, 1.30, zf, .30, 3)
    for i, (w, h_) in enumerate(((1.25, .95), (1.05, .30), (.85, .26), (.62, .22))): y = 1.35 + sum(q for _, q in ((1.25, .95), (1.05, .30), (.85, .26), (.62, .22))[:i]); caja(w, h_, .42 - .05 * i, (X, y + h_ / 2, zf), 'marmol', PIEDRA_O, .02); caja(w + .10, .05, .50 - .05 * i, (X, y + h_, zf), 'metal', ORO_M)
    cupula(X, 3.10, zf, .20); ventana(X, 1.35 + .42, zf + .22, .46, .74); [ventana(X + s * .18, y, zf + .19 - .03 * i, .10, .16) for i, y in enumerate((2.45, 2.74)) for s in (-1, 0, 1)]
    for i in range(16): t = i / 15; caja(1.15 + .5 * t, .22, .16, (X, 1.36 - 1.36 * t, zf + .18 + 1.62 * t), 'marmol', (.80, .60, .38), 0)
    # el palacio, arriba de todo
    caja(2.5, .22, 1.35, (X, 3.38, .05), 'sillar', PIEDRA_O, .02); caja(1.9, .95, .95, (X, 3.95, 0), 'marmol', PIEDRA_O, .02); caja(2.05, .07, 1.08, (X, 4.44, 0), 'metal', ORO_M, 0); [ventana(X + (k - 3) * .26, 3.92, .485, .13, .46) for k in range(7)]
    torreon(X, 4.45, -.05, .46, 3); [torreon(X + s * .82, 4.40, .10, .21, 2) for s in (-1, 1)]; [torreon(X + s * 1.45, 3.35, -.1, .27, 3) for s in (-1, 1)]
    # casas en las terrazas
    puestas = []
    for _ in range(900):
        a = -1.5 + 3 * r0.random(); r = r0.choice(((.46, .60), (.25, .37))); r = r[0] + (r[1] - r[0]) * r0.random(); x, z = en(r, a); y = 1.42 if r > .42 else 2.37
        if any(math.hypot(x - p, z - q) < .46 for p, q in puestas) or abs(x) < .55 and z > 1.6 or z < -.6: continue
        puestas.append((x, z)); w = .24 + .16 * r0.random(); h_ = .26 + .30 * r0.random(); c = r0.choice(((.92, .66, .36), (.86, .52, .28), (.96, .78, .52))); caja(w, h_, w * .9, (X + x, y + h_ / 2, z), 'marmol', c, 0); caja(w * 1.16, .035, w * 1.08, (X + x, y + h_, z), 'metal', ORO_M, 0)
        [ventana(X + x + k * w * .24, y + h_ * .48, z + w * .455, w * .22, h_ * .42) for k in (-1, 1)]; r0.random() < .55 and cupula(X + x, y + h_ + .01, z, w * .36) or None
        if r0.random() < .5: copa(X + x + w * .9, y + .12, z + .1, .13 + .07 * r0.random(), r0.random() * 40)
        if len(puestas) > 78: break
    k = 0                                         # la selva de la ladera
    for _ in range(4000):
        if k > 210: break
        a = -1.9 + 3.8 * r0.random(); r = .67 + .27 * r0.random(); x, z = en(r, a); y = alto(x, z)
        if y < .16 or abs(x) < 1.1 and z > 0: continue
        k += 1; copa(X + x, y + .08, z, .16 + .16 * r0.random(), r0.random() * 40, r0.choice(((.05, .13, .05), (.08, .15, .04), (.04, .11, .07))))
    for i in range(16):
        a = -1.6 + 3.2 * r0.random(); x, z = en(.93, a); y = alto(x, z)
        if y > -.02 and abs(x) > 1.2: palma(X + x, y, z, .75 + .4 * r0.random(), r0.choice((-1, 1)) * (.5 + .5 * r0.random()), .55)
def costa(X):
    V = []; F = []; n, m = 150, 60
    def alto(x, z): r = math.hypot(x / 9.4, z / 3.4) * (1 + .10 * noise.noise(Vector((x * .55, z * .55, 1)))); return .52 * (1 - r ** 2.2) - .10 + .03 * noise.fractal(Vector((x * 1.8, z * 1.8, 0)), 1, 2, 4) + .012 * math.sin(z * 26 + 3 * noise.noise(Vector((x * .8, z, 3))))
    for i in range(n + 1):
        for j in range(m + 1): x, z = (i / n * 2 - 1) * 10, (j / m * 2 - 1) * 3.8; V.append((X + x, alto(x, z), z + 3.72))
    F = [(i * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j + 1, (i + 1) * (m + 1) + j) for i in range(n) for j in range(m)]; o = pone('playa', V, F, 'arena', (.92, .80, .62), suave=80); alivia(o, 9000); o.data.shade_smooth()
    for x, z, h, s in ((-2.6, 2.6, 2.3, -1), (2.9, 2.9, 2.7, 1.1), (-4.0, 3.6, 2.9, .8), (4.4, 3.9, 2.4, -.9)): palma(X + x, alto(x, z - 3.72) - .05, z, h, s, 1.15)
    r = random.Random(4)
    for i in range(16): x = (r.random() * 2 - 1) * 6; z = 1.0 + r.random() * 2.6; abs(x) > 1.7 and roquita(X + x, alto(x, z - 3.72), z, .12 + .28 * r.random() ** 2, i)
def roquita(x, y, z, r, s, c=(.40, .33, .30), caras=500):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1); V = [(x + v.co.x * r, y + v.co.z * r * .85, z - v.co.y * r) for v in bm.verts]; F = [[v.index for v in f.verts] for f in bm.faces]; bm.free(); o = pone('roca', V, F, 'tallada', c); W = puntos(o); N = np.array([v.normal for v in o.data.vertices])
    for a in range(len(W)): v = Vector((W[a] - a_b(x, y, z)) / r) * 1.5 + Vector((s * 5.1, s, 0)); W[a] += N[a] * r * ((noise.ridged_multi_fractal(v, .9, 2.1, 5, 1.0, 2.0) - 1.0) * .26 + .10 * noise.cell(v * 1.3))
    pone_puntos(o, W); alivia(o, caras); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=.75); return o
def puente():
    global PASO; PASO = 24; tallas(); lanka(0); [o.__setitem__('peso', .5) for o in OBJ]; n = len(OBJ); costa(PASO); [o.__setitem__('peso', .6) for o in OBJ[n:]]
    return dict(fuegos=[((s * .5, 1.9, 4.6), .5) for s in (-1, 1)] + [((0, 5.2, 1.6), 1), ((-3.5, 2.6, 3.4), .6), ((3.5, 2.6, 3.4), .6)], dirs=[(a, e) for a in (-.25, 0, .25) for e in (.03, .16)] + [(a, .9) for a in (-.3, .3)], E=106, luna=(-.80, .42, .34), sol=(1.0, .60, .34), cielo=(.42, .22, .36), abajo=(.30, .16, .16), fuerza=(3.6, .55, 26), color=(1.0, .58, .24))

Q = globals()[ID](); n = 1 + round(max(v.co.x for o in OBJ for v in o.data.vertices) / PASO)
print(ID, 'objetos', len(OBJ), 'caras', sum(len(o.data.polygons) for o in OBJ), 'piezas', n, flush=True)
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; T = W.node_tree; T.nodes.clear(); tc = T.nodes.new('ShaderNodeTexCoord'); sp = T.nodes.new('ShaderNodeSeparateXYZ'); mr = T.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -1; mix = T.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs[6].default_value = (*Q['abajo'], 1); mix.inputs[7].default_value = (*Q['cielo'], 1); bg = T.nodes.new('ShaderNodeBackground'); ou = T.nodes.new('ShaderNodeOutputWorld')
for a, b in ((tc.outputs['Generated'], sp.inputs[0]), (sp.outputs[2], mr.inputs[0]), (mr.outputs[0], mix.inputs[0]), (mix.outputs[2], bg.inputs[0]), (bg.outputs[0], ou.inputs[0])): T.links.new(a, b)
sol = bpy.data.lights.new('luna', 'SUN'); sol.color = Q.get('sol', (.72, .80, 1.0)); sol.angle = .10; ls = bpy.data.objects.new('luna', sol); S.collection.objects.link(ls); ls.rotation_mode = 'QUATERNION'; ls.rotation_quaternion = Vector(a_b(*Q['luna'])).to_track_quat('Z', 'Y'); FU = []
for p, k in Q['fuegos']: l = bpy.data.lights.new('f', 'POINT'); l.color = Q['color']; l.shadow_soft_size = .07; o = bpy.data.objects.new('f', l); S.collection.objects.link(o); o.location = a_b(*p); FU.append((l, k))
def luces(noche, propia):
    sol.energy = Q['fuerza'][0] * noche; bg.inputs[1].default_value = Q['fuerza'][1] * noche
    for l, k in FU: l.energy = Q['fuerza'][2] * k * propia
    for o in OBJ:
        N = INFO.get(o.data.materials[0].name)
        if N and N[1] == 'luz' and not N[0].salida.get('x'): N[0].salida['x'] = 1; N[0].em = N[0].n('Emission', {'Color': tuple(x / max(N[2]) for x in N[2]), 'Strength': 0}); N[0].t.links.new(N[0].em.outputs[0], N[0].salida.inputs[0])
        if N and N[1] == 'luz': N[0].em.inputs['Strength'].default_value = max(N[2]) * o.get('e', 1) * 2.2 * propia
if MODO == 'ver':                                # las piezas juntas, para mirarlas de un vistazo. SOLO=8,9: solo esas; VER: cuántas por fila; AN: cuánto lugar tiene cada una
    luces(1, 1); col = int(os.environ.get('VER', 4)); an = float(os.environ.get('AN', 3)); solo = [int(x) for x in os.environ.get('SOLO', ','.join(map(str, range(n)))).split(',')]; n = len(solo)
    for o in list(S.collection.objects):
        if o.type == 'LIGHT' and o.data.type == 'SUN': continue
        i = round((np.mean([v.co.x for v in o.data.vertices]) if o.type == 'MESH' else o.location.x) / PASO)
        if i in solo: k = solo.index(i); o.location.x += k % col * an - i * PASO; o.location.y += k // col * 2.6
        else: o.hide_render = True
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = col * an + .6; co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co; e = float(os.environ.get('ALTO', .98)); me = Vector(((col - 1) * an / 2, ((n - 1) // col) * 1.3, float(os.environ.get('SUBE', 0)))); d = Vector((0, -math.cos(e), math.sin(e))); co.location = me + d * 40; co.rotation_mode = 'QUATERNION'; co.rotation_quaternion = d.to_track_quat('Z', 'Y')
    S.render.resolution_x = int(os.environ.get('TAM', 1200)); S.render.resolution_y = int(S.render.resolution_x * float(os.environ.get('RAZON', .8))); S.cycles.use_denoising = True; S.render.filepath = f'{AQUI}/ver-{ID}.png'; bpy.ops.render.render(write_still=True)
if MODO == 'hornear': hornear(luces, dirs=np.array([(math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)) for a, e in Q['dirs']]), E=Q['E'])
