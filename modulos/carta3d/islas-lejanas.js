/* Las islas del segundo grupo de la portada. Cada una se arma igual que las de
   portada.js: piezas fijas (L), la luz del lugar y lo que se mueve. Acá también
   está el andamio que llevan las que todavía se están construyendo. */
import { T } from './motor.js';
import { caja, cil, toro, bola, pieza, mueve, junta, isla, columna, cipres, escalones, resplandor, rayo, fuego } from './formas.js';

const TAU = Math.PI * 2, ORO = [1, .70, .30], BRONCE = [.80, .50, .28], MARMOL = [.74, .70, .68], MADERA = [.34, .21, .12], ARENA = [.62, .47, .30], VOLCAN = [.36, .31, .34];
const veces = (n, f) => Array.from({ length: n }, (_, i) => f(i, n)).flat(), por = (a, k) => a.map(x => x * k);
const cono = (r, h, n = 16) => new T.ConeGeometry(r, h, n), torno = (P, n = 32) => new T.LatheGeometry(P.map(p => new T.Vector2(...p)), n);
const tubo = (P, r, n = 32) => new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p))), n, r, 8);
// un palo de un punto a otro
const palo = (a, b, r, o) => { const u = new T.Vector3(...a), v = new T.Vector3(...b), d = v.clone().sub(u), q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())); u.add(v).multiplyScalar(.5); return pieza(cil(r, r, d.length(), 7), { ...o, p: u.toArray(), r: [q.x, q.y, q.z] }); };

