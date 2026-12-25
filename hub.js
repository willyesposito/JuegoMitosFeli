/* Mundo de Mitos — hub shell (spec_funcional §0). La portada es un cielo de
   noche con una isla por módulo (modulos/carta3d/portada.js), y cada isla se
   enciende con el progreso real de nucleo.js. Sin 3D, cada módulo es un ícono
   en el mismo lugar. Agregar un módulo nuevo = sumar una entrada a MODULOS y
   su isla en portada.js o islas-lejanas.js (CLAUDE.md: "arquitectura de hub
   modular"). Mientras su archivo de datos no tenga nada publicado, la isla se
   ve en gris, con andamios, y al tocarla cuenta qué va a ser (`espera`). */

/* `alto` y `ancho`: dónde va cada isla con la pantalla parada o acostada.
   [x desde el centro, y desde arriba, tamaño, distancia]; x, y y tamaño son
   fracciones del espacio disponible. `grupo`: 0 las islas cercanas, 1 las lejanas. */
const MODULOS = [
  { id: "oraculo",   nombre: "El Oráculo",      icono: "oraculo",   href: "oraculo.html",   alto: [-.11, .335, .54, 15], ancho: [-.02, .60, .60, 13] },
  { id: "coleccion", nombre: "Héroes y Dioses", icono: "coleccion", href: "coleccion.html", alto: [-.25, .625, .42, 14], ancho: [-.23, .52, .44, 14] },
  { id: "cielo",     nombre: "El Cielo",        icono: "cielo",     href: "cielo.html",     alto: [.29, .185, .31, 19],  ancho: [.16, .44, .36, 17] },
  { id: "ordena",    nombre: "Ordená el Mito",  icono: "ordena",    href: "ordena.html",    alto: [.25, .845, .38, 13],  ancho: [.395, .52, .40, 13] },
  { id: "mapa",      nombre: "El Mapa",         icono: "mapa",      href: "mapa.html",      alto: [-.22, .870, .42, 12.5], ancho: [-.40, .66, .42, 12.5] },
  { id: "espejo",    nombre: "El Espejo",       icono: "espejo",    href: "espejo.html",    alto: [.27, .555, .37, 15],  ancho: [.285, .68, .40, 15] },
  { id: "balanza",     nombre: "La Balanza de Maat", icono: "balanza",     href: "balanza.html",     grupo: 1, alto: [-.18, .300, .48, 14.5], ancho: [-.385, .64, .42, 13.5] },
  { id: "puente",      nombre: "El Puente de Rama",  icono: "puente",      href: "puente.html",      grupo: 1, alto: [.26, .545, .42, 14],   ancho: [-.235, .47, .40, 15],
    espera: "Vas a encajar piedras para cruzar el mar hasta Lanka. Se abre cuando llegue la carta de Rama." },
  { id: "mictlan",     nombre: "El Viaje al Mictlán", icono: "mictlan",    href: "mictlan.html",     grupo: 1, alto: [-.20, .840, .46, 12.5], ancho: [-.055, .67, .48, 12.5],
    espera: "Vas a guiar a un perro por el camino más largo de los mitos aztecas. Se abre cuando llegue la carta de Mictlantecuhtli." },
  { id: "encrucijada", nombre: "La Encrucijada",     icono: "encrucijada", href: "encrucijada.html", grupo: 1, alto: [.29, .195, .33, 18],  ancho: [.105, .43, .36, 16],
    espera: "Cada desafío va a ser un problema sacado de un mito. Vas a elegir cuál de tus héroes puede resolverlo." },
  { id: "reliquias",   nombre: "Las Reliquias",      icono: "reliquia",   href: "reliquias.html",   grupo: 1, alto: [.27, .885, .34, 14.5], ancho: [.405, .52, .39, 14],
    espera: "Van a ser objetos de los mitos que quedaron bajo tierra. Vas a limpiarlos y descubrir de quién era cada uno." },
  { id: "duelo",       nombre: "El Duelo de Cartas", icono: "duelo",      href: "duelo.html",       grupo: 1, alto: [-.24, .595, .36, 14.5], ancho: [.255, .69, .40, 14] },
];
const GRUPOS = ["Islas cercanas", "Islas lejanas"];
const CLAVE_GRUPO = "mitos-grupo-de-islas"; // al volver de un juego se ve el mismo grupo

