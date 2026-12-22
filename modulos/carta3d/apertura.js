// Una sola apertura para todas las cartas: suelta pistas y se abre cuando se la adivina.
import { Base, T, G, paso, mezcla, encuadra } from './base.js';
import { METAL } from './carta.js';
import { Particulas, Humo, Halo, Anillo, Haces, sala } from './efectos.js';
const C = .95, HIERRO = [.30, .29, .37], VIOLETA = [.95, .62, 1.9];
export const LUZ_MITO = { griega: [2.2, 1.35, .42], nordica: [.55, 1.25, 2.3], romana: [2.2, .72, .34], egipcia: [.42, 1.75, 1.55], hindu: [2.1, .62, 1.35], azteca: [.5, 1.95, .5] };
const suave = x => { x = Math.min(1, Math.max(0, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, late = (d, k = 3.2) => d < 0 ? 0 : Math.exp(-d * k) * Math.min(1, d * 14);
const mz = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), por = (a, k) => a.map(x => x * k);
export default class Apertura extends Base {
  constructor(M) {
    super(M); const { esc, tl, s } = this; s.vin = .6; this.quieto = M.reducido; this.luzD = [0, .25, .7]; this.flashC = [1, .96, .9];
    this.fondo = sala(VIOLETA); this.halo = new Halo(VIOLETA); this.halo.u.uLengua.value = 1.1; this.haces = new Haces(VIOLETA, 10);
    const bajo = r => (r() - .5);
    this.niebla = new Humo({ n: 16, semilla: 6, orden: 4, gen: (r, q) => ({ p: [(q - .5) * 3.4, -1.75 + r() * .4, -.6 - r() * .8], v: [bajo(r) * .35, .16 + r() * .22, 0], t0: -r() * 9, vida: 9, tam: 1.0 + r() * .8 }), arr: .05, bucle: 9, nace: false, c0: [.02, .015, .04], c1: [.13, .11, .19], focoC: [.1, .1, .1], foco: [0, -.6, 0], radio: 1.7, k: .42 });
    this.motas = new Particulas({ tipo: 'polvo', n: 130, semilla: 8, orden: 22, gen: r => ({ p: [(r() - .5) * 5, (r() - .5) * 6, (r() - .5) * 3.5], v: [bajo(r) * .1, .05 + r() * .12, 0], t0: -r() * 9, vida: 9, tam: .008 + r() * .017 }), arr: .01, bucle: 9, turb: .7, c0: [1, 1, 1], c1: [1, 1, 1] });
    // cada pista: la carta late y larga chispas
    this.pulso = new Particulas({ reloj: true, tipo: 'chispa', n: 190, semilla: 11, orden: 21, gen: r => { const a = r() * 6.28, v = .5 + r() * 2.6; return { p: [Math.cos(a) * .98, Math.sin(a) * 1.32, .04], v: [Math.cos(a) * v, Math.sin(a) * v, (r() - .3) * 2], t0: r() * .05, vida: .5 + r() * .9, tam: .006 + r() * .010 }; }, arr: 2.2, grav: [0, -.8, 0], turb: .7, estira: .020, c0: [1, 1, 1], c1: [1, 1, 1] });
    this.anP = new Anillo(VIOLETA, { tam: 2.7, orden: 4 });
    this.junta = new Particulas({ reloj: true, tipo: 'chispa', n: 520, semilla: 3, orden: 21, gen: r => { const a = r() * 6.28, q = 1.5 + r() * 2.4; return { p: [Math.cos(a) * q, Math.sin(a) * q * 1.15, (r() - .5) * 2.2], t0: r() * .5, vida: .40 + r() * .35, tam: .007 + r() * .011 }; }, atrae: .85, giro: 3, estira: .018, c0: [1, 1, 1], c1: [1, 1, 1] });
    this.sale = new Particulas({ reloj: true, tipo: 'chispa', n: 620, semilla: 7, orden: 21, gen: r => { const a = r() * 6.28, v = .8 + r() * 6; return { p: [Math.cos(a) * .95, Math.sin(a) * 1.3, .05], v: [Math.cos(a) * v, Math.sin(a) * v, (r() - .4) * 4], t0: r() * .04, vida: .5 + r() * 1.4, tam: .007 + r() * .012 }; }, arr: 2.2, grav: [0, -1.4, 0], turb: .8, estira: .020, c0: [1, 1, 1], c1: [1, 1, 1] });
    this.humo = new Humo({ reloj: true, n: 22, semilla: 4, orden: 5, gen: (r, q) => { const a = q * 6.28 + r(); return { p: [Math.cos(a) * .8, Math.sin(a), -.7], v: [Math.cos(a) * 2.9, Math.sin(a) * 2.9, 0], t0: r() * .1, vida: 2 + r() * 1.3, tam: .8 + r() * .8 }; }, arr: 2.1, c0: [.05, .04, .05], c1: [.24, .2, .2], cn: [.8, .6, .4], focoC: [.4, .3, .2], radio: 1.6, k: .6 });
    this.an = new Anillo(VIOLETA, { tam: 4.4, orden: 4 });
    esc.add(this.fondo, this.haces, this.niebla, this.humo, this.anP, this.an, this.motas, this.pulso, this.junta, this.sale);
    Object.assign(s, { f: .25, giro: 0, abre: 0, haloR: 0, haces: 0, a: 0, brilloC: 0, sal: .02, zona: 0 });
    // desde que se adivina: carga, giro y estallido
    tl.to(s, { giro: 1, duration: C, ease: 'power2.in' }, 0).to(s, { haloR: .55, duration: C, ease: 'power2.in' }, 0).to(s, { zona: 1, duration: 1.0, ease: 'power2.inOut' }, .1).to(s, { e: .94, duration: C * .7, ease: 'power1.in' }, 0)
      .to(s, { abre: 1, duration: .06 }, C - .03).to(s, { sal: .16, duration: .6, ease: 'back.out(3)' }, C).fromTo(s, { a: 0 }, { a: 1, duration: 1.05, ease: 'none', immediateRender: false }, C).fromTo(s, { brilloC: .24 }, { brilloC: 0, duration: .55, ease: 'power2.out', immediateRender: false }, C)
      .to(s, { e: 1.07, duration: .09 }, C).to(s, { e: 1, duration: .75, ease: 'elastic.out(1,.48)' }, C + .09).to(s, { haces: .7, f: .9, duration: .15 }, C).to(s, { haces: .24, haloR: .3, f: .6, duration: 1.6 }, C + .2);
    this.golpe(C, { flash: .12, temblor: .5, onda: .04, zoom: .18, expo: 1.12 }); this.final = C + 1.6;
    this.zonaM = [.5, .4, 300]; this.zonaF = [.5, .5, 420]; this.vista = null;
  }
  pon(carta, mito) {
    this.carta?.remove(this.halo); if (this.carta) this.esc.remove(this.carta); this.carta = carta; carta.add(this.halo); this.esc.add(carta); this.mito = LUZ_MITO[mito] ?? carta.ficha.luz; this.ev = { luz: 1e9, p1: 1.6, p2: 1e9, no: 1e9, sil: 1e9, abre: 1e9, mal: -9 }; this.vista = null; return this;
  }
  // la carta ya está adivinada (modo difícil, consulta dorada): toma la luz de su mitología y se abre
  directa() { this.ev = { luz: .9, p1: 1e9, p2: 1e9, no: 1e9, sil: 1e9, abre: 1.7, mal: -9 }; return this; }
  reloj(t) { return t - this.ev.abre; }
  cada(t) {
    const s = this.s, c = this.carta, u = c.u, e = this.ev, q = this.quieto ? 0 : 1, tr = t - e.abre, tm = Math.min(t, e.abre), M = this.M;
    const orden = [e.luz, e.p1, e.p2, e.no, e.sil], ult = orden.filter(x => x <= tm).pop() ?? -9, sig = orden.find(x => x > tm), d = t - ult, L = late(d) * (tr < 0 ? 1 : Math.exp(-tr * 5)) * q, pre = sig && tr < 0 ? paso(sig - .7, sig, tm) * q : 0;
    const mi = mz(VIOLETA, this.mito, paso(e.luz, e.luz + .5, tm)), co = mz(mi, c.ficha.luz, s.abre), cl = por(co, 1.6);
    // giro: de espaldas, media vuelta con la silueta, y vuelta completa al abrirse
    const vai = Math.sin(tm * .8) * .20 * q, A = Math.PI + Math.PI * suave((tm - e.sil) / (q ? .95 : .01)) + vai, meta = Math.ceil((A + Math.PI * .9) / (2 * Math.PI)) * 2 * Math.PI, m = t - e.mal;
    s.ry = mezcla(A, meta, s.giro); s.rz = (Math.sin(tm * .63) * .022 * q + Math.sin(d * 34) * late(d, 7) * .045 * q) * (1 - s.giro) + Math.sin(m * 38) * late(m, 6) * .10 * q; s.x = Math.sin(m * 38 + .8) * late(m, 6) * .09 * q; s.y = (1 - paso(0, 1.2, t)) * -.35 * q; s.rx = Math.sin(tm * .5 + 1) * .05 * q * (1 - s.giro);
    s.ctrl = mezcla(.45 * paso(1, 2, t), 1, s.abre); this.luzC = co; s.luz = .28 + L * .4;
    // lugar en pantalla
    const zm = this.vista ??= [...this.zonaM], dt = Math.min(.05, Math.max(0, t - (this.tA ?? t))); this.tA = t; const kz = this.salta ? 1 : 1 - Math.exp(-dt * 5); for (let i = 0; i < 3; i++) zm[i] += (this.zonaM[i] - zm[i]) * kz;
    const z = zm.map((x, i) => mezcla(x, this.zonaF[i], s.zona)); encuadra(M, s, z[0], z[1], z[2]); M.cam.position.z = M.dist * s.camZ; M.cam.updateMatrixWorld(); this.fondo.u.uDes.value.set((z[0] - .5) * 2 * M.cam.aspect, (.5 - z[1]) * 2);
    const e0 = s.e; s.e = e0 * (1 + L * .055 - pre * .025) * mezcla(.8, 1, q ? paso(0, 1.2, t) : 1); this.pose(c); s.e = e0;
    u.uQuema.value = q ? paso(.15, 1.15, t) : 1; u.uTraza.value = u.uQuema.value * 1.4 - .2; u.uFuego.value.setRGB(...por(co, .8)); u.uVelo.value = 1 - s.abre; u.uVeloC.value.set(...por(co, .42 + L * .5)); u.uTinte.value.set(...mz(HIERRO, METAL.bronce, s.abre)); u.uBrillo.value = s.brilloC + (L * .22 + pre * .05) * (1 - s.abre); u.uOro.value = mezcla(1, .45, s.abre); u.uVida.value = s.abre; c.saliente = s.sal;
    this.halo.u.uK.value = (paso(.2, 1.4, t) * .13 + paso(e.luz, e.luz + .4, tm) * .08 + pre * .10 + L * .38) * (1 - s.abre) + s.haloR; this.halo.u.uC.value.set(...co);
    this.fondo.u.uF.value = s.f + L * .5; this.fondo.u.uCo.value.set(...co); this.fondo.prepara(M); this.haces.u.uK.value = s.haces + L * .10; this.haces.u.uC.value.set(...por(co, .62));
    for (const p of [this.pulso, this.junta, this.sale]) { p.u.uC0.value.set(...por(cl, 1.7)); p.u.uC1.value.set(...co); } this.motas.u.uC0.value.set(...co); this.motas.u.uC1.value.set(...por(mz(co, [1, 1, 1], .4), 1.3));
    this.niebla.u.uC1.value.set(...por(mz(co, [1, 1, 1], .35), .10)); this.niebla.u.uFocoC.value.set(...por(co, .12 + L * .16)); this.humo.u.uC1.value.set(...por(mz(co, [1, 1, 1], .4), .16)); this.humo.u.uCN.value.set(...por(co, .5)); this.humo.u.uFocoC.value.set(...por(co, .3));
    this.pulso.u.uT.value = q && ult > 0 && tr < .3 ? d : -9; this.junta.u.uT.value = q ? tr : -9; this.sale.u.uT.value = this.humo.u.uT.value = q ? tr - C : -9;
    for (const a of [this.anP, this.an]) { a.u.uC.value.set(...por(co, a === this.an ? 1.15 : .7)); a.position.copy(c.position); a.position.z = 0; } this.anP.pone(q && ult > 0 && tr < 0 ? Math.min(1, d / .95) : 0); this.an.pone(q * s.a);
  }
}