export const ISLAS_LEJANAS = {
  // El cruce de caminos: el pilar de Hécate con sus tres antorchas y un camino para cada lado
  encrucijada() {
    const L = [isla({ semilla: 23, hondo: 1.6 }), ...escalones(3, .34, .05)];
    L.push(...veces(3, i => { const a = i * TAU / 3 + Math.PI / 6; return veces(5, j => { const r = .40 + j * .125; return [pieza(cil(.085, .095, .03, 7), { c: por(MARMOL, .85 - j * .05), p: [Math.cos(a + (j % 2 - .5) * .09) * r, .025 - .03 * (j / 4) ** 3, Math.sin(a + (j % 2 - .5) * .09) * r], r: [0, j * 1.7 + i, 0], s: [1.15, 1, .95] })]; }); }));
    L.push(pieza(cil(.13, .165, .62, 3), { c: MARMOL, p: [0, .46, 0], r: [0, Math.PI, 0] }), pieza(cil(.20, .15, .06, 3), { c: MARMOL, p: [0, .80, 0], r: [0, Math.PI, 0] }));
    L.push(...veces(3, i => { const a = i * TAU / 3 + Math.PI / 6 + Math.PI / 3, x = Math.cos(a), z = Math.sin(a); return [pieza(bola(.062, 3), { c: MARMOL, p: [x * .062, .905, z * .062], s: [1, 1.2, 1] }), pieza(cil(.030, .115, .30, 10), { c: por(MARMOL, .92), p: [x * .075, .70, z * .075] }), pieza(cono(.013, .06, 6), { c: ORO, m: 1, p: [x * .075, 1.0, z * .075] })]; }), pieza(toro(.085, .012, 24), { c: ORO, m: 1, p: [0, .955, 0], r: [Math.PI / 2, 0, 0] }));
    const T3 = veces(3, i => { const a = i * TAU / 3 + Math.PI / 6 + Math.PI / 3; return [[Math.cos(a) * .52, Math.sin(a) * .52]]; }), F = [];
    for (const [x, z] of T3) { L.push(palo([x, 0, z], [x, .46, z], .018, { c: MADERA }), pieza(cil(.045, .022, .08, 10), { c: BRONCE, m: 1, p: [x, .48, z] })); const f = fuego([2.6, 1.0, .32], .20, .34); f.position.set(x, .49, z); F.push(f); }
    L.push(...cipres(.62, -.70, -.42, 0, 11), ...cipres(.50, .74, -.36, 0, 12), pieza(bola(.07, 1), { c: VOLCAN, p: [-.28, .03, .72] }));
    return { L, luz: [0, .62, .34], color: [1.9, 1.05, .62], vivo: F, mueve(t, k) { F.forEach((f, i) => { f.material.uniforms.uK.value = .45 + .6 * k + .09 * Math.sin(t * 8 + i * 2); }); } };
  },
  // Lo que quedó bajo tierra: una excavación con un ánfora de oro a medio salir
  reliquias() {
    const L = [isla({ semilla: 27, hondo: 1.5, pasto: [.24, .20, .13] })], perfil = [[0, 0], [.07, .01], [.085, .03], [.17, .20], [.19, .32], [.16, .42], [.075, .50], [.065, .60], [.10, .64], [.09, .655], [.055, .61], [0, .60]];
    L.push(...veces(11, i => { const a = -.55 + i / 10 * (Math.PI + 1.1), q = [.12, .17, .10][i % 3]; return [pieza(caja(.20, q, .13), { c: por(MARMOL, .62 + .07 * (i % 4)), p: [Math.cos(a) * .52, q / 2 - .02, -Math.sin(a) * .46], r: [.04 * (i % 3), a + Math.PI / 2, .05 * (i % 2)] })]; }));
    L.push(...mueve([pieza(torno(perfil), { c: ORO, m: 1 }), ...[-1, 1].map(s => pieza(tubo([[s * .07, .56, 0], [s * .19, .57, 0], [s * .23, .46, 0], [s * .165, .35, 0]], .016), { c: ORO, m: 1 })), ...[.20, .31].map(y => pieza(toro(y === .20 ? .172 : .19, .010), { c: BRONCE, m: 1, p: [0, y, 0], r: [Math.PI / 2, 0, 0] }))], { p: [-.05, -.03, .02], r: [.10, .3, -.20], s: 1.28 }));
    L.push(...mueve([pieza(cil(.20, .20, .02, 36), { c: BRONCE, m: 1 }), pieza(toro(.19, .016), { c: ORO, m: 1, r: [Math.PI / 2, 0, 0] }), pieza(bola(.06, 2), { c: ORO, m: 1, p: [0, .01, 0], s: [1, .55, 1] })], { p: [.36, .13, .34], r: [1.05, 0, -.35] }));
    L.push(...mueve(columna(.62, .075, { rota: .62 }), { p: [-.62, -.02, -.30] }), ...mueve(columna(.40, .075), { p: [.50, .06, -.50], r: [0, .4, 1.45] }), pieza(caja(.05, .02, .62), { c: MADERA, p: [-.46, .10, .56], r: [.10, .9, 0] }), palo([.12, .02, .68], [.32, .30, .74], .011, { c: MADERA }), pieza(caja(.10, .012, .05), { c: [.62, .66, .76], m: 1, p: [.11, .02, .68], r: [0, .3, .5] }));
    const s = resplandor([2.2, 1.45, .55], 1.5), h = rayo([1.5, 1.05, .45], .8, 1.9); s.position.set(0, .42, 0); h.position.y = .1;
    return { L, luz: [.12, .78, .42], color: [2.0, 1.35, .55], vivo: [s, h], brasas: { p: [0, .2, .1], c0: [2.2, 1.5, .6], c1: [1.4, .9, .5], alto: 1 }, mueve(t, k) { s.material.uniforms.uK.value = .10 + .30 * k + .05 * Math.sin(t * 1.4); h.material.uniforms.uK.value = .05 + .20 * k; } };
  },
  // La sala de las dos verdades: la balanza con el corazón de un lado y la pluma del otro
  balanza() {
    const L = [isla({ semilla: 31, hondo: 1.4, pasto: [.46, .34, .19], piedra: [.36, .28, .28] }), ...escalones(3, 0, .055, { w: .56, d: .56, c: ARENA })];
    L.push(...veces(2, i => { const s = i * 2 - 1; return [pieza(new T.CylinderGeometry(.055, .095, .92, 4), { c: ARENA, p: [s * .74, .44, -.34], r: [0, Math.PI / 4, 0] }), pieza(new T.ConeGeometry(.056, .11, 4), { c: ORO, m: 1, p: [s * .74, .955, -.34], r: [0, Math.PI / 4, 0] })]; }));
    L.push(pieza(new T.ConeGeometry(.36, .42, 4), { c: ARENA, p: [-.34, .19, -.70], r: [0, .7, 0] }), pieza(new T.ConeGeometry(.22, .26, 4), { c: por(ARENA, .9), p: [.24, .11, -.80], r: [0, .7, 0] }));
    L.push(pieza(cil(.09, .13, .08, 24), { c: ORO, m: 1, p: [0, .20, 0] }), pieza(cil(.026, .036, .92, 16), { c: ORO, m: 1, p: [0, .66, 0] }), pieza(bola(.062, 3), { c: ORO, m: 1, p: [0, 1.15, 0] }), pieza(torno([[.0, .02], [.05, .03], [.075, .11], [.055, .13]]), { c: ORO, m: 1, p: [0, .98, 0] }));
    // el brazo y los platos cuelgan de un mismo punto, y se inclinan apenas
    const plato = (x, que) => [...veces(3, i => { const a = i * TAU / 3 + .5; return [palo([x, 0, 0], [x + Math.cos(a) * .165, -.40, Math.sin(a) * .165], .005, { c: ORO, m: 1 })]; }), pieza(torno([[0, -.045], [.10, -.035], [.175, .0], [.182, .008], [.17, .004], [0, -.035]]), { c: ORO, m: 1, p: [x, -.40, 0] }), ...que];
    const pluma = [pieza(tubo([[0, -.02, 0], [.012, .14, 0], [.05, .30, 0]], .006, 12), { c: [1, .95, .85], e: .5 }), pieza(bola(1, 3), { c: [.75, 1.6, 1.5], e: .75, p: [.03, .17, 0], r: [0, 0, -.16], s: [.055, .155, .012] })];
    const corazon = [pieza(bola(.055, 3), { c: [1.25, .25, .22], e: .5, p: [-.032, .055, 0] }), pieza(bola(.055, 3), { c: [1.25, .25, .22], e: .5, p: [.032, .055, 0] }), pieza(cono(.080, .12, 20), { c: [1.25, .25, .22], e: .5, p: [0, -.012, 0], r: [Math.PI, 0, 0], s: [1, 1, .72] })];
    const brazo = junta([pieza(cil(.017, .017, 1.06, 12), { c: ORO, m: 1, r: [0, 0, Math.PI / 2] }), ...[-1, 1].map(s => pieza(bola(.030, 2), { c: ORO, m: 1, p: [s * .53, 0, 0] })), ...plato(-.53, mueve(corazon, { p: [-.53, -.33, 0], s: 1.15 })), ...plato(.53, mueve(pluma, { p: [.51, -.40, 0], s: 1.1 }))]);
    const s = resplandor([.75, 1.7, 1.5], 1.3); s.position.set(.5, .66, .2);
    return { L, luz: [.10, .84, .50], color: [1.75, 1.45, .75], vivo: [s], aros: [{ g: brazo }], y: 1.06, mueve(t, k, [b]) { b.rotation.set(0, 0, Math.sin(t * .7) * .055); s.material.uniforms.uK.value = .08 + .28 * k; } };
  },
  // El puente de piedras que los vanaras tendieron sobre el mar
  puente() {
    const L = [isla({ semilla: 35, hondo: 1.3, hoyo: 1, pasto: [.16, .24, .12] }), pieza(cil(.90, .90, .02, 64), { c: [.02, .12, .17], m: 2, p: [0, -.035, 0] })], ROSA = [.62, .44, .38];
    const cam = q => [-.74 + q * 1.42, .03 + Math.sin(q * Math.PI) * .13, .34 - q * .62 + Math.sin(q * Math.PI) * .10];
    L.push(...mueve([isla({ semilla: 41, hondo: .22, detalle: 8, pasto: [.14, .24, .11] })], { p: [.62, .03, -.36], s: [.34, .42, .32] }), ...mueve([isla({ semilla: 44, hondo: .22, detalle: 8, pasto: [.30, .26, .16] })], { p: [-.70, .02, .36], s: [.26, .34, .24] }));
    L.push(...veces(13, i => { const q = i / 12, [x, y, z] = cam(q), g = .055 + .02 * ((i * 7) % 3); return [pieza(caja(.135, g, .24), { c: por(ROSA, .82 + .10 * ((i * 5) % 4)), p: [x, y, z], r: [0, .42 + .05 * (i % 3 - 1), .42 * Math.cos(q * Math.PI) * .35] }), ...(i % 3 === 1 ? [pieza(cil(.05, .065, .22, 8), { c: por(ROSA, .72), p: [x, y - .13, z] })] : [])]; }));
    // Lanka al fondo: torres con cúpula de oro
    L.push(...[[.62, .0, -.46, .40], [.75, .0, -.30, .27], [.50, .0, -.30, .24]].flatMap(([x, y, z, h]) => [pieza(cil(.050, .062, h, 12), { c: [.70, .56, .44], p: [x, .05 + h / 2, z] }), pieza(torno([[0, .15], [.012, .12], [.045, .075], [.066, .03], [.054, 0], [0, 0]], 20), { c: ORO, m: 1, p: [x, .05 + h, z] }), pieza(caja(.022, .05, .012), { c: [2.4, 1.3, .45], e: 1.4, p: [x, .05 + h * .62, z + .052] })]));
    // dos palmeras en la orilla de donde salen
    L.push(...[[-.76, .30, .44, .10], [-.62, .46, .34, -.14]].flatMap(([x, z, h, d], j) => [pieza(tubo([[x, .02, z], [x + d * .4, h * .55, z], [x + d, h, z]], .015, 12), { c: MADERA }), ...veces(7, i => { const a = i * TAU / 7 + j; return [pieza(bola(1, 1), { c: [.09, .22, .10], p: [x + d + Math.cos(a) * .085, h - .015, z + Math.sin(a) * .085], r: [0, -a, -.42], s: [.105, .010, .026] })]; })]));
    // las piedras que todavía flotan
    const sueltas = [[.02, .60, .10], [-.30, .74, .075], [.34, .50, .07]].map(([x, z, s], i) => ({ g: junta([pieza(caja(s * 1.6, s * .7, s * 1.2), { c: por(ROSA, .9 + i * .1), r: [0, i, .06] })]), x, z }));
    const s = resplandor([2.2, 1.3, .55], 1.2); s.position.set(.62, .42, -.30);
    return { L, luz: [.34, .66, .16], color: [2.0, 1.15, .75], vivo: [s], aros: sueltas, y: 0, mueve(t, k, P) { P.forEach((m, i) => { m.position.set(sueltas[i].x, -.012 + Math.sin(t * .9 + i * 2) * .012, sueltas[i].z); m.rotation.set(Math.sin(t * .7 + i) * .06, i, Math.sin(t * .8 + i * 3) * .06); }); s.material.uniforms.uK.value = .14 + .40 * k; } };
  },
  // La mesa del duelo: el sol de un lado, la luna del otro y dos cartas que se miden en el aire
  duelo() {
    const PLATA = [.72, .80, .95], L = [isla({ semilla: 53, hondo: 1.5, pasto: [.17, .19, .20] }), ...escalones(3, .60, .055)], oro = { c: ORO, m: 1 }, plata = { c: PLATA, m: 1 };
    // `g`: el grosor. La luna se recorta de un círculo con otro corrido
    const luna = (r, g, o) => { const s = new T.Shape(), a = .5; s.absarc(0, 0, r, a, TAU - a, false); s.absarc(r * .35, 0, r * .713, TAU - .737, .737, true); return pieza(new T.ExtrudeGeometry(s, { depth: g, bevelEnabled: false, curveSegments: 40 }), o); };
    const sol = (r, g, o) => [pieza(cil(r * .56, r * .56, g, 32), { ...o, r: [Math.PI / 2, 0, 0], p: [0, 0, g / 2] }), ...veces(12, i => { const a = i * TAU / 12, q = i % 2 ? .82 : 1; return [pieza(new T.ConeGeometry(r * .13, r * .40 * q, 4), { ...o, r: [0, 0, a - Math.PI / 2], p: [Math.cos(a) * r * (.60 + .20 * q), Math.sin(a) * r * (.60 + .20 * q), g / 2] })]; })];
    // la mesa: un aro mitad de oro y mitad de plata
    L.push(...[[0, oro], [Math.PI, plata]].map(([a, o]) => pieza(new T.TorusGeometry(.43, .018, 8, 40, Math.PI), { ...o, r: [Math.PI / 2, 0, a + Math.PI / 2], p: [0, .168, 0] })), pieza(cil(.12, .15, .05, 32), { c: por(MARMOL, .85), p: [0, .19, 0] }), pieza(toro(.12, .012), { ...oro, r: [Math.PI / 2, 0, 0], p: [0, .215, 0] }));
    // dos columnas, cada una con su astro
    L.push(...mueve(columna(.50, .068), { p: [-.76, -.03, -.12] }), ...mueve(columna(.50, .068), { p: [.76, -.03, -.12] }));
    L.push(...mueve(sol(.19, .04, { c: [2.0, 1.15, .36], e: .7 }), { p: [-.76, .82, -.12], r: [0, .12, 0] }), pieza(cil(.02, .035, .08, 12), { ...oro, p: [-.76, .64, -.10] }), ...mueve([luna(.17, .045, { c: [1.0, 1.25, 1.9], e: .7 })], { p: [.76, .82, -.12], r: [0, -.12, 0] }), pieza(cil(.02, .035, .08, 12), { ...plata, p: [.76, .64, -.10] }));
    L.push(...cipres(.46, -.34, -.74, 0, 14), ...cipres(.40, .36, -.76, 0, 15), pieza(bola(.07, 1), { c: VOLCAN, p: [.60, .02, .52], s: [1, .7, 1] }));
    const carta = (tela, marco, dibujo) => junta([pieza(caja(.40, .58, .022), marco), pieza(caja(.35, .53, .030), { c: tela, e: .22 }), ...[-1, 1].flatMap(s => mueve(dibujo(), { p: [0, 0, .015], r: [0, s < 0 ? Math.PI : 0, 0] }))]);
    const C = [{ g: carta([.46, .10, .10], oro, () => sol(.135, .012, { c: [2.4, 1.35, .40], e: 1.2 })) }, { g: carta([.08, .13, .42], plata, () => [luna(.115, .012, { c: [1.2, 1.6, 2.5], e: 1.2 })]) }];
    const s = resplandor([1.7, 1.35, 1.6], 1.5); s.position.y = .66;
    return { L, luz: [0, .66, .22], color: [1.6, 1.25, 1.35], vivo: [s], aros: C, y: .66, mueve(t, k, P) {
      // se acercan despacio, casi se tocan y vuelven
      const q = .5 + .5 * Math.sin(t * .9), z = q * q * (3 - 2 * q); P.forEach((m, i) => { const l = i * 2 - 1; m.position.set(l * (.335 - .10 * z), Math.sin(t * 1.1 + i * 2) * .018, 0); m.rotation.set(0, -l * (.30 + .22 * z), l * (.10 + .10 * z)); });
      s.material.uniforms.uK.value = .06 + (.12 + .30 * z) * k; } };
  },
  // La entrada al Mictlán: un templo escalonado con la puerta encendida y flores de cempasúchil
  mictlan() {
    const L = [isla({ semilla: 47, hondo: 1.75, pasto: [.20, .17, .20], piedra: [.27, .23, .29] })], h = .135, n = 5, NARANJA = [1.35, .52, .08];
    L.push(...veces(n, i => { const w = 1.10 - i * .185, y = i * h; return [pieza(caja(w, h * .80, w), { c: por(VOLCAN, 1.25), p: [0, y + h * .40, -.12] }), pieza(caja(w + .045, h * .22, w + .045), { c: por(VOLCAN, 1.6), p: [0, y + h * .90, -.12] })]; }));
    L.push(...veces(12, i => [pieza(caja(.25, .058, .052), { c: por(VOLCAN, 1.75), p: [0, .028 + i * .0565, .52 - i * .041] })]), ...[-1, 1].map(s => pieza(caja(.050, .07, .83), { c: [.56, .20, .15], p: [s * .155, .385, .285], r: [.945, 0, 0] })));
    const y = n * h; L.push(pieza(caja(.34, .20, .27), { c: por(VOLCAN, 1.5), p: [0, y + .10, -.14] }), pieza(caja(.39, .045, .32), { c: [.56, .20, .15], p: [0, y + .215, -.14] }), pieza(caja(.26, .09, .20), { c: por(VOLCAN, 1.5), p: [0, y + .28, -.14] }), ...veces(5, i => [pieza(caja(.035, .06, .035), { c: [.56, .20, .15], p: [-.12 + i * .06, y + .35, -.05] })]), pieza(caja(.12, .15, .02), { c: [2.6, 1.0, .25], e: 1.6, p: [0, y + .075, .0] }));
    // el sendero de flores y los braseros
    L.push(...veces(26, i => { const q = (i % 13) / 12, s = i < 13 ? -1 : 1, a = s * (.24 + q * .10); return [pieza(bola(.028 + .010 * ((i * 5) % 3), 1), { c: por(NARANJA, .8 + .2 * (i % 3)), e: .35, p: [a + .03 * Math.sin(i * 9), .02, .50 + q * .34] })]; }));
    const F = [-1, 1].map(s => { L.push(pieza(cil(.075, .045, .11, 12), { c: por(VOLCAN, 1.3), p: [s * .46, .055, .58] })); const f = fuego([2.6, .85, .25], .20, .34); f.position.set(s * .46, .10, .58); return f; }), r = resplandor([2.6, 1.0, .30], 1.2); r.position.set(0, y + .10, .06);
    // el perro bermejo, sentado al pie de la escalera
    const P = [.72, .30, .13]; L.push(...mueve([pieza(bola(.07, 2), { c: P, p: [0, .075, 0], s: [.85, 1.15, 1] }), pieza(bola(.055, 2), { c: P, p: [0, .15, .035], s: [.8, 1.3, .8] }), pieza(bola(.045, 2), { c: P, p: [0, .225, .055] }), pieza(cono(.022, .06, 8), { c: P, p: [0, .215, .105], r: [Math.PI / 2, 0, 0] }), ...[-1, 1].flatMap(s => [pieza(cono(.016, .05, 6), { c: P, p: [s * .025, .275, .04] }), pieza(cil(.012, .014, .11, 7), { c: P, p: [s * .03, .055, .07] })])], { p: [.30, .01, .74], r: [0, -.5, 0], s: 1.15 }));
    return { L, luz: [0, .60, .62], color: [2.1, .95, .55], vivo: [...F, r], brasas: { p: [0, .12, .60], c0: [2.6, 1.1, .25], c1: [1.8, .5, .2], alto: 1 }, mueve(t, k) { F.forEach((f, i) => { f.material.uniforms.uK.value = .4 + .55 * k + .09 * Math.sin(t * 9 + i * 2); }); r.material.uniforms.uK.value = .20 + .45 * k; } };
  },
};

