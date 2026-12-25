/* Espejo de los Mundos — aparear personajes griegos con su equivalente nórdico
   para encender un capítulo comparativo en las DOS cartas (doc de olas §4.2).
   Usa el núcleo compartido (nucleo.js: estado, personajes, audio) y los íconos
   de iconos.js. El catálogo de pares vive en espejos.json.

   Mecánica: matching con desafío real (handoff "Espejo de los Mundos: subir
   la exigencia"). Las columnas se mezclan una sola vez por apertura y, antes
   de sellar el par, hay que nombrar qué idea comparten los dos — esa es la
   tarea central, no un premio posterior al match. Errar no castiga en ningún
   paso: las cartas o la pregunta vuelven a ofrecerse con una pista suave, sin
   límite de intentos.

   El módulo se abre con ESPEJO_MIN_PARES pares jugables (nucleo.js).
   Solo aparecen pares donde los DOS personajes ya fueron descubiertos — el
   módulo nunca spoilea (regla de disponibilidad del doc) y, además, todo lo
   que se ve en el tablero aparea. Un personaje cuyo reflejo todavía no fue
   descubierto no entra: mostrarlo lo volvía intocable en la práctica y
   convertía el tablero en prueba y error (corrección de Willy, septiembre
   2026).

   Se juega en rondas de hasta RONDA pares, para que todo el tablero entre en la
   pantalla sin deslizar (pedido de Willy, diciembre 2026). Al completar una, la
   siguiente trae pares nuevos. Con todos encontrados se ven todos juntos.

   Un tablero por mundo: Grecia siempre arriba y abajo el norte o Egipto. En el
   código el lado de abajo se llama "nordico" en los dos casos. El selector
   aparece solo cuando hay dos tableros que se pueden jugar.

   Lo que se ve: Grecia arriba y el otro mundo abajo, con el agua en el medio
   (modulos/carta3d/mundos.js). El par encontrado baja en 3D y se enfrenta
   sobre el agua; al nombrar la idea, los dos mundos se unen. Sin 3D, el
   mismo juego anda con las miniaturas y una ceremonia simple. */

const MUNDOS = {
  nordica: { lamina: "espejo", nombre: "El norte", en: "en el norte", heroes: "Héroes del norte" },
  egipcia: { lamina: "espejo-egipto", nombre: "Egipto", en: "en Egipto", heroes: "Héroes de Egipto" },
};
const RONDA = 6;
let mundo = "nordica";
let jugables = [];        // pares publicados y con ambos personajes descubiertos, de todos los mundos
let abiertos = [];        // mundos con suficientes pares para armar tablero

let publicadosTodos = []; // todos los pares publicados de espejos.json, sin filtrar por descubrimiento
let catalogo = [];        // los jugables del mundo elegido
let ronda = [];           // los del catálogo que están ahora en el tablero
let ordenG = [];           // orden fijo de la columna griega para esta apertura
let ordenN = [];           // ídem columna nórdica
let idx = 0;               // par en ceremonia / hoja
let fase = "apareando";    // apareando | categoria | elegida | ceremonia | capitulo
let selG = null;           // id griego elegido
let selN = null;           // id nórdico elegido
let parError = null;       // [g, n] con feedback de error momentáneo
let parEnCurso = null;     // par recién apareado, en paso de categoría o ceremonia
let opcionesCategoria = [];

/* El agua en 3D. Queda en null si el dispositivo no puede. */
let mundos = null;
let enEscena = false; // las dos cartas del par están en 3D sobre el agua
const mundosListos = import("./carta3d/mundos.js")
  .then(m => m.abrirMundos(document.getElementById("espejo-lienzo")))
  .then(m => {
    mundos = m;
    m.zona(zonaDeLasCartas);
    m.mundo(mundo);
    m.alCortarse(() => { mundos = null; enEscena = false; document.body.classList.remove("con-lienzo"); render(); });
    document.body.classList.add("con-lienzo");
  })
  .catch(() => {});

