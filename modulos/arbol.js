/* El Árbol de los Dioses: quién es hijo de quién, un árbol por mitología.
   Los más antiguos están en la raíz y cada rama va hacia los que vinieron después.

   Crece con las cartas: cada personaje descubierto ocupa su lugar, y con él brotan
   los parientes que no tienen carta (Rea, Leto, Maya). Los que faltan descubrir
   están como un brote dormido, sin nombre. Un relato aparece recién cuando se
   descubrieron todos los que nombra.

   Datos: data/arbol.json (lugar de cada uno y de cada unión, con quién lo cuenta).
   Las citas están en Documentacion/fuentes/arbol.json.
   Las ramas y las hojas van en un lienzo; los personajes son botones encima, y los
   dos se mueven juntos. Fondo: modulos/carta3d/arbol.js. No da capítulos ni sobres.
   Con `?borrador` se prueba sin tocar la partida (modulos/ensayo.js). */

const $a = id => document.getElementById("arbol-" + id);
const PASO_Y = 186, ESCALA_MAX = 1.35;
const QUIETO = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lento = () => document.documentElement.classList.contains("equipo-lento");

// follaje de cada tierra: hoja, hoja clara y la flor o el fruto que asoma
const FOLLAJE = {
  griega: ["#5f7f3c", "#b9cf72", "#4a2f6e"], romana: ["#3f7d4a", "#9ed48a", "#c9364b"], nordica: ["#2f7a72", "#8fe0c8", "#e2f4ff"],
  egipcia: ["#7f8a35", "#dccb62", "#58b4e6"], hindu: ["#3d8246", "#a6dc74", "#ff8fb8"], azteca: ["#2e8553", "#86dc84", "#ff6a3d"]
};
const NOMBRES = { griega: "Los griegos", romana: "Los romanos", nordica: "Los nórdicos", egipcia: "Los egipcios", hindu: "La India", azteca: "Los aztecas" };
// los que no son padres e hijos: cómo se dice mirando hacia atrás, hacia adelante y al costado
const DICHO = {
  pareja: ["", "", "Su pareja"], mellizos: ["", "", "Su mellizo"], creados: ["Quién le dio origen", "Dio origen a"],
  avatar: ["De quién es una forma", "Bajó a la tierra como"], descendencia: ["Su antepasado", "Su descendiente, muchas generaciones después"]
};

let arboles = [], arbol = null, vista = null, elegido = null, escenaArbol = null;
const camara = { x: 0, y: 0, k: 1 }, area = { w: 1, h: 1 };
let ctx = null, sucio = true, viaje = null, brote = null; // brote: la animación de crecer

/* ---------- Quién se ve ---------- */

const esCarta = id => !!porId(id);
const conocido = id => esCarta(id) ? estaDesbloqueada(id) : vista.brotados.has(id);
const nombreDe = id => arbol.personas[id]?.nombre || porId(id)?.nombre;
const cartasDe = a => [...Object.keys(a.personas), ...a.sueltos].filter(esCarta);

// un pariente sin carta brota junto a una carta descubierta, o si une a dos que ya están. Con todas las cartas, están todos
function brotados(a) {
  if (cartasDe(a).every(estaDesbloqueada)) return new Set(Object.keys(a.personas).filter(id => !esCarta(id)));
  const s = new Set(), sabida = id => esCarta(id) && estaDesbloqueada(id), arriba = {}, abajo = {};
  for (const u of a.uniones) {
    const todos = [...u.padres, ...u.hijos];
    if (todos.some(sabida)) todos.filter(id => !esCarta(id)).forEach(id => s.add(id));
    for (const p of u.padres) for (const h of u.hijos) if (h !== p) { (arriba[h] ??= []).push(p); (abajo[p] ??= []).push(h); }
  }
  const llega = (id, hacia) => (hacia[id] || []).some(i => esCarta(i) ? sabida(i) : llega(i, hacia));
  Object.keys(a.personas).filter(id => !esCarta(id) && llega(id, arriba) && llega(id, abajo)).forEach(id => s.add(id));
  return s;
}

/* ---------- La forma del árbol ---------- */

const lugar = id => arbol.lugares[id];

function rama(a, b, ancho, recta = .5) {
  const dy = b.y - a.y, dx = b.x - a.x;
  return { p: [a.x, a.y, a.x + dx * .22 * recta, a.y + dy * .55, b.x - dx * .22, b.y - dy * .5, b.x, b.y], w0: ancho[0], w1: ancho[1] };
}
const punto = ([a, b, c, d, e, f, g, h], t) => { const u = 1 - t, i = u * u * u, j = 3 * u * u * t, k = 3 * u * t * t, l = t * t * t; return [a * i + c * j + e * k + g * l, b * i + d * j + f * k + h * l]; };

// el contorno de una rama que se afina, hasta la fracción `t`. `mas`: cuánto engorda; `corre`: hacia qué lado
function contorno(path, r, t = 1, mas = 0, k = 1, corre = 0) {
  const n = 12, izq = [], der = [];
  let [ax, ay] = punto(r.p, 0);
  for (let i = 0; i <= n; i++) {
    const q = t * i / n, [x, y] = punto(r.p, q), [x2, y2] = punto(r.p, Math.min(1, q + .02));
    let dx = i < n || t < 1 ? x2 - x : x - ax, dy = i < n || t < 1 ? y2 - y : y - ay; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const w = ((r.w0 + (r.w1 - r.w0) * q) * k + mas) / 2 * (t < 1 ? Math.min(1, (t - q) * 9 + .12) : 1), o = corre * w;
    izq.push([x - dy * w + dy * o, y + dx * w - dx * o]); der.push([x + dy * w + dy * o, y - dx * w - dx * o]); ax = x; ay = y;
  }
  path.moveTo(...izq[0]); for (const q of izq.slice(1)) path.lineTo(...q); for (const q of der.reverse()) path.lineTo(...q); path.closePath();
}

