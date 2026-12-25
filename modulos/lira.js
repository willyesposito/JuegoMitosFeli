/* La Lira de Orfeo — se toca con uno o dos dedos, siguiendo la luz. Cinco partes,
   cada una con su manera de tocar (ver modulos/lira-canciones.js, que tiene las
   reglas). Acá están las cuerdas que se ven, el sonido y la secuencia.

   Una cuerda equivocada suena apagada y nada más: la canción espera.
   Textos: data/lira.json. Escena: modulos/carta3d/lira.js.
   En borrador: solo se ve con `?borrador` y no guarda nada (modulos/ensayo.js). */

const $l = id => document.getElementById("lira-" + id);
let datosLira = null, parte = null, estrofas = [], estrofa = 0, canto = null, sonadas = [], escena = null, turno = 0;
const terminadas = new Set();
const NIVEL = () => dificultadActual();
const QUIETO = matchMedia("(prefers-reduced-motion: reduce)").matches;
// en la compu, una mano sostiene con el teclado (cada cuerda tiene su número) y la otra toca con el mouse
const COMPU = matchMedia("(pointer: fine)").matches;
const conTecla = l => COMPU && l.forma === "sosten" && (l.ancla || l.cuerda === canto.paso.cuerdas[0]);
const COMO = {
  toca: () => "Tocá la luz",
  juntas: c => COMPU ? `Mantené la tecla ${c.paso.cuerdas[0] + 1} y apretá la dorada con el mouse` : c.unDedo ? "Mantené apretada cada luz" : "Las dos a la vez, y sostené",
  remo: c => c.paso.derecha ? "Deslizá hacia la derecha" : "Deslizá hacia la izquierda",
  abre: c => COMPU || c.unDedo ? "Deslizá del medio hacia cada lado" : "Dos dedos, del medio hacia afuera",
  ancla: c => COMPU ? `Mantené la tecla ${c.paso.cuerda + 1} y tocá las doradas con el mouse` : c.unDedo ? "Tocá la azul y después las doradas" : "Sostené la azul y tocá las doradas",
};

/* ---------- El sonido: una cuerda pulsada, sin archivos ---------- */

const ESCALA = [220, 261.63, 293.66, 329.63, 392, 440, 523.25]; // cinco notas que siempre suenan bien juntas
const afinacion = () => parte?.id === "sicilo" ? CUERDAS_SICILO.map(n => NOTAS_SICILO[n]) : ESCALA;
const cuerdasGrabadas = new Map();
function grabarCuerda(freq) {
  if (cuerdasGrabadas.has(freq)) return cuerdasGrabadas.get(freq);
  const c = audioCtx(), sr = c.sampleRate, b = c.createBuffer(1, Math.ceil(sr * 2), sr), d = b.getChannelData(0), n = Math.round(sr / freq), vuelta = new Float32Array(n);
  let antes = 0; for (let i = 0; i < n; i++) vuelta[i] = antes = antes * .45 + (Math.random() * 2 - 1) * .55;
  for (let i = 0, k = 0; i < d.length; i++) { const s = vuelta[k], q = (k + 1) % n; d[i] = s; vuelta[k] = (s + vuelta[q]) * .4985; k = q; }
  cuerdasGrabadas.set(freq, b); return b;
}
function pulsar(cuerda, volumen = .5, apagada = false) {
  if (!sonidoActivo) return;
  try {
    const c = audioCtx(), f = c.createBufferSource(), g = c.createGain(), t = c.currentTime;
    f.buffer = grabarCuerda(afinacion()[cuerda]); g.gain.setValueAtTime(apagada ? volumen * .4 : volumen, t);
    g.gain.exponentialRampToValueAtTime(.001, t + (apagada ? .09 : 1.9)); f.connect(g).connect(c.destination); f.start(); f.stop(t + 2);
  } catch (e) { /* sin audio: no pasa nada */ }
}

