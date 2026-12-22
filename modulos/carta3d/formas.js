/* Piezas para construir lugares en 3D sin modelos descargados: se arman con
   formas simples y se juntan en una sola malla por lugar, que es lo que hace
   que la portada ande liviana en el celular. */
import { T } from './motor.js';

export const caja = (w, h, d) => new T.BoxGeometry(w, h, d);
export const cil = (r1, r2, h, lados = 24) => new T.CylinderGeometry(r1, r2, h, lados);
export const toro = (r, g, lados = 48) => new T.TorusGeometry(r, g, 8, lados);
export const bola = (r, n = 3) => new T.IcosahedronGeometry(r, n);

const M4 = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));

/* Una pieza: forma + color + metal (1 metal, 2 agua) + brillo propio + lugar. */
export function pieza(g, { c = [.5, .48, .5], m = 0, e = 0, ...lugar } = {}) { const q = g.index ? g.toNonIndexed() : g; q.applyMatrix4(M4(lugar)); return { g: q, c, m, e }; }
// mueve un conjunto ya armado
export function mueve(piezas, lugar) { const m = M4(lugar); piezas.forEach(x => x.g.applyMatrix4(m)); return piezas; }
export function junta(piezas) {
  const n = piezas.reduce((s, x) => s + x.g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), X = new Float32Array(n * 2); let k = 0;
  for (const { g, c, m, e } of piezas) {
    const q = g.attributes.position.count; P.set(g.attributes.position.array, k * 3); N.set(g.attributes.normal.array, k * 3);
    for (let i = 0; i < q; i++) { for (let j = 0; j < 3; j++) C[(k + i) * 3 + j] = c.length > 3 ? c[i * 3 + j] : c[j]; X[(k + i) * 2] = m; X[(k + i) * 2 + 1] = e; } k += q; g.dispose();
  }
  const g = new T.BufferGeometry, A = T.BufferAttribute; g.setAttribute('position', new A(P, 3)); g.setAttribute('normal', new A(N, 3)); g.setAttribute('aC', new A(C, 3)); g.setAttribute('aX', new A(X, 2)); return g;
}

// ruido suave en tres dimensiones, entre -1 y 1
const azarDe = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function ruido(x, y, z) {
  const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), f = v => v * v * (3 - 2 * v), u = f(x - a), v = f(y - b), w = f(z - c), l = (p, q, k) => p + (q - p) * k, h = (i, j, k) => azarDe(a + i, b + j, c + k);
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w) * 2 - 1;
}
const capas = (x, y, z) => ruido(x, y, z) * .6 + ruido(x * 2.1, y * 2.1, z * 2.1) * .28 + ruido(x * 4.3, y * 4.3, z * 4.3) * .14;

