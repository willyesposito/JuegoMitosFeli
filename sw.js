/* Service worker: deja el juego disponible offline una vez cargado.
   Al cambiar cualquier archivo, subir la versión para que se actualice la caché. */

const VERSION = "feli-mitos-v3.6.0";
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
  "personajes.json",
  "datos_ola1.json",
  "oraculo.html",
  "oraculo.css",
  "oraculo.js",
  "cielo.html",
  "cielo.css",
  "cielo.js",
  "motor-trazado.js",
  "carrusel.js",
  "constelaciones.json",
  "mapa.html",
  "mapa.css",
  "mapa.js",
  "mapa-geo.js",
  "viajes.json",
  "ordena.html",
  "ordena.css",
  "ordena.js",
  "mitos_ordena.json",
  "espejo.html",
  "espejo.css",
  "espejo.js",
  "espejos.json",
  "fonts/cinzel-700.woff2",
  "fonts/cinzel-800.woff2"
];

// Ilustraciones de personaje. Van una por una y no por carpeta: el service
// worker no puede listar un directorio, así que cada imagen nueva hay que
// sumarla acá. Se guardan aparte del resto: si una imagen no baja, el juego
// igual queda disponible sin conexión y esa carta se reintenta en la próxima
// apertura con internet.
const IMAGENES = [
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
  "imagenes/zeus.jpg"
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
