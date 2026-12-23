# Pasa al juego lo que dejó isla.py en la carpeta de trabajo. Ver README.md
import sys, os, gzip, numpy as np
from PIL import Image, ImageDraw
C = 'lugares' if sys.argv[1] == '--lugar' else 'islas'; S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../imagenes', C); os.makedirs(S, exist_ok=True)
def rellena(a, m):                             # lo vacío toma el color de lo que tiene cerca: si no, de lejos los bordes se ven negros
    if len(a) <= 2: return a
    if len(a) % 2: a = np.pad(a, ((0, 1), (0, 1), (0, 0))); m = np.pad(m, ((0, 1), (0, 1))); return rellena(a, m)[:-1, :-1]
    w = m[..., None].astype(np.float32); s = lambda x: x.reshape(len(x) // 2, 2, len(x) // 2, 2, -1).sum((1, 3)); p = s(w); b = s(a * w) / np.maximum(p, 1); b = rellena(b, p[..., 0] > 0)
    return np.where(m[..., None], a, np.asarray(b).repeat(2, 0).repeat(2, 1))
for i in [x for x in sys.argv[1:] if x != '--lugar']:
    b = open(f'{i}.bin', 'rb').read(); n, k = np.frombuffer(b[:8], '<u4'); f = np.frombuffer(b[8:8 + 16 * n], dtype=[('p', '<i2', 4), ('u', '<u2', 2), ('n', 'i1', 4)]); ix = np.frombuffer(b[8 + 16 * n:], '<u2' if n < 65536 else '<u4')
    # los puntos en el orden en que se usan: se dibuja más rápido
    _, pr = np.unique(ix, return_index=True); o = ix[np.sort(pr)]; inv = np.empty(n, '<u4'); inv[o] = np.arange(n); f = f[o]; ix = inv[ix]
    # comprimida pesa casi tres veces menos: cada número va como diferencia con el anterior, y los bytes bajos y altos separados
    parte = lambda c: np.diff(c.astype('<i4'), prepend=0).astype('<i2').view('u1').reshape(-1, 2).T.tobytes()
    todo = b[:8] + b''.join(parte(f['p'][:, j]) for j in range(4)) + b''.join(parte(f['u'][:, j]) for j in range(2)) + b''.join(f['n'][:, j].tobytes() for j in range(4)) + parte(ix & 65535) + (parte(ix >> 16) if n > 65535 else b'')
    open(f'{S}/{i}.bin', 'wb').write(gzip.compress(todo, 9, mtime=0))
    im = np.asarray(Image.open(f'{i}.png')).astype(np.float32); T = im.shape[1]; tri = f['u'][ix].reshape(-1, 3, 2) / 65535 * T
    M = Image.new('L', (T, T)); d = ImageDraw.Draw(M)
    for q in tri: q = [tuple(x) for x in q]; d.polygon(q, fill=255); d.line(q + q[:1], fill=255, width=2)
    M = np.asarray(M) > 0; sal = []
    for e, a in (('noche', im[:T]), ('luz', im[T:])):
        a = Image.fromarray(rellena(a, M).clip(0, 255).astype(np.uint8))
        a = a if e == 'noche' else a.resize((T // 2, T // 2), Image.LANCZOS); a.save(f'{S}/{i}-{e}.webp', quality=84, method=6)
    print(i, n, k // 3, [os.path.getsize(f'{S}/{i}{e}') // 1024 for e in ('.bin', '-noche.webp', '-luz.webp')])
