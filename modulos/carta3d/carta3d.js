/* La carta en 3D, compartida por el Oráculo y la Colección.
   Tres entradas: abrirConPistas (modo fácil), revelar (la carta ya está
   adivinada) y convertir (plata, oro o arcoíris). Cada una se resuelve cuando
   la jugadora cierra la escena, con lo que eligió. Si el dispositivo no puede
   con el 3D o falta un archivo, rechaza la promesa antes de mostrar nada y el
   módulo que llamó usa su versión anterior.
   Reglas y límites: Documentacion/direccion_visual_juego.md. */
import { Motor, G, textura } from './motor.js';
import { Carta, suelta } from './carta.js';
import Apertura from './apertura.js';
import Convierte from './convierte.js';

const FASES = ['luz', 'p1', 'sil', 'p3'];
const LUZ = { griega: 'Luz dorada: viene de los mitos griegos', nordica: 'Luz de hielo: viene de los mitos nórdicos', romana: 'Luz de cobre: viene de los mitos romanos' };
const TIPO_METAL = { dorado: 'oro', plateado: 'plata' };
const mezclar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

let M, raiz, lienzo, $, ap, cv = {}, actual = null, carta = null, t = 0, antes = 0, corre = 0, cuadros = [], baja = null, juego = null;

/* ---------- Preparación ---------- */

let comun; const cargarComun = () => comun ??= Promise.all([
  textura('imagenes/carta3d/comun/ruido.webp', { rep: true }), textura('imagenes/carta3d/comun/humo.jpg', { mips: false }),
  document.fonts.load('800 40px Cinzel', 'Áé'), document.fonts.load('700 40px Cinzel', 'Áé'),
]).then(r => { G.uN.value = r[0]; G.tHumo.value = r[1]; }).catch(e => { comun = null; throw e; });

function armar() {
  if (M) return;
  raiz = document.createElement('div'); raiz.className = 'c3d'; raiz.hidden = true; raiz.tabIndex = -1; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true');
  raiz.innerHTML = `<canvas class="c3d-lienzo" aria-hidden="true"></canvas>
    <button class="c3d-volver" type="button">← Volver</button>
    <div class="c3d-panel c3d-fuera"><ul class="c3d-pistas" aria-live="polite"></ul><div class="c3d-nombres" role="group" aria-label="¿Quién es?"></div><p class="c3d-ayuda">Si fallás, te da otra pista</p></div>
    <div class="c3d-fin"><p class="c3d-sello" role="status"></p><p class="c3d-texto"></p><div class="c3d-acciones"></div></div>`;
  $ = c => raiz.querySelector('.c3d-' + c); lienzo = $('lienzo');
  M = new Motor(lienzo); document.body.appendChild(raiz);
  lienzo.addEventListener('pointerdown', e => { baja = [e.clientX, e.clientY, performance.now()]; M.puntero.activo = true; lienzo.setPointerCapture(e.pointerId); mueve(e); });
  lienzo.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') M.puntero.activo = true; mueve(e); });
  for (const n of ['pointerup', 'pointercancel']) lienzo.addEventListener(n, e => { if (baja && n === 'pointerup' && Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) < 10 && performance.now() - baja[2] < 350) toca(); baja = null; if (e.pointerType !== 'mouse') M.puntero.activo = false; });
  lienzo.addEventListener('pointerleave', () => { M.puntero.activo = false; });
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); const j = juego; reinicia(); j?.falla(new Error('El dispositivo cortó el 3D')); });
  $('volver').addEventListener('click', () => cierra('volver'));
  raiz.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('volver').hidden) cierra('volver'); });
  addEventListener('resize', () => { if (juego) medir(); });
}
// el contexto se perdió: la próxima vez se arma todo de nuevo
function reinicia() { cancelAnimationFrame(corre); raiz.remove(); document.body.classList.remove('c3d-abierto'); M = ap = actual = carta = comun = juego = null; cv = {}; }

const mueve = e => { const [x, y] = actual?.vista && actual.ev.abre > 1e8 ? actual.vista : [.5, .5]; M.puntero.x = (e.clientX / innerWidth - x) * 2; M.puntero.y = (y - e.clientY / innerHeight) * 2; };

