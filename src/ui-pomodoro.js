// UI de la Vista Pomodoro: adapter fino sobre el DOM (ver ADR 0001).
// Guarda el estado en memoria (sobrevive a cambiar de Vista, no a recargar:
// al recargar vuelve al Pomodoro 1, pausado, en 25:00), traduce los botones
// a operaciones de pomodoro.js y dibuja el reloj. Un tick periódico sólo
// llama a `avanzar` con la hora actual y redibuja; corre siempre, así el
// reloj sigue aunque se cambie de Vista.

import { POMODORO_INICIAL, avanzar, iniciar, leer, pausar, reiniciar, saltar } from "./pomodoro.js";

const MS_POR_TICK = 250;

export function montarPomodoro(documento) {
  const ventana = documento.defaultView;
  const tipo = documento.querySelector("#tipo-pomodoro");
  const reloj = documento.querySelector("#reloj-pomodoro");
  const indicador = documento.querySelector("#indicador-pomodoro");
  const botonIniciarPausar = documento.querySelector("#iniciar-pausar-pomodoro");
  const botonReiniciar = documento.querySelector("#reiniciar-pomodoro");
  const botonSaltar = documento.querySelector("#saltar-pomodoro");
  let estado = POMODORO_INICIAL;

  botonIniciarPausar.addEventListener("click", () => {
    operar((e, ahora) => (leer(e, ahora).corriendo ? pausar : iniciar)(e, ahora));
  });
  botonReiniciar.addEventListener("click", () => operar(reiniciar));
  botonSaltar.addEventListener("click", () => operar(saltar));

  ventana.setInterval(() => operar(avanzar), MS_POR_TICK);

  // Aplica `operacion` a la hora actual y redibuja. Antes avanza, por si el
  // intervalo terminó entre dos ticks.
  function operar(operacion) {
    const ahora = Date.now();
    estado = operacion(avanzar(estado, ahora), ahora);
    dibujar(leer(estado, ahora));
  }

  function dibujar(lectura) {
    // Sólo se reescribe lo que cambia, para no generar anuncios de más.
    ponerTexto(tipo, lectura.tipo);
    ponerTexto(reloj, lectura.tiempo);
    ponerTexto(indicador, lectura.indicador);
    ponerTexto(botonIniciarPausar, lectura.corriendo ? "Pausar" : "Iniciar");
  }

  function ponerTexto(elemento, texto) {
    if (elemento.textContent !== texto) elemento.textContent = texto;
  }

  dibujar(leer(estado, Date.now()));
}
