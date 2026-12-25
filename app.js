/* Héroes y Dioses — lógica del módulo Colección.
   El estado, los personajes y los capítulos viven en nucleo.js (compartido
   con los demás módulos del hub). Este archivo arma la UI de la Colección:
   grilla, detalle de carta, sets temáticos y ceremonias de material. El
   descubrimiento (Oráculo, ambos modos) vive en oraculo.html/oraculo.js. */

const NOMBRE_MITO = Object.fromEntries(MITOLOGIAS.map(m => [m.id, m.nombre]));
const ATRIBUTOS = [
  { clave: "fuerza",    nombre: "Fuerza" },
  { clave: "astucia",   nombre: "Astucia" },
  { clave: "valentia",  nombre: "Valentía" },
  { clave: "magia",     nombre: "Magia" },
  { clave: "liderazgo", nombre: "Liderazgo" },
  { clave: "bondad",    nombre: "Bondad" }
];
const NOMBRE_TIER = { dorado: "Dorado", plateado: "Plateado" };

let filtroActivo = "todas";
let textoBusqueda = "";
let ordenActivo = "nuevas";    // nuevas | az | mitologia | nivel
let vistaActiva = "grilla";    // grilla (grandes) | lista (chicas)
let nombresConstelaciones = {}; // id de constelación → nombre, para las pistas de capítulos velados

const alTocar = (id, f) => document.getElementById(id).addEventListener("click", f);

/* ---------- La carta plana ----------
   La misma carta de la animación, pero quieta: ilustración, marco de metal con
   la guarda de su mitología y, si es grande, la placa con el nombre. El metal
   dice cuánto se avanzó: bronce hasta completar la historia, después plata u
   oro según el tier. El arcoíris va encima de cualquiera de los tres. */

function cartaPlana(p, { grande = false, metal = metalDe(p), arco = cartaArcoiris(p) } = {}) {
  const brilla = metal !== "bronce" || arco;
  return `
    <span class="naipe-caja naipe-caja--${metal}${arco ? " naipe-caja--arco" : ""}" style="--marco:url(imagenes/pantallas/marco-${p.mitologia}-${metal}.webp);--carta:${p.colorCarta}">
      ${p.imagen
        ? `<img src="${grande ? p.imagen : `imagenes/mini/${p.id}.jpg`}" alt="" decoding="async"${grande ? "" : ' loading="lazy"'}>`
        : `<span class="naipe-icono" style="background:${fondoCarta(p.colorCarta)}">${svgIcono(p.icono)}</span>`}
      ${brilla ? '<i class="naipe-brillo" aria-hidden="true"></i>' : ""}
      <i class="naipe-marco" aria-hidden="true"></i>
      ${grande ? `<span class="naipe-placa"><span>${p.nombre}</span></span>` : ""}
    </span>`;
}

/* Capítulos reales (no los "pendiente de diseño") que ya se pueden leer:
   encendidos por el juego Y publicados por Willy. Es el número que se
   muestra en todos lados para que la cuenta sea consistente. */
function capitulosGanadosDe(p) {
  const encendidos = capitulosEncendidosDe(p.id);
  return capitulosDe(p).filter(c => capituloListoParaMostrar(c, encendidos.includes(c.id)));
}

function progresoCapitulos(p) {
  const ganadosIds = capitulosGanadosDe(p).map(c => c.id);
  return `<span class="progreso">${capitulosParaMostrar(p).map(c => `<i class="${!c.pendienteDeDiseno && ganadosIds.includes(c.id) ? "lleno" : ""}"></i>`).join("")}</span>`;
}

/* Le falta un solo capítulo para completar su tier: la carta late suave
   para invitar a terminarla. */
function casiCompleta(p) {
  const reales = capitulosDe(p);
  const minimo = TIER_MINIMO[p.tier] || 1;
  if (reales.length < minimo) return false;
  const ganadosIds = capitulosGanadosDe(p).map(c => c.id);
  const faltan = reales.filter(c => !ganadosIds.includes(c.id)).length;
  return faltan === 1;
}

/* ---------- Galería ---------- */

/* Una ficha por cada mitología de la que ya tiene cartas: dice cuántas y filtra al
   tocarla. Con una sola mitología no hay nada que elegir y la fila no aparece. */
function renderMitos() {
  const mias = personajes.filter(p => estaDesbloqueada(p.id));
  const fichas = MITOLOGIAS.map(m => ({ id: m.id, nombre: m.nombre, icono: m.id, cuantas: mias.filter(p => p.mitologia === m.id).length })).filter(f => f.cuantas);
  const fila = document.getElementById("mitos");
  fila.classList.toggle("oculto", fichas.length < 2);
  fila.innerHTML = [{ id: "todas", nombre: "Todas", icono: "coleccion", cuantas: mias.length }, ...fichas].map(f => `
    <button class="ficha${filtroActivo === f.id ? " activo" : ""}" data-filtro="${f.id}" aria-pressed="${filtroActivo === f.id}">
      <span class="ficha-dibujo">${iconoUI(f.icono)}</span><span>${f.nombre}<small>${f.cuantas}</small></span>
    </button>`).join("");
  document.getElementById("contador").innerHTML = `${iconoUI("coleccion")}${mias.length} de ${personajes.length}`;
}

/* "Nuevas" usa el orden real de desbloqueo: estado.global.descubiertos crece
   con push() en desbloquear() (nucleo.js), así que el índice ya es el orden
   cronológico sin necesitar timestamps. Es el orden por defecto y el desempate
   de los demás. Las favoritas van siempre primero, con cualquier orden. */
const NIVELES = ["dorado", "plateado", "normal"];

const esFavorita = id => estado.coleccion.favoritas.includes(id);

function ordenarVisibles(lista) {
  const ganadas = estado.global.descubiertos;
  const criterio = {
    az: (a, b) => a.nombre.localeCompare(b.nombre, "es"),
    mitologia: (a, b) => MITOLOGIAS.findIndex(m => m.id === a.mitologia) - MITOLOGIAS.findIndex(m => m.id === b.mitologia),
    nivel: (a, b) => NIVELES.indexOf(a.tier) - NIVELES.indexOf(b.tier)
  }[ordenActivo];
  return [...lista].sort((a, b) => esFavorita(b.id) - esFavorita(a.id)
    || (criterio ? criterio(a, b) : 0)
    || ganadas.indexOf(b.id) - ganadas.indexOf(a.id));
}

