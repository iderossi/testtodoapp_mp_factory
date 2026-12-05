import { test } from "node:test";
import assert from "node:assert/strict";
import { rutaDesdeHash, tituloDeVista } from "../src/ruta.js";

test("rutaDesdeHash con \"#/acerca-de\" lleva a la Vista Acerca de", () => {
  assert.deepEqual(rutaDesdeHash("#/acerca-de"), { vista: "acerca-de", filtro: "todas" });
});

test("rutaDesdeHash con \"#/calculadora\" lleva a la Vista Calculadora", () => {
  assert.deepEqual(rutaDesdeHash("#/calculadora"), { vista: "calculadora", filtro: "todas" });
});

test("rutaDesdeHash con \"#/pomodoro\" lleva a la Vista Pomodoro", () => {
  assert.deepEqual(rutaDesdeHash("#/pomodoro"), { vista: "pomodoro", filtro: "todas" });
});

test("tituloDeVista de la Vista Pomodoro es \"Pomodoro — Tareas\"", () => {
  assert.equal(tituloDeVista("pomodoro"), "Pomodoro — Tareas");
});

test("tituloDeVista de la Vista Calculadora es \"Calculadora — Tareas\"", () => {
  assert.equal(tituloDeVista("calculadora"), "Calculadora — Tareas");
});

test("rutaDesdeHash con \"#/\" lleva a la Vista Tareas con el Filtro \"todas\"", () => {
  assert.deepEqual(rutaDesdeHash("#/"), { vista: "tareas", filtro: "todas" });
});

test("rutaDesdeHash con \"#/pendientes\" lleva a la Vista Tareas con el Filtro \"pendientes\"", () => {
  assert.deepEqual(rutaDesdeHash("#/pendientes"), { vista: "tareas", filtro: "pendientes" });
});

test("rutaDesdeHash con \"#/completadas\" lleva a la Vista Tareas con el Filtro \"completadas\"", () => {
  assert.deepEqual(rutaDesdeHash("#/completadas"), { vista: "tareas", filtro: "completadas" });
});

test("rutaDesdeHash con un hash vacío lleva a la Vista Tareas con el Filtro \"todas\"", () => {
  assert.deepEqual(rutaDesdeHash(""), { vista: "tareas", filtro: "todas" });
});

test("rutaDesdeHash con \"#\", \"#/todas\" o un hash desconocido lleva a la Vista Tareas con el Filtro \"todas\"", () => {
  assert.deepEqual(rutaDesdeHash("#"), { vista: "tareas", filtro: "todas" });
  assert.deepEqual(rutaDesdeHash("#/loquesea"), { vista: "tareas", filtro: "todas" });
  assert.deepEqual(rutaDesdeHash("#/cualquiera"), { vista: "tareas", filtro: "todas" });
  assert.deepEqual(rutaDesdeHash("#/todas"), { vista: "tareas", filtro: "todas" });
});

test("tituloDeVista de la Vista Tareas es \"Tareas\"", () => {
  assert.equal(tituloDeVista("tareas"), "Tareas");
});

test("tituloDeVista de la Vista Acerca de es \"Acerca de — Tareas\"", () => {
  assert.equal(tituloDeVista("acerca-de"), "Acerca de — Tareas");
});
