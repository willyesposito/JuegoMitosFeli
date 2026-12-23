/* El Puente de Rama — cinco días, cinco tramos de mar, y cada día se juega distinto
   (`tipo` en data/puente.json):

     encastre   días 1 y 5: tapar el agua con las piedras. Un toque gira, arrastrar pone,
                y un toque en una piedra ya puesta la saca.
                Una vez por día, Hanuman corrige una piedra mal puesta.
     lanzar, varas y ardilla   días 2, 3 y 4: modulos/puente-dias.js

   Cada tramo tiene tantas casillas como yojanas hicieron ese día en el poema (14, 20,
   21, 22 y 23: cien en total). El tablero se arma al azar cada vez.
   Escena: modulos/carta3d/puente.js. */

const $p = id => document.getElementById("puente-" + id);
const COLORES_PIEDRA = ["#c79a74", "#b58478", "#cfa972", "#a97a63", "#bd9685", "#b38c6a"];
let datosPuente = null, dia = 0, piedras = [], mar = null, ocupado = false, mano = null, hanumanListo = true, trabado = false;
// el tablero de hoy: rocas del mar que no se pisan y casillas que ya venían hechas
let escollos = [], base = [], juego = null;

const hoy = () => datosPuente.dias[dia];
const filaDesde = d => datosPuente.dias.slice(0, d).reduce((s, x) => s + x.filas, 0);
const idPiedra = p => `d${dia}p${p.n}`;

/* ---------- Formas: [x, fila], con la fila creciendo hacia Lanka ---------- */

