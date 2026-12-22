/* Las catorce reliquias, armadas con formas simples (ver formas.js). Cada una
   entra en un círculo de radio 1,2 alrededor del centro y mira hacia +z. */
import { T, azar } from './motor.js';
import { caja, cil, toro, bola, pieza, mueve, junta, ruido } from './formas.js';

const TAU = Math.PI * 2, ORO = [1, .70, .30], ORO_CLARO = [1, .82, .46], PLATA = [.80, .86, .96], BRONCE = [.84, .52, .29], HIERRO = [.56, .60, .70], CUERO = [.33, .17, .10], MADERA = [.40, .24, .13], por = (a, k) => a.map(x => x * k);
const veces = (n, f) => Array.from({ length: n }, (_, i) => f(i, n)).flat();
const V = P => P.map(p => new T.Vector3(...p));
const curva = (P, cerrada = false) => new T.CatmullRomCurve3(V(P), cerrada);
const cono = (r, h, n = 20) => new T.ConeGeometry(r, h, n);
const torno = (P, n = 64) => new T.LatheGeometry(P.map(p => new T.Vector2(...p)), n);
// tubo que se afina: `r` es una función de 0 a 1
function tubo(P, r, { n = 60, lados = 12, cerrada = false } = {}) {
  const c = P instanceof T.Curve ? P : curva(P, cerrada), g = new T.TubeGeometry(c, n, 1, lados, cerrada), Q = g.attributes.position, ra = typeof r === 'function' ? r : () => r;
  for (let i = 0; i <= n; i++) { const o = c.getPointAt(i / n), k = Math.max(1e-4, ra(i / n)); for (let j = 0; j <= lados; j++) { const q = i * (lados + 1) + j; Q.setXYZ(q, o.x + (Q.getX(q) - o.x) * k, o.y + (Q.getY(q) - o.y) * k, o.z + (Q.getZ(q) - o.z) * k); } }
  g.computeVertexNormals(); return g;
}
// silueta con espesor y canto biselado
function placa(P, { alto = .08, bisel = .03, curvo = false, hueco } = {}) {
  const s = new T.Shape(); if (curvo) { const c = new T.SplineCurve(P.map(p => new T.Vector2(...p))).getPoints(P.length * 8); c.forEach((p, i) => i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y)); } else P.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); s.closePath(); if (hueco) s.holes.push(hueco);
  const g = new T.ExtrudeGeometry(s, { depth: alto, bevelEnabled: true, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 3, curveSegments: 24 }); return g.translate(0, 0, -alto / 2);
}
// cinta: una curva con ancho, que gira sobre sí misma
function cinta(P, ancho, giro = () => 0, n = 220) {
  const c = P instanceof T.Curve ? P : curva(P), F = c.computeFrenetFrames(n), pos = [], ind = [], a = new T.Vector3, arriba = new T.Vector3(0, 0, 1);
  for (let i = 0; i <= n; i++) { const t = i / n, o = c.getPointAt(t), tg = F.tangents[i]; a.copy(arriba).applyAxisAngle(tg, giro(t)); a.addScaledVector(tg, -a.dot(tg)).normalize(); const w = (typeof ancho === 'function' ? ancho(t) : ancho) / 2; for (let j = 0; j <= 4; j++) { const k = (j / 2 - 1) * w; pos.push(o.x + a.x * k, o.y + a.y * k, o.z + a.z * k); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const p = i * 5 + j; ind.push(p, p + 5, p + 1, p + 1, p + 5, p + 6); }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals(); return g;
}
// una pluma: raquis y barbas en una hoja apenas curvada
const pluma = (l, w, o) => pieza(placa([[0, -w * .35], [l * .35, -w * .52], [l * .8, -w * .38], [l, 0], [l * .78, w * .36], [l * .3, w * .44], [0, w * .3]], { alto: .012, bisel: .014, curvo: true }), o);

export const RELIQUIAS = {
  mjolnir: { color: [.55, 1.0, 2.1], giro: -.35, crea() {
    const L = [], P = PLATA, cab = new T.CylinderGeometry(.42, .42, 1.30, 8, 1); cab.rotateZ(Math.PI / 2); cab.rotateX(Math.PI / 8);
    L.push(pieza(cab, { c: P, m: 1, p: [0, .42, 0], s: [1, 1, .92] }));
    for (const s of [-1, 1]) { for (const [d, r] of [[.70, .36], [.755, .28]]) { const g = new T.CylinderGeometry(r, r + .08, .07, 8); g.rotateZ(-s * Math.PI / 2); g.rotateX(Math.PI / 8); L.push(pieza(g, { c: P, m: 1, p: [s * d * .98, .42, 0], s: [1, 1, .92] })); } const b = new T.TorusGeometry(.415, .034, 6, 8); b.rotateY(Math.PI / 2); b.rotateX(Math.PI / 8); for (const d of [.50, .60]) L.push(pieza(b.clone(), { c: ORO, m: 1, p: [s * d, .42, 0], s: [1, 1, .93] })); }
    // el nudo del frente y del dorso: una trenza de tres vueltas
    for (const z of [1, -1]) { L.push(pieza(tubo(new (class extends T.Curve { getPoint(t) { const a = t * TAU; return new T.Vector3(Math.sin(a * 2) * .30, .42 + Math.sin(a * 3) * .175, z * (.385 + Math.cos(a * 5) * .018)); } })(), .024, { n: 200, lados: 8, cerrada: true }), { c: ORO, m: 1 })); L.push(pieza(toro(.10, .018, 32), { c: ORO_CLARO, m: 1, p: [0, .42, z * .40] }), pieza(bola(.052, 3), { c: [.35, .8, 2.0], e: 1.0, p: [0, .42, z * .40] })); }
    // mango corto, forrado en cuero
    L.push(pieza(cil(.085, .095, .90, 24), { c: CUERO, p: [0, -.36, 0] }), ...veces(9, i => pieza(toro(.098, .016, 24), { c: por(CUERO, 1.6), p: [0, -.02 - i * .085, 0], r: [Math.PI / 2 + .22, 0, 0] })), pieza(cil(.15, .11, .10, 8), { c: ORO, m: 1, p: [0, -.02, 0] }), pieza(cil(.10, .15, .13, 8), { c: P, m: 1, p: [0, -.84, 0] }), pieza(toro(.11, .026, 32), { c: ORO, m: 1, p: [0, -.99, 0] })); return L;
  } },
  gungnir: { color: [1.0, .75, 1.9], giro: .3, crea() {
    const L = [pieza(cil(.034, .038, 1.75, 16), { c: MADERA, p: [0, -.42, 0] })];
    L.push(pieza(placa([[-.05, 0], [-.115, .10], [-.17, .27], [-.135, .52], [-.06, .75], [0, .92], [.06, .75], [.135, .52], [.17, .27], [.115, .10], [.05, 0]], { alto: .012, bisel: .045 }), { c: PLATA, m: 1, p: [0, .50, 0] }), pieza(caja(.022, .72, .13), { c: ORO, m: 1, p: [0, .86, 0] }), pieza(cil(.075, .045, .26, 20), { c: ORO, m: 1, p: [0, .42, 0] }), ...[.32, .42, .53].map(y => pieza(toro(.066, .015, 24), { c: ORO_CLARO, m: 1, p: [0, y, 0], r: [Math.PI / 2, 0, 0] })));
    for (const s of [-1, 1]) L.push(pieza(placa([[0, 0], [.13, .05], [.24, .17], [.19, .03], [.10, -.08], [0, -.10]], { alto: .02, bisel: .014 }), { c: ORO, m: 1, p: [s * .05, .40, 0], s: [s, 1, 1] }));
    // runas de verdad en la hoja: ansuz, raido, tiwaz, algiz
    const R = [[[0, -1, 0, 1], [0, 1, .6, .5], [0, .4, .6, -.1]], [[-.3, -1, -.3, 1], [-.3, 1, .4, .5], [.4, .5, -.3, 0], [-.3, 0, .4, -1]], [[0, -1, 0, 1], [0, 1, -.5, .4], [0, 1, .5, .4]], [[0, -1, 0, 1], [0, .1, -.5, .9], [0, .1, .5, .9]]];
    for (const z of [1, -1]) R.forEach((r, i) => { for (const lado of [-1, 1]) r.forEach(([a, b, c, d]) => { const x = (c - a) * .035, y = (d - b) * .058, l = Math.hypot(x, y); L.push(pieza(caja(.010, l, .012), { c: [1.3, .9, 2.2], e: 1.5, p: [lado * .068 + (a + c) / 2 * .035, .68 + i * .148 + (b + d) / 2 * .058, z * (.052 - i * .004)], r: [0, 0, -Math.atan2(x, y)] })); }); });
    L.push(...veces(12, i => pieza(toro(.040, .010, 16), { c: CUERO, p: [0, -.36 - i * .032, 0], r: [Math.PI / 2, 0, 0] })), pieza(cono(.045, .20, 12), { c: HIERRO, m: 1, p: [0, -1.36, 0], r: [Math.PI, 0, 0] }), pieza(toro(.045, .013, 20), { c: ORO, m: 1, p: [0, -1.24, 0], r: [Math.PI / 2, 0, 0] }), pieza(toro(.045, .013, 20), { c: ORO, m: 1, p: [0, -.10, 0], r: [Math.PI / 2, 0, 0] }));
    return mueve(L, { r: [0, 0, -.62], s: 1.0, p: [0, 0, 0] });
  } },
  hilo_ariadna: { color: [2.0, .75, .55], giro: 0, crea() {
    const L = [pieza(bola(.66, 6), { c: [.42, .09, .10], p: [0, .12, 0] })], r = azar(9), C = [[.60, .105, .11], [.47, .07, .095], [.74, .19, .13]];
    // vueltas de hilo en todas las direcciones
    for (let i = 0; i < 46; i++) { const f = i % 6, a = (Math.floor(i / 6) - 3.5) * .16, e = [[0, 0], [1.05, .3], [2.1, .7], [.5, 1.2], [1.6, 1.9], [2.7, 2.4]][f], R = .69; L.push(pieza(toro(Math.cos(a) * R, .036, 72), { c: C[(i * 5 + f) % 3], p: [0, 0, 0] })); mueve([L.at(-1)], { p: [0, 0, Math.sin(a) * R] }); mueve([L.at(-1)], { r: [e[0], e[1], e[0] * .7 + r() * .1], p: [0, .12, 0] }); }
    L.push(pieza(tubo([[.45, -.38, .42], [.62, -.62, .36], [.35, -.82, .42], [-.15, -.80, .50], [-.55, -.74, .32], [-.90, -.86, .10], [-1.12, -.80, .22], [-1.05, -.62, .30], [-.92, -.70, .34]], .030, { n: 120 }), { c: C[2] }));
    // el broche de oro de quien lo regaló
    L.push(pieza(torno([[.001, .05], [.10, .045], [.15, .02], [.17, 0], [.15, -.02]], 40), { c: ORO, m: 1, r: [Math.PI / 2, 0, 0], p: [.06, .16, .745] }), pieza(toro(.125, .016, 40), { c: ORO_CLARO, m: 1, p: [.06, .16, .775] }), pieza(toro(.066, .010, 32), { c: ORO_CLARO, m: 1, p: [.06, .16, .795] }), pieza(bola(.036, 2), { c: [1.6, .25, .3], e: .6, p: [.06, .16, .795] })); return L;
  } },
  tridente: { color: [.35, 1.35, 1.6], giro: .2, crea() {
    const L = [pieza(cil(.045, .050, 1.60, 20), { c: BRONCE, m: 1, p: [0, -.52, 0] })], q = 1.05;
    for (const s of [-1, 1]) L.push(pieza(tubo([[0, .20, 0], [s * .20, .20, 0], [s * .40, .30, 0], [s * .46, .52, 0], [s * .40, .78, 0], [s * .40, .95, 0]], t => .058 - .016 * t), { c: ORO, m: 1 }), pieza(tubo([[s * .40, .24, 0], [s * .56, .16, 0], [s * .60, .02, 0], [s * .50, -.04, 0], [s * .45, .04, 0]], t => .034 * (1 - t * .7)), { c: ORO, m: 1 }));
    L.push(pieza(tubo([[0, .1, 0], [0, .5, 0], [0, 1.05, 0]], t => .06 - .018 * t), { c: ORO, m: 1 })); for (const [x, y, e] of [[-.40, .90, .85], [0, 1.0, q], [.40, .90, .85]]) L.push(pieza(placa([[-.035, 0], [-.13, -.05], [-.075, .12], [0, .36], [.075, .12], [.13, -.05], [.035, 0]], { alto: .012, bisel: .026 }), { c: ORO_CLARO, m: 1, p: [x, y, 0], s: e }));
    L.push(pieza(bola(.115, 4), { c: [.20, 1.1, 1.3], e: .9, p: [0, .20, .035] }), pieza(toro(.13, .022, 40), { c: ORO, m: 1, p: [0, .20, .06] }), ...[-.02, -.08, -1.28].map(y => pieza(toro(.064, .020, 28), { c: ORO, m: 1, p: [0, y, 0], r: [Math.PI / 2, 0, 0] })), pieza(bola(.075, 3), { c: ORO, m: 1, p: [0, -1.36, 0] }));
    // olas enroscadas en el asta
    for (const f of [0, Math.PI]) L.push(pieza(tubo(veces(60, i => { const t = i / 59, a = t * TAU * 3 + f; return [[Math.cos(a) * .062, -.95 + t * .80, Math.sin(a) * .062]]; }), t => .015 * Math.sin(Math.min(1, t * 6) * 1.57) * Math.sin(Math.min(1, (1 - t) * 6) * 1.57), { n: 160, lados: 6 }), { c: [.30, .90, .95], m: 1 })); return mueve(L, { r: [0, 0, .30], s: .90, p: [.05, .02, 0] });
  } },
  rayo: { color: [1.5, 1.45, 2.2], giro: .25, crea() {
    const L = [pieza(torno([[.001, -.30], [.075, -.27], [.095, -.16], [.070, -.05], [.10, 0], [.070, .05], [.095, .16], [.075, .27], [.001, .30]], 40), { c: ORO, m: 1 }), pieza(toro(.105, .022, 40), { c: ORO_CLARO, m: 1, r: [Math.PI / 2, 0, 0] })];
    for (const s of [-1, 1]) {
      // capullo de pétalos y lenguas de luz, como lo pintaban en las vasijas
      const M = []; M.push(...veces(8, i => { const a = i / 8 * TAU; return mueve([pieza(placa([[-.035, 0], [-.105, .16], [-.075, .34], [0, .50], [.075, .34], [.105, .16], [.035, 0]], { alto: .01, bisel: .016, curvo: true }), { c: i % 2 ? ORO : ORO_CLARO, m: 1, r: [.34 + (i % 2) * .16, 0, 0], p: [0, .20, .04] })], { r: [0, a, 0] }); }));
      const z = (x, l, g, e = 1) => { const P = [[0, 0], [-.10, .24], [.045, .22], [-.045, .48], [.08, .45], [0, .80]], Q = [[.075, 0], [.0, .17], [.145, .15], [.06, .39], [.18, .37]]; return pieza(placa([...P, ...Q.reverse()].map(([a, b]) => [(a - .04) * e, b * l]), { alto: .012, bisel: .018 }), { c: [1.5, 1.45, 2.1], e: 1.0, p: [x, .34, 0], r: [0, 0, g] }); };
      M.push(z(0, 1.05, 0, 1.15), z(.12, .72, -.42, .85), z(-.12, .72, .42, .85)); for (const x of [-1, 1]) M.push(pieza(tubo([[x * .05, .30, .05], [x * .24, .42, .04], [x * .36, .62, .02], [x * .32, .78, 0], [x * .22, .74, 0], [x * .25, .65, 0]], t => .026 * (1 - t * .75)), { c: ORO, m: 1 })); L.push(...mueve(M, { r: [s < 0 ? Math.PI : 0, 0, 0] }));
    } return mueve(L, { r: [0, 0, -.42], s: 1.02 });
  } },
  sandalias: { color: [2.0, 1.4, .55], giro: -.55, crea() {
    const una = () => {
      const S = []; const sue = placa([[-.62, .0], [-.60, .15], [-.42, .205], [-.10, .165], [.20, .20], [.50, .215], [.68, .10], [.70, -.06], [.52, -.17], [.20, -.165], [-.15, -.135], [-.45, -.175], [-.60, -.12]], { alto: .035, bisel: .022, curvo: true }); sue.rotateX(-Math.PI / 2);
      const P = sue.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setY(i, P.getY(i) + .10 * Math.max(0, x - .25) ** 2 * 1.6 + .05 * Math.max(0, -x - .1)); } sue.computeVertexNormals(); S.push(pieza(sue.clone(), { c: CUERO, p: [0, -.38, 0] }), pieza(sue, { c: ORO, m: 1, p: [0, -.335, 0], s: [.95, .7, .92] }));
      // tiras que cruzan el pie y la tobillera
      const arco = (x, w, h, x2 = x) => pieza(cinta([[x, -.31, w], [x + (x2 - x) * .2, -.31 + h * .72, w * .92], [(x + x2) / 2, -.31 + h, 0], [x + (x2 - x) * .8, -.31 + h * .72, -w * .92], [x2, -.31, -w]], .075, () => Math.PI / 2, 40), { c: ORO, m: 1 });
      S.push(arco(.46, .17, .17, .40), arco(.22, .17, .25, .34), arco(.10, .16, .33, -.06), arco(-.12, .16, .33, .06)); S.push(pieza(tubo([[.40, -.30, 0], [.30, -.08, 0], [.10, .06, 0], [-.10, .22, 0]], .022), { c: ORO, m: 1 }));
      const aro = (y, r) => { const g = new T.TorusGeometry(r, .028, 10, 48); return pieza(g, { c: ORO_CLARO, m: 1, p: [-.36, y, 0], r: [Math.PI / 2, -.10, 0], s: [1.12, .92, 1.5] }); }; S.push(aro(.10, .175), aro(.22, .165)); S.push(pieza(placa([[-.10, 0], [-.13, .30], [-.08, .52], [.08, .52], [.13, .30], [.10, 0]], { alto: .02, bisel: .018, curvo: true }), { c: CUERO, p: [-.555, -.36, 0], r: [0, Math.PI / 2, 0] }));
      // las alas del talón, tres filas de plumas
      for (const z of [1, -1]) for (const [n, l, w, o, col] of [[7, .72, .125, 0, [.98, .95, .88]], [6, .50, .12, .02, ORO_CLARO], [4, .30, .11, .04, ORO]]) for (let i = 0; i < n; i++) { const t = i / (n - 1), a = 2.62 - t * 1.25; S.push(pluma(l * (1 - .38 * t * t + .10 * Math.sin(t * 3)), w, { c: col, m: col === ORO || col === ORO_CLARO ? 1 : 0, e: col[0] < 1 && col[2] > .8 ? .10 : 0, p: [-.42 + t * .10, .08 + t * .05, z * (.17 + o)], r: [-z * .30, -z * .10, a] })); }
      return S;
    };
    return [...mueve(una(), { p: [.12, -.02, .30], s: .98 }), ...mueve(una(), { p: [.02, .20, -.42], s: .98, r: [0, .12, 0] })];
  } },
  egida: { color: [2.0, 1.35, .55], giro: 0, crea() {
    const R = .80, L = [pieza(torno([[.001, .20], [.35, .175], [.62, .09], [R, -.03], [R + .02, -.07], [.6, .03]], 72), { c: [.46, .20, .13], r: [Math.PI / 2, 0, 0] })];
    // escamas de afuera hacia adentro
    for (let f = 0; f < 6; f++) { const r = R - .02 - f * .092, n = Math.round(r * 37); for (let i = 0; i < n; i++) { const a = (i + (f % 2) * .5) / n * TAU, z = .20 - .30 * (r / R) ** 2; L.push(mueve([pieza(placa([[-.082, .03], [-.080, -.08], [0, -.165], [.080, -.08], [.082, .03]], { alto: .004, bisel: .009, curvo: true }), { c: (i + f) % 3 ? ORO : BRONCE, m: 1, r: [-.24, 0, 0] })], { p: [Math.cos(a) * r, Math.sin(a) * r, z + .035], r: [0, 0, a + Math.PI / 2] })[0]); } }
    L.push(pieza(toro(R + .01, .035, 96), { c: ORO, m: 1, p: [0, 0, -.03] }));
    // cien flecos de oro, como los cuenta Homero
    for (let i = 0; i < 100; i++) { const a = i / 100 * TAU, l = .17 + (i % 2) * .03, x = Math.cos(a), y = Math.sin(a); L.push(pieza(cil(.008, .012, l, 5), { c: ORO_CLARO, m: 1, p: [x * (R + .04 + l / 2), y * (R + .04 + l / 2), -.04], r: [0, 0, a - Math.PI / 2] }), pieza(cono(.021, .06, 6), { c: ORO, m: 1, p: [x * (R + .05 + l), y * (R + .05 + l), -.04], r: [0, 0, a - Math.PI / 2 + Math.PI] })); }
    // la cara de la Gorgona, dormida, con las serpientes alrededor
    const c = [.62, .74, .60]; L.push(pieza(bola(.25, 5), { c, p: [0, -.01, .19], s: [.88, 1.06, .62] }), pieza(bola(.045, 3), { c, p: [0, -.035, .355], s: [.8, 1.5, .9] }), pieza(bola(.075, 3), { c, p: [0, -.17, .30], s: [1.2, .7, .7] }));
    for (const s of [-1, 1]) L.push(pieza(tubo([[s * .035, .075, .345], [s * .095, .105, .325], [s * .165, .070, .27]], .014, { n: 16 }), { c: por(c, .55) }), pieza(tubo([[s * .045, .012, .335], [s * .095, -.012, .325], [s * .150, .015, .28]], .012, { n: 16 }), { c: [.10, .14, .10] }), pieza(bola(.055, 3), { c, p: [s * .10, .02, .295], s: [1.1, .7, .6] })); L.push(pieza(tubo([[-.07, -.125, .325], [0, -.137, .345], [.07, -.125, .325]], .012, { n: 16 }), { c: [.45, .20, .20] }));
    L.push(...veces(13, i => { const a = -.55 + i / 12 * (Math.PI + 1.1), x = Math.cos(a), y = Math.sin(a), w = i % 2 ? 1 : -1, l = .24 + (i % 3) * .035, P = [0, .3, .6, .85, 1].map((t, j) => [x * (.19 + l * t) - y * w * .05 * Math.sin(t * 5.2), y * (.21 + l * t) + x * w * .05 * Math.sin(t * 5.2), .20 + .10 * Math.sin(t * 3) - t * .05]); return [pieza(tubo(P, t => .034 * (1 - t * .35), { n: 24, lados: 8 }), { c: [.20, .52, .30] }), pieza(bola(.040, 2), { c: [.26, .62, .36], p: P[4], s: [1.1, 1, .8] })]; })); return mueve(L, { s: .98 });
  } },
  arco_odiseo: { color: [2.0, 1.15, .50], giro: .35, crea() {
    const C = [.46, .27, .14], L = [], P = [[-.06, 1.16], [.10, 1.06], [.13, .92], [-.02, .66], [.24, .34], [.30, .16], [.20, 0], [.30, -.16], [.24, -.34], [-.02, -.66], [.13, -.92], [.10, -1.06], [-.06, -1.16]];
    const lomo = curva([[-.18, 1.10, 0], [-.04, 1.17, 0], [.02, 1.04, 0], [.10, .80, 0], [.36, .46, 0], [.44, .22, 0], [.34, 0, 0], [.44, -.22, 0], [.36, -.46, 0], [.10, -.80, 0], [.02, -1.04, 0], [-.04, -1.17, 0], [-.18, -1.10, 0]]);
    L.push(pieza(tubo(lomo, t => { const q = Math.abs(t - .5) * 2; return .028 + .050 * Math.sin(Math.min(1, (1 - q) * 1.5) * 1.57); }, { n: 180, lados: 14 }), { c: C, s: [1, 1, .8] }));
    for (const s of [-1, 1]) { L.push(...[.12, .17, .50, .56, .80].map(y => { const t = .5 - s * y * .5 / 1.32, o = lomo.getPointAt(Math.min(.99, Math.max(.01, t))), d = lomo.getTangentAt(Math.min(.99, Math.max(.01, t))); return pieza(toro(y < .2 ? .080 : .066, .015, 28), { c: ORO, m: 1, p: [o.x, o.y, 0], r: [Math.PI / 2, 0, 0], s: 1 }); })); L.push(pieza(cono(.036, .15, 14), { c: ORO, m: 1, p: [-.20, s * 1.07, 0], r: [0, 0, s > 0 ? 2.0 : 1.14] })); }
    L.push(...veces(10, i => pieza(toro(.078, .015, 24), { c: [.50, .15, .12], p: [.342 + Math.abs(i - 4.5) * .006, -.09 + i * .02, 0], r: [Math.PI / 2, 0, 0], s: [1, .85, 1] }))); L.push(pieza(cil(.0085, .0085, 2.13, 8), { c: [1.5, 1.25, .85], e: .55, p: [-.105, 0, 0] }));
    // la flecha, y la golondrina a la que Homero compara su sonido
    L.push(pieza(cil(.014, .014, 1.42, 10), { c: MADERA, p: [.40, .03, .085], r: [0, 0, Math.PI / 2] }), pieza(placa([[0, .0], [-.06, .065], [.20, 0], [-.06, -.065]], { alto: .008, bisel: .016 }), { c: PLATA, m: 1, p: [1.10, .03, .085] })); for (const a of [0, 1, 2]) L.push(pieza(placa([[0, .008], [.05, .085], [.24, .085], [.30, .008]], { alto: .004, bisel: .004 }), { c: [.92, .88, .82], p: [-.30, .03, .085], r: [a / 3 * TAU + .5, 0, 0] })); return mueve(L, { p: [-.22, 0, 0], r: [0, 0, -.16], s: .98 });
  } },
  vellocino: { color: [2.2, 1.45, .45], giro: 0, crea() {
    const B = [[0, .62], [.24, .60], [.50, .74], [.72, .86], [.80, .70], [.62, .46], [.60, .10], [.62, -.30], [.80, -.62], [.86, -.86], [.66, -.90], [.44, -.72], [.16, -.80], [0, -.98]], s = [...B, ...B.slice(1, -1).reverse().map(([x, y]) => [-x, y])], sil = new T.SplineCurve([...s, s[0]].map(p => new T.Vector2(...p))).getPoints(160), L = [pieza(placa(s, { alto: .06, bisel: .05, curvo: true }), { c: [.72, .42, .14], m: 1 })], r = azar(4);
    const dentro = (x, y) => { let k = false; for (let i = 0, j = sil.length - 1; i < sil.length; j = i++) { const a = sil[i], b = sil[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) k = !k; } return k; };
    // rulos de lana: espirales apretadas, en filas corridas
    const rulo = new T.TubeGeometry(new (class extends T.Curve { getPoint(t) { const a = t * TAU * 1.9, q = .092 * (1 - t * .80); return new T.Vector3(Math.cos(a) * q, Math.sin(a) * q, t * .075); } })(), 26, .032, 6), espejo = rulo.clone().scale(-1, 1, 1); { const i = espejo.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; }
    for (let f = 0; f < 17; f++) for (let i = -8; i <= 8; i++) { const x = (i + (f % 2) * .5) * .127 + (r() - .5) * .03, y = .84 - f * .110 + (r() - .5) * .03; if (!dentro(x, y)) continue; const z = .085 + .09 * Math.max(0, 1 - (x * x) * 1.9) * Math.max(.2, 1 - y * y); L.push(pieza((r() > .5 ? rulo : espejo).clone(), { c: [ORO, ORO_CLARO, [1, .62, .22]][Math.floor(r() * 3)], m: 1, p: [x, y, z], r: [(r() - .5) * .5, (r() - .5) * .5, r() * TAU], s: .95 + r() * .35 })); }
    // la cabeza del carnero
    const H = [pieza(bola(.19, 4), { c: ORO, m: 1, s: [.86, 1.15, .85] }), pieza(bola(.12, 4), { c: ORO_CLARO, m: 1, p: [0, -.20, .055], s: [.85, 1.15, .9] }), pieza(tubo([[-.045, -.27, .150], [0, -.285, .160], [.045, -.27, .150]], .010, { n: 10 }), { c: [.30, .14, .05] })];
    for (const q of [-1, 1]) { H.push(pieza(tubo(veces(34, i => { const t = i / 33, a = 1.9 - t * TAU * 1.22, w = .235 * (1 - t * .66); return [[q * (.27 + Math.cos(a) * w * .85), .06 + Math.sin(a) * w, .02 + t * .17]]; }), t => .070 * (1 - t * .78), { n: 90 }), { c: [.90, .62, .32], m: 1 }), pieza(bola(.022, 2), { c: [.10, .05, .02], p: [q * .105, .02, .145] }), pieza(bola(.018, 2), { c: [.25, .11, .05], p: [q * .040, -.225, .165] }), pieza(placa([[0, 0], [.09, .045], [.19, 0], [.09, -.045]], { alto: .01, bisel: .012, curvo: true }), { c: ORO, m: 1, p: [q * .15, -.06, .02], r: [0, 0, q > 0 ? -.55 : Math.PI + .55] })); }
    L.push(...mueve(H, { p: [0, .72, .26], s: 1.06 })); return mueve(L, { p: [0, .03, 0], s: 1.04 });
  } },
  escudo_espejo: { color: [1.3, 1.5, 1.9], giro: .25, espejo: 1, crea() {
    const R = .98, F = { r: [Math.PI / 2, 0, 0] }, L = [pieza(torno([[.001, .150], [.25, .143], [.45, .118], [.62, .078]], 96), { c: [.92, .93, 1.0], m: 1, ...F }), pieza(torno([[.62, .078], [.64, .105], [.665, .085], [.70, .06], [.84, .015], [.86, .045], [.93, .035], [R, 0], [R, -.04], [.80, -.03], [.4, .06], [.001, .09]], 96), { c: BRONCE, m: 1, ...F })];
    L.push(pieza(toro(R, .034, 110), { c: ORO, m: 1, p: [0, 0, -.015] }), pieza(toro(.645, .024, 96), { c: ORO, m: 1, p: [0, 0, .098] }));
    // la guarda griega, grabada alrededor
    const n = 26; for (let i = 0; i < n; i++) { const G = [[-.075, -.042, .075, -.042], [.066, -.042, .066, .042], [-.03, .042, .066, .042], [-.03, .042, -.03, -.004], [-.03, -.004, .026, -.004]].map(([a, b, c, d]) => pieza(caja(Math.abs(c - a) + .014, Math.abs(d - b) + .014, .020), { c: ORO_CLARO, m: 1, p: [(a + c) / 2, (b + d) / 2, 0] })); L.push(...mueve(mueve(G, { r: [.35, 0, 0], p: [0, .765, .048] }), { r: [0, 0, i / n * TAU] })); }
    L.push(...veces(20, i => pieza(bola(.024, 2), { c: ORO, m: 1, p: [Math.cos(i / 20 * TAU) * .905, Math.sin(i / 20 * TAU) * .905, .045] })), pieza(tubo([[-.45, .1, -.02], [-.30, .05, -.20], [0, 0, -.26], [.30, .05, -.20], [.45, .1, -.02]], .045), { c: CUERO })); return L;
  } },
  lira: { color: [1.9, 1.25, .70], giro: -.25, crea() {
    const L = [], g = new T.SphereGeometry(.56, 72, 48), P = g.attributes.position, C = new Float32Array(P.count * 3);
    // el caparazón: placas hexagonales con surcos
    for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const u = x / .56 * 1.9, v = y / .56 * 1.9, f0 = Math.round(v / .866); let m = 9, m2 = 9; for (let q = f0 - 1; q <= f0 + 1; q++) { const co = (q & 1) * .5, c0 = Math.round(u - co); for (let c = c0 - 1; c <= c0 + 1; c++) { const d = Math.hypot(c + co - u, q * .866 - v); if (d < m) { m2 = m; m = d; } else if (d < m2) m2 = d; } } const su = Math.min(1, (m2 - m) * 3.4), k = 1 + .045 * su; const f = z > 0 ? .52 : .30; P.setXYZ(i, x * 1.12 * k, y * .92 * k, z * f * k); const t = .42 + .58 * su; C.set([.62 * t, .36 * t, .15 * t], i * 3); }
    g.computeVertexNormals(); const ng = g.toNonIndexed(), idx = g.index.array, cc = new Float32Array(idx.length * 3); for (let i = 0; i < idx.length; i++) for (let j = 0; j < 3; j++) cc[i * 3 + j] = C[idx[i] * 3 + j]; const cap = { g: ng, c: cc, m: 0, e: 0 }; mueve([cap], { p: [0, -.62, 0] }); L.push(cap);
    for (const s of [-1, 1]) L.push(pieza(tubo([[s * .36, -.40, .06], [s * .56, -.10, .08], [s * .60, .26, .05], [s * .42, .60, .02], [s * .46, .92, .04], [s * .62, 1.10, .08]], t => .072 * (1 - t * .55) + .012, { n: 70 }), { c: [.93, .84, .68] }), ...[.10, .16, .74].map(t => { const c = curva([[s * .36, -.40, .06], [s * .56, -.10, .08], [s * .60, .26, .05], [s * .42, .60, .02], [s * .46, .92, .04], [s * .62, 1.10, .08]]), o = c.getPointAt(t + .1); return pieza(toro(.075 - t * .025, .014, 24), { c: ORO, m: 1, p: [o.x, o.y, o.z], r: [Math.PI / 2, s * .3, 0] }); }), pieza(bola(.040, 3), { c: ORO, m: 1, p: [s * .63, 1.12, .08] }), pieza(bola(.055, 3), { c: ORO, m: 1, p: [s * .66, .74, .03] }));
    L.push(pieza(cil(.040, .040, 1.26, 20), { c: ORO, m: 1, p: [0, .74, .03], r: [0, 0, Math.PI / 2] }), pieza(caja(.46, .05, .09), { c: ORO, m: 1, p: [0, -.76, .32] }), pieza(toro(.12, .016, 40), { c: ORO, m: 1, p: [0, -.45, .275], r: [-.28, 0, 0] }), pieza(cil(.105, .105, .02, 32), { c: [.06, .03, .02], p: [0, -.45, .270], r: [Math.PI / 2 - .28, 0, 0] }));
    // nueve cuerdas, una por cada musa
    for (let i = 0; i < 9; i++) { const x = (i - 4) * .050, x2 = (i - 4) * .072; L.push(pieza(tubo([[x, -.76, .37], [(x + x2) / 2, 0, .20], [x2, .75, .075]], .0068, { n: 6, lados: 6 }), { c: [1.7, 1.35, .75], e: .7 }), pieza(toro(.045, .010, 14), { c: por(ORO, .8), m: 1, p: [x2, .74, .03], r: [0, Math.PI / 2, 0] })); } return mueve(L, { p: [0, -.02, 0], s: .97 });
  } },
  casco: { color: [1.15, .60, 2.1], giro: .45, crea() {
    const nu = 180, nv = 120, g = new T.BufferGeometry, pos = [], ind = [], col = [], L = [], suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, c0 = [.36, .33, .44];
    // corintio de una sola pieza: el frente se hunde en dos ojos y una ranura
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const v = j / nv, a = (i / nu - .5) * TAU, y = 1 - v * 1.72, fr = Math.cos(a), an = Math.abs(a); let r = y > 0 ? Math.sqrt(Math.max(0, 1 - (y * .98) ** 2)) * .66 : .66 - .055 * Math.sin(Math.min(1, -y / .5) * Math.PI) + .10 * suave(-.42, -.72, y) * suave(.1, -.7, fr);
      let x = Math.sin(a) * r * .88, z = Math.cos(a) * r * 1.08; const me = suave(-.10, -.72, y) * suave(1.25, .25, an); z += me * .10;
      const ojo = Math.hypot((an - .36) / .235, (y + .02 + (an - .36) * .16) / .112), ran = Math.max((an - .035 - suave(-.12, -.72, y) * .075) / .06 + 1, (-.13 - y) < 0 ? 9 : 0), nas = an < .115 && y > -.30 ? 1 : 0; let h = Math.max(suave(1.06, .90, ojo), nas ? 0 : suave(1.1, .7, ran) * suave(-.10, -.16, y));
      const canto = Math.max(0, suave(1.38, 1.10, ojo) - suave(1.08, .95, ojo)); const k = 1 - h * .24 + canto * .035 + .03 * suave(.10, .16, y) * suave(.24, .17, y); const ba = y < 0 ? 1 : 1; let Y = y * .92 * ba; if (y < -.5) Y -= .10 * suave(1.3, .3, an) * suave(-.5, -.72, y); pos.push(x * k, Y, z * k); const m = h > .5 ? 0 : 1; col.push(...(m ? c0 : [.012, .008, .02]));
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = j * (nu + 1) + i; ind.push(p, p + nu + 1, p + 1, p + 1, p + nu + 1, p + nu + 2); } g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ind); g.computeVertexNormals(); const q = g.toNonIndexed(), cc = new Float32Array(ind.length * 3); ind.forEach((v, i) => { for (let k = 0; k < 3; k++) cc[i * 3 + k] = col[v * 3 + k]; }); L.push({ g: q, c: cc, m: 1, e: 0 });
    for (const s of [-1, 1]) { L.push(pieza(bola(.070, 3), { c: [.95, .45, 2.2], e: 1.4, p: [s * .195, -.03, .50], s: [1.35, .60, .4], r: [0, s * .35, -s * .18] })); L.push(pieza(tubo([[s * .05, .20, .69], [s * .22, .225, .66], [s * .42, .16, .52], [s * .54, .02, .32], [s * .56, -.18, .20]], t => .022 * (1 - t * .5)), { c: ORO, m: 1 }), pieza(tubo(veces(26, i => { const t = i / 25, a = t * TAU * 1.35, w = .13 * (1 - t * .8); return [[s * (.60 - .02 * t), .02 + Math.sin(a) * w, -.02 - Math.cos(a) * w]]; }), t => .017 * (1 - t * .4)), { c: ORO, m: 1 })); }
    // la cresta de crin violeta, sobre un riel de oro
    const rie = i => { const a = -.55 + i * 3.05; return [Math.cos(a - .0) * 0, .90 * Math.sin(a * .82 + .62) , .74 * Math.cos(a * .82 + .62)]; }; L.push(pieza(tubo(veces(24, i => [rie(i / 23)]), .034), { c: ORO, m: 1 })); for (let i = 0; i < 84; i++) { const t = i / 83, [, y, z] = rie(t), a = Math.atan2(y, z), l = (.30 + .05 * Math.sin(i * 2.4)) * (.55 + .45 * Math.sin(Math.min(1, t * 2.4 + .15) * 1.57)); L.push(pieza(cono(.036, l, 6), { c: i % 3 ? [.34, .10, .52] : [.50, .18, .70], p: [0, y + Math.sin(a) * l * .48, z + Math.cos(a) * l * .48], r: [Math.PI / 2 - a, 0, 0], s: [1.5, 1, .8] })); } return mueve(L, { p: [0, -.06, -.02], s: .98 });
  } },
  gleipnir: { color: [1.5, 1.4, 2.0], giro: 0, crea() {
    const S = [1.0, .90, .98], nudo = new (class extends T.Curve { getPoint(t) { const a = t * TAU; return new T.Vector3((Math.sin(a) + 2 * Math.sin(2 * a)) * .27, (Math.cos(a) - 2 * Math.cos(2 * a)) * .27 + .16, -Math.sin(3 * a) * .20); } })(), L = [pieza(cinta(nudo, .165, t => .95 + Math.sin(t * TAU * 3) * .30, 300), { c: S, m: 1 })];
    // la cinta es una sola: el nudo sin fin y dos puntas que cuelgan
    for (const s of [-1, 1]) L.push(pieza(cinta([[s * .22, -.18, .12], [s * .40, -.42, .22], [s * .30, -.68, .10], [s * .58, -.88, -.05], [s * .86, -.84, .12], [s * 1.02, -1.02, .10]], t => .165 * (1 - .25 * t), t => .9 + t * s * 1.6, 90), { c: S, m: 1 }));
    for (const w of [-.066, .066]) { const pu = veces(200, i => { const t = i / 200, o = nudo.getPointAt(t), a = .95 + Math.sin(t * TAU * 3) * .30, tg = nudo.getTangentAt(t), u = new T.Vector3(0, 0, 1).applyAxisAngle(tg, a); u.addScaledVector(tg, -u.dot(tg)).normalize(); return [[o.x + u.x * w, o.y + u.y * w, o.z + u.z * w]]; }); L.push(pieza(tubo(pu, .0085, { n: 300, lados: 6, cerrada: true }), { c: [1.4, 1.1, 1.9], e: .75 })); } return mueve(L, { s: 1.12, p: [0, .06, 0] });
  } },
  piel_leon: { color: [2.1, 1.25, .45], giro: 0, crea() {
    const P = [.80, .50, .20], O = [.42, .20, .07], C = [.92, .72, .46], L = [], r = azar(7), mechon = (l, w) => placa([[-w * .4, 0], [-w * .55, l * .35], [-w * .22, l * .78], [w * .10, l], [w * .32, l * .70], [w * .52, l * .30], [w * .4, 0]], { alto: .012, bisel: .020, curvo: true });
    // la melena: cuatro vueltas de mechones, de atrás hacia adelante
    for (const [n, R, l, z, c] of [[26, .60, .56, -.22, por(O, .75)], [24, .54, .48, -.10, O], [22, .46, .42, .02, [.56, .29, .10]], [18, .40, .34, .13, [.70, .40, .15]]]) for (let i = 0; i < n; i++) { const a = (i + r() * .5) / n * TAU, k = l * (.85 + r() * .35) * (Math.sin(a) < -.5 ? 1.12 : 1); L.push(pieza(mechon(k, .20 + r() * .05), { c: por(c, .85 + r() * .35), p: [Math.cos(a) * R * .82, Math.sin(a) * R * .86 + .10, z], r: [.12 * Math.sin(a), -.35 * Math.cos(a), a - Math.PI / 2 + (r() - .5) * .35] })); }
    // la cara
    const F = [pieza(bola(.42, 5), { c: P, s: [.94, 1.04, .72], p: [0, .08, .10] }), pieza(bola(.27, 4), { c: P, s: [.72, 1.10, .80], p: [0, .06, .32] }), pieza(bola(.16, 4), { c: C, p: [0, -.24, .33], s: [1.0, .8, .9] })]; for (const s of [-1, 1]) F.push(pieza(bola(.165, 4), { c: C, p: [s * .105, -.13, .43], s: [1, .82, .85] }), pieza(bola(.145, 4), { c: P, p: [s * .19, .24, .31], s: [1.15, .58, .7], r: [0, 0, s * .30] }), pieza(bola(.17, 4), { c: P, p: [s * .235, .0, .26], s: [.9, .9, .8] }), pieza(bola(.056, 3), { c: [1.4, .85, .25], e: .5, p: [s * .172, .150, .405], s: [1.25, .75, .6], r: [0, 0, s * .22] }), pieza(bola(.024, 2), { c: [.02, .01, .01], p: [s * .168, .150, .437], s: [.8, 1.3, .6] }), pieza(tubo([[s * .075, .125, .435], [s * .15, .200, .435], [s * .255, .190, .375]], t => .020 * (1 - t * .4), { n: 16 }), { c: por(O, .5) }), pieza(cono(.030, .15, 10), { c: [.98, .95, .86], p: [s * .115, -.255, .505], r: [Math.PI, 0, 0] }), pieza(torno([[.001, .02], [.10, .06], [.155, .14], [.150, .16], [.09, .10], [.001, .07]], 24), { c: P, p: [s * .37, .43, .05], r: [.9, 0, -s * .55] }), pieza(bola(.085, 3), { c: por(O, .8), p: [s * .385, .47, .10], s: [1, 1, .5] }), ...veces(3, i => pieza(bola(.010, 1), { c: O, p: [s * (.11 + i * .035), -.12 - (i % 2) * .03, .565 - i * .010] })));
    F.push(pieza(placa([[-.085, .04], [0, .062], [.085, .04], [.055, -.03], [0, -.065], [-.055, -.03]], { alto: .03, bisel: .022, curvo: true }), { c: [.22, .09, .07], p: [0, -.030, .545] }), pieza(tubo([[0, -.09, .56], [0, -.155, .565]], .010, { n: 6 }), { c: [.20, .08, .05] }), pieza(bola(.12, 3), { c: [.20, .05, .05], p: [0, -.225, .40], s: [1.15, .45, .8] })); L.push(...mueve(F, { p: [0, .10, .05], s: 1.08 }));
    // las patas delanteras, anudadas abajo, con las garras que cortaron la piel
    for (const s of [-1, 1]) { L.push(pieza(tubo([[s * .50, -.45, -.04], [s * .40, -.72, .10], [s * .12, -.86, .22], [-s * .20, -.94, .20], [-s * .36, -1.02, .18]], t => .115 * (1 - t * .12), { n: 50, lados: 18 }), { c: por(P, .92) }), pieza(bola(.135, 4), { c: P, p: [-s * .38, -1.03, .20], s: [1.1, .85, .9] })); for (const i of [-1, 0, 1]) L.push(pieza(cono(.026, .15, 10), { c: [.98, .92, .80], m: 1, p: [-s * (.44 + .02 * i), -1.12 + i * .03, .25 + i * .06], r: [.5, 0, -s * 2.5] })); } return mueve(L, { s: .92, p: [0, .08, 0] });
  } },
};
export const formaDe = id => junta(RELIQUIAS[id].crea());
