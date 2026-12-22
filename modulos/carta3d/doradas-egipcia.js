// Entradas doradas de la mitología egipcia
import { Dorada, T, G, azar, mezcla, paso, suave, SU, TAU, por, junta, salto, bruma, polvareda, disco, piedra } from './doradas.js';
import { Particulas, Humo, Anillo } from './efectos.js';
import { Fragmentos, Hojas, Ave, Alas, Loto, Trazo, mundo } from './efectos-dorados.js';
import { caja, cil, bola, pieza, mueve, junta as une } from './formas.js';

const ORO = [2.4, 1.55, .5], TURQ = [.35, 1.7, 1.6];
// barca de papiro: casco curvo que termina en dos flores, y un toldo
function barca() {
  const g = new T.CylinderGeometry(1, 1, 2, 20, 64), P = g.attributes.position, C = [], v = new T.Vector3; g.rotateZ(-Math.PI / 2);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const u = v.x, k = Math.abs(u), a = .16 * (1 - k ** 2.6) + .030; P.setXYZ(i, u * (1.06 + .06 * k ** 6), .74 * k ** 3.4 + (v.y > 0 ? v.y * a * .30 : v.y * a), v.z * a * 1.35); const o = Math.abs((k * 7 + .5) % 1 - .5) < .10; C.push(...(o ? [1, .72, .25] : [.62, .44, .17].map(x => x * (.8 + .3 * Math.abs(Math.sin(v.y * 9)))))); }
  g.computeVertexNormals(); const q = g.toNonIndexed(), ix = g.index.array, c = new Float32Array(ix.length * 3); ix.forEach((n, i) => c.set(C.slice(n * 3, n * 3 + 3), i * 3)); const L = [{ g: q, c, m: 0, e: 0 }], oro = { c: [.95, .66, .22], m: 1 };
  for (const k of [-1, 1]) for (let j = -3; j <= 3; j++) L.push(pieza(new T.ConeGeometry(.036, .24, 8), { ...oro, p: [k * 1.13 + j * .032, .83 - Math.abs(j) * .012, 0], r: [Math.PI, 0, j * -.17 - k * .15] }));
  for (const x of [-.24, .24]) for (const z of [-.12, .12]) L.push(pieza(cil(.012, .012, .42, 8), { ...oro, p: [x, .25, z] })); L.push(pieza(caja(.62, .035, .32), { c: [.70, .16, .10], p: [0, .47, 0] }), pieza(caja(.68, .018, .36), { ...oro, p: [0, .498, 0] }), pieza(bola(.085, 2), { c: [1, .55, .12], e: 1.6, p: [0, .30, 0] }));
  return une(L);
}

