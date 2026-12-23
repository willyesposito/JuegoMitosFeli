/* El Viaje al Mictlán — cinco etapas, un papel para cada una. Se maneja al perro
   bermejo; quien viaja con él pisa donde él pisó. Cada etapa se juega distinto:
     montañas y lagartija   por turnos: nada se mueve hasta que se mueve el perro
     serpiente              se mira su ronda y después se cruza con la luz apagada
     viento                 correr de reparo en reparo entre una ráfaga y otra
     río                    nadar contra una corriente que no para
   Si algo los alcanza, se vuelve un poco atrás y se prueba de nuevo. El camino
   cambia cada vez que se juega.

   Tocar una casilla de al lado, deslizar el dedo o usar las flechas mueve al perro.
   Tocarlo a él, o el botón, es esperar. "Olfatear" muestra el próximo paso bueno.
   En Difícil no se marca dónde va a haber peligro en el turno que viene.
   Reglas: modulos/mictlan-reglas.js. Datos: data/mictlan.json. */

const $m = id => document.getElementById("mictlan-" + id);
let datosMictlan = null, etapa = 0, nivel = null, ahora = null, historia = [], mundo = null, quieto = true, puedeOlfatear = true, sigueA = null, tactoCamino = null;

const laEtapa = () => datosMictlan.etapas[etapa];
const segun = L => L[["facil", "normal", "dificil"].indexOf(dificultadActual())];
const avisaPeligro = () => dificultadActual() !== "dificil";

// los tiempos, en milisegundos, para Fácil, Normal y Difícil
const VIENTO = { calma: [2400, 1500, 1200], aviso: 1000, sopla: 1100, paso: .36, pasos: [3, 4, 4] };
const RIO = { empuja: [1300, 950, 720], paso: .26 };
const CADA_CUANTO_HAY_LUZ = [2, 4, 0];       // la serpiente a oscuras: un destello cada tantos pasos
let ronda = 0;                               // cambia al irse de un tablero: corta los relojes que queden
let oscuro = false, pendiente = null, apoyo = null, empujaA = 0;
const vivo = () => !!nivel.peligro.vivo;
async function pausa(ms) { do await new Promise(ok => setTimeout(ok, ms)); while (document.hidden); }

/* ---------- Dibujo del camino sin 3D ---------- */

function dibujarCamino() {
  if (mundo || !nivel) return;
  const Y = y => nivel.alto - 1 - y, t = ahora.t, q = nivel.peligro;
  const dano = oscuro ? new Set() : q.sopla ? MICTLAN.expuestas(nivel) : MICTLAN.peligros(nivel, t), luego = queAvisar();
  let s = "";
  for (let y = 0; y < nivel.alto; y++) for (let x = 0; x < nivel.ancho; x++) {
    const c = [x, y].join(), lleva = MICTLAN.corriente(nivel, y);
    if (nivel.piedra(x, y)) { s += `<path class="piedra" d="M${x + .1} ${Y(y) + .9}L${x + .2} ${Y(y) + .25}L${x + .6} ${Y(y) + .08}L${x + .9} ${Y(y) + .9}Z"/>`; continue; }
    const tipo = dano.has(c) ? "dano" : c === nivel.meta.join() ? "meta" : lleva ? "agua" : "piso";
    s += `<rect class="${tipo}" x="${x + .04}" y="${Y(y) + .04}" width=".92" height=".92" rx=".12"/>`;
    if (luego.has(c)) s += `<rect class="avisa" x="${x + .13}" y="${Y(y) + .13}" width=".74" height=".74" rx=".1"/>`;
    if (lleva) s += `<path class="flecha" d="M${x + .5 - lleva * .16} ${Y(y) + .3}l${lleva * .3} .2l${-lleva * .3} .2"/>`;
  }
  if (sigueA) s += `<rect class="huella" x="${sigueA[0] + .06}" y="${Y(sigueA[1]) + .06}" width=".88" height=".88" rx=".12"/>`;
  if (ahora.v) s += `<circle class="viajero" cx="${ahora.v[0] + .5}" cy="${Y(ahora.v[1]) + .5}" r=".27"/>`;
  const [x, y] = [ahora.p[0], Y(ahora.p[1])];
  s += `<path class="perro" d="M${x + .24} ${y + .2}L${x + .4} ${y + .34}H${x + .6}L${x + .76} ${y + .2}L${x + .78} ${y + .5}Q${x + .72} ${y + .74} ${x + .5} ${y + .84}Q${x + .28} ${y + .74} ${x + .22} ${y + .5}Z"/>`;
  $m("svg").setAttribute("viewBox", `-.1 -.1 ${nivel.ancho + .2} ${nivel.alto + .2}`);
  $m("svg").innerHTML = s;
}
function casillaDelToque(px, py) {
  if (mundo) return mundo.casilla(px, py);
  const q = new DOMPoint(px, py).matrixTransform($m("svg").getScreenCTM().inverse());
  return { x: q.x - .5, y: nivel.alto - .5 - q.y };
}