let nombresConstelaciones = {};
let portada = null; // la escena 3D, o null si no hay
let grupoVisible = sessionStorage.getItem(CLAVE_GRUPO) === "1" ? 1 : 0;
const grupoDe = m => m.grupo || 0;

// progreso de un módulo: lo que se lee y cuánto se enciende su isla (0 si todavía
// no hay nada para jugar, de .3 a 1 según lo que lleva hecho)
function fraccion(hechos, total, vacio) {
  return total ? { texto: `${hechos} / ${total}`, luz: .3 + .7 * hechos / total } : { texto: vacio, luz: 0 };
}

/* ---------- Progreso real por módulo. Mismo filtro que usaba el hub de
   tarjetas: solo cuenta lo publicado y ya alcanzable (CLAUDE.md "el hub...
   filtra y solo muestra lo publicado"), acá en formato corto para caber
   bajo cada estrella. ---------- */

async function progresoOraculo() {
  const faltan = personajes.filter(p => !estaDesbloqueada(p.id)).length;
  const sobres = estado.sobres.tengo;
  return { texto: faltan && sobres ? `${sobres} ${sobres === 1 ? "sobre" : "sobres"} para abrir` : faltan ? `te faltan ${faltan} héroes` : "ya están todos", luz: 1 - .7 * faltan / personajes.length };
}

async function progresoColeccion() {
  const tengo = personajes.filter(p => estaDesbloqueada(p.id)).length;
  return fraccion(tengo, personajes.length);
}

async function progresoCielo() {
  try {
    const todas = await (await fetch("data/constelaciones.json")).json();
    todas.forEach(c => { nombresConstelaciones[c.id] = c.nombre; });
    const publicadas = todas.filter(c => c.estado === "publicado" && estaDesbloqueada(c.personajeId));
    const completadas = (estado.cielo?.completadas || []).filter(id => publicadas.some(c => c.id === id)).length;
    return fraccion(completadas, publicadas.length, "por abrir");
  } catch (e) { return fraccion(0, 0, "por abrir"); }
}

async function progresoMapa() {
  try {
    const todos = await (await fetch("data/viajes.json")).json();
    todos.forEach(v => { nombresViajes[v.id] = v.nombre; });
    const publicados = todos.filter(v => v.estado === "publicado" && estaDesbloqueada(v.personajeAsociado));
    const completados = (estado.mapa?.completados || []).filter(id => publicados.some(v => v.id === id)).length;
    return fraccion(completados, publicados.length, "por abrir");
  } catch (e) { return fraccion(0, 0, "por abrir"); }
}

async function progresoOrdena() {
  try {
    const todos = await (await fetch("data/mitos_ordena.json")).json();
    const publicados = todos.filter(m => m.estado === "publicado" && estaDesbloqueada(m.personaje));
    const completados = (estado.ordena?.completados || []).filter(id => publicados.some(m => m.id === id)).length;
    return fraccion(completados, publicados.length, "por abrir");
  } catch (e) { return fraccion(0, 0, "por abrir"); }
}

async function progresoEspejo() {
  try {
    const todos = await cargarParesEspejo();
    if (!todos) return fraccion(0, 0, "por abrir");
    if (!espejoAbierto()) return fraccion(0, 0, "empañado");
    const disponibles = todos.filter(par => espejoAbierto(par.mundo) && estaDesbloqueada(par.griego) && estaDesbloqueada(par.nordico));
    const completados = (estado.espejo?.completados || []).filter(id => disponibles.some(par => par.id === id)).length;
    return fraccion(completados, disponibles.length, "por abrir");
  } catch (e) { return fraccion(0, 0, "por abrir"); }
}

