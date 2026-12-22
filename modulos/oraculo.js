/* El Oráculo de Delfos — descubrimiento de cartas, dos modos (spec_funcional §3).
   Fácil (por defecto): la carta suelta pistas hasta que se la adivina entre
   cinco nombres, sin apuro — el mazo tiene que crecer rápido. Difícil
   (opcional): 3 pistas secuenciales con feedback paramétrico tipo Mastermind
   entre intentos; resolverlo sin fallar da la versión especial del capítulo
   base. Sin límite diario (decisión de Willy, julio 2026): se puede abrir
   más de una carta por sesión en cualquiera de los dos modos. */

const ATRIBUTOS_ORACULO = [
  { clave: "fuerza",    icono: "fuerza",    nombre: "Fuerza" },
  { clave: "astucia",   icono: "astucia",   nombre: "Astucia" },
  { clave: "valentia",  icono: "valentia",  nombre: "Valentía" },
  { clave: "magia",     icono: "magia",     nombre: "Magia" },
  { clave: "liderazgo", icono: "liderazgo", nombre: "Liderazgo" },
  { clave: "bondad",    icono: "bondad",    nombre: "Bondad" }
];

const TAM_ABANICO = 3;    // cartas veladas por consulta
const PIEDAD_DESEO = 4;   // consultas sin el deseado antes de forzar su entrada
const PROB_DESEO = 0.6;   // chance de incluir el deseado antes de la piedad

let modo = "facil";

// ---- pantallas nuevas (abanico / dorada / deseo) ----
let doradaEnConsulta = null;
let preguntaDorada = null;

// ---- modo fácil ----
let secretoFacil = null;
let candidatosFacil = [];
let erroresFacil = 0;

// ---- modo difícil ----
let secretoDificil = null;
let pistasReveladasDificil = 1;
let erroresDificil = 0;
let intentosDificil = [];
let busquedaDificil = "";

// ---- estado compartido de la ceremonia de revelación ----
let ultimoResultado = null; // { id, sinFallar } — usado por la pantalla de revelación

/* ---------- Carta en 3D (modulos/carta3d) ----------
   Queda en null si el dispositivo no puede: ahí todo sigue con la grilla de
   nombres y el giro en CSS de siempre. */
const carta3d = import("./carta3d/carta3d.js")
  .then(m => { if (!m.puede()) return null; m.calentar(); return m; })
  .catch(() => null);
let abriendo = false;

/* La sala del Oráculo (modulos/carta3d/oraculo.js): el fondo vivo y las cartas
   cerradas, que se dibujan en cada .oraculo-carta de la página. */
let sala = null;

async function encenderSala() {
  try {
    const { abrirCamara } = await import("./carta3d/oraculo.js");
    const escena = await abrirCamara(document.getElementById("oraculo-lienzo"));
    escena.zona(() => [...document.querySelectorAll(".oraculo-carta")].map(e => {
      const r = e.getBoundingClientRect();
      if (r.top < document.getElementById("oraculo-main").getBoundingClientRect().top - 8) return null; // se escondió al bajar la lista
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, alto: r.height, oro: e.classList.contains("oraculo-carta--oro") };
    }));
    escena.alCortarse(() => { sala = null; document.body.classList.remove("con-lienzo"); });
    document.getElementById("oraculo-main").addEventListener("scroll", () => escena.mide(), { passive: true });
    sala = escena;
    document.body.classList.add("con-lienzo");
    escena.reparte();
  } catch { /* sin 3D: quedan la lámina y el dorso fijo */ }
}

/* Pone el contenido de la pantalla y le avisa a la sala dónde quedaron las cartas. */
function pintar(html, { calma = false, nuevas = true } = {}) {
  const main = document.getElementById("oraculo-main");
  main.innerHTML = html;
  document.getElementById("oraculo-cuenta").innerHTML = `${iconoUI("coleccion")}${personajes.length - candidatosSinDescubrir().length} de ${personajes.length}`;
  if (sala) { sala.calma(calma); if (nuevas) sala.reparte(); else sala.mide(); }
  return main;
}

