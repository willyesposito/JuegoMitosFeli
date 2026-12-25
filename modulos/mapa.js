/* El Mapa del Héroe — trazar el recorrido geográfico real de un héroe para
   encender capítulos (olas_y_fuentes_de_capitulos.md §4.1). A diferencia de
   El Cielo, este módulo enseña geografía, no la evalúa: la próxima parada
   siempre está resaltada (modo guiado), sin señuelos ni penalidad por no
   saber. Usa el núcleo compartido de nucleo.js (estado, personajes, audio)
   y el motor de trazado genérico de motor-trazado.js; los datos propios
   del módulo viven en viajes.json.

   GEOGRAFÍA REAL (handoff "Mapa real", opción 1d)
   -----------------------------------------------
   Las costas ya no se dibujan a mano: salen de mapa-geo.js (Natural Earth
   1:50m, dominio público, congelado en el repo, sin red en runtime). Cada
   parada de viajes.json tiene su coordenada real `lat`/`lon` y se proyecta
   en Mercator. Los campos `x`/`y` del mapa viejo siguen en el JSON como
   referencia histórica: este módulo ya no los lee.

   La cámara acompaña el trazado: mientras se traza encuadra la parada
   actual y la siguiente (así se ve el detalle local aunque el viaje entero
   cruce medio Mediterráneo), y al completarlo se abre para mostrar el
   recorrido completo. */

let catalogo = [];
let idx = 0;
let fase = "trazando"; // trazando | ceremonia | capitulo | completada
let tokenSecuencia = 0;
let ultimaParadaTocada = -1;

/* Modo guiado: la próxima parada se resalta desde el arranque, sin
   necesidad de errar primero (a diferencia de El Cielo).

   PARTIDA DIFÍCIL: el Mapa deja de guiar y pasa a desafiar. La próxima
   parada no se resalta; en su lugar, el panel muestra su nombre y dónde
   queda (`ubicacionReferencia`), y hay que leer esa pista para encontrarla.
   La cámara muestra el viaje entero, así la parada que sigue no queda
   delatada por el encuadre. Después de 3 errores seguidos el mapa la marca,
   igual que El Cielo: nunca bloquea. El motor se rearma en iniciar(),
   cuando ya se sabe la dificultad de la partida. */
let motor = crearMotorTrazado({ pistaPorDefecto: true, alCambiar: () => render() });

/* La escena 3D (modulos/carta3d/mapa.js). En null si el dispositivo no puede:
   ahí el mapa lo dibuja el SVG. */
let mapa3d = null;
let puesto = null; // el viaje que está dibujado ahora

/* Los viajes que se hicieron por mar van en barco; en los demás (los que vuelan,
   los que caminan) avanza una luz. */
const EN_BARCO = ["odisea", "argonautas", "heracles_doce_trabajos", "teseo", "eneas"];

function esDificil() {
  return dificultadActual() === "dificil";
}

function actual() {
  return catalogo[idx];
}

/* ================================================================
   Proyección y cámara
   ================================================================ */

const GRADOS = Math.PI / 180;

/* Ventana base del mapa: el mundo que recorren los viajes, de las Columnas
   de Hércules al Cáucaso. Con la cámara en reposo (k = 1) esta franja ocupa
   exactamente el ancho del lienzo. */
const VISTA = { lon0: -14, lon1: 47, latCentro: 37.2 };

/* El lienzo trabaja en "unidades": 100 unidades = el ancho del mapa. Así los
   radios y grosores que usa motor-trazado.js (pensados para un viewBox
   0-100) siguen valiendo sin tocar el motor. */
const LIENZO = { alto: 100, escala: 1, origenY: 0 };

const CAMARA_MIN = 1;     // nunca se aleja más que la vista base
const CAMARA_MAX = 26;    // ni se acerca más de ~2,3° de ancho
const SEPARACION_MIN = 9; // unidades entre paradas para que el dedo distinga

let camara = { k: 1, tx: 0, ty: 0 };
let tokenCamara = 0;
let caminoTierra = "";
let caminoGraticula = "";

function mercatorY(lat) {
  return Math.log(Math.tan(Math.PI / 4 + lat * GRADOS / 2));
}

