#!/usr/bin/env node
/* Comprueba que todos los juegos se puedan resolver. No es parte del juego.

   Uso: node herramientas/validar_juegos.js [vueltas]

   Carga el mismo código que corre en la pantalla, arma cada tablero muchas veces
   en las tres dificultades y lo resuelve. En los juegos sin azar revisa los datos:
   que ningún nivel pida algo que no se puede tocar o completar.

   Juego nuevo: cada página .html de la raíz tiene que tener su control en JUEGOS
   (o estar en SIN_TABLERO). Si falta, este archivo da error. */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const RAIZ = path.join(__dirname, "..");
const VUELTAS = Number(process.argv[2]) || 300;
const NIVELES = ["facil", "normal", "dificil"];
const leer = a => fs.readFileSync(path.join(RAIZ, a), "utf8");
const datos = a => JSON.parse(leer("data/" + a + ".json"));
const personajes = (d => Array.isArray(d) ? d : d.personajes)(datos("personajes"));
const ids = new Set(personajes.map(p => p.id));

let errores = [];
const pide = (ok, mensaje) => { if (!ok && !errores.includes(mensaje)) errores.push(mensaje); };

/* Corre los archivos de un juego sin pantalla: el navegador es un muñeco que
   acepta cualquier cosa, y los datos nunca llegan, así que no arranca solo. */
function cargar(...archivos) {
  const nada = () => new Proxy(function () {}, {
    get: (_, k) => k === Symbol.toPrimitive ? () => "" : k === "then" ? undefined : nada(),
    set: () => true, apply: () => nada(), construct: () => nada()
  });
  const contexto = vm.createContext({
    document: nada(), window: nada(), localStorage: nada(), navigator: nada(), location: nada(), matchMedia: nada(),
    addEventListener() {}, removeEventListener() {}, setTimeout() {}, clearTimeout() {},
    fetch: () => new Promise(() => {}), console
  });
  for (const a of archivos) vm.runInContext(leer(a), contexto, { filename: a });
  return codigo => vm.runInContext(codigo, contexto);
}

/* ---------- El Puente de Rama: cinco días, cada uno se arma al azar ---------- */

function puente() {
  const j = cargar("nucleo.js", "modulos/puente-dias.js", "modulos/puente.js");
  j(`var NIVEL; dificultadActual = () => NIVEL; datosPuente = ${JSON.stringify(datos("puente"))};`);
  for (const nivel of NIVELES) {
    j(`NIVEL = "${nivel}"`);
    datos("puente").dias.forEach((d, i) => {
      const donde = `Puente, día ${i + 1} (${nivel})`;
      for (let v = 0; v < VUELTAS; v++) {
        j(`dia = ${i}; piedras = []; escollos = []; base = []; juego = JUEGOS_DEL_PUENTE[hoy().tipo] || null; juego ? juego.armar() : armarEncastre();`);
        if (d.tipo === "encastre") {
          pide(j(`!!resolver(libres(), piedras.filter(p => !p.en))`), `${donde}: las piedras no tapan el agua`);
        } else if (d.tipo === "lanzar") {
          // cada hueco se alcanza tirando: con la fuerza justa y corrigiendo el viento
          pide(j(`[...libres()].every(c => [-1, 0, 1].every(viento => {
            const [x, y] = c.split(",").map(Number), dx = (1 - (x - viento * .9)) / 1.5, dy = (y + 1) / 3.2;
            lanzar.pull = { dx, dy }; const q = lanzar.destino(); lanzar.pull = null;
            return dy >= .15 && dy <= 3 && Math.hypot(q.x + viento * .9 - x, q.y - y) < lanzar.CERCA[NIVEL];
          }))`), `${donde}: hay un hueco al que no se llega tirando`);
        } else if (d.tipo === "varas") {
          pide(j(`(() => {
            const sirve = (desde, suma, n) => suma === hoy().yojanas && (NIVEL === "facil" || n === varas.usar)
              || varas.varas.slice(desde).some((v, k) => suma + v.largo <= hoy().yojanas && sirve(desde + k + 1, suma + v.largo, n + 1));
            return sirve(0, 0, 0);
          })()`), `${donde}: ninguna combinación de varas mide el tramo`);
        } else if (d.tipo === "ardilla") {
          pide(j(`(() => {
            const L = libres();
            const sigue = c => !L.size || vecinasDe(c, L).some(v => { L.delete(clave(...v)); const bien = sigue(v); L.add(clave(...v)); return bien; });
            return sigue(ardilla.camino[0]);
          })()`), `${donde}: la ardilla no puede pasar por todos los huecos`);
        } else pide(false, `${donde}: el tipo «${d.tipo}» no tiene control`);
      }
    });
  }
}