// Con la carta en 3D a pantalla completa, la sala de atrás descansa.
async function conSalaEnPausa(espera) {
  if (sala) sala.pausa(true);
  try { return await espera; } finally { if (sala) { sala.pausa(false); sala.reparte(); } }
}

const SONIDO_ESTALLIDO = () => { sonar("impacto"); sonar("arpegio"); vibrar([30, 50, 30]); };

function finalDeApertura(p, sinFallar, resultado) {
  setTimeout(() => contarLoQueEncendio(resultado()), 900);
  return {
    sello: `¡Apareció ${p.nombre}!`,
    texto: p.titulo + (sinFallar ? "\nSin fallar ni una vez" : ""),
    acciones: [["ver", "Ver su carta"], ["otra", "Abrir otra"]]
  };
}

function despuesDeApertura(que, id) {
  if (que === "ver") location.href = `coleccion.html?ver=${encodeURIComponent(id)}`;
  else if (que === "otra") iniciarConsulta();
}

function candidatosSinDescubrir() {
  return personajes.filter(p => !estaDesbloqueada(p.id));
}

/* Revela un personaje ya adivinado (modo difícil y consulta dorada): la carta
   toma la luz de su mitología, gira y se abre. `sinFallar` (solo modo difícil)
   agrega la versión especial del capítulo base si existe (doc de olas §2:
   "oraculo:dificil"). Los vínculos y sets que se enciendan de yapa se cuentan
   después, en un toast — es "el momento que enseña la mecánica sin
   explicarla" (doc de olas §3.1). */
async function revelar(id, sinFallar) {
  if (abriendo) return;
  abriendo = true;
  const resultado = registrarDescubrimiento(id, sinFallar);
  const p = porId(id);
  try {
    const m = await carta3d;
    if (!m) throw new Error("sin 3D");
    const que = await conSalaEnPausa(m.revelar({
      personaje: p,
      alEstallar: SONIDO_ESTALLIDO,
      alFinal: () => finalDeApertura(p, sinFallar, () => resultado)
    }));
    despuesDeApertura(que, id);
  } catch (e) {
    revelarSin3D(id, sinFallar, resultado);
  } finally {
    abriendo = false;
  }
}

function registrarDescubrimiento(id, sinFallar) {
  const resultado = desbloquear(id);

  if (sinFallar) {
    const p = porId(id);
    const bonus = p && capitulosDe(p).find(c => c.fuente === "oraculo:dificil");
    if (bonus) encenderCapitulo(id, bonus.id);
  }
  return resultado;
}

/* La revelación para dispositivos que no pueden con el 3D. */
function revelarSin3D(id, sinFallar, resultado) {
  sonar("arpegio");
  vibrar([30, 50, 30]);
  const p = porId(id);
  pintar(`
    <div class="oraculo-abierta">
      <img src="${p.imagen || "imagenes/pantallas/dorso.webp"}" alt="">
      <div><h2>¡Apareció ${p.nombre}!</h2><p>${p.titulo}</p>${sinFallar ? "<p>Sin fallar ni una vez</p>" : ""}</div>
      <div class="botones">
        <a class="boton boton--oro" href="coleccion.html?ver=${encodeURIComponent(id)}">Ver su carta</a>
        <button class="boton" id="oraculo-otra">Abrir otra</button>
      </div>
    </div>`, { calma: true });
  document.getElementById("oraculo-otra").addEventListener("click", iniciarConsulta);
  setTimeout(() => contarLoQueEncendio(resultado), 900);
}

function contarLoQueEncendio(resultado) {
  if (resultado.vinculos.length) {
    const v = resultado.vinculos[0];
    avisar(`Eso encendió un capítulo de ${porId(v.personajeId) ? porId(v.personajeId).nombre : v.personajeId}`, "capitulo");
  }
  if (resultado.setsNuevos.length) {
    setTimeout(() => {
      const s = setPorId(resultado.setsNuevos[0]);
      if (s) avisar(`¡Completaste el set «${s.nombre}»! Mirá la vitrina en tu colección`, "laurel");
    }, resultado.vinculos.length ? 3700 : 0);
  }
}

