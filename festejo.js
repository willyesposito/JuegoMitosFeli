/* Mundo de Mitos — festejo.js: la carta que completa su historia cambia de metal
   en el momento, en el mismo juego que encendió el último capítulo.
   Va después de nucleo.js y pantalla.js, en todos los módulos y en la Colección.

   porFestejar()          las cartas de plata y oro completas que todavía no se festejaron
   fraseCompleta(ids)     el renglón que lo anuncia en la hoja, y deja lista la animación
   festejarCompletas()    muestra las que haya, de a una
   trasFestejar(f)        lo que corre un botón: primero el festejo, después `f`

   Un metal ganado no se pierde: si más adelante la carta suma capítulos, sigue de
   plata u oro (metalDe) y la Colección avisa que hay historia nueva (Willy, 2026-12-22). */

const METAL_DE_TIER = { dorado: "oro", plateado: "plata" };

/* La animación en 3D. Queda en null si el dispositivo no puede. */
let cargaCarta3d = null;
const traerCarta3d = () => cargaCarta3d ??= import("./modulos/carta3d/carta3d.js")
  .then(m => { if (!m.puede()) return null; m.calentar(); return m; })
  .catch(() => null);

const metalGanado = p => historiaCompleta(p) || estado.global.completas.includes(p.id);

function metalDe(p) {
  return metalGanado(p) ? METAL_DE_TIER[p.tier] || "bronce" : "bronce";
}

const recienCompleta = p => estaDesbloqueada(p.id) && historiaCompleta(p) && !estado.global.completas.includes(p.id);
const porFestejar = () => personajes.filter(p => METAL_DE_TIER[p.tier] && recienCompleta(p));

/* La carta cambia de metal. Se resuelve cuando se cierra, con lo que se eligió;
   rechaza si no se pudo mostrar en 3D. */
async function convertirEn3D(p, tipo, final) {
  const m = await traerCarta3d();
  if (!m) throw new Error("sin 3D");
  sonar("carga");
  return m.convertir({
    personaje: p, tipo, alFinal: () => final,
    alEstallar: () => { sonar("impacto"); sonar("fanfarria"); vibrar([30, 50, 30, 50, 60]); }
  });
}

const finalDeCompleta = p => ({ sello: "Historia completa", texto: `Reuniste todos los capítulos de ${p.nombre}`, acciones: [["seguir", "Seguir"]] });

/* En la hoja de un capítulo nuevo: avisa si con ese capítulo se completó la historia. */
function fraseCompleta(...ids) {
  if (porFestejar().length) traerCarta3d();
  return [...new Set(ids)].map(porId).filter(p => p && recienCompleta(p))
    .map(p => `<p class="hoja-completa">${iconoUI("laurel")}Completaste la historia de ${p.nombre}</p>`).join("");
}

let festejando = false;
async function festejarCompletas() {
  if (festejando) return;
  festejando = true;
  // las de bronce no cambian de metal: alcanza con el renglón de la hoja
  personajes.filter(p => !METAL_DE_TIER[p.tier] && recienCompleta(p)).forEach(p => estado.global.completas.push(p.id));
  guardarEstado();
  try {
    for (const p of porFestejar()) {
      await convertirEn3D(p, METAL_DE_TIER[p.tier], finalDeCompleta(p));
      estado.global.completas.push(p.id); // recién al cerrarla: si se corta antes, la Colección la vuelve a mostrar
      guardarEstado();
    }
  } catch (e) { /* sin 3D no se marca: la Colección tiene su versión plana */ } finally { festejando = false; }
  if (!document.getElementById("oraculo-main")) (await cargaCarta3d)?.soltar();
}

const trasFestejar = f => async () => { if (festejando) return; await festejarCompletas(); f(); };

/* Los enlaces de la hoja (ver la carta, abrir el sobre) también festejan antes de irse. */
document.addEventListener("click", e => {
  const enlace = e.target.closest?.(".hoja a[href]");
  if (!enlace || !porFestejar().length) return;
  e.preventDefault();
  trasFestejar(() => { location.href = enlace.href; })();
});