/* Ra: amanece sobre el agua y su barca cruza por delante del disco del sol. */
class Ra extends Dorada {
  static refleja = true;
  constructor(M, c) {
    super(M, c, { L: [2.4, 1.45, .42], T: 3.9, luzD: [0, .3, -.6], fondo: mundo({ suelo: 'agua', horizonte: [.10, .06, .11], alto: [.012, .012, .05], piso: [.02, .035, .05], luz: [1.7, 1.0, .35], nubes: { c0: [.05, .03, .07], c1: [.46, .24, .18], k: .7, de: .46 }, disco: { p: [0, -.1], c: [1.55, .74, .20], r: .088, halo: 3.0 }, lejos: 13, niebla: .07, masCielo: `{vec2 z=s-uDi.xy;float a=atan(z.y,z.x)/6.28318;float l=length(z);float ra=fl(vec2(a*2.+uT*.006,.3))*fl(vec2(a*5.-uT*.01,.7))*2.4;c+=(vec3(.62,.27,.10)*exp(-h*4.)+vec3(.20,.09,.16)*exp(-h*1.4))*uA;c+=vec3(1.5,.75,.22)*pow(ra,2.)*exp(-l*3.2)*smoothstep(.08,.17,l)*uB*gD*.8;c+=vec3(1.9,1.0,.34)*exp(-pow((l-.106)*230.,2.))*uB*gD*.8;}` }) });
    const { esc, tl, s, Tc } = this; this.barca = piedra(barca(), { lp: [0, 1.2, -1.2], lc: [2.2, 1.3, .5], k: 1.1 }); this.barca.scale.setScalar(M.vertical ? .95 : 1.2);
    esc.add(this.barca, bruma([.62, .36, .28], { k: .13, z0: -5, z1: -1 }), junta(ORO, Tc - 1.2, .9, { meta: [0, .1, 0] }), new Particulas({ tipo: 'brasa', n: 220, semilla: 21, orden: 21, gen: r => ({ p: [(r() - .5) * 4, SU + r() * .4, -1.5 + r() * 2], v: [(r() - .5) * .3, .5 + r() * 1.1, 0], t0: 1.6 + r() * 3.4, vida: 1.6 + r() * 1.6, tam: .010 + r() * .020 }), arr: .2, turb: .8, c0: [4, 2.3, .7], c1: [1.8, .6, .1] }));
    Object.assign(s, { ver: 0, sol: -.13, g: .1, camY: .35, miraY: .12, camZ: .98, y: .75, z: -4.5, e: .5 });
    tl.to(s, { sol: .125, duration: 3.2, ease: 'power1.inOut' }, .2).to(s, { a: 1, duration: 2.6 }, .3).to(s, { b: 1, duration: 1.6 }, 1.7).to(s, { g: 1.1, duration: 1.2 }, Tc - 1.4).to(s, { miraY: -.14, camZ: 1.05, duration: 1.6, ease: 'sine.inOut' }, Tc - 1.7)
      .set(s, { ver: 1 }, Tc - .62).to(s, { y: 0, z: 0, e: 1, duration: .62, ease: 'power2.in' }, Tc - .62).to(s, { g: .5, b: .55, duration: 1.4 }, Tc + .3);
    this.remate({ golpe: { flash: .16, temblor: .5 } });
  }
  vive(t) { const s = this.s, k = t / 4.4, W = this.an, B = this.barca; this.fondo.u.uDi.value.y = s.sol; this.fondo.u.uDi.value.z = .35 + s.a * .75; B.position.set(mezcla(-W * .75 - 1, W * .75 + 1.2, k), SU + .13 + Math.sin(t * 2) * .03, -1.9); B.rotation.set(0, -.12, Math.sin(t * 1.6) * .03); B.visible = t < 5; if (s.ver) this.carta.u.uBrillo.value += Math.max(0, 1 - (t - this.Tc + .62) * 3) * (t < this.Tc ? 1 : 0); }
}

