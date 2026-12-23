/* El Oráculo de Delfos — descubrimiento de cartas (spec_funcional §3).
   Las cartas salen de sobres al azar: las de bronce, enteras; las de plata y las
   de oro, hilo por hilo, hasta completar el tapiz del héroe. Todo lo que sale
   hay que adivinarlo. Las reglas de los sobres están en nucleo.js.
   Quién es se adivina en dos modos. Fácil: la carta suelta pistas hasta que se la
   reconoce entre cinco nombres, sin apuro. Difícil: pistas secuenciales con
   comparación de cualidades entre intentos. */

const ATRIBUTOS_ORACULO = [
  { clave: "fuerza",    icono: "fuerza",    nombre: "Fuerza" },
  { clave: "astucia",   icono: "astucia",   nombre: "Astucia" },
  { clave: "valentia",  icono: "valentia",  nombre: "Valentía" },
  { clave: "magia",     icono: "magia",     nombre: "Magia" },
  { clave: "liderazgo", icono: "liderazgo", nombre: "Liderazgo" },
  { clave: "bondad",    icono: "bondad",    nombre: "Bondad" }
];

let modo = "facil";

// ---- modo fácil ----
let secretoFacil = null;
let candidatosFacil = [];
let erroresFacil = 0;

// ---- modo difícil ----
let secretoDificil = null;
let pistasReveladasDificil = 1;
let pistasAlEmpezar = 1;
let erroresDificil = 0;
let intentosDificil = [];
let busquedaDificil = "";

// ---- estado compartido de la ceremonia de revelación ----
let ultimoResultado = null; // { id, sinFallar } — usado por la pantalla de revelación

/* ---------- Carta en 3D (modulos/carta3d) ----------
   Queda en null si el dispositivo no puede: ahí todo sigue con la grilla de
   nombres y el giro en CSS de siempre. */
const carta3d = traerCarta3d();
let abriendo = false;

/* La sala del Oráculo (modulos/carta3d/oraculo.js): el fondo vivo y las cartas
   cerradas, que se dibujan en cada .oraculo-carta de la página. */
let sala = null;

async function encenderSala() {
  try {
    const { abrirCamara } = await import("./carta3d/oraculo.js");
    const escena = await abrirCamara(document.getElementById("oraculo-lienzo"));
    // las piezas se apagan al pasar por debajo del encabezado; el telar acompaña el deslizamiento hasta salir entero
    escena.zona(() => [...document.querySelectorAll("[data-pieza]")].map(e => {
      const r = e.getBoundingClientRect(), techo = document.getElementById("oraculo-main").getBoundingClientRect().top - 8;
      return { clase: e.dataset.pieza, x: r.left + r.width / 2, y: r.top + r.height / 2, alto: r.height, oculto: (e.dataset.pieza === "tapiz" ? r.bottom : r.top) < techo, metal: e.dataset.metal, enredado: "enredado" in e.dataset };
    }));
    escena.alCortarse(() => { sala = null; document.body.classList.remove("con-lienzo"); });
    document.getElementById("oraculo-main").addEventListener("scroll", () => escena.mide(), { passive: true });
    sala = escena;
    document.body.classList.add("con-lienzo");
    vestirTelar();
    escena.reparte();
  } catch { /* sin 3D: quedan la lámina y el dorso fijo */ }
}

/* Pone el contenido de la pantalla y le avisa a la sala dónde quedó cada pieza:
   todo elemento con `data-pieza` (carta, hilo, sobre o tapiz). */
function pintar(html, { calma = false, nuevas = true, delSobre = false, preguntando = false } = {}) {
  const main = document.getElementById("oraculo-main");
  // Fácil o Difícil cambia cómo se dice quién es, no la pregunta de un hilo: ahí no va
  document.getElementById("oraculo-dilema").classList.toggle("oraculo-dilema--fuera", preguntando);
  main.innerHTML = html;
  main.scrollTop = 0;
  document.getElementById("oraculo-cuenta").innerHTML = `${iconoUI("coleccion")}${personajes.length - candidatosSinDescubrir().length} de ${personajes.length}`;
  if (sala) { sala.calma(calma); vestirTelar(); if (nuevas) sala.reparte(delSobre); else sala.mide(); }
  return main;
}

// Con la carta en 3D a pantalla completa, la sala de atrás descansa.
async function conSalaEnPausa(espera) {
  if (sala) sala.pausa(true);
  try { return await espera; } finally { if (sala) { sala.pausa(false); sala.reparte(); } }
}

const SONIDO_ESTALLIDO = () => { sonar("impacto"); sonar("arpegio"); vibrar([30, 50, 30]); };