// junta todo antes de mostrar: si algo falta, quien llamó todavía está a tiempo de usar su versión anterior
async function entra(p, metal, elige) {
  if (juego) cierra('otra');
  if (!p.imagen) throw new Error('Sin ilustración');
  armar(); const [c] = await Promise.all([Carta.crea(p, metal), cargarComun()]);
  const vieja = carta; carta = c; const nueva = elige(c); actual = nueva.escena; if (vieja && vieja.idp !== c.idp) suelta(vieja);
  raiz.hidden = false; raiz.setAttribute('aria-label', nueva.titulo); document.body.classList.add('c3d-abierto'); $('fin').classList.remove('c3d-ve'); $('panel').classList.add('c3d-fuera'); $('volver').hidden = true;
  M.reducido = matchMedia('(prefers-reduced-motion: reduce)').matches; t = 0; antes = 0; cuadros = [];
  return new Promise((ok, falla) => {
    juego = { p, ok, falla, listo: false, estallo: false, dichas: 0, vistas: new Set, foco: document.activeElement, ...nueva };
    try { nueva.arma?.(); medir(); M.r.setRenderTarget(M.rt); actual.avanza(0); M.r.compile(actual.esc, M.cam); } catch (e) { reinicia(); falla(e); return; }
    raiz.focus({ preventScroll: true }); cancelAnimationFrame(corre); corre = requestAnimationFrame(bucle);
  });
}
function cierra(que) {
  if (!juego) return; const j = juego; juego = null; cancelAnimationFrame(corre); raiz.hidden = true; document.body.classList.remove('c3d-abierto'); j.foco?.isConnected && j.foco.focus?.({ preventScroll: true }); j.ok(que);
}

/* ---------- Las tres entradas ---------- */

let apto;
export function puede() {
  if (apto === undefined) try { const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); apto = !!g; g?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { apto = false; }
  return apto;
}
// deja listas las texturas comunes para que la primera carta abra enseguida
export const calentar = () => cargarComun().catch(() => { });

/* alAcertar guarda el descubrimiento apenas se adivina; alPista, alErrar y alEstallar son para el sonido. */
export const abrirConPistas = o => entra(o.personaje, 'bronce', c => ({
  ...o, tipo: 'abrir', titulo: 'Adiviná quién es', escena: (ap ??= new Apertura(M)).pon(c, o.personaje.mitologia),
  arma() {
    $('pistas').innerHTML = '<li class="c3d-nueva">¿Quién es? Contestá cuando quieras</li>'; $('ayuda').hidden = false; $('volver').hidden = false;
    $('nombres').replaceChildren(...o.nombres.map(x => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x.nombre; b.dataset.id = x.id; b.addEventListener('click', () => contesta(x.id, b)); return b; }));
    $('panel').classList.remove('c3d-fuera');
  },
}));
export const revelar = o => entra(o.personaje, 'bronce', c => ({ ...o, tipo: 'abrir', titulo: 'Se abre la carta', escena: (ap ??= new Apertura(M)).pon(c, o.personaje.mitologia).directa(), arma() { if (M.reducido) ap.ev.abre = -ap.final; } }));
export const convertir = o => entra(o.personaje, TIPO_METAL[o.personaje.tier] ?? 'bronce', c => ({ ...o, titulo: 'La carta se convierte', escena: (cv[o.tipo] ??= new Convierte(M, o.tipo)).pon(c), arma() { if (M.reducido) t = actual.final; } }));

/* Nombres para elegir: el correcto y hasta cuatro de `pozo`, buscados para que
   cada pista descarte alguno. Uno de otra mitología cae con la luz, uno de
   cualidades lejanas cae con las dos primeras pistas y dos parecidos quedan
   hasta el final. No entra nadie nombrado en las propias pistas. */
export function elegirNombres(p, pozo) {
  const v = x => Object.values(x.atributos ?? {}), yo = v(p), lejos = x => v(x).reduce((s, n, i) => s + Math.abs(n - yo[i]), 0), dicho = (p.pistas_deduccion ?? []).join(' ');
  const resto = mezclar(pozo.filter(x => x.id !== p.id && !dicho.includes(x.nombre))), misma = resto.filter(x => x.mitologia === p.mitologia).sort((a, b) => lejos(a) - lejos(b)), otra = resto.filter(x => x.mitologia !== p.mitologia), s = [], pon = x => x && s.length < 4 && !s.includes(x) && s.push(x);
  pon(otra[0]); if (misma.length < 6) pon(otra[1]); pon(mezclar(misma.slice(misma.length >> 1))[0]); mezclar(misma.slice(0, Math.max(4, misma.length >> 2))).slice(0, 2).forEach(pon); [...misma, ...otra].forEach(pon);
  return mezclar([p, ...s]);
}

/* ---------- Durante la escena ---------- */

