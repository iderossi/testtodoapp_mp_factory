// UI de la Vista Calculadora: adapter fino sobre el DOM (ver ADR 0001).
// Guarda el estado en memoria (sobrevive a cambiar de Vista, no a recargar),
// traduce cada botón a su tecla de calculadora.js y dibuja la pantalla.

import { CALCULADORA_INICIAL, pulsar, textoEnPantalla } from "./calculadora.js";

// Monta la Calculadora sobre el documento y devuelve `{ pulsar }`, que
// recibe una tecla de calculadora.js (para traducir también otras entradas,
// como el teclado físico).
export function montarCalculadora(documento) {
  const pantalla = documento.querySelector("#pantalla-calculadora");
  const teclas = documento.querySelector("#teclas-calculadora");
  let estado = CALCULADORA_INICIAL;

  teclas.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-tecla]");
    if (boton) pulsarTecla(boton.dataset.tecla);
  });

  function pulsarTecla(tecla) {
    const nuevo = pulsar(estado, tecla);
    if (nuevo === estado) return;
    estado = nuevo;
    // Sólo se reescribe si cambia, para no repetir el anuncio aria-live.
    const texto = textoEnPantalla(estado);
    if (pantalla.textContent !== texto) pantalla.textContent = texto;
  }

  pantalla.textContent = textoEnPantalla(estado);
  return { pulsar: pulsarTecla };
}
