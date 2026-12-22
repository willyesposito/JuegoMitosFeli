/* Ordená el Mito — secuenciar las escenas de un mito en su orden causal (no
   cronológico plano) para encender un capítulo (spec_funcional §5, doc de
   olas §4.3). Usa el núcleo compartido de nucleo.js (estado, personajes,
   audio); los datos propios del módulo viven en mitos_ordena.json.

   Sin motor de trazado: la interacción es tocar dos escenas para
   intercambiarlas. El barajado inicial vive en código, no en el JSON — un
   JSON guarda datos, no funciones — y garantiza que el mito nunca abra ya
   resuelto.

   PARTIDA DIFÍCIL: el tablero no avisa nada mientras se ordena (ni tarjetas
   que se marcan en su lugar ni contador "vas bien"). La jugadora propone el
   orden completo, toca Confirmar y el juego le dice cuántas escenas están en
   su lugar, sin decir cuáles. Así no alcanza con probar intercambios hasta
   que algo se marque: hay que leer las escenas. Sin límite de intentos ni
   castigo, igual que en las otras dificultades.

   Lo que se ve: la ilustración del protagonista detrás, apagada, que toma
   color con cada escena en su lugar (modulos/carta3d/cuadro.js). En difícil
   solo cambia al confirmar, para no delatar nada. Sin 3D, la misma
   ilustración queda quieta y toma color igual. */

let catalogo = [];
let idx = 0;
let fase = "ordenando"; // ordenando | cadena | ceremonia | capitulo | completada
let orden = [];
let solucion = [];
let seleccionada = -1;
let tarjetas = new Map();   // escena → su botón: es siempre el mismo, así se la puede ver viajar
let ultimoResultado = null; // partida difícil: cuántas estaban en su lugar en la última confirmación

/* La ilustración en 3D. Queda en null si el dispositivo no puede. */
let cuadro = null;
import("./carta3d/cuadro.js")
  .then(m => m.abrirCuadro(document.getElementById("ordena-lienzo")))
  .then(c => {
    cuadro = c;
    c.zona(zonaDelCuadro);
    c.alCortarse(sinCuadro);
    document.body.classList.add("con-cuadro");
    if (catalogo.length) { ponerIlustracion(); pintar(); }
  })
  .catch(() => {});

function sinCuadro() {
  if (cuadro) cuadro.apaga();
  cuadro = null;
  document.body.classList.remove("con-cuadro");
}

/* Dónde va la ilustración: centro (0 a 1) y alto en píxeles. */
function zonaDelCuadro() {
  const W = innerWidth, H = innerHeight, ancho = W > H;
  if (ancho) {
    const alto = fase === "ceremonia" ? H * 1.04 : Math.max(H * 1.02, W * .5 / .75);
    return [fase === "ceremonia" ? .5 : .24, alto / 2 / H, alto];
  }
  if (fase === "ceremonia") return [.5, .47, Math.max(H * .8, W * 1.2 / .75)];
  const alto = W * 1.1 / .75;
  return [.5, (44 + alto / 2) / H, alto];
}

function ponerIlustracion() {
  requestAnimationFrame(() => {
    const chip = document.querySelector(".ordena-chip.activo");
    if (chip) chip.parentElement.scrollLeft = chip.offsetLeft - (chip.parentElement.clientWidth - chip.offsetWidth) / 2;
  });
  const p = porId(actual().personaje);
  const lamina = document.getElementById("ordena-lamina");
  if (p.imagen && lamina.getAttribute("src") !== p.imagen) lamina.src = p.imagen;
  if (cuadro) cuadro.pon(p).catch(sinCuadro);
}

/* Cuánto color le toca a la ilustración. En difícil, lo de la última confirmación. */
function pintar() {
  const bien = fase !== "ordenando" ? orden.length : esDificil() ? (ultimoResultado || 0) : cuantasEnSuLugar();
  const k = bien / orden.length;
  document.getElementById("ordena-lamina").style.setProperty("--color", k);
  if (cuadro) cuadro.color(k);
}

function esDificil() {
  return dificultadActual() === "dificil";
}

function cuantasEnSuLugar() {
  return orden.filter((e, k) => e.texto === solucion[k].texto).length;
}

function actual() {
  return catalogo[idx];
}

function estadoOrdena() {
  if (!estado.ordena || !Array.isArray(estado.ordena.completados)) estado.ordena = { completados: [] };
  return estado.ordena;
}

function nombrePersonaje(m) {
  const p = porId(m.personaje);
  return p ? p.nombre : "el héroe";
}

/* Baraja las escenas en un orden distinto al correcto para que el mito nunca
   abra ya resuelto. Fisher-Yates + rechazo si el resultado coincide entero
   con la solución. */
