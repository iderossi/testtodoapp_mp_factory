// Teclado físico de la Calculadora: traduce una tecla física a una tecla de
// calculadora.js, o null si la Calculadora la ignora. Función pura, sin DOM;
// ui-calculadora.js la aplica en un listener de `keydown` (ver ADR 0001).
//
// `teclaDesdeEvento(evento, { vista, foco })`:
//   evento  `{ key, ctrlKey, metaKey, altKey }` del KeyboardEvent
//   vista   Vista activa (ruta.js)
//   foco    "activable" si el foco está en un botón o enlace, si no null
//
// Dígitos y "." ⇒ ellos mismos; + - * / ⇒ + − × ÷; Enter y = ⇒ =;
// Escape ⇒ C; Backspace ⇒ ⌫. Cualquier otra tecla ⇒ null.
//
// Un solo efecto por tecla: Enter sobre un botón o enlace con foco ⇒ null,
// y se deja su activación nativa (el clic del botón con foco, o seguir el
// enlace). Así Enter sobre el botón 7 ingresa 7, no 7 y =.

import { TECLAS } from "./calculadora.js";
import { VISTA_CALCULADORA } from "./ruta.js";

// `key` del evento de teclado ⇒ tecla de calculadora.js (además de los
// dígitos y el punto, que son iguales).
const TECLAS_FISICAS = new Map([
  ["+", TECLAS.SUMAR],
  ["-", TECLAS.RESTAR],
  ["*", TECLAS.MULTIPLICAR],
  ["/", TECLAS.DIVIDIR],
  ["=", TECLAS.IGUAL],
  ["Enter", TECLAS.IGUAL],
  ["Escape", TECLAS.BORRAR_TODO],
  ["Backspace", TECLAS.BORRAR_ULTIMO],
]);

export function teclaDesdeEvento({ key, ctrlKey, metaKey, altKey }, { vista, foco }) {
  // Fuera de la Vista Calculadora el teclado es de esa Vista (p.ej. el campo
  // de nueva Tarea).
  if (vista !== VISTA_CALCULADORA) return null;
  // Con Ctrl/Meta/Alt es un atajo (del navegador o del sistema): no se toca.
  if (ctrlKey || metaKey || altKey) return null;
  if (key === "Enter" && foco === "activable") return null;
  if (/^[0-9.]$/.test(key)) return key;
  return TECLAS_FISICAS.get(key) ?? null;
}
