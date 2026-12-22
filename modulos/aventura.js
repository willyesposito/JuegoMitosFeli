/* Mundo de Mitos — aventura.js: lo que comparten los minijuegos de las mitologías
   nuevas (La Balanza de Maat, El Puente de Rama y El Viaje al Mictlán).
   Va después de nucleo.js, iconos-ui.js y pantalla.js.

   prepararAventura(id)     carga personajes y perfil, y enciende y paga lo que faltaba
   progresoAventura(id)     lo ganado en ese juego, guardado en el perfil activo
   completarAventura(...)   guarda un tramo y devuelve los capítulos que encendió
   hojaCuento(hoja, {...})  la hoja con el final de un tramo: relato, ¿Por qué? y premios
   abrirEscena(...)         carga la escena 3D, o avisa que hay que seguir sin ella
   Sus textos viven en data/<juego>.json. Qué capítulo enciende cada tramo está en
   AVENTURAS, en nucleo.js. */

async function prepararAventura(id) {
  try { await cargarPersonajes(); } catch (e) { /* las cartas ganadas están en el perfil: alcanza para jugar */ }
  cargarEstado();
  reconciliarVinculos();
  cargarAventuras();
  progresoAventura(id);
  const debidos = pagarPartes(id);
  if (debidos) avisar(debidos === 1 ? "Ganaste un sobre por la parte que ya habías hecho" : `Ganaste ${debidos} sobres por las partes que ya habías hecho`, "sobre");
}

function progresoAventura(id) {
  if (!estado[id] || !Array.isArray(estado[id].completos)) estado[id] = { completos: [], pagados: [] };
  return estado[id].completos;
}
function completarAventura(id, tramo) {
  const hechos = progresoAventura(id);
  const nueva = !hechos.includes(tramo);
  if (nueva) hechos.push(tramo);
  const encendidos = cobrarAventuras();
  guardarEstado();
  // repetir da sobre solo si ya no queda ninguna aventura nueva, y por el recorrido entero, no por parte
  sobreRecienGanado = pagarPartes(id) > 0;
  if (!nueva && (id === "balanza" || tramo === "final")) ganarSobre(false);
  return encendidos;
}

const avisoDeSobre = () => sobreRecienGanado ? `<p class="hoja-tambien">Ganaste un sobre. <a href="oraculo.html">Abrirlo en el Oráculo</a></p>` : "";

/* `botones`: [{ texto, alTocar }]. El primero es el principal.
   `encendidos`: lo que devolvió completarAventura, para contarlo y poder ir a leerlo.
   `juego`: su id, para contar el héroe de regalo si ya lo terminó. */
function hojaCuento(hoja, { previo, titulo, texto, porque, encendidos = [], juego, botones }) {
  const regalo = juego && regaloDeAventura(juego);
  hoja.className = "hoja";
  hoja.setAttribute("role", "dialog");
  hoja.setAttribute("aria-label", titulo);
  hoja.innerHTML = `
    <div class="hoja-cabeza"><small>${previo}</small><h2>${titulo}</h2><i class="greca" aria-hidden="true"></i></div>
    <div class="hoja-cuerpo" tabindex="0">
      ${texto.map(p => `<p class="relato">${p}</p>`).join("")}
      <div class="porque"><h3>${iconoUI("porque")}¿Por qué?</h3><p>${porque}</p></div>
      ${encendidos.map(({ personaje, capitulo }) => `<p class="hoja-tambien">Se encendió un capítulo de ${personaje.nombre}: «${capitulo.titulo}». <a href="coleccion.html?ver=${encodeURIComponent(personaje.id)}">Ver la carta</a></p>`).join("")}
      ${fraseCompleta(...encendidos.map(e => e.personaje.id))}
      ${avisoDeSobre()}
      ${regalo === "listo" ? `<p class="hoja-tambien">¡Terminaste el juego! Ganaste un ${AVENTURAS[juego].dorado}. <a href="oraculo.html">Descubrir quién es</a></p>`
        : regalo ? `<p class="hoja-tambien">¡Terminaste el juego! Ganaste un ${AVENTURAS[juego].dorado}. Todavía está en camino: el Oráculo te lo guarda.</p>` : ""}
    </div>
    <div class="hoja-pie botones">${botones.map((b, i) => `<button class="boton${i ? "" : " boton--oro"}" type="button">${b.texto}</button>`).join("")}</div>`;
  hoja.querySelectorAll("button").forEach((b, i) => b.addEventListener("click", trasFestejar(() => { cerrarHoja(hoja); botones[i].alTocar(); })));
  hoja.querySelector("button").focus({ preventScroll: true });
}
function cerrarHoja(hoja) { hoja.className = "oculto"; hoja.innerHTML = ""; }

/* Devuelve la escena, o null si el dispositivo no puede con el 3D. `alCortarse`
   corre si el dispositivo la apaga en mitad del juego. */
async function abrirEscena(lienzo, cargar, alCortarse) {
  try {
    const escena = await cargar(lienzo);
    escena.alCortarse(() => { document.body.classList.remove("con-lienzo"); alCortarse(); });
    document.body.classList.add("con-lienzo");
    return escena;
  } catch (e) { return null; }
}

/* Un golpe de piedra, agua o viento: ruido filtrado, sin archivos de sonido. */
function sonarGolpe(tono = 200, dura = .4, volumen = .3) {
  if (!sonidoActivo) return;
  try {
    const c = audioCtx(), n = Math.ceil(c.sampleRate * dura), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.2;
    const f = c.createBufferSource(), p = c.createBiquadFilter(), g = c.createGain();
    f.buffer = b; p.type = "lowpass"; p.frequency.value = tono; g.gain.value = volumen;
    f.connect(p).connect(g).connect(c.destination); f.start();
  } catch (e) { /* sin audio: no pasa nada */ }
}