/* Los módulos nuevos devuelven null mientras no tengan nada publicado: su isla
   queda en construcción y se abre sola el día que se publica el primer contenido. */
async function publicadosDe(archivo) {
  try { return [await (await fetch(`data/${archivo}.json`)).json()].flat().filter(x => x.estado === "publicado"); } catch (e) { return []; }
}

async function progresoEncrucijada() {
  const publicados = await publicadosDe("encrucijadas");
  if (!publicados.length) return null;
  const hechos = estado.encrucijada?.completados || [];
  const disponibles = publicados.filter(d => d.respuestas.some(r => estaDesbloqueada(r.personaje)));
  return fraccion(disponibles.filter(d => hechos.some(h => h.startsWith(`${d.id}:`))).length, disponibles.length, "por abrir");
}

async function progresoReliquias() {
  const publicadas = await publicadosDe("reliquias");
  if (!publicadas.length) return null;
  const disponibles = publicadas.filter(r => estaDesbloqueada(r.personaje));
  return fraccion(disponibles.filter(r => (estado.reliquias?.completados || []).includes(r.id)).length, disponibles.length, "por abrir");
}

// el Duelo no se completa: su isla brilla entera desde que se jugó el primero
async function progresoDuelo() {
  if (DUELO.estado !== "publicado") return null;
  if (!repartirDuelo(personajes.filter(p => estaDesbloqueada(p.id)))) return { texto: "faltan cartas", luz: 0 };
  return { texto: "para jugar de a dos", luz: estado.duelo ? 1 : .3 };
}

// los tres minijuegos de modulos/aventura.js: "final" vale por todas las etapas,
// porque al volver a jugar se empiezan de nuevo
async function progresoEtapas(id, campo) {
  const [datosJuego] = await publicadosDe(id);
  if (!datosJuego) return null;
  const hechas = estado[id]?.completos || [], abiertos = datosJuego[campo];
  const hechos = campo === "casos" ? abiertos.filter(c => hechas.includes(c.id)).length : hechas.includes("final") ? abiertos.length : hechas.length;
  return fraccion(Math.min(hechos, abiertos.length), abiertos.length);
}

const PROGRESO_POR_MODULO = {
  oraculo: progresoOraculo, coleccion: progresoColeccion, cielo: progresoCielo,
  mapa: progresoMapa, ordena: progresoOrdena, espejo: progresoEspejo,
  encrucijada: progresoEncrucijada, reliquias: progresoReliquias, duelo: progresoDuelo,
  balanza: () => progresoEtapas("balanza", "casos"),
  puente: () => progresoEtapas("puente", "dias"),
  mictlan: () => progresoEtapas("mictlan", "etapas"),
};

/* ---------- Cielo de fondo cuando no hay 3D: estrellas + niebla ---------- */

function construirCielo(n) {
  const cielo = document.getElementById("hub-cielo");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) n = Math.min(n, 14);
  let h = '<span class="hub-niebla hub-niebla--1"></span><span class="hub-niebla hub-niebla--2"></span><span class="hub-niebla hub-niebla--3"></span>';
  for (let i = 0; i < n; i++) {
    const s = (1.5 + Math.random() * 2).toFixed(1);
    h += `<i class="hub-estrella" style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 100).toFixed(1)}%;width:${s}px;height:${s}px;animation-duration:${(3 + Math.random() * 2.5).toFixed(1)}s;animation-delay:${(Math.random() * 2).toFixed(1)}s"></i>`;
  }
  cielo.innerHTML = h;
}

/* ---------- Header: contador global + avatar de perfil ---------- */

