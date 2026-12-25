/* Núcleo compartido — estado, perfiles, personajes y capítulos, audio y utilidades.
   Todo módulo del hub (Colección, Oráculo, El Cielo de los Mitos, y los que
   sigan) carga este archivo antes que el suyo propio: es la única fuente de
   verdad sobre qué descubrió y qué encendió la jugadora. Ver CLAUDE.md:
   "Fuente de datos única... Estado único versionado en localStorage". */

const CLAVE_GUARDADO = "feli-mitos-v2";
const CLAVE_VIEJA_V1 = "feli-cartas-v1";
const MAX_PERFILES = 5;

/* Dificultad por partida (CLAUDE.md "Dificultad por partida"): se elige una
   sola vez, al crear el perfil, y no existe forma de cambiarla dentro de la
   partida — ni UI ni setter acá, a propósito. Para jugar en otra dificultad
   se crea otro perfil. Los módulos la leen con dificultadActual() y ajustan
   exigencia (pistas, intentos, feedback), nunca contenido ni acceso. */
const DIFICULTADES = ["facil", "normal", "dificil"];
const NOMBRE_DIFICULTAD = { facil: "Fácil", normal: "Normal", dificil: "Difícil" };
const ICONO_DIFICULTAD = { facil: "facil", normal: "normal", dificil: "dificil" };

/* Registro único de mitologías soportadas. Al sumar una nueva (p. ej. egipcia),
   agregarla acá y sumar su glifo en iconos-ui.js y sus estilos `.mito-<id>` /
   `.contador-mito--<id>` en estilos.css. Colección y Oráculo leen esta lista
   en lugar de mantener nombres, filtros y paletas duplicados. */
const MITOLOGIAS = [
  {
    id: "griega",
    nombre: "Griega",
    corto: "GRIEGA",
    gentilicio: "griega",
    acento: "#ffd867",
    suave: "rgba(255, 236, 170, .9)",
    linea: "rgba(255, 216, 103, .45)",
    estallido: { acc: "#ffd867", acc2: "#ff9e6b" },
    ornamento: "greca"
  },
  {
    id: "nordica",
    nombre: "Nórdica",
    corto: "NÓRDICA",
    gentilicio: "nórdica",
    acento: "#d6ecff",
    suave: "rgba(214, 236, 255, .92)",
    linea: "rgba(214, 236, 255, .45)",
    estallido: { acc: "#8fd3ff", acc2: "#e8f4ff" },
    ornamento: "nudo"
  },
  {
    id: "romana",
    nombre: "Romana",
    corto: "ROMANA",
    gentilicio: "romana",
    acento: "#e8a884",
    suave: "rgba(232, 168, 132, .92)",
    linea: "rgba(232, 168, 132, .45)",
    estallido: { acc: "#ffb08a", acc2: "#ffd867" },
    ornamento: "laurel"
  },
  {
    id: "egipcia",
    nombre: "Egipcia",
    corto: "EGIPCIA",
    gentilicio: "egipcia",
    acento: "#5fd3c4",
    suave: "rgba(95, 211, 196, .92)",
    linea: "rgba(95, 211, 196, .45)",
    estallido: { acc: "#4fe0cc", acc2: "#ffd867" },
    ornamento: "greca"
  },
  {
    id: "hindu",
    nombre: "Hindú",
    corto: "HINDÚ",
    gentilicio: "hindú",
    acento: "#ff8fc0",
    suave: "rgba(255, 154, 77, .92)",
    linea: "rgba(255, 154, 77, .45)",
    estallido: { acc: "#ff8fc0", acc2: "#ffb060" },
    ornamento: "laurel"
  },
  {
    id: "azteca",
    nombre: "Azteca",
    corto: "AZTECA",
    gentilicio: "azteca",
    acento: "#7ddc7a",
    suave: "rgba(125, 220, 122, .92)",
    linea: "rgba(125, 220, 122, .45)",
    estallido: { acc: "#52d9a0", acc2: "#ffd867" },
    ornamento: "greca"
  }
];

function mitologiaPorId(id) {
  return MITOLOGIAS.find(m => m.id === id) || null;
}

function nombreMitologia(id) {
  const m = mitologiaPorId(id);
  return m ? m.nombre : id;
}

function nombreMitologiaCorto(id) {
  const m = mitologiaPorId(id);
  return m ? m.corto : String(id || "").toUpperCase();
}

function gentilicioMitologia(id) {
  const m = mitologiaPorId(id);
  return m ? m.gentilicio : id;
}

/* Mazo inicial curado por Willy (ver Documentacion/sesion_actual.md, que es
   su versión legible). Ya no se aplica solo: un perfil nuevo o recién
   reiniciado arranca en 0 cartas. Esta lista se carga a mano desde Opciones
   → "Cargar mazo inicial curado" (cargarMazoCurado), para cuando Willy
   decida usarla. */
const DESBLOQUEADAS_INICIALES = [
  "teseo", "heracles", "penelope", "atlas", "odiseo", "atenea", "perseo", "dedalo",
  "zeus", "hera", "poseidon", "hades", "demeter", "persefone", "hestia", "apolo",
  "artemisa", "ares", "afrodita", "pandora", "fenix", "psique", "paris", "nike",
  "thor", "loki", "odin", "freya", "heimdall", "sif", "tyr", "sigurd", "valquirias",
  "romulo_remo"
];

/* Cuántos capítulos le corresponden como mínimo a cada tier (regla 6 de
   CLAUDE.md: piso dorado 3, plateado 2, normal 1). El techo es regla de
   contenido, no de código: dorado no tiene techo, plateado 4, normal 3. Este
   piso solo se usa para no dar por completa una historia que todavía no tiene
   todos sus capítulos diseñados. */
const TIER_MINIMO = { dorado: 3, plateado: 2, normal: 1 };

/* Nombre amigable del módulo que enciende cada capítulo, a partir del campo
   "fuente" (formato "modulo:condicion"). Los módulos de olas futuras figuran
   para que la pista velada diga algo real. */
const NOMBRE_MODULO_FUENTE = {
  cielo: "El Cielo de los Mitos",
  oraculo: "el Oráculo en modo difícil",
  ordena: "Ordená el Mito",
  mapa: "el Mapa del Héroe",
  espejo: "el Espejo de los Mundos",
  reliquia: "Las Reliquias",
  encrucijada: "La Encrucijada"
};

/* ---------- Sets temáticos latentes (spec funcional §6) ----------
   Cada set se revela cuando todos sus integrantes están descubiertos: pantalla
   de logro con el Súper ¿Por qué? (la explicación antropológica del patrón
   común entre culturas). Los tags_secretos del JSON son los clasificadores
   latentes que lo sostienen. "Los Más Valientes" queda pendiente de
   redefinición (spec §6) y no se incluye todavía. El texto de superPorque
   se completa desde datos_ola1.json al cargar personajes. */
const SETS_TEMATICOS = [
  {
    id: "mentes_maestras", nombre: "Mentes Maestras",
    integrantes: ["odiseo", "loki", "dedalo", "prometeo", "hermes"],
    superPorque: "", estado: "publicado"
  },
  {
    id: "senores_clima", nombre: "Señores del Clima",
    integrantes: ["zeus", "thor", "poseidon", "njord"],
    superPorque: "", estado: "publicado"
  },
  {
    id: "tejedoras_destino", nombre: "Tejedoras del Destino",
    integrantes: ["penelope", "aracne", "ariadna", "frigg"],
    superPorque: "", estado: "publicado"
  },
  {
    id: "guardianes", nombre: "Guardianes",
    integrantes: ["heimdall", "cerbero", "atlas", "esfinge"],
    superPorque: "", estado: "publicado"
  },
  {
    id: "mensajeros", nombre: "Mensajeros",
    integrantes: ["hermes", "iris", "ratatosk"],
    superPorque: "", estado: "publicado"
  }
];

/* Sobres al azar e hilos del destino (reglas en spec_funcional §3). */
const SOBRES_DE_REGALO = 3;
const HILOS = { plateado: 3, dorado: 4 };        // cuántos teje el tapiz de cada héroe
const EN_EL_TELAR = { plateado: 3, dorado: 2 };  // tapices empezados a la vez
const CONTENIDO_SOBRE = ["normal", "normal", "plateado", "plateado", "dorado"];
const PROB_DESEO = 0.6;                          // chance de que salga el deseado, si puede salir

