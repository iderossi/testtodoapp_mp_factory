import { test } from "node:test";
import assert from "node:assert/strict";
import {
  POMODORO_INICIAL,
  iniciar,
  pausar,
  reiniciar,
  saltar,
  avanzar,
  alternar,
  operar,
  leer,
  textoDelAnuncio,
  textoDelAviso,
  tituloDelDocumento,
} from "../src/pomodoro.js";

const SEGUNDO = 1000;
const MINUTO = 60 * SEGUNDO;

test("el reloj arranca en el Pomodoro 1 de 4, pausado, en 25:00", () => {
  assert.deepEqual(leer(POMODORO_INICIAL, 0), {
    tiempo: "25:00",
    nombre: "Pomodoro",
    indicador: "Pomodoro 1 de 4",
    corriendo: false,
    terminado: null,
  });
});

test("iniciado, el tiempo restante baja según la hora", () => {
  const estado = iniciar(POMODORO_INICIAL, 1000);
  assert.equal(leer(estado, 1000).corriendo, true);
  assert.equal(leer(estado, 1000 + 9 * MINUTO + 5 * SEGUNDO).tiempo, "15:55");
});

test("el tiempo restante se muestra como mm:ss, redondeando hacia arriba al segundo", () => {
  const estado = iniciar(POMODORO_INICIAL, 0);
  assert.equal(leer(estado, 1).tiempo, "25:00");
  assert.equal(leer(estado, SEGUNDO).tiempo, "24:59");
  assert.equal(leer(estado, 24 * MINUTO).tiempo, "01:00");
  assert.equal(leer(estado, 25 * MINUTO - 5 * SEGUNDO).tiempo, "00:05");
  assert.equal(leer(estado, 25 * MINUTO - 1).tiempo, "00:01");
});

test("pausado, el tiempo restante no cambia aunque pase la hora; al reanudar sigue desde ahí", () => {
  let estado = iniciar(POMODORO_INICIAL, 0);
  estado = pausar(estado, 10 * MINUTO);
  assert.equal(leer(estado, 10 * MINUTO).corriendo, false);
  assert.equal(leer(estado, 50 * MINUTO).tiempo, "15:00");
  estado = iniciar(estado, 50 * MINUTO);
  assert.equal(leer(estado, 52 * MINUTO).tiempo, "13:00");
});

test("reiniciar vuelve el intervalo actual a su duración completa y lo deja pausado", () => {
  const corriendo = iniciar(POMODORO_INICIAL, 0);
  const reiniciado = reiniciar(corriendo, 7 * MINUTO);
  assert.deepEqual(leer(reiniciado, 9 * MINUTO), leer(POMODORO_INICIAL, 0));

  const pausado = pausar(corriendo, 3 * MINUTO);
  assert.equal(leer(reiniciar(pausado, 4 * MINUTO), 4 * MINUTO).tiempo, "25:00");
});

// Estado tras saltar `n` veces desde el inicio.
function trasSaltar(n) {
  let estado = POMODORO_INICIAL;
  for (let i = 0; i < n; i++) estado = saltar(estado, 0);
  return estado;
}

// Lo que se ve de un estado pausado (sin la hora): nombre, indicador, tiempo y si corre.
function loQueSeVe(estado) {
  const { nombre, indicador, tiempo, corriendo } = leer(estado, 0);
  return { nombre, indicador, tiempo, corriendo };
}

test("saltar un Pomodoro lleva a su Descanso corto, pausado y completo", () => {
  const corriendo = iniciar(POMODORO_INICIAL, 0);
  assert.deepEqual(loQueSeVe(saltar(corriendo, 3 * MINUTO)), {
    nombre: "Descanso corto",
    indicador: "Pomodoro 1 de 4",
    tiempo: "05:00",
    corriendo: false,
  });
});

test("saltar un Descanso corto lleva al siguiente Pomodoro, pausado y completo", () => {
  assert.deepEqual(loQueSeVe(saltar(iniciar(trasSaltar(1), 0), MINUTO)), {
    nombre: "Pomodoro",
    indicador: "Pomodoro 2 de 4",
    tiempo: "25:00",
    corriendo: false,
  });
});

test("saltar el 4.º Pomodoro lleva al Descanso largo", () => {
  assert.deepEqual(loQueSeVe(trasSaltar(7)), {
    nombre: "Descanso largo",
    indicador: "Pomodoro 4 de 4",
    tiempo: "15:00",
    corriendo: false,
  });
});

test("saltar el Descanso largo vuelve al Pomodoro 1", () => {
  assert.deepEqual(loQueSeVe(trasSaltar(8)), loQueSeVe(POMODORO_INICIAL));
});

test("reiniciar un Descanso lo vuelve a su propia duración completa", () => {
  const descanso = iniciar(trasSaltar(1), 0);
  assert.equal(leer(reiniciar(descanso, 2 * MINUTO), 2 * MINUTO).tiempo, "05:00");
});

