/* La Encrucijada — cada desafío es un problema de un mito; la jugadora elige qué
   carta suya manda por el camino (doc de olas §5.2). Usa el núcleo compartido
   (nucleo.js) y las piezas comunes (pantalla.js); los desafíos viven en
   data/encrucijadas.json, con el capítulo que enciende cada respuesta adentro
   mientras estén en borrador.

   Reglas:
   - Solo se ofrecen cartas ya descubiertas y siempre hay al menos una que sirve.
     Si todavía no hay con qué armar el desafío, no aparece.
   - Errar nunca bloquea: la carta vuelve con una pista, y al segundo error se
     muestra una pista más clara (en Fácil, al primero).
   - Algunos desafíos tienen dos respuestas, de dos mitos distintos. La segunda se
     busca volviendo a jugar.
   - En Difícil hay más cartas para elegir y no se muestra nada de ellas. */

const OPCIONES = { facil: 5, normal: 6, dificil: 9 };
const MINIMO_OPCIONES = 4;
// Son varios en una sola carta: las respuestas están escritas para uno.
// los desafíos se revisaron contra estos personajes: otro mundo podría tener una respuesta que no está anotada
const MUNDOS = ["griega", "nordica", "romana"];
const VAN_DE_A_VARIOS = ["castor_polux", "romulo_remo", "valquirias"];

const ROMANOS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];

let catalogo = [];
let actual = null;
let fase = "eligiendo"; // eligiendo | viajando | capitulo
let mano = [];          // ids de las cartas que se ofrecen
let elegida = null;
let fallidas = [];
let cruce3d = null;
const conError = new Set(); // empezar de cero no devuelve el "a la primera"

const el = id => document.getElementById(id);

import("./carta3d/encrucijada.js")
  .then(m => m.abrirCruce(el("cruce-lienzo")))
  .then(c => {
    cruce3d = c;
    c.zona(zonaLibre);
    c.alCortarse(sinCruce);
    document.body.classList.add("con-lienzo");
    if (actual) c.pon(actual.id);
  })
  .catch(() => {});

function sinCruce() {
  cruce3d = null;
  document.body.classList.remove("con-lienzo");
}

/* Dónde se ve el cruce: el hueco entre el planteo y la mano. Mientras la carta
   viaja no hay nada adelante y la escena se agranda. */
function zonaLibre() {
  const caja = el("cruce-paso").getBoundingClientRect();
  if (fase !== "eligiendo" || !caja.height) {
    const alto = Math.min(innerHeight * .52, innerWidth * 1.05);
    return [.5, .5, alto];
  }
  return [(caja.left + caja.width / 2) / innerWidth, (caja.top + caja.height / 2) / innerHeight, caja.height];
}

/* ---------- Progreso ---------- */

function estadoCruce() {
  if (!estado.encrucijada || !Array.isArray(estado.encrucijada.completados)) estado.encrucijada = { completados: [], estrellas: [] };
  if (!Array.isArray(estado.encrucijada.estrellas)) estado.encrucijada.estrellas = [];
  return estado.encrucijada;
}

const clave = (desafio, personaje) => `${desafio.id}:${personaje}`;
const yaFue = (desafio, personaje) => estadoCruce().completados.includes(clave(desafio, personaje));
const respuestasPosibles = d => d.respuestas.filter(r => estaDesbloqueada(r.personaje));
const respuestasPendientes = d => respuestasPosibles(d).filter(r => !yaFue(d, r.personaje));
const estaResuelto = d => d.respuestas.some(r => yaFue(d, r.personaje));

/* ---------- Armar la mano ---------- */

function señuelosDe(d) {
  const sirven = d.respuestas.map(r => r.personaje);
  return personajes.filter(p => estaDesbloqueada(p.id) && !sirven.includes(p.id) && !d.noMostrar.includes(p.id) && !VAN_DE_A_VARIOS.includes(p.id) && MUNDOS.includes(p.mitologia));
}

function sePuedeJugar(d) {
  return respuestasPosibles(d).length > 0 && señuelosDe(d).length >= MINIMO_OPCIONES - 1;
}

/* Lo que más tiene un personaje, entre las cuatro maneras de fallar. */
function fuerteDe(p) {
  return ["fuerza", "astucia", "magia", "bondad"].reduce((a, b) => p.atributos[b] > p.atributos[a] ? b : a);
}

