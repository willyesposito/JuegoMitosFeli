/* La Lira de Orfeo — las canciones, sin pantalla: qué cuerdas hay que tocar y qué
   pasa con cada dedo. Lo usan modulos/lira.js y herramientas/validar_juegos.js.

   componer(parte, nivel)      arma una canción al azar: tres estrofas de pasos (la de Sícilo es siempre la misma: cuatro)
   new Canto(estrofa, nivel, unDedo, cuerdas)   sigue los dedos y dice cuándo sonó cada nota

   Pasos:
     toca      una cuerda, en la luz
     juntas    dos cuerdas a la vez, sostenidas hasta que se llenan los aros
     remo      deslizar un dedo por todas las cuerdas, de un lado al otro
     abre      dos dedos que salen del medio, cada uno hacia su lado
     ancla     una mano sostiene una cuerda y la otra toca la melodía
   Nada vence ni se pierde: la canción espera. Con `unDedo` (pantalla de un solo
   toque) las cuerdas que van juntas se tocan de a una. */

const LIRA = {
  // `largo`: cuánto dura cada estrofa · `sosten`: segundos · `punteria`: qué tan cerca de la luz, en partes del alto (1: en cualquier lado)
  facil:   { cuerdas: 5, largo: 0, sosten: .45, punteria: 1,   anuncio: 2 },
  normal:  { cuerdas: 6, largo: 1, sosten: .65, punteria: .26, anuncio: 1 },
  dificil: { cuerdas: 7, largo: 2, sosten: .85, punteria: .18, anuncio: 0 },
};

/* La canción de Sícilo no se inventa: usa las ocho notas de la partitura (CANCION_SICILO,
   en ambiente.js), de la más grave a la más aguda, y por eso su lira tiene ocho cuerdas. */
const CUERDAS_SICILO = ["E3", "F#3", "G3", "A3", "B3", "C#4", "D4", "E4"];
const cuerdasDe = (parte, nivel) => parte === "sicilo" ? CUERDAS_SICILO.length : LIRA[nivel].cuerdas;

const dado = n => Math.floor(Math.random() * n);

/* Una melodía de `n` notas que camina de a poco por las cuerdas y no repite la misma dos veces seguidas. */
function frase(n, cuerdas, desde = dado(cuerdas)) {
  const r = [];
  for (let c = desde; r.length < n;) {
    if (c !== desde || r.length) { let d; do d = [-2, -1, 1, 2][dado(4)]; while (c + d < 0 || c + d >= cuerdas); c += d; }
    r.push(c);
  }
  return r;
}
const alturaAlAzar = () => .22 + Math.random() * .56;
const toca = c => ({ tipo: "toca", cuerda: c, alto: alturaAlAzar() });
function juntas(cuerdas) {
  const a = dado(cuerdas - 2);
  return { tipo: "juntas", cuerdas: [a, a + 2 + dado(cuerdas - a - 2)], altos: [alturaAlAzar(), alturaAlAzar()] };
}
const remo = derecha => ({ tipo: "remo", derecha });
const abre = () => ({ tipo: "abre" });
/* La mano que sostiene va en una punta y la melodía nunca pasa por la cuerda de al lado: las manos no se chocan. */
function ancla(cuerdas, n) {
  const izquierda = Math.random() < .5;
  return { tipo: "ancla", cuerda: izquierda ? 0 : cuerdas - 1, alto: .72, notas: frase(n, cuerdas - 2).map(c => ({ cuerda: c + (izquierda ? 2 : 0), alto: .2 + Math.random() * .4 })) };
}

const PARTES_LIRA = {
  // una nota por vez; un dibujo que vuelve, para que el oído lo reconozca
  robles(e, { cuerdas, largo }) {
    const a = frase(4, cuerdas), b = frase(4, cuerdas);
    return [a, b, a, frase(4, cuerdas), a].slice(0, 3 + largo).flat().map(toca);
  },
  pelea(e, { cuerdas, largo }) {
    const r = [];
    for (let i = 0; i < 5 + largo; i++) { r.push(juntas(cuerdas)); if (e && i % 2) r.push(...frase(1 + largo, cuerdas).map(toca)); }
    return r;
  },
  remos(e, { largo }) {
    return Array.from({ length: 6 + largo * 2 }, (_, i) => largo && e >= 3 - largo && i % 3 === 2 ? abre() : remo(i % 2 === 0));
  },
  sirenas(e, { cuerdas, largo }) {
    const mano = () => largo ? [ancla(cuerdas, 2 + largo)] : [...frase(3, cuerdas).map(toca), juntas(cuerdas)];
    return [...mano(), remo(Math.random() < .5), ...frase(3 + largo, cuerdas).map(toca), ...mano(), largo > 1 ? abre() : juntas(cuerdas)];
  },
};
const componer = (parte, nivel) => parte === "sicilo"
  ? CANCION_SICILO.map(verso => verso.map(([nota, dura]) => ({ ...toca(CUERDAS_SICILO.indexOf(nota)), dura })))
  : [0, 1, 2].map(e => PARTES_LIRA[parte](e, LIRA[nivel]));