/* ---------- Un turno ---------- */

function queAvisar() {
  const q = nivel.peligro;
  if (vivo()) return q.aviso && !q.sopla ? MICTLAN.expuestas(nivel) : new Set();
  return avisaPeligro() && !oscuro ? MICTLAN.peligros(nivel, ahora.t + 1) : new Set();
}

// en la serpiente, a oscuras salvo algún destello
function ponerLuz(si) {
  oscuro = !si;
  mundo?.oscuro(oscuro);
  $m("svg").classList.toggle("oscuro", oscuro);
}

function mostrarTurno() {
  if (mundo) mundo.marcas({
    peligro: queAvisar(),
    vecinas: MICTLAN.RUMBOS.map(([dx, dy]) => [ahora.p[0] + dx, ahora.p[1] + dy]).filter(c => nivel.pisable(...c)),
    huella: sigueA
  });
  dibujarCamino();
  $m("deshacer").disabled = !historia.length;
}

async function mover(rumbo) {
  // con el reloj andando, un toque en medio de un paso queda para el siguiente
  if (quieto) { if (vivo()) pendiente = rumbo; return; }
  if (vivo() && rumbo === null) return;
  const r = MICTLAN.paso(nivel, ahora, rumbo);
  if (!r) { if (mundo) mundo.niega(rumbo); vibrar(15); return; }
  quieto = true;
  if (!vivo() || r.e.p.join() === sigueA?.join()) sigueA = null;
  const antes = ahora;
  if (!vivo()) historia.push(antes);
  ahora = r.e;
  if (vivo()) r.dura = nivel.peligro.tipo === "rio" ? RIO.paso : VIENTO.paso;
  sonarGolpe(rumbo === null ? 300 : 620, .12, .16);
  if (mundo) await mundo.avanza(antes, r); else { mostrarTurno(); if (vivo()) await pausa(r.dura * 1000); }
  if (r.choque) {
    sonarGolpe({ montanas: 170, serpiente: 420, lagartija: 700, viento: 1500, rio: 520 }[nivel.peligro.tipo], .7, .5);
    vibrar(50);
    if (oscuro) { ponerLuz(true); mostrarTurno(); }
    guia(laEtapa().golpe + " Se vuelve un paso atrás.");
    if (mundo) await mundo.golpe(r); else await pausaConToque(900);
    ahora = historia.pop();
    if (mundo) await mundo.vuelve(ahora);
    if (nivel.peligro.tipo === "serpiente") ponerLuz(false);
    quieto = false;
    mostrarTurno();
    return;
  }
  if (r.llego) return llegar();
  if (nivel.peligro.tipo === "serpiente") { const c = segun(CADA_CUANTO_HAY_LUZ); ponerLuz(!!c && historia.length % c === 0); }
  // al cambiar de fila en el río, la corriente tarda un tiempo entero en agarrarlos
  if (rumbo === 0 || rumbo === 2) empujaA = performance.now() + segun(RIO.empuja);
  soltar();
}
// termina un movimiento: si quedó un toque esperando, sigue con ese
function soltar() {
  quieto = false;
  mostrarTurno();
  const m = pendiente;
  pendiente = null;
  if (m !== null) mover(m);
}

