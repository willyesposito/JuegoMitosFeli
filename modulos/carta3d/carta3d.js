/* La carta en 3D, compartida por el Oráculo y la Colección.
   Tres entradas: abrirConPistas (modo fácil), revelar (la carta ya está
   adivinada) y convertir (plata, oro o arcoíris). Cada una se resuelve cuando
   la jugadora cierra la escena, con lo que eligió. Si el dispositivo no puede
   con el 3D o falta un archivo, rechaza la promesa antes de mostrar nada y el
   módulo que llamó usa su versión anterior.
   Reglas y límites: Documentacion/direccion_visual_juego.md. */
import { Motor, Ritmo, EQUIPO } from './motor.js';
import { cargarComun, puede, aliviaHumo } from './base.js';
import { Carta, suelta } from './carta.js';
import Apertura from './apertura.js';
import Convierte from './convierte.js';

const FASES = ['p1', 'p2', 'no', 'sil'];
const TIPO_METAL = { dorado: 'oro', plateado: 'plata' };
const mezclar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const ritmo = new Ritmo(() => !!juego?.listo);
let M, raiz, lienzo, $, ap, cv = {}, actual = null, carta = null, dorada = null, t = 0, corre = 0, baja = null, juego = null;

/* ---------- Preparación ----------
   Los botones y las letras son los de tema.css; los íconos, de iconos-ui.js. */

function armar() {
  if (M) return;
  raiz = document.createElement('div'); raiz.className = 'c3d'; raiz.hidden = true; raiz.tabIndex = -1; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true');
  raiz.innerHTML = `<canvas class="c3d-lienzo" aria-hidden="true"></canvas>
    <button class="moneda c3d-volver" type="button" aria-label="Volver">${iconoUI('volver')}</button>
    <div class="c3d-panel c3d-fuera"><ul class="c3d-pistas" aria-live="polite"></ul><div class="c3d-nombres" role="group" aria-label="¿Quién es?"></div><p class="c3d-ayuda">Si fallás, te da otra pista</p></div>
    <div class="c3d-fin"><p class="c3d-sello" role="status"></p><p class="c3d-texto"></p><div class="c3d-acciones"></div></div>`;
  $ = c => raiz.querySelector('.c3d-' + c); lienzo = $('lienzo');
  M = new Motor(lienzo); document.body.appendChild(raiz);
  lienzo.addEventListener('pointerdown', e => { baja = [e.clientX, e.clientY, performance.now()]; M.puntero.activo = true; lienzo.setPointerCapture(e.pointerId); mueve(e); });
  lienzo.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') M.puntero.activo = true; mueve(e); });
  for (const n of ['pointerup', 'pointercancel']) lienzo.addEventListener(n, e => { if (baja && n === 'pointerup' && Math.hypot(e.clientX - baja[0], e.clientY - baja[1]) < 10 && performance.now() - baja[2] < 350) toca(); baja = null; if (e.pointerType !== 'mouse') M.puntero.activo = false; });
  lienzo.addEventListener('pointerleave', () => { M.puntero.activo = false; });
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); if (e.target !== lienzo) return; const j = juego; reinicia(); j?.falla(new Error('El dispositivo cortó el 3D')); });
  $('volver').addEventListener('click', () => cierra('volver'));
  raiz.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('volver').hidden) cierra('volver'); });
  addEventListener('resize', () => { if (juego) medir(); });
}
// el contexto se perdió: la próxima vez se arma todo de nuevo
function reinicia() { cancelAnimationFrame(corre); dorada = null; raiz.remove(); document.body.classList.remove('c3d-abierto'); M = ap = actual = carta = juego = null; cv = {}; }

const mueve = e => { const [x, y] = actual?.vista && actual.ev.abre > 1e8 ? actual.vista : [.5, .5]; M.puntero.x = (e.clientX / innerWidth - x) * 2; M.puntero.y = (y - e.clientY / innerHeight) * 2; };

