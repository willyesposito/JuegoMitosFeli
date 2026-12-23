/* Mundo de Mitos — pantalla.js: las piezas comunes que necesitan algo de código.
   Va después de iconos-ui.js. El aspecto está en tema.css.

   avisar(texto, icono)            mensaje que pasa solo
   preguntar({...})                ventana de sí o no       → Promise<boolean>
   pedirNombre({...})              ventana para escribir    → Promise<string|null>
   hojaCapitulo(hoja, {...})       la hoja del capítulo que se acaba de encender
   fichaCatalogo({...})            un botón de la fila para elegir qué jugar
   llenarCatalogo(fila, fichas)    pone los botones y deja a la vista el elegido
   (sin llamar a nada)             los sobres y los hilos que hay, arriba en toda pantalla
   Reemplazan a alert, confirm y prompt, que muestran la ventana del navegador. */

/* Un equipo que ya se vio lento arranca sin los adornos que cuestan (ver Ritmo, en modulos/carta3d/motor.js). */
try {
  const e = JSON.parse(localStorage.getItem("mitos-equipo"));
  if (e?.liviano) document.documentElement.classList.add("equipo-lento");
} catch { /* sin memoria: arranca completo */ }

/* En el HTML un ícono se escribe <i data-icono="volver"></i> y acá se dibuja. */
document.querySelectorAll("[data-icono]").forEach(i => { i.outerHTML = iconoUI(i.dataset.icono, i.className); });

function avisar(texto, icono = "magia") {
  document.querySelectorAll(".aviso").forEach(a => a.remove());
  const aviso = document.createElement("div");
  aviso.className = "aviso placa";
  aviso.setAttribute("role", "status");
  aviso.innerHTML = `${iconoUI(icono)}<span></span>`;
  aviso.lastChild.textContent = texto;
  document.body.appendChild(aviso);
  setTimeout(() => aviso.remove(), 3600);
}

function abrirVentana(html, alCerrar) {
  const ventana = document.createElement("dialog");
  ventana.className = "ventana placa";
  ventana.innerHTML = html;
  document.body.appendChild(ventana);
  // un toque en el fondo cierra la ventana sin elegir nada
  ventana.addEventListener("click", e => {
    const r = ventana.getBoundingClientRect();
    if (e.target === ventana && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) ventana.close("");
  });
  ventana.addEventListener("close", () => { ventana.remove(); alCerrar(ventana.returnValue); });
  ventana.showModal();
  return ventana;
}

function preguntar({ titulo, texto = "", si = "Sí", no = "No", peligro = false }) {
  return new Promise(listo => abrirVentana(`
    <h2>${titulo}</h2><i class="greca" aria-hidden="true"></i>
    ${texto ? `<p>${texto}</p>` : ""}
    <form method="dialog" class="botones">
      <button class="boton ${peligro ? "boton--peligro" : "boton--oro"}" value="si">${si}</button>
      ${no ? `<button class="boton" value="" autofocus>${no}</button>` : ""}
    </form>`, valor => listo(valor === "si")));
}

/* Una ventana para elegir entre varias cosas. Devuelve el `valor` de la elegida,
   o null si se cancela. */
function elegirOpcion({ titulo, texto = "", opciones, no = "Cancelar" }) {
  return new Promise(listo => abrirVentana(`
    <h2>${titulo}</h2><i class="greca" aria-hidden="true"></i>
    ${texto ? `<p>${texto}</p>` : ""}
    <form method="dialog">
      <div class="renglones">
        ${opciones.map(o => `<button class="renglon" value="${o.valor}">${iconoUI(o.icono)}<span>${o.nombre}<small>${o.detalle}</small></span></button>`).join("")}
      </div>
      <div class="botones"><button class="boton" value="" autofocus>${no}</button></div>
    </form>`, valor => listo(valor || null)));
}

const informar = (titulo, texto) => preguntar({ titulo, texto, si: "Entendido", no: "" });

function pedirNombre({ titulo, valor = "", si = "Seguir" }) {
  return new Promise(listo => {
    let escrito = null;
    const ventana = abrirVentana(`
      <h2>${titulo}</h2><i class="greca" aria-hidden="true"></i>
      <form method="dialog">
        <label class="campo"><input maxlength="24" autocomplete="off" aria-label="${titulo}"></label>
        <div class="botones">
          <button class="boton boton--oro" value="si">${si}</button>
          <button class="boton" value="" formnovalidate>Cancelar</button>
        </div>
      </form>`, valor => listo(valor === "si" ? escrito : null));
    const campo = ventana.querySelector("input");
    campo.value = valor;
    campo.select();
    ventana.querySelector("form").addEventListener("submit", () => { escrito = campo.value.trim() || valor; });
  });
}

/* La hoja que sube con el capítulo nuevo. `capitulo` va en null si su texto
   todavía no está publicado: se festeja igual, sin mostrarlo. `clave` agrega un
   recuadro más, con lo que enseña el módulo: { icono, titulo, texto }. */
