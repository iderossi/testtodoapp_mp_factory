import { test } from "node:test";
import assert from "node:assert/strict";
import { aplicar, filtrar } from "../src/lista.js";

const pendiente = (id, texto = id) => ({ id, texto, completada: false });
const completada = (id, texto = id) => ({ id, texto, completada: true });
const borrarCompletadas = { tipo: "borrarCompletadas" };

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

test("aplicar \"borrarCompletadas\" saca todas las Tareas Completadas y deja las Pendientes", () => {
  assert.deepEqual(aplicar(lista, borrarCompletadas), [pendiente("a"), pendiente("c")]);
  assert.deepEqual(lista, [pendiente("a"), completada("b"), pendiente("c"), completada("d")]);
});

test("aplicar \"borrarCompletadas\" sin Tareas Completadas devuelve la misma Lista", () => {
  const sinCompletadas = [pendiente("a"), pendiente("b")];
  assert.equal(aplicar(sinCompletadas, borrarCompletadas), sinCompletadas);
});

test("aplicar \"borrarCompletadas\" sobre una Lista vacía devuelve la misma Lista", () => {
  const vacia = [];
  assert.equal(aplicar(vacia, borrarCompletadas), vacia);
});