function azarDe(texto) { let h = 7; for (const c of texto) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296); }

function armarForma(a) {
  const ys = Object.values(a.personas).map(p => p.y), xs = Object.values(a.personas).map(p => p.x);
  const alto = Math.max(...ys), x0 = Math.min(...xs);
  // los nombres aztecas son largos: su árbol se abre más
  const PASO_X = a.mitologia === "azteca" ? 212 : 158;
  a.lugares = {};
  for (const [id, p] of Object.entries(a.personas)) a.lugares[id] = { x: (p.x - x0) * PASO_X, y: (alto - p.y) * PASO_Y, n: p.y };
  a.ancho = (Math.max(...xs) - x0) * PASO_X;
  a.base = alto * PASO_Y;
  // los que no tienen parientes esperan al pie
  a.sueltos.forEach((id, i) => { a.lugares[id] = { x: a.ancho / 2 + (i - (a.sueltos.length - 1) / 2) * PASO_X * 1.1, y: a.base + PASO_Y * 1.75, n: 0, suelto: true }; });
  a.abajo = a.base + PASO_Y * (a.sueltos.length ? 2.2 : .75);
  const grueso = n => Math.max(5, 21 - n * 2.1);
  a.ramas = [];
  for (const u of a.uniones) {
    const P = u.padres, H = u.hijos.filter(h => !P.includes(h)), g = grueso(Math.max(...P.map(p => a.lugares[p].n)));
    const L = P.map(p => a.lugares[p]); let nudo = L[0];
    if (P.length > 1) {
      nudo = { x: L.reduce((s, l) => s + l.x, 0) / L.length, y: Math.min(...L.map(l => l.y)) - PASO_Y * .43 };
      P.forEach((p, i) => a.ramas.push({ ...rama(L[i], nudo, [g * .8, g * .62]), u, id: p, padre: true }));
      u.nudo = nudo;
    }
    for (const h of H) a.ramas.push({ ...rama(nudo, a.lugares[h], [g * (P.length > 1 ? .78 : .8), Math.max(4, g * .5)]), u, id: h, floja: u.tipo === "descendencia" });
  }
  // raíces: debajo de los que no tienen a nadie más abajo
  const conPadres = new Set(a.uniones.flatMap(u => u.hijos.filter(h => !u.padres.includes(h))));
  a.raices = [];
  for (const [id, l] of Object.entries(a.lugares)) {
    if (l.suelto || conPadres.has(id) || !a.uniones.some(u => u.padres.includes(id) && u.hijos.length)) continue;
    const r = azarDe(id), fondo = l.n === 0, n = fondo ? 5 : 3, k = fondo ? 1 : .5;
    for (let i = 0; i < n; i++) { const an = (i - (n - 1) / 2) * .52 + (r() - .5) * .25, la = (75 + r() * 55) * k; a.raices.push({ ...rama(l, { x: l.x + Math.sin(an) * la * 1.25, y: l.y + 30 * k + Math.cos(an) * la }, [grueso(l.n) * .62, 1.5], 0), id }); }
  }
  // hojas: siempre las mismas para el mismo árbol
  a.hojas = [];
  a.ramas.forEach((q, i) => {
    const r = azarDe(q.u.id + q.id + i), largo = Math.hypot(q.p[6] - q.p[0], q.p[7] - q.p[1]), n = Math.min(16, Math.round(largo / 21));
    for (let j = 0; j < n; j++) {
      const t = .14 + .74 * (j + r()) / n, [x, y] = punto(q.p, t), [x2, y2] = punto(q.p, t + .02), lado = r() < .5 ? -1 : 1, g = Math.atan2(y2 - y, x2 - x) + lado * (.5 + r() * .75), w = (q.w0 + (q.w1 - q.w0) * t) / 2;
      a.hojas.push({ x: x + Math.cos(g) * w * .7, y: y + Math.sin(g) * w * .7, g, t: 15 + r() * 15, d: r() < .05 ? 3 : Math.floor(r() * 3), f: r() * 6.28, en: t, q });
    }
  });
}

/* ---------- Hojas dibujadas una sola vez ---------- */

