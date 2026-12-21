/* Service worker: deja el juego disponible offline una vez cargado.
   Al cambiar cualquier archivo, subir la versión para que se actualice la caché. */

const VERSION = "feli-mitos-v3.10.0";
const ARCHIVOS = [
  "./",
  "index.html",
  "hub.css",
  "hub.js",
  "coleccion.html",
  "estilos.css",
  "app.js",
  "nucleo.js",
  "iconos.js",
  "iconos-ui.js",
  "data/personajes.json",
  "data/preguntas_lectura.json",
  "data/galeria_obras.json",
  "data/capitulos_dificil.json",
  "data/datos_ola1.json",
  "oraculo.html",
  "modulos/oraculo.css",
  "modulos/oraculo.js",
  "cielo.html",
  "modulos/cielo.css",
  "modulos/cielo.js",
  "modulos/motor-trazado.js",
  "modulos/carrusel.js",
  "data/constelaciones.json",
  "mapa.html",
  "modulos/mapa.css",
  "modulos/mapa.js",
  "modulos/mapa-geo.js",
  "data/viajes.json",
  "ordena.html",
  "modulos/ordena.css",
  "modulos/ordena.js",
  "data/mitos_ordena.json",
  "espejo.html",
  "modulos/espejo.css",
  "modulos/espejo.js",
  "data/espejos.json",
  "fonts/cinzel-700.woff2",
  "fonts/cinzel-800.woff2"
];

