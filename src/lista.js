// Módulo de la Lista: funciones puras, sin DOM e inmutables.
// Una Tarea es { id: string, texto: string, completada: boolean }.
// Una Lista es un array de Tareas en orden de creación.

const crearIdPorDefecto = () => crypto.randomUUID();

// Única entrada para cambiar la Lista: aplica una acción `{ tipo, ...datos }`.
// Devuelve una Lista nueva si hubo cambios o la MISMA Lista si no los hubo
// (incluida una acción desconocida). `crearId` solo se usa al agregar.
export function aplicar(lista, accion, { crearId = crearIdPorDefecto } = {}) {
  switch (accion.tipo) {
    case "agregar":
      return agregarTarea(lista, accion.texto, crearId);
    case "alternar":
      return alternarTarea(lista, accion.id);
    case "marcarTodas":
      return marcarTodas(lista);
    case "editar":
      return editarTarea(lista, accion.id, accion.texto);
    case "borrar":
      return borrarTarea(lista, accion.id);
    case "borrarCompletadas":
      return borrarCompletadas(lista);
    default:
      return lista;
  }
}

// Agrega una Tarea Pendiente al final de la Lista.
// Si el texto queda vacío, devuelve la misma Lista.
function agregarTarea(lista, texto, crearId = crearIdPorDefecto) {
  const recortado = texto.trim();
  if (recortado === "") return lista;
  return [...lista, { id: crearId(), texto: recortado, completada: false }];
}

// Convierte la Lista en texto para guardarla.
export function serializar(lista) {
  return JSON.stringify(lista);
}

// Reconstruye una Lista a partir de texto guardado.
// Si el texto no es JSON válido, no hay nada guardado o el formato es
// inesperado (incluidos ids repetidos), devuelve una Lista vacía.
export function deserializar(texto) {
  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    return [];
  }
  if (!Array.isArray(datos) || !datos.every(esTarea)) return [];
  if (new Set(datos.map((tarea) => tarea.id)).size !== datos.length) return [];
  return datos.map(({ id, texto, completada }) => ({ id, texto, completada }));
}

function esTarea(valor) {
  return (
    typeof valor === "object" &&
    valor !== null &&
    typeof valor.id === "string" &&
    typeof valor.texto === "string" &&
    typeof valor.completada === "boolean"
  );
}

// Alterna una Tarea entre Pendiente y Completada.
// Si no hay ninguna Tarea con ese id, devuelve la misma Lista.
function alternarTarea(lista, id) {
  if (!lista.some((tarea) => tarea.id === id)) return lista;
  return lista.map((tarea) =>
    tarea.id === id ? { ...tarea, completada: !tarea.completada } : tarea,
  );
}

// Si alguna Tarea está Pendiente, completa todas; si todas están
// Completadas, las vuelve a Pendiente. Con una Lista no vacía siempre cambia
// al menos una Tarea; solo la Lista vacía queda igual (misma referencia).
function marcarTodas(lista) {
  if (lista.length === 0) return lista;
  const completar = lista.some((tarea) => !tarea.completada);
  return lista.map((tarea) => ({ ...tarea, completada: completar }));
}

// Cuántas Tareas de la Lista están Pendientes.
export function contarPendientes(lista) {
  return lista.filter((tarea) => !tarea.completada).length;
}

// Texto del contador: "1 tarea pendiente" / "N tareas pendientes".
export function textoContador(pendientes) {
  return pendientes === 1 ? "1 tarea pendiente" : `${pendientes} tareas pendientes`;
}

// Cambia el texto (recortado) de la Tarea con ese id.
// Si el texto queda vacío, la Tarea se borra. Si no hay ninguna Tarea con
// ese id o el texto no cambia, devuelve la misma Lista.
function editarTarea(lista, id, texto) {
  const recortado = texto.trim();
  if (recortado === "") return borrarTarea(lista, id);
  const tarea = lista.find((tarea) => tarea.id === id);
  if (!tarea || tarea.texto === recortado) return lista;
  return lista.map((otra) =>
    otra.id === id ? { ...otra, texto: recortado } : otra,
  );
}

// Quita la Tarea con ese id de la Lista.
// Si no hay ninguna Tarea con ese id, devuelve la misma Lista.
function borrarTarea(lista, id) {
  if (!lista.some((tarea) => tarea.id === id)) return lista;
  return lista.filter((tarea) => tarea.id !== id);
}

// Las Tareas de la Lista que se ven con un Filtro:
// "todas", "pendientes" o "completadas".
export function filtrar(lista, filtro) {
  if (filtro === "pendientes") return lista.filter((tarea) => !tarea.completada);
  if (filtro === "completadas") return lista.filter((tarea) => tarea.completada);
  return lista;
}

// Saca de la Lista todas las Tareas Completadas.
// Si no hay ninguna, devuelve la misma Lista.
function borrarCompletadas(lista) {
  if (!lista.some((tarea) => tarea.completada)) return lista;
  return lista.filter((tarea) => !tarea.completada);
}
