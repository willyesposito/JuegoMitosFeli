/* El Cielo de los Mitos — trazar constelaciones para descubrir personajes
   y encender capítulos (spec_funcional §4, Handoff "El Cielo de los Mitos").
   Usa el núcleo compartido de nucleo.js (estado, personajes, audio) y el
   motor de trazado genérico de motor-trazado.js (dibuja y sigue el trazo);
   los datos propios del módulo viven en constelaciones.json. */

const DECOY_POOL = [
  [10, 22], [88, 16], [10, 52], [90, 40], [8, 80], [92, 78], [52, 8], [22, 88],
  [70, 10], [78, 88], [46, 84], [60, 16], [16, 14], [84, 64], [30, 78], [72, 34],
  [8, 15], [24, 15], [40, 15], [56, 15], [72, 15], [88, 15],
  [16, 32], [34, 32], [50, 32], [66, 32], [84, 32],
  [8, 50], [24, 50], [40, 50], [56, 50], [72, 50], [88, 50],
  [16, 68], [34, 68], [50, 68], [66, 68], [84, 68],
  [8, 85], [24, 85], [40, 85], [56, 85], [72, 85], [88, 85]
];

let catalogo = [];
let idx = 0;
let fase = "trazando"; // trazando | ceremonia | capitulo | completada
let tokenSecuencia = 0;

/* El Cielo no regala la pista de entrada — hacía el trazado demasiado
   fácil. Recién se enciende sola después de varios errores seguidos
   (ver crearMotorTrazado, pistaPorDefecto: false). */
let motor = crearMotorTrazado({ pistaPorDefecto: false, umbralErroresParaPista: 3, alCambiar: () => render() });

/* La escena 3D del cielo (modulos/carta3d/cielo.js). Queda en null si el
   dispositivo no puede: ahí las estrellas las dibuja el SVG. */
let cielo3d = null;
let puesta = null; // la constelación que está dibujada ahora

/* PARTIDA DIFÍCIL: más estrellas señuelo (+5 por constelación) y la pista
   recién a los 5 errores seguidos en vez de 3. El motor se rearma en
   iniciar(), cuando ya se sabe la dificultad de la partida. */
const SENUELOS_EXTRA_DIFICIL = 5;

function esDificil() {
  return dificultadActual() === "dificil";
}

/* Namespace propio dentro del estado compartido, inicializado en forma
   perezosa: nucleo.js no necesita saber nada de constelaciones. */
function estadoCielo() {
  if (!estado.cielo || !Array.isArray(estado.cielo.completadas)) estado.cielo = { completadas: [] };
  return estado.cielo;
}

function actual() {
  return catalogo[idx];
}

function decoysDeConstelacion(c) {
  const cant = (c.dificultad === 1 ? 7 : c.dificultad === 2 ? 10 : 13)
    + (esDificil() ? SENUELOS_EXTRA_DIFICIL : 0);
  return decoysDe(c.estrellas, DECOY_POOL, cant);
}

/* ---------- Doble función: descubre o enciende un capítulo adicional ---------- */

function encenderConSuBase(personajeId, capituloId) {
  if (!estaDesbloqueada(personajeId)) desbloquear(personajeId);
  encenderCapitulo(personajeId, capituloId);
}

function completarConstelacion(constelacion) {
  const cielo = estadoCielo();
  const nueva = !cielo.completadas.includes(constelacion.id);
  if (nueva) cielo.completadas.push(constelacion.id);

  encenderConSuBase(constelacion.personajeId, constelacion.capituloId);

  if (Array.isArray(constelacion.tambienEnciende)) {
    for (const t of constelacion.tambienEnciende) {
      const p = porId(t.personajeId);
      if (!p) continue;
      const cap = capitulosDe(p).find(c => c.fuente === "cielo:" + constelacion.id);
      if (cap) encenderConSuBase(t.personajeId, cap.id);
    }
  }

  guardarEstado();
  ganarSobre(nueva);
}

