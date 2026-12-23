/* El Puente de Rama: los días que no son de encastrar piedras. Cada juego tiene
     armar()      deja listo el tablero del día      guia()       qué hay que hacer
     puestas()    las casillas que ya se cubrieron   reinicia()   vuelve a empezar
     bandeja(caja), dibujo({ forma, Y })   lo de abajo y el tablero sin 3D
     baja/mueve/suelta(e)                  el dedo sobre el mar
     escena()                              repone todo en la escena 3D
   Usa lo común de modulos/puente.js: libres(), casillaEn(), contar(), terminarDia(). */

function elemento(etiqueta, clase, html = "") {
  const e = document.createElement(etiqueta);
  e.className = clase;
  e.innerHTML = html;
  return e;
}
function repintar() { dibujarBandeja(); dibujarTablero(); contar(); }

/* ---------- Día 2: lanzar rocas ----------
   Se tira hacia atrás y se suelta, como una honda: cuanto más atrás, más lejos. El arco
   termina donde cae la roca; en Difícil, además, el viento la corre de ahí. */
const lanzar = {
  costa: true,
  HUECOS: { facil: 4, normal: 6, dificil: 7 },
  CERCA: { facil: .95, normal: .72, dificil: .62 },
  armar() {
    ponerEscollos();
    this.hechas = []; this.tiros = 0; this.pull = null; this.viento = 0;
    const L = mezclar([...libres()].map(c => c.split(",").map(Number)));
    // un hueco al lado de otro sería el mismo blanco: se buscan separados, y si no alcanzan, los que haya
    const pegados = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1, cuantos = this.HUECOS[dificultadActual()];
    const sueltos = L.reduce((s, c) => s.some(h => pegados(h, c)) ? s : [...s, c], []);
    const huecos = [...sueltos, ...L.filter(c => !sueltos.includes(c))].slice(0, cuantos);
    base = L.filter(c => !huecos.includes(c));
    this.soplar();
  },
  soplar() { this.viento = dificultadActual() === "dificil" ? alAzar([-1, 0, 1]) : 0; },
  guia() {
    const aire = this.viento ? ` El viento empuja hacia la ${this.viento > 0 ? "derecha" : "izquierda"}.` : dificultadActual() === "dificil" ? " Ahora no hay viento." : "";
    return (this.tiros ? "Tirá la próxima roca a un hueco." : "Arrastrá la roca hacia atrás y soltala. Cuanto más atrás, más lejos va.") + aire;
  },
  puestas() { return this.hechas; },
  // dónde cae según cuánto se tiró; se mide en casillas
  destino() { const { dx, dy } = this.pull; return { x: 1 - dx * 1.5, y: -1 + Math.max(0, dy) * 3.2 }; },
  id() { return `d${dia}t${this.tiros}`; },
  bandeja(caja) {
    caja.replaceChildren(elemento("p", "puente-dato", `Faltan <b>${libres().size}</b> ${libres().size === 1 ? "hueco" : "huecos"}`));
  },
  dibujo({ Y }) {
    let s = this.hechas.map(([x, y]) => `<rect class="piedra" x="${x}" y="${Y(y)}" width="1" height="1"/>`).join("");
    s += `<circle class="piedra" cx="${1.5 - (this.pull?.dx ? -this.pull.dx * .3 : 0)}" cy="${hoy().filas + .9 + Math.min(.4, (this.pull?.dy || 0) * .2)}" r=".4"/>`;
    if (this.pull) this.arco().forEach((q, i) => { s += `<circle class="mira" cx="${q.x + .5}" cy="${Y(q.y) + .5 - q.alto * .6}" r="${i === 11 ? .2 : .09}"/>`; });
    return s;
  },
  // los puntos del arco, por donde vuela la roca: el último queda en el agua, donde cae
  arco() {
    const d = this.destino();
    return Array.from({ length: 12 }, (_, i) => { const f = (i + 1) / 12; return { x: 1 + (d.x - 1) * f, y: -1 + (d.y + 1) * f, alto: Math.sin(f * Math.PI) * 1.7, base: .5 * (1 - f) }; });
  },
  // una casilla de dedo es el ancho del tablero en pantalla dividido tres, o menos si
  // desde donde se apoyó el dedo no alcanza la pantalla para llegar al hueco más lejano
  baja(e) {
    e.preventDefault();
    const r = $p("mar").getBoundingClientRect(), lejos = (hoy().filas + .4) / 3.2;
    const u = Math.min(r.width / 4.2, r.height / 6, (innerHeight - e.clientY - 28) / lejos);
    this.dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, u };
  },
  mueve(e) {
    if (!this.dedo || e.pointerId !== this.dedo.id || ocupado) return;
    const { u } = this.dedo;
    this.pull = { dx: (e.clientX - this.dedo.x) / u, dy: Math.min(3, (e.clientY - this.dedo.y) / u) };
    if (this.pull.dy < .15) this.pull = null;
    if (mar) mar.apunta(this.pull && this.arco(), this.pull); else dibujarTablero();
  },
  suelta(e) {
    if (!this.dedo || e.pointerId !== this.dedo.id) return;
    this.dedo = null;
    if (mar) mar.apunta(null, null);
    if (!this.pull || e.type !== "pointerup") { this.pull = null; dibujarTablero(); return; }
    this.tirar();
  },
  async tirar() {
    const d = this.destino(), L = [...libres()].map(c => c.split(",").map(Number));
    d.x += this.viento * .9;
    this.pull = null; ocupado = true;
    const lejos = c => Math.hypot(c[0] - d.x, c[1] - d.y), c = L.sort((a, b) => lejos(a) - lejos(b))[0];
    const entro = lejos(c) < this.CERCA[dificultadActual()];
    sonarGolpe(900, .25, .15);
    dibujarTablero();
    if (mar) await mar.lanza(this.id(), entro ? c[0] : d.x, entro ? c[1] : d.y, entro); else await pausaConToque(500);
    sonarGolpe(entro ? 420 : 800, .55, .5);
    this.tiros++;
    if (entro) { this.hechas.push(c); vibrar(25); }
    const lleno = !libres().size;
    repintar();
    if (lleno) return terminarDia();
    this.soplar();
    if (mar) mar.lista(this.id());
    guia(entro ? `¡Adentro! ${this.guia()}` : (d.y < -.5 ? "Quedó corta. " : d.y > hoy().filas - .5 ? "Se pasó de largo. " : "Pegó afuera del hueco. ") + this.guia());
    ocupado = false;
  },
  reinicia() { if (mar) this.hechas.forEach((_, i) => mar.quita(`d${dia}h${i}`)); this.hechas = []; if (mar) mostrarDia(); },
  escena() { this.hechas.forEach(([x, y], i) => mar.suelta(`d${dia}h${i}`, [[0, 0]], x, y)); if (libres().size) mar.lista(this.id()); }
};