function alternarFavorita(id) {
  const favoritas = estado.coleccion.favoritas;
  if (esFavorita(id)) favoritas.splice(favoritas.indexOf(id), 1);
  else favoritas.push(id);
  guardarEstado();
  sonar("correcto");
  renderGaleria();
  document.querySelector(`#galeria .estrella[data-id="${id}"]`)?.focus();
}

/* La estrella va al lado de la carta y no adentro: un botón no puede tener otro. */
function crearCelda(p) {
  const celda = document.createElement("div");
  celda.className = "celda";
  const estrella = document.createElement("button");
  estrella.className = "estrella" + (esFavorita(p.id) ? " activa" : "");
  estrella.dataset.id = p.id;
  estrella.setAttribute("aria-label", `Favorita: ${p.nombre}`);
  estrella.setAttribute("aria-pressed", String(esFavorita(p.id)));
  estrella.innerHTML = iconoUI("favorita");
  estrella.addEventListener("click", () => alternarFavorita(p.id));
  celda.append(crearCartaGaleria(p), estrella);
  return celda;
}

function crearCartaGaleria(p) {
  const carta = document.createElement("button");
  carta.className = "carta" + (casiCompleta(p) ? " carta--casi" : "");
  carta.dataset.id = p.id;
  const leida = cartaLeida(p);
  carta.setAttribute("aria-label", `Ver la carta de ${p.nombre}${historiaCompleta(p) ? ", historia completa" : ""}${leida ? ", leída" : ""}`);
  carta.innerHTML = `
    ${cartaPlana(p)}
    <span class="carta-nombre">${leida ? iconoUI("libro") : ""}${p.nombre}</span>
    ${progresoCapitulos(p)}`;
  carta.addEventListener("click", () => abrirDetalleConTransicion(p.id));
  return carta;
}

/* Solo las cartas que ya tiene, todas juntas: el tier no separa nada, se lee al
   abrir la carta y en el metal del marco cuando completa su historia. */
function renderGaleria() {
  const galeria = document.getElementById("galeria");
  const busqueda = normalizar(textoBusqueda.trim());

  const visibles = ordenarVisibles(personajes.filter(p => {
    if (!estaDesbloqueada(p.id)) return false;
    if (filtroActivo !== "todas" && p.mitologia !== filtroActivo) return false;
    if (busqueda) return normalizar(p.nombre).includes(busqueda);
    return true;
  }));

  document.getElementById("mensaje-vacio").classList.toggle("oculto", !busqueda || visibles.length > 0);
  const sinCartas = !personajes.some(p => estaDesbloqueada(p.id));
  document.getElementById("sin-cartas").classList.toggle("oculto", !sinCartas);
  document.querySelector(".herramientas").classList.toggle("oculto", sinCartas);

  galeria.classList.toggle("galeria--chicas", vistaActiva === "lista");
  galeria.replaceChildren(...visibles.map(crearCelda));

  document.getElementById("abrir-otra").classList.toggle("oculto", personajes.every(p => estaDesbloqueada(p.id)));
  renderMitos();
}

/* ---------- La carta abierta ----------
   frente     → la ilustración. En 3D flota y se mueve con el dedo o el teléfono;
   dorso      → dones y atributos, del otro lado de la misma carta;
   capitulos  → su historia: el primer capítulo abierto y el resto plegado.
   Se pinta una cara por vez dentro de #detalle-contenido. */

let caraDetalle = "frente";
let caraAnterior = "frente"; // de dónde se vino a leer la historia

/* La vitrina 3D (modulos/carta3d/vitrina.js). Queda en null si no hay 3D: ahí
   se ve la carta plana, que ocupa el mismo lugar. */
let vitrina = null;

async function encenderVitrina() {
  try {
    const { abrirVitrina } = await import("./modulos/carta3d/vitrina.js");
    const v = await abrirVitrina(document.getElementById("vitrina-lienzo"));
    v.zona(() => {
      const lugar = document.querySelector("#detalle-contenido .abierta-carta");
      if (!lugar) return null;
      const r = lugar.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, alto: r.height };
    });
    v.alCortarse(() => { vitrina = null; document.getElementById("detalle").classList.remove("con-vitrina", "con-carta3d", "con-mundo"); });
    vitrina = v;
    const abierta = document.getElementById("detalle").dataset.personajeId;
    if (abierta) mostrarEnVitrina(porId(abierta));
  } catch { /* sin 3D: queda la carta plana */ }
}

async function mostrarEnVitrina(p, desdeDorso = false) {
  const detalle = document.getElementById("detalle");
  if (!vitrina) return;
  detalle.classList.add("con-vitrina");
  if (!p.imagen) return;
  try {
    const llego = await vitrina.muestra(p, { metal: metalDe(p), arco: cartaArcoiris(p), viva: historiaCompleta(p), desdeDorso });
    if (!llego || detalle.dataset.personajeId !== p.id) return;
    detalle.classList.toggle("con-mundo", vitrina.viva);
    if (caraDetalle === "frente") detalle.classList.add("con-carta3d");
    else vitrina.esconde();
  } catch { /* falta alguna capa de esta carta: queda la plana */ }
}

function marcasDe(p, completa) {
  return `
    <p class="marcas">
      <span>${iconoUI(p.mitologia)}${NOMBRE_MITO[p.mitologia] || p.mitologia}</span>
      ${NOMBRE_TIER[p.tier] ? `<span>${iconoUI(p.tier)}${NOMBRE_TIER[p.tier]}</span>` : ""}
      ${completa ? `<span class="marcas-completa">${iconoUI("laurel")}Historia completa</span>`
        : metalDe(p) !== "bronce" ? `<span class="marcas-completa">${iconoUI("capitulo")}Hay historia nueva</span>` : ""}
    </p>`;
}

function cuentaHistoria(p) {
  const total = capitulosParaMostrar(p).length;
  return `${capitulosGanadosDe(p).length} de ${total} ${total === 1 ? "capítulo" : "capítulos"}`;
}

const barraDetalle = titulo => `
  <header class="barra">
    <button class="moneda" data-accion="atras" aria-label="Volver">${iconoUI("volver")}</button>
    <p class="barra-titulo">${titulo}</p>
  </header>`;

/* ---------- Cara 1: el frente ---------- */