/* Dónde van las cartas (centro y alto en píxeles) según lo que haya en pantalla. */
function zonaDeLasCartas() {
  const W = innerWidth, H = innerHeight, ancho = W > H, entran = W * (ancho ? .5 : .88) / 4.3 * 2.8;
  if (fase === "apareando") {
    const r = document.getElementById("espejo-agua").getBoundingClientRect();
    return [.5, r.height ? (r.top + r.height / 2) / H : .5, 300];
  }
  const abajo = document.getElementById(fase === "capitulo" ? "espejo-hoja" : "espejo-categoria");
  const libre = ancho ? H : H - (abajo.offsetHeight || H * .36), alto = Math.max(110, Math.min(entran, (libre - 74) * (fase === "capitulo" ? .92 : .74)));
  return [ancho ? .27 : .5, (62 + (libre - 62) * (fase === "capitulo" ? .5 : .44)) / H, alto];
}

function estadoEspejo() {
  if (!estado.espejo || !Array.isArray(estado.espejo.completados)) estado.espejo = { completados: [] };
  return estado.espejo;
}

function nombre(id) {
  const p = porId(id);
  return p ? p.nombre : id;
}

function actual() {
  return catalogo[idx];
}

function mundoDe(par) {
  return par.mundo || "nordica";
}

function delMundo(pares, id) {
  return pares.filter(par => mundoDe(par) === id);
}

function hecho(par) {
  return estadoEspejo().completados.includes(par.id);
}

/* Personajes de un lado que tienen su reflejo en el tablero, en el orden en
   que aparecen en el catálogo. Distinto de ordenG/ordenN: esto es el
   conjunto, no el orden final en pantalla. */
function columnaJugable(lado) {
  const vistos = new Set();
  const out = [];
  ronda.forEach(par => {
    const id = par[lado];
    if (!vistos.has(id)) { vistos.add(id); out.push(id); }
  });
  return out;
}

/* Elige los pares de la ronda. Los que faltan se reparten parejo (8 son 4 y 4,
   no 6 y 2, que se resolvería por descarte) y los lugares libres se completan
   con pares ya encontrados. */
function elegirRonda() {
  const faltan = mezclar(catalogo.filter(par => !hecho(par)));
  if (!faltan.length) return catalogo;
  const nuevos = faltan.slice(0, Math.ceil(faltan.length / Math.ceil(faltan.length / RONDA)));
  return [...nuevos, ...mezclar(catalogo.filter(hecho)).slice(0, RONDA - nuevos.length)];
}

const rondaCompleta = () => ronda.every(hecho);
const todoEncontrado = () => catalogo.every(hecho);

/* Arma el orden de las dos columnas para esta ronda. Se mezcla una sola vez, no
   en cada render (si se mezclara ahí, el tablero saltaría cuando ella toca una
   carta) ni se persiste: cada entrada al módulo es un tablero nuevo. Toda carta
   en pantalla tiene su reflejo del otro lado. */
function armarTablero() {
  ronda = elegirRonda();
  ordenG = mezclar(columnaJugable("griego"));
  ordenN = mezclar(columnaJugable("nordico"));
}

function parDe(g, n) {
  return ronda.find(par => par.griego === g && par.nordico === n);
}

/* Un personaje ya está apareado si su par (de cualquier lado) está completo. */
function idHecho(lado, id) {
  return ronda.some(par => par[lado] === id && hecho(par));
}

function capituloDe(personajeId, capituloId) {
  const p = porId(personajeId);
  return p ? capitulosDe(p).find(c => c.id === capituloId) : null;
}

/* ---------- Interacción: apareo ---------- */