// junta todo antes de mostrar: si algo falta, quien llamó todavía está a tiempo de usar su versión anterior
async function entra(p, metal, elige) {
  if (juego) cierra('otra');
  if (!p.imagen) throw new Error('Sin ilustración');
  armar(); const [c] = await Promise.all([Carta.crea(p, metal), cargarComun()]);
  const vieja = carta; carta = c; const nueva = await elige(c); actual = nueva.escena; if (vieja && vieja.idp !== c.idp) suelta(vieja);
  raiz.hidden = false; raiz.setAttribute('aria-label', nueva.titulo); document.body.classList.add('c3d-abierto'); $('fin').classList.remove('c3d-ve'); $('panel').classList.add('c3d-fuera'); $('volver').hidden = true;
  M.reducido = matchMedia('(prefers-reduced-motion: reduce)').matches; t = 0; ritmo.reinicia();
  return new Promise((ok, falla) => {
    juego = { p, ok, falla, listo: false, estallo: false, dichas: 0, vistas: new Set, foco: document.activeElement, ...nueva };
    try { nueva.arma?.(); medir(); M.r.setRenderTarget(M.rt); actual.avanza(0); M.r.compile(actual.esc, M.cam); } catch (e) { reinicia(); falla(e); return; }
    raiz.focus({ preventScroll: true }); cancelAnimationFrame(corre); corre = requestAnimationFrame(bucle);
  });
}
function cierra(que) {
  if (!juego) return; const j = juego; juego = null; cancelAnimationFrame(corre); raiz.hidden = true; guardaDorada(); document.body.classList.remove('c3d-abierto'); j.foco?.isConnected && j.foco.focus?.({ preventScroll: true }); j.ok(que);
}

/* ---------- La entrada propia de cada dorado ----------
   Si algo falla (un archivo que falta, un equipo que no la puede armar) se usa la apertura común. */