/* Las voces de las sirenas: tapan todo al empezar y la lira las va cubriendo, pero nunca se callan. */
let voces = null;
function cantarSirenas(si) {
  if (voces) { const { g, L } = voces; voces = null; try { g.gain.setTargetAtTime(0, audioCtx().currentTime, .25); setTimeout(() => L.forEach(o => o.stop()), 1500); } catch (e) { /* ya no sonaba */ } }
  if (!si || !sonidoActivo) return;
  try {
    const c = audioCtx(), g = c.createGain(), p = c.createBiquadFilter(); g.gain.value = 0; p.type = "lowpass"; p.frequency.value = 1100; p.connect(g).connect(c.destination);
    const L = [440, 523.25, 659.25].flatMap((f, i) => {
      const o = c.createOscillator(), v = c.createOscillator(), a = c.createGain(); o.type = "triangle"; o.frequency.value = f; v.frequency.value = 4.6 + i * .5; a.gain.value = f * .012;
      v.connect(a).connect(o.frequency); o.connect(p); o.start(); v.start(); return [o, v];
    });
    voces = { g, L }; bajarVoces(0);
  } catch (e) { voces = null; }
}
function bajarVoces(va) { if (voces) voces.g.gain.setTargetAtTime(document.hidden ? 0 : .05 * (1 - .85 * va), audioCtx().currentTime, .6); }
document.addEventListener("visibilitychange", () => bajarVoces(avance()));

/* ---------- Las cuerdas y las luces ---------- */

const lienzo = $l("cuerdas"), pincel = lienzo.getContext("2d");
let medida = { w: 1, h: 1, x0: 0, paso: 1, arriba: 0, abajo: 1 };
const vibra = Array.from({ length: 8 }, () => ({ k: 0, t: 0, apagada: false }));
let chispas = [], reloj = 0;

const cuantas = () => cuerdasDe(parte?.id, NIVEL());
const xDe = c => medida.x0 + c * medida.paso;
const yDe = alto => medida.arriba + alto * (medida.abajo - medida.arriba);

function medir() {
  const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), n = cuantas(); if (!r.width) return;
  lienzo.width = Math.round(r.width * d); lienzo.height = Math.round(r.height * d); pincel.setTransform(d, 0, 0, d, 0, 0);
  // los brazos de la lira necesitan lugar a los costados
  const paso = Math.min((r.width - 112) / (n - 1), 118), bajo = r.height < 260;
  medida = { w: r.width, h: r.height, paso, x0: (r.width - paso * (n - 1)) / 2, arriba: bajo ? 14 : 34, abajo: r.height - (bajo ? 22 : r.height * .11) };
  if (canto) canto.punteria = Math.max(LIRA[NIVEL()].punteria, 46 / (medida.abajo - medida.arriba));
  escena?.marco({ x0: r.left + xDe(0), x1: r.left + xDe(n - 1), y0: r.top + medida.arriba, y1: r.top + medida.abajo, n });
}

// un brillo ya dibujado: pintarlo es mucho más barato que recalcularlo en cada cuadro
const brillo = (r, g, b) => { const c = document.createElement("canvas"); c.width = c.height = 128; const p = c.getContext("2d"), d = p.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [k, a] of [[0, 1], [.13, .85], [.3, .34], [.6, .09], [1, 0]]) d.addColorStop(k, k < .05 ? `rgba(255,255,255,${a})` : `rgba(${r},${g},${b},${a})`); p.fillStyle = d; p.fillRect(0, 0, 128, 128); return c; };
const DORADA = { brillo: brillo(255, 196, 84), linea: "255,224,150" }, AZUL = { brillo: brillo(96, 190, 255), linea: "170,226,255" };
const pinta = (c, x, y, r, a = 1) => { pincel.globalAlpha = Math.min(1, a); pincel.drawImage(c, x - r, y - r, r * 2, r * 2); pincel.globalAlpha = 1; };
function aro(x, y, r, color, ancho, desde = 0, hasta = 1) { pincel.strokeStyle = color; pincel.lineWidth = ancho; pincel.beginPath(); pincel.arc(x, y, r, (desde - .25) * Math.PI * 2, (hasta - .25) * Math.PI * 2); pincel.stroke(); }