const pinceles = {};
function hojasDe(mito) {
  return pinceles[mito] ??= [false, true].map(viva => [0, 1, 2, 3].map(v => {
    const c = document.createElement("canvas"); c.width = 72; c.height = 40; const x = c.getContext("2d"), [osc, cla, flor] = viva ? FOLLAJE[mito] : ["#2b2350", "#4a3f7c", "#4a3f7c"];
    if (v === 3) { // la flor
      x.translate(36, 20); for (let i = 0; i < 5; i++) { x.rotate(Math.PI * .4); x.fillStyle = flor; x.beginPath(); x.ellipse(9, 0, 9, 6, 0, 0, 7); x.fill(); } x.fillStyle = viva ? "#ffe9a6" : "#5a4e90"; x.beginPath(); x.arc(0, 0, 4.5, 0, 7); x.fill(); return c;
    }
    const an = [13, 9, 11][v], g = x.createLinearGradient(0, 20 - an, 0, 20 + an); g.addColorStop(0, cla); g.addColorStop(.52, osc); g.addColorStop(1, osc);
    x.fillStyle = g; x.beginPath(); x.moveTo(2, 20); x.bezierCurveTo(20, 20 - an * 1.5, 48, 20 - an * 1.2, 70, 20); x.bezierCurveTo(48, 20 + an * 1.2, 20, 20 + an * 1.5, 2, 20); x.fill();
    x.strokeStyle = viva ? "rgba(255,250,205,.55)" : "rgba(160,145,220,.25)"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(3, 20); x.lineTo(66, 20); x.stroke(); return c;
  }));
}
let halo = null;
function haloDe() {
  if (halo) return halo; halo = document.createElement("canvas"); halo.width = halo.height = 128; const x = halo.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,206,104,.62)"); g.addColorStop(.4, "rgba(255,180,80,.22)"); g.addColorStop(1, "rgba(255,170,70,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return halo;
}

/* ---------- Qué rama está viva ---------- */

function prepararVista() {
  vista = { brotados: brotados(arbol) };
  for (const r of arbol.ramas) {
    const { u } = r, otros = u.padres.concat(u.hijos).filter(i => i !== r.id);
    const enfrente = r.padre ? otros : u.padres; // la rama de un hijo pide a alguno de los de abajo
    r.viva = conocido(r.id) && enfrente.some(conocido);
  }
  arbol.raices.forEach(r => { r.viva = conocido(r.id); });
  vista.caminos = null; sucio = true;
}

function caminos() {
  if (vista.caminos) return vista.caminos;
  const c = vista.caminos = { dormida: new Path2D, viva: new Path2D, canto: new Path2D, brillo: new Path2D, sel: new Path2D, selHalo: new Path2D, nudos: [] };
  const sel = elegido && new Set(arbol.uniones.filter(u => u.padres.includes(elegido) || u.hijos.includes(elegido)));
  c.sola = sel;
  for (const r of [...arbol.raices, ...arbol.ramas]) {
    const t = brote ? brote.de(r) : 1; if (!r.viva) { contorno(c.dormida, r); continue; }
    if (t < 1) contorno(c.dormida, r); if (t <= 0) continue;
    if (sel && r.u && sel.has(r.u) && deLaFamilia(r)) { contorno(c.selHalo, r, t, 16); contorno(c.sel, r, t, 1); }
    contorno(c.canto, r, t, 5); contorno(c.viva, r, t); contorno(c.brillo, r, t, 0, .3, .95);
  }
  for (const u of arbol.uniones) if (u.nudo && u.padres.filter(conocido).length > 1 && !u.hijos.some(h => !u.padres.includes(h)) && (!brote || brote.lista(u))) c.nudos.push(u);
  return c;
}
// tocando a un hijo se prende su rama, no la de todos los hermanos
const deLaFamilia = r => r.padre || r.id === elegido || r.u.padres.includes(elegido);

/* ---------- Dibujo ---------- */

function dibujar(seg) {
  const { k } = camara, dpr = ctx.dpr, a = arbol; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const tx = camara.x * dpr, ty = camara.y * dpr, e = k * dpr; ctx.setTransform(e, 0, 0, e, tx, ty);
  const c = caminos(), apaga = c.sola ? .42 : 1;
  ctx.fillStyle = "rgba(20,13,48,.72)"; ctx.fill(c.dormida); ctx.strokeStyle = "rgba(142,126,205,.42)"; ctx.lineWidth = 1.4; ctx.stroke(c.dormida);
  ctx.globalAlpha = apaga;
  const halos = haloDe(); ctx.globalCompositeOperation = "lighter";
  for (const id of vista.encendidos ??= Object.keys(a.lugares).filter(i => esCarta(i) && conocido(i))) { const l = lugar(id); if (!brote || brote.nodo(id)) ctx.drawImage(halos, l.x - 118, l.y - 118, 236, 236); }
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#1c0d16"; ctx.fill(c.canto);
  if (!a.madera) { const g = a.madera = ctx.createLinearGradient(0, a.base + 90, 0, 0); g.addColorStop(0, "#5a3520"); g.addColorStop(.35, "#8a5528"); g.addColorStop(.75, "#b97c34"); g.addColorStop(1, "#dba64a"); }
  ctx.fillStyle = a.madera; ctx.fill(c.viva); ctx.fillStyle = "rgba(255,226,150,.55)"; ctx.fill(c.brillo);
  if (c.sola) { ctx.globalAlpha = 1; ctx.fillStyle = "rgba(255,196,84,.26)"; ctx.fill(c.selHalo); ctx.fillStyle = "#ffdf86"; ctx.fill(c.sel); }
  // las hojas se mecen; de lejos alcanza con menos
  const pin = hojasDe(a.mitologia), [vx0, vy0, vx1, vy1] = [-camara.x / k - 40, -camara.y / k - 40, (area.w - camara.x) / k + 40, (area.h - camara.y) / k + 40], quieto = QUIETO || lento(), salto = k < .32 ? 2 : 1;
  for (let i = 0; i < a.hojas.length; i += salto) {
    const h = a.hojas[i]; if (h.x < vx0 || h.x > vx1 || h.y < vy0 || h.y > vy1) continue;
    const viva = h.q.viva; if (!viva && i % 3) continue;
    let s = h.t * (salto > 1 ? 1.35 : 1); if (viva && brote) { s *= Math.max(0, Math.min(1, (brote.de(h.q) - h.en) * 4)); if (!s) continue; }
    ctx.globalAlpha = !viva ? .5 : c.sola && !(c.sola.has(h.q.u) && deLaFamilia(h.q)) ? .38 : 1;
    const g = h.g + (quieto ? 0 : Math.sin(seg * 1.1 + h.f + h.x * .004) * .11), co = Math.cos(g) * s / 72 * e * 1.35, si = Math.sin(g) * s / 72 * e * 1.35;
    ctx.setTransform(co, si, -si, co, h.x * e + tx, h.y * e + ty); ctx.drawImage(pin[+viva][h.d], h.d === 3 ? -36 : 0, -20);
  }
  ctx.setTransform(e, 0, 0, e, tx, ty); ctx.globalAlpha = 1;
  // el nudo de los que se casaron: dos aros enlazados
  ctx.lineWidth = 3.4; for (const u of c.nudos) { ctx.globalAlpha = c.sola && !c.sola.has(u) ? .4 : 1; for (const d of [-6, 6]) { ctx.beginPath(); ctx.arc(u.nudo.x + d, u.nudo.y, 9, 0, 7); ctx.strokeStyle = "#2a1408"; ctx.lineWidth = 6.4; ctx.stroke(); ctx.strokeStyle = "#ffdf8c"; ctx.lineWidth = 3.2; ctx.stroke(); } }
  ctx.globalAlpha = 1;
}

