/* El Viaje al Mictlán: las reglas, sin pantalla. Las montañas, la serpiente y la
   lagartija van por turnos: nada se mueve hasta que el perro da un paso o espera.
   El viento y el río son `vivos`: siguen aunque nadie toque nada, y el reloj lo
   lleva modulos/mictlan.js.

   sortear() arma un camino distinto cada vez: los de turnos salen de los tableros de
   data/mictlan.json, dados vuelta y con las piedras cambiadas de lugar; los vivos se
   inventan enteros. Siempre se comprueba que se pueda llegar. Un tablero trae:
     mapa       filas de arriba hacia abajo: "." piso, "#" piedra, "M" llegada,
                "P" donde empieza el perro y "V" donde empieza el viajero
     peligro    { tipo, ... } según la etapa; en los de turnos depende solo del turno
   Las casillas son [x, y], con y = 0 en la fila de abajo.

   El estado de una partida es { p: perro, v: viajero, t: turno }. El viajero pisa donde
   el perro estaba recién. En el río va sobre su lomo, y entonces v es null. */

const MICTLAN = (() => {
  const RUMBOS = [[0, 1], [1, 0], [0, -1], [-1, 0]];      // arriba, derecha, abajo, izquierda
  const vuelta = (n, m) => ((n % m) + m) % m;

  function preparar(tablero) {
    const filas = [...tablero.mapa].reverse(), alto = filas.length, ancho = filas[0].length;
    const n = { ...tablero, ancho, alto, piedras: [] };
    filas.forEach((f, y) => [...f].forEach((c, x) => {
      if (c === "#") n.piedras.push([x, y]);
      if (c === "M") n.meta = [x, y];
      if (c === "P") n.perro = [x, y];
      if (c === "V") n.viajero = [x, y];
    }));
    n.piedra = (x, y) => filas[y]?.[x] === "#";
    n.pisable = (x, y) => x >= 0 && y >= 0 && x < ancho && y < alto && filas[y][x] !== "#";
    return n;
  }
  const inicio = n => ({ p: n.perro, v: n.viajero ?? null, t: 0 });

  // cuántas casillas tapa cada montaña en una fila: [desde la izquierda, desde la derecha]
  function dientes(n, y, t) {
    const d = n.peligro.filas[y];
    return d ? [d.izq[vuelta(t, d.izq.length)], d.der[vuelta(t, d.der.length)]] : [0, 0];
  }
  // casillas de la serpiente, de la cabeza a la cola
  const serpiente = (s, t) => Array.from({ length: s.largo }, (_, i) => s.ronda[vuelta(s.sale + t - i, s.ronda.length)]);
  // hacia dónde mira la lagartija y qué casillas ve
  const mira = (l, t) => vuelta(l.mira + l.gira * t, 4);
  function vista(n, l, t) {
    const [dx, dy] = RUMBOS[mira(l, t)], r = [];
    for (let x = l.x + dx, y = l.y + dy; n.pisable(x, y); x += dx, y += dy) r.push([x, y]);
    return r;
  }
  // en el viento, `lado` dice de dónde sopla: 1 desde la izquierda, -1 desde la derecha
  function reparo(n, x, y, sopla) {
    for (let i = x - sopla; i >= 0 && i < n.ancho; i -= sopla) if (n.piedra(i, y)) return true;
    return false;
  }

  // las casillas que lastiman en el turno t, como "x,y"
  function peligros(n, t) {
    const S = new Set(), pone = ([x, y]) => S.add(x + "," + y), q = n.peligro;
    if (q.tipo === "montanas") for (const y of Object.keys(q.filas).map(Number)) {
      const [a, b] = dientes(n, y, t);
      for (let x = 0; x < n.ancho; x++) if (x < a || x >= n.ancho - b) pone([x, y]);
    }
    if (q.tipo === "serpiente") q.serpientes.forEach(s => serpiente(s, t).forEach(pone));
    if (q.tipo === "lagartija") q.lagartijas.forEach(l => vista(n, l, t).forEach(pone));
    return S;
  }
  // las casillas sin reparo cuando sopla: en la primera fila y en la última no llega
  function expuestas(n) {
    const S = new Set();
    for (let y = 1; y < n.alto - 1; y++) for (let x = 0; x < n.ancho; x++) if (!reparo(n, x, y, n.peligro.lado)) S.add(x + "," + y);
    return S;
  }
  const aSalvo = (n, e, S = expuestas(n)) => !S.has(e.p.join()) && !S.has(e.v.join());
  const corriente = (n, y) => n.peligro.tipo === "rio" ? n.peligro.corrientes[y] ?? 0 : 0;

  /* Da un paso hacia `rumbo` (0 a 3) o espera (null). Devuelve null si no se puede;
     si no, { e: estado nuevo, choque: a quién alcanzó o null, llego }. */
  function paso(n, e, rumbo) {
    const [dx, dy] = rumbo === null ? [0, 0] : RUMBOS[rumbo], p = [e.p[0] + dx, e.p[1] + dy];
    if (!n.pisable(...p)) return null;
    let choque = null;
    const v = e.v && (rumbo === null ? e.v : e.p), t = e.t + 1, S = peligros(n, t);
    if (S.has(p.join())) choque = "perro"; else if (v && S.has(v.join())) choque = "viajero";
    return { e: { p, v, t }, choque, llego: !choque && p.join() === n.meta.join() };
  }
  // lo que hace la corriente con el perro: null si no lo mueve
  function arrastre(n, e) {
    const lleva = corriente(n, e.p[1]), p = [e.p[0] + lleva, e.p[1]];
    if (!lleva || n.piedra(...p)) return null;
    return { e: { p, v: null, t: e.t + 1 }, choque: n.pisable(...p) ? null : "corriente", llego: false, lleva };
  }

  // cada cuántos turnos se repite todo
  function periodo(n) {
    const q = n.peligro, mcd = (a, b) => b ? mcd(b, a % b) : a, mcm = L => L.reduce((a, b) => a * b / mcd(a, b), 1);
    if (q.tipo === "montanas") return mcm(Object.values(q.filas).flatMap(f => [f.izq.length, f.der.length]));
    if (q.tipo === "serpiente") return mcm(q.serpientes.map(s => s.ronda.length));
    return q.tipo === "lagartija" ? 4 : 1;
  }
  /* El camino más corto hasta la llegada, como lista de rumbos (null es esperar).
     Devuelve null si desde ahí ya no se llega. */
  function camino(n, e) {
    const P = periodo(n), clave = s => `${s.p}|${s.v}|${s.t % P}`, vistos = new Set([clave(e)]);
    let borde = [{ e, r: [] }];
    while (borde.length) {
      const sigue = [];
      for (const { e: s, r } of borde) for (const m of [0, 1, 3, 2, null]) {
        const q = paso(n, s, m);
        if (!q || q.choque) continue;
        if (q.llego) return [...r, m];
        const k = clave(q.e);
        if (!vistos.has(k)) { vistos.add(k); sigue.push({ e: q.e, r: [...r, m] }); }
      }
      borde = sigue;
    }
    return null;
  }
  /* Los reparos por los que conviene ir con el viento, del próximo a la llegada, sin
     dar nunca más de `pasos` pasos seguidos. Null si no se puede. */
  function reparos(n, e, pasos) {
    const S = expuestas(n), k = s => `${s.p}|${s.v}`, vistos = new Set([k(e)]);
    let borde = [{ e, r: [] }];
    while (borde.length) {
      const sigue = [];
      for (const { e: desde, r } of borde) {
        let capa = [desde]; const cerca = new Set([k(desde)]);
        for (let i = 0; i < pasos; i++) {
          const otra = [];
          for (const s of capa) for (const m of [0, 1, 3, 2]) {
            const q = paso(n, s, m);
            if (!q || cerca.has(k(q.e))) continue;
            cerca.add(k(q.e)); otra.push(q.e);
            if (q.llego) return [...r, q.e];
            if (aSalvo(n, q.e, S) && !vistos.has(k(q.e))) { vistos.add(k(q.e)); sigue.push({ e: q.e, r: [...r, q.e] }); }
          }
          capa = otra;
        }
      }
      borde = sigue;
    }
    return null;
  }

  // desde cualquier reparo en el que se pueda quedar, tiene que seguir habiendo camino
  function sinTrampas(n, pasos) {
    const S = expuestas(n), k = s => `${s.p}|${s.v}`, e = inicio(n), vistos = new Set([k(e)]), borde = [e];
    while (borde.length) {
      const s = borde.pop();
      if (aSalvo(n, s, S) && !reparos(n, s, pasos)) return false;
      for (let m = 0; m < 4; m++) {
        const q = paso(n, s, m);
        if (q && !q.llego && !vistos.has(k(q.e))) { vistos.add(k(q.e)); borde.push(q.e); }
      }
    }
    return true;
  }

  /* ---------- Un camino distinto cada vez ---------- */

  const entre = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), cara = () => Math.random() < .5;
  const letras = (alto, ancho) => Array.from({ length: alto }, () => Array(ancho).fill("."));   // [y][x], y = 0 abajo
  const armar = (g, peligro) => preparar({ mapa: [...g].reverse().map(f => f.join("")), peligro });
  function espejar({ mapa, peligro: q }) {
    const m = x => mapa[0].length - 1 - x, r = { ...q };
    if (q.filas) r.filas = Object.fromEntries(Object.entries(q.filas).map(([y, f]) => [y, { izq: f.der, der: f.izq }]));
    if (q.serpientes) r.serpientes = q.serpientes.map(s => ({ ...s, ronda: s.ronda.map(([x, y]) => [m(x), y]) }));
    if (q.lagartijas) r.lagartijas = q.lagartijas.map(l => ({ ...l, x: m(l.x), mira: [0, 3, 2, 1][l.mira], gira: -l.gira }));
    return { mapa: mapa.map(f => [...f].reverse().join("")), peligro: r };
  }
  function variar(tablero) {
    const base = cara() ? espejar(tablero) : tablero, q = base.peligro;
    for (let i = 0; i < 40; i++) {
      const g = [...base.mapa].reverse().map(f => [...f]), alto = g.length, ancho = g[0].length;
      const quietas = new Set([...(q.lagartijas ?? []).map(l => [l.x, l.y].join()), ...(q.serpientes ?? []).flatMap(s => s.ronda.map(String))]);
      let sueltas = 0;
      for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
        if (g[y][x] === "M") g[y][x] = ".";
        if (g[y][x] === "#" && !quietas.has([x, y].join())) { g[y][x] = "."; sueltas++; }
      }
      g[alto - 1][entre(0, ancho - 1)] = "M";
      while (sueltas) { const x = entre(0, ancho - 1), y = entre(2, alto - 2); if (g[y][x] === "." && !quietas.has([x, y].join())) { g[y][x] = "#"; sueltas--; } }
      const p = { ...q }, k = entre(0, 5);
      if (q.filas) p.filas = Object.fromEntries(Object.entries(q.filas).map(([y, f]) => { const gira = L => L.map((_, j) => L[(j + k) % L.length]); return [y, { izq: gira(f.izq), der: gira(f.der) }]; }));
      if (q.lagartijas) p.lagartijas = q.lagartijas.map(l => ({ ...l, mira: entre(0, 3) }));
      if (q.serpientes) p.serpientes = q.serpientes.map(s => ({ ...s, sale: entre(0, s.ronda.length - 1) }));
      const n = armar(g, p), e = inicio(n), S = peligros(n, 0);
      if (S.has(e.p.join()) || S.has(e.v.join())) continue;
      const c = camino(n, e);
      if (c && c.length >= 8 && c.length <= 16) return n;
    }
    return preparar(base);
  }
  // piedras sueltas, y reparos a no más de `pasos` pasos uno del otro
  function llanura(pasos) {
    for (;;) {
      const g = letras(8, 5), lado = cara() ? 1 : -1;
      for (let i = 0; i < 6;) { const x = entre(1, 3), y = entre(2, 6); if (g[y][x] === ".") { g[y][x] = "#"; i++; } }
      g[7][entre(0, 4)] = "M"; g[1][2] = "P"; g[0][2] = "V";
      const n = armar(g, { tipo: "viento", vivo: true, lado, sopla: 0, aviso: false }), r = reparos(n, inicio(n), pasos);
      if (r && r.length >= 3 && r.length <= 5 && sinTrampas(n, pasos)) return n;
    }
  }
  // tres brazos de agua y, entre ellos, dos hileras de piedras con un solo paso; el agua empuja para el otro lado
  function rio() {
    const g = letras(8, 5), corrientes = Array(8).fill(0), a = [entre(0, 1), entre(3, 4)];
    const [p3, p5] = cara() ? a : [a[1], a[0]], m = p5 > 2 ? entre(0, 2) : entre(2, 4);
    for (let x = 0; x < 5; x++) { if (x !== p3) g[3][x] = "#"; if (x !== p5) g[5][x] = "#"; }
    corrientes[2] = p3 > 2 ? -1 : 1; corrientes[4] = p5 > 2 ? -1 : 1; corrientes[6] = m > p5 ? -1 : 1;
    g[7][m] = "M"; g[1][2] = "P";
    return armar(g, { tipo: "rio", vivo: true, corrientes, pasos: [[p3, 3], [p5, 5]] });
  }
  const sortear = (etapa, i, pasos) => etapa.id === "viento" ? llanura(pasos) : etapa.id === "rio" ? rio() : variar(etapa.tableros[i % etapa.tableros.length]);

  return { RUMBOS, inicio, dientes, serpiente, vista, peligros, expuestas, aSalvo, corriente, paso, arrastre, camino, reparos, sortear };
})();
