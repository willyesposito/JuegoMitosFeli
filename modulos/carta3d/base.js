import { Motor, Ritmo, EQUIPO, T, G, azar, mezcla, paso, textura, conPendiente } from './motor.js';
// GSAP viene como script clásico, no como módulo: se carga con una etiqueta y se espera.
await new Promise((ok, falla) => { const e = document.createElement('script'); e.src = new URL('../../lib/gsap.min.js', import.meta.url).href; e.onload = ok; e.onerror = falla; document.head.append(e); });
export const gsap = window.gsap;
export { T, G, azar, mezcla, paso };
// lo que usan todas las escenas: ruido, humo y las letras de las placas
let comun;
export const cargarComun = () => comun ??= Promise.all([
  textura('imagenes/carta3d/comun/ruido.webp', { rep: true }), textura('imagenes/carta3d/comun/humo.jpg', { mips: false }),
  document.fonts.load('800 40px Cinzel', 'Áé'), document.fonts.load('700 40px Cinzel', 'Áé'),
]).then(r => { G.uN.value = r[0]; G.uNP.value = conPendiente(r[0]); G.tHumo.value = r[1]; }).catch(e => { comun = null; throw e; });
// si el aparato puede con el 3D
let apto;
export function puede() {
  if (apto === undefined) try { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); apto = !!g; g?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { apto = false; }
  return apto && !EQUIPO.plano;
}
export class Base {
  constructor(M) {
    this.M = M; this.esc = new T.Scene(); this.tl = gsap.timeline({ paused: true });
    // estado que anima la línea de tiempo
    this.s = { ctrl: 0, temblor: 0, camX: 0, camY: 0, camZ: 1, miraY: -.12, zoom: 0, expo: 1, flash: 0, onda: 0, ondaR: 0, brillo: .5, croma: .0018, calor: 0, vin: .55, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, e: 1, luz: 0 };
    this.flashC = [1, 1, 1]; this.luzC = [1, .8, .5]; this.luzD = [0, -.6, .8]; this.foco = [0, 0, 0];
  }
  avanza(t) {
    const { M, s } = this, c = M.cam; G.uT.value = t; this.tl.time(Math.min(Math.max(0, this.reloj ? this.reloj(t) : t), this.tl.duration()));
    const q = s.temblor * s.temblor * .16, n = (a, b) => Math.sin(t * a) * .6 + Math.sin(t * b + 1.3) * .4;
    const v = this.enfoca?.(t) ?? s; // las entradas doradas llevan la cámara de su mundo al lugar final de la carta
    c.position.set(v.camX + n(61, 97) * q + M.incl.x * .35 * s.ctrl, v.camY + n(73, 113) * q, M.dist * v.camZ);
    c.lookAt(n(57, 89) * q * .6, v.miraY + n(67, 101) * q * .6, 0); c.rotation.z += n(43, 71) * q * .09; c.updateMatrixWorld();
    G.uLuz.value.setRGB(...this.luzC); G.uLuzDir.value.set(...this.luzD).normalize(); G.uLuzK.value = s.luz;
    this.cada?.(t);
    const u = M.mFin.uniforms, f = M.pantalla(new T.Vector3(...this.foco));
    u.zoom.value = s.zoom; u.expo.value = s.expo; u.flash.value.set(...this.flashC, Math.max(0, s.flash)); u.onda.value.set(f.x, f.y, s.ondaR, s.onda); u.foco.value.copy(f); u.brillo.value = s.brillo; u.croma.value = s.croma; u.calor.value = s.calor; u.vin.value = s.vin;
  }
  pose(carta, s = this.s, t = G.uT.value) {
    const i = this.M.incl, k = s.ctrl;
    carta.position.set(s.x, s.y + Math.sin(t * 1.15) * .03 * k, s.z); carta.rotation.set(s.rx - i.y * .75 * k, s.ry + i.x * .95 * k, s.rz); carta.scale.setScalar(s.e); carta.prepara(this.M.cam);
  }
  golpe(t, { flash = .8, temblor = 1, onda = .05, zoom = .25, expo = 1.6 } = {}) {
    const { tl, s } = this;
    tl.fromTo(s, { flash }, { flash: 0, duration: .45, ease: 'power2.out', immediateRender: false }, t);
    if (temblor) tl.fromTo(s, { temblor }, { temblor: 0, duration: 1.0, ease: 'power1.out', immediateRender: false }, t);
    if (onda) tl.fromTo(s, { onda, ondaR: 0 }, { onda: 0, ondaR: 1.1, duration: .95, ease: 'power2.out', immediateRender: false }, t);
    if (zoom) tl.fromTo(s, { zoom }, { zoom: 0, duration: .6, ease: 'power3.out', immediateRender: false }, t);
    tl.fromTo(s, { expo }, { expo: 1, duration: .7, ease: 'power2.out', immediateRender: false }, t);
  }
}
// punto del borde de la carta: 0 arriba al centro, 1 abajo al centro
export function borde(s, lado = 1, an = 2.1, al = 2.8) { const a = s * Math.PI, x = Math.sin(a), y = Math.cos(a), k = Math.min(an / 2 / Math.max(1e-4, Math.abs(x)), al / 2 / Math.max(1e-4, Math.abs(y))); return [x * k * lado, y * k, 0]; }
// ubica la carta en una zona de la pantalla: centro (0 a 1) y alto en píxeles
export function encuadra(M, s, cx, cy, alto) { s.camZ = 2.8 * M.h / alto / 2 / Math.tan(M.cam.fov * Math.PI / 360) / M.dist; s.miraY = 0; M.cam.setViewOffset(M.w, M.h, (.5 - cx) * M.w, (.5 - cy) * M.h, M.w, M.h); }