/* ---------- Los personajes ---------- */

function ponerPersonajes() {
  const mundo = $a("mundo"); mundo.replaceChildren(); vista.nodos = {};
  const ids = Object.keys(arbol.lugares).sort((a, b) => lugar(b).y - lugar(a).y || lugar(a).x - lugar(b).x);
  for (const id of ids) {
    const carta = porId(id), sabe = conocido(id); if (!carta && !sabe) continue; // el pariente sin carta no asoma hasta que le toca
    const b = document.createElement("button"); b.type = "button"; b.dataset.id = id; b.style.left = lugar(id).x + "px"; b.style.top = lugar(id).y + "px";
    b.className = "arbol-nodo " + (!sabe ? "dormido" : carta ? "carta " + carta.tier : "brote");
    if (!sabe) { b.innerHTML = `<span class="arbol-medalla">?</span>`; b.setAttribute("aria-label", "Alguien que todavía no descubriste"); }
    else if (carta) b.innerHTML = `<span class="arbol-medalla">${carta.imagen ? `<img src="imagenes/mini/${id}.jpg" alt="" draggable="false">` : iconoUI("carta")}</span><b${nombreDe(id).length > 13 ? ' class="largo"' : ""}>${nombreDe(id)}</b>`;
    else b.innerHTML = `<span class="arbol-medalla">${iconoUI("arbol")}</span><b>${nombreDe(id)}</b>`;
    b.addEventListener("click", () => { if (!arrastre.movio) elegir(id); });
    b.addEventListener("focus", () => { if (b.matches(":focus-visible")) viajarA(id); });
    mundo.append(b); vista.nodos[id] = b;
  }
  if (arbol.sueltos.length) { const p = document.createElement("p"); p.className = "arbol-sueltos"; p.textContent = arbol.sueltos.length > 1 ? "Estos no tienen parientes en el árbol" : "No tiene parientes en el árbol"; p.style.left = arbol.ancho / 2 + "px"; p.style.top = arbol.base + PASO_Y * 1.2 + "px"; mundo.append(p); }
}

/* ---------- Mirar: arrastrar, agrandar, viajar ---------- */

const escalaMin = () => Math.min(.5, encuadre().k);
function limites() {
  const m = 90, { k } = camara, topa = (v, largo, a, b) => (b - a) * k + m * 2 <= largo ? (largo - (a + b) * k) / 2 : Math.min(m - a * k, Math.max(largo - m - b * k, v));
  camara.x = topa(camara.x, area.w, -60, arbol.ancho + 60); camara.y = topa(camara.y, area.h, -110, arbol.abajo);
}
function encuadre() {
  const w = arbol.ancho + 220, h = arbol.abajo + 200, k = Math.min(1.1, area.w / w, area.h / h);
  return { k, x: (area.w - arbol.ancho * k) / 2, y: (area.h - h * k) / 2 + 130 * k };
}
function mover() {
  const m = $a("mundo"); m.style.transform = `translate(${camara.x}px,${camara.y}px) scale(${camara.k})`;
  m.style.setProperty("--k", camara.k); $a("area").classList.toggle("lejos", camara.k < .4); $a("area").classList.toggle("medio", camara.k < .62);
  sucio = true; escenaArbol?.mira((camara.x + arbol.ancho * camara.k / 2) / area.w - .5, (camara.y + arbol.base * camara.k) / area.h - .5);
}
function agrandar(factor, cx = area.w / 2, cy = area.h / 2) {
  const k = Math.max(escalaMin(), Math.min(ESCALA_MAX, camara.k * factor)), f = k / camara.k;
  camara.x = cx - (cx - camara.x) * f; camara.y = cy - (cy - camara.y) * f; camara.k = k; limites(); mover();
}
// el lugar libre: lo que la hoja abierta no tapa
function centroLibre() {
  const h = $a("hoja"); if (h.classList.contains("oculto")) return [area.w / 2, area.h / 2];
  // con offset y no con el rectángulo en pantalla: la hoja todavía puede estar entrando
  const z = $a("area"), x = h.offsetLeft - z.offsetLeft, y = h.offsetTop - z.offsetTop;
  return x > 60 && innerWidth > innerHeight ? [x / 2, area.h / 2] : [area.w / 2, Math.max(64, y / 2 - 6)];
}
function viajarA(id, k = Math.max(camara.k, .8), dura = 750) { const l = lugar(id), [cx, cy] = centroLibre(); viajar({ k, x: cx - l.x * k, y: cy - l.y * k }, dura, true); }
function viajar(meta, dura = 750, libre = false) {
  if (QUIETO || !dura) { Object.assign(camara, meta); if (!libre) limites(); mover(); return; }
  viaje = { de: { ...camara }, a: meta, t: 0, dura: dura / 1000 };
}

