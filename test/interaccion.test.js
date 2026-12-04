import { test } from "node:test";
import assert from "node:assert/strict";
import { destinoDelFoco } from "../src/interaccion.js";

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