/* ---------- Consulta: abanico + deseo + acceso dorada ----------
   Nuevo punto de entrada. En vez de arrancar el desafío contra un secreto al
   azar, se muestran TAM_ABANICO cartas veladas para que la jugadora elija a quién
   perseguir; el desafío que ya existía corre recién al elegir una. */

function poolComun()   { return candidatosSinDescubrir().filter(p => p.tier !== "dorado"); }
function poolDoradas() { return candidatosSinDescubrir().filter(p => p.tier === "dorado"); }

/* Nombre visible de cada cualidad. Sustantivos a propósito: no marcan
   género, así la pista no delata de entrada si es un héroe o una heroína
   (un adjetivo como "astuta" resolvería media carta sola). El orden de las
   claves también sirve de desempate estable. */
const NOMBRE_CUALIDAD = {
  fuerza: "fuerza",
  astucia: "astucia",
  valentia: "valentía",
  magia: "magia",
  liderazgo: "liderazgo",
  bondad: "bondad"
};

/* Pista de una carta velada: sus dos cualidades más altas, nunca el nombre.
   Antes decía la mitología y el título ("Griega · Reina de las amazonas"),
   que con este roster prácticamente regalaba la carta. Dos cualidades dejan
   varios candidatos posibles y el desafío se sostiene. El desempate por
   orden de clave hace que una misma carta muestre siempre la misma pista. */
function pistaVeladaDe(p) {
  const attrs = p.atributos || {};
  const top = Object.keys(NOMBRE_CUALIDAD)
    .filter(k => typeof attrs[k] === "number")
    .map((k, i) => ({ k, valor: attrs[k], i }))
    .sort((a, b) => b.valor - a.valor || a.i - b.i)
    .slice(0, 2)
    .map(x => NOMBRE_CUALIDAD[x.k]);

  if (!top.length) return "Un héroe o dios del mundo antiguo";
  const frase = top.join(" y ");
  return frase.charAt(0).toUpperCase() + frase.slice(1);
}

function componerAbanico() {
  let pool = poolComun();
  const elegidos = [];
  const deseo = deseoActual();

  // El deseo entra al abanico común solo si no es dorado (las doradas tienen
  // su propia consulta). Sesga, no garantiza, salvo piedad suave.
  const deseoComun = (deseo && porId(deseo).tier !== "dorado") ? deseo : null;
  if (deseoComun && pool.some(p => p.id === deseoComun)) {
    const forzar = estado.oraculo.abanicosSinDeseo >= PIEDAD_DESEO;
    if (forzar || Math.random() < PROB_DESEO) {
      elegidos.push(deseoComun);
      pool = pool.filter(p => p.id !== deseoComun);
      estado.oraculo.abanicosSinDeseo = 0;
    } else {
      estado.oraculo.abanicosSinDeseo++;
    }
    guardarEstado();
  }

  for (const p of mezclar(pool)) {
    if (elegidos.length >= TAM_ABANICO) break;
    elegidos.push(p.id);
  }
  return mezclar(elegidos); // que el deseado no caiga siempre en la misma posición
}

function pantallaTodoDescubierto() {
  pintar(`
    <div class="vacio placa">
      ${iconoUI("laurel")}
      <h2>¡Descubriste a todos!</h2>
      <p>No queda nadie escondido en Delfos. Ahora falta encender todas sus historias.</p>
      <a class="boton boton--oro" href="coleccion.html">Ver mi colección</a>
    </div>`);
}