function caraFrenteHTML(p, completa) {
  return `
    ${barraDetalle(p.titulo)}
    <h2 class="solo-lector" id="detalle-nombre">${p.nombre}</h2>
    <div class="abierta">
      <div class="abierta-lugar"><div class="abierta-carta">${cartaPlana(p, { grande: true })}</div></div>
      <div class="abierta-pie">
        ${marcasDe(p, completa)}
        <div class="abierta-historia"><span>${cuentaHistoria(p)}</span>${progresoCapitulos(p)}</div>
        <button class="boton boton--oro" data-cara="capitulos">Leer su historia</button>
        <div class="abierta-mas">
          <button class="boton" data-cara="dorso">${iconoUI("girar")}Dar vuelta</button>
          ${obrasDe(p).length ? `<button class="boton" data-accion="galeria">${iconoUI("galeria")}Otros artistas</button>` : ""}
        </div>
      </div>
    </div>`;
}

/* ---------- Cara 2: el dorso ----------
   El lugar del personaje, de noche y sin nadie: es el fondo de su carta en 3D.
   Encima van sus dones y los seis atributos en una figura de seis puntas, que
   en cada personaje tiene otra forma. */

const punta = (i, valor) => {
  const a = (i * 60 - 90) * Math.PI / 180;
  return `${(Math.cos(a) * valor * 10).toFixed(1)},${(Math.sin(a) * valor * 10).toFixed(1)}`;
};
const seisPuntas = valorDe => ATRIBUTOS.map((a, i) => punta(i, valorDe(a))).join(" ");

function figuraAtributos(p) {
  const valor = a => p.atributos[a.clave] || 0;
  return `
    <div class="figura">
      <svg viewBox="-104 -104 208 208" aria-hidden="true">
        <defs><radialGradient id="figura-oro" gradientUnits="userSpaceOnUse" r="100"><stop stop-color="#fff0bd" stop-opacity=".95"/><stop offset=".55" stop-color="#ffcb58" stop-opacity=".8"/><stop offset="1" stop-color="#d48a25" stop-opacity=".75"/></radialGradient></defs>
        <polygon class="figura-base" points="${seisPuntas(() => 10)}"/>
        ${[2.5, 5, 7.5].map(n => `<polygon class="figura-guia" points="${seisPuntas(() => n)}"/>`).join("")}
        ${ATRIBUTOS.map((a, i) => `<path class="figura-guia" d="M0 0L${punta(i, 10)}"/>`).join("")}
        <g class="figura-valor">
          <polygon points="${seisPuntas(valor)}"/>
          ${ATRIBUTOS.map((a, i) => `<circle r="3.6" transform="translate(${punta(i, valor(a))})"/>`).join("")}
        </g>
      </svg>
      <ul class="atributos">${ATRIBUTOS.map(a => `
        <li role="img" aria-label="${a.nombre}: ${valor(a)} de 10"><b>${iconoUI(a.clave)}${valor(a)}</b><span>${a.nombre}</span></li>`).join("")}
      </ul>
    </div>`;
}

function caraDorsoHTML(p) {
  // el lugar es premio de la historia completa, como el mundo vivo del frente
  const premio = p.imagen && historiaCompleta(p);
  const lugar = premio ? `url(imagenes/carta3d/${p.id}-fondo.webp)` : "none";
  const fondo = premio ? lugar : "radial-gradient(circle at 50% 30%, #5a46c0, #2a1c66 75%)";
  return `
    ${barraDetalle(p.titulo)}
    <i class="dorso-lugar" style="background-image:${lugar}" aria-hidden="true"></i>
    <div class="abierta">
      <div class="abierta-lugar">
        <div class="reverso" style="--marco:url(imagenes/pantallas/marco-${p.mitologia}-${metalDe(p)}.webp);--lugar:${fondo}">
          <header>
            <h2 id="detalle-nombre">${p.nombre}</h2>
            <p class="reverso-emblema">${iconoUI(p.mitologia)}</p>
          </header>
          <ul class="dones">${p.dones.map(d => `<li>${d}</li>`).join("")}</ul>
          ${figuraAtributos(p)}
        </div>
      </div>
      <div class="abierta-pie">
        <div class="dorso-estado">
          ${marcasDe(p, historiaCompleta(p))}
          <div class="abierta-historia"><span>${cuentaHistoria(p)}</span>${progresoCapitulos(p)}</div>
        </div>
        <button class="boton boton--oro" data-cara="capitulos">Leer su historia</button>
        <div class="abierta-mas"><button class="boton" data-cara="frente">${iconoUI("girar")}Dar vuelta</button></div>
      </div>
    </div>`;
}

/* ---------- Cara 3: su historia ---------- */

/* El ícono de un capítulo velado es el del módulo que lo enciende; el candado
   queda para los que todavía no tienen adónde ir. */
function iconoCapituloVelado(capitulo, destino) {
  if (!destino) return "candado";
  const modulo = (capitulo.fuente || "").split(":")[0];
  return ["ordena", "cielo", "espejo", "mapa", "reliquia", "encrucijada", ...Object.keys(AVENTURAS)].includes(modulo) ? modulo : "oraculo";
}

/* Un capítulo velado con destino conocido es un botón que lleva al módulo que lo
   enciende. Los encendidos son <details>. */
/* ---------- Preguntas de lectura (partidas normal y difícil) ----------
   Cada capítulo encendido tiene una pregunta sobre lo que dice su texto
   (preguntas_lectura.json; solo se usan las publicadas). Acertar lo marca
   como leído; una carta queda "leída" cuando todos sus capítulos ganados que
   tienen pregunta están leídos. Errar no castiga: la pregunta se cierra sin
   decir cuál era la correcta y vuelve a ofrecerse la próxima vez que se abra
   la historia, para que haya que releer en vez de probar opciones.
   En normal se lee el texto corto: si la pregunta pide algo que solo está en el
   texto denso, trae una versión propia en `corto`. */

let preguntasLectura = {}; // "personaje|capitulo" → pregunta publicada
let falladasEnEstaApertura = new Set();

async function cargarPreguntasLectura() {
  try {
    const todas = await (await fetch("data/preguntas_lectura.json")).json();
    preguntasLectura = {};
    todas.filter(q => q.estado === "publicado")
      .forEach(q => { preguntasLectura[q.personaje + "|" + q.capitulo] = dificultadActual() === "dificil" ? q : { ...q, ...q.corto }; });
  } catch (e) { preguntasLectura = {}; }
}

/* ---------- Galería "Cómo lo imaginaron otros" ----------
   Obras de otros artistas (dominio público) que se ven con la historia completa
   y, en partida difícil, además con la carta leída (decisión de Willy, 2026-12-24).
   Vive en galeria_obras.json; solo se usan las publicadas. Cada obra lleva su
   crédito (artista, año, obra de origen y fuente). */
