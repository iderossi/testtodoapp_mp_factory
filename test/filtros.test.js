import { test } from "node:test";
import assert from "node:assert/strict";
import { filtrar, borrarCompletadas, filtroDesdeHash } from "../src/lista.js";

const pendiente = (id, texto = id) => ({ id, texto, completada: false });
const completada = (id, texto = id) => ({ id, texto, completada: true });

const lista = [pendiente("a"), completada("b"), pendiente("c"), completada("d")];

test("filtrar con el Filtro \"todas\" muestra todas las Tareas en orden", () => {
  assert.deepEqual(filtrar(lista, "todas"), lista);
});

test("filtrar con el Filtro \"pendientes\" muestra sólo las Tareas Pendientes", () => {
  assert.deepEqual(filtrar(lista, "pendientes"), [pendiente("a"), pendiente("c")]);
});

test("filtrar con el Filtro \"completadas\" muestra sólo las Tareas Completadas", () => {
  assert.deepEqual(filtrar(lista, "completadas"), [completada("b"), completada("d")]);
});

test("borrarCompletadas saca todas las Tareas Completadas y deja las Pendientes", () => {
  assert.deepEqual(borrarCompletadas(lista), [pendiente("a"), pendiente("c")]);
  assert.deepEqual(lista, [pendiente("a"), completada("b"), pendiente("c"), completada("d")]);
});

test("borrarCompletadas sin Tareas Completadas devuelve la misma Lista", () => {
  const sinCompletadas = [pendiente("a"), pendiente("b")];
  assert.equal(borrarCompletadas(sinCompletadas), sinCompletadas);
});

test("filtroDesdeHash traduce cada hash de la URL a su Filtro", () => {
  assert.equal(filtroDesdeHash("#/"), "todas");
  assert.equal(filtroDesdeHash("#/pendientes"), "pendientes");
  assert.equal(filtroDesdeHash("#/completadas"), "completadas");
});

test("filtroDesdeHash con un hash vacío o desconocido equivale a \"todas\"", () => {
  assert.equal(filtroDesdeHash(""), "todas");
  assert.equal(filtroDesdeHash("#"), "todas");
  assert.equal(filtroDesdeHash("#/cualquiera"), "todas");
  assert.equal(filtroDesdeHash("#/todas"), "todas");
});
