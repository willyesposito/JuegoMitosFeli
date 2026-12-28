/* Los gestos de Las Reliquias: ojo y dedo juntos para sacar la piedra.
   Siempre se juega con un solo dedo (Guille, 2026-12-28): la lateralidad todavía
   se está formando y no se le puede pedir a cada mano que haga lo suyo.
     seguir   una luz pasea y el dedo va con ella
     juntas   lo mismo, por el primero de sus dos recorridos
     ancla    la luz viaja por un arco; a la mitad pasa a salir del otro lado
     acorde   dos luces que se tocan de a una, cada vez en otro lugar
   Las luces solo avanzan mientras el dedo está encima: si se escapa, esperan
   ahí. No hay reloj, no se pierde y nada vuelve atrás. */

const G_TAU = Math.PI * 2;
const G_NIVEL = {
  facil:   { largo: 6,  paso: .62, cerca: 50, acordes: 6, rastro: true },
  normal:  { largo: 9,  paso: .82, cerca: 42, acordes: 8, rastro: true },
  dificil: { largo: 13, paso: 1.1, cerca: 36, acordes: 10, rastro: false }
};
const G_SOSTENER = .35; // segundos con el dedo puesto para que valga un toque

/* Recorridos: de 0 a 1, dónde está cada luz. El centro es 0 y el borde, 1. */
const gZigzag = (u, n) => { const k = u * n, i = Math.floor(k), f = k - i; return (i % 2 ? 1 - f : f) * 2 - 1; };
const gAncla = arco => u => u < .5 ? [[-.72, .5], arco(u * 2, 1)] : [arco(u * 2 - 1, -1), [.72, .5]];
const RECORRIDOS = {
  circulo: u => [[Math.sin(u * G_TAU) * .85, -Math.cos(u * G_TAU) * .85]],
  ocho: u => [[Math.sin(u * G_TAU) * .9, Math.sin(u * G_TAU * 2) * .55]],
  espiral: u => { const r = .95 - .8 * u, a = u * G_TAU * 2.25; return [[Math.sin(a) * r, -Math.cos(a) * r]]; },
  onda: u => [[-.92 + 1.84 * u, Math.sin(u * G_TAU * 1.5) * .6]],
  rayo: u => [[gZigzag(u, 5) * .75, -.92 + 1.84 * u]],
  alas: u => { const a = u * G_TAU, x = .7 + Math.sin(a) * .22, y = -Math.cos(a) * .75; return [[-x, y], [x, y]]; },
  opuestas: u => { const y = Math.cos(u * G_TAU) * .8; return [[-.6, y], [.6, -y]]; },
  ruedas: u => { const a = u * G_TAU, x = Math.sin(a) * .3, y = -Math.cos(a) * .55; return [[-.6 + x, y], [.6 + x, -y]]; },
  arco: gAncla((f, lado) => [lado * (.72 - .5 * Math.sin(f * Math.PI)), .5 - Math.sin(f * G_TAU / 2) * .3 - .9 * (1 - Math.cos(f * G_TAU)) / 2]),
  lazo: gAncla((f, lado) => [lado * (.55 + .17 * Math.cos(f * G_TAU)), .5 - .62 * (1 - Math.cos(f * G_TAU)) + .18 * Math.sin(f * G_TAU * 2)])
};

const FRASES = {
  seguir: "Seguí la luz con un dedo, sin perderla",
  toques: "Tocá cada luz y sostenela un momento",
  espera: "La luz te espera donde la dejaste"
};

/* `gesto` es "acorde" o "<tipo>:<recorrido>". Devuelve con qué pasarle los dedos.
   alAvanzar(0 a 1, puntos en pantalla) y alGuiar(frase) avisan lo que pasa.
   alPerder() avisa que la luz se escapó del dedo que la venía siguiendo (lo cuenta el Duelo). */
