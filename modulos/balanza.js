/* La Balanza de Maat — se lee la vida de alguien de un cuento egipcio y después se
   juzga lo que dice ante los jueces. Cada caso trae tres frases, sorteadas entre las
   que hay, y se juega distinto según su `tipo`:
     frases     decidir si cada una es verdad o le pesa
     pruebas    tocar en el cuento la parte que muestra que miente
     hermanos   escuchar a los dos y descubrir cuál se contradice
   Las mentiras caen como piedras en el corazón. Lo que se repara deja de pesar.

   Errar no saca nada: la balanza se sacude, el juego dice qué parte releer y la
   frase vuelve más tarde. En partida Difícil no se puede releer hasta errar.
   Textos: data/balanza.json. Escena: modulos/carta3d/balanza.js. */

const $b = id => document.getElementById("balanza-" + id);
let datosBalanza = null, caso = null, cola = [], piedras = 0, sala = null, ocupada = false, puedeReleer = true;

const esDificil = () => dificultadActual() === "dificil";
const FRASES = 3;
const textoVida = v => v.replaceAll("|", " "); // la barra separa los trozos que se pueden tocar
const pluma = () => iconoUI("pluma"), piedra = () => iconoUI("piedra");

const pesado = c => progresoAventura("balanza").includes(c.id);

function guia(texto) { $b("guia").textContent = texto; }

function dibujarBalanza() {
  if (sala) return;
  const a = Math.min(18, piedras * 5), r = a * Math.PI / 180, x = Math.cos(r) * 74, y = Math.sin(r) * 74;
  $b("cruz").setAttribute("transform", `rotate(${-a} 0 -60)`);
  $b("izq").setAttribute("transform", `translate(${-x} ${-60 + y})`);
  $b("der").setAttribute("transform", `translate(${x} ${-60 - y})`);
  $b("piedras").innerHTML = Array.from({ length: piedras }, (_, i) => `<circle cx="${[-18, 18, -12, 13, 0, -22][i]}" cy="${[52, 51, 43, 42, 60, 44][i]}" r="6"/>`).join("");
}

function placa(html) { $b("placa").innerHTML = html; return $b("placa"); }

function verCatalogo() {
  llenarCatalogo($b("catalogo"), datosBalanza.casos.map(c => fichaCatalogo({
    nombre: c.nombre, dibujo: iconoUI("balanza"), activa: c === caso,
    hecha: pesado(c), alElegir: () => { if (!ocupada) empezar(c); }
  })));
  $b("cuenta").innerHTML = `${iconoUI("balanza")}${datosBalanza.casos.filter(pesado).length}/${datosBalanza.casos.length}`;
}

// tres frases; si son de verdad o mentira, que haya de las dos
function sortear(c) {
  let r;
  do r = mezclar([...c.frases]).slice(0, FRASES); while (c.tipo === "frases" && new Set(r.map(f => f.verdad)).size < 2);
  return r;
}

/* ---------- La vida, de a una hoja de papiro ---------- */

function empezar(c) {
  caso = c; cola = sortear(c); piedras = 0; puedeReleer = !esDificil();
  cerrarHoja($b("hoja"));
  if (sala) sala.vacia();
  dibujarBalanza(); verCatalogo(); contar(0);
}

function contar(i) {
  guia(i ? "Prestá atención: después va a hablar ante los jueces." : `Primero, la historia de ${caso.quien}.`);
  const ultima = i === caso.vida.length - 1;
  const p = placa(`<p class="relato">${textoVida(caso.vida[i])}</p>
    <div class="progreso" aria-hidden="true">${caso.vida.map((_, j) => `<i class="${j <= i ? "lleno" : ""}"></i>`).join("")}</div>
    <button class="boton boton--oro" type="button">${ultima ? "Pesar su corazón" : "Seguir leyendo"}</button>`);
  p.querySelector("button").addEventListener("click", () => ultima ? preguntarFrase() : contar(i + 1));
}

function releer() {
  abrirVentana(`<h2>${caso.nombre}</h2><i class="greca" aria-hidden="true"></i>
    <div class="balanza-vida" tabindex="0">${caso.vida.map(v => `<p class="relato">${textoVida(v)}</p>`).join("")}</div>
    <form method="dialog" class="botones"><button class="boton boton--oro">Volver a la balanza</button></form>`, () => {});
}

/* ---------- Las frases ---------- */