function iniciarConsulta() {
  if (!candidatosSinDescubrir().length) { pantallaTodoDescubierto(); return; }

  const abanico = componerAbanico();
  const hayDoradas = poolDoradas().length > 0;
  const deseo = deseoActual();

  const main = pintar(`
    <p class="guia">${abanico.length ? "Elegí a quién querés descubrir" : "Quedan solo los legendarios"}</p>
    <div class="oraculo-abanico oraculo-abanico--${abanico.length}" style="--n:${abanico.length}">
      ${abanico.map(id => `
        <button class="oraculo-velada" data-id="${id}">
          <span class="oraculo-carta${deseo === id ? " oraculo-carta--oro" : ""}" aria-hidden="true"></span>
          <span class="oraculo-pista">${pistaVeladaDe(porId(id))}${deseo === id ? "<small>Tu deseo</small>" : ""}</span>
        </button>`).join("")}
    </div>
    <div class="oraculo-pie">
      ${hayDoradas ? `
        <button class="boton boton--oro" id="oraculo-acceso-dorada">Consulta dorada<small>Alguien legendario te espera</small></button>` : ""}
      ${deseo
        ? `<span class="oraculo-deseo">${iconoUI("deseo")}Tu deseo: ${porId(deseo).nombre}
             <button class="moneda" id="oraculo-deseo-quitar" aria-label="Quitar el deseo"><span>${iconoUI("cerrar")}</span></button>
           </span>`
        : `<button class="boton boton--llano" id="oraculo-deseo-pedir">${iconoUI("deseo")}Pedir un deseo</button>`}
    </div>`);

  main.querySelectorAll(".oraculo-velada").forEach((b, i) =>
    b.addEventListener("click", () => elegirDelAbanico(b.dataset.id, i)));
  const alTocar = (id, hace) => { const b = document.getElementById(id); if (b) b.addEventListener("click", hace); };
  alTocar("oraculo-acceso-dorada", abrirConsultaDorada);
  alTocar("oraculo-deseo-pedir", abrirSelectorDeseo);
  alTocar("oraculo-deseo-quitar", () => { quitarDeseo(); iniciarConsulta(); });
}

let eligiendo = false;
async function elegirDelAbanico(id, i) {
  if (eligiendo || abriendo) return;
  eligiendo = true;
  sonar("carga");
  if (sala) await sala.elige(i);
  eligiendo = false;
  if (modo === "facil") desafioFacil(id); else desafioDificil(id);
}


/* ---------- Modo fácil ---------- */

function pistaFacilDe(p) {
  if (Array.isArray(p.pistas_historia)) return p.pistas_historia[1];
  return `Un héroe o dios de mitología ${gentilicioMitologia(p.mitologia)}, con dones como «${(p.dones || [])[0] || "algo especial"}».`;
}

/* Nombra una mitología de la que NO es. Prefiere una que descarte a alguno de
   los nombres que siguen en juego. */
function pistaDeOtraMitologia(p, quedan) {
  const ajenas = lista => mezclar([...new Set(lista)].filter(m => m !== p.mitologia))[0];
  const cual = ajenas(quedan.map(id => porId(id).mitologia)) || ajenas(personajes.map(x => x.mitologia));
  return `No es de la mitología ${gentilicioMitologia(cual)}`;
}

/* La carta elegida suelta pistas hasta que se la adivina. El descubrimiento se
   guarda apenas acierta: si se cierra el juego en plena animación, la carta ya
   es suya. "Volver" deja el abanico tal como estaba. */
async function desafioFacil(id) {
  if (abriendo) return;
  abriendo = true;
  const p = porId(id);
  let resultado = null;
  try {
    const m = await carta3d;
    if (!m) throw new Error("sin 3D");
    let dichas = 0;
    const que = await conSalaEnPausa(m.abrirConPistas({
      personaje: p,
      pistas: p.pistas_historia,
      descarta: quedan => pistaDeOtraMitologia(p, quedan),
      nombres: m.elegirNombres(p, candidatosSinDescubrir()),
      alPista: () => sonar("estrella", dichas++),
      alErrar: () => { sonar("error"); vibrar(60); },
      alAcertar: () => { resultado = registrarDescubrimiento(id, false); sonar("carga"); },
      alEstallar: SONIDO_ESTALLIDO,
      alFinal: () => finalDeApertura(p, false, () => resultado)
    }));
    despuesDeApertura(que, id);
  } catch (e) {
    if (resultado) revelarSin3D(id, false, resultado);
    else desafioFacilSin3D(id);
  } finally {
    abriendo = false;
  }
}

/* El desafío con una sola pista y la grilla de nombres, sin 3D. */
function desafioFacilSin3D(id) {
  secretoFacil = id;
  erroresFacil = 0;
  const sinDescubrir = candidatosSinDescubrir();
  const decoys = mezclar(sinDescubrir.filter(p => p.id !== secretoFacil)).slice(0, Math.min(4, sinDescubrir.length - 1));
  candidatosFacil = mezclar([secretoFacil, ...decoys.map(p => p.id)]);
  renderFacil();
}