/* ---------- El Viaje al Mictlán ---------- */

function mictlan() {
  const M = cargar("modulos/mictlan-reglas.js")("MICTLAN");
  const pasosViento = cargar("nucleo.js", "modulos/mictlan.js")("VIENTO.pasos");
  datos("mictlan").etapas.forEach(etapa => NIVELES.forEach((nivel, n) => {
    const donde = `Mictlán, ${etapa.id} (${nivel})`;
    for (let v = 0; v < VUELTAS; v++) {
      const t = M.sortear(etapa, [0, v % 2, 1][n], pasosViento[n]), e = M.inicio(t);
      if (etapa.id === "viento") {
        // desde cualquier reparo en el que se pueda quedar tiene que seguir habiendo camino
        const k = s => `${s.p}|${s.v}`, S = M.expuestas(t), borde = [e], vistos = new Set([k(e)]);
        while (borde.length) {
          const s = borde.pop();
          if (M.aSalvo(t, s, S)) pide(M.reparos(t, s, pasosViento[n]), `${donde}: hay un reparo sin salida`);
          for (let m = 0; m < 4; m++) {
            const q = M.paso(t, s, m);
            if (q && !q.llego && !vistos.has(k(q.e))) { vistos.add(k(q.e)); borde.push(q.e); }
          }
        }
      } else if (etapa.id === "rio") {
        const vistos = new Set([String(t.perro)]), borde = [t.perro];
        while (borde.length) {
          const [x, y] = borde.pop();
          for (const [dx, dy] of M.RUMBOS) {
            const p = [x + dx, y + dy];
            if (t.pisable(...p) && !vistos.has(String(p))) { vistos.add(String(p)); borde.push(p); }
          }
        }
        pide(vistos.has(String(t.meta)), `${donde}: las piedras cortan el río`);
      } else pide(M.camino(t, e), `${donde}: no hay camino hasta la llegada`);
    }
  }));
}

/* ---------- La Balanza de Maat ---------- */

function balanza() {
  datos("balanza").casos.forEach(c => {
    const donde = `Balanza, ${c.id}`;
    pide(c.frases.length >= 3, `${donde}: tiene menos de tres frases`);
    if (c.tipo === "frases") pide(new Set(c.frases.map(f => f.verdad)).size === 2, `${donde}: faltan frases verdaderas o falsas`);
    // la prueba tiene que caer entera dentro de un trozo que se pueda tocar
    else if (c.tipo === "pruebas") c.frases.forEach(f => pide(c.vida.some(h => h.split("|").some(t => f.prueba.some(p => t.includes(p)))), `${donde}: la prueba de «${f.dice}» no está en ningún trozo del cuento`));
    else if (c.tipo === "hermanos") c.frases.forEach(f => pide(f.mentira && f.verdad && f.mentira !== f.verdad, `${donde}: a «${f.tema}» le falta una de las dos versiones`));
    else pide(false, `${donde}: el tipo «${c.tipo}» no tiene control`);
  });
}

/* ---------- Ordená, Cielo, Mapa, Espejo ---------- */

function ordena() {
  datos("mitos_ordena").forEach(m => {
    const n = m.escenas.length;
    pide(m.ordenCorrecto.length === n && m.escenas.every((_, i) => m.ordenCorrecto.includes(i)), `Ordená, ${m.id}: el orden correcto no usa cada escena una vez`);
    pide(new Set(m.escenas.map(e => e.texto)).size > 1, `Ordená, ${m.id}: no hay nada que ordenar`);
  });
}