function hojaCapitulo(hoja, { personaje, capitulo, clave = null, tambien = "", seguir = "Seguir jugando", alSeguir }) {
  hoja.classList.add("hoja");
  hoja.setAttribute("role", "dialog");
  hoja.setAttribute("aria-label", capitulo ? capitulo.titulo : personaje.nombre);
  hoja.innerHTML = `
    <div class="hoja-cabeza">
      <small>${capitulo ? `Un capítulo nuevo de ${personaje.nombre}` : "Encendiste algo nuevo"}</small>
      <h2>${capitulo ? capitulo.titulo : personaje.nombre}</h2>
      <i class="greca" aria-hidden="true"></i>
    </div>
    <div class="hoja-cuerpo" tabindex="0">
      ${capitulo ? `
        <p class="relato">${capitulo.texto}</p>
        <div class="porque"><h3>${iconoUI("porque")}¿Por qué?</h3><p>${capitulo.porque}</p></div>
        ${fraseCompleta(personaje.id)}
        ${tambien ? `<p class="hoja-tambien">${iconoUI("capitulo", "icono-ui--inline")}${tambien}</p>` : ""}` : `
        <p class="relato">Esta historia todavía se está terminando de escribir. En cuanto esté lista, la vas a poder leer completa en tu colección.</p>`}
      ${clave ? `<div class="porque"><h3>${iconoUI(clave.icono)}${clave.titulo}</h3><p>${clave.texto}</p></div>` : ""}
    </div>
    <div class="hoja-pie botones">
      <a class="boton boton--oro" href="coleccion.html?ver=${encodeURIComponent(personaje.id)}">Ver la carta de ${personaje.nombre}</a>
      ${sobreRecienGanado ? `<a class="boton" href="oraculo.html">${iconoUI("sobre")}Abrir el sobre que ganaste</a>` : ""}
      <button class="boton" type="button">${seguir}</button>
    </div>`;
  hoja.classList.remove("oculto");
  hoja.querySelector("button").addEventListener("click", trasFestejar(alSeguir));
}

/* Una opción del catálogo. `personaje` pone su cara; `dibujo` (un SVG) la reemplaza. */
function fichaCatalogo({ nombre, personaje, dibujo, activa, hecha, alElegir }) {
  const boton = document.createElement("button");
  boton.className = "ficha" + (activa ? " activo" : "") + (hecha ? " hecho" : "");
  boton.setAttribute("aria-pressed", String(activa));
  boton.innerHTML = `${dibujo ? `<span class="ficha-dibujo">${dibujo}</span>` : personaje?.imagen ? `<img src="imagenes/mini/${personaje.id}.jpg" alt="" loading="lazy" onerror="this.remove()">` : ""}<span>${nombre}</span>${hecha ? iconoUI("listo") : ""}`;
  if (hecha) boton.setAttribute("aria-label", `${nombre}, completo`);
  boton.addEventListener("click", alElegir);
  return boton;
}

function llenarCatalogo(fila, fichas) {
  const antes = [...fila.children].findIndex(f => f.classList.contains("activo"));
  fila.replaceChildren(...fichas);
  const i = fichas.findIndex(f => f.classList.contains("activo"));
  if (i !== -1 && i !== antes) fila.scrollTo({ left: fichas[i].offsetLeft - (fila.clientWidth - fichas[i].offsetWidth) / 2, behavior: antes === -1 ? "auto" : "smooth" });
}

/* ---------- Los sobres y los hilos que hay ----------
   Va solo en toda pantalla: debajo de la cuenta de la barra o, en la portada,
   debajo de los héroes descubiertos. Lleva al Oráculo; ahí adentro no es un enlace. */
const bolsa = document.createElement(document.getElementById("oraculo-main") ? "span" : "a");
bolsa.className = "bolsa oculto";
if (bolsa.tagName === "A") bolsa.href = "oraculo.html"; else bolsa.setAttribute("role", "img");

const cuentaDeBarra = document.querySelector(".barra > .barra-cuenta");
if (cuentaDeBarra) {
  const lado = document.createElement("div");
  lado.className = "barra-lado";
  cuentaDeBarra.replaceWith(lado);
  lado.append(cuentaDeBarra, bolsa);
} else document.querySelector(".hub-header-centro")?.append(bolsa);

function contarBolsa() {
  if (!estado || !personajes.length) return; // todavía está cargando
  const sobres = estado.sobres.tengo, hilos = hilosParaIntentar();
  bolsa.classList.toggle("oculto", !sobres && !hilos && !quedaAlgoPorSalir()); // ya salió todo: no hay nada que contar
  bolsa.innerHTML = [["sobre", sobres], ["hilo", hilos]].map(([icono, n]) => `<span${n ? "" : ' class="nada"'}>${iconoUI(icono)}${n}</span>`).join("");
  bolsa.setAttribute("aria-label", `${sobres} ${sobres === 1 ? "sobre" : "sobres"} para abrir y ${hilos} ${hilos === 1 ? "hilo" : "hilos"} para responder${bolsa.href ? ". Ir al Oráculo" : ""}`);
}
document.addEventListener("estado-guardado", contarBolsa);
document.addEventListener("personajes-listos", contarBolsa);
