// Arranque de la app: carga la Lista, la dibuja y la guarda tras cada cambio.
import { aplicar } from "./lista.js";
import { cargar, guardar } from "./almacen.js";
import { montarUI } from "./ui.js";
import { montarCalculadora } from "./ui-calculadora.js";
import { montarPomodoro } from "./ui-pomodoro.js";

let lista = cargar();

// cargar ⇒ aplicar ⇒ guardar ⇒ render. Si la acción no cambia nada,
// `aplicar` devuelve la misma Lista y no se guarda ni se redibuja.
function despachar(accion) {
  const nueva = aplicar(lista, accion);
  if (nueva === lista) return;
  lista = nueva;
  guardar(lista);
  ui.render(lista);
}

// La Calculadora y el Pomodoro guardan su estado aparte, en memoria (no en
// localStorage). El Pomodoro se monta antes que la UI porque ésta usa su
// título del documento (el reloj, mientras corre).
const pomodoro = montarPomodoro(document);
montarCalculadora(document);

const ui = montarUI(document, despachar, pomodoro.titulo);
ui.render(lista);