/* ---------- Interacción ---------- */

function tocarEstrella(i) {
  if (fase !== "trazando") return;
  const c = actual();
  const resultado = motor.tocarPunto(i, c.estrellas.length);
  if (resultado.avanzo) {
    sonar("estrella", motor.paso);
    if (cielo3d) cielo3d.toca(i);
    if (resultado.completo) ceremonia(c);
    else render();
  } else if (resultado.error) {
    sonar("error");
    render();
  }
}

function tocarDecoy(j) {
  if (fase !== "trazando") return;
  motor.tocarDecoy(j);
  sonar("error");
  render();
}

/* También se puede trazar sin levantar el dedo: el hilo lo sigue y prende la
   estrella que corresponde cuando pasa por encima. Pasar por otra no es error. */
function seguirDedo() {
  const svg = document.getElementById("cielo-svg");
  let apoyado = false;
  const soltar = () => { apoyado = false; if (cielo3d) cielo3d.dedo(null); };
  svg.addEventListener("pointerdown", () => { apoyado = true; });
  svg.addEventListener("pointermove", e => {
    if (!apoyado || fase !== "trazando") return;
    if (cielo3d) cielo3d.dedo(e.clientX, e.clientY);
    const proxima = actual().estrellas[motor.paso];
    const en = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    if (Math.hypot(en.x - proxima[0], en.y - proxima[1]) < 5) tocarEstrella(motor.paso);
  });
  for (const fin of ["pointerup", "pointercancel"]) addEventListener(fin, soltar);
}

async function ceremonia(c) {
  fase = "ceremonia";
  render();
  vibrar([30, 50, 30]);
  const token = ++tokenSecuencia;
  completarConstelacion(c); // se guarda ya: si sale en plena animación, es suyo
  setTimeout(() => { if (token === tokenSecuencia) sonar("fanfarria"); }, cielo3d ? 800 : 250);
  if (cielo3d) {
    cielo3d.dedo(null);
    addEventListener("pointerdown", () => cielo3d && cielo3d.salta(), { once: true });
    await cielo3d.completa();
  } else await new Promise(listo => setTimeout(listo, 1900));
  if (token !== tokenSecuencia) return;
  sonar("sello");
  fase = "capitulo";
  render();
}

function elegir(id) {
  const i = catalogo.findIndex(c => c.id === id);
  if (i === -1) return;
  tokenSecuencia++;
  idx = i;
  const c = actual();
  const hecha = estadoCielo().completadas.includes(c.id);
  if (hecha) motor.marcarCompleto(c.estrellas.length);
  else motor.reiniciar();
  fase = hecha ? "completada" : "trazando";
  puesta = null;
  render();
}

function reiniciar() {
  tokenSecuencia++;
  motor.reiniciar();
  fase = "trazando";
  puesta = null;
  render();
}

function cerrarHoja() {
  tokenSecuencia++;
  fase = "completada";
  render();
}

/* ---------- Dibujo del cielo ---------- */

function renderCielo() {
  const c = actual();
  const completa = fase !== "trazando";
  const pista = fase === "trazando" && motor.conPista();
  // Mientras no se tocó ninguna, la que más brilla es la del comienzo: es la
  // que pide la instrucción. Después vuelve a serlo la del cielo de verdad.
  const grande = motor.paso === 0 ? c.estrellaInicio || 0 : c.brillante;
  const senuelos = decoysDeConstelacion(c);

  renderTrazado({
    grupoId: "cielo-dinamico",
    puntos: c.estrellas,
    decoys: senuelos,
    paso: motor.paso,
    completo: completa,
    errorKey: motor.errorKey,
    conPista: pista,
    puntoBrillante: grande,
    decoyRadio: c.dificultad === 3 ? 1.4 : 1.1,
    decoyOpacidad: c.dificultad === 3 ? .9 : .65,
    etiquetaPunto: (i, total) => `Estrella ${i + 1} de ${total}`,
    onTocarPunto: tocarEstrella,
    onTocarDecoy: tocarDecoy
  });

  if (!cielo3d) return;
  if (puesta !== c.id) {
    puesta = c.id;
    cielo3d.pon({ id: c.id, estrellas: c.estrellas, senuelos, tamSenuelo: c.dificultad === 3 ? .95 : .75, hecha: fase === "completada", personaje: porId(c.personajeId) });
  }
  cielo3d.muestra({ paso: motor.paso, error: motor.errorKey, pista, grande, completa });
}