function crearGesto({ escena, gesto, nivel, alAvanzar, alGuiar, alPerder = () => {} }) {
  const N = G_NIVEL[nivel], [tipo, nombre] = gesto.split(":"), dedos = new Map(), acorde = tipo === "acorde";
  const capa = document.createElement("div");
  capa.className = "gesto";
  escena.append(capa);
  let caja, unidad, luces = [], camino = null, cuadro = 0, antes = 0;
  let avance = 0, impulso = 0, sostenido = 0, hechos = 0, par = null, ganados = [false, false], solos = 0, firme = 0, frase = "", tocado = false;

  function medir() {
    caja = escena.getBoundingClientRect();
    unidad = Math.min(caja.height * .94, caja.width * .96) * .44;
  }
  const enPantalla = p => [caja.left + caja.width / 2 + p[0] * unidad, caja.top + caja.height / 2 + p[1] * unidad];
  const decir = que => { if (que !== frase) { frase = que; alGuiar(FRASES[que]); } };
  const consigna = () => decir(acorde ? "toques" : "seguir");

  // si el recorrido tiene dos luces, queda una sola: en "ancla", la que viaja
  function lugares() {
    if (acorde) return par;
    const p = camino.en(avance * camino.largo);
    if (p.length < 2) return p;
    return [tipo === "ancla" && avance < .5 ? p[1] : p[0]];
  }

  /* El recorrido en puntitos parejos, así las luces van siempre a la misma velocidad */
  function trazar() {
    const f = RECORRIDOS[nombre], P = [], D = [0], pasos = 400;
    for (let i = 0; i <= pasos; i++) {
      P.push(f(i / pasos));
      if (i) D.push(D[i - 1] + Math.max(...P[i].map((p, k) => Math.hypot(p[0] - P[i - 1][k][0], p[1] - P[i - 1][k][1]))));
    }
    const vuelta = D[pasos], cerrado = P[0].every((p, k) => Math.hypot(p[0] - P[pasos][k][0], p[1] - P[pasos][k][1]) < .02);
    const vueltas = Math.max(1, Math.round(N.largo / vuelta));
    const dentro = d => { let a = 0, b = pasos; while (b - a > 1) { const m = (a + b) >> 1; D[m] <= d ? a = m : b = m; } const k = (d - D[a]) / (D[b] - D[a] || 1); return P[a].map((p, i) => [p[0] + (P[b][i][0] - p[0]) * k, p[1] + (P[b][i][1] - p[1]) * k]); };
    return {
      largo: vuelta * vueltas, P,
      // si no termina donde empieza, vuelve por el mismo camino en vez de saltar
      en(d) { const n = Math.min(vueltas - 1, Math.floor(d / vuelta)), r = Math.min(vuelta, d - n * vuelta); return dentro(!cerrado && n % 2 ? vuelta - r : r); }
    };
  }

  // dos lugares nuevos: a veces cerca y a veces lejos
  function nuevoPar() {
    const anterior = par, minimo = Math.max(.62, 100 / unidad);
    for (let i = 0; i < 200; i++) {
      const a = Math.random() * G_TAU, r = Math.random() * .55, ancho = hechos % 2 ? minimo * 1.08 : Math.max(minimo * 1.08, 1.35), g = (Math.random() - .5) * 2;
      const c = [Math.cos(a) * r, Math.sin(a) * r], h = [Math.cos(g) * ancho / 2, Math.sin(g) * ancho / 2];
      par = [[c[0] - h[0], c[1] - h[1]], [c[0] + h[0], c[1] + h[1]]];
      if (par.every(p => Math.hypot(...p) <= 1) && (!anterior || par.some((p, k) => Math.hypot(p[0] - anterior[k][0], p[1] - anterior[k][1]) > .5))) break;
    }
    ganados = [false, false]; sostenido = 0;
  }

  function armar() {
    medir();
    capa.replaceChildren();
    if (acorde) { if (!par) nuevoPar(); }
    else {
      camino ??= trazar();
      if (N.rastro) {
        const lineas = camino.P[0].map((_, k) => `<polyline points="${camino.P.map(p => p[k].map(n => (n * unidad).toFixed(1)).join()).join(" ")}"/>`);
        const quedan = lineas.length > 1 && tipo !== "ancla" ? [lineas[0]] : lineas;
        capa.insertAdjacentHTML("beforeend", `<svg aria-hidden="true">${quedan.join("")}</svg>`);
      }
    }
    luces = lugares().map((_, k) => {
      const l = document.createElement("i");
      l.className = `luz luz--${k + 1}`;
      capa.append(l);
      return l;
    });
    dibujar([]);
  }

  function dibujar(tapadas) {
    lugares().forEach((p, k) => {
      const l = luces[k], puesta = !!tapadas[k];
      l.style.transform = `translate(${(p[0] * unidad).toFixed(1)}px, ${(p[1] * unidad).toFixed(1)}px)`;
      l.classList.toggle("puesta", puesta || acorde && ganados[k]);
      if (acorde) l.style.setProperty("--lleno", ganados[k] ? 1 : puesta ? Math.min(1, sostenido / G_SOSTENER) : 0);
    });
  }

  // qué luces tienen un dedo encima
  const cubiertas = () => lugares().map(enPantalla).map(l => [...dedos.values()].some(d => Math.hypot(d.x - l[0], d.y - l[1]) <= N.cerca));

  function escapa() { if (firme > .3 && avance < 1) alPerder(); firme = 0; }

  function vuelta(ahora) {
    cuadro = 0;
    const dt = Math.min(.05, (ahora - antes) / 1000);
    antes = ahora;
    const T = cubiertas(), todas = T.every(Boolean), antesDe = avance;
    if (acorde) {
      sostenido = T.some((t, k) => t && !ganados[k]) ? sostenido + dt : 0;
      if (sostenido >= G_SOSTENER) {
        T.forEach((t, k) => { if (t) ganados[k] = true; });
        sostenido = 0;
        if (ganados.every(Boolean)) { hechos++; avance = hechos / N.acordes; const donde = lugares().map(enPantalla); if (avance < 1) nuevoPar(); alAvanzar(avance, donde); }
      }
    } else {
      impulso = todas ? Math.min(1, impulso + dt * 3) : 0;
      avance = Math.min(1, avance + dt * impulso * N.paso / camino.largo);
      if (avance > antesDe) alAvanzar(avance, lugares().map(enPantalla));
    }
    // un temblor en el borde de la luz no cuenta como otra vez que se escapó
    if (todas) firme += dt; else escapa();
    // la ayuda llega de a poco: primero se deja probar
    solos = todas || !tocado ? 0 : solos + dt;
    if (todas) consigna();
    else if (solos > 1.2 && !acorde && avance > 0 && !T.some(Boolean)) decir("espera");
    if (avance >= 1) return;
    dibujar(T);
    if (dedos.size) seguir();
  }
  function seguir() { if (!cuadro) cuadro = requestAnimationFrame(vuelta); }

  const alCambiar = new ResizeObserver(() => armar());
  armar();
  alCambiar.observe(escena);
  consigna();

  return {
    baja(e) {
      medir();
      if (!dedos.size) antes = performance.now();
      tocado = true;
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      seguir();
    },
    mueve(e) { const d = dedos.get(e.pointerId); if (d) { d.x = e.clientX; d.y = e.clientY; } },
    sube(e) { dedos.delete(e.pointerId); impulso = 0; if (!dedos.size) escapa(); seguir(); },
    quitar() { cancelAnimationFrame(cuadro); alCambiar.disconnect(); dedos.clear(); capa.remove(); }
  };
}
