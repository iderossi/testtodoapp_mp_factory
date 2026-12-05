// Pomodoro: máquina de estados del reloj de la Vista Pomodoro. Funciones
// puras, sin DOM ni timers: la hora actual (`ahora`, en ms, p.ej.
// `Date.now()`) llega como parámetro. La UI hace un tick periódico que sólo
// llama a `avanzar` y redibuja con `leer`.
//
// Uso: `estado = operar(estado, operacion, ahora)`, desde `POMODORO_INICIAL`
// (Pomodoro 1, pausado, 25:00); `operar` avanza antes (ver allí). También
// `estado = operacion(estado, ahora)` aplica una sola. Operaciones:
//   iniciar    arranca (o reanuda) el intervalo actual; si ya corre, nada
//   pausar     lo detiene conservando el tiempo restante; si ya está, nada
//   alternar   pausa si corre, inicia si no (el botón Iniciar/Pausar)
//   reiniciar  vuelve el intervalo actual a su duración completa, pausado
//   saltar     pasa al siguiente intervalo del Ciclo, pausado y completo
//   avanzar    si la hora llegó al fin del intervalo, pasa al siguiente,
//              pausado, y señala el fin (ver `leer(...).terminado`). Avanzar
//              mucho de golpe termina un solo intervalo.
//
// Reglas: Pomodoro de 25 min, Descanso corto de 5 y largo de 15. Tras los
// Pomodoros 1 a 3 viene un Descanso corto; tras el 4.º, el largo, que cierra
// el Ciclo y vuelve al Pomodoro 1. El tiempo se calcula desde la hora de fin
// (no contando ticks), así no deriva aunque el tick se atrase.

const SEGUNDO = 1000;
const MINUTO = 60 * SEGUNDO;
const POMODOROS_POR_CICLO = 4;

// Ids de los tipos de intervalo, con nombre (el estado guarda el id en
// `tipo`; el nombre visible lo da `leer(...).nombre`).
export const TIPOS = Object.freeze({
  POMODORO: "pomodoro",
  DESCANSO_CORTO: "descanso-corto",
  DESCANSO_LARGO: "descanso-largo",
});

const INTERVALOS = {
  [TIPOS.POMODORO]: { nombre: "Pomodoro", duracion: 25 * MINUTO },
  [TIPOS.DESCANSO_CORTO]: { nombre: "Descanso corto", duracion: 5 * MINUTO },
  [TIPOS.DESCANSO_LARGO]: { nombre: "Descanso largo", duracion: 15 * MINUTO },
};

// Estado:
//   tipo       id del intervalo actual, uno de `TIPOS`
//   numero     número de Pomodoro en el Ciclo (1 a 4); en un Descanso, el
//              del Pomodoro que lo precede
//   fin        hora de fin si corre, o null si está pausado
//   restante   ms que faltan si está pausado, o null si corre
//   terminado  id del intervalo que terminó en el último `avanzar`, o null
export const POMODORO_INICIAL = Object.freeze(intervalo(TIPOS.POMODORO, 1));

export function iniciar(estado, ahora) {
  if (estado.fin !== null) return sinSenal(estado);
  return { ...estado, fin: ahora + estado.restante, restante: null, terminado: null };
}

export function pausar(estado, ahora) {
  if (estado.fin === null) return sinSenal(estado);
  return { ...estado, fin: null, restante: restanteA(estado, ahora), terminado: null };
}

export function reiniciar(estado, ahora) {
  return intervalo(estado.tipo, estado.numero);
}

export function saltar(estado, ahora) {
  return siguiente(estado);
}

// Devuelve el mismo estado si no cambia nada (corre y no llegó al fin, o
// está pausado sin señal pendiente).
export function avanzar(estado, ahora) {
  if (estado.fin !== null && ahora >= estado.fin) {
    return { ...siguiente(estado), terminado: estado.tipo };
  }
  return sinSenal(estado);
}

// El botón Iniciar/Pausar: pausa si corre, inicia si está pausado.
export function alternar(estado, ahora) {
  return (estado.fin === null ? iniciar : pausar)(estado, ahora);
}

