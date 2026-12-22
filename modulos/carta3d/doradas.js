/* Las entradas de los héroes dorados. Cada uno llega con algo de su mito y
   termina igual que las demás cartas: en su lugar, de frente y quieta.
   Una entrada nueva es una clase que extiende Dorada: define su mundo, lo que
   pasa hasta el segundo `T` (cuando llega la carta) y llama a remate().
   La carta llega siempre TAPADA: se ve el marco, pero no quién es. Sigue el
   suspenso, igual para todas, y recién en `Tr` se descubre. Lo que festeja
   (pétalos, plumas, hojas) se cuenta desde Tr, no desde Tc.
   Qué cuenta cada una: Documentacion/direccion_visual_juego.md, sección 2 bis. */
import { Base, T, G, azar, mezcla, paso, borde } from './base.js';
import { METAL } from './carta.js';
import { Particulas, Humo, Halo, Anillo, Haces } from './efectos.js';
import { SU, foto, fotoNueva } from './efectos-dorados.js';
import { malla, materialPiedra, plano } from './formas.js';

export { T, G, azar, mezcla, paso, SU };
export const TAU = Math.PI * 2, por = (a, k) => a.map(x => x * k), mz = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
export const suave = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

const DE = { griega: () => import('./doradas-griega.js'), nordica: () => import('./doradas-nordica.js'), egipcia: () => import('./doradas-egipcia.js'), hindu: () => import('./doradas-hindu.js'), azteca: () => import('./doradas-azteca.js'), romana: () => import('./doradas-romana.js') };
// devuelve la escena lista para usar, o null si ese personaje no tiene entrada propia
export async function entradaDe(p, M, carta, oro = false) {
  const m = await DE[p.mitologia]?.(), C = m?.default[p.id]; if (!C) return null;
  const previo = await C.previo?.(); limpia(carta); carta.oro = oro; if (!oro) carta.u.uTapa.value = 1; carta.u.uTapaC.value.set(...velo(carta.ficha.luz)); if (C.refleja) foto(carta, M); return new C(M, carta, previo);
}
export function limpia(c) {
  const u = c.u; for (const [k, v] of Object.entries({ uQuema: 1, uTraza: 1.1, uFundido: 0, uConv: 0, uGris: 0, uVelo: 0, uArco: 0, uBrillo: 0, uLuzG: 1, uCorte: -99, uMojado: 0, uOro: .45, uSombra: 1, uVida: 1, uTapa: 0, uSil: 0, uLat: 0 })) u[k].value = v;
  u.uTinte.value.set(...METAL.bronce); u.uTinte2.value.set(...METAL.bronce); c.visible = true;
}

// el color de la bruma que tapa la carta: el de la luz, con los dorados un poco más rojizos para que no tiren a verde
const velo = L => L[0] > L[2] && L[0] > L[1] ? [L[0] * 1.2, L[1] * .88, L[2] * 1.0] : por(L, 1.15);
// segundos entre que la carta llega tapada y se descubre
export const ESPERA = 2.0;
/* La transformación a oro de un dorado usa el mismo mundo que su entrada, pero no la
   repite: arranca en `desde`, con la carta de bronce ya puesta y su mundo alrededor.
   El oro trepa por el marco mientras ese mundo se funde en él (`s.funde`). */
export const ESPERA_ORO = 3.1, ORO = [2.6, 1.6, .5];
// un bronce más oscuro y rojizo, para que ninguna luz lo haga parecer de oro antes de tiempo
const BRONCE = [.60, .31, .18];

