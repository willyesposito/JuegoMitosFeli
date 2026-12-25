/* La Lira de Orfeo: la lira al frente, y detrás el lugar de cada canción. El lugar
   cambia a medida que la canción avanza, sin saltos:
     robles    el bosque baja del monte y se ordena en la costa
     pelea     la fogata furiosa se calma, y sobre la playa aparece el cielo que canta Orfeo
     remos     el Argo avanza con cada nota, y al final lo siguen los peces
     sirenas   las voces, tres luces en las rocas, se van apagando a medida que el barco pasa
     sicilo    una columna de piedra frente al mar: con cada verso se enciende un renglón
   Las cuerdas las dibuja modulos/lira.js encima; la lira de acá se acomoda a ellas.
   Si el dispositivo no puede con el 3D, abrirLira rechaza y se juega igual. */
import { T } from './motor.js';
import { Base, vivir, mezcla, azar } from './base.js';
import { Particulas } from './efectos.js';
import { SU, mundo } from './efectos-dorados.js';
import { nave, pieza, junta, mueve, cil, toro, bola, caja, ruido, materialPiedra, malla, resplandor, fuego } from './formas.js';

const OJO = .35, TAU = Math.PI * 2, ORO = [1, .70, .30], MARFIL = [.93, .84, .68];
const suave = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const materia = (lp, lc, k = .9, esc = 1) => materialPiedra({ uLp: { value: new T.Vector3(...lp) }, uLc: { value: new T.Vector3(...lc) }, uK: { value: k }, uEsc: { value: esc }, uFx: { value: 1 } });
const solido = (piezas, lp, lc, k, esc) => { const m = malla(piezas.isBufferGeometry ? piezas : junta(piezas), materia(lp, lc, k, esc)); m.material.transparent = true; m.material.blending = T.NoBlending; m.renderOrder = 2; return m; };
const tubo = (p, r, o, n = 40) => pieza(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v => new T.Vector3(...v))), n, r, 12), o);

/* Un terreno: `alto(x, z)` da la altura. Se apoya en y = 0 para que la bruma del material no lo tape. */
function terreno(x0, x1, z0, z1, alto, color, nx = 90, nz = 40) {
  const g = new T.PlaneGeometry(1, 1, nx, nz), P = g.attributes.position, C = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const x = mezcla(x0, x1, P.getX(i) + .5), z = mezcla(z1, z0, P.getY(i) + .5), y = alto(x, z); P.setXYZ(i, x, y, z); C.set(color(x, y, z), i * 3); }
  g.computeVertexNormals(); const q = g.toNonIndexed(), cc = new Float32Array(g.index.count * 3); g.index.array.forEach((v, i) => { for (let k = 0; k < 3; k++) cc[i * 3 + k] = C[v * 3 + k]; }); return { g: q, c: cc, m: 0, e: 0 };
}