let obrasGaleria = {}; // personaje → [obra]

async function cargarGaleriaObras() {
  try {
    const todas = await (await fetch("data/galeria_obras.json")).json();
    obrasGaleria = {};
    todas.filter(o => o.estado === "publicado")
      .forEach(o => { (obrasGaleria[o.personaje] = obrasGaleria[o.personaje] || []).push(o); });
  } catch (e) { obrasGaleria = {}; }
}

function obrasDe(p) {
  const abierta = historiaCompleta(p) && (dificultadActual() !== "dificil" || cartaLeida(p));
  return abierta ? (obrasGaleria[p.id] || []) : [];
}

function abrirGaleriaObras(p) {
  const obras = obrasDe(p);
  if (!obras.length) return;
  const fondo = document.createElement("div");
  fondo.className = "velo obras";
  fondo.setAttribute("role", "dialog");
  fondo.setAttribute("aria-label", `Cómo imaginaron a ${p.nombre} otros artistas`);
  fondo.innerHTML = `
    <header class="barra">
      <button class="moneda" aria-label="Cerrar">${iconoUI("cerrar")}</button>
      <p class="barra-titulo">Cómo lo imaginaron otros</p>
    </header>
    <div class="obras-lista">${obras.map((o, i) => `
      <figure aria-label="Obra ${i + 1} de ${obras.length}">
        <img src="${o.archivo}" alt="${o.titulo}, de ${o.artista}" loading="lazy">
        <figcaption>
          <strong>${o.titulo}</strong>
          <span>${[o.artista, o.anio].filter(Boolean).join(", ")}</span>
          <small>${o.obra}. ${o.licencia}. Fuente: ${o.fuente}.</small>
        </figcaption>
      </figure>`).join("")}</div>
    ${obras.length > 1 ? `<p class="guia">Deslizá para ver ${obras.length === 2 ? "la otra" : "las demás"}</p>` : ""}`;
  document.body.appendChild(fondo);
  const cerrar = fondo.querySelector(".moneda");
  cerrar.addEventListener("click", () => fondo.remove());
  cerrar.focus();
}

function lecturaActiva() {
  return dificultadActual() !== "facil";
}

function estadoLectura() {
  if (!estado.lectura || !Array.isArray(estado.lectura.leidos)) estado.lectura = { leidos: [] };
  return estado.lectura;
}

function preguntaDe(pid, cid) {
  return preguntasLectura[pid + "|" + cid] || null;
}

function capituloLeido(pid, cid) {
  return estadoLectura().leidos.includes(pid + "|" + cid);
}

/* Capítulos ganados de la carta que tienen pregunta publicada. */
function capitulosConPregunta(p) {
  return capitulosGanadosDe(p).filter(c => preguntaDe(p.id, c.id));
}

function capitulosLeidosDe(p) {
  return capitulosConPregunta(p).filter(c => capituloLeido(p.id, c.id)).length;
}

function cartaLeida(p) {
  if (!lecturaActiva()) return false;
  const conPregunta = capitulosConPregunta(p);
  return conPregunta.length > 0 && conPregunta.every(c => capituloLeido(p.id, c.id));
}

/* El arcoíris es el último escalón de la carta: pide la historia completa Y
   leída. Leer lo ganado hasta el momento deja la marca de leída, pero el arcoíris recién llega cuando no queda ningún capítulo por
   descubrir ni por leer (decisión de Willy, 2026-12-21). */
function cartaArcoiris(p) {
  return historiaCompleta(p) && cartaLeida(p);
}

/* Antes el arcoíris se festejaba con los capítulos ganados hasta el momento.
   Si una carta ya festejada todavía no llegó al arcoíris, se olvida ese
   festejo para que la ceremonia salga cuando corresponde. */
function revisarFestejosLeida() {
  const lectura = estadoLectura();
  if (!lecturaActiva() || !Array.isArray(lectura.festejadas) || !Object.keys(preguntasLectura).length) return;
  const vigentes = lectura.festejadas.filter(id => porId(id) && cartaArcoiris(porId(id)));
  if (vigentes.length === lectura.festejadas.length) return;
  lectura.festejadas = vigentes;
  guardarEstado();
}

/* La ceremonia de la carta leída sale una sola vez por carta
   (estado.lectura.festejadas); el arcoíris le queda para siempre. */
function festejoLeidaPendiente(p) {
  const lectura = estadoLectura();
  if (!Array.isArray(lectura.festejadas)) lectura.festejadas = [];
  return !lectura.festejadas.includes(p.id);
}

async function ceremoniaCartaLeida(p) {
  const lectura = estadoLectura();
  if (!Array.isArray(lectura.festejadas)) lectura.festejadas = [];
  lectura.festejadas.push(p.id);
  guardarEstado();

  const acciones = [["seguir", "Seguir"]];
  if (obrasDe(p).length) acciones.push(["galeria", "Cómo lo imaginaron otros"]);
  const que = await convertirCarta(p, "arco", { sello: "Leída", texto: `Leíste toda la historia de ${p.nombre}`, acciones });
  renderGaleria();
  if (document.getElementById("detalle").dataset.personajeId === p.id) mostrarEnVitrina(p);
  if (que === "galeria") abrirGaleriaObras(p);
}

const RELEER = `<p class="lectura-releer">${iconoUI("libro")}<span>Esa no era. Releé el capítulo con calma: la próxima vez que abras su historia, la pregunta vuelve</span></p>`;
const LEIDO = `<p class="lectura-hecha">${iconoUI("listo")}Leído</p>`;

function bloqueLecturaHTML(personaje, capitulo) {
  if (!lecturaActiva() || !preguntaDe(personaje.id, capitulo.id)) return "";
  if (capituloLeido(personaje.id, capitulo.id)) return LEIDO;
  if (falladasEnEstaApertura.has(personaje.id + "|" + capitulo.id)) return RELEER;
  return `
    <div class="lectura" data-lectura="${capitulo.id}">
      <button class="boton boton--ancho" data-accion="preguntar">${iconoUI("libro")}¿Lo leíste? Respondé una pregunta</button>
    </div>`;
}

function mostrarPreguntaLectura(contenedor, personaje, capituloId) {
  const q = preguntaDe(personaje.id, capituloId);
  if (!q) return;
  const orden = mezclar(q.opciones.map((_, i) => i));
  contenedor.innerHTML = `
    <p class="lectura-pregunta">${q.texto}</p>
    <div class="botones">${orden.map(i => `<button class="boton" data-i="${i}">${q.opciones[i]}</button>`).join("")}</div>`;
  contenedor.querySelectorAll("[data-i]").forEach(boton => {
    boton.addEventListener("click", () => responderLectura(contenedor, personaje, capituloId, Number(boton.dataset.i)));
  });
}

