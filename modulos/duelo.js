/* El Duelo de Cartas: el Sol contra la Luna, con las cartas que ya están descubiertas
   en la partida abierta. Se juega de a dos en la misma pantalla, o sola: entonces ella
   es el Sol y a la Luna la maneja el juego (modulos/duelo-luna.js). Las reglas están
   en modulos/duelo-reglas.js; acá va lo que se ve y se toca.

   Todo está a la vista: no hay que taparse ni pasarse el aparato. Al tocar un
   atributo, las doce cartas muestran su número. Si empatan, cada uno sigue una luz
   con el dedo (modulos/reliquias-gestos.js) y gana el que menos veces la pierde.
   Escena: modulos/carta3d/duelo.js. No hay reloj y nadie pierde cartas.
   El primer duelo que se termina da un sobre, gane quien gane. Con `?borrador` se
   prueba con todas las cartas y sin guardar nada (modulos/ensayo.js). */

const $d = id => document.getElementById("duelo-" + id);
const QUIEN = [{ nombre: "Sol", el: "el Sol", icono: "sol" }, { nombre: "Luna", el: "la Luna", icono: "luna" }];
// enfrentados, un 6 dado vuelta parece un 9: los dos llevan una raya abajo
const ponerNumero = (e, n) => { e.textContent = n; e.classList.toggle("seis-nueve", enfrentados && (n === 6 || n === 9)); };
const veces = n => n === 1 ? "1 vez" : `${n} veces`;
let mazo = [], duelo = null, escena = null, ocupado = false, turno = 0;
let arranca = 0, enfrentados = true;
let sola = true, asiento = 0, distraida = false, dijo = ""; // `dijo`: lo último que contó la Luna
const LUZ_SOLA = { facil: 3, normal: 2, dificil: 1 }; // cuántas veces se puede escapar la luz jugando sola
let gestos = [];

/* ---------- La mesa ---------- */

const dibujoDe = p => p.imagen ? `<img src="imagenes/mini/${p.id}.jpg" alt="" draggable="false">` : `<span class="naipe-dibujo" style="background:${fondoCarta(p.colorCarta)}">${svgIcono(p.icono)}</span>`;
const nombreAtributo = clave => ATRIBUTOS_DUELO.find(a => a.clave === clave).nombre;
const decir = (j, texto) => { const p = $d("lado-" + j).querySelector(".dice"); if (p.textContent !== texto) p.textContent = texto; };

function repartirEnMesa(manos) {
  manos.forEach((mano, j) => {
    $d("lado-" + j).querySelector(".mano").replaceChildren(...mano.map((p, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "naipe" + (p.nombre.length > 12 && p.nombre.includes(" ") ? " largo" : ""); b.dataset.id = p.id; b.style.setProperty("--i", i);
      b.innerHTML = `${dibujoDe(p)}<b class="naipe-numero"></b><span class="naipe-nombre">${p.nombre}</span>`;
      b.addEventListener("click", () => ponerCarta(j, p.id));
      return b;
    }));
  });
}