function escenasParaMostrar(mito) {
  const sol = mito.ordenCorrecto.map(i => mito.escenas[i]);
  let barajado;
  do {
    barajado = [...sol];
    for (let i = barajado.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [barajado[i], barajado[j]] = [barajado[j], barajado[i]];
    }
  } while (barajado.every((e, i) => e.texto === sol[i].texto));
  return barajado;
}

/* ---------- Doble función: descubre o enciende un capítulo adicional ---------- */

function encenderConSuBase(personajeId, capituloId) {
  if (!estaDesbloqueada(personajeId)) desbloquear(personajeId);
  encenderCapitulo(personajeId, capituloId);
}

function capituloDeMito(mito) {
  const p = porId(mito.personaje);
  return p && capitulosDe(p).find(c => c.fuente === "ordena:" + mito.id);
}

function completarMito(mito) {
  const o = estadoOrdena();
  if (!o.completados.includes(mito.id)) o.completados.push(mito.id);

  const capitulo = capituloDeMito(mito);
  if (capitulo) encenderConSuBase(mito.personaje, capitulo.id);

  guardarEstado();
}

/* ---------- Interacción ---------- */

function tocarEscena(i) {
  if (fase !== "ordenando") return;

  if (seleccionada === -1) {
    seleccionada = i;
    sonar("estrella", 0);
    render();
    return;
  }
  if (seleccionada === i) {
    seleccionada = -1;
    render();
    return;
  }

  const a = seleccionada, b = i;
  const antes = [a, b].filter(enSuLugar);
  [orden[a], orden[b]] = [orden[b], orden[a]];
  seleccionada = -1;

  // En difícil el orden se valida solo al confirmar.
  if (!esDificil() && cuantasEnSuLugar() === orden.length) {
    ceremonia(actual());
    return;
  }
  sonar("dosNotas");
  render();
  if (!esDificil()) [a, b].filter(k => enSuLugar(k) && !antes.includes(k)).forEach(k => soltarChispas(orden[k]));
}

function enSuLugar(k) {
  return orden[k].texto === solucion[k].texto;
}

/* Las chispas salen de donde la tarjeta va a quedar. */
function soltarChispas(escena) {
  if (!cuadro) return;
  const t = tarjetas.get(escena), r = t.parentElement.getBoundingClientRect();
  cuadro.chispas(r.left + t.offsetLeft + t.offsetWidth / 2, r.top + t.offsetTop - t.parentElement.scrollTop, t.offsetWidth);
}

function confirmarOrden() {
  if (fase !== "ordenando") return;
  seleccionada = -1;
  const bien = cuantasEnSuLugar();
  if (bien === orden.length) {
    ceremonia(actual());
    return;
  }
  ultimoResultado = bien;
  sonar("dosNotas");
  render();
}

/* Se guarda apenas acierta: si cierra el juego en plena animación, ya es suyo. */
async function ceremonia(mito) {
  completarMito(mito);
  ultimoResultado = null;
  fase = "cadena";
  render();
  sonar("correcto");
  // las escenas se encienden una por una, en el orden de la historia
  const paso = 150;
  orden.forEach((e, i) => {
    tarjetas.get(e).style.setProperty("--turno", `${i * paso}ms`);
    setTimeout(() => { if (fase === "cadena") { sonar("estrella", i); soltarChispas(e); } }, 250 + i * paso);
  });
  await pausaConToque(700 + orden.length * paso);
  fase = "ceremonia";
  render();
  if (cuadro) {
    sonar("carga");
    await cuadro.completa(() => { mostrarNombre(mito); sonar("impacto"); sonar("fanfarria"); vibrar([30, 50, 30]); });
  } else {
    mostrarNombre(mito);
    sonar("fanfarria");
    vibrar([30, 50, 30]);
  }
  await pausaConToque(1200);
  document.getElementById("ordena-nombre").classList.add("oculto");
  sonar("sello");
  fase = "capitulo";
  render();
}

addEventListener("pointerdown", () => { if (fase === "ceremonia" && cuadro) cuadro.salta(); });

function mostrarNombre(mito) {
  const capitulo = capituloDeMito(mito);
  const el = document.getElementById("ordena-nombre");
  el.textContent = capitulo && capituloListoParaMostrar(capitulo, true) ? capitulo.titulo : nombrePersonaje(mito);
  el.classList.remove("oculto");
}

function prepararMito() {
  const mito = actual();
  solucion = mito.ordenCorrecto.map(i => mito.escenas[i]);
  seleccionada = -1;
  ultimoResultado = null;
  if (cuadro) cuadro.calma();
  const hecho = estadoOrdena().completados.includes(mito.id);
  if (hecho) {
    orden = [...solucion];
    fase = "completada";
  } else {
    orden = escenasParaMostrar(mito);
    fase = "ordenando";
  }
}