function acomodar(f) {
  const x = Math.min(...f.map(c => c[0])), y = Math.min(...f.map(c => c[1]));
  return f.map(c => [c[0] - x, c[1] - y]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
const girar = f => acomodar(f.map(([x, y]) => [y, -x]));
function giros(f) {
  const todos = [acomodar(f)];
  for (let i = 0; i < 3; i++) {
    const g = girar(todos.at(-1));
    if (todos.some(t => JSON.stringify(t) === JSON.stringify(g))) break;
    todos.push(g);
  }
  return todos;
}
const clave = (x, y) => x + "," + y;

function libres(sin) {
  const L = new Set();
  for (let y = 0; y < hoy().filas; y++) for (let x = 0; x < 3; x++) L.add(clave(x, y));
  [...escollos, ...base, ...(juego?.puestas() || [])].forEach(([x, y]) => L.delete(clave(x, y)));
  piedras.forEach(p => { if (p !== sin && p.en) p.forma.forEach(([x, y]) => L.delete(clave(x + p.en.x, y + p.en.y))); });
  return L;
}
const entra = (forma, x, y, L) => forma.every(c => L.has(clave(c[0] + x, c[1] + y)));

/* Completa el tramo con las piedras que quedan. Devuelve dónde va cada una, o null. */
function resolver(L, quedan) {
  if (!L.size) return [];
  const [x0, y0] = [...L].map(c => c.split(",").map(Number)).sort((a, b) => a[1] - b[1] || a[0] - b[0])[0];
  for (const p of quedan) for (const forma of giros(p.forma)) for (const [ax, ay] of forma) {
    const x = x0 - ax, y = y0 - ay;
    if (!entra(forma, x, y, L)) continue;
    const resto = new Set(L);
    forma.forEach(c => resto.delete(clave(c[0] + x, c[1] + y)));
    const sigue = resolver(resto, quedan.filter(q => q !== p));
    if (sigue) return [{ p, forma, x, y }, ...sigue];
  }
  return null;
}

/* ---------- Un tablero al azar ---------- */

const todas = () => Array.from({ length: hoy().filas * 3 }, (_, i) => [i % 3, Math.floor(i / 3)]);
const vecinasDe = ([x, y], L) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(c => L.has(clave(...c)));

function ponerEscollos() {
  const adentro = todas().filter(([, y]) => y > 0 && y < hoy().filas - 1);
  escollos = mezclar(adentro).slice(0, hoy().filas * 3 - hoy().yojanas);
}

/* Parte las casillas libres en `n` piedras de 3 a 5 casillas. Prueba hasta que cierra. */
function partir(n) {
  for (;;) {
    ponerEscollos();
    const L = libres(), partes = [];
    while (L.size && partes.length < n) {
      // se empieza por la casilla con menos vecinas: las sueltas no quedan para el final
      const semilla = mezclar([...L].map(c => c.split(",").map(Number))).sort((a, b) => vecinasDe(a, L).length - vecinasDe(b, L).length)[0];
      const quedan = n - partes.length, meta = Math.min(5, Math.max(3, Math.round(L.size / quedan) + (quedan > 1 ? Math.floor(Math.random() * 3) - 1 : 0)));
      const parte = [semilla];
      L.delete(clave(...semilla));
      while (parte.length < meta) {
        const borde = mezclar(parte.flatMap(c => vecinasDe(c, L)));
        if (!borde.length) break;
        parte.push(borde[0]); L.delete(clave(...borde[0]));
      }
      partes.push(parte);
    }
    if (!L.size && partes.length === n && partes.every(p => p.length >= 3)) return partes;
  }
}

function armarEncastre() {
  const n = dificultadActual(), partes = partir(hoy().piedras), fijas = hoy().hechas[n];
  piedras = mezclar(partes).map((c, i) => {
    const x = Math.min(...c.map(q => q[0])), y = Math.min(...c.map(q => q[1])), forma = acomodar(c);
    return i < fijas ? { n: i, forma, en: { x, y }, fija: true, vino: true } : { n: i, forma: n === "facil" ? forma : alAzar(giros(forma)), en: null };
  });
  if (n === "dificil") piedras.push({ n: 9, forma: alAzar(giros(alAzar([[[0, 0], [0, 1], [0, 2]], [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1], [1, 2]]]))), en: null });
}

/* ---------- Dibujo de la bandeja y del tablero sin 3D ---------- */

function siluetaSVG(forma, clase, dy = 0) {
  const alto = Math.max(...forma.map(c => c[1]));
  return `<path class="${clase}" d="${forma.map(([x, y]) => `M${x} ${alto - y + dy}h1v1h-1Z`).join("")}"/>`;
}
function dibujoPiedra(p) {
  const an = Math.max(...p.forma.map(c => c[0])) + 1, al = Math.max(...p.forma.map(c => c[1])) + 1, k = Math.max(an, al, 3.2);
  const hay = (x, y) => p.forma.some(c => c[0] === x && c[1] === y);
  // el filo claro va solo por el contorno de arriba y de la izquierda
  const filo = p.forma.map(([x, y]) => (hay(x, y + 1) ? "" : `M${x + .02} ${al - 1 - y + .04}h.96`) + (hay(x - 1, y) ? "" : `M${x + .04} ${al - 1 - y + .02}v.96`)).join("");
  return `<svg viewBox="${(an - k) / 2 - .1} ${(al - k) / 2 - .1} ${k + .2} ${k + .3}" style="--c:${COLORES_PIEDRA[p.n % 6]}" aria-hidden="true">${siluetaSVG(p.forma, "canto", .2)}${siluetaSVG(p.forma, "tapa")}<path class="brillo" d="${filo}"/></svg>`;
}

function dibujarBandeja() {
  if (juego) return juego.bandeja($p("piedras"));
  $p("piedras").replaceChildren(...piedras.filter(p => !p.vino).map(p => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "puente-piedra" + (p.en ? " puesta" : "");
    b.setAttribute("aria-label", `Piedra de ${p.forma.length} casillas. Tocá para girarla, arrastrala para ponerla.`);
    b.innerHTML = dibujoPiedra(p);
    b.addEventListener("pointerdown", e => tomar(e, p, b));
    b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); girarPiedra(p, b); } });
    p.boton = b;
    return b;
  }));
}

function dibujarTablero() {
  if (mar || !datosPuente) return;
  const F = hoy().filas, Y = y => F - 1 - y;
  let s = "";
  for (const c of libres()) { const [x, y] = c.split(",").map(Number); s += `<rect class="agua" x="${x + .06}" y="${Y(y) + .06}" width=".88" height=".88" rx=".1"/>`; }
  escollos.forEach(([x, y]) => { s += `<circle class="escollo" cx="${x + .5}" cy="${Y(y) + .5}" r=".42"/>`; });
  const forma = (f, x, y, clase) => `<path class="${clase}" d="${f.map(c => `M${c[0] + x} ${Y(c[1] + y)}h1v1h-1Z`).join("")}"/>`;
  if (base.length) s += forma(base, 0, 0, "piedra");
  piedras.forEach(p => { if (p.en) s += forma(p.forma, p.en.x, p.en.y, "piedra"); });
  if (juego) s += juego.dibujo({ forma, Y });
  if (mano?.en) s += forma(mano.p.forma, mano.en.x, mano.en.y, "mano" + (mano.vale ? "" : " no"));
  $p("svg").setAttribute("viewBox", juego?.costa ? `-.3 -.3 3.6 ${F + 1.8}` : `-.3 -.3 3.6 ${F + .6}`);
  $p("svg").innerHTML = s;
}
function casillaEn(px, py) {
  if (mar) return mar.casilla(px, py);
  const q = new DOMPoint(px, py).matrixTransform($p("svg").getScreenCTM().inverse());
  return { x: q.x - .5, y: hoy().filas - .5 - q.y };
}

