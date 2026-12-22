/* La Balanza de Maat — se lee la vida de alguien de un cuento egipcio y después se
   escuchan sus frases ante los jueces. Las que son verdad no pesan; las otras caen
   como piedras en el corazón. Lo que se repara deja de pesar.

   Errar no saca nada: la balanza se sacude, el juego dice qué parte releer y la
   frase vuelve más tarde. En partida Difícil no se puede releer hasta errar.
   Textos: data/balanza.json. Escena: modulos/carta3d/balanza.js. */

const $b = id => document.getElementById("balanza-" + id);
let datosBalanza = null, caso = null, cola = [], piedras = 0, sala = null, ocupada = false, puedeReleer = true;

const esDificil = () => dificultadActual() === "dificil";
const pluma = () => iconoUI("pluma"), piedra = () => iconoUI("piedra");

// cada caso se abre con su carta, como los mitos de Ordená
const casosAbiertos = () => datosBalanza.casos.filter(c => aventuraAbierta("balanza", c.id));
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
  llenarCatalogo($b("catalogo"), casosAbiertos().map(c => fichaCatalogo({
    nombre: c.nombre, dibujo: iconoUI("balanza"), activa: c === caso,
    hecha: pesado(c), alElegir: () => { if (!ocupada) empezar(c); }
  })));
  $b("cuenta").innerHTML = `${iconoUI("balanza")}${casosAbiertos().filter(pesado).length}/${casosAbiertos().length}`;
}

/* ---------- La vida, de a una hoja de papiro ---------- */

function empezar(c) {
  caso = c; cola = [...c.frases]; piedras = 0; puedeReleer = !esDificil();
  cerrarHoja($b("hoja"));
  if (sala) sala.vacia();
  dibujarBalanza(); verCatalogo(); contar(0);
}

function contar(i) {
  guia(i ? "Prestá atención: después va a hablar ante los jueces." : `Primero, la historia de ${caso.quien}.`);
  const ultima = i === caso.vida.length - 1;
  const p = placa(`<p class="relato">${caso.vida[i]}</p>
    <div class="progreso" aria-hidden="true">${caso.vida.map((_, j) => `<i class="${j <= i ? "lleno" : ""}"></i>`).join("")}</div>
    <button class="boton boton--oro" type="button">${ultima ? "Pesar su corazón" : "Seguir leyendo"}</button>`);
  p.querySelector("button").addEventListener("click", () => ultima ? preguntarFrase() : contar(i + 1));
}

function releer() {
  abrirVentana(`<h2>${caso.nombre}</h2><i class="greca" aria-hidden="true"></i>
    <div class="balanza-vida" tabindex="0">${caso.vida.map(v => `<p class="relato">${v}</p>`).join("")}</div>
    <form method="dialog" class="botones"><button class="boton boton--oro">Volver a la balanza</button></form>`, () => {});
}

/* ---------- Las frases ---------- */

function preguntarFrase() {
  const f = cola[0], hechas = caso.frases.length - cola.length;
  guia("¿Es verdad, o le pesa en el corazón?");
  const p = placa(`<p class="balanza-quien">${caso.quien} dice:</p>
    <p class="balanza-frase">«${f.dice}»</p>
    <div class="balanza-opciones">
      <button class="boton" type="button" data-v="1">${pluma()}Es verdad</button>
      <button class="boton" type="button" data-v="0">${piedra()}Le pesa</button>
    </div>
    ${puedeReleer ? `<button class="boton boton--llano" type="button" data-releer>Releer su historia</button>` : ""}
    <div class="progreso" role="img" aria-label="${hechas} de ${caso.frases.length} frases pesadas">${caso.frases.map((_, i) => `<i class="${i < hechas ? "lleno" : ""}"></i>`).join("")}</div>`);
  p.querySelectorAll("[data-v]").forEach(b => b.addEventListener("click", () => contestar(f, b.dataset.v === "1")));
  p.querySelector("[data-releer]")?.addEventListener("click", releer);
}

async function contestar(f, dijoVerdad) {
  if (ocupada) return;
  if (dijoVerdad !== f.verdad) return errar(f);
  ocupada = true;
  $b("placa").querySelectorAll("button").forEach(b => { b.disabled = true; });
  cola.shift();
  const alCaer = () => { sonarGolpe(260, .5, .5); vibrar(30); };
  if (!f.verdad) {
    piedras++;
    if (sala) await sala.pesa(alCaer); else alCaer();
  } else if (f.repara) {
    piedras = Math.max(0, piedras - 1);
    if (sala) await sala.alivia();
    sonar("arpegio");
  } else {
    if (sala) await sala.verdad();
    sonar("correcto");
  }
  dibujarBalanza();
  ocupada = false;
  mostrarLuego(f.verdad ? (f.repara ? "Verdad, y repara" : "Es verdad") : "Le pesa", f.verdad ? "verdad" : "pesa", f.luego,
    cola.length ? "Otra frase" : "Mirar la balanza", cola.length ? preguntarFrase : terminar);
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
  const falta = casosAbiertos().find(c => !pesado(c));
  const otra = falta ? { texto: `Seguir con ${falta.nombre}`, alTocar: () => empezar(falta) }
    : datosBalanza.casos.every(pesado) ? null
      : { texto: "Buscar más cartas", alTocar: () => { location.href = "oraculo.html"; } };
  hojaCuento($b("hoja"), {
    previo: "Cómo sigue la historia", ...caso.final, encendidos,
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
  if (!await prepararAventura("balanza")) return;
  montarEscena();
  empezar(casosAbiertos().find(c => !pesado(c)) || casosAbiertos()[0]);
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