export class Dorada extends Base {
  /* o: { L color de la luz, T segundo en que aparece la carta, fondo, motas, humo,
     fino: el piso lleva un dibujo que en el modo liviano no puede verse borroso } */
  constructor(M, c, { L = c.ficha.luz, T: Tc = 3.2, fino, fondo, chispas = 520, motas = 110, humo = true, luzD = [0, .2, .7] }) {
    super(M); this.carta = c; this.L = L; this.Tc = Tc; const oro = this.oro = !!c.oro, Tr = this.Tr = Tc + (oro ? ESPERA_ORO : ESPERA); c.u.uTapa.value = oro ? 0 : 1; c.u.uTapaC.value.set(...velo(L)); this.fondo = fondo; this.zonaF = [.5, .5, 420]; this.an = M.anchoVista; this.al = M.altoVista; const { esc, s } = this;
    if (fino) fondo.userData.fondo = .8;
    this.luzC = por(L, .7); this.luzD = luzD; this.flashC = [1, .97, .9]; this.leves = [];
    this.halo = new Halo(L); c.add(this.halo); this.haces = new Haces(por(L, .55), 10); this.anF = new Anillo(por(L, 1.2), { tam: 4.4, orden: 4 });
    esc.add(fondo, this.haces, this.anF, c);
    if (chispas) esc.add(this.sale = new Particulas({ tipo: 'chispa', n: chispas, semilla: 7, orden: 21, gen: r => { const a = r() * TAU, v = .8 + r() * 6; return { p: [Math.cos(a) * .95, Math.sin(a) * 1.3, .05], v: [Math.cos(a) * v, Math.sin(a) * v, (r() - .4) * 4], t0: Tr + r() * .04, vida: .6 + r() * 1.6, tam: .007 + r() * .012 }; }, arr: 2.2, grav: [0, -1.4, 0], turb: .8, estira: .020, c0: mz(por(L, 1.9), [3, 3, 3], .35), c1: L }));
    if (humo) esc.add(this.humoT = new Humo({ n: 20, semilla: 4, orden: 5, gen: (r, q) => { const a = q * TAU + r(); return { p: [Math.cos(a) * .8, Math.sin(a), -.7], v: [Math.cos(a) * 2.8, Math.sin(a) * 2.8, 0], t0: Tr + r() * .1, vida: 1.8 + r() * 1.2, tam: .8 + r() * .8 }; }, arr: 2.1, c0: por(L, .03).map(x => x + .02), c1: por(L, .08).map(x => x + .13), cn: por(L, .4), focoC: por(L, .3), radio: 1.6, k: .5 }));
    if (motas) esc.add(this.motas = new Particulas({ tipo: 'polvo', n: motas, semilla: 8, orden: 22, gen: r => ({ p: [(r() - .5) * 5, (r() - .5) * 5, (r() - .5) * 3.5], v: [(r() - .5) * .1, .05 + r() * .12, 0], t0: -r() * 9, vida: 9, tam: .008 + r() * .017 }), arr: .01, bucle: 9, turb: .7, c0: por(L, .8), c1: mz(L, [2, 2, 2], .4) }));
    // el suspenso: la luz se junta en la carta tapada; al descubrirse, llueven brasas
    esc.add(junta(oro ? mz(L, ORO, .6) : L, Tc + .35, Tr - Tc - .75, { n: 520, semilla: 31, radio: 1.7, giro: 4 }), new Particulas({ tipo: 'brasa', n: 260, semilla: 33, orden: 22, gen: r => { const a = r() * TAU, v = 1.5 + r() * 4.5; return { p: [Math.cos(a) * .9, Math.sin(a) * 1.2, .1], v: [Math.cos(a) * v, Math.sin(a) * v + 1.6, (r() - .3) * 3], t0: Tr + r() * .12, vida: 1.6 + r() * 2.2, tam: .010 + r() * .022 }; }, arr: 1.5, grav: [0, -1.5, 0], turb: .7, c0: mz(por(L, 1.7), [3, 3, 3], .25), c1: por(L, .8) }), this.anT = new Anillo(por(L, 1.5), { tam: 6.4, orden: 21 }));
    // ver: si la carta ya está en escena · zona: 0 en su mundo, 1 en su lugar de la pantalla
    Object.assign(s, { zona: 0, ver: 1, halo: 0, haces: 0, anf: 0, brilloC: 0, sal: .02, g: .3, r: 0, a: 0, b: 0, vin: .62, camZ: 1.04, miraY: -.14, camY: .35, expo: 1, tapa: 1, sil: 0, lat: 0, ant: 0, apaga: 1, acerca: 0, conv: 0, gris: 0, vida: 0, funde: 0 });
    if (oro) {
      Object.assign(s, { tapa: 0 }); this.desde = Tc + .62; const A = Tc + 1, B = Tr - .3;
      // gotas de oro que saltan del marco a medida que trepa
      esc.add(new Particulas({ tipo: 'chispa', n: 620, semilla: 7, orden: 21, gen: (r, q, i) => { const p = borde(1 - q * .98, i % 2 ? 1 : -1), g = r() * TAU, v = .3 + r() * 1.9; return { p: [p[0], p[1], .06], v: [Math.cos(g) * v, Math.sin(g) * v + .7, r() * 1.6], t0: A + (B - A) * (.14 + q * .8) + r() * .08, vida: .35 + r() * .8, tam: .007 + r() * .011 }; }, arr: 1.5, grav: [0, -3, 0], estira: .018, c0: [5, 3.4, 1.3], c1: [2.4, .9, .15] }),
        new Particulas({ tipo: 'chispa', n: 620, semilla: 41, orden: 21, gen: r => { const a = r() * TAU, v = .8 + r() * 6; return { p: [Math.cos(a) * .95, Math.sin(a) * 1.3, .05], v: [Math.cos(a) * v, Math.sin(a) * v, (r() - .4) * 4], t0: Tr + r() * .04, vida: .6 + r() * 1.5, tam: .007 + r() * .013 }; }, arr: 2.2, grav: [0, -1.5, 0], turb: .8, estira: .020, c0: [5, 3.4, 1.3], c1: [2.4, .9, .15] }),
        new Particulas({ tipo: 'brasa', n: 150, semilla: 10, orden: 22, gen: r => ({ p: [(r() - .5) * 4.4, 2.2 + r() * 1.6, (r() - .4) * 2], v: [(r() - .5) * .3, -.35 - r() * .5, 0], t0: Tr + .2 + r() * 5, vida: 4 + r() * 1.5, tam: .009 + r() * .020 }), arr: .02, bucle: 5.6, turb: 1.1, c0: [3.6, 2.5, .95], c1: [2.4, .9, .15] }));
    }
  }
  /* El final común. En `Tc` la carta llega tapada. Durante ESPERA el lugar se apaga, la cámara
     se acerca y la carta late tres veces, cada vez más seguido: en el último latido se adivina
     la silueta. Toma impulso, gira y en `Tr` se descubre: estalla la luz y todo se acomoda. */
  remate(o = {}) {
    if (this.oro) { this.remateOro(o); return; }
    const { tl, s, Tc: t, Tr: u } = this, ry = o.ry ?? 0, G1 = { flash: .16, temblor: .6, onda: .045, zoom: .2, expo: 1.18, ...o.golpe };
    // llega
    tl.set(s, { ver: 1 }, t).fromTo(s, { anf: 0 }, { anf: 1, duration: 1.1, ease: 'none', immediateRender: false }, t).fromTo(s, { brilloC: .18 }, { brilloC: 0, duration: .5, ease: 'power2.out', immediateRender: false }, t).fromTo(s, { e: 1.08 }, { e: 1, duration: .8, ease: 'elastic.out(1,.45)', immediateRender: false }, t).to(s, { haces: .28, halo: .5, luz: .9, duration: .15 }, t).to(s, { haces: .05, halo: .16, luz: .3, duration: .5 }, t + .2).to(s, { x: 0, y: 0, z: 0, rx: 0, rz: 0, ry, duration: .5, ease: 'power2.inOut' }, t + .1);
    this.golpe(t, { ...G1, flash: G1.flash * .5, onda: G1.onda * .6, zoom: 0, expo: 1.08 });
    // espera
    tl.to(s, { vin: 1.05, duration: 1.0, ease: 'sine.inOut' }, t + .25).to(s, { apaga: .62, duration: .9, ease: 'sine.inOut' }, t + .25).to(s, { acerca: .13, duration: ESPERA - .3, ease: 'sine.in' }, t + .3);
    [[.50, .55], [1.05, .8], [1.45, 1.1]].forEach(([d, k], i) => { tl.to(s, { lat: k, halo: .25 + k * .4, haces: .1 + k * .3, duration: .09, ease: 'power2.out' }, t + d).to(s, { lat: .08, halo: .2, haces: .06, duration: .34, ease: 'power2.out' }, t + d + .1).fromTo(s, { e: 1 + k * .035 }, { e: 1, duration: .3, ease: 'power2.out', immediateRender: false }, t + d).fromTo(s, { onda: .012 * k, ondaR: 0 }, { onda: 0, ondaR: .8, duration: .45, ease: 'power2.out', immediateRender: false }, t + d); if (i) tl.to(s, { sil: i / 2, duration: .15 }, t + d); });
    tl.fromTo(s, { temblor: 0 }, { temblor: .34, duration: .75, ease: 'power2.in', immediateRender: false }, u - .76).to(s, { e: .86, rx: -.10, duration: .34, ease: 'power2.out' }, u - .62).to(s, { ry: ry + TAU, duration: .50, ease: 'power3.in' }, u - .5).to(s, { lat: 1.5, haces: .5, halo: .8, duration: .3, ease: 'power2.in' }, u - .3);
    // se descubre
    tl.set(s, { ry }, u).to(s, { tapa: 0, duration: .55, ease: 'power2.out' }, u).set(s, { sil: 0 }, u + .6).to(s, { lat: 0, duration: .4 }, u).to(s, { vin: .62, duration: .5 }, u).to(s, { apaga: 1, acerca: 0, duration: .22, ease: 'power2.out' }, u).to(s, { rx: 0, duration: .3 }, u)
      .to(s, { sal: .16, duration: .6, ease: 'back.out(3)' }, u).fromTo(s, { ant: 0 }, { ant: 1, duration: 1.25, ease: 'none', immediateRender: false }, u).fromTo(s, { anf: 0 }, { anf: 1, duration: 1.1, ease: 'none', immediateRender: false }, u + .12).fromTo(s, { brilloC: .28 }, { brilloC: 0, duration: .65, ease: 'power2.out', immediateRender: false }, u)
      .fromTo(s, { e: 1.20 }, { e: 1, duration: .9, ease: 'elastic.out(1,.45)', immediateRender: false }, u).to(s, { haces: .75, halo: .8, luz: 1.4, duration: .12 }, u).to(s, { haces: .18, halo: .32, luz: .5, duration: 1.7 }, u + .25)
      .to(s, { ctrl: 1, duration: 1, ease: 'sine.inOut' }, u + .65).to(s, { zona: 1, duration: 1.15, ease: 'power2.inOut' }, u + .5);
    this.golpe(u, { flash: Math.max(.17, G1.flash * .8), temblor: Math.max(.8, G1.temblor), onda: Math.max(.06, G1.onda), zoom: .3, expo: 1.22 }); this.final = u + 1.7;
  }
  // La transformación: con la carta puesta, el lugar se apaga, el oro trepa y el mundo se funde en el marco
  remateOro(o = {}) {
    const { tl, s, Tc: t, Tr: u } = this, ry = o.ry ?? 0, A = t + 1, B = u - .3;
    tl.set(s, { ver: 1 }, t).set(s, { e: 1 }, t + .02).to(s, { halo: .3, haces: .08, luz: .5, duration: .4 }, t).to(s, { x: 0, y: 0, z: 0, rx: 0, rz: 0, ry, duration: .5, ease: 'power2.inOut' }, t + .1);
    tl.set(s, { conv: 0, gris: 0 }, this.desde - .02).to(s, { gris: .8, duration: .6, ease: 'sine.inOut' }, t + .95).to(s, { apaga: .72, vin: .95, duration: .8, ease: 'sine.inOut' }, t + .95).to(s, { acerca: .13, duration: u - t - .4, ease: 'sine.in' }, t + .4)
      .to(s, { conv: 1, duration: B - A, ease: 'power1.in' }, A).to(s, { funde: 1, duration: B - A, ease: 'power2.in' }, A).to(s, { halo: .85, haces: .45, duration: B - A, ease: 'power2.in' }, A).to(s, { ry: ry + .16, duration: 1.6, ease: 'sine.inOut' }, A)
      .fromTo(s, { temblor: 0 }, { temblor: .4, duration: 1.1, ease: 'power2.in', immediateRender: false }, u - 1.1).to(s, { e: .86, rx: -.10, duration: .34, ease: 'power2.out' }, u - .62).to(s, { ry: ry + TAU, duration: .5, ease: 'power3.in' }, u - .5);
    // estalla: vuelve el color, el marco ya es de oro y el mundo se abre otra vez alrededor
    tl.set(s, { ry }, u).to(s, { gris: 0, duration: .25 }, u).to(s, { vida: 1, duration: .5 }, u).to(s, { funde: 0, duration: .9, ease: 'back.out(1.5)' }, u + .05).to(s, { apaga: 1, acerca: 0, duration: .22, ease: 'power2.out' }, u).to(s, { vin: .6, duration: .5 }, u).to(s, { rx: 0, duration: .3 }, u)
      .to(s, { sal: .19, duration: .6, ease: 'back.out(3.2)' }, u).fromTo(s, { ant: 0 }, { ant: 1, duration: 1.25, ease: 'none', immediateRender: false }, u).fromTo(s, { anf: 0 }, { anf: 1, duration: 1.1, ease: 'none', immediateRender: false }, u + .14).fromTo(s, { brilloC: .32 }, { brilloC: 0, duration: .7, ease: 'power2.out', immediateRender: false }, u)
      .fromTo(s, { e: 1.22 }, { e: 1, duration: .9, ease: 'elastic.out(1,.45)', immediateRender: false }, u).to(s, { haces: .85, halo: .9, luz: 1.4, duration: .12 }, u).to(s, { haces: .3, halo: .42, luz: .55, duration: 1.7 }, u + .25)
      .to(s, { ctrl: 1, duration: 1, ease: 'sine.inOut' }, u + .9).to(s, { zona: 1, duration: 1.15, ease: 'power2.inOut' }, u + .85);
    this.golpe(u, { flash: .2, temblor: .95, onda: .065, zoom: .32, expo: 1.24 }); this.final = u + 2.1;
  }
  enfoca() {
    const { M, s } = this, [cx, cy, al] = this.zonaF, k = s.zona, lejos = 2.8 * M.h / al / 2 / Math.tan(M.cam.fov * Math.PI / 360) / M.dist;
    M.cam.setViewOffset(M.w, M.h, (.5 - cx) * M.w * k, (.5 - cy) * M.h * k, M.w, M.h);
    return this.v3 = { camX: s.camX, camY: mezcla(s.camY, 0, k), miraY: mezcla(s.miraY, 0, k), camZ: mezcla(s.camZ * (1 - s.acerca), lejos, k) };
  }
  avanza(t) { super.avanza(t); this.M.mFin.uniforms.expo.value *= this.s.apaga; }
  cada(t) {
    const s = this.s, c = this.carta, f = this.fondo.u; c.visible = s.ver > .5; this.pose(c); c.u.uBrillo.value = s.brilloC; c.u.uTapa.value = s.tapa; c.u.uSil.value = s.sil; c.u.uLat.value = s.lat; if (this.oro) this.dora(t); c.saliente = s.sal; this.anT.pone(s.ant); this.anT.position.set(s.x, s.y, .2);
    this.halo.u.uK.value = s.halo; this.haces.u.uK.value = s.haces; this.anF.pone(s.anf); this.anF.position.set(s.x, s.y, 0); this.haces.position.set(s.x, s.y, -.6);
    if (f.uG) { f.uG.value = s.g; f.uR.value = s.r; f.uA.value = s.a; f.uB.value = s.b; } if (this.constructor.refleja) f.uRefK.value = s.ver * .8; this.vive?.(t); if (t >= this.Tr && !this.vista) { this.vista = true; fotoNueva(c, this.M, this.halo); } this.fondo.prepara(this.M, this.constructor.refleja ? c : null);
  }
  dora(t) {
    this.luzPropia ??= this.luzC; const { s, L } = this, u = this.carta.u, k = t < this.Tr ? s.conv * .55 : .8, luz = mz(L, ORO, k);
    u.uTinte.value.set(...BRONCE); u.uTinte2.value.set(...METAL.oro); u.uConv.value = s.conv; u.uGris.value = s.gris; u.uOro.value = .5 + .5 * s.vida; this.halo.u.uC?.value.set(...luz); this.haces.u.uC?.value.set(...por(luz, .55)); this.anT.u.uC?.value.set(...por(ORO, 1.3)); this.luzC = mz(this.luzPropia, por(ORO, .6), k);
    // donde la luz viene de atrás el marco quedaba apagado: al dorarse, la luz pasa al frente
    this.dirPropia ??= this.luzD; this.luzD = mz(this.dirPropia, [0, .2, .7], Math.min(1, s.conv * 1.2));
  }
  alLiviano() { this.leves.forEach(x => { x.visible = false; }); }
  // al cerrar: la carta queda como nueva y se libera todo lo demás
  suelta() {
    const c = this.carta; c.remove(this.halo); this.halo.geometry.dispose(); this.halo.material.dispose(); limpia(c); c.fotoFrente?.dispose(); c.fotoDorso?.dispose(); c.fotoFrente = c.fotoDorso = null; this.esc.remove(c); this.M.cam.clearViewOffset();
    this.esc.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => m?.dispose()); }); this.tl.kill();
  }
}