/* ---------- Las tres etapas que no van por turnos ---------- */

// la serpiente da una ronda entera con la luz prendida
async function mirarRonda() {
  const yo = ronda;
  quieto = true;
  guia(laEtapa().mirar);
  const vueltas = Math.max(...nivel.peligro.serpientes.map(s => s.ronda.length));
  for (let i = 0; i < vueltas; i++) {
    ahora = { ...ahora, t: ahora.t + 1 };
    if (mundo) await mundo.ronda(ahora.t); else { dibujarCamino(); await pausa(330); }
    if (yo !== ronda) return;
  }
  sonarGolpe(200, .6, .4);
  ponerLuz(false);
  quieto = false;
  guia("Se apagó la luz. " + laEtapa().guia);
  mostrarTurno();
}

// se los lleva el viento o la corriente: vuelven al último lugar firme
async function volverAlApoyo(tono, r) {
  quieto = true; pendiente = null;
  sonarGolpe(tono, .7, .5); vibrar(50);
  guia(laEtapa().golpe);
  if (mundo) await mundo.golpe(r); else await pausa(700);
  ahora = apoyo;
  if (mundo) await mundo.vuelve(ahora);
}

async function rafagas() {
  const yo = ronda, q = nivel.peligro;
  apoyo = ahora;
  while (true) {
    await pausa(segun(VIENTO.calma));
    if (yo !== ronda) return;
    q.aviso = true; mostrarTurno(); sonarGolpe(900, .8, .2);
    await pausa(VIENTO.aviso);
    while (quieto && yo === ronda) await pausa(30);
    if (yo !== ronda) return;
    quieto = true; q.sopla = q.lado;
    sonarGolpe(1500, 1, .45);
    mundo?.turno(ahora.t); mostrarTurno();
    if (MICTLAN.aSalvo(nivel, ahora)) { apoyo = ahora; await pausa(VIENTO.sopla); }
    else { await pausa(250); await volverAlApoyo(1100, null); }
    if (yo !== ronda) return;
    q.sopla = 0; q.aviso = false; pendiente = null;
    mundo?.turno(ahora.t);
    soltar();
  }
}

async function corriente() {
  const yo = ronda;
  apoyo = ahora; empujaA = performance.now() + segun(RIO.empuja);
  while (true) {
    await pausa(40);
    if (yo !== ronda) return;
    if (quieto || performance.now() < empujaA) continue;
    empujaA = performance.now() + segun(RIO.empuja);
    const r = MICTLAN.arrastre(nivel, ahora), antes = ahora;
    // en la orilla, en un paso entre piedras o contra una piedra se descansa
    if (!r) { apoyo = ahora; continue; }
    quieto = true; ahora = r.e; r.dura = RIO.paso;
    sonarGolpe(520, .25, .14);
    if (mundo) await mundo.avanza(antes, r); else { mostrarTurno(); await pausa(200); }
    if (r.choque) { await volverAlApoyo(520, r); empujaA = performance.now() + segun(RIO.empuja); }
    if (yo !== ronda) return;
    soltar();
  }
}

async function deshacer() {
  if (quieto || !historia.length) return;
  quieto = true; sigueA = null;
  ahora = historia.pop();
  if (mundo) await mundo.vuelve(ahora);
  quieto = false;
  mostrarTurno();
}