let personajes = [];
let datos = null;   // el contenido completo de feli-mitos-v2 (todos los perfiles)
let estado = null;  // atajo: datos.perfiles[datos.perfilActivo]

/* ---------- Perfiles (spec funcional §0.1: hasta 5 slots) ---------- */

function perfilNuevo(nombre, dificultad) {
  const global = { descubiertos: [], capitulos: {}, completas: [], logros: [] };
  return {
    nombre: nombre || "Jugadora",
    dificultad: DIFICULTADES.includes(dificultad) ? dificultad : "normal",
    creado: new Date().toISOString().slice(0, 10),
    global,
    coleccion: { vistas: [], favoritas: [] },
    oraculo: { fecha: "", modo: "facil", resueltas: [], deseo: null, abanicosSinDeseo: 0 },
    cielo: { completadas: [] },
    sets: { revelados: [] },
    sobres: { tengo: SOBRES_DE_REGALO, mesa: [], telar: {} },
    tutorial: "pendiente" // hasta que termina o saltea el recorrido de la portada (tutorial.js)
  };
}

/* Garantiza la forma interna de un perfil venga de donde venga (migración,
   versión anterior del formato, edición manual). Nadie pierde progreso. */
function normalizarPerfil(p) {
  // Los perfiles anteriores a la dificultad por partida quedan en "normal".
  const base = perfilNuevo(p && typeof p.nombre === "string" ? p.nombre : undefined, p && p.dificultad);
  if (!p || typeof p !== "object") return base;
  const g = p.global && typeof p.global === "object" ? p.global : {};
  if (typeof p.creado === "string") base.creado = p.creado;
  // Las partidas de antes del recorrido no lo tienen: no se les abre solo.
  if (p.tutorial !== "pendiente") delete base.tutorial;
  if (Array.isArray(g.descubiertos)) base.global.descubiertos = g.descubiertos;
  base.global.capitulos = g.capitulos && typeof g.capitulos === "object" ? g.capitulos : {};
  // "completas" reemplaza al viejo "doradas" (spec §0.1): personajes con
  // historia completa ya celebrada, sin importar el tier.
  base.global.completas = Array.isArray(g.completas) ? g.completas : (Array.isArray(g.doradas) ? g.doradas : []);
  base.global.logros = Array.isArray(g.logros) ? g.logros : [];
  if (p.coleccion && Array.isArray(p.coleccion.vistas)) base.coleccion = { ...p.coleccion, favoritas: Array.isArray(p.coleccion.favoritas) ? p.coleccion.favoritas : [] };
  if (p.oraculo && typeof p.oraculo === "object") {
    base.oraculo = {
      fecha: typeof p.oraculo.fecha === "string" ? p.oraculo.fecha : "",
      modo: p.oraculo.modo === "dificil" ? "dificil" : "facil",
      resueltas: Array.isArray(p.oraculo.resueltas) ? p.oraculo.resueltas : [],
      deseo: typeof p.oraculo.deseo === "string" ? p.oraculo.deseo : null,
      abanicosSinDeseo: Number.isInteger(p.oraculo.abanicosSinDeseo) ? p.oraculo.abanicosSinDeseo : 0
    };
  }
  if (p.cielo && Array.isArray(p.cielo.completadas)) base.cielo = p.cielo;
  if (p.sets && Array.isArray(p.sets.revelados)) base.sets = p.sets;
  // Una partida anterior a los sobres conserva todo y recibe los de regalo.
  if (p.sobres && Array.isArray(p.sobres.mesa) && p.sobres.telar && Number.isInteger(p.sobres.tengo)) base.sobres = p.sobres;
  // "mapa" y "ordena" no se declaran en perfilNuevo (cada módulo inicializa su
  // propio namespace de forma perezosa, ver estadoMapa()/estadoOrdena() en sus
  // JS), pero si no se preservan acá quedan afuera del perfil normalizado y la
  // próxima guardarEstado() los borra: el progreso de esos módulos desaparece
  // en el siguiente reload. Mismo criterio que cielo/sets arriba.
  if (p.mapa && Array.isArray(p.mapa.completados)) base.mapa = p.mapa;
  if (p.arbol && Array.isArray(p.arbol.vistos)) base.arbol = p.arbol;
  if (p.ordena && Array.isArray(p.ordena.completados)) base.ordena = p.ordena;
  if (p.espejo && Array.isArray(p.espejo.completados)) base.espejo = p.espejo;
  if (p.reliquias && Array.isArray(p.reliquias.completados)) base.reliquias = p.reliquias;
  if (p.encrucijada && Array.isArray(p.encrucijada.completados)) base.encrucijada = p.encrucijada;
  if (p.duelo && Number.isInteger(p.duelo.jugados)) base.duelo = p.duelo;
  // Minijuegos de las mitologías nuevas (modulos/aventura.js, progresoAventura()).
  // `pagados`: las partes que ya dieron su sobre. Volver a jugar borra `completos`, no esto.
  for (const id of ["balanza", "puente", "mictlan"]) if (p[id] && Array.isArray(p[id].completos)) {
    const { completos, pagados } = p[id];
    // antes, el puente y el viaje daban un solo sobre, al final: cuenta como el de la primera parte
    base[id] = { ...p[id], pagados: Array.isArray(pagados) ? pagados : id === "balanza" ? [...completos] : completos.includes("final") ? [AVENTURAS[id].partes[0]] : [] };
  }
  // Preguntas de lectura de la partida difícil (app.js, estadoLectura()).
  if (p.lectura && Array.isArray(p.lectura.leidos)) base.lectura = p.lectura;
  for (const id of base.global.descubiertos) {
    if (!base.global.capitulos[id]) base.global.capitulos[id] = ["base"];
  }
  return base;
}

function listaPerfiles() {
  return datos.perfiles.map((p, i) => ({
    indice: i,
    nombre: p.nombre,
    dificultad: DIFICULTADES.includes(p.dificultad) ? p.dificultad : "normal",
    activo: i === datos.perfilActivo,
    descubiertos: p.global.descubiertos.length
  }));
}

function crearPerfil(nombre, dificultad) {
  if (datos.perfiles.length >= MAX_PERFILES) return -1;
  datos.perfiles.push(perfilNuevo((nombre || "").trim() || `Perfil ${datos.perfiles.length + 1}`, dificultad));
  guardarEstado();
  return datos.perfiles.length - 1;
}

/* Dificultad de la partida activa. Única puerta de lectura para los módulos;
   no hay contraparte de escritura (ver comentario de DIFICULTADES). */
function dificultadActual() {
  return estado && DIFICULTADES.includes(estado.dificultad) ? estado.dificultad : "normal";
}

function cambiarPerfil(indice) {
  if (indice < 0 || indice >= datos.perfiles.length) return false;
  datos.perfilActivo = indice;
  estado = datos.perfiles[indice];
  aplicarTextosDificil();
  guardarEstado();
  return true;
}

/* Borrar perfil: solo desde el menú de utilidades de Willy, con doble
   confirmación a cargo de la UI. Siempre queda al menos un perfil. */
function borrarPerfil(indice) {
  if (datos.perfiles.length <= 1 || indice < 0 || indice >= datos.perfiles.length) return false;
  datos.perfiles.splice(indice, 1);
  if (datos.perfilActivo >= datos.perfiles.length) datos.perfilActivo = 0;
  estado = datos.perfiles[datos.perfilActivo];
  guardarEstado();
  return true;
}

function reiniciarPerfilActivo() {
  // Reiniciar borra el progreso pero no es una puerta trasera para cambiar
  // la dificultad: la partida conserva la que se eligió al crearla.
  datos.perfiles[datos.perfilActivo] = perfilNuevo(estado.nombre, estado.dificultad);
  estado = datos.perfiles[datos.perfilActivo];
  guardarEstado();
}

/* Acción manual desde Opciones: suma el mazo curado de Willy al perfil
   activo sin pisar progreso existente. Devuelve cuántas cartas sumó. */
