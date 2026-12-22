/* Mundo de Mitos — aventura.js: lo que comparten los minijuegos de las mitologías
   nuevas (La Balanza de Maat, El Puente de Rama y El Viaje al Mictlán).
   Va después de nucleo.js, iconos-ui.js y pantalla.js.

   prepararAventura(id)     carga personajes y perfil, y enciende lo que faltaba. Si
                            falta la carta que abre el juego, lo cuenta y devuelve false
   progresoAventura(id)     lo ganado en ese juego, guardado en el perfil activo
   completarAventura(...)   guarda un tramo y devuelve los capítulos que encendió
   hojaCuento(hoja, {...})  la hoja con el final de un tramo: relato y ¿Por qué?
   abrirEscena(...)         carga la escena 3D, o avisa que hay que seguir sin ella
   Sus textos viven en data/<juego>.json. Qué capítulo enciende cada tramo está en
   AVENTURAS, en nucleo.js. */

async function prepararAventura(id) {
  try { await cargarPersonajes(); } catch (e) { /* las cartas ganadas están en el perfil: alcanza para jugar */ }
  cargarEstado();
  reconciliarVinculos();
  cargarAventuras();
  if (aventuraAbierta(id)) return true;
  const enObra = personajes.length > 0 && aventuraEnConstruccion(id);
  const pantalla = document.querySelector(".pantalla");
  pantalla.querySelectorAll(":scope > :not(.barra)").forEach(e => e.classList.add("oculto"));
  pantalla.insertAdjacentHTML("beforeend", `<div class="vacio placa">${iconoUI(id)}
    <h2>${enObra ? "En construcción" : "Todavía no se abrió"}</h2>
    <p>${enObra ? "Este juego se abre con una carta que todavía no llegó. Cuando esté lista, vas a poder conseguirla en el Oráculo." : "Este juego se abre cuando conseguís la carta de su personaje. Abrí cartas en el Oráculo y volvé."}</p>
    <a class="boton boton--oro" href="${enObra ? "index.html" : "oraculo.html"}">${enObra ? "Volver al inicio" : "Ir al Oráculo"}</a></div>`);
  return false;
}

function progresoAventura(id) {
  if (!estado[id] || !Array.isArray(estado[id].completos)) estado[id] = { completos: [] };
  return estado[id].completos;
}
function completarAventura(id, tramo) {
  const hechos = progresoAventura(id);
  const nueva = !hechos.includes(tramo);
  if (nueva) hechos.push(tramo);
  const encendidos = cobrarAventuras();
  guardarEstado();
  // el puente y el viaje dan su sobre al llegar al final, no en cada etapa
  if (id === "balanza" || tramo === "final") ganarSobre(nueva);
  return encendidos;
}

/* `botones`: [{ texto, alTocar }]. El primero es el principal.
   `encendidos`: lo que devolvió completarAventura, para contarlo y poder ir a leerlo. */
function hojaCuento(hoja, { previo, titulo, texto, porque, encendidos = [], botones }) {
  hoja.className = "hoja";
  hoja.setAttribute("role", "dialog");
  hoja.setAttribute("aria-label", titulo);
  hoja.innerHTML = `
    <div class="hoja-cabeza"><small>${previo}</small><h2>${titulo}</h2><i class="greca" aria-hidden="true"></i></div>
    <div class="hoja-cuerpo" tabindex="0">
      ${texto.map(p => `<p class="relato">${p}</p>`).join("")}
      <div class="porque"><h3>${iconoUI("porque")}¿Por qué?</h3><p>${porque}</p></div>
      ${encendidos.map(({ personaje, capitulo }) => `<p class="hoja-tambien">Se encendió un capítulo de ${personaje.nombre}: «${capitulo.titulo}». <a href="coleccion.html?ver=${encodeURIComponent(personaje.id)}">Ver la carta</a></p>`).join("")}
      ${sobreRecienGanado ? `<p class="hoja-tambien">Ganaste un sobre. <a href="oraculo.html">Abrirlo en el Oráculo</a></p>` : ""}
    </div>
    <div class="hoja-pie botones">${botones.map((b, i) => `<button class="boton${i ? "" : " boton--oro"}" type="button">${b.texto}</button>`).join("")}</div>`;
  hoja.querySelectorAll("button").forEach((b, i) => b.addEventListener("click", () => { cerrarHoja(hoja); botones[i].alTocar(); }));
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