/* Osiris: los catorce pedazos que juntó Isis vuelven a ser uno, y alrededor crece lo verde. */
class Osiris extends Dorada {
  static refleja = true;
  constructor(M, c) {
    super(M, c, { L: [.55, 1.75, .75], T: 4.2, fondo: mundo({ suelo: 'agua', horizonte: [.035, .085, .075], alto: [.008, .016, .035], piso: [.008, .045, .042], luz: [.5, 1.3, .6], estrellas: .06, nubes: { c0: [.015, .035, .04], c1: [.12, .24, .19], k: .6, de: .46 }, disco: { p: [0, .145], c: [.58, .72, .60], r: .034, halo: 5 }, lejos: 9, niebla: .10 }) });
    const { esc, tl, s, Tc } = this; this.frag = new Fragmentos(c, 14); this.frag.u.uC.value.set(.7, 2.2, .9); this.frag.u.uRadioP.value = M.vertical ? 1.2 : 1.8;
    this.lotos = [[-1.25, .25, .5], [1.2, .6, .42], [-.75, 1.15, .36], [.55, 1.35, .30], [-1.75, -.9, .5], [1.8, -.7, .52]].map(([x, z, e], i) => { const L = new Loto({ c0: i % 2 ? [.45, .60, 1.0] : [.85, .95, 1.0], c1: [1, 1, .92], tam: e * (M.vertical ? .85 : 1.1) }); L.position.set(x * (M.vertical ? .78 : 1.15), SU + .01, z); L.rotation.y = i; esc.add(L); return L; });
    esc.add(this.frag, bruma([.12, .28, .22], { k: .32 }), junta([.9, 2.2, .9], 1.0, 2.4, { n: 300 }), new Hojas({ forma: 'hoja', n: 90, semilla: 5, asp: .26, vuelta: 2.2, gen: r => { const a = r() * TAU, v = .9 + r() * 2.6; return { p: [Math.cos(a) * .7, Math.sin(a), 0], v: [Math.cos(a) * v, Math.sin(a) * v + .8, (r() - .3) * 2.4], t0: this.Tr + r() * .25, vida: 3 + r() * 3, tam: .05 + r() * .06 }; }, arr: 1.4, grav: [0, -.3, 0], turb: 1.2, c0: [.18, .48, .16], c1: [.50, .72, .28], focoC: [.8, 1.6, .8] }));
    Object.assign(s, { ver: 0, arma: 0, br: 1, flor: 0, g: .15, camY: .55, miraY: -.2, camZ: .97 });
    tl.to(s, { arma: 1.06, duration: Tc - .7, ease: 'power1.inOut' }, .6).to(s, { ry: TAU, duration: Tc - .4, ease: 'sine.inOut' }, .4).to(s, { g: 1, luz: .7, duration: 2.6 }, .8).to(s, { camZ: 1.05, duration: 3.2, ease: 'sine.inOut' }, .5).to(s, { br: 2.4, duration: .5, ease: 'power2.in' }, Tc - .5).to(s, { flor: 1, duration: 1.7, ease: 'power2.out' }, Tc - .5).to(s, { b: 1, duration: .2 }, Tc).to(s, { g: .55, b: .2, duration: 1.6 }, Tc + .3);
    this.remate({ ry: TAU, golpe: { flash: .16, temblor: .4 } });
  }
  vive(t) { const s = this.s, F = this.frag; F.visible = t < this.Tc && s.arma > .01; F.position.copy(this.carta.position); F.rotation.copy(this.carta.rotation); F.u.uArma.value = s.arma; F.u.uBr.value = s.br; this.lotos.forEach((L, i) => { L.u.uAbre.value = suave(s.flor * 1.6 - i * .1); L.u.uG.value = .2 + s.flor * .8; }); }
}