function renderHeader() {
  const n = personajes.filter(p => estaDesbloqueada(p.id)).length;
  document.getElementById("hub-contador").innerHTML = `${iconoUI("coleccion")}${n} de ${personajes.length} héroes`;
  document.getElementById("hub-avatar").textContent = (estado.nombre || "F").trim().charAt(0).toUpperCase() || "F";
}

/* ---------- Las islas: un enlace por módulo, con su nombre y su progreso.
   La isla en sí la dibuja la escena 3D detrás del enlace. ---------- */

async function renderLugares() {
  const progresos = await Promise.all(MODULOS.map(m => PROGRESO_POR_MODULO[m.id]()));
  document.getElementById("hub-lugares").innerHTML = MODULOS.map((m, i) => {
    const adentro = texto => `
      <span class="hub-lugar-icono">${iconoUI(m.icono)}</span>
      <span class="hub-lugar-texto"><b>${m.nombre}</b><i>${texto}</i></span>`;
    return progresos[i]
      ? `<a class="hub-lugar" data-grupo="${grupoDe(m)}" href="${m.href}" draggable="false" aria-label="${m.nombre}, ${progresos[i].texto}">${adentro(progresos[i].texto)}</a>`
      : `<button class="hub-lugar hub-lugar--obra" data-grupo="${grupoDe(m)}" data-modulo="${m.id}" aria-label="${m.nombre}, en construcción">${adentro("en construcción")}</button>`;
  }).join("");
  ubicarLugares();
  portada?.luces(progresos.map(p => p && p.luz));
}

/* ---------- Los dos grupos de islas: se cambia con los botones de abajo o
   deslizando el dedo hacia el costado. ---------- */

function mostrarGrupo(g, ya = false) {
  grupoVisible = g;
  sessionStorage.setItem(CLAVE_GRUPO, g);
  document.getElementById("hub-lugares").dataset.grupo = g;
  document.querySelectorAll(".hub-rumbo").forEach((b, i) => b.setAttribute("aria-pressed", String(i === g)));
  portada?.grupo(g, ya);
}

function configurarGrupos() {
  const rumbos = document.getElementById("hub-rumbos"), zona = document.getElementById("hub-lugares");
  rumbos.innerHTML = GRUPOS.map(nombre => `<button class="hub-rumbo">${nombre}</button>`).join("");
  rumbos.querySelectorAll("button").forEach((b, i) => b.addEventListener("click", () => mostrarGrupo(i)));
  let desde = null, deslizo = false;
  zona.addEventListener("pointerdown", e => { desde = [e.clientX, e.clientY]; deslizo = false; });
  addEventListener("pointerup", e => {
    if (!desde) return;
    const dx = e.clientX - desde[0], dy = e.clientY - desde[1];
    desde = null;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    deslizo = true;
    mostrarGrupo(dx < 0 ? 1 : 0);
  });
  addEventListener("pointercancel", () => { desde = null; });
  // deslizar por encima de una isla no la abre
  zona.addEventListener("click", e => {
    if (deslizo) { deslizo = false; e.preventDefault(); e.stopImmediatePropagation(); return; }
    const obra = e.target.closest(".hub-lugar--obra");
    if (!obra) return;
    const m = MODULOS.find(x => x.id === obra.dataset.modulo);
    informar(m.nombre, `Esta isla todavía se está construyendo. ${m.espera || ""}`);
  }, true);
  mostrarGrupo(grupoVisible, true);
}

// centro del piso de cada isla y su ancho, en píxeles de la pantalla
function zonasDeLugares() {
  const r = document.getElementById("hub-lugares").getBoundingClientRect();
  const parada = r.width < r.height * 1.25;
  const u = parada ? Math.min(r.width, r.height * .80) : r.width, t = parada ? Math.min(r.width, r.height * .64) : Math.min(r.height, r.width * .40);
  return MODULOS.map(m => { const [x, y, tam, lejos] = parada ? m.alto : m.ancho; return { x: r.left + r.width / 2 + x * u, y: r.top + y * r.height, tam: tam * t, lejos }; });
}