function renderFacil() {
  const main = pintar(`
    <div class="oraculo-guardian">
      <span class="oraculo-carta" aria-hidden="true"></span>
      <div class="placa"><h2>¿Quién es?</h2><p>${pistaFacilDe(porId(secretoFacil))}</p></div>
      <p class="guia" id="oraculo-feedback-facil" aria-live="polite">Tocá quién creés que es</p>
      <div class="oraculo-opciones">
        ${candidatosFacil.map(id => `<button class="boton" data-id="${id}">${porId(id).nombre}</button>`).join("")}
      </div>
    </div>`, { calma: true });
  main.querySelectorAll(".oraculo-opciones .boton").forEach(b => b.addEventListener("click", () => onTapFacil(b.dataset.id, b)));
}

function onTapFacil(id, boton) {
  if (id === secretoFacil) {
    revelar(id, false);
    return;
  }
  erroresFacil++;
  boton.classList.add("mal");
  sonar("error");
  document.getElementById("oraculo-feedback-facil").textContent = "Mmm, esa no es… ¡probá con otra!";
  setTimeout(() => { boton.classList.remove("mal"); boton.disabled = true; }, 500);
}

/* ---------- Modo difícil ---------- */

function pistasDe(p) {
  if (Array.isArray(p.pistas_deduccion) && p.pistas_deduccion.length === 3) return p.pistas_deduccion;
  // Sin pistas escritas todavía: el desafío sigue jugable solo con el
  // feedback paramétrico de atributos (fallback genérico, nunca romper).
  return [
    `Un héroe o dios de mitología ${gentilicioMitologia(p.mitologia)}.`,
    "Sus atributos van a aparecer al comparar cada intento.",
    `Uno de sus dones es «${(p.dones || [])[0] || "un don propio"}».`
  ];
}

function desafioDificil(id) {
  secretoDificil = id;
  pistasReveladasDificil = 1;
  erroresDificil = 0;
  intentosDificil = [];
  busquedaDificil = "";
  renderDificil(true);
}

function flechaComparacion(valorSecreto, valorIntento) {
  if (valorSecreto === valorIntento) return { icono: "listo", clase: "igual", dice: "igual" };
  if (valorSecreto > valorIntento) return { icono: "sube", clase: "mayor", dice: "tiene más" };
  return { icono: "baja", clase: "menor", dice: "tiene menos" };
}

function feedbackParametrico(intento) {
  const secreto = porId(secretoDificil);
  const misma = intento.mitologia === secreto.mitologia;
  return `
    <div class="oraculo-intento">
      <div class="oraculo-intento-nombre">${intento.nombre}<small class="${misma ? "si" : ""}">${iconoUI(intento.mitologia, "icono-ui--inline")}${misma ? "Es de su mitología" : "Es de otra mitología"}</small></div>
      <div class="oraculo-intento-attrs">${ATRIBUTOS_ORACULO.map(a => {
        const f = flechaComparacion(secreto.atributos[a.clave], intento.atributos[a.clave]);
        return `<span class="${f.clase}" role="img" aria-label="${a.nombre}: ${f.dice}" title="${a.nombre}: ${f.dice}">${iconoUI(a.icono)}${iconoUI(f.icono)}</span>`;
      }).join("")}</div>
    </div>`;
}

