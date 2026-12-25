/* La Luna cuando se juega sola: qué carta pone el juego y cómo lo cuenta. Va después
   de modulos/duelo-reglas.js y no toca nada de la pantalla: así lo prueba también
   herramientas/validar_juegos.js.

   Ve lo mismo que ella: las doce cartas y lo que ya está puesto. No sabe qué va a
   elegir después. Tiene tres maneras de jugar, y la dificultad dice con cuánta
   frecuencia usa cada una:
     distraida   una carta cualquiera
     corta       mira solo esta ronda: gana gastando lo menos posible
     larga       piensa todas las rondas que faltan y elige la que más le conviene */

const LUNA = {
  facil:   { distraida: .5,  corta: .5, larga: 0 },
  normal:  { distraida: .2, corta: .8, larga: 0 },
  dificil: { distraida: 0,  corta: 0, larga: 1 }
};
const EMPATE_LUNA = -.5; // con la luz, el punto suele ser para ella

const cualquiera = l => l[Math.floor(Math.random() * l.length)];
// el mejor número que le queda a una carta en los otros atributos: lo que se pierde al gastarla
const guarda = (carta, libres) => Math.max(0, ...libres.map(a => carta.atributos[a]));
const total = (carta, libres) => libres.reduce((s, a) => s + carta.atributos[a], 0);

/* Las jugadas posibles de la Luna: si abre, un atributo y una carta; si responde, una
   carta para el atributo que ya está. */
function jugadasDeLuna(duelo) {
  const atributos = duelo.abre === 1 ? duelo.libres : [duelo.atributo];
  return atributos.flatMap(atributo => duelo.manos[1].map(carta => ({ atributo, carta })));
}

function jugadaCorta(duelo) {
  const costo = ({ atributo, carta }) => { const quedan = duelo.libres.filter(a => a !== atributo); return guarda(carta, quedan) + total(carta, quedan) / 100; };
  const nota = duelo.abre === 1
    // abre donde le saca más ventaja a la mejor carta que le pueden responder
    ? j => j.carta.atributos[j.atributo] - Math.max(...duelo.manos[0].map(c => c.atributos[j.atributo])) - costo(j) / 100
    : j => { const dif = j.carta.atributos[j.atributo] - duelo.puestas[0].atributos[j.atributo]; return (dif > 0 ? 200 : dif === 0 ? 100 : 0) - costo(j); };
  return mejorDe(jugadasDeLuna(duelo), nota);
}

function mejorDe(lista, nota) {
  let mejor = null, alto = -Infinity;
  for (const x of lista) { const n = nota(x); if (n > alto) { alto = n; mejor = x; } }
  return mejor;
}

/* Todas las rondas que faltan, suponiendo que las dos juegan lo mejor posible. Como
   está todo a la vista, se puede calcular entero: se guarda cada situación ya vista. */
function jugadaLarga(duelo) {
  const A = duelo.libres, M = duelo.manos, visto = new Map();
  const punto = (a, x, y) => { const d = M[1][y].atributos[A[a]] - M[0][x].atributos[A[a]]; return d > 0 ? 1 : d < 0 ? -1 : EMPATE_LUNA; };
  const bits = (n, m) => { const l = []; for (let i = 0; i < n; i++) if (m >> i & 1) l.push(i); return l; };
  // puntos de la Luna menos los del Sol, de acá al final. `a`, `s` y `l`: atributos y cartas que quedan
  const vale = (a, s, l, abre) => {
    if (!a) return 0;
    const clave = a << 12 | s << 6 | l, ya = visto.get(clave); if (ya !== undefined) return ya;
    const deSol = bits(M[0].length, s), deLuna = bits(M[1].length, l); let mejor = abre ? -99 : 99;
    for (const i of bits(A.length, a)) for (const una of abre ? deLuna : deSol) {
      let peor = abre ? 99 : -99;
      for (const otra of abre ? deSol : deLuna) { const x = abre ? otra : una, y = abre ? una : otra, v = punto(i, x, y) + vale(a & ~(1 << i), s & ~(1 << x), l & ~(1 << y), 1 - abre); peor = abre ? Math.min(peor, v) : Math.max(peor, v); }
      mejor = abre ? Math.max(mejor, peor) : Math.min(mejor, peor);
    }
    visto.set(clave, mejor); return mejor;
  };
  const todo = l => (1 << l.length) - 1, a = todo(A), s = todo(M[0]), l = todo(M[1]);
  const nota = ({ atributo, carta }) => {
    const i = A.indexOf(atributo), y = M[1].indexOf(carta), con = x => punto(i, x, y) + vale(a & ~(1 << i), s & ~(1 << x), l & ~(1 << y), duelo.abre ? 0 : 1);
    return duelo.abre ? Math.min(...M[0].map((_, x) => con(x))) : con(M[0].indexOf(duelo.puestas[0]));
  };
  // si varias valen lo mismo, la que menos gasta
  return mejorDe(jugadasDeLuna(duelo), j => nota(j) - total(j.carta, A) / 1000);
}