/* ---------- Texto e instrucciones ---------- */

function textoInstruccion() {
  const c = actual();
  if (fase === "ceremonia") return `¡${c.nombre} se enciende!`;
  if (fase === "capitulo") return "";
  if (fase === "completada") return estadoCielo().completadas.length < catalogo.length ? "Elegí otra constelación" : "¡Encendiste todo el cielo!";
  if (motor.conPista()) return "El cielo te regala una pista";
  if (motor.errorKey !== null) return "Mmm, esa no es… mirá bien el patrón";
  if (motor.paso > 0) return `Seguí el trazo: ${motor.paso} de ${c.estrellas.length} estrellas`;
  if (c.dificultad === 1) return `Tocá la estrella que más brilla y uní ${c.nombre}`;
  if (c.dificultad === 2) return `${c.nombre}: empezá por la estrella que más brilla y seguí el patrón`;
  return `${c.nombre}, sin ayuda: buscá la estrella más grande y seguí desde ahí`;
}

/* ---------- Catálogo ---------- */

// La que ya se trazó muestra su dibujo; las otras, qué tan difíciles son.
function dibujoDe(c, hecha) {
  const astro = (x, y, r) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="currentColor"/>`;
  if (!hecha) return `<svg viewBox="0 0 34 34" aria-hidden="true">${[[[17, 17, 11]], [[12, 19, 9], [23, 13, 8]], [[17, 10, 8], [10, 22, 8], [24, 22, 8]]][c.dificultad - 1].map(a => astro(...a)).join("")}</svg>`;
  const xs = c.estrellas.map(p => p[0]), ys = c.estrellas.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), an = Math.max(...xs) - x0, al = Math.max(...ys) - y0, k = 24 / Math.max(an, al);
  const pts = c.estrellas.map(([x, y]) => [17 + (x - x0 - an / 2) * k, 17 + (y - y0 - al / 2) * k].map(v => v.toFixed(1)));
  return `<svg viewBox="0 0 34 34" aria-hidden="true"><polyline points="${pts.join(" ")}" fill="none" stroke="#ffd867" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.300" fill="#fff3c9"/>`).join("")}</svg>`;
}

function renderCatalogo() {
  const completadas = estadoCielo().completadas;
  llenarCatalogo(document.getElementById("cielo-catalogo"), catalogo.map(c => {
    const hecha = completadas.includes(c.id);
    return fichaCatalogo({ nombre: c.nombre, dibujo: dibujoDe(c, hecha), activa: c.id === actual().id, hecha, alElegir: () => elegir(c.id) });
  }));
}

/* ---------- Hoja de capítulo revelado ----------
   Si el capítulo todavía es borrador (Willy no lo aprobó), la ceremonia se
   siente igual de especial pero sin mostrar el texto sin revisar: eso vive
   en capituloListoParaMostrar (nucleo.js), la misma regla que usa la
   Colección para no filtrar contenido sin publicar. */