function tocar(lado, id, boton) {
  if (fase !== "apareando" || parError) return;

  // Un personaje ya apareado navega a su carta (no se vuelve a jugar).
  if (idHecho(lado, id)) {
    location.href = `coleccion.html?ver=${encodeURIComponent(id)}`;
    return;
  }

  if (lado === "griego") selG = (selG === id ? null : id);
  else selN = (selN === id ? null : id);
  sonar("estrella", 0);
  const elegido = lado === "griego" ? selG : selN;
  if (mundos && boton) {
    const r = boton.getBoundingClientRect();
    if (elegido) mundos.toca(r.left + r.width / 2, lado === "griego" ? 0 : 1);
    else mundos.suelta(lado === "griego" ? 0 : 1);
  }
  if (elegido) archivos3D(id).forEach(ruta => { new Image().src = ruta; });

  if (selG && selN) evaluar();
  else render();
}

const archivos3D = id => [porId(id).imagen, `imagenes/carta3d/${id}-fondo.webp`, `imagenes/carta3d/${id}-capas.webp`];

/* Baja las dos cartas sobre el agua. Si falta un archivo, sigue sin 3D. */
async function enfrentar(par) {
  if (!mundos) return;
  try {
    await mundos.enfrenta(porId(par.griego), porId(par.nordico));
    if (parEnCurso !== par) { mundos.vacia(); return; }
    enEscena = true;
  } catch (e) { enEscena = false; }
  render();
}

function evaluar() {
  const par = parDe(selG, selN);
  if (par && !hecho(par)) {
    sonar("correcto");
    idx = catalogo.indexOf(par);
    parEnCurso = par;
    const enfrentadas = enfrentar(par);
    // Con menos de 3 pares publicados no hay dos distractores honestos:
    // el paso de categoría se saltea y se sella directo (handoff §Cambio 4).
    if (delMundo(publicadosTodos, mundo).length >= 3) {
      fase = "categoria";
      prepararCategoria(par);
      render();
    } else {
      enfrentadas.then(() => ceremonia(par));
    }
  } else {
    // Errar no castiga: pista suave y las cartas vuelven a su lugar.
    sonar("dosNotas");
    parError = [selG, selN];
    if (mundos) mundos.choca();
    vibrar([20]);
    render();
    setTimeout(() => {
      parError = null; selG = null; selN = null;
      if (fase === "apareando") render();
    }, 750);
  }
}

/* ---------- Paso de categoría: nombrar la idea compartida ----------
   Es la tarea central del módulo, no un premio posterior al match (handoff
   §Cambio 4, corrección de Willy ya registrada en MEMORY.md §3). Errar acá
   nunca devuelve el tablero, no descuenta nada y no tiene límite de
   intentos: se sigue eligiendo hasta acertar. */

function prepararCategoria(par) {
  const otras = mezclar(delMundo(publicadosTodos, mundo).filter(p => p.id !== par.id).map(p => p.nombre)).slice(0, 2);
  opcionesCategoria = mezclar([par.nombre, ...otras]);
}

function elegirCategoria(opcion, boton) {
  if (fase !== "categoria") return;
  if (opcion === parEnCurso.nombre) {
    boton.classList.add("bien");
    fase = "elegida"; // un segundo toque ya no hace nada
    setTimeout(() => ceremonia(parEnCurso), 450);
  } else {
    boton.classList.add("mal");
    document.getElementById("espejo-cat-aviso").textContent =
      "Casi. Mirá bien a los dos y probá otra vez.";
    sonar("dosNotas");
    vibrar([20]);
  }
}

function renderCategoria() {
  const cont = document.getElementById("espejo-categoria");
  if (fase !== "categoria" || !parEnCurso) { cont.classList.add("oculto"); return; }

  // sin 3D, el par se ve con sus miniaturas
  document.getElementById("espejo-cat-par").innerHTML = mundos ? "" :
    [parEnCurso.griego, parEnCurso.nordico].map(id => `<figure>${miniatura(id)}<figcaption>${nombre(id)}</figcaption></figure>`).join("");

  const opcionesEl = document.getElementById("espejo-cat-opciones");
  opcionesEl.innerHTML = "";
  opcionesCategoria.forEach(op => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "boton boton--ancho espejo-cat-opcion";
    boton.textContent = op;
    boton.addEventListener("click", () => elegirCategoria(op, boton));
    opcionesEl.appendChild(boton);
  });
  document.getElementById("espejo-cat-aviso").textContent = "";
  cont.classList.remove("oculto");
}