function proyectar(lon, lat) {
  return [
    (lon - VISTA.lon0) * GRADOS * LIENZO.escala,
    LIENZO.origenY - mercatorY(lat) * LIENZO.escala
  ];
}

/* De unidades del mapa a unidades del lienzo, pasando por la cámara. Con 3D la
   cámara está inclinada, así que la cuenta la hace la escena. */
function enLienzo([x, y]) {
  if (!mapa3d) return [x * camara.k + camara.tx, y * camara.k + camara.ty];
  const caja = document.getElementById("mapa-svg").getBoundingClientRect();
  const [px, py] = mapa3d.donde(...aMundo([x, y]));
  return [(px - caja.left) / caja.width * 100, (py - caja.top) / caja.width * 100];
}

function enPantalla(lon, lat) {
  return enLienzo(proyectar(lon, lat));
}

// La escena 3D cuenta la altura hacia el norte y no depende del alto del lienzo.
function aMundo([x, y]) {
  return [x, LIENZO.origenY - y];
}

function camara3d(c) {
  const [x, y] = aMundo([(50 - c.tx) / c.k, (LIENZO.alto / 2 - c.ty) / c.k]);
  return { x, y, k: c.k };
}

/* Recalcula el lienzo cuando cambia el tamaño de la pantalla y rearma los
   caminos de costa y retícula (que viven en coordenadas base, sin cámara). */
function medirLienzo() {
  const svg = document.getElementById("mapa-svg");
  const caja = svg.getBoundingClientRect();
  if (!caja.width || !caja.height) return false;

  LIENZO.alto = Math.round(1000 * caja.height / caja.width) / 10;
  LIENZO.escala = 100 / ((VISTA.lon1 - VISTA.lon0) * GRADOS);
  LIENZO.origenY = mercatorY(VISTA.latCentro) * LIENZO.escala + LIENZO.alto / 2;

  svg.setAttribute("viewBox", `0 0 100 ${LIENZO.alto}`);

  caminoTierra = GEO_COSTAS.map(anillo => {
    let d = "";
    for (let i = 0; i < anillo.length; i += 2) {
      const [x, y] = proyectar(anillo[i], anillo[i + 1]);
      d += (i === 0 ? "M" : "L") + Math.round(x * 100) / 100 + " " + Math.round(y * 100) / 100;
    }
    return d + "Z";
  }).join("");

  caminoGraticula = "";
  for (let lon = -30; lon <= 60; lon += 5) {
    const a = proyectar(lon, -10), b = proyectar(lon, 70);
    caminoGraticula += `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
  }
  for (let lat = -10; lat <= 70; lat += 5) {
    const a = proyectar(-32, lat), b = proyectar(64, lat);
    caminoGraticula += `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
  }

  document.getElementById("mapa-tierras").setAttribute("d", caminoTierra);
  document.getElementById("mapa-graticula").setAttribute("d", caminoGraticula);
  return true;
}

/* Encuadre: mientras se traza, la cámara mira la parada actual y la que
   sigue (con la anterior de contexto). Terminado el viaje, se abre y muestra
   el recorrido entero. */
function paradasAEncuadrar(v) {
  if (fase !== "trazando" || esDificil()) return v.paradas;
  const desde = Math.max(0, motor.paso - 1);
  const hasta = Math.min(v.paradas.length - 1, motor.paso + 1);
  return v.paradas.slice(desde, hasta + 1);
}