function cielo() {
  datos("constelaciones").forEach(c => {
    const donde = `Cielo, ${c.id}`, E = c.estrellas;
    pide(!c.estrellaInicio, `${donde}: se traza desde la primera estrella, estrellaInicio tiene que ser 0`);
    pide(E.every(p => p.every(n => n >= 0 && n <= 100)), `${donde}: hay una estrella fuera del cielo`);
    pide(E.every((p, i) => E.every((q, k) => i === k || Math.hypot(p[0] - q[0], p[1] - q[1]) >= 2)), `${donde}: hay dos estrellas encimadas`);
    pide(ids.has(c.personajeId), `${donde}: el personaje no existe`);
  });
}

function mapa() {
  datos("viajes").forEach(v => {
    const donde = `Mapa, ${v.id}`;
    pide(v.paradas.length > 0, `${donde}: no tiene paradas`);
    pide(v.paradas.every(p => p.lon >= -14 && p.lon <= 47 && p.lat >= 15 && p.lat <= 55), `${donde}: hay una parada fuera del mapa`);
    pide(v.paradas.every(p => p.ubicacionReferencia), `${donde}: falta la pista de una parada (Difícil)`);
    pide(ids.has(v.personajeAsociado), `${donde}: el personaje no existe`);
  });
}

function espejo() {
  const pares = datos("espejos");
  pares.forEach(p => pide(ids.has(p.griego) && ids.has(p.nordico || p.egipcio), `Espejo, ${p.id}: un personaje no existe`));
  pide(new Set(pares.map(p => p.griego + "|" + (p.nordico || p.egipcio))).size === pares.length, "Espejo: hay un par repetido");
}

/* ---------- La Lira de Orfeo: cada canción se arma al azar ---------- */

/* Se toca entera con las mismas reglas de la pantalla, con dos dedos y con uno.
   Antes de cada paso se hacen toques equivocados: no tienen que trabar nada. */
function lira() {
  const { cuerdasDe, componer, Canto } = cargar("ambiente.js", "modulos/lira-canciones.js")("({ cuerdasDe, componer, Canto })");
  const partes = datos("lira").partes;
  partes.forEach(p => pide(p.antes && p.como && p.estrofas.length === componer(p.id, "normal").length && p.final.titulo && p.final.texto.length && p.final.porque, `Lira, ${p.id}: le falta un texto`));
  partes.forEach(({ id }) => NIVELES.forEach(nivel => {
    const donde = `Lira, ${id} (${nivel})`, n = cuerdasDe(id, nivel);
    for (let v = 0; v < VUELTAS; v++) for (const pasos of componer(id, nivel)) for (const unDedo of [false, true]) {
      const c = new Canto(pasos, nivel, unDedo, n); let vueltas = 0;
      while (!c.termino && vueltas++ < 400) {
        const p = c.paso, luces = c.luces();
        pide(luces.length && luces.every(l => l.cuerda >= 0 && l.cuerda < n && l.alto > .1 && l.alto < .9), `${donde}: hay una luz fuera de la lira`);
        if (p.tipo === "juntas") pide(Math.abs(p.cuerdas[0] - p.cuerdas[1]) >= 2, `${donde}: dos luces quedan demasiado juntas`);
        if (p.tipo === "ancla") pide(p.notas.every(x => Math.abs(x.cuerda - p.cuerda) >= 2), `${donde}: la melodía choca con la mano que sostiene`);
        // un dedo que se equivoca de cuerda y se levanta
        const mala = [...Array(n).keys()].find(k => !luces.some(l => l.cuerda === k));
        if (mala !== undefined) { pide(c.baja(9, mala, .5) !== "nota", `${donde}: suena una cuerda que no tiene luz`); c.sube(9); }
        if (c.paso !== p) { pide(false, `${donde}: un toque equivocado hizo avanzar la canción`); break; }
        if (p.tipo === "juntas") {
          if (!unDedo) { c.baja(1, p.cuerdas[0], p.altos[0]); c.tic(5); pide(c.paso === p, `${donde}: alcanza con un solo dedo`); c.sube(1); }
          p.cuerdas.forEach((k, j) => { c.baja(j, k, p.altos[j]); if (unDedo) { c.tic(5); c.sube(j); } });
          c.tic(5); c.sube(0); c.sube(1);
        } else if (p.tipo === "ancla") {
          pide(c.baja(2, p.notas[0].cuerda, p.notas[0].alto) !== "nota", `${donde}: la melodía avanza sin sostener`);
          c.baja(1, p.cuerda, p.alto); if (unDedo) c.sube(1);
          for (const x of p.notas) { c.baja(2, x.cuerda, x.alto); c.sube(2); }
          c.sube(1);
        } else if (p.tipo === "toca") { c.baja(1, p.cuerda, p.alto); c.sube(1); }
        else c.caminos.forEach((camino, k) => camino.forEach((x, j) => { if (j === 2) { c.sube(k); c.baja(k, x); } else j ? c.desliza(k, x) : c.baja(k, x); }));
        [0, 1, 2].forEach(k => c.sube(k));
      }
      pide(c.termino, `${donde}: la canción no se puede terminar${unDedo ? " con un dedo" : ""}`);
    }
  }));
}