// una vez por tablero, para que la ayuda no haga el camino entero
async function olfatear() {
  if (quieto || !puedeOlfatear) return;
  puedeOlfatear = false;
  $m("olfatear").disabled = true;
  if (vivo()) {
    sonar("dosNotas");
    const q = nivel.peligro;
    sigueA = q.tipo === "rio" ? q.pasos.find(c => c[1] > ahora.p[1]) ?? nivel.meta : (MICTLAN.reparos(nivel, ahora, 8)?.[0].p ?? nivel.meta);
    guia("El perro olfatea y señala adónde ir.");
    mostrarTurno();
    return;
  }
  let c = MICTLAN.camino(nivel, ahora), pasos = 0;
  // si desde acá ya no hay salida, retrocede hasta donde la hubo
  while (!c && historia.length) { ahora = historia.pop(); pasos++; c = MICTLAN.camino(nivel, ahora); }
  if (pasos) { quieto = true; avisar("El perro volvió sobre sus pasos: por ahí no había salida", "perro"); if (mundo) await mundo.vuelve(ahora); quieto = false; }
  sonar("dosNotas");
  const m = c[0];
  sigueA = m === null ? ahora.p : [ahora.p[0] + MICTLAN.RUMBOS[m][0], ahora.p[1] + MICTLAN.RUMBOS[m][1]];
  guia(m === null ? "El perro se queda quieto: conviene esperar." : "El perro olfatea y señala el camino.");
  mostrarTurno();
}

// el mismo tablero desde la partida; Olfatear sigue valiendo una sola vez
function deCero() {
  if (quieto) return;
  ronda++; pendiente = null; sigueA = null; historia = [];
  if (vivo()) { nivel.peligro.sopla = 0; nivel.peligro.aviso = false; }
  ahora = MICTLAN.inicio(nivel);
  if (mundo) mundo.nivel(nivel, ahora);
  ponerLuz(true);
  quieto = true;
  jugar();
}

/* ---------- Etapas ---------- */

function guia(texto) { $m("guia").textContent = texto; }

function contar() {
  const n = datosMictlan.etapas.length;
  $m("cuenta").innerHTML = `${iconoUI("mictlan")}${etapa + 1}/${n}`;
  $m("cuenta").setAttribute("aria-label", `Etapa ${etapa + 1} de ${n}`);
}
function placaMictlan(html, alTocar) {
  $m("placa").classList.toggle("oculto", !html);
  $m("acciones").classList.toggle("oculto", !!html);
  if (!html) return;
  $m("placa").innerHTML = html;
  $m("placa").style.animation = "none"; $m("placa").getBoundingClientRect(); $m("placa").style.animation = "";
  $m("placa").querySelector("button").addEventListener("click", alTocar, { once: true });
}

function armarTablero() {
  ronda++; pendiente = null;
  nivel = MICTLAN.sortear(laEtapa(), segun([0, Math.floor(Math.random() * 2), 1]), segun(VIENTO.pasos));
  ahora = MICTLAN.inicio(nivel); historia = []; sigueA = null; puedeOlfatear = true;
  $m("olfatear").disabled = false;
  $m("acciones").classList.toggle("vivo", vivo());
  if (mundo) mundo.nivel(nivel, ahora);
  ponerLuz(true);
  mostrarTurno();
}

function empezarEtapa(i) {
  etapa = i; quieto = true;
  cerrarHoja($m("hoja"));
  contar(); armarTablero();
  guia(`Etapa ${i + 1} de ${datosMictlan.etapas.length}`);
  placaMictlan(`<p class="mictlan-papel">${laEtapa().papel}</p><h2>${laEtapa().titulo}</h2><p class="relato">${laEtapa().texto}</p><button class="boton boton--oro" type="button">Seguir el camino</button>`, () => { placaMictlan(""); jugar(); });
}
function jugar() {
  if (nivel.peligro.tipo === "serpiente") return mirarRonda();
  quieto = false; guia(laEtapa().guia); mostrarTurno();
  if (vivo()) (nivel.peligro.tipo === "rio" ? corriente : rafagas)();
}