async function traeDorada(p, c, oro = false) {
  if (p.tier !== 'dorado' || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  try {
    const { entradaDe } = await import('./doradas.js'); if (!M.w) M.medida(innerWidth, innerHeight, devicePixelRatio || 1);
    const E = await entradaDe(p, M, c, oro); if (!E) return null;
    // los dibujos se preparan antes de empezar, así el primer segundo no se traba
    M.r.setRenderTarget(M.rt); await M.r.compileAsync(E.esc, M.cam); return E;
  } catch (e) { console.warn('Sin entrada dorada:', e); return null; }
}
async function traeCierre(p, c) {
  const { cierreDe } = await import('./lugares.js'); if (!M.w) M.medida(innerWidth, innerHeight, devicePixelRatio || 1);
  const E = cierreDe(p, M, c); M.r.setRenderTarget(M.rt); await M.r.compileAsync(E.esc, M.cam); return E;
}
function guardaDorada() { const d = dorada; if (!d) return; dorada = null; d.suelta(); if (d.carta !== carta) d.carta.traverse(o => { o.geometry?.dispose(); [o.material].flat().forEach(m => m?.dispose()); }); }
// en modo fácil se arma mientras ella piensa, con otra copia de la carta
async function preparaDorada(j) {
  if (j.p.tier !== 'dorado') return; await new Promise(f => setTimeout(f, 900)); if (juego !== j) return;
  const c = await Carta.crea(j.p, 'bronce'), d = await traeDorada(j.p, c); if (!d) return;
  if (juego !== j || j.cambia || ap.ev.abre < 1e8) { d.suelta(); return; } dorada = d;
}
function pasaADorada() { juego.cambia = null; juego.nombres = null; actual = dorada; t = 0; medir(); }

/* ---------- Las tres entradas ---------- */

export { puede };
// deja listas las texturas comunes para que la primera carta abra enseguida
export const calentar = () => cargarComun().catch(() => { });
// en un juego que ya tiene su escena, la de la carta devuelve la memoria apenas termina
export function soltar() { if (!M || juego) return; const r = M.r; reinicia(); r.dispose(); r.forceContextLoss(); }

/* `pistas` son dos, de la historia; `descarta` recibe los ids que siguen en juego y
   devuelve el texto de la tercera. alAcertar guarda el descubrimiento apenas se adivina; alPista, alErrar y alEstallar son para el sonido. */
export const abrirConPistas = o => entra(o.personaje, 'bronce', c => ({
  ...o, tipo: 'abrir', titulo: 'Adiviná quién es', escena: (ap ??= new Apertura(M)).pon(c, o.personaje.mitologia),
  arma() {
    $('pistas').innerHTML = '<li class="c3d-nueva">¿Quién es? Contestá cuando quieras</li>'; $('ayuda').hidden = false; $('volver').hidden = false;
    $('nombres').replaceChildren(...o.nombres.map(x => { const b = document.createElement('button'); b.type = 'button'; b.className = 'boton'; b.textContent = x.nombre; b.dataset.id = x.id; b.addEventListener('click', () => contesta(x.id, b)); return b; }));
    $('panel').classList.remove('c3d-fuera'); preparaDorada(juego).catch(() => { });
  },
}));
export const revelar = o => entra(o.personaje, 'bronce', async c => {
  guardaDorada(); dorada = await traeDorada(o.personaje, c);
  return { ...o, tipo: 'abrir', titulo: 'Se abre la carta', escena: dorada ?? (ap ??= new Apertura(M)).pon(c, o.personaje.mitologia).directa(), arma() { if (M.reducido && !dorada) ap.ev.abre = -ap.final; } };
});
// un dorado se vuelve de oro en su propio mundo; una de bronce no cambia de metal y tiene su cierre
// corto (lugares.js); las de plata, y el arcoíris, usan la conversión común
export const convertir = o => entra(o.personaje, TIPO_METAL[o.personaje.tier] ?? 'bronce', async c => {
  guardaDorada(); if (o.tipo === 'oro') dorada = await traeDorada(o.personaje, c, true); else if (o.tipo === 'bronce') dorada = await traeCierre(o.personaje, c);
  return { ...o, titulo: o.tipo === 'bronce' ? 'Historia completa' : 'La carta se convierte', escena: dorada ?? (cv[o.tipo] ??= new Convierte(M, o.tipo)).pon(c), arma() { t = M.reducido ? actual.final : actual.desde ?? 0; } };
});

/* Nombres para elegir: el correcto y hasta cuatro de `pozo`. Dos son de otra
   mitología, para que la pista de «no es de...» sirva. No entra nadie nombrado
   en las propias pistas. */
export function elegirNombres(p, pozo) {
  const dicho = p.pistas_historia.join(' '), resto = mezclar(pozo.filter(x => x.id !== p.id && !dicho.includes(x.nombre)));
  const otra = resto.filter(x => x.mitologia !== p.mitologia).slice(0, 2), misma = resto.filter(x => x.mitologia === p.mitologia).slice(0, 2);
  return mezclar([p, ...new Set([...otra, ...misma, ...resto])].slice(0, 5));
}

/* ---------- Durante la escena ---------- */

function zonas() {
  const W = innerWidth, H = innerHeight, ancho = W / H > 1.1, arriba = 62, caja = (cx, y0, y1, w) => [cx, (y0 + y1) / 2 / H, Math.max(120, Math.min(y1 - y0, w / .75))];
  actual.zonaF = ancho ? caja(.33, arriba, H - 28, W * .42) : caja(.5, arriba + 10, H - Math.max(146, $('fin').offsetHeight + 24), W * .74);
  if (juego.nombres) actual.zonaM = ancho ? caja(.27, arriba, H - 24, W * .40) : caja(.5, arriba + 6, Math.max(240, H - $('panel').offsetHeight - 14), W * .70); else if (actual === ap) ap.zonaM = actual.zonaF;
}
function medir() { M.medida(innerWidth, innerHeight, devicePixelRatio || 1); if (M.liviano) { aliviaHumo(actual.esc); actual.alLiviano?.(); } zonas(); }

function dice(f) {
  const L = $('pistas'), pon = x => { const li = document.createElement('li'); li.className = 'c3d-nueva'; li.textContent = x; L.append(li); };
  if (!juego.dichas++) L.replaceChildren(); [...L.children].forEach(x => x.classList.remove('c3d-nueva'));
  if (f === 'no') pon(juego.descarta([...$('nombres').querySelectorAll('button:not(:disabled)')].map(b => b.dataset.id)));
  else pon(f === 'sil' ? 'Esta es su silueta' : juego.pistas[f === 'p1' ? 0 : 1]);
  $('ayuda').hidden = f === 'sil'; zonas(); juego.alPista?.(f);
}
const adivinando = () => juego?.nombres && ap.ev.abre > 1e8;
// la primera pista llega sola; las demás, una por cada fallo
function otraPista() { if (!adivinando()) return; const e = ap.ev, f = FASES.find(f => e[f] > t); if (f) e[f] = t; }
function contesta(id, b) {
  if (!adivinando()) return;
  if (id !== juego.p.id) { b.disabled = true; ap.ev.mal = t; juego.alErrar?.(); const j = juego; setTimeout(() => { if (juego === j) otraPista(); }, M.reducido ? 0 : 450); return; }
  ap.ev.abre = M.reducido ? t - ap.final : t; if (dorada) juego.cambia = t + .4; $('panel').classList.add('c3d-fuera'); $('volver').hidden = true; juego.alAcertar?.();
}
const fin = () => actual === ap ? ap.ev.abre + ap.final : actual.final;
// un toque adelanta la primera pista o el final de la animación
function toca() { if (juego.cambia) pasaADorada(); if (adivinando()) { if (ap.ev.p1 > t) otraPista(); } else if (t < fin()) t = fin(); }

function termina() {
  juego.listo = true; const S = $('sello'), A = $('acciones'), r = juego.alFinal();
  S.innerHTML = ''; const s = document.createElement('span'); s.textContent = r.sello; s.className = juego.tipo === 'abrir' ? '' : 'c3d-m-' + juego.tipo; S.append(s); $('texto').textContent = r.texto ?? '';
  A.replaceChildren(...r.acciones.map(([que, x], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.className = i ? 'boton' : 'boton boton--oro'; b.addEventListener('click', () => cierra(que)); return b; }));
  $('fin').classList.add('c3d-ve'); zonas();
}
function cuadro(dt) {
  t += dt; if (juego.cambia && t > juego.cambia) pasaADorada();
  if (juego.nombres) for (const f of FASES) if (t >= ap.ev[f] && t < ap.ev.abre + .01 && !juego.vistas.has(f)) { juego.vistas.add(f); dice(f); }
  if (!juego.estallo && t > fin() - 1.55) { juego.estallo = true; juego.alEstallar?.(); }
  if (!juego.listo && t > fin() - .7) termina();
  M.mueve(dt, t); actual.avanza(t);
  // de la sala de las pistas al mundo del héroe se pasa por un fundido
  if (actual === dorada) M.mFin.uniforms.expo.value *= Math.min(1, (t - (dorada.desde ?? 0)) / .35); else if (juego.cambia) M.mFin.uniforms.expo.value *= Math.max(0, (juego.cambia - t) / .4);
  M.dibuja(actual.esc);
}
function bucle(ms) {
  if (!juego) return; corre = requestAnimationFrame(bucle); if (document.hidden) { ritmo.reinicia(); return; }
  const d = ritmo.toca(ms); if (d < 0) return; if (M.cambios !== EQUIPO.cambios) medir(); cuadro(Math.min(d / 1000, .05));
}

// para mirar un instante exacto en las pruebas de herramientas/
export const prueba = { cuadro(x, dt = 0) { cancelAnimationFrame(corre); if (actual === ap) ap.salta = true; t = x; cuadro(dt); actual.avanza(x); M.dibuja(actual.esc); return lienzo.toDataURL('image/jpeg', .9); }, ev: () => ap.ev, motor: () => M, escena: () => actual, dorada: () => dorada };