test("avanzar antes del fin del intervalo no cambia nada ni señala fin", () => {
  const corriendo = iniciar(POMODORO_INICIAL, 0);
  const avanzado = avanzar(corriendo, 25 * MINUTO - 1);
  assert.equal(leer(avanzado, 25 * MINUTO - 1).tiempo, "00:01");
  assert.equal(leer(avanzado, 25 * MINUTO - 1).terminado, null);
  assert.equal(leer(avanzar(POMODORO_INICIAL, 99 * MINUTO), 99 * MINUTO).tiempo, "25:00");
});

test("al avanzar hasta el fin, pasa al siguiente intervalo pausado y señala cuál terminó", () => {
  const corriendo = iniciar(POMODORO_INICIAL, 0);
  const avanzado = avanzar(corriendo, 25 * MINUTO);
  assert.deepEqual(leer(avanzado, 26 * MINUTO), {
    tiempo: "05:00",
    nombre: "Descanso corto",
    indicador: "Pomodoro 1 de 4",
    corriendo: false,
    terminado: "Pomodoro",
  });
});

test("la señal de fin dura hasta el siguiente avanzar u operación", () => {
  const terminado = avanzar(iniciar(POMODORO_INICIAL, 0), 25 * MINUTO);
  assert.equal(leer(avanzar(terminado, 25 * MINUTO + 250), 0).terminado, null);
  assert.equal(leer(iniciar(terminado, 25 * MINUTO), 0).terminado, null);
  assert.equal(leer(saltar(terminado, 25 * MINUTO), 0).terminado, null);
});

test("avanzar mucho tiempo de golpe termina un solo intervalo", () => {
  const corriendo = iniciar(POMODORO_INICIAL, 0);
  const avanzado = avanzar(corriendo, 3 * 60 * MINUTO);
  assert.deepEqual(leer(avanzado, 3 * 60 * MINUTO), {
    tiempo: "05:00",
    nombre: "Descanso corto",
    indicador: "Pomodoro 1 de 4",
    corriendo: false,
    terminado: "Pomodoro",
  });
});

test("un Ciclo completo: 4 Pomodoros, 3 Descansos cortos, 1 largo y vuelta al Pomodoro 1", () => {
  let estado = POMODORO_INICIAL;
  let ahora = 0;
  const recorrido = [];
  for (let i = 0; i < 8; i++) {
    const { nombre, indicador, tiempo } = leer(estado, ahora);
    recorrido.push(`${nombre} (${indicador}) ${tiempo}`);
    estado = iniciar(estado, ahora);
    ahora += 60 * MINUTO;
    estado = avanzar(estado, ahora);
    assert.equal(leer(estado, ahora).terminado, nombre);
  }
  assert.deepEqual(recorrido, [
    "Pomodoro (Pomodoro 1 de 4) 25:00",
    "Descanso corto (Pomodoro 1 de 4) 05:00",
    "Pomodoro (Pomodoro 2 de 4) 25:00",
    "Descanso corto (Pomodoro 2 de 4) 05:00",
    "Pomodoro (Pomodoro 3 de 4) 25:00",
    "Descanso corto (Pomodoro 3 de 4) 05:00",
    "Pomodoro (Pomodoro 4 de 4) 25:00",
    "Descanso largo (Pomodoro 4 de 4) 15:00",
  ]);
  assert.deepEqual(loQueSeVe(estado), {
    nombre: "Pomodoro",
    indicador: "Pomodoro 1 de 4",
    tiempo: "25:00",
    corriendo: false,
  });
});

test("al terminar un intervalo se anuncia cuál terminó y cuál queda listo", () => {
  const finPomodoro = avanzar(iniciar(POMODORO_INICIAL, 0), 25 * MINUTO);
  assert.equal(
    textoDelAnuncio(leer(finPomodoro, 25 * MINUTO)),
    "Terminó el Pomodoro: Descanso corto listo",
  );
  const finDescanso = avanzar(iniciar(finPomodoro, 30 * MINUTO), 35 * MINUTO);
  assert.equal(
    textoDelAnuncio(leer(finDescanso, 35 * MINUTO)),
    "Terminó el Descanso corto: Pomodoro listo",
  );
  const finCuarto = avanzar(iniciar(trasSaltar(6), 0), 25 * MINUTO);
  assert.equal(
    textoDelAnuncio(leer(finCuarto, 25 * MINUTO)),
    "Terminó el Pomodoro: Descanso largo listo",
  );
});

test("sin fin de intervalo no hay nada que anunciar", () => {
  assert.equal(textoDelAnuncio(leer(POMODORO_INICIAL, 0)), null);
  assert.equal(textoDelAnuncio(leer(iniciar(POMODORO_INICIAL, 0), MINUTO)), null);
  assert.equal(textoDelAnuncio(leer(saltar(POMODORO_INICIAL, 0), 0)), null);
});

