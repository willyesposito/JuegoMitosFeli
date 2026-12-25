/* Las reglas del Duelo de cartas, sin nada de pantalla: así las prueba también
   herramientas/validar_juegos.js.

   Juegan el Sol (0) y la Luna (1); a la Luna la puede manejar el juego (duelo-luna.js). Son seis rondas, una por atributo. Quien abre
   la ronda elige el atributo y pone una carta; el otro responde con una suya. Gana
   el número más alto. Se turnan para abrir, y cada carta y cada atributo se usan
   una sola vez. */

const DUELO = { estado: "publicado", cartas: 6 };
const ATRIBUTOS_DUELO = [
  { clave: "fuerza", nombre: "Fuerza" }, { clave: "astucia", nombre: "Astucia" }, { clave: "valentia", nombre: "Valentía" },
  { clave: "magia", nombre: "Magia" }, { clave: "liderazgo", nombre: "Liderazgo" }, { clave: "bondad", nombre: "Bondad" }
];

/* Seis cartas para cada uno, de a pares del mismo nivel: si a uno le toca una de oro,
   al otro también. Devuelve null si con las cartas que hay no alcanza. */
function repartirDuelo(cartas, mezclada = mezclar) {
  const niveles = {}, pares = [];
  for (const c of mezclada(cartas)) (niveles[c.tier] ??= []).push(c);
  for (const n of Object.values(niveles)) while (n.length > 1) pares.push([n.pop(), n.pop()]);
  if (pares.length < DUELO.cartas) return null;
  const van = mezclada(pares).slice(0, DUELO.cartas);
  return [0, 1].map(j => mezclada(van.map(par => par[j])));
}

class Duelo {
  constructor(manos, abre) {
    this.manos = manos.map(m => [...m]); this.abre = abre;
    this.libres = ATRIBUTOS_DUELO.map(a => a.clave);
    this.puntos = [0, 0]; this.historia = []; this.limpiar();
  }
  limpiar() { this.atributo = null; this.puestas = [null, null]; }
  get responde() { return 1 - this.abre; }
  get listo() { return !!(this.puestas[0] && this.puestas[1]); }
  get termino() { return this.historia.length === DUELO.cartas; }
  // a quién le toca, o null si ya están las dos cartas
  get turno() { return this.termino || this.listo ? null : this.puestas[this.abre] ? this.responde : this.abre; }

  // quien abre puede cambiar de idea hasta que el otro responde
  elegir(clave) {
    if (this.termino || this.puestas[this.responde] || !this.libres.includes(clave)) return false;
    this.atributo = clave; return true;
  }
  puede(j) {
    if (this.termino || !this.atributo) return false;
    return j === this.abre ? !this.puestas[this.responde] : !!this.puestas[this.abre];
  }
  poner(j, id) {
    const carta = this.manos[j].find(c => c.id === id);
    if (!carta || !this.puede(j)) return false;
    this.puestas[j] = carta; return true;
  }
  get valores() { return this.puestas.map(c => c.atributos[this.atributo]); }
  // 0 o 1, o null si empataron
  get gana() { const [a, b] = this.valores; return a === b ? null : a > b ? 0 : 1; }

  /* Cierra la ronda. `desempate`: quién ganó la luz; null si también ahí empataron,
     y entonces hay un punto para cada uno. */
  cerrar(desempate = null) {
    if (!this.listo) return false;
    const gana = this.gana ?? desempate;
    if (gana === null) { this.puntos[0]++; this.puntos[1]++; } else this.puntos[gana]++;
    this.historia.push({ atributo: this.atributo, puestas: this.puestas, valores: this.valores, gana });
    this.libres = this.libres.filter(a => a !== this.atributo);
    this.manos = this.manos.map((m, j) => m.filter(c => c !== this.puestas[j]));
    this.abre = this.responde; this.limpiar(); return true;
  }
  get ganador() { const [a, b] = this.puntos; return a === b ? null : a > b ? 0 : 1; }
}
