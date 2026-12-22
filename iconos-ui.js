/* Íconos de sistema: todo dibujo chico que acompaña un texto o un botón.
   Es el único lugar de donde salen: nunca un emoji, que se ve distinto en cada
   aparato. Van en dos tonos, como un grabado en metal: la línea toma el color
   del texto y la zona llena (clase «m») es la misma tinta más suave.

   No confundir con iconos.js: ahí viven las ilustraciones grandes de las
   cartas, una por personaje. Acá un dibujo simple por concepto, para 18 a 60 px. */

const ICONOS_UI = {
  // ---------- Módulos ----------
  oraculo: `<path class="m" d="M5 9h14c0 3.5-3 5.5-7 5.5S5 12.5 5 9Z"/><path d="M4 9h16M5 9c0 3.5 3 5.5 7 5.5s7-2 7-5.5M9 14l-2.5 7M15 14l2.5 7M12 14.5V21"/><path class="m" d="M12 1.5c1.8 1.7 3 3 3 4.7A2.9 2.9 0 0 1 12 9a2.9 2.9 0 0 1-3-2.8c0-1.7 1.2-3 3-4.7Z"/><path d="M12 1.5c1.8 1.7 3 3 3 4.7A2.9 2.9 0 0 1 12 9a2.9 2.9 0 0 1-3-2.8c0-1.7 1.2-3 3-4.7Z"/>`,
  coleccion: `<path class="m" d="M3 8.5 12 3l9 5.5ZM5.5 11h2.5v7H5.5ZM10.8 11h2.4v7h-2.4ZM16 11h2.5v7H16Z"/><path d="M3 8.5 12 3l9 5.5ZM3.5 11h17M5.5 11v7M8 11v7M10.8 11v7M13.2 11v7M16 11v7M18.5 11v7M4 18h16M2.5 21h19"/>`,
  cielo: `<path d="M4 17.5 9 6.5l8 3.5 3-6M17 10l-2.5 9.5"/><g class="l"><path d="m9 3.5.8 2.2 2.2.8-2.2.8L9 9.5l-.8-2.2L6 6.5l2.2-.8Z"/><circle cx="4" cy="17.5" r="1.7"/><circle cx="17" cy="10" r="1.7"/><circle cx="20" cy="4" r="1.4"/><circle cx="14.5" cy="19.5" r="1.7"/></g>`,
  ordena: `<path class="m" d="M3 21V9a3 3 0 0 1 6 0v12ZM9.5 21V6a3 3 0 0 1 6 0v15ZM16 21V11a2.7 2.7 0 0 1 5.4 0v10Z"/><path d="M3 21V9a3 3 0 0 1 6 0v12M9.5 21V6a3 3 0 0 1 6 0v15M16 21V11a2.7 2.7 0 0 1 5.4 0v10M2 21h20M5 12h2M5 15h2M11.5 9h2M11.5 12h2M11.5 15h2M17.8 14h1.8"/>`,
  mapa: `<path class="m" d="M3 15.5h18c-1 3-3.5 4.5-6.5 4.5h-6C5.8 20 4 18.3 3 15.5ZM11.5 4c4 1 6.5 4 6.5 8.5h-6.5Z"/><path d="M3 15.5h18c-1 3-3.5 4.5-6.5 4.5h-6C5.8 20 4 18.3 3 15.5ZM11.5 2.5v13M11.5 4c4 1 6.5 4 6.5 8.5h-6.5M3 15.5c-.8-1.5-.7-3.5.8-4.5M2 22.5c1.7-1 3.3-1 5 0s3.3 1 5 0 3.3-1 5 0 3.3 1 5 0"/>`,
  espejo: `<ellipse class="m" cx="12" cy="9" rx="6" ry="7"/><ellipse cx="12" cy="9" rx="6" ry="7"/><path d="M9.5 6.5c.5-1 1.3-1.6 2.3-1.8M12 16v4M8.5 21.5c0-1 1.5-1.6 3.5-1.6s3.5.6 3.5 1.6ZM12 2V.8"/>`,

  // ---------- Atributos de la carta ----------
  fuerza: `<path class="m" d="M10.3 3h3.4v10h-3.4Z"/><path d="M12 1.5 13.7 4v9h-3.4V4ZM7 13h10M12 13v6M10.5 19h3v2.5h-3ZM12 5v6"/>`,
  astucia: `<path class="m" d="M12 21c-4.5 0-7.5-3-7.5-7.5 0-3 .5-6.5 0-9.5 2 .3 3.5 1 4.5 2 1-.4 2-.5 3-.5s2 .1 3 .5c1-1 2.5-1.7 4.5-2-.5 3 0 6.5 0 9.5C19.5 18 16.5 21 12 21Z"/><path d="M12 21c-4.5 0-7.5-3-7.5-7.5 0-3 .5-6.5 0-9.5 2 .3 3.5 1 4.5 2 1-.4 2-.5 3-.5s2 .1 3 .5c1-1 2.5-1.7 4.5-2-.5 3 0 6.5 0 9.5C19.5 18 16.5 21 12 21Z"/><circle cx="8.7" cy="11.5" r="2.3"/><circle cx="15.3" cy="11.5" r="2.3"/><path d="m11 14.5 1 1.7 1-1.7"/><g class="l"><circle cx="8.7" cy="11.5" r=".8"/><circle cx="15.3" cy="11.5" r=".8"/></g>`,
  valentia: `<path class="m" d="M12 2.5 20 5v7c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V5Z"/><path d="M12 2.5 20 5v7c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V5Z"/><circle cx="12" cy="11.5" r="3"/><path d="M12 5.8v2.7M12 14.5v3M6.5 11.5H9M15 11.5h2.5"/>`,
  magia: `<path class="m" d="M11 3c.8 4.6 2.9 6.7 7.5 7.5-4.6.8-6.7 2.9-7.5 7.5-.8-4.6-2.9-6.7-7.5-7.5C8.1 9.7 10.2 7.6 11 3Z"/><path d="M11 3c.8 4.6 2.9 6.7 7.5 7.5-4.6.8-6.7 2.9-7.5 7.5-.8-4.6-2.9-6.7-7.5-7.5C8.1 9.7 10.2 7.6 11 3Z"/><g class="l"><path d="M18.5 15.5c.4 2 1.2 2.8 3.2 3.2-2 .4-2.8 1.2-3.2 3.2-.4-2-1.2-2.8-3.2-3.2 2-.4 2.8-1.2 3.2-3.2Z"/><circle cx="19" cy="4.5" r="1.2"/></g>`,
  liderazgo: `<path class="m" d="M4 18 2.8 7.5l5.2 4L12 4l4 7.5 5.2-4L20 18Z"/><path d="M4 18 2.8 7.5l5.2 4L12 4l4 7.5 5.2-4L20 18ZM4.5 21h15"/><g class="l"><circle cx="12" cy="3.4" r="1.4"/><circle cx="2.7" cy="6.8" r="1.2"/><circle cx="21.3" cy="6.8" r="1.2"/></g>`,
  bondad: `<path class="m" d="M12 20.5 4.3 13C2 10.7 2.1 7 4.4 5.2 6.7 3.3 10 4 11.4 6.5l.6 1 .6-1C14 4 17.3 3.3 19.6 5.2 21.9 7 22 10.7 19.7 13Z"/><path d="M12 20.5 4.3 13C2 10.7 2.1 7 4.4 5.2 6.7 3.3 10 4 11.4 6.5l.6 1 .6-1C14 4 17.3 3.3 19.6 5.2 21.9 7 22 10.7 19.7 13Z"/>`,

  // ---------- Mitología ----------
  griega: `<path class="m" d="M5.5 7.5h13v2h-13ZM8 9.5h8V19H8Z"/><path d="M4 4.5c0 2 1.5 3 3 3h10c1.5 0 3-1 3-3M4 4.5a1.7 1.7 0 1 1 1.7 1.7M20 4.5a1.7 1.7 0 1 0-1.7 1.7M8 7.5V19M16 7.5V19M10.7 9.5V19M13.3 9.5V19M6 19h12M4.5 21.5h15"/>`,
  nordica: `<path class="m" d="M4 4h16v6.5H4Z"/><path d="M5.5 4h13L20 6v4.5H4V6ZM10.5 10.5h3V21h-3ZM12 21v1.5M10.5 14h3M10.5 17h3M8 7.3h8"/>`,
  romana: `<path d="M12 21C6 19.5 3.5 15 4 8.5M12 21c6-1.5 8.5-6 8-12.5M12 21v1.5"/><g class="l"><path d="M4 9C2 7.5 2 5 3 3c2 1.5 2.5 4 1 6ZM5 14c-2.5-.5-3.5-2.5-3.5-4.5C4 10 5.3 11.7 5 14ZM8 18.5c-2.5.5-4.3-.7-5.2-2.5 2.5-.6 4.5.4 5.2 2.5ZM20 9c2-1.5 2-4 1-6-2 1.5-2.5 4-1 6ZM19 14c2.5-.5 3.5-2.5 3.5-4.5-2.5.5-3.8 2.2-3.5 4.5ZM16 18.5c2.5.5 4.3-.7 5.2-2.5-2.5-.6-4.5.4-5.2 2.5ZM6.5 8c1.7-1 2.2-2.7 1.8-4.5C6.5 4.5 6 6.2 6.5 8ZM17.5 8c-1.7-1-2.2-2.7-1.8-4.5C17.5 4.5 18 6.2 17.5 8Z"/></g>`,
  egipcia: `<ellipse cx="12" cy="7" rx="3.4" ry="4.5"/><path d="M12 11.5V21M6.5 13.5h11"/>`,

  // ---------- Rango de la carta ----------
  dorado: `<path class="l" d="m12 2.5 2.7 6 6.5.7-4.9 4.4 1.4 6.4L12 16.7 6.3 20l1.4-6.4-4.9-4.4 6.5-.7Z"/>`,
  plateado: `<path class="m" d="m12 2.5 2.7 6 6.5.7-4.9 4.4 1.4 6.4L12 16.7 6.3 20l1.4-6.4-4.9-4.4 6.5-.7Z"/><path d="m12 2.5 2.7 6 6.5.7-4.9 4.4 1.4 6.4L12 16.7 6.3 20l1.4-6.4-4.9-4.4 6.5-.7Z"/>`,

  // ---------- Dificultad ----------
  facil: `<path d="M12 22c0-7 1-12 6.5-18"/><g class="l"><path d="M13 13c-4 .5-6.5-1.5-7-5.5 4-.3 6.8 1.5 7 5.5ZM13.5 11.5c0-3.5 2.5-6 7-6 0 4-2.5 6.5-7 6ZM12.3 18c-3 .7-5.5-.3-6.3-3 3-.8 5.5.3 6.3 3Z"/></g>`,
  normal: `<path class="m" d="M4 11h16v2.5c0 4-3.5 7.5-8 7.5s-8-3.5-8-7.5Z"/><path d="M12 3v5M12 3 5 6.5M12 3l7 3.5M5 6.5 2.5 13h5ZM19 6.5 16.5 13h5ZM12 8v13M8 21h8"/>`,
  dificil: `<path class="m" d="M12.5 2c.5 4 5.5 6 5.5 12a6 6 0 0 1-12 0c0-3 1.5-4.5 2.5-6 .3 1.5 1 2.3 2 2.7C10 7.5 10.5 4.5 12.5 2Z"/><path d="M12.5 2c.5 4 5.5 6 5.5 12a6 6 0 0 1-12 0c0-3 1.5-4.5 2.5-6 .3 1.5 1 2.3 2 2.7C10 7.5 10.5 4.5 12.5 2Z"/><path d="M12 20c-1.7 0-2.7-1.2-2.7-2.7 0-1.7 1.5-2.5 2.7-4.3 1.2 1.8 2.7 2.6 2.7 4.3 0 1.5-1 2.7-2.7 2.7Z"/>`,

  // ---------- Acciones ----------
  volver: `<path d="M14.5 5 7.5 12l7 7" stroke-width="2.4"/>`,
  seguir: `<path d="m9.5 5 7 7-7 7" stroke-width="2.4"/>`,
  abajo: `<path d="m5 9 7 7 7-7" stroke-width="2.4"/>`,
  cerrar: `<path d="m6 6 12 12M18 6 6 18" stroke-width="2.4"/>`,
  reiniciar: `<path d="M5 5.5V10h4.5M5.3 10A7.5 7.5 0 1 1 4.6 14" stroke-width="2"/>`,
  opciones: `<path d="M4 7h9M18 7h2M4 12h2M11 12h9M4 17h9M18 17h2"/><g class="l"><circle cx="15.5" cy="7" r="2.3"/><circle cx="8.5" cy="12" r="2.3"/><circle cx="15.5" cy="17" r="2.3"/></g>`,
  buscar: `<circle class="m" cx="10.5" cy="10.5" r="6.5"/><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5.5 5.5" stroke-width="2.2"/>`,
  orden: `<path d="M8 20V4M8 4 4.5 7.5M8 4l3.5 3.5M16 4v16M16 20l-3.5-3.5M16 20l3.5-3.5"/>`,
  grilla: `<path class="m" d="M4 3.5h6.5v8H4ZM13.5 3.5H20v8h-6.5ZM4 14h6.5v7H4ZM13.5 14H20v7h-6.5Z"/><path d="M4 3.5h6.5v8H4ZM13.5 3.5H20v8h-6.5ZM4 14h6.5v7H4ZM13.5 14H20v7h-6.5Z"/>`,
  lista: `<g class="l"><circle cx="5" cy="6" r="1.8"/><circle cx="12" cy="6" r="1.8"/><circle cx="19" cy="6" r="1.8"/><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/><circle cx="5" cy="18" r="1.8"/><circle cx="12" cy="18" r="1.8"/><circle cx="19" cy="18" r="1.8"/></g>`,
  girar: `<path class="m" d="M8 3.5h8v17H8Z"/><path d="M8 3.5h8v17H8ZM5 7c-2 1.3-3 3-3 5s1.2 3.8 3 5M5 17l.3-3M5 17l-3 .2M19 17c2-1.3 3-3 3-5s-1.2-3.8-3-5M19 7l-.3 3M19 7l3-.2"/>`,
  sonido: `<path class="m" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z"/><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4ZM15.5 9a4.3 4.3 0 0 1 0 6M18 6a8.5 8.5 0 0 1 0 12"/>`,
  perfiles: `<path class="m" d="M4 20.5c0-4 2.5-6.5 6-6.5s6 2.5 6 6.5Z"/><circle cx="10" cy="8" r="4"/><path d="M4 20.5c0-4 2.5-6.5 6-6.5s6 2.5 6 6.5ZM16 4.5a4 4 0 0 1 0 7M18.5 14.5c2 1 3 3 3 6"/>`,
  sumar: `<path d="M12 5v14M5 12h14" stroke-width="2.4"/>`,
  mazo: `<path class="m" d="m9 5 9.5 1.7-2 13L7 18Z"/><path d="m9 5 9.5 1.7-2 13L7 18ZM6.5 7 4 7.8l3 10.2M12.5 9.5l1.8 3-2.6 2.3-1.4-2.9Z"/>`,
  borrar: `<path class="m" d="M7 8h10l-1 12.5H8Z"/><path d="M4.5 6h15M9.5 6V3.5h5V6M7 8h10l-1 12.5H8ZM10.5 11.5v5.5M13.5 11.5v5.5"/>`,

  // ---------- Historia ----------
  capitulo: `<path class="m" d="M7 4h11v13H7Z"/><path d="M18 17V5.5A2 2 0 0 1 20 3.5c1.3 0 2 1 2 2.2V7h-4M20 3.5H8A2.3 2.3 0 0 0 5.5 6v11M18 17H4.2A2.2 2.2 0 0 0 2 19.2c0 1.2 1 2.3 2.3 2.3H16c1.3 0 2-1 2-2.3ZM9 8.5h5.5M9 12h5.5"/>`,
  libro: `<path class="m" d="M12 6c-2.5-2-5.5-2.5-9-2v14.5c3.5-.5 6.5 0 9 2 2.5-2 5.5-2.5 9-2V4c-3.5-.5-6.5 0-9 2Z"/><path d="M12 6c-2.5-2-5.5-2.5-9-2v14.5c3.5-.5 6.5 0 9 2 2.5-2 5.5-2.5 9-2V4c-3.5-.5-6.5 0-9 2ZM12 6v14.5"/>`,
  porque: `<path class="m" d="M3 13h13.5c1.5 0 2.8-1 4.5-3-.3 5-3.5 8.5-8.5 8.5C7.5 18.5 4 16.5 3 13Z"/><path d="M3 13h13.5c1.5 0 2.8-1 4.5-3-.3 5-3.5 8.5-8.5 8.5C7.5 18.5 4 16.5 3 13ZM9 18.5 8 21.5h9l-1-3.3M3 13c-1.5-.5-2-2-1-3s2.5-.5 3 1"/><path class="l" d="M21 1.5c1.3 1.5 2 2.7 2 4a2.2 2.2 0 0 1-4.4 0c0-1.3.9-2.5 2.4-4Z"/>`,
  candado: `<path class="m" d="M5 11h14v10H5Z"/><path d="M5 11h14v10H5ZM8 11V7.5a4 4 0 0 1 8 0V11M12 15v2.5"/>`,
  listo: `<path d="m4.5 12.5 5 5.5L20 6.5" stroke-width="2.6"/>`,
  no: `<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM6 6l12 12"/>`,
  sube: `<path class="l" d="M12 5 20 18H4Z"/>`,
  baja: `<path class="l" d="M12 19 4 6h16Z"/>`,
  deseo: `<path d="M3 21 11 13M3 14.5l5-5M9.5 21l5-5"/><path class="l" d="m16 2 1.7 4.3L22 8l-4.3 1.7L16 14l-1.7-4.3L10 8l4.3-1.7Z"/>`,
  pista: `<path class="m" d="M12.5 1.5c.4 3 4 4.3 4 7.7A4.3 4.3 0 0 1 12 13.5a4.3 4.3 0 0 1-4.500-4.3c0-2.200 1.200-3.200 2-4.400.2 1 .7 1.700 1.400 2C11 5 11.200 3 12.5 1.500Z"/><path d="M12.5 1.500c.4 3 4 4.3 4 7.7A4.3 4.3 0 0 1 12 13.5a4.3 4.3 0 0 1-4.500-4.3c0-2.200 1.200-3.200 2-4.400.2 1 .7 1.700 1.400 2C11 5 11.200 3 12.5 1.500ZM7 13.5h10l-1.500 3h-7ZM10 16.5l.8 6h2.400l.8-6"/>`,
  carta: `<path class="m" d="M5.5 2.5h13v19h-13Z"/><path d="M5.5 2.5h13v19h-13ZM8 5v14h8V5ZM12 8.5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1Z"/>`,
  galeria: `<path class="m" d="M3.5 4.5h17v13h-17Z"/><path d="M3.5 4.5h17v13h-17ZM6 7h12v8H6ZM6 14l3.5-3.5 3 2.5 2-1.5L18 14M9 21l1.5-3.5M15 21l-1.5-3.5"/>`,
  laurel: `<path d="M12 21C6 19.5 3.5 15 4 8.5M12 21c6-1.5 8.5-6 8-12.5"/><g class="l"><path d="M4 9C2 7.5 2 5 3 3c2 1.5 2.5 4 1 6ZM5 14c-2.5-.5-3.5-2.5-3.5-4.5C4 10 5.3 11.7 5 14ZM8 18.5c-2.5.5-4.3-.7-5.2-2.5 2.5-.6 4.5.4 5.2 2.5ZM20 9c2-1.5 2-4 1-6-2 1.5-2.5 4-1 6ZM19 14c2.5-.5 3.5-2.5 3.5-4.5-2.5.5-3.8 2.2-3.5 4.5ZM16 18.5c2.5.5 4.3-.7 5.2-2.5-2.5-.6-4.5.4-5.2 2.5Z"/><path d="m12 6 1.3 3 3.2.3-2.4 2.2.7 3.2-2.8-1.7-2.8 1.7.7-3.2-2.4-2.2 3.2-.3Z"/></g>`,

  // ---------- Sets temáticos ----------
  mentes_maestras: `<path class="m" d="M6 21v-3.5C4 16 3 13.5 3 11a8 8 0 0 1 16-.5l2 4.5-2 .8V18h-4v3Z"/><path d="M6 21v-3.5C4 16 3 13.5 3 11a8 8 0 0 1 16-.5l2 4.5-2 .8V18h-4v3M11 7.5v5M8.5 10h5M9.2 8.2l3.6 3.6M12.8 8.2l-3.6 3.6"/>`,
  senores_clima: `<path class="m" d="M7 14a4.5 4.5 0 0 1 0-9 5.5 5.5 0 0 1 10.3 1A4 4 0 0 1 17 14Z"/><path d="M7 14a4.5 4.5 0 0 1 0-9 5.5 5.5 0 0 1 10.3 1A4 4 0 0 1 17 14ZM5.5 17.5 4.5 20M18.5 17.5l-1 2.5"/><path class="l" d="m13 11-4 6h2.5L10 22.5l5-7h-2.5L14 11Z"/>`,
  tejedoras_destino: `<path class="m" d="M12 5c3.5 2 4.5 4 4.5 7S15 17 12 19c-3-2-4.5-4-4.5-7S8.5 7 12 5Z"/><path d="M12 1.5v21M12 5c3.5 2 4.5 4 4.5 7S15 17 12 19c-3-2-4.5-4-4.5-7S8.5 7 12 5ZM8 9.5l8 1.5M7.5 12.5l8.7 1.5M8.3 15.5l6.7 1M16.5 12c2.5 0 5 1.5 5 4s-2.5 3-3.5 1.5"/>`,
  guardianes: `<path class="m" d="M12 2.5 20 5v7c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V5Z"/><path d="M12 2.5 20 5v7c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V5Z"/><path d="M6.5 11.5C8 9.3 9.9 8.2 12 8.2s4 1.1 5.5 3.3c-1.5 2.2-3.4 3.3-5.5 3.3s-4-1.1-5.5-3.3Z"/><circle class="l" cx="12" cy="11.5" r="1.7"/>`,
  mensajeros: `<path class="m" d="M3 5c6 0 10 2 12 7l-2 5C8 17 5 15 5 12.5 3.5 11 3 8.5 3 5Z"/><path d="M3 5c6 0 10 2 12 7l-2 5C8 17 5 15 5 12.5 3.5 11 3 8.5 3 5ZM5.5 8.5c3 .3 5.5 1.5 7 4M6 12.5c2 .2 4 1 5.5 2.5M13 17l1 3.5h6.5c.5-2-1-3.2-3-3.7L15 12"/>`
};

/* iconoUI("clave") → <svg> lista para inyectar en innerHTML. clase extra
   opcional para engancharle tamaño/color puntual desde CSS. */
function iconoUI(clave, clase = "") {
  const glifo = ICONOS_UI[clave];
  if (!glifo) return "";
  return `<svg class="icono-ui${clase ? " " + clase : ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glifo}</svg>`;
}
