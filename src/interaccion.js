// Política de interacción de la Vista Tareas: decisiones puras, sin DOM.
// ui.js aplica el resultado sobre el documento (ver ADR 0001).

// Devuelve el id de la Tarea que debe recibir el foco tras una acción sobre
// la Tarea `afectada`.
export function destinoDelFoco({ visiblesAntes, visiblesDespues, afectada }) {
  const posicion = visiblesAntes.indexOf(afectada);
  const candidatos = [
    afectada,
    ...visiblesAntes.slice(posicion + 1),
    ...visiblesAntes.slice(0, Math.max(posicion, 0)).reverse(),
  ];
  return candidatos.find((id) => visiblesDespues.includes(id)) ?? null;
}

// Indica si el foco va al título de la Vista nueva: sólo si cambió la Vista,
// no al cambiar sólo el Filtro ni en la carga inicial (`vistaAnterior` null).
export function enfocarTituloDeVista(vistaAnterior, vistaNueva) {
  return vistaAnterior !== null && vistaAnterior !== vistaNueva;
}

// Sesión de edición: máquina de estados con dos estados, SIN_EDICION o
// `{ editando: id }`. `siguienteSesion(estado, evento)` devuelve
// `{ estado, efecto }`.
//
// Eventos (`texto` es el valor del campo de edición abierto):
//   { tipo: "abrir", id, texto }     abrir la edición de la Tarea `id`
//   { tipo: "enter", id, texto }     Enter en el campo de la Tarea `id`
//   { tipo: "escape", id }           Escape en el campo de la Tarea `id`
//   { tipo: "blur", id, texto }      el campo de la Tarea `id` pierde el foco
//   { tipo: "cambioDeHash", texto }  cambió el Filtro o la Vista
//
// Efectos:
//   { tipo: "guardar", id, texto }  guardar la edición de `id` con `texto`
//   { tipo: "cancelar", id }        cancelar la edición de `id`
//   { tipo: "nada" }
//
// Enter, blur, cambio de hash y abrir otra edición guardan la edición
// abierta; Escape la cancela. Sin edición abierta, o si el evento viene del
// campo de otra Tarea (un blur tardío), no hay efecto: nunca se guarda dos
// veces.
//
// Si `texto` es undefined (no hay campo de edición en pantalla: p.ej. la
// Tarea dejó de estar dibujada), la edición abierta se cierra sin efecto:
// no hay texto que guardar.
export const SIN_EDICION = Object.freeze({ editando: null });

const NADA = Object.freeze({ tipo: "nada" });

// Efecto de guardar la edición abierta, o nada si no hay texto.
function guardar(id, texto) {
  return texto === undefined ? NADA : { tipo: "guardar", id, texto };
}

export function siguienteSesion(estado, evento) {
  if (evento.tipo === "abrir") {
    const efecto =
      estado.editando === null ? NADA : guardar(estado.editando, evento.texto);
    return { estado: { editando: evento.id }, efecto };
  }
  const deOtraTarea = "id" in evento && evento.id !== estado.editando;
  if (estado.editando === null || deOtraTarea) return { estado, efecto: NADA };
  if (evento.tipo === "escape") {
    return {
      estado: SIN_EDICION,
      efecto: { tipo: "cancelar", id: estado.editando },
    };
  }
  return { estado: SIN_EDICION, efecto: guardar(estado.editando, evento.texto) };
}