function elegir(id) {
  const i = catalogo.findIndex(m => m.id === id);
  if (i === -1) return;
  idx = i;
  prepararMito();
  ponerIlustracion();
  render();
}

function reiniciar() {
  if (cuadro) cuadro.calma();
  orden = escenasParaMostrar(actual());
  seleccionada = -1;
  ultimoResultado = null;
  fase = "ordenando";
  render();
}

function cerrarHoja() {
  fase = "completada";
  if (cuadro) cuadro.calma();
  orden = [...solucion];
  render();
}

/* ---------- Texto e instrucciones ---------- */

function textoInstruccion() {
  const m = actual();
  if (fase === "cadena") return "¡Así pasó!";
  if (fase === "ceremonia" || fase === "capitulo") return "";
  if (fase === "completada") return "Mito ordenado ✓ Elegí otro";
  if (seleccionada !== -1) return "Ahora tocá la escena que va en su lugar";
  if (esDificil()) {
    if (ultimoResultado === null) return "Armá el orden completo y tocá Confirmar";
    return `${ultimoResultado} de ${orden.length} en su lugar, pero no te digo cuáles`;
  }
  const correctas = cuantasEnSuLugar();
  if (correctas === 0) return "¿Qué pasó primero? Tocá dos escenas para cambiarlas";
  return `Vas bien: ${correctas} de ${orden.length} en su lugar`;
}

/* ---------- Catálogo ---------- */

function renderCatalogo() {
  const cont = document.getElementById("ordena-catalogo");
  const hechos = estadoOrdena().completados;
  cont.innerHTML = "";
  catalogo.forEach(m => {
    const boton = document.createElement("button");
    const activo = m.id === actual().id;
    const hecho = hechos.includes(m.id);
    boton.className = "ordena-chip" + (activo ? " activo" : "") + (hecho ? " hecho" : "");
    const p = porId(m.personaje);
    boton.innerHTML = `${p.imagen ? `<img src="imagenes/mini/${p.id}.jpg" alt="" loading="lazy" onerror="this.remove()">` : ""}<span>${p.nombre}${hecho ? " ✓" : ""}</span>`;
    boton.setAttribute("aria-pressed", String(activo));
    boton.addEventListener("click", () => elegir(m.id));
    cont.appendChild(boton);
  });
}

/* ---------- Tarjetas de escenas ---------- */

function renderTarjetas() {
  const cont = document.getElementById("ordena-tarjetas");
  const interactivo = fase === "ordenando";
  const arriba = new Map([...tarjetas].filter(([, t]) => t.isConnected).map(([e, t]) => [e, t.offsetTop]));

  // otro mito: tarjetas nuevas
  if (!orden.every(e => tarjetas.has(e))) {
    tarjetas = new Map(orden.map(e => [e, tarjetaDe(e)]));
    cont.replaceChildren();
    cont.scrollTop = 0;
    arriba.clear();
  }

  const foco = document.activeElement;
  orden.forEach((escena, i) => {
    const t = tarjetas.get(escena);
    if (cont.children[i] !== t) cont.insertBefore(t, cont.children[i] || null);
    // En difícil ninguna tarjeta se marca sola mientras se ordena.
    t.classList.toggle("correcta", !interactivo || (!esDificil() && enSuLugar(i)));
    t.classList.toggle("seleccionada", interactivo && seleccionada === i);
    t.disabled = !interactivo;
    t.setAttribute("aria-label", `Posición ${i + 1} de ${orden.length}: ${escena.texto}`);
    t.firstElementChild.textContent = i + 1;
  });
  if (foco && cont.contains(foco)) foco.focus({ preventScroll: true });

  // las que cambiaron de lugar viajan hasta el nuevo
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  orden.forEach(escena => {
    const t = tarjetas.get(escena), d = arriba.has(escena) ? arriba.get(escena) - t.offsetTop : 0;
    if (Math.abs(d) > 1) t.animate([{ transform: `translateY(${d}px)`, zIndex: 2 }, { transform: `translateY(${d * .4}px) scale(1.04)`, zIndex: 2, offset: .45 }, { transform: "none", zIndex: 2 }], { duration: 420, easing: "cubic-bezier(.3, .8, .3, 1)" });
  });
}

function tarjetaDe(escena) {
  const t = document.createElement("button");
  t.type = "button";
  t.className = "ordena-tarjeta";
  t.innerHTML = `<span class="ordena-tarjeta-numero"></span><span class="ordena-tarjeta-texto">${escena.texto}</span>`;
  t.addEventListener("click", () => tocarEscena(orden.indexOf(escena)));
  return t;
}