const arrastre = { dedos: new Map(), movio: false, v: [0, 0], antes: 0 };
function gestos() {
  const z = $a("area"), D = arrastre.dedos, sitio = e => { const r = z.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  z.addEventListener("pointerdown", e => { if (e.target.closest(".arbol-lupa") || e.button) return; if (!D.size) { arrastre.movio = false; arrastre.desde = sitio(e); } viaje = null; arrastre.v = [0, 0]; D.set(e.pointerId, sitio(e)); });
  addEventListener("pointermove", e => {
    if (!D.has(e.pointerId)) return; const p = sitio(e), q = D.get(e.pointerId);
    if (!arrastre.movio) { if (D.size < 2 && Math.hypot(p[0] - arrastre.desde[0], p[1] - arrastre.desde[1]) < 9) return; arrastre.movio = true; try { z.setPointerCapture(e.pointerId); } catch { /* el dedo ya se levantó */ } }
    if (D.size > 1) {
      const [o] = [...D].filter(([i]) => i !== e.pointerId).map(x => x[1]), antes = Math.hypot(q[0] - o[0], q[1] - o[1]), ahora = Math.hypot(p[0] - o[0], p[1] - o[1]);
      camara.x += (p[0] - q[0]) / 2; camara.y += (p[1] - q[1]) / 2; D.set(e.pointerId, p); agrandar(ahora / Math.max(12, antes), (p[0] + o[0]) / 2, (p[1] + o[1]) / 2); return;
    }
    const ms = performance.now(), dt = Math.max(4, ms - arrastre.antes) / 1000; arrastre.antes = ms;
    arrastre.v = [0, 1].map(i => arrastre.v[i] * .6 + Math.max(-2600, Math.min(2600, (p[i] - q[i]) / dt)) * .4);
    camara.x += p[0] - q[0]; camara.y += p[1] - q[1]; D.set(e.pointerId, p); limites(); mover();
  });
  for (const x of ["pointerup", "pointercancel"]) addEventListener(x, e => { if (!D.delete(e.pointerId)) return; if (performance.now() - arrastre.antes > 90 || QUIETO) arrastre.v = [0, 0]; if (!arrastre.movio && !D.size && elegido && x === "pointerup" && !e.target.closest?.(".arbol-nodo")) soltar(); });
  z.addEventListener("wheel", e => { e.preventDefault(); viaje = null; agrandar(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * .0022), ...sitio(e)); }, { passive: false });
  $a("acercar").addEventListener("click", () => { viaje = null; agrandar(1.4); }); $a("alejar").addEventListener("click", () => { viaje = null; agrandar(1 / 1.4); });
  $a("todo").addEventListener("click", () => { soltar(); viajar(encuadre()); });
  addEventListener("keydown", e => { if (e.key === "Escape" && elegido) soltar(); });
}

/* ---------- Un personaje elegido ---------- */