// Ilustraciones de personaje. Van una por una y no por carpeta: el service
// worker no puede listar un directorio, así que cada imagen nueva hay que
// sumarla acá. Se guardan aparte del resto: si una imagen no baja, el juego
// igual queda disponible sin conexión y esa carta se reintenta en la próxima
// apertura con internet.
const IMAGENES = [
  "imagenes/galeria/medusa-1.jpg",
  "imagenes/galeria/medusa-2.jpg",
  "imagenes/afrodita.jpg",
  "imagenes/agamenon.jpg",
  "imagenes/andromeda.jpg",
  "imagenes/apolo.jpg",
  "imagenes/aquiles.jpg",
  "imagenes/aracne.jpg",
  "imagenes/ares.jpg",
  "imagenes/ariadna.jpg",
  "imagenes/artemisa.jpg",
  "imagenes/atalanta.jpg",
  "imagenes/atenea.jpg",
  "imagenes/atlas.jpg",
  "imagenes/balder.jpg",
  "imagenes/belerofonte.jpg",
  "imagenes/calipso.jpg",
  "imagenes/calisto.jpg",
  "imagenes/casandra.jpg",
  "imagenes/casiopea.jpg",
  "imagenes/castor_polux.jpg",
  "imagenes/cerbero.jpg",
  "imagenes/circe.jpg",
  "imagenes/cronos.jpg",
  "imagenes/dafne.jpg",
  "imagenes/dedalo.jpg",
  "imagenes/demeter.jpg",
  "imagenes/dido.jpg",
  "imagenes/dioniso.jpg",
  "imagenes/eco.jpg",
  "imagenes/edipo.jpg",
  "imagenes/eneas.jpg",
  "imagenes/eros.jpg",
  "imagenes/esfinge.jpg",
  "imagenes/fenix.jpg",
  "imagenes/fenrir.jpg",
  "imagenes/freya.jpg",
  "imagenes/frigg.jpg",
  "imagenes/hades.jpg",
  "imagenes/hector.jpg",
  "imagenes/hefesto.jpg",
  "imagenes/heimdall.jpg",
  "imagenes/hel.jpg",
  "imagenes/helena.jpg",
  "imagenes/helios.jpg",
  "imagenes/hera.jpg",
  "imagenes/heracles.jpg",
  "imagenes/hermes.jpg",
  "imagenes/hestia.jpg",
  "imagenes/iris.jpg",
  "imagenes/jason.jpg",
  "imagenes/loki.jpg",
  "imagenes/medea.jpg",
  "imagenes/medusa.jpg",
  "imagenes/midas.jpg",
  "imagenes/minotauro.jpg",
  "imagenes/narciso.jpg",
  "imagenes/nausicaa.jpg",
  "imagenes/nike.jpg",
  "imagenes/njord.jpg",
  "imagenes/odin.jpg",
  "imagenes/odiseo.jpg",
  "imagenes/orfeo.jpg",
  "imagenes/orion.jpg",
  "imagenes/pan.jpg",
  "imagenes/pandora.jpg",
  "imagenes/paris.jpg",
  "imagenes/pegaso.jpg",
  "imagenes/penelope.jpg",
  "imagenes/pentesilea.jpg",
  "imagenes/persefone.jpg",
  "imagenes/perseo.jpg",
  "imagenes/poseidon.jpg",
  "imagenes/prometeo.jpg",
  "imagenes/psique.jpg",
  "imagenes/quiron.jpg",
  "imagenes/ratatosk.jpg",
  "imagenes/romulo_remo.jpg",
  "imagenes/selene.jpg",
  "imagenes/sif.jpg",
  "imagenes/sigurd.jpg",
  "imagenes/skadi.jpg",
  "imagenes/teseo.jpg",
  "imagenes/thor.jpg",
  "imagenes/tyr.jpg",
  "imagenes/valquirias.jpg",
  "imagenes/zeus.jpg",
  "imagenes/ra.jpg",
  "imagenes/osiris.jpg",
  "imagenes/isis.jpg",
  "imagenes/horus.jpg",
  "imagenes/set.jpg",
  "imagenes/anubis.jpg",
  "imagenes/bastet.jpg",
  "imagenes/thot.jpg",
  "imagenes/hathor.jpg",
  "imagenes/maat.jpg",
  // Miniaturas de la grilla (~11 KB c/u), una por personaje.
  "imagenes/mini/afrodita.jpg",
  "imagenes/mini/agamenon.jpg",
  "imagenes/mini/andromeda.jpg",
  "imagenes/mini/apolo.jpg",
  "imagenes/mini/aquiles.jpg",
  "imagenes/mini/aracne.jpg",
  "imagenes/mini/ares.jpg",
  "imagenes/mini/ariadna.jpg",
  "imagenes/mini/artemisa.jpg",
  "imagenes/mini/atalanta.jpg",
  "imagenes/mini/atenea.jpg",
  "imagenes/mini/atlas.jpg",
  "imagenes/mini/balder.jpg",
  "imagenes/mini/belerofonte.jpg",
  "imagenes/mini/calipso.jpg",
  "imagenes/mini/calisto.jpg",
  "imagenes/mini/casandra.jpg",
  "imagenes/mini/casiopea.jpg",
  "imagenes/mini/castor_polux.jpg",
  "imagenes/mini/cerbero.jpg",
  "imagenes/mini/circe.jpg",
  "imagenes/mini/cronos.jpg",
  "imagenes/mini/dafne.jpg",
  "imagenes/mini/dedalo.jpg",
  "imagenes/mini/demeter.jpg",
  "imagenes/mini/dido.jpg",
  "imagenes/mini/dioniso.jpg",
  "imagenes/mini/eco.jpg",
  "imagenes/mini/edipo.jpg",
  "imagenes/mini/eneas.jpg",
  "imagenes/mini/eros.jpg",
  "imagenes/mini/esfinge.jpg",
  "imagenes/mini/fenix.jpg",
  "imagenes/mini/fenrir.jpg",
  "imagenes/mini/freya.jpg",
  "imagenes/mini/frigg.jpg",
  "imagenes/mini/hades.jpg",
  "imagenes/mini/hector.jpg",
  "imagenes/mini/hefesto.jpg",
  "imagenes/mini/heimdall.jpg",
  "imagenes/mini/hel.jpg",
  "imagenes/mini/helena.jpg",
  "imagenes/mini/helios.jpg",
  "imagenes/mini/hera.jpg",
  "imagenes/mini/heracles.jpg",
  "imagenes/mini/hermes.jpg",
  "imagenes/mini/hestia.jpg",
  "imagenes/mini/iris.jpg",
  "imagenes/mini/jason.jpg",
  "imagenes/mini/loki.jpg",
  "imagenes/mini/medea.jpg",
  "imagenes/mini/medusa.jpg",
  "imagenes/mini/midas.jpg",
  "imagenes/mini/minotauro.jpg",
  "imagenes/mini/narciso.jpg",
  "imagenes/mini/nausicaa.jpg",
  "imagenes/mini/nike.jpg",
  "imagenes/mini/njord.jpg",
  "imagenes/mini/odin.jpg",
  "imagenes/mini/odiseo.jpg",
  "imagenes/mini/orfeo.jpg",
  "imagenes/mini/orion.jpg",
  "imagenes/mini/pan.jpg",
  "imagenes/mini/pandora.jpg",
  "imagenes/mini/paris.jpg",
  "imagenes/mini/pegaso.jpg",
  "imagenes/mini/penelope.jpg",
  "imagenes/mini/pentesilea.jpg",
  "imagenes/mini/persefone.jpg",
  "imagenes/mini/perseo.jpg",
  "imagenes/mini/poseidon.jpg",
  "imagenes/mini/prometeo.jpg",
  "imagenes/mini/psique.jpg",
  "imagenes/mini/quiron.jpg",
  "imagenes/mini/ratatosk.jpg",
  "imagenes/mini/romulo_remo.jpg",
  "imagenes/mini/selene.jpg",
  "imagenes/mini/sif.jpg",
  "imagenes/mini/sigurd.jpg",
  "imagenes/mini/skadi.jpg",
  "imagenes/mini/teseo.jpg",
  "imagenes/mini/thor.jpg",
  "imagenes/mini/tyr.jpg",
  "imagenes/mini/valquirias.jpg",
  "imagenes/mini/zeus.jpg",
  "imagenes/mini/ra.jpg",
  "imagenes/mini/osiris.jpg",
  "imagenes/mini/isis.jpg",
  "imagenes/mini/horus.jpg",
  "imagenes/mini/set.jpg",
  "imagenes/mini/anubis.jpg",
  "imagenes/mini/bastet.jpg",
  "imagenes/mini/thot.jpg",
  "imagenes/mini/hathor.jpg",
  "imagenes/mini/maat.jpg"
];

