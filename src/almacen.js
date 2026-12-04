// Adaptador fino de localStorage para guardar y cargar la Lista.
import { serializar, deserializar } from "./lista.js";

export const CLAVE = "todoapp.lista";

// Carga la Lista guardada. Si no hay nada, está rota o localStorage no
// está disponible, devuelve una Lista vacía.
export function cargar(almacenamiento = globalThis.localStorage) {
  try {
    return deserializar(almacenamiento.getItem(CLAVE));
  } catch {
    return [];
  }
}

// Guarda la Lista. Si localStorage falla (cuota, modo privado) la app sigue andando.
export function guardar(lista, almacenamiento = globalThis.localStorage) {
  try {
    almacenamiento.setItem(CLAVE, serializar(lista));
  } catch (error) {
    console.warn("No se pudo guardar la Lista:", error);
  }
}