/* ---------- Hoja de capítulo revelado ----------
   Misma regla que El Cielo y El Mapa: si el capítulo todavía es borrador, la
   ceremonia se siente igual de especial pero sin mostrar el texto sin
   revisar (capituloListoParaMostrar, nucleo.js). El "¿por qué?" del propio
   mito (la clave de la secuencia causal) es de este módulo y se muestra
   siempre: solo llegan a jugarse mitos ya publicados. */

function renderHoja() {
  const hoja = document.getElementById("ordena-hoja");
  if (fase !== "capitulo") { hoja.classList.add("oculto"); hoja.innerHTML = ""; return; }

  const m = actual();
  const personaje = porId(m.personaje);
  if (!personaje) { hoja.classList.add("oculto"); return; }
  const capitulo = capituloDeMito(m);
  const listo = capitulo && capituloListoParaMostrar(capitulo, true);

  hoja.innerHTML = `
    <div class="ordena-hoja-agarre"></div>
    <div class="ordena-hoja-encabezado">
      <span class="ordena-hoja-badge">${listo ? capitulo.titulo : `¡Encendiste algo de ${personaje.nombre}!`}</span>
      <span class="ordena-hoja-modulo">Nuevo capítulo de ${personaje.nombre}</span>
    </div>
    <div class="ordena-hoja-cuerpo">
      ${listo ? `
        <p class="ordena-hoja-texto">${capitulo.texto}</p>
        <div class="ordena-hoja-porque">
          <strong>¿Por qué?</strong>
          <p>${capitulo.porque}</p>
        </div>
      ` : `
        <p class="ordena-hoja-texto">Esta historia todavía se está terminando de escribir. En cuanto esté lista, la vas a poder leer completa en tu colección.</p>
      `}
    </div>
    <div class="ordena-hoja-clave">
      <strong>Lo que enseña este orden</strong>
      <p>${m.porque}</p>
    </div>
    <div class="ordena-hoja-botones">
      <a class="ordena-boton-primario" href="coleccion.html?ver=${encodeURIComponent(personaje.id)}">Ver la carta de ${personaje.nombre}</a>
      <button class="ordena-boton-secundario" id="ordena-boton-seguir">Seguir ordenando mitos</button>
    </div>`;

  hoja.classList.remove("oculto");
  document.getElementById("ordena-boton-seguir").addEventListener("click", cerrarHoja);
}

/* ---------- Render general ---------- */

function render() {
  document.getElementById("ordena-contador").textContent = `${estadoOrdena().completados.length} de ${catalogo.length}`;
  document.getElementById("ordena-instruccion").textContent = textoInstruccion();

  renderCatalogo();
  renderTarjetas();
  renderHoja();
  document.body.dataset.fase = fase;
  pintar();
  if (cuadro) cuadro.zona(zonaDelCuadro);
  document.getElementById("boton-confirmar-ordena").classList.toggle("oculto", !(esDificil() && fase === "ordenando"));
}

/* ---------- Arranque ---------- */

async function iniciar() {
  let publicados = [];
  try {
    await cargarPersonajes();
    const respuesta = await fetch("data/mitos_ordena.json");
    const todos = await respuesta.json();
    publicados = todos.filter(m => m.estado === "publicado");
  } catch (e) {
    document.getElementById("ordena-vacio").textContent =
      "No pude cargar los mitos. Si abriste el archivo directo, probá servirlo con un servidor local (ver README).";
    document.getElementById("ordena-vacio").classList.remove("oculto");
    return;
  }

  cargarEstado();

  // Igual que El Cielo y El Mapa: solo se ofrecen mitos de héroes que ya
  // están en la colección. Ordená el Mito enciende capítulos adicionales,
  // no es una vía de descubrimiento.
  catalogo = publicados.filter(m => estaDesbloqueada(m.personaje));

  if (catalogo.length === 0) {
    document.getElementById("ordena-vacio").classList.remove("oculto");
    document.getElementById("ordena-contador").classList.add("oculto");
    return;
  }

  document.getElementById("ordena-area").classList.remove("oculto");
  document.getElementById("ordena-catalogo").classList.remove("oculto");
  montarDeslizador(document.getElementById("ordena-catalogo"));

  document.getElementById("boton-reiniciar-ordena").addEventListener("click", reiniciar);
  document.getElementById("boton-confirmar-ordena").addEventListener("click", confirmarOrden);

  idx = 0;
  const parametros = new URLSearchParams(location.search);
  const pedido = parametros.get("mito");
  if (pedido) {
    const i = catalogo.findIndex(m => m.id === pedido);
    if (i !== -1) idx = i;
  }
  prepararMito();
  ponerIlustracion();
  render();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

iniciar();