function guardar(cache, url) {
  return fetch(new Request(url, { cache: "reload" })).then(respuesta => {
    if (!respuesta.ok) throw new Error(url);
    return cache.put(url, respuesta);
  });
}

self.addEventListener("install", evento => {
  // cache.addAll(ARCHIVOS) por sí solo puede traer bytes viejos: el fetch
  // interno respeta el caché HTTP del navegador, y el server no manda
  // cache-control. { cache: "reload" } fuerza a ir siempre a la red en
  // cada instalación, así una versión nueva de verdad trae contenido nuevo.
  evento.waitUntil(
    caches.open(VERSION)
      .then(cache => Promise.all(
        ARCHIVOS.map(url => guardar(cache, url))
      ).then(() => Promise.all(
        IMAGENES.map(url => guardar(cache, url).catch(() => {}))
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", evento => {
  evento.waitUntil(
    caches.keys()
      .then(claves => Promise.all(claves.filter(c => c !== VERSION).map(c => caches.delete(c))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", evento => {
  evento.respondWith(
    caches.match(evento.request, { ignoreSearch: true })
      .then(respuesta => respuesta || fetch(evento.request).then(red => {
        // Una ilustración que no bajó en la instalación se guarda la primera
        // vez que se ve con internet, así después también anda sin conexión.
        if (red.ok && new URL(evento.request.url).pathname.includes("/imagenes/")) {
          const copia = red.clone();
          caches.open(VERSION).then(cache => cache.put(evento.request, copia));
        }
        return red;
      }))
  );
});