function renderHoja() {
  const hoja = document.getElementById("cielo-hoja");
  if (fase !== "capitulo") { hoja.classList.add("oculto"); hoja.innerHTML = ""; return; }

  const c = actual();
  const personaje = porId(c.personajeId);
  const capitulo = personaje && capitulosDe(personaje).find(x => x.id === c.capituloId);
  if (!personaje || !capitulo) { hoja.classList.add("oculto"); return; }

  const tambien = (c.tambienEnciende || [])
    .map(t => `También se encendió en la carta de ${porId(t.personajeId) ? porId(t.personajeId).nombre : t.personajeId}: «${t.capituloTitulo}»`).join(". ");
  hojaCapitulo(hoja, {
    personaje, tambien,
    capitulo: capituloListoParaMostrar(capitulo, true) ? capitulo : null,
    seguir: "Seguir mirando el cielo", alSeguir: cerrarHoja
  });
}

/* ---------- Render general ---------- */

function render() {
  const c = actual();
  document.getElementById("cielo-contador").innerHTML = `${iconoUI("cielo")}${estadoCielo().completadas.length} de ${catalogo.length}`;
  document.getElementById("cielo-instruccion").textContent = textoInstruccion();

  document.getElementById("cielo-nombre").classList.toggle("oculto", fase === "trazando");
  document.getElementById("cielo-nombre-texto").textContent = c.nombre;
  document.getElementById("cielo-sub").textContent = c.sub;
  document.getElementById("boton-reiniciar-cielo").classList.toggle("oculto", motor.paso === 0 || fase === "ceremonia");

  renderCatalogo();
  renderCielo();
  renderHoja();
}

/* ---------- Arranque ---------- */

async function encender3d() {
  try {
    const { abrirCielo } = await import("./carta3d/cielo.js");
    const escena = await abrirCielo(document.getElementById("cielo-lienzo"));
    escena.zona(() => {
      const r = document.getElementById("cielo-svg").getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2, Math.min(r.width, r.height)];
    }, () => document.getElementById("cielo-catalogo").offsetHeight);
    escena.alCortarse(() => { cielo3d = null; document.body.classList.remove("con-lienzo"); });
    cielo3d = escena;
    document.body.classList.add("con-lienzo");
    if (catalogo.length) renderCielo();
  } catch { /* sin 3D: queda el dibujo SVG */ }
}

async function iniciar() {
  const vacio = document.getElementById("cielo-vacio");
  let publicadas = [];
  try {
    await cargarPersonajes();
    const respuesta = await fetch("data/constelaciones.json");
    const todas = await respuesta.json();
    publicadas = todas.filter(c => c.estado === "publicado");
  } catch (e) {
    document.getElementById("cielo-vacio-texto").textContent =
      "No pude cargar el cielo. Si abriste el archivo directo, probá servirlo con un servidor local (ver README).";
    vacio.classList.remove("oculto");
    return;
  }

  cargarEstado();
  cargarAventuras();
  if (esDificil()) motor = crearMotorTrazado({ pistaPorDefecto: false, umbralErroresParaPista: 5, alCambiar: () => render() });

  // Solo se ofrecen constelaciones de cartas que ya están en la colección:
  // el Cielo enciende capítulos adicionales, no es una vía de descubrimiento.
  catalogo = publicadas.filter(c => estaDesbloqueada(c.personajeId));

  if (catalogo.length === 0) {
    vacio.classList.remove("oculto");
    encender3d();
    return;
  }

  document.getElementById("cielo-area").classList.remove("oculto");
  document.getElementById("cielo-catalogo").classList.remove("oculto");
  montarDeslizador(document.getElementById("cielo-catalogo"));
  document.getElementById("boton-reiniciar-cielo").addEventListener("click", reiniciar);
  seguirDedo();

  // ?const=<id>: llegada desde el link de un capítulo velado en la carta.
  // Abre directo esa constelación en vez de la primera del catálogo. Si el
  // id no está (constelación en borrador o carta sin descubrir), queda en 0.
  const pedido = new URLSearchParams(location.search).get("const");
  idx = Math.max(0, catalogo.findIndex(c => c.id === pedido));
  elegir(actual().id);
  encender3d();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

iniciar();