/* La lira, hecha a la medida de las cuerdas: brazos de marfil, yugo y clavijas de oro, y abajo el caparazón. */
function formaLira({ x0, x1, y0, y1, n }) {
  const w = (x1 - x0) / 2, m = (x0 + x1) / 2, h = y0 - y1, r = Math.min(.085, w * .075), b = w + r * 3.2, L = [];
  for (const s of [-1, 1]) {
    const c = [[s * b * .80, y1 - r * 2.6, .02], [s * (b + r * 1.2), y1 + h * .18, 0], [s * (b + r * 1.0), y1 + h * .45, 0], [s * (b - r * .6), y1 + h * .74, 0], [s * b, y0 + r * .4, 0], [s * (b + r * 2.0), y0 + r * 3.6, .02]].map(([x, y, z]) => [m + x, y, z]);
    L.push(tubo(c, r, { c: MARFIL }, 60)); const curva = new T.CatmullRomCurve3(c.map(v => new T.Vector3(...v)));
    for (const t of [.10, .15, .55, .60]) { const o = curva.getPointAt(t); L.push(pieza(toro(r * 1.08, r * .24, 24), { c: ORO, m: 1, p: [o.x, o.y, o.z], r: [Math.PI / 2, 0, 0] })); }
    L.push(pieza(bola(r * 1.25, 3), { c: ORO, m: 1, p: c[5] }), pieza(bola(r * 1.0, 3), { c: ORO, m: 1, p: [m + s * (b + r * 1.8), y0, .03] }));
  }
  L.push(pieza(cil(r * .62, r * .62, b * 2 + r * 3.4, 18), { c: ORO, m: 1, p: [m, y0, .03], r: [0, 0, Math.PI / 2] }));
  for (let i = 0; i < n; i++) L.push(pieza(toro(r * .72, r * .20, 16), { c: [.80, .50, .22], m: 1, p: [mezcla(x0, x1, i / (n - 1)), y0, .03], r: [0, Math.PI / 2, 0] }));
  const g = new T.SphereGeometry(1, 64, 32), P = g.attributes.position, cc = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), q = Math.abs(Math.sin(x * 9) * Math.sin(y * 7 + 1.2)) ** .4; cc.set([.62 * (.35 + .7 * q), .36 * (.35 + .7 * q), .15 * (.35 + .7 * q)], i * 3); }
  const q = g.toNonIndexed(), c2 = new Float32Array(g.index.count * 3); g.index.array.forEach((v, i) => { for (let k = 0; k < 3; k++) c2[i * 3 + k] = cc[v * 3 + k]; });
  L.push(...mueve([{ g: q, c: c2, m: 0, e: 0 }], { s: [b * .98, Math.max(.26, h * .11), .16], p: [m, y1 - Math.max(.26, h * .11) * .82, -.10] }), pieza(caja(w * 2 + r * 2, r * .9, r * 1.3), { c: ORO, m: 1, p: [m, y1, .05] }));
  return junta(L);
}

/* ---------- Los cuatro lugares ---------- */

const monte = (x, z) => { const s = Math.max(0, (-5.2 - z) / 9), c = Math.max(0, 1 - Math.abs(x - 1.5) / 15); return s ** 1.2 * 3.5 * (.45 + .55 * c) * (1 + .22 * ruido(x * .32, 2, z * .32)) + .05 * ruido(x * 1.7, 1, z * 1.7) * Math.min(1, s * 6) - .12 + Math.min(.16, Math.max(0, (-4.1 - z) * .16)); };
function roble(s) {
  const r = azar(s), L = [pieza(cil(.05, .10, .62, 9), { c: [.20, .13, .08], p: [0, .30, 0] })];
  for (const [x, y, z, t] of [[0, .92, 0, .36], [-.28, .74, .08, .27], [.29, .76, -.04, .28], [.05, .70, .24, .25], [-.06, .74, -.25, .25]]) {
    const g = bola(t, 4), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), c = P.getZ(i), k = 1 + .34 * ruido(a * 11 + s, b * 11, c * 11); P.setXYZ(i, a * k, b * k * .84, c * k); } g.computeVertexNormals();
    const v = .8 + r() * .5; L.push(pieza(g, { c: [.24 * v, .36 * v, .11], p: [x, y, z] }));
  }
  return junta(L);
}
function pez() {
  const g = bola(.12, 3); g.scale(1.9, .75, .42); const L = [pieza(g, { c: [.55, .72, .86], m: 1 })];
  const c = new T.ConeGeometry(.10, .16, 4); L.push(pieza(c, { c: [.45, .62, .80], m: 1, p: [-.27, 0, 0], r: [0, 0, -Math.PI / 2], s: [1, 1, .22] }), pieza(bola(.018, 1), { c: [.03, .03, .06], p: [.15, .025, .042] })); return junta(L);
}
const NAVE = { lp: [.8, .9, 1.2], lc: [1.7, 1.15, .65] };
const hacerNave = (e, o = NAVE) => { const m = solido(nave(), o.lp, o.lc, .9); m.material.side = T.DoubleSide; m.scale.setScalar(e); return m; };
const estela = (n = 170) => new Particulas({ tipo: 'gota', n, semilla: 8, orden: 20, gen: r => ({ p: [-.5 + r() * 1.1, .02, (r() - .5) * .5], v: [-.5 - r() * 1.1, .25 + r() * .7, (r() - .5) * .6], t0: -r() * 1.4, vida: .5 + r() * .7, tam: .006 + r() * .012 }), arr: .8, grav: [0, -2.4, 0], bucle: 1.4, c0: [1.1, 1.1, 1.05], c1: [.3, .55, .65] });