/* Isis: dos alas enormes, cerradas sobre la carta, se abren y la muestran. */
class Isis extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [.75, 1.35, 2.0], T: 3.3, luzD: [0, .1, -.7], fondo: mundo({ suelo: 'agua', horizonte: [.08, .07, .17], alto: [.010, .012, .045], piso: [.012, .03, .06], luz: [.7, .95, 1.5], estrellas: .09, nubes: { c0: [.025, .025, .07], c1: [.20, .18, .36], k: .6, de: .48 }, disco: { p: [0, .13], c: [1.15, .78, .36], r: .060, halo: 5.5 }, lejos: 10, niebla: .09, masCielo: `{vec2 z=s-uDi.xy;z.x=abs(z.x);float l=length(z/vec2(1.,1.18)-vec2(0.,.012));float g=.0135*sqrt(clamp((.118-z.y)*9.,0.,1.));float cu=smoothstep(g,g*.55,abs(l-.081-max(z.y,0.)*.13))*step(-.09,z.y)*step(z.y,.117);c=mix(c,vec3(1.0,.62,.22)*(.55+.7*fb(z*3.)),cu*uA*gD);}` }) });
    const { esc, tl, s, Tc } = this; this.alas = new Alas({ c: [[.06, .50, .60], [.09, .18, .62], [1.0, .66, .20]], largo: M.vertical ? 1.15 : 1.75, z: .38, orden: 16 });
    esc.add(this.alas, bruma([.20, .22, .40], { k: .3 }), junta([.9, 1.5, 2.4], .6, 2, { n: 300, radio: 1.8 }), new Hojas({ forma: 'pluma', n: 60, semilla: 9, asp: .24, vuelta: 1.6, gen: r => { const a = r() * TAU, v = .8 + r() * 2.2; return { p: [Math.cos(a) * 1.1, Math.sin(a) * 1.2, .2], v: [Math.cos(a) * v, Math.sin(a) * v + .5, (r() - .3) * 1.6], t0: this.Tr - .3 + r() * .5, vida: 3 + r() * 3, tam: .07 + r() * .07 }; }, arr: 1.3, grav: [0, -.38, 0], turb: 1.3, c0: [.08, .50, .60], c1: [.95, .66, .24], focoC: [1, 1.3, 1.7] }));
    Object.assign(s, { ver: 1, ab: 0, ae: .9, g: .3, a: .6, camY: .25, miraY: -.05, camZ: .96, luz: .6, z: -.1, osc: .25 });
    tl.to(s, { ae: 1, a: 1, duration: 1.6, ease: 'sine.inOut' }, .2).to(s, { ab: -.06, duration: .5, ease: 'sine.inOut' }, 1.5).to(s, { ab: 1, duration: 1.35, ease: 'power2.inOut' }, Tc - 1.25).to(s, { osc: 1, duration: .9 }, Tc - .9).to(s, { camZ: 1.05, duration: 2.8, ease: 'sine.inOut' }, .4).to(s, { g: 1.1, luz: 1.2, duration: 1 }, Tc - 1);
    this.remate({ golpe: { flash: .12, temblor: .3 } });
  }
  vive(t) { const s = this.s, A = this.alas; A.u.uAbre.value = s.ab; A.u.uK.value = 1; A.position.set(0, mezcla(-.1, .1, s.ab), mezcla(.42, -.30, suave(s.ab * 1.6 - .5))); A.scale.setScalar(s.ae * mezcla(1.05, 1.15, s.ab)); A.renderOrder = s.ab > .5 ? 9 : 16; A.u.uLz.value.set(.8, .85, 1.1).multiplyScalar(.6 + s.halo); this.carta.u.uLuzG.value = s.osc; }
}