function chapita(id, papel) {
  const c = porId(id);
  if (!conocido(id)) return `<span class="ficha arbol-ficha dormido" role="img" aria-label="Alguien que todavía no descubriste"><span class="ficha-dibujo">?</span></span>`;
  return `<button class="ficha arbol-ficha" type="button" data-ir="${id}">${c?.imagen ? `<img src="imagenes/mini/${id}.jpg" alt="">` : `<span class="ficha-dibujo">${iconoUI("arbol")}</span>`}<span>${nombreDe(id)}${papel ? `<small>${papel}</small>` : ""}</span></button>`;
}
// los parentescos con sus nombres. `es` en el dato: ella, ellos o ellas; si falta, es él
const genero = id => arbol.personas[id]?.es || "el";
const segun = (id, raiz, ella) => ({ el: raiz, ella, ellos: raiz + "s", ellas: ella + "s" })[genero(id)];
const PALABRA = { padres: ["padre", "madre"], hijos: ["hijo", "hija"], hermanos: ["hermano", "hermana"] };
const palabra = (id, que) => segun(id, ...PALABRA[que]);
// "Su madre", "Sus padres", "Sus hermanas". De quien falta descubrir no se adelanta nada
function titulo(ids, que) {
  if (ids.length === 1) return !conocido(ids[0]) ? "Sus " + que : (/^ell[oa]s$/.test(genero(ids[0])) ? "Sus " : "Su ") + palabra(ids[0], que);
  return "Sus " + (ids.every(id => conocido(id) && /^ella/.test(genero(id))) ? PALABRA[que][1] + "s" : que);
}
// en una misma unión puede haber hijos de distinto padre (Leda): `de` dice de quién es cada uno
const padresDe = (u, h) => u.de?.[h] || u.padres, hijosDe = (u, p) => u.hijos.filter(h => h !== p && !u.padres.includes(h) && padresDe(u, h).includes(p));
// qué son los demás de quien se eligió: { zeus: ["padre"], hera: ["madre"] }. Hermanos: los que comparten a los mismos padres
function parentescos(yo) {
  const son = {}, suma = (id, que) => { if (id !== yo && !(son[id] ??= []).includes(que)) son[id].push(que); }, tuvo = {};
  for (const u of arbol.uniones) {
    const { tipo, padres, hijos } = u;
    const soyHijo = hijos.includes(yo) && !padres.includes(yo), soyPadre = padres.includes(yo), suyos = hijos.filter(h => !padres.includes(h));
    if (tipo === "hijos" && soyHijo) { padresDe(u, yo).forEach(p => suma(p, palabra(p, "padres"))); suyos.forEach(h => suma(h, palabra(h, "hermanos"))); }
    if (tipo === "hijos" && soyPadre) { const mios = hijosDe(u, yo); mios.forEach(h => suma(h, palabra(h, "hijos"))); padres.forEach(p => { const nuestros = mios.filter(h => padresDe(u, h).includes(p)); if (p !== yo && nuestros.length) (tuvo[p] ??= []).push(...nuestros); }); }
    if ((tipo === "pareja" || tipo === "mellizos") && soyPadre) padres.forEach(p => suma(p, tipo === "pareja" ? "pareja" : "mellizo"));
    if (tipo === "descendencia") { if (soyHijo) padres.forEach(p => suma(p, "antepasado")); if (soyPadre) suyos.forEach(h => suma(h, "descendiente")); }
  }
  for (const [p, suyos] of Object.entries(tuvo)) if (!son[p]?.includes("pareja")) suma(p, genero(p) === genero(yo) ? "el otro padre" : `${palabra(p, "padres")} de ${titulo(suyos, "hijos").toLowerCase()}`);
  return son;
}
const seCuenta = u => [...u.padres, ...u.hijos, ...(u.nombra || [])].every(id => !esCarta(id) || estaDesbloqueada(id));

function bloque(u) {
  const atras = u.hijos.includes(elegido), junto = u.padres.filter(p => p !== elegido), hijos = atras ? u.hijos.filter(h => h !== elegido && !u.padres.includes(h)) : hijosDe(u, elegido);
  const fila = (nombre, ids, que) => ids.length ? `<h3>${nombre}</h3><div class="arbol-fila">${ids.map(id => chapita(id, que && conocido(id) && ids.length > 1 ? palabra(id, que) : "")).join("")}</div>` : "";
  const familia = (ids, que) => ids.length ? fila(titulo(ids, que), ids, que) : "", dicho = DICHO[u.tipo];
  const filas = !dicho ? (atras ? familia(padresDe(u, elegido), "padres") + familia(hijos, "hermanos") : fila("Tuvo hijos con", junto.filter(p => genero(p) !== genero(elegido))) + fila("El otro padre", junto.filter(p => genero(p) === genero(elegido))) + familia(hijos, "hijos"))
    : atras ? fila(dicho[0], u.padres) : fila(dicho[2] || "Junto con", junto) + fila(dicho[1], hijos);
  return `<article class="arbol-bloque">${filas}${seCuenta(u)
    ? `<p class="relato">${u.texto}</p>${u.otra ? `<div class="porque"><h4>${iconoUI("libro")}Otra versión</h4><p>${u.otra}</p></div>` : ""}<p class="arbol-fuente">${iconoUI("capitulo", "icono-ui--inline")}Lo cuenta: ${u.fuente}</p>`
    : `<p class="arbol-falta">Este relato se abre cuando descubras a todos los que están adentro.</p>`}</article>`;
}

function rotular(nodo, papeles) {
  nodo.querySelector(".arbol-papel")?.remove(); if (!papeles) return;
  const r = document.createElement("i"); r.className = "arbol-papel"; r.textContent = papeles.join(" y "); nodo.append(r);
}

