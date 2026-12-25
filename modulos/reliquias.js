/* Las Reliquias — cada objeto famoso de los mitos se gana jugando otro módulo y
   se rescata acá, sacándole la piedra con un juego de ojo y dedos (el `gesto` de
   cada una, en modulos/reliquias-gestos.js; doc de olas §5.1). Usa el
   núcleo compartido (nucleo.js) y las piezas comunes (pantalla.js). Los datos
   viven en data/reliquias.json, con el capítulo de cada una adentro mientras
   estén en borrador.

   Una reliquia puede estar:
   - velada:  falta jugar lo que la gana, o descubrir a su dueño. Se ve la sombra,
              una adivinanza y a dónde ir.
   - piedra:  está ganada. Se acompañan sus luces con los dedos hasta que aparece.
   - entera:  se da vuelta con el dedo y se lee su historia.
   No se puede perder, y también se puede limpiar sola con un botón. */

const ALCANZA = .66; // cuánto hay que limpiar para que el resto de la piedra salte
const CAMINOS = {
  ordena: ["Ordená el Mito", "Se gana ordenando un mito."],
  mapa: ["El Mapa del Héroe", "Se gana completando un viaje."],
  cielo: ["El Cielo de los Mitos", "Se gana trazando una constelación."],
  balanza: ["La Balanza de Maat", "Se gana jugando la balanza."],
  puente: ["El Puente de Rama", "Se gana construyendo el puente."],
  mictlan: ["El Viaje al Mictlán", "Se gana avanzando en el viaje."]
};

let catalogo = [];
let actual = null;
let camara = null;
let ocupada = false; // mientras la piedra salta
let limpio = 0;
let gesto = null; // el juego de dedos de la piedra que está a la vista

const el = id => document.getElementById(id);

import("./carta3d/reliquias.js")
  .then(m => m.abrirCamara(el("reliquias-lienzo")))
  .then(c => {
    camara = c;
    c.zona(zonaLibre);
    c.alCortarse(sinCamara);
    document.body.classList.add("con-lienzo");
    if (actual) c.pon(actual.id, situacion(actual));
  })
  .catch(() => {});

function sinCamara() {
  camara = null;
  document.body.classList.remove("con-lienzo");
}

function zonaLibre() {
  const c = el("reliquia-escena").getBoundingClientRect();
  if (!c.height) return [.5, .4, innerHeight * .45, innerWidth];
  return [(c.left + c.width / 2) / innerWidth, (c.top + c.height / 2) / innerHeight, c.height, c.width];
}

/* ---------- Progreso ---------- */

function estadoReliquias() {
  if (!estado.reliquias || !Array.isArray(estado.reliquias.completados)) estado.reliquias = { completados: [] };
  return estado.reliquias;
}


function situacion(r) {
  if (estadoReliquias().completados.includes(r.id)) return "entera";
  return condicionCumplida(r.condicion) && estaDesbloqueada(r.personaje) ? "piedra" : "velada";
}

/* ---------- Jugar ---------- */

function abrir(r) {
  if (ocupada) return;
  actual = r;
  ambiente(porId(r.personaje).mitologia);
  limpio = 0;
  el("reliquias-hoja").className = "oculto";
  camara?.pon(r.id, situacion(r));
  render();
  quitarGesto();
  if (situacion(r) === "piedra") gesto = crearGesto({
    escena: el("reliquia-escena"), gesto: r.gesto, nivel: dificultadActual(),
    alGuiar: frase => { el("reliquias-guia").textContent = frase; },
    alAvanzar: avanzaGesto
  });
}

function quitarGesto() {
  gesto?.quitar();
  gesto = null;
}

/* Cada avance hace caer la piedra más cercana a los dedos */
let sonado = 0;
function avanzaGesto(cuanto, puntos) {
  const paso = Math.floor(cuanto * 12);
  if (cuanto < 1 && paso !== sonado) { sonar("estrella", paso); vibrar(8); }
  sonado = paso;
  camara?.lima(cuanto * .9, puntos);
  avanzaLimpieza(cuanto * ALCANZA);
}

function avanzaLimpieza(cuanto) {
  if (ocupada || situacion(actual) !== "piedra") return;
  limpio = Math.max(limpio, cuanto);
  renderProgreso();
  if (limpio >= ALCANZA - 1e-6) rescatar();
}