/* Horus: el halcón cae en picada desde el sol y, al llegar, se enciende su ojo. */
class Horus extends Dorada {
  constructor(M, c) {
    super(M, c, { L: [.55, 1.15, 2.1], T: 3.8, fondo: mundo({ suelo: 'nubes', horizonte: [.44, .33, .25], alto: [.05, .17, .40], sube: .38, piso: [.16, .13, .16], piso2: [.78, .55, .40], luz: [1.2, .95, .6], nubes: { c0: [.14, .16, .26], c1: [.74, .54, .42], k: .7, de: .48 }, disco: { p: [.10, .30], c: [1.6, 1.1, .6], r: .035, halo: 4 }, lejos: 5, niebla: .2 }) });
    const { esc, tl, s, Tc } = this, OJO = [
      [[-.98, .10], [-.62, .36], [-.20, .47], [.26, .42], [.66, .20], [1.02, .02]], // párpado de arriba
      [[-.98, .10], [-.60, -.10], [-.16, -.19], [.30, -.13], [.68, .06], [1.02, .02], [1.38, .06]], // párpado de abajo
      [[-1.05, .42], [-.66, .66], [-.16, .77], [.36, .70], [.86, .48], [1.22, .36]], // ceja
      [[-.06, -.19], [-.10, -.48], [-.06, -.80], [.02, -.98]], // la gota
      [[.24, -.15], [.42, -.42], [.72, -.66], [1.06, -.70], [1.24, -.52], [1.14, -.34], [.98, -.40]]]; // la espiral
    const z = -.45, e = this.ojoE = M.vertical ? 1.0 : 1.35, L = OJO.map(l => l.map(p => [p[0] * e, p[1] * e * 1.05 + .05, z])); this.iris = Array.from({ length: 33 }, (_, i) => [Math.cos(i / 32 * TAU) * .235 * e, Math.sin(i / 32 * TAU) * .235 * e + .15 * e, z]);
    this.ojo = new Trazo({ lineas: L, an: .070, c: [.45, 1.35, 2.6], orden: 6, suave: 36 }); this.ir = new Trazo({ lineas: [this.iris], an: .085, c: [2.6, 1.6, .5], orden: 6 }); this.ojo.position.z = this.ir.position.z = 0;
    this.hal = new Ave({ c: [.13, .10, .09], c2: [.72, .55, .36], brillo: [1.1, .9, .6], pico: [.16, .14, .14], tam: .84, largo: 1.45, ancho: .50, cola: .55, picoL: .06 });
    esc.add(this.ojo, this.ir, this.hal, this.br = bruma([.60, .45, .36], { k: .32, z1: 1.2 }), junta([.8, 1.6, 2.6], 2.1, 1.3), new Hojas({ forma: 'pluma', n: 44, semilla: 9, asp: .22, vuelta: 1.6, gen: r => { const a = r() * TAU, v = .8 + r() * 2.4; return { p: [Math.cos(a) * .8, Math.sin(a), .2], v: [Math.cos(a) * v, Math.sin(a) * v + .5, (r() - .3) * 2], t0: this.Tr + r() * .25, vida: 3 + r() * 3, tam: .07 + r() * .07 }; }, arr: 1.3, grav: [0, -.4, 0], turb: 1.3, c0: [.30, .20, .13], c1: [.78, .62, .44], focoC: [.9, 1, 1.2] })); this.leves.push(this.br);
    Object.assign(s, { ver: 0, oj: 0, ik: 0, ok: 1, g: .2, camY: .4, miraY: .62, camZ: 1.03, e: .1, ry: Math.PI });
    tl.to(s, { miraY: -.12, duration: 1.0, ease: 'power2.in' }, 1.0).to(s, { oj: 1.001, duration: 1.15, ease: 'power1.inOut' }, 2.12).to(s, { ik: 1.001, duration: .5 }, 2.9).to(s, { g: 1.2, duration: 1 }, 2.4).set(s, { ver: 1 }, Tc - .42).to(s, { e: 1, ry: 0, duration: .42, ease: 'power2.in' }, Tc - .42).to(s, { ok: .55, g: .5, duration: 1.4 }, Tc + .4);
    this.golpe(2.08, { flash: .06, temblor: .6, onda: .035, zoom: .15, expo: 1.12 }); this.remate();
  }
  vive(t) {
    const s = this.s, H = this.hal, k = s.ok * mezcla(1, .5, s.zona); this.ojo.u.uCab.value = s.oj; this.ojo.u.uK.value = k; this.ir.u.uCab.value = s.ik; this.ir.u.uK.value = k; this.ojo.scale.setScalar(mezcla(1, 1.25, suave((t - this.Tc + .1) * 1.6))); this.ir.scale.copy(this.ojo.scale); H.visible = t < 3.0;
    if (H.visible) H.sigue(x => x < 1 ? [mezcla(-1.6, -.25, x) , 2.0 + Math.sin(x * 3) * .2, -5.2 + x * .6] : x < 2.08 ? (q => [mezcla(-.25, .1, q), mezcla(2.03, -.15, q * q), mezcla(-4.6, .1, q)])((x - 1) / 1.08) : (q => [mezcla(.1, this.an * .7 + 1.4, q), mezcla(-.15, 1.7, q * q), mezcla(.1, 1.7, q)])((x - 2.08) / .85), t, { bate: t > 1.05 && t < 2 ? .01 : 12, incl: .3 });
  }
}

export default { ra: Ra, osiris: Osiris, isis: Isis, horus: Horus };