function cargarMazoCurado() {
  let sumadas = 0;
  for (const id of DESBLOQUEADAS_INICIALES) {
    if (estado.global.descubiertos.includes(id)) continue;
    estado.global.descubiertos.push(id);
    if (!estado.global.capitulos[id]) estado.global.capitulos[id] = ["base"];
    sumadas++;
  }
  guardarEstado();
  return sumadas;
}

/* ---------- Persistencia y migración ---------- */

function cargarEstado() {
  datos = null;
  try {
    const crudo = localStorage.getItem(CLAVE_GUARDADO);
    if (crudo) {
      const d = JSON.parse(crudo);
      if (d && Array.isArray(d.perfiles) && d.perfiles.length) {
        datos = {
          perfilActivo: Number.isInteger(d.perfilActivo) && d.perfilActivo >= 0 && d.perfilActivo < d.perfiles.length ? d.perfilActivo : 0,
          perfiles: d.perfiles.slice(0, MAX_PERFILES).map(normalizarPerfil)
        };
      } else if (d && typeof d === "object") {
        // feli-mitos-v2 con el formato anterior (objeto único sin perfiles):
        // se envuelve como perfil 0 (spec §0.1).
        datos = { perfilActivo: 0, perfiles: [normalizarPerfil(d)] };
      }
    }
  } catch (e) { /* estado corrupto: se sigue con la migración o un perfil nuevo */ }

  // Migración obligatoria desde feli-cartas-v1 (CLAUDE.md): el progreso viejo
  // se convierte en el primer perfil. La jugadora no pierde nada.
  if (!datos) {
    try {
      const viejo = localStorage.getItem(CLAVE_VIEJA_V1);
      if (viejo) {
        const v1 = JSON.parse(viejo);
        if (v1 && Array.isArray(v1.desbloqueadas)) {
          datos = {
            perfilActivo: 0,
            perfiles: [normalizarPerfil({
              nombre: "Jugadora",
              global: {
                descubiertos: v1.desbloqueadas,
                capitulos: v1.capitulosEncendidos && typeof v1.capitulosEncendidos === "object" ? v1.capitulosEncendidos : {},
                completas: Array.isArray(v1.celebrados) ? v1.celebrados : []
              },
              cielo: v1.cielo && Array.isArray(v1.cielo.completadas) ? v1.cielo : { completadas: [] }
            })]
          };
        }
      }
    } catch (e) { /* v1 corrupto: perfil nuevo */ }
  }

  if (!datos) datos = { perfilActivo: 0, perfiles: [perfilNuevo("Jugadora")] };
  estado = datos.perfiles[datos.perfilActivo];
  aplicarTextosDificil();

  guardarEstado();
  // La key vieja se borra recién después de guardar la nueva con éxito.
  try {
    if (localStorage.getItem(CLAVE_GUARDADO)) localStorage.removeItem(CLAVE_VIEJA_V1);
  } catch (e) { /* sin localStorage: nada que borrar */ }
}

function guardarEstado() {
  try {
    localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(datos));
  } catch (e) { /* sin localStorage (modo incógnito): el juego sigue, sin persistir */ }
  document.dispatchEvent(new Event("estado-guardado")); // el contador de sobres e hilos (pantalla.js) se pone al día
}

/* ---------- Copia de la partida ----------
   Un archivo con un perfil, que se guarda y se lee en el dispositivo (no se
   manda a ningún lado). Al recuperarlo se suma a los que haya. Las copias
   viejas, con todos los perfiles, se leen igual: se suman de a uno. */

function guardarCopia() {
  const nombre = estado.nombre.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "perfil";
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob([JSON.stringify({ perfilActivo: 0, perfiles: [estado] })], { type: "application/json" }));
  enlace.download = `mundo-de-mitos-${nombre}-${new Date().toLocaleDateString("sv")}.json`;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
}