function dibujarLiraPlana() {
  const { arriba, abajo } = medida, a = xDe(0) - 24, b = xDe(cuantas() - 1) + 24, m = (a + b) / 2; pincel.lineCap = "round";
  for (const [color, w] of [["#5a2f14", 17], ["#c98a3c", 10], ["#ffdf97", 3]]) {
    pincel.strokeStyle = color; pincel.lineWidth = w; pincel.beginPath();
    for (const x of [a, b]) { const l = x < m ? -1 : 1; pincel.moveTo(x - l * 8, abajo + 4); pincel.bezierCurveTo(x + l * 16, yDe(.7), x - l * 10, yDe(.3), x + l * 4, arriba - 12); }
    pincel.moveTo(a - 6, arriba); pincel.lineTo(b + 6, arriba); pincel.moveTo(a, abajo + 6); pincel.quadraticCurveTo(m, abajo + 30, b, abajo + 6); pincel.stroke();
  }
}

function dibujar(dt) {
  const { w, h, arriba, abajo, paso } = medida, n = cuantas(), p = pincel; reloj += dt; p.clearRect(0, 0, w, h);
  if (!escena) dibujarLiraPlana();
  const luces = canto && !canto.termino && turno === canto.turno ? canto.luces() : [];
  p.lineCap = "round";
  for (let c = 0; c < n; c++) {
    const v = vibra[c], x = xDe(c); v.t += dt; const e = v.k * Math.exp(-v.t * (v.apagada ? 9 : 2.1)), pide = luces.some(l => l.cuerda === c && !l.espera);
    const onda = QUIETO ? 0 : Math.min(9, paso * .17) * e * Math.cos(v.t * 58), lazo = () => { p.beginPath(); p.moveTo(x, arriba); p.quadraticCurveTo(x + onda * 2, (arriba + abajo) / 2, x, abajo); p.stroke(); };
    p.strokeStyle = `rgba(11,7,32,.5)`; p.lineWidth = 6; lazo();
    p.globalCompositeOperation = "lighter"; p.strokeStyle = `rgba(255,190,90,${.10 + e * .5 + (pide ? .14 : 0)})`; p.lineWidth = 9; lazo(); p.globalCompositeOperation = "source-over";
    p.strokeStyle = `rgba(255,${226 + 20 * e},${168 + 70 * e},${.72 + .28 * e})`; p.lineWidth = 2.4 - c * .12 + e; lazo();
  }
  const R = Math.min(30, paso * .46), late = QUIETO ? 1 : 1 + Math.sin(reloj * 5) * .07;
  p.globalCompositeOperation = "lighter";
  if (canto && luces.length) canto.anuncios().forEach((a, i) => { pinta(DORADA.brillo, xDe(a.cuerda), yDe(a.alto), R * 1.1, .34 - i * .12); aro(xDe(a.cuerda), yDe(a.alto), R * .5, `rgba(255,224,150,${.4 - i * .14})`, 1.5); });
  if (luces[0]?.forma === "sosten" && luces.length === 2 && !luces[0].ancla) { p.strokeStyle = "rgba(255,224,150,.4)"; p.lineWidth = 2; p.setLineDash([3, 9]); p.beginPath(); p.moveTo(xDe(luces[0].cuerda), yDe(luces[0].alto)); p.lineTo(xDe(luces[1].cuerda), yDe(luces[1].alto)); p.stroke(); p.setLineDash([]); }
  for (const l of luces) {
    const tecla = conTecla(l), T = l.ancla || tecla ? AZUL : DORADA, x = xDe(l.cuerda), y = yDe(l.alto), a = l.espera ? .3 : 1;
    if (l.forma === "pasa") {
      pinta(T.brillo, x, y, l.primera ? R * 2.3 * late : R * 1.2, l.primera ? 1 : Math.max(.35, .8 - l.orden * .1));
      if (l.primera) aro(x, y, R * .82 * late, `rgba(${T.linea},.95)`, 2.5);
      else { const s = haciaDonde(l.cuerda), k = R * .30; p.strokeStyle = `rgba(${T.linea},.9)`; p.lineWidth = 3; p.beginPath(); p.moveTo(x - s * k * .5, y - k); p.lineTo(x + s * k * .6, y); p.lineTo(x - s * k * .5, y + k); p.stroke(); }
      continue;
    }
    pinta(T.brillo, x, y, R * 2.4 * late, a); aro(x, y, R * .82 * (l.forma === "toca" ? late : 1), `rgba(${T.linea},${.9 * a})`, 2.5);
    if (l.forma === "sosten") { aro(x, y, R * 1.12, `rgba(${T.linea},${.3 * a})`, 6); if (l.lleno) aro(x, y, R * 1.12, `rgba(255,255,255,.95)`, 6, 0, l.lleno); }
    if (tecla) { p.globalCompositeOperation = "source-over"; p.fillStyle = "rgba(11,7,32,.82)"; p.beginPath(); p.arc(x, y, R * .72, 0, 7); p.fill(); p.fillStyle = "#fff"; p.font = `800 ${R}px "Alegreya Sans", sans-serif`; p.textAlign = "center"; p.textBaseline = "middle"; p.fillText(l.cuerda + 1, x, y + 1); p.globalCompositeOperation = "lighter"; }
  }
  chispas = chispas.filter(c => (c.t += dt) < c.vida);
  for (const c of chispas) { const k = c.t / c.vida; if (c.aro) { aro(c.x, c.y, c.aro * (.4 + k * 1.5), `rgba(255,232,170,${.8 * (1 - k)})`, 3 * (1 - k) + .5); continue; } pinta(c.color, c.x + c.vx * c.t, c.y + c.vy * c.t + 160 * c.t * c.t, c.r * (1 - k * .6), 1 - k); }
  p.globalCompositeOperation = "source-over";
}
const haciaDonde = c => canto.paso?.tipo === "abre" ? (c < (cuantas() - 1) / 2 ? -1 : 1) : canto.paso?.derecha ? 1 : -1;