function zonas() {
  const W = innerWidth, H = innerHeight, ancho = W / H > 1.1, arriba = 62, caja = (cx, y0, y1, w) => [cx, (y0 + y1) / 2 / H, Math.max(120, Math.min(y1 - y0, w / .75))];
  actual.zonaF = ancho ? caja(.33, arriba, H - 28, W * .42) : caja(.5, arriba + 10, H - Math.max(146, $('fin').offsetHeight + 24), W * .74);
  if (juego.nombres) actual.zonaM = ancho ? caja(.27, arriba, H - 24, W * .40) : caja(.5, arriba + 6, Math.max(240, H - $('panel').offsetHeight - 14), W * .70); else if (actual === ap) ap.zonaM = actual.zonaF;
}
function medir() { M.medida(innerWidth, innerHeight, devicePixelRatio || 1); zonas(); }

function dice(f) {
  const L = $('pistas'), pon = (x, clase = '') => { const li = document.createElement('li'); li.className = 'c3d-nueva ' + clase; li.textContent = x; L.append(li); };
  if (!juego.dichas++) L.replaceChildren(); [...L.children].forEach(x => x.classList.remove('c3d-nueva'));
  if (f === 'luz') pon(LUZ[juego.p.mitologia] ?? juego.origen, 'c3d-luz');
  else if (f === 'p1') juego.pistas.slice(0, 2).forEach(x => pon(x));
  else if (f === 'sil') pon('Esta es su silueta', 'c3d-silueta');
  else { L.querySelector('.c3d-silueta')?.remove(); pon(juego.pistas[2]); }
  $('ayuda').hidden = f === 'p3'; zonas(); juego.alPista?.(f);
}
const adivinando = () => juego?.nombres && ap.ev.abre > 1e8;
// la luz y las dos primeras pistas llegan solas; la silueta y la tercera, una por cada fallo
function otraPista() { if (!adivinando()) return; const e = ap.ev, f = FASES.find(f => e[f] > t); if (f) e[f] = t; if (f === 'luz') e.p1 = t; }
function contesta(id, b) {
  if (!adivinando()) return;
  if (id !== juego.p.id) { b.disabled = true; ap.ev.mal = t; juego.alErrar?.(); const j = juego; setTimeout(() => { if (juego === j) otraPista(); }, M.reducido ? 0 : 450); return; }
  ap.ev.abre = M.reducido ? t - ap.final : t; $('panel').classList.add('c3d-fuera'); $('volver').hidden = true; juego.alAcertar?.();
}
const fin = () => actual === ap ? ap.ev.abre + ap.final : actual.final;
// un toque adelanta las primeras pistas o el final de la animación
function toca() { if (adivinando()) { if (ap.ev.p1 > t) otraPista(); } else if (t < fin()) t = fin(); }

function termina() {
  juego.listo = true; const S = $('sello'), A = $('acciones'), r = juego.alFinal();
  S.innerHTML = ''; const s = document.createElement('span'); s.textContent = r.sello; s.className = juego.tipo === 'abrir' ? '' : 'c3d-m-' + juego.tipo; S.append(s); $('texto').textContent = r.texto ?? '';
  A.replaceChildren(...r.acciones.map(([que, x], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.className = i ? '' : 'c3d-principal'; b.addEventListener('click', () => cierra(que)); return b; }));
  $('fin').classList.add('c3d-ve'); zonas();
}
function cuadro(dt) {
  t += dt;
  if (juego.nombres) for (const f of FASES) if (t >= ap.ev[f] && t < ap.ev.abre + .01 && !juego.vistas.has(f)) { juego.vistas.add(f); dice(f); }
  if (!juego.estallo && t > fin() - 1.55) { juego.estallo = true; juego.alEstallar?.(); }
  if (!juego.listo && t > fin() - .7) termina();
  M.mueve(dt, t); actual.avanza(t); M.dibuja(actual.esc);
}
function bucle(ms) {
  if (!juego) return; corre = requestAnimationFrame(bucle); if (document.hidden) { antes = 0; return; }
  const dt = antes ? Math.min((ms - antes) / 1000, .05) : 0; if (antes) mide(ms - antes); antes = ms; cuadro(dt);
}
// si no llega a la fluidez mínima, baja la resolución antes que los cuadros
function mide(d) { if (d > 250) return; cuadros.push(d); if (cuadros.length < 50) return; const m = cuadros.sort((a, b) => a - b)[25]; cuadros = []; if (m > 19 && M.calidad > .5) { M.calidad *= .82; medir(); } }

// para mirar un instante exacto en las pruebas de herramientas/
export const prueba = { cuadro(x, dt = 0) { cancelAnimationFrame(corre); if (actual === ap) ap.salta = true; t = x; cuadro(dt); actual.avanza(x); M.dibuja(actual.esc); return lienzo.toDataURL('image/jpeg', .9); }, ev: () => ap.ev, motor: () => M };