// devuelve la copia lista para usar, o null si el archivo no es una partida
function leerCopia(texto) {
  try {
    const d = JSON.parse(texto);
    if (!Array.isArray(d.perfiles) || !d.perfiles.length || !d.perfiles.every(p => Array.isArray(p?.global?.descubiertos))) return null;
    d.perfiles.forEach(p => { p.nombre = String(p.nombre || "Jugadora").replace(/[<>&"]/g, "").slice(0, 24); });
    return { perfilActivo: d.perfilActivo, perfiles: d.perfiles.slice(0, MAX_PERFILES) };
  } catch (e) { return null; }
}

// los perfiles de este dispositivo que se llaman igual que el de la copia
function perfilesIguales(nombre) {
  const igual = n => n.trim().toLocaleLowerCase("es");
  return datos.perfiles.map((p, i) => i).filter(i => igual(datos.perfiles[i].nombre) === igual(nombre));
}

// el perfil que el juego crea solo la primera vez, todavía sin usar
function perfilSinUsar(p) {
  return p.nombre === "Jugadora" && !p.global.descubiertos.length && p.sobres.tengo === SOBRES_DE_REGALO && !p.sobres.mesa.length;
}

/* Pone el perfil de una copia en el lugar `indice`, o al final si es -1, y lo
   deja como el que se está jugando. */
function ponerPerfil(copiado, indice = -1) {
  const p = normalizarPerfil(copiado);
  if (indice < 0) {
    // dos perfiles con el mismo nombre no se distinguirían: el nuevo lleva número
    const nombre = p.nombre;
    for (let n = 2; perfilesIguales(p.nombre).length; n++) p.nombre = `${nombre.slice(0, 21)} ${n}`;
    indice = datos.perfiles.length;
  }
  datos.perfiles[indice] = p;
  cambiarPerfil(indice);
}

/* ---------- Personajes ----------
   Un personaje solo entra al juego en vivo cuando tiene al menos un capítulo
   "publicado" (ver regla de despliegue de CLAUDE.md). Mientras tanto puede
   vivir tranquilo en personajes.json, listo para cuando Willy lo publique. */

/* Los que todavía no salieron: la Colección muestra su lugar en gris. No entran
   al Oráculo ni a ninguna cuenta, y no se guarda quiénes son. */
let personajesEnCamino = [];

async function cargarPersonajes() {
  const respuesta = await fetch("data/personajes.json");
  const todos = await respuesta.json();
  const publicado = p => (p.capitulos || []).some(c => c.estado === "publicado");
  personajes = todos.filter(publicado);
  personajesEnCamino = todos.filter(p => !publicado(p)).map(p => ({ mitologia: p.mitologia, tier: p.tier }));
  // Un capítulo en borrador no existe para el juego: si quedara, la carta mostraría
  // un casillero velado que no se puede abrir y nunca llegaría a "Historia completa".
  personajes.forEach(p => { p.capitulos = p.capitulos.filter(c => c.estado === "publicado"); });
  cargarSuperPorques();
  await cargarTextosDificil();
  document.dispatchEvent(new Event("personajes-listos"));
  return personajes;
}

/* Textos más densos para la partida Difícil. Viven aparte, en
   capitulos_dificil.json (clave "personaje|capitulo" con titulo, texto y
   porque), para que Fácil y Normal sigan leyendo personajes.json tal cual.
   aplicarTextosDificil() cambia en el lugar los campos del capítulo según la
   dificultad del perfil activo; así ningún módulo necesita saber que existen
   dos versiones. Si el archivo falta, todos leen el texto de siempre. */
let textosDificil = {};

async function cargarTextosDificil() {
  try {
    const r = await fetch("data/capitulos_dificil.json");
    textosDificil = await r.json();
  } catch (e) { textosDificil = {}; }
  aplicarTextosDificil();
}

function aplicarTextosDificil() {
  if (!estado || !personajes.length) return; // se vuelve a llamar desde cargarEstado
  const dificil = dificultadActual() === "dificil";
  for (const p of personajes) {
    for (const c of p.capitulos || []) {
      if (!c._base) c._base = { titulo: c.titulo, texto: c.texto, porque: c.porque };
      const nuevo = dificil ? textosDificil[`${p.id}|${c.id}`] : null;
      c.titulo = nuevo && nuevo.titulo ? nuevo.titulo : c._base.titulo;
      c.texto = nuevo && nuevo.texto ? nuevo.texto.replace(/\n\n/g, "<br><br>") : c._base.texto;
      c.porque = nuevo && nuevo.porque ? nuevo.porque : c._base.porque;
    }
  }
}

/* Los Súper ¿Por qué? de los sets viven en datos_ola1.json para no inflar
   este archivo. Si el fetch falla, los sets se revelan igual con un texto
   genérico: nunca bloquear el juego por un texto. */
async function cargarSuperPorques() {
  try {
    const r = await fetch("data/datos_ola1.json");
    const d = await r.json();
    for (const s of SETS_TEMATICOS) {
      if (d.superPorques && d.superPorques[s.id]) s.superPorque = d.superPorques[s.id];
    }
  } catch (e) { /* sin archivo: texto genérico en la UI */ }
}

function porId(id) {
  return personajes.find(p => p.id === id);
}

/* No hay campo de género en el contrato de datos (CLAUDE.md §4) y no se
   agrega uno solo para esto: el `titulo` de cada personaje ya empieza
   siempre con el artículo correcto ("El rey...", "La reina..."), así que
   alcanza como señal para elegir pronombre en textos generados. */
function esFemenino(p) {
  return typeof p.titulo === "string" && p.titulo.startsWith("La ");
}

/* ---------- Descubrimiento y vínculos ---------- */

function estaDesbloqueada(id) {
  return estado.global.descubiertos.includes(id);
}

/* ---------- Deseo del Oráculo ----------
   Un solo deseo activo por perfil. Hace más probable que salga de un sobre, sin
   garantizarlo; si es de plata o de oro, su tapiz entra al telar. Se limpia solo cuando el deseado se descubre. A
   diferencia de la dificultad, el deseo SÍ tiene setter: es una elección de la
   jugadora, no un parámetro fijo de la partida. */
function deseoActual() {
  const id = estado.oraculo.deseo;
  if (!id) return null;
  if (estaDesbloqueada(id)) { estado.oraculo.deseo = null; guardarEstado(); return null; }
  return porId(id) ? id : null;
}

function fijarDeseo(id) {
  estado.oraculo.deseo = (porId(id) && !estaDesbloqueada(id)) ? id : null;
  estado.oraculo.abanicosSinDeseo = 0;
  guardarEstado();
}

function quitarDeseo() {
  estado.oraculo.deseo = null;
  guardarEstado();
}

/* Capítulos con fuente "vinculo:<id>": se encienden solos cuando el personaje
   vinculado entra a descubiertos. El chequeo es bidireccional y corre en el
   mismo evento de descubrimiento (doc de olas §3.1): al descubrir a X se
   revisan los capítulos de X que apunten a personajes ya descubiertos, y los
   capítulos de los ya descubiertos que apunten a X. */
function encenderVinculosDe(nuevoId) {
  const encendidos = [];
  for (const p of personajes) {
    if (!estaDesbloqueada(p.id)) continue;
    for (const c of capitulosDe(p)) {
      if (!c.fuente || !c.fuente.startsWith("vinculo:")) continue;
      const objetivo = c.fuente.slice(8);
      const aplica = p.id === nuevoId ? estaDesbloqueada(objetivo) : objetivo === nuevoId;
      if (aplica && !capitulosEncendidosDe(p.id).includes(c.id)) {
        encenderCapitulo(p.id, c.id);
        encendidos.push({ personajeId: p.id, capituloId: c.id, titulo: c.titulo, publicado: c.estado === "publicado" });
      }
    }
  }
  return encendidos;
}

/* Devuelve lo que el descubrimiento disparó, para que el módulo que llamó
   pueda contarlo: capítulos encendidos por vínculo y sets recién completados.
   Es el momento que enseña la mecánica sin explicarla (doc de olas §3.1). */
function desbloquear(id) {
  if (estaDesbloqueada(id)) return { vinculos: [], setsNuevos: [] };
  estado.global.descubiertos.push(id);
  sacarDeLosSobres(id);
  encenderCapitulo(id, "base");
  const vinculos = encenderVinculosDe(id);
  vinculos.push(...cobrarAventuras().map(a => ({ personajeId: a.personaje.id, capituloId: a.capitulo.id })));
  const setsNuevos = revisarSets();
  guardarEstado();
  return { vinculos, setsNuevos };
}

/* Pasada de reconciliación: enciende todo vínculo que corresponda al estado
   actual (migraciones, contenido publicado cuando ambos personajes ya estaban
   descubiertos). Se llama al iniciar cada módulo, después de
   cargarPersonajes + cargarEstado. */
function reconciliarVinculos() {
  const encendidos = [];
  for (const p of personajes) {
    if (!estaDesbloqueada(p.id)) continue;
    for (const c of capitulosDe(p)) {
      if (!c.fuente || !c.fuente.startsWith("vinculo:")) continue;
      if (estaDesbloqueada(c.fuente.slice(8)) && !capitulosEncendidosDe(p.id).includes(c.id)) {
        encenderCapitulo(p.id, c.id);
        encendidos.push({ personajeId: p.id, capituloId: c.id });
      }
    }
  }
  encendidos.push(...cobrarAventuras().map(a => ({ personajeId: a.personaje.id, capituloId: a.capitulo.id })));
  const setsNuevos = revisarSets();
  if (encendidos.length || setsNuevos.length) guardarEstado();
  return { vinculos: encendidos, setsNuevos };
}

/* ---------- Sobres e hilos del destino ----------
   De cada sobre salen cartas de bronce cerradas e hilos de plata o de oro. Todo
   queda en la mesa hasta que se lo adivina: nada se pierde. Cada hilo teje una
   parte del tapiz de un héroe y el último es decir quién es.

   estado.sobres = {
     tengo: sobres sin abrir,
     mesa:  [{ id }]  carta de bronce  |  [{ id, paso, intento, enredado }]  hilo,
     telar: { id: hilos ya ganados }
   }
   `paso` es qué desafío del tapiz trae ese hilo, desde 0. */

const esHilo = cosa => Number.isInteger(cosa.paso);
const hilosDe = p => HILOS[p.tier] || 0;
const hilosGanados = id => estado.sobres.telar[id] || 0;
const esUltimoHilo = cosa => cosa.paso === hilosDe(porId(cosa.id)) - 1;
const enLaMesa = id => estado.sobres.mesa.filter(c => c.id === id).length;

/* Un personaje descubierto por otro camino (una constelación, el mazo inicial)
   deja la mesa y el telar. */
function sacarDeLosSobres(id) {
  estado.sobres.mesa = estado.sobres.mesa.filter(c => c.id !== id);
  delete estado.sobres.telar[id];
}

function ordenarSobres() {
  const s = estado.sobres;
  for (const id of new Set([...Object.keys(s.telar), ...s.mesa.map(c => c.id)])) if (!porId(id) || estaDesbloqueada(id)) sacarDeLosSobres(id);
  // una carta que pasó de oro a plata teje menos hilos: sobran los de más y siempre queda el último
  for (const id of new Set([...Object.keys(s.telar), ...s.mesa.filter(esHilo).map(c => c.id)])) {
    const total = hilosDe(porId(id));
    if (!total) continue;
    const suyos = s.mesa.filter(c => c.id === id);
    if (hilosGanados(id) < total && hilosGanados(id) + suyos.length <= total && suyos.every(c => c.paso < total)) continue;
    const ganados = Math.min(hilosGanados(id), total - 1);
    if (id in s.telar) s.telar[id] = ganados;
    suyos.slice(0, total - ganados).forEach((c, i) => c.paso = ganados + i);
    s.mesa = s.mesa.filter(c => c.id !== id || suyos.indexOf(c) < total - ganados);
  }
  // una carta que pasó a bronce ya no se teje: si tenía hilos, queda cerrada en la mesa
  for (const id of new Set([...Object.keys(s.telar), ...s.mesa.filter(esHilo).map(c => c.id)])) {
    if (hilosDe(porId(id))) continue;
    const empezada = hilosGanados(id) || enLaMesa(id);
    sacarDeLosSobres(id);
    if (empezada) s.mesa.push({ id });
  }
  guardarEstado();
}

// los tapices empezados de un metal que todavía pueden recibir un hilo
function tapicesConLugar(tier) {
  return Object.keys(estado.sobres.telar).filter(id => porId(id).tier === tier && hilosGanados(id) + enLaMesa(id) < hilosDe(porId(id)));
}

/* Saca una cosa al azar de ese metal, o null si por ahora no queda ninguna. Los
   hilos van a unos pocos tapices a la vez, para que se vayan completando. */
function sortear(tier) {
  const { telar, mesa } = estado.sobres, deseo = deseoActual();
  const elegir = ids => ids.includes(deseo) && Math.random() < PROB_DESEO ? deseo : alAzar(ids);
  const sinSalir = personajes.filter(p => p.tier === tier && !estaDesbloqueada(p.id) && !(p.id in telar) && !enLaMesa(p.id)).map(p => p.id);
  if (!hilosDe({ tier })) return sinSalir.length ? { id: elegir(sinSalir) } : null;
  // el deseado entra al telar aunque esté lleno
  if (sinSalir.includes(deseo)) { telar[deseo] = 0; sinSalir.splice(sinSalir.indexOf(deseo), 1); }
  while (sinSalir.length && Object.keys(telar).filter(id => porId(id).tier === tier).length < EN_EL_TELAR[tier]) {
    telar[sinSalir.splice(Math.floor(Math.random() * sinSalir.length), 1)[0]] = 0;
  }
  const ids = tapicesConLugar(tier);
  if (!ids.length) return null;
  const id = elegir(ids);
  return { id, paso: hilosGanados(id) + mesa.filter(c => c.id === id).length, intento: 0, enredado: false };
}

/* Lo que se puede intentar ahora. Un hilo enredado espera al próximo sobre, y el
   último de un tapiz, a que estén los demás. */
function sePuedeIntentar(cosa) {
  return !esHilo(cosa) || (!cosa.enredado && (!esUltimoHilo(cosa) || hilosGanados(cosa.id) === cosa.paso));
}

// un hilo se cuenta solo si ahora mismo se puede responder. La partida puede traer
// personajes que ya no están publicados o que cambiaron de metal (ver ordenarSobres)
function hilosParaIntentar() {
  return estado.sobres.mesa.filter(c => esHilo(c) && porId(c.id) && hilosDe(porId(c.id)) && !estaDesbloqueada(c.id) && sePuedeIntentar(c)).length;
}

function quedaAlgoPorSalir() {
  return personajes.some(p => !estaDesbloqueada(p.id) && (hilosDe(p) ? hilosGanados(p.id) + enLaMesa(p.id) < hilosDe(p) : !enLaMesa(p.id)));
}

function desenredar() {
  estado.sobres.mesa.forEach(c => { if (c.enredado) { c.enredado = false; c.intento++; } });
}

/* Abre un sobre y devuelve lo que salió. Si un metal se acabó, su lugar lo ocupa
   otro. También suelta los hilos enredados. */
function abrirSobre() {
  if (!estado.sobres.tengo) return [];
  estado.sobres.tengo--;
  desenredar();
  const salio = [];
  for (const tier of CONTENIDO_SOBRE) {
    const cosa = [tier, "plateado", "dorado", "normal"].reduce((hay, t) => hay || sortear(t), null);
    if (cosa) { estado.sobres.mesa.push(cosa); salio.push(cosa); }
  }
  guardarEstado();
  return salio;
}

function ganarHilo(cosa) {
  estado.sobres.telar[cosa.id] = hilosGanados(cosa.id) + 1;
  estado.sobres.mesa.splice(estado.sobres.mesa.indexOf(cosa), 1);
  guardarEstado();
}

/* Un error no pierde el hilo. Si ya no queda nada por salir de un sobre, no hay
   a qué esperar: se suelta enseguida. */
function enredarHilo(cosa) {
  cosa.enredado = true;
  if (!quedaAlgoPorSalir()) desenredar();
  guardarEstado();
}

/* La pregunta de un hilo. En los de plata sobra una: es la del segundo intento. */
function preguntaDeHilo(cosa) {
  const p = porId(cosa.id), lista = p.preguntas || [];
  return lista[cosa.intento % 2 && lista.length >= hilosDe(p) ? lista.length - 1 : cosa.paso] || null;
}

/* Las pistas que cuelgan del tapiz: una por hilo, la del que se está intentando
   incluida. Las más reveladoras quedan para el final. */
function pistasDelTapiz(p, cuantas) {
  return [...(p.pistas_deduccion || []).slice(0, 2), ...(p.pistas_historia || []).slice(0, 1)].slice(0, Math.min(cuantas, hilosDe(p) - 1));
}

/* ---------- Cómo se ganan los sobres ----------
   Uno por cada aventura terminada por primera vez. Si no queda ninguna nueva,
   repetir también da, así nunca se traba.
   El Duelo de Cartas queda afuera de esta lista a propósito: hace falta otra persona,
   y si contara como aventura pendiente, repetir las demás no daría sobre hasta jugarlo.
   El suyo lo da modulos/duelo.js, al terminar el primero. */

const MODULOS_AVENTURA = {
  cielo:  { nombre: "El Cielo de los Mitos", href: id => `cielo.html?const=${id}` },
  ordena: { nombre: "Ordená el Mito",        href: id => `ordena.html?mito=${id}` },
  mapa:   { nombre: "El Mapa del Héroe",     href: id => `mapa.html?viaje=${id}` },
  espejo: { nombre: "Espejo de los Mundos",  href: () => "espejo.html" },
  encrucijada: { nombre: "La Encrucijada",      href: () => "encrucijada.html" },
  reliquias:   { nombre: "Las Reliquias",       href: () => "reliquias.html" },
  balanza:     { nombre: "La Balanza de Maat",  href: () => "balanza.html" },
  puente:      { nombre: "El Puente de Rama",   href: () => "puente.html" },
  mictlan:     { nombre: "El Viaje al Mictlán", href: () => "mictlan.html" }
};
let aventuras = null;
let sobreRecienGanado = false; // lo lee la hoja del capítulo (pantalla.js)

async function cargarAventuras() {
  if (aventuras) return aventuras;
  const leer = async archivo => [await (await fetch(archivo)).json()].flat().filter(x => x.estado === "publicado");
  try {
    const [cielo, ordena, mapa, encrucijada, reliquias, balanza, puente, mictlan, espejo] = await Promise.all([
      ...["constelaciones", "mitos_ordena", "viajes", "encrucijadas", "reliquias", "balanza", "puente", "mictlan"].map(a => leer(`data/${a}.json`)), cargarParesEspejo()]);
    aventuras = [
      ...cielo.map(c => ({ modulo: "cielo", id: c.id, heroes: [c.personajeId] })),
      ...ordena.map(m => ({ modulo: "ordena", id: m.id, heroes: [m.personaje] })),
      ...mapa.map(v => ({ modulo: "mapa", id: v.id, heroes: [v.personajeAsociado] })),
      ...(espejo || []).map(e => ({ modulo: "espejo", id: e.id, mundo: e.mundo, heroes: [e.griego, e.nordico] })),
      ...encrucijada.map(d => ({ modulo: "encrucijada", id: d.id, heroes: [], alguno: d.respuestas.map(r => r.personaje) })),
      ...reliquias.map(r => ({ modulo: "reliquias", id: r.id, heroes: [r.personaje], pide: r.condicion })),
      ...Object.entries({ balanza, puente, mictlan }).flatMap(([modulo, publicado]) => publicado.length ? AVENTURAS[modulo].partes.map(id => ({ modulo, id, heroes: [] })) : [])
    ];
  } catch (e) { aventuras = null; }
  return aventuras;
}

function aventuraHecha({ modulo, id }) {
  const hechas = estado[modulo]?.pagados || estado[modulo]?.completadas || estado[modulo]?.completados || estado[modulo]?.completos || [];
  // en La Encrucijada se guarda también a quién se mandó
  return modulo === "encrucijada" ? hechas.some(h => h.startsWith(`${id}:`)) : hechas.includes(id);
}

const CARTAS_PARA_ENCRUCIJADA = 8; // con menos puede no alcanzar para armar la mano

/* "modulo:id": lo que hay que haber jugado para ganar una reliquia. En los
   minijuegos cuenta la parte jugada aunque después se haya vuelto a empezar, y
   "final" quiere decir que se jugaron todas. */
function condicionCumplida(condicion) {
  const [modulo, id] = condicion.split(":");
  if (!AVENTURAS[modulo]) return aventuraHecha({ modulo, id });
  const jugadas = [...(estado[modulo]?.pagados || []), ...(estado[modulo]?.completos || [])];
  return jugadas.includes(id) || jugadas.includes("final");
}

function aventuraDisponible(a) {
  if (!a.heroes.every(estaDesbloqueada)) return false;
  if (a.modulo === "espejo") return espejoAbierto(a.mundo);
  if (a.alguno) return estado.global.descubiertos.length >= CARTAS_PARA_ENCRUCIJADA && a.alguno.some(estaDesbloqueada);
  if (a.pide) return condicionCumplida(a.pide);
  return true;
}

const aventurasNuevas = () => (aventuras || []).filter(a => aventuraDisponible(a) && !aventuraHecha(a));
// los pares del Espejo quedan unidos y las reliquias, rescatadas: no se vuelven a jugar
const aventurasParaRepetir = () => (aventuras || []).filter(a => aventuraDisponible(a) && aventuraHecha(a) && !["espejo", "reliquias"].includes(a.modulo));

/* La llama cada módulo al terminar una aventura, ya guardada. `nueva`: si era la
   primera vez. Devuelve si hubo sobre. */
function ganarSobre(nueva) {
  sobreRecienGanado = quedaAlgoPorSalir() && (nueva || (!!aventuras && !aventurasNuevas().length));
  if (sobreRecienGanado) { estado.sobres.tengo++; guardarEstado(); }
  return sobreRecienGanado;
}

/* Los minijuegos dan un sobre por parte, la primera vez que se la completa. Paga
   también las que se hayan completado antes de esta regla. Devuelve cuántos dio. */
function pagarPartes(id) {
  const e = estado[id], deben = AVENTURAS[id].partes.filter(t => e.completos.includes(t) && !e.pagados.includes(t));
  if (!deben.length || !quedaAlgoPorSalir()) return 0;
  e.pagados.push(...deben);
  estado.sobres.tengo += deben.length;
  guardarEstado();
  return deben.length;
}

/* ---------- Aventuras: los minijuegos de las mitologías nuevas ----------
   Se juegan desde el principio, sin tener ninguna carta. Por eso siempre hay una
   aventura para ganar un sobre.
   `partes`: cada una da un sobre la primera vez.
   `tramos`: lo que hay que completar para terminar el juego. `premios`: qué
   capítulo enciende cada tramo; si falta la carta, queda guardado y se enciende al
   conseguirla. Al terminar el juego entero, regala un héroe dorado al azar de su
   `mitologia`, que se descubre en el Oráculo. */
const AVENTURAS = {
  balanza: { nombre: "La Balanza de Maat", mitologia: "egipcia", dorado: "héroe dorado egipcio", partes: ["tehutinejt", "setna", "mentira"], tramos: ["tehutinejt", "setna", "mentira"], premios: { tehutinejt: ["maat", "cuarenta_y_dos"], setna: ["osiris", "juez_difuntos"] } },
  puente: { nombre: "El Puente de Rama", mitologia: "hindu", dorado: "héroe dorado hindú", partes: ["dia1", "dia2", "dia3", "dia4", "dia5"], tramos: ["final"], premios: { final: ["rama", "puente"] } },
  mictlan: { nombre: "El Viaje al Mictlán", mitologia: "azteca", dorado: "héroe dorado azteca", partes: ["montanas", "serpiente", "lagartija", "viento", "rio"], tramos: ["final"], premios: { final: ["mictlantecuhtli", "guardian"] } }
};

const doradosDe = id => personajes.filter(p => p.tier === "dorado" && p.mitologia === AVENTURAS[id].mitologia);

/* El héroe de regalo de un juego: "listo" para descubrir, "guardado" hasta que se
   publiquen los dorados de su mitología, o null si no hay nada que dar. */
function regaloDeAventura(id) {
  if (estado[id]?.heroe || !AVENTURAS[id].tramos.every(t => estado[id]?.completos?.includes(t))) return null;
  const dorados = doradosDe(id);
  return !dorados.length ? "guardado" : dorados.some(p => !estaDesbloqueada(p.id)) ? "listo" : null;
}
const regalosListos = () => Object.keys(AVENTURAS).filter(id => regaloDeAventura(id) === "listo");

// elige al héroe y lo anota, para que cada juego regale uno solo; descubrirlo le toca a quien llama
function tomarRegalo(id) {
  estado[id].heroe = alAzar(doradosDe(id).filter(p => !estaDesbloqueada(p.id))).id;
  guardarEstado();
  return estado[id].heroe;
}

function cobrarAventuras() {
  const nuevos = [];
  // Una constelación trazada no regala cartas: el capítulo de una carta que
  // todavía no se tiene queda guardado y se enciende al conseguirla.
  const trazadas = estado.cielo?.completadas || [];
  for (const personaje of personajes.filter(p => estaDesbloqueada(p.id))) {
    for (const capitulo of capitulosDe(personaje)) {
      const [modulo, id] = (capitulo.fuente || "").split(":");
      if (modulo !== "cielo" || !trazadas.includes(id) || capitulosEncendidosDe(personaje.id).includes(capitulo.id)) continue;
      encenderCapitulo(personaje.id, capitulo.id);
      nuevos.push({ personaje, capitulo });
    }
  }
  for (const [id, { premios }] of Object.entries(AVENTURAS)) {
    for (const [tramo, [personajeId, capituloId]] of Object.entries(premios)) {
      if (!estado[id]?.completos?.includes(tramo)) continue;
      const personaje = porId(personajeId);
      if (!personaje || !estaDesbloqueada(personajeId)) continue;
      const capitulo = capitulosDe(personaje).find(c => c.id === capituloId);
      if (!capitulo || capitulo.estado !== "publicado" || capitulosEncendidosDe(personajeId).includes(capituloId)) continue;
      encenderCapitulo(personajeId, capituloId);
      nuevos.push({ personaje, capitulo });
    }
  }
  return nuevos;
}

/* ---------- Sets temáticos ---------- */

function setsPublicados() {
  return SETS_TEMATICOS.filter(s => s.estado === "publicado");
}

function setCompleto(s) {
  return s.integrantes.every(id => estaDesbloqueada(id));
}

/* Sets que se acaban de completar y todavía no se festejaron. */
function revisarSets() {
  const nuevos = [];
  for (const s of setsPublicados()) {
    if (setCompleto(s) && !estado.sets.revelados.includes(s.id)) {
      estado.sets.revelados.push(s.id);
      nuevos.push(s.id);
    }
  }
  return nuevos;
}

function setPorId(id) {
  return SETS_TEMATICOS.find(s => s.id === id);
}

/* ---------- Capítulos e historia por capas ----------
   No confundir con el campo "tier" de personajes.json (rareza estática del
   personaje): acá se resuelve cuántos capítulos ya encendió la jugadora y si
   eso alcanza para dar la historia por completa en su tier. */

function capitulosEncendidosDe(id) {
  return estado.global.capitulos[id] || [];
}

function encenderCapitulo(personajeId, capituloId) {
  const encendidos = estado.global.capitulos[personajeId] || (estado.global.capitulos[personajeId] = []);
  if (!encendidos.includes(capituloId)) {
    // una de bronce que ya se había festejado y después sumó capítulos vuelve a tener su cierre
    const p = porId(personajeId);
    if (p?.tier === "normal" && !historiaCompleta(p)) estado.global.completas = estado.global.completas.filter(id => id !== personajeId);
    encendidos.push(capituloId);
    guardarEstado();
  }
}

function capitulosDe(p) {
  return p.capitulos || [];
}

/* Un capítulo solo se muestra como contenido leíble (y solo cuenta para
   historiaCompleta) si la jugadora ya lo encendió Y Willy ya lo publicó.
   Sin este chequeo, cualquier módulo que encienda un capítulo todavía en
   borrador revelaría un texto sin aprobar — ver regla de despliegue de
   CLAUDE.md. Un capítulo encendido-pero-borrador sigue viéndose "velado",
   con una pista distinta a la de un capítulo todavía no alcanzado. */
function capituloListoParaMostrar(capitulo, encendido) {
  return encendido && capitulo.estado === "publicado";
}

/* Capítulos a mostrar en pantalla: los reales, más lugares vacíos hasta llegar
   al mínimo de su tier, para los que todavía no se diseñaron (ver roster_v3). */
function capitulosParaMostrar(p) {
  const reales = capitulosDe(p);
  const minimo = TIER_MINIMO[p.tier] || 1;
  const faltan = Math.max(0, minimo - reales.length);
  const pendientesDeDiseno = Array.from({ length: faltan }, (_, i) => ({
    id: `pendiente-${i}`,
    pendienteDeDiseno: true
  }));
  return [...reales, ...pendientesDeDiseno];
}

function historiaCompleta(p) {
  const reales = capitulosDe(p);
  const minimo = TIER_MINIMO[p.tier] || 1;
  if (reales.length < minimo) return false;
  const encendidos = capitulosEncendidosDe(p.id);
  return reales.every(c => capituloListoParaMostrar(c, encendidos.includes(c.id)));
}

function contarHistoriasCompletas() {
  return personajes.filter(p => estaDesbloqueada(p.id) && historiaCompleta(p)).length;
}

/* ---------- Pistas y navegación de capítulos velados ----------
   Regla transversal del doc de olas §2: cada capítulo velado dice en lenguaje
   natural dónde se gana, y el tap navega directo al módulo con el contenido
   pre-activado. `nombresConstelaciones` es un mapa opcional id → nombre que
   la Colección arma tras leer constelaciones.json. */

/* id de viaje → nombre, para que la pista diga cuál es. Lo llena quien lee viajes.json. */
const nombresViajes = {};

function pistaCapituloVelado(capitulo, encendido, nombresConstelaciones, personaje) {
  if (encendido) return "Ya lo desbloqueaste — el texto todavía se está terminando de escribir.";
  const fuente = capitulo.fuente || "";
  const [modulo, condicion] = fuente.split(":");

  if (modulo === "vinculo") {
    const otro = porId(condicion);
    const nombre = otro ? otro.nombre : "otro personaje";
    return `Descubrí a ${nombre} para encender este capítulo.`;
  }
  if (modulo === "cielo") {
    const nombre = nombresConstelaciones && nombresConstelaciones[condicion];
    const ancla = catalogosDestino && catalogosDestino.cielo && catalogosDestino.cielo.get(condicion);
    if (ancla && !estaDesbloqueada(ancla)) {
      const personajeAncla = porId(ancla);
      const nombreAncla = personajeAncla ? personajeAncla.nombre : "otro personaje";
      return `Primero descubrí a ${nombreAncla} — recién ahí vas a poder trazar ${nombre || "esa constelación"} en El Cielo de los Mitos y encender este capítulo.`;
    }
    return nombre
      ? `Trazá ${nombre} en El Cielo de los Mitos para encender este capítulo.`
      : "Se enciende trazando una constelación en El Cielo de los Mitos.";
  }
  if (AVENTURAS[modulo]) return `Jugá ${AVENTURAS[modulo].nombre} para encender este capítulo.`;
  if (modulo === "oraculo") {
    return "Resolvé el desafío del Oráculo en modo difícil, sin fallar ni una vez.";
  }
  if (modulo === "ordena") {
    return "Poné en orden su historia en Ordená el Mito para encender este capítulo.";
  }
  if (modulo === "mapa") {
    const viaje = nombresViajes[condicion];
    return `Recorré ${viaje ? `«${viaje}»` : "su viaje"} en El Mapa del Héroe para encender este capítulo.`;
  }
  if (modulo === "espejo") {
    // No nombra al compañero: decirlo de antemano resuelve media tarea del
    // módulo (handoff "subir la exigencia" §Cambio 5). Solo dice de qué
    // lado buscar, con el pronombre del personaje de esta carta.
    const esGriego = personaje && personaje.mitologia === "griega";
    const reflejo = porId(condicion);
    const mundo = (esGriego ? reflejo : personaje)?.mitologia === "egipcia" ? "egipcia" : "nordica";
    const zona = !esGriego ? "de Grecia" : mundo === "egipcia" ? "de Egipto" : "del norte";
    const femenino = personaje && esFemenino(personaje);
    const pronombre = femenino ? "ella" : "él";
    const busca = femenino ? "Buscala" : "Buscalo";
    // Si el reflejo todavía no fue descubierto, el par no existe en el
    // tablero del Espejo: mandar ahí sería un callejón sin salida. Primero
    // hay que descubrirlo, y eso pasa por el Oráculo — el mismo camino que
    // ya usan "vinculo" y las constelaciones con ancla velada.
    if (!estaDesbloqueada(condicion)) {
      return `Alguien ${zona} cuenta la misma idea que ${pronombre}, pero todavía no lo descubriste. Consultá al Oráculo.`;
    }
    // El reflejo ya está descubierto, pero el Espejo sigue empañado.
    if (!espejoAbierto(mundo)) {
      return `Alguien ${zona} cuenta la misma idea que ${pronombre}. El Espejo de los Mundos se abre cuando descubras más héroes de los dos mundos. Consultá al Oráculo.`;
    }
    return `Alguien ${zona} cuenta la misma idea que ${pronombre}. ${busca} en Espejo de los Mundos.`;
  }
  if (modulo === "reliquia") {
    return `Rescatá en Las Reliquias el objeto que ${personaje ? `cuenta la historia de ${personaje.nombre}` : "falta"} para encender este capítulo.`;
  }
  if (modulo === "encrucijada") {
    // No dice cuál es el desafío: saberlo de antemano regala la respuesta.
    return `Encontrá en La Encrucijada el problema que ${personaje ? personaje.nombre : "este personaje"} sabe resolver para encender este capítulo.`;
  }
  const nombre = NOMBRE_MODULO_FUENTE[modulo];
  return nombre
    ? `Se enciende jugando ${nombre} (llega en una próxima ola).`
    : "Se enciende jugando otro módulo (llega en una próxima ola).";
}

/* El Espejo se abre recién con ESPEJO_MIN_PARES pares completos descubiertos
   (los dos personajes del par). Antes de eso el tablero tiene tan pocas cartas
   que encontrar al reflejo de alguien es cuestión de descarte, y se siente
   como una trampa. Decisión de Willy, octubre 2026: el módulo queda cerrado
   (espejo empañado, sin cuenta) hasta llegar al mínimo. */
const ESPEJO_MIN_PARES = 6;
let paresEspejoPublicados = null;

async function cargarParesEspejo() {
  if (paresEspejoPublicados) return paresEspejoPublicados;
  try {
    const arr = await (await fetch("data/espejos.json")).json();
    paresEspejoPublicados = arr.filter(par => par.estado === "publicado").map(normalizarPar);
  } catch (e) { paresEspejoPublicados = null; }
  return paresEspejoPublicados;
}

/* Sin la lista cargada no bloqueamos (mismo criterio que los catálogos de
   destino: ante la duda se conserva el comportamiento previo). Cada mundo tiene
   su tablero, así que el mínimo se cuenta por mundo; sin `mundo`, alcanza con
   que haya alguno abierto. */
function espejoAbierto(mundo) {
  if (!paresEspejoPublicados) return true;
  return (mundo ? [mundo] : ["nordica", "egipcia"]).some(m => paresEspejoPublicados
    .filter(par => par.mundo === m && estaDesbloqueada(par.griego) && estaDesbloqueada(par.nordico))
    .length >= ESPEJO_MIN_PARES);
}

/* Cada par une a un griego con otro mundo. Los de Egipto guardan su lado en
   "egipcio": acá pasan a los mismos campos que usa el tablero ("nordico" es,
   para el código, el lado de abajo). */
function normalizarPar(par) {
  if (!par.egipcio) return { ...par, mundo: "nordica" };
  return { ...par, nordico: par.egipcio, capituloNordico: par.capituloEgipcio, mundo: "egipcia" };
}

/* Catálogos de destino: ids publicados de cada módulo de trazado/secuencia,
   para saber si un capítulo velado tiene realmente adónde llevar. Si el
   contenido escrito de un capítulo apunta a un mito/constelación/viaje que
   todavía no se construyó (o está en borrador), no queremos ofrecer un tap
   que caería en un destino genérico: mejor mostrarlo velado sin link hasta
   que el destino exista. Se cargan una vez desde la Colección. */
let catalogosDestino = null;

async function cargarCatalogosDestino() {
  if (catalogosDestino) return catalogosDestino;
  const leer = async (archivo) => {
    try {
      const arr = await (await fetch(archivo)).json();
      return new Set(arr.filter(x => x.estado === "publicado").map(x => x.id));
    } catch (e) { return null; } // sin catálogo: no bloqueamos el link (fallback al comportamiento previo)
  };
  // El Cielo necesita, además del id, el personaje ancla de cada constelación:
  // el catálogo de Cielo solo lista constelaciones de cartas ya desbloqueadas
  // (cielo.js: "el Cielo enciende capítulos, no descubre"), así que un capítulo
  // encendido por `tambienEnciende` en OTRA carta (ej. Atenea vía la
  // constelación de Andrómeda) recién tiene adónde ir cuando esa ancla ya
  // fue descubierta.
  const leerCielo = async () => {
    try {
      const arr = await (await fetch("data/constelaciones.json")).json();
      const mapa = new Map();
      arr.filter(x => x.estado === "publicado").forEach(x => mapa.set(x.id, x.personajeId));
      return mapa;
    } catch (e) { return null; }
  };
  const [cielo, ordena, mapa, reliquia, encrucijada] = await Promise.all([
    leerCielo(), leer("data/mitos_ordena.json"), leer("data/viajes.json"),
    leer("data/reliquias.json"), leer("data/encrucijadas.json"), cargarParesEspejo()
  ]);
  catalogosDestino = { cielo, ordena, mapa, reliquia, encrucijada };
  try {
    (await (await fetch("data/viajes.json")).json()).forEach(v => { nombresViajes[v.id] = v.nombre; });
  } catch (e) { /* sin archivo: la pista dice "su viaje" */ }
  return catalogosDestino;
}

/* href del módulo que enciende un capítulo velado, o null si todavía no hay
   adónde ir (módulos de olas futuras, o un destino que todavía no existe /
   está en borrador). Para "vinculo" el destino es el Oráculo: es el camino
   para descubrir al personaje que falta. */
function destinoCapituloVelado(capitulo) {
  const fuente = capitulo.fuente || "";
  const [modulo, condicion] = fuente.split(":");
  // Si conocemos el catálogo del módulo y el destino no está publicado ahí,
  // el link caería en un mito/constelación/viaje genérico: no lo ofrecemos.
  const existe = (mod) => !catalogosDestino || !catalogosDestino[mod] || catalogosDestino[mod].has(condicion);
  if (modulo === "cielo") {
    if (!existe("cielo")) return null;
    const ancla = catalogosDestino && catalogosDestino.cielo && catalogosDestino.cielo.get(condicion);
    // Si la constelación ancla todavía no está desbloqueada, el link a Cielo
    // caería en un catálogo sin esa constelación (dead end): mandamos al
    // Oráculo, el mismo camino que ya usa "vinculo" para descubrir a alguien.
    if (ancla && !estaDesbloqueada(ancla)) return "oraculo.html";
    return `cielo.html?const=${encodeURIComponent(condicion || "")}`;
  }
  if (AVENTURAS[modulo]) return `${modulo}.html`;
  if (modulo === "oraculo") return "oraculo.html?modo=dificil";
  if (modulo === "ordena") return existe("ordena") ? `ordena.html?mito=${encodeURIComponent(condicion || "")}` : null;
  if (modulo === "mapa") return existe("mapa") ? `mapa.html?viaje=${encodeURIComponent(condicion || "")}` : null;
  if (modulo === "reliquia") return existe("reliquia") ? `reliquias.html?reliquia=${encodeURIComponent(condicion || "")}` : null;
  if (modulo === "encrucijada") return existe("encrucijada") ? "encrucijada.html" : null;
  // El Espejo solo aparea pares con los DOS personajes descubiertos. Si el
  // reflejo todavía está velado, la carta no abre el módulo (no habría a
  // quién aparear): manda al Oráculo, igual que "vinculo".
  // Si además el módulo todavía está cerrado (menos de ESPEJO_MIN_PARES pares),
  // abrirlo mostraría el espejo empañado: el camino es el mismo, el Oráculo.
  if (modulo === "espejo") return estaDesbloqueada(condicion) && espejoAbierto() ? "espejo.html" : "oraculo.html";
  if (modulo === "vinculo") {
    return estaDesbloqueada(condicion) ? `coleccion.html?ver=${encodeURIComponent(condicion)}` : "oraculo.html";
  }
  return null;
}

/* ---------- Audio (WebAudio, sin archivos) ---------- */

let ctxAudio = null;
let sonidoActivo = localStorage.getItem("feli-sonido") !== "off";

function audioCtx() {
  if (!ctxAudio) ctxAudio = new (window.AudioContext || window.webkitAudioContext)();
  if (ctxAudio.state === "suspended") ctxAudio.resume();
  return ctxAudio;
}

function nota(freq, t0, dur, tipo = "sine", vol = .18) {
  const ctx = audioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = tipo;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ctx.currentTime + t0);
  gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + t0);
  osc.stop(ctx.currentTime + t0 + dur);
}

function sonar(nombre, extra) {
  if (!sonidoActivo) return;
  try {
    switch (nombre) {
      case "arpegio":   [523, 659, 784].forEach((f, i) => nota(f, i * .09, .3)); break;
      case "sello":     nota(880, 0, .25, "triangle", .22); nota(1320, .05, .2, "sine", .12); break;
      case "carga":     nota(196, 0, .5, "sawtooth", .08); break;
      case "impacto":   nota(90, 0, .3, "sine", .3); nota(60, 0, .35, "triangle", .2); break;
      case "fanfarria": [523, 659, 784, 1047].forEach((f, i) => nota(f, i * .11, .4, "triangle")); break;
      case "dosNotas":  nota(659, 0, .18); nota(880, .14, .25); break;
      case "correcto":  nota(784, 0, .15); nota(1047, .1, .3); break;
      case "estrella":  nota(440 + (extra || 0) * 55, 0, .3, "triangle"); break;
      case "error":     nota(200, 0, .2, "sine", .1); break;
    }
  } catch (e) { /* sin audio: no pasa nada */ }
}

function alternarSonido() {
  sonidoActivo = !sonidoActivo;
  localStorage.setItem("feli-sonido", sonidoActivo ? "on" : "off");
  dispatchEvent(new Event("mitos-sonido")); // la música de fondo (ambiente.js) también obedece
  return sonidoActivo;
}

/* ---------- Vibración (mobile) ---------- */

function vibrar(patron) {
  if (navigator.vibrate) navigator.vibrate(patron);
}

/* ---------- Utilidades genéricas ---------- */

/* Espera `ms`. Un toque en la pantalla la corta: ninguna animación obliga a esperar. */
function pausaConToque(ms) {
  return new Promise(listo => {
    const fin = () => { clearTimeout(reloj); removeEventListener("pointerdown", fin); listo(); };
    const reloj = setTimeout(fin, ms);
    addEventListener("pointerdown", fin);
  });
}

function normalizar(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function alAzar(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

function mezclar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/* Fondo de carta con 3 stops derivados del color base del personaje (Handoff v2 §3). */
function hexARgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function fondoCarta(colorCarta) {
  const [r, g, b] = hexARgb(colorCarta);
  const f = (x, k) => Math.round(x * k);
  const oscuro    = `rgb(${f(r, .63)},${f(g, .63)},${f(b, .63)})`;
  const masOscuro = `rgb(${f(r, .47)},${f(g, .47)},${f(b, .47)})`;
  return `linear-gradient(170deg, ${colorCarta} 0%, ${oscuro} 55%, ${masOscuro} 100%)`;
}
