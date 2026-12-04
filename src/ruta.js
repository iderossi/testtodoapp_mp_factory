// Ruta: único módulo que conoce el formato del hash de la URL; lo traduce
// a la Vista activa y su Filtro. Funciones puras, sin DOM.

// Id de la Vista Calculadora, para quien la compare (teclado-calculadora.js, ui.js).
export const VISTA_CALCULADORA = "calculadora";

// "#/acerca-de" ⇒ { vista: "acerca-de", filtro: "todas" },
// "#/calculadora" ⇒ { vista: "calculadora", filtro: "todas" },
// "#/pendientes" ⇒ { vista: "tareas", filtro: "pendientes" },
// "#/completadas" ⇒ { vista: "tareas", filtro: "completadas" },
// cualquier otro ("#/", vacío o desconocido) ⇒ { vista: "tareas", filtro: "todas" }.
export function rutaDesdeHash(hash) {
  if (hash === "#/acerca-de") return { vista: "acerca-de", filtro: "todas" };
  if (hash === "#/calculadora") return { vista: VISTA_CALCULADORA, filtro: "todas" };
  if (hash === "#/pendientes") return { vista: "tareas", filtro: "pendientes" };
  if (hash === "#/completadas") return { vista: "tareas", filtro: "completadas" };
  return { vista: "tareas", filtro: "todas" };
}

const TITULOS = {
  "acerca-de": "Acerca de — Tareas",
  [VISTA_CALCULADORA]: "Calculadora — Tareas",
};

// Título del documento para cada Vista, para que se anuncie al cambiarla.
export function tituloDeVista(vista) {
  return TITULOS[vista] ?? "Tareas";
}