function destello(cuerda, alto, azul) {
  const x = xDe(cuerda), y = yDe(alto), color = (azul ? AZUL : DORADA).brillo; chispas.push({ aro: Math.min(34, medida.paso * .6), x, y, t: 0, vida: .5 });
  if (!QUIETO) for (let i = 0; i < 9; i++) { const a = Math.random() * 6.283, v = 40 + Math.random() * 130; chispas.push({ color, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, r: 5 + Math.random() * 7, t: 0, vida: .4 + Math.random() * .5 }); }
}
function mover(cuerda, apagada = false) { Object.assign(vibra[cuerda], { k: apagada ? .35 : 1, t: 0, apagada }); }

/* ---------- Los dedos ---------- */

const dedos = new Map();
const enJuego = () => canto && !canto.termino && canto.turno === turno;

function tocarCon(e, cuerda, alto, primera) {
  const antes = canto.i, dura = canto.paso?.dura, luces = canto.luces(), quien = primera ? canto.baja(e.pointerId, cuerda, alto) : canto.desliza(e.pointerId, cuerda);
  if (quien === null) return;
  if (quien === "nota") {
    const l = luces.find(l => l.cuerda === cuerda) || { alto };
    mover(cuerda); pulsar(cuerda); destello(cuerda, l.alto, l.ancla); escena?.nota(cuerda / (cuantas() - 1));
    sonadas.push({ cuerda, ligada: l.forma === "pasa", dura });
  } else if (primera) {
    mover(cuerda, true); pulsar(cuerda, .5, true);
    if (quien === "falta") $l("como").textContent = COMPU ? `Primero mantené apretada la tecla ${canto.paso.cuerda + 1}` : "Primero apoyá un dedo en la azul y no lo sueltes";
  }
  if (canto.i !== antes) avanzo();
}
lienzo.addEventListener("pointerdown", e => {
  if (!enJuego() || dedos.size > 1) return;
  e.preventDefault(); try { lienzo.setPointerCapture(e.pointerId); } catch (_) { /* el dedo ya se había levantado */ }
  const r = lienzo.getBoundingClientRect(), x = e.clientX - r.left, cuerda = Math.round((x - medida.x0) / medida.paso);
  if (cuerda < 0 || cuerda >= cuantas()) return;
  dedos.set(e.pointerId, cuerda);
  tocarCon(e, cuerda, (e.clientY - r.top - medida.arriba) / (medida.abajo - medida.arriba), true);
});
lienzo.addEventListener("pointermove", e => {
  if (!dedos.has(e.pointerId)) return;
  const donde = (e.clientX - lienzo.getBoundingClientRect().left - medida.x0) / medida.paso;
  // un dedo rápido saltea cuerdas entre un aviso y otro: se tocan todas las del medio
  for (let c = dedos.get(e.pointerId); Math.abs(donde - c) > .6;) { c += Math.sign(donde - c); if (c < 0 || c >= cuantas() || !enJuego()) break; dedos.set(e.pointerId, c); tocarCon(e, c, .5, false); }
});
for (const x of ["pointerup", "pointercancel", "lostpointercapture"]) lienzo.addEventListener(x, e => { dedos.delete(e.pointerId); canto?.sube(e.pointerId); });
lienzo.addEventListener("contextmenu", e => e.preventDefault());