// Una isla en construcción: andamio de madera, sogas y piedras talladas a un costado
export function andamio() {
  const o = { c: MADERA }, L = [], X = [-.02, .36, .74], Z = [.40, .66], A = .98;
  for (const x of X) for (const z of Z) L.push(palo([x, -.04, z], [x, A, z], .017, o));
  for (const y of [.34, .68]) { for (const z of Z) L.push(palo([X[0] - .06, y, z], [X[2] + .06, y, z], .013, o)); L.push(...veces(4, i => [pieza(caja(.80, .014, .055), { c: por(MADERA, 1.25 + .15 * (i % 2)), p: [.36, y + .02, .435 + i * .064], r: [0, .01 * (i % 2), 0] })])); }
  L.push(palo([X[0], 0, .67], [X[1], .66, .67], .011, o), palo([X[2], .34, .67], [X[1], .98, .67], .011, o), palo([X[0], .96, Z[1]], [X[2], .96, Z[1]], .013, o));
  L.push(...[-.045, .045].map(d => palo([.56 + d, 0, .84], [.56 + d, .74, .68], .010, o)), ...veces(8, i => { const q = (i + .6) / 8.4; return [palo([.515, q * .74, .84 - q * .16], [.605, q * .74, .84 - q * .16], .008, o)]; }));
  L.push(...[[-.36, .055, .66, .3], [-.20, .055, .74, -.2], [-.28, .165, .70, .1]].map(([x, y, z, r]) => pieza(caja(.15, .11, .12), { c: por(MARMOL, .9), p: [x, y, z], r: [0, r, 0] })));
  return L;
}