function verMesa() {
  const { atributo, turno: toca, puestas, abre, responde } = duelo;
  $d("cuenta").innerHTML = QUIEN.map((q, j) => `<span class="punto-${q.icono}">${iconoUI(q.icono)}${duelo.puntos[j]}</span>`).join("");
  $d("cuenta").setAttribute("aria-label", `El Sol tiene ${duelo.puntos[0]} y la Luna ${duelo.puntos[1]}`);

  $d("pruebas").replaceChildren(...ATRIBUTOS_DUELO.map(a => {
    const hecha = duelo.historia.find(h => h.atributo === a.clave), b = document.createElement("button");
    b.type = "button"; b.dataset.atributo = a.clave;
    b.className = "prueba" + (a.clave === atributo ? " activo" : "") + (hecha ? " hecha" : "");
    b.innerHTML = `${iconoUI(a.clave)}<span>${a.nombre}</span>${hecha ? `<i>${(hecha.gana === null ? [0, 1] : [hecha.gana]).map(j => iconoUI(QUIEN[j].icono, "de-" + QUIEN[j].icono)).join("")}</i>` : ""}`;
    b.disabled = !!hecha || !!puestas[responde] || ocupado || sola && abre === 1;
    b.setAttribute("aria-pressed", String(a.clave === atributo));
    if (hecha) b.setAttribute("aria-label", `${a.nombre}: ${hecha.gana === null ? "un punto para cada uno" : "lo ganó " + QUIEN[hecha.gana].el}`);
    b.addEventListener("click", () => { if (!ocupado && duelo.elegir(a.clave)) { sonar("estrella", ATRIBUTOS_DUELO.indexOf(a)); verMesa(); } });
    return b;
  }));

  [0, 1].forEach(j => {
    const lado = $d("lado-" + j), puede = duelo.puede(j) && !ocupado && !(sola && j === 1);
    lado.classList.toggle("toca", !ocupado && (toca === j || duelo.listo && j === responde));
    lado.querySelectorAll(".naipe").forEach(b => {
      const carta = duelo.manos[j].find(c => c.id === b.dataset.id), puesta = puestas[j]?.id === b.dataset.id;
      b.classList.toggle("usada", !carta); b.classList.toggle("puesta", puesta);
      b.disabled = !carta || !puede; ponerNumero(b.querySelector(".naipe-numero"), carta && atributo ? carta.atributos[atributo] : "");
    });
    const p = $d("puesto-" + j), carta = puestas[j];
    if (p.dataset.id !== (carta?.id || "")) { p.dataset.id = carta?.id || ""; p.innerHTML = carta ? dibujoDe(carta) + '<b class="naipe-numero"></b>' : iconoUI(QUIEN[j].icono); p.classList.toggle("lleno", !!carta); }
    if (carta) ponerNumero(p.querySelector("b"), carta.atributos[atributo]);
  });
  const lista = sola ? !!puestas[0] : duelo.listo; // sola, la Luna responde recién al tocar ¡Duelo!
  $d("chocar").disabled = !lista || ocupado;
  escena?.turno(toca ?? responde);
  if (ocupado || duelo.termino) return;

  if (sola) {
    if (abre === 1 && !atributo) return; // enseguida juega la Luna: abreLaLuna
    decir(0, puestas[0] ? "Podés cambiarla, o tocar ¡Duelo!" : abre === 1 ? `La Luna eligió ${nombreAtributo(atributo)}. Respondé con una carta` : !atributo ? "Te toca abrir: elegí un atributo" : `${nombreAtributo(atributo)}. Ahora poné tu carta`);
    return decir(1, dijo || "Soy la Luna. Te espero");
  }
  const yo = !atributo ? "Elegí un atributo: las cartas muestran su número" : !puestas[abre] ? `${nombreAtributo(atributo)}. Ahora poné tu carta` : !duelo.listo ? "Ya está. Podés cambiarla hasta que te respondan" : "Todo listo";
  const otro = !atributo ? `${QUIEN[abre].nombre} elige el atributo` : !puestas[abre] ? `Van por ${nombreAtributo(atributo).toLowerCase()}` : !duelo.listo ? "Te toca: respondé con una carta" : "Podés cambiarla, o tocar ¡Duelo!";
  decir(abre, yo); decir(responde, otro);
}

function ponerCarta(j, id) {
  if (ocupado || sola && j === 1 || !duelo.poner(j, id)) return;
  sonar("sello"); vibrar(10); verMesa(); escena?.prepara(j, duelo.puestas[j]); escena?.toca(j);
}

/* ---------- La Luna, cuando se juega sola ---------- */

const espera = ms => new Promise(ok => setTimeout(ok, ms));
function poneLaLuna() {
  const j = pensarLuna(duelo, dificultadActual()); distraida = j.distraida;
  if (duelo.abre === 1) duelo.elegir(j.atributo);
  duelo.poner(1, j.carta.id);
  sonar("sello"); escena?.prepara(1, j.carta); escena?.toca(1);
}
// si a la Luna le toca abrir, piensa un momento y juega
async function abreLaLuna() {
  if (!sola || duelo.termino || duelo.abre !== 1) return;
  const mio = turno; ocupado = true; verMesa();
  decir(0, "La Luna está pensando"); decir(1, dijo || "Empiezo yo");
  await espera(1300); if (mio !== turno) return;
  poneLaLuna(); ocupado = false; verMesa();
}

/* ---------- El choque ---------- */