function encuadrar(animado) {
  const v = actual();
  const puntos = paradasAEncuadrar(v).map(p => proyectar(p.lon, p.lat));
  const xs = puntos.map(p => p[0]), ys = puntos.map(p => p[1]);
  const margen = mapa3d ? 34 : 24;
  // Ancho/alto mínimos: si todas las paradas caen casi en el mismo punto
  // (Rómulo y Remo, por ejemplo) la cámara no se va al infinito.
  const ancho = Math.max(Math.max(...xs) - Math.min(...xs), 6);
  const alto = Math.max(Math.max(...ys) - Math.min(...ys), 6);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;

  const k = Math.max(CAMARA_MIN, Math.min(CAMARA_MAX,
    Math.min((100 - margen) / ancho, (LIENZO.alto - margen) / alto)));
  const objetivo = { k, tx: 50 - k * cx, ty: LIENZO.alto / 2 - k * cy };

  tokenCamara++;
  const svg = document.getElementById("mapa-svg");
  if (!animado || prefiereSinMovimiento()) { camara = objetivo; svg.classList.remove("moviendo"); aplicarCamara(objetivo); return; }

  // Mientras la cámara viaja, el trazado se redibuja en cada cuadro: la clase
  // .moviendo apaga las animaciones de línea y halo para que no se reinicien
  // sesenta veces por segundo (ver mapa.css).
  svg.classList.add("moviendo");
  if (mapa3d) mapa3d.camara(camara3d(camara), camara3d(objetivo));
  const token = tokenCamara, desde = { ...camara }, t0 = performance.now(), dur = mapa3d ? 1100 : 700;
  requestAnimationFrame(function paso(t) {
    if (token !== tokenCamara) return;
    const u = Math.min(1, (t - t0) / dur);
    const e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    camara = {
      k: desde.k + (objetivo.k - desde.k) * e,
      tx: desde.tx + (objetivo.tx - desde.tx) * e,
      ty: desde.ty + (objetivo.ty - desde.ty) * e
    };
    aplicarCamara();
    renderMapa();
    if (u < 1) requestAnimationFrame(paso);
    else { svg.classList.remove("moviendo"); renderMapa(); }
  });
}

function prefiereSinMovimiento() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function aplicarCamara(destino) {
  if (mapa3d) mapa3d.camara(camara3d(camara), destino && camara3d(destino));
  document.getElementById("mapa-camara")
    .setAttribute("transform", `translate(${camara.tx},${camara.ty}) scale(${camara.k})`);
  // El grosor de línea se compensa para que la costa no engorde al acercar.
  document.getElementById("mapa-tierras").setAttribute("stroke-width", 0.5 / camara.k);
  document.getElementById("mapa-graticula").setAttribute("stroke-width", 0.12 / camara.k);
  pintarRotulos();
}

/* ================================================================
   Rótulos geográficos (ubicados por coordenada real)
   ================================================================ */

const REGIONES = [
  { t: "HISPANIA", lat: 40.0, lon: -4.0 }, { t: "GALIA", lat: 46.4, lon: 2.5 },
  { t: "ITALIA", lat: 42.6, lon: 12.6 }, { t: "GRECIA", lat: 39.4, lon: 21.8 },
  { t: "TRACIA", lat: 41.6, lon: 25.6 }, { t: "ANATOLIA", lat: 39.0, lon: 33.0 },
  { t: "CÓLQUIDE", lat: 43.3, lon: 42.6 }, { t: "LEVANTE", lat: 33.6, lon: 36.6 },
  { t: "EGIPTO", lat: 27.6, lon: 30.0 }, { t: "LIBIA", lat: 29.4, lon: 17.5 },
  { t: "NUMIDIA", lat: 34.4, lon: 5.0 }, { t: "MAURITANIA", lat: 32.0, lon: -6.0 },
  { t: "CRETA", lat: 34.6, lon: 24.9 }, { t: "SICILIA", lat: 37.5, lon: 14.3 }
];

const MARES = [
  { t: "Mar Egeo", lat: 38.3, lon: 25.2 }, { t: "Mar Negro", lat: 43.2, lon: 34.0 },
  { t: "Mar Jónico", lat: 37.6, lon: 18.4 }, { t: "Mare Nostrum", lat: 34.4, lon: 18.0 },
  { t: "Mar Tirreno", lat: 39.9, lon: 11.9 }, { t: "Mar de Icaria", lat: 37.4, lon: 26.6 },
  { t: "Océano Atlántico", lat: 35.4, lon: -11.5 }
];

const NS_MAPA = "http://www.w3.org/2000/svg";

function crearSvg(tag, attrs) {
  const el = document.createElementNS(NS_MAPA, tag);
  for (const clave in attrs) el.setAttribute(clave, attrs[clave]);
  return el;
}

/* Los rótulos viven fuera del grupo de cámara: se reubican por coordenada en
   cada movimiento pero no se agrandan con el zoom. Los que caen fuera del
   lienzo no se dibujan. */