// las teclas solo sostienen: la melodía se toca apuntando
addEventListener("keydown", e => {
  const cuerda = Number(e.key) - 1; if (!COMPU || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !enJuego() || !(cuerda >= 0 && cuerda < cuantas())) return;
  const l = canto.luces().find(l => l.forma === "sosten" && l.cuerda === cuerda);
  if (l) tocarCon({ pointerId: "tecla" + cuerda }, cuerda, l.alto, true); else { mover(cuerda, true); pulsar(cuerda, .5, true); }
});
addEventListener("keyup", e => canto?.sube("tecla" + (Number(e.key) - 1)));
addEventListener("blur", () => { if (canto) for (let c = 0; c < 8; c++) canto.sube("tecla" + c); });

/* ---------- La canción ---------- */

const avance = () => parte ? Math.min(1, (estrofa + (canto && canto.pasos.length ? canto.i / canto.pasos.length : 0)) / parte.estrofas.length) : 0;

function mostrarPie() {
  $l("estrofas").innerHTML = parte.estrofas.map((_, i) => `<i style="--va:${i < estrofa ? 100 : i > estrofa ? 0 : canto.i / canto.pasos.length * 100}%"></i>`).join("");
  $l("estrofas").setAttribute("aria-label", `Estrofa ${Math.min(parte.estrofas.length, estrofa + 1)} de ${parte.estrofas.length}`);
  if (!canto.termino) $l("como").textContent = COMO[canto.paso.tipo](canto);
}
function avanzo() {
  mostrarPie(); escena?.avance(avance()); bajarVoces(avance()); vibrar(12);
  if (canto.termino) terminarEstrofa();
}

function verCatalogo() {
  llenarCatalogo($l("catalogo"), datosLira.partes.map(p => fichaCatalogo({ nombre: p.nombre, dibujo: iconoUI("lira"), activa: p === parte, hecha: terminadas.has(p.id), alElegir: () => presentar(p) })));
  $l("cuenta").innerHTML = `${iconoUI("lira")}${terminadas.size}/${datosLira.partes.length}`;
}

function presentar(p) {
  turno++; parte = p; canto = null; estrofa = 0; dedos.clear(); cantarSirenas(false); cerrarHoja($l("hoja")); document.body.classList.remove("tocando");
  $l("guia").textContent = ""; $l("verso").classList.add("oculto"); $l("pie").classList.add("oculto"); $l("catalogo").classList.remove("oculto"); verCatalogo();
  const c = $l("placa"); c.className = "lira-placa placa";
  c.innerHTML = `<h2>${p.nombre}</h2><p class="relato">${p.antes}</p><p class="lira-modo">${p.como}${COMPU && ["pelea", "sirenas"].includes(p.id) ? " La azul se sostiene con su número en el teclado, y las doradas van con el mouse." : ""}</p><button class="boton boton--oro" type="button">Tocar la lira</button>`;
  c.querySelector("button").addEventListener("click", tocar); c.scrollTop = 0;
  escena?.lugar(p.id); escena?.avance(0); medir();
}