function finalDeApertura(p, sinFallar, resultado) {
  setTimeout(() => contarLoQueEncendio(resultado()), 900);
  return {
    sello: `¡Apareció ${p.nombre}!`,
    texto: p.titulo + (sinFallar ? "\nSin fallar ni una vez" : ""),
    acciones: [["ver", "Ver su carta"], ["otra", "Seguir"]]
  };
}

async function despuesDeApertura(que, id) {
  // la carta nueva pudo completar la historia de otra, o la suya
  if (que === "otra") await conSalaEnPausa(festejarCompletas());
  if (que === "ver") location.href = `coleccion.html?ver=${encodeURIComponent(id)}`;
  else if (que === "otra") iniciarConsulta();
}

function candidatosSinDescubrir() {
  return personajes.filter(p => !estaDesbloqueada(p.id));
}

/* Revela un personaje ya adivinado (modo difícil): la carta
   toma la luz de su mitología, gira y se abre. `sinFallar` (solo modo difícil)
   agrega la versión especial del capítulo base si existe (doc de olas §2:
   "oraculo:dificil"). Los vínculos y sets que se enciendan de yapa se cuentan
   después, en un toast — es "el momento que enseña la mecánica sin
   explicarla" (doc de olas §3.1). */
async function revelar(id, sinFallar) {
  if (abriendo) return;
  abriendo = true;
  const resultado = registrarDescubrimiento(id, sinFallar);
  const p = porId(id);
  try {
    const m = await carta3d;
    if (!m) throw new Error("sin 3D");
    const que = await conSalaEnPausa(m.revelar({
      personaje: p,
      alEstallar: SONIDO_ESTALLIDO,
      alFinal: () => finalDeApertura(p, sinFallar, () => resultado)
    }));
    despuesDeApertura(que, id);
  } catch (e) {
    revelarSin3D(id, sinFallar, resultado);
  } finally {
    abriendo = false;
  }
}

function registrarDescubrimiento(id, sinFallar) {
  const resultado = desbloquear(id);

  if (sinFallar) {
    const p = porId(id);
    const bonus = p && capitulosDe(p).find(c => c.fuente === "oraculo:dificil");
    if (bonus) encenderCapitulo(id, bonus.id);
  }
  return resultado;
}

/* La revelación para dispositivos que no pueden con el 3D. */
function revelarSin3D(id, sinFallar, resultado) {
  sonar("arpegio");
  vibrar([30, 50, 30]);
  const p = porId(id);
  pintar(`
    <div class="oraculo-abierta">
      <img src="${p.imagen || "imagenes/pantallas/dorso.webp"}" alt="">
      <div><h2>¡Apareció ${p.nombre}!</h2><p>${p.titulo}</p>${sinFallar ? "<p>Sin fallar ni una vez</p>" : ""}</div>
      <div class="botones">
        <a class="boton boton--oro" href="coleccion.html?ver=${encodeURIComponent(id)}">Ver su carta</a>
        <button class="boton" id="oraculo-otra">Seguir</button>
      </div>
    </div>`, { calma: true });
  document.getElementById("oraculo-otra").addEventListener("click", iniciarConsulta);
  setTimeout(() => contarLoQueEncendio(resultado), 900);
}

function contarLoQueEncendio(resultado) {
  if (resultado.vinculos.length) {
    const v = resultado.vinculos[0];
    avisar(`Eso encendió un capítulo de ${porId(v.personajeId) ? porId(v.personajeId).nombre : v.personajeId}`, "capitulo");
  }
  if (resultado.setsNuevos.length) {
    setTimeout(() => {
      const s = setPorId(resultado.setsNuevos[0]);
      if (s) avisar(`¡Completaste el set «${s.nombre}»! Mirá la vitrina en tu colección`, "laurel");
    }, resultado.vinculos.length ? 3700 : 0);
  }
}

/* ---------- Piezas de la pantalla ----------
   La sala las dibuja en 3D en el lugar de cada una; sin 3D se ven como imagen. */

const METAL_DE = { plateado: "plata", dorado: "oro" };
const metalDeHilo = cosa => METAL_DE[porId(cosa.id).tier];

const dibujoCarta = () => `<span class="oraculo-carta" data-pieza="carta" aria-hidden="true"></span>`;
const dibujoSobre = () => `<span class="oraculo-sobre" data-pieza="sobre" aria-hidden="true"></span>`;
const dibujoHilo = (metal, enredado) => `<span class="oraculo-hilo oraculo-hilo--${metal}" data-pieza="hilo" data-metal="${metal}"${enredado ? " data-enredado" : ""} aria-hidden="true"></span>`;

/* Cuánto se teje: con todos los hilos menos el último, el tapiz llega hasta poco
   antes de la cara. */