function pintarRotulos() {
  const grupo = document.getElementById("mapa-rotulos");
  grupo.innerHTML = "";
  // un nombre nunca pisa una parada
  const puestos = puntosDe(actual()).map(([x, y]) => ({ x0: x - 6, x1: x + 6, y0: y - 9, y1: y + 4 }));
  // 16 píxeles de verdad, sea cual sea el ancho del lienzo
  const cuerpo = 1600 / document.getElementById("mapa-svg").getBoundingClientRect().width;

  /* Los rótulos se colocan por orden de prioridad (primero las regiones) y
     el que pisaría a uno ya puesto no se dibuja: con zoom, media docena de
     nombres pueden caer sobre el mismo pedazo de mar. */
  function colocar(texto, lon, lat, clase) {
    const [x, y] = enPantalla(lon, lat);
    const ancho = texto.length * cuerpo * 0.7, alto = cuerpo * 1.5;
    if (x < ancho / 2 || x > 100 - ancho / 2 || y < 5 || y > LIENZO.alto - 5) return;
    const caja = { x0: x - ancho / 2, x1: x + ancho / 2, y0: y - alto / 2, y1: y + alto / 2 };
    if (puestos.some(p => caja.x0 < p.x1 && caja.x1 > p.x0 && caja.y0 < p.y1 && caja.y1 > p.y0)) return;
    puestos.push(caja);
    const t = crearSvg("text", { x, y, class: clase, style: `font-size:${cuerpo}px` });
    t.textContent = texto;
    grupo.appendChild(t);
  }

  REGIONES.forEach(r => colocar(r.t, r.lon, r.lat, "region"));
  MARES.forEach(m => colocar(m.t, m.lon, m.lat, "mar"));
}

/* ---------- Doble función: descubre o enciende un capítulo adicional ---------- */

function encenderConSuBase(personajeId, capituloId) {
  if (!estaDesbloqueada(personajeId)) desbloquear(personajeId);
  encenderCapitulo(personajeId, capituloId);
}

function completarViaje(viaje) {
  const mapa = estado.mapa || (estado.mapa = { completados: [] });
  if (!Array.isArray(mapa.completados)) mapa.completados = [];
  const nueva = !mapa.completados.includes(viaje.id);
  if (nueva) mapa.completados.push(viaje.id);

  encenderConSuBase(viaje.personajeAsociado, viaje.capituloQueEnciende);

  guardarEstado();
  ganarSobre(nueva);
}

function completados() {
  return (estado.mapa && Array.isArray(estado.mapa.completados)) ? estado.mapa.completados : [];
}

/* ---------- Interacción ---------- */

function tocarParada(i) {
  if (fase !== "trazando") return;
  const v = actual();
  const resultado = motor.tocarPunto(i, v.paradas.length);
  if (resultado.avanzo) {
    ultimaParadaTocada = i;
    if (mapa3d) mapa3d.toca(i);
    sonar("estrella", motor.paso);
    if (resultado.completo) ceremonia(v);
    else { encuadrar(true); render(); }
  } else if (resultado.error && esDificil()) {
    // En difícil el error se muestra (sacudida suave y aviso), para que
    // cuente hacia la pista que llega a los 3 errores seguidos.
    render();
  }
  // En el modo guiado no hay tap fuera de orden penalizado visualmente más
  // allá de simplemente no avanzar: ya se marca cuál sigue.
}

async function ceremonia(v) {
  fase = "ceremonia";
  encuadrar(true); // se abre para mostrar el recorrido entero
  render();
  vibrar([30, 50, 30]);
  const token = ++tokenSecuencia;
  completarViaje(v); // se guarda ya: si sale en plena animación, es suyo
  const fanfarria = () => { if (token === tokenSecuencia) sonar("fanfarria"); };
  if (mapa3d) {
    addEventListener("pointerdown", () => mapa3d && mapa3d.salta(), { once: true });
    await mapa3d.completa(fanfarria);
  } else {
    setTimeout(fanfarria, 250);
    await new Promise(listo => setTimeout(listo, 1900));
  }
  if (token !== tokenSecuencia) return;
  sonar("sello");
  fase = "capitulo";
  render();
}