function responderLectura(contenedor, personaje, capituloId, indice) {
  const q = preguntaDe(personaje.id, capituloId);
  const clave = personaje.id + "|" + capituloId;
  if (indice === q.correcta) {
    const lectura = estadoLectura();
    if (!lectura.leidos.includes(clave)) lectura.leidos.push(clave);
    guardarEstado();
    sonar("correcto");
    contenedor.outerHTML = LEIDO;
    actualizarProgresoLectura(personaje);
    if (cartaArcoiris(personaje)) {
      if (festejoLeidaPendiente(personaje)) ceremoniaCartaLeida(personaje);
      else avisar(`Leíste toda la historia de ${personaje.nombre}`, "libro");
    } else if (cartaLeida(personaje)) {
      const faltan = capitulosDe(personaje).length - capitulosGanadosDe(personaje).length;
      avisar(`Leíste todo lo que ganaste. ${faltan === 1 ? "Falta 1 capítulo" : `Faltan ${faltan} capítulos`} para el arcoíris`, "libro");
    }
    return;
  }
  // Sin revelar la correcta: hay que volver al texto.
  sonar("error");
  falladasEnEstaApertura.add(clave);
  contenedor.outerHTML = RELEER;
}

function textoProgresoLectura(p) {
  if (!lecturaActiva() || !capitulosConPregunta(p).length) return "";
  const n = capitulosLeidosDe(p);
  return ` · ${n} ${n === 1 ? "leído" : "leídos"}`;
}

function actualizarProgresoLectura(p) {
  const el = document.getElementById("progreso-lectura");
  if (el) el.textContent = textoProgresoLectura(p);
}

function bloqueCapitulo(capitulo, encendido, personaje, abierto) {
  if (capitulo.pendienteDeDiseno) {
    return `<div class="renglon capitulo-velado">${iconoUI("candado")}<span>Próximo capítulo<small>Todavía no está escrito. Va a sumarse más adelante</small></span></div>`;
  }
  if (!capituloListoParaMostrar(capitulo, encendido)) {
    const destino = destinoCapituloVelado(capitulo);
    const Tag = destino ? "a" : "div";
    return `
      <${Tag} class="renglon capitulo-velado" data-capitulo-id="${capitulo.id}"${destino ? ` href="${destino}"` : ""}>
        ${iconoUI(iconoCapituloVelado(capitulo, destino))}
        <span>${capitulo.titulo}<small>${pistaCapituloVelado(capitulo, encendido, nombresConstelaciones, personaje)}</small></span>
        ${destino ? iconoUI("seguir") : ""}
      </${Tag}>`;
  }
  return `
    <details class="capitulo placa" data-capitulo-id="${capitulo.id}"${abierto ? " open" : ""}>
      <summary>${iconoUI("capitulo")}<h3>${capitulo.titulo}</h3>${iconoUI("abajo")}</summary>
      <p class="relato">${capitulo.texto}</p>
      ${capitulo.porque ? `<div class="porque"><h4>${iconoUI("porque")}¿Por qué?</h4><p>${capitulo.porque}</p></div>` : ""}
      ${bloqueLecturaHTML(personaje, capitulo)}
    </details>`;
}

function caraCapitulosHTML(p) {
  const encendidos = capitulosEncendidosDe(p.id);
  let yaAbriUno = false;
  const lista = capitulosParaMostrar(p).map(c => {
    const encendido = encendidos.includes(c.id);
    const abrir = !yaAbriUno && !c.pendienteDeDiseno && capituloListoParaMostrar(c, encendido);
    if (abrir) yaAbriUno = true;
    return bloqueCapitulo(c, encendido, p, abrir);
  }).join("");

  return `
    ${barraDetalle(`<span id="detalle-nombre">${p.nombre}</span>`)}
    <div class="historia-cuenta">
      <p>${cuentaHistoria(p)}<span id="progreso-lectura">${textoProgresoLectura(p)}</span></p>
      ${progresoCapitulos(p)}
    </div>
    <div class="historia">${lista}</div>`;
}

/* ---------- Abrir, girar y cerrar ---------- */

function abrirDetalle(id, cara = "frente", girando = false) {
  const p = porId(id);
  if (!p) return;
  const detalle = document.getElementById("detalle"), otra = detalle.dataset.personajeId !== id;

  // Una pregunta errada vuelve recién en la próxima apertura de la historia.
  if (cara !== "capitulos" || otra) falladasEnEstaApertura = new Set();
  if (cara === "capitulos" && caraDetalle !== "capitulos") caraAnterior = otra ? "frente" : caraDetalle;
  caraDetalle = cara;
  const completa = historiaCompleta(p);

  detalle.dataset.personajeId = id;
  ambiente(p.mitologia);
  detalle.style.setProperty("--luz-carta", MITOLOGIAS.find(m => m.id === p.mitologia)?.acento || "#ffd867");
  detalle.classList.toggle("con-carta3d", cara === "frente" && girando && !!vitrina && !!p.imagen);
  detalle.classList.remove("oculto");
  document.getElementById("pantalla").inert = true;

  const contenido = document.getElementById("detalle-contenido");
  contenido.innerHTML = cara === "dorso" ? caraDorsoHTML(p) : cara === "capitulos" ? caraCapitulosHTML(p) : caraFrenteHTML(p, completa);
  if (girando) contenido.querySelector(".reverso, .abierta-carta").classList.add("gira-entra");
  if (!p.imagen && cara === "frente") activarIcono(contenido.querySelector(".naipe-icono"), p);

  if (cara === "frente") mostrarEnVitrina(p, girando);
  else if (vitrina) {
    vitrina.esconde();
    if (otra) mostrarEnVitrina(p);
  }

  contenido.querySelectorAll('[data-accion="preguntar"]').forEach(boton => {
    const caja = boton.closest(".lectura");
    boton.addEventListener("click", () => mostrarPreguntaLectura(caja, p, caja.dataset.lectura));
  });
  contenido.querySelectorAll('[data-accion="galeria"]').forEach(boton => {
    boton.addEventListener("click", () => abrirGaleriaObras(p));
  });
  contenido.querySelectorAll("[data-cara]").forEach(boton => {
    boton.addEventListener("click", () => irACara(boton.dataset.cara));
  });
  const atras = contenido.querySelector('[data-accion="atras"]');
  atras.addEventListener("click", volverDeCara);
  atras.focus({ preventScroll: true });
}

