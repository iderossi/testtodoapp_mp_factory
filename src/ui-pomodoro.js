// UI de la Vista Pomodoro: adapter fino sobre el DOM (ver ADR 0001).
// Guarda el estado en memoria (sobrevive a cambiar de Vista, no a recargar:
// al recargar vuelve al Pomodoro 1, pausado, en 25:00), traduce los botones
// a operaciones de pomodoro.js y dibuja el reloj. Un tick periódico sólo
// llama a `avanzar` con la hora actual y redibuja; corre siempre, así el
// reloj sigue aunque se cambie de Vista.
//
// Aviso de fin de intervalo: cuando `leer(...).terminado` lo señala (sólo
// en el tick u operación en que `avanzar` lo produce), suena un beep corto
// con Web Audio y se anuncia en la región aria-live #aviso-pomodoro, que
// está fuera de las Vistas para que se anuncie en cualquiera. Mientras
// corre, el título del documento muestra el tiempo restante; si no, el de
// la Vista activa (ver `titulo`, que también usa ui.js al cambiar de Vista).

import {
  POMODORO_INICIAL,
  avanzar,
  iniciar,
  leer,
  pausar,
  reiniciar,
  saltar,
  textoDelAnuncio,
  tituloDelDocumento,
} from "./pomodoro.js";
import { rutaDesdeHash, tituloDeVista } from "./ruta.js";

const MS_POR_TICK = 250;

// Monta la Vista y devuelve `{ titulo(vista) }`: el título del documento
// con la Vista `vista` activa, según el reloj.
export function montarPomodoro(documento) {
  const ventana = documento.defaultView;
  const tipo = documento.querySelector("#tipo-pomodoro");
  const reloj = documento.querySelector("#reloj-pomodoro");
  const indicador = documento.querySelector("#indicador-pomodoro");
  const aviso = documento.querySelector("#aviso-pomodoro");
  const botonIniciarPausar = documento.querySelector("#iniciar-pausar-pomodoro");
  const botonReiniciar = documento.querySelector("#reiniciar-pomodoro");
  const botonSaltar = documento.querySelector("#saltar-pomodoro");
  const beep = crearBeep(ventana);
  let estado = POMODORO_INICIAL;

  botonIniciarPausar.addEventListener("click", () => {
    // Un clic es interacción del usuario: el navegador deja habilitar el
    // audio, así el beep del fin puede sonar.
    beep.habilitar();
    operar((e, ahora) => (leer(e, ahora).corriendo ? pausar : iniciar)(e, ahora));
  });
  botonReiniciar.addEventListener("click", () => operar(reiniciar));
  botonSaltar.addEventListener("click", () => operar(saltar));

  ventana.setInterval(() => operar(avanzar), MS_POR_TICK);

  // Aplica `operacion` a la hora actual y redibuja. Antes avanza, por si el
  // intervalo terminó entre dos ticks; la señal de fin se lee ahí mismo,
  // porque la operación siguiente la borra.
  function operar(operacion) {
    const ahora = Date.now();
    const avanzado = avanzar(estado, ahora);
    const anuncio = textoDelAnuncio(leer(avanzado, ahora));
    estado = operacion(avanzado, ahora);
    if (anuncio !== null) {
      beep.sonar();
      ponerTexto(aviso, anuncio);
    }
    dibujar(leer(estado, ahora));
  }

  function dibujar(lectura) {
    // Sólo se reescribe lo que cambia, para no generar anuncios de más.
    ponerTexto(tipo, lectura.tipo);
    ponerTexto(reloj, lectura.tiempo);
    ponerTexto(indicador, lectura.indicador);
    ponerTexto(botonIniciarPausar, lectura.corriendo ? "Pausar" : "Iniciar");
    // Al volver a correr se vacía el aviso, así el próximo fin se anuncia
    // aunque su texto sea igual al anterior.
    if (lectura.corriendo) ponerTexto(aviso, "");
    const titulo = tituloDelDocumento(tituloDeVista(vistaActiva()), lectura);
    if (documento.title !== titulo) documento.title = titulo;
  }

  function vistaActiva() {
    return rutaDesdeHash(ventana.location.hash).vista;
  }

  function ponerTexto(elemento, texto) {
    if (elemento.textContent !== texto) elemento.textContent = texto;
  }

  dibujar(leer(estado, Date.now()));

  return {
    titulo(vista) {
      return tituloDelDocumento(tituloDeVista(vista), leer(estado, Date.now()));
    },
  };
}

// Beep corto con Web Audio, sin archivos. Si el navegador no tiene Web
// Audio o bloquea el audio (sin interacción previa), no suena y no tira
// errores: el anuncio igual ocurre.
function crearBeep(ventana) {
  const AudioContexto = ventana.AudioContext ?? ventana.webkitAudioContext;
  let contexto = null;

  function habilitar() {
    try {
      contexto ??= new AudioContexto();
      if (contexto.state === "suspended") contexto.resume().catch(() => {});
    } catch {
      contexto = null;
    }
  }

  function sonar() {
    try {
      habilitar();
      if (contexto === null || contexto.state !== "running") return;
      const inicio = contexto.currentTime;
      const oscilador = contexto.createOscillator();
      const volumen = contexto.createGain();
      oscilador.type = "sine";
      oscilador.frequency.value = 880;
      volumen.gain.setValueAtTime(0.2, inicio);
      volumen.gain.exponentialRampToValueAtTime(0.001, inicio + 0.3);
      oscilador.connect(volumen).connect(contexto.destination);
      oscilador.start(inicio);
      oscilador.stop(inicio + 0.3);
    } catch {
      // Audio bloqueado o no disponible: sin beep.
    }
  }

  return { habilitar, sonar };
}