function elegir(id) {
  tokenSecuencia++;
  const i = catalogo.findIndex(v => v.id === id);
  if (i === -1) return;
  idx = i;
  const v = actual();
  ambiente(porId(v.personajeAsociado).mitologia);
  const hecho = completados().includes(v.id);
  if (hecho) motor.marcarCompleto(v.paradas.length);
  else motor.reiniciar();
  ultimaParadaTocada = hecho ? v.paradas.length - 1 : -1;
  fase = hecho ? "completada" : "trazando";
  puesto = null;
  encuadrar(true);
  render();
}

function reiniciar() {
  tokenSecuencia++;
  puesto = null;
  motor.reiniciar();
  ultimaParadaTocada = -1;
  fase = "trazando";
  encuadrar(true);
  render();
}

function cerrarHoja() {
  tokenSecuencia++;
  fase = "completada";
  encuadrar(true);
  render();
}

/* ---------- Dibujo del mapa ---------- */

const TEMA_MAPA = {
  colorTrazoCompleto: "#ffd867", colorTrazoParcial: "rgba(255,216,103,.9)",
  colorPunto: "#ffb347", colorPuntoInactivo: "#f4ead0", colorError: "#ff7d52",
  colorHalo: "rgba(255,190,90,.30)", colorOnda: "rgba(255,216,103,.75)",
  colorPista: "#ffe28a"
};

/* Cuando dos paradas caen casi en el mismo punto en pantalla (Alba Longa y el
   Palatino están a 20 km), se las separa lo justo para que el dedo distinga
   una de otra. Es un ajuste de legibilidad, no de datos: nunca supera
   SEPARACION_MIN/2 unidades y el JSON sigue con la coordenada real. */
function separar(puntos) {
  const salida = puntos.map(p => [p[0], p[1]]);
  for (let pasada = 0; pasada < 4; pasada++) {
    for (let i = 0; i < salida.length; i++) {
      for (let j = i + 1; j < salida.length; j++) {
        let dx = salida[j][0] - salida[i][0], dy = salida[j][1] - salida[i][1];
        let d = Math.hypot(dx, dy);
        if (d >= SEPARACION_MIN) continue;
        if (d < 0.001) { dx = Math.cos(i * 2.4); dy = Math.sin(i * 2.4); d = 1; }
        const empuje = (SEPARACION_MIN - d) / 2 / d;
        salida[i][0] -= dx * empuje; salida[i][1] -= dy * empuje;
        salida[j][0] += dx * empuje; salida[j][1] += dy * empuje;
      }
    }
  }
  // Tope de desplazamiento: la parada nunca se despega mucho de su lugar real
  return salida.map((p, i) => {
    const dx = p[0] - puntos[i][0], dy = p[1] - puntos[i][1], d = Math.hypot(dx, dy);
    const tope = SEPARACION_MIN / 2;
    if (d <= tope) return p;
    return [puntos[i][0] + dx / d * tope, puntos[i][1] + dy / d * tope];
  });
}

// Las paradas ya separadas, en unidades del mapa: al ancho de la cámara de ahora.
function lugaresDe(v) {
  const k = camara.k;
  return separar(v.paradas.map(p => proyectar(p.lon, p.lat).map(n => n * k))).map(p => p.map(n => n / k));
}

function puntosDe(v) {
  return lugaresDe(v).map(enLienzo);
}

function renderMapa() {
  const v = actual();
  const completo = fase !== "trazando";
  const pista = fase === "trazando" && motor.conPista();

  renderTrazado({
    grupoId: "mapa-dinamico",
    puntos: puntosDe(v),
    decoys: [],
    paso: motor.paso,
    completo,
    errorKey: motor.errorKey,
    conPista: pista,
    etiquetaPunto: (i, total) => `Parada ${i + 1} de ${total}: ${v.paradas[i].nombre}`,
    onTocarPunto: tocarParada,
    onTocarDecoy: () => {},
    tema: TEMA_MAPA
  });

  if (!mapa3d) return;
  const reales = v.paradas.map(p => aMundo(proyectar(p.lon, p.lat)));
  if (puesto !== v.id) {
    puesto = v.id;
    mapa3d.pon({ paradas: reales, barco: EN_BARCO.includes(v.id), hecho: fase === "completada" });
  }
  mapa3d.paradas(lugaresDe(v).map(aMundo), reales);
  mapa3d.muestra({ paso: motor.paso, error: motor.errorKey, pista, guia: pista, completo });
}