/* ---------- Día 3: medir con las varas ----------
   Las varas elegidas se ponen una atrás de otra: tienen que sumar justo el tramo. En
   Normal y Difícil Nala pide además cuántas usar; en Difícil no se dice cuánto falta. */
const varas = {
  CUANTAS: { facil: [5, 3], normal: [7, 4], dificil: [8, 4] },
  armar() {
    const [hay, usar] = this.CUANTAS[dificultadActual()], total = hoy().yojanas;
    this.usar = usar; this.elegidas = [];
    let buenas;
    do buenas = mezclar([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, usar); while (buenas.reduce((a, b) => a + b) !== total);
    const otras = mezclar([2, 3, 4, 5, 6, 7, 8, 9].filter(v => !buenas.includes(v))).slice(0, hay - usar);
    this.varas = [...buenas, ...otras].sort((a, b) => a - b).map((largo, n) => ({ n, largo }));
  },
  guia() {
    if (this.elegidas.length) return this.suma() === hoy().yojanas ? `Mide justo, pero Nala pidió ${this.usar} varas.` : "Tocá otra vara para sumarla, o una puesta para sacarla.";
    return dificultadActual() === "facil" ? `Elegí varas que sumen justo ${hoy().yojanas}.` : `Elegí ${this.usar} varas que sumen justo ${hoy().yojanas}.`;
  },
  suma() { return this.elegidas.reduce((s, v) => s + v.largo, 0); },
  // las casillas del tramo en zigzag, para que cada vara sea una sola pieza
  tramo(desde, largo) { return Array.from({ length: largo }, (_, k) => { const i = desde + k, y = Math.floor(i / 3); return [y % 2 ? 2 - i % 3 : i % 3, y]; }); },
  lugares() { let d = 0; return this.elegidas.map(v => { const c = this.tramo(d, v.largo); d += v.largo; return { v, c }; }); },
  puestas() { return this.tramo(0, this.suma()); },
  bandeja(caja) {
    const falta = hoy().yojanas - this.suma(), dificil = dificultadActual() === "dificil";
    caja.replaceChildren(
      elemento("p", "puente-dato", dificil ? `Medir <b>${hoy().yojanas}</b> con ${this.usar} varas` : `Faltan <b>${falta}</b> yojanas`),
      ...this.varas.map(v => {
        const puesta = this.elegidas.includes(v), b = elemento("button", "puente-vara" + (puesta ? " puesta" : ""), `<b>${v.largo}</b><span style="--n:${v.largo}"></span>`);
        b.type = "button";
        b.setAttribute("aria-pressed", String(puesta));
        b.setAttribute("aria-label", `Vara de ${v.largo} yojanas`);
        b.addEventListener("click", () => this.tocar(v));
        return b;
      }));
  },
  dibujo({ forma }) { return this.lugares().map(({ c }, i) => forma(c, 0, 0, i % 2 ? "piedra otra" : "piedra")).join(""); },
  async tocar(v) {
    if (ocupado) return;
    const i = this.elegidas.indexOf(v);
    if (i < 0 && this.suma() + v.largo > hoy().yojanas) {
      vibrar(30); sonarGolpe(250, .2, .3);
      return guia("Esa vara no entra: el tramo se pasaría de largo.");
    }
    if (mar) this.elegidas.slice(i < 0 ? this.elegidas.length : i).forEach(q => mar.quita(`d${dia}v${q.n}`));
    if (i < 0) this.elegidas.push(v); else this.elegidas.splice(i, 1);
    const justo = this.suma() === hoy().yojanas && (dificultadActual() === "facil" || this.elegidas.length === this.usar);
    if (justo) ocupado = true;
    const caen = mar ? this.lugares().slice(i < 0 ? -1 : i).map(({ v: q, c }) => mar.suelta(`d${dia}v${q.n}`, c, 0, 0)) : [];
    repintar(); guia(this.guia());
    await Promise.all(caen);
    sonarGolpe(420, .4, .35); vibrar(20);
    if (justo) terminarDia();
  },
  baja() {}, mueve() {}, suelta() {},
  reinicia() { if (mar) this.elegidas.forEach(v => mar.quita(`d${dia}v${v.n}`)); this.elegidas = []; guia(this.guia()); },
  escena() { this.lugares().forEach(({ v, c }) => mar.suelta(`d${dia}v${v.n}`, c, 0, 0)); }
};

/* ---------- Día 4: la ardilla ----------
   Un solo trazo que pasa por todos los huecos sin pisar dos veces el mismo. Volver
   sobre los pasos deshace. Cuántos huecos hay depende de la dificultad. */
const ardilla = {
  LARGO: { facil: 11, normal: 16, dificil: 22 },
  armar() {
    let camino = null;
    while (!camino) { base = []; this.camino = []; ponerEscollos(); camino = this.recorrido(); }
    const n = this.LARGO[dificultadActual()];
    base = camino.slice(n);
    this.camino = [camino[0]]; this.dedo = null;
  },
  // un camino al azar que pasa por todas, o null si desde ahí no se encontró
  recorrido() {
    const L = libres(), camino = [alAzar([[0, 0], [1, 0], [2, 0]])], total = L.size;
    let intentos = 0;
    const seguir = () => {
      if (camino.length === total) return true;
      if (intentos++ > 3000) return false;
      const c = camino.at(-1);
      for (const v of mezclar(vecinasDe(c, L)).sort((a, b) => vecinasDe(a, L).length - vecinasDe(b, L).length)) {
        L.delete(clave(...v)); camino.push(v);
        if (seguir()) return true;
        camino.pop(); L.add(clave(...v));
      }
      return false;
    };
    L.delete(clave(...camino[0]));
    return seguir() ? camino : null;
  },
  guia() { return "Llevá a la ardilla con el dedo por todos los huecos, sin pasar dos veces por el mismo."; },
  puestas() { return this.camino; },
  bandeja(caja) { caja.replaceChildren(elemento("p", "puente-dato", `Faltan <b>${libres().size}</b> ${libres().size === 1 ? "hueco" : "huecos"}`)); },
  dibujo({ Y }) {
    const [x, y] = this.camino.at(-1), p = this.camino.map(c => `${c[0] + .5} ${Y(c[1]) + .5}`);
    return `<path class="arena" d="M${p.join("L")}${p.length < 2 ? "h.01" : ""}"/><circle class="ardilla" cx="${x + .5}" cy="${Y(y) + .5}" r=".26"/>`;
  },
  baja(e) { e.preventDefault(); this.dedo = e.pointerId; this.ir(e); },
  mueve(e) { if (this.dedo === e.pointerId && !ocupado) this.ir(e); },
  suelta(e) {
    if (this.dedo !== e.pointerId) return;
    this.dedo = null;
    if (!ocupado && libres().size && !vecinasDe(this.camino.at(-1), libres()).length) guia("Quedó un hueco sin arena. Volvé sobre tus pasos y probá por otro lado.");
  },
  ir(e) {
    const q = casillaEn(e.clientX, e.clientY), c = [Math.round(q.x), Math.round(q.y)];
    if (Math.hypot(q.x - c[0], q.y - c[1]) > .46) return; // en la esquina entre casillas no se decide
    const i = this.camino.findIndex(p => p[0] === c[0] && p[1] === c[1]);
    if (i === this.camino.length - 1) return;
    if (i >= 0) this.camino.length = i + 1;
    else if (vecinasDe(this.camino.at(-1), libres()).some(v => v[0] === c[0] && v[1] === c[1])) { this.camino.push(c); sonar("estrella", this.camino.length % 7); }
    else return;
    if (mar) mar.arena(this.camino);
    repintar();
    if (!libres().size) { ocupado = true; vibrar(40); terminarDia(); }
  },
  reinicia() { this.camino.length = 1; if (mar) mar.arena(this.camino); guia(this.guia()); },
  escena() { mar.arena(this.camino); }
};

const JUEGOS_DEL_PUENTE = { lanzar, varas, ardilla };