/* Los señuelos se eligen variados, así cada error responde algo distinto. */
function armarMano(d) {
  const pendientes = respuestasPendientes(d);
  const buenas = (pendientes.length ? pendientes : respuestasPosibles(d)).map(r => r.personaje);
  const lugares = Math.max(1, OPCIONES[dificultadActual()] - buenas.length);
  const grupos = {};
  for (const p of mezclar(señuelosDe(d))) (grupos[fuerteDe(p)] ||= []).push(p.id);
  const señuelos = [];
  while (señuelos.length < lugares && Object.values(grupos).some(g => g.length)) {
    for (const g of mezclar(Object.values(grupos))) if (g.length && señuelos.length < lugares) señuelos.push(g.pop());
  }
  return mezclar([...buenas, ...señuelos]);
}

/* ---------- Jugar ---------- */

function abrir(d) {
  actual = d;
  fase = "eligiendo";
  elegida = null;
  fallidas = [];
  mano = armarMano(d);
  el("cruce-hoja").className = "oculto";
  el("cruce-eco").classList.add("oculto");
  document.body.classList.remove("viajando");
  cruce3d?.pon(d.id);
  render();
}

function elegir(id) {
  if (fase !== "eligiendo") return;
  elegida = id;
  el("cruce-eco").classList.add("oculto");
  sonar("estrella", mano.indexOf(id));
  cruce3d?.prepara(porId(id));
  renderMano();
}

async function mandar() {
  if (fase !== "eligiendo" || !elegida) return;
  const desafio = actual, p = porId(elegida);
  const respuesta = desafio.respuestas.find(r => r.personaje === p.id);
  fase = "viajando";
  document.body.classList.add("viajando");
  el("cruce-eco").classList.add("oculto");
  sonar("carga");
  await viaje(p, !!respuesta);
  if (respuesta) acierto(desafio, p, respuesta);
  else error(desafio, p);
}