const TEJIDO_SIN_CARA = .58;
const tejido = (p, hilos) => hilos >= hilosDe(p) ? 1 : TEJIDO_SIN_CARA * hilos / (hilosDe(p) - 1);

// el tapiz plano: en el estante, y también en grande cuando no hay 3D
function dibujoTapiz(p, hilos, grande = false) {
  return `<span class="tapiz tapiz--${METAL_DE[p.tier]}${grande ? " tapiz--grande" : ""}"${grande ? ' data-pieza="tapiz"' : ""} style="--n:${tejido(p, hilos)}" aria-hidden="true">${p.imagen ? `<img src="imagenes/mini/${p.id}.jpg" alt="" onerror="this.remove()">` : ""}</span>`;
}

let enElTelar = null; // { p, hilos } del tapiz grande que está en pantalla
function vestirTelar() {
  if (sala && enElTelar && document.querySelector('[data-pieza="tapiz"]')) sala.tapiz(enElTelar.p, METAL_DE[enElTelar.p.tier], tejido(enElTelar.p, enElTelar.hilos));
}

const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const alTocar = (id, hace) => { const b = document.getElementById(id); if (b) b.addEventListener("click", hace); };

function pantallaTodoDescubierto() {
  pintar(`
    <div class="vacio placa">
      ${iconoUI("laurel")}
      <h2>¡Descubriste a todos!</h2>
      <p>No queda nadie escondido en Delfos. Ahora falta encender todas sus historias.</p>
      <a class="boton boton--oro" href="coleccion.html">Ver mi colección</a>
    </div>`);
}

/* ---------- El comienzo: el regalo si hay uno; la mesa si quedó algo por adivinar; si no, el sobre ---------- */

function iniciarConsulta() {
  if (!candidatosSinDescubrir().length) { pantallaTodoDescubierto(); return; }
  if (regalosListos().length) { pantallaRegalo(regalosListos()[0]); return; }
  if (estado.sobres.mesa.some(sePuedeIntentar)) { pantallaMesa(); return; }
  pantallaSobre();
}

/* El héroe dorado que se gana al terminar un juego de otra mitología: es un regalo,
   así que se abre sin adivinar. */
function pantallaRegalo(juego) {
  const { nombre, dorado } = AVENTURAS[juego];
  pintar(`
    <p class="guia">Terminaste ${nombre} y ganaste un ${dorado}</p>
    <div class="oraculo-altar"><button class="oraculo-cosa" id="oraculo-tocar-regalo" aria-label="Descubrir quién es">${dibujoCarta()}</button></div>
    <div class="oraculo-pie"><button class="boton boton--oro" id="oraculo-regalo">Descubrir quién es</button></div>`);
  const abrir = () => { if (!abriendo && regaloDeAventura(juego) === "listo") revelar(tomarRegalo(juego), false); };
  alTocar("oraculo-regalo", abrir);
  alTocar("oraculo-tocar-regalo", abrir);
}

// una aventura para ganar el próximo sobre: primero las que no jugó
function aventuraSugerida() {
  const lista = aventurasNuevas().length ? aventurasNuevas() : aventurasParaRepetir();
  return lista.length ? alAzar(lista) : null;
}

function pantallaSobre() {
  const { tengo, mesa } = estado.sobres, enredados = mesa.filter(c => c.enredado).length;
  const aventura = tengo ? null : aventuraSugerida(), modulo = aventura && MODULOS_AVENTURA[aventura.modulo];
  const guia = tengo ? `Tenés ${cuantos(tengo, "sobre", "sobres")} para abrir` : "No te quedan sobres. Terminá una aventura y ganás otro";
  pintar(`
    <p class="guia">${guia}</p>
    <div class="oraculo-altar">${tengo ? `<button class="oraculo-abrir" id="oraculo-tocar-sobre" aria-label="Abrir un sobre">${dibujoSobre()}</button>` : `<span class="oraculo-sin-sobre">${iconoUI("sobre")}</span>`}</div>
    ${enredados ? `<p class="oraculo-nota">${cuantos(enredados, "hilo enredado se suelta", "hilos enredados se sueltan")} con el próximo sobre</p>` : ""}
    <div class="oraculo-pie">
      ${tengo ? `<button class="boton boton--oro" id="oraculo-abrir">Abrir un sobre</button>`
        : modulo ? `<a class="boton boton--oro" href="${modulo.href(encodeURIComponent(aventura.id))}">Jugar ${modulo.nombre}</a>` : `<a class="boton boton--oro" href="index.html">Buscar una aventura</a>`}
    </div>
    ${estante()}
    ${renglonDeseo()}`);
  alTocar("oraculo-abrir", rasgarSobre);
  alTocar("oraculo-tocar-sobre", rasgarSobre);
  conectarEstante();
  conectarDeseo();
}