test("alternar inicia el reloj pausado y pausa el que corre", () => {
  const corriendo = alternar(POMODORO_INICIAL, 0);
  assert.equal(leer(corriendo, MINUTO).corriendo, true);
  const pausado = alternar(corriendo, MINUTO);
  assert.equal(leer(pausado, 5 * MINUTO).corriendo, false);
  assert.equal(leer(pausado, 5 * MINUTO).tiempo, "24:00");
});

test("operar antes del fin aplica la operación sin señalar fin", () => {
  const corriendo = operar(POMODORO_INICIAL, alternar, 0);
  assert.equal(leer(corriendo, MINUTO).corriendo, true);
  const pausado = operar(corriendo, alternar, MINUTO);
  assert.equal(leer(pausado, MINUTO).tiempo, "24:00");
  assert.equal(leer(pausado, MINUTO).corriendo, false);
  assert.equal(leer(pausado, MINUTO).terminado, null);
});

test("si el intervalo terminó entre dos ticks, Pausar deja el siguiente listo y pausado, y señala el fin", () => {
  const corriendo = iniciar(POMODORO_INICIAL, 0);
  const estado = operar(corriendo, alternar, 25 * MINUTO + 100);
  assert.deepEqual(leer(estado, 25 * MINUTO + 100), {
    tiempo: "05:00",
    nombre: "Descanso corto",
    indicador: "Pomodoro 1 de 4",
    corriendo: false,
    terminado: "Pomodoro",
  });
});

test("si el intervalo terminó entre dos ticks, Saltar no se saltea el siguiente: queda listo y pausado", () => {
  const corriendo = iniciar(POMODORO_INICIAL, 0);
  const estado = operar(corriendo, saltar, 25 * MINUTO + 100);
  assert.equal(leer(estado, 25 * MINUTO + 100).nombre, "Descanso corto");
  assert.equal(leer(estado, 25 * MINUTO + 100).corriendo, false);
  assert.equal(leer(estado, 25 * MINUTO + 100).terminado, "Pomodoro");
});

test("saltar mientras el reloj corre deja el siguiente pausado y no señala fin", () => {
  const corriendo = operar(POMODORO_INICIAL, alternar, 0);
  const estado = operar(corriendo, saltar, 10 * MINUTO);
  assert.deepEqual(leer(estado, 30 * MINUTO), {
    tiempo: "05:00",
    nombre: "Descanso corto",
    indicador: "Pomodoro 1 de 4",
    corriendo: false,
    terminado: null,
  });
});

test("el tick (operar con avanzar) señala el fin una sola vez", () => {
  const corriendo = operar(POMODORO_INICIAL, alternar, 0);
  const terminado = operar(corriendo, avanzar, 25 * MINUTO);
  assert.equal(leer(terminado, 25 * MINUTO).terminado, "Pomodoro");
  const siguienteTick = operar(terminado, avanzar, 25 * MINUTO + 250);
  assert.equal(leer(siguienteTick, 25 * MINUTO + 250).terminado, null);
  assert.equal(leer(siguienteTick, 25 * MINUTO + 250).tiempo, "05:00");
});

test("el aviso muestra el anuncio al terminar, se vacía al volver a correr y si no, queda como está", () => {
  const terminado = operar(iniciar(POMODORO_INICIAL, 0), avanzar, 25 * MINUTO);
  assert.equal(textoDelAviso(leer(terminado, 25 * MINUTO)), "Terminó el Pomodoro: Descanso corto listo");
  const pausado = operar(terminado, avanzar, 26 * MINUTO);
  assert.equal(textoDelAviso(leer(pausado, 26 * MINUTO)), null);
  const corriendo = operar(pausado, alternar, 27 * MINUTO);
  assert.equal(textoDelAviso(leer(corriendo, 27 * MINUTO)), "");
});

test("mientras corre, el título del documento muestra el tiempo restante y el nombre del intervalo", () => {
  const corriendo = iniciar(POMODORO_INICIAL, 0);
  const lectura = leer(corriendo, 12 * MINUTO + 26 * SEGUNDO);
  assert.equal(tituloDelDocumento("Tareas", lectura), "12:34 · Pomodoro");
  const descanso = iniciar(trasSaltar(1), 0);
  assert.equal(
    tituloDelDocumento("Acerca de — Tareas", leer(descanso, MINUTO)),
    "04:00 · Descanso corto",
  );
});

test("pausado o detenido, el título del documento es el de la Vista activa", () => {
  assert.equal(
    tituloDelDocumento("Pomodoro — Tareas", leer(POMODORO_INICIAL, 0)),
    "Pomodoro — Tareas",
  );
  const pausado = pausar(iniciar(POMODORO_INICIAL, 0), MINUTO);
  assert.equal(tituloDelDocumento("Tareas", leer(pausado, 2 * MINUTO)), "Tareas");
  const terminado = avanzar(iniciar(POMODORO_INICIAL, 0), 25 * MINUTO);
  assert.equal(
    tituloDelDocumento("Calculadora — Tareas", leer(terminado, 25 * MINUTO)),
    "Calculadora — Tareas",
  );
});
