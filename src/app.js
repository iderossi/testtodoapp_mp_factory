// Arranque de la app: carga la Lista, la dibuja y la guarda tras cada cambio.
import {
  agregarTarea,
  alternarTarea,
  marcarTodas,
  editarTarea,
  borrarTarea,
  borrarCompletadas,
} from "./lista.js";
import { cargar, guardar } from "./almacen.js";
import { montarUI } from "./ui.js";

// Cada acción de la UI se traduce en una función pura del módulo de la Lista.
// (lista, accion) => nuevaLista
const ACCIONES = {
  agregar: (lista, { texto }) => agregarTarea(lista, texto),
  alternar: (lista, { id }) => alternarTarea(lista, id),
  marcarTodas: (lista) => marcarTodas(lista),
  editar: (lista, { id, texto }) => editarTarea(lista, id, texto),
  borrar: (lista, { id }) => borrarTarea(lista, id),
  borrarCompletadas: (lista) => borrarCompletadas(lista),
};

let lista = cargar();

function despachar(accion) {
  const aplicar = ACCIONES[accion.tipo];
  if (!aplicar) {
    console.warn("Acción desconocida:", accion);
    return;
  }
  const nueva = aplicar(lista, accion);
  if (nueva === lista) return;
  lista = nueva;
  guardar(lista);
  ui.render(lista);
}

const ui = montarUI(document, despachar);
ui.render(lista);