class Canto {
  constructor(pasos, nivel, unDedo = false, cuerdas = LIRA[nivel].cuerdas) {
    this.pasos = pasos; this.nivel = { ...LIRA[nivel], cuerdas }; this.punteria = LIRA[nivel].punteria; this.unDedo = unDedo; this.dedos = new Map(); this.i = -1; this.sigue();
  }
  get paso() { return this.pasos[this.i]; }
  get termino() { return this.i >= this.pasos.length; }
  sigue() {
    this.i++; const p = this.paso, n = this.nivel.cuerdas; if (!p) return;
    this.va = 0; this.lleno = [0, 0]; this.sono = [false, false]; this.caminos = null;
    const todas = Array.from({ length: n }, (_, i) => i), medio = n >> 1;
    if (p.tipo === "remo") this.caminos = [p.derecha ? todas : todas.reverse()];
    if (p.tipo === "abre") this.caminos = [todas.slice(0, medio).reverse(), todas.slice(-medio)];
    if (this.caminos) this.pasa = this.caminos.map(() => 0);
  }

  /* Las luces de ahora: { cuerda, alto, forma: "toca"|"sosten"|"pasa", lleno, hecha } */
  luces() {
    const p = this.paso; if (!p) return [];
    if (p.tipo === "toca") return [{ cuerda: p.cuerda, alto: p.alto, forma: "toca" }];
    if (p.tipo === "juntas") return p.cuerdas.map((c, k) => ({ cuerda: c, alto: p.altos[k], forma: "sosten", lleno: this.lleno[k], hecha: this.lleno[k] >= 1, espera: this.unDedo && k === 1 && this.lleno[0] < 1 }));
    if (p.tipo === "ancla") return [{ cuerda: p.cuerda, alto: p.alto, forma: "sosten", ancla: true, lleno: this.sostiene() ? 1 : 0 }, ...(p.notas[this.va] ? [{ ...p.notas[this.va], forma: "toca", espera: !this.sostiene() }] : [])];
    return this.caminos.flatMap((camino, k) => camino.slice(this.pasa[k]).map((c, j) => ({ cuerda: c, alto: .5, forma: "pasa", primera: !j, orden: j })));
  }
  /* Las que vienen después, para ir mirando antes de llegar */
  anuncios() {
    const r = [], p = this.paso; if (p?.tipo === "ancla") return p.notas.slice(this.va + 1, this.va + 1 + this.nivel.anuncio);
    for (let j = this.i + 1; r.length < this.nivel.anuncio && this.pasos[j]?.tipo === "toca" && p?.tipo === "toca"; j++) r.push(this.pasos[j]);
    return r;
  }

  sostiene() { return this.unDedo ? this.sono[0] : [...this.dedos.values()].includes(this.paso.cuerda); }
  enLuz(l, cuerda, alto) { return l.cuerda === cuerda && Math.abs(l.alto - alto) <= this.punteria; }

  /* Un dedo que se apoya. Devuelve qué sonó: "nota", "apagada" (no era esa) o "falta" (sin la mano que sostiene). */
  baja(dedo, cuerda, alto = .5) {
    const p = this.paso; if (!p) return "apagada";
    if (this.caminos) { this.dedos.set(dedo, cuerda); return this.avanza(cuerda); }
    if (p.tipo === "toca") { if (!this.enLuz(p, cuerda, alto)) return "apagada"; this.sigue(); return "nota"; }
    if (p.tipo === "juntas") {
      const k = p.cuerdas.findIndex((c, k) => this.enLuz({ cuerda: c, alto: p.altos[k] }, cuerda, alto)); if (k < 0) return "apagada";
      this.dedos.set(dedo, cuerda); return "nota";
    }
    if (this.enLuz(p, cuerda, alto)) { this.dedos.set(dedo, cuerda); this.sono[0] = true; return "nota"; }
    if (!this.enLuz(p.notas[this.va], cuerda, alto)) return "apagada";
    if (!this.sostiene()) return "falta";
    if (++this.va === p.notas.length) this.sigue();
    return "nota";
  }
  /* Un dedo apoyado que pasa a otra cuerda. Las cuerdas salteadas las avisa quien llama. */
  desliza(dedo, cuerda) {
    if (this.caminos) { this.dedos.set(dedo, cuerda); return this.avanza(cuerda); }
    if (this.dedos.get(dedo) !== cuerda) this.dedos.delete(dedo);
    return null;
  }
  avanza(cuerda) {
    const k = this.caminos.findIndex((camino, k) => camino[this.pasa[k]] === cuerda); if (k < 0) return "apagada";
    this.pasa[k]++; if (this.caminos.every((c, k) => this.pasa[k] >= c.length)) this.sigue();
    return "nota";
  }
  sube(dedo) { this.dedos.delete(dedo); }

  /* Pasa el tiempo: solo sirve para llenar los aros. Devuelve true cuando se completó el par. */
  tic(dt) {
    const p = this.paso; if (p?.tipo !== "juntas") return false;
    const puestos = p.cuerdas.map(c => [...this.dedos.values()].includes(c)), suma = dt / this.nivel.sosten;
    if (this.unDedo) { const k = this.lleno[0] < 1 ? 0 : 1; if (puestos[k]) this.lleno[k] = Math.min(1, this.lleno[k] + suma); }
    else if (puestos[0] && puestos[1]) this.lleno = this.lleno.map(l => Math.min(1, l + suma));
    if (this.lleno.some(l => l < 1)) return false;
    this.dedos.clear(); this.sigue(); return true;
  }
}
