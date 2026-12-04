import { test } from "node:test";
import assert from "node:assert/strict";
import {
  destinoDelFoco,
  enfocarTituloDeVista,
  SIN_EDICION,
  siguienteSesion,
} from "../src/interaccion.js";

// Aplica los eventos en orden desde SIN_EDICION y devuelve los efectos que
// no son "nada", que es lo que ve la UI.
function efectos(...eventos) {
  let estado = SIN_EDICION;
  const resultado = [];
  for (const evento of eventos) {
    const paso = siguienteSesion(estado, evento);
    estado = paso.estado;
    if (paso.efecto.tipo !== "nada") resultado.push(paso.efecto);
  }
  return resultado;
}

test("al alternar una Tarea que sigue visible, el foco queda en esa misma Tarea", () => {
  const destino = destinoDelFoco({
    visiblesAntes: ["a", "b", "c"],
    visiblesDespues: ["a", "b", "c"],
    afectada: "b",
  });
  assert.equal(destino, "b");
});

test("al alternar una Tarea que el Filtro oculta, el foco pasa a la siguiente visible", () => {
  const destino = destinoDelFoco({
    visiblesAntes: ["a", "b", "c"],
    visiblesDespues: ["a", "c"],
    afectada: "b",
  });
  assert.equal(destino, "c");
});

test("al borrar la primera Tarea, el foco pasa a la siguiente", () => {
  const destino = destinoDelFoco({
    visiblesAntes: ["a", "b", "c"],
    visiblesDespues: ["b", "c"],
    afectada: "a",
  });
  assert.equal(destino, "b");
});

test("al borrar una Tarea del medio, el foco pasa a la siguiente, no a la anterior", () => {
  const destino = destinoDelFoco({
    visiblesAntes: ["a", "b", "c", "d"],
    visiblesDespues: ["a", "c", "d"],
    afectada: "b",
  });
  assert.equal(destino, "c");
});

test("al borrar la última Tarea, el foco pasa a la anterior más cercana", () => {
  const destino = destinoDelFoco({
    visiblesAntes: ["a", "b", "c"],
    visiblesDespues: ["a", "b"],
    afectada: "c",
  });
  assert.equal(destino, "b");
});

test("al borrar la única Tarea no hay destino (el foco va al campo de nueva Tarea)", () => {
  const destino = destinoDelFoco({
    visiblesAntes: ["a"],
    visiblesDespues: [],
    afectada: "a",
  });
  assert.equal(destino, null);
});

test("Enter con una edición abierta guarda el texto escrito", () => {
  assert.deepEqual(
    efectos(
      { tipo: "abrir", id: "a" },
      { tipo: "enter", id: "a", texto: "comprar pan" },
    ),
    [{ tipo: "guardar", id: "a", texto: "comprar pan" }],
  );
});

test("Escape con una edición abierta la cancela, sin guardar", () => {
  assert.deepEqual(
    efectos(
      { tipo: "abrir", id: "a" },
      { tipo: "escape", id: "a" },
    ),
    [{ tipo: "cancelar", id: "a" }],
  );
});

test("blur con una edición abierta guarda el texto escrito", () => {
  assert.deepEqual(
    efectos(
      { tipo: "abrir", id: "a" },
      { tipo: "blur", id: "a", texto: "comprar pan" },
    ),
    [{ tipo: "guardar", id: "a", texto: "comprar pan" }],
  );
});

test("el blur que llega después de Enter no guarda otra vez", () => {
  assert.deepEqual(
    efectos(
      { tipo: "abrir", id: "a" },
      { tipo: "enter", id: "a", texto: "comprar pan" },
      { tipo: "blur", id: "a", texto: "comprar pan" },
    ),
    [{ tipo: "guardar", id: "a", texto: "comprar pan" }],
  );
});

test("el blur que llega después de Escape no guarda", () => {
  assert.deepEqual(
    efectos(
      { tipo: "abrir", id: "a" },
      { tipo: "escape", id: "a" },
      { tipo: "blur", id: "a", texto: "comprar pan" },
    ),
    [{ tipo: "cancelar", id: "a" }],
  );
});

test("cambiar el hash (Filtro o Vista) con una edición abierta la guarda", () => {
  assert.deepEqual(
    efectos(
      { tipo: "abrir", id: "a" },
      { tipo: "cambioDeHash", texto: "comprar pan" },
    ),
    [{ tipo: "guardar", id: "a", texto: "comprar pan" }],
  );
});

test("cambiar el hash sin edición abierta no tiene efecto", () => {
  assert.deepEqual(efectos({ tipo: "cambioDeHash" }), []);
});

test("abrir la edición de otra Tarea con una abierta guarda la anterior", () => {
  assert.deepEqual(
    efectos(
      { tipo: "abrir", id: "a" },
      { tipo: "abrir", id: "b", texto: "comprar pan" },
      { tipo: "enter", id: "b", texto: "pagar luz" },
    ),
    [
      { tipo: "guardar", id: "a", texto: "comprar pan" },
      { tipo: "guardar", id: "b", texto: "pagar luz" },
    ],
  );
});

test("un blur tardío del campo de la edición anterior no guarda la nueva", () => {
  assert.deepEqual(
    efectos(
      { tipo: "abrir", id: "a" },
      { tipo: "abrir", id: "b", texto: "comprar pan" },
      { tipo: "blur", id: "a", texto: "comprar pan" },
    ),
    [{ tipo: "guardar", id: "a", texto: "comprar pan" }],
  );
});

test("sin campo de edición en pantalla (texto undefined), cerrar la sesión no guarda", () => {
  assert.deepEqual(
    efectos(
      { tipo: "abrir", id: "a" },
      { tipo: "cambioDeHash", texto: undefined },
      { tipo: "blur", id: "a", texto: "comprar pan" },
    ),
    [],
  );
});

test("abrir otra edición sin campo de la anterior en pantalla no guarda la anterior", () => {
  assert.deepEqual(
    efectos(
      { tipo: "abrir", id: "a" },
      { tipo: "abrir", id: "b", texto: undefined },
      { tipo: "enter", id: "b", texto: "pagar luz" },
    ),
    [{ tipo: "guardar", id: "b", texto: "pagar luz" }],
  );
});

test("al cambiar de Vista el foco va al título de la nueva", () => {
  assert.equal(enfocarTituloDeVista("tareas", "acerca-de"), true);
  assert.equal(enfocarTituloDeVista("acerca-de", "tareas"), true);
});

test("al cambiar sólo el Filtro (misma Vista) el foco no se mueve", () => {
  assert.equal(enfocarTituloDeVista("tareas", "tareas"), false);
});

test("en la carga inicial (sin Vista anterior) el foco no se mueve", () => {
  assert.equal(enfocarTituloDeVista(null, "tareas"), false);
});
