// Módulo de la Lista: funciones puras, sin DOM e inmutables.
// Una Tarea es { id: string, texto: string, completada: boolean }.
// Una Lista es un array de Tareas en orden de creación.

const crearIdPorDefecto = () => crypto.randomUUID();

// Agrega una Tarea Pendiente al final de la Lista.
export function agregarTarea(lista, texto, crearId = crearIdPorDefecto) {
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
// inesperado, devuelve una Lista vacía.
export function deserializar(texto) {
  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    return [];
  }
  if (!Array.isArray(datos) || !datos.every(esTarea)) return [];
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
