/* El Viaje al Mictlán: las reglas, sin pantalla. Todo pasa por turnos: nada se mueve
   hasta que el perro da un paso o espera.

   Un tablero (data/mictlan.json) trae:
     mapa       filas de arriba hacia abajo: "." piso, "#" piedra, "M" llegada,
                "P" donde empieza el perro y "V" donde empieza el viajero
     peligro    { tipo, ... } según la etapa; siempre depende solo del turno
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
  // de dónde sopla: 1 desde la izquierda, -1 desde la derecha, 0 calma
  const viento = (n, t) => n.peligro.ciclo[vuelta(t, n.peligro.ciclo.length)];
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
    if (q.tipo === "viento" && viento(n, t)) for (let y = 1; y < n.alto - 1; y++) for (let x = 0; x < n.ancho; x++) if (!reparo(n, x, y, viento(n, t))) pone([x, y]);
    return S;
  }
  const corriente = (n, y) => n.peligro.tipo === "rio" ? n.peligro.corrientes[y] ?? 0 : 0;

  /* Da un paso hacia `rumbo` (0 a 3) o espera (null). Devuelve null si no se puede;
     si no, { e: estado nuevo, choque: a quién alcanzó o null, llego, pasa: por dónde
     pasó el perro antes de que lo llevara la corriente }. */
  function paso(n, e, rumbo) {
    const [dx, dy] = rumbo === null ? [0, 0] : RUMBOS[rumbo], a = [e.p[0] + dx, e.p[1] + dy];
    if (!n.pisable(...a)) return null;
    let p = a, choque = null;
    const lleva = corriente(n, a[1]);
    if (lleva && !n.piedra(a[0] + lleva, a[1])) {
      p = [a[0] + lleva, a[1]];
      if (!n.pisable(...p)) choque = "corriente";
    }
    const v = e.v && (rumbo === null ? e.v : e.p), t = e.t + 1, S = peligros(n, t);
    if (S.has(p.join())) choque = "perro"; else if (v && S.has(v.join())) choque = "viajero";
    return { e: { p, v, t }, choque, pasa: a, llego: !choque && p.join() === n.meta.join() };
  }

  // cada cuántos turnos se repite todo
  function periodo(n) {
    const q = n.peligro, mcd = (a, b) => b ? mcd(b, a % b) : a, mcm = L => L.reduce((a, b) => a * b / mcd(a, b), 1);
    if (q.tipo === "montanas") return mcm(Object.values(q.filas).flatMap(f => [f.izq.length, f.der.length]));
    if (q.tipo === "serpiente") return mcm(q.serpientes.map(s => s.ronda.length));
    return q.tipo === "lagartija" ? 4 : q.tipo === "viento" ? q.ciclo.length : 1;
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
  return { RUMBOS, preparar, inicio, dientes, serpiente, mira, vista, viento, reparo, peligros, corriente, paso, periodo, camino };
})();