async function rescatar() {
  const r = actual;
  ocupada = true;
  quitarGesto();
  el("reliquia-escena").classList.add("salta");
  el("reliquias-guia").textContent = "";
  el("reliquia-accion").replaceChildren();
  setTimeout(() => { sonar("fanfarria"); vibrar([30, 40, 80]); }, 400);
  estadoReliquias().completados.push(r.id);
  encenderCapitulo(r.personaje, r.capitulo.id);
  guardarEstado();
  ganarSobre(true);
  if (camara) await camara.rescata();
  else await pausaConToque(900);
  ocupada = false;
  el("reliquia-escena").classList.remove("salta");
  render();
  avisar(`Rescataste ${r.nombre}`, "laurel");
}

function leer() {
  const r = actual;
  const otra = siguiente();
  hojaCapitulo(el("reliquias-hoja"), {
    personaje: porId(r.personaje),
    capitulo: capituloParaLeer(porId(r.personaje), r.capitulo),
    seguir: otra ? "Rescatar otra reliquia" : "Volver a la cámara",
    alSeguir: () => abrir(otra || r)
  });
}

const siguiente = () => catalogo.find(r => r !== actual && situacion(r) === "piedra");

/* Los dedos juegan con las luces de la piedra, o hacen girar la reliquia. */
function conectarDedo() {
  const zona = el("reliquia-escena");
  let girando = null;
  const suelta = e => {
    gesto?.sube(e);
    if (e.pointerId !== girando) return;
    girando = null;
    camara?.toca(e.clientX, e.clientY, "suelta");
  };
  zona.addEventListener("pointerdown", e => {
    if (ocupada) { camara?.apura(); return; }
    zona.setPointerCapture(e.pointerId);
    if (gesto) { gesto.baja(e); return; }
    if (girando !== null || situacion(actual) !== "entera") return;
    girando = e.pointerId;
    camara?.toca(e.clientX, e.clientY);
  });
  zona.addEventListener("pointermove", e => {
    gesto?.mueve(e);
    if (e.pointerId === girando && !ocupada) camara?.toca(e.clientX, e.clientY);
  });
  zona.addEventListener("pointerup", suelta);
  zona.addEventListener("pointercancel", suelta);
}

function limpiarSola() {
  quitarGesto();
  el("reliquias-guia").textContent = "";
  el("reliquia-accion").replaceChildren();
  if (camara) { camara.solita(c => avanzaLimpieza(c)); return; }
  const paso = () => { avanzaLimpieza(limpio + .03); if (!ocupada && situacion(actual) === "piedra") setTimeout(paso, 60); };
  paso();
}

/* ---------- Dibujar ---------- */

function renderProgreso() {
  const llenos = Math.round(Math.min(1, limpio / ALCANZA) * 10);
  const barra = el("reliquia-progreso");
  if (barra.children.length !== 10) barra.innerHTML = "<i></i>".repeat(10);
  [...barra.children].forEach((t, i) => t.classList.toggle("lleno", i < llenos));
  el("reliquia-escena").style.setProperty("--limpio", Math.min(1, limpio / ALCANZA));
}

function boton(texto, clase, alTocar) {
  const b = document.createElement(typeof alTocar === "string" ? "a" : "button");
  b.className = `boton ${clase}`;
  b.textContent = texto;
  if (typeof alTocar === "string") b.href = alTocar;
  else { b.type = "button"; b.addEventListener("click", alTocar); }
  return b;
}

