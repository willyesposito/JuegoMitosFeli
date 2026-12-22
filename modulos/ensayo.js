/* Ensayo: para probar un módulo que todavía no está publicado.
   Con `?borrador` en la dirección se ven los contenidos en borrador, con todo
   descubierto, y no se guarda ni se toca ninguna partida. Sin eso, el módulo
   solo muestra lo publicado, como cualquier otro.
     ?borrador            partida normal
     ?borrador=dificil    partida difícil (también =facil)
     ?borrador=nueva      casi nada conseguido todavía, para ver los estados velados
   Va después de nucleo.js y de pantalla.js. */

const ENSAYO = window.MODO_ENSAYO || new URLSearchParams(location.search).get("borrador");
const esEnsayo = ENSAYO !== null && ENSAYO !== undefined;

function seMuestra(cosa) {
  return esEnsayo || cosa.estado === "publicado";
}

/* Reemplaza la partida por una de práctica que vive solo en memoria.
   `completados`: lo que ya se jugó en los otros módulos, por módulo. */
function prepararEnsayo(completados = {}) {
  guardarEstado = () => {};
  const dificultad = ["facil", "dificil"].find(d => ENSAYO.includes(d));
  estado = perfilNuevo("Ensayo", dificultad);
  for (const p of personajes) {
    estado.global.descubiertos.push(p.id);
    estado.global.capitulos[p.id] = ["base"];
  }
  Object.assign(estado, completados);
  document.body.classList.add("en-ensayo");
}