// Aplica la `operacion` del usuario (`alternar`, `reiniciar`, `saltar`) o del
// tick (`avanzar`) a la hora `ahora`. Antes avanza, por si el intervalo
// terminó entre dos ticks. Si terminó, la operación se refería al intervalo
// que ya terminó y se descarta: queda el siguiente listo y pausado (no
// arranca solo, ni por un Pausar ni por un Saltar tardíos) con la señal de
// fin. Si no, aplica la operación (que borra cualquier señal anterior).
export function operar(estado, operacion, ahora) {
  const avanzado = avanzar(estado, ahora);
  if (avanzado.terminado !== null) return avanzado;
  return operacion(avanzado, ahora);
}

// Lectura para la UI:
//   tiempo      restante en "mm:ss", redondeado hacia arriba al segundo
//   nombre      nombre visible del intervalo: "Pomodoro", "Descanso corto"
//               o "Descanso largo"
//   indicador   "Pomodoro N de 4"
//   corriendo   true si corre
//   terminado   nombre del intervalo que acaba de terminar ("Pomodoro",
//               "Descanso corto" o "Descanso largo"), o null. Sólo vale
//               hasta el siguiente `avanzar` u operación.
export function leer(estado, ahora) {
  return {
    tiempo: mmss(restanteA(estado, ahora)),
    nombre: INTERVALOS[estado.tipo].nombre,
    indicador: `Pomodoro ${estado.numero} de ${POMODOROS_POR_CICLO}`,
    corriendo: estado.fin !== null,
    terminado: estado.terminado === null ? null : INTERVALOS[estado.terminado].nombre,
  };
}

// Texto del anuncio de fin de intervalo para una `lectura` de `leer`:
// "Terminó el Pomodoro: Descanso corto listo", o null si no terminó ninguno.
export function textoDelAnuncio(lectura) {
  if (lectura.terminado === null) return null;
  return `Terminó el ${lectura.terminado}: ${lectura.nombre} listo`;
}

// Qué poner en la región aria-live del aviso para una `lectura` de `leer`:
// el anuncio si acaba de terminar un intervalo; "" mientras corre (vaciarlo
// hace que el próximo fin se anuncie aunque su texto sea igual al anterior);
// o null para dejarlo como está.
export function textoDelAviso(lectura) {
  const anuncio = textoDelAnuncio(lectura);
  if (anuncio !== null) return anuncio;
  return lectura.corriendo ? "" : null;
}

// Título del documento para una `lectura` de `leer`: mientras corre, el
// tiempo restante y el nombre del intervalo ("12:34 · Pomodoro"); si no,
// `tituloDeLaVista` (el de la Vista activa, sea cual sea).
export function tituloDelDocumento(tituloDeLaVista, lectura) {
  return lectura.corriendo ? `${lectura.tiempo} · ${lectura.nombre}` : tituloDeLaVista;
}

function siguiente({ tipo, numero }) {
  if (tipo === TIPOS.POMODORO) {
    const descanso = numero === POMODOROS_POR_CICLO ? TIPOS.DESCANSO_LARGO : TIPOS.DESCANSO_CORTO;
    return intervalo(descanso, numero);
  }
  return intervalo(TIPOS.POMODORO, tipo === TIPOS.DESCANSO_LARGO ? 1 : numero + 1);
}

// Intervalo `tipo` pausado, con su duración completa.
function intervalo(tipo, numero) {
  return { tipo, numero, fin: null, restante: INTERVALOS[tipo].duracion, terminado: null };
}

function sinSenal(estado) {
  return estado.terminado === null ? estado : { ...estado, terminado: null };
}

function restanteA(estado, ahora) {
  if (estado.fin === null) return estado.restante;
  return Math.max(0, estado.fin - ahora);
}

function mmss(ms) {
  const segundos = Math.ceil(ms / SEGUNDO);
  const dos = (n) => String(n).padStart(2, "0");
  return `${dos(Math.floor(segundos / 60))}:${dos(segundos % 60)}`;
}