let rasgando = false;
async function rasgarSobre() {
  if (rasgando) return;
  rasgando = true;
  // lo que salió queda guardado antes de la animación: si se cierra, no se pierde
  const salio = abrirSobre();
  document.querySelectorAll("#oraculo-main button, #oraculo-main a").forEach(b => { b.classList.add("oraculo-se-va"); b.inert = true; });
  sonar("carga");
  if (sala) await sala.rasga();
  sonar("impacto"); sonar("arpegio"); vibrar([30, 50, 30]);
  rasgando = false;
  if (!salio.length) { iniciarConsulta(); return; }
  pantallaMesa(true);
}

/* ---------- La mesa: lo que salió y todavía no se adivinó ---------- */

function pantallaMesa(delSobre = false) {
  const { mesa } = estado.sobres;
  const texto = cosa => {
    if (!esHilo(cosa)) return "Carta de bronce";
    const nombre = metalDeHilo(cosa) === "oro" ? "Hilo de oro" : "Hilo de plata";
    return nombre + (cosa.enredado ? "<small>Enredado</small>" : !sePuedeIntentar(cosa) ? "<small>Espera a los otros</small>" : "");
  };
  const main = pintar(`
    <p class="guia">${delSobre ? "¡Mirá lo que salió!" : "Tocá algo para adivinarlo"}</p>
    <div class="oraculo-mesa-sobre"${delSobre ? " data-del-sobre" : ""}>
      ${mesa.map((cosa, i) => `
        <button class="oraculo-cosa" data-i="${i}"${sePuedeIntentar(cosa) ? "" : " disabled"}>
          ${esHilo(cosa) ? dibujoHilo(metalDeHilo(cosa), cosa.enredado) : dibujoCarta()}
          <span class="oraculo-pista">${texto(cosa)}</span>
        </button>`).join("")}
    </div>
    ${estante()}`, { delSobre });
  let carta = 0;
  main.querySelectorAll(".oraculo-cosa").forEach(b => {
    const cosa = mesa[b.dataset.i], n = esHilo(cosa) ? -1 : carta++;
    b.addEventListener("click", () => esHilo(cosa) ? pantallaHilo(cosa) : elegirCarta(cosa.id, n));
  });
  conectarEstante();
}

let eligiendo = false;
async function elegirCarta(id, i) {
  if (eligiendo || abriendo) return;
  eligiendo = true;
  sonar("carga");
  if (sala) await sala.elige(i);
  eligiendo = false;
  adivinar(id);
}

function adivinar(id) { if (modo === "facil") desafioFacil(id); else desafioDificil(id); }

/* ---------- Los tapices ---------- */

function estante() {
  const ids = Object.keys(estado.sobres.telar).filter(id => hilosGanados(id) > 0);
  if (!ids.length) return "";
  return `
    <section class="oraculo-estante" aria-label="Tus tapices">
      <h2>Tus tapices</h2>
      <div>${ids.map(id => { const p = porId(id), n = hilosGanados(id); return `
        <button data-tapiz="${id}" aria-label="Tapiz de ${METAL_DE[p.tier]}, ${n} de ${hilosDe(p)} hilos">${dibujoTapiz(p, n)}<span>${n} de ${hilosDe(p)}</span></button>`; }).join("")}</div>
    </section>`;
}

function conectarEstante() {
  document.querySelectorAll("[data-tapiz]").forEach(b => b.addEventListener("click", () => pantallaTapiz(b.dataset.tapiz)));
}

// el telar arriba, y al lado las pistas ya ganadas de quien se está tejiendo. No van
// en una placa ni preguntan nada, para que no se confundan con lo que hay que contestar
function telarCon(p, hilos, nota = "") {
  enElTelar = { p, hilos };
  const pistas = pistasDelTapiz(p, hilos);
  return `
    <div class="oraculo-mesa oraculo-mesa--telar">
      ${dibujoTapiz(p, hilos, true)}
      <div class="oraculo-ganadas">
        ${pistas.length ? `<h2>Pistas para descubrir quién es</h2><ol>${pistas.map(x => `<li>${x}</li>`).join("")}</ol>` : ""}
        ${nota ? `<p>${nota}</p>` : ""}
      </div>
    </div>`;
}

const faltanHilos = (p, n) => cuantos(hilosDe(p) - n, "hilo", "hilos");

function pantallaTapiz(id) {
  const p = porId(id), n = hilosGanados(id);
  pintar(`
    ${telarCon(p, n, `Le ${hilosDe(p) - n === 1 ? "falta" : "faltan"} ${faltanHilos(p, n)}`)}
    <button class="boton" id="oraculo-dejar">Volver</button>`, { calma: true });
  alTocar("oraculo-dejar", iniciarConsulta);
}

