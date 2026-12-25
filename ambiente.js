/* Mundo de Mitos — ambiente.js: la música de fondo de cada lugar, sin archivos de audio.
   Va después de pantalla.js. Todo se arma con WebAudio (audioCtx, en nucleo.js).

   ambiente("nordica")   cambia de lugar, con un fundido. También vale una mitología:
                         griega, nordica, romana, egipcia, hindu, azteca. "mundo" es
                         la música general y "" es silencio.
   <body data-ambiente>  el lugar con el que arranca cada pantalla.

   La única melodía antigua es la de Sícilo, copiada de la partitura de D. B. Monro
   (The Modes of Ancient Greek Music, 1894, pp. 89-90 y la corrección de la p. 145).
   El golpe azteca sigue las sílabas "tico, tico, toco, toto…" que D. G. Brinton
   publicó en Ancient Nahuatl Poetry (canto XVIII). Lo demás es composición propia
   y así se cuenta en el juego: data/musica.json, con sus fuentes en
   Documentacion/fuentes/musica.json.

   Respeta el botón de Sonido y suma el suyo ("mitos-musica"). Arranca con el primer
   toque, porque antes el navegador no deja sonar nada. */

const { ambiente, CANCION_SICILO, NOTAS_SICILO, montarLugar } = (() => {
  /* La canción de Sícilo: [nota, tiempos]. Sin cambiar ni una altura. */
  const NOTAS_SICILO = { E3: 164.81, "F#3": 185, G3: 196, A3: 220, B3: 246.94, "C#4": 277.18, D4: 293.66, E4: 329.63 };
  const CANCION_SICILO = [
    [["A3", 1], ["E4", 2], ["E4", 3], ["C#4", 1], ["D4", 1], ["E4", 1], ["D4", 3]],
    [["C#4", 2], ["D4", 1], ["E4", 1], ["D4", 1], ["C#4", 1], ["B3", 1], ["A3", 2], ["B3", 1], ["G3", 2]],
    [["A3", 1], ["C#4", 1], ["E4", 1], ["D4", 1], ["C#4", 1], ["D4", 1], ["C#4", 1], ["A3", 2], ["B3", 1], ["G3", 2]],
    [["A3", 1], ["C#4", 1], ["B3", 1], ["D4", 1], ["E4", 1], ["C#4", 1], ["A3", 1], ["A3", 2], ["A3", 1], ["F#3", 1], ["E3", 2]],
  ];

  /* ---------- Los instrumentos: (ctx, salida, cuándo, frecuencia, volumen, duración) ---------- */

  const TIMBRES = {
    grabadas: new WeakMap(),
    // el soplo, el mar, el viento y los sonajeros salen todos de este mismo ruido
    ruido(c) {
      const guardadas = this.guardadas(c); if (guardadas.has("ruido")) return guardadas.get("ruido");
      const b = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = b.getChannelData(0), n = d.length, une = c.sampleRate / 4 | 0;
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      // el final se funde con el principio: al repetirse no hace ningún golpe
      for (let i = 0; i < une; i++) { const k = i / une; d[n - une + i] = d[n - une + i] * Math.sqrt(1 - k) + d[i] * Math.sqrt(k); }
      guardadas.set("ruido", { b, desde: une / c.sampleRate }); return guardadas.get("ruido");
    },
    guardadas(c) { if (!this.grabadas.has(c)) this.grabadas.set(c, new Map()); return this.grabadas.get(c); },

    // una cuerda pulsada (Karplus y Strong): se calcula una vez por nota y se guarda
    cuerda(c, sale, t, f, vol = .3, dura = 2.6, suave = .6) {
      const g = c.createGain(), s = c.createBufferSource(), guardadas = this.guardadas(c), clave = f + "|" + suave;
      if (!guardadas.has(clave)) {
        const sr = c.sampleRate, b = c.createBuffer(1, sr * 3.2 | 0, sr), d = b.getChannelData(0), n = Math.max(2, Math.round(sr / f - .5)), v = new Float32Array(n);
        let antes = 0; for (let i = 0; i < n; i++) v[i] = antes = antes * suave + (Math.random() * 2 - 1) * (1 - suave);
        let pico = 0; for (let i = 0, k = 0; i < d.length; i++) { const q = k + 1 < n ? k + 1 : 0; d[i] = v[k]; v[k] = (v[k] + v[q]) * .4988; k = q; pico = Math.max(pico, Math.abs(d[i])); }
        for (let i = 0; i < d.length; i++) d[i] /= pico;
        guardadas.set(clave, b);
      }
      s.buffer = guardadas.get(clave); g.gain.setValueAtTime(vol, t); g.gain.setTargetAtTime(0, t + dura * .55, dura * .16);
      s.connect(g).connect(sale); s.start(t); s.stop(t + Math.min(3.2, dura * 1.5));
    },
    // una flauta: el tono, un poco de vibrato que llega tarde y el aire
    flauta(c, sale, t, f, vol = .1, dura = 1, desde = f) {
      const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain(), vib = c.createOscillator(), cuanto = c.createGain(), aire = c.createBufferSource(), paso = c.createBiquadFilter(), ga = c.createGain(), r = this.ruido(c), fin = t + dura;
      o.type = "sine"; o2.type = "triangle"; g2.gain.value = .28; vib.frequency.value = 4.8; cuanto.gain.setValueAtTime(0, t); cuanto.gain.linearRampToValueAtTime(f * .006, t + dura * .7);
      for (const x of [o, o2]) { x.frequency.setValueAtTime(desde, t); x.frequency.exponentialRampToValueAtTime(f, t + Math.min(.14, dura / 3)); vib.connect(cuanto).connect(x.frequency); }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.12, dura / 3)); g.gain.setValueAtTime(vol, Math.max(t + .12, fin - .18)); g.gain.linearRampToValueAtTime(0, fin + .12);
      aire.buffer = r.b; aire.loop = true; aire.loopStart = r.desde; paso.type = "bandpass"; paso.frequency.value = f * 2; paso.Q.value = 1.4; ga.gain.value = .16;
      o.connect(g); o2.connect(g2).connect(g); aire.connect(paso).connect(ga).connect(g); g.connect(sale);
      for (const x of [o, o2, vib]) { x.start(t); x.stop(fin + .15); } aire.start(t, r.desde + Math.random()); aire.stop(fin + .15);
    },
    // un cuerno: entra despacio y se abre
    cuerno(c, sale, t, f, vol = .09, dura = 3) {
      const g = c.createGain(), p = c.createBiquadFilter(), fin = t + dura; p.type = "lowpass"; p.Q.value = .8;
      p.frequency.setValueAtTime(f * 1.3, t); p.frequency.linearRampToValueAtTime(f * 4, t + dura * .45); p.frequency.linearRampToValueAtTime(f * 1.4, fin);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dura * .35); g.gain.linearRampToValueAtTime(vol * .7, t + dura * .7); g.gain.linearRampToValueAtTime(0, fin);
      for (const corrido of [-3, 3]) { const o = c.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = corrido; o.connect(p); o.start(t); o.stop(fin); }
      p.connect(g).connect(sale);
    },
    // un parche grande (huehuetl) o las dos lenguas de madera del teponaztli
    tambor(c, sale, t, f, vol = .3, dura = .5) {
      const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + .06);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dura); o.connect(g).connect(sale); o.start(t); o.stop(t + dura);
    },
    madera(c, sale, t, f, vol = .16) {
      for (const [k, v, d] of [[1, 1, .24], [2.76, .22, .07]]) { const o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.value = f * k; g.gain.setValueAtTime(vol * v, t); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g).connect(sale); o.start(t); o.stop(t + d); }
    },
    // sistro, crótalos y sonajas: el mismo ruido, corto y filtrado
    sonajero(c, sale, t, f, vol = .05, dura = .12) {
      const s = c.createBufferSource(), p = c.createBiquadFilter(), g = c.createGain(), r = this.ruido(c); s.buffer = r.b; p.type = "bandpass"; p.frequency.value = f; p.Q.value = 2.2;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + dura); s.connect(p).connect(g).connect(sale); s.start(t, r.desde + Math.random() * 2); s.stop(t + dura);
    },
  };

  /* ---------- Los fondos: agua, viento. Suenan parejo mientras dura el lugar ---------- */

  function fondo(c, sale, { tipo = "lowpass", corte, q = .7, vol, olas = 0, mueve = 0 }) {
    const s = c.createBufferSource(), p = c.createBiquadFilter(), g = c.createGain(), r = TIMBRES.ruido(c), todo = [s];
    s.buffer = r.b; s.loop = true; s.loopStart = r.desde; p.type = tipo; p.frequency.value = corte; p.Q.value = q; g.gain.value = vol;
    const lento = (hz, cuanto, donde) => { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = hz; a.gain.value = cuanto; o.connect(a).connect(donde); o.start(); todo.push(o); };
    if (olas) lento(olas, vol * .75, g.gain);
    if (mueve) lento(.07, mueve, p.frequency);
    s.connect(p).connect(g).connect(sale); s.start(0, r.desde + Math.random());
    return () => todo.forEach(x => x.stop());
  }
  const MAR = [{ corte: 520, vol: .05, olas: .09 }, { tipo: "bandpass", corte: 1500, vol: .012, olas: .063 }];
  const VIENTO = [{ tipo: "bandpass", corte: 420, q: 2.4, vol: .05, olas: .05, mueve: 190 }];
  const RIO = [{ tipo: "bandpass", corte: 1300, q: .6, vol: .012, mueve: 250 }, { corte: 300, vol: .02 }];

  /* ---------- Los lugares ----------
     Cada uno tiene su fondo y sus frases. Una frase recibe quién toca, y devuelve
     cuántos segundos dura; después hay un silencio y sigue otra. */

  const suerte = n => Math.random() * n | 0;
  const semitonos = (base, n) => base * 2 ** (n / 12);
  /* Una melodía que camina por la escala y termina en la nota de la que salió. */
  function paseo(escala, n) {
    const r = [suerte(escala.length)];
    while (r.length < n - 1) { const d = [-2, -1, 1, 1, 2][suerte(5)]; r.push(Math.max(0, Math.min(escala.length - 1, r.at(-1) + d))); }
    return [...r, 0].map(i => escala[i]);
  }
  function sicilo(toca, versos = CANCION_SICILO, pulso = .46) {
    let t = 0;
    for (const verso of versos) { for (const [n, k] of verso) { toca.cuerda(t, NOTAS_SICILO[n], .2, Math.max(1.4, k * pulso * 2)); t += k * pulso; } t += pulso; }
    return t;
  }

  const AMBIENTES = {
    mundo: { fondos: MAR, silencio: [5, 9], frases: [
      toca => { let t = 0; for (const f of paseo([220, 246.94, 293.66, 329.63, 392, 440], 5)) { toca.cuerda(t, f, .13, 3); t += 1.1 + suerte(3) * .55; } return t + 1; },
      toca => { toca.cuerno(0, 110, .035, 6); toca.cuerno(.6, 164.81, .025, 6); return 6; },
    ] },
    griega: { fondos: MAR, silencio: [6, 11], frases: [
      toca => sicilo(toca),
      toca => sicilo(toca, [CANCION_SICILO[suerte(4)]], .62),
    ] },
    nordica: { fondos: VIENTO, silencio: [5, 9], frases: [
      // un cuerno largo no elige sus notas: da las de su propia serie (2, 3, 4, 5…)
      toca => { let t = 0; for (const k of [[2, 3, 4], [3, 4, 3], [2, 4, 5, 4]][suerte(3)]) { toca.cuerno(t, 73.42 * k, .07, 3.4); t += 2.5; } return t + 1; },
      toca => { let t = 0; for (const f of paseo([146.83, 174.61, 196, 220, 261.63, 293.66], 6)) { toca.cuerda(t, f, .17, 3, .78); toca.cuerda(t + .04, 146.83, .07, 3, .78); t += 1.2; } return t + 1; },
    ] },
    romana: { fondos: [{ corte: 380, vol: .014, olas: .06 }], silencio: [5, 9], frases: [
      // la tibia se tocaba de a pares: una canta y la otra acompaña
      toca => { let t = 0; toca.flauta(0, 220, .035, 6.4); for (const f of paseo([293.66, 329.63, 349.23, 392, 440], 8)) { const d = [.4, .8][suerte(2)]; toca.flauta(t, f, .06, d); t += d; } return Math.max(t, 6.4) + .6; },
      toca => { let t = 0; for (const f of [146.83, 220, 293.66, 220, 174.61, 220, 293.66, 146.83]) { toca.cuerda(t, f, .15, 2); t += .5; } return t + 1; },
    ] },
    egipcia: { fondos: RIO, silencio: [4, 8], frases: [
      toca => {
        const escala = [293.66, 311.13, 369.99, 392, 440, 466.16], pulso = .52; let t = 0;
        // el agudo es el sonajero; el grave y corto, la palma
      for (let i = 0; i < 16; i++) { if (i % 4 === 0 || i % 8 === 6) toca.sonajero(i * pulso, 6800, .045, .16); if (i % 4 === 2) toca.sonajero(i * pulso, 1700, .05, .05); }
        let antes = 0; for (const f of paseo(escala, 9)) { const d = pulso * [1, 1, 2][suerte(3)]; toca.flauta(t, f, .055, d, antes || f); antes = f; t += d; }
        return Math.max(t, 16 * pulso) + .5;
      },
      toca => { let t = 0; for (const f of paseo([146.83, 185, 196, 220, 293.66], 7)) { toca.cuerda(t, f, .16, 2.6, .5); t += .78; } return t + 1; },
    ] },
    hindu: { fondos: RIO, silencio: [1, 2], frases: [
      toca => {
        const sa = 138.59, bajo = i => [semitonos(sa, -5), sa, sa, sa / 2][i % 4]; for (let i = 0; i < 16; i++) toca.cuerda(i * .85, bajo(i), .09, 3.2, .35);
        let t = 1.7, antes = 0; for (const n of paseo([0, 2, 4, 7, 9, 12], 8)) { const f = semitonos(sa * 2, n), d = [.85, 1.7, .425][suerte(3)]; toca.flauta(t, f, .055, d, antes || f); antes = f; t += d; }
        return 16 * .85;
      },
    ] },
    azteca: { fondos: RIO, silencio: [3, 6], frases: [
      // "tico, tico, toco, toto … tiqui, titi, tito, titi": con `i` suena la lengua aguda, con `o` la grave
      toca => {
        const silabas = "ti co ti co to co to to ti co ti co to co to to ti qui ti ti ti to ti ti".split(" "), pulso = .27; let t = 0;
        silabas.forEach((s, i) => { toca.madera(t, s.endsWith("i") ? 392 : 311.13, i % 2 ? .06 : .1); if (i % 4 === 0) toca.tambor(t, i % 8 ? 82 : 62, .2); if (i % 4 === 2) toca.sonajero(t, 4200, .022, .1); t += pulso; });
        return t + .4;
      },
      toca => { let t = 0; for (const f of paseo([392, 466.16, 523.25, 587.33, 698.46], 5)) { const d = [.45, .9][suerte(2)]; toca.flauta(t, f, .042, d); t += d + .12; } toca.tambor(0, 62, .15); toca.tambor(t, 62, .15); return t + .5; },
    ] },
  };

  /* ---------- Quién suena ahora ---------- */

  let musicaActiva = localStorage.getItem("mitos-musica") !== "off";
  let lugarPedido = document.body.dataset.ambiente ?? "", sonando = null, tocado = false;
  const VOLUMEN_MUSICA = .55;

  /* Arma un lugar sobre cualquier contexto: así la misma música se puede grabar para controlarla. */
  function montarLugar(c, sale, lugar) {
    const { fondos, frases, silencio } = AMBIENTES[lugar], lento = document.documentElement.classList.contains("equipo-lento"), cortes = (lento ? fondos.slice(0, 1) : fondos).map(f => fondo(c, sale, f)); let antes = -1;
    return {
      cortar: () => cortes.forEach(f => f()),
      frase(t0) {
        let i = suerte(frases.length); if (frases.length > 1 && i === antes) i = (i + 1) % frases.length; antes = i;
        const toca = Object.fromEntries(["cuerda", "flauta", "cuerno", "tambor", "madera", "sonajero"].map(k => [k, (t, ...resto) => TIMBRES[k](c, sale, t0 + t, ...resto)]));
        return t0 + frases[i](toca) + silencio[0] + Math.random() * (silencio[1] - silencio[0]);
      },
    };
  }

  function callarLugar(segundos = 1.2) {
    if (!sonando) return;
    const { g, m, reloj } = sonando, c = audioCtx(); sonando = null; clearTimeout(reloj);
    g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, segundos / 4);
    setTimeout(() => { m.cortar(); g.disconnect(); }, segundos * 1000 + 200);
  }
  function revisarMusica() {
    const quiere = tocado && musicaActiva && sonidoActivo && !document.hidden && AMBIENTES[lugarPedido] ? lugarPedido : "";
    if ((sonando?.lugar || "") === quiere) return;
    try {
      callarLugar();
      if (!quiere) return;
      const c = audioCtx(), g = c.createGain(), m = montarLugar(c, g, quiere), este = sonando = { lugar: quiere, g, m, reloj: 0 };
      g.gain.setValueAtTime(0, c.currentTime); g.gain.setTargetAtTime(VOLUMEN_MUSICA, c.currentTime, 1.4); g.connect(c.destination);
      const seguir = t0 => { if (sonando !== este) return; const t = Math.max(t0, c.currentTime + .1), otra = m.frase(t); este.reloj = setTimeout(() => seguir(otra), Math.max(200, (otra - c.currentTime - .4) * 1000)); };
      seguir(c.currentTime + 1.2);
    } catch (e) { sonando = null; /* sin audio: no pasa nada */ }
  }

  function ambientar(lugar) { lugarPedido = lugar || ""; revisarMusica(); }
  function alternarMusica() {
    musicaActiva = !musicaActiva; localStorage.setItem("mitos-musica", musicaActiva ? "on" : "off"); revisarMusica(); return musicaActiva;
  }
  for (const x of ["pointerdown", "keydown"]) addEventListener(x, () => { tocado = true; revisarMusica(); }, { once: true, capture: true });
  addEventListener("mitos-sonido", revisarMusica);
  document.addEventListener("visibilitychange", revisarMusica);
  addEventListener("pagehide", () => callarLugar(.1));

  /* ---------- Las opciones: prender la música y saber de dónde sale ---------- */

  const botonMusica = document.getElementById("boton-musica");
  if (botonMusica) {
    const marcar = () => botonMusica.setAttribute("aria-pressed", String(musicaActiva)); marcar();
    botonMusica.addEventListener("click", () => { alternarMusica(); marcar(); });
    document.getElementById("boton-origen-musica").addEventListener("click", async () => {
      const partes = await (await fetch("data/musica.json")).json();
      abrirVentana(`<h2>De dónde sale la música</h2><i class="greca" aria-hidden="true"></i>
        <div class="origen-musica" tabindex="0">${partes.map(p => `<h3>${iconoUI(p.icono)}${p.titulo}</h3><p>${p.texto}</p>`).join("")}</div>
        <form method="dialog" class="botones"><button class="boton boton--oro" value="" autofocus>Cerrar</button></form>`, () => {});
    });
  }
  return { ambiente: ambientar, CANCION_SICILO, NOTAS_SICILO, montarLugar };
})();