// en modo liviano queda la mitad del humo, salteado para que no se vacíe un lado
export function aliviaHumo(esc) {
  esc.traverse(o => {
    if (!o.userData.humo || o.userData.aliviado) return; o.userData.aliviado = true; const g = o.geometry, n = g.instanceCount, m = Math.ceil(n / 2);
    for (const c of ['aP', 'aV', 'aD']) { const a = g.attributes[c], k = a.itemSize; for (let i = 1; i < m; i++) a.array.copyWithin(i * k, i * 2 * k, (i * 2 + 1) * k); a.needsUpdate = true; }
    g.instanceCount = m;
  });
}

/* Una escena siempre viva detrás de la pantalla de un módulo (Espejo, Ordená).
   `crea` recibe el motor y devuelve la escena, que tiene que decir si está `activa`
   (todos los cuadros) o de fondo (la mitad: alcanza y gasta menos batería).
   Con `inclina`, la escena acompaña el movimiento del teléfono.
   Rechaza si el dispositivo no puede con el 3D. */
export async function vivir(lienzo, crea, { inclina = false } = {}) {
  if (!puede()) throw new Error('sin 3D');
  await cargarComun();
  const M = new Motor(lienzo), E = crea(M), v = { M, E, t: 0, vivo: true, cuadro, medir }, ritmo = new Ritmo(() => !E.fin);
  function medir() { M.medida(innerWidth, innerHeight, devicePixelRatio || 1); E.alMedir?.(); if (M.liviano && !v.liviana) { v.liviana = true; aliviaHumo(E.esc); E.alLiviano?.(); } }
  function cuadro(dt, ver = true) { v.t += dt; M.mueve(dt, v.t); E.avanza(v.t); if (ver) { E.antes?.(); M.dibuja(E.esc); } E.despues?.(v.t); }
  const bucle = ms => {
    if (!v.vivo) return; requestAnimationFrame(bucle); if (document.hidden || E.quieta || document.body.classList.contains('c3d-abierto')) { ritmo.reinicia(); return; }
    const d = ritmo.toca(ms, E.activa); if (d < 0) return;
    if (EQUIPO.plano) { v.vivo = false; M.r.forceContextLoss(); return; } // no llega ni liviano: siguen las imágenes fijas
    if (M.cambios !== EQUIPO.cambios) medir();
    cuadro(Math.min(d / 1000, .05));
  };
  const mueve = e => { M.puntero.activo = e.type !== 'pointerup' && e.type !== 'pointercancel'; M.puntero.x = e.clientX / innerWidth * 2 - 1; M.puntero.y = 1 - e.clientY / innerHeight * 2; };
  for (const x of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) addEventListener(x, e => { if (E.activa) mueve(e); }, { passive: true });
  if (inclina) {
    // cómo se tiene el teléfono en reposo se va aprendiendo solo: cuenta el cambio, no la posición
    let base = null; addEventListener('deviceorientation', e => {
      if (e.gamma == null) return; const a = (screen.orientation?.angle ?? 0) * Math.PI / 180, g = e.gamma, b = e.beta, x = g * Math.cos(a) + b * Math.sin(a), y = b * Math.cos(a) - g * Math.sin(a);
      base ??= [x, y]; base[0] += (x - base[0]) * .01; base[1] += (y - base[1]) * .01; const c = v => Math.max(-1, Math.min(1, v / 22)); M.giro = { x: c(x - base[0]), y: c(y - base[1]) };
    });
  }
  addEventListener('resize', medir); medir(); M.r.setRenderTarget(M.rt); M.r.compile(E.esc, M.cam); requestAnimationFrame(bucle);
  v.alCortarse = f => lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); v.vivo = false; f(); });
  // para las pruebas: avanza `d` segundos y devuelve la imagen
  v.ir = d => { v.vivo = false; while (d > 0) { cuadro(Math.min(.05, d), d <= .05); d -= .05; } return lienzo.toDataURL('image/jpeg', .9); };
  return v;
}
