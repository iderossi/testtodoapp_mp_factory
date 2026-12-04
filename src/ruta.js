// Ruta: traduce el hash de la URL a la Vista activa y su Filtro.
// Función pura, sin DOM.

import { filtroDesdeHash } from "./lista.js";

// "#/acerca-de" ⇒ { vista: "acerca-de", filtro: "todas" }; cualquier otro
// hash ⇒ { vista: "tareas", filtro } con el Filtro de filtroDesdeHash.
export function rutaDesdeHash(hash) {
  if (hash === "#/acerca-de") return { vista: "acerca-de", filtro: "todas" };
  return { vista: "tareas", filtro: filtroDesdeHash(hash) };
}

// Título del documento para cada Vista, para que se anuncie al cambiarla.
export function tituloDeVista(vista) {
  return vista === "acerca-de" ? "Acerca de — Tareas" : "Tareas";
}