async function chocar() {
  if (ocupado) return;
  if (sola && duelo.puestas[0] && !duelo.listo) {
    const este = turno; ocupado = true; poneLaLuna(); verMesa(); decir(0, `La Luna responde con ${duelo.puestas[1].nombre}`); decir(1, "");
    await espera(900); if (este !== turno) return; ocupado = false;
  }
  if (!duelo.listo) return;
  const mio = turno, gana = duelo.gana, valores = duelo.valores, [a, b] = duelo.puestas;
  ocupado = true; verMesa(); decir(0, ""); decir(1, "");
  $d("mesa").classList.add("chocando");
  const alGolpe = () => {
    if (mio !== turno) return;
    sonar("impacto"); sonarGolpe(240, .5, .35); vibrar(35);
    const c = $d("cifras"); c.classList.remove("oculto");
    [...c.children].forEach((n, j) => { n.className = gana === null ? "" : gana === j ? "mas" : "menos"; ponerNumero(n, valores[j]); });
  };
  const saltar = () => escena?.apura(); addEventListener("pointerdown", saltar);
  const vista = escena ? await escena.choca([a, b], gana, alGolpe) : false;
  removeEventListener("pointerdown", saltar);
  if (mio !== turno) return;
  if (!vista) { // sin 3D: chocan las cartas de la mesa
    $d("mesa").classList.add("plano"); await pausaConToque(420); if (mio !== turno) return;
    alGolpe(); [0, 1].forEach(j => $d("puesto-" + j).classList.toggle("pierde", gana === 1 - j));
  }
  if (gana === null) { decir(0, `Empate: ${a.nombre} y ${b.nombre} tienen ${valores[0]}`); decir(1, `Empate: ${a.nombre} y ${b.nombre} tienen ${valores[0]}`); }
  else {
    sonar("correcto");
    const q = duelo.puestas[gana], r = duelo.puestas[1 - gana];
    decir(gana, `¡Punto! ${q.nombre} le ganó a ${r.nombre}`); decir(1 - gana, `${q.nombre} tenía ${valores[gana]} y ${r.nombre}, ${valores[1 - gana]}`);
  }
  // la Luna cuenta por qué jugó esa carta, y hay más tiempo para leerlo
  if (sola) { dijo = cuentaLuna(duelo, distraida); decir(1, dijo); }
  await pausaConToque(sola ? 5200 : 2600); if (mio !== turno) return;
  $d("mesa").classList.remove("chocando", "plano"); $d("cifras").classList.add("oculto"); escena?.guarda();
  [0, 1].forEach(j => $d("puesto-" + j).classList.remove("pierde"));
  const luz = gana === null ? await desempatar(mio) : null; if (mio !== turno) return;
  duelo.cerrar(luz); ocupado = false; verMesa();
  if (duelo.termino) terminar(); else abreLaLuna();
}

/* ---------- El empate: una luz para cada uno ---------- */

const CAMINOS = ["circulo", "ocho", "onda", "rayo", "espiral"];
function soltarLuces() { gestos.forEach(g => g?.quitar()); gestos = []; $d("desempate").classList.add("oculto"); }

// sola: el punto es de ella si la luz se le escapa pocas veces; si no, uno para cada una
async function luzSola(mio, camino) {
  const puede = LUZ_SOLA[dificultadActual()], [perdidas] = await seguirLuces(camino, 0, `Seguí la luz con un dedo. Si se escapa ${veces(puede)} o menos, el punto es tuyo`);
  if (mio !== turno) return null;
  const bien = perdidas <= puede;
  $d("luz-0").querySelector("p").textContent = bien ? "¡Punto para vos! La cuidaste muy bien" : `Se escapó ${veces(perdidas)}: un punto para cada una`;
  sonar(bien ? "correcto" : "dosNotas"); await pausaConToque(2600);
  return bien ? 0 : null;
}

// si pierden la luz la misma cantidad de veces hay una segunda vuelta, y después un punto para cada uno
async function desempatar(mio) {
  const caminos = mezclar(CAMINOS);
  $d("desempate").classList.remove("oculto"); $d("mesa").classList.add("oculto");
  let gana = null;
  if (sola) { gana = await luzSola(mio, caminos[0]); if (mio !== turno) return null; }
  else for (let vuelta = 0; vuelta < 2 && gana === null; vuelta++) {
    const perdidas = await seguirLuces(caminos[vuelta], vuelta); if (mio !== turno) return null;
    if (perdidas[0] !== perdidas[1]) gana = perdidas[0] < perdidas[1] ? 0 : 1;
    [0, 1].forEach(j => { $d("luz-" + j).querySelector("p").textContent = gana === null ? vuelta ? "Igualados otra vez: un punto para cada uno" : "¡Igualados! Va otra vuelta" : gana === j ? "¡Punto para vos! La cuidaste mejor" : `Se te escapó ${veces(perdidas[j])}, y a ${QUIEN[1 - j].el}, ${perdidas[1 - j] ? veces(perdidas[1 - j]) : "ninguna"}`; });
    sonar(gana === null ? "dosNotas" : "correcto"); await pausaConToque(2600); if (mio !== turno) return null;
  }
  soltarLuces(); $d("mesa").classList.remove("oculto");
  return gana;
}