/* Del frente al dorso la carta gira de verdad: llega de canto, y del otro lado
   aparece la otra cara. */
let girandoCarta = false;
async function irACara(cara) {
  if (girandoCarta) return;
  const id = document.getElementById("detalle").dataset.personajeId;
  const gira = cara !== "capitulos" && caraDetalle !== "capitulos";
  if (gira) {
    girandoCarta = true;
    if (caraDetalle === "frente" && document.getElementById("detalle").classList.contains("con-carta3d")) await vitrina.gira();
    else {
      const sale = document.querySelector("#detalle-contenido .reverso, #detalle-contenido .abierta-carta");
      sale.classList.remove("gira-entra");
      await sale.animate({ transform: ["none", "perspective(1100px) rotateY(90deg)"] }, { duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 230, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
    }
    girandoCarta = false;
  }
  if (document.getElementById("detalle").dataset.personajeId === id) abrirDetalle(id, cara, gira);
}

/* Volver retrocede un paso: la historia vuelve a la cara desde la que se abrió,
   el dorso al frente y el frente a la colección. */
function volverDeCara() {
  if (caraDetalle === "capitulos") irACara(caraAnterior);
  else if (caraDetalle === "dorso") irACara("frente");
  else cerrarDetalle();
}

/* La carta de la grilla crece hasta su lugar, y al cerrar vuelve a él, en los
   navegadores que lo permiten. */
function conTransicion(id, cambia) {
  const deGrilla = () => document.querySelector(`#galeria .carta[data-id="${id}"] .naipe-caja`);
  const deDetalle = () => document.querySelector("#detalle-contenido .abierta-carta");
  if (!document.startViewTransition) { cambia(); return; }
  const antes = deDetalle() || deGrilla();
  if (antes) antes.style.viewTransitionName = "carta-activa";
  document.startViewTransition(() => {
    cambia();
    if (antes) antes.style.viewTransitionName = "";
    const ahora = deDetalle() || deGrilla();
    if (ahora) ahora.style.viewTransitionName = "carta-activa";
  }).finished.finally(() => [deDetalle(), deGrilla()].forEach(c => { if (c) c.style.viewTransitionName = ""; }));
}

/* El "atrás" del celular cierra la carta en vez de salir de la colección: al
   abrirla desde la grilla se suma un paso al historial, y ese paso la cierra. */
function abrirDetalleConTransicion(id) {
  if (!history.state?.carta) history.pushState({ carta: true }, "");
  conTransicion(id, () => abrirDetalle(id));
}

function alVolverAtras() {
  if (!document.getElementById("detalle").dataset.personajeId) return;
  const encima = document.querySelector(".obras, .velo:not(.oculto):not(.ceremonia)");
  if (encima || caraDetalle !== "frente" || document.body.classList.contains("c3d-abierto")) {
    history.pushState({ carta: true }, "");
    if (document.querySelector("dialog[open]") || document.body.classList.contains("c3d-abierto")) return;
    if (encima?.classList.contains("obras")) encima.remove();
    else if (encima) encima.classList.add("oculto");
    else volverDeCara();
  } else quitarDetalle();
}

function cerrarDetalle() {
  if (history.state?.carta) history.back(); // alVolverAtras() la cierra
  else quitarDetalle();
}

function quitarDetalle() {
  const detalle = document.getElementById("detalle"), id = detalle.dataset.personajeId;
  if (!id) return;
  conTransicion(id, () => {
    detalle.classList.add("oculto");
    detalle.classList.remove("con-carta3d");
    detalle.dataset.personajeId = "";
    ambiente("mundo");
    document.getElementById("detalle-contenido").innerHTML = "";
    document.getElementById("pantalla").inert = false;
    if (vitrina) vitrina.cierra();
    caraDetalle = "frente";
    document.querySelector(`#galeria .carta[data-id="${id}"]`)?.focus({ preventScroll: true });
  });
}

/* ---------- Sets temáticos latentes (spec funcional §6) ----------
   Vitrina de chips en la Colección; el logro se muestra con el Súper ¿Por
   qué? apenas se completa un set (revisarSets / desbloquear ya lo detectan). */

/* Las caras de quienes lo forman: solo en un set ya descubierto. */
function carasDelSet(s) {
  return `<span class="set-caras" aria-hidden="true">${s.integrantes.map(porId).filter(p => p?.imagen).map(p => `<img src="imagenes/mini/${p.id}.jpg" alt="" loading="lazy">`).join("")}</span>`;
}

function renderVitrinaSets() {
  const sets = setsPublicados();
  document.getElementById("boton-sets").classList.toggle("oculto", !sets.length);
  document.getElementById("sets-contenido").innerHTML = `
    <h2>Sets</h2><i class="greca" aria-hidden="true"></i>
    <p>Cartas que comparten algo. Cuando reunís a todas, descubrís qué</p>
    <div class="renglones">${sets.map(s => {
      const revelado = estado.sets.revelados.includes(s.id);
      return `<button class="renglon${revelado ? " activo" : ""}" data-set="${s.id}"${revelado ? "" : " disabled"}>${iconoUI(revelado ? s.id : "candado")}<span>${s.nombre}${revelado ? carasDelSet(s) : ""}</span>${revelado ? iconoUI("seguir") : ""}</button>`;
    }).join("")}</div>
    <div class="botones"><button class="boton boton--oro" data-cerrar>Cerrar</button></div>`;
}

function mostrarLogroSet(setId) {
  const s = setPorId(setId);
  if (!s) return;
  document.getElementById("sets-contenido").innerHTML = `
    <span class="set-dibujo">${iconoUI(s.id)}</span>
    <h2>${s.nombre}</h2><i class="greca" aria-hidden="true"></i>
    ${carasDelSet(s)}
    <p class="set-quienes">${s.integrantes.map(id => porId(id)?.nombre).filter(Boolean).join(", ")}</p>
    <div class="porque">
      <h4>${iconoUI("porque")}El Súper ¿Por qué?</h4>
      <p>${s.superPorque || "Encontraste un patrón que se repite entre culturas que nunca se conocieron. Eso es antropología: buscar por qué los seres humanos, sin copiarse, llegan a las mismas ideas."}</p>
    </div>
    <div class="botones"><button class="boton boton--oro" data-volver-sets>Volver a los sets</button></div>`;
  document.getElementById("modal-sets").scrollTop = 0;
}

/* ---------- Ceremonias de material ----------
   Se disparan cuando un capítulo recién publicado completa la historia de
   un personaje. Las de bronce tienen un cierre corto, solo en 3D. Los capítulos los encienden otros módulos
   (Oráculo difícil, vínculos, El Cielo de los Mitos) — acá solo la celebración. */

let tokenCeremonia = 0;


/* La carta cambia de metal (festejo.js). Si el dispositivo no puede con el 3D, sale ceremoniaPlana. */
async function convertirCarta(p, tipo, final) {
  try { return await convertirEn3D(p, tipo, final); }
  catch (e) { if (tipo === "bronce") return; sonar("carga"); return ceremoniaPlana(p, tipo, final); }
}

/* La misma ceremonia sin 3D: la carta de bronce, un destello y el metal nuevo. */
function ceremoniaPlana(p, tipo, final) {
  return new Promise(listo => {
    const fondo = document.createElement("div");
    fondo.className = `velo ceremonia ceremonia--${tipo}`;
    fondo.setAttribute("role", "dialog");
    fondo.setAttribute("aria-label", final.texto);
    fondo.innerHTML = `
      <div class="ceremonia-carta">
        <i class="ceremonia-rayos" aria-hidden="true"></i>
        <div class="ceremonia-antes">${cartaPlana(p, { grande: true, metal: tipo === "arco" ? metalDe(p) : "bronce", arco: false })}</div>
        <div class="ceremonia-despues">${cartaPlana(p, { grande: true })}</div>
      </div>
      <div class="ceremonia-pie">
        <p class="ceremonia-sello">${final.sello}</p>
        <p>${final.texto}</p>
        <div class="botones">${final.acciones.map(([que, texto], i) => `<button class="boton${i ? "" : " boton--oro"}" data-que="${que}">${texto}</button>`).join("")}</div>
      </div>`;
    document.body.appendChild(fondo);
    fondo.querySelectorAll("[data-que]").forEach(b => b.addEventListener("click", () => { fondo.remove(); listo(b.dataset.que); }));
    fondo.querySelector("[data-que]").focus();
    setTimeout(() => { sonar("impacto"); vibrar([30, 50, 30]); }, 900);
  });
}

/* Marca a un personaje como festejado si su historia acaba de completarse
   (estado.global.completas evita repetir la animación en cada carga). No
   anima: solo decide y devuelve si hace falta encolar una ceremonia. Separar
   esto de la animación es lo que permite festejar a varios personajes a la
   vez (posible desde que los vínculos pueden completar más de uno de un
   saque) sin que sus ceremonias se pisen entre sí. */
function marcarCompletaSiCorresponde(personajeId) {
  const p = porId(personajeId);
  if (!p || !historiaCompleta(p) || estado.global.completas.includes(personajeId)) return false;
  estado.global.completas.push(personajeId);
  guardarEstado();
  return true;
}

let colaCeremonias = [];
let procesandoCeremonias = false;

async function procesarColaCeremonias() {
  if (procesandoCeremonias) return;
  procesandoCeremonias = true;
  while (colaCeremonias.length) {
    const p = porId(colaCeremonias.shift());
    await convertirCarta(p, METAL_DE_TIER[p.tier] || "bronce", finalDeCompleta(p));
    renderGaleria();
    if (document.getElementById("detalle").dataset.personajeId === p.id && caraDetalle === "frente") mostrarEnVitrina(p);
  }
  procesandoCeremonias = false;
}

function celebrarSiCorresponde(personajeId) {
  if (marcarCompletaSiCorresponde(personajeId)) {
    colaCeremonias.push(personajeId);
    procesarColaCeremonias();
  }
}

/* Recorre a todos los descubiertos por si alguno quedó completo mientras
   jugaba otro módulo (se llama al iniciar y al volver de otra pestaña). */
function revisarCeremoniasPendientes() {
  personajes.forEach(p => { if (estaDesbloqueada(p.id)) celebrarSiCorresponde(p.id); });
}

/* Hook público para pruebas manuales (Handoff v2 §7): enciende un capítulo
   y celebra si corresponde, sin depender de que exista el módulo real.
   Ej. en consola: encenderCapituloConCeremonia("teseo", "hilo_ariadna") */
function encenderCapituloConCeremonia(personajeId, capituloId) {
  encenderCapitulo(personajeId, capituloId);
  celebrarSiCorresponde(personajeId);
  renderGaleria();
}

/* ---------- Encendido de capítulo con el detalle ya abierto ----------
   Si otro módulo (u otra pestaña) enciende un capítulo de la carta que la
   jugadora tiene abierta en este momento, se lo mostramos con ceremonia en
   vez de dejar que se pierda hasta el próximo tap. */

function animarCapituloEncendido(personajeId, capituloId) {
  sonar("dosNotas");
  const p = porId(personajeId);
  const capitulo = p && capitulosDe(p).find(c => c.id === capituloId);
  if (capitulo && capitulo.estado === "publicado") avisar(`Nuevo capítulo: ${capitulo.titulo}`, "capitulo");
  if (document.getElementById("detalle").dataset.personajeId !== personajeId) return;
  setTimeout(() => {
    abrirDetalle(personajeId, "capitulos");
    const nuevo = document.querySelector(`#detalle-contenido [data-capitulo-id="${capituloId}"]`);
    if (nuevo) {
      nuevo.classList.add("capitulo--nuevo");
      nuevo.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, 950);
}

/* ---------- Ventanas y controles ---------- */

function actualizarBotonSonido() {
  document.getElementById("boton-sonido").setAttribute("aria-pressed", String(sonidoActivo));
}

function marcarOrden() {
  document.querySelectorAll("[data-orden]").forEach(b => { b.classList.toggle("activo", b.dataset.orden === ordenActivo); b.setAttribute("aria-pressed", String(b.dataset.orden === ordenActivo)); });
  document.querySelectorAll("[data-vista]").forEach(b => { b.classList.toggle("activo", b.dataset.vista === vistaActiva); b.setAttribute("aria-pressed", String(b.dataset.vista === vistaActiva)); });
}

function configurarVentanas() {
  const abrir = id => document.getElementById(id).classList.remove("oculto");
  alTocar("boton-orden", () => { marcarOrden(); abrir("modal-orden"); });
  alTocar("boton-sets", () => { renderVitrinaSets(); abrir("modal-sets"); });
  alTocar("boton-config", () => abrir("modal-config"));
  // se cierran con su botón o tocando afuera
  document.querySelectorAll(".velo").forEach(velo => velo.addEventListener("click", e => {
    if (e.target === velo || e.target.closest("[data-cerrar]")) velo.classList.add("oculto");
  }));

  alTocar("modal-orden", e => {
    const orden = e.target.closest("[data-orden]"), vista = e.target.closest("[data-vista]");
    if (orden) ordenActivo = orden.dataset.orden;
    else if (vista) vistaActiva = vista.dataset.vista;
    else return;
    marcarOrden();
    renderGaleria();
  });

  alTocar("modal-sets", e => {
    const set = e.target.closest("[data-set]");
    if (set) mostrarLogroSet(set.dataset.set);
    else if (e.target.closest("[data-volver-sets]")) renderVitrinaSets();
  });

  alTocar("boton-sonido", () => { alternarSonido(); actualizarBotonSonido(); });
  actualizarBotonSonido();
  alTocar("boton-mazo-curado", async () => {
    if (!await preguntar({ titulo: "¿Cargar el mazo inicial?", texto: "Suma cartas ya elegidas a este perfil, sin pasar por el Oráculo.", si: "Cargar", no: "Cancelar" })) return;
    const sumadas = cargarMazoCurado();
    document.getElementById("modal-config").classList.add("oculto");
    renderGaleria();
    renderVitrinaSets();
    avisar(sumadas ? `Se sumaron ${sumadas} cartas` : "Este perfil ya tenía todo el mazo", "mazo");
  });
  alTocar("boton-reset", async () => {
    if (!await preguntar({ titulo: "¿Reiniciar este perfil?", texto: "Se pierde todo su progreso y no se puede recuperar.", si: "Reiniciar", no: "Cancelar", peligro: true })) return;
    reiniciarPerfilActivo();
    document.getElementById("modal-config").classList.add("oculto");
    renderGaleria();
    renderVitrinaSets();
  });
}

function configurarControles() {
  configurarVentanas();
  alTocar("mitos", e => {
    const ficha = e.target.closest("[data-filtro]");
    if (!ficha) return;
    filtroActivo = ficha.dataset.filtro;
    renderGaleria();
  });
  document.getElementById("buscador").addEventListener("input", e => {
    textoBusqueda = e.target.value;
    renderGaleria();
  });
  window.addEventListener("popstate", alVolverAtras);
  // Escape cierra lo que esté más arriba
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || document.querySelector("dialog[open]") || document.body.classList.contains("c3d-abierto")) return;
    const obras = document.querySelector(".obras"), ventana = document.querySelector(".velo:not(.oculto):not(.obras):not(.ceremonia)");
    if (obras) obras.remove();
    else if (ventana) ventana.classList.add("oculto");
    else if (document.getElementById("detalle").dataset.personajeId) volverDeCara();
  });

  // Si otro módulo (u otra pestaña) cambia el progreso guardado, reflejarlo acá
  // sin esperar a recargar.
  window.addEventListener("storage", e => {
    if (e.key !== CLAVE_GUARDADO) return;
    const antes = JSON.parse(JSON.stringify(estado.global.capitulos));
    cargarEstado();
    renderGaleria();
    renderVitrinaSets();
    Object.keys(estado.global.capitulos).forEach(personajeId => {
      const nuevos = estado.global.capitulos[personajeId].filter(cid => !(antes[personajeId] || []).includes(cid));
      nuevos.forEach(capituloId => animarCapituloEncendido(personajeId, capituloId));
    });
    revisarCeremoniasPendientes();
  });
}

/* Nombres de constelaciones para las pistas de capítulos velados con fuente
   "cielo:<id>" (doc de olas §2: la pista tiene que decir el nombre real). */
async function cargarNombresConstelaciones() {
  try {
    const todas = await (await fetch("data/constelaciones.json")).json();
    nombresConstelaciones = {};
    todas.forEach(c => { nombresConstelaciones[c.id] = c.nombre; });
  } catch (e) { /* sin archivo: la pista genérica alcanza */ }
}

async function iniciar() {
  try {
    await cargarPersonajes();
    // el árbol de los dioses tiene su botón recién cuando está publicado
    fetch("data/arbol.json").then(r => r.json()).then(l => document.getElementById("boton-arbol").classList.toggle("oculto", !l.some(x => x.estado === "publicado"))).catch(() => {});
  } catch (e) {
    document.getElementById("galeria").innerHTML = `<div class="vacio"><h2>No se pudieron cargar las cartas</h2><p>Fijate si hay conexión y volvé a entrar</p></div>`;
    return;
  }

  cargarEstado();
  await cargarNombresConstelaciones();
  await cargarCatalogosDestino();
  await cargarPreguntasLectura();
  await cargarGaleriaObras();
  reconciliarVinculos();
  revisarFestejosLeida();
  inyectarKeyframesIconos();
  configurarControles();
  renderGaleria();
  renderVitrinaSets();
  revisarCeremoniasPendientes();
  encenderVitrina();

  // Enlace de vuelta desde otro módulo (ej. "Ver la carta de X" en El Cielo
  // de los Mitos): coleccion.html?ver=teseo abre esa carta directo.
  const idAVer = new URLSearchParams(location.search).get("ver");
  if (idAVer && estaDesbloqueada(idAVer)) abrirDetalle(idAVer);

  // Offline real una vez cargado (solo cuando se sirve por http/https)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

iniciar();

/* ============================================================
   ÍCONOS ANIMADOS Y EVOLUTIVOS (motor en iconos.js)
   ============================================================ */

/* Inyecta los @keyframes de los íconos una sola vez. */
function inyectarKeyframesIconos() {
  if (document.getElementById("iconos-keyframes")) return;
  if (typeof ICONO_KEYFRAMES === "undefined") return;
  const style = document.createElement("style");
  style.id = "iconos-keyframes";
  style.textContent = ICONO_KEYFRAMES;
  document.head.appendChild(style);
}

/* Activa el ícono dentro de un contenedor recién pintado:
   - Si la historia del personaje todavía no está completa, quita el detalle
     narrativo ([data-extra]) => estado "antes de leer" del ícono evolutivo.
   - Arranca la animación sutil del ícono (gestos [data-fx] + movimiento raíz). */
function activarIcono(contenedorEl, p) {
  if (!contenedorEl || typeof animarIcono !== "function") return;
  const svgIco = contenedorEl.querySelector("svg");
  if (!svgIco) return;

  const completa = historiaCompleta(p);
  if (!completa) iconoBase(svgIco);
  animarIcono(svgIco, p.icono);
}