function elegir(id) {
  const hoja = $a("hoja"), carta = porId(id); elegido = conocido(id) ? id : null;
  for (const [i, n] of Object.entries(vista.nodos)) n.classList.toggle("elegido", i === id);
  const suyas = arbol.uniones.filter(u => u.padres.includes(id) || u.hijos.includes(id));
  const cerca = new Set([id]); // con quiénes tiene que ver: los demás se atenúan
  for (const u of suyas) { u.padres.forEach(p => cerca.add(p)); if (u.padres.includes(id)) u.hijos.forEach(h => cerca.add(h)); }
  const son = elegido ? parentescos(id) : {}; Object.keys(son).forEach(i => cerca.add(i)); // y qué es cada uno, escrito en su lugar del árbol
  for (const [i, n] of Object.entries(vista.nodos)) { n.classList.toggle("ajeno", !!elegido && !cerca.has(i)); rotular(n, conocido(i) && son[i]); }
  vista.caminos = null; sucio = true; sonar("estrella", 1);
  const orden = [...suyas.filter(u => u.hijos.includes(id)), ...suyas.filter(u => !u.hijos.includes(id))];
  hoja.innerHTML = !elegido ? `
    <div class="hoja-cabeza"><h2 id="arbol-hoja-nombre">Alguien que todavía no descubriste</h2><i class="greca" aria-hidden="true"></i></div>
    <div class="hoja-cuerpo"><p class="relato arbol-centro">Cuando consigas su carta, va a ocupar este lugar y vas a ver quiénes son sus parientes.</p></div>
    <div class="hoja-pie botones"><a class="boton boton--oro" href="oraculo.html">Ir al Oráculo</a></div>` : `
    <div class="hoja-cabeza"><h2 id="arbol-hoja-nombre">${nombreDe(id)}</h2>${arbol.personas[id]?.que || carta ? `<small>${arbol.personas[id]?.que || carta.titulo}</small>` : ""}<i class="greca" aria-hidden="true"></i></div>
    <div class="hoja-cuerpo" tabindex="0">${orden.length ? orden.map(bloque).join("") : `<p class="relato arbol-centro">No tiene parientes en este árbol. Su historia está en su carta.</p>`}</div>
    ${carta ? `<div class="hoja-pie botones"><a class="boton boton--oro" href="coleccion.html?ver=${id}">Ver su carta</a></div>` : ""}`;
  const x = document.createElement("button"); x.className = "moneda arbol-cerrar"; x.type = "button"; x.setAttribute("aria-label", "Cerrar"); x.innerHTML = iconoUI("cerrar"); x.addEventListener("click", soltar); hoja.append(x);
  hoja.querySelectorAll("[data-ir]").forEach(b => b.addEventListener("click", () => elegir(b.dataset.ir)));
  hoja.classList.toggle("quieta", !hoja.classList.contains("oculto")); hoja.classList.remove("oculto"); document.body.classList.add("con-hoja");
  viajarA(id);
}
function soltar() {
  if ($a("hoja").classList.contains("oculto")) return; $a("hoja").classList.add("oculto"); document.body.classList.remove("con-hoja");
  elegido = null; for (const n of Object.values(vista.nodos)) { n.classList.remove("elegido", "ajeno"); rotular(n); } vista.caminos = null; sucio = true;
}

/* ---------- Crecer ---------- */

/* La primera vez el árbol sube entero desde la raíz. Después brota solamente lo que
   sumaron las cartas nuevas. */
function crecer(nuevos, primera) {
  if (QUIETO || !nuevos.length || (primera && lento())) return; // entero, crecer cuesta: un equipo lento lo ve ya crecido
  const nn = new Set(nuevos), alto = Math.max(...Object.values(arbol.lugares).map(l => l.n)) || 1, DEMORA = primera ? 1.9 : .5, LARGO = primera ? .75 : 1.1;
  const nace = r => primera ? (lugar(r.id).n + (r.padre ? .25 : -.75)) / alto * DEMORA : DEMORA + (r.padre ? 0 : .35);
  const cambia = r => primera || nn.has(r.id) || (r.u && [...r.u.padres, ...r.u.hijos].some(i => nn.has(i)) && !(r.u.padres.concat(r.u.hijos)).some(i => i !== r.id && !nn.has(i) && esCarta(i) && estaDesbloqueada(i)));
  const mira = new Map(arbol.ramas.map(r => [r, cambia(r) ? Math.max(0, nace(r)) : -9]));
  brote = {
    t: 0, fin: DEMORA + LARGO + .6,
    de(r) { const n = mira.get(r); return n === undefined ? 1 : Math.max(0, Math.min(1, (this.t - n) / LARGO)); },
    nodo: id => !vista.nodos[id]?.classList.contains("por-nacer"),
    lista(u) { return this.t > (primera ? lugar(u.padres[0]).n / alto * DEMORA + .5 : DEMORA + .8); }
  };
  for (const [id, n] of Object.entries(vista.nodos)) if (conocido(id) && (primera || nn.has(id) || (!esCarta(id) && arbol.uniones.filter(u => u.padres.concat(u.hijos).includes(id)).every(u => u.padres.concat(u.hijos).every(i => nn.has(i) || !esCarta(i) || !estaDesbloqueada(i)))))) {
    n.classList.add("por-nacer"); const cuando = primera ? lugar(id).n / alto * DEMORA + .1 : nn.has(id) ? .25 : DEMORA + .9;
    setTimeout(() => { n.classList.add("nace"); n.classList.remove("por-nacer"); sucio = true; if (nn.has(id) && !primera) sonar("sello"); }, cuando * 1000);
  }
}

/* ---------- De un árbol a otro ---------- */

function mostrar(mito) {
  ambiente(mito);
  soltar(); brote = null; viaje = null; arrastre.v = [0, 0]; arbol = arboles.find(a => a.mitologia === mito); if (!arbol.lugares) armarForma(arbol);
  prepararVista(); ponerPersonajes();
  const cartas = cartasDe(arbol), tengo = cartas.filter(estaDesbloqueada);
  $a("titulo").textContent = arbol.titulo; $a("cuenta").innerHTML = `${iconoUI("carta")}${tengo.length} de ${cartas.length}`; $a("cuenta").setAttribute("aria-label", `${tengo.length} de ${cartas.length} personajes en este árbol`);
  const nuevos = tengo.filter(id => !vistos().includes(id)), primera = !tengo.some(id => vistos().includes(id));
  $a("guia").textContent = !tengo.length ? "Todavía duerme: despierta con tu primera carta" : nuevos.length && !primera ? (nuevos.length > 1 ? `Brotaron ${nuevos.length} ramas nuevas` : `Brotó la rama de ${nombreDe(nuevos[0])}`) : "Tocá a alguien para ver su familia";
  document.body.dataset.mito = mito; llenarFichas(); medir();
  // de entrada: todo si entra legible; si no, cerca de la carta nueva o del que tiene más parientes a la vista
  const e = encuadre(), lazos = id => arbol.uniones.filter(u => u.padres.concat(u.hijos).includes(id)).length, foco = (!primera && nuevos.at(-1)) || [...tengo].filter(id => arbol.personas[id]).sort((a, b) => lazos(b) - lazos(a))[0];
  if (e.k >= .42 || !foco) Object.assign(camara, e);
  else { const k = innerWidth < 600 ? .66 : .74, l = lugar(foco); Object.assign(camara, { k, x: area.w / 2 - l.x * k, y: area.h * .5 - l.y * k }); }
  limites(); mover(); escenaArbol?.lugar(mito); crecer(nuevos, primera);
  if (nuevos.length) { estado.arbol = { ...estado.arbol, vistos: [...vistos(), ...nuevos] }; guardarEstado(); }
}
const vistos = () => estado.arbol?.vistos || [];