function seguirLuces(camino, vuelta, frase) {
  const van = sola ? [0] : [0, 1];
  return new Promise(listo => {
    const perdidas = [0, 0], hechas = [false, sola];
    gestos.forEach(g => g?.quitar());
    gestos = van.map(j => {
      const zona = $d("luz-" + j), p = zona.querySelector("p");
      zona.classList.remove("hecha");
      p.textContent = frase || (vuelta ? "Otra vuelta: seguí la luz con un dedo" : "Seguí la luz. Gana quien la pierda menos veces");
      return crearGesto({
        escena: zona, gesto: "seguir:" + camino, nivel: dificultadActual(), alGuiar() {},
        alPerder() { perdidas[j]++; vibrar(20); sonar("error"); p.textContent = `Se escapó ${veces(perdidas[j])}. Te espera ahí`; },
        alAvanzar(va) {
          if (va < 1 || hechas[j]) return;
          hechas[j] = true; gestos[j].quitar(); zona.classList.add("hecha"); sonar("sello");
          p.textContent = hechas[1 - j] ? "" : `Llegaste. Falta ${QUIEN[1 - j].el}`;
          if (hechas[0] && hechas[1]) listo(perdidas);
        }
      });
    });
  });
}
[0, 1].forEach(j => {
  const zona = $d("luz-" + j), va = f => e => { if (gestos[j] && !zona.classList.contains("hecha")) gestos[j][f](e); };
  zona.addEventListener("pointerdown", e => { e.preventDefault(); try { zona.setPointerCapture(e.pointerId); } catch (_) { /* el dedo ya se levantó */ } va("baja")(e); });
  zona.addEventListener("pointermove", va("mueve"));
  for (const x of ["pointerup", "pointercancel"]) zona.addEventListener(x, va("sube"));
  zona.addEventListener("contextmenu", e => e.preventDefault());
});

/* ---------- Principio y final ---------- */

function mostrarPlaca(html) {
  turno++; ocupado = false; soltarLuces(); escena?.guarda();
  $d("mesa").className = "mesa oculto"; $d("cifras").classList.add("oculto"); $d("cuenta").textContent = "";
  $d("placa").innerHTML = html; $d("placa").classList.remove("oculto"); $d("placa").scrollTop = 0;
}

const dilema = (id, titulo, opciones, elegida) => `<div class="duelo-eleccion"><h3 id="duelo-${id}-t">${titulo}</h3><div class="dilema" role="group" aria-labelledby="duelo-${id}-t" id="duelo-${id}">${opciones.map((o, i) => `<button type="button" class="${i === elegida ? "activo" : ""}" aria-pressed="${i === elegida}">${o}</button>`).join("")}</div></div>`;
function alElegir(id, f) {
  const B = [...$d(id).children];
  B.forEach((b, i) => b.addEventListener("click", () => { B.forEach(x => { x.classList.toggle("activo", x === b); x.setAttribute("aria-pressed", String(x === b)); }); f(i); }));
}

function presentar() {
  mostrarPlaca(`
    <h2>El Sol contra la Luna</h2><i class="greca" aria-hidden="true"></i>
    ${dilema("modo", "¿Cómo querés jugar?", ["Sola", "De a dos"], sola ? 0 : 1)}
    <p>Seis cartas de cada lado y seis atributos, que se usan una sola vez. Por turnos, uno elige el atributo y pone una carta, y el otro responde. Gana el número más alto. A veces conviene entregar una ronda y guardar la mejor.</p>
    <p class="solo-sola">Vos sos el Sol. Después de cada ronda, la Luna te cuenta por qué puso esa carta.</p>
    ${dilema("arranca", "¿Quién arranca?", QUIEN.map(q => iconoUI(q.icono) + q.nombre), arranca)}
    ${dilema("asiento", "¿Cómo están sentados?", ["Enfrentados", "Del mismo lado"], asiento)}
    <button class="boton boton--oro" type="button" id="duelo-repartir">Repartir</button>`);
  alElegir("arranca", i => { arranca = i; }); alElegir("asiento", i => { asiento = i; });
  const verModo = () => document.body.classList.toggle("sola", sola); verModo();
  alElegir("modo", i => { sola = !i; verModo(); });
  $d("repartir").addEventListener("click", empezar);
}

