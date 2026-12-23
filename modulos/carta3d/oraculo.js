/* El Oráculo de Delfos: la cámara del templo, con el trípode encendido, el vapor
   que sale de la grieta y, adelante, el sobre, las cartas cerradas, los hilos y el
   telar. Todo se dibuja donde el módulo deja lugar para eso, y las cartas nunca
   saben a quién tapan.
   Si no hay 3D, abrirCamara rechaza y quedan las imágenes fijas. */
import { T, G } from './motor.js';
import { Base, vivir, gsap } from './base.js';
import { Cerrada, AN, AL } from './carta.js';
import { Particulas, Humo, Halo, Fondo } from './efectos.js';
import { Sobre, Hilo, Tapiz, cerrado, rasga, SALE, FIN, PL } from './sobre.js';
import { Relevo, quita, mallaLugar } from './islas-listas.js';
import { caja, cil, toro, bola, pieza, mueve, junta, columna, escalones, materialPiedra, malla, resplandor, rayo, fuego } from './formas.js';

const TAU = Math.PI * 2, ESC = 3.1, ORO = [1, .70, .30], VIOLETA = [1.0, .66, 1.9], MAX = 5, MAX_HILOS = 9, por = (a, k) => a.map(x => x * k);

const F_FONDO = /* glsl */`uniform float uK;uniform vec2 uMira;void main(){
  vec2 p=vec2((vUv.x-.5)*uAsp,vUv.y);float n=fb(p*.5+vec2(uT*.006,-uT*.010)),m=fb(p*1.3+n*.4-vec2(0.,uT*.016));
  vec3 c=mix(vec3(.075,.045,.13),vec3(.030,.022,.085),smoothstep(.25,.8,vUv.y))*(.5+n*.9);c+=vec3(.42,.20,.30)*exp(-dot(p-vec2(0.,.52),p-vec2(0.,.52))*7.)*.55*(.5+m);
  // la luz de la luna entra por el techo abierto
  vec2 q=p+uMira*.02-vec2(.05,1.25);float a=atan(q.x,-q.y);float h=pow(fl(vec2(a*.7+uT*.003,.21))*fl(vec2(a*1.6-uT*.004,.66))*2.6,1.6);c+=vec3(.42,.44,.95)*h*smoothstep(.62,.05,abs(a+.05))*smoothstep(1.35,.1,length(q))*.75;
  gl_FragColor=vec4(c*uK,1.);}`;

function templo() {
  const L = [], c = [.60, .56, .58];
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { L.push(...mueve(columna(2.5, .135, { c }), { p: [s * .66, 0, .10 - i * .66] })); L.push(...mueve(columna(2.5, .135, { c: por(c, .8) }), { p: [s * 1.38, 0, .10 - i * .66] })); }
  for (const s of [-1, 1]) L.push(pieza(caja(.34, .22, 4.2), { c, p: [s * .66, 2.86, -1.3] }), pieza(caja(.34, .22, 4.2), { c, p: [s * 1.38, 2.86, -1.3] }));
  L.push(pieza(caja(4, .05, 6), { c: [.30, .26, .36], p: [0, -.025, -1] }));
  // las juntas del piso
  for (let i = 0; i < 9; i++) L.push(pieza(caja(4, .008, .012), { c: [.10, .08, .13], p: [0, .003, .9 - i * .42] }));
  // la grieta de donde sale el vapor
  let x = -.52, z = -.92; for (let i = 0; i < 9; i++) { const nx = x + .13, nz = -.95 + (i % 2 ? .05 : -.05) * (1 + i % 3 * .4), l = Math.hypot(nx - x, nz - z); L.push(pieza(caja(l * 1.1, .012, .022), { c: [1.0, .55, 1.7], e: 1.6, p: [(x + nx) / 2, .006, (z + nz) / 2], r: [0, -Math.atan2(nz - z, nx - x), 0] })); x = nx; z = nz; }
  return junta(L);
}
// el trípode de bronce sobre sus gradas
function tripode() {
  const L = [...escalones(4, .46, .075)], y = .30, n = 3;
  for (let i = 0; i < n; i++) { const a = i / n * TAU + .52, X = Math.cos(a), Z = Math.sin(a), P = []; for (let j = 0; j <= 9; j++) { const t = j / 9, r = .25 - .09 * Math.sin(t * Math.PI) - .03 * t; P.push(new T.Vector3(X * r, y + t * .60, Z * r)); }
    L.push(pieza(new T.TubeGeometry(new T.CatmullRomCurve3(P), 24, .018, 10), { c: ORO, m: 1 })); L.push(pieza(bola(.030, 2), { c: ORO, m: 1, p: [X * .25, y + .02, Z * .25] }), pieza(toro(.045, .010, 24), { c: ORO, m: 1, p: [X * .30, y + .74, Z * .30], r: [0, -a + Math.PI / 2, 0] })); }
  L.push(pieza(toro(.165, .010), { c: ORO, m: 1, p: [0, y + .30, 0], r: [Math.PI / 2, 0, 0] }), pieza(cil(.31, .14, .17, 40), { c: ORO, m: 1, p: [0, y + .66, 0] }), pieza(toro(.31, .022, 56), { c: ORO, m: 1, p: [0, y + .745, 0], r: [Math.PI / 2, 0, 0] }), pieza(cil(.285, .285, .02, 32), { c: [1.7, .55, .14], e: 1.5, p: [0, y + .74, 0] }));
  return junta(L);
}

