/* La vitrina de la Colección: la carta abierta, flotando en la luz de su
   mitología. Se mueve con el dedo o con el teléfono y gira para mostrar el
   dorso. Si completó su historia queda viva: en vez de la sala se ve su mundo
   (lugares.js). La página decide dónde va la carta; sin 3D, abrirVitrina rechaza y
   queda la carta plana que ya está dibujada en ese lugar. */
import { Base, vivir, gsap, aliviaHumo } from './base.js';
import { EQUIPO, piso } from './motor.js';
import { Carta, suelta, AL, METAL } from './carta.js';
import { Particulas, Humo, Halo, Haces, sala } from './efectos.js';
import { LUZ_MITO } from './apertura.js';

const por = (a, k) => a.map(x => x * k);

class Vitrina extends Base {
  constructor(M) {
    super(M); const { esc, s } = this; Object.assign(s, { vin: .6, brillo: .42, ctrl: 1, giro: 0, ver: 0, f: .55, haces: 0, sube: 0, claro: 0 }); this.sala = esc; this.luzD = [0, .3, .7];
    this.fondo = sala([1, 1, 1]); this.halo = new Halo([1, 1, 1]); this.halo.u.uLengua.value = 1; this.haces = new Haces([1, 1, 1], 10);
    this.humo = new Humo({ n: 14, semilla: 6, orden: 4, gen: (r, q) => ({ p: [(q - .5) * 3.6, -1.9 + r() * .4, -.8 - r() * .8], v: [(r() - .5) * .35, .16 + r() * .22, 0], t0: -r() * 9, vida: 9, tam: 1.0 + r() * .8 }), arr: .05, bucle: 9, nace: false, c0: [.02, .015, .04], c1: [.13, .11, .19], focoC: [.1, .1, .1], foco: [0, -.6, 0], radio: 1.7, k: .40 });
    this.motas = new Particulas({ tipo: 'polvo', n: 120, semilla: 8, orden: 22, gen: r => ({ p: [(r() - .5) * 5, (r() - .5) * 6, (r() - .5) * 3.5], v: [(r() - .5) * .1, .05 + r() * .12, 0], t0: -r() * 9, vida: 9, tam: .008 + r() * .017 }), arr: .01, bucle: 9, turb: .7, c0: [1, 1, 1], c1: [1, 1, 1] });
    // chispas que bajan alrededor de las cartas de plata, oro y arcoíris
    this.lluvia = new Particulas({ tipo: 'brasa', n: 70, semilla: 10, orden: 22, gen: r => ({ p: [(r() - .5) * 3.6, 1.9 + r() * .9, (r() - .4) * 1.6], v: [(r() - .5) * .3, -.3 - r() * .4, 0], t0: -r() * 6, vida: 5 + r(), tam: .008 + r() * .014 }), arr: .02, bucle: 6, turb: 1.1, c0: [1, 1, 1], c1: [1, 1, 1] });
    esc.add(this.fondo, this.haces, this.humo, this.motas, this.lluvia); this.zona = () => null; this.z = null; this.quieta = true; this.hasta = 0; this.l = [1, 1, 1];
    for (const x of ['pointerdown', 'pointermove']) addEventListener(x, () => { this.hasta = (this.tA ?? 0) + 12; });
  }
  get activa() { return !!this.carta && this.s.ver > .01 && ((this.tA ?? 0) < this.hasta || !!this.mueve?.isActive()); }
  alMedir() { this.z = this.zona() ?? this.z; }
  pon(carta, mito, arco) {
    this.quita(); this.carta = carta; const l = this.l = LUZ_MITO[mito] ?? carta.ficha.luz, brilla = carta.ficha.metal !== 'bronce' || arco; carta.add(this.halo); this.esc.add(carta);
    Object.assign(carta.u.uConv, { value: arco ? 1 : 0 }); carta.u.uArco.value = arco ? 1 : 0; carta.saliente = brilla ? .15 : .06; this.brilla = brilla;
    this.luzC = por(l, .6); this.fondo.u.uCo.value.set(...por(l, .8)); for (const [x, k] of [[this.halo, 1], [this.haces, .62]]) { x.u.uC.value.set(...por(l, k)); x.u.uArc.value = arco ? 1 : 0; }
    this.motas.u.uC0.value.set(...por(l, .5)); this.motas.u.uC1.value.set(...por(l, .85)); this.lluvia.visible = brilla; this.lluvia.u.uArc.value = arco ? 1 : 0; this.lluvia.u.uC0.value.set(...por(l, 1.5)); this.lluvia.u.uC1.value.set(...por(l, .8));
    this.alMedir(); this.hasta = (this.tA ?? 0) + 12;
  }
  // el mundo `W` toma el lugar de la sala, ya pasada su entrada
  puebla(carta, W, arco) {
    this.quita(); this.carta = carta; this.vivo = W; this.esc = W.esc; const m = METAL[carta.ficha.metal]; this.tono = u => { u.uTinte.value.set(...m); u.uTinte2.value.set(...m); u.uArco.value = u.uConv.value = arco ? 1 : 0; u.uGris.value = 0; };
    for (const x of [W.halo, W.haces]) if (x.u.uArc) x.u.uArc.value = arco ? 1 : 0;
    if (this.M.liviano) { aliviaHumo(W.esc); W.alLiviano(); }
    this.brilla = true; this.t0 = Math.max(W.final, W.tl.duration()) + .1; W.zonaF = this.lugarZ(); W.avanza(this.t0); this.desde = null; this.s.claro = 0; this.hasta = (this.tA ?? 0) + 12;
  }
  lugarZ() { this.alMedir(); const { M, z } = this; return z ? [z.x / M.w, z.y / M.h, z.alto] : [.5, .5, 420]; }
  avanza(t) {
    const W = this.vivo; if (!W) { super.avanza(t); return; }
    const { M, s, z } = this, u = this.carta.u; this.tA = t; this.desde ??= t; if (z) W.zonaF = [z.x / M.w, z.y / M.h, z.alto];
    Object.assign(W.s, { ver: s.ver > .002 ? 1 : 0, e: .9 + .1 * s.ver, ry: s.ry + s.giro * Math.PI + (M.reducido ? 0 : Math.sin(t * .55) * .10) }); u.uLuzG.value = 1;
    W.avanza(this.t0 + t - this.desde); this.tono(u); u.uLuzG.value *= s.ver; M.mFin.uniforms.expo.value *= s.claro;
  }
  quita() { if (this.vivo) { this.vivo.suelta(); suelta(this.carta); this.carta = this.vivo = null; this.esc = this.sala; } if (!this.carta) return; this.carta.remove(this.halo); this.esc.remove(this.carta); suelta(this.carta); this.carta = null; }
  cada(t) {
    const { M, s, carta: c, z } = this, cam = M.cam; this.tA = t; cam.clearViewOffset(); cam.position.set(M.incl.x * .25, 0, M.dist); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    if (z) this.fondo.u.uDes.value.set((z.x / M.w - .5) * 2 * cam.aspect, (.5 - z.y / M.h) * 2);
    this.fondo.u.uF.value = s.f; this.haces.u.uK.value = s.haces * s.ver; this.halo.u.uK.value = (this.brilla ? .34 : .24) * s.ver;
    if (c) {
      c.visible = s.ver > .002 && !!z; if (z) {
        const X = (z.x / M.w - .5) * M.anchoVista, Y = (.5 - z.y / M.h) * M.altoVista, e = z.alto / M.h * M.altoVista / AL; this.haces.position.set(X, Y, -.8);
        s.x = X; s.y = Y; s.e = e * (.9 + .1 * s.ver); const ry = s.ry; s.ry = ry + s.giro * Math.PI + (M.reducido ? 0 : Math.sin(t * .55) * .10); this.pose(c); s.ry = ry; c.u.uLuzG.value = s.ver; c.u.uBrillo.value = s.sube;
      }
    }
    this.fondo.prepara(M);
  }
}