const LUGARES = {
  robles: {
    luz: [1.5, 1.0, .6],
    fondo: () => mundo({ suelo: 'agua', horizonte: [.62, .40, .30], alto: [.10, .15, .34], piso: [.02, .09, .12], sube: .34, luz: [1.6, 1.0, .5], nubes: { c0: [.22, .17, .28], c1: [.95, .62, .42], k: .55, de: .46 }, disco: { p: [-.07, .13], c: [1.7, 1.05, .55], r: .020, halo: 6 }, lejos: 16, niebla: .05 }),
    arma(g) {
      const color = (x, y) => { const v = .85 + .3 * ruido(x, y * 3, 4), k = suave((y - .02) * 7); return [mezcla(.74, .30, k) * v, mezcla(.60, .33, k) * v, mezcla(.40, .13, k) * v]; };
      const t = solido([terreno(-17, 17, -16, -4, monte, color)], [-2, 4.5, -4], [3.4, 2.3, 1.2], 2.6); t.position.y = SU; g.add(t);
      const formas = [roble(1), roble(5), roble(9)], mat = materia([-1.4, 1.6, 1.2], [2.2, 1.5, .75], 1.5, .5); mat.transparent = true; mat.blending = T.NoBlending; const r = azar(21);
      const col = this.ancha ? 11 : 6;
      this.arboles = Array.from({ length: col * 3 }, (_, i) => { const m = malla(formas[i % 3], mat), c = i % col, f = Math.floor(i / col); m.renderOrder = 2; g.add(m); return { m, fin: [(c - (col - 1) / 2) * .78 + (f % 2) * .2, -5.4 - f * .85], ini: [(r() - .35) * (this.ancha ? 15 : 7), -11.5 - r() * 3.8], t0: f * .14 + r() * .16, giro: r() * TAU, e: .84 + r() * .22 }; });
    },
    cada(t, va, E) { for (const a of this.arboles) { const k = suave((va - a.t0) / .55), x = mezcla(a.ini[0], a.fin[0], k), z = mezcla(a.ini[1], a.fin[1], k), anda = k > 0 && k < 1 ? E.pulso : E.pulso * .25; a.m.position.set(x, SU + monte(x, z) - .04 + Math.abs(Math.sin(t * 7 + a.giro)) * .12 * anda, z); a.m.rotation.set(0, a.giro, Math.sin(t * 1.1 + a.giro) * .018 + Math.sin(t * 7 + a.giro) * .09 * anda); a.m.scale.setScalar(a.e); } },
  },
  pelea: {
    luz: [2.0, .95, .4],
    fondo: () => mundo({ suelo: 'piedra', horizonte: [.10, .09, .20], alto: [.010, .014, .05], piso: [.20, .15, .12], luz: [2.0, .85, .30], nubes: { c0: [.05, .02, .05], c1: [.34, .12, .10], k: .95, de: .34 }, despeja: true, lejos: 12, niebla: .09,
      // el cielo que canta Orfeo: primero las estrellas, después la luna y el camino del sol
      masCielo: `{vec2 e2=s*95.;vec2 i2=floor(e2);float h2=hash(i2+7.);vec2 f2=fract(e2)-.5-(vec2(hash(i2+3.),hash(i2+9.))-.5)*.6;c+=vec3(.9,.93,1.)*step(.93,h2)*exp(-dot(f2,f2)*70.)*(1.2+.8*sin(uT*2.+h2*900.))*uA*1.7*smoothstep(0.,.05,h);
        float ar=length(s-vec2(0.,-.12))-.27;c+=vec3(1.3,.75,.28)*(exp(-ar*ar*9000.)*.9+exp(-abs(ar)*34.)*.10)*smoothstep(.25,.7,uB);
        vec2 lu=s-vec2(.062,.115);float d1=length(lu),d2=length(lu-vec2(-.010,.006));c+=vec3(.85,.92,1.15)*(smoothstep(.0215,.0195,d1)*smoothstep(.0185,.0205,d2)*1.8+exp(-d1*26.)*.28)*smoothstep(.1,.45,uB);}` }),
    arma(g, E) {
      this.nave = hacerNave(2.0, { lp: [.5, .3, 1.0], lc: [2.0, 1.0, .45] }); this.nave.position.set(this.ancha ? -3.6 : -1.15, SU + .02, -4.8); this.nave.rotation.set(.09, .55, .05); g.add(this.nave);
      const color = (x, y) => { const v = .8 + .4 * ruido(x, y * 2, 4); return [.20 * v, .19 * v, .30 * v]; };
      const arena = solido([terreno(-9, 9, -12, 7.4, (x, z) => .05 * ruido(x * .8, 1, z * 1.1) + .022 * ruido(x * 4 + z, 3, z * 5) + .06, (x, y) => { const v = .75 + y * 2.2; return [.44 * v, .33 * v, .20 * v]; }, 100, 130)], [0, .9, -2.4], [3.2, 1.35, .5], 1.6, .4); arena.position.y = SU - .06; g.add(arena);
      this.montes = solido([terreno(-16, 16, -17, -11, (x, z) => 3.0 * Math.sin((z + 17) / 6 * Math.PI) ** 1.2 * (.55 + .45 * ruido(x * .42, 7, z * .3)) * (1 + .22 * ruido(x * 1.6, 3, z * 1.6)), color, 110, 24)], [4, 3, 6], [.5, .55, 1.0], .4); g.add(this.montes);
      this.leña = solido(Array.from({ length: 6 }, (_, i) => pieza(cil(.035, .05, .62, 7), { c: [.16, .09, .06], p: [Math.cos(i / 6 * TAU) * .12, .16, Math.sin(i / 6 * TAU) * .12], r: [Math.sin(i / 6 * TAU) * .8, 0, -Math.cos(i / 6 * TAU) * .8] })), [0, .3, .1], [3, 1.2, .4], 1.4); this.leña.position.set(0, SU, -2.6); g.add(this.leña);
      this.fuego = [-.10, .12, 0].map((x, i) => { const f = fuego(i === 2 ? [2.4, 1.25, .35] : [2.3, .60, .14], 1.15, 1.5); f.position.set(x, SU + .06, -2.6 + i * .02); f.renderOrder = 6 + i; g.add(f); return f; });
      this.halo = resplandor([1.8, .7, .22], 5); this.halo.position.set(0, SU + .4, -2.7); g.add(this.halo);
      this.brasas = new Particulas({ tipo: 'brasa', n: 120, semilla: 4, orden: 9, gen: r => ({ p: [(r() - .5) * .4, SU + .3, -2.6 + (r() - .5) * .3], v: [(r() - .5) * .35, .9 + r() * 1.1, 0], t0: -r() * 4, vida: 1.6 + r() * 2.4, tam: .010 + r() * .016 }), arr: .25, bucle: 4, turb: .8, c0: [3, 1.5, .5], c1: [1.4, .4, .12] }); g.add(this.brasas);
    },
    cada(t, va, E) {
      const furia = 1 - suave(va * 1.6), f = E.fondo.u; f.uA.value = suave(va * 2.4); f.uB.value = suave((va - .28) * 2.2); f.uG.value = .55 + furia * .5 + E.pulso * .25 + Math.sin(t * 9) * .06 * furia;
      this.fuego.forEach((q, i) => { const lado = i === 2 ? 0 : i ? 1 : -1, sal = furia * (.5 + .5 * Math.sin(t * (6 + i * 2.3))); q.scale.set(.8 + sal * .3, .62 + sal * .65 + E.pulso * .12, 1); q.position.x = lado * (.10 + furia * .20 + Math.sin(t * 5) * .06 * furia); q.material.uniforms.uK.value = .8 + .3 * furia; });
      this.halo.material.uniforms.uK.value = .45 + .35 * furia + E.pulso * .3; this.montes.position.y = SU - .1 - 3.4 * (1 - suave((va - .62) * 2.9)); this.montes.visible = va > .6;
    },
  },
  remos: {
    luz: [1.5, 1.3, 1.0],
    fondo: () => mundo({ suelo: 'agua', horizonte: [.52, .50, .46], alto: [.05, .17, .42], piso: [.01, .13, .20], sube: .24, luz: [1.2, 1.1, .8], nubes: { c0: [.26, .32, .48], c1: [.86, .72, .58], k: .6, de: .50 }, disco: { p: [.06, .15], c: [1.5, 1.1, .65], r: .018, halo: 11 }, lejos: 18, niebla: .04 }),
    arma(g) {
      const color = (x, y) => { const v = .8 + .4 * ruido(x, y * 2, 4); return [.24 * v, .30 * v, .30 * v]; };
      this.costa = solido([terreno(-15, 15, -20, -14, (x, z) => Math.max(-.1, 2.1 * Math.sin((z + 20) / 6 * Math.PI) * (.35 + .65 * ruido(x * .30 + 5, 7, z * .3)) * Math.max(0, 1 - (x / 15) ** 4)), color, 110, 20)], [3, 3, 3], [1.8, 1.5, 1.0], 1.2); this.costa.position.y = SU; g.add(this.costa);
      this.barco = new T.Group; this.nave = hacerNave(this.ancha ? 2.7 : 2.15); this.espuma = estela(); this.espuma.scale.setScalar(2.1); this.barco.add(this.nave, this.espuma); g.add(this.barco);
      const f = pez(), mat = materia([0, .5, 1], [1.4, 1.4, 1.3], 1, 1), r = azar(5); mat.transparent = true; mat.blending = T.NoBlending;
      this.peces = Array.from({ length: 13 }, (_, i) => { const m = malla(f, mat); m.renderOrder = 3; m.visible = false; g.add(m); return { m, x: ((i * .618) % 1 - .5) * (this.ancha ? 5.6 : 3.0) - .6, z: -1.2 - r() * 1.7, T: 1.5 + r() * 1.1, t0: r() * 3, e: .45 + r() * .75, alto: .45 + r() * .5 }; }); this.x = 0; this.v = 0;
    },
    cada(t, va, E, dt) {
      this.v += (E.pulso * .9 + .06 - this.v) * Math.min(1, dt * 3); this.costa.position.x = 3 - va * 6; const emp = this.v * .55;
      this.barco.position.set(-.1 + emp * .55, SU + .02 + Math.sin(t * 1.5) * .035, -3.6); this.nave.rotation.set(Math.sin(t * 1.3) * .04, .26, Math.sin(t * 1.7) * .035 + emp * .05); this.espuma.u.uK.value = .25 + Math.min(1, this.v) * .95;
      E.fondo.u.uG.value = .15 + E.pulso * .5;
      this.peces.forEach((p, i) => { const sale = suave((va - .60 - i * .016) * 9), k = ((t + p.t0) % (p.T * 1.7)) / p.T; p.m.visible = sale > 0 && k < 1; if (!p.m.visible) return; p.m.position.set(p.x + k * 1.0, SU - .16 + Math.sin(k * Math.PI) * p.alto * sale, p.z); p.m.rotation.set(0, 0, Math.cos(k * Math.PI) * .95); p.m.scale.setScalar(p.e); });
    },
  },
  sirenas: {
    luz: [1.1, .9, 1.6],
    fondo: () => mundo({ suelo: 'agua', horizonte: [.26, .13, .28], alto: [.022, .022, .11], piso: [.012, .05, .10], sube: .30, luz: [.7, .6, 1.5], estrellas: .05, nubes: { c0: [.10, .06, .18], c1: [.36, .18, .34], k: .7, de: .44 }, disco: { p: [-.09, .035], c: [1.5, .62, .42], r: .020, halo: 9 }, lejos: 16, niebla: .05 }),
    arma(g) {
      const color = (x, y) => { const v = .8 + .5 * ruido(x * 2, y * 2, 4), k = suave((y - .7) * 2) * .5; return [mezcla(.27, .20, k) * v, mezcla(.23, .30, k) * v, mezcla(.34, .20, k) * v]; };
      const pico = (x, z, a, b, r, h) => { const d = Math.hypot((x - a) / r, (z - b) / r); return h * Math.max(0, 1 - d) ** .75; };
      this.isla = solido([terreno(-3.2, 3.2, -2.2, 2.2, (x, z) => { const q = 1 + .35 * ruido(x * 1.3, 2, z * 1.3); return -.25 + Math.max(pico(x, z, -.9, 0, 1.5, 2.0), pico(x, z, .7, -.3, 1.7, 2.7), pico(x, z, 2.0, .3, 1.1, 1.4), pico(x, z, -2.1, .4, 1.0, 1.0)) * q + .10 * ruido(x * 4, 1, z * 4); }, color, 100, 70)], [0, 2.6, 2.0], [1.5, 1.0, 2.2], 1.8); g.add(this.isla);
      this.voces = [[-.9, 2.05, .4, [1.5, .75, 1.7]], [.7, 2.75, .1, [.75, 1.35, 1.8]], [2.0, 1.55, .6, [1.7, .85, 1.15]]].map(([x, y, z, c], i) => { const q = resplandor(c, 1.9); q.renderOrder = 7; this.isla.add(q); q.position.set(x, y, z); return { q, y, i }; });
      // el canto: hilos de luz que salen de las rocas hacia el barco
      this.canto = new Particulas({ tipo: 'polvo', n: 260, semilla: 6, orden: 8, gen: (r, q, i) => { const s = i % 3; return { p: [[-.9, .7, 2.0][s] + (r() - .5) * .2, [2.05, 2.75, 1.55][s] + (r() - .5) * .2, .4], v: [-.55 - r() * .5, -.05 - r() * .30, .75 + r() * .5], t0: -r() * 6, vida: 3.2 + r() * 2.6, tam: .018 + r() * .032 }; }, arr: .05, bucle: 6, turb: 1.1, c0: [1.5, .8, 1.7], c1: [.6, 1.2, 1.8] }); this.isla.add(this.canto);
      this.barco = new T.Group; this.nave = hacerNave(this.ancha ? 2.1 : 1.75, { lp: [-.6, .8, 1.2], lc: [1.8, 1.0, .7] }); this.espuma = estela(); this.espuma.scale.setScalar(1.7); this.barco.add(this.nave, this.espuma); g.add(this.barco);
      this.viento = new Particulas({ tipo: 'polvo', n: 90, semilla: 3, orden: 9, gen: r => ({ p: [-6 + r() * 9, SU + .3 + r() * 3.2, -5 + r() * 3], v: [2.6 + r() * 1.5, .05, 0], t0: -r() * 3, vida: 1.4 + r() * 1.4, tam: .006 + r() * .010 }), arr: .02, bucle: 3, turb: .5, c0: [1.2, 1, .8], c1: [.8, .9, 1.3] }); g.add(this.viento);
    },
    cada(t, va, E) {
      const k = 1 - .72 * suave(va), an = this.ancha; this.isla.position.set(mezcla(an ? 3.0 : 1.15, an ? -3.4 : -1.5, suave(va)), SU, -8.4); this.isla.scale.setScalar(an ? 1.25 : 1);
      for (const { q, y, i } of this.voces) { q.position.y = y + Math.sin(t * 1.3 + i * 2) * .10; q.material.uniforms.uK.value = k * (1 + .35 * Math.sin(t * 2.1 + i * 2.2)) * 1.1; }
      this.canto.u.uK.value = k * 1.1; this.viento.u.uK.value = suave((va - .6) * 4); const x = mezcla(an ? -1.6 : -.55, an ? 1.6 : .40, va);
      this.barco.position.set(x, SU + .02 + Math.sin(t * 1.5) * .04, -3.9); this.nave.rotation.set(Math.sin(t * 1.3) * .05, .30, Math.sin(t * 1.7) * .04); this.espuma.u.uK.value = .25 + va * .7; E.fondo.u.uG.value = .12 + E.pulso * .6;
    },
  },
  // la columna y su lugar son interpretación artística: la fuente habla solo de una inscripción
  sicilo: {
    luz: [1.7, 1.1, .7],
    fondo: () => mundo({ suelo: 'agua', horizonte: [.72, .42, .30], alto: [.09, .13, .36], piso: [.02, .10, .16], sube: .32, luz: [1.7, 1.0, .5], nubes: { c0: [.24, .17, .30], c1: [1.0, .62, .44], k: .6, de: .48 }, disco: { p: [.09, .07], c: [1.8, 1.05, .5], r: .024, halo: 7 }, lejos: 16, niebla: .04 }),
    arma(g) {
      const color = (x, y) => { const v = .8 + .35 * ruido(x * 2, y * 3, 4); return [.52 * v, .43 * v, .30 * v]; }, z = -4.2, e = this.ancha ? 1.25 : 1;
      this.tinta = [0, 1, 2, 3].map(() => new T.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }));
      const costa = solido([terreno(-9, 9, -6.4, 2, (x, q) => .10 + .10 * ruido(x * .7, 2, q * .8) - .4 * suave((-q - 4.9) / 1.5), color, 90, 50)], [2, 3, -2], [2.6, 1.6, .9], 1.6); costa.position.y = SU - .08; g.add(costa);
      const col = solido([pieza(cil(.50, .56, 2.7, 40), { c: MARFIL, p: [0, 1.5, 0] }), pieza(cil(.66, .72, .16, 40), { c: MARFIL, p: [0, .16, 0] }), pieza(cil(.60, .52, .14, 40), { c: MARFIL, p: [0, 2.9, 0] })], [2.2, 3.2, -1.5], [2.8, 1.9, 1.1], 1.5, 1.4);
      col.position.set(0, SU, z); col.scale.setScalar(e); g.add(col);
      // cada renglón es una tirita curva pegada a la columna, cortada en letras de luz
      this.renglones = [7, 9, 10, 10].map((letras, i) => {
        const partes = Array.from({ length: letras }, (_, k) => { const a = (k - (letras - 1) / 2) * .165, R = .56; return new T.PlaneGeometry(.052, .13).rotateY(a).translate(Math.sin(a) * R, 0, Math.cos(a) * R); });
        const h = new T.Group; partes.forEach(q => h.add(new T.Mesh(q, this.tinta[i])));
        h.scale.setScalar(e); h.position.set(0, SU + (2.3 - i * .42) * e, z); h.traverse(o => { o.renderOrder = 7; }); g.add(h); return h;
      });
      this.polvo = new Particulas({ tipo: 'polvo', n: 90, semilla: 5, orden: 9, gen: r => ({ p: [(r() - .5) * 2.4, SU + .4 + r() * 2.6, z + .7], v: [(r() - .5) * .3, .16 + r() * .3, .1], t0: -r() * 5, vida: 2.5 + r() * 2.5, tam: .008 + r() * .014 }), arr: .05, bucle: 5, turb: .6, c0: [1.8, 1.2, .5], c1: [1.2, .7, .3] }); g.add(this.polvo);
    },
    cada(t, va, E) {
      this.tinta.forEach((m, i) => { m.opacity = .10 + suave(va * 4 - i) * (.62 + E.pulso * .28 + .06 * Math.sin(t * 2 + i)); });
      this.polvo.u.uK.value = .2 + va * .8 + E.pulso * .4; E.fondo.u.uG.value = .15 + E.pulso * .5;
    },
  },
};