function tocar() {
  estrofas = componer(parte.id, NIVEL()); estrofa = 0; sonadas = [];
  $l("placa").className = "oculto"; $l("catalogo").classList.add("oculto"); $l("pie").classList.remove("oculto"); document.body.classList.add("tocando");
  if (sonidoActivo) try { afinacion().forEach(grabarCuerda); } catch (e) { /* sin audio */ }
  cantarSirenas(parte.id === "sirenas"); empezarEstrofa();
}

async function empezarEstrofa() {
  const mio = ++turno; dedos.clear();
  // si la pantalla lee un solo toque, lo que va junto se toca de a uno
  canto = new Canto(estrofas[estrofa], NIVEL(), !COMPU && navigator.maxTouchPoints < 2, cuantas());
  $l("guia").textContent = parte.estrofas[estrofa]; mostrarPie(); medir();
  const v = $l("verso"); v.textContent = parte.estrofas[estrofa]; v.classList.remove("oculto");
  await pausaConToque(2600); if (mio !== turno) return;
  v.classList.add("oculto"); canto.turno = mio;
}

async function terminarEstrofa() {
  const mio = turno; escena?.festeja();
  await pausaConToque(900); if (mio !== turno) return;
  if (++estrofa < parte.estrofas.length) return empezarEstrofa();
  // la lira toca sola la canción entera; un toque la saltea
  const n = ++turno; canto = null; cantarSirenas(false); $l("como").textContent = parte.id === "sicilo" ? "Así suena entera" : "Escuchá la canción que armaste"; $l("estrofas").innerHTML = "<i style='--va:100%'></i>".repeat(parte.estrofas.length);
  let corta = false; const cortar = () => { corta = true; }; addEventListener("pointerdown", cortar);
  let espera = 190;
  for (const s of sonadas.slice(-60)) { await new Promise(ok => setTimeout(ok, s.ligada ? 65 : espera)); espera = s.dura ? s.dura * 400 : 190; if (corta || n !== turno) break; mover(s.cuerda); pulsar(s.cuerda, .4); destello(s.cuerda, .5); escena?.nota(s.cuerda / (cuantas() - 1)); }
  removeEventListener("pointerdown", cortar); if (n !== turno) return;
  sonar("fanfarria"); terminadas.add(parte.id); await pausaConToque(700); if (n !== turno) return;
  document.body.classList.remove("tocando"); $l("pie").classList.add("oculto"); $l("catalogo").classList.remove("oculto"); $l("guia").textContent = ""; verCatalogo();
  const { partes } = datosLira, sigue = partes.find(p => !terminadas.has(p.id)), esta = parte;
  hojaCuento($l("hoja"), { previo: parte.id === "sicilo" ? "La historia de esta canción" : "Cómo sigue la historia", ...parte.final, botones: [...(sigue ? [{ texto: `Seguir con ${sigue.nombre}`, alTocar: () => presentar(sigue) }] : []), { texto: esta.id === "sicilo" ? "Tocarla otra vez" : "Tocar otra canción acá", alTocar: () => presentar(esta) }] });
}

/* ---------- Arranque ---------- */

let anterior = 0;
function bucle(ms) {
  requestAnimationFrame(bucle); const dt = Math.min(.05, (ms - anterior) / 1000 || 0); anterior = ms;
  if (document.hidden) return;
  if (enJuego() && canto.tic(dt)) { sonar("sello"); avanzo(); }
  dibujar(dt);
}

async function iniciar() {
  datosLira = await (await fetch("data/lira.json")).json();
  if (!seMuestra(datosLira)) { $l("vacio").classList.remove("oculto"); $l("zona").classList.add("oculto"); return; }
  await cargarPersonajes().catch(() => {}); cargarEstado(); if (esEnsayo) prepararEnsayo();
  $l("cero").addEventListener("click", () => presentar(parte));
  presentar(datosLira.partes[0]); medir(); requestAnimationFrame(bucle);
  new ResizeObserver(medir).observe($l("zona"));
  escena = await abrirEscena($l("lienzo"), async l => (await import("./carta3d/lira.js")).abrirLira(l), () => { escena = null; });
  if (escena) { escena.lugar(parte.id); escena.avance(avance()); medir(); }
}
iniciar();