function render() {
  const r = actual, s = situacion(r), duenio = porId(r.personaje);
  const escena = el("reliquia-escena"), accion = el("reliquia-accion");
  escena.dataset.estado = s;
  el("reliquia-imagen").src = `imagenes/reliquias/${r.id}.webp`;
  el("reliquia-imagen").alt = s === "entera" ? `${r.nombre}: ${r.que}` : s === "piedra" ? "Una reliquia hecha piedra" : "La sombra de una reliquia";
  el("reliquia-progreso").classList.toggle("oculto", s !== "piedra");
  renderProgreso();

  if (s === "entera") {
    el("reliquias-guia").textContent = "Dala vuelta con el dedo";
    el("reliquia-nombre").textContent = r.nombre;
    el("reliquia-texto").textContent = r.que;
    accion.replaceChildren(boton("Leer su historia", "boton--oro", leer));
  } else if (s === "piedra") {
    el("reliquia-nombre").textContent = "Una reliquia dormida";
    el("reliquia-texto").textContent = r.enigma;
    const cero = boton("", "", () => abrir(actual));
    cero.className = "moneda";
    cero.setAttribute("aria-label", "Empezar de cero");
    cero.dataset.cero = "";
    cero.innerHTML = iconoUI("reiniciar");
    accion.replaceChildren(cero, boton("Que se limpie sola", "boton--llano", limpiarSola));
  } else {
    el("reliquias-guia").textContent = "Todavía está en sombras";
    el("reliquia-nombre").textContent = "¿Qué será?";
    const [nombre, como] = CAMINOS[r.condicion.split(":")[0]];
    const ir = duenio && estaDesbloqueada(duenio.id) && destinoCapituloVelado({ fuente: r.condicion });
    const alOraculo = !ir || ir.startsWith("oraculo");
    el("reliquia-texto").textContent = `${r.enigma} ${alOraculo ? "Primero hay que descubrir a quien la usaba." : como}`;
    accion.replaceChildren(boton(`Ir a ${alOraculo ? "El Oráculo" : nombre}`, "boton--oro", alOraculo ? "oraculo.html" : ir));
  }
  renderCatalogo();
}

function renderCatalogo() {
  const fila = el("reliquias-catalogo");
  const nichos = catalogo.map(r => {
    const s = situacion(r), b = document.createElement("button");
    b.type = "button";
    b.className = `nicho nicho--${s}${r === actual ? " activo" : ""}`;
    b.setAttribute("aria-pressed", String(r === actual));
    b.setAttribute("aria-label", s === "entera" ? r.nombre : s === "piedra" ? "Reliquia lista para rescatar" : "Reliquia en sombras");
    b.innerHTML = `<img src="imagenes/reliquias/${r.id}.webp" alt="" loading="lazy">`;
    b.addEventListener("click", () => abrir(r));
    return b;
  });
  llenarCatalogo(fila, nichos);
  const listas = catalogo.filter(r => situacion(r) === "entera").length;
  el("reliquias-contador").textContent = `${listas}/${catalogo.length}`;
  el("reliquias-contador").setAttribute("aria-label", `${listas} de ${catalogo.length} reliquias rescatadas`);
}

/* En el ensayo está todo jugado, salvo que se pida `?borrador=nueva`. */
function completadosDeEnsayo(reliquias) {
  const jugado = m => reliquias.filter((r, i) => r.condicion.startsWith(m + ":") && !(ENSAYO.includes("nueva") && i % 2)).map(r => r.condicion.split(":")[1]);
  const minijuego = m => ({ completos: jugado(m), pagados: jugado(m) });
  return {
    ordena: { completados: jugado("ordena") }, mapa: { completados: jugado("mapa") }, cielo: { completadas: jugado("cielo") },
    balanza: minijuego("balanza"), puente: minijuego("puente"), mictlan: minijuego("mictlan")
  };
}

(async function iniciar() {
  const [datosReliquias] = await Promise.all([fetch("data/reliquias.json").then(r => r.json()), cargarPersonajes()]);
  if (esEnsayo) prepararEnsayo(completadosDeEnsayo(datosReliquias)); else cargarEstado();
  cargarAventuras();
  await cargarCatalogosDestino();
  catalogo = datosReliquias.filter(r => seMuestra(r) && porId(r.personaje));
  if (!catalogo.length) { el("reliquias-vacio").classList.remove("oculto"); return; }
  for (const id of ["reliquia-escena", "reliquia-placa", "reliquias-catalogo"]) el(id).classList.remove("oculto");
  montarDeslizador(el("reliquias-catalogo"));
  conectarDedo();
  const pedida = new URLSearchParams(location.search).get("reliquia");
  abrir(catalogo.find(r => r.id === pedida) || catalogo.find(r => situacion(r) === "piedra") || catalogo.find(r => situacion(r) === "entera") || catalogo[0]);
})();