/* Un hilo hace una pregunta, y acertar da una pista. El último es decir quién es. */
function pantallaHilo(cosa) {
  if (abriendo) return;
  const p = porId(cosa.id), n = hilosGanados(cosa.id), ultimo = esUltimoHilo(cosa);
  const suelta = ultimo ? null : preguntaDeHilo(cosa), pregunta = suelta && mezclarOpciones(suelta);
  const main = pintar(`
    ${telarCon(p, n, ultimo ? "Con este hilo se completa el tapiz" : n ? "" : "Si acertás, ganás una pista para descubrir quién es")}
    ${!ultimo ? `
      <div class="oraculo-guardian">${pregunta ? `
        <div class="placa"><h2>El hilo te pregunta</h2><p>${pregunta.texto}</p></div>
        <div class="oraculo-opciones oraculo-opciones--una" id="oraculo-respuestas">
          ${pregunta.opciones.map((op, i) => `<button class="boton" data-i="${i}">${op}</button>`).join("")}
        </div>` : ""}
      </div>` : `<button class="boton boton--oro oraculo-quien" id="oraculo-quien">Decir quién es</button>`}
    <p class="guia oraculo-dicho" id="oraculo-dicho" aria-live="polite"></p>
    <button class="boton boton--llano" id="oraculo-dejar">Dejarlo para después</button>`, { calma: true, preguntando: !ultimo });
  alTocar("oraculo-dejar", iniciarConsulta);
  alTocar("oraculo-quien", () => adivinar(cosa.id));
  main.querySelectorAll("#oraculo-respuestas .boton").forEach(b => b.addEventListener("click", () => contestarHilo(cosa, Number(b.dataset.i) === pregunta.correcta, b)));
  // sin pregunta escrita, el hilo se teje solo: nunca bloquear por falta de contenido
  if (!pregunta && !ultimo) tejerHilo(cosa);
}

async function contestarHilo(cosa, bien, boton) {
  document.querySelectorAll("#oraculo-respuestas .boton").forEach(b => { b.disabled = true; });
  boton.classList.add(bien ? "bien" : "mal");
  if (bien) { tejerHilo(cosa); return; }
  sonar("error"); vibrar(60);
  enredarHilo(cosa);
  const texto = cosa.enredado ? "Esa no es. El hilo se enredó: se suelta cuando abras otro sobre" : "Esa no es. El hilo te espera en la mesa";
  if (await despejar(texto)) cerrarHilo(texto);
}

/* El telar queda a la vista hasta cambiar de pantalla: si con el texto y el botón
   del final no entra todo, la pregunta ya contestada se retira en vez de deslizar.
   Devuelve false si mientras tanto se cambió de pantalla. */
async function despejar(texto) {
  const main = document.getElementById("oraculo-main"), pregunta = main.querySelector(".oraculo-guardian");
  if (!pregunta) return true;
  const dicho = document.getElementById("oraculo-dicho"), boton = document.getElementById("oraculo-dejar"), antes = [dicho.textContent, boton.textContent, boton.className];
  cerrarHilo(texto, false);
  const entra = main.scrollHeight <= main.clientHeight;
  [dicho.textContent, boton.textContent, boton.className] = antes;
  if (entra) return true;
  boton.inert = true;
  await new Promise(ok => setTimeout(ok, 700)); // que se vea si estuvo bien o mal
  pregunta.remove();
  boton.inert = false;
  if (sala) sala.mide();
  return boton.isConnected;
}

/* Acertar teje el hilo y, en el lugar de la pregunta, deja la pista que se ganó. */
async function tejerHilo(cosa) {
  const p = porId(cosa.id), lugar = document.querySelector(".oraculo-guardian");
  ganarHilo(cosa);
  const n = hilosGanados(p.id), pista = pistasDelTapiz(p, n)[n - 1];
  sonar("correcto"); vibrar(30);
  document.getElementById("oraculo-dejar").classList.add("oculto");
  document.querySelector(".tapiz--grande").style.setProperty("--n", tejido(p, n));
  if (lugar.childElementCount) await new Promise(ok => setTimeout(ok, 700)); // que se vea que estuvo bien
  if (!lugar.isConnected) return; // cambió de pantalla mientras tejía
  lugar.innerHTML = pista ? `<div class="placa oraculo-premio" data-espera><h2>Ganaste una pista</h2><p>${pista}</p></div>` : "";
  document.querySelector(".oraculo-ganadas > p")?.remove();
  document.getElementById("oraculo-main").scrollTop = 0;
  if (sala) sala.mide();
  document.getElementById("oraculo-dicho").textContent = "El tapiz crece";
  await Promise.race([sala ? sala.teje(tejido(p, n)) : pausaConToque(1400), new Promise(ok => setTimeout(ok, 4000))]);
  if (!lugar.isConnected) return;
  sonar("sello");
  lugar.querySelector(".oraculo-premio")?.removeAttribute("data-espera");
  cerrarHilo(hilosDe(p) - n === 1 ? "Solo falta un hilo: el que dice quién es" : `Le faltan ${faltanHilos(p, n)}`);
}