/* ---------- Texto e instrucciones ---------- */

function textoInstruccion() {
  const v = actual();
  const paso = motor.paso;

  if (fase === "ceremonia") return "¡Viaje completo!";
  if (fase === "capitulo") return "";
  if (fase === "completada") return completados().length < catalogo.length ? "Elegí otro viaje" : "¡Recorriste todos los viajes!";
  if (esDificil()) {
    if (motor.conPista()) return "El mapa te marca la parada";
    if (motor.errorKey !== null) return "Esa no es. Releé dónde queda y buscala de nuevo";
    return `Leé la pista y tocá la parada en el mapa: ${paso} de ${v.paradas.length}`;
  }
  if (paso === 0) return `Tocá el haz de luz y seguí el camino de ${personajeDelViaje(v).nombre}`;
  return `Seguí el camino: ${paso} de ${v.paradas.length} paradas`;
}

function personajeDelViaje(v) {
  return porId(v.personajeAsociado);
}

/* ---------- La placa de la parada ---------- */

function renderParadaActual() {
  const v = actual();
  let titulo = v.nombre, texto = "";
  if (fase === "completada" || fase === "ceremonia") texto = `Recorriste las ${v.paradas.length} paradas del viaje.`;
  if (v.paradas.length === 1 && texto) texto = "Llegaste hasta el final.";
  if (fase === "trazando") {
    const siguiente = v.paradas[motor.paso], ultima = v.paradas[ultimaParadaTocada];
    // En difícil la placa no cuenta la parada tocada: da la pista de la que sigue.
    if (esDificil()) { titulo = `Próxima: ${siguiente.nombre}`; texto = siguiente.ubicacionReferencia; }
    else if (ultima) { titulo = ultima.nombre; texto = ultima.contexto; }
    else texto = v.paradas.length === 1 ? "Un viaje de una sola parada, muy lejos." : `Un viaje de ${v.paradas.length} paradas.`;
  }
  const placa = document.getElementById("mapa-parada"), nombre = document.getElementById("mapa-parada-nombre");
  if (nombre.textContent === titulo && !placa.classList.contains("oculto")) return;
  nombre.textContent = titulo;
  document.getElementById("mapa-parada-texto").textContent = texto;
  placa.classList.remove("oculto", "llega");
  void placa.offsetWidth; // reinicia la entrada del texto
  placa.classList.add("llega");
}

/* ---------- Catálogo ---------- */

function renderCatalogo() {
  const hechos = completados();
  llenarCatalogo(document.getElementById("mapa-catalogo"), catalogo.map(v => fichaCatalogo({
    nombre: v.nombre, personaje: personajeDelViaje(v), activa: v.id === actual().id, hecha: hechos.includes(v.id), alElegir: () => elegir(v.id)
  })));
}

/* ---------- Hoja de capítulo revelado ----------
   Misma regla que El Cielo: si el capítulo todavía es borrador, la
   ceremonia se siente igual de especial pero sin mostrar el texto sin
   revisar (capituloListoParaMostrar, nucleo.js). */

function renderHoja() {
  const hoja = document.getElementById("mapa-hoja");
  if (fase !== "capitulo") { hoja.classList.add("oculto"); hoja.innerHTML = ""; return; }

  const v = actual();
  const personaje = porId(v.personajeAsociado);
  const capitulo = personaje && capitulosDe(personaje).find(x => x.id === v.capituloQueEnciende);
  if (!personaje || !capitulo) { hoja.classList.add("oculto"); return; }

  hojaCapitulo(hoja, {
    personaje,
    capitulo: capituloListoParaMostrar(capitulo, true) ? capitulo : null,
    seguir: "Seguir explorando", alSeguir: cerrarHoja
  });
}

/* ---------- Render general ---------- */