/* ---------- Girar, tomar y soltar ---------- */

function girarPiedra(p, boton) {
  if (ocupado) return;
  p.forma = girar(p.forma);
  sonar("dosNotas");
  boton.innerHTML = dibujoPiedra(p);
  const s = boton.firstChild;
  s.style.transition = "none"; s.style.rotate = "-90deg"; s.getBoundingClientRect(); s.style.transition = ""; s.style.rotate = "0deg";
}

function tomar(e, p, boton) {
  if (ocupado || mano || p.en) return;
  e.preventDefault();
  mano = { p, boton, id: e.pointerId, x0: e.clientX, y0: e.clientY, movio: false, sube: e.pointerType === "touch" ? 58 : 0 };
}
function moverMano(e) {
  if (juego) return juego.mueve(e);
  if (!mano || e.pointerId !== mano.id) return;
  if (Math.hypot(e.clientX - mano.x0, e.clientY - mano.y0) >= 9) mano.arrastro = true;
  if (!mano.movio && !mano.arrastro) return;
  if (!mano.movio) { mano.movio = true; mano.boton?.classList.add("en-mano"); }
  const f = mano.p.forma, an = Math.max(...f.map(c => c[0])) / 2, al = Math.max(...f.map(c => c[1])) / 2;
  const c = casillaEn(e.clientX, e.clientY - mano.sube), x = c.x - an, y = c.y - al, L = libres(mano.p);
  // se acomoda sola en el lugar libre más cercano, si está a menos de una casilla
  let mejor = null;
  for (let i = -1; i < 3; i++) for (let j = -1; j < 3; j++) {
    const X = Math.floor(x) + i, Y = Math.floor(y) + j, d = Math.hypot(X - x, Y - y);
    if (d < .95 && (!mejor || d < mejor.d) && entra(f, X, Y, L)) mejor = { x: X, y: Y, d };
  }
  mano.vale = !!mejor;
  mano.en = mejor || { x, y };
  if (mar) mar.lleva(idPiedra(mano.p), f, mano.en.x, mano.en.y, mano.vale); else dibujarTablero();
}
function soltarMano(e) {
  if (juego) return juego.suelta(e);
  if (!mano || e.pointerId !== mano.id) return;
  const { p, boton, movio, vale, en, delAgua, arrastro } = mano;
  mano = null;
  boton?.classList.remove("en-mano");
  if (!movio && boton && e.type === "pointerup") return girarPiedra(p, boton);
  // un toque en una piedra del agua la saca: solo vuelve al agua si se la arrastra
  if (vale && e.type === "pointerup" && (arrastro || !delAgua)) return poner(p, en);
  p.en = null;
  if (mar) mar.quita(idPiedra(p));
  dibujarBandeja(); dibujarTablero(); contar();
}

// una piedra ya puesta se vuelve a levantar desde el agua
function levantar(e) {
  if (ocupado || mano) return;
  if (juego) return juego.baja(e);
  const c = casillaEn(e.clientX, e.clientY), x = Math.round(c.x), y = Math.round(c.y);
  const p = piedras.find(q => q.en && !q.fija && q.forma.some(f => f[0] + q.en.x === x && f[1] + q.en.y === y));
  if (!p) return;
  e.preventDefault();
  if (mar) mar.saca(idPiedra(p));
  p.en = null;
  dibujarBandeja(); contar();
  mano = { p, boton: p.boton, id: e.pointerId, x0: e.clientX, y0: e.clientY, movio: true, delAgua: true, sube: e.pointerType === "touch" ? 58 : 0 };
  p.boton.classList.add("en-mano");
  moverMano(e);
}

function poner(p, en, trae) {
  p.en = { x: en.x, y: en.y };
  const alCaer = () => { sonarGolpe(420, .55, .5); vibrar(25); };
  dibujarBandeja(); dibujarTablero(); contar();
  const cae = mar ? mar[trae ? "trae" : "suelta"](idPiedra(p), p.forma, en.x, en.y) : Promise.resolve();
  const lleno = !libres().size;
  if (lleno) ocupado = true;
  return cae.then(() => { alCaer(); if (lleno) terminarDia(); });
}

/* ---------- Hanuman ---------- */

/* Corrige una sola piedra mal puesta, una vez por día. Nunca trae una que falta
   poner: el puente lo construye la jugadora. */