/* Isla flotante de radio 1: arriba plana y con musgo, abajo una raíz de roca. */
export function isla({ semilla = 1, hondo = 1.5, pasto = [.13, .20, .12], piedra = [.30, .27, .35], hoyo = 0 } = {}) {
  const g = new T.IcosahedronGeometry(1, 15), P = g.attributes.position, n = P.count, N = new Float32Array(n * 3), C = new Float32Array(n * 3), S = semilla * 17.3, suma = new Map, clave = [];
  for (let i = 0; i < n; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i); clave[i] = `${Math.round(x * 1e4)},${Math.round(y * 1e4)},${Math.round(z * 1e4)}`;
    const h = Math.hypot(x, z) || 1e-5, dx = x / h, dz = z / h, orilla = 1 + .17 * capas(dx * 1.4 + S, 0, dz * 1.4);
    if (y >= 0) { const q = Math.min(1, Math.acos(Math.min(1, y)) / (Math.PI / 2)), r = q * orilla; x = dx * r; z = dz * r; y = .035 * capas(x * 3 + S, 1, z * 3) * (1 - hoyo) - .09 * q ** 7 - hoyo * .12 * (1 - q ** 8); }
    else { const k = -y, r = (1 - k) ** .62 * orilla * (1 + .55 * k * capas(dx * 2.2 + S, k * 3, dz * 2.2)); x = dx * r; z = dz * r; y = -.09 - hondo * k ** 1.15 * (1 + .55 * capas(x * 2.4 + S, 5, z * 2.4)); }
    P.setXYZ(i, x, y, z);
  }
  // normales suaves: se promedian las de las caras que comparten el punto
  const a = new T.Vector3, b = new T.Vector3, c = new T.Vector3;
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2); b.sub(a); c.sub(a); b.cross(c); for (let j = 0; j < 3; j++) { const s = suma.get(clave[i + j]); if (s) s.add(b); else suma.set(clave[i + j], b.clone()); } }
  for (let i = 0; i < n; i++) {
    a.copy(suma.get(clave[i])).normalize(); N.set([a.x, a.y, a.z], i * 3);
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), v = Math.min(1, Math.max(0, (a.y - .55 + .35 * capas(x * 4 + S, y * 4, z * 4)) * 4)), q = .75 + .45 * capas(x * 3, y * 6 + S, z * 3) + .25; for (let j = 0; j < 3; j++) C[i * 3 + j] = (piedra[j] * (1 - v) + pasto[j] * v) * q * (y < -.1 ? Math.max(.45, 1 + y * .35) : 1);
  }
  g.setAttribute('normal', new T.BufferAttribute(N, 3)); return { g, c: C, m: 0, e: 0 };
}

const MARMOL = [.74, .70, .68];
export function columna(h, r, { c = MARMOL, rota = 1 } = {}) {
  const f = new T.CylinderGeometry(r * .84, r, h * rota, 32, 6), P = f.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), q = Math.hypot(x, z); if (q < r * .5) continue; const k = 1 - .09 * (Math.round(Math.atan2(z, x) / (Math.PI / 16)) & 1); P.setX(i, x * k); P.setZ(i, z * k); if (rota < 1 && P.getY(i) > h * rota * .49) P.setY(i, P.getY(i) + ruido(x * 30, 1, z * 30) * r * .7); }
  f.computeVertexNormals(); const L = [pieza(caja(r * 2.7, r * .5, r * 2.7), { c, p: [0, r * .25, 0] }), pieza(cil(r * 1.05, r * 1.25, r * .4), { c, p: [0, r * .7, 0] }), pieza(f, { c, p: [0, r * .9 + h * rota / 2, 0] })];
  if (rota === 1) L.push(pieza(cil(r * 1.35, r * .85, r * .6), { c, p: [0, r * 1.2 + h, 0] }), pieza(caja(r * 2.9, r * .5, r * 2.9), { c, p: [0, r * 1.75 + h, 0] }));
  return L;
}
export function cipres(h, x, z, y = 0, s = 1) {
  const g = new T.ConeGeometry(h * .15, h, 12, 10), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), c = P.getZ(i), k = (1 + .5 * ruido(a * 26 / h + s * 9, b * 14 / h, c * 26 / h)) * (b < -h * .42 ? .55 : 1); P.setX(i, a * k); P.setZ(i, c * k); }
  g.computeVertexNormals(); return [pieza(g, { c: [.07, .13, .10], p: [x, y + h * .56, z] }), pieza(cil(h * .02, h * .03, h * .16, 6), { c: [.16, .11, .08], p: [x, y + h * .06, z] })];
}
// escalera cónica de `n` escalones, redonda o cuadrada
export const escalones = (n, r, alto, { c = MARMOL, w, d } = {}) => Array.from({ length: n }, (_, i) => { const k = 1 - i * .075; return pieza(w ? caja(w * (1 + (n - 1 - i) * .09), alto, d * (1 + (n - 1 - i) * .09)) : cil(r * k, r * k, alto, 48), { c, p: [0, alto * (i + .5), 0] }); });