function render() {
  const v = actual();

  document.getElementById("mapa-contador").innerHTML = `${iconoUI("mapa")}${completados().length} de ${catalogo.length}`;
  document.getElementById("mapa-instruccion").textContent = textoInstruccion();
  document.getElementById("boton-reiniciar-mapa").classList.toggle("oculto", motor.paso === 0 || fase === "ceremonia");

  renderParadaActual();
  renderCatalogo();
  renderMapa();
  renderHoja();
}

/* ---------- Arranque ---------- */

async function encender3d() {
  try {
    const { abrirMapa } = await import("./carta3d/mapa.js");
    const enMundo = (lon, lat) => {
      const escala = 100 / ((VISTA.lon1 - VISTA.lon0) * GRADOS);
      return [(lon - VISTA.lon0) * GRADOS * escala, mercatorY(lat) * escala];
    };
    const escena = await abrirMapa(document.getElementById("mapa-lienzo"), GEO_COSTAS, enMundo);
    escena.zona(() => {
      const r = document.getElementById("mapa-svg").getBoundingClientRect();
      return r.width ? [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height] : [innerWidth / 2, innerHeight / 2, innerWidth, innerHeight];
    });
    const sin3d = () => { mapa3d = null; document.body.classList.remove("con-lienzo"); if (catalogo.length) { encuadrar(false); render(); } };
    escena.alCortarse(sin3d);
    document.body.classList.add("con-lienzo");
    if (!catalogo.length) {
      // todavía no hay viajes: el mar Egeo, quieto, detrás del cartel
      const [x, y] = enMundo(23.5, 33.6);
      escena.camara({ x, y, k: 5 }, { x, y, k: 5 });
      return;
    }
    mapa3d = escena;
    encuadrar(false);
    render();
  } catch { /* sin 3D: queda el mapa SVG */ }
}

async function iniciar() {
  let publicados = [];
  try {
    await cargarPersonajes();
    const respuesta = await fetch("data/viajes.json");
    const todos = await respuesta.json();
    publicados = todos.filter(v => v.estado === "publicado");
  } catch (e) {
    document.getElementById("mapa-vacio-texto").textContent =
      "No pude cargar el mapa. Si abriste el archivo directo, probá servirlo con un servidor local (ver README).";
    document.getElementById("mapa-vacio").classList.remove("oculto");
    return;
  }

  cargarEstado();
  cargarAventuras();
  if (esDificil()) motor = crearMotorTrazado({ pistaPorDefecto: false, umbralErroresParaPista: 3, alCambiar: () => render() });

  // Igual que El Cielo: solo se ofrecen viajes de héroes que ya están en
  // la colección. El Mapa enciende capítulos adicionales, no es una vía
  // de descubrimiento.
  catalogo = publicados.filter(v => estaDesbloqueada(v.personajeAsociado));

  if (catalogo.length === 0) {
    document.getElementById("mapa-vacio").classList.remove("oculto");
    encender3d();
    return;
  }

  document.getElementById("mapa-area").classList.remove("oculto");
  document.getElementById("mapa-catalogo").classList.remove("oculto");
  montarDeslizador(document.getElementById("mapa-catalogo"));

  document.getElementById("boton-reiniciar-mapa").addEventListener("click", reiniciar);

  idx = 0;
  const parametros = new URLSearchParams(location.search);
  const pedido = parametros.get("viaje");
  if (pedido) {
    const i = catalogo.findIndex(v => v.id === pedido);
    if (i !== -1) idx = i;
  }
  const hecho = completados().includes(actual().id);
  if (hecho) motor.marcarCompleto(actual().paradas.length);
  ultimaParadaTocada = hecho ? actual().paradas.length - 1 : -1;
  fase = hecho ? "completada" : "trazando";

  // la placa ocupa su lugar antes de medir el mapa
  document.getElementById("mapa-parada").classList.remove("oculto");
  medirLienzo();
  encuadrar(false);
  render();
  encender3d();

  // Rotar el teléfono o abrir el teclado cambia la caja: se recalcula todo.
  let tempo = null;
  window.addEventListener("resize", () => {
    clearTimeout(tempo);
    tempo = setTimeout(() => { if (medirLienzo()) { encuadrar(false); render(); } }, 150);
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

iniciar();