/* La carta sale por el camino. Un toque adelanta el final. */
async function viaje(p, bien) {
  const suena = setTimeout(() => { sonar(bien ? "fanfarria" : "error"); vibrar(bien ? [30, 40, 60] : 30); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1750);
  if (cruce3d) {
    const apura = () => cruce3d?.apura();
    // el mismo toque que la mandó no cuenta como apuro
    setTimeout(() => addEventListener("pointerdown", apura), 60);
    await cruce3d.manda(p, bien);
    setTimeout(() => removeEventListener("pointerdown", apura), 70);
    removeEventListener("pointerdown", apura);
    return;
  }
  const img = el("cruce-viajera");
  img.src = `imagenes/mini/${p.id}.jpg`;
  img.className = `cruce-viajera ${bien ? "llega" : "vuelve"}`;
  await pausaConToque(2100);
  clearTimeout(suena);
  img.classList.add("oculto");
}

function acierto(d, p, respuesta) {
  const e = estadoCruce(), nueva = !yaFue(d, p.id), primera = !estaResuelto(d);
  if (nueva) e.completados.push(clave(d, p.id));
  const deUna = !conError.has(d.id);
  if (nueva && deUna && !e.estrellas.includes(d.id)) e.estrellas.push(d.id);
  encenderCapitulo(p.id, respuesta.capitulo.id);
  guardarEstado();
  ganarSobre(primera);

  fase = "capitulo";
  const queda = respuestasPendientes(d).length > 0;
  const tambien = queda ? "Este desafío tiene otra respuesta, de otro mito. Volvé a jugarlo para encontrarla." : "";
  hojaCapitulo(el("cruce-hoja"), {
    personaje: p,
    capitulo: capituloParaLeer(p, respuesta.capitulo),
    tambien,
    seguir: queda ? "Buscar la otra respuesta" : siguiente() ? "Otra encrucijada" : "Volver al cruce",
    alSeguir: () => abrir(queda ? d : siguiente() || d)
  });
  const exito = document.createElement("p");
  exito.className = "cruce-exito";
  exito.textContent = respuesta.exito;
  el("cruce-hoja").querySelector(".hoja-cabeza small").after(exito);
  renderCatalogo();
  if (deUna && nueva) avisar("¡A la primera!", "laurel");
}

function error(d, p) {
  fallidas.push(p.id);
  conError.add(d.id);
  elegida = null;
  fase = "eligiendo";
  document.body.classList.remove("viajando");
  cruce3d?.guarda();
  const conPista = fallidas.length >= (dificultadActual() === "facil" ? 1 : 2);
  const eco = el("cruce-eco");
  eco.innerHTML = `<p></p>${conPista ? `<p class="cruce-pista">${iconoUI("pista", "icono-ui--inline")}<span></span></p>` : ""}`;
  eco.querySelector("p").textContent = d.errores[fuerteDe(p)].replaceAll("{nombre}", p.nombre);
  if (conPista) eco.querySelector(".cruce-pista span").textContent = d.pista;
  eco.classList.remove("oculto");
  renderMano();
}

function siguiente() {
  const i = catalogo.indexOf(actual);
  const orden = [...catalogo.slice(i + 1), ...catalogo.slice(0, i)];
  return orden.find(d => !estaResuelto(d)) || orden.find(d => respuestasPendientes(d).length);
}

/* ---------- Dibujar ---------- */

function renderMano() {
  const caja = el("cruce-mano");
  caja.dataset.cartas = mano.length;
  if (caja.children.length !== mano.length || [...caja.children].some((b, i) => b.dataset.id !== mano[i])) {
    caja.replaceChildren(...mano.map((id, i) => {
      const p = porId(id), b = document.createElement("button");
      b.type = "button";
      b.className = `cruce-carta de-${p.mitologia}`;
      b.dataset.id = id;
      b.style.setProperty("--i", i);
      b.innerHTML = `<img src="imagenes/mini/${id}.jpg" alt="" onerror="this.remove()"><span></span>`;
      b.lastChild.textContent = p.nombre;
      b.addEventListener("click", () => elegir(id));
      return b;
    }));
  }
  for (const b of caja.children) {
    const fallo = fallidas.includes(b.dataset.id);
    b.classList.toggle("elegida", b.dataset.id === elegida);
    b.classList.toggle("fallida", fallo);
    b.disabled = fallo;
    b.setAttribute("aria-pressed", String(b.dataset.id === elegida));
  }
  const p = elegida && porId(elegida);
  el("cruce-quien").textContent = !p ? "Elegí a quién mandar por el camino" : dificultadActual() === "dificil" ? "" : p.dones.slice(0, 2).join(" · ");
  const boton = el("cruce-mandar");
  boton.disabled = !p;
  boton.textContent = p ? `Que vaya ${p.nombre}` : "Que vaya…";
}

function renderCatalogo() {
  llenarCatalogo(el("cruce-catalogo"), catalogo.map(d => {
    const hecho = respuestasPosibles(d).length > 0 && d.respuestas.every(r => yaFue(d, r.personaje));
    const quien = d.respuestas.find(r => yaFue(d, r.personaje));
    return fichaCatalogo({
      nombre: d.titulo,
      personaje: quien && porId(quien.personaje),
      dibujo: quien ? "" : `<b class="cruce-numero">${ROMANOS[catalogo.indexOf(d)] || ""}</b>`,
      activa: d === actual,
      hecha: hecho,
      alElegir: () => { if (fase !== "viajando") abrir(d); }
    });
  }));
  const total = catalogo.length, listos = catalogo.filter(estaResuelto).length;
  el("cruce-contador").textContent = `${listos}/${total}`;
  el("cruce-contador").setAttribute("aria-label", `${listos} de ${total} encrucijadas resueltas`);
}

function render() {
  el("cruce-titulo").textContent = actual.titulo;
  el("cruce-texto").textContent = actual.planteo;
  renderMano();
  renderCatalogo();
}

function mostrarVacio() {
  el("cruce-vacio-texto").textContent = "Las encrucijadas aparecen cuando tenés cartas para mandar por el camino. Descubrí más personajes en el Oráculo y volvé.";
  el("cruce-vacio").classList.remove("oculto");
}

(async function iniciar() {
  const [datosCruce] = await Promise.all([fetch("data/encrucijadas.json").then(r => r.json()), cargarPersonajes()]);
  if (esEnsayo) prepararEnsayo(); else cargarEstado();
  cargarAventuras();
  catalogo = datosCruce.filter(d => seMuestra(d) && sePuedeJugar(d));
  if (!catalogo.length) { mostrarVacio(); return; }
  el("cruce").classList.remove("oculto");
  el("cruce-catalogo").classList.remove("oculto");
  el("cruce-mandar").addEventListener("click", mandar);
  el("cruce-cero").addEventListener("click", () => { if (fase === "eligiendo") abrir(actual); });
  montarDeslizador(el("cruce-catalogo"));
  abrir(catalogo.find(d => !estaResuelto(d)) || catalogo[0]);
})();