/* ---------- Ceremonia y sellado ---------- */

async function ceremonia(par) {
  // se guarda apenas acierta: si cierra el juego en plena animación, ya es suyo
  completar(par);
  fase = "ceremonia";
  render();
  if (mundos && enEscena) {
    sonar("carga");
    await mundos.funde(() => { mostrarIdea(par); sonar("impacto"); sonar("fanfarria"); vibrar([30, 50, 30]); });
  } else {
    vibrar([30, 50, 30]);
    sonar("fanfarria");
    mostrarIdea(par);
  }
  await pausaConToque(1300);
  document.getElementById("espejo-idea").classList.add("oculto");
  sonar("sello");
  fase = "capitulo";
  selG = null; selN = null;
  render();
}

addEventListener("pointerdown", () => { if (fase === "ceremonia" && mundos) mundos.salta(); });

function mostrarIdea(par) {
  const el = document.getElementById("espejo-idea");
  el.textContent = par.nombre;
  el.classList.remove("oculto");
}

function completar(par) {
  const e = estadoEspejo();
  const nueva = !e.completados.includes(par.id);
  if (nueva) e.completados.push(par.id);
  // Ambos ya están descubiertos (regla de disponibilidad): solo encendemos.
  encenderCapitulo(par.griego, par.capituloGriego);
  encenderCapitulo(par.nordico, par.capituloNordico);
  guardarEstado();
  ganarSobre(nueva);
}

function cerrarHoja() {
  fase = "apareando";
  parEnCurso = null;
  enEscena = false;
  if (mundos) mundos.vacia();
  if (rondaCompleta()) {
    armarTablero();
    if (!todoEncontrado()) avisar("Una ronda nueva de reflejos", "espejo");
  }
  render();
}

/* ---------- Texto e instrucciones ---------- */

function textoInstruccion() {
  if (fase === "categoria") return "";
  if (fase === "ceremonia") return "¡Los dos mundos se reflejan!";
  if (fase === "capitulo") return "";
  const restan = catalogo.filter(par => !hecho(par)).length;
  if (restan === 0) return "Encontraste todos los reflejos";
  if (selG && !selN) return `¿Quién refleja a ${nombre(selG)} ${MUNDOS[mundo].en}?`;
  if (selN && !selG) return `¿Quién refleja a ${nombre(selN)} en Grecia?`;
  return "Tocá uno de cada mundo con la misma idea";
}

/* ---------- Las dos filas ---------- */

/* La ilustración chica; si no está, el ícono de siempre. */
function miniatura(id) {
  const p = porId(id);
  return `<span class="espejo-carta-imagen">${svgIcono(p ? p.icono : "")}${p && p.imagen ? `<img src="imagenes/mini/${id}.jpg" alt="" draggable="false" onerror="this.remove()">` : ""}<i class="espejo-marco" style="background-image:url(imagenes/pantallas/marco-${p.mitologia}-${p.mitologia === "griega" ? "oro" : "plata"}.webp)"></i></span>`;
}

function tarjetaPersonaje(lado, id) {
  const seleccionado = (lado === "griego" ? selG : selN) === id;
  const completo = idHecho(lado, id);
  const conError = parError && parError.includes(id);

  const boton = document.createElement("button");
  boton.className = "espejo-carta"
    + (seleccionado ? " seleccionada" : "")
    + (completo ? " hecha" : "")
    + (conError ? " error" : "");
  boton.setAttribute("aria-pressed", String(seleccionado));
  boton.setAttribute("aria-label", `${nombre(id)}${completo ? " (ya reflejado)" : ""}`);
  boton.innerHTML = `${miniatura(id)}${completo ? iconoUI("listo", "espejo-sello") : ""}<span class="espejo-carta-nombre">${nombre(id)}</span>`;
  boton.addEventListener("click", () => tocar(lado, id, boton));
  return boton;
}