function llenarFichas() {
  llenarCatalogo($a("catalogo"), arboles.map(a => {
    const suyas = cartasDe(a).filter(estaDesbloqueada), cara = suyas.find(id => porId(id).tier === "dorado" && porId(id).mitologia === a.mitologia) || suyas[0];
    return fichaCatalogo({ nombre: NOMBRES[a.mitologia], personaje: cara && porId(cara), dibujo: cara ? "" : iconoUI("arbol"), activa: a === arbol, hecha: suyas.length === cartasDe(a).length, alElegir: () => { if (a !== arbol) mostrar(a.mitologia); } });
  }));
}

function medir() {
  const z = $a("area"), c = $a("ramas"), dpr = Math.min(lento() ? 1.25 : 2, devicePixelRatio || 1); area.w = z.clientWidth || 1; area.h = z.clientHeight || 1;
  c.width = Math.round(area.w * dpr); c.height = Math.round(area.h * dpr); ctx ??= c.getContext("2d"); ctx.dpr = dpr; sucio = true;
}

let antesMs = 0, tiempo = 0, cuadros = 0;
function bucle(ms) {
  requestAnimationFrame(bucle); const dt = Math.min(.05, (ms - antesMs) / 1000 || 0); antesMs = ms; if (document.hidden || !arbol) return; tiempo += dt;
  if (viaje) { viaje.t = Math.min(1, viaje.t + dt / viaje.dura); const q = 1 - (1 - viaje.t) ** 3, { de, a } = viaje; camara.k = de.k * (a.k / de.k) ** q; const cx = area.w / 2, cy = area.h / 2, m = (o, c, d) => (c - o[d]) / o.k; // el punto que está en el centro va derecho al destino
    camara.x = cx - (m(de, cx, "x") + (m(a, cx, "x") - m(de, cx, "x")) * q) * camara.k; camara.y = cy - (m(de, cy, "y") + (m(a, cy, "y") - m(de, cy, "y")) * q) * camara.k; if (viaje.t >= 1) viaje = null; mover(); }
  else if (!arrastre.dedos.size && Math.hypot(...arrastre.v) > 14) { camara.x += arrastre.v[0] * dt; camara.y += arrastre.v[1] * dt; const f = Math.exp(-dt * 4.2); arrastre.v = arrastre.v.map(v => v * f); limites(); mover(); }
  if (brote) { brote.t += dt; vista.caminos = null; sucio = true; if (brote.t > brote.fin) brote = null; }
  // las hojas se mecen a la mitad de los cuadros; un equipo lento dibuja solo cuando algo cambia
  if (sucio || (!QUIETO && !lento() && ++cuadros % 2)) { sucio = false; dibujar(tiempo); }
}

/* ---------- Arranque ---------- */

async function iniciarArbol() {
  arboles = (await (await fetch("data/arbol.json")).json()).filter(seMuestra);
  await cargarPersonajes().catch(() => {}); cargarEstado();
  if (esEnsayo) { prepararEnsayo(); if (ENSAYO.includes("nueva")) estado.global.descubiertos = ["zeus", "hera", "teseo", "medusa", "poseidon", "hermes", "odin", "loki", "isis", "rama"]; }
  if (!arboles.length || !personajes.some(p => estaDesbloqueada(p.id))) { $a("vacio").classList.remove("oculto"); for (const x of ["area", "catalogo", "guia"]) $a(x).classList.add("oculto"); return; }
  arboles.sort((a, b) => MITOLOGIAS.findIndex(m => m.id === a.mitologia) - MITOLOGIAS.findIndex(m => m.id === b.mitologia));
  gestos(); const pide = new URLSearchParams(location.search).get("de");
  const reciente = [...estado.global.descubiertos].reverse().map(id => arboles.find(a => a.personas[id] && porId(id)?.mitologia === a.mitologia)).find(Boolean);
  mostrar((arboles.find(a => a.mitologia === pide) || (!esEnsayo && reciente) || arboles[0]).mitologia); requestAnimationFrame(bucle);
  new ResizeObserver(() => { medir(); limites(); mover(); }).observe($a("area"));
  try {
    const l = $a("lienzo"); escenaArbol = await (await import("./carta3d/arbol.js")).abrirArbol(l); document.body.classList.add("con-lienzo");
    escenaArbol.alCortarse(() => { escenaArbol = null; document.body.classList.remove("con-lienzo"); }); escenaArbol.lugar(arbol.mitologia, true); mover();
  } catch { /* sin 3D queda la imagen fija */ }
}
iniciarArbol();