function renderDificil(alEmpezar = false) {
  const pistas = pistasDe(porId(secretoDificil)).slice(0, pistasReveladasDificil);
  const main = pintar(`
    <div class="oraculo-mesa">
      <span class="oraculo-carta" aria-hidden="true"></span>
      <div class="placa">
        <h2>Pistas de Delfos</h2>
        <ol>${pistas.map(texto => `<li>${texto}</li>`).join("")}</ol>
        ${pistasReveladasDificil < 3 ? `<p class="falta">Con cada fallo aparece otra</p>` : ""}
      </div>
    </div>
    ${intentosDificil.length ? `
      <div class="oraculo-intentos">
        ${intentosDificil.map(feedbackParametrico).join("")}
        <p class="oraculo-clave"><span class="mayor">${iconoUI("sube")}el secreto tiene más</span><span class="menor">${iconoUI("baja")}tiene menos</span><span class="igual">${iconoUI("listo")}igual</span></p>
      </div>` : ""}
    <label class="campo">${iconoUI("buscar")}<input type="search" id="oraculo-buscador" placeholder="¿Quién es? Buscá su nombre" autocomplete="off" aria-label="Buscar un nombre"></label>
    <div class="oraculo-lista" id="oraculo-lista"></div>
    <button class="boton boton--llano" id="oraculo-dejar">Elegir otra carta</button>`, { calma: true, nuevas: alEmpezar });
  listaConBuscador(busquedaDificil, texto => { busquedaDificil = texto; }, onGuessDificil, intentosDificil.map(p => p.id));
  document.getElementById("oraculo-dejar").addEventListener("click", iniciarConsulta);
  if (alEmpezar) main.scrollTop = 0;
}

/* La lista de nombres sin descubrir, con su buscador (difícil y deseo). */
function listaConBuscador(busqueda, alBuscar, alElegir, probados = []) {
  const campo = document.getElementById("oraculo-buscador"), lista = document.getElementById("oraculo-lista");
  const llenar = () => {
    const hay = candidatosSinDescubrir().filter(p => normalizar(p.nombre).includes(normalizar(campo.value)));
    lista.innerHTML = hay.map(p => `<button class="renglon" data-id="${p.id}"${probados.includes(p.id) ? " disabled" : ""}>${p.nombre}</button>`).join("") || "<p>Nadie coincide con esa búsqueda</p>";
    if (sala) sala.mide();
  };
  campo.value = busqueda;
  campo.addEventListener("input", () => { alBuscar(campo.value); llenar(); });
  lista.addEventListener("click", e => { const b = e.target.closest("[data-id]"); if (b) alElegir(b.dataset.id); });
  llenar();
}

function onGuessDificil(id) {
  if (id === secretoDificil) {
    revelar(id, erroresDificil === 0);
    return;
  }
  sonar("error");
  erroresDificil++;
  intentosDificil.unshift(porId(id));
  if (erroresDificil <= 2) pistasReveladasDificil = erroresDificil + 1;
  busquedaDificil = "";
  renderDificil();
}

/* ---------- Consulta dorada (guardián) ----------
   Las doradas quedan fuera del abanico común: se llega por la consulta dorada,
   con una pregunta guardián (campo `preguntas` del JSON). Acertar la revela.
   Fallar o cancelar la devuelve al pool: nunca se pierde, nunca bloquea
   (regla de oro). Funciona en las tres dificultades. */
function abrirConsultaDorada() {
  const doradas = poolDoradas();
  if (!doradas.length) { iniciarConsulta(); return; }

  // Si el deseo es una dorada sin descubrir, la consulta apunta a ella.
  const deseo = deseoActual();
  const idDeseoDorado = (deseo && doradas.some(p => p.id === deseo)) ? deseo : null;
  doradaEnConsulta = idDeseoDorado || alAzar(doradas).id;

  const p = porId(doradaEnConsulta);
  preguntaDorada = (p.preguntas && p.preguntas.length) ? alAzar(p.preguntas) : null;
  // En el JSON la correcta suele venir primera: se mezclan las opciones para
  // que no se pueda acertar tocando siempre la de arriba.
  if (preguntaDorada) preguntaDorada = mezclarOpciones(preguntaDorada);

  // Sin pregunta escrita: nunca bloquear por falta de contenido, se revela directo.
  if (!preguntaDorada) { revelar(doradaEnConsulta, false); return; }

  const main = pintar(`
    <div class="oraculo-guardian">
      <span class="oraculo-carta oraculo-carta--oro" aria-hidden="true"></span>
      <span class="oraculo-pista">${pistaVeladaDe(p)}</span>
      <div class="placa"><h2>El guardián te pregunta</h2><p>${preguntaDorada.texto}</p></div>
      <div class="oraculo-opciones" id="oraculo-guardian-opciones">
        ${preguntaDorada.opciones.map((op, i) => `<button class="boton" data-i="${i}">${op}</button>`).join("")}
      </div>
      <button class="boton boton--llano" id="oraculo-dorada-luego">Mejor la busco después</button>
    </div>`, { calma: true });

  main.querySelectorAll("#oraculo-guardian-opciones .boton").forEach(b =>
    b.addEventListener("click", () => responderGuardian(Number(b.dataset.i), b)));
  document.getElementById("oraculo-dorada-luego").addEventListener("click", iniciarConsulta);
}