const preguntarFrase = () => ({ frases: preguntarVerdad, pruebas: pedirPrueba, hermanos: oirHermanos })[caso.tipo](cola[0]);
const avanceFrases = () => {
  const hechas = FRASES - cola.length;
  return `<div class="progreso" role="img" aria-label="${hechas} de ${FRASES} frases pesadas">${Array.from({ length: FRASES }, (_, i) => `<i class="${i < hechas ? "lleno" : ""}"></i>`).join("")}</div>`;
};
const botonReleer = () => puedeReleer ? `<button class="boton boton--llano" type="button" data-releer>Releer su historia</button>` : "";

function preguntarVerdad(f) {
  guia("¿Es verdad, o le pesa en el corazón?");
  const p = placa(`<p class="balanza-quien">${caso.quien} dice:</p>
    <p class="balanza-frase">«${f.dice}»</p>
    <div class="balanza-opciones">
      <button class="boton" type="button" data-v="1">${pluma()}Es verdad</button>
      <button class="boton" type="button" data-v="0">${piedra()}Le pesa</button>
    </div>
    ${botonReleer()}${avanceFrases()}`);
  p.querySelectorAll("[data-v]").forEach(b => b.addEventListener("click", () => contestar(f, (b.dataset.v === "1") === f.verdad)));
  p.querySelector("[data-releer]")?.addEventListener("click", releer);
}

// en Fácil se muestra solo la hoja donde está la prueba
function pedirPrueba(f) {
  const prueba = t => f.prueba.some(p => t.includes(p));
  const hojas = dificultadActual() === "facil" ? caso.vida.filter(prueba).slice(0, 1) : caso.vida;
  guia("Miente. Tocá en su historia la parte que lo prueba.");
  const p = placa(`<p class="balanza-quien">${caso.quien} dice:</p>
    <p class="balanza-frase">«${f.dice}»</p>
    <div class="balanza-trozos">${hojas.map(h => `<p>${h.split("|").map(t => `<button type="button" data-ok="${prueba(t) ? 1 : 0}">${t}</button>`).join(" ")}</p>`).join("")}</div>${avanceFrases()}`);
  p.querySelectorAll("[data-ok]").forEach(b => b.addEventListener("click", () => contestar(f, b.dataset.ok === "1")));
}

// hablan sin decir el nombre, y cada vez arranca cualquiera de los dos
function oirHermanos(f) {
  guia("Uno de los dos se contradice. ¿Cuál es?");
  const p = placa(`<p class="balanza-quien">${f.tema}</p>
    <div class="balanza-hermanos">${mezclar(["mentira", "verdad"]).map((q, i) => `<button class="boton" type="button" data-q="${q}"><b>${i ? "El otro hermano" : "Un hermano"}</b><span>«${f[q]}»</span></button>`).join("")}</div>
    ${botonReleer()}${avanceFrases()}`);
  p.querySelectorAll("[data-q]").forEach(b => b.addEventListener("click", () => contestar(f, b.dataset.q === "mentira")));
  p.querySelector("[data-releer]")?.addEventListener("click", releer);
}

async function contestar(f, bien) {
  if (ocupada) return;
  if (!bien) return errar(f);
  ocupada = true;
  $b("placa").querySelectorAll("button").forEach(b => { b.disabled = true; });
  cola.shift();
  const alCaer = () => { sonarGolpe(260, .5, .5); vibrar(30); };
  const pesa = caso.tipo !== "frases" || !f.verdad;
  if (pesa) {
    piedras++;
    if (sala) await sala.pesa(alCaer); else alCaer();
  } else {
    if (sala) await sala.verdad();
    sonar("correcto");
  }
  dibujarBalanza();
  ocupada = false;
  const sigue = cola.length ? preguntarFrase : caso.repara ? reparar : terminar;
  mostrarLuego({ frases: pesa ? "Le pesa" : "Es verdad", pruebas: "Esa es la prueba", hermanos: "Se contradice" }[caso.tipo], pesa ? "pesa" : "verdad", f.luego,
    cola.length ? "Seguir" : caso.repara ? "Escuchar lo que reparó" : "Mirar la balanza", sigue);
}

