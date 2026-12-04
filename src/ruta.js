// Ruta: único módulo que conoce el formato del hash de la URL; lo traduce
// a la Vista activa y su Filtro. Funciones puras, sin DOM.

// "#/acerca-de" ⇒ { vista: "acerca-de", filtro: "todas" },
// "#/pendientes" ⇒ { vista: "tareas", filtro: "pendientes" },
// "#/completadas" ⇒ { vista: "tareas", filtro: "completadas" },
// cualquier otro ("#/", vacío o desconocido) ⇒ { vista: "tareas", filtro: "todas" }.
export function rutaDesdeHash(hash) {
  if (hash === "#/acerca-de") return { vista: "acerca-de", filtro: "todas" };
  if (hash === "#/pendientes") return { vista: "tareas", filtro: "pendientes" };
  if (hash === "#/completadas") return { vista: "tareas", filtro: "completadas" };
  return { vista: "tareas", filtro: "todas" };
}

// Título del documento para cada Vista, para que se anuncie al cambiarla.
export function tituloDeVista(vista) {
  return vista === "acerca-de" ? "Acerca de — Tareas" : "Tareas";
}