/* Devuelve una copia de la pregunta con las opciones en orden al azar y el
   índice de la correcta actualizado. */
function mezclarOpciones(pregunta) {
  const indices = pregunta.opciones.map((_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return { ...pregunta, opciones: indices.map(i => pregunta.opciones[i]), correcta: indices.indexOf(pregunta.correcta) };
}

function responderGuardian(indice, boton) {
  if (indice === preguntaDorada.correcta) { revelar(doradaEnConsulta, false); return; }

  // Sin bloqueo: se marca el error, se muestra la correcta, la dorada vuelve
  // al pool para otro día. No se pierde ni se castiga.
  sonar("error");
  boton.classList.add("mal");
  document.querySelectorAll("#oraculo-guardian-opciones .boton").forEach((b, i) => {
    b.disabled = true;
    if (i === preguntaDorada.correcta) b.classList.add("bien");
  });
  document.getElementById("oraculo-dorada-luego").textContent = "Volver al Oráculo";
}

/* ---------- Selector de deseo ----------
   Un deseo por perfil: aparece más seguido en el abanico, pero igual hay que
   descubrirlo (no lo regala). */
function abrirSelectorDeseo() {
  pintar(`
    <p class="guia">¿A quién te gustaría descubrir?<br>Va a aparecer más seguido, pero igual hay que adivinarlo</p>
    <label class="campo">${iconoUI("deseo")}<input type="search" id="oraculo-buscador" placeholder="Buscá un nombre" autocomplete="off" aria-label="Buscar un nombre"></label>
    <div class="oraculo-lista" id="oraculo-lista"></div>
    <button class="boton boton--llano" id="oraculo-dejar">Mejor sin deseo</button>`, { calma: true });
  listaConBuscador("", () => {}, id => { fijarDeseo(id); iniciarConsulta(); });
  document.getElementById("oraculo-dejar").addEventListener("click", iniciarConsulta);
}

/* ---------- Cambio de modo ---------- */

function cambiarModo(nuevo) {
  modo = nuevo;
  for (const m of ["facil", "dificil"]) {
    const boton = document.getElementById("modo-" + m);
    boton.classList.toggle("activo", modo === m);
    boton.setAttribute("aria-pressed", String(modo === m));
  }
  iniciarConsulta();
}

/* ---------- Arranque ---------- */

async function iniciar() {
  try {
    await cargarPersonajes();
  } catch (e) {
    document.getElementById("oraculo-main").innerHTML =
      `<div class="vacio placa"><p>No pude cargar las cartas. Si abriste el archivo directo,
       probá servirlo con un servidor local (ver README).</p></div>`;
    return;
  }

  cargarEstado();
  reconciliarVinculos();

  // Dificultad por partida (CLAUDE.md): en partida fácil el Oráculo queda
  // fijo en modo fácil y en partida difícil queda fijo en difícil. Solo en
  // normal se elige el modo consulta por consulta. Fallar en difícil nunca
  // bloquea el descubrimiento: solo se pierde la versión especial del
  // capítulo (regla de oro intacta).
  const dificultadPartida = dificultadActual();
  const elige = dificultadPartida === "normal";
  document.getElementById("oraculo-dilema").classList.toggle("oculto", !elige);
  if (elige) {
    document.getElementById("modo-facil").addEventListener("click", () => cambiarModo("facil"));
    document.getElementById("modo-dificil").addEventListener("click", () => cambiarModo("dificil"));
    cambiarModo(new URLSearchParams(location.search).get("modo") === "dificil" ? "dificil" : "facil");
  } else {
    cambiarModo(dificultadPartida);
  }
  encenderSala();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

iniciar();
