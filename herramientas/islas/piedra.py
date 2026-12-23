# Dibuja la piedra que se repite sin que se note la unión (las piedras del Puente de Rama, que el juego arma con cualquier forma). Ver README.md
# y, con el mismo truco, el empedrado y el pasto de La Encrucijada.
# Deja en imagenes/lugares/: piedra-color.webp (cuánto aclara u oscurece cada lugar, y su tono) y piedra-forma.webp (inclinación en x, en y, y hueco).
# suelo-camino.webp y suelo-pasto.webp llevan la inclinación en x, en y, y cuánta luz devuelve cada punto.
import os, sys, numpy as np
from PIL import Image
N = 1024; S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../imagenes/lugares'); r = np.random.default_rng(7)
fx = np.fft.fftfreq(N)[:, None] * N; fy = np.fft.fftfreq(N)[None] * N; F = np.hypot(fx, fy); F[0, 0] = 1
def ruido(p, a=1, b=N, ex=1): q = np.fft.fft2(r.standard_normal((N, N))); R = np.hypot(fx * ex, fy); R[0, 0] = 1; q *= R ** -p * (R >= a) * (R <= b); q[0, 0] = 0; v = np.fft.ifft2(q).real; return v / v.std()
def borra(a, s): return np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * s * F / N) ** 2)).real
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
Y, X = np.mgrid[0:N, 0:N].astype(float); X += ruido(2.2, 2, 60) * 16; Y += ruido(2.2, 2, 60) * 16
def celdas(n):                                  # losetas rotas: distancia a la segunda piedra más cercana menos la primera, y el número de cada una
    P = r.random((n, 2)) * N; a = np.full((N, N), 1e9); b = a.copy(); k = np.zeros((N, N), int)
    for i, (x, y) in enumerate(P):
        dx = np.abs(X - x) % N; dx = np.minimum(dx, N - dx); dy = np.abs(Y - y) % N; dy = np.minimum(dy, N - dy); d = np.hypot(dx, dy); m = d < a; b = np.where(m, a, np.minimum(b, d)); k = np.where(m, i, k); a = np.where(m, d, a)
    return b - a, k