class Camara extends Base {
  constructor(M, cartas) {
    super(M); const { esc, s, tl } = this; Object.assign(s, { vin: .50, brillo: .60, croma: .0010, va: 0 }); this.luzD = [0, .5, -.6]; this.luzC = [1.6, .85, .55]; this.flashC = [1, .92, .8];
    this.fondo = new Fondo(F_FONDO, { uK: { value: 0 }, uMira: { value: new T.Vector2 } }); Object.assign(this.fondo.material, { transparent: false, depthTest: true }); this.fondo.renderOrder = 1; esc.add(this.fondo);
    const u = this.up = { uLp: { value: new T.Vector3(0, 1.25, -.85) }, uLc: { value: new T.Vector3(2.0, 1.02, .55) }, uK: { value: 0 }, uEsc: { value: ESC }, uFx: { value: 0 }, uLuna: { value: .34 } }, mat = materialPiedra(u);
    const g = this.sala = new T.Group; g.scale.setScalar(ESC); this.simple = [malla(templo(), mat)]; g.add(...this.simple); const tr = malla(tripode(), mat); tr.position.set(0, 0, 0); const t3 = this.tri = new T.Group; t3.position.set(0, 0, -.85); this.simple.push(malla(tr.geometry, materialPiedra({ ...u, uLp: { value: new T.Vector3(0, 1.22, .10) }, uLuna: { value: .5 } }))); t3.add(this.simple[1]); this.pebeteros = []; this.relevo = new Relevo('templo', l => this.viste(l));
    this.f1 = fuego([2.5, .92, .26], .50, .78); this.f2 = fuego([1.3, .45, 1.6], .74, 1.15); this.res = resplandor([1.9, .95, .60], 3.4); this.col = rayo([.85, .55, 1.6], 1.3, 3.0); this.f1.position.y = this.f2.position.y = 1.02; this.res.position.y = 1.25; this.col.position.y = 1.1; t3.add(this.res, this.col, this.f2, this.f1); g.add(t3); esc.add(g);
    this.humo = new Humo({ n: 34, semilla: 6, orden: 5, prof: true, nace: false, gen: (r, q) => ({ p: [(r() - .5) * 3.4, 0, -2.9 + (r() - .5) * .5], v: [(r() - .5) * .30, .22 + r() * .34, (r() - .2) * .28], t0: -r() * 13, vida: 13, tam: .9 + r() * 1.2 }), arr: .03, bucle: 13, turb: .5, c0: [.045, .028, .085], c1: [.23, .16, .34], foco: [0, 1.4, -2.6], focoC: [.55, .24, .22], radio: 1.8, k: .30 }); esc.add(this.humo);
    this.brasas = new Particulas({ tipo: 'brasa', n: 70, semilla: 3, orden: 14, gen: r => ({ p: [(r() - .5) * .9, 0, (r() - .5) * .8], v: [(r() - .5) * .5, .7 + r() * 1.3, (r() - .3) * .5], t0: -r() * 5, vida: 2.4 + r() * 2.6, tam: .014 + r() * .020 }), arr: .15, bucle: 5, turb: .9, c0: [3, 1.5, .5], c1: [2, .5, .7] }); esc.add(this.brasas);
    this.motas = new Particulas({ tipo: 'polvo', n: 90, semilla: 12, orden: 22, prof: false, gen: r => ({ p: [(r() - .5) * 5, (r() - .5) * 7, (r() - .5) * 3], v: [(r() - .5) * .12, .05 + r() * .12, 0], t0: -r() * 10, vida: 10, tam: .008 + r() * .016 }), arr: .01, bucle: 10, turb: .8, c0: [1.0, .7, .45], c1: [.75, .6, 1.3] }); esc.add(this.motas);
    this.cartas = cartas.map((c, i) => { const h = new Halo(VIOLETA, 8); h.u.uLengua.value = .9; c.add(h); h.position.z = .05; esc.add(c); c.visible = false; return { c, h, k: 0, kM: 0, oro: 0, oroM: 0, sel: 0, z: null, v: null }; });
    this.hilos = Array.from({ length: MAX_HILOS }, () => { const c = new Hilo(u); c.visible = false; esc.add(c); return { c, k: 0, kM: 0, z: null, v: null }; });
    this.sobre = { c: new Sobre(cartas[0].u.tMarco.value), b: cerrado(), k: 0, kM: 0, z: null, v: null, va: 1e9 }; this.telar = { c: new Tapiz(u), k: 0, kM: 0, z: null, v: null }; for (const x of [this.sobre, this.telar]) { x.c.visible = false; esc.add(x.c); }
    this.tlS = rasga(gsap.timeline({ paused: true }), this.sobre.b);
    tl.to(s, { va: 1, duration: .55, ease: 'power2.inOut' }, 0).to(s, { zoom: .16, duration: .3, ease: 'power2.in' }, .28); this.final = .58;
    this.va = 1e9; this.k = 0; this.elegida = -1; this.calma = 0; this.calmaM = 0; this.zona = () => []; this.hasta = 15; for (const x of ['pointerdown', 'focusin']) addEventListener(x, () => { this.hasta = (this.tA ?? 0) + 15; });
  }
  // llegó el templo preparado en el taller, con sus cuatro braseros
  viste(lista) {
    quita(...this.simple); this.sala.add(mallaLugar(lista, { uK: this.up.uK, uFx: this.up.uFx }));
    for (const x of [-1, 1]) for (const z of [-.27, -1.83]) { const f = fuego([2.5, .92, .26], .30, .54), r = resplandor([1.9, .95, .60], 1.5); f.position.set(x * 1.34, .98, z); r.position.set(x * 1.34, 1.12, z); this.sala.add(r, f); this.pebeteros.push({ f, r, s: x * 3 + z }); }
  }
  get activa() { return !!this.fin || !!this.alTejer || this.sobre.va < 1e8 || (this.tA ?? 0) < this.hasta; }
  reloj(t) { return t - this.va; }
  alMedir() {
    const Z = this.zona(), de = c => Z.filter(z => z.clase === c), pon = (x, z) => { x.kM = z && !z.oculto ? 1 : 0; if (z) { x.z = z; x.oroM = z.oro ? 1 : 0; } };
    const C = de('carta'), H = de('hilo'); this.cartas.forEach((x, i) => pon(x, C[i])); this.hilos.forEach((x, i) => { pon(x, H[i]); if (H[i]) x.c.viste(H[i].metal, H[i].enredado); }); pon(this.sobre, de('sobre')[0]); pon(this.telar, de('tapiz')[0]);
  }
  // acerca una pieza a su lugar en la pantalla; devuelve dónde va, o null si no se ve
  lleva(x, va, alto, ALTO = AL) {
    x.k += (x.kM - x.k) * va(x.kM ? 5 : 9); x.c.visible = x.k > .01 && !!x.z; if (!x.c.visible) { x.v = null; return null; }
    const M = this.M, z = x.z, m = x.v ??= x.desde ?? [z.x, z.y, z.alto]; x.desde = null; [z.x, z.y, z.alto].forEach((b, j) => { m[j] += (b - m[j]) * va(x.lento ? 4.5 : 9); });
    return [(m[0] / M.w - .5) * M.anchoVista, (.5 - m[1] / M.h) * alto, m[2] / M.h * alto / ALTO];
  }
  cada(t) {
    const { M, s } = this, c = M.cam, q = M.reducido ? 0 : 1, dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))), va = v => q ? 1 - Math.exp(-dt * v) : 1; this.tA = t; const kS = this.relevo.paso(dt, this.k); if (!this.relevo.espera) this.k += (1 - this.k) * va(2.6); this.calma += (this.calmaM - this.calma) * va(4);
    const w = this.elegida >= 0 ? s.va : 0, ti = q ? 1 + .07 * Math.sin(t * 9.1) + .05 * Math.sin(t * 14.3 + 1) : 1, ap = (1 - this.calma * .55) * kS;
    c.position.set(M.incl.x * .55 * q, .12 + M.incl.y * .25 * q, M.dist); c.lookAt(M.incl.x * .1 * q, 0, 0); c.updateMatrixWorld();
    // el piso queda abajo de todo y el fuego, por encima de las cartas
    const alto = M.altoVista; this.sala.position.set(0, -alto * .5 - .1, M.vertical ? -2.7 : -.8); this.sala.scale.setScalar(ESC * Math.max(.62, alto / 6.7)); const e = this.sala.scale.x; this.up.uEsc.value = e;
    this.up.uK.value = 1.7 * ti * (1 + w * .6); this.up.uFx.value = this.k * ap; const a = this.sala.position, fy = a.y + e * 1.05, fz = a.z - .85 * e;
    this.f1.material.uniforms.uK.value = .52 * ti * this.k * ap; this.f2.material.uniforms.uK.value = .30 * this.k * ap; this.res.material.uniforms.uK.value = .42 * ti * this.k * ap; this.col.material.uniforms.uK.value = .30 * this.k * ap;
    for (const { f, r, s: o } of this.pebeteros) { const l = q ? 1 + .09 * Math.sin(t * 8.3 + o * 2) + .06 * Math.sin(t * 13.1 + o) : 1; f.material.uniforms.uK.value = .50 * l * this.k * ap; r.material.uniforms.uK.value = .26 * l * this.k * ap; }
    this.humo.position.set(0, a.y + .1, a.z + 1.4); this.humo.scale.setScalar(1); this.brasas.position.set(0, fy, fz); this.humo.u.uK.value = .30 * this.k * (1 - this.calma * .4);
    this.cartas.forEach((x, i) => {
      x.oro += (x.oroM - x.oro) * va(5); const L = this.lleva(x, va, alto); if (!L) return;
      let [X, Y, E] = L; const mia = i === this.elegida, ve = mia ? w : 0, f = i * 1.9;
      X += (0 - X) * ve; Y += (.35 - Y) * ve; x.c.position.set(X + M.incl.x * .05 * q, Y + Math.sin(t * 1.1 + f) * .035 * q - (1 - x.k) * .5, .3 + ve * 1.1); x.c.scale.setScalar(E * (.7 + .3 * x.k) * (1 + ve * .55));
      x.c.rotation.set((Math.sin(t * .7 + f) * .05 - M.incl.y * .35) * q, Math.PI + (Math.sin(t * .6 + f) * .16 + M.incl.x * .5) * q + (1 - x.k) * 1.4 * q + ve * TAU, (i - 1) * -.035 * (this.cartas[1].kM ? 1 : 0) + Math.sin(t * .5 + f) * .018 * q);
      // de los dos lados tiene el mismo dorso: al girar nunca muestra quién es
      if (Math.cos(x.c.rotation.y) > 0) x.c.rotation.y += Math.PI;
      x.c.prepara(c); const o = x.oro, lu = [0, 1, 2].map(j => VIOLETA[j] + ([2.4, 1.45, .45][j] - VIOLETA[j]) * o); x.h.u.uC.value.set(...lu); x.h.u.uK.value = (.17 + .05 * Math.sin(t * 1.6 + f) + o * .30 + ve * .9) * x.k * (this.elegida >= 0 && !mia ? 1 - w : 1);
      x.c.u.uLuzG.value = (this.elegida >= 0 && !mia ? 1 - w * .85 : 1) * Math.min(1, x.k * 1.2); x.c.u.uBrillo.value = o * .035 + ve * .22; this.luzD = [0, .6, -.5];
    });
    const otros = this.elegida >= 0 ? 1 - w * .85 : 1;
    this.hilos.forEach((x, i) => {
      const L = this.lleva(x, va, alto); if (!L) return; const f = i * 1.7 + 2, e = L[2] * (.6 + .4 * x.k);
      x.c.position.set(L[0] + M.incl.x * .05 * q, L[1] + Math.sin(t * 1.2 + f) * .035 * q, .35); x.c.scale.setScalar(e); x.c.rotation.set(-M.incl.y * .3 * q, t * .5 * q + f + (1 - x.k) * 3 * q, (.16 + Math.sin(t * .8 + f) * .05) * q); x.c.pone(e, otros * Math.min(1, x.k * 1.2), t);
    });
    { const x = this.sobre, tr = t - x.va, L = this.lleva(x, tr >= 0 ? () => 0 : va, alto, PL); this.tlS.time(Math.max(0, Math.min(FIN, tr)));
      if (tr >= 0) x.c.visible = tr < FIN + 1.2; if (tr > FIN + 1.2) { x.va = 1e9; x.k = 0; x.v = null; }
      if (L || x.c.visible) { if (L) x.ult = L; const [X, Y, E] = x.ult, y = tr >= 0 ? Math.max(0, 1 - tr * 3) : 1, late = tr >= 0 ? 1 + .06 * Math.sin(Math.min(1, tr / .3) * Math.PI) : 1; x.c.position.set(X, Y + Math.sin(t * 1.5) * .04 * q * y - (1 - x.k) * .5, .5); x.c.scale.setScalar(E * (.8 + .2 * x.k) * late); x.c.rotation.set((Math.sin(t * 1.1) * .05 - M.incl.y * .35) * q * y, (Math.sin(t * .8) * .14 + M.incl.x * .5) * q * y + (1 - x.k) * -1.2 * q, Math.sin(t * .6) * .02 * q); x.c.pone(x.b, tr, Math.min(1, x.k * 1.2)); }
      if (tr >= SALE && this.alSalir) { const g = this.alSalir; this.alSalir = null; g(); } }
    { const x = this.telar, L = this.lleva(x, va, alto, 3.8); if (L) { x.c.position.set(L[0], L[1] - (1 - x.k) * .3, .3); x.c.scale.setScalar(L[2]); x.c.rotation.set(-M.incl.y * .18 * q, (M.incl.x * .35 + Math.sin(t * .5) * .05) * q, 0); const listo = x.c.pone(L[2], Math.min(1, x.k * 1.2), dt, !q); if (listo && this.alTejer) { const g = this.alTejer; this.alTejer = null; g(); } } }
    G.uLuzK.value = .55 * ti; this.fondo.u.uK.value = this.k * ap; this.fondo.u.uMira.value.set(M.incl.x, M.incl.y).multiplyScalar(q); this.fondo.prepara(M);
  }
  despues(t) { if (this.fin && t > this.va + this.final) { const f = this.fin; this.fin = null; f(); } }
}