async function llamarHanuman() {
  if (ocupado || mano || juego || !hanumanListo) return;
  const puestas = piedras.filter(p => p.en && !p.fija);
  if (!puestas.length) return avisar("Poné algunas piedras primero: Hanuman corrige una que esté mal", "pista");
  const { mal, plan } = piedrasMal(puestas);
  if (!mal.length) return avisar("Hanuman miró todo: las piedras que pusiste van bien", "pista");
  hanumanListo = false;
  $p("ayuda").disabled = true;
  sonar("arpegio");
  // de las que están mal, la que tenga su lugar sin otra piedra encima
  const lugarDe = p => plan.find(q => q.p === p);
  const cabe = p => { const q = lugarDe(p); return q && entra(q.forma, q.x, q.y, libres(p)); };
  const p = mal.find(cabe) || mal[0], bien = cabe(p) && lugarDe(p);
  if (mar) mar.quita(idPiedra(p));
  p.en = null;
  if (!bien) {
    avisar(lugarDe(p) ? "Hanuman sacó una piedra que no iba ahí" : "Hanuman sacó una piedra que hoy sobra", "pista");
    dibujarBandeja(); dibujarTablero(); contar();
    return;
  }
  p.forma = bien.forma; p.fija = true;
  avisar("Hanuman corrigió una piedra", "pista");
  ocupado = true;
  const lleno = libres().size === p.forma.length;
  await poner(p, bien, true);
  if (!lleno) ocupado = false;
}

/* Las puestas que hay que mover para que el tramo se pueda cerrar: la menor cantidad
   posible, y dónde irían. Con ninguna mal, devuelve la lista vacía. */
function piedrasMal(puestas) {
  const grupos = [[]];
  for (const p of puestas) grupos.push(...grupos.map(g => [...g, p]));
  for (const mal of grupos.sort((a, b) => a.length - b.length)) {
    const lugares = mal.map(p => p.en);
    mal.forEach(p => { p.en = null; });
    const plan = resolver(libres(), piedras.filter(p => !p.en));
    mal.forEach((p, i) => { p.en = lugares[i]; });
    if (plan) return { mal, plan };
  }
  return { mal: [], plan: [] };
}

/* Las piedras puestas no se pueden deducir de las que faltan: si ya no entra ninguna,
   se avisa y se dice cómo sacarlas. No se avisa antes, para no resolver el juego. */
function sinLugar() {
  const L = libres(), casillas = [...L].map(c => c.split(",").map(Number));
  return L.size > 0 && !piedras.some(p => !p.en && giros(p.forma).some(f => casillas.some(([x, y]) => f.some(([ax, ay]) => entra(f, x - ax, y - ay, L)))));
}
function revisarTraba() {
  const ahora = sinLugar();
  if (ahora) guia("Ya no queda lugar para las que faltan. Tocá una piedra del agua para sacarla.");
  else if (trabado) guia(hoy().guia);
  trabado = ahora;
}

/* ---------- Un día de trabajo ---------- */

function contar() {
  const antes = datosPuente.dias.slice(0, dia).reduce((s, d) => s + d.yojanas, 0);
  const total = antes + hoy().yojanas - libres().size;
  $p("cuenta").innerHTML = `${iconoUI("puente")}${total}/100`;
  $p("cuenta").setAttribute("aria-label", `${total} yojanas de 100`);
  $p("progreso").innerHTML = datosPuente.dias.map((_, i) => `<i class="${i < dia ? "lleno" : ""}"></i>`).join("");
  $p("progreso").setAttribute("aria-label", `Día ${dia + 1} de 5`);
  if (!juego && piedras.length) revisarTraba();
}

function placaPuente(html) {
  const caja = $p("placa");
  $p("bandeja").classList.toggle("oculto", !!html);
  caja.classList.toggle("oculto", !html);
  if (html) { caja.innerHTML = html; caja.style.animation = "none"; caja.getBoundingClientRect(); caja.style.animation = ""; }
  return caja;
}