function renderColumnas() {
  const colG = document.getElementById("espejo-col-griego");
  const colN = document.getElementById("espejo-col-nordico");
  colG.replaceChildren(...ordenG.map(id => tarjetaPersonaje("griego", id)));
  colN.replaceChildren(...ordenN.map(id => tarjetaPersonaje("nordico", id)));
}

/* ---------- Hoja de capítulo revelado ----------
   Igual que El Cielo, El Mapa y Ordená: si los capítulos todavía son borrador,
   la ceremonia se siente igual pero sin mostrar texto sin revisar. El "¿por
   qué?" comparativo del par (lo que enseña este espejo) es del módulo y se
   muestra siempre: solo se juegan pares ya publicados. Se titula con el
   nombre del par para cerrar el círculo con la pregunta de categoría que
   ella acaba de responder (handoff §Cambio 4). */

function bloqueCapituloHoja(personajeId, capituloId) {
  const cap = capituloDe(personajeId, capituloId), listo = cap && capituloListoParaMostrar(cap, true);
  return `
    <section class="espejo-relato">
      <h3>${miniatura(personajeId)}<span><small>${nombre(personajeId)}</small>${listo ? cap.titulo : "Capítulo nuevo"}</span></h3>
      <p class="relato">${listo ? cap.texto : `Esta historia todavía se está terminando de escribir. En cuanto esté lista, la vas a poder leer en la carta de ${nombre(personajeId)}.`}</p>
    </section>`;
}

function renderHoja() {
  const hoja = document.getElementById("espejo-hoja"), par = actual();
  hoja.className = fase === "capitulo" && par ? "hoja" : "oculto";
  if (fase !== "capitulo" || !par) { hoja.innerHTML = ""; return; }

  hoja.setAttribute("role", "dialog");
  hoja.setAttribute("aria-label", par.nombre);
  hoja.innerHTML = `
    <div class="hoja-cabeza">
      <small>${nombre(par.griego)} y ${nombre(par.nordico)}</small>
      <h2>${par.nombre}</h2>
      <i class="greca" aria-hidden="true"></i>
    </div>
    <div class="hoja-cuerpo" tabindex="0">
      ${bloqueCapituloHoja(par.griego, par.capituloGriego)}
      ${bloqueCapituloHoja(par.nordico, par.capituloNordico)}
      ${fraseCompleta(par.griego, par.nordico)}
      <div class="porque"><h3>${iconoUI("espejo")}Lo que comparten</h3><p>${par.porque}</p></div>
    </div>
    <div class="hoja-pie botones">
      <button class="boton boton--oro" type="button">${todoEncontrado() ? "Ver todos los reflejos" : rondaCompleta() ? "Siguiente ronda" : "Buscar otro reflejo"}</button>
      ${sobreRecienGanado ? `<a class="boton" href="oraculo.html">${iconoUI("sobre")}Abrir el sobre que ganaste</a>` : ""}
      <div class="espejo-cartas">
        <a class="boton" href="coleccion.html?ver=${encodeURIComponent(par.griego)}">Ver a ${nombre(par.griego)}</a>
        <a class="boton" href="coleccion.html?ver=${encodeURIComponent(par.nordico)}">Ver a ${nombre(par.nordico)}</a>
      </div>
    </div>`;
  hoja.querySelector("button").addEventListener("click", trasFestejar(cerrarHoja));
}

/* ---------- Elegir mundo ---------- */