g1, k1 = celdas(13); g2, k2 = celdas(70); f = ruido(1.55); fino = ruido(1.0, 40); capas = ruido(1.7, 3, 300, .22)
plano = r.random(13)[k1] * .9 + r.random(70)[k2] * .35                       # cada pedazo quedó a otra altura
h = f * .34 + plano + capas * .12 + fino * .055 - 1.0 * (1 - ss(0, 13, g1)) - .32 * (1 - ss(0, 6, g2)) * ss(-.2, .9, ruido(1.8, 2, 30)); pozos = ss(1.6, 2.5, ruido(.6, 30, 160)); h -= pozos * .35
hueco = np.clip(.5 + (h - borra(h, 9)) * .55 + (borra(h, 9) - borra(h, 42)) * .5, 0, 1)
k = 5.5; nx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; ny = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; l = np.sqrt(nx ** 2 + ny ** 2 + 1)
Image.fromarray((np.stack([nx / l * .5 + .5, ny / l * .5 + .5, hueco], -1) * 255).astype(np.uint8)).save(f'{S}/piedra-forma.webp', quality=88, method=6)
v = .62 + .10 * ruido(1.7, 1, 40) + .10 * capas + .05 * fino + .16 * (r.random(13)[k1] - .5); v *= .45 + .75 * ss(.05, .75, hueco); tono = ss(-.4, 1.6, ruido(1.8, 1, 60)); c = np.stack([v * (1 + .16 * tono), v * (1 + .01 * tono), v * (1 - .14 * tono)], -1); liquen = ss(1.5, 2.2, ruido(1.5, 4, 200))[..., None]; c = c * (1 - liquen * .45) + np.array([.62, .60, .42]) * v[..., None] * 1.5 * liquen * .45
Image.fromarray((np.clip(c, 0, 1) ** .5 * 255).astype(np.uint8)).save(f'{S}/piedra-color.webp', quality=82, method=6); print([os.path.getsize(f'{S}/piedra-{x}.webp') // 1024 for x in ('color', 'forma')])

def guarda(id, nx, ny, luz, q=86): Image.fromarray((np.clip(np.stack([nx * .5 + .5, ny * .5 + .5, luz], -1), 0, 1) * 255).astype(np.uint8)).save(f'{S}/suelo-{id}.webp', quality=q, method=6); print(id, os.path.getsize(f'{S}/suelo-{id}.webp') // 1024)
def inclina(h, k): nx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; ny = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; l = np.sqrt(nx ** 2 + ny ** 2 + 1); return nx / l, ny / l

# ---------- El empedrado: piedras gastadas por los pasos, con tierra y pasto en las juntas ----------
Y, X = np.mgrid[0:N, 0:N].astype(float); X += ruido(2.0, 3, 80) * 7; Y += ruido(2.0, 3, 80) * 7; n = 9; P = np.array([((i + .5 * (j % 2) + .15 + .55 * r.random()) / n, (j + .2 + .6 * r.random()) / n) for j in range(n) for i in range(n)]) * N   # hileras corridas
a = np.full((N, N), 1e9); b = a.copy(); k = np.zeros((N, N), int)
for i, (x, y) in enumerate(P): dx = np.abs(X - x) % N; dx = np.minimum(dx, N - dx); dy = np.abs(Y - y) % N; dy = np.minimum(dy, N - dy); d = np.hypot(dx, dy); m = d < a; b = np.where(m, a, np.minimum(b, d)); k = np.where(m, i, k); a = np.where(m, d, a)
g = b - a + ruido(1.6, 8, 200) * 1.6; canto = ss(5, 30, g); junta = 1 - ss(3, 11, g); fino = ruido(1.1, 30); bultos = ruido(1.8, 5, 120)
ix = r.normal(size=n * n)[k] * .012; iy = r.normal(size=n * n)[k] * .012; h = canto ** .6 * 9 + bultos * .75 * canto + fino * .28 + r.random(n * n)[k] * 1.5 + junta * ruido(1.0, 20) * .8 + ss(1.7, 2.5, ruido(.7, 30, 160)) * -1.2; nx, ny = inclina(h, .42); hueco = np.clip(.62 + (h - borra(h, 14)) * .085, 0, 1)
v = (.52 + .30 * (r.random(n * n)[k] - .5) + .07 * bultos + .035 * fino) * (.30 + .85 * hueco) * (1 - .62 * junta); guarda('camino', nx + ix * 6, ny + iy * 6, v)

# ---------- El pasto visto desde arriba: miles de briznas, las altas tapan a las bajas ----------
Z = np.zeros((N, N)); C = np.full((N, N), .10); A = np.zeros((N, N)); B = np.zeros((N, N)); M = 52000; mata = ruido(1.8, 2, 14)
x = r.random(M) * N; y = r.random(M) * N; t0 = mata[y.astype(int), x.astype(int)]; a = r.random(M) * 2 * np.pi; largo = (15 + 20 * r.random(M)) * (1 + .22 * np.clip(t0, -1.5, 2)); curva = r.normal(size=M) * .8; alto = .45 + .4 * r.random(M) + .12 * t0; tono = np.clip(.50 + .16 * r.normal(size=M) + .07 * t0, .2, 1)
for i in range(44):
    t = i / 43; q = a + curva * t; px = x + np.cos(q) * largo * t; py = y + np.sin(q) * largo * t; z = alto * np.sin(t * 2.1) + r.random(M) * .001; an = 1.9 * (1 - t) ** .7
    for w in (-1.6, -.8, 0, .8, 1.6):
        if abs(w) > an: continue
        X_ = (px - np.sin(q) * w).astype(int) % N; Y_ = (py + np.cos(q) * w).astype(int) % N; zz = z; o = np.argsort(zz, kind='stable'); X_, Y_, zz = X_[o], Y_[o], zz[o]; m = zz > Z[Y_, X_]; o = o[m]; X_, Y_, zz = X_[m], Y_[m], zz[m]
        Z[Y_, X_] = zz; C[Y_, X_] = (tono * (.45 + .75 * t))[o]; A[Y_, X_] = (-np.sin(q) * w * .42 - np.cos(q) * .30 * np.cos(t * 2.1))[o]; B[Y_, X_] = (np.cos(q) * w * .42 - np.sin(q) * .30 * np.cos(t * 2.1))[o]
hueco = np.clip(.5 + (Z - borra(Z, 10)) * 1.1, .08, 1); guarda('pasto', -A, -B, C * (.25 + 1.1 * hueco), 80)