/* Arranca la cámara del Oráculo en `lienzo` y devuelve con qué manejarla. */
export async function abrirCamara(lienzo) {
  const cartas = await Promise.all(Array.from({ length: MAX }, () => Cerrada.crea())), v = await vivir(lienzo, M => new Camara(M, cartas), { inclina: true }), { M, E } = v;
  return {
    alCortarse(f) { v.alCortarse(() => { const g = [E.fin, E.alSalir, E.alTejer]; E.fin = E.alSalir = E.alTejer = null; f(); g.forEach(x => x?.()); }); },
    // dónde va cada cosa: [{ clase, x, y, alto, oculto, metal, enredado }], en píxeles;
    // clase es carta, hilo, sobre o tapiz
    zona(f) { E.zona = f; E.alMedir(); },
    // otras cosas: entran de nuevo. Con `delSobre` salen volando desde donde estaba
    reparte(delSobre = false) {
      E.elegida = -1; E.va = 1e9; const z = E.sobre.z; E.alMedir();
      [...E.cartas.filter(x => x.kM), ...E.hilos.filter(x => x.kM)].forEach((x, i) => { x.k = -.25 * i; x.v = null; x.lento = delSobre; x.desde = delSobre && z ? [z.x, z.y - z.alto * .25, z.alto * .25] : null; });
      for (const x of [E.sobre, E.telar]) if (x.kM) { x.k = 0; x.v = null; }
    },
    // rasga el sobre; se cumple cuando lo de adentro empieza a salir
    rasga() { if (M.reducido) return Promise.resolve(); E.sobre.va = v.t; return new Promise(ok => { E.alSalir = ok; }); },
    // el tapiz de un héroe, tejido hasta donde va, y el momento en que crece
    tapiz(p, metal, hasta) { return E.telar.c.viste(p, metal, hasta); },
    teje(hasta) { E.telar.c.meta = hasta; return new Promise(ok => { E.alTejer = ok; }); },
    mide() { E.alMedir(); },
    // con texto adelante, la sala se apaga un poco
    calma(si) { E.calmaM = si ? 1 : 0; },
    // la carta elegida viene al frente; se cumple al llegar
    elige(i) { if (M.reducido) return Promise.resolve(); E.elegida = i; E.va = v.t; return new Promise(ok => { E.fin = ok; }); },
    // mientras otra escena ocupa la pantalla, esta descansa
    pausa(si) { E.quieta = si; },
    prueba: v,
  };
}
