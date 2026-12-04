// UI de la Vista Calculadora: adapter fino sobre el DOM (ver ADR 0001).
// Guarda el estado en memoria (sobrevive a cambiar de Vista, no a recargar),
// traduce cada botón y cada tecla física (teclado-calculadora.js) a su tecla
// de calculadora.js y dibuja la pantalla.

import { CALCULADORA_INICIAL, pulsar, textoEnPantalla } from "./calculadora.js";
import { rutaDesdeHash } from "./ruta.js";
import { teclaDesdeEvento } from "./teclado-calculadora.js";

// Monta la Calculadora sobre el documento y devuelve `{ pulsar }`, que
// recibe una tecla de calculadora.js (para traducir también otras entradas).
export function montarCalculadora(documento) {
  const ventana = documento.defaultView;
  const pantalla = documento.querySelector("#pantalla-calculadora");
  const teclas = documento.querySelector("#teclas-calculadora");
  let estado = CALCULADORA_INICIAL;

  teclas.addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-tecla]");
    if (boton) pulsarTecla(boton.dataset.tecla);
  });

  // Teclado físico: teclado-calculadora.js decide qué tecla es (o ninguna,
  // p.ej. con otra Vista activa o Enter sobre un botón con foco, que queda
  // para su clic nativo). Si es de la Calculadora se evita la acción por
  // defecto (p.ej. "/" abre la búsqueda rápida en Firefox).
  documento.addEventListener("keydown", (evento) => {
    const tecla = teclaDesdeEvento(evento, {
      vista: rutaDesdeHash(ventana.location.hash).vista,
      foco: evento.target.closest?.("button, a[href]") ? "activable" : null,
    });
    if (tecla === null) return;
    evento.preventDefault();
    pulsarTecla(tecla);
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