/* ---------- El Duelo de Cartas ---------- */

/* Azar que se repite: con la misma semilla salen siempre los mismos números, así el
   control da el mismo resultado en cada corrida. */
function azarFijo(semilla) {
  return () => {
    semilla = semilla + 0x6D2B79F5 | 0;
    let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Duelos enteros jugados al azar, con mazos de distinto tamaño y toques fuera de
   turno en el medio: siempre se llega a la sexta ronda. El azar es fijo. */
function duelo() {
  const j = cargar("nucleo.js", "modulos/reliquias-gestos.js", "modulos/duelo-reglas.js", "modulos/duelo-luna.js");
  const azar = azarFijo(1); j("a => { Math.random = a; }")(azar);
  const { DUELO, ATRIBUTOS_DUELO, repartirDuelo, Duelo, mezclar } = j("({ DUELO, ATRIBUTOS_DUELO, repartirDuelo, Duelo, mezclar })");
  pide(ATRIBUTOS_DUELO.length === DUELO.cartas, "Duelo: tiene que haber una ronda por atributo");
  pide(personajes.every(p => ATRIBUTOS_DUELO.every(a => p.atributos[a.clave] >= 1)), "Duelo: a una carta le falta un atributo");
  const caminos = leer("modulos/duelo.js").match(/const CAMINOS = (\[.*?\]);/), existen = j("Object.keys(RECORRIDOS)");
  pide(caminos && JSON.parse(caminos[1]).every(c => existen.includes(c)), "Duelo: el desempate usa un recorrido que no existe");
  const alguno = l => l[Math.floor(azar() * l.length)];
  for (let v = 0; v < VUELTAS * 5; v++) {
    const mazo = mezclar(personajes).slice(0, 14 + v % (personajes.length - 13)), manos = repartirDuelo(mazo);
    if (!manos) { pide(false, "Duelo: con 14 cartas no alcanza para repartir"); return; }
    pide(new Set(manos.flat().map(c => c.id)).size === 12, "Duelo: una carta se repartió dos veces");
    const niveles = m => m.map(c => c.tier).sort().join(); pide(niveles(manos[0]) === niveles(manos[1]), "Duelo: el reparto no es parejo");
    const d = new Duelo(manos, v % 2); let puntos = 0;
    for (let r = 0; r < DUELO.cartas; r++) {
      const abre = d.abre, otro = 1 - abre;
      pide(d.turno === abre && !d.poner(abre, d.manos[abre][0].id), "Duelo: se puede poner una carta sin elegir atributo");
      if (d.historia.length) pide(!d.elegir(d.historia[0].atributo), "Duelo: se puede repetir un atributo");
      pide(d.elegir(alguno(d.libres)) && !d.poner(otro, d.manos[otro][0].id), "Duelo: responde antes de que abran");
      pide(d.poner(abre, alguno(d.manos[abre]).id) && d.elegir(alguno(d.libres)) && d.poner(abre, alguno(d.manos[abre]).id), "Duelo: quien abre no puede cambiar de idea");
      pide(d.turno === otro && d.poner(otro, alguno(d.manos[otro]).id) && !d.elegir(alguno(d.libres)) && !d.poner(abre, d.manos[abre][0].id), "Duelo: quien abre cambia después de la respuesta");
      pide(d.poner(otro, alguno(d.manos[otro]).id) && d.listo, "Duelo: quien responde no puede cambiar de idea");
      const [a, b] = d.valores, g = d.gana, luz = [0, 1, null][v % 3]; pide(g === (a === b ? null : a > b ? 0 : 1), "Duelo: gana quien no tiene el número más alto");
      d.cerrar(luz); puntos += g === null && luz === null ? 2 : 1;
      pide(d.puntos[0] + d.puntos[1] === puntos && d.abre === otro, "Duelo: los puntos o los turnos no cierran");
    }
    pide(d.termino && d.turno === null && !d.libres.length && !d.manos.flat().length, "Duelo: no termina en la sexta ronda");
  }
  // jugando sola: la Luna siempre tiene una jugada válida, explica la verdad y se le puede ganar
  const { pensarLuna, cuentaLuna } = j("({ pensarLuna, cuentaLuna })");
  for (const nivel of ["facil", "normal", "dificil"]) {
    let ganadas = 0; const partidas = nivel === "dificil" ? Math.ceil(VUELTAS / 5) : VUELTAS; // en difícil piensa todo el duelo y tarda más
    for (let v = 0; v < partidas; v++) {
      const d = new Duelo(repartirDuelo(mezclar(personajes).slice(0, 14 + v % (personajes.length - 13))), v % 2);
      while (!d.termino) for (const lado of [d.abre, 1 - d.abre]) {
        if (lado) { const { atributo, carta, distraida } = pensarLuna(d, nivel); if (d.abre === 1) pide(d.elegir(atributo), "Duelo: la Luna elige un atributo usado"); pide(d.poner(1, carta.id), "Duelo: la Luna pone una carta que no puede"); d.distraida = distraida; }
        else if (nivel === "dificil") { // en difícil ella también piensa: juega con la misma cabeza que la Luna, con la mesa dada vuelta
          const { atributo, carta } = pensarLuna({ abre: 1 - d.abre, atributo: d.atributo, libres: d.libres, manos: [d.manos[1], d.manos[0]], puestas: [d.puestas[1], d.puestas[0]] }, nivel);
          if (d.abre === 0) d.elegir(atributo); d.poner(0, carta.id);
        } else { // ella gana la ronda con lo justo cuando puede, y si no entrega la peor
          const at = d.atributo ?? alguno(d.libres); if (d.abre === 0) d.elegir(at);
          const suma = c => ATRIBUTOS_DUELO.reduce((s, x) => s + c.atributos[x.clave], 0), l = [...d.manos[0]].sort((a, b) => suma(a) - suma(b));
          d.poner(0, (d.puestas[1] ? l.find(c => c.atributos[at] > d.puestas[1].atributos[at]) || l[0] : l.sort((a, b) => b.atributos[at] - a.atributos[at])[0]).id);
        }
        if (!d.listo) continue;
        const dice = cuentaLuna(d, d.distraida), [ella, yo] = d.valores;
        pide(dice && !/undefined|null|NaN/.test(dice), `Duelo: la Luna dice algo roto: ${dice}`);
        if (/te ganaba$|^Podía ganarte/.test(dice)) pide(yo <= ella && d.manos[1].some(c => c.atributos[d.atributo] > ella), `Duelo: la Luna dice algo que no es cierto: ${dice}`);
        d.cerrar(0); break;
      }
      if (d.ganador === 0) ganadas++;
    }
    pide(ganadas > partidas * .1, `Duelo: en ${nivel} casi nunca se le puede ganar a la Luna (${ganadas} de ${partidas})`);
  }
}

/* ---------- La Encrucijada, Las Reliquias, El Oráculo ---------- */

function encrucijada() {
  datos("encrucijadas").forEach(d => {
    const donde = `Encrucijada, ${d.id}`;
    pide(d.respuestas.length > 0 && d.respuestas.every(r => ids.has(r.personaje)), `${donde}: no hay respuesta posible`);
    pide(["fuerza", "astucia", "magia", "bondad"].every(k => d.errores[k]) && d.pista, `${donde}: falta un texto de error o la pista`);
  });
}

function reliquias() {
  const recorridos = cargar("modulos/reliquias-gestos.js")("Object.keys(RECORRIDOS)");
  const metas = {
    ordena: datos("mitos_ordena").map(m => m.id), mapa: datos("viajes").map(v => v.id), cielo: datos("constelaciones").map(c => c.id),
    balanza: datos("balanza").casos.map(c => c.id), puente: datos("puente").dias.map((_, i) => "dia" + (i + 1)), mictlan: datos("mictlan").etapas.map(e => e.id)
  };
  datos("reliquias").forEach(r => {
    const donde = `Reliquias, ${r.id}`, [tipo, nombre] = r.gesto.split(":"), [modulo, id] = r.condicion.split(":");
    pide(tipo === "acorde" || ["seguir", "juntas", "ancla"].includes(tipo) && recorridos.includes(nombre), `${donde}: el gesto «${r.gesto}» no existe`);
    pide(metas[modulo]?.includes(id), `${donde}: pide «${r.condicion}», que no se puede jugar`);
    pide(ids.has(r.personaje), `${donde}: el personaje no existe`);
  });
}

function oraculo() {
  personajes.forEach(p => (p.preguntas || []).forEach(q => pide(q.opciones[q.correcta] !== undefined, `Oráculo, ${p.id}: una pregunta no tiene respuesta correcta`)));
  datos("preguntas_lectura").preguntas?.forEach(q => pide(q.opciones[q.correcta] !== undefined, `Colección, ${q.personaje}: una pregunta de lectura no tiene respuesta correcta`));
}

/* ---------- Empezar de cero ---------- */

// En el Oráculo no hay tablero que volver a armar, y errar un hilo tiene su espera.
function botonDeCero(nombre) {
  if (nombre === "oraculo") return;
  const codigo = leer(nombre + ".html") + (fs.existsSync(path.join(RAIZ, `modulos/${nombre}.js`)) ? leer(`modulos/${nombre}.js`) : "");
  pide(/data-cero|dataset\.cero/.test(codigo), `${nombre}: le falta el botón para empezar de cero (data-cero)`);
}

/* ---------- Ningún juego sin control ---------- */

const JUEGOS = { balanza, cielo, duelo, encrucijada, espejo, lira, mapa, mictlan, ordena, oraculo, puente, reliquias };
const SIN_TABLERO = ["index", "coleccion", "arbol"]; // se recorren y se leen: no hay nada que resolver

for (const a of fs.readdirSync(RAIZ).filter(a => a.endsWith(".html"))) {
  const nombre = a.slice(0, -5);
  pide(JUEGOS[nombre] || SIN_TABLERO.includes(nombre), `${a}: es un juego sin control. Sumalo a JUEGOS en herramientas/validar_juegos.js`);
}
for (const [nombre, control] of Object.entries(JUEGOS)) {
  const antes = errores.length;
  try { botonDeCero(nombre); control(); } catch (e) { pide(false, `${nombre}: el control se rompió (${e.message})`); }
  console.log(`${errores.length === antes ? "bien " : "MAL  "} ${nombre}`);
}
if (errores.length) { console.log("\n" + errores.join("\n")); process.exit(1); }
console.log("Todos los juegos se pueden resolver.");
