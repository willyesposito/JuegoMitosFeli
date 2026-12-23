/* Mundo de Mitos — el recorrido de la portada para quien recién empieza.
   Se abre solo con un usuario nuevo y vuelve a verse con el botón "?".
   Oscurece la portada, ilumina de qué isla habla y explica en una frase.
   Si cambian las reglas de sobres o de islas, revisar estos textos. */

function pasosTutorial() {
  const n = estado.sobres.tengo;
  return [
    { titulo: "Bienvenida", texto: "Cada carta es un personaje de un mito. Su historia se cuenta en capítulos que se van encendiendo a medida que jugás." },
    { isla: "oraculo", titulo: "El Oráculo", texto: "Las cartas salen de sobres, y cada partida empieza con 3 de regalo. Lo que sale se adivina. Si errás, no perdés nada." },
    { isla: "coleccion", titulo: "Héroes y Dioses", texto: "Acá quedan las cartas que ganaste. Tocando una leés su historia." },
    { suave: true, titulo: "Las demás islas", texto: "Cada aventura que terminás por primera vez te da un sobre, y muchas encienden capítulos. Algunas se abren cuando tenés la carta de su personaje. Deslizá el dedo para ver las islas lejanas." },
    { isla: "oraculo", titulo: "¡A jugar!", texto: n ? `Tenés ${n} ${n === 1 ? "sobre" : "sobres"} para abrir en el Oráculo.` : "Terminá una aventura y ganás un sobre para abrir en el Oráculo.", final: n ? "Abrir un sobre" : "Ir al Oráculo" },
  ];
}

function abrirTutorial() {
  if (document.querySelector(".tutorial")) return;
  const pasos = pasosTutorial();
  let i = 0;
  const caja = document.createElement("dialog");
  caja.className = "tutorial";
  caja.setAttribute("aria-labelledby", "tutorial-titulo");
  caja.innerHTML = `
    <div class="tutorial-luz" aria-hidden="true"></div>
    <div class="tutorial-nota placa" aria-live="polite">
      <h2 id="tutorial-titulo"></h2>
      <p></p>
      <div class="progreso" aria-hidden="true">${pasos.map(() => "<i></i>").join("")}</div>
      <div class="botones">
        <button class="boton boton--oro tutorial-seguir" autofocus></button>
        <button class="boton boton--llano tutorial-saltar"></button>
      </div>
    </div>`;
  document.body.appendChild(caja);
  const luz = caja.querySelector(".tutorial-luz"), nota = caja.querySelector(".tutorial-nota");

  // la isla iluminada, y la nota del lado donde no la tape
  function ubicar() {
    const paso = pasos[i];
    const enlace = paso.isla && document.querySelector(`.hub-lugar[href="${paso.isla}.html"]`);
    caja.dataset.luz = enlace ? "isla" : paso.suave ? "suave" : "nada";
    nota.dataset.lado = paso.suave ? "arriba" : "medio";
    nota.style.width = "";
    if (!enlace) { luz.style.cssText = ""; return; }
    const a = enlace.getBoundingClientRect(), b = enlace.querySelector(".hub-lugar-texto").getBoundingClientRect();
    const izq = Math.min(a.left, b.left) - 6, arriba = a.top - a.height * .15, abajo = b.bottom + 8;
    const ancho = Math.max(a.right, b.right) + 6 - izq;
    luz.style.cssText = `left:${izq}px;top:${arriba}px;width:${ancho}px;height:${abajo - arriba}px`;
    // acostada se pone al costado; parada, arriba o abajo de la isla
    if (innerWidth > innerHeight) {
      const libreIzq = izq, libreDer = innerWidth - izq - ancho;
      nota.dataset.lado = libreIzq > libreDer ? "izquierda" : "derecha";
      nota.style.width = `${Math.min(400, Math.max(libreIzq, libreDer) - 28)}px`;
    } else nota.dataset.lado = (arriba + abajo) / 2 > innerHeight / 2 ? "arriba" : "abajo";
  }

  function mostrar() {
    const paso = pasos[i], ultimo = i === pasos.length - 1;
    nota.querySelector("h2").textContent = paso.titulo;
    nota.querySelector("p").textContent = paso.texto;
    nota.querySelectorAll(".progreso i").forEach((t, n) => t.classList.toggle("lleno", n <= i));
    caja.querySelector(".tutorial-seguir").textContent = ultimo ? paso.final : "Siguiente";
    caja.querySelector(".tutorial-saltar").textContent = ultimo ? "Ahora no" : "Saltear";
    ubicar();
  }

  function cerrar() {
    removeEventListener("resize", ubicar);
    caja.remove();
    delete estado.tutorial;
    guardarEstado();
  }

  caja.addEventListener("click", e => {
    if (e.target.closest(".tutorial-saltar")) return cerrar();
    const seguir = e.target.closest(".tutorial-seguir");
    // tocar fuera de la nota también avanza, salvo en el último paso
    if (!seguir && (e.target.closest(".tutorial-nota") || i === pasos.length - 1)) return;
    if (i === pasos.length - 1) { cerrar(); location.href = "oraculo.html"; return; }
    i++;
    mostrar();
  });
  caja.addEventListener("cancel", cerrar); // tecla Escape
  addEventListener("resize", ubicar);
  caja.showModal();
  mostrar();
  document.fonts?.ready.then(ubicar);
}