function empezar() {
  turno++; duelo = new Duelo(repartirDuelo(mazo), arranca); ocupado = false;
  dijo = ""; enfrentados = !sola && !asiento;
  $d("placa").classList.add("oculto"); $d("mesa").className = "mesa reparte";
  document.body.classList.toggle("enfrentados", enfrentados);
  repartirEnMesa(duelo.manos); verMesa(); sonar("arpegio"); abreLaLuna();
}

// cuenta el duelo en la partida; solo el primero da sobre
function anotarDuelo() {
  if (esEnsayo) return;
  const jugados = estado.duelo?.jugados || 0;
  estado.duelo = { jugados: jugados + 1 }; guardarEstado();
  ganarSobre(!jugados);
}

function terminar() {
  const { ganador: g, puntos, historia } = duelo;
  anotarDuelo();
  sonar("fanfarria"); arranca = 1 - arranca; // el próximo lo abre el otro
  mostrarPlaca(`
    <div class="duelo-gana">${(g === null ? [0, 1] : [g]).map(j => iconoUI(QUIEN[j].icono, "de-" + QUIEN[j].icono)).join("")}</div>
    <h2>${g === null ? "Empataron" : sola && !g ? "¡Le ganaste a la Luna!" : `Ganó ${QUIEN[g].el}`}${sola && g === 0 ? "" : ","} ${Math.max(...puntos)} a ${Math.min(...puntos)}</h2><i class="greca" aria-hidden="true"></i>
    <ul class="duelo-rondas">${historia.map(h => `<li>${iconoUI(h.atributo)}${[0, 1].map(j => `<span class="${h.gana === j || h.gana === null ? "gano de-" + QUIEN[j].icono : ""}">${h.puestas[j].nombre} <b>${h.valores[j]}</b></span>`).join("")}</li>`).join("")}</ul>
    ${avisoDeSobre()}
    <button class="boton boton--oro" type="button" id="duelo-otra">Jugar otra vez</button>
    <a class="boton" href="index.html">Volver al inicio</a>`);
  escena?.turno(g ?? 0); escena?.festeja();
  $d("otra").addEventListener("click", presentar);
}

function vacio(titulo, texto, enlace, boton) {
  $d("vacio").innerHTML = `${iconoUI("duelo")}<h2>${titulo}</h2><p>${texto}</p><a class="boton boton--oro" href="${enlace}">${boton}</a>`;
  $d("vacio").classList.remove("oculto");
}

async function iniciar() {
  if (!seMuestra(DUELO)) return vacio("El duelo todavía se está preparando", "Este juego va a estar listo pronto.", "index.html", "Volver al inicio");
  await cargarPersonajes().catch(() => {}); cargarEstado(); if (esEnsayo) prepararEnsayo();
  mazo = personajes.filter(p => estaDesbloqueada(p.id)); if (ENSAYO === "nueva") mazo = mazo.slice(0, 8);
  if (!repartirDuelo(mazo)) return vacio("Todavía faltan cartas", "Para repartir seis de cada lado hacen falta unas 14 cartas, y cada una que descubras se suma a la mesa.", "oraculo.html", "Ir al Oráculo");
  $d("chocar").addEventListener("click", chocar);
  $d("cero").addEventListener("click", async () => {
    const empezado = duelo.historia.length || duelo.puestas.some(Boolean);
    if (!empezado || await preguntar({ titulo: "¿Empezar de cero?", texto: "Se vuelven a repartir las cartas y los puntos de este duelo se borran.", si: "Empezar de cero", no: "Seguir jugando" })) presentar();
  });
  presentar();
  escena = await abrirEscena($d("lienzo"), async l => (await import("./carta3d/duelo.js")).abrirDuelo(l), () => { escena = null; });
  if (escena && duelo) escena.turno(duelo.turno ?? 0);
}
iniciar();
