import { test } from "node:test";
import assert from "node:assert/strict";
import { alternarTarea, marcarTodas, contarPendientes, textoContador } from "../src/lista.js";

const pendiente = (id, texto = id) => ({ id, texto, completada: false });
const completada = (id, texto = id) => ({ id, texto, completada: true });

test("alternarTarea marca como Completada una Tarea Pendiente y la vuelve a Pendiente", () => {
  const lista = [pendiente("a", "comprar pan"), pendiente("b", "pagar luz")];
  const una = alternarTarea(lista, "a");
  assert.deepEqual(una, [completada("a", "comprar pan"), pendiente("b", "pagar luz")]);
  assert.deepEqual(alternarTarea(una, "a"), lista);
});

test("alternarTarea no modifica la Lista original", () => {
  const lista = [pendiente("a")];
  alternarTarea(lista, "a");
  assert.deepEqual(lista, [pendiente("a")]);
});

test("alternarTarea con un id que no existe devuelve la misma Lista", () => {
  const lista = [pendiente("a")];
  assert.equal(alternarTarea(lista, "zzz"), lista);
});

test("marcarTodas completa todas las Tareas si alguna está Pendiente", () => {
  const lista = [completada("a"), pendiente("b"), pendiente("c")];
  assert.deepEqual(marcarTodas(lista), [completada("a"), completada("b"), completada("c")]);
  assert.deepEqual(lista, [completada("a"), pendiente("b"), pendiente("c")]);
});

test("marcarTodas vuelve todas a Pendiente si todas están Completadas", () => {
  const lista = [completada("a"), completada("b")];
  assert.deepEqual(marcarTodas(lista), [pendiente("a"), pendiente("b")]);
});

test("contarPendientes cuenta sólo las Tareas Pendientes", () => {
  assert.equal(contarPendientes([]), 0);
  assert.equal(contarPendientes([completada("a"), pendiente("b"), pendiente("c")]), 2);
  assert.equal(contarPendientes([completada("a")]), 0);
});

test("textoContador usa singular y plural correctos", () => {
  assert.equal(textoContador(0), "0 tareas pendientes");
  assert.equal(textoContador(1), "1 tarea pendiente");
  assert.equal(textoContador(2), "2 tareas pendientes");
});
