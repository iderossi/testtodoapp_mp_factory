import { test } from "node:test";
import assert from "node:assert/strict";
import { agregarTarea, serializar, deserializar } from "../src/lista.js";

const idFijo = (id) => () => id;

test("agregarTarea crea una Tarea pendiente con el texto recortado", () => {
  const lista = agregarTarea([], "  comprar pan  ", idFijo("a"));
  assert.deepEqual(lista, [{ id: "a", texto: "comprar pan", completada: false }]);
});

test("agregarTarea con texto vacío o solo espacios no crea nada", () => {
  const lista = [{ id: "a", texto: "comprar pan", completada: false }];
  assert.deepEqual(agregarTarea(lista, "", idFijo("b")), lista);
  assert.deepEqual(agregarTarea(lista, "   \t ", idFijo("b")), lista);
});

test("agregarTarea mantiene el orden de creación y no modifica la Lista original", () => {
  const original = agregarTarea([], "primera", idFijo("a"));
  const nueva = agregarTarea(original, "segunda", idFijo("b"));
  assert.deepEqual(nueva.map((t) => t.texto), ["primera", "segunda"]);
  assert.deepEqual(original, [{ id: "a", texto: "primera", completada: false }]);
});

test("agregarTarea genera ids distintos por defecto", () => {
  const lista = agregarTarea(agregarTarea([], "una"), "otra");
  assert.equal(typeof lista[0].id, "string");
  assert.notEqual(lista[0].id, lista[1].id);
});

test("serializar y deserializar devuelven la misma Lista", () => {
  const lista = [
    { id: "a", texto: "comprar pan", completada: false },
    { id: "b", texto: "pagar luz", completada: true },
  ];
  const texto = serializar(lista);
  assert.equal(typeof texto, "string");
  assert.deepEqual(deserializar(texto), lista);
});

test("deserializar devuelve una Lista vacía si el texto no es JSON válido o no hay nada guardado", () => {
  assert.deepEqual(deserializar("{esto no es json"), []);
  assert.deepEqual(deserializar(""), []);
  assert.deepEqual(deserializar(null), []);
  assert.deepEqual(deserializar(undefined), []);
});

test("deserializar devuelve una Lista vacía si el formato es inesperado", () => {
  assert.deepEqual(deserializar('{"id":"a"}'), []);
  assert.deepEqual(deserializar("42"), []);
  assert.deepEqual(deserializar('"hola"'), []);
  assert.deepEqual(deserializar("[1, 2]"), []);
  assert.deepEqual(deserializar('[{"id":"a","texto":"x"}]'), []);
  assert.deepEqual(deserializar('[{"id":1,"texto":"x","completada":false}]'), []);
  assert.deepEqual(deserializar('[{"id":"a","texto":7,"completada":false}]'), []);
  assert.deepEqual(deserializar('[{"id":"a","texto":"x","completada":"no"}]'), []);
  assert.deepEqual(deserializar('[null]'), []);
});

test("deserializar devuelve una Lista vacía si dos Tareas comparten id", () => {
  const repetido =
    '[{"id":"a","texto":"comprar pan","completada":false},' +
    '{"id":"a","texto":"pagar luz","completada":true}]';
  assert.deepEqual(deserializar(repetido), []);
});
