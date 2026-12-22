// Una sola conversión: la carta se apaga, el metal nuevo trepa por el marco y estalla. Cambia el metal y nada más.
import { Base, borde, encuadra } from './base.js';
import { METAL } from './carta.js';
import { Particulas, Humo, Halo, Anillo, Haces, sala } from './efectos.js';
const A = .95, B = 2.6;   // empieza a trepar, estalla
const por = (a, k) => a.map(x => x * k);
const TIPO = {
  plata: { l: [1.45, 1.8, 2.5], c0: [3.4, 4, 5.2], c1: [.8, 1.1, 2], f: .72, sal: .09, sala: [.75, .95, 1.5], humo: [.30, .34, .42] },
  oro: { l: [2.4, 1.45, .42], c0: [5, 3.4, 1.3], c1: [2.4, .9, .15], f: 1, sal: .17, sala: [1.7, 1.05, .42], humo: [.44, .34, .24] },
  arco: { l: [1.9, 1.9, 1.9], c0: [3.6, 3.6, 3.6], c1: [2, 2, 2], f: 1, sal: .17, sala: [1.05, .75, 1.7], humo: [.34, .32, .38], arco: 1 },
};
export default class Convierte extends Base {
  constructor(M, tipo) {
    super(M); this.tipo = tipo; const k = this.k = TIPO[tipo], { esc, tl, s } = this, arco = k.arco ?? 0, n = x => Math.round(x * k.f);
    this.luzC = arco ? [1.3, 1.1, 1.5] : por(k.l, .62); this.luzD = [0, -.3, .7]; this.flashC = [1, .97, .92]; s.vin = .64;
    this.fondo = sala(k.sala); this.halo = new Halo(k.l); this.halo.u.uLengua.value = 1.2; this.haces = new Haces(por(k.l, .64), 11); for (const x of [this.halo, this.haces]) x.u.uArc.value = arco;
    this.imana = new Particulas({ arco, tipo: 'chispa', n: n(480), semilla: 4, orden: 21, gen: r => { const a = r() * 6.28, q = 1.9 + r() * 2; return { p: [Math.cos(a) * q, Math.sin(a) * q * 1.2, (r() - .5) * 2], t0: A - .6 + r() * 1.7, vida: .55 + r() * .45, tam: .007 + r() * .011 }; }, atrae: .62, giro: 1.7, estira: .018, c0: k.c1, c1: k.c0 });
    this.gotas = new Particulas({ arco, tipo: 'chispa', n: n(620), semilla: 7, orden: 21, gen: (r, q, i) => { const p = borde(1 - q * .98, i % 2 ? 1 : -1), g = r() * 6.28, v = .3 + r() * 1.9; return { p: [p[0], p[1], .06], v: [Math.cos(g) * v, Math.sin(g) * v + .7, r() * 1.6], t0: A + (B - A) * (.14 + q * .72) + r() * .08, vida: .35 + r() * .8, tam: .007 + r() * .011 }; }, arr: 1.5, grav: [0, -3, 0], estira: .018, c0: k.c0, c1: k.c1 });
    this.est = new Particulas({ arco, tipo: 'chispa', n: n(760), semilla: 9, orden: 21, gen: r => { const a = r() * 6.28, v = (.8 + r() * 6) * k.f; return { p: [Math.cos(a) * .95, Math.sin(a) * 1.3, .05], v: [Math.cos(a) * v, Math.sin(a) * v, (r() - .4) * 4], t0: B + r() * .04, vida: .5 + r() * 1.4, tam: .007 + r() * .013 }; }, arr: 2.2, grav: [0, -1.5, 0], turb: .8, estira: .020, c0: k.c0, c1: k.c1 });
    this.lluvia = new Particulas({ arco, tipo: 'brasa', n: n(170), semilla: 10, orden: 22, gen: r => ({ p: [(r() - .5) * 4.4, 2.2 + r() * 1.6, (r() - .4) * 2], v: [(r() - .5) * .3, -.35 - r() * .5, 0], t0: B + .1 + r() * 5, vida: 4 + r() * 1.5, tam: .009 + r() * .020 }), arr: .02, bucle: 5.6, turb: 1.1, c0: por(k.c0, .72), c1: k.c1 });
    this.humo = new Humo({ arco, n: 24, semilla: 4, orden: 5, gen: (r, q) => { const a = q * 6.28 + r(); return { p: [Math.cos(a) * .8, Math.sin(a), -.7], v: [Math.cos(a) * 3.1 * k.f, Math.sin(a) * 3.1 * k.f, 0], t0: B + r() * .08, vida: 2 + r() * 1.4, tam: .9 + r() * .8 }; }, arr: 2.1, c0: [.06, .05, .06], c1: k.humo, cn: por(k.l, .4), focoC: por(k.l, .17), radio: 1.6, k: .62 });
    this.motas = new Particulas({ arco, tipo: 'polvo', n: 120, semilla: 12, orden: 20, gen: r => ({ p: [(r() - .5) * 5, (r() - .5) * 6, (r() - .5) * 3.5], v: [(r() - .5) * .1, .05 + r() * .1, 0], t0: -r() * 9, vida: 9, tam: .009 + r() * .018 }), arr: .01, bucle: 9, turb: .7, c0: por(k.l, .5), c1: por(k.l, .8) });
    this.an = new Anillo(por(k.l, 1.1), { tam: 4.6 * k.f, orden: 4 }); this.an.u.uArc.value = arco;
    esc.add(this.fondo, this.haces, this.humo, this.an, this.imana, this.gotas, this.est, this.lluvia, this.motas);
    Object.assign(s, { f: .2, conv: 0, gris: 0, halo: 0, haces: 0, a: 0, brilloC: 0, sal: 0, vida: 0, tiem: 0, ry: -.2, cerca: 0, luz: .3 });
    tl.to(s, { gris: .85, f: .08, luz: .12, duration: .6 }, .1).to(s, { ry: .14, duration: B - .85, ease: 'sine.inOut' }, 0).to(s, { f: .5, luz: .35, duration: 1.2 }, A).to(s, { conv: 1, duration: B - A - .1, ease: 'power1.in' }, A).to(s, { halo: .55 * k.f, duration: B - A, ease: 'power2.in' }, A).to(s, { tiem: k.f, duration: B - A - .4, ease: 'power2.in' }, A).to(s, { cerca: 1, duration: B - A, ease: 'power1.in' }, A)
      .to(s, { ry: Math.PI * 2, duration: .85, ease: 'power3.in' }, B - .85).to(s, { tiem: 0, duration: .05 }, B - .05)
      .to(s, { sal: k.sal, duration: .6, ease: 'back.out(3.2)' }, B).to(s, { vida: 1, duration: .5 }, B).fromTo(s, { a: 0 }, { a: 1, duration: 1.1, ease: 'none', immediateRender: false }, B).fromTo(s, { brilloC: .2 * k.f }, { brilloC: 0, duration: .6, ease: 'power2.out', immediateRender: false }, B)
      .to(s, { e: 1 + .07 * k.f, duration: .1 }, B).to(s, { e: 1, duration: .8, ease: 'elastic.out(1,.45)' }, B + .1).to(s, { cerca: 0, duration: .5, ease: 'power3.out' }, B).to(s, { haces: .6 * k.f, f: .8, duration: .15 }, B).to(s, { haces: .32 * k.f, halo: .28, luz: .45, f: .65, duration: 1.8 }, B + .25).to(s, { ctrl: 1, duration: 1, ease: 'sine.inOut' }, B + .35);
    this.golpe(B, { flash: .1 * k.f, temblor: .85 * k.f, onda: .05 * k.f, zoom: .24 * k.f, expo: 1.08 }); this.final = B + 1.5; this.zonaF = [.5, .5, 420];
  }
  pon(carta) { this.carta?.remove(this.halo); if (this.carta) this.esc.remove(this.carta); this.carta = carta; carta.add(this.halo); this.esc.add(carta); return this; }
  cada(t) {
    const s = this.s, c = this.carta, u = c.u, k = this.k, M = this.M, x = s.x, z = s.rz, [cx, cy, al] = this.zonaF, metal = c.ficha.metal;
    encuadra(M, s, cx, cy, al * (1 + .16 * s.cerca)); M.cam.position.z = M.dist * s.camZ; M.cam.updateMatrixWorld(); this.fondo.u.uDes.value.set((cx - .5) * 2 * M.cam.aspect, (.5 - cy) * 2);
    s.x = x + Math.sin(t * 83) * .018 * s.tiem; s.rz = z + Math.sin(t * 67) * .014 * s.tiem; this.pose(c); s.x = x; s.rz = z;
    u.uTinte.value.set(...METAL[k.arco ? metal : 'bronce']); u.uTinte2.value.set(...METAL[k.arco ? metal : this.tipo]); u.uArco.value = k.arco ?? 0; u.uConv.value = s.conv; u.uGris.value = s.gris; u.uOro.value = this.tipo === 'plata' ? .5 : .5 + .5 * s.vida; u.uVida.value = Math.max(s.vida, 1 - s.gris); u.uBrillo.value = s.brilloC;
    c.saliente = k.arco && metal !== 'bronce' && s.sal < .05 ? .05 : s.sal;
    this.fondo.u.uF.value = s.f; this.fondo.prepara(M); this.halo.u.uK.value = s.halo; this.haces.u.uK.value = s.haces; this.an.pone(s.a);
  }
}