function ubicarLugares() {
  const r = document.getElementById("hub-lugares").getBoundingClientRect();
  const enlaces = document.querySelectorAll(".hub-lugar");
  zonasDeLugares().forEach((z, i) => {
    if (!enlaces[i]) return;
    enlaces[i].style.cssText = `--x:${(z.x - r.left).toFixed(1)}px;--y:${(z.y - r.top).toFixed(1)}px;--t:${z.tam.toFixed(1)}px`;
  });
  portada?.zona(zonasDeLugares);
}

/* ---------- La escena 3D. Si el dispositivo no puede, quedan los íconos. ---------- */

function sinPortada() {
  portada = null;
  document.body.classList.remove("con-portada", "hub-volando");
  document.body.classList.add("sin-portada");
  construirCielo(28);
}

async function encenderPortada() {
  try {
    const { abrirPortada } = await import("./modulos/carta3d/portada.js");
    const p = await abrirPortada(document.getElementById("hub-lienzo"), MODULOS.map(m => ({ id: m.id, grupo: grupoDe(m) })));
    p.alCortarse(sinPortada);
    portada = p;
    p.grupo(grupoVisible, true);
    document.body.classList.add("con-portada");
    await actualizarTodo();
  } catch (e) { sinPortada(); }
}

// Vuela hasta la isla y recién ahí cambia de pantalla. Otro toque lo saltea.
function configurarVuelo() {
  document.querySelector(".hub-portada").addEventListener("click", async e => {
    const enlace = e.target.closest("a[href]");
    if (!enlace || !portada || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (document.body.classList.contains("hub-volando")) return;
    const destino = enlace.getAttribute("href");
    document.body.classList.add("hub-volando");
    // si el celular va lento, igual se entra: el vuelo nunca traba
    await Promise.race([portada.entra(MODULOS.findIndex(m => destino.startsWith(m.href))), new Promise(ok => setTimeout(ok, 1600))]);
    location.href = destino;
  });
  addEventListener("pointerdown", () => { if (document.body.classList.contains("hub-volando")) portada?.salta(); });
  // si el navegador guardó la portada a mitad del vuelo, se vuelve a armar con el progreso nuevo
  addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
}

/* ---------- Próxima aventura: una sola sugerencia calculada del estado
   real. Sutil: si no hay nada claro, la franja se oculta (no inventa
   tareas). ---------- */

function proximaAventura() {
  if (regalosListos().length) return { href: "oraculo.html", texto: `Un <b>${AVENTURAS[regalosListos()[0]].dorado}</b> te espera en el Oráculo` };
  const faltan = personajes.some(p => !estaDesbloqueada(p.id));
  if (faltan && estado.sobres.tengo) return { href: "oraculo.html", texto: `Tenés <b>${estado.sobres.tengo} ${estado.sobres.tengo === 1 ? "sobre" : "sobres"}</b> para abrir en el Oráculo` };
  if (faltan && estado.sobres.mesa.some(sePuedeIntentar)) return { href: "oraculo.html", texto: "Quedó algo por adivinar en la mesa del Oráculo" };
  let mejor = null;
  for (const p of personajes) {
    if (!estaDesbloqueada(p.id) || historiaCompleta(p)) continue;
    const encendidos = capitulosEncendidosDe(p.id);
    const velados = capitulosDe(p).filter(c => !(encendidos.includes(c.id) && c.estado === "publicado"));
    if (!velados.length) continue;
    const cap = velados[0];
    const href = destinoCapituloVelado(cap);
    if (!href) continue;                          // sin destino jugable → no lo sugiero
    if (!mejor || velados.length < mejor.faltan) {
      const pista = pistaCapituloVelado(cap, false, nombresConstelaciones, p)
        .replace(/\s*para encender este capítulo\.?$/i, "");
      mejor = { faltan: velados.length, href, texto: `A <b>${p.nombre}</b> le falta un capítulo: ${pista}` };
    }
  }
  if (mejor) return mejor;
  // le faltan héroes pero no hay sobres: se ganan con cualquier aventura, y el Oráculo dice cuál
  if (faltan) return { href: "oraculo.html", texto: "Terminá una aventura y ganás un sobre" };
  return null;
}

function renderProxima() {
  const el = document.getElementById("hub-proxima");
  const pa = proximaAventura();
  portada?.marca(pa ? MODULOS.findIndex(m => pa.href.startsWith(m.href)) : -1);
  if (!pa) { el.classList.add("oculta"); return; }
  el.href = pa.href;
  el.innerHTML = `<span class="hub-proxima-texto">${pa.texto}</span>${iconoUI("seguir", "hub-proxima-flecha")}`;
  el.classList.remove("oculta");
}

async function actualizarTodo() {
  await cargarParesEspejo(); // para que la sugerencia de "próxima aventura" sepa si el Espejo está abierto
  renderHeader();
  await renderLugares();
  renderProxima();
  ubicarLugares(); // la franja de abajo cambia el espacio que queda para las islas
}

/* ---------- Perfiles (spec §0.1) ---------- */

function renderListaPerfiles() {
  const cont = document.getElementById("perfiles-lista");
  const lista = listaPerfiles();
  cont.innerHTML = lista.map(p => `
    <div class="perfil-fila">
      <button class="renglon perfil-elegir${p.activo ? " activo" : ""}" data-indice="${p.indice}">
        <span class="perfil-inicial" aria-hidden="true">${p.nombre.trim().charAt(0).toUpperCase()}</span>
        <span>${p.nombre}<small>${NOMBRE_DIFICULTAD[p.dificultad]}, ${p.descubiertos} héroes</small></span>
        ${p.activo ? iconoUI("listo") : ""}
      </button>
      ${lista.length > 1 ? `<button class="moneda perfil-borrar" data-indice="${p.indice}" aria-label="Borrar perfil ${p.nombre}">${iconoUI("borrar")}</button>` : ""}
    </div>`).join("");

  cont.querySelectorAll(".perfil-elegir").forEach(boton => {
    boton.addEventListener("click", () => {
      cambiarPerfil(Number(boton.dataset.indice));
      actualizarTodo();
      cerrarModalPerfiles();
    });
  });
  cont.querySelectorAll(".perfil-borrar").forEach(boton => {
    boton.addEventListener("click", async () => {
      const i = Number(boton.dataset.indice);
      const nombre = datos.perfiles[i].nombre;
      if (await preguntar({ titulo: `¿Borrar a ${nombre}?`, texto: "Se pierde todo su progreso. No se puede recuperar.", si: "Borrar", no: "Cancelar", peligro: true })) {
        borrarPerfil(i);
        renderListaPerfiles();
        actualizarTodo();
      }
    });
  });

  document.getElementById("boton-nuevo-perfil").classList.toggle("oculto", lista.length >= MAX_PERFILES);
  document.getElementById("boton-cerrar-perfiles").classList.toggle("oculto", lista.length <= 1);
}

function abrirModalPerfiles() {
  renderListaPerfiles();
  document.getElementById("modal-perfiles").classList.remove("oculto");
}

function cerrarModalPerfiles() {
  document.getElementById("modal-perfiles").classList.add("oculto");
  tutorialSiToca();
}

/* El recorrido (tutorial.js) siempre explica las islas cercanas. */
function verTutorial() {
  mostrarGrupo(0, true);
  abrirTutorial();
}
function tutorialSiToca() {
  if (estado.tutorial === "pendiente") verTutorial();
}

function configurarPerfiles() {
  document.getElementById("hub-avatar").addEventListener("click", abrirModalPerfiles);
  document.getElementById("boton-cerrar-perfiles").addEventListener("click", cerrarModalPerfiles);
  document.getElementById("boton-nuevo-perfil").addEventListener("click", async () => {
    const nombre = await pedirNombre({ titulo: "¿Cómo se llama?", valor: `Perfil ${datos.perfiles.length + 1}` });
    if (nombre === null) return;
    abrirModalDificultad(nombre);
  });
  document.getElementById("boton-cancelar-dificultad").addEventListener("click", () => {
    document.getElementById("modal-dificultad").classList.add("oculto");
  });
}

/* La dificultad se elige una sola vez, acá, al crear la partida (CLAUDE.md
   "Dificultad por partida"): no hay ninguna otra pantalla que la toque. */
function abrirModalDificultad(nombre) {
  const modal = document.getElementById("modal-dificultad");
  modal.classList.remove("oculto");
  modal.querySelectorAll(".renglon").forEach(boton => {
    boton.onclick = () => {
      modal.classList.add("oculto");
      const i = crearPerfil(nombre, boton.dataset.dificultad);
      if (i === -1) { informar("Ya hay 5 perfiles", "Es el máximo. Para sumar otro, primero hay que borrar uno."); return; }
      cambiarPerfil(i);
      actualizarTodo().then(cerrarModalPerfiles); // el usuario nuevo arranca con el recorrido
    };
  });
}

/* ---------- Recuperar una copia ---------- */

const resumenPerfil = p => `${p.global.descubiertos.length} ${p.global.descubiertos.length === 1 ? "héroe" : "héroes"}, ${NOMBRE_DIFICULTAD[p.dificultad] || NOMBRE_DIFICULTAD.normal}`;

/* Suma el perfil de una copia sin pisar ninguno de los que hay, salvo que se
   elija. Devuelve si quedó puesto. */
async function sumarPerfil(copiado) {
  const { nombre } = copiado;
  if (datos.perfiles.length === 1 && perfilSinUsar(datos.perfiles[0])) {
    datos.perfiles = [];
    ponerPerfil(copiado);
    return true;
  }
  const lleno = datos.perfiles.length >= MAX_PERFILES;
  const iguales = perfilesIguales(nombre);
  if (iguales.length) {
    const eleccion = await elegirOpcion({
      titulo: `${nombre} ya está acá`,
      texto: `La copia trae ${resumenPerfil(copiado)}.`,
      opciones: [
        ...iguales.map(i => ({ valor: String(i), icono: "subir", nombre: `Actualizar a ${datos.perfiles[i].nombre}`, detalle: `Hoy tiene ${resumenPerfil(datos.perfiles[i])}. Se reemplaza por la copia.` })),
        { valor: "otro", icono: "sumar", nombre: "Sumar como otro perfil", detalle: lleno ? "Ya hay 5: después elegís cuál sale." : "No se toca ninguno de los que hay." }
      ]
    });
    if (eleccion === null) return false;
    if (eleccion !== "otro") { ponerPerfil(copiado, Number(eleccion)); return true; }
  }
  if (!lleno) { ponerPerfil(copiado); return true; }
  const sale = await elegirOpcion({
    titulo: "Ya hay 5 perfiles",
    texto: `Para sumar a ${nombre} (${resumenPerfil(copiado)}) tiene que salir uno. Lo que tenga se pierde.`,
    opciones: datos.perfiles.map((p, i) => ({ valor: String(i), icono: "borrar", nombre: `Reemplazar a ${p.nombre}`, detalle: resumenPerfil(p) }))
  });
  if (sale === null) return false;
  ponerPerfil(copiado, Number(sale));
  return true;
}

/* ---------- Opciones (para Willy) ---------- */

function actualizarBotonSonido() {
  document.getElementById("boton-sonido").setAttribute("aria-pressed", String(sonidoActivo));
}

function configurarOpciones() {
  const modal = document.getElementById("modal-config");
  document.getElementById("boton-config-hub").addEventListener("click", () => {
    document.querySelector("#boton-guardar-copia span").textContent = `Guardar copia de ${estado.nombre}`;
    modal.classList.remove("oculto");
  });
  document.getElementById("boton-cerrar-config").addEventListener("click", () => modal.classList.add("oculto"));
  document.getElementById("boton-sonido").addEventListener("click", () => {
    alternarSonido();
    actualizarBotonSonido();
  });
  actualizarBotonSonido();
  document.getElementById("boton-perfiles-config").addEventListener("click", () => {
    modal.classList.add("oculto");
    abrirModalPerfiles();
  });
  document.getElementById("boton-guardar-copia").addEventListener("click", () => {
    guardarCopia();
    modal.classList.add("oculto");
    avisar(`La copia de ${estado.nombre} quedó en las descargas`, "bajar");
  });
  const archivo = document.getElementById("archivo-copia");
  document.getElementById("boton-recuperar-copia").addEventListener("click", () => archivo.click());
  archivo.addEventListener("change", async () => {
    const elegido = archivo.files[0];
    archivo.value = "";
    if (!elegido) return;
    const copia = leerCopia(await elegido.text());
    modal.classList.add("oculto");
    if (!copia) { informar("Ese archivo no sirve", "No es una copia de Mundo de Mitos. La partida quedó como estaba."); return; }
    const puestos = [];
    for (const p of copia.perfiles) if (await sumarPerfil(p)) puestos.push(estado.nombre);
    if (!puestos.length) return;
    await actualizarTodo();
    avisar(puestos.length === 1 ? `Listo: ${puestos[0]} ya está en este dispositivo` : `Se recuperaron ${puestos.length} perfiles`, "listo");
  });
  document.getElementById("boton-mazo-curado").addEventListener("click", async () => {
    if (await preguntar({ titulo: "¿Cargar el mazo inicial?", texto: "Suma cartas ya elegidas a este perfil, sin pasar por el Oráculo.", si: "Cargar", no: "Cancelar" })) {
      const sumadas = cargarMazoCurado();
      modal.classList.add("oculto");
      actualizarTodo();
      avisar(sumadas ? `Se sumaron ${sumadas} cartas` : "Este perfil ya tenía todo el mazo", "mazo");
    }
  });
  document.getElementById("boton-reset").addEventListener("click", async () => {
    if (await preguntar({ titulo: "¿Reiniciar este perfil?", texto: "Se pierde todo su progreso. No se puede recuperar.", si: "Reiniciar", no: "Cancelar", peligro: true })) {
      reiniciarPerfilActivo();
      modal.classList.add("oculto");
      actualizarTodo();
    }
  });
}

async function iniciar() {
  try {
    await cargarPersonajes();
  } catch (e) {
    document.getElementById("hub-lugares").innerHTML =
      `<p class="mensaje-vacio">No pude cargar el mundo. Si abriste el archivo directo,
       probá servirlo con un servidor local (ver README).</p>`;
    return;
  }

  cargarEstado();
  reconciliarVinculos();
  configurarPerfiles();
  configurarOpciones();
  configurarGrupos();
  configurarVuelo();
  document.getElementById("boton-tutorial").addEventListener("click", verTutorial);
  addEventListener("resize", ubicarLugares);
  document.fonts?.ready.then(ubicarLugares);
  await actualizarTodo();
  encenderPortada();

  // Selector de perfil solo si hay más de uno (spec §0.1), y solo la primera
  // vez que se abre el hub en esta pestaña: volver de un módulo a index.html
  // recarga hub.js entero, y sin este freno el selector se re-abría en cada
  // vuelta en vez de solo al entrar de cero.
  if (datos.perfiles.length > 1 && !sessionStorage.getItem("feli-selector-mostrado")) {
    sessionStorage.setItem("feli-selector-mostrado", "1");
    abrirModalPerfiles();
  } else {
    tutorialSiToca();
  }

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

iniciar();