/* Arranca la vitrina en `lienzo`. Mientras no hay carta abierta no dibuja nada. */
export async function abrirVitrina(lienzo) {
  const v = await vivir(lienzo, M => new Vitrina(M), { inclina: true }), E = v.E, s = E.s; let pedido = 0;
  const anima = (a, d, e) => new Promise(ok => { if (E.M.reducido) d = 0; E.mueve = gsap.to(s, { ...a, duration: d, ease: e, onComplete: ok, onInterrupt: ok }); });
  // el mundo se arma mientras se ve la carta plana; si algo falla, queda la sala
  async function mundo(p, c) {
    try { const { mundoVivo } = await import('./lugares.js'); if (!E.M.w) v.medir(); const W = await mundoVivo(p, E.M, c); E.M.r.setRenderTarget(E.M.rt); await E.M.r.compileAsync(W.esc, E.M.cam); return W; }
    catch (e) { console.warn('Sin mundo propio:', e); E.fallo = p.id; return null; }
  }
  // detrás del dorso o de la historia el mundo baja la luz, para leer tranquila
  const atenua = () => gsap.to(s, { claro: .45, duration: .5 });
  return {
    prueba: v, alCortarse: v.alCortarse,
    zona(f) { E.zona = f; }, mide() { E.alMedir(); },
    // muestra a un personaje; responde si llegó a mostrarse (puede haberse pedido otro mientras cargaba)
    // `viva`: completó su historia. En un equipo que está al límite, o si pidió menos movimiento, sigue la sala
    async muestra(p, { metal, arco, viva = false, desdeDorso = false }) {
      const n = ++pedido; E.quieta = false; viva &&= !matchMedia('(prefers-reduced-motion: reduce)').matches && !(E.M.liviano && EQUIPO.calidad <= piso() + .01);
      if (E.carta?.idp !== p.id || E.carta.ficha.metal !== metal || E.arco !== arco || (viva && !E.vivo && E.fallo !== p.id)) { gsap.killTweensOf(s); s.ver = 0; const c = await Carta.crea(p, metal); if (n !== pedido) { suelta(c); return false; }
        const W = viva ? await mundo(p, c) : null; if (n !== pedido) { W?.suelta(); suelta(c); return false; }
        E.arco = arco; if (W) E.puebla(c, W, arco); else E.pon(c, p.mitologia, arco); }
      E.M.reducido = matchMedia('(prefers-reduced-motion: reduce)').matches; E.alMedir(); s.giro = desdeDorso ? -.5 : 0; s.ry = desdeDorso ? 0 : -.35; if (desdeDorso) s.ver = 1; else s.sube = .10;
      gsap.to(s, { claro: 1, duration: .8, ease: 'power2.out' }); anima({ ver: 1, giro: 0, ry: 0, sube: 0, haces: E.brilla ? .30 : .16 }, desdeDorso ? .34 : .7, 'power3.out'); return true;
    },
    // gira hasta quedar de canto: ahí la página muestra el dorso
    get viva() { return !!E.vivo; },
    async gira() { await anima({ giro: .5 }, .26, 'power2.in'); s.ver = 0; atenua(); },
    esconde() { gsap.killTweensOf(s); s.ver = 0; atenua(); },
    cierra() { pedido++; gsap.killTweensOf(s); s.ver = 0; E.quita(); E.quieta = true; },
  };
}