class Escena extends Base {
  constructor(M) {
    super(M); Object.assign(this.s, { ctrl: 0, camY: OJO, miraY: OJO, vin: .62, brillo: .55, luz: .5 }); this.luzD = [-.3, .5, .8]; this.va = this.meta = 0; this.pulso = 0; this.velo = 1; this.activa = true;
    this.lira = solido([pieza(caja(.01, .01, .01), {})], [0, 0, 2.2], [1.5, 1.15, .7], .7); this.lira.visible = false; this.lira.renderOrder = 12; this.lira.material.uniforms.uLuna.value = .45; this.lira.onBeforeRender = r => { r.state.buffers.depth.setMask(true); r.clearDepth(); }; /* va delante de todo, aunque el lugar llegue hasta la cámara */ this.esc.add(this.lira);
  }
  alMedir() { const { M } = this, cy = M.vertical ? .33 : .40; this.cy = cy; M.cam.setViewOffset(M.w, M.h, 0, (.5 - cy) * M.h, M.w, M.h); if (this.cajaLira) this.acomoda(this.cajaLira); }
  // de un punto de la pantalla al plano de la lira
  punto(x, y) { const { M } = this; return [(x / M.w - .5) * M.anchoVista, OJO - (y / M.h - this.cy) * M.altoVista]; }
  acomoda(c) {
    this.cajaLira = c; const [x0, y0] = this.punto(c.x0, c.y0), [x1, y1] = this.punto(c.x1, c.y1), clave = [x0, y0, x1, y1, c.n].map(v => v.toFixed(3)).join(); if (clave === this.clave) return; this.clave = clave;
    this.lira.geometry.dispose(); this.lira.geometry = formaLira({ x0, x1, y0: y0 - y1 + 1, y1: 1, n: c.n }); this.lira.position.y = y1 - 1; this.lira.visible = true; this.lira.material.uniforms.uLp.value.set((x0 + x1) / 2, (y0 - y1) * .6 + 1, 1.8);
  }
  lugar(id) {
    const ancha = !this.M.vertical; if (this.id === id && this.sitio.ancha === ancha) { this.va = this.meta = 0; return; }
    if (this.grupo) { this.esc.remove(this.grupo, this.fondo); this.grupo.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.fondo.geometry.dispose(); this.fondo.material.dispose(); }
    this.id = id; this.sitio = Object.assign(Object.create(LUGARES[id]), { ancha }); this.fondo = this.sitio.fondo(); this.grupo = new T.Group; this.sitio.arma(this.grupo, this); this.esc.add(this.fondo, this.grupo);
    this.luzC = this.sitio.luz; this.lira.material.uniforms.uLc.value.set(...this.sitio.luz.map((x, i) => x * [3.4, 2.7, 1.5][i])); this.va = this.meta = 0; this.velo = 0;
  }
  cada(t) {
    const dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))); this.tA = t; if (!this.sitio) return;
    this.va += (this.meta - this.va) * (1 - Math.exp(-dt * 1.6)); this.pulso *= Math.exp(-dt * 2.6); this.velo = Math.min(1, this.velo + dt * 1.6); this.s.expo = suave(this.velo) * (1 + this.pulso * .05); if (this.M.reducido) this.pulso *= .5;
    this.sitio.cada(t, this.va, this, dt); this.fondo.prepara(this.M);
  }
}

export async function abrirLira(lienzo) {
  const v = await vivir(lienzo, M => new Escena(M)), { E } = v;
  return {
    alCortarse: v.alCortarse,
    lugar(id) { E.lugar(id); },
    // dónde quedaron las cuerdas en la pantalla: { x0, x1, y0, y1, n }
    marco(c) { E.acomoda(c); },
    avance(x) { E.meta = x; },
    nota() { E.pulso = Math.min(1, E.pulso + .45); },
    festeja() { E.pulso = 1; },
    prueba: v,
  };
}