function empezarDia(d) {
  dia = d; ocupado = true; mano = null; hanumanListo = true; trabado = false;
  cerrarHoja($p("hoja"));
  piedras = []; escollos = []; base = [];
  juego = JUEGOS_DEL_PUENTE[hoy().tipo] || null;
  $p("mar").classList.toggle("costa", !!juego?.costa);
  if (juego) juego.armar(); else armarEncastre();
  $p("ayuda").disabled = false;
  $p("ayuda").classList.toggle("oculto", !!juego);
  if (mar) mostrarDia();
  placaPuente(`<p class="puente-dia">Día ${d + 1} de 5: ${hoy().yojanas} yojanas</p><h2>${hoy().titulo}</h2><p class="relato">${hoy().texto}</p><button class="boton boton--oro" type="button">A construir</button>`)
    .querySelector("button").addEventListener("click", () => {
      ocupado = false;
      placaPuente(""); dibujarBandeja(); dibujarTablero(); contar();
      guia(juego ? juego.guia() : dificultadActual() === "dificil" ? "Tapá toda el agua. Hoy trajeron una piedra de más." : hoy().guia);
    });
  guia(d === 0 ? "El mar separa a Rama de Lanka." : "Amanece y el puente sigue firme.");
  dibujarBandeja(); dibujarTablero(); contar();
}
function guia(texto) { $p("guia").textContent = texto; }

function mostrarDia() {
  mar.dia({
    desde: filaDesde(dia), filas: hoy().filas, escollos, base, atras: juego?.costa ? 1.6 : 0,
    hechos: datosPuente.dias.slice(0, dia).map((x, i) => ({
      desde: filaDesde(i), filas: x.filas,
      casillas: Array.from({ length: x.filas * 3 }, (_, k) => [k % 3, Math.floor(k / 3)])
    }))
  });
  piedras.forEach(p => { if (p.en) mar.suelta(idPiedra(p), p.forma, p.en.x, p.en.y); });
  juego?.escena();
}

async function terminarDia() {
  ocupado = true;
  sonar("fanfarria");
  completarAventura("puente", "dia" + (dia + 1));
  dia++; $p("progreso").innerHTML = datosPuente.dias.map((_, i) => `<i class="${i < dia ? "lleno" : ""}"></i>`).join(""); dia--;
  guia("¡El tramo quedó firme!");
  await pausaConToque(900);
  if (mar) mar.firme();
  const ultimo = dia === datosPuente.dias.length - 1;
  placaPuente(`<p class="puente-dia">Fin del día ${dia + 1}</p><p class="relato">${hoy().logro}</p>${avisoDeSobre()}<button class="boton boton--oro" type="button">${ultimo ? "Cruzar a Lanka" : `Empezar el día ${dia + 2}`}</button>`)
    .querySelector("button").addEventListener("click", ultimo ? cruzar : () => empezarDia(dia + 1), { once: true });
}

async function cruzar() {
  const encendidos = completarAventura("puente", "final"); // antes del final animado, para no perderlo
  $p("placa").classList.add("oculto");
  guia("El ejército cruza saltando y gritando de alegría.");
  sonar("fanfarria");
  if (mar) {
    const saltar = () => mar?.salta();
    setTimeout(() => addEventListener("pointerdown", saltar, { once: true }), 400);
    await mar.cruza();
    removeEventListener("pointerdown", saltar);
  }
  hojaCuento($p("hoja"), {
    previo: "Cien yojanas en cinco días", ...datosPuente.final, encendidos, juego: "puente",
    botones: [{ texto: "Construir otro puente", alTocar: () => { estado.puente.completos = ["final"]; guardarEstado(); empezarDia(0); } }]
  });
}

async function iniciar() {
  try {
    datosPuente = await (await fetch("data/puente.json")).json();
  } catch (e) {
    guia("No pude cargar el puente. Probá de nuevo con conexión.");
    return;
  }
  await prepararAventura("puente");
  addEventListener("pointermove", moverMano);
  addEventListener("pointerup", soltarMano);
  addEventListener("pointercancel", soltarMano);
  $p("mar").addEventListener("pointerdown", levantar);
  $p("ayuda").addEventListener("click", llamarHanuman);
  $p("reiniciar").addEventListener("click", () => {
    if (ocupado) return;
    if (juego) { juego.reinicia(); dibujarBandeja(); dibujarTablero(); contar(); return; }
    piedras.forEach(p => { if (p.en && !p.fija) { if (mar) mar.quita(idPiedra(p)); p.en = null; } });
    dibujarBandeja(); dibujarTablero(); contar();
  });
  const hechos = progresoAventura("puente"), sigue = datosPuente.dias.findIndex((_, i) => !hechos.includes("dia" + (i + 1)));
  empezarDia(Math.max(0, sigue));
  mar = await abrirEscena($p("lienzo"), async l => (await import("./carta3d/puente.js")).abrirMar(l), () => { mar = null; dibujarTablero(); });
  if (!mar) return;
  const caja = () => { const r = $p("mar").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, ancho: r.width, alto: r.height }; };
  mar.zona(caja);
  new ResizeObserver(() => mar && mar.zona(caja)).observe($p("mar"));
  mostrarDia();
}

iniciar();