function renderMundos() {
  const cont = document.getElementById("espejo-mundos"), varios = abiertos.length > 1;
  cont.classList.toggle("oculto", !varios);
  document.getElementById("espejo-lado-abajo").classList.toggle("oculto", varios);
  if (!varios) return;
  cont.replaceChildren(...abiertos.map(id => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = id === mundo ? "activo" : "";
    b.innerHTML = `${iconoUI(id)}${MUNDOS[id].nombre}`;
    b.setAttribute("aria-pressed", String(id === mundo));
    b.addEventListener("click", () => { if (id !== mundo && !parError && fase === "apareando") { sonar("estrella", 0); elegirMundo(id); } });
    return b;
  }));
}

function elegirMundo(id) {
  mundo = id;
  document.body.dataset.mundo = id;
  ambiente(id);
  catalogo = delMundo(jugables, id);
  selG = null; selN = null; parEnCurso = null; idx = 0;
  document.getElementById("espejo-lamina").src = `imagenes/pantallas/${MUNDOS[id].lamina}.webp`;
  document.getElementById("espejo-lado-abajo").textContent = MUNDOS[id].nombre;
  document.getElementById("espejo-col-nordico").setAttribute("aria-label", MUNDOS[id].heroes);
  if (mundos) { mundos.suelta(0); mundos.suelta(1); mundos.mundo(id); }
  armarTablero();
  render();
}

// el tablero vuelve mezclado y sin nada elegido; los pares encontrados quedan
function deCero() {
  if (parError || (fase !== "apareando" && fase !== "categoria")) return;
  fase = "apareando";
  selG = null; selN = null; parEnCurso = null; enEscena = false;
  if (mundos) { mundos.vacia(); mundos.suelta(0); mundos.suelta(1); }
  armarTablero();
  render();
}

/* ---------- Render general ---------- */

function render() {
  const restan = catalogo.filter(par => !hecho(par)).length;
  document.getElementById("espejo-contador").innerHTML =
    `${iconoUI("espejo")}${catalogo.length - restan} de ${catalogo.length}`;
  document.getElementById("espejo-instruccion").textContent = textoInstruccion();
  renderMundos();
  renderColumnas();
  renderCategoria();
  renderHoja();
  document.body.dataset.fase = fase;
  if (mundos) mundos.zona(zonaDeLasCartas);
}

/* ---------- Arranque ---------- */

async function iniciar() {
  try {
    await cargarPersonajes();
    publicadosTodos = await cargarParesEspejo();
    if (!publicadosTodos) throw new Error("sin pares");
  } catch (e) {
    document.getElementById("espejo-vacio-texto").textContent = "No se pudieron cargar los reflejos. Fijate si hay conexión y volvé a entrar.";
    document.getElementById("espejo-vacio").classList.remove("oculto");
    return;
  }

  cargarEstado();
  cargarAventuras();

  // Regla de disponibilidad (doc §4.2): solo pares donde AMBOS ya están
  // descubiertos. El módulo enciende capítulos, no descubre — nunca spoilea.
  jugables = publicadosTodos.filter(par => estaDesbloqueada(par.griego) && estaDesbloqueada(par.nordico));

  // Con menos de ESPEJO_MIN_PARES pares disponibles el espejo "todavía está
  // empañado" (nucleo.js): el módulo no se abre hasta tener un tablero con
  // suficientes cartas como para que aparear sea pensar y no descartar.
  abiertos = Object.keys(MUNDOS).filter(id => delMundo(jugables, id).length >= ESPEJO_MIN_PARES);
  if (!abiertos.length) {
    document.getElementById("espejo-vacio").classList.remove("oculto");
    document.getElementById("espejo-contador").classList.add("oculto");
    return;
  }

  document.getElementById("espejo-area").classList.remove("oculto");
  document.getElementById("espejo-cero").addEventListener("click", deCero);
  // arranca en el primer mundo que todavía tenga reflejos por encontrar
  elegirMundo(abiertos.find(id => delMundo(jugables, id).some(par => !hecho(par))) || abiertos[0]);

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

iniciar();