/* Qué juega la Luna. Devuelve { atributo, carta, distraida }. */
function pensarLuna(duelo, dificultad) {
  const { distraida, larga } = LUNA[dificultad], azar = Math.random();
  if (azar < distraida) return { ...cualquiera(jugadasDeLuna(duelo)), distraida: true };
  return { ...(azar < distraida + larga ? jugadaLarga : jugadaCorta)(duelo), distraida: false };
}

/* Lo que la Luna cuenta después del choque, antes de cerrar la ronda: por qué puso esa
   carta. Solo dice cosas que se pueden comprobar mirando la mesa. */
function cuentaLuna(duelo, distraida) {
  const { atributo, manos, puestas: [ella, yo] } = duelo, valor = c => c.atributos[atributo], n = c => c.nombre.replace(/^(El|La|Las|Los) /, x => x.toLowerCase());
  const a = c => `a ${n(c)}`.replace(/^a el /, "al "), de = c => `de ${n(c)}`.replace(/^de el /, "del ");
  const resto = manos[1].filter(c => c !== yo), quedan = duelo.libres.filter(x => x !== atributo), dif = valor(yo) - valor(ella);
  if (!resto.length) return dif > 0 ? "Era mi última carta, y alcanzó" : "Era mi última carta";
  // de esas cartas, la más fuerte en algo que todavía no se jugó
  const fuerte = lista => mejorDe(lista.flatMap(carta => quedan.map(x => ({ carta, x }))), j => j.carta.atributos[j.x]);
  const para = j => `${a(j.carta)} para ${ATRIBUTOS_DUELO.find(x => x.clave === j.x).nombre}`;
  if (duelo.abre === 1) {
    if (dif > 0) {
      const frena = manos[0].filter(c => c !== ella && valor(c) >= valor(yo));
      return frena.length ? `Tenías ${a(mejorDe(frena, c => -valor(c)))} para frenarme. ¿Fue a propósito?` : `Ninguna de tus cartas llegaba al ${valor(yo)} ${de(yo)}`;
    }
    if (dif === 0) return `Las dos teníamos ${valor(yo)}. Me guardo ${para(fuerte(resto))}`;
    return distraida ? `Jugué apurada: puse ${a(yo)} sin mirar bien tus cartas` : `Entregué ${a(yo)}, pero me guardo ${para(fuerte(resto))}`;
  }
  const ganaban = resto.filter(c => valor(c) > valor(ella));
  if (dif > 0) return ganaban.length ? `Con ${n(yo)} alcanzaba. Me guardo ${para(fuerte(ganaban))}` : `Solo podía ganarte con ${n(yo)}`;
  if (ganaban.length) return distraida ? `¡Me distraje! Con ${n(mejorDe(ganaban, c => -valor(c)))} te ganaba` : `Podía ganarte, pero me guardo ${para(fuerte(ganaban))}`;
  return dif === 0 ? `Lo más que pude fue igualarte con ${n(yo)}` : `Ninguna de mis cartas te ganaba, así que entregué ${a(yo)}`;
}