/* ---------- Lo que se repite entre entradas ---------- */

// chispas que se juntan en un punto entre t0 y t0+d
export const junta = (L, t0, d, { n = 420, semilla = 3, meta = [0, 0, 0], radio = 1.5, giro = 3 } = {}) => new Particulas({ tipo: 'chispa', n, semilla, orden: 21, gen: r => { const a = r() * TAU, q = radio + r() * 2.4; return { p: [meta[0] + Math.cos(a) * q, meta[1] + Math.sin(a) * q * 1.15, meta[2] + (r() - .5) * 2.2], t0: t0 + r() * d, vida: .4 + r() * .4, tam: .007 + r() * .011 }; }, meta, atrae: .9, giro, estira: .018, c0: por(L, .9), c1: mz(por(L, 1.8), [3, 3, 3], .3) });
// salpicón o chispazo desde un punto
export const salto = (tipo, t0, { p = [0, SU, 0], n = 360, semilla = 6, v = 5, ancho = 1, arriba = 1, grav = -6, c0, c1, tam = .012, vida = 1.2, suelo = SU, dura = .06 }) => new Particulas({ tipo, n, semilla, orden: 21, gen: r => { const a = r() * TAU, k = v * (.2 + r() * .8); return { p: [p[0] + (r() - .5) * ancho, p[1] + .05, p[2] + (r() - .5) * ancho * .4], v: [Math.cos(a) * k * .7, arriba * k * (.4 + r() * .8), Math.sin(a) * k * .5], t0: t0 + r() * dura, vida: vida * (.5 + r() * .8), tam: tam * (.5 + r() * r() * 1.8) }; }, arr: 1.1, grav: [0, grav, 0], suelo, estira: tipo === 'gota' ? .010 : .022, c0, c1 });
// niebla baja que corre por el piso
export const bruma = (c, { k = .28, n = 18, semilla = 9, y = SU + .2, orden = 9, z0 = -2.6, z1 = .6, ancho = 6 * Math.max(1, innerWidth / innerHeight * .95) } = {}) => new Humo({ n, semilla, orden, nace: false, prof: false, rota: 1, gen: r => ({ p: [(r() - .5) * ancho, y + r() * .2, z0 + r() * (z1 - z0)], v: [.12 + r() * .12, 0, 0], t0: -r() * 9, vida: 9, tam: .9 + r() * .9 }), arr: .01, bucle: 9, c0: por(c, .72), c1: c, k, foco: [0, -1.5, 0], focoC: por(c, .8), radio: 1.5 });
export const polvareda = (t0, c, { n = 26, semilla = 3, k = .6, y = SU, v = 3, orden = 9, z = -.4 } = {}) => new Humo({ n, semilla, orden, prof: false, gen: (r, q) => { const a = q * TAU + r() * .3, w = v * (.6 + r() * .8); return { p: [Math.cos(a) * .5, y + .05 + r() * .12, z], v: [Math.cos(a) * w, .5 + r() * .7, z * (.5 + r())], t0: t0 + r() * .08, vida: 1.6 + r() * 1.4, tam: .5 + r() * .75 }; }, arr: 2.3, suelo: y + .1, c0: por(c, .5), c1: c, k, foco: [0, y + .6, .3], focoC: por(c, .7), radio: 1.3 });
export const vuelta = (a, r, y = 0) => [Math.cos(a) * r, y, Math.sin(a) * r * .62];
// un dibujo de luz hecho con una fórmula, sobre un cuadrado de lado 2
export const disco = (frag, u, tam, orden = 3, extra = {}) => { const m = malla(new T.PlaneGeometry(2, 2), plano('uniform float uK;' + frag, u, { depthTest: false, ...extra })); m.scale.setScalar(tam); m.renderOrder = orden; return m; };
// una forma maciza (roca, barco, montaña)
export const piedra = (g, o = {}) => { const m = malla(g, materialPiedra({ uLp: { value: new T.Vector3(...(o.lp ?? [0, 1, 1])) }, uLc: { value: new T.Vector3(...(o.lc ?? [1, 1, 1])) }, uK: { value: o.k ?? .6 }, uEsc: { value: o.esc ?? 1 }, uFx: { value: 1 } })); m.material.transparent = true; m.material.blending = T.NoBlending; m.renderOrder = 2; return m; }; // va con las transparentes para que el fondo no la tape