// lo que se arregla deja de pesar: dos piedras menos
async function reparar() {
  ocupada = true;
  guia("Lo que se repara deja de pesar.");
  placa(`<p class="balanza-fallo verdad">${pluma()}Verdad, y repara</p><p class="balanza-luego">${caso.repara}</p><button class="boton boton--oro" type="button">Mirar la balanza</button>`)
    .querySelector("button").addEventListener("click", () => { if (!ocupada) terminar(); });
  for (let i = 0; i < 2; i++) { piedras = Math.max(0, piedras - 1); if (sala) await sala.alivia(); sonar("arpegio"); dibujarBalanza(); }
  ocupada = false;
}

function errar(f) {
  if (cola.length > 1) { cola.shift(); cola.push(f); }
  if (sala) sala.duda();
  sonar("error"); vibrar(20);
  puedeReleer = true;
  mostrarLuego("La balanza se sacude", "no", f.pista || "Volvé a leer con cuidado. A veces una frase verdadera es la que menos conviene decir.",
    cola.length > 1 ? "Probar con otra" : "Probar de nuevo", preguntarFrase, true);
}

function mostrarLuego(titulo, clase, texto, boton, seguir, conReleer) {
  guia({ verdad: "No pesa nada.", pesa: "Cayó una piedra en el corazón.", no: "Esa frase va a volver." }[clase]);
  const p = placa(`<p class="balanza-fallo ${clase}">${{ verdad: pluma(), pesa: piedra(), no: iconoUI("pista") }[clase]}${titulo}</p>
    <p class="balanza-luego">${texto}</p>
    <button class="boton boton--oro" type="button">${boton}</button>
    ${conReleer ? `<button class="boton boton--llano" type="button">Releer su historia</button>` : ""}`);
  const [a, b] = p.querySelectorAll("button");
  a.addEventListener("click", seguir);
  b?.addEventListener("click", releer);
  a.focus({ preventScroll: true });
}

/* ---------- El resultado y el final de la historia ---------- */

async function terminar() {
  ocupada = true;
  placa(`<p class="balanza-frase">${piedras === 0 ? "El corazón y la pluma quedaron parejos."
    : piedras === 1 ? "Quedó una sola piedra: casi parejos."
      : "El corazón pesa más que la pluma."}</p><p class="balanza-luego">Thot ya lo anotó.</p>`);
  guia("Mirá la balanza.");
  if (sala) sala.luz(true);
  sonar("fanfarria");
  const primeraVez = !pesado(caso);
  const encendidos = completarAventura("balanza", caso.id);
  await pausaConToque(2600);
  ocupada = false;
  verCatalogo();
  const falta = datosBalanza.casos.find(c => !pesado(c));
  const otra = falta ? { texto: `Seguir con ${falta.nombre}`, alTocar: () => empezar(falta) } : null;
  hojaCuento($b("hoja"), {
    previo: "Cómo sigue la historia", ...caso.final, encendidos, juego: "balanza",
    botones: otra ? [otra, { texto: "Volver a pesar este corazón", alTocar: () => empezar(caso) }]
      : [{ texto: primeraVez ? "Entrar a la séptima sala" : "Leer «Los dos entierros»", alTocar: cierre }, { texto: "Volver a pesar este corazón", alTocar: () => empezar(caso) }]
  });
}

function cierre() {
  hojaCuento($b("hoja"), {
    previo: "Pesaste todos los corazones", ...datosBalanza.cierre,
    botones: [{ texto: "Volver a la balanza", alTocar: () => empezar(caso) }]
  });
}

async function iniciar() {
  try {
    datosBalanza = await (await fetch("data/balanza.json")).json();
  } catch (e) {
    placa(`<p class="balanza-luego">No pude abrir la sala. Probá de nuevo con conexión.</p>`);
    return;
  }
  await prepararAventura("balanza");
  $b("cero").addEventListener("click", () => { if (!ocupada) empezar(caso); });
  montarEscena();
  empezar(datosBalanza.casos.find(c => !pesado(c)) || datosBalanza.casos[0]);
}

async function montarEscena() {
  sala = await abrirEscena($b("lienzo"), async l => (await import("./carta3d/balanza.js")).abrirSala(l), () => { sala = null; dibujarBalanza(); });
  if (!sala) { dibujarBalanza(); return; }
  const caja = () => { const r = $b("sala").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, ancho: Math.min(innerWidth, r.width), alto: r.height }; };
  sala.zona(caja);
  new ResizeObserver(() => sala && sala.zona(caja)).observe($b("sala"));
  // si ya había piedras cuando terminó de cargar, aparecen
  for (let i = 0; i < piedras; i++) sala.pesa();
}

iniciar();