function cerrarHilo(texto, desliza = true) {
  document.getElementById("oraculo-dicho").textContent = texto;
  const b = document.getElementById("oraculo-dejar");
  b.textContent = "Seguir";
  b.className = "boton boton--oro oraculo-quien";
  if (desliza) b.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ---------- Modo fácil ---------- */

function pistaFacilDe(p) {
  if (Array.isArray(p.pistas_historia)) return p.pistas_historia[1];
  return `Un héroe o dios de mitología ${gentilicioMitologia(p.mitologia)}, con dones como «${(p.dones || [])[0] || "algo especial"}».`;
}

/* Las dos pistas para decir quién es. En los dorados, una de las de historia ya
   salió con los hilos: la reemplaza la más reveladora. */
function pistasFinales(p) {
  return p.tier === "dorado" ? [p.pistas_historia[1], p.pistas_deduccion[2]] : p.pistas_historia;
}

/* Nombra una mitología de la que NO es. Prefiere una que descarte a alguno de
   los nombres que siguen en juego. */
function pistaDeOtraMitologia(p, quedan) {
  const ajenas = lista => mezclar([...new Set(lista)].filter(m => m !== p.mitologia))[0];
  const cual = ajenas(quedan.map(id => porId(id).mitologia)) || ajenas(personajes.map(x => x.mitologia));
  return `No es de la mitología ${gentilicioMitologia(cual)}`;
}

/* La carta elegida suelta pistas hasta que se la adivina. El descubrimiento se
   guarda apenas acierta: si se cierra el juego en plena animación, la carta ya
   es suya. "Volver" deja la mesa tal como estaba. */
async function desafioFacil(id) {
  if (abriendo) return;
  abriendo = true;
  const p = porId(id);
  let resultado = null;
  try {
    const m = await carta3d;
    if (!m) throw new Error("sin 3D");
    let dichas = 0;
    const que = await conSalaEnPausa(m.abrirConPistas({
      personaje: p,
      pistas: pistasFinales(p),
      descarta: quedan => pistaDeOtraMitologia(p, quedan),
      nombres: m.elegirNombres(p, candidatosSinDescubrir()),
      alPista: () => sonar("estrella", dichas++),
      alErrar: () => { sonar("error"); vibrar(60); },
      alAcertar: () => { resultado = registrarDescubrimiento(id, false); sonar("carga"); },
      alEstallar: SONIDO_ESTALLIDO,
      alFinal: () => finalDeApertura(p, false, () => resultado)
    }));
    despuesDeApertura(que, id);
  } catch (e) {
    if (resultado) revelarSin3D(id, false, resultado);
    else desafioFacilSin3D(id);
  } finally {
    abriendo = false;
  }
}

/* El desafío con una sola pista y la grilla de nombres, sin 3D. */
function desafioFacilSin3D(id) {
  secretoFacil = id;
  erroresFacil = 0;
  const sinDescubrir = candidatosSinDescubrir();
  const decoys = mezclar(sinDescubrir.filter(p => p.id !== secretoFacil)).slice(0, Math.min(4, sinDescubrir.length - 1));
  candidatosFacil = mezclar([secretoFacil, ...decoys.map(p => p.id)]);
  renderFacil();
}

function renderFacil() {
  const main = pintar(`
    <div class="oraculo-guardian">
      ${dibujoCarta()}
      <div class="placa"><h2>¿Quién es?</h2><p>${pistaFacilDe(porId(secretoFacil))}</p></div>
      <p class="guia" id="oraculo-feedback-facil" aria-live="polite">Tocá quién creés que es</p>
      <div class="oraculo-opciones">
        ${candidatosFacil.map(id => `<button class="boton" data-id="${id}">${porId(id).nombre}</button>`).join("")}
      </div>
    </div>`, { calma: true });
  main.querySelectorAll(".oraculo-opciones .boton").forEach(b => b.addEventListener("click", () => onTapFacil(b.dataset.id, b)));
}

function onTapFacil(id, boton) {
  if (id === secretoFacil) {
    revelar(id, false);
    return;
  }
  erroresFacil++;
  boton.classList.add("mal");
  sonar("error");
  document.getElementById("oraculo-feedback-facil").textContent = "Mmm, esa no es… ¡probá con otra!";
  setTimeout(() => { boton.classList.remove("mal"); boton.disabled = true; }, 500);
}

/* ---------- Modo difícil ---------- */

function pistasDe(p) {
  if (Array.isArray(p.pistas_deduccion) && p.pistas_deduccion.length === 3) return p.pistas_deduccion;
  // Sin pistas escritas todavía: el desafío sigue jugable solo con el
  // feedback paramétrico de atributos (fallback genérico, nunca romper).
  return [
    `Un héroe o dios de mitología ${gentilicioMitologia(p.mitologia)}.`,
    "Sus atributos van a aparecer al comparar cada intento.",
    `Uno de sus dones es «${(p.dones || [])[0] || "un don propio"}».`
  ];
}

function desafioDificil(id) {
  secretoDificil = id;
  // las que ya colgaban del tapiz no se vuelven a esconder
  pistasReveladasDificil = hilosDe(porId(id)) ? 2 : 1;
  pistasAlEmpezar = pistasReveladasDificil;
  erroresDificil = 0;
  intentosDificil = [];
  busquedaDificil = "";
  renderDificil(true);
}

function flechaComparacion(valorSecreto, valorIntento) {
  if (valorSecreto === valorIntento) return { icono: "listo", clase: "igual", dice: "igual" };
  if (valorSecreto > valorIntento) return { icono: "sube", clase: "mayor", dice: "tiene más" };
  return { icono: "baja", clase: "menor", dice: "tiene menos" };
}

function feedbackParametrico(intento) {
  const secreto = porId(secretoDificil);
  const misma = intento.mitologia === secreto.mitologia;
  return `
    <div class="oraculo-intento">
      <div class="oraculo-intento-nombre">${intento.nombre}<small class="${misma ? "si" : ""}">${iconoUI(intento.mitologia, "icono-ui--inline")}${misma ? "Es de su mitología" : "Es de otra mitología"}</small></div>
      <div class="oraculo-intento-attrs">${ATRIBUTOS_ORACULO.map(a => {
        const f = flechaComparacion(secreto.atributos[a.clave], intento.atributos[a.clave]);
        return `<span class="${f.clase}" role="img" aria-label="${a.nombre}: ${f.dice}" title="${a.nombre}: ${f.dice}">${iconoUI(a.icono)}${iconoUI(f.icono)}</span>`;
      }).join("")}</div>
    </div>`;
}

function renderDificil(alEmpezar = false) {
  const pistas = pistasDe(porId(secretoDificil)).slice(0, pistasReveladasDificil);
  const main = pintar(`
    <div class="oraculo-mesa">
      ${dibujoCarta()}
      <div class="placa">
        <h2>Pistas de Delfos</h2>
        <ol>${pistas.map(texto => `<li>${texto}</li>`).join("")}</ol>
        ${pistasReveladasDificil < 3 ? `<p class="falta">Con cada fallo aparece otra</p>` : ""}
      </div>
    </div>
    ${intentosDificil.length ? `
      <div class="oraculo-intentos">
        ${intentosDificil.map(feedbackParametrico).join("")}
        <p class="oraculo-clave"><span class="mayor">${iconoUI("sube")}el secreto tiene más</span><span class="menor">${iconoUI("baja")}tiene menos</span><span class="igual">${iconoUI("listo")}igual</span></p>
      </div>` : ""}
    <label class="campo">${iconoUI("buscar")}<input type="search" id="oraculo-buscador" placeholder="¿Quién es? Buscá su nombre" autocomplete="off" aria-label="Buscar un nombre"></label>
    <div class="oraculo-lista" id="oraculo-lista"></div>
    <button class="boton boton--llano" id="oraculo-dejar">Dejarlo para después</button>`, { calma: true, nuevas: alEmpezar });
  listaConBuscador(busquedaDificil, texto => { busquedaDificil = texto; }, onGuessDificil, intentosDificil.map(p => p.id));
  document.getElementById("oraculo-dejar").addEventListener("click", iniciarConsulta);
  if (alEmpezar) main.scrollTop = 0;
}

/* La lista de nombres sin descubrir, con su buscador (difícil y deseo). */
function listaConBuscador(busqueda, alBuscar, alElegir, probados = []) {
  const campo = document.getElementById("oraculo-buscador"), lista = document.getElementById("oraculo-lista");
  const llenar = () => {
    const hay = candidatosSinDescubrir().filter(p => normalizar(p.nombre).includes(normalizar(campo.value)));
    lista.innerHTML = hay.map(p => `<button class="renglon" data-id="${p.id}"${probados.includes(p.id) ? " disabled" : ""}>${p.nombre}</button>`).join("") || "<p>Nadie coincide con esa búsqueda</p>";
    if (sala) sala.mide();
  };
  campo.value = busqueda;
  campo.addEventListener("input", () => { alBuscar(campo.value); llenar(); });
  lista.addEventListener("click", e => { const b = e.target.closest("[data-id]"); if (b) alElegir(b.dataset.id); });
  llenar();
}

function onGuessDificil(id) {
  if (id === secretoDificil) {
    revelar(id, erroresDificil === 0);
    return;
  }
  sonar("error");
  erroresDificil++;
  intentosDificil.unshift(porId(id));
  pistasReveladasDificil = Math.min(3, pistasAlEmpezar + erroresDificil);
  busquedaDificil = "";
  renderDificil();
}

/* Devuelve una copia de la pregunta con las opciones en orden al azar y el
   índice de la correcta actualizado. */
function mezclarOpciones(pregunta) {
  const indices = pregunta.opciones.map((_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return { ...pregunta, opciones: indices.map(i => pregunta.opciones[i]), correcta: indices.indexOf(pregunta.correcta) };
}

/* ---------- Selector de deseo ----------
   Un deseo por perfil: sale más seguido de los sobres, pero nunca se dice cuál es
   y hay que adivinarlo igual. */
function renglonDeseo() {
  const deseo = deseoActual();
  return `<div class="oraculo-pedido">${deseo
    ? `<span class="oraculo-deseo">${iconoUI("deseo")}Tu deseo: ${porId(deseo).nombre}
         <button class="moneda" id="oraculo-deseo-quitar" aria-label="Quitar el deseo">${iconoUI("cerrar")}</button></span>`
    : `<button class="boton boton--llano" id="oraculo-deseo-pedir">${iconoUI("deseo")}Pedir un deseo</button>`}</div>`;
}

function conectarDeseo() {
  alTocar("oraculo-deseo-pedir", abrirSelectorDeseo);
  alTocar("oraculo-deseo-quitar", () => { quitarDeseo(); iniciarConsulta(); });
}

function abrirSelectorDeseo() {
  pintar(`
    <p class="guia">¿A quién te gustaría descubrir?<br>Va a salir más seguido de los sobres, pero igual hay que adivinarlo</p>
    <label class="campo">${iconoUI("deseo")}<input type="search" id="oraculo-buscador" placeholder="Buscá un nombre" autocomplete="off" aria-label="Buscar un nombre"></label>
    <div class="oraculo-lista" id="oraculo-lista"></div>
    <button class="boton boton--llano" id="oraculo-dejar">Mejor sin deseo</button>`, { calma: true });
  listaConBuscador("", () => {}, id => { fijarDeseo(id); iniciarConsulta(); });
  document.getElementById("oraculo-dejar").addEventListener("click", iniciarConsulta);
}

/* ---------- Cambio de modo ---------- */

function cambiarModo(nuevo) {
  modo = nuevo;
  for (const m of ["facil", "dificil"]) {
    const boton = document.getElementById("modo-" + m);
    boton.classList.toggle("activo", modo === m);
    boton.setAttribute("aria-pressed", String(modo === m));
  }
  iniciarConsulta();
}

/* ---------- Arranque ---------- */

async function iniciar() {
  try {
    await cargarPersonajes();
  } catch (e) {
    document.getElementById("oraculo-main").innerHTML =
      `<div class="vacio placa"><p>No pude cargar las cartas. Si abriste el archivo directo,
       probá servirlo con un servidor local (ver README).</p></div>`;
    return;
  }

  cargarEstado();
  reconciliarVinculos();
  ordenarSobres();
  await cargarAventuras();

  // Dificultad por partida (CLAUDE.md): en partida fácil el Oráculo queda
  // fijo en modo fácil y en partida difícil queda fijo en difícil. Solo en
  // normal se elige el modo consulta por consulta. Fallar en difícil nunca
  // bloquea el descubrimiento: solo se pierde la versión especial del
  // capítulo (regla de oro intacta).
  const dificultadPartida = dificultadActual();
  const elige = dificultadPartida === "normal";
  document.getElementById("oraculo-dilema").classList.toggle("oculto", !elige);
  if (elige) {
    document.getElementById("modo-facil").addEventListener("click", () => cambiarModo("facil"));
    document.getElementById("modo-dificil").addEventListener("click", () => cambiarModo("dificil"));
    cambiarModo(new URLSearchParams(location.search).get("modo") === "dificil" ? "dificil" : "facil");
  } else {
    cambiarModo(dificultadPartida);
  }
  encenderSala();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

iniciar();