async function llegar() {
  ronda++;
  ponerLuz(true);
  sonar("fanfarria");
  guia("¡Pasaron los dos!");
  if (mundo) { mundo.marcas({ peligro: new Set(), vecinas: [], huella: null }); await mundo.festeja(); } else { dibujarCamino(); await pausaConToque(1000); }
  completarAventura("mictlan", laEtapa().id);
  const ultima = etapa === datosMictlan.etapas.length - 1;
  placaMictlan(`<p class="mictlan-papel">Etapa ${etapa + 1} cumplida</p><p class="relato">${laEtapa().logro}</p>${avisoDeSobre()}<button class="boton boton--oro" type="button">${ultima ? "Llegar al final" : "Usar el próximo papel"}</button>`, ultima ? terminar : () => empezarEtapa(etapa + 1));
}

async function terminar() {
  const encendidos = completarAventura("mictlan", "final"); // antes del final animado, para no perderlo
  $m("placa").classList.add("oculto");
  guia("Mictlantecuhtli los estaba esperando.");
  sonar("fanfarria");
  if (mundo) {
    const saltar = () => mundo?.salta();
    setTimeout(() => addEventListener("pointerdown", saltar, { once: true }), 400);
    await mundo.final();
    removeEventListener("pointerdown", saltar);
  }
  hojaCuento($m("hoja"), {
    previo: "El noveno lugar", ...datosMictlan.final, encendidos, juego: "mictlan",
    botones: [{ texto: "Hacer el viaje otra vez", alTocar: () => { estado.mictlan.completos = ["final"]; guardarEstado(); empezarEtapa(0); } }]
  });
}

/* ---------- Toques ---------- */

function bajaDedo(e) { if (!quieto || vivo()) tactoCamino = { id: e.pointerId, x: e.clientX, y: e.clientY }; }
function subeDedo(e) {
  const d = tactoCamino;
  if (!d || e.pointerId !== d.id) return;
  tactoCamino = null;
  const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (Math.hypot(dx, dy) > 26) return mover(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
  const c = casillaDelToque(e.clientX, e.clientY), x = Math.round(c.x) - ahora.p[0], y = Math.round(c.y) - ahora.p[1];
  if (!x && !y) return mover(null);
  // un toque lejos del perro es un paso en esa dirección, si no hay dudas de cuál
  if (Math.abs(x) !== Math.abs(y)) mover(Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : (y > 0 ? 0 : 2));
}

async function iniciar() {
  try {
    datosMictlan = await (await fetch("data/mictlan.json")).json();
  } catch (e) {
    guia("No pude cargar el camino. Probá de nuevo con conexión.");
    return;
  }
  await prepararAventura("mictlan");
  $m("camino").addEventListener("pointerdown", bajaDedo);
  addEventListener("pointerup", subeDedo);
  addEventListener("pointercancel", () => { tactoCamino = null; });
  addEventListener("keydown", e => {
    const m = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key];
    if (m !== undefined && (!quieto || vivo())) { e.preventDefault(); mover(m); }
  });
  $m("esperar").addEventListener("click", () => mover(null));
  $m("olfatear").addEventListener("click", olfatear);
  $m("deshacer").addEventListener("click", deshacer);
  $m("cero").addEventListener("click", deCero);
  const hechas = progresoAventura("mictlan"), sigue = datosMictlan.etapas.findIndex(e => !hechas.includes(e.id));
  empezarEtapa(Math.max(0, sigue));
  mundo = await abrirEscena($m("lienzo"), async l => (await import("./carta3d/mictlan.js")).abrirMictlan(l, MICTLAN), () => { mundo = null; dibujarCamino(); });
  if (!mundo) return;
  const caja = () => { const r = $m("camino").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, ancho: r.width, alto: r.height }; };
  mundo.zona(caja);
  new ResizeObserver(() => mundo && mundo.zona(caja)).observe($m("camino"));
  mundo.nivel(nivel, ahora);
  mundo.oscuro(oscuro);
  mostrarTurno();
}

iniciar();
